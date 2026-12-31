# /// script
# requires-python = ">=3.11"
# dependencies = ["osmium>=4", "shapely>=2.1"]
# ///
"""Audit the first district against original, unrounded OSM geometry.
Use --prepare to rebuild the input to finish-buildings, then npm run map.
The report command never changes the source files or downloads data.
"""
import argparse, csv, hashlib, json, math, re, statistics, subprocess
from collections import Counter, defaultdict
from pathlib import Path

import osmium
import shapely as sh

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT/'work/kentron'
PBF = WORK/'armenia.osm.pbf'
DIGEST = 'e325de476948c39fcce8fd33e1fb1322626698c2977e6e125f852d5f372019c1'
STAMP = '2026-12-16T21:21:18Z'
PLAN = ROOT/'tools/map-source/arabkir.json'
SKIP = {'roof', 'carport', 'shed', 'construction', 'ruins', 'greenhouse'}
HOUSE = {'house','detached','semidetached_house','terrace','residential'}
TAGS = {'building','building:part','height','building:levels','addr:street','addr:street:en',
        'addr:housenumber','roof:shape','roof:levels','building:material','entrance'}
# Each of these three hand-built houses has at least two tagged heights.
# Reconcile all the wings with the parent and its courtyard before assigning
# the maximum to the parent record. The renderer uses each individual count.
YERAZ={16234424:{579131187:10,1174149791:8},16234425:{952750298:8,1174146621:10},
       1201358637:{822961824:8,822961827:8,952750299:9,952750300:9,1174146636:8}}
LEVELS=ROOT/'src/yerazLevels.json'
# Duplicate exterior ways of two tagged 9-storey relations, see yerazPlan.
ALIAS = {1451403212:19850174,1451403214:19850175}
VARDANYAN = 1518979268
KHACHATRYAN = 52345378
KOMITAS_59 = 1312655673
CAPITAL = 'https://www.capitalbuild.am/en/projects/project/'
CAPITAL_LEVELS = {'A':18, 'B':20, 'C':18}
PARTIAL = {1286844373:10,1286844374:10,1286844375:14}
# A count belongs to a particular building. Store the address, including
# the suffix, so a new extract cannot silently move it to a neighbour.
# The first four houses are the A–D group in the October 2023 handover.
# The other three in the development have their own tagged counts.
CHARAGAYT = {952750302:'19/8-1', 952750304:'19/8-2', 952750301:'19/8-3', 952750303:'19/8-4'}
HANDOVER = 'https://www.gloopla.com/AM/Yerevan/108523877523750/Ճառագայթ-բնակելի-համալիր---Charagayt-Residential-Complex'
DEVELOPER = 'https://www.mlmining.am/en/complex/charagayt'
PROJECTS = {
    **{k:('Նիկողայոս Ադոնցի փողոց',number,14,HANDOVER) for k,number in CHARAGAYT.items()},
    1147935287: ('Մալխասյանց փողոց', '4', 14, 'https://cbs-construction.am/նախագծեր/մալխասյանց-4/'),
    # The mapped 35 × 15 m section has the plan's east ramp. Its basement is
    # below street level. Do not assign the residential tower's 14 floors.
    1231075952: ('Մալխասյանց փողոց', '6/1', 5, 'https://cbs-construction.am/նախագծեր/ավտոկայանատեղի/'),
}
# The city lists storeys and stops in different columns. Use storeys.
# Match the full street and number, including the Armenian letter suffix.
SCHEDULE_70='https://www.yerevan.am/uploads/media/default/0002/03/e38f73afafd413f7352118eab6bf8b534e4fe077.pdf#page=70'
SCHEDULE_76='https://www.yerevan.am/uploads/media/default/0002/17/54dbd58451be7e945ad00ba8dd2f22a3b3f9627d.pdf#page=76'
def city_records():
    accepted,open_items,original,cross_check,locations={},{},{},{},{}
    path=ROOT/'tools/map-source/arabkir-city.csv'
    with path.open(encoding='utf-8',newline='') as f:
        for row in csv.DictReader(f):
            k=int(row['id'])
            floors=int(row['municipal'])
            apply=row['decision']=='apply'
            if k in locations or row['decision'] not in {'review','apply'} or floors<1:
                raise ValueError(f'Invalid or repeated municipal record {k}')
            link=row['source']
            check=row['cross_check']
            if not link.startswith(('https://www.yerevan.am/','https://armeps.am/')) or (
                    (apply or check) and (not check.startswith('https://') or check==link)):
                raise ValueError(f'Check municipal evidence for {k}')
            target=accepted if apply else open_items
            target[k]=(row['street'],row['number'],floors,link)
            if row['original']:original[k]=int(row['original'])
            cross_check[k]=check
            locations[k]=row['location']
    return accepted,open_items,original,cross_check,locations

SCHEDULES,CONFLICTS,TAGGED,CORROBORATION,LOCATIONS=city_records()
ORIGINAL={k:v for k,v in TAGGED.items() if k in SCHEDULES}
# An internal POI can say which floor it occupies (level) as well as
# how many storeys the building has (building:levels). Only use the latter.
POINTS = {558534706: ('Գրիբոյեդով փողոց', '1/1', 5, 10284330817)}
# Distinct units at each exact address, checked 27–28 Dec
# 2026. Store only the building fact and links to its sources.
# Retain suffixes. In particular Mamikonyants 49/1 is a different tower.
KOCHAR='Հրաչյա Քոչար փողոց'
STREET_CHECKS = {
    389558415: ('Կոմիտասի պողոտա','27/1',5,
        'https://www.list.am/item/23739165',
        'https://www.list.am/en/item/23858372'),
    56995034: ('Կոմիտասի պողոտա','41/1',5,
        'https://www.list.am/en/item/24191210',
        'https://www.list.am/en/item/23795908'),
    50897612: ('Արամ Խաչատրյանի փողոց','1',9,
        'https://www.list.am/ru/item/995199288',
        'https://www.list.am/ru/item/23499072'),
    82669130: (KOCHAR,'14/1',5,
        'https://www.list.am/item/16584255',
        'https://www.list.am/item/995299372'),
    82669095: (KOCHAR,'14/2',5,
        'https://www.senyak.am/vardzov-5-senyakanoc-bnakaran-arabkirum--sv8',
        'https://wse.am/en/kupit/3-komn-arabkir-grachya-kochara-14-2-15202'),
    82669135: (KOCHAR,'22',5,
        'https://www.list.am/en/item/995486679',
        'https://www.list.am/item/995159147'),
    50917396: ('Հովսեփ Էմինի փողոց','2/1',5,
        'https://www.estate.am/en/3-rooms-apartment-sale-in-arabkir-yerevan-d121952',
        'https://tun.am/am/rent/city/apartment/roomed-apartment-area-57m-leased-by-2--yerevan-arabkir-2100'),
    559850683: ('Գևորգ Վարդանյան փողոց','30',6,
        'https://www.list.am/item/23526137',
        'https://www.list.am/item/23699653'),
    1002676434: ('Մարո Մարգարյան փողոց','9',8,
        'https://www.list.am/item/995354753',
        'https://www.list.am/item/995321499'),
    685199206: ('Մանուշյան փողոց','65',5,
        'https://www.list.am/item/995453980',
        'https://www.list.am/item/21606679'),
    140419352: ('Ավետ Ավետիսյան փողոց','4',5,
        'https://www.list.am/ru/item/23962586',
        'https://www.list.am/item/22382480'),
    49643679: ('Գյուլբենկյան փողոց','40',5,
        'https://www.list.am/item/995354538',
        'https://www.list.am/ru/item/24233163'),
    110777283: ('Մամիկոնյանց փողոց','54/1',5,
        'https://www.list.am/ru/item/21534257',
        'https://www.list.am/item/22576778'),
    81647414: ('Մամիկոնյանց փողոց','50',16,
        'https://www.list.am/item/995455046',
        'https://www.list.am/item/24152094'),
    48561253: ('Մամիկոնյանց փողոց','49',9,
        'https://wse.am/en/kupit/3-komn-arabkir-mamikonyantsa-49-19845',
        'https://www.list.am/en/item/24154042'),
}
# Keep single-source corrections provisional, even when another listing
# appears to advertise the same apartment. Never propagate to neighbours.
SINGLE_UNITS = {
    82669109: (KOCHAR,'14/3',5,'https://www.list.am/en/item/21670374'),
}
CHECKED = {
    **{k:d[2] for k,d in (SCHEDULES | PROJECTS | POINTS | STREET_CHECKS).items()},
    **{k:max(v.values()) for k,v in YERAZ.items()},
    **{k:9 for k in ALIAS},VARDANYAN:3,KOMITAS_59:max(CAPITAL_LEVELS.values()),
}

def xy(n):
    return [(n.lon-44.515)*85160, (40.185-n.lat)*111040]

def extent(n):
    return 44.45<n.lon<44.57 and 40.18<n.lat<40.26

def extract():
    with PBF.open('rb') as f:
        if hashlib.file_digest(f,'sha256').hexdigest()!=DIGEST:
            raise ValueError('Expected the pinned Armenia file from 16 December 2026')
    cache=WORK/('arabkir-v3-'+DIGEST[:12]+'.json')
    if cache.exists():return json.loads(cache.read_text())
    reader=osmium.FileProcessor(PBF).with_areas().with_filter(
        osmium.filter.EntityFilter(osmium.osm.AREA|osmium.osm.NODE))
    buildings,entrances,parts,points=[],[],[],[]
    outline=None
    for obj in reader:
        if obj.is_node():
            if obj.tags.get('building:levels') and extent(obj):
                points.append([obj.id,xy(obj),{k:v for k,v in obj.tags if k in TAGS}])
            if obj.tags.get('entrance') and obj.tags.get('entrance')!='no' and extent(obj):
                entrances.append([obj.id,obj.tags.get('entrance')])
            continue
        key=obj.orig_id()
        admin=not obj.from_way() and key==13404297
        if not admin and not obj.tags.get('building') and not obj.tags.get('building:part'):continue
        for outer in obj.outer_rings():
            n=next(iter(outer),None)
            if not n or not extent(n):continue
            ring=[xy(p) for p in outer]
            if admin:
                outline=ring
                continue
            tags={k:v for k,v in obj.tags if k in TAGS}
            holes=[[xy(p) for p in inner] for inner in obj.inner_rings(outer)]
            nodes=[n.ref for n in outer]
            row=[key,'way' if obj.from_way() else 'relation',tags,ring,holes,nodes]
            if tags.get('building'):buildings.append(row)
            if tags.get('building:part'):parts.append(row)
    if not outline or reader.header.get('osmosis_replication_timestamp')!=STAMP:
        raise ValueError('Unexpected source or missing municipal boundary')
    result=[outline,buildings,entrances,parts,points]
    cache.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')))
    return result

