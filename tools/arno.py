"""Sculpts the monument to Arno Babajanyan at Swan Lake.

The bronze pianist, his broken granite piano and the slab under them are
described below as smooth solid shapes (signed distances), turned into a
surface, thinned out and packed as public/models/babajanyan.glb. Everything is
original geometry, shaped by eye beside openly licensed photographs, see
CREDITS.md. Nothing is reconstructed from the pictures by a program.

Metres. The origin is the foot of the turned leg under the tail of the piano,
+x runs along the piano to the tail, +z to its open side, y up.

  uv run --with numpy --with scipy --with scikit-image python tools/arno.py
  add --draft <folder> --fine 2 --only head for a quick look at one piece
"""
import argparse
import json
import shutil
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

ROOT = Path(__file__).resolve().parent.parent
MOVE = (4.3, 0, -0.2)  # the mapped point of the monument lies here, between the pianist and the leg

# ---------------------------------------------------------------- a small kit of soft shapes
F=np.float32
A=lambda *v: np.array(v if len(v)>1 else v[0],dtype=F)
def ln(v): return np.sqrt(np.einsum('ij,ij->i',v,v))
def smin(a,b,k):
    if np.ndim(k)==0 and k<=0: return np.minimum(a,b)
    h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*h*k*F(1/6)
def smax(a,b,k): return -smin(-a,-b,k)
def cut(a,b,k): return smax(a,-b,k)           # a without b
def step(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def cone(p,a,b,ra,rb):
    a=A(a);b=A(b); ba=b-a; L=float(ba@ba)**.5
    if L<1e-6: return ln(p-a)-max(ra,rb)
    n=ba/L; q=p-a; y=q@n; x=np.sqrt(np.maximum(np.einsum('ij,ij->i',q,q)-y*y,0))
    s=np.clip((ra-rb)/L,-.95,.95); c=(1-s*s)**.5; t=np.clip((y+x*s/c)/L,0,1)
    return np.sqrt(x*x+(y-t*L)**2)-(ra+(rb-ra)*t)
def ball(p,c,r): return ln(p-A(c))-r
def turn(yaw=0,pitch=0,roll=0):
    """columns are the own x, y, z axes of the shape"""
    y,q,r=np.radians([yaw,pitch,roll]); cy,sy,cq,sq,cr,sr=np.cos(y),np.sin(y),np.cos(q),np.sin(q),np.cos(r),np.sin(r)
    Y=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]);X=np.array([[1,0,0],[0,cq,-sq],[0,sq,cq]]);Z=np.array([[cr,-sr,0],[sr,cr,0],[0,0,1]])
    return (Y@X@Z).astype(F)
def egg(p,c,r,R=None,e=2):
    q=p-A(c)
    if R is not None: q=q@R
    r=A(r); k=np.abs(q)/r
    if e==2: m=np.sqrt(np.einsum('ij,ij->i',k,k)); g=ln(k/r)
    else: m=(k**e).sum(1)**(1/e); g=ln(k/r)
    return np.where(m>1e-4, (m-1)*np.minimum(m/np.maximum(g,1e-6), 10), -r.min())
def box(p,c,h,r=0,R=None):
    q=p-A(c)
    if R is not None: q=q@R
    q=np.abs(q)-(A(h)-r); return ln(np.maximum(q,0))+np.minimum(q.max(1),0)-r
def chain(p,pts,k=0,flat=None):
    d=None
    for (a,b) in zip(pts,pts[1:]):
        e=cone(p,a[:3],b[:3],a[3],b[3]); d=e if d is None else smin(d,e,k)
    return d
def spline(P,n,closed=False):
    """Catmull-Rom through rows of any width"""
    P=np.asarray(P,float); m=len(P); t=np.linspace(0,m-1,n); i=np.minimum(t.astype(int),m-2); u=(t-i)[:,None]
    g=lambda j: P[np.clip(j,0,m-1)]
    a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
    a=np.where((i==0)[:,None],2*b-c,a); d=np.where((i==m-2)[:,None],2*c-b,d)
    return .5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3)
def hash3(i):
    i=i.astype(np.int64); h=(i[:,0]*374761393+i[:,1]*668265263+i[:,2]*2147483647)&0xffffffff
    h=((h^(h>>13))*1274126177)&0xffffffff; return ((h^(h>>16))&0xffff).astype(F)/F(65535)
def noise(p,s=1.,seed=0):
    p=p*F(s)+F(seed*17.31); i=np.floor(p); f=p-i; f=f*f*(3-2*f); i=i.astype(np.int64); o=0
    for x in (0,1):
        for y in (0,1):
            for z in (0,1):
                w=(f[:,0] if x else 1-f[:,0])*(f[:,1] if y else 1-f[:,1])*(f[:,2] if z else 1-f[:,2]); o=o+w*hash3(i+np.array([x,y,z]))
    return (o*2-1).astype(F)
def fbm(p,s,n=3,seed=0):
    o=0;a=1.;t=0
    for j in range(n): o=o+a*noise(p,s*2**j,seed+j); t+=a; a*=.5
    return o/t
def ridge(p,s,seed=0): return 1-np.abs(noise(p,s,seed))
class Sheet:
    """A cast sheet: a net of points smoothed to a surface, with thickness, optional holes and folds."""
    def __init__(s,net,nu=220,nv=220,t=.012,folds=None,keep=None,side=1):
        net=np.asarray(net,float); rows=np.stack([spline(r,nv) for r in net]); S=np.stack([spline(rows[:,j],nu) for j in range(nv)],1)
        u,v=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv),indexing='ij')
        def normals(S):
            du=np.gradient(S,axis=0);dv=np.gradient(S,axis=1);n=np.cross(du,dv);return n/np.maximum(np.linalg.norm(n,axis=2,keepdims=True),1e-9)*side
        N=normals(S)
        if folds is not None: S=S+N*folds(u,v)[...,None]; N=normals(S)
        T=t(u,v) if callable(t) else np.full(u.shape,t)
        m=np.ones(u.shape,bool) if keep is None else keep(u,v)
        s.S=S; s.p=S[m].astype(F); s.n=N[m].astype(F); s.t=T[m].astype(F); s.u=u[m];s.v=v[m]; s.tree=cKDTree(s.p)
        s.near_=max(np.linalg.norm(np.diff(S,axis=0),axis=2).max(),np.linalg.norm(np.diff(S,axis=1),axis=2).max())*.75; s.lo=s.p.min(0)-s.t.max(); s.hi=s.p.max(0)+s.t.max()
    def near(s,p): return s.tree.query(p,workers=1)
    def __call__(s,p):
        d,i=s.near(p); q=p-s.p[i]; h=np.abs(np.einsum('ij,ij->i',q,s.n[i])); w=np.sqrt(np.maximum(d*d-h*h,0)); w=np.maximum(w-s.near_,0)
        return (np.sqrt(h*h+w*w)-s.t[i]).astype(F)
    def solid(s,p,back):
        """filled behind the surface down to the depth back"""
        d,i=s.near(p); q=p-s.p[i]; h=np.einsum('ij,ij->i',q,s.n[i]); w=np.sqrt(np.maximum(d*d-h*h,0)); w=np.maximum(w-s.near_,0)
        return np.maximum(np.where(w>0,np.sqrt(np.maximum(h-s.t[i],0)**2+w*w),h-s.t[i]),-h-back).astype(F)
    def limit(s,p):
        """how far a place lies in front of the surface; beside it, on the neck and on the back it says nothing"""
        d,i=s.near(p); q=p-s.p[i]; h=np.einsum('ij,ij->i',q,s.n[i]); w=np.maximum(np.sqrt(np.maximum(d*d-h*h,0))-s.near_,0); return (h-s.t[i]-4*w-3*np.maximum(-7.02-p[:,0],0)-3*np.maximum(p[:,1]-1.90,0)).astype(F)
pool=ThreadPoolExecutor(10)
def run(f,p,batch=60000):
    parts=[p[i:i+batch] for i in range(0,len(p),batch)]
    return np.concatenate(list(pool.map(f,parts))) if parts else np.zeros(0,F)
