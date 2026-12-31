"""Resolve named gardens to their existing game polygons and find clear approaches."""
import json
from pathlib import Path
import osmium
import shapely as sh

# Section descriptions distinguish equal OSM names in search.
names={
32401461:"Lovers’ Park",15708613:"English Park",31650779:"2800th Anniversary Park",
31650778:"Children’s Park",31621517:"Shahumyan Garden",31625633:"Saryan Park",
134042190:"Komitas Park",32805923:"Diana Apcar Park",33292325:"Missak Manouchian Park",
56071051:"Student Park",56071073:"Abovyan Garden",84790699:"Cafesjian Sculpture Garden",
28321440:"Victory Park",1627860:"Tsitsernakaberd",31861365:"Circular Park · Poplavok",
31861367:"Circular Park · Friendship Hands",15815288:"Circular Park · 3",31861369:"Circular Park · 4",
31831913:"Circular Park · 5",31823591:"Circular Park · 6",31624085:"Circular Park · 7"
}
# Last two pairs are the viewpoint and its sight line.
visits={
31861365:[[324,-304],[331,-321],[338,-335],[351,-372]],
31861367:[[442,-276],[451,-268],[469.4,-262.1],[471.4,-268.4]],
31625633:[[-44,-204],[-59,-215],[-62,-228],[-66,-253]],
134042190:[[132,-206],[106,-205],[101,-225],[106,-244]],
31650778:[[-627,867],[-608,895],[-634,921],[-654,944],[-670,918]],
1627860:[[-2090,-51],[-2118,-58],[-2129,-87],[-2080,-91]],

32401461:[[-643,-745],[-644,-730],[-659,-728],[-674,-719],[-665,-709],[-669,-700],[-663,-695.5],[-665.8,-694.25],[-675.7,-689.82]],
15708613:[[-582,1086],[-583,1111],[-588,1142],[-583,1172],[-586,1197]],
31650779:[[-669,1059],[-662,1072],[-654,1072],[-674,1091]],
}
def nodes(c):
    return [(x/10,z/10) for x,z in zip(c[::2],c[1::2])]

def named_parks(source,data):
    parks=[sh.Polygon(nodes(c)).buffer(0) for w,c in data['parks']]
    lots=sh.STRtree([sh.Polygon(nodes(c)).buffer(0) for _,_,c in data['blocks']]+[p for (w,c),p in zip(data['parks'],parks) if w==2])
    paths=sh.STRtree([sh.LineString(nodes(c)) for _,c in data['paths']])
    roads=sh.STRtree([sh.LineString(nodes(c)) for *_,c in data['roads']])
    green=sh.STRtree(parks)
    features={}
    areas=osmium.FileProcessor(source).with_areas().with_filter(osmium.filter.EntityFilter(osmium.osm.AREA))
    for area in areas:
        if area.orig_id() not in names or area.tags.get('leisure') not in ('park','garden'):continue
        ring=max(area.outer_rings(),key=len)
        poly=sh.Polygon([((pt.lon-44.515)*85160,(40.185-pt.lat)*111040) for pt in ring]).buffer(0)
        features[area.orig_id()]=(area.tags.get('name:hy') or area.tags.get('name'),poly)
    out=[]
    for i,name in names.items():
        if i not in features:continue
        hy,p=features[i]
        k=int(max(green.query(p), key=lambda k: parks[k].intersection(p).area))
        assert data['parks'][k][0]==1
        route=visits.get(i)
        if not route:
            centre=p.representative_point()
            choices=[]
            for index in paths.query(p):
                line=paths.geometries[index]
                for j in range(1,10):
                    q=line.interpolate(j/10,normalized=True)
                    if not p.contains(q) or lots.geometries[lots.nearest(q)].distance(q)<3:continue
                    r=roads.nearest(q)
                    street=roads.geometries[r]
                    drop=street.interpolate(street.project(q))
                    if q.distance(drop)<data['roads'][r][1]/2+2:continue
                    if len(lots.query(sh.LineString([drop,q]),predicate='dwithin',distance=.64)):continue
                    focus=line.interpolate(min(1,j/10+.34),normalized=True)
                    if focus.distance(q)<1:continue
                    cost=centre.distance(q)+q.distance(drop)*.35- min(10,q.distance(focus))
                    choices.append((cost,[[round(a.x,1),round(a.y,1)]for a in [q,focus]]))
            if not choices:
                print('No clear approach',name)
                continue
            route=min(choices)[1]
        out.append([i,name,hy,k,route])
    print('Named park approaches',len(out))
    return out

if __name__=='__main__':
    root=Path(__file__).resolve().parents[1]
    cache=root/'work/kentron'
    output=root/'tools/map-source/kentron.json'
    data=json.loads(output.read_text())
    data['gardens']=named_parks(cache/'armenia.osm.pbf',data)
    output.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
