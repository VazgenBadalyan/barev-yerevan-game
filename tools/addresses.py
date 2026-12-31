"""Add OSM building attributes and street frontage information to an existing export.
The address book contains only tagged street + building numbers. No inferred addresses.
"""
import json
import math
import re
from pathlib import Path

import osmium
import shapely as sh


def points(c):
    return [(x / 10, z / 10) for x, z in zip(c[::2], c[1::2])]


def entrance_tree(source, within=None):
    entrances = []
    nodes = osmium.FileProcessor(source).with_filter(
        osmium.filter.EntityFilter(osmium.osm.NODE)
    ).with_filter(osmium.filter.KeyFilter('entrance'))
    for node in nodes:
        if node.tags.get('entrance') not in ('yes', 'main', 'staircase', 'shop'):
            continue
        if (within(node) if within else 44.45 < node.lon < 44.59 and 40.13 < node.lat < 40.255):
            entrances.append(sh.Point((node.lon-44.515)*85160, (40.185-node.lat)*111040))
    return sh.STRtree(entrances)


def enrich(data, buildings, source, district=None, within=None):
    tags = {i: t for i, t, _ in buildings}
    entrances = entrance_tree(source, within)
    streets, names, lines = {}, [], []
    for en, hy in data['names']:
        if en and hy:
            streets.setdefault(hy, en)
    for n, w, _, c in data['roads']:
        names.append(data['names'][n][1])
        lines.append(sh.LineString(points(c)))
    roads = sh.STRtree(lines)
    shapes = [sh.Polygon(points(c)).buffer(0) for _, _, c in data['blocks']]
    city = sh.STRtree(shapes)
    profiles, book, uses, materials, roofs = [], {}, {}, {}, {}
    for j, (oid, h, c) in enumerate(data['blocks']):
        t = tags[oid]
        poly = shapes[j]
        hy = t.get('addr:street', '')
        en = t.get('addr:street:en', streets.get(hy, ''))
        number = t.get('addr:housenumber', '')
        address = book.setdefault((en, hy), len(book)) if hy or en else -1
        kind = t.get('building', 'yes')
        roof = t.get('roof:shape', '')
        material = t.get('building:material', '')
        levels = t.get('building:levels','').split(';')[0]
        floors = int(levels) if levels.isdigit() and int(levels) <= 60 else 0
        pts = points(c)
        # With x east and z south a negative signed area puts the exterior
        # on the local +z side of an edge, the same convention as Stone.
        sign = -1 if sh.is_ccw(sh.LinearRing(pts)) else 1
        near = roads.query(poly, predicate='dwithin', distance=55)
        mid = poly.centroid
        if mid.is_empty:
            mid = sh.Point(pts[0])
        r = min(near, key=lambda i: mid.distance(lines[i]) -
                (32 if hy and names[i] == hy else 5 if names[i] else 0), default=None)
        street = lines[r] if r is not None else lines[roads.nearest(mid)]
        doors = entrances.query(poly.boundary, predicate='dwithin', distance=0.62)
        target = street.interpolate(street.project(mid))
        choices = []
        for k, ((x,z),(u,v)) in enumerate(zip(pts,pts[1:]+pts[:1])):
            length = math.hypot(u-x, v-z)
            if length < .2:
                continue
            dx, dz = (u-x)/length, (v-z)/length
            nx, nz = -dz*sign, dx*sign
            ax, az = x+dx*length/2, z+dz*length/2
            tx, tz = target.x-ax, target.y-az
            dist = max(.1, math.hypot(tx,tz))
            score = (nx*tx+nz*tz)/dist*18 + min(length,18)*.82 - dist*.24
            pin = 0
            if len(doors):
                segment = sh.LineString([(x,z),(u,v)])
                for i in doors:
                    entry = entrances.geometries[i]
                    if segment.distance(entry) < .63:
                        pin = max(1, min(99, round(100*segment.project(entry, normalized=True))))
                        score += 42
                        break
            if length < 2.3:
                score -= 75
            choices.append((score, k, pin, ax, az, nx, nz))
        front, pin = -1, 0
        for _, k, door, ax, az, nx, nz in sorted(choices,reverse=True):
            # Avoid placing an entry on the shared wall of two houses.
            if not len(city.query(sh.Point(ax+nx,az+nz),predicate='intersects')):
                front, pin = k, door
                break
        profiles.append([uses.setdefault(kind,len(uses)), floors, roofs.setdefault(roof,len(roofs)),
                         materials.setdefault(material,len(materials)), address, number, front,
                         pin, sign, int(bool(re.match(r'^\d', t.get('height',''))))])
    # For buildings without a height, prefer surveyed neighbours of similar
    # footprint area on the very same street. Keep this separate from OSM levels.
    from collections import defaultdict
    from statistics import median
    examples = defaultdict(list)
    for j, profile in enumerate(profiles):
        _, floors, _, _, street, *_ = profile
        if street < 0 or not floors or shapes[j].is_empty:
            continue
        examples[street].append((shapes[j].centroid, shapes[j].area, floors))
    estimated = 0
    for j, profile in enumerate(profiles):
        if profile[1] or profile[9] or profile[4]<0 or shapes[j].is_empty:
            continue
        poly=shapes[j]
        mid=poly.centroid
        peers=sorted((mid.distance(p),f) for p,a,f in examples[profile[4]]
                     if .57*poly.area<a<1.75*poly.area)
        nearby=[f for d,f in peers[:5] if d<240]
        if len(nearby)>=2:
            profile.append(max(1,round(median(nearby))))
            estimated+=1
    print('Street-based height estimates',estimated)
    # In the unsurveyed residential blocks of Arabkir, use nearby mapped
    # floors when same-street evidence is missing. Independent source ids
    # only: a through-passage can split the same building into two pieces.
    if district is not None:
        sh.prepare(district)
        home={'house','detached','semidetached_house','terrace'}
        def group(j):
            kind=kinds[profiles[j][0]]
            if kind in home:return 'home'
            if kind in {'residential','apartments'}:return 'flats'
            if kind=='yes':return 'unspecified'
        kinds=list(uses)
        groups=[group(j) for j in range(len(shapes))]
        centres=[p.centroid for p in shapes]
        candidates=[j for j,p in enumerate(profiles) if p[1] and groups[j] and district.covers(centres[j])]
        tree=sh.STRtree([centres[j] for j in candidates])
        nearby_count=0
        for j,p in enumerate(profiles):
            if p[1] or p[9] or len(p)>10 or not groups[j] or not district.covers(centres[j]):continue
            area=shapes[j].area
            if area<42:continue
            peers={}
            for hit in tree.query(centres[j],predicate='dwithin',distance=210):
                k=candidates[hit]
                if groups[k]!=groups[j] or not .62*area<shapes[k].area<1.61*area:continue
                key=data['blocks'][k][0]
                pair=(centres[j].distance(centres[k]),profiles[k][1])
                peers[key]=min(pair,peers.get(key,pair))
            floors=[f for d,f in sorted(peers.values())[:7]]
            if len(floors)<4:continue
            mid=median(floors)
            if sum(abs(f-mid)<=1 for f in floors)<.75*len(floors):continue
            p.append(max(1,round(mid)))
            nearby_count+=1
        print('Arabkir neighbourhood estimates',nearby_count)
    data.update(profiles=profiles, streetBook=list(book), buildingUses=list(uses),
                roofShapes=list(roofs), wallTypes=list(materials))
    print('profiles',len(profiles), 'numbered',sum(bool(p[5]) and p[4]>=0 for p in profiles),
          'mapped entrances',sum(bool(p[7]) for p in profiles),'street names',len(book))


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    cache = root / 'work/kentron'
    out = root / 'tools/map-source/kentron.json'
    data = json.loads(out.read_text())
    stamp, _, _, buildings, _, ring = json.loads((cache/'raw-districts.json').read_text())
    assert stamp == data['timestamp']
    enrich(data, buildings, cache/'armenia.osm.pbf', sh.Polygon(ring).buffer(0))
    out.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
