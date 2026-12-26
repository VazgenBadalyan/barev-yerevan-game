# /// script
# requires-python = ">=3.11"
# dependencies = ["osmium>=4", "shapely>=2.1"]
# ///
"""Rebuild the Yeraz block cuts from the Armenia PBF used by kentron.py.

Also reads the JSON answer of the OpenStreetMap API, with node positions in
each way, for a quick update of this one quarter."""
from pathlib import Path
import json
import math
import sys
import shapely as sh

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1]) if len(sys.argv) > 1 else root/'work/kentron/armenia.osm.pbf'
# Original way IDs, grouped with the house they pass through.
routes = {
    16234424: [1201358639, 1184739880, 1174146627, 1383651918],
    10790277: [1184739872, 1174146624, 1184739871, 1174146625],
    16234425: [1184739862, 1184739858, 1174146634],
    151533341: [],
    1201358637: [],
    21178595: [1546770354, 1546770356],
    21178596: [],
    19850173: [],
    19850174: [],
    19850175: [],
}
# The later phases repeat a finished house stone for stone. Where nobody has
# drawn the passages of the copy yet, move them over from the original.
twins = {21178596: 21178595, 19850173: 10790277, 19850174: 10790277, 19850175: 10790277}
driveways = {1383651918, 1546770354, 1546770356}
ways = {i for items in routes.values() for i in items}
c, s = math.cos(.519), math.sin(.519)


def local(lon, lat):
    x = (lon-44.515)*85160 - 737.4
    z = (40.185-lat)*111040 + 3074.4
    return [round(208+x*c+z*s, 2), round(52-x*s+z*c, 2)]


def ring(p):
    return [[round(x, 3), round(z, 3)] for x,z in sh.orient_polygons(p, exterior_cw=True).exterior.coords[:-1]]


def largest(p):
    return max(getattr(p, 'geoms', [p]), key=lambda q: q.area)


def join(parts):
    parts = [list(p) for p in parts]
    line = parts.pop(0)
    while line[0] != line[-1]:
        k = next(i for i,p in enumerate(parts) if line[-1] in (p[0], p[-1]))
        p = parts.pop(k)
        line += (p if p[0]==line[-1] else p[::-1])[1:]
    return line


def check(tags, way):
    assert tags['tunnel']=='building_passage'
    assert tags['highway']==('service' if way in driveways else 'footway')


def collect():
    blocks, lanes = {}, {}
    if source.suffix=='.json':
        for e in json.loads(source.read_text())['elements']:
            shape = lambda q: [local(p['lon'], p['lat']) for p in q['geometry']]
            if e['type']=='way' and e['id'] in ways:
                check(e['tags'], e['id'])
                lanes[e['id']] = shape(e)
            elif e['id'] in routes and e['type']=='way':
                blocks[e['id']] = (shape(e), None)
            elif e['id'] in routes and e['type']=='relation':
                sides = [join([shape(m) for m in e['members'] if m['role']==role]) for role in ('outer','inner')]
                blocks[e['id']] = tuple(sides)
        return blocks, lanes
    import osmium
    place = lambda nodes: [local(n.lon, n.lat) for n in nodes]
    items = osmium.FileProcessor(source).with_areas().with_filter(
        osmium.filter.EntityFilter(osmium.osm.AREA | osmium.osm.WAY))
    for obj in items:
        if obj.is_way():
            if obj.id in ways:
                check(obj.tags, obj.id)
                lanes[obj.id] = place(obj.nodes)
            continue
        if obj.orig_id() not in routes: continue
        outer, = obj.outer_rings()
        courts = list(obj.inner_rings(outer))
        blocks[obj.orig_id()] = (place(outer), place(courts[0]) if courts else None)
    return blocks, lanes


def convert(blocks, lanes):
    result = {}
    corner = lambda key: [min(p[k] for p in blocks[key][0]) for k in (0,1)]
    for key, ids in routes.items():
        outer, court = blocks[key]
        mass = sh.Polygon(outer, [court] if court else [])
        twin = twins.get(key)
        shift = [a-b for a,b in zip(corner(key), corner(twin))] if twin else [0,0]
        cuts, portals = [], []
        for way in ids or routes.get(twin, []):
            a,b = [[round(p[k]+shift[k],2) for k in (0,1)] for p in lanes[way]]
            width = 5.8 if way in driveways else 4.2
            portals.append(dict(way=way,a=a,b=b,width=width) if not twin else dict(like=way,a=a,b=b,width=width))
            cuts.append(sh.LineString([a,b]).buffer(width/2,cap_style='square'))
        below = mass.difference(sh.union_all(cuts)) if cuts else mass
        parts = list(getattr(below, 'geoms', [below]))
        # A cut that ends short of a stepped wall may leave a sliver.
        parts = [p for p in parts if p.area > 4]
        assert len(parts)==max(1,len(portals)) and (not cuts or all(not p.interiors for p in parts)), key
        # The ground meshes, navigation, collision and ceilings all use
        # the same cuts, including the two diagonal end passages.
        plan = dict(portals=portals, outer=ring(sh.Polygon(outer).simplify(.25)))
        if court: plan['garden'] = ring(sh.Polygon(court).simplify(.25))[::-1]
        plan['wings'] = [ring(p.simplify(.04)) for p in parts]
        plan['ceilings'] = [ring(largest(mass.intersection(cut))) for cut in cuts]
        result[key] = plan
    return result


if __name__ == '__main__':
    data = convert(*collect())
    (root/'src/yerazBlocks.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
