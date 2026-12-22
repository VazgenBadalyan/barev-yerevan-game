# /// script
# requires-python = ">=3.11"
# dependencies = ["osmium>=4", "shapely>=2.1"]
# ///
"""Rebuild the Yeraz block cuts from the Armenia PBF used by kentron.py."""
from pathlib import Path
import json
import math
import sys
import osmium
import shapely as sh

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1]) if len(sys.argv) > 1 else root/'work/kentron/armenia.osm.pbf'
# Original way IDs, grouped with the relation they pass through.
routes = {
    16234424: [1201358639, 1184739880, 1174146627, 1383651918],
    10790277: [1184739872, 1174146624, 1184739871, 1174146625],
    16234425: [1184739862, 1184739858, 1174146634],
}
ways = {i for items in routes.values() for i in items}
c, s = math.cos(.519), math.sin(.519)


def local(node):
    x = (node.lon-44.515)*85160 - 737.4
    z = (40.185-node.lat)*111040 + 3074.4
    return [round(208+x*c+z*s, 2), round(52-x*s+z*c, 2)]


def ring(p):
    return [[round(x, 3), round(z, 3)] for x,z in sh.orient_polygons(p, exterior_cw=True).exterior.coords[:-1]]


def collect():
    blocks, lanes = {}, {}
    items = osmium.FileProcessor(source).with_areas().with_filter(
        osmium.filter.EntityFilter(osmium.osm.AREA | osmium.osm.WAY))
    for obj in items:
        if obj.is_way():
            if obj.id in ways:
                assert obj.tags['tunnel']=='building_passage'
                assert obj.tags['highway']==('service' if obj.id==1383651918 else 'footway')
                lanes[obj.id]=[local(n) for n in obj.nodes]
            continue
        if obj.from_way() or obj.orig_id() not in routes: continue
        outer, = obj.outer_rings()
        court, = obj.inner_rings(outer)
        blocks[obj.orig_id()] = ([local(p) for p in outer], [local(p) for p in court])
    return blocks, lanes


def convert(blocks, lanes):
    result={}
    for key, ids in routes.items():
        outer, court = blocks[key]
        mass = sh.Polygon(outer,[court])
        cuts, portals = [], []
        for way in ids:
            a,b=lanes[way]
            # Keep the bespoke lobby and the in-game south opening at 6.
            # Its existing covered wings are narrower than the survey.
            if key==10790277:
                start,end = (163,174) if a[0]<208 else (242,253)
                # Keep the clear width inside the two returns at 32 and 74.
                z=round(max(34.05,min(72.05,(a[1]+b[1])/2)),2)
                a,b=[start,z],[end,z]
            width=5.8 if way==1383651918 else 3.8
            portals.append(dict(way=way,a=a,b=b,width=width))
            if key!=10790277:
                line=sh.LineString([a,b])
                cuts.append(line.buffer(width/2,cap_style='square'))
        if key==10790277:
            result[key]=dict(portals=portals)
            continue
        below=mass.difference(sh.union_all(cuts))
        assert len(below.geoms)==len(ids) and all(not r.interiors for r in below.geoms)
        # The ground meshes, navigation, collision and ceilings all use
        # the same cuts, including the two diagonal end passages.
        result[key]=dict(portals=portals,outer=ring(sh.Polygon(outer).simplify(.25)),
                         garden=ring(sh.Polygon(court).simplify(.25))[::-1],
                         wings=[ring(p.simplify(.04)) for p in below.geoms],
                         ceilings=[ring(mass.intersection(cut)) for cut in cuts])
    return result


if __name__ == '__main__':
    data=convert(*collect())
    (root/'src/yerazBlocks.json').write_text(json.dumps(data,separators=(',',':'))+'\n')

