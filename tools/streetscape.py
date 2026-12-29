"""Retain geolocated public street furniture in the playable map extract."""
from collections import Counter
from pathlib import Path
import json
import math
import osmium
import shapely as sh

def streetscape(source, data, within=None):
    features = []
    def expand(c):
        return [(x/10, z/10) for x,z in zip(c[::2],c[1::2])]
    roads = [sh.LineString(expand(c)) for _,_,_,c in data['roads']]
    index = sh.STRtree(roads)
    nodes = osmium.FileProcessor(source).with_filter(
        osmium.filter.EntityFilter(osmium.osm.NODE)
    ).with_filter(osmium.filter.KeyFilter('natural','highway','amenity'))
    for n in nodes:
        if not (within(n) if within else 44.46<n.lon<44.59 and 40.15<n.lat<40.255):
            continue
        tags=n.tags
        kind=tags.get('natural') or tags.get('highway') or tags.get('amenity')
        if kind not in ('tree','bench','waste_basket','street_lamp','bus_stop','drinking_water','traffic_signals','crossing'):
            continue
        x=round((n.lon-44.515)*851600)
        z=round((40.185-n.lat)*1110400)
        pt=sh.Point(x/10,z/10)
        k=index.nearest(pt)
        road=roads[k]
        if road.distance(pt)>115:
            continue
        along=road.project(pt)
        a=road.interpolate(max(0,along-1.6))
        b=road.interpolate(along+1.6)
        angle=math.atan2(b.y-a.y,b.x-a.x)
        if (pt.x-a.x)*-math.sin(angle)+(pt.y-a.y)*math.cos(angle)>0:
            angle+=math.pi
        arg=0
        if kind=='tree':
            height=tags.get('height','').split(' ')[0]
            if height.isnumeric():
                arg=max(2,min(23,int(height)))
        elif kind in ('crossing','traffic_signals'):
            if road.distance(pt)>2 or data['roads'][k][1]<5:
                continue
            arg=round(data['roads'][k][1]*10)
        elif kind=='bus_stop':
            arg=int(tags.get('shelter')=='yes')
        elif kind=='bench' and tags.get('direction','').isdigit():
            angle=math.pi+math.radians(int(tags.get('direction')))
        features.append([kind,x,z,round(angle*100),arg])
    print('Street fixtures',Counter(q[0] for q in features))
    return features

if __name__=='__main__':
    root=Path(__file__).resolve().parents[1]
    out=root/'tools/map-source/kentron.json'
    data=json.loads(out.read_text())
    data['fixtures']=streetscape(root/'work/kentron/armenia.osm.pbf',data)
    out.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
