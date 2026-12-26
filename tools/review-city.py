"""Cross-check the current game index against the district extract used by kentron.py.

From the full project run: uv run --with shapely python tools/review-city.py
Prints a JSON report. Pass --overview to refresh the local road diagram too.
"""
import argparse
from collections import defaultdict
import hashlib
import json
import subprocess

import shapely as sh

from district_coverage import ROOT, SKIP, coordinates, eligible, measure


def check(condition, problem):
    if not condition:
        raise ValueError(problem)


def runtime():
    # The exported polygons alone omit the curb models. The Adonts home has
    # its own walkable geometry instead of a solid generic footprint.
    result = subprocess.check_output(['node', '--input-type=module', '-e', """
      import data from './public/map/kentron.json' with {type:'json'}
      import yeraz from './src/yerazBlocks.json' with {type:'json'}
      import {makeNetwork, east, south} from './src/streets.js'
      import {homeBlock} from './src/sites.js'
      const net = makeNetwork(data)
      const blocks = net.blocks.map(({id, pts, curb}) =>
        [id, pts.map(p => [p.x - east, p.z - south]), Boolean(curb)])
      console.log(JSON.stringify({blocks, homeBlock, portals: yeraz[homeBlock].portals.length}))
    """], cwd=ROOT)
    return json.loads(result)


def beyond(way, corridors):
    # Subtract overlapping buffers only once, including at junctions.
    for i in corridors.query(way, predicate='intersects'):
        way = way.difference(corridors.geometries[i])
        if way.is_empty:
            break
    return way


def road_coverage(roads, district, corridors):
    """Compare source centreline lengths before the game's connectivity filter."""
    # Same driving classes and access filter as kentron.py. Disconnected ways
    # kept only as paths in the game still count toward the source length.
    kinds = {'trunk', 'primary', 'secondary', 'tertiary', 'unclassified',
             'residential', 'living_street', 'service', 'road'}
    totals = {'streets': [0., 0.], 'service': [0., 0.]}
    gaps = []
    for tags, line in roads:
        kind = tags['highway'].removesuffix('_link')
        if kind not in kinds or tags.get('area') == 'yes':
            continue
        if any(tags.get(k) in ('no', 'private')
               for k in ('access', 'motor_vehicle', 'motorcar', 'vehicle')):
            continue
        way = sh.LineString(line)
        if not district.intersects(way):
            continue
        rest = district.intersection(way)
        if rest.length <= .1:
            continue
        pair = totals['service' if kind == 'service' else 'streets']
        pair[0] += rest.length
        rest = beyond(rest, corridors)
        pair[1] += rest.length
        if rest.length > .1:
            gaps.append(rest)
    totals['all'] = [sum(values) for values in zip(*totals.values())]
    stats = {key: dict(source_km=round(m / 1000, 2),
                       within_half_metre_km=round((m - gap) / 1000, 2),
                       within_half_metre_percent=round(100 * (m - gap) / m, 2) if m else None)
             for key, (m, gap) in totals.items()}
    return stats, gaps


