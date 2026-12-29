"""Reconcile the extended road cut with the existing two-district map."""
from collections import Counter
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT/'tools/map-source/kentron.json'


def extension(data):
    base = json.loads(BASE.read_text())
    if base['timestamp'] != data['timestamp']:
        raise ValueError('The city and the extension need the same source date')
    missing = {r[0] for r in base['blocks']} - {r[0] for r in data['blocks']}
    if missing:
        raise ValueError(f'Missing buildings {sorted(missing)}')

    # Indices in the original profiles refer to the original dictionaries.
    # Retain them. New addresses and materials extend each dictionary once.
    for field, offset in [('buildingUses',0),('roofShapes',2),('wallTypes',3),('streetBook',4),('names',0)]:
        values = base[field].copy()
        lookup = []
        # The extractor uses tuples for bilingual names. JSON uses arrays.
        # Compare like with like so the same street keeps its original index.
        for value in data[field]:
            if isinstance(value, tuple):
                value = list(value)
            if value not in values:
                values.append(value)
            lookup.append(values.index(value))
        for row in data['roads' if field=='names' else 'profiles']:
            if row[offset]>=0:
                row[offset] = lookup[row[offset]]
        data[field] = values

    # Rebuilding the spatial index can choose the opposite lane at an
    # equal-distance junction. Keep the original crossing positions, signs
    # and bearings. Only introduce new fixtures beside new or recut roads.
    from shapely import LineString, Point, STRtree
    def coordinates(c):
        return list(zip(c[::2], c[1::2]))
    existing = {tuple(r[3]) for r in base['roads']}
    additions = STRtree([LineString(coordinates(c)) for *_,c in data['roads'] if tuple(c) not in existing])
    known = {tuple(f[:3]) for f in base['fixtures']}
    data['fixtures'] = base['fixtures'] + [
        f for f in data['fixtures'] if tuple(f[:3]) not in known
        and len(additions.query(Point(f[1],f[2]),predicate='dwithin',distance=1150))
    ]
    # A new lane can move the first corner even on a wall that did not
    # move. Retain its survey key by starting at the same surviving point.
    original = {(oid,tuple(ring)): (height,p) for (oid,height,ring),p in
                zip(base['blocks'],base['profiles'],strict=True)}
    changed = []
    for i,(block,p) in enumerate(zip(data['blocks'],data['profiles'],strict=True)):
        oid,_,ring = block
        if (oid,tuple(ring)) in original:
            block[1],data['profiles'][i] = original[oid,tuple(ring)]
            continue
        if oid==475127080:  # Myasnikyan Avenue, a surveyed house on the Nork side.
            if len(ring)!=8:
                raise ValueError('Check the four walls on Myasnikyan Avenue')
            start = list(zip(ring[::2],ring[1::2])).index((29527,-14293))
            block[2] = ring[2*start:] + ring[:2*start]
            if p[6]>=0:
                p[6] = (p[6]-start) % 4
        changed.append(oid)
    keys = [(oid,*ring[:2]) for oid,_,ring in data['blocks']]
    duplicates = [k for k,n in Counter(keys).items() if n>1]
    if duplicates:
        raise ValueError(f'Ambiguous footprint keys {duplicates}')
    print(len(keys)-len(changed),'unchanged rings,',len(changed),'new or recut rings')
    return data
