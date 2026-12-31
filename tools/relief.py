"""Make the offline northern Yerevan relief grid from Mapzen Skadi N40E044.
Run after kentron.py. Requires numpy, scipy and shapely >= 2.1. Units stored in tenths of a metre above the garden.
"""
import gzip,json,urllib.request
from pathlib import Path
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter, median_filter
from scipy.spatial import cKDTree
root=Path(__file__).resolve().parents[1]
cache=root/'work/monument/N40E044.hgt.gz'
if not cache.exists():
    cache.parent.mkdir(parents=True,exist_ok=True)
    urllib.request.urlretrieve('https://s3.amazonaws.com/elevation-tiles-prod/skadi/N40/N40E044.hgt.gz',cache)
source=np.frombuffer(gzip.decompress(cache.read_bytes()),dtype='>i2').reshape(3601,3601)
z,x=np.mgrid[-4560:1:12,-3840:3841:12]
raw=map_coordinates(source.astype('f'),[(.815+z/111040)*3600,(.515+x/85160)*3600],order=1)
def ease(u):
    u=np.clip(u,0,1)
    return u*u*(3-2*u)
h=gaussian_filter(median_filter(raw,5),4)-1018
h=np.maximum(0,h)*ease((-z-145)/520)
# Road cuts and underpasses are below the surface model. Interpolate a
# continuous grade through the hairpin, suppressing roof and tree spikes.
profile=[(407,-247,0),(547,-405,11),(679,-543,21),(836,-717,33),
 (935,-746,38),(1110,-726,44),(1343,-761,50),(1460,-827,53),
 (1550,-865,55),(1590,-867,56),(1612,-854,56),(1612,-800,56),
 (1538,-755,57),(1498,-779,57),(1475,-871,61),(1430,-947,65),
 (1328,-1014,70),(1187,-1034,76),(1050,-1036,81),(910,-1031,85),
 (756,-1000,89),(642,-968,91),(553,-956,93),(435,-980,96),
 (336,-1028,99),(257,-1054,102),(177,-1065,105),(134,-1087,107),
 (118,-1142,110),(150,-1208,113),(197,-1272,116),(411,-1566,130),
 (558,-1768,140),(715,-1985,157),(928,-2289,179),(856,-2358,183),
 (870,-2583,189),(895,-2920,195),(711,-3028,195)]
samples=np.vstack([np.linspace(a,b,int(np.linalg.norm(np.subtract(a,b))/2)+1) for a,b in zip(profile,profile[1:])])
d,k=cKDTree(samples[:,:2]).query(np.dstack((x,z)))
h+=(samples[k,2]-h)*ease((165-d)/145)
h=gaussian_filter(h,2.4)
# Keep the forecourt and the apartment building level. Blend out beyond
# the foundations so scenery, traffic and pedestrians share the same datum.
for cx,cz,r,fall,y in [(737,-3074,115,150,195),(824,-1128,59,62,120),
 (187,-1210,33,65,114),(931,-2289,48,91,179),(362,-1332,52,70,121)]:
    h+=(y-h)*ease(1-(np.hypot(x-cx,z-cz)-r)/fall)
# Maintain a single water line for the lake and level the ride platform.
h+=(121-h)*ease((1.4-np.hypot((x-509)/111,(z+1372)/64))/.38)
h+=(122-h)*ease((42-np.hypot(x-682,z+1139))/19)
# The park sits above a steep cut. Keep the carriageway beneath Mother
# Armenia clear of the park slope, including both outside shoulders.
h+=(samples[k,2]-h)*ease((59-d)/32)*ease((285-np.abs(x-825))/113)*ease((220-np.abs(z+1024))/92)
h*=ease((-z-180)/160)
h*=ease(np.maximum(np.abs(x-38)-80,-z-601)/123)
# Match the retaining walls along the two sides of the staircase.
rise=np.clip((-z-583)*.264,0,89)
h+=(rise-h)*ease((98-np.abs(x-49))/58)*ease((-z-583)/57)*ease((z+1018)/91)
# The elevation tile averages the cliffs and the narrow Hrazdan road
# together. Cut a bench along the mapped centreline, without flattening
# the upper carriageways of Davtashen Bridge. The profile is estimated.
from shapely.geometry import LineString
from shapely.ops import linemerge
roads=json.loads((root/'tools/map-source/kentron.json').read_text())
walk=linemerge([LineString([(u/10,v/10) for u,v in zip(c[::2],c[1::2])])
                for i,_,_,c in roads['roads']
                if roads['names'][i][0]=='Hrazdan Riverbank Road' and c[1]<=-11100])
