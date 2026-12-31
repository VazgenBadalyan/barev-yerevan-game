"""Local, unrounded inputs for district builds. Never install them in public/."""
from collections import Counter, defaultdict
from contextlib import ExitStack
import hashlib
import json
import os

import osmium
import shapely as sh

DIGEST = 'e325de476948c39fcce8fd33e1fb1322626698c2977e6e125f852d5f372019c1'
STAMP = '2026-12-16T21:21:18Z'
CREDIT = '© OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright'
SKIP = {'roof', 'carport', 'shed', 'construction', 'ruins', 'greenhouse'}
NAMES = {
    13404214: 'Nubarashen', 13404215: 'Shengavit', 13404216: 'Erebuni',
    13404217: 'Nork-Marash', 13404218: 'Kentron', 13404219: 'Malatia-Sebastia',
    13404220: 'Nor Nork', 13404250: 'Avan', 13404296: 'Kanaker-Zeytun',
    13404297: 'Arabkir', 13404298: 'Davtashen', 13404299: 'Ajapnyak',
}


def check_source(path):
    with path.open('rb') as source:
        if hashlib.file_digest(source, 'sha256').hexdigest() != DIGEST:
            raise ValueError('Use the pinned Armenia extract of 16 December 2026')


def pilot_point(n):
    # The original input determines cut lines, frozen corrections and neighbours.
    return 44.45 < n.lon < 44.59 and 40.13 < n.lat < 40.255


def point(n):
    return ((n.lon - 44.515) * 85160 - 6000, (40.185 - n.lat) * 111040 + 3000)


def extraction_window(work, districts):
    """Preserve earlier inputs. Eastern and outer districts need the full map."""
    if 'Nor Nork' not in districts:
        return work/'raw-districts.json', pilot_point
    index = json.loads((work/'city/index.json').read_text())
    if index['source'] != DIGEST or index['timestamp'] != STAMP:
        raise ValueError('Rebuild the pinned city inventory first')
    # Match the two-square margin of prepare(). Keep the cache separate so
    # preparing a larger map cannot change the original pilot's source data.
    boundary = sh.union_all([sh.geometry.shape(a) for a in index['outlines'].values()])
    west, north, east, south = boundary.envelope.buffer(1152, join_style='mitre').bounds
    def within(n):
        x,z = point(n)
        return west <= x <= east and north <= z <= south
    return work/'raw-yerevan-v1.json', within


def outlines(path):
    regions = {}
    reader = osmium.FileProcessor(path).with_areas().with_filter(osmium.filter.EntityFilter(osmium.osm.AREA))
    for area in reader:
        if area.from_way() or area.orig_id() not in NAMES:
            continue
        regions[NAMES[area.orig_id()]] = sh.union_all([
            sh.Polygon([point(n) for n in ring],
                       [[point(n) for n in hole] for hole in area.inner_rings(ring)])
            for ring in area.outer_rings()])
    if set(regions) != set(NAMES.values()) or reader.header.get('osmosis_replication_timestamp') != STAMP:
        raise ValueError('Missing city boundary or wrong source timestamp')
    return regions


def green_kind(tags):
    if tags.get('natural') == 'water' or tags.get('amenity') == 'fountain':
        return 2
    if (tags.get('leisure') in {'park','garden','pitch'} or tags.get('natural') in {'wood','grassland'}
            or tags.get('landuse') in {'grass','forest','recreation_ground','village_green'}):
        return 1
    return 0


def encode(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',',':'))