def positive(s):
    if not s:return None
    m=re.fullmatch(r'([0-9]+(?:[.][0-9]+)?)\s*(?:m)?',s.strip())
    if m and 0<float(m[1])<=300:return float(m[1])

def select(data):
    outline,buildings=data[:2]
    district=sh.Polygon(outline)
    sh.prepare(district)
    eligible,excluded={},[]
    for key,kind,tags,ring,holes,nodes in buildings:
        poly=sh.Polygon(ring)
        if not district.covers(poly.representative_point()):continue
        reason='exception' if key==19203229 else tags['building'] if tags['building'] in SKIP else 'under 18 m2' if poly.area<18 else ''
        if reason:
            excluded.append([kind,key,round(poly.area,3),reason])
            continue
        if key in eligible:
            raise ValueError(f'Additional outer polygon for {key}, inspect before counting')
        mid=poly.centroid
        eligible[key]=dict(source=kind,area=poly.area,kind=tags['building'],tags=tags,ring=ring,
                           x=mid.x,z=mid.y,holes=holes,nodes=nodes,levels=positive(tags.get('building:levels')),
                           height=positive(tags.get('height')))
    if len(eligible)!=6401:raise ValueError(f'Check source coverage. Got {len(eligible)} IDs')
    return eligible,excluded

def nearby(rows):
    # A single detached house should not inherit the height of an apartment
    # block on the opposite kerb. Choose the nearest tagged peers by use and
    # size. This is a display estimate only, never evidence for an audit.
    examples=defaultdict(list)
    for k,r in rows.items():
        if not r['levels']:continue
        if r['kind'] in HOUSE and r['area']<290:
            examples['house'].append(r)
        examples['small' if r['area']<290 else 'large'].append(r)
    trees={k:sh.STRtree([sh.Point(r['x'],r['z']) for r in values]) for k,values in examples.items()}
    for k,r in rows.items():
        if r['levels'] or r['height'] or k in CHECKED:continue
        small=r['area']<290
        kind=r['kind']
        group='house' if kind in HOUSE or (small and kind=='yes') else 'small' if small else 'large'
        candidates=[]
        point=sh.Point(r['x'],r['z'])
        for radius in (180,350,700,1500,9000):
            candidates=[]
            for i in trees[group].query(point,predicate='dwithin',distance=radius):
                other=examples[group][i]
                d=math.hypot(r['x']-other['x'],r['z']-other['z'])
                factor=abs(math.log(other['area']/r['area']))
                score=d+60*factor+(90 if group!='house' and other['kind']!=kind else 0)
                candidates.append((score,other['levels']))
            if len(candidates)>=5:break
        levels=[n for _,n in sorted(candidates)[:9]]
        if not levels:raise ValueError(f'No local examples for {k}')
        r['estimate']=max(1,round(statistics.median(levels)))
        if kind in {'garage','garages','kiosk','service','guardhouse','gazebo'}:r['estimate']=1
        # Both source doors on this small unclassified block are garages.
        # Preserve the one-storey silhouette of the paired bays on main.
        if k==1296646242:r['estimate']=1
        # Keep the untagged remainder provisional at the adjoining eaves.
        if k==KHACHATRYAN:r['estimate']=min(PARTIAL.values())
        if k in SINGLE_UNITS:r['estimate']=SINGLE_UNITS[k][2]
        r['samples']=len(levels)
        r['radius']=radius

def yeraz_levels(rows,parts):
    """Retain the existing courtyard plans, including their simplified
    exterior walls. Only add points where mapped wings meet a wall."""
    blocks=json.loads((ROOT/'src/yerazBlocks.json').read_text())
    wanted={k for wings in YERAZ.values() for k in wings}
    source={k:(sh.Polygon(ring,holes),positive(tags.get('building:levels')))
            for k,_,tags,ring,holes,_ in parts if k in wanted}
    c,s=math.cos(.519),math.sin(.519)
    def local(p):
        x,z=p[0]-737.4,p[1]+3074.4
        return (round(208+x*c+z*s,2),round(52-x*s+z*c,2))
    plans={}
    for key,ids in YERAZ.items():
        r=rows[key]
        parent=sh.Polygon(r['ring'],r['holes'])
        pieces=[source[k][0] for k in ids]
        union=sh.union_all(pieces)
        if (parent.symmetric_difference(union).area>.01 or
                sum(p.area for p in pieces)-union.area>.01 or r['levels'] or r['height']):
            raise ValueError(f'Incomplete or overlapping floor tags at {key}')
        block=blocks[str(key)]
        outer,garden=block['outer'],block.get('garden',[])
        outline=sh.Polygon(outer,[garden] if garden else [])
        vertices=list(map(tuple,outer+garden))
        walls=[(i+offset,sh.LineString([a,ring[(i+1)%len(ring)]]))
               for offset,ring in [(0,outer),(len(outer),garden)] for i,a in enumerate(ring)]
        rings=[[local(p) for p in sh.orient_polygons(poly,exterior_cw=True).exterior.coords[:-1]] for poly in pieces]
        lookup={p:i for i,p in enumerate(vertices)}
        cuts=[]
        for p,n in Counter(p for ring in rings for p in ring).items():
            if n<2 or p in lookup:continue
            point=sh.Point(p)
            i,line=min(walls,key=lambda pair:pair[1].distance(point))
            t=line.project(point,normalized=True)
            if line.distance(point)>.25 or not 0<t<1:
                raise ValueError(f'Review seam {p} at {key}')
            lookup[p]=len(vertices)
            cuts.append([i,round(t,6)])
            vertices.append(tuple(line.interpolate(round(t,6),normalized=True).coords[0]))
        sections=[]
        fitted=[]
        for k,ring in zip(ids,rings):
            indices=[lookup[p] for p in ring if p in lookup]
            poly=sh.Polygon([vertices[i] for i in indices])
            if (not poly.is_valid or poly.exterior.is_ccw or
                    poly.hausdorff_distance(sh.Polygon(ring))>.26 or source[k][1]!=ids[k]):
                raise ValueError(f'Review wing {k}')
            fitted.append(poly)
            sections.append([k,int(source[k][1]),indices])
        if (sh.union_all(fitted).symmetric_difference(outline).area>.001 or
                abs(sum(p.area for p in fitted)-outline.area)>.001):
            raise ValueError(f'Broken roof at {key}')
        plans[key]=dict(cuts=cuts,sections=sections)
    return plans

def komitas_towers(row,raw):
    # Capital Build, Komitas 59. A faces Tigranyan, B is the square
    # tower with the cut corner and C turns towards Komitas. Only the
    # floor numbers are checked. Upper setbacks are visual approximations
    # fitted to this map outline, not new cadastral or entrance data.
    c,=[ring for k,_,ring in raw['blocks'] if k==KOMITAS_59]
    if (row['tags'].get('addr:street')!='Կոմիտասի պողոտա'
            or row['tags'].get('addr:housenumber')!='59/12' or row['kind']!='yes'
            or row['levels'] or row['height'] or row['holes']
            or c!=[5250,-24674,5685,-24643,5667,-24391,6146,-24357,6232,-25559,
                   5935,-25580,5895,-25023,5486,-25052,5514,-25429,5306,-25444]):
        raise ValueError('Recheck Komitas 59/12 and all three towers')
    outline=sh.Polygon(coordinates(c))
    # Local metres along the street wall starting at its western end.
    (x,z),(u,v),*_=coordinates(c)
    length=math.hypot(u-x,v-z)
    a,b=(u-x)/length,(v-z)/length
    def point(s,t):
        return round(10*(x+a*s-b*t)),round(10*(z+b*s+a*t))
    plans={
        'A':[(.4,-.4),(32,-.4),(32,-22),(20.4,-22),(20.4,-76.8),(.5,-76.8)],
        'B':[(69,-65.9),(91.2,-65.9),(91.2,-94.8),(62.4,-94.8),(62.4,-72.5)],
        'C':[(44,24.9),(91.2,24.9),(91.2,-38.8),(65.5,-38.8),(65.5,-.8),(44,-.8)],
    }
    towers=[]
    shapes=[]
    for name,plan in plans.items():
        ring=[i for s,t in plan for i in point(s,t)]
        shape=sh.Polygon(coordinates(ring))
        if (not shape.is_valid or shape.exterior.is_ccw or not outline.contains(shape)
                or any(shape.intersects(other) for other in shapes)):
            raise ValueError(f'Recheck Komitas 59/12 tower {name}')
        shapes.append(shape)
        towers.append(dict(name=name,levels=CAPITAL_LEVELS[name],ring=ring))
    # Floors 1–2 are modelled together. The three basement levels do
    # not add height. Preserve the original ground walls and plot key.
    return dict(floors=2,towers=towers)

def upper_floor(rows,parts,base):
    # No. 6, Gevorg Vardanyan Street. The two tagged parts exactly cover
    # the parent. Use the game's existing exterior and the interior seam.
    mapped={k:(sh.Polygon(ring),positive(tags.get('building:levels')))
            for k,_,tags,ring,_,_ in parts if k in {540244245,540244249}}
    high,three=mapped[540244245]
    low,two=mapped[540244249]
    parent=sh.Polygon(rows[VARDANYAN]['ring'])
    if (three,two)!=(3,2) or high.intersection(low).area>.01 or high.union(low).symmetric_difference(parent).area>.01:
        raise ValueError('Recheck Vardanyan 6 before applying the stepped roof')
    ring,=[c for key,_,c in base['blocks'] if key==VARDANYAN]
    outline=sh.Polygon(coordinates(ring))
    assert ring[12:14]==[-2096,-18609] and ring[32:34]==[-2064,-18692]
    raised=ring[:14]+[-2087,-18617,-2080,-18639,-2078,-18664,-2066,-18664]+ring[32:]
    shape=sh.Polygon(coordinates(raised))
    assert outline.covers(shape) and shape.symmetric_difference(high).area/high.area<.02
    # Aram Khachatryan 3. The two low wings and the tower meet on the
    # east side. Fit the tower just inside the exported street wall. Do
    # not undo the road cut on the west, or count the remainder as checked.
    measured={k:sh.Polygon(c,holes) for k,kind,t,c,holes,_ in parts
              if k in PARTIAL and kind=='way' and positive(t.get('building:levels'))==PARTIAL[k]}
    parent=sh.Polygon(rows[KHACHATRYAN]['ring'])
    surveyed=sh.union_all(list(measured.values()))
    if (measured.keys()!=PARTIAL.keys() or not parent.covers(surveyed)
            or abs(sum(p.area for p in measured.values())-surveyed.area)>.01
            or not 684<parent.area-surveyed.area<685):
        raise ValueError('Recheck the three wings of Aram Khachatryan 3')
    base_ring,=[c for key,_,c in base['blocks'] if key==KHACHATRYAN]
    footprint=sh.Polygon(coordinates(base_ring))
    tower=[-19893,-20245,-19783,-20039,-19618,-20122,-19724,-20332]
    upper=sh.Polygon(coordinates(tower))
    if (not footprint.contains(upper) or upper.hausdorff_distance(measured[1286844375])>.26
            or any(footprint.intersection(p).area<.96*p.area for p in measured.values())):
        raise ValueError('Tower no longer fits the road-cleared footprint')
    return {KOMITAS_59:komitas_towers(rows[KOMITAS_59],base),
            VARDANYAN:dict(ring=raised,floors=2),
            KHACHATRYAN:dict(ring=tower,floors=min(PARTIAL.values()),peak=max(PARTIAL.values()))}

