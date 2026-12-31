# /// script
# requires-python = ">=3.11"
# dependencies = ["shapely>=2.1", "numpy", "scipy", "osmium>=4"]
# ///
"""Prepare signed Skadi samples outside the pilot. Run kentron.py --city-source first."""
import gzip
import hashlib
import json
from pathlib import Path
import subprocess

import numpy as np
from scipy.ndimage import binary_erosion, distance_transform_edt, gaussian_filter, map_coordinates, median_filter
import shapely as sh

from approach_grades import constrain
from city_source import DIGEST, STAMP, NAMES

ROOT = Path(__file__).resolve().parents[1]
AREA = ROOT/'work/kentron/city'
TILE = ROOT/'work/monument/N40E044.hgt.gz'
SHA = '47f45fb69f13fdc826004eec31d97d455caaa9ea78c43138e8be342338101336'
STEP = 12
SIDE = 576
PADDING = 2
DATUM = 1018


def smooth(t):
    t = np.clip(t, 0, 1)
    return t*t*(3-2*t)


def heights(x,z):
    # Only sample the existing game along the join. The interior still runs
    # its original grade functions and keeps their sub-cell detail.
    js = """
      import { readFileSync } from 'node:fs'
      import { elevation } from './src/elevation.js'
      const bytes=readFileSync(0)
      const h=Buffer.alloc(bytes.length)
      for(let i=0;i<bytes.length;i+=8)
        h.writeDoubleLE(elevation(bytes.readInt32LE(i),bytes.readInt32LE(i+4)),i)
      process.stdout.write(h)
    """
    pairs = np.column_stack([x,z]).astype('<i4')
    result = subprocess.run(['node','--conditions=pilot','--input-type=module','-e',js],cwd=ROOT,input=pairs.tobytes(),
                            check=True, stdout=subprocess.PIPE)
    return np.frombuffer(result.stdout,dtype='<f8')


def prepare():
    area = json.loads((AREA/'index.json').read_text())
    if area['source']!=DIGEST or area['timestamp']!=STAMP or set(area['outlines'])!=set(NAMES.values()):
        raise ValueError('Rebuild the twelve outlines with kentron.py --city-source')
    raw = TILE.read_bytes()
    if hashlib.sha256(raw).hexdigest()!=SHA:
        raise ValueError('Use the original local Mapzen Skadi N40E044 tile')
    tile = np.frombuffer(gzip.decompress(raw),dtype='>i2').reshape(3601,3601)
    # Align once to the larger square size. A 288 m build uses the very
    # same vertices. Leave two extra samples for normals on the outer edge.
    left,top,right,bottom = area['extent']
    x0,z0 = [int(np.floor(v/SIDE))*SIDE-PADDING*STEP for v in (left,top)]
    x1,z1 = [int(np.ceil(v/SIDE))*SIDE+PADDING*STEP for v in (right,bottom)]
    z,x = np.mgrid[z0:z1+STEP:STEP,x0:x1+STEP:STEP]
    coords = [(.815+(z-3000)/111040)*3600, (.515+(x+6000)/85160)*3600]
    if any(c.min()<0 or c.max()>3600 for c in coords):
        raise ValueError('City extends beyond Skadi N40E044')
    ground = map_coordinates(tile,coords,order=1,output=np.float32)
    if ground.min()<0:
        raise ValueError('Invalid Skadi cells in the city')
    del coords
    # Same smoothing as relief.py, with both sides of the datum retained.
    target = gaussian_filter(median_filter(ground,5),4)-DATUM
    path = ROOT/'tools/map-source/kentron.json'
    pilot = json.loads(path.read_text())['boundary']
    region = sh.Polygon([(u/10-6000,v/10+3000) for u,v in zip(pilot[::2],pilot[1::2])])
    if not region.is_valid:
        raise ValueError('Check the playable boundary before joining the grids')
    sh.prepare(region)
    protected = sh.intersects_xy(region,x,z)
    # Continue the difference from the nearest pilot edge, feathering it
    # along the contour to avoid ridges where two edges are equally close.
    # Preserve the station loop and bridge turnarounds inside the boundary.
    border = protected & ~binary_erosion(protected,iterations=2)
    distance, idx = distance_transform_edt(~border,return_indices=True,sampling=STEP)
    distance[protected] = 0
    bias = np.zeros_like(target)
    bias[border] = heights(x[border],z[border])-target[border]
    nearest = bias[tuple(idx)]
    del idx, bias, ground, tile
    near = gaussian_filter(nearest,4)
    far = gaussian_filter(nearest,17)
    correction = near + (far-near)*smooth((distance-48)/530)
    # Give a 95 m mismatch 1,330 m of run, and a 30 m mismatch 420 m.
    # Tie the run to the smoothed bias so neighbouring roads agree.
    run = np.clip(np.abs(far)*14,336,1600)
    corrected = target + correction*(1-smooth((distance-48)/run))
    # A zero mask means the original engine supplies the exact floor. Only
    # pages touching this narrow strip need a per-vertex interpolation mask.
    weight = np.rint(255*smooth((distance-36)/120)).astype('u1')
    roads = AREA/'roads.jsonl'
    with roads.open('rb') as f:
        if hashlib.file_digest(f,'sha256').hexdigest()!=area['files']['roads']['sha256']:
            raise ValueError('Stale city roads')
    del x, z, far, near, nearest, correction, run, distance, target
    corrected = constrain(roads,corrected,weight,x0,z0,STEP,heights)
    dm = np.rint(corrected*10)
    if not np.isfinite(dm).all() or dm.min()<=-32768 or dm.max()>32767:
        raise ValueError('Elevation outside signed decimetre range')
    data = dm.astype('<i2').tobytes()+weight.tobytes()
    meta = dict(x0=x0,z0=z0,width=dm.shape[1],height=dm.shape[0],step=STEP,pad=PADDING,datum=DATUM,
                tile=SHA,osm=DIGEST,pilot=hashlib.sha256(path.read_bytes()).hexdigest(),
                credit=area['credit'], elevation='Mapzen Skadi N40E044',sha256=hashlib.sha256(data).hexdigest())
    (AREA/'ground.bin').write_bytes(data)
    (AREA/'ground.json').write_text(json.dumps(meta,indent=2)+'\n')
    print('12 m signed grid',dm.shape[1],'x',dm.shape[0],'range',dm.min()/10,dm.max()/10,'metres')
    print('Original pilot vertices',int(protected.sum()),'feathered',int(((weight>0)&(weight<255)).sum()))
    print('Ground digest',meta['sha256'])


if __name__=='__main__':
    prepare()
