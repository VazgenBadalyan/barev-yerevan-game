# /// script
# requires-python = ">=3.11"
# dependencies = ["osmium>=4", "shapely>=2.1", "networkx>=3"]
# ///
"""Build a compact, redistributable ODbL street and footprint extract for the offline game.
Usage: uv run tools/kentron.py [--city-source | --district {Kanaker-Zeytun,Davtashen,Nork-Marash,Nor Nork,Avan,Ajapnyak,Malatia-Sebastia,Erebuni,Shengavit,Nubarashen}] [path/to/armenia.osm.pbf]
--city-source builds all 12 source areas in work/kentron/city, without changing the pilot.
--district writes a connected candidate in work/kentron/expansion. It leaves both maps intact.
When rerunning the pilot, changes go to work/kentron/candidate for comparison with the frozen map.
"""
from pathlib import Path
from shapely.ops import substring
from collections import Counter
import argparse,json,osmium,shapely as sh,networkx as nx,re
from city_source import check_source, prepare, extraction_window, green_kind
root=Path(__file__).resolve().parents[1]
work=root/'work'/'kentron'
work.mkdir(parents=True,exist_ok=True)
parser=argparse.ArgumentParser(description=__doc__)
mode=parser.add_mutually_exclusive_group()
mode.add_argument('--city-source', action='store_true')
districts = ('Kanaker-Zeytun', 'Davtashen', 'Nork-Marash', 'Nor Nork', 'Avan', 'Ajapnyak', 'Malatia-Sebastia', 'Erebuni', 'Shengavit', 'Nubarashen')
mode.add_argument('--district', choices=districts)
parser.add_argument('source', type=Path, nargs='?', default=work/'armenia.osm.pbf')
args=parser.parse_args()
source=args.source
if not source.exists():
    raise SystemExit('Pass the pinned Armenia extract from 16 December 2026. No automatic map updates.')
check_source(source)
if args.city_source:
    prepare(source,work/'city')
    raise SystemExit(0)
def local(lon,lat):
    return (round((lon-44.515)*85160,1),round((40.185-lat)*111040,1))
def dump(p,stuff):
    p.write_text(json.dumps(stuff,ensure_ascii=False,separators=(',',':')))
selected=districts[:districts.index(args.district)+1] if args.district else ()
cache,inside_window=extraction_window(work,selected)
def extract():
    proc=osmium.FileProcessor(source).with_areas().with_filter(osmium.filter.EntityFilter(osmium.osm.WAY|osmium.osm.AREA))
    buildings=[];roads=[];green=[];boundary=arabkir_boundary=None
    for obj in proc:
        tags=obj.tags
        if obj.is_way():
            kind=tags.get('highway')
            if not kind or not obj.nodes:continue
            n=obj.nodes[0]
            if not n.location.valid():continue
            if not inside_window(n):
                if 'Nor Nork' not in selected:continue
                if not any(p.location.valid() and inside_window(p) for p in obj.nodes):continue
            line=[local(n.lon,n.lat) for n in obj.nodes if n.location.valid()]
            if len(line)>1:roads.append([dict(tags),line])
            continue
        osm_id=obj.orig_id()
        admin=not obj.from_way() and osm_id in (13404218,13404297)
        b=tags.get('building')
        green_type=green_kind(tags)
        if not (admin or b or green_type or osm_id==19203229):continue
        for ring in obj.outer_rings():
            pt=next(iter(ring),None)
            if not pt or not inside_window(pt):continue
            line=[local(n.lon,n.lat) for n in ring]
            if len(line)<4:continue
            if admin and osm_id==13404297:arabkir_boundary=line
            elif admin:boundary=line
            elif b or osm_id==19203229:buildings.append([osm_id,dict(tags),line])
            else:green.append([green_type,line])
    assert boundary and arabkir_boundary
    return [proc.header.get('osmosis_replication_timestamp'),boundary,roads,buildings,green,arabkir_boundary]
if not cache.exists() or cache.stat().st_mtime<source.stat().st_mtime:
    dump(cache,extract())
stamp,boundary,roads,buildings,green,arabkir_boundary=json.loads(cache.read_text())
if stamp != '2026-12-16T21:21:18Z':
    raise SystemExit('Wrong district cache. Rebuild from the pinned extract.')