def carve(f,lo,hi,h,coarse=6,slack=1.6):
    """marching cubes on a full block of numbers, but the shape is only asked near its surface"""
    lo=np.array(lo,float);hi=np.array(hi,float); m=np.ceil((hi-lo)/(h*coarse)).astype(int); H=h*coarse
    ax=[lo[i]+H*np.arange(m[i]+1) for i in range(3)]; g=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3).astype(F)
    D=run(f,g).reshape(m+1); n=m*coarse+1
    act=np.zeros(m,bool); lim=H*slack
    c=np.stack([D[i:m[0]+i,j:m[1]+j,k:m[2]+k] for i in(0,1) for j in(0,1) for k in(0,1)]); act=(np.abs(c).min(0)<lim)|((c.min(0)<0)&(c.max(0)>0))
    V=np.repeat(np.repeat(np.repeat(np.sign(D)*H,coarse,0),coarse,1),coarse,2)[coarse//2:,coarse//2:,coarse//2:]
    out=np.full(n,H,F); s=tuple(slice(0,min(a,b)) for a,b in zip(n,V.shape)); out[s]=V[s]
    need=np.zeros(n,bool); idx=np.argwhere(act)*coarse
    o=np.arange(coarse+1); ii=np.stack(np.meshgrid(o,o,o,indexing='ij'),-1).reshape(-1,3)
    for a in range(0,len(idx),4000):
        q=(idx[a:a+4000,None]+ii[None]).reshape(-1,3); need[q[:,0],q[:,1],q[:,2]]=True
    w=np.argwhere(need); out[w[:,0],w[:,1],w[:,2]]=run(f,(lo+w*h).astype(F))
    v,t,_,_=marching_cubes(out,0.,mask=need); return (lo+v*h).astype(F),t.astype(np.uint32),len(w)
def normals(f,v,e):
    k=np.array([[1,-1,-1],[-1,-1,1],[-1,1,-1],[1,1,1]],F); n=0
    for a in k: n=n+a*run(f,v+a*F(e))[:,None]
    return (n/np.maximum(ln(n),1e-9)[:,None]).astype(F)
def shade(f,v,n,reach=.22):
    """how open the place is to the sky, 0 to 1"""
    o=0;t=0;d=reach/16;w=1.
    for _ in range(5): o=o+w*np.clip(run(f,v+n*F(d))/d,0,1); t+=w; w*=.85; d*=1.9
    return o/t

def near(f,lo,hi,pad=.16):
    """asks the shape only close to its box"""
    c=(A(lo)+A(hi))/2; h=(A(hi)-A(lo))/2
    def g(p):
        q=np.maximum(np.abs(p-c)-h,0); b=ln(q); m=b<pad; out=b+F(.02)
        if m.any(): out[m]=f(p[m])
        return out
    return g
class Rope:
    """a bar along a smooth curve; every row x, y, z, radius"""
    def __init__(s,pts,n=260):
        q=spline(pts,n); s.c=q[:,:3].astype(F); s.r=q[:,3].astype(F); s.tree=cKDTree(s.c)
    def __call__(s,p):
        d,i=s.tree.query(p); return (d-s.r[i]).astype(F)
class Edge:
    """signed side of a curve in a flat view: above 0 on the left of its direction"""
    def __init__(s,pts,n=200):
        q=spline(pts,n); t=np.gradient(q,axis=0); t/=np.linalg.norm(t,axis=1)[:,None]
        s.c=q.astype(F); s.n=np.stack([-t[:,1],t[:,0]],1).astype(F); s.tree=cKDTree(s.c)
    def __call__(s,p):
        d,i=s.tree.query(p); w=np.einsum('ij,ij->i',p-s.c[i],s.n[i]); return (np.sign(w)*d).astype(F)
def outline(q,P):
    """distance to a closed line in plan, below 0 inside"""
    P=np.asarray(P,float); C=np.vstack([P,P[:1]]); L=np.r_[0,np.cumsum(np.hypot(*np.diff(C,axis=0).T))]; t=np.linspace(0,L[-1],2600)
    S=np.stack([np.interp(t,L,C[:,0]),np.interp(t,L,C[:,1])],1).astype(F); T=np.gradient(S,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]
    k=np.sign(np.sum(P[:,0]*np.roll(P[:,1],-1)-np.roll(P[:,0],-1)*P[:,1])); N=np.stack([T[:,1],-T[:,0]],1)*k; tree=cKDTree(S)
    d,i=tree.query(q); w=np.einsum('ij,ij->i',q-S[i],N[i].astype(F)); s=np.maximum(np.sqrt(np.maximum(d*d-w*w,0))-L[-1]/3800,0)
    return (np.where(w<0,-1,1)*np.sqrt(w*w+s*s)).astype(F)
def within(q,P):
    """inside a closed line, also right behind its sharp corners"""
    odd=np.zeros(len(q),bool)
    for a,b in zip(P,np.roll(P,-1,0)):
        if a[1]!=b[1]: odd^=((a[1]>q[:,1])!=(b[1]>q[:,1]))&(q[:,0]<(b[0]-a[0])*(q[:,1]-a[1])/(b[1]-a[1])+a[0])
    return odd
class Tear:
    """a hole torn into the metal: a ragged line on the surface, straight walls, a rough floor"""
    def __init__(s,pts,n,depth=.09,jag=.014,seed=1):
        P=A(*pts); s.c=P.mean(0); n=A(n); s.n=n/ln(n[None])[0]; a=np.cross(s.n,A(0,0,1.)); s.a=a/np.linalg.norm(a); s.b=np.cross(s.n,s.a); s.depth,s.jag,s.seed=depth,jag,seed
        q=P-s.c; s.P=np.stack([q@s.a,q@s.b],1); s.k=np.linalg.lstsq(s.basis(s.P),q@s.n,rcond=None)[0].astype(F); s.lo=P.min(0)-depth; s.hi=P.max(0)+depth
    def basis(s,q): x,y=q.T; return np.stack([np.ones_like(x),x,y,x*x+y*y],1).astype(F)
    def __call__(s,p):
        q=p-s.c; w=np.stack([q@s.a,q@s.b],1); h=q@s.n-s.basis(w)@s.k
        d=np.abs(outline(w,s.P))*np.where(within(w,s.P),F(-1),F(1))+s.jag*(ridge(p,26,s.seed)*2-1)+s.jag*.45*noise(p,62,s.seed+1)
        return smax(d,-h-s.depth*(1+.35*noise(p,22,s.seed+2)),.004)
def sag(p,c,out,r,lean=0):
    """a fold of a heavy sleeve: hangs outward (degrees in plan) and is widest near its lower end"""
    a=np.radians(out); q=p-A(c); o=q[:,0]*F(np.cos(a))+q[:,2]*F(np.sin(a)); t=q[:,2]*F(np.cos(a))-q[:,0]*F(np.sin(a)); u=q[:,1]-F(lean)*o; k=1-.42*np.clip(u/r[1],-1,1)
    return (np.sqrt((o/(r[0]*k))**2+(u/r[1])**2+(t/(r[2]*k))**2)-1)*F(min(r)*.75)
base=lambda x,z: .17-.05*(x+7.3)-.26*(z-2.3)                                            # top of the slab, it leans towards the path
# ---------------------------------------------------------------- head, own axes: x to his left, y up, z to the front
TH,PH,RO=np.radians([43,12,5.0])
def axes(th,ph,ro):
    f=np.array([np.cos(ph),0,np.sin(ph)]);u=np.array([0,1.,0]);l=np.cross(u,f)
    f2=np.cos(th)*f+np.sin(th)*u;u2=-np.sin(th)*f+np.cos(th)*u
    l3=np.cos(ro)*l+np.sin(ro)*u2;u3=np.cos(ro)*u2-np.sin(ro)*l
    return np.stack([l3,u3,f2],1).astype(F)
HR=axes(TH,PH,RO); HC=A(-7.35,2.30,.12)
def mirror(q): m=q.copy(); m[:,0]=np.abs(m[:,0]); return m
# half a face as lines from the hairline round the chin to the throat, each from the middle to the side: x, y, z
FACE=[
[(0,.335,.03),(.05,.33,.025),(.09,.315,0),(.125,.295,-.03),(.15,.275,-.06),(.153,.26,-.09),(.136,.25,-.12)],
[(0,.268,.156),(.05,.265,.152),(.09,.252,.130),(.128,.235,.088),(.157,.22,.03),(.173,.21,-.03),(.166,.20,-.09)],
[(0,.212,.202),(.05,.215,.208),(.09,.203,.186),(.13,.185,.138),(.160,.17,.075),(.180,.16,0),(.181,.15,-.07)],
[(0,.135,.205),(.04,.13,.190),(.085,.115,.170),(.125,.10,.138),(.160,.09,.088),(.183,.08,.01),(.189,.07,-.07)],
[(0,.060,.245),(.045,.055,.236),(.085,.04,.200),(.125,.035,.156),(.161,.03,.098),(.184,.02,.015),(.189,.02,-.07)],
[(0,-.02,.262),(.05,-.025,.262),(.088,-.035,.228),(.125,-.04,.166),(.156,-.04,.090),(.178,-.04,.005),(.183,-.04,-.07)],
[(0,-.085,.245),(.05,-.09,.245),(.090,-.095,.220),(.127,-.10,.150),(.152,-.10,.070),(.168,-.095,-.01),(.165,-.09,-.05)],
[(0,-.15,.225),(.05,-.15,.222),(.090,-.150,.192),(.121,-.155,.118),(.141,-.15,.047),(.151,-.142,-.005),(.138,-.130,-.035)],
[(0,-.200,.215),(.048,-.200,.205),(.085,-.196,.160),(.110,-.195,.092),(.125,-.186,.032),(.129,-.175,-.008),(.110,-.16,-.035)],
[(0,-.234,.200),(.045,-.233,.183),(.078,-.227,.133),(.099,-.217,.073),(.109,-.206,.022),(.107,-.195,-.010),(.085,-.18,-.035)],
[(0,-.244,.135),(.040,-.242,.118),(.068,-.236,.080),(.085,-.227,.040),(.089,-.217,.008),(.080,-.205,-.015),(.060,-.19,-.03)],
[(0,-.240,.065),(.030,-.238,.055),(.050,-.233,.035),(.063,-.225,.012),(.062,-.215,-.005),(.052,-.205,-.018),(.038,-.19,-.03)],
[(0,-.215,.005),(.012,-.214,.003),(.02,-.212,0),(.026,-.209,-.005),(.026,-.205,-.012),(.022,-.2,-.018),(.015,-.19,-.025)]]
face=Sheet(FACE,nu=260,nv=180,t=.0,side=1)
if face.n[len(face.n)//2][2]<0: face.n=-face.n
BRIDGE=Rope([(0,.142,.205,.018),(0,.104,.262,.027),(0,.066,.302,.033),(0,.026,.333,.034),(0,-.008,.351,.033)])
FOLD=Rope([(.058,.0,.236,.014),(.082,-.050,.222,.022),(.098,-.100,.192,.027),(.103,-.145,.154,.027),(.098,-.185,.115,.022),(.088,-.215,.080,.010)])
CREASE=Rope([(.050,-.018,.282,.008),(.064,-.050,.272,.014),(.077,-.095,.250,.019),(.086,-.140,.222,.020),(.089,-.180,.187,.017),(.087,-.222,.148,.007)])
VALLEY=Rope([(.100,-.010,.285,.012),(.124,-.070,.232,.018),(.136,-.120,.184,.020),(.134,-.165,.145,.016),(.124,-.215,.13,.008)])
ALA=Rope([(.006,-.010,.350,.026),(.024,-.022,.324,.025),(.036,-.030,.294,.026),(.040,-.034,.268,.020)])
WING=Rope([(.055,-.044,.266,.004),(.062,-.008,.284,.006),(.055,.020,.306,.009),(.045,.024,.336,.009)])
HOOD=Rope([(.016,.176,.188,.022),(.056,.186,.189,.034),(.096,.162,.157,.034),(.128,.126,.116,.027),(.146,.082,.080,.016),(.148,.052,.050,.002)])
HOOD2=Rope([(.022,.156,.190,.024),(.058,.152,.186,.032),(.094,.128,.156,.030),(.122,.098,.122,.024),(.142,.060,.094,.014)])
ORBIT=Edge([(-.02,.150),(.010,.156),(.034,.154),(.062,.146),(.098,.118),(.124,.086),(.142,.050),(.160,.010),(.180,-.06)])
HOLLOW=Rope([(.044,.128,.208,.014),(.066,.112,.206,.036),(.098,.085,.182,.036),(.120,.056,.156,.017),(.134,.026,.126,.003)])
CHEEK=Rope([(.095,.000,.140,.016),(.138,.042,.098,.018),(.168,.086,.040,.014)])
HELIX=Rope([(.004,.046,.014,.008),(.012,.078,-.006,.011),(.024,.092,-.044,.012),(.036,.076,-.080,.013),(.040,.034,-.096,.013),(.034,-.014,-.090,.013),(.022,-.054,-.064,.015),(.012,-.076,-.026,.018),(.006,-.078,.004,.019)])
ANTI=Rope([(.008,.066,-.050,.007),(.017,.030,-.068,.011),(.017,-.016,-.062,.013),(.010,-.052,-.030,.011)])
def hairline(q):
    """above 0 in the hair"""
    y=q[:,1]; x=np.abs(q[:,0])
    z=np.interp(y,[-.14,-.05,0,.03,.060,.10,.125,.155,.205,.25,.30,.36],[-.30,-.20,.025,.060,.067,.058,.066,.118,.110,.085,.09,.10]).astype(F)
    top=np.interp(x,[0,.035,.06,.095,.13],[.262,.264,.280,.302,.300]).astype(F)
    return np.maximum(z-q[:,2]-np.minimum(x*.05,.015),y-top)
def head(p):
    q=(p-HC)@HR; m=mirror(q)
    d=smin(egg(q,(0,.100,-.060),(.186,.236,.236)),egg(q,(0,.0,-.12),(.150,.20,.165)),.05)
    fill=smin(egg(q,(0,.06,.05),(.13,.17,.13)),egg(q,(0,-.12,.06),(.095,.09,.12)),.04)
    f=smin(face.solid(m,.07),fill,.01)
    o=ORBIT(m[:,:2]); f=cut(f,smax(HOLLOW(m)+.014,o,.004),.030)                                 # the eye lies deep under the brow
    d=smin(d,f,.012)
    # nose: a long arched wedge
    n=smin(BRIDGE(m),chain(q,[(0,.120,.180,.030),(0,.060,.236,.046),(0,.0,.268,.050),(0,-.018,.275,.046)],.03),.04)
    n=smin(n,ALA(m),.018)                       # wings
    n=smax(n,-.933*(q[:,1]+.043)+.36*(q[:,2]-.361),.010)                             # underside
    d=smin(d,n,.026)
    # around the mouth: a dome with a groove
    d=smin(d,egg(q,(0,-.100,.203),(.084,.062,.080)),.014)
    d=smin(d,egg(q,(0,-.200,.160),(.080,.044,.060)),.025)
    d=cut(d,chain(q,[(0,-.070,.293,.009),(0,-.138,.291,.012)]),.012)
    d=smin(d,FOLD(m)-.003,.034)                                                              # beside it the cheek hangs over
    d=cut(d,CREASE(m),.003)
    d=cut(d,VALLEY(m)+.007,.045)
    # the nostrils, long and open towards the ground, and the crease over the wing
    d=cut(d,egg(m,(.0215,-.052,.316),(.0165,.032,.044),turn(-16,-20,0)),.004)
    d=cut(d,egg(q,(0,-.068,.330),(.022,.020,.034),turn(0,-20,0)),.006)
    d=cut(d,WING(m),.022)
    # mouth, an arch: the skin hangs over a narrow upper lip, a dark gap, the lower lip pushed out
    m0=m[:,0]*.80; k=(m0/.066)**2; z=q[:,2]+k*.030; r=lambda a: np.stack([m0,q[:,1]+k*a,z],1)
    bow=.004*np.cos(np.minimum(m[:,0],.05)*63)
    a=r(.010); a[:,1]+=bow
    d=cut(d,chain(a,[(0,-.156,.290,.011),(.045,-.156,.288,.011),(.074,-.156,.284,.006)],.01),.003)
    d=smin(d,chain(a,[(0,-.169,.243,.019),(.040,-.170,.240,.017),(.070,-.174,.222,.009)],.02),.010)
    d=smin(d,chain(r(.0),[(0,-.216,.214,.024),(.036,-.214,.211,.021),(.064,-.206,.198,.010)],.02),.014)
    d=cut(d,chain(r(.007),[(0,-.190,.248,.0100),(.032,-.190,.246,.009),(.060,-.190,.238,.003)],.01),.003)
    # brow: a hood like a roof, cut off flat below, that sweeps down beside the eye
    h=smin(HOOD(m),HOOD2(m),.03)-.015
    h=smax(h,(m-A(.056,0,.219))@A(.62,.10,.78),.004); h=smax(h,(m-A(.056,.209,.208))@A(.28,.76,.587),.004)   # facets with a crest between
    d=np.maximum(smin(d,h,.020),np.minimum(d,-o))                                         # its lower edge is crisp
    e=m-A(.059,.127,.152); b=ln(e*A(.84,1,1)); q1=e[:,1]+.30*e[:,0]                       # a small eye close to the nose, half shut, looking up
    eye=cut(b-.036,ball(e,(-.004,-.002,.040),.009),.002); up=smax(b-.0430,-(q1-.004),.004); lo=smax(b-.0415,q1+.012,.005)
    d=smin(d,np.minimum(eye,np.minimum(up,lo)),.007)
    d=smin(d,egg(m,(.050,.085,.194),(.027,.030,.024),turn(10,0,-22)),.013)               # a drop hangs right under it
    d=smin(d,egg(m,(.080,.041,.180),(.050,.026,.036),turn(35,0,-14)),.018)               # and the bigger one below
    d=smin(d,chain(m,[(.017,.178,.200,.013),(.027,.140,.204,.017),(.034,.122,.200,.014)]),.018)               # the frown beside the nose
    d=smin(d,egg(m,(.104,.066,.128),(.034,.040,.040)),.020)                                # the socket is filled beside the bags
    d=smin(d,CHEEK(m),.05)
    # ears: a deep bowl with a round rim that ends in the lobe
    e=(m-A(.186,-.020,-.012))*A(1,1.17,1.10)
    ear=egg(e,(.006,.004,-.040),(.030,.084,.057))
    ear=smin(ear,HELIX(e),.008)
    ear=cut(ear,egg(e,(.040,.010,-.040),(.026,.062,.040)),.006)
    ear=smin(ear,ANTI(e),.014)
    ear=cut(ear,egg(e,(.026,.006,-.030),(.020,.034,.020)),.006)
    ear=smin(ear,egg(e,(.006,-.010,.008),(.014,.022,.014)),.012)
    d=smin(d,ear,.007)
    # hair in short curls, thicker over the forehead
    w=step(-.002,.010,hairline(q))*step(.0,.02,ear)
    if w.max()>0:
        top=step(.22,.29,q[:,1])*step(.05,.14,q[:,2])*step(.11,.04,m[:,0])
        r=q+.016*np.stack([noise(q,24,1),noise(q,24,2),noise(q,24,3)],1)
        c=ridge(r,66,4)
        d=d-w*(.006+.012*top+.009*(c**3-.35)+.004*noise(q,17,7))
    return d
def neck(p):
    k=A(.86,1,.74); t=p*k; c=lambda x,y,z,r:(x*.86,y,z*.74,r)
    d=chain(t,[c(-7.385,2.18,.12,.138),c(-7.385,1.99,.125,.146),c(-7.43,1.80,.13,.180)],.05)
    d=smin(d,chain(p,[(-7.235,2.14,.13,.030),(-7.225,2.04,.14,.040),(-7.23,1.90,.15,.040),(-7.21,1.78,.17,.04)],.03),.060)   # windpipe
    for z,m,e in ((.270,.270,.235),(.0,-.040,-.055)): d=smin(d,chain(p,[(-7.50,2.28,z,.022),(-7.39,2.10,m,.044),(-7.31,1.98,(m+e)/2,.056),(-7.18,1.79,e,.050)],.03),.040)      # the two cords
    d=smin(d,Rope([(-7.238,2.140,.050,.020),(-7.190,2.085,.108,.026),(-7.180,2.015,.168,.027),(-7.206,1.940,.212,.020)])(p),.018)                               # a sharp crest runs down to the pit
    d=cut(d,egg(p,(-7.175,2.005,.265),(.030,.075,.034),turn(0,0,14)),.016)
    d=cut(d,egg(p,(-7.17,1.98,.225),(.040,.085,.026),turn(0,0,12)),.03); d=cut(d,egg(p,(-7.17,1.98,.055),(.040,.085,.026),turn(0,0,12)),.03)
    return cut(d,egg(p,(-7.16,1.875,.15),(.050,.034,.050)),.012)                                                              # the pit above the collar
# ---------------------------------------------------------------- hands
def finger(p,js,rs,back=None):
    """fat bones with a sharp crease at every joint, as cast; back = which way the nail looks"""
    d=None; n=len(js)-1
    for i in range(n):
        a=np.array(js[i],float);b=np.array(js[i+1],float);r0,r1=rs[i],rs[i+1]; L=np.linalg.norm(b-a); u=(b-a)/L; last=i==n-1; m=(r0+r1)/2
        e=[*(b-u*r1*(1.0 if last else .30)),r1*(.88 if last else .90)]
        s=Rope([[*(a+u*r0*.30),r0*.90],[*(a+u*L*.42),m*1.09],[*(a+u*L*.72),(m*.35+r1*.65)*1.05],e],60)(p)
        d=s if d is None else smin(d,s,.006)
    if back is not None:                                                                # a nail, a little sunk
        g=np.array(back,float); g=g-u*(g@u); g/=np.linalg.norm(g); R=np.stack([np.cross(u,g),u,g],1).astype(F); c=b-u*rs[-1]*.75
        d=cut(d,egg(p,c+g*rs[-1]*1.10,(rs[-1]*.74,rs[-1]*1.0,rs[-1]*.20),R,2.6),.003)
    return d
RH=dict(e=[(-8.475,2.945,.70),(-8.505,3.05,.60),(-8.505,3.17,.545),(-8.462,3.285,.525)],
        c=[(-8.60,2.97,.70),(-8.625,3.09,.66),(-8.628,3.21,.66),(-8.615,3.335,.695)],
        b=[(-8.625,2.93,.78),(-8.645,3.02,.83),(-8.635,3.12,.88),(-8.60,3.215,.925)],
        a=[(-8.655,2.87,.84),(-8.695,2.925,.905),(-8.675,2.98,.955),(-8.615,3.04,.99)],
        d=[(-8.385,2.865,.86),(-8.29,2.905,.885),(-8.225,2.985,.88),(-8.18,3.075,.865)])
RB=dict(e=(.2,.2,-1),c=(-.3,.1,-1),b=(-1,.1,-.4),a=(-1,-.4,.1),d=(.6,-.3,.8))
def handR(p):
    # the palm lies almost level, like a dish: the knuckles behind, the ball of the thumb in front, hollow between
    d=Rope([(-8.455,2.92,.72,.044),(-8.53,2.945,.695,.048),(-8.60,2.94,.72,.048),(-8.64,2.90,.79,.046),(-8.66,2.86,.85,.038)])(p)
    d=smin(d,chain(p,[(-8.43,2.62,.85,.088),(-8.44,2.75,.84,.078),(-8.49,2.85,.79,.055)],.03),.05)
    d=smin(d,chain(p,[(-8.42,2.74,.87,.060),(-8.385,2.81,.875,.056),(-8.38,2.87,.86,.048)],.02),.03)       # ball of the thumb
    d=smin(d,chain(p,[(-8.46,2.74,.88,.060),(-8.56,2.80,.895,.050),(-8.64,2.85,.86,.042)],.02),.03)       # heel of the hand
    d=smin(d,chain(p,[(-8.41,2.80,.82,.052),(-8.455,2.90,.73,.045)],.02),.03)
    d=smin(d,egg(p,(-8.51,2.84,.80),(.125,.040,.085),turn(0,0,-8)),.03)
    d=cut(d,egg(p,(-8.50,2.925,.815),(.085,.048,.070)),.028)
    d=cut(d,chain(p,[(-8.40,2.905,.815,.006),(-8.46,2.885,.845,.007),(-8.52,2.875,.87,.005)]),.008)      # lines of the palm
    f=None
    for k,r in dict(e=(.046,.043,.039,.031),c=(.046,.042,.038,.031),b=(.043,.039,.035,.029),a=(.038,.035,.031,.026),d=(.052,.045,.041,.031)).items():
        g=finger(p,RH[k],r,RB[k]); f=g if f is None else np.minimum(f,g)
    return smin(d,f,.014)
LH=dict(i=[(-5.56,1.915,-.35),(-5.35,1.865,-.33),(-5.20,1.775,-.33),(-5.07,1.685,-.33)],
        m=[(-5.55,1.925,-.46),(-5.33,1.85,-.47),(-5.22,1.72,-.485),(-5.16,1.57,-.50)],
        r=[(-5.58,1.905,-.57),(-5.40,1.82,-.60),(-5.31,1.68,-.62),(-5.27,1.54,-.63)],
        p=[(-5.62,1.865,-.66),(-5.49,1.765,-.71),(-5.42,1.655,-.75),(-5.39,1.56,-.76)],
        t=[(-5.74,1.80,-.33),(-5.655,1.72,-.28),(-5.575,1.64,-.275),(-5.495,1.535,-.285)])
LB=dict(i=(.5,1,.1),m=(1,.6,0),r=(1,.5,-.1),p=(1,.5,-.2),t=(.9,.4,.6))
def handL(p):
    d=chain(p,[(-6.0,1.55,-.42,.128),(-5.89,1.69,-.42,.116),(-5.80,1.795,-.42,.098),(-5.72,1.845,-.43,.080)],.04)
    d=smin(d,egg(p,(-5.645,1.865,-.49),(.12,.060,.15),turn(0,0,18)),.05)
    for k in 'imrp': d=smin(d,cone(p,(-5.74,1.835,-.42),LH[k][0],.045,.046),.022)
    d=smin(d,chain(p,[(-5.86,1.76,-.36,.05),(-5.74,1.80,-.33,.056)],0),.03)
    # the skin of the back is torn: a low sharp ridge over the wrist, a saddle, then the step of the knuckles
    d=cut(d,egg(p,(-5.672,1.955,-.41),(.046,.030,.115),turn(0,0,18)),.012)
    rag=.007*noise(p,30,7)
    d=smin(d,egg(p,(-5.752,1.872,-.43),(.016,.060,.095),turn(0,0,30))+rag,.026)
    d=smin(d,egg(p,(-5.603,1.893,-.44),(.026,.052,.125),turn(0,0,8))+rag,.020)
    f=None
    for k,r in dict(i=(.052,.049,.043,.030),m=(.050,.046,.041,.032),r=(.047,.043,.039,.031),p=(.043,.038,.034,.028),t=(.054,.050,.044,.031)).items():
        g=finger(p,LH[k],r,LB[k]); f=g if f is None else np.minimum(f,g)
    d=smin(d,f,.014)
    return smax(d,-(p@A(.60,.80,0)-(-6.0*.60+1.55*.80)),.01)
# ---------------------------------------------------------------- body
S=A(-.845,.535,0); W=np.stack([S,A(0,0,1),A(.535,.845,0)],1)   # along the back, to his right, out of the chest
CN=A(.60,.77,.215)
def ragged(p,a=.012,s=34,seed=3,n=CN):
    q=p-(p@n)[:,None]*n if n is not None else p                                         # torn edge, straight wall
    return a*noise(q,s,seed)+a*.4*noise(q,s*2.3,seed+1)
# the front of the body, line by line from the shirt round the left shoulder; every line from the collar down to the lap
CHEST=[
 [(-7.52,1.68,.38),(-7.38,1.68,.42),(-7.25,1.62,.45),(-7.12,1.55,.47),(-7.02,1.47,.47),(-6.93,1.44,.40),(-6.80,1.34,.42),(-6.77,1.27,.41),(-6.70,1.19,.38),(-6.62,1.10,.32),(-6.76,1.0,.30)],
 [(-7.42,1.91,.34),(-7.24,1.90,.38),(-7.09,1.83,.40),(-6.91,1.74,.42),(-6.80,1.665,.42),(-6.93,1.44,.40),(-6.80,1.34,.42),(-6.77,1.27,.41),(-6.70,1.19,.38),(-6.62,1.10,.32),(-6.46,1.05,.25)],
 [(-7.30,1.93,.22),(-7.12,1.93,.25),(-6.98,1.875,.26),(-6.79,1.755,.27),(-6.675,1.655,.27),(-6.735,1.55,.25),(-6.545,1.445,.26),(-6.555,1.365,.25),(-6.44,1.27,.24),(-6.42,1.18,.22),(-6.34,1.04,.12)],
 [(-7.24,1.88,.04),(-7.03,1.965,.05),(-6.86,1.925,.06),(-6.66,1.815,.07),(-6.545,1.705,.07),(-6.60,1.580,.05),(-6.425,1.505,.06),(-6.44,1.415,.05),(-6.31,1.325,.06),(-6.32,1.240,.05),(-6.24,1.16,.05)],
 [(-7.28,1.86,-.10),(-7.0,2.0,-.13),(-6.81,1.95,-.13),(-6.60,1.83,-.12),(-6.49,1.735,-.12),(-6.48,1.635,-.12),(-6.38,1.54,-.12),(-6.37,1.445,-.12),(-6.27,1.345,-.12),(-6.27,1.25,-.12),(-6.21,1.17,-.12)],
 [(-7.36,1.82,-.22),(-7.05,2.03,-.32),(-6.82,2.0,-.33),(-6.60,1.865,-.33),(-6.455,1.735,-.33),(-6.375,1.645,-.33),(-6.31,1.55,-.33),(-6.275,1.46,-.33),(-6.26,1.36,-.33),(-6.27,1.26,-.33),(-6.27,1.18,-.32)],
 [(-7.40,1.68,-.33),(-7.07,1.92,-.52),(-6.82,1.90,-.54),(-6.60,1.76,-.54),(-6.47,1.67,-.54),(-6.39,1.58,-.54),(-6.33,1.49,-.54),(-6.30,1.40,-.53),(-6.30,1.32,-.52),(-6.32,1.24,-.50),(-6.35,1.18,-.48)],
 [(-7.40,1.52,-.42),(-7.08,1.68,-.66),(-6.88,1.68,-.68),(-6.70,1.62,-.69),(-6.57,1.55,-.69),(-6.49,1.48,-.69),(-6.43,1.41,-.68),(-6.40,1.34,-.67),(-6.40,1.27,-.65),(-6.43,1.21,-.62),(-6.46,1.16,-.58)],
 [(-7.40,1.42,-.38),(-7.20,1.50,-.62),(-7.04,1.47,-.66),(-6.88,1.42,-.68),(-6.76,1.36,-.68),(-6.68,1.30,-.68),(-6.62,1.25,-.67),(-6.58,1.20,-.65),(-6.56,1.17,-.62),(-6.55,1.15,-.58),(-6.56,1.13,-.54)]]
for j,w in enumerate((.3,.9,1.,1.05,.6,.2)):                                             # a hollow under the edge of the shoulder plane, a roll, a smaller hollow above the hip
    a,b=np.array(CHEST[j][4]),np.array(CHEST[j][10])
    for k,(t,o) in enumerate(((.13,-.095),(.31,-.115),(.52,.026),(.66,-.030),(.80,-.060)),5): CHEST[j][k]=tuple(a+(b-a)*t+np.array([o*w,0,0]))
chest=Sheet(CHEST,nu=340,nv=340,t=.0,side=1)
if chest.n[(chest.p[:,1]>1.85)][:,1].mean()<0: chest.n=-chest.n
# his back: the coat falls from the shoulders in long folds
BACK=[[(-6.90,1.78,-.32),(-7.12,1.96,-.33),(-7.32,1.95,-.24),(-7.55,1.96,-.04),(-7.80,1.98,.12),(-8.02,1.98,.16),(-8.20,1.90,-.02)],
      [(-6.88,1.66,-.44),(-7.10,1.80,-.56),(-7.36,1.80,-.46),(-7.62,1.82,-.26),(-7.92,1.84,-.12),(-8.12,1.82,-.10),(-8.28,1.78,-.12)],
      [(-6.84,1.46,-.54),(-7.08,1.52,-.66),(-7.36,1.52,-.58),(-7.68,1.55,-.38),(-7.98,1.58,-.22),(-8.20,1.61,-.14),(-8.36,1.63,-.08)],
      [(-6.82,1.26,-.50),(-7.06,1.30,-.62),(-7.34,1.31,-.54),(-7.68,1.36,-.34),(-8.02,1.40,-.17),(-8.27,1.44,-.07),(-8.43,1.48,-.01)],
      [(-6.82,1.22,-.38),(-7.06,1.22,-.45),(-7.34,1.24,-.38),(-7.66,1.30,-.20),(-8.00,1.36,-.05),(-8.24,1.40,.04),(-8.41,1.44,.06)]]
def backfold(u,v):
    P=np.stack([u.ravel()*2.4,v.ravel()*3,0*u.ravel()],1).astype(F); a=noise(P,1,1).reshape(u.shape); b=noise(P,2.3,2).reshape(u.shape)
    return step(.0,.35,u)*step(.02,.15,v)*(.042*np.abs(np.sin(np.pi*(3.4*v+.4*a)))**.8+.012*np.abs(np.sin(np.pi*(11*v+.8*b)))-.014)
back=Sheet(BACK,nu=200,nv=260,t=.0,folds=backfold,side=1)
if back.n[:,2].mean()>0: back=Sheet(BACK,nu=200,nv=260,t=.0,folds=backfold,side=-1)
backN=near(lambda p: back.solid(p,.10),back.lo,back.hi)
CHESTTEAR=Tear([(-6.584,1.706,.124),(-6.572,1.728,.087),(-6.537,1.711,.046),(-6.516,1.712,-.008),(-6.518,1.666,-.056),(-6.490,1.635,-.130),(-6.467,1.624,-.196),(-6.461,1.586,-.166),(-6.478,1.565,-.092),(-6.448,1.519,-.056),(-6.385,1.460,-.030),(-6.342,1.400,-.026),(-6.325,1.335,-.050),(-6.295,1.262,-.055),(-6.250,1.200,-.020),(-6.265,1.200,.012),(-6.305,1.257,-.010),(-6.341,1.337,-.002),(-6.356,1.390,.026),(-6.406,1.451,.044),(-6.492,1.516,.026),(-6.546,1.582,.008),(-6.558,1.655,.037),(-6.568,1.665,.093)],(.70,.70,.12),.15,.010,3)
NECKTEAR=Tear([(-7.00,1.98,.0),(-6.92,1.96,.01),(-6.86,1.94,-.03),(-6.80,1.94,-.12),(-6.83,1.965,-.19),(-6.90,1.985,-.17),(-6.95,2.0,-.21),(-7.03,2.0,-.13)],(.12,.99,.05),.075,.014,8)
def torso(p):
    d=egg(p,(-6.90,1.52,-.12),(.60,.36,.24),W,2.4)
    d=smin(d,egg(p,(-6.50,1.24,-.10),(.30,.27,.19),W),.10)                             # belly
    inner=chain(p,[(-7.02,1.62,-.38,.20),(-7.40,1.72,-.08,.18),(-7.72,1.78,.22,.16)],.06)
    inner=smin(inner,chain(p,[(-7.05,1.42,-.34,.17),(-7.45,1.50,-.12,.13),(-7.85,1.60,.10,.08)],.06),.10)
    d=smin(d,inner,.10)
    d=smin(d,backN(p),.06)
    d=smax(smin(d,chest.solid(p,.24),.05),chest.limit(p),.012)                             # nothing sticks out through his chest
    # the left shoulder is a dome of the coat, hollow where the arm comes out
    d=cut(d,egg(p,(-6.25,1.42,-.31),(.235,.245,.235),W)+ragged(p,.010,18),.006)
    d=cut(d,CHESTTEAR(p),.003)
    d=smin(d,chain(p,[(-7.05,1.99,-.10,.014),(-6.995,2.035,-.17,.012),(-6.93,2.045,-.215,.011),(-6.86,2.0,-.215,.010),(-6.80,1.955,-.17,.012)],.01)+.006*noise(p,34,2),.022)  # the torn metal bends up
    d=cut(d,NECKTEAR(p),.003)
    d=smin(d,egg(p,(-6.30,1.34,-.17),(.075,.115,.085),turn(0,0,-35))+ragged(p,.008,16,4),.008)      # a rounded piece shows between the tear and the arm
    # inside the sleeve one more torn lip
    lip=np.abs(egg(p,(-6.46,1.38,-.33),(.27,.21,.22),W))-.012
    lip=smax(lip,(p-A(-6.30,1.40,-.3))@A(.55,-.80,.25)+ragged(p,.012,18,5),.006); return smin(d,lip,.008)
LAPB=np.array([(-6.77,-.08),(-6.60,.42),(-6.14,.23),(-5.68,.04),(-5.74,-.42),(-6.55,-.50)],float)   # the foot on the slab
LAPT=np.array([(-6.58,-.05),(-6.46,.20),(-6.17,.03),(-6.00,-.05),(-6.02,-.27),(-6.40,-.31)],float)   # and the top of it
def lap(p):
    b=base(p[:,0],p[:,2]); y=p[:,1]; t=np.clip((y-b)/(1.16-b),0,1)**1.5; q=p[:,[0,2]]
    P=[(LAPB[i]*(1-t[:,None])+LAPT[i]*t[:,None]).astype(F) for i in range(6)]; d=None; sg=np.ones(len(q),F)
    for i in range(6):
        a=P[i];c=P[(i+1)%6]; e=c-a; w=q-a; k=np.clip((w*e).sum(1)/(e*e).sum(1),0,1); r=ln(w-k[:,None]*e); d=r if d is None else smin(d,r,0)
        c1=q[:,1]>=a[:,1]; c2=q[:,1]<c[:,1]; c3=e[:,0]*w[:,1]>e[:,1]*w[:,0]; sg=np.where((c1&c2&c3)|(~c1&~c2&~c3),-sg,sg)
    d=(sg*d-.03-.11*t*t)*.86
    d=smax(d,y-(1.235-.8*np.maximum(p[:,2]+.02,0)**2-.45*(p[:,0]+6.12)**2),.20)+.005*fbm(p,7,3,2)+.006*fbm(p,19,2,4)*step(.34,.10,y-b)
    return smax(d,b-.01-y,.004)
def shirtfold(u,v):
    """a wet thin cloth: folds fall from the collar and gather at the lower corner beside the hip"""
    n=lambda a,b,k: noise(np.stack([u.ravel()*a,v.ravel()*b,0*u.ravel()+k],1).astype(F)).reshape(u.shape)
    fan=np.arctan2(1.08-v,np.maximum(1.0-u,.05))/1.2; way=.45*(1-v)+.6*fan+.045*n(2.6,3,1)
    crest=lambda f,g,k,q: np.clip(1-1.7*np.abs(noise(np.stack([way.ravel()*f,u.ravel()*g,0*u.ravel()+k],1).astype(F)).reshape(u.shape)),0,1)**q       # ridges that wander, split and end
    return .026*crest(5.5,1.6,11,1.4)+.017*crest(12,3.2,14,1.5)+.009*crest(25,6,17,1.3)+.014*n(4,3,23)-.026
def shirtkeep(u,v):
    n=lambda s,k: noise(np.stack([u.ravel()*s,v.ravel()*s,0*u.ravel()+k],1).astype(F)).reshape(u.shape)
    return (u<.945+.045*n(11,1)+.022*n(31,5))&(v>.02+.02*n(12,2))&(v<.965+.035*n(14,3))
shirt=Sheet([[(-7.50,1.97,.34),(-7.34,1.99,.39),(-7.17,1.95,.43),(-7.07,1.91,.41),(-7.00,1.87,.33)],
             [(-7.36,1.74,.46),(-7.20,1.74,.56),(-7.03,1.71,.57),(-6.94,1.69,.53),(-6.89,1.67,.42)],
             [(-7.22,1.46,.49),(-7.08,1.46,.59),(-6.93,1.44,.59),(-6.83,1.43,.54),(-6.78,1.42,.42)],
             [(-7.12,1.18,.47),(-6.99,1.17,.57),(-6.84,1.15,.56),(-6.74,1.15,.49),(-6.68,1.16,.37)],
             [(-7.05,.98,.43),(-6.93,.95,.53),(-6.80,.94,.51),(-6.70,.95,.43),(-6.65,1.0,.33)]],t=lambda u,v: .015+.012*step(.86,.96,u),side=1,nu=760,nv=700,folds=shirtfold,keep=shirtkeep)
def coatthick(u,v):
    n=noise(np.stack([u.ravel()*9,v.ravel()*9,0*u.ravel()],1).astype(F)).reshape(u.shape)+1.1*noise(np.stack([u.ravel()*24,v.ravel()*24,0*u.ravel()+4],1).astype(F)).reshape(u.shape)
    lay=np.maximum(step(-.004,.004,v-(.50+.16*u+.050*n)),step(.62,.90,u))                       # the front lies over the wing with a torn edge
    return .014+.050*lay
coat=Sheet([[(-8.24,1.86,-.12),(-8.03,1.89,.16),(-7.82,1.88,.34),(-7.62,1.87,.43),(-7.47,1.86,.47),(-7.36,1.80,.37)],
            [(-8.37,1.70,-.09),(-8.13,1.68,.26),(-7.88,1.66,.50),(-7.62,1.68,.60),(-7.38,1.71,.62),(-7.24,1.64,.44)],
            [(-8.46,1.54,-.03),(-8.17,1.47,.33),(-7.89,1.45,.65),(-7.58,1.49,.78),(-7.29,1.48,.77),(-7.11,1.45,.56)],
            [(-8.49,1.42,.02),(-8.08,1.33,.38),(-7.82,1.285,.68),(-7.50,1.31,.95),(-7.16,1.155,1.10),(-6.99,1.24,.70)]],t=coatthick,nu=240,nv=360,side=-1)
CUFF=A(.49,.826,-.274)
SHELL=Tear([(-7.44,2.13,.33),(-7.50,2.19,.20),(-7.66,2.20,.20),(-7.80,2.19,.30),(-7.84,2.13,.46),(-7.77,2.03,.55),(-7.70,2.08,.50),(-7.61,2.00,.47),(-7.50,2.03,.42)],(.10,.62,.78),.27,.016,9)
def arm(p):
    q=p+.006*np.stack([noise(p,7,1),noise(p,7,2),noise(p,7,3)],1)
    up=Rope([(-7.54,1.985,.26,.195),(-7.78,1.985,.36,.200),(-8.06,1.985,.47,.196),(-8.31,2.00,.60,.185),(-8.42,2.20,.73,.165),(-8.45,2.45,.82,.142),(-8.45,2.66,.86,.125),(-8.45,2.84,.86,.118)])
    d=up(q)
    # the sleeve ends on the shoulder in a thick torn edge and puffs up beside it
    fl=smin(up(q)-.028,sag(p,(-8.01,2.05,.45),-60,(.17,.17,.185),.1),.03); fl=cut(fl,Rope([(-8.27,2.16,.52,.010),(-8.16,2.07,.70,.020),(-8.13,1.93,.74,.012)])(p),.03)
    fl=cut(fl,Rope([(-8.12,2.26,.46,.010),(-8.02,2.13,.64,.018),(-7.99,1.95,.69,.008)])(p),.03)
    fl=smax(fl,(p-A(-7.88,2.0,.42))@A(.90,-.05,-.42)+.020*noise(p,16,6)+.030*noise(p,7,8),.005); d=np.minimum(d,fl)
    # four heavy folds pushed down the forearm, each hangs over the next
    n=.010*noise(p,8,3)+.004*noise(p,21,4)
    for c,o,r,l in (((-8.345,2.235,.67),-32,(.165,.105,.175),-.10),((-8.36,2.395,.745),-28,(.130,.072,.150),.12),((-8.375,2.525,.785),-34,(.125,.080,.140),-.08),((-8.375,2.675,.80),-30,(.095,.090,.115),.10)):
        d=smin(d,sag(p,c,o,r,l)+n,.007)
    d=cut(d,Rope([(-8.27,2.46,.93,.004),(-8.31,2.40,.945,.013),(-8.28,2.32,.94,.004)])(p),.006)                  # a tear in the seam
    d=smax(d,(p-A(-8.45,2.80,.85))@CUFF+.005*noise(p,20,2),.004)                                                # cut off flat, high behind, low in front
    d=d-.0015*ridge(p*A(1,.10,1),46,5)*step(2.0,2.25,p[:,1])*step(-8.12,-8.28,p[:,0])                               # the cloth hangs in fine lines
    return cut(d,SHELL(p),.004)                                                                                  # the shoulder is an empty shell
def armL(p):
    ax=A(.55,.835,0)
    d=chain(p,[(-6.24,1.20,-.40,.17),(-6.10,1.36,-.42,.165),(-5.955,1.60,-.42,.148)],.06)
    d=smax(d,(p-A(-5.955,1.60,-.42))@ax+.010*noise(p,9,4),.006)
    low=egg(p,(-6.15,1.26,-.35),(.23,.18,.20),turn(0,0,42)); d=smin(d,low,.014)
    d=smin(d,smax(sag(p,(-6.075,1.52,-.35),145,(.105,.14,.13),0),(p-A(-6.08,1.585,-.40))@A(.40,.90,-.15)+.010*noise(p,17,5),.005),.012)      # the cuff stands off in a torn point
    d=smin(d,sag(p,(-5.99,1.42,-.40),-20,(.10,.12,.13),.2),.040)
    return d
shirtN=near(shirt,shirt.lo,shirt.hi); coatN=near(coat,coat.lo,coat.hi)
crisp=lambda p: np.minimum.reduce([shirtN(p)]+[np.abs(near(t,t.lo,t.hi,.05)(p)) for t in (CHESTTEAR,NECKTEAR,SHELL)])
def body(p):
    d=smin(torso(p),lap(p),.055)
    d=smin(d,coatN(p),.016)
    d=smin(d,arm(p),.025)
    d=smin(d,armL(p),.012)
    d=smin(d,shirtN(p),.010)
    return d
PARTS=dict(head=(lambda p: smin(head(p),neck(p),.012),(-7.85,1.75,-.35),(-6.75,2.85,.65)),
  handR=(handR,(-8.85,2.45,.4),(-8.05,3.42,1.15)), handL=(handL,(-6.12,1.42,-.95),(-4.95,2.08,-.12)),
  body=(body,(-8.85,.50,-1.0),(-5.6,2.85,1.35)))
def paint(n,f,v,N):
    """vertex colours: how open the place is, how far hands have polished it, how green it is"""
    cav=shade(f,v,N); out=np.clip(run(f,v-N*F(.024))/F(-.024),0,1.6); bump=np.clip((1-out)*2.2+.25,0,1)          # ridges and tips
    spot=lambda c,r: np.exp(-(ln((v-A(c))/A(r))**2))
    h=lambda x,y,z: tuple((HC+HR@A(x,y,z)).tolist())
    w=np.zeros(len(v),F); kind=np.zeros(len(v),F)
    if n=='head':
        w=np.maximum.reduce([1.25*spot(h(0,.02,.36),(.10,.10,.10)),.8*spot(h(0,-.10,.29),(.05,.05,.05)),.35*spot(h(0,-.21,.25),(.07,.04,.05)),.4*spot(h(.10,-.10,.20),(.04,.08,.06)),.25*spot(h(0,.2,.22),(.14,.05,.06))])
    elif n=='handL': w=np.full(len(v),.75,F)
    elif n=='handR': w=np.full(len(v),.10,F)
    else:
        w=np.maximum.reduce([.62*spot((-6.45,1.45,.15),(.45,.30,.28)),.80*spot((-6.25,.98,.10),(.62,.32,.50)),.55*spot((-6.10,1.35,-.35),(.28,.28,.30)),.40*spot((-6.75,1.85,.0),(.35,.12,.35)),.45*spot((-7.18,1.25,1.0),(.30,.18,.25))])
        cloth=step(.03,.0,shirtN(v)); w=w*(1-.9*cloth); kind=.5*step(.4,.6,cloth)
    pol=np.clip(w*(.12+1.15*bump)*(.55+.45*cav)+.10*fbm(v,9,3,5)*(w>.05),0,1)
    streak=.5+.5*noise(v*A(1,.12,1),34,11); green=np.clip((1-cav)*.9+.55*streak*(1-np.abs(N[:,1]))-.15,0,1)
    if n=='body': green=np.clip(green+streak*(.75*step(-.1,.55,-N[:,2])+.45*step(-7.85,-8.05,v[:,0])*step(1.75,1.95,v[:,1])),0,1)     # rain has turned his back and the sleeve green
    green=green*(1-pol)
    hair=step(-.002,.010,hairline((v-HC)@HR))*step(1.93,2.03,v[:,1])*step(-.002,.010,egg(mirror((v-HC)@HR),(.194,-.020,-.045),(.040,.080,.058))) if n=='head' else kind     # 1 hair, .5 cloth: the game adds what is finer than a triangle
    return np.stack([cav,pol,green,hair],1)
# ---------------------------------------------------------------- the stone: piano, slab, foot of the slab
KEYS,TOP,LOW=-5.17,1.55,.955                                                          # where the keys end; top and underside of the piano
RIM=spline([(-5.18,1.08),(-4.5,.93),(-3.5,.74),(-2.7,.76),(-1.9,.98),(-1.2,1.15),(-.55,1.19),(.06,1.04),(.38,.60),(.46,.02),(.30,-.50),(-.10,-.84),(-.70,-.94)],150)
PIANO=np.vstack([[(-5.80,-.95),(-5.94,-.30),(-5.90,.62),(-5.38,1.0)],RIM])
BACK_=((-3.1,-1.44),(-7.36,-.45))                                                    # the high back edge runs askew
SLAB=np.vstack([[BACK_[1],(-7.42,2.29),(-7.27,2.40)],spline([(-7.27,2.40),(-6.75,2.22),(-6.1,1.85),(-5.45,1.36),(-4.8,.86),(-4.2,.52),(-3.5,.30),(-2.9,.08),(-2.42,-.32),(-2.16,-.85),(-2.15,-1.36)],70)[1:],[BACK_[0]]])
front=lambda x: np.interp(x,RIM[:72,0],RIM[:72,1]).astype(F)
def piano(p):
    x,y,z=p.T; o=outline(p[:,[0,2]],PIANO); n=lambda s,k: noise(p,s,k); m=lambda s,k: noise(np.stack([x*s,0*x+k,z*s],1).astype(F))
    t=np.clip((z+.90)/(front(x)+.90),0,1); rows=.006*np.abs(np.sin(38*(z+.12*x)))*step(-.5,.3,m(5,2))                       # chiselled in rows
    inside=1.112+.43*(1-t)**3.4+(.008*m(9,1)-rows)*step(.0,.12,t)
    back=(y>1.10)*np.clip((y-1.10)/.45,0,1); face=KEYS+.07*(z+.75)
    crest=np.interp(z,[-.95,-.80,-.45,-.1,.25,.62,1.05],[1.56,1.55,1.50,1.39,1.27,1.17,1.10]).astype(F)+.035*m(6,3)+.018*m(17,4)
    wall=-4.93-.10*(z+.8)+.14*(1-back)**2.2-.24*step(.2,1.0,z)*(1-back)                                                     # the smooth hollow side of the crest
    shelf=1.105+(.020*m(8,5)-.028)*step(.18,.40,z+.05*m(7,6)); behind=1.105+.445*step(-5.82,-5.24,x)
    left=np.maximum(np.minimum(y-shelf,np.maximum((y-behind)*.72,z+.80)),x-face-.05)
    top=np.minimum(np.minimum(left,np.maximum(y-inside,wall-x-.05)*.75),np.maximum.reduce([face-x,(x-wall)*.9,(y-crest)*.8]))
    top=np.minimum(top,np.maximum.reduce([z+.80,face-.30-x,x-wall,y-crest-.02]))
    broken=-1.34-(TOP-y)*.55-.10*np.sin(np.clip((TOP-y)/.42,0,1)*np.pi)+.05*n(7,8)+.02*n(21,9)
    top=np.minimum(top,np.maximum(broken-x,-(o+.135)))
    side=o+(.010*n(16,3)+.008*n(40,4))*step(-1.2,-1.5,x+.4*(TOP-y))*step(-5.22,-5.12,x)*step(.0,.2,z)     # the long front is split, not sawn
    return smax(smax(side,top,.006),np.maximum(y-TOP,LOW-y),.010)
def along(x,z):
    """how far along the back edge, and how far behind it"""
    a,b=np.array(BACK_); t=(b-a)/np.linalg.norm(b-a); return ((x-a[0])*t[0]+(z-a[1])*t[1]).astype(F),((z-a[1])*t[0]-(x-a[0])*t[1]).astype(F)
def plinth(p):
    x,y,z=p.T; o=outline(p[:,[0,2]],SLAB); h=base(x,z)
    d=smax(o,np.maximum(y-h,h-.145-y)*.965,.012)
    foot=smax(o+.035,np.maximum(y-(h-.13),-.02-y)*.965,.01)
    s,o2=along(x,z); q=o2-.05-np.maximum(h+.05-y,0)*.20                                   # leaning stones carry the high back edge
    w=np.maximum.reduce([np.abs(s-2.2)-2.2,-.10-o2,q*.98,(y-(h+.05+np.where(s>2.35,.09,.0)))*.96,-.02-y])
    return np.minimum(np.minimum(d,foot),w)
def stone(p):
    d=plinth(p); m=p[:,1]>LOW-.15
    if m.any(): d[m]=np.minimum(d[m],piano(p[m]))
    return d
def hexa(h): c=np.array([int(h[i:i+2],16) for i in (0,2,4)])/255; return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def painted(p,n):
    """colour of the stone and how far it is polished"""
    x,y,z=p.T; c=np.zeros((len(p),4)); up=n[:,1]
    isp=(outline(p[:,[0,2]].astype(F),PIANO)<.02)&(y>LOW-.03)&(plinth(p.astype(F))>.012)
    def lay(m,h,s): c[m,:3]=hexa(h); c[m,3]=s
    lay(np.ones(len(p),bool),'5f5d5a',.25); h=base(x,z); o=outline(p[:,[0,2]].astype(F),SLAB)
    lay((o<.03)&(y>h-.155),'4f3a35',.92); lay((o>-.06)&(o<.03)&(y>h-.155)&(np.abs(up)<.5),'4c3a36',.85)
    lay((o>.004)&(along(x,z)[1]>-.11)&(z<.1)&(up>.6),'5b4a45',.8)
    lay(isp,'7d7069',.02)
    o=outline(p[:,[0,2]].astype(F),PIANO); br=-1.34-(TOP-y)*.55
    lay(isp&(up<-.6),'4b4643',.25)
    lay(isp&(x<KEYS+.03)&(np.abs(up)<.5)&(z>-.7),'7b7069',.45)                           # sawn ends
    lay(isp&(o>-.02)&(np.abs(up)<.6)&((x>br+.02)|(z<-.90)),'453b38',.95)                 # the polished band
    lay(isp&(y>TOP-.02)&(up>.7),'453b38',.95)
    lay(isp&(x<KEYS)&(up>.8)&(z<.24),'5b4744',.9); lay(isp&(z<-.70)&(z>-.90)&(np.abs(n[:,2])>.6)&(x<KEYS+.03),'5b4b47',.8)
    lay(isp&(x>KEYS-.03)&(x<KEYS+.12)&(n[:,0]<-.6),'5b4b47',.8); lay(isp&(x>-5.16)&(x<-4.62)&(n[:,0]>.42)&(y>1.12),'5a4f4a',.62)
    return c

# ---------------------------------------------------------------- the turned leg and the letters, plain triangles
LEG=[(.122,.052),(.114,.075),(.135,.530),(.152,.545),(.156,.565),(.150,.585),(.138,.600),(.138,.612),(.152,.626),(.155,.645),(.147,.664),(.165,.690),(.188,.720),(.193,.755),(.186,.785),(.170,.805),(.166,.830),(.173,.855),(.184,.870),(.186,.885),(.178,.900),(.200,.925),(.212,.945),(.212,.962)]
def leg(light=False):
    """octagonal shaft, rings above it, and the square plate under it, turned a little"""
    V=[];I=[]
    def rings(rows,k,a0):
        o=len(V); a=np.arange(k)*2*np.pi/k+a0
        for r,y in rows: V.extend(zip(r*np.cos(a),[y]*k,r*np.sin(a)))
        for j in range(len(rows)-1):
            for q in range(k): x,z=o+j*k+q,o+j*k+(q+1)%k; I.extend([(x,x+k,z),(z,x+k,z+k)])
    rings(LEG[:3],8,.09); rings(LEG[2::3 if light else 1]+LEG[-1:],8 if light else 20,.09)
    def block(h,y0,y1,t=-.30):
        o=len(V); c,s=np.cos(t),np.sin(t); q=[(x*c-z*s,z*c+x*s) for x,z in ((-h,-h),(h,-h),(h,h),(-h,h))]
        V.extend((x,y,z) for y in (y0,y1) for x,z in q); I.extend([(o+4,o+6,o+5),(o+4,o+7,o+6)])
        for j in range(4): a,b=o+j,o+(j+1)%4; I.extend([(a,a+4,b),(b,a+4,b+4)])
    block(.40,.018,.054); block(.36,0,.018)
    v=np.array(V,float); k,n,i=creased(v,np.array(I),.86); v=v[k]; c=np.zeros((len(v),4)); c[:]=[*hexa('302f2d'),.45]
    c[v[:,1]<.0545]=[*hexa('57534f'),.35]; c[(v[:,1]<.0185)]=[*hexa('1d1c1b'),0]; return v,n,c,i
# ԱՌՆՈ ԲԱԲԱՋԱՆՅԱՆ in tall ornate capitals. x counts bars, y is 0 at the foot and 1 at the head of a bar.
BARS=[(0,0,1,-1),(1,0,1,-1),(2,0,1,0),(3.1,0,1,0),(5.45,0,1,-1),(6.5,0,.44,1),(7.8,0,1,0),(8.95,0,1,0),
 (12.6,0,1,0),(14.7,0,1,-1),(15.7,0,1,1),(16.9,0,1,0),(19.2,0,1,-1),(20.4,.18,1,-1),(25.0,0,1,-1),(26.1,.16,1,-1),
 (27.25,.05,1,-1),(29.2,.05,.42,1),(32.3,0,1,-1),(33.2,0,1,1),(34.1,0,1,-1),(34.95,0,.32,1)]
SWINGS=[([(.2,-.05),(1.3,-.17),(2.6,-.25),(3.8,-.19),(4.7,.0)],.045),([(3.6,1.0),(4.1,.93),(4.8,.89)],.05),([(3.9,.41),(4.3,.36),(4.8,.33)],.045),
 ([(13.5,.80),(14.0,.79),(14.4,.80)],.085),([(13.4,.67),(13.9,.62),(14.5,.62)],.05),([(17.7,.80),(18.2,.79),(18.6,.80)],.085),([(17.6,.67),(18.1,.62),(18.7,.62)],.05),
 ([(15.4,-.06),(16.1,-.16),(16.8,-.08)],.035),([(20.9,.13),(21.3,.5),(22.4,.82),(24.5,1.02)],.05),([(24.5,1.02),(23.8,.60),(22.6,.28),(20.9,.13)],.05),
 ([(19.6,-.03),(22.0,-.15),(24.5,-.30)],.065),([(24.4,-.30),(25.2,-.27),(25.8,-.21)],.03),([(27.4,.03),(28.2,-.05),(29.1,.03)],.05),
 ([(28.2,.72),(28.7,.66),(29.2,.76)],.05),([(28.6,1.0),(29.8,.98),(30.7,.80),(30.1,.52),(28.2,.42)],.05),
 ([(30.3,.42),(31.5,.22),(31.2,-.14),(28.7,-.31),(26.6,-.10)],.075),([(33.6,-.12),(33.9,-.17),(34.3,-.11)],.03)]
def letters(first=(-.45,1.19),pitch=.0632,low=1.095,tall=.370):
    """the name round the tail, cut into the stone: every line has two slopes"""
    C=np.vstack([RIM[40:],[(-1.6,-.945)]]); L=np.r_[0,np.cumsum(np.hypot(*np.diff(C,axis=0).T))]; s0=L[np.argmin(np.hypot(*(C-first).T))]
    def at(s,y,h):
        p=np.array([np.interp(s,L,C[:,j]) for j in (0,1)]); t=np.array([np.interp(s+.02,L,C[:,j])-np.interp(s-.02,L,C[:,j]) for j in (0,1)]); t/=np.linalg.norm(t); n=np.array([-t[1],t[0]])
        if n@(p-np.array([-.6,.1]))<0: n=-n
        return np.array([p[0]+n[0]*h,y,p[1]+n[1]*h]),np.array([t[0],0,t[1]]),np.array([n[0],0,n[1]])
    V=[];N=[];I=[]
    def line(q,wide,cut=(0,0)):
        q=np.asarray(q,float); d=np.gradient(q,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]; m=np.stack([d[:,1],-d[:,0]],1); o=len(V)
        for (s,y),k,w,e0 in zip(q,m,wide,np.linspace(*cut,len(q))):
            _,t,n=at(s,y,0); g=k[0]*t+k[1]*np.array([0,1,0])
            for side in (-1,1):                                                         # the left slope looks to the right
                a=(n*.80-side*g*.60); e=side*e0*w/2
                V.append(at(s+k[0]*side*w/2,y+k[1]*side*w/2+e,.002)[0]); N.append(a); V.append(at(s,y,.010)[0]); N.append(a)
        for j in range(len(q)-1):
            a=o+4*j
            for b in (0,2): I.extend([(a+b,a+b+1,a+b+4),(a+b+1,a+b+5,a+b+4)])
    put=lambda g: np.stack([s0+np.array(g)[:,0]*pitch,low+np.array(g)[:,1]*tall],1)
    for x,a,b,foot in BARS: line(put([(x,a),(x,b)]),[.040]*2,(.75*foot,.18))
    for g,w in SWINGS: line(put(spline(np.array(g,float),4*len(g))),.003+w*pitch/.0632*np.sin(np.linspace(.12,np.pi-.12,4*len(g)))**.8)
    v,n,i=np.array(V),np.array(N),np.array(I); f=np.cross(v[i[:,1]]-v[i[:,0]],v[i[:,2]]-v[i[:,0]]); m=np.einsum('ij,ij->i',f,n[i[:,0]])<0; i[m]=i[m][:,::-1]
    c=np.zeros((len(v),4)); c[:]=[*hexa('6f635c'),.12]; return v,n,c,i
def joints():
    """dark seams between the blocks under the slab, and the one across the slab"""
    P=np.vstack([SLAB,SLAB[:1]]); L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; k=np.sign(np.sum(SLAB[:,0]*np.roll(SLAB[:,1],-1)-np.roll(SLAB[:,0],-1)*SLAB[:,1]))
    V=[];N=[];I=[]
    def strip(a,b,side,n):
        o=len(V); V.extend([a-side,a+side,b-side,b+side]); N.extend([n]*4); t=[(o,o+1,o+2),(o+1,o+3,o+2)]; f=np.cross(2*side,b-a); I.extend(t if f@n>0 else [x[::-1] for x in t])
    def wall(s,y0,y1,out):
        p=np.array([np.interp(s,L,P[:,j]) for j in (0,1)]); t=np.array([np.interp(s+.03,L,P[:,j])-np.interp(s-.03,L,P[:,j]) for j in (0,1)]); t/=np.linalg.norm(t); n=np.array([t[1],0,-t[0]])*k
        h=base(*p); q=np.array([p[0],0,p[1]])+n*out; strip(q+[0,y0(h),0],q+[0,y1(h),0],np.array([t[0],0,t[1]])*.005,n)
    stop=L[-2]-L[0]
    for s in np.arange(.31,stop,.63):
        h=base(np.interp(s,L,P[:,0]),np.interp(s,L,P[:,1]))
        if h-.15>.10: wall(s,lambda h: .0,lambda h: h-.15,-.035+.010)
    for s in (L[1]*.70,L[1]+2.05): wall(s,lambda h: h-.13,lambda h: h-.012,.010)
    a,b=[np.array([x,base(x,z)+.010,z]) for x,z in ((-7.38,1.47),(-5.72,1.45))]; strip(a,b,np.array([0,-.0012,.0045]),np.array([.05,1,.26])/1.034)
    v=np.array(V); c=np.zeros((len(v),4)); c[:]=[*hexa('2b2725'),.1]; return v,np.array(N),c,np.array(I)
# ---------------------------------------------------------------- surfaces, thinning and the file
PIECES={**PARTS,'stone':(stone,(-8.05,-.03,-2.0),(.55,1.60,2.5))}
FINE=dict(head=.0042,handR=.0048,handL=.0048,body=.0072,stone=.013)
NEAR=dict(head=17000,handR=4600,handL=5000,body=24000,stone=5900)
FAR=dict(head=1200,handR=500,handL=500,body=3300,stone=850)
def hidden(n,v):
    """places that lie deep inside another piece"""
    o=np.full(len(v),9.,F)
    for k,(f,lo,hi) in PARTS.items():
        if k==n: continue
        m=((v>A(lo))&(v<A(hi))).all(1)
        if m.any(): o[m]=np.minimum(o[m],run(f,v[m]))
    return o<-.014
unit=lambda n: (n/np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None]).astype(F)
def calm(N,i,times):
    """evens out the normals of large plain parts: few triangles cannot carry fine ripples"""
    a=np.concatenate([i[:,0],i[:,1],i[:,2]]); b=np.concatenate([i[:,1],i[:,2],i[:,0]])
    for _ in range(times): N=N+np.stack([np.bincount(a,N[b,k],len(N)) for k in range(3)],1)/4; N/=np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]
    return N.astype(F)