# The other eight inner rings belong to the dedicated Yeraz models.
# Compile the wells against the exact road-clipped walls used at runtime.
COURTS={1178508,1901777,2048732,3800328,2896865,3508050}
def court_plans(rows,raw):
    plans={}
    for key,_,outline in raw['blocks']:
        if key not in COURTS:continue
        outer=sh.Polygon(coordinates(outline))
        inner,=rows[key]['holes']
        ring=sh.orient_polygons(sh.Polygon([(round(x,1),round(z,1)) for x,z in inner]))
        if (not ring.is_valid or not outer.contains(ring) or ring.distance(outer.exterior)<2
                or ring.hausdorff_distance(sh.Polygon(inner))>.08):
            raise ValueError(f'Review courtyard walls at {key}')
        # Match the winding and decimetre grid of innerCourtPlans. Round
        # the camera first, then take a conservative radius to its wall.
        centre=sh.maximum_inscribed_circle(ring,tolerance=.01).coords[0]
        x,z=[round(v*10) for v in centre]
        radius=math.floor(sh.Point(x/10,z/10).distance(ring.exterior)*10)
        if radius<27:raise ValueError(f'Recheck camera clearance at {key}')
        plan=[round(v*10) for point in ring.exterior.coords[:-1] for v in point]
        plans[f'{key},{outline[0]},{outline[1]}']=[[x,z,radius,plan]]
    if len(plans)!=len(COURTS):raise ValueError('Missing or split Arabkir courtyard')
    return plans

def check_points(rows,points,by_address):
    for k,(street,number,floors,node) in POINTS.items():
        r=rows[k]
        footprint=sh.Polygon(r['ring'],r['holes'])
        matches=[(i,positive(t.get('building:levels'))) for i,pos,t in points
                 if (t.get('addr:street'),t.get('addr:housenumber'))==(street,number)
                 and footprint.contains(sh.Point(pos))]
        if (matches!=[(node,floors)] or by_address[street,number]!=[k]
                or r['levels'] or r['height'] or r['kind']!='hotel'):
            raise ValueError(f'Recheck the floor count on node {node} inside {k}')

# The road clearance pass moved these walls inward. Each source node
# still projects onto the same wall between its two original neighbours.
# A corner cut away entirely or facing another house is not a match.
SHIFTED_DOORS = {
    56995024: (2, 'yes', {7816845129,7816845128}),  # Komitas 48Ա
    50005042: (2, 'staircase', {11973573194,11973573203}),  # Komitas 20
    82681422: (2, 'yes', {11594276872}),  # Baghramyan 2nd lane, 10
    151533290: (9, 'yes', {13803297731}),  # Tolbukhin 3
    119521901: (3, 'yes', {13516633939}),  # Vagharshyan 14
    49774743: (0, 'yes', {7657965068}),  # Komitas 24
    82662790: (3, 'staircase', {12471974268, 12471974269, 12471974270}),  # Hrachya Kochar 7
    117953326: (5, 'staircase', {9771012281}),  # Sose 2
}

def setback_entries(key,ring,sign,source,types,walls):
    edge,kind,nodes=SHIFTED_DOORS[key]
    (a,b),(u,v)=ring[edge],ring[(edge+1)%len(ring)]
    length=math.hypot(u-a,v-b)
    dx,dz=(u-a)/length,(v-b)/length
    entries=[]
    for node in nodes:
        i=source['nodes'].index(node)
        x,z=source['ring'][i]
        before=source['ring'][i-1 if i else -2]
        after=source['ring'][i+1]
        along=dx*(x-a)+dz*(z-b)
        setback=sign*(dx*(z-b)-dz*(x-a))
        # The source wall must be parallel and extend on both sides.
        sides=[]
        for px,pz in [before,after]:
            run=dx*(px-x)+dz*(pz-z)
            if abs(dx*(pz-z)-dz*(px-x)) > .06*abs(run):
                raise ValueError(f'Review orientation at entrance {node}')
            sides.append(run)
        if (types[node]!=kind or min(sides)>-.8 or max(sides)<.8 or
                not .55<setback<2.4 or min(along,length-along)<.8):
            raise ValueError(f'Review setback at entrance {node}')
        # The two closest existing glass doors at Komitas 48A already
        # belong to shop windows. Register their actual centres. A new
        # doorway on the raw projection would erase the shops and signs.
        if key==56995024:
            measured,door={7816845129:(9.02,10.33),7816845128:(22.36,23.46)}[node]
            if abs(along-measured)>.01 or abs(length-101.378)>.01:
                raise ValueError(f'Recheck shop bays at {node}')
            along=door
        approach=sh.LineString([(a+dx*along-dz*sign*d,b+dz*along+dx*sign*d) for d in (.55,1.6)])
        if len(walls.query(approach,predicate='dwithin',distance=.4)):
            raise ValueError(f'Obstructed approach at entrance {node}')
        entry=[edge,round(along*100),2 if kind=='staircase' else 0]
        # Keep the existing front door design and its address plates.
        if key==56995024:entry.append('shop')
        if key in (49774743,117953326):entry.append('front')
        entries.append(entry)
    return entries

# Fit lost corners on the same wall, keyed to the surviving piece. At
# Kievyan 1 the road cut split the house. Both pieces have a separate door.
# The last two fields identify the first vertex and any pre-existing pin.
CUT_FRONTS = {
    1136634539: (10595627590, 'main', 1, [-26894,-8397], 0),  # Barbyus
    1136634542: (10908711410, 'yes', 6, [-26941,-8764], 0),
    117953300: (14079321133, 'main', 3, [-25142,-9496], 0),  # Kievyan 1
    117953371: (11473057740, 'staircase', 0, [-19246,-13416], 79),  # Kievyan 30
    1295604909: (12005712989, 'garage', 2, [-18745,-19917], 0),  # Aram Khachatryan
    1296646242: (12061042785, 'garage', 1, [-13995,-19086], 0),  # Vagharshyan
}

def fit_cut_front(key,ring,profile,source,types,walls):
    node,kind,edge,_,pin=CUT_FRONTS[key]
    i=source['nodes'].index(node)
    x,z=source['ring'][i]
    (a,b),(u,v)=ring[edge],ring[(edge+1)%len(ring)]
    length=math.hypot(u-a,v-b)
    dx,dz=(u-a)/length,(v-b)/length
    along=dx*(x-a)+dz*(z-b)
    setback=dx*(z-b)-dz*(x-a)
    if types[node]!=kind or profile[6]!=edge or profile[8]!=1 or profile[7]!=pin:
        raise ValueError(f'Review primary entrance {node}')
    if key==1296646242:
        # Two closed bays share the wall. Keep the surveyed left bay and
        # move the right one inward only enough for its leaves to fit.
        if not (5.12<length<5.16 and .85<length-along<.95 and abs(setback)<.06):
            raise ValueError(f'Review paired garage frontage at {node}')
        entry=[edge,round(length*100)-116,6]
    elif kind=='garage':
        if not (2.35<length<2.4 and abs(along-length/2)<.2 and 2.5<setback<2.55):
            raise ValueError(f'Review garage frontage at {node}')
        # The existing single bay already has a fitted gate and wicket.
        entry=[edge,round(length*50),6,'front']
    else:
        before=source['ring'][i-1 if i else -2]
        after=source['ring'][i+1]
        span=math.dist(before,after)
        parallel=abs(dx*(after[0]-before[0])+dz*(after[1]-before[1]))/span
        overrun=max(-along,along-length)
        # Endpoints rounded to decimetres can move 5 cm on each axis.
        if parallel<.999 or abs(setback)>math.hypot(.05,.05) or not 1.1<overrun<2.75 or length<6:
            raise ValueError(f'Review clipped corner at {node}')
        # Leave the corner gas meter, canopy and step clear of one another.
        cm=130 if along<0 else round(length*100)-130
        entry=[edge,cm,{'yes':0,'main':1,'staircase':2}[kind]]
        if key in (1136634539,1136634542,117953300):entry.append('front')
    centre=entry[1]/100
    approach=sh.LineString([(a+dx*centre-dz*d,b+dz*centre+dx*d) for d in (.55,2)])
    if len(walls.query(approach,predicate='dwithin',distance=.4)):
        raise ValueError(f'Obstructed approach at entrance {node}')
    return entry

def extra_entries(rows,types,raw):
    # The original city survey handles yes/main/staircase/shop/service/
    # secondary. These additional tags occur on actual perimeter nodes.
    # Require a clear approach and a unique wall on the same building.
    kinds={'home':0,'office':3,'garage':6}
    candidates={}
    for key,r in rows.items():
        for node,xy_node in zip(r['nodes'][:-1],r['ring'][:-1],strict=True):
            if key in CUT_FRONTS and node==CUT_FRONTS[key][0]:continue
            if types.get(node) in kinds:
                candidates.setdefault(key,[]).append((*xy_node,kinds[types[node]]))
    walls=sh.STRtree([sh.Polygon(coordinates(c)).buffer(0) for _,_,c in raw['blocks']])
    observed={}
    for i,(key,_,c) in enumerate(raw['blocks']):
        if key not in candidates and key not in SHIFTED_DOORS and key not in CUT_FRONTS:continue
        ring=coordinates(c)
        sign=raw['profiles'][i][8]
        entries=setback_entries(key,ring,sign,rows[key],types,walls) if key in SHIFTED_DOORS else []
        if key in CUT_FRONTS and c[:2]==CUT_FRONTS[key][3]:
            entries.append(fit_cut_front(key,ring,raw['profiles'][i],rows[key],types,walls))
        for x,z,kind in candidates.get(key,[]):
            options=[]
            clearance=1.15 if kind==6 else .76
            for k,((a,b),(u,v)) in enumerate(zip(ring,ring[1:]+ring[:1])):
                length=math.hypot(u-a,v-b)
                if length<2*clearance:continue
                dx,dz=(u-a)/length,(v-b)/length
                along=dx*(x-a)+dz*(z-b)
                if min(along,length-along)<clearance or abs(dx*(z-b)-dz*(x-a))>.3:continue
                exit_point=sh.Point(a+dx*along-dz*sign*1.1,b+dz*along+dx*sign*1.1)
                if len(walls.query(exit_point,predicate='dwithin',distance=.4)):continue
                options.append([k,round(along*100),kind])
            if len(options)==1:entries.extend(options)
        if entries:observed[f'{key},{c[0]},{c[1]}']=sorted(entries)
    return observed

