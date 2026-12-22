"""Export a fitted face from MakeHuman HM08's CC0 base.obj and neutral.target.
Run from the repository root with numpy and pass a directory containing both
input files. Source paths relative to https://github.com/makehumancommunity/makehuman
are makehuman/data/3dobjs/base.obj and makehuman/data/targets/macrodetails/
caucasian-female-young.target (save as neutral.target). Both are CC0.
The game reads only the packed crown, neck, face and ear topology.
"""
from pathlib import Path
import numpy as np
import json, base64

import sys, hashlib
root=Path(sys.argv[1])
for filename,sha in [('base.obj','8e761e6624b8f54536409135d1636da63b32486a90d4897f84e121d144f6fb4c'),
                     ('neutral.target','118379f6e8ba9266247fdb8788a20e1df40a239f97ced0b9905bcbcc74f6e820')]:
    if hashlib.sha256((root/filename).read_bytes()).hexdigest()!=sha:
        raise ValueError('Check asset version for '+filename)
p, faces = [], []
for line in (root/'base.obj').read_text().splitlines():
    if line.startswith('v '):
        p.append(list(map(float,line.split()[1:])))
    elif line.startswith('g '):
        part = line.split()[1]
    elif line.startswith('f ') and part == 'body':
        faces.append([int(x.split('/')[0])-1 for x in line.split()[1:]])
points=np.asarray(p)
movement=np.loadtxt(root/'neutral.target')
points[movement[:,0].astype(int)]+=movement[:,1:]
tip=points[points[:,1]>points[:,1].max()-2.5,2].max()
nose=points[(points[:,1]>points[:,1].max()-2.5)&(points[:,2]==tip)][0]
points=(points-nose)*100
quads=np.array(faces)
quads=quads[points[quads,1].min(1)>-138]
keep,small=np.unique(quads,return_inverse=True)
quads=small.reshape(quads.shape)
points=points[keep]

# Catmull-Clark smooths each original ring without separating the lid or lip seams.
def divide(v,f):
    n=len(v)
    centres=v[f].mean(1)
    edges=np.stack([f,np.roll(f,-1,axis=1)],axis=-1).reshape(-1,2)
    pairs,inv,number=np.unique(np.sort(edges,axis=1),axis=0,return_inverse=True,return_counts=True)
    average=v[pairs].mean(1)
    around=np.zeros_like(v)
    count=np.bincount(f.flatten())
    np.add.at(around,f.flatten(),np.repeat(centres,4,axis=0)+v[edges].sum(1))
    control=around/(count[:,None]**2)+(1.-3./count[:,None])*v
    edge=2*average
    np.add.at(edge,inv,np.repeat(centres,4,axis=0))
    edge*=.25
    boundary=number==1
    edge[boundary]=average[boundary]
    ids=np.unique(pairs[boundary])
    control[ids]=v[ids]
    e=inv.reshape(f.shape)+n
    mid=np.broadcast_to(np.arange(len(f))[:,None]+n+len(pairs),f.shape)
    faces=np.stack([f,e,mid,np.roll(e,1,axis=1)],axis=-1).reshape(-1,4)
    return np.vstack([control,edge,centres]),faces

points,quads=divide(points,quads)
x,y,z=points.T
def smooth(a,b,t):
    t=np.clip((t-a)/(b-a),0,1)
    return t*t*(3.-2.*t)
def bell(a,b,w,h):
    return np.exp(-((abs(x)-a)/w)**2-((y-b)/h)**2)*smooth(-69,-40,z)
# Project the chin, soften the recess below the mouth, open the orbits.
z+=bell(0,-64,38,21)*8.1 + bell(0,-43,25,14)*2.7
z+=bell(34,12,19,22)*2.7
z+=bell(0,20,10,29)*1.65
x*=1+.035*smooth(70,45,y)*smooth(-75,-39,y)
y+=3.1*smooth(-5,18,y)*smooth(-105,-44,z)
z+=2.3*bell(26,24,30,25)
x+=np.sign(x)*(abs(x)-30)*.152*bell(30,30,19,16)
y+=(y-30.5)*.105*bell(30,30,21,12)
# Bring the outer mouth edges into contact in the neutral pose.
seam=-32.44-.56*smooth(11,22,abs(x))+.88*bell(8,-32,5,6)
weight=smooth(seam+.05,seam-.38,y)
y+=.7*(weight*2-1)*bell(1,-32,15,3.6)
# Positions in 1/100 mm. Keep winding and the original shared vertices.
data=np.rint(points*100).astype('<i2')
index=quads.astype('<u2')
def pack(v): return base64.b64encode(v.tobytes()).decode()
bundle={'xyz':pack(data),'rings':pack(index)}
print(len(points),len(quads),points.min(0),points.max(0))
Path('src/portraitRings.json').write_text(json.dumps(bundle,separators=(',',':'))+'\n')
