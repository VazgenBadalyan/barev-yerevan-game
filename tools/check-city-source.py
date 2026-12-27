# /// script
# requires-python = ">=3.11"
# dependencies = ["shapely>=2.1", "osmium>=4"]
# ///
"""Compare the larger working area with the pinned plan and the Arabkir audit."""
from collections import Counter, defaultdict
import hashlib
import json

import shapely as sh
from arabkir import DIGEST, STAMP, WORK, SKIP, extract, select

EXPECTED = {
    'Kentron':(9075,2210), 'Arabkir':(6401,1825), 'Kanaker-Zeytun':(4793,1184),
    'Davtashen':(2686,656), 'Nork-Marash':(3115,357), 'Nor Nork':(3654,1451),
    'Avan':(2716,698), 'Ajapnyak':(7615,1707), 'Malatia-Sebastia':(9472,1819),
    'Erebuni':(12668,1857), 'Shengavit':(11887,2797), 'Nubarashen':(1379,307)
}
area = WORK/'city'
source = json.loads((area/'index.json').read_text())
assert source['timestamp']==STAMP and source['source']==DIGEST
assert set(source['outlines'])==set(EXPECTED)
for name in ('buildings','roads','parks','nodes'):
    with (area/(name+'.jsonl')).open('rb') as f:
        assert hashlib.file_digest(f,'sha256').hexdigest()==source['files'][name]['sha256']

pilot, _ = select(extract())
regions = {name:sh.geometry.shape(shape) for name,shape in source['outlines'].items()}
for shape in regions.values():
    sh.prepare(shape)
seen = set()
ids = defaultdict(set)
eligible, large, crossings = Counter(),Counter(),Counter()
for line in (area/'buildings.jsonl').open():
    row = json.loads(line)
    identity = row['kind'],row['id'],row['outer']
    assert identity not in seen, identity
    seen.add(identity)
    district = row['district']
    if not district:
        continue
    shape = sh.Polygon(row['ring'])
    assert regions[district].covers(shape.representative_point())
    tag = row['tags'].get('building')
    include = tag and tag not in SKIP and row['id']!=19203229 and shape.area>=18
    assert bool(include)==(row['excluded'] is None)
    if not include:
        continue
    ids[identity[:2]].add(identity[2])
    eligible[district]+=1
    large[district]+=shape.area>=290
    if district=='Arabkir':
        original = pilot.pop(row['id'])
        assert original['source']==row['kind'] and original['nodes']==row['nodes']
        assert len(row['holes'])==len(original['holes'])
        for a,b in zip([row['ring'],*row['holes']],[original['ring'],*original['holes']],strict=True):
            for (x,z),(u,v) in zip(a,b,strict=True):
                assert abs(x+6000-u)<1e-8 and abs(z-3000-v)<1e-8
assert not pilot
for line in (area/'roads.jsonl').open():
    shape = sh.LineString(json.loads(line)['line'])
    for name,polygon in regions.items():
        if polygon.intersects(shape):
            crossings[name]+=1
for name,expected in EXPECTED.items():
    assert (eligible[name],large[name])==expected and crossings[name]>0, name
    print(f"{name}: {eligible[name]} footprints, {large[name]} large, {crossings[name]} road/path ways, "
          f"{source['districts'][name]['outsidePilotWindow']} footprints beyond old limits")
print(sum(eligible.values()),'footprints,',len(ids),'distinct typed IDs,',sum(large.values()),'large')
print('All 6,401 Arabkir source outlines, inner rings and outer node IDs match.')
print('Multiple outer polygons',[(kind,oid,len(s)) for (kind,oid),s in ids.items() if len(s)>1])