def inputs(rows,parts,points,types):
    # The butcher shop misses the threshold if rounded to decimetres before
    # measuring (17.99 vs 18.064 m²). Fit the back to the existing neighbour.
    shop=rows[1320818609]
    assert 18<shop['area']<18.1 and shop['levels']==1 and shop['kind']=='retail'
    ring=[round(n*10) for p in shop['ring'][:-1] for n in p]
    assert ring==[-15300,-15535,-15283,-15503,-15239,-15526,-15256,-15558]
    ring[5]-=1
    by_address=defaultdict(list)
    for k,r in rows.items():
        by_address[r['tags'].get('addr:street'),r['tags'].get('addr:housenumber')].append(k)
    check_points(rows,points,by_address)
    for k,(street,number,floors,source) in SINGLE_UNITS.items():
        r=rows[k]
        if (by_address[street,number]!=[k] or r['kind']!='apartments' or r['levels'] or r['height']
                or k in CHECKED or k in CONFLICTS or r.get('estimate')!=floors):
            raise ValueError(f'Recheck provisional address at {k}')
    for k,(street,number,floors,source,link) in STREET_CHECKS.items():
        r=rows[k]
        # These apartment buildings have the generic building=yes
        # tag. Recheck the exact outline if a future extract changes it.
        kind='yes' if k in {110777283,140419352,49643679,389558415,56995034} else 'apartments'
        if (by_address[street,number]!=[k] or r['kind']!=kind or r['levels'] or r['height']
                or k in CONFLICTS or k in SCHEDULES or source==link or floors<1):
            raise ValueError(f'Recheck street evidence for {k}')
    for k,(street,number,floors,source) in (SCHEDULES | CONFLICTS).items():
        r=rows[k]
        if by_address[street,number]!=[k]:
            raise ValueError(f'Recheck municipal address {street} {number} against {source}')
        if r['levels']!=TAGGED.get(k) or r['height'] or r['levels']==floors:
            raise ValueError(f'Recheck the original count for {k}')
    for k,(street,number,floors,source) in PROJECTS.items():
        r=rows[k]
        t=r['tags']
        kind='yes' if k==1231075952 else 'apartments'
        if k in CHARAGAYT and (by_address[street,number]!=[k] or not 547<r['area']<548):
            raise ValueError(f'Recheck the first phase of Charagayt at {number}')
        if k==1231075952:
            # Require the ramp in the pinned footprint. The rectangular
            # apartment building alongside it has a similar postal address.
            shape=sh.Polygon(r['ring'])
            if not (670<shape.area<671 and shape.contains(sh.Point(-529,-2917))
                    and not shape.contains(sh.Point(-529,-2903))):
                raise ValueError('Recheck the ramp and the residential address')
        if (t.get('addr:street'),t.get('addr:housenumber'),r['kind'])!=(street,number,kind) or r['levels'] or r['height']:
            raise ValueError(f'Recheck {k} against {source}')
    for alias,owner in ALIAS.items():
        a=sh.Polygon(rows[alias]['ring'])
        b=sh.Polygon(rows[owner]['ring'])
        assert rows[owner]['levels']==9 and a.intersection(b).area/a.area>.95
    raw=json.loads((ROOT/'tools/map-source/kentron.json').read_text())
    return dict(timestamp=STAMP,sha256=DIGEST,shop=[1320818609,ring],checked=CHECKED,original=ORIGINAL,
                wings=upper_floor(rows,parts,raw),courts=court_plans(rows,raw),
                entries=extra_entries(rows,types,raw),
                estimates={k:r['estimate'] for k,r in sorted(rows.items()) if r.get('estimate')})

def coordinates(ring):
    return [(x/10,z/10) for x,z in zip(ring[::2],ring[1::2])]

def save_csv(file,rows,columns):
    with file.open('w',newline='',encoding='utf-8-sig') as f:
        table=csv.DictWriter(f,fieldnames=columns,extrasaction='ignore')
        table.writeheader()
        for row in rows:
            # A tag is text, even if a spreadsheet could interpret it as a formula.
            table.writerow({k:"'"+v if isinstance(v,str) and v.lstrip().startswith(('=','@','+','-')) else v
                            for k,v in row.items()})

def check_overlaps(rows):
    shapes=[sh.Polygon(r['ring']).buffer(0) for r in rows.values()]
    keys=list(rows)
    index=sh.STRtree(shapes)
    for i,p in enumerate(shapes):
        for j in index.query(p,predicate='intersects'):
            if j>=i:continue
            q=shapes[j]
            if p.intersection(q).area>.9*max(p.area,q.area):
                if ALIAS.get(keys[i])!=keys[j] and ALIAS.get(keys[j])!=keys[i]:
                    raise ValueError(f'Unreviewed overlap between {keys[i]} and {keys[j]}')
    return index,shapes,keys

def part_counts(rows,parts):
    tree,shapes,keys=check_overlaps(rows)
    evidence=defaultdict(list)
    for key,kind,tags,ring,holes,nodes in parts:
        levels=positive(tags.get('building:levels'))
        if not levels:continue
        p=sh.Polygon(ring,holes).buffer(0)
        for j in tree.query(p,predicate='intersects'):
            q=shapes[j]
            if keys[j]!=key and p.intersection(q).area>.9*p.area:
                evidence[keys[j]].append(f'{kind}/{key}={levels:g}')
    return evidence

def external_map(row):
    # Use only the pinned OSM footprint. A centroid can fall outside an L
    # or inside a courtyard. Keep the link separate from floor evidence.
    shape=sh.Polygon(row['ring'],row['holes'])
    if not shape.is_valid:shape=shape.buffer(0)
    point=shape.centroid
    if not shape.contains(point):point=shape.representative_point()
    lon=44.515+point.x/85160
    lat=40.185-point.y/111040
    pos=f'{lon:.7f}%2C{lat:.7f}'
    return f'https://yandex.com/maps/?ll={pos}&z=19&pt={pos}'

# A mapped doorway at a wall joint is ambiguous without a street view.
# Keep individual missing nodes in the review even when the house has a
# second entrance. Keys below refer to the pinned source, never a street name.
OPEN_DOORS = {
    12323984413: 'At the shop corner. Confirm which shop front has the opening.',
    1140982000: 'Office wall changes direction at the node. Confirm the bay.',
    4810494976: 'The inside corner of the house blocks the landing.',
    5029952801: 'Service door at the end of a short return. Confirm the side.',
    11985181016: 'Road cut removed two adjoining openings. Check the surviving frontage.',
    11974927710: 'Road cut removed two adjoining openings. Check the surviving frontage.',
    628893104: 'The approach overlaps building 1289326673.',
    1327730825: 'The landing on the retained wall would extend into the road.',
    9635370327: 'Inside the two-storey footprint 403402409 at street level.',
    11155601789: 'The remaining garage frontage turns sharply. Check which wall takes the gate.',
}

def match_entrances(r,q,parts,entrances):
    # Match within one original outline, including all its surviving pieces.
    # Do not assign a distant, ambiguous or already-used node to make up a count.
    nodes={n:(round(x,2),round(z,2)) for (x,z),n in zip(q['ring'][:-1],q['nodes'][:-1],strict=True)
           if n in entrances}
    moved=r['id'] in SHIFTED_DOORS or r['id'] in CUT_FRONTS
    pairs={}
    for part in parts:
        for pt in part['thresholds']:
            ranked=sorted((math.dist(xy,pt),n) for n,xy in nodes.items())
            distance,n=ranked[0]
            if (n in pairs or distance>(4.1 if moved else 1.25)
                    or len(ranked)>1 and ranked[1][0]-distance<.1):
                raise ValueError(f"Review ambiguous entrance {n} at {r['id']}")
            pairs[n]=(*pt,round(distance,2),part['plot'])
    checked=[]
    for n,(x,z) in nodes.items():
        u,v,delta,plot=pairs.get(n,('','','',''))
        checked.append(dict(id=r['id'],street=r['street'],number=r['number'],node=n,kind=entrances[n],
            source=f'https://www.openstreetmap.org/node/{n}',plot=plot,x=x,z=z,game_x=u,game_z=v,
            distance_m=delta,review=OPEN_DOORS.get(n,'')))
    return checked

def open_questions(records):
    # Review leads never enter the building compiler or the accepted counts.
    # Remove a question when its building has been verified or renumbered.
    unresolved={r['id']:r for r in records if r['needs_floor_check'] or r['floor_conflict']}
    questions={}
    for entry in json.loads((ROOT/'tools/map-source/arabkir-questions.json').read_text()):
        key=entry['id']
        row=unresolved.get(key)
        if (not row or key in questions or row['source_street']!=entry['street']
                or row['source_number']!=entry['number']):
            raise ValueError(f'Recheck the open question at building {key}')
        links=entry['sources']
        if (not entry['question'].strip() or not links or len(set(url for _,url in links))!=len(links)
                or any(not label.strip() or not url.startswith('https://') for label,url in links)):
            raise ValueError(f'Review the supporting links at building {key}')
        questions[key]=entry
    return questions