def piece(n,fine=1.):
    f,lo,hi=PIECES[n]; v,i,c=carve(f,lo,hi,FINE[n]*fine,**(dict(coarse=5,slack=2.2) if n=='stone' else {})); N=normals(f,v,.004)
    if n[:4]=='hand': N=calm(normals(f,v,.006),i,2)
    if n=='body': k=step(.035,.010,run(crisp,v))[:,None]; N=unit(N*k+calm(normals(f,v,.009),i,3)*(1-k))         # the shirt stays crisp
    if n=='stone': col=np.stack([shade(f,v,N,.5)]*4,1)
    else:
        col=paint(n,f,v,N); h=hidden(n,v); i=i[~h[i].all(1)]
        used=np.unique(i); new=np.zeros(len(v),np.uint32); new[used]=np.arange(len(used)); v,N,col,i=v[used],N[used],col[used],new[i]
    print(n,len(i),'triangles',flush=True); return v,N,np.clip(col,0,1).astype(F),i.astype(np.uint32)
def creased(v,i,limit=.80):
    """own normals for every flat side, so that sawn stone keeps its edges"""
    a,b,c=v[i[:,0]],v[i[:,1]],v[i[:,2]]; n=np.cross(b-a,c-a); size=np.linalg.norm(n,axis=1); u=n/np.maximum(size,1e-12)[:,None]
    at=[[] for _ in v]
    for t,tri in enumerate(i):
        for p in tri: at[p].append(t)
    V=[];N=[];key={};out=np.zeros_like(i)
    for t,tri in enumerate(i):
        for k,p in enumerate(tri):
            near=[q for q in at[p] if u[q]@u[t]>limit]; m=n[near].sum(0); m/=max(np.linalg.norm(m),1e-12); g=(p,*np.round(m*24).astype(int))
            if g not in key: key[g]=len(V); V.append(p); N.append(m)
            out[t,k]=key[g]
    return np.array(V),np.array(N,F),out
