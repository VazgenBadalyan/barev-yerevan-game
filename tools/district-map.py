# /// script
# requires-python = ">=3.11"
# dependencies = ["osmium>=4", "shapely>=2.1"]
# ///
"""Extract only municipal outlines and major road lines for the city overview."""
import hashlib
import json
from pathlib import Path
import osmium
import shapely as sh

ROOT = Path(__file__).resolve().parents[1]
PBF = ROOT / 'work/kentron/armenia.osm.pbf'
NAMES = {
    13404214: 'Nubarashen', 13404215: 'Shengavit', 13404216: 'Erebuni',
    13404217: 'Nork-Marash', 13404218: 'Kentron', 13404219: 'Malatia-Sebastia',
    13404220: 'Nor Nork', 13404250: 'Avan', 13404296: 'Kanaker-Zeytun',
    13404297: 'Arabkir', 13404298: 'Davtashen', 13404299: 'Ajapnyak',
}

def point(n):
    return ((n.lon - 44.515) * 85160 - 6000, (40.185 - n.lat) * 111040 + 3000)

def line(g):
    return [round(a) for p in g.coords for a in p]

def parts(g, kind):
    if g.geom_type == kind:
        if not g.is_empty:
            yield g
    else:
        for item in getattr(g, 'geoms', []):
            yield from parts(item, kind)

def extract():
    with PBF.open('rb') as f:
        if hashlib.file_digest(f,'sha256').hexdigest() != 'e325de476948c39fcce8fd33e1fb1322626698c2977e6e125f852d5f372019c1':
            raise ValueError('Use the pinned Armenia extract of 16 December 2026')
    reader = osmium.FileProcessor(PBF).with_areas().with_filter(
        osmium.filter.EntityFilter(osmium.osm.WAY | osmium.osm.AREA))
    districts, lines = {}, []
    for obj in reader:
        if obj.is_way():
            if obj.tags.get('highway') not in ('motorway','trunk','primary','secondary'): continue
            p = next(iter(obj.nodes), None)
            if not p or not p.location.valid() or not (44.3 < p.lon < 44.75 and 40 < p.lat < 40.36): continue
            nodes = [point(n) for n in obj.nodes if n.location.valid()]
            if len(nodes) > 1: lines.append(sh.LineString(nodes))
        elif not obj.from_way() and obj.orig_id() in NAMES:
            rings = [sh.Polygon([point(n) for n in outside],
                      [[point(n) for n in inside] for inside in obj.inner_rings(outside)])
                     for outside in obj.outer_rings()]
            districts[obj.orig_id()] = (obj.tags['name'], sh.union_all(rings))
    assert set(districts) == set(NAMES)
    boundary = sh.union_all([p for _,p in districts.values()])
    roads = sh.line_merge(sh.intersection(sh.MultiLineString(lines), boundary))
    # Simplify shared borders together, so adjacent districts have no gaps.
    regions = sh.coverage_simplify([districts[i][1] for i in NAMES], 16)
    out = []
    for (osm_id,name), region in zip(NAMES.items(), regions):
        hy = districts[osm_id][0]
        centre = sh.maximum_inscribed_circle(region, tolerance=15).coords[0]
        rings = [line(r) for poly in parts(region,'Polygon') for r in [poly.exterior,*poly.interiors]]
        out.append([osm_id,name,hy,*map(round, centre),rings])
    data = dict(credit='© OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright',
                timestamp=reader.header.get('osmosis_replication_timestamp'),
                bounds=list(map(round,boundary.bounds)),districts=out,
                roads=[line(r.simplify(8)) for r in parts(roads,'LineString') if r.length > 14])
    assert data['timestamp'] == '2026-12-16T21:21:18Z'
    (ROOT/'public/map/districts.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
    print(len(out),'districts and',len(data['roads']),'major road lines')

if __name__ == '__main__':
    extract()