def road_diagram(game, rings, gaps, overview):
    """Write an offline, north-up map. Simplify only the drawing, in metres."""
    area = sh.union_all([sh.Polygon(ring) for ring in rings])
    def path(shape):
        if hasattr(shape, 'geoms'):
            return ''.join(path(g) for g in shape.geoms)
        if shape.is_empty or shape.length <= .1:
            return ''
        return 'M' + ' '.join(f'{round(x)},{round(z)}' for x, z in shape.simplify(2).coords)

    layers = defaultdict(list)
    for (_, _, _, xy), kind in zip(game['roads'], game['roadClass'], strict=True):
        road = sh.LineString(coordinates(xy)).intersection(area)
        layers[kind].append(path(road))
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="-3400 -6650 8000 10000">',
           '<title>Kentron and Arabkir · Roads in the game</title>',
           '<rect x="-3400" y="-6650" width="8000" height="10000" fill="#101a26"/>']
    for ring, color in zip(rings, ['#203447', '#173b40'], strict=True):
        svg.append(f'<path d="{path(sh.LinearRing(ring))}Z" fill="{color}" stroke="#648694" stroke-width="9"/>')
    svg.append('<g fill="none" stroke-linejoin="round" stroke-linecap="round">')
    for kind, width, color in [('E', 6, '#557a88'), ('D', 9, '#81a5b3'), ('C', 13, '#9bbec7'),
                               ('B', 16, '#b0cbd1'), ('A', 21, '#c8dada')]:
        svg.append(f'<path d="{"".join(layers[kind])}" stroke="{color}" stroke-width="{width}"/>')
    svg.append(f'<path d="{"".join(map(path, gaps))}" stroke="#ffbe38" stroke-width="50"/>')
    svg.append('</g><g font-family="Arial, sans-serif" fill="#faf9ee" font-weight="bold">')
    for name, x, z in [('ARABKIR', -2990, -4810), ('KENTRON', 2370, 2020)]:
        svg.append(f'<text x="{x}" y="{z}" font-size="215" letter-spacing="27">{name}</text>')
    for name, label in [('Square', 'Republic Square'), ('Cascade', 'Cascade'),
                        ('Komitas', 'Komitas'), ('Yeraz', 'Yeraz')]:
        x, z = overview[name]['center']
        svg.append(f'<circle cx="{x}" cy="{z}" r="52" fill="white" stroke="#101a26" stroke-width="28"/>')
        svg.append(f'<text x="{x+100}" y="{z+55}" font-size="173" stroke="#101a26" stroke-width="54" paint-order="stroke">{label}</text>')
    svg.extend(['<path d="M-2990 -5780h200" stroke="#ffbe38" stroke-width="50"/>',
                '<text x="-2680" y="-5730" font-size="150" fill="#ffce64">Outside the driving network</text>',
                '<path d="M-2950 2490v70h1000v-70" stroke="#faf9ee" stroke-width="19" fill="none"/>',
                '<text x="-2950" y="2410" font-size="152">1 km</text>',
                f'<text x="-2950" y="3050" font-size="136" fill="#a5bdc8">© OpenStreetMap contributors · ODbL · {game["timestamp"][:10]}</text>',
                '</g></svg>'])
    (ROOT / 'previews/CityPass/Overview/Network.svg').write_text('\n'.join(svg) + '\n', encoding='utf-8')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--overview', action='store_true', help='refresh Network.svg')
    options = parser.parse_args()
    overview = json.loads((ROOT / 'previews/CityPass/Overview/counts.json').read_bytes())
    stamp, kentron, roads, buildings, _, arabkir = json.loads(
        (ROOT / 'work/kentron/raw-districts.json').read_bytes())
    exported = (ROOT / 'public/map/kentron.json').read_bytes()
    data = json.loads(exported)
    check(stamp == data['timestamp'] == overview['map_snapshot'], 'Different map snapshots')
    index = runtime()
    listed = {key for key, points, _ in index['blocks'] if len(points) >= 3}
    curbs = {key for key, _, curb in index['blocks'] if curb}
    home = index['homeBlock']
    raw = {key for key, _, _ in data['blocks']}
    # The home keeps its address in the index, but has open passages instead
    # of the solid outline. Count it apart from the ordinary buildings.
    check(home in raw and home in listed and index['portals'] > 0, 'Check Adonts home geometry')
    indexed = listed - {home}
    report = {'map_snapshot': stamp, 'map_sha256': hashlib.sha256(exported).hexdigest(),
              'index_includes_curb_models': sorted(curbs), 'separate_home': home}
    accounted = indexed | {home}
    total = set()
    districts = {}
    gaps = []
    def corridors(layer):
        return sh.STRtree([sh.LineString(coordinates(row[-1])).buffer(.5, quad_segs=4)
                           for row in data[layer]])

    driving, paths = corridors('roads'), corridors('paths')
    for name, ring in [('Kentron', kentron), ('Arabkir', arabkir)]:
        district = sh.Polygon(ring)
        sh.prepare(district)
        ids = eligible(buildings, district)
        districts[name] = ids
        check(not total & ids, 'Duplicate source IDs between districts')
        total.update(ids)
        info = measure(data, district, ids)
        info['raw_export_ids'] = info.pop('buildings')
        info['recovered_as_curb_sites'] = info.pop('missing')
        info.update(indexed=len(ids & indexed),
                    missing_ids=sorted(ids - accounted), curb_sites=len(ids & curbs),
                    separate_home=int(home in ids))
        report[name] = info
        coverage, outside = road_coverage(roads, district, driving)
        coverage['outside_driving_m'] = round(sum(g.length for g in outside), 1)
        coverage['outside_driving_and_paths_m'] = round(sum(beyond(g, paths).length for g in outside), 1)
        info['road_coverage'] = coverage
        gaps.extend(outside)
        check(not info['missing_ids'], f"{name} missing IDs {info['missing_ids'][:15]}")
        for key in ('eligible', 'indexed', 'separate_home', 'tagged_heights', 'road_km'):
            check(info[key] == overview[name][key], f'{name} overview out of date for {key}')
        check(ids - raw == ids & curbs, f'{name} raw and curb-site counts no longer reconcile')
    report['total'] = len(total)
    # Assign each source by the same interior point as the district filter.
    # A relation can have several outer rings, e.g. the Matenadaran.
    # Keep all eligible pieces, just as we do on the model side.
    rings = defaultdict(list)
    for key, tags, ring in buildings:
        if key in total and tags.get('building') not in SKIP:
            poly = sh.Polygon(ring)
            if poly.area >= 18:
                rings[key].append(poly if poly.is_valid else sh.make_valid(poly))
    check(set(rings) == total, 'Missing source outlines')
    shapes = {key: sh.union_all(polys) for key, polys in rings.items()}
    points = {key: poly.representative_point() for key, poly in shapes.items()}
    parts = defaultdict(list)
    for key, vertices, _ in index['blocks']:
        if key not in total or len(vertices) < 3:
            continue
        poly = sh.Polygon(vertices)
        parts[key].append(poly if poly.is_valid else sh.make_valid(poly))
    # Union pieces of a split building. Compare the same IDs on both
    # sides. The walkable Adonts home has no ordinary solid outline.
    def footprint(ids):
        keys = ids & indexed
        model = overlap = source = 0.0
        within_five_metres = 0
        for key in sorted(keys):
            outline = sh.union_all(parts[key])
            original = shapes[key]
            source += original.area
            model += outline.area
            overlap += original.intersection(outline).area
            within_five_metres += int(original.centroid.distance(outline.centroid) <= 5)
        return dict(compared=len(keys), source_m2=round(source), model_m2=round(model),
                    model_percent_of_source=round(100 * model / source, 1),
                    paired_overlap_percent=round(100 * overlap / (model + source - overlap), 1),
                    centroids_within_5m=within_five_metres)

    for name, ids in districts.items():
        report[name]['footprint'] = footprint(ids)
    width, height = overview['sample_size_m']
    for name in ('Square', 'Cascade', 'Komitas', 'Yeraz'):
        x, z = overview[name]['center']
        bounds = sh.box(x - width/2, z - height/2, x + width/2, z + height/2)
        sh.prepare(bounds)
        nearby = {key for key, pt in points.items() if bounds.covers(pt)}
        check(len(nearby) == overview[name]['eligible'], f'{name} sample changed')
        report[name] = dict(source=len(nearby), matched=len(nearby & accounted),
                            footprint=footprint(nearby))
    if options.overview:
        road_diagram(data, (kentron, arabkir), gaps, overview)
    print(json.dumps(report, indent=2))


if __name__ == '__main__':
    main()