def prepare(path, dest):
    regions = outlines(path)
    boundary = sh.union_all(list(regions.values()))
    # Permit approach roads and scenery two 576 m squares beyond the furthest
    # outlines. Check whole lines, including roads with both ends outside.
    envelope = boundary.envelope.buffer(1152, join_style='mitre')
    sh.prepare(envelope)
    tree = sh.STRtree(list(regions.values()))
    names = list(regions)
    counts = defaultdict(Counter)
    ids = defaultdict(set)
    tag_names = {'building','building:part','building:levels','building:min_level','min_height','height',
                 'entrance','roof:shape','roof:levels','roof:height','building:material','building:colour',
                 'roof:colour','addr:housenumber','addr:street','addr:street:en','addr:place','addr:unit',
                 'highway','name','name:en','name:hy','oneway','lanes','width','bridge','tunnel','surface',
                 'junction','layer','service','access','sidewalk','motor_vehicle','foot','lit','smoothness'}
    meta = dict(source=DIGEST, timestamp=STAMP, credit=CREDIT, units='game x,z in metres',
                outlines={name:sh.geometry.mapping(region) for name,region in regions.items()},
                bounds=boundary.bounds, extent=envelope.bounds, files={})
    dest.mkdir(exist_ok=True, parents=True)
    counts_all = Counter()
    with ExitStack() as stack:
        files = {name:stack.enter_context((dest/(name+'.jsonl.tmp')).open('w',encoding='utf8'))
                 for name in ('roads','buildings','parks','nodes')}

        def write(name, **record):
            files[name].write(encode(record)+'\n')
            counts_all[name] += 1

        for obj in osmium.FileProcessor(path).with_areas():
            tags = obj.tags
            if obj.is_node():
                if not (tags.get('entrance') or tags.get('addr:housenumber') or tags.get('building:levels')):
                    continue
                if obj.location.valid() and sh.intersects_xy(envelope,*point(obj)):
                    write('nodes', id=obj.id, at=point(obj), tags={k:v for k,v in tags if k in tag_names})
            elif obj.is_way():
                if not tags.get('highway') or len(obj.nodes)<2:
                    continue
                line = [point(n) for n in obj.nodes if n.location.valid()]
                if len(line)>1 and envelope.intersects(sh.LineString(line)):
                    write('roads', id=obj.id, line=line, tags={k:v for k,v in tags if k in tag_names})
            elif obj.is_area():
                key = obj.orig_id()
                building = tags.get('building')
                part = tags.get('building:part')
                green = green_kind(tags)
                if not (building or part or green or key==19203229):
                    continue
                kind = 'way' if obj.from_way() else 'relation'
                for index, ring in enumerate(obj.outer_rings()):
                    raw = [point(n) for n in ring]
                    exterior = sh.Polygon(raw)
                    if not envelope.intersects(exterior):
                        continue
                    holes = [[point(n) for n in inside] for inside in obj.inner_rings(ring)]
                    base = dict(id=key, kind=kind, outer=index, ring=raw, holes=holes)
                    if green and not building:
                        write('parks', **base, type=green)
                    if not (building or part or key==19203229):
                        continue
                    # As in arabkir.select, measure the uncut outer ring. Retain
                    # type and ring number so a second exterior cannot disappear.
                    inside = tree.query(exterior.representative_point(), predicate='covered_by')
                    if len(inside)>1:
                        raise ValueError(f'District overlap at {kind} {key}')
                    district = names[inside[0]] if len(inside) else None
                    reason = ('exception' if key==19203229 else 'part' if not building else
                              building if building in SKIP else 'small' if exterior.area<18 else None)
                    if district:
                        c = counts[district]
                        if reason:
                            c[reason] += 1
                        else:
                            c['eligible'] += 1
                            ids[district].add((kind,key))
                            c['large'] += exterior.area>=290
                            c['outsidePilotWindow'] += not pilot_point(next(iter(ring)))
                    write('buildings', **base, district=district, excluded=reason,
                          nodes=[n.ref for n in ring], tags={k:v for k,v in tags if k in tag_names})

    for name in names:
        counts[name]['distinct'] = len(ids[name])
        if not ids[name]:
            raise ValueError(f'Missing district {name}')
    meta['districts'] = counts
    for name in files:
        target = dest/(name+'.jsonl')
        os.replace(dest/(name+'.jsonl.tmp'), target)
        with target.open('rb') as file:
            meta['files'][name] = dict(rows=counts_all[name], sha256=hashlib.file_digest(file,'sha256').hexdigest())
    tmp = dest/'index.tmp'
    tmp.write_text(encode(meta)+'\n')
    tmp.replace(dest/'index.json')
    for name in sorted(names):
        print(name, dict(counts[name]))
    print('Ring totals',sum(c['eligible'] for c in counts.values()),dict(counts_all))