# Extend the centre north to cover the roads around the two approaches
# to the Yeraz residential blocks and both carriageways of Adonts Street.
yeraz=sh.Polygon([(-1100,-550),(-1100,-2230),(-620,-3650),(1590,-3650),(2050,-2600),(1950,-550)])
# Keep the southbound carriageway and its return in the same component.
# Both roads continue beyond the administrative edge of Kentron. Include
# the station forecourt and the Sasuntsi Davit link between the avenues.
station=sh.Polygon([(-420,1850),(-640,2890),(-650,3450),(743,3480),(795,2990),(360,2240),(180,1850)])
# Keep the hairpins on Armenakyan, the road behind the upper cableway
# station and the lower Aygestan lanes in the same driving component.
nork=sh.Polygon([(950,-761),(1860,-761),(1900,-440),(1850,342),
                 (1560,708),(1420,1180),(1080,1280),(900,940)])
# The service lane at the foot of Hamalir exits onto the north-east
# carriageway of Kievyan Bridge. Keep its first mapped crossover and the
# westbound slip loop back onto Tsitsernakaberd inside the driving area.
kievyan=sh.LineString([(-2730,-622),(-2795,-714),(-2365,-1044)]).buffer(28)
kerkorian=sh.LineString([(-3048,-493),(-3242,-400),(-3323,-378)]).buffer(32)
area=sh.Polygon(boundary).buffer(0).union(yeraz).union(station).union(nork).union(kievyan).union(kerkorian)
# Follow Komitas west to Barekamutyun, joining the Kievyan and
# Baghramyan approaches. Keep the original driving corridors at the seam.
old_scenery = area.buffer(190).simplify(3).buffer(460)
komitas = sh.LineString([(-1018,-2168),(-1650,-1835),(-2000,-1655),
                         (-1858,-1420),(-2250,-1109)]).buffer(82)
approach = sh.LineString([(-1860,-1420),(-1786,-1249),(-1503,-983),
                          (-1301,-848),(-1027,-811)]).buffer(70)
komitas = komitas.union(approach).union(sh.LineString([(-1857,-1421),
    (-1702,-1821)]).buffer(66))
# The full administrative boundary also covers western Arabkir, the
# Hrazdan side of the plateau, and the roads above the Yeraz approach.
arabkir = sh.Polygon(arabkir_boundary).buffer(0)
# The district ends over the river. Continue both sides of the viaduct
# to the first interchange to allow a legal return to Arabkir.
interchange=sh.LineString([(-1620,-2410),(-1995,-2950),(-2090,-3100)]).buffer(120)
area = area.union(komitas).union(arabkir).union(interchange)
cut_area=area
new_windows=[]
if args.district:
    from shapely.affinity import translate
    from city_source import DIGEST
    extent=json.loads((work/'city/index.json').read_text())
    if extent['source']!=DIGEST or extent['timestamp']!=stamp:
        raise ValueError('Rebuild the city source before extending the streets')
    # Source outlines use the game origin. kentron.py lays out roads in
    # projected metres before applying the offset in src/streets.js.
    # Build a cumulative district release. Each boundary must connect to
    # the playable city, even if the new districts do not touch each other.
    rings=[translate(sh.geometry.shape(extent['outlines'][d]),6000,-3000) for d in selected]
    if 'Malatia-Sebastia' in selected:
        # The airport is an exclave. Include the real road to the
        # terminal, without changing either administrative boundary.
        # This is only the extraction mask. Junctions, one-ways and
        # the terminal loop all come from the original OSM lines.
        approach=sh.LineString([(-12620,5920),(-13012,5990),(-13295,5878),
            (-13550,5734),(-14425,5250),(-15508,5374),(-15502,5510),
            (-15680,6130),(-15726,6450)]).buffer(145)
        rings.append(translate(approach,6000,-3000))
    addition=sh.union_all(rings)
    # Simplification depends on the starting corner. Simplifying the entire
    # city after adding Nor Nork moved a Sevan Street junction 7 km away.
    # Freeze the five-district outline and simplify each new part separately.
    cut_area=area.union(sh.union_all(rings[:3]))
    new_windows=rings[3:]
    area=area.union(addition)
    if area.geom_type!='Polygon':
        raise ValueError('The new area needs a road to the playable boundary')
assert area.geom_type=="Polygon"
print(stamp,area.bounds,len(roads),len(buildings),len(green),flush=True)
for i,t,coords in buildings:
    if i in (19203229,2983284,20960090,31664493,31622320):print(i,sh.Polygon(coords).bounds)


