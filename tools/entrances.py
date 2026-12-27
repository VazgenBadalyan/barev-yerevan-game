# /// script
# requires-python = ">=3.11"
# dependencies = ["osmium>=4", "shapely>=2.1"]
# ///
"""uv run tools/entrances.py. Match OSM door nodes to the exported, simplified walls.
No account, unit number, names or personal data are retained.
"""
from collections import Counter, defaultdict
import json
from math import hypot
from pathlib import Path

import osmium
import shapely as sh

root = Path(__file__).resolve().parents[1]
source = root/'work/kentron'
data = json.loads((root/'tools/map-source/kentron.json').read_text())
district = sh.Polygon(json.loads((root/'tools/kentron-boundary.json').read_text())['ring'])
tags = {i:t for i,t,_ in json.loads((source/'raw-districts.json').read_text())[3]}

def footprint(coords):
    return [(x/10, z/10) for x,z in zip(coords[::2], coords[1::2])]

rings = [footprint(c) for _,_,c in data['blocks']]
city = sh.STRtree([sh.Polygon(poly).buffer(0) for poly in rings])
doors = defaultdict(list)
kinds = ['yes','main','staircase','shop','service','secondary']
nodes = (osmium.FileProcessor(source/'armenia.osm.pbf')
         .with_filter(osmium.filter.EntityFilter(osmium.osm.NODE))
         .with_filter(osmium.filter.KeyFilter('entrance')))
for node in nodes:
    kind = node.tags.get('entrance')
    if kind not in kinds or not (44.45<node.lon<44.59 and 40.13<node.lat<40.255):
        continue
    x,z = (node.lon-44.515)*85160, (40.185-node.lat)*111040
    options = []
    for i in city.query(sh.Point(x,z),predicate='dwithin',distance=.55):
        ring = rings[i]
        sign = data['profiles'][i][8]
        for k,((a,b),(c,d)) in enumerate(zip(ring,ring[1:]+ring[:1])):
            length = hypot(c-a,d-b)
            if length<1.75:
                continue
            dx,dz = (c-a)/length,(d-b)/length
            along = dx*(x-a)+dz*(z-b)
            offset = dx*(z-b)-dz*(x-a)
            if abs(offset)>.55 or min(along,length-along)<.76:
                continue
            exit_point = sh.Point(x-dz*sign*1.1,z+dx*sign*1.1)
            if len(city.query(exit_point,predicate='intersects')):
                continue
            options.append((abs(offset), int(i), k, round(along*100)))
    if options:
        _,i,k,cm = min(options)
        doors[i].append([k,cm,kinds.index(kind)])

# Translate named colours to a weathered paint finish. Keep literal hex values.
colors = dict(tan='d2b48c',white='eee9df',grey='898886',yellow='eac47c',black='3b3938',
              maroon='873d37', silver='babcbe',red='aa4832',pink='dda898',brown='774531',
              darkgrey='605e5a',indianred='b5594c',beige='e0d1bb',slategray='708090',
              coral='e37d5f',darkred='81271b',lightgrey='c7c7c6')
def color(value):
    s = colors.get(value, value.removeprefix('#') if value else '')
    return int(s,16) if len(s)==6 else None

rows = {}
stats = Counter()
for i,(oid,_,coords) in enumerate(data['blocks']):
    t = tags.get(oid,{})
    wall,roof = color(t.get('building:colour')),color(t.get('roof:colour'))
    entries = []
    for k,cm,kind in sorted(doors[i]):
        if entries and entries[-1][0]==k and cm-entries[-1][1]<145:
            continue
        entries.append([k,cm,kind])
    if not (entries or wall or roof):
        continue
    key = f'{oid},{coords[0]},{coords[1]}'
    assert key not in rows
    rows[key] = [entries,wall,roof]
    for area in ['full','kentron'] if district.contains(sh.MultiPoint(rings[i]).centroid) else ['full']:
        stats.update({area+'Entries':len(entries),area+'Multi':int(len(entries)>1),
                      area+'Blocks':int(bool(entries)),area+'Wall':int(wall is not None),
                      area+'Roof':int(roof is not None)})
print(stats)
(root/'src/entranceSurvey.json').write_text(json.dumps(rows,separators=(',',':'))+'\n')
