"""Keep the original Nork wall surveys attached when a road clips a corner."""
from pathlib import Path
import json
import shapely as sh

def ring(c):
    return list(zip(c[::2],c[1::2]))

def key(i,c):
    return f'{i}:{c[0]}:{c[1]}'

def rekey(data):
    raw=Path(__file__).resolve().parent/'map-source'
    source=json.loads((raw/'nork-walls.json').read_text())
    pilot=json.loads((raw/'kentron.json').read_text())
    original={key(i,c):c for i,_,c in pilot['blocks']}
    current={}
    for i,_,c in data['blocks']:
        current.setdefault(i,[]).append(c)
    result={}
    changed=0
    for name,code in source.items():
        c=original[name]
        oid=int(name.split(':')[0])
        if c in current[oid]:
            result[name]=code
            continue
        # Multiple wings can share an ID. Follow the same physical wing.
        previous=sh.Polygon(ring(c)).buffer(0)
        def overlap(coordinates):
            return previous.intersection(sh.Polygon(ring(coordinates)).buffer(0)).area
        chosen=max(current[oid],key=overlap)
        if overlap(chosen)<previous.area/2:
            raise ValueError('Review Nork wall attachment '+name)
        old=ring(c)
        if len(code)!=len(old)+1:
            raise ValueError('Missing wall depths for '+name)
        edges=[sh.LineString([p,q]) for p,q in zip(old,old[1:]+old[:1])]
        depths=[]
        new=ring(chosen)
        for p,q in zip(new,new[1:]+new[:1]):
            # A surviving facade keeps its existing code even when its
            # end was shortened. Do not extend a balcony into a new cut.
            matches=[code[j+1] for j,edge in enumerate(edges)
                     if max(edge.distance(sh.Point(p)),edge.distance(sh.Point(q)))<=1.5]
            depths.append(min(matches) if matches else '0')
        target=key(oid,chosen)
        if target in result:raise ValueError('Duplicate survey '+target)
        result[target]=code[0]+''.join(depths)
        changed+=1
    if len(result)!=len(source):raise ValueError('Lost a Nork survey')
    print(len(result),'Nork surveys,',changed,'reattached after road cuts')
    return result