if walk.geom_type!='LineString' or abs(walk.length-3917)>25:
    raise ValueError('Recheck the Hrazdan river road grade against the new map')
if walk.coords[0][1]<walk.coords[-1][1]:walk=walk.reverse()
steps=np.arange(0,walk.length,2)
axis=np.array([walk.interpolate(t).coords[0] for t in steps])
levels=np.interp(steps,[0,450,950,1450,1900,2167,2507,2870,3300,3620,3917],
                 [1.3,2,6,11,15,16.2,21,41,90,116,122])
dist,ix=cKDTree(axis).query(np.dstack((x,z)))
strength=ease((59-dist)/39)*ease((steps[ix]-20)/150)*ease((3917-steps[ix])/95)
h+=(levels[ix]-h)*strength
# At narrow hairpins and along the northern ridge, facade/treetop
# returns can put a step in the middle of the road. Limit differences
# between adjacent terrain samples near roads. Leave other hills intact.
paths=[]
for i,_,_,c in roads['roads']:
    if min(c[1::2])>-27000:continue
    for a,b in zip(zip(c[::2],c[1::2]),zip(c[2::2],c[3::2])):
        size=np.linalg.norm(np.subtract(a,b))
        paths.append(np.linspace(a,b,max(2,int(size/50)+1))*.1)
tree=cKDTree(np.vstack(paths))
def smooth_roads(field,x,z,cell):
    close=tree.query(np.dstack((x,z)))[0] < 2*cell
    patch=(z<-3250)|((x>-1490)&(x<-900)&(z<-2670))
    limit=.098*cell
    edges=[]
    for axis in (0,1):
        iy,ix=np.where(close & patch)
        jy,jx=iy+(axis==0),ix+(axis==1)
        ok=(jy<field.shape[0])&(jx<field.shape[1])
        for odd in [0,1]:
            sel=ok&((ix+iy)%2==odd)
            edges.append(((iy[sel],ix[sel]),(jy[sel],jx[sel])))
    for _ in range(950):
        for a,b in edges:
            delta=field[a]-field[b]
            shift=.5*(delta-np.clip(delta,-limit,limit))
            field[a]-=shift
            field[b]+=shift
smooth_roads(h,x,z,12)
h=np.round(h*10).astype(int)
(root/'src/relief.json').write_text(json.dumps(h.tolist(),separators=(',',':')))
print(h.shape, h.min(),h.max())

# Northern ridge and Hrazdan bends. Extend beyond the southern 12 m grid.
# The source has ~30 m spacing. Sample this extension at 24 m and ease
# onto the exact original boundary at runtime.
zz,xx=np.mgrid[-6912:-4559:24,-1152:4753:24]
north=map_coordinates(source.astype('f'),[(.815+zz/111040)*3600,(.515+xx/85160)*3600],order=1)
north=gaussian_filter(median_filter(north,3),2.4)-1018
smooth_roads(north,xx,zz,24)
extra={'x0':int(xx[0,0]), 'z0':int(zz[0,0]),'cell':24, 'rows':np.round(north*100).astype(int).tolist()}
(root/'src/arabkirRelief.json').write_text(json.dumps(extra,separators=(',',':')))