# North is -Z. Keep a margin at boundary junctions so they can be turned through.
def cut_window(margin):
    window=cut_area.buffer(margin).simplify(3)
    for part in new_windows:
        window=window.union(part.buffer(margin).simplify(3))
    return window
limit=cut_window(100)
world=cut_window(190)
# Include scenery outside the playable polygon to avoid abrupt empty views.
scenery=old_scenery.union(komitas.buffer(345)).union(arabkir.buffer(365)).union(interchange.buffer(180))
if args.district:
    scenery=scenery.union(addition.buffer(365))
sh.prepare(scenery)
sh.prepare(limit)
sh.prepare(world)
widths={'trunk':13,'primary':12,'secondary':10,'tertiary':8.3,'unclassified':7,
'residential':6.7,'living_street':5.6,'service':4.6,'road':6}
names=[];ways=[];paths=[];used=Counter()
# The alleys between the old stone houses are single track. Measure a
# typical opening from the uncut walls before applying vehicle clearance.
kond_bounds=sh.Polygon([(-1210,202),(-1023,72),(-900,179),(-894,388),(-1064,509),(-1192,426)])
kond_blocks=[sh.Polygon(ring).buffer(0) for _,tags,ring in buildings
             if -1290<ring[0][0]<-860 and 35<ring[0][1]<532 and tags.get('building') not in ('roof','shed','carport')]
