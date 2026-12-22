"""Refresh the local relief comparison. Needs the existing map extract and Skadi tile.
Run from the game with uv run --with shapely --with numpy --with scipy python tools/review-relief.py
"""
import base64
import gzip
import json
from pathlib import Path
import subprocess

import numpy as np
import shapely as sh
from scipy.ndimage import map_coordinates

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'previews/CityPass/Overview'
# Same frame and orientation as Network.svg. Each sample represents one grid point.
X, Z, W, H, STEP = -3400, -6650, 320, 400, 25
PLACE = ('Square', 'Cascade', 'Komitas', 'Yeraz')


def floors(points):
    program = """
      import fs from 'node:fs'
      import { ground } from './src/terrain.js'
      import { east, south } from './src/streets.js'
      const values = JSON.parse(fs.readFileSync(0, 'utf8')).map(([x,z]) => ground(x+east, z+south))
      if (!values.every(Number.isFinite)) throw new Error('Missing ground')
      process.stdout.write(JSON.stringify(values))
    """
    return np.array(json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', program], cwd=ROOT, input=json.dumps(points.tolist()).encode())))


def main():
    timestamp, kentron, _, _, _, arabkir = json.loads((ROOT / 'work/kentron/raw-districts.json').read_bytes())
    counts = json.loads((OUT / 'counts.json').read_bytes())
    if timestamp != counts['map_snapshot']:
        raise ValueError('Load the district boundaries matching the aerial check')
    tile = gzip.decompress((ROOT / 'work/monument/N40E044.hgt.gz').read_bytes())
    grid = np.frombuffer(tile, dtype='>i2').reshape(3601, 3601)
    z, x = np.mgrid[Z:Z+H*STEP:STEP, X:X+W*STEP:STEP]
    districts = {name: sh.contains_xy(sh.Polygon(ring), x, z)
                 for name, ring in [('Kentron', kentron), ('Arabkir', arabkir)]}
    inside = districts['Kentron'] | districts['Arabkir']
    points = np.column_stack([x[inside], z[inside]])
    # Source heights follow tools/relief.py. The game intentionally gives some
    # districts local grades, so these differences include deliberate changes.
    raw = map_coordinates(grid, [(.815+points[:, 1]/111040)*3600, (.515+points[:, 0]/85160)*3600],
                          output=np.float64, order=1) - 1018
    game = floors(points)
    if np.any(raw < -500) or np.any(np.abs(game) > 1000):
        raise ValueError('Check elevation tile for voids or missing game coordinates')
    diff = np.abs(raw-game)
    result = {'snapshot': timestamp, 'spacing': STEP, 'width': W, 'height': H, 'x': X, 'z': Z,
              'count': int(inside.sum()), 'locations': {}, 'medianAbsoluteDifference': {}}
    for name, mask in districts.items():
        result['medianAbsoluteDifference'][name] = round(float(np.median(diff[mask[inside]])), 1)
    for label in PLACE:
        cx, cz = counts[label]['center']
        square = (np.abs(points[:, 0]-cx) <= 270) & (np.abs(points[:, 1]-cz) <= 160)
        nearest = np.argmin(np.hypot(points[:, 0]-cx, points[:, 1]-cz))
        result['locations'][label] = {
            'pixel': ((points[nearest] - [X,Z]) // STEP).tolist(), 'samples': int(square.sum()),
            'sourceMedian': round(float(np.median(raw[square]))),
            'gameMedian': round(float(np.median(game[square]))),
        }
    print(json.dumps(result, indent=2))
    # Signed metres, in scanline order. Keep values in the two districts only.
    data = np.full((H, W, 2), -32768, dtype='<i2')
    data[inside] = np.rint(np.column_stack([raw, game])).astype('<i2')
    result['heights'] = base64.b64encode(data.tobytes()).decode('ascii')
    (OUT / 'relief-data.js').write_text('const relief = ' + json.dumps(result, separators=(',', ':')) + '\n')


if __name__ == '__main__':
    main()
