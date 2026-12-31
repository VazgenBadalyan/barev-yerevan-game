"""Match named ground-floor OSM businesses to a nearby road-facing wall."""
from math import hypot
from shapely import Polygon, LineString, Point, STRtree
from shapely.geometry.polygon import orient
import osmium

def outlets(source, structures, roads, within=None):
    def points(c):
        return [(x/10,z/10) for x,z in zip(c[::2],c[1::2])]
    buildings=[Polygon(points(c)) for _,_,c in structures]
    index=STRtree(buildings)
    lines=[LineString(points(c)) for _,_,_,c in roads]
    network=STRtree(lines)
    foods={'cafe':12,'restaurant':14,'fast_food':13,'pub':14,'bar':14,'ice_cream':13}
    retail=dict(coffee=12,bakery=13,confectionery=13,clothes=16,boutique=16,shoes=17,
        bag=17,books=18,jewelry=19,watches=19,mobile_phone=20,electronics=20,
        optician=20,pastry=13,deli=13,tea=12,wine=14,chocolate=13)
    used=set()
    entries=[]
    nodes=osmium.FileProcessor(source,osmium.osm.NODE).with_filter(osmium.filter.KeyFilter('shop','amenity'))
    for node in nodes:
        if not node.location.valid() or not (within(node) if within else 44.46<node.lon<44.59 and 40.15<node.lat<40.255): continue
        t=node.tags
        kind=foods.get(t.get('amenity'),retail.get(t.get('shop')))
        if not kind or t.get('level','0') not in ('0','0;1'): continue
        name=t.get('name:hy') or t.get('name') or t.get('name:en')
        if not name or len(name)>41 or any(s in name for s in '<>&{}'):continue
        x,z=(node.lon-44.515)*85160,(40.185-node.lat)*111040
        if (-30<x<100 and -620<z<-380) or (640<x<820 and -3140<z<-2930):continue
        p=Point(x,z)
        matches=[]
        for i in index.query(p.buffer(9)):
            oid,h,_=structures[i]
            if h<3.2 or oid in [1267677,10790277,217848037]:continue
            b=buildings[i]
            if not b.is_valid or b.distance(p)>4:continue
            pts=list(orient(b).exterior.coords)
            for a,d in zip(pts,pts[1:]):
                u,v=d[0]-a[0],d[1]-a[1]
                l=hypot(u,v)
                if l<4.8:continue
                u,v=u/l,v/l
                w=min(l-.6,5.5+(node.id%6)*.8)
                t=max(w/2+.16,min(l-w/2-.16,(x-a[0])*u+(z-a[1])*v))
                cx,cz=a[0]+u*t,a[1]+v*t
                dist=hypot(x-cx,z-cz)
                if dist>13:continue
                q=Point(cx+v*.42,cz-u*.42)
                if any(buildings[j].contains(q) for j in index.query(q)):continue
                r=network.nearest(q)
                road=lines[r]
                near=road.interpolate(road.project(q))
                reach=q.distance(near)
                if reach>27 or (near.x-cx)*v-(near.y-cz)*u<reach*.47:continue
                if index.query(LineString([q,near]),predicate='intersects').size:continue
                if any((round((cx+u*a)*.25),round((cz+v*a)*.25)) in used for a in [-w*.42,0,w*.42]):continue
                depth=max(.27,min(1.5,reach-roads[r][1]/2-.35))
                # The extra service lane changes the nearest road, not
                # the earlier narrow frontage at Sushi Ninja Yerevan.
                if oid==32806993 and name=='Sushi Ninja Yerevan':
                    depth=min(depth,.35)
                matches.append((dist+reach*.28,oid,cx,cz,u,v,w,depth))
        if not matches:continue
        _,oid,x,z,u,v,w,depth=min(matches)
        # The nearest wall is the low stone house. The counter is one
        # bay west, under the dark metal roof next to the garage (BUZAND.md).
        if oid==1063692912 and name.strip()=='Coffee Boom' and abs(x+348)<.12:
            oid,x,z,u,v,name=1063692910,-356.5,476.7,.7574,.6529,"Sip n’ Go"
        for a in [-w*.42,0,w*.42]:used.add((round((x+u*a)*.25),round((z+v*a)*.25)))
        entries.append([int(oid),round(x*10),round(z*10),round(v,4),round(-u,4),round(w,1),round(depth,2),kind,name.strip()])
    return entries
