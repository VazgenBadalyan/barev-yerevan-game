"""Limit slopes on mapped approaches without changing any protected floor."""
import json

import numpy as np
from scipy.ndimage import gaussian_filter
from scipy.sparse import csr_matrix, eye
from scipy.sparse.linalg import spsolve

THROUGH = {'motorway','trunk','primary','secondary','tertiary','unclassified'}
LOCAL = {'residential','living_street'}


def probes(path):
    for line in path.open(encoding='utf8'):
        road = json.loads(line)
        tags = road['tags']
        kind = tags['highway']
        if (kind not in THROUGH|LOCAL or tags.get('bridge') or tags.get('tunnel')
                or tags.get('access')=='private'):
            continue
        points = road['line']
        for (x,z),(end,bottom) in zip(points,points[1:]):
            dx,dz = end-x,bottom-z
            d = (dx*dx+dz*dz)**.5
            if d<.01:
                continue
            n = int(d/4)+1
            for k in range(n):
                t = (k+.5)/n
                yield (x+t*dx,z+t*dz,dx/d,dz/d,.115 if kind in THROUGH else .145)


def constrain(path,field,mask,x0,z0,step,heights):
    # Derivative along the road of P + w*(B-P), where P is the existing
    # floor and B and w are bilinear. The last term matters at the station.
    h,w = field.shape
    x,z,dx,dz,limit = np.asarray(list(probes(path))).T
    a,b = (x-x0)/step,(z-z0)/step
    i,j = np.floor(a).astype(int),np.floor(b).astype(int)
    ok = (i>=5)&(i<w-6)&(j>=5)&(j<h-6)
    idx = (j[ok]*w+i[ok])[:,None]+[0,1,w,w+1]
    mask4 = mask.ravel()[idx].astype(float)/255
    keep = mask4.max(axis=1)>0
    idx,mask4 = idx[keep],mask4[keep]
    u,v = (a-i)[ok][keep],(b-j)[ok][keep]
    dx,dz,limit = dx[ok][keep],dz[ok][keep],limit[ok][keep]
    basis = np.column_stack(((1-u)*(1-v),u*(1-v),(1-u)*v,u*v))
    slope = np.column_stack((-dx*(1-v)-dz*(1-u),dx*(1-v)-dz*u,
                             -dx*v+dz*(1-u),dx*v+dz*u))/step
    mix = (mask4*basis).sum(axis=1)
    change = (mask4*slope).sum(axis=1)
    coeff = slope*mix[:,None]+basis*change[:,None]
    intercept = np.zeros(len(idx))
    join = mask4.min(axis=1)<1
    if join.any():
        cells,remap = np.unique(idx[join],return_inverse=True)
        old = heights((cells%w)*step+x0,(cells//w)*step+z0)[remap.reshape(-1,4)]
        intercept[join] = ((slope[join]-coeff[join])*old).sum(axis=1)

    # Solve only at steep stretches. Apply corrections through a smooth
    # neighbourhood to avoid carving a single row into the adjacent block.
    original = field.ravel()
    base = intercept+(coeff*original[idx]).sum(axis=1)
    current = base
    shift = np.zeros_like(original)
    active = np.zeros_like(base,dtype=bool)
    for _ in range(9):
        over = np.abs(current)>limit+.004
        if not (over & ~active).any():
            break
        active |= over
        cells,cols = np.unique(idx[active],return_inverse=True)
        rows = np.repeat(np.arange(active.sum()),4)
        matrix = csr_matrix((coeff[active].ravel(),(rows,cols.ravel())),shape=(active.sum(),cells.size))
        rhs = np.clip(base[active],-limit[active],limit[active])-base[active]
        # Nearby vertices share the adjustment. Penalize large departures
        # from the smoothed Skadi surface, especially far from each road.
        offsets = np.arange(-4,5)
        xx,zz = np.meshgrid(offsets,offsets)
        kernel = np.exp(-(xx**2+zz**2)/8)
        kernel /= kernel.sum()
        ids,cols = np.unique(cells[:,None]+(xx+w*zz).ravel(),return_inverse=True)
        spread = csr_matrix((np.tile(kernel.ravel(),cells.size),
                             (np.repeat(np.arange(cells.size),kernel.size),cols.ravel())),
                            shape=(cells.size,len(ids)))
        response = matrix@spread
        # Solve in the smaller space of road samples.
        force = spsolve(response@response.T+eye(active.sum())*.00000055,rhs)
        delta = np.zeros_like(original)
        delta[ids] = response.T@force
        shift = gaussian_filter(delta.reshape(field.shape),2,truncate=2).ravel()
        current = base+(coeff*shift[idx]).sum(axis=1)
    print('Approach grade probes',len(base),'over 20% before/after',
          int((np.abs(base)>.20).sum()),int((np.abs(current)>.20).sum()),
          'peak change in metres',round(float(np.abs(shift).max()),2))
    return field+shift.reshape(field.shape)