kond_index=sh.STRtree(kond_blocks)
kond_passages=[]
def alley_width(tags,line):
    way=sh.LineString(line)
    width=tags.get('width','').strip(' m')
    if re.fullmatch(r'\d+(\.\d+)?',width):
        return max(2.9,float(width))
    samples=[way.interpolate(i) for i in range(1,round(way.length),2)]
    if not samples:return 3.4
    gaps=sorted(kond_blocks[k].distance(p)*2 for p,k in zip(samples,kond_index.nearest(samples)))
    return max(3.05,min(4.25,gaps[len(gaps)//2]))
def points(line):
    return [[round(x,1),round(y,1)] for x,y in line.coords]
def flatten(ps):return [round(val*10) for p in ps for val in p]
def lines(shape):
    if shape.geom_type=='LineString' and shape.length>.35:yield shape
    elif hasattr(shape,'geoms'):
        for l in shape.geoms:yield from lines(l)
# Keep traffic metadata in a parallel array so geometry consumers retain
# the existing [street, width, one-way, points] record shape.
def road_rules(tags,one):
    def count(key):
        n=tags.get(key,'')
        return int(n) if n.isdigit() and 0<int(n)<=8 else 0
    def arrow(key):
        # bit 0 straight, bit 1 left, bit 2 right, bit 3 U-turn
        result=''
        for lane in tags.get(key,'').split('|'):
            m=0
            for v in lane.split(';'):
                if v=='through':m|=1
                elif v.endswith('left'):m|=2
                elif v.endswith('right'):m|=4
                elif v=='reverse':m|=8
            result+=format(m,'x')
        return result if result.strip('0') else ''
    def parking(side):
        t=tags.get('parking:'+side,tags.get('parking:both'))
        if t in ('no','separate'):return -1
        return 1 if t in ('lane','yes','street_side','half_on_kerb') else 0
    n=count('lanes')
    forward=arrow('turn:lanes:forward') or (arrow('turn:lanes') if one else '')
    backward=arrow('turn:lanes:backward')
    left,right=parking('left'),parking('right')
    if tags.get('oneway')=='-1':
        forward=backward or forward
        left,right=right,left
    if one:backward=''
    nf=count('lanes:forward')
    nb=count('lanes:backward')
    if not n and nf and nb:n=nf+nb
    if not n and one:n=len(forward)
    if not nf and nb:nf=max(0,n-nb)
    meta=[n,n if one else nf,forward,backward,left,right]
    return meta if any(meta) else None

# The short drives to workshop doors on Kirk Kerkorian are mapped all
# the way to the wall. Reserve the last car length as a paved apron.
# A round road cap there would instead cut a recess through each door.
# Keep the shared ends of the through passage open to cars.
workshops = {513242994,373720029,376692934,373720027,1190782302}
if 'Malatia-Sebastia' in selected:
    # Service drives 1167789197 and 1167789198 end at the two doors of
    # the same garage. They are both shorter than a turning car.
    workshops.add(15795410)
if 'Shengavit' in selected:
    # Service spur 1159947235 ends at a garage and driveway 1413023280
    # at the apartment entrance. Keep a paved apron up to each door.
    workshops.update((1159947233,173482871))
bays = sh.STRtree([sh.Polygon(c).boundary for oid,_,c in buildings
                   if 'Ajapnyak' in selected and oid in workshops])
connections = Counter(tuple(p) for t,c in roads if t.get('highway') in widths for p in c)
for tags,line in roads:
    k=tags['highway']
    road=k.removesuffix('_link')
    if road not in widths and k not in ('pedestrian','footway','path','steps','cycleway'):continue
    if not sh.intersects(world,sh.LineString(line)):continue
    if tags.get('area')=='yes':continue
    # Yerevan Mall has two decks of underground parking. Neither the
    # aisles nor the ramps below the forecourt are surface streets.
    if ('Shengavit' in selected and road=='service' and tags.get('layer') in ('-1','-2')
        and -1430<line[0][0]<-1250 and 3140<line[0][1]<3400):
        continue
    if k in ('footway','path','steps') and tags.get('access') not in ('no','private') and -1230<line[0][0]<-881 and 75<line[0][1]<480:
        kond_passages.append(sh.LineString(line).buffer(.86 if k=='steps' else .63,quad_segs=3))
    if road not in widths or any(tags.get(a) in ('no','private') for a in ('access','motor_vehicle','motorcar','vehicle')):
        for seg in lines(sh.LineString(line).intersection(world)):
            if seg.length>4:paths.append([6 if k=='pedestrian' else 2,flatten(points(seg.simplify(.7)))])
        continue
    doorstep=tags.get('service')=='driveway' or ('Shengavit' in selected and road=='service')
    if 'Ajapnyak' in selected and doorstep and not tags.get('tunnel'):
        for end in (0,-1):
            point=line[end]
            if connections[tuple(point)]!=1 or not len(bays.query(sh.Point(point),predicate='dwithin',distance=.12)):
                continue
            drive=sh.LineString(line if end==0 else line[::-1])
            stop=drive.length if drive.length<6 else 3.2
            paths.append([4.6,flatten(points(substring(drive,0,stop)))])
            if stop==drive.length:
                line=[]
                break
            rest=list(substring(drive,stop,drive.length).coords)
            line=rest if end==0 else rest[::-1]
        if not line:continue
    one=tags.get('oneway') in ('yes','1','-1') or tags.get('junction')=='roundabout'
    if tags.get('oneway')=='-1':line=line[::-1]
    lane=tags.get('lanes','')
    width=widths[road]
    if one:width=max(4.4,width*.69)
    if k.endswith('_link'):width=5.8
    if lane.isdigit():width=max(4.5,min(20,3.23*int(lane)+.7))
    w=tags.get('width','').strip(' m')
    if re.fullmatch(r'\d+(\.\d+)?',w):width=max(4.4,min(float(w),22))
    hy=tags.get('name:hy',tags.get('name',''))
    en=tags.get('name:en','').replace(' street',' Street').replace(' avenue',' Avenue').replace(' square',' Square')
    if en.startswith('Kond') or (not en and road in ('residential','service') and kond_bounds.contains(sh.Point(line[0]))):
        width=alley_width(tags,line)
    # The source width on both one-way viaducts describes the full deck.
    if en=='Davtashen bridge' and one and width>18:width=12
    # Four lanes are tagged along Ohan Duryan. No surveyed width is
    # available. Use 3 m per lane here so the inferred carriageway and
    # its clearance leave room for the small frontage at way 461598457.
    if en=='Ohan Duryan Street' and lane=='4' and not w:width=12
    name=[en or hy,hy or en]
    if name not in names:names.append(name)
    for seg in lines(sh.LineString(line).intersection(limit)):
        coords=points(seg)
        # A clipped endpoint can round to the same decimetre as its
        # neighbour. Never encode a zero-length step in a driving lane.
        if args.district:
            coords=[p for i,p in enumerate(coords) if not i or p!=coords[i-1]]
            if len(coords)<2:continue
        used.update(tuple(p) for p in coords)
        ways.append([names.index(name),round(width,1),int(one),coords,road_rules(tags,one),road])
# Simplify only between shared nodes to keep every junction connected.
graph=nx.Graph()
for way in ways:
    coords=way[3]
    out=[coords[0]]
    last=0
    for j in range(1,len(coords)):
        if j==len(coords)-1 or used[tuple(coords[j])]>1:
            out.extend(points(sh.LineString(coords[last:j+1]).simplify(.22))[1:])
            last=j
    # The original map ends on Admiral Isakov at the approach to
    # Amerikyan. Preserve its last straight segment and sign bearing.
    # Simplifying the longer extract instead kept a bend 58 m out.
    if 'Malatia-Sebastia' in selected and out[-2:]==[[-2751.7,2075.5],[-2693.3,2039.2]]:
        if used[tuple(out[-2])]!=1:
            raise ValueError('Isakov approach now contains a junction')
        old=sh.LineString(out)
        out[-2]=[-2765.6,2084.4]
        if old.hausdorff_distance(sh.LineString(out))>.35:
            raise ValueError('Check the kerb at Admiral Isakov and Amerikyan')
    # Preserve the first segment of Sari Tagh 9th Street. The earlier
    # boundary cut is the reference bearing for both plates at the corner.
    if 'Erebuni' in selected and out[:2]==[[598.9,2736.4],[729.1,2588.1]]:
        before=sh.LineString(out)
        out.insert(1,[698.0,2623.5])
        if before.hausdorff_distance(sh.LineString(out))>.1:
            raise ValueError('Check Sari Tagh 9th Street')
    way[3]=out
    nx.add_path(graph,[tuple(c) for c in out])
component=max(nx.connected_components(graph),key=len)
roads_out=[];clearance=[];road_length=0
markings=[]
classes=[]
for name,w,one,coords,info,kind in ways:
    if tuple(coords[0]) not in component:
        paths.append([w,flatten(coords)])
        continue
    road_length+=sh.LineString(coords).length
    roads_out.append([name,w,one,flatten(coords)])
    markings.append(info)
    classes.append({'trunk':'A','primary':'A','secondary':'B','tertiary':'C',
                    'living_street':'E','service':'E'}.get(kind,'D'))
    clearance.append(sh.LineString(coords).buffer(w*.5+.55,quad_segs=3))
clearance.extend(kond_passages)
index=sh.STRtree(clearance)
centrelines=sh.STRtree([sh.LineString([(x/10,z/10) for x,z in zip(c[::2],c[1::2])]) for _,_,_,c in roads_out])
usednames=set(way[0] for way in roads_out if names[way[0]][0])
print('connected roads',len(roads_out),'km',road_length/1000,'names',len(usednames),'nodes',len(component))
# Distances for routing use the source road class, including unnamed
# arterials. Keep a single byte per way, aligned with the retained graph.
def polygons(shape, minimum=10):
    if shape.geom_type=='Polygon' and shape.area>minimum:yield shape
    elif hasattr(shape,'geoms'):
        for p in shape.geoms:yield from polygons(p,minimum)
# A new service lane can shave a corner off a wall. These five
# previously modelled rings have hand-indexed elevations. Preserve the
# attachment points only when the shapes still match and the lane is clear.
facade_rings = {
    450537287: [-15566, -9742, -15492, -9676, -15537, -9626, -15471, -9568, -15426, -9619, -15281, -9490, -15010, -9795, -15127, -9899, -15160, -9862, -15328, -10010],
    595593136: [8366, 33522, 8415, 33452, 8404, 33444, 8265, 33391, 8168, 33368, 8149, 33441],
    984650653: [8641, 33475, 8663, 33375, 8582, 33351, 8559, 33419, 8597, 33439, 8605, 33462],
    984650656: [8734, 33226, 8761, 33165, 8614, 33120, 8608, 33122, 8590, 33186],
    984650661: [8645, 32653, 8703, 32676, 8676, 32755, 8755, 32788, 8797, 32646, 8664, 32603],
}

if 'Erebuni' in selected:
    # These walls have a handmade plan indexed by edge, starting at the
    # first corner. Keep the frozen rings where the new roads allow it.
    surveyed = {
        544864907, 596848977, 596849142, 728313040, 728313043, 750352415, 750352684,
        901278717, 901278718, 901278720, 901278724, 901278726, 901278735, 943017149,
        964650481, 964650487, 964650495, 984384366, 984650622, 984650630, 984650632,
        984650638, 984650648, 984650658, 984650659, 984650660, 984661403, 984661406,
        984661407, 984661409, 984661410, 984661420, 984661425, 984661429, 984661439,
        985157384, 985157386, 985157387, 985157393, 985169101, 985169102, 985169113,
        985169118,
    }
    if 'Shengavit' in selected:
        surveyed.update({
            33771236, 214478200, 216252075, 260360946, 403369040, 405482500, 454618791, 464911721,
            490900078, 568636432, 568636434, 617622063, 617622071, 617622072, 617622073, 617622075,
            676859383, 770811591, 840630305, 989838689, 989838693, 989838694, 989838699, 989838707,
            989838711, 989838712, 989838715, 989838716, 990266111, 990266112, 990266113, 990266114,
            990266115, 990266116, 990266118, 990266120, 990266122, 990266124, 990266125, 990266126,
            990266127, 990266131, 990266133, 990266141, 990266144, 990266145, 990266151, 990266167,
            990266168, 990266175, 990266177, 990266178, 993678515, 993678516, 993678517, 993678522,
            993678544, 993682768, 993682770, 993682772, 1360753414, 1361008624,
        })
    pilot=json.loads((root/'tools/map-source/kentron.json').read_text())
    for oid,_,ring in pilot['blocks']:
        if oid in surveyed:
            if oid in facade_rings:
                raise ValueError(f'Ambiguous wall survey {oid}')
            facade_rings[oid]=ring
    del pilot
    # Seven more touch a new driving corridor. Inset only the exposed
    # corners (at most 90 cm), keeping the shared party wall, winding
    # and edge count. Three plans now use the inset first corner.
    facade_rings.update({
        901278719: [9882, 31834, 9911, 31875, 9975, 31828, 10046, 31754, 10020, 31737, 10046, 31694, 9992, 31655, 9944, 31727, 9948, 31745],
        984650647: [8698, 33492, 8746, 33500, 8756, 33477, 8782, 33489, 8800, 33449, 8748, 33427, 8732, 33460, 8706, 33456],
        984661422: [9096, 32605, 9145, 32626, 9179, 32565, 9131, 32539],
        984661423: [8980, 32677, 9099, 32716, 9130, 32638, 9010, 32596],
        984661424: [8886, 32657, 8980, 32677, 9010, 32596, 8934, 32562],
        984661428: [9527, 32149, 9533, 32177, 9636, 32169, 9623, 32112, 9581, 32128, 9584, 32138],
        728313042: [525, 39048, 521, 39100, 647, 39110, 643, 39220, 697, 39221, 712, 39052],
    })
if 'Shengavit' in selected:
    # Keep the earlier apartment entrance on the west side. On the
    # following surveyed fronts, inset only corners beside a new road.
    # The order of all numbered walls stays the same.
    facade_rings.update({
        121835128: [-35999, 39860, -35793, 40342, -35597, 40259, -35707, 40002, -35416, 39879, -35312, 40123, -35121, 40042, -35322, 39572],
        216252062: [-10356, 29832, -10116, 30037, -9699, 29573, -9373, 29682, -9286, 29456, -9590, 29327, -9564, 28683, -9899, 28696, -9902, 28796, -9836, 28806, -9846, 29227, -9949, 29466, -10213, 29775, -10282, 29725],
        216252074: [-11907, 30881, -11780, 30950, -11774, 31033, -11885, 31121, -11811, 31241, -11707, 31172, -11604, 31206, -11544, 31059, -11678, 31014, -11683, 30941, -11568, 30849, -11664, 30730, -11747, 30794, -11842, 30757],
        219905762: [-11509, 32224, -11405, 32270, -11244, 31885, -11102, 31950, -11048, 31828, -11217, 31756, -11268, 31871, -11344, 31838],
        514685820: [-9701, 27169, -9592, 27194, -9523, 26863, -9627, 26840],
        550234853: [-8641, 34548, -8623, 34657, -8294, 34600, -8311, 34494],
        550234861: [-10033, 35782, -9936, 35829, -9555, 35899, -9536, 35801, -10020, 35712],
        617622061: [-11526, 25614, -11403, 25649, -11369, 25531, -11504, 25520],
        617622070: [-11545, 24921, -11446, 24929, -11440, 24798, -11502, 24793, -11507, 24871, -11537, 24869],
        754040242: [-7582, 25964, -7284, 25979, -7280, 25940, -7417, 25923, -7333, 25505, -7363, 25500, -7498, 25596],
        840630297: [-8810, 30926, -8715, 30940, -8699, 30811, -8791, 30797],
        989838686: [-13271, 30309, -13209, 30349, -13128, 30219, -13195, 30178],
        990266143: [-11827, 26842, -11670, 26887, -11643, 26777, -11806, 26723],
        990266162: [-11837, 26101, -11720, 26114, -11719, 26059, -11772, 26052, -11761, 25957, -11820, 25950],
        990266169: [-11669, 25926, -11601, 25922, -11605, 25802, -11659, 25803],
        993678555: [-7463, 30673, -7355, 30681, -7343, 30617, -7397, 30610, -7391, 30569, -7445, 30561],
        993682771: [-7542, 28997, -7398, 29034, -7386, 28967, -7440, 28947, -7401, 28805, -7479, 28788],
    })
# Use nearby homes for a missing height, irrespective of feature numbering.
# The map compiler keeps these provisional until there is a source count.
from statistics import median
peers=[]
for _,tags,ring in buildings:
    levels=tags.get('building:levels','')
    if tags.get('building') in {'house','detached','semidetached_house','terrace','residential'} and levels.isdigit() and 0<int(levels)<=60:
        house=sh.Polygon(ring)
        if 18<=house.area<290:peers.append((house.centroid,int(levels)))
homes=sh.STRtree([p for p,_ in peers])
def neighbourhood(poly):
    mid=poly.centroid
    for distance in (200,450,1000,3000,20000):
        found=homes.query(mid,predicate='dwithin',distance=distance)
        if len(found)>=5:break
    nearby=sorted((mid.distance(peers[i][0]),peers[i][1]) for i in found)[:9]
    return round(median(n for _,n in nearby))*3.24+.85
# A house just above 18 square metres can fall below the cutoff when
# projected to decimetres. Use the inventory made before rounding.
eligible=set()
if args.district:
    with (work/'city/buildings.jsonl').open() as source_rows:
        for line in source_rows:
            row=json.loads(line)
            # The original Kentron pilot also rounded before measuring.
            # Four 18.04 to 18.20 m² outbuildings still fit beside the lanes.
            # Arabkir's one threshold case has a hand-authored shop record.
            if not row['excluded'] and (row['district']=='Kentron' or row['district'] in selected):
                eligible.add(row['id'])
structures=[]
for oid,t,points0 in buildings:
    if oid==19203229 or t.get('building') in ['roof','carport','shed','construction','ruins','greenhouse']:continue
    poly=sh.Polygon(points0)
    if not sh.intersects(scenery,poly) or (poly.area<18 and oid not in eligible):continue
    if not poly.is_valid:poly=poly.buffer(0)
    h=t.get('height','').split(' ')[0]
    levels=t.get('building:levels','').split(';')[0]
    if re.fullmatch(r'\d+(\.\d+)?',h):height=float(h)
    elif levels.isdigit():height=float(levels)*3.24+.85
    elif t.get('building') in {'garage','garages','kiosk','service'}:height=3.25
    else:height=neighbourhood(poly)
    # Clip footprints at through-passages to keep vehicles clear on flat terrain.
    # The four-lane centreline of Arzoumanian 134135264 passes 1.24 m
    # from this small shop. Its inferred width would erase the shop.
    # Keep its full surveyed outline on the same side, just off the kerb,
    # clear of the apartment behind it. Flag this offset for field review.
    if 'Ajapnyak' in selected and oid==688376267:
        poly=translate(poly,-.74,6.55)
        if len(index.query(poly,predicate='intersects')):
            raise ValueError('Recheck the frontage of 688376267')
    # Shinararneri 801931148 has a second overlap with a single-storey
    # retail unit. Keep all four corners clear of the inferred four lanes.
    if 'Ajapnyak' in selected and oid==1254670608:
        poly=translate(poly,-5.45,-.67)
        if len(index.query(poly,predicate='intersects')):
            raise ValueError('Recheck the frontage of 1254670608')
    if 'Shengavit' in selected:
        # Chekhov 33/2 and the small building between the two lanes
        # in Noragavit would otherwise lose most of their floor area.
        # Keep the measured corners together on the same side of the road.
        shift={1043780218:(1.5,3.1),1082575758:(3.8,1.1)}.get(oid)
        if shift:
            poly=translate(poly,*shift)
            if len(index.query(poly,predicate='intersects')):
                raise ValueError(f'Recheck road clearance for {oid}')
    # Way 1254738579 passes under this entire roof. The network
    # suspends it above the road, without any ground collision.
    overhead = oid==1254738580 and 'Shengavit' in selected
    near=[] if overhead else index.query(poly,predicate='intersects')
    if len(near):poly=poly.difference(sh.union_all([clearance[j] for j in near]))
    # The garage beside service road 203935270 starts at 22.58 m².
    # Preserve the single 9.46 m² remainder without narrowing the road
    # or putting a collision wall back in the 55 cm vehicle clearance.
    garage = oid == 1594184528 and oid in eligible and t.get('building') == 'garage'
    minimum=9 if garage else 10
    # Preserve the remaining 9.98 and 6.9 m² of the two garage outlines.
    # Moving the whole buildings back would put them inside neighbours.
    if oid in (1460222881,1552389976) and oid in eligible:
        minimum=6.5
    for piece in polygons(poly,minimum):
        coords=points(piece.simplify(.33).exterior)[:-1]
        if len(coords)<3:continue
        ring=flatten(coords)
        if oid in facade_rings:
            original=facade_rings[oid]
            fixed=sh.Polygon([(x/10,z/10) for x,z in zip(original[::2],original[1::2])])
            if piece.hausdorff_distance(fixed)<2.5 and not len(
                centrelines.query(fixed,predicate='dwithin',distance=1.45)):
                ring=original
        structures.append([oid,round(max(3,min(80,height)),1),ring])
parks=[]
for kind,ps in green:
    poly=sh.Polygon(ps)
    if not sh.intersects(scenery,poly) or poly.area<22:continue
    for piece in polygons(poly.buffer(0).intersection(scenery)):
        parks.append([kind,flatten(points(piece.simplify(.65).exterior)[:-1])])
data=dict(credit='© OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright',timestamp=stamp,origin=[44.515,40.185],projection=[85160,-111040],units='decimetres east and south from origin; widths and heights in metres',km=round(road_length/1000,1),streetCount=len(usednames),boundary=flatten(points(world.exterior)[:-1]),names=names,roads=roads_out,paths=paths,blocks=structures,parks=parks)
data['markings']=markings
data['roadClass']=''.join(classes)
from shops import outlets
# Use the full inventory for outer districts. Spatial matching still
# limits the result to the selected streets and their actual buildings.
# Preserve the old input bounds when reproducing an earlier checkpoint.
detail_window = inside_window if 'Malatia-Sebastia' in selected else None
data['shops']=outlets(source,structures,roads_out,detail_window)
print('street businesses',len(data['shops']))
from addresses import enrich
enrich(data,buildings,source,arabkir.union(addition) if args.district else arabkir,detail_window)
from streetscape import streetscape
data['fixtures']=streetscape(source,data,detail_window)
from parks import named_parks
data['gardens']=named_parks(source,data)
# Rebuilding the pilot with neighbourhood estimates changes thousands of
# legacy heights. Keep a candidate separate from the data read by npm run map.
out=root/'tools'/'map-source'
frozen=out/'kentron.json'
if args.district:
    out=work/'expansion'
    out.mkdir(exist_ok=True)
    from extend_streets import extension
    dump(out/'reconciled.json',extension(data))
    if 'Nork-Marash' in selected:
        from ridge_walls import rekey
        dump(out/'norkWalls.json',rekey(data))
    dump(out/'districts.json',selected)
    print('District candidate',args.district,len(structures),'buildings',len(roads_out),'roads')
    raise SystemExit(0)
if frozen.exists() and frozen.read_text() != json.dumps(data,ensure_ascii=False,separators=(',',':')):
    out=work/'candidate'
    print('Pilot differs. Writing proposed map and boundaries to',out)
    kentron=out/'kentron-boundary.json'
    northern=out/'arabkirBoundary.json'
else:
    kentron=root/'tools'/'kentron-boundary.json'
    northern=root/'src'/'arabkirBoundary.json'
out.mkdir(parents=True,exist_ok=True)
dump(northern,flatten(arabkir_boundary[:-1]))
kentron.write_text(json.dumps(dict(
    source='© OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/relation/13404218',
    timestamp=stamp,ring=boundary),ensure_ascii=False,separators=(',',':'))+'\n')
dump(out/'kentron.json',data)
print('buildings',len(structures),'parks',len(parks),'paths',len(paths))

