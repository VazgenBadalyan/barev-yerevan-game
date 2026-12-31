# /// script
# requires-python = ">=3.11"
# dependencies = ["shapely>=2.1", "numpy", "scipy"]
# ///
"""Compare both surfaces to the original Skadi tile under each eligible exterior."""
from pathlib import Path
import gzip
import json
import subprocess

import numpy as np
from scipy.ndimage import map_coordinates
import shapely as sh

ROOT = Path(__file__).resolve().parents[1]
AREA = ROOT/'work/kentron/city'

districts, points = [],[]
with (AREA/'buildings.jsonl').open() as rows:
    for line in rows:
        row = json.loads(line)
        if row['district'] and not row['excluded']:
            districts.append(row['district'])
            points.append(sh.Polygon(row['ring']).representative_point().coords[0])
assert len(points)==75461
js = """
import { elevation } from './src/elevation.js'
import { readFileSync } from 'node:fs'
import { installTerrain } from '#city-terrain'
import { terrainPages } from './tools/terrain-pages.mjs'
import { readGround } from './tools/signed-pages.mjs'
import { squareAt } from './src/citySquares.js'
const points=JSON.parse(readFileSync(0))
if(process.argv.includes('--expanded')) {
  const index={squares:{},side:576},files=new Map()
  for(const [x,z] of points) index.squares[squareAt(x,z)]={}
  terrainPages({index,files},()=>{},false,readGround())
  installTerrain([...files.values()].map(p=>p.ground))
}
process.stdout.write(JSON.stringify(points.map(([x,z])=>elevation(x,z))))
"""


def sample(expanded):
    result = subprocess.check_output(['node',*(['--conditions=expanded'] if expanded else ['--conditions=pilot']),
              '--input-type=module','-e',js,'--',*(['--expanded'] if expanded else [])],
              input=json.dumps(points).encode(),cwd=ROOT)
    values = np.array(json.loads(result))
    assert np.isfinite(values).all()
    return values


tile = np.frombuffer(gzip.decompress((ROOT/'work/monument/N40E044.hgt.gz').read_bytes()),dtype='>i2').reshape(3601,3601)
x,z = np.array(points).T
target = map_coordinates(tile,[(.815+(z-3000)/111040)*3600,(.515+(x+6000)/85160)*3600],
                         order=1,output=np.float64)-1018
pilot, expanded = sample(False),sample(True)
districts = np.asarray(districts)
print('Compared with raw Skadi at one interior point per outer polygon (metres).')
info = json.loads((AREA/'ground.json').read_text())
height,width = info['height'],info['width']
weight = np.fromfile(AREA/'ground.bin',dtype='u1',offset=width*height*2).reshape(height,width)
i = ((x-info['x0'])/info['step']).astype(int)
j = ((z-info['z0'])/info['step']).astype(int)
locked = (weight[j,i] | weight[j+1,i] | weight[j,i+1] | weight[j+1,i+1])==0
print('District | N | median error before/after | >15 m before/after | protected among >15 m | east of old cutoff')
for name in sorted(set(districts)):
    take = districts==name
    if name in ('Kentron','Arabkir'):
        assert np.array_equal(pilot[take],expanded[take]),name
    old, new = [np.abs((data-target)[take]) for data in (pilot,expanded)]
    print(f'{name} | {take.sum()} | {np.median(old):.1f}/{np.median(new):.1f} | '
          f'{sum(old>15)}/{sum(new>15)} | {sum(locked[take] & (new>15))} | {sum(x[take]>=-1250)}')
