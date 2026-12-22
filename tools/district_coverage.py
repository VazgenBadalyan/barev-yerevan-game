"""Measure the exported game against the OSM snapshot used by kentron.py.
Run with Shapely 2 after generating the map. Optionally supply earlier map
JSON files for comparison against the same two administrative boundaries.
"""
from pathlib import Path
import json
import sys
import shapely as sh

ROOT = Path(__file__).resolve().parents[1]
SKIP = {'roof', 'carport', 'shed', 'construction', 'ruins', 'greenhouse'}


def coordinates(ring):
    return [(x/10, z/10) for x, z in zip(ring[::2], ring[1::2])]


def eligible(buildings, district):
    # Count an OSM building once, even if a road split the in-game footprint.
    # Assign it by a representative interior point on the original ring.
    ids = set()
    for key, tags, ring in buildings:
        if key == 19203229 or tags.get('building') in SKIP:
            continue
        poly = sh.Polygon(ring)
        if poly.area >= 18 and district.covers(poly.representative_point()):
            ids.add(key)
    return ids


def measure(game, district, source):
    present, measured, estimated, addressed = set(), set(), set(), set()
    for (key, _, _), p in zip(game['blocks'], game['profiles'], strict=True):
        if key not in source:
            continue
        present.add(key)
        if p[1] or p[9]:
            measured.add(key)
        elif len(p) > 10 and p[10]:
            estimated.add(key)
        if p[4] >= 0 and p[5]:
            addressed.add(key)
    length, names = 0, set()
    # Count each mapped carriageway and service lane. Never multiply by
    # the number of lanes or include the margin beyond the boundary.
    for n, _, _, c in game['roads']:
        line = sh.LineString(coordinates(c))
        if not district.intersects(line):
            continue
        metres = district.intersection(line).length
        if metres > .1:
            length += metres
            names.add(game['names'][n][0])
    return dict(buildings=len(present), eligible=len(source),
                missing=sorted(source - present), tagged_heights=len(measured),
                peer_estimates=len(estimated - measured), addresses=len(addressed),
                labels=len(names - {''}), road_km=round(length / 1000, 2))


if __name__ == '__main__':
    stamp, k, _, buildings, _, a = json.loads((ROOT/'work/kentron/raw-districts.json').read_text())
    inputs = [*map(Path, sys.argv[1:]), ROOT/'public/map/kentron.json']
    maps = [json.loads(p.read_text()) for p in inputs]
    if any(m['timestamp'] != stamp for m in maps):
        raise ValueError('The maps must use the same source snapshot')
    report = {'timestamp': stamp, 'files': list(map(str, inputs))}
    for name, ring in [('Kentron', k), ('Arabkir', a)]:
        district = sh.Polygon(ring)
        sh.prepare(district)
        ids = eligible(buildings, district)
        report[name] = [measure(m, district, ids) for m in maps]
    print(json.dumps(report, indent=2))