NODE = r"""
import { MeshoptSimplifier as S, MeshoptEncoder as E } from 'meshoptimizer'
import { readFileSync, writeFileSync } from 'node:fs'
const [dir, job, ...rest] = process.argv.slice(1), ask = JSON.parse(readFileSync(dir + '/job.json'))
await S.ready; await E.ready
const load = (n, T) => { const b = readFileSync(dir + '/' + n); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) }
if (job === 'thin')
  for (const { name, want } of ask) {
    const pos = load(name + '.pos', Float32Array), nor = load(name + '.nor', Float32Array), col = load(name + '.col', Float32Array), n = pos.length / 3
    const extra = new Float32Array(n * 6), calm = name === 'head' ? 0.7 : 0 // the hair may lose more than the face
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) (extra[i * 6 + k] = nor[i * 3 + k] * (1 - calm * col[i * 4 + 3])), (extra[i * 6 + 3 + k] = col[i * 4 + k] * (1 - calm * col[i * 4 + 3]))
    let idx = load(name + '.idx', Uint32Array)
    for (const [level, count, soft] of [['near', want[0], [0.3, 0.3, 0.3, 0.2, 0.12, 0.05]], ['far', want[1], [0.1, 0.1, 0.1, 0.08, 0.03, 0.01]]]) {
      const [out, error] = S.simplifyWithAttributes(idx, pos, 3, extra, 6, soft, null, count * 3, 1)
      console.log(name, level, out.length / 3, 'error', error.toFixed(4)); writeFileSync(dir + `/${name}.${level}`, Buffer.from(out.buffer, out.byteOffset, out.byteLength))
    }
  }
if (job === 'pack') {
  const chunks = [], views = [], accessors = [], meshes = [], NAME = 'EXT_meshopt_compression', STEP = 1 / 4096 // of a metre
  let at = 0, plain = 0
  const put = (bytes, count, stride, mode, filter, accessor) => {
    const packed = E.encodeGltfBuffer(bytes, count, stride, mode), pad = (4 - (packed.length % 4)) % 4
    views.push({ buffer: 1, byteOffset: plain, byteLength: count * stride, ...(mode === 'ATTRIBUTES' ? { byteStride: stride, target: 34962 } : { target: 34963 }),
      extensions: { [NAME]: { buffer: 0, byteOffset: at, byteLength: packed.length, byteStride: stride, count, mode, filter } } })
    chunks.push(Buffer.from(packed), Buffer.alloc(pad)); at += packed.length + pad; plain += Math.ceil((count * stride) / 4) * 4
    accessors.push({ bufferView: views.length - 1, count, ...accessor }); return accessors.length - 1
  }
  const bytes = (a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength)
  for (const name of ask.meshes) {
    const pos = load(name + '.pos', Float32Array), nor = load(name + '.nor', Float32Array), col = load(name + '.col', Float32Array), index = load(name + '.idx', Uint32Array)
    const [remap, count] = E.reorderMesh(index, true, true), P = new Int16Array(count * 4), N = new Float32Array(count * 4), C = new Uint8Array(count * 4), low = [1e9, 1e9, 1e9], high = [-1e9, -1e9, -1e9]
    for (let v = 0; v < remap.length; v++) {
      const to = remap[v]; if (to === 0xffffffff) continue
      for (let k = 0; k < 3; k++) {
        const w = Math.round((pos[v * 3 + k] + ask.move[k]) / STEP); P[to * 4 + k] = w; low[k] = Math.min(low[k], w); high[k] = Math.max(high[k], w); N[to * 4 + k] = nor[v * 3 + k]
      }
      for (let k = 0; k < 4; k++) C[to * 4 + k] = Math.round(255 * col[v * 4 + k])
    }
    const small = count < 65536 ? new Uint16Array(index) : index
    const POSITION = put(bytes(P), count, 8, 'ATTRIBUTES', 'NONE', { componentType: 5122, type: 'VEC3', min: low, max: high })
    const NORMAL = put(E.encodeFilterOct(N, count, 8, 11), count, 8, 'ATTRIBUTES', 'OCTAHEDRAL', { componentType: 5122, normalized: true, type: 'VEC3' })
    const COLOR_0 = put(bytes(C), count, 4, 'ATTRIBUTES', 'NONE', { componentType: 5121, normalized: true, type: 'VEC4' })
    const indices = put(bytes(small), small.length, small.BYTES_PER_ELEMENT, 'TRIANGLES', 'NONE', { componentType: small.BYTES_PER_ELEMENT === 2 ? 5123 : 5125, type: 'SCALAR' })
    meshes.push({ name, primitives: [{ attributes: { POSITION, NORMAL, COLOR_0 }, indices }] }); console.log(name, count, 'points', index.length / 3, 'triangles')
  }
  const gltf = { asset: { version: '2.0', generator: 'tools/arno.py' }, extensionsUsed: [NAME, 'KHR_mesh_quantization'], extensionsRequired: [NAME, 'KHR_mesh_quantization'],
    scene: 0, scenes: [{ nodes: meshes.map((m, i) => i) }], nodes: meshes.map((m, mesh) => ({ name: m.name, mesh, scale: [STEP, STEP, STEP] })), meshes, accessors, bufferViews: views,
    buffers: [{ byteLength: at }, { byteLength: plain, extensions: { [NAME]: { fallback: true } } }] }
  const text = Buffer.from(JSON.stringify(gltf)), json = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 32)]), bin = Buffer.concat(chunks)
  const head = Buffer.alloc(12), h1 = Buffer.alloc(8), h2 = Buffer.alloc(8)
  head.write('glTF', 0, 'latin1'); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + json.length + bin.length, 8)
  h1.writeUInt32LE(json.length, 0); h1.write('JSON', 4, 'latin1'); h2.writeUInt32LE(bin.length, 0); h2.write('BIN\0', 4, 'latin1')
  writeFileSync(rest[0], Buffer.concat([head, h1, json, h2, bin])); console.log(rest[0], 28 + json.length + bin.length, 'bytes')
}
"""
def store(work,n,v,N,c,i):
    for e,a,t in (('pos',v,F),('nor',N,F),('col',c,F),('idx',i,np.uint32)): np.ascontiguousarray(a).astype(t).tofile(work/f'{n}.{e}')