def review_page(folder,records,rows,recorded,port,survey,entrances):
    # Static, self-contained fieldwork aid. Nothing in this page or the CSVs
    # is served with the game. Escape source-provided names before embedding.
    questions=open_questions(records)
    save_csv(folder/'questions.csv',(
        dict(entry,label=label,url=url) for entry in questions.values() for label,url in entry['sources']
    ),['id','street','number','question','label','url'])
    compact=[]
    doors=[]
    for r in records:
        q=rows[r['id']]
        rings=[q['ring'],*q['holes']]
        coords=[[[round(x,2),round(z,2)] for x,z in ring] for ring in rings]
        parts=recorded[r['id']]
        item=dict(r,sourceRings=coords,drawn=[ring for p in parts for ring in [p['points'],*p.get('inner',[])]])
        if r['entrance']=='mapped':
            matches=match_entrances(r,q,parts,entrances)
            doors.extend(matches)
            item['nodes']=[[d['x'],d['z'],d['node'],d['game_x'],d['game_z']] for d in matches]
            item['openDoors']=[d['review'] for d in matches if not d['plot']]
            item['adjusted']=r['id'] in SHIFTED_DOORS or r['id'] in CUT_FRONTS
        if r['id'] in questions:item['review']=questions[r['id']]
        if r['id'] in SINGLE_UNITS:item['singleUnit']=True
        if r['id'] in YERAZ:
            # Place labels inside the actual roof sections. A centroid can
            # fall in a garden, especially on the longer C-shaped wings.
            building,=parts
            item['drawn']=building['roofRings']
            item['labels']=[]
            for poly,(part,floors,_) in zip(item['drawn'],building['sections'],strict=True):
                centre=sh.maximum_inscribed_circle(sh.Polygon(poly),tolerance=.05).coords[0]
                item['labels'].append([*centre,floors,part])
        if r['id']==KOMITAS_59:
            building,=parts
            item['towers']=[t['ring'] for t in building['towers']]
            item['labels']=[]
            for t in building['towers']:
                centre=sh.maximum_inscribed_circle(sh.Polygon(t['ring']),tolerance=.05).coords[0]
                item['labels'].append([*centre,t['levels'],t['name']])
        if r['id']==KHACHATRYAN:
            building,=parts
            item['raised']=building['upper']
            item['observed']=[]
            item['labels']=[]
            for part,floors in PARTIAL.items():
                polygon=survey[part]
                item['observed'].append([[round(x,2),round(z,2)] for x,z in polygon.exterior.coords])
                centre=sh.maximum_inscribed_circle(polygon,tolerance=.05).coords[0]
                item['labels'].append([*centre,floors,part])
            rest=sh.Polygon(q['ring']).difference(sh.union_all([survey[k] for k in PARTIAL]))
            item['labels'].append([*sh.maximum_inscribed_circle(rest,tolerance=.05).coords[0],'?',None])
        compact.append(item)
    open_doors=[d for d in doors if not d['plot']]
    if {d['node'] for d in open_doors}!=OPEN_DOORS.keys():
        raise ValueError('Check the outstanding entrance nodes against the survey')
    save_csv(folder/'entrances.csv',doors,doors[0].keys())
    save_csv(folder/'open-entrances.csv',open_doors,doors[0].keys())
    text=json.dumps(compact,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
    page=(ROOT/'tools/arabkir-review.html').read_text()
    if not 1<=port<=65535:raise ValueError('Expected a local port')
    local=f'http://127.0.0.1:{port}/play.html'
    page=page.replace('__GAME__',local).replace('__RECORDS__',text)
    (folder/'review.html').write_text(page)
    return len(doors),len(open_doors)

# Check the finished houseFacts models against independent evidence.
# Keep the original tags intact for comparison.
NORTHERN_RAY = {
    168360103: ('17', '168360103,1457,-18474'),
    168360111: ('18', '168360111,791,-18521'),
}
RAY_FLOORS = 'https://www.ebrd.com/home/news-and-events/news/2009/ebrd-supports-property-development-in-armenia.html'
RAY_SILHOUETTE = 'https://commons.wikimedia.org/wiki/File:Northern_Ray_residential_area.jpg'
RAY_PROJECT = 'https://elitegroup.am/en/projects/4/'
RAY_COUNT = 'https://skyscraperpage.com/b61509/yerevan/northern-ray'

RIO_MALL = 50900022
RIO_OPENING = 'https://tashir.ru/en/media/news/2017/otkrytie-pervogo-rio-v-armenii.html'
RIO_FRONT = 'https://commons.wikimedia.org/wiki/File:Rio_Mall_Yerevan_(1).jpg'
KOMITAS_12 = 117960825
BANK_PHOTO = 'https://commons.wikimedia.org/wiki/File:The_crossroads_of_Komitas-Gyulbenkyan-Kasyan_streets.jpg'
BANK_ADDRESS = 'https://ameriabank.am/Portals/0/IR/annual-reports/annual_report_2014_eng.pdf#page=131'
BANK_FLATS = ('https://kvartal.am/vardzakalutyun/bnakaranner/arabkir/2-senyakanoc-bnakaran-45-m2-komitasa-22297/',
              'https://www.list.am/en/item/995497072')

def audit(folder,rows,excluded,data,port,check_views):
    folder.mkdir(parents=True,exist_ok=True)
    city=json.loads((ROOT/'public/map/kentron.json').read_text())
    if city['timestamp']!=STAMP:raise ValueError('The built map uses a different snapshot')
    roads=[(city['names'][n][0],sh.LineString(coordinates(r))) for n,_,_,r in city['roads'] if city['names'][n][0]]
    index=sh.STRtree([line for _,line in roads])
    recorded=defaultdict(list)
    game=json.loads(subprocess.check_output(['node','tools/arabkir-runtime.mjs'],cwd=ROOT,input=json.dumps(list(rows)).encode()))
    for b in game:recorded[b['id']].append(b)
    entrances=set(dict(data[2]))
    wings=part_counts(rows,data[3])
    wing_ids={i for ids in YERAZ.values() for i in ids}
    survey={k:sh.Polygon(ring,holes) for k,_,_,ring,holes,_ in data[3] if k in wing_ids or k in PARTIAL}
    records=[]
    problems=[]
    for key,r in rows.items():
        parts=recorded[key]
        largest=max(parts,key=lambda b:sh.Polygon(b['points']).area,default={})
        tags=r['tags']
        model=largest.get('model','absent')
        point=sh.Point(r['x'],r['z'])
        label,line=roads[index.nearest(point)]
        street=largest.get('street') or tags.get('addr:street:en') or tags.get('addr:street')
        number=largest.get('number') or tags.get('addr:housenumber','')
        group=street or label
        floors=CHECKED.get(key) or r['levels']
        large=r['area']>=290
        if key in SCHEDULES:status='checked city record'
        elif key in PROJECTS:status='checked project'
        elif key in POINTS:status='checked address point'
        elif key in STREET_CHECKS:status='checked street references'
        elif key==VARDANYAN or key in YERAZ:status='checked wings'
        elif key in ALIAS:status='checked duplicate'
        elif r['levels']:status='source floors'
        elif r['height']:status='height only'
        elif large and wings[key]:status='mixed wings'
        else:status='estimate'
        # Main's per-outline façade notes can disagree with the original map.
        # Keep both counts. A visual decision never verifies a storey count.
        notes_by_plot=[(p['plot'],p['fact']) for p in parts if p.get('fact')]
        changed=[p for p in parts if r['levels'] and key not in ORIGINAL and p.get('floors')!=r['levels']]
        if any(not p.get('fact',{}).get('source') or p['fact'].get('floors')!=p.get('floors') for p in changed):
            problems.append(f'Changed tag {key}')
        if any(f.get('floors') and f['floors']!=p.get('floors') for p in parts if (f:=p.get('fact'))):
            problems.append(f'Lost façade record {key}')
        if key in CHECKED and any(p.get('floors')!=CHECKED[key] for p in parts):problems.append(f'Stale checked floor count {key}')
        if model=='absent':problems.append(f'Missing {key}')
        shapes=[sh.Polygon(p['points']).buffer(0) for p in parts]
        for i,p in enumerate(shapes):
            for q in shapes[:i]:
                if p.intersection(q).area>.5:problems.append(f'Duplicated part {key}')
        origin=sh.Polygon(r['ring']).buffer(0)
        visible=sh.union_all(shapes)
        if key in COURTS:
            origin=sh.Polygon(r['ring'],r['holes'])
            inner=largest.get('inner',[])
            if (len(parts)!=1 or len(inner)!=1 or largest.get('roof')
                    or sh.Polygon(inner[0]).hausdorff_distance(sh.Polygon(r['holes'][0]))>.08):
                problems.append(f'Check courtyard at {key}')
            else:
                visible=sh.Polygon(largest['points'],inner)
                if not visible.is_valid:raise ValueError(f'Courtyard crosses a wall at {key}')
        if key in YERAZ:
            origin=sh.Polygon(r['ring'],r['holes'])
            roofs=[sh.Polygon(ring) for ring in largest['roofRings']]
            visible=sh.union_all(roofs)
            for roof,(part,_,_) in zip(roofs,largest['sections'],strict=True):
                if not roof.is_valid or roof.hausdorff_distance(survey[part])>.27:
                    problems.append(f'Misaligned wing {part} at {key}')
            if (not isinstance(visible,sh.Polygon) or len(visible.interiors)!=len(r['holes'])
                    or abs(sum(p.area for p in roofs)-visible.area)>.01):
                problems.append(f'Overlapping wings or missing courtyard at {key}')
        coverage=origin.intersection(visible).area/origin.area
        notes=[]
        reference=PROJECTS.get(key) or SCHEDULES.get(key) or CONFLICTS.get(key) or STREET_CHECKS.get(key)
        cross_check=CORROBORATION.get(key,'')
        evidence=reference[3] if reference else ''
        if key in POINTS:evidence=f'https://www.openstreetmap.org/node/{POINTS[key][3]}'
        if key in NORTHERN_RAY:
            # The two matching stepped towers, excluding the townhouses and
            # the separate high-rises further along the avenue.
            expected,plot=NORTHERN_RAY[key]
            if (tags.get('addr:street')!='Հյուսիսային ճառագայթ' or tags.get('addr:housenumber')!=expected
                    or len(parts)!=1 or largest.get('plot')!=plot or largest.get('floors')!=16
                    or largest.get('fact',{}).get('floors')!=16 or floors or status!='estimate'):
                problems.append(f'Recheck Northern Ray building {expected} and floor record')
            floors=16
            status='checked tower pair'
            evidence=RAY_FLOORS
            cross_check=RAY_SILHOUETTE
            notes.append('Northern Ray. Two public floors plus fourteen residential levels. Three underground parking levels excluded. The tower walls follow the map outlines.')
        if key==RIO_MALL:
            if ((tags.get('addr:street'),tags.get('addr:housenumber'),r['levels'])!=('Վահրամ Փափազյան փողոց','8',4)
                    or len(parts)!=1 or changed!=parts or largest.get('floors')!=3
                    or largest.get('plot')!='50900022,-9214,-18985'):
                problems.append('Recheck Rio Mall outline and above-ground floors')
            evidence=RIO_OPENING
            cross_check=RIO_FRONT
            floors=3
            status='checked opening record'
            notes.append('Rio Mall. Three floors at Papazyan 8 in the opening record. Retain the original four in the source column.')
        if key==KOMITAS_12:
            evidence=BANK_PHOTO
            # The tower at 12/1 has its own parcel. Only this corner carries
            # the bank sign, with four residential rows above the shops.
            if ((tags.get('addr:street'),tags.get('addr:housenumber'),r['levels'])!=('Կոմիտասի պողոտա','12',6)
                    or len(parts)!=1 or changed!=parts or largest.get('floors')!=5
                    or largest.get('plot')!='117960825,-16567,-17932'):
                problems.append('Recheck Komitas 12 parcel and floor count')
            floors=5
            status='checked photo and address'
            cross_check=BANK_FLATS[0]
            notes.append('Komitas 12. Four residential levels above the bank. Two address listings agree on five floors. Original map tag 6. Do not transfer to 12/1.')
        if key in STREET_CHECKS:
            cross_check=reference[4]
            if key==50897612:notes.append('Aram Khachatryan 1. Third and fourth floor apartments of 74 and 80 m² agree on nine storeys. Checked 28 December 2026.')
            elif key==389558415:notes.append('Komitas 27/1. Apartments of 75 and 54 m² on the third and fourth floors both give five storeys. Checked 28 December 2026.')
            elif key==56995034:notes.append('Komitas 41/1. First and third floor apartments of 118 and 50 m² both specify five storeys. Checked 28 December 2026.')
            elif key==81647414:notes.append('Mamikonyants 50. A 120 m² fifteenth-floor flat and a 70 m² thirteenth-floor flat both give sixteen storeys. Checked 28 December 2026.')
            elif key==559850683:notes.append('Gevorg Vardanyan 30. Second-floor apartments with two rooms (60 m²) and three rooms (100 m²) both give six storeys. Checked 28 December 2026.')
            elif key==1002676434:notes.append('Maro Margaryan 9. The 85 m² seventh-floor and 90 m² third-floor apartments both give eight storeys. Checked 28 December 2026.')
            elif key==685199206:notes.append('Manushyan 65. The second-floor and third-floor apartments both give five storeys. Checked 28 December 2026.')
            elif key==110777283:notes.append('Mamikonyants 54/1. Third-floor and fourth-floor apartments of 97 m² and 50 m² both specify five storeys. Number 54 has four. Checked 28 December 2026.')
            elif key==140419352:notes.append('Avet Avetisyan 4. A 180 m² second-floor flat and a 62 m² fourth-floor flat give five storeys. Checked 28 December 2026.')
            elif key==49643679:notes.append('Gyulbenkyan 40. The first-floor 75 m² and fifth-floor 110 m² flats give five storeys. Checked 28 December 2026.')
            elif key==82669130:notes.append('Kochar 14/1. A 70 m² second-floor flat and a 78 m² third-floor flat both give five storeys. Checked 28 December 2026.')
            elif key==82669095:notes.append('Kochar 14/2. Third and fourth floor apartments independently specify five storeys. Checked 28 December 2026.')
            elif key==82669135:notes.append('Kochar 22. A lower-level office and a third-floor apartment agree on five storeys. Checked 28 December 2026.')
            else:notes.append('Two apartment records at the exact street number agree on total storeys. Checked 27 December 2026.')
        if key in SINGLE_UNITS:
            evidence=SINGLE_UNITS[key][3]
            notes.append('One unit suggests five storeys. Provisional pending independent confirmation.')
        if key in CHARAGAYT:
            notes.append('First phase of Charagayt. The handover lists 14 storeys for all four houses.')
            cross_check=DEVELOPER
        if key in POINTS:
            notes.append('The address point inside the hotel lists five storeys. Its own level is zero.')
        if key==117953330:
            # The listing may use a nearby address. Verify the parcel before
            # changing the building facing Barekamutyun Square.
            if tags.get('addr:housenumber')!='19' or largest.get('plot')!='117953330,-19369,-14167':
                problems.append('Recheck Kievyan 19 reference')
            evidence='https://commons.wikimedia.org/wiki/File:Barekamutyun_Square,_Yerevan.jpg'
            cross_check='https://www.list.am/item/24260667'
            notes.append('Four levels on the square frontage, five in a listing at number 19. Check the street corner and rear wing before accepting either count.')
        if key==KOMITAS_59:
            towers=largest.get('towers',[])
            if (len(parts)!=1 or largest.get('base')!=7.33 or largest.get('height')!=65.65
                    or largest.get('plot')!='1312655673,5250,-24674' or len(towers)!=3
                    or {t['name']:t['levels'] for t in towers}!=CAPITAL_LEVELS
                    or any(abs(t['height']-(3.24*t['levels']+.85))>.001 for t in towers)):
                problems.append('Recheck the three towers at Komitas 59/12')
            status='checked project wings'
            evidence=CAPITAL+'project-1'
            cross_check=CAPITAL+'1/building/building-b'
            notes.append('A and C have 18 floors, B has 20. The first residential plans start on floor 3. The common base and upper setbacks are approximate. Check the courtyard and door positions separately.')
        if key==KHACHATRYAN:
            if (largest.get('base')!=33.25 or largest.get('height')!=46.21 or largest.get('estimate')!=10
                    or floors or largest.get('floors') or not largest.get('upper')
                    or sh.Polygon(largest['upper']).hausdorff_distance(survey[1286844375])>.26):
                problems.append('Incorrect tower or unverified base at Aram Khachatryan 3')
            notes.append('Two 10-storey wings and a 14-storey tower. The remaining 684 m² (?) use ten floors provisionally.')
            cross_check='https://www.capitalbuild.am/storage/files/aram-khachatryan-shinararvouthyan-thvouyltvvouthyvoun.pdf'
        if key==1492612857:
            notes.append('Park Avenue has four buildings with 12, 14 and 16 floors. Check the outline by section.')
            cross_check='https://promgroup.am/en/project/park-avenue/'
        if LOCATIONS.get(key):notes.append(LOCATIONS[key])
        if key in CONFLICTS:
            notes.append(f'Municipal schedule lists {reference[2]} storeys. Check entrances and identity before applying it.')
        if key in ORIGINAL:notes.append(f"Changed from {r['levels']:g} to {floors} floors.")
        if key in SCHEDULES:notes.append('The city floor count matches an independent address listing.')
        if key in YERAZ:
            notes.append('Numbers on the plan show the floor count of each wing.')
            applied={i:n for i,n,h in largest.get('sections',[])}
            if applied!=YERAZ[key] or abs(largest['height']-max(h for i,n,h in largest['sections']))>.01:
                problems.append(f'Stale Yeraz wings {key}')
        if key==VARDANYAN:notes.append('two-storey base with surveyed third floor')
        if key==1231075952:notes.append('parking ramp, five floors above ground and one basement. Check the extension beyond the mapped outline')
        if key==1147936319:notes.append('conflicting tower addresses and floor counts, confirm the original plan')
        if model=='alias':
            owner=ALIAS.get(key,1201358637 if key==1357691302 else None)
            if owner not in recorded:problems.append(f'No owner for {key}')
            notes.append(f'suppressed in favour of {owner}')
        if model=='kerb site':notes.append('hand-built beside the road')
        if model=='Yeraz' and key not in YERAZ:notes.append('hand-built Yeraz house')
        if len(parts)>1:notes.append('separate pieces after road clearance')
        if key==1320818609:notes.append('restored before rounding, rear vertex adjusted 0.1 m')
        if coverage<.85:notes.append('review clipped footprint')
        if r['holes'] and not any(p['courts'] for p in parts):problems.append(f'Missing inner ring at {key}')
        if key in COURTS:notes.append('mapped courtyard with interior walls and camera')
        if tags.get('building:levels') and not r['levels']:notes.append('invalid floor tag')
        marked=bool(entrances.intersection(r['nodes']))
        door=any(p['entrance'] for p in parts)
        if key in CUT_FRONTS:
            if not marked or not door:problems.append(f'Missing fitted entrance at {key}')
            notes.append('approximate entrance on surviving frontage after road clearance')
        if key==56995024:notes.append('two approximate matches to the existing glass shop doors')
        if key==403402406:notes.append('entrance node inside the two-storey footprint 403402409')
        if marked and not door:notes.append('mapped entrance needs a clear wall and approach')
        roof=next((p['roof'] for p in parts if p['roof']),tags.get('roof:shape',''))
        facade='custom' if model in ('Yeraz','kerb site') else 'owner' if model=='alias' else 'unverified'
        estimate=largest.get('study') or largest.get('estimate') or r.get('estimate')
        records.append(dict(street=group,grouping='address' if street else 'nearest road',number=number,
            id=key,source=f"https://www.openstreetmap.org/{r['source']}/{key}",kind=r['kind'],
            area_m2=round(r['area'],2),large=int(large),model=model,pieces=len(parts),
            retained_pct=round(100*coverage,1),notes=' | '.join(notes),floor_basis=status,
            floors=floors,source_floors=r['levels'],cross_check=cross_check,
            reference=evidence,
            floor_conflict=int(key in CONFLICTS or key==117953330 or (bool(changed) and key not in (KOMITAS_12,RIO_MALL))),
            visual_sources=' | '.join(f"{plot} {f.get('source','')}" for plot,f in notes_by_plot),
            visual_floors=' | '.join(f"{plot} {f['floors']}" for plot,f in notes_by_plot if f.get('floors')),
            game_floors=' | '.join(str(p.get('floors') or '') for p in parts),
            municipal_floors=reference[2] if key in SCHEDULES or key in CONFLICTS else '',
            source_street=tags.get('addr:street',''),source_number=tags.get('addr:housenumber',''),
            part_tags=' | '.join(wings[key]),height_tag_m=r['height'],
            provisional_floors=estimate if not floors and not r['height'] else '',
            rendered_m=' / '.join(str(h) for h in sorted({round(t['height'],2) for t in largest['towers']})) if key==KOMITAS_59
                else ' / '.join(str(h) for h in sorted({h for _,_,h in largest['sections']})) if key in YERAZ
                else ' / '.join(str(h) for p in parts for h in (p.get('base'),round(p['height'],2)) if h),
            address='complete' if street and number else 'incomplete',
            entrance='mapped' if marked else 'model' if door else 'unknown',
            entrance_in_game=int(door),roof=roof or 'unknown',facade=facade,
            material=tags.get('building:material',''),needs_floor_check=int(large and not floors),
            plots=' | '.join(p['plot'] for p in parts),
            street_views=' | '.join(p['plot'] for p in parts if p['visit']),
            yandex_map=external_map(r)))
    records.sort(key=lambda r:(r['street'],r['number'],r['id']))
    pending=[r for r in records if r['needs_floor_check']]
    save_csv(folder/'buildings.csv',records,records[0].keys())
    save_csv(folder/'pending.csv',pending,records[0].keys())
    unresolved=[r for r in records if r['needs_floor_check'] or r['floor_conflict']]
    save_csv(folder/'unresolved.csv',unresolved,records[0].keys())
    save_csv(folder/'checked.csv',[r for r in records if r['floor_basis'].startswith('checked ')],records[0].keys())
    save_csv(folder/'municipal.csv',[r for r in records if r['id'] in SCHEDULES],records[0].keys())
    save_csv(folder/'conflicts.csv',[r for r in records if r['floor_conflict']],records[0].keys())
    save_csv(folder/'exceptions.csv',[r for r in records if r['notes']],records[0].keys())
    fields=['source','id','area_m2','reason']
    save_csv(folder/'excluded.csv',[dict(zip(fields,row)) for row in excluded],fields)
    groups=defaultdict(list)
    for r in records:groups[r['street']].append(r)
    summary=[]
    for street,group in groups.items():
        summary.append(dict(street=street,buildings=len(group),nearest_only=sum(r['grouping']=='nearest road' for r in group),
            large=sum(r['large'] for r in group),pending=sum(r['needs_floor_check'] for r in group),
            floor_conflicts=sum(r['floor_conflict'] for r in group),
            address_missing=sum(r['address']!='complete' for r in group),entrance_unknown=sum(r['entrance']=='unknown' for r in group),
            roof_unknown=sum(r['roof']=='unknown' for r in group),facade_unverified=sum(r['facade']=='unverified' for r in group),
            missing_floors=sum(not r['floors'] for r in group)))
    summary.sort(key=lambda r:(-r['pending'],r['street']))
    save_csv(folder/'streets.csv',summary,summary[0].keys())
    if check_views:
        keys=[p['plot'] for p in game if p['visit']]
        result=subprocess.run(['node','--conditions=regional','tools/check-plot-starts.mjs'],
                              cwd=ROOT,input=json.dumps(keys).encode(),stdout=subprocess.PIPE)
        if result.returncode:
            raise ValueError(f"Check streamed views in the local game. {result.stdout[:350]!r}")
        counts=json.loads(result.stdout)
        if counts['checked']!=len(keys) or counts['issues']:
            raise ValueError('Incomplete check of streamed street views')
        print(counts['checked'],'street views checked in',counts['groups'],'distinct regions')
    counts=review_page(folder,records,rows,recorded,port,survey,dict(data[2]))
    report(folder,summary,records,pending,excluded,problems,counts)
    if problems:raise ValueError(problems[:8])

def report(folder,summary,records,pending,excluded,problems,counts):
    nodes,unmatched=counts
    n=len(records)
    basis=Counter(r['floor_basis'] for r in records)
    views_ready=sum(bool(r['street_views']) for r in records)
    mapped=sum(r['entrance']=='mapped' for r in records)
    placed=sum(r['entrance']=='mapped' and r['entrance_in_game'] for r in records)
    models=Counter(r['model'] for r in records)
    count=lambda name:sum(r[name] for r in summary)
    split=sum(r['pieces']>1 for r in records)
    pct=lambda x:f'{x:,} ({100*x/n:.2f}%)'
    large=count('large')
    unresolved=sum(bool(r['needs_floor_check'] or r['floor_conflict']) for r in records)
    table='\n'.join(f"| {r['street']} | {r['buildings']} | {r['nearest_only']} | {r['pending']} | {r['large']} |" for r in summary[:12])
    views='\n\n'.join(f'![{label}]({slug}.png)' for slug,label in [('adonts','Adonts Street'),('yeraz','Yeraz'),('komitas','Komitas Avenue'),('square','Republic Square')] if (folder/(slug+'.png')).exists())
    text=f"""# Arabkir building review

**Local review only.** {len(pending):,} of {large:,} large source footprints lack a checked floor count. {sum(r['floor_conflict'] for r in records)} buildings have conflicting records, including {sum(r['floor_conflict'] for r in pending)} in that queue. {len(problems)} unexplained differences between the map and the game. Keep this district in review.

## Coverage

Main supplies visual notes on {sum(bool(r['visual_sources']) for r in records)} buildings. The [building table](buildings.csv) keeps the plot keys, sources, original tags and rendered floor counts separately. The [conflict list](conflicts.csv) includes visual corrections where the rendered floors differ from the map. An approximate style, neighbourhood estimate or unsourced count cannot settle a conflict.

The [pinned OpenStreetMap snapshot](https://www.openstreetmap.org/copyright) has {n:,} eligible IDs. The runtime contains {n-models['absent']:,} of them, including {models['kerb site']} hand-built roadside buildings and {models['Yeraz']} Yeraz houses. {split} source outlines have multiple pieces. Road clearance can split a wall. Each ID counts once. {models['alias']} extra source outlines are suppressed in favour of their owners. Two cover the same area as their relations and the third is a wing at Yeraz 4/3.

The Gyulbenkyan shop measures 18.064 m² before rounding. Its exported footprint had missed the 18 m² threshold. The back now clears the adjacent wall. The front faces the lane.

[Compare the outlines](review.html) · [All buildings](buildings.csv) · [Street totals](streets.csv) · [Floor checks](pending.csv) · [Conflicting records](conflicts.csv) · [Splits, clipping and corrections](exceptions.csv) · [{len(excluded)} exclusions](excluded.csv)

The [combined review list](unresolved.csv) contains {unresolved:,} distinct buildings. Select **All open floor checks** to review them once each. Search by source ID, English street or the original street and number in Armenian. For buildings without an address, a nearby road only helps locate the outline. In the case of a dispute, compare the source tag and the municipal record separately.

Six more buildings now preserve their mapped inner rings. Open the overhead view and choose **Courtyard** to inspect them. The roof opening and the inside collision walls share the same vertices. Interior finishes are illustrative. No through passage has been assumed.

Select [Open questions with sources](review.html#questions) to compare the [unresolved address references](questions.csv) with the outline and neighbouring buildings. Each question stays open until its own building is identified and checked. The links have no effect on the game or the totals.

## Height evidence

| Evidence | Eligible IDs | Interpretation |
| --- | ---: | --- |
| Source floor tag | {pct(basis['source floors'])} | Includes disputes still under review |
| Checked against a completed project | {pct(basis['checked opening record'])} | [Rio Mall at Papazyan 8]({RIO_OPENING}) has three floors in the developer’s opening record. The [façade]({RIO_FRONT}) identifies the mall. Preserve the original four in the source column. |
| Checked tower pair | {pct(basis['checked tower pair'])} | Northern Ray 17 and 18, 16 above-ground levels each |
| Checked against a street photograph and an exact address | {pct(basis['checked photo and address'])} | Komitas 12, five above-ground levels |
| Checked against the matching parent relation | {pct(basis['checked duplicate'])} | Same building, no extra geometry |
| Checked against separate building plans | {pct(basis['checked project wings'])} | Komitas 59/12, three distinct towers |
| Checked from mapped wings | {pct(basis['checked wings'])} | Gevorg Vardanyan 6 and three houses on Adonts Street |
| Checked against an interior address point | {pct(basis['checked address point'])} | [Griboyedov 1/1](https://www.openstreetmap.org/node/10284330817) has a building floor count of five on the matching point inside the hotel |
| Checked against the developer’s project record | {pct(basis['checked project'])} | [Malkhasyants 4]({PROJECTS[1147935287][3]}), 13 residential storeys above one public storey. The [Malkhasyants 6/1 parking structure]({PROJECTS[1231075952][3]}) has five storeys above ground and one basement. Four houses at Adonts 19/8 have 14 storeys each |
| Checked against municipal schedules | {pct(basis['checked city record'])} | [{len(ORIGINAL)} corrections and {len(SCHEDULES)-len(ORIGINAL)} new counts](municipal.csv), including nine storeys each at [Adonts 17/4](https://www.list.am/en/item/23966163) and [Shahsuvaryan 8Ա](https://www.senyak.am/en/2-senyakanoc-bnakarani-vacharq-arabkirum--ql22) |
| Checked against separate address references | {pct(basis['checked street references'])} | [Hovsep Emin 2/1]({STREET_CHECKS[50917396][3]}) has five storeys ([second reference]({STREET_CHECKS[50917396][4]})). [Mamikonyants 49]({STREET_CHECKS[48561253][3]}) has nine ([second reference]({STREET_CHECKS[48561253][4]})). The sixteen-storey building at 49/1 has a separate outline. At [number 50]({STREET_CHECKS[81647414][3]}) a fifteenth-floor flat and a [thirteenth-floor flat]({STREET_CHECKS[81647414][4]}) each give sixteen storeys. See also Hrachya Kochar below. |
| Height tag only | {pct(basis['height only'])} | A height alone does not establish a floor count |
| Estimated, including mixed wings | {pct(basis['estimate']+basis['mixed wings'])} | Provisional display only |

At Northern Ray 17 and 18 the [project lender]({RAY_FLOORS}) counts two commercial and 14 residential levels above ground in each tower. The [developer]({RAY_PROJECT}) shows 14 floors in its listing. The [completed pair]({RAY_COUNT}) and the [photograph by Armineaghayan]({RAY_SILHOUETTE}) support 16 above ground. The visible stack includes two base levels, 13 repeating balcony rows and the recessed level under the roof. Keep both existing 16-level models. The exact angle, finishes and unseen sides still need review.

At [Komitas 12]({BANK_ADDRESS}) the Ameriabank address identifies the bank in the [junction photograph by Zyzzzzzy]({BANK_PHOTO}). Four residential floors stand over the shops. The [first listing]({BANK_FLATS[0]}) and [second listing]({BANK_FLATS[1]}) at number 12 both describe five floors. Keep the existing five-storey façade. Preserve the original six-storey tag in the source column. The tower at 12/1 remains disputed.

At [Aram Khachatryan 1]({STREET_CHECKS[50897612][3]}) a third-floor apartment of 74 m² and a [fourth-floor apartment]({STREET_CHECKS[50897612][4]}) of 80 m² both give nine storeys. A [second-floor apartment](https://www.list.am/ru/item/995497153) gives the same count. Number 3 has separate wings and remains open.

On Komitas Avenue the [third-floor flat at 27/1]({STREET_CHECKS[389558415][3]}) and a [fourth-floor flat]({STREET_CHECKS[389558415][4]}) give five storeys. At [41/1]({STREET_CHECKS[56995034][3]}) a first-floor apartment and a [third-floor apartment]({STREET_CHECKS[56995034][4]}) also give five. Each suffix has its own mapped outline.

At [Avet Avetisyan 4]({STREET_CHECKS[140419352][3]}), a second-floor flat and a [fourth-floor flat]({STREET_CHECKS[140419352][4]}) give five storeys. At [Gyulbenkyan 40]({STREET_CHECKS[49643679][3]}) the first and [fifth floors]({STREET_CHECKS[49643679][4]}) agree on five. The [fourth-floor record](https://www.list.am/item/995298910) agrees too. A [detached house](https://www.list.am/ru/item/23874293) listed at the same address on a 296 m² lot cannot match this apartment building’s 911 m² footprint.

At [Mamikonyants 54/1]({STREET_CHECKS[110777283][3]}), a 97 m² unit on the third floor and a [50 m² unit]({STREET_CHECKS[110777283][4]}) on the fourth both give five storeys. A [first-floor unit](https://www.list.am/en/item/995182732) agrees. The neighbouring [number 54](https://www.openstreetmap.org/way/110777281) keeps its own four-storey record.

At [Gevorg Vardanyan 30]({STREET_CHECKS[559850683][3]}) two different units on the same floor give [six storeys]({STREET_CHECKS[559850683][4]}). At [Maro Margaryan 9]({STREET_CHECKS[1002676434][3]}) the seventh and [third floors]({STREET_CHECKS[1002676434][4]}) agree on eight. At [Manushyan 65]({STREET_CHECKS[685199206][3]}) the second and [third floors]({STREET_CHECKS[685199206][4]}) agree on five.

At Hrachya Kochar [14/2]({STREET_CHECKS[82669095][3]}) the fourth-floor and [third-floor]({STREET_CHECKS[82669095][4]}) apartments both give five storeys. At [22]({STREET_CHECKS[82669135][3]}) the office and [apartment]({STREET_CHECKS[82669135][4]}) records agree on five. At [14/1]({STREET_CHECKS[82669130][3]}) the 70 m² second-floor apartment and a [78 m² third-floor apartment]({STREET_CHECKS[82669130][4]}) also give five floors. At [14/3]({SINGLE_UNITS[82669109][3]}) both listings describe three rooms on the fourth floor, with areas of 77 and [78 m²](https://t.me/s/Arenda_kvartir_yerevan/156231). They may describe the same flat. Keep the five-storey count provisional.

The [handover notice]({HANDOVER}) names the four 14-storey houses in the first phase of [Charagayt]({DEVELOPER}). The counts for 19/8-5 through 19/8-7 remain 18, 16 and 14. See [checked buildings](checked.csv) for the sources. At [Park Avenue](https://promgroup.am/en/project/park-avenue/) one outline spans different heights. It stays in review.

The [2022]({SCHEDULE_70}) and [2023]({SCHEDULE_76}) municipal schedules and the [2024]({SCHEDULES[48473167][3]}), [2025]({SCHEDULES[52345376][3]}) and [2026]({SCHEDULES[440311043][3]}) tender documents list floor counts. Open the Armenian invitation and find the Arabkir tables. Use the building floor count, excluding elevator stops and any totals over multiple lifts. The [municipal review](municipal.csv) lists each applied change, its original tag where present and a separate address reference. Municipal disagreements keep their original tag or provisional estimate. The game keeps main’s individual façade corrections while their counts await review. Aram Khachatryan 8 belongs to both the missing and disputed lists.

[The city address record](https://www.arlis.am/en/acts/191211/print/act) identifies Davit Hovhannes 6 as Arabkir 19th Street 6. For that building alone, the [2023 invitation for 23/8]({SCHEDULES[49858049][3]}) gives 13 storeys in the fourth column for entrances 1–3 (Arabkir rows 3–5). A [current address listing]({CORROBORATION[49858049]}) and a [top-floor listing under the former name](https://indoors.am/ru/listing/SG026) agree. The source tag of 14 stays in the audit. These records do not establish a roof shape or door positions.

The 670.89 m² footprint at [6/1](https://www.openstreetmap.org/way/1231075952) matches the ramp-bearing section of the developer’s parking plan. The plan continues beyond this outline. Keep the extent open for inspection. The game already estimated five floors. The [nearby apartment block](https://www.openstreetmap.org/way/1147936319) has a different address in the snapshot. The [tower description](https://cbs-construction.am/en/նախագծեր/malkhasyants-6-1/) cannot settle its identity. Keep its estimate open.

The nine tagged wings at [Adonts 6/1](https://www.openstreetmap.org/relation/16234424), [4](https://www.openstreetmap.org/relation/16234425) and [4/3](https://www.openstreetmap.org/way/1201358637) cover their parents exactly after removing the courtyards. The first two houses have eight and ten storeys. The third has eight and nine. Select Mixed storeys in the review page to see the game’s roof sections and their floor counts. For stepped buildings the floors column gives the maximum and part_tags gives each source count. Height in metres follows the model’s storey spacing.

The [Komitas 59 site plan]({CAPITAL}project-1) identifies three buildings on the [single 59/12 outline](https://www.openstreetmap.org/way/1312655673). The developer's floor selectors run from floor 3 through 18 for [A]({CAPITAL}1/building/building-a) and [C]({CAPITAL}1/building/building-c), and through 20 for [B]({CAPITAL}1/building/building-b). Exclude the three underground parking levels. The table reports the tallest point and the drawing labels each tower. The upper outlines, two-level base and façades are approximations. Check them separately against street views.

The last large building with partial wing evidence still needs a floor check. At [Aram Khachatryan 3](https://www.openstreetmap.org/way/52345378), two [ten-storey](https://www.openstreetmap.org/way/1286844373) [wings](https://www.openstreetmap.org/way/1286844374) flank the [fourteen-storey tower](https://www.openstreetmap.org/way/1286844375). The game now models both roof levels. The ? on the review drawing marks about 684 m² with no count. It follows the lower roof provisionally. Keep the full outline in review. For other unknowns the compiler uses same-use or nearby samples. The estimate never becomes a source tag.

{placed} of {mapped} buildings with mapped entrances have an entrance in the game. A match here means that at least one entrance is represented. The [exceptions](exceptions.csv) flag {mapped-placed} without a safe match. A garage door is exterior detail and stays closed.

The [entrance table](entrances.csv) matches {nodes-unmatched} of {nodes} source nodes to distinct registered positions on the same building. Select **Entrances needing review** to inspect the [remaining {unmatched} nodes](open-entrances.csv), including those on buildings with another door. Circles mark the original points and squares show game positions. The distances are horizontal metres. The game records positions before shop openings and custom façades are drawn, so check the actual street view as well.

Road clearance moved ten entrances back with the walls at Komitas 20 and 24, Hrachya Kochar 7, Sose 2, Baghramyan 2nd lane 10, Tolbukhin 3 and Vagharshyan 14. The door at Komitas and the staircase at Sose keep their own façade designs. Eight more positions are approximate. At Komitas 48Ա two mapped points use the nearest existing shop doors, 1.31 m and 1.10 m along the wall from their projections. This preserves the lettering, windows and rainwater pipe. The two doors near Barbyus Street and the openings at Kievyan 1 and 30 sit 1.30 m inside the surviving ends of their original walls. The garage near Aram Khachatryan Street keeps the existing central gate. Near Vagharshyan Street both garage doors fit inside the shared wall. The node on Adonts lies inside the adjacent two-storey footprint, so there is no exterior door there.

{count('address_missing'):,} addresses are incomplete. {count('entrance_unknown'):,} have no identified entrance and {count('roof_unknown'):,} lack a roof type or study. {count('facade_unverified'):,} façades are unverified. A custom model or material tag alone cannot confirm a street view.

## Streets with the most floor checks

| Street or nearest named road | Buildings | Assigned by distance | Need floors | Large |
| --- | ---: | ---: | ---: | ---: |
{table}

The review includes street views for {views_ready:,} IDs with a clear camera position on the full map. It lists all pieces of split structures with a view. An interior building without a clear approach keeps its outline and source link.

The nearest named road groups fieldwork only. It never supplies a missing address in the game. Each row links to the source object and lists all in-game plot keys. Use `npm run building -- ID` for local inspection. Retain a permitted reference and the count for each checked building. Keep estimates separate.

The review and building lists include Yandex Maps links centred on a point inside each original OpenStreetMap outline. Open a link to check for a nearby panorama. Coverage varies. A map link is a location aid only. Keep an independent, permitted source for each floor count. The audit never requests or copies imagery or map data from Yandex. See [Yandex Maps terms, section 5.7](https://yandex.com/legal/maps_termsofuse/en/).

## Method

Use the original exterior before rounding, with an interior point inside [Arabkir](https://www.openstreetmap.org/relation/13404297). Exclude sheds, roofs, carports, greenhouses, ruins, buildings under construction and outlines under 18 m². Test for repeated outlines at over 90% overlap of the larger footprint. Report surviving outline area separately from ID coverage. A retained share below 85% flags a closer look. It does not certify the other shapes.

© OpenStreetMap contributors, ODbL 1.0. Snapshot {STAMP}. SHA-256 `{DIGEST}`.

{views}
"""
    (folder/'REPORT.md').write_text(text)
    print(n,'eligible,',large,'large,',len(pending),'pending,',split,'split,',len(problems),'problems',models,basis)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--prepare',action='store_true')
    parser.add_argument('--check-views',action='store_true',help='Test every linked camera position on the streamed map')
    parser.add_argument('--output',type=Path,default=WORK/'arabkir-report')
    parser.add_argument('--port',type=int,default=57468,help='Local packaged site port for building links')
    args=parser.parse_args()
    data=extract()
    rows,excluded=select(data)
    nearby(rows)
    plan=inputs(rows,data[3],data[4],dict(data[2]))
    levels=json.dumps(yeraz_levels(rows,data[3]),separators=(',',':'))+'\n'
    if args.prepare:
        LEVELS.write_text(levels)
        PLAN.write_text(json.dumps(plan,separators=(',',':'))+'\n')
        print('Prepared',len(plan['estimates']),'fallbacks. Run npm run map before the audit.')
        return
    if LEVELS.read_text()!=levels or PLAN.read_text()!=json.dumps(plan,separators=(',',':'))+'\n':
        raise ValueError('Rebuild Arabkir inputs with --prepare and run npm run map')
    audit(args.output,rows,excluded,data,args.port,args.check_views)

if __name__=='__main__':main()