def fetch(work,n): return [np.fromfile(work/f'{n}.{e}',t).reshape(-1,k) for e,t,k in (('pos',F,3),('nor',F,3),('col',F,4),('idx',np.uint32,3))]
def node(work,job,data,*rest):
    (work/'job.json').write_text(json.dumps(data)); subprocess.run(['node','--input-type=module','-e',NODE,str(work),job,*rest],cwd=ROOT,check=True)
def main():
    ask=argparse.ArgumentParser(); ask.add_argument('--draft',help='keep the raw surfaces in this folder and stop'); ask.add_argument('--fine',type=float,default=1,help='bigger is coarser')
    ask.add_argument('--only',default=','.join(PIECES)); ask.add_argument('--raw',help='pack the surfaces that lie in this folder'); ask.add_argument('--out',default=str(ROOT/'public/models/babajanyan.glb')); a=ask.parse_args()
    work=Path(a.raw or a.draft or tempfile.mkdtemp()); work.mkdir(parents=True,exist_ok=True)
    if not a.raw:
        for n in a.only.split(','): store(work,n,*piece(n,a.fine))
    if a.draft: return
    node(work,'thin',[dict(name=n,want=[NEAR[n],FAR[n]]) for n in PIECES])
    for level in ('near','far'):
        V=[];N=[];C=[];I=[];at=0
        for n in PARTS:
            v,m,c,_=fetch(work,n); i=np.fromfile(work/f'{n}.{level}',np.uint32); u,i=np.unique(i,return_inverse=True)
            if level=='far': c[:,1]*=.7                                                 # few points, each would spread its gold too far
            V.append(v[u]);N.append(m[u]);C.append(c[u]);I.append(i.reshape(-1,3)+at); at+=len(u)
        store(work,'figure-'+level,*map(np.concatenate,(V,N,C,I)))
        v,m,c,_=fetch(work,'stone'); i=np.fromfile(work/f'stone.{level}',np.uint32); u,i=np.unique(i,return_inverse=True); v,c=v[u],c[u]
        k,m,i=creased(v,i.reshape(-1,3)); col=painted(v[k],m); col[:,:3]*=(.30+.70*c[k][:,:1]); P=[(v[k],m,col,i),leg(level=='far')]
        if level=='near': P+=[letters(),joints()]
        at=np.cumsum([0]+[len(q[0]) for q in P]); v,m,col,i=[np.concatenate(q) for q in zip(*[(q[0],q[1],q[2],q[3]+o) for q,o in zip(P,at)])]
        col[:,:3]=np.sqrt(np.clip(col[:,:3],0,1)); store(work,'stone-'+level,v,m,np.clip(col,0,1),i)       # the game squares it again
    node(work,'pack',dict(meshes=['figure-near','stone-near','figure-far','stone-far'],move=MOVE),a.out)
    if not a.raw: shutil.rmtree(work)
if __name__ == '__main__':
    main()
