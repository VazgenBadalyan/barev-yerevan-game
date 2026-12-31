# Cuts Ararat out of public/textures/ararat.jpg for the big screen on Republic Square:
# only the light on the snow, with a clear sky. Run from the project folder. Needs Pillow.
from PIL import Image, ImageFilter
import bisect
im=Image.open('public/textures/ararat.jpg').convert('RGB'); k=4096/2351
P=[(880,690),(930,682),(1000,655),(1050,632),(1100,605),(1140,585),(1165,578),(1190,588),(1225,615),(1260,630),(1330,636),(1400,620),(1480,603),(1560,582),(1620,550),(1660,525),(1690,504),(1720,502),(1760,508),(1810,518),(1850,540),(1900,565),(1960,577),(2050,582),(2120,592),(2200,615),(2250,632),(2351,652)]
x0,x1,y0,y1=int(880*k),4096,int(470*k),int(742*k)
W=2048; s=W/(x1-x0); H=round((y1-y0)*s); c=im.crop((x0,y0,x1,y1)).resize((W,H),Image.LANCZOS)
soft=c.filter(ImageFilter.GaussianBlur(1.3)); a=soft.load(); b=c.load()
def g(x):
    X=(x/s+x0)/k
    for (p,q),(u,v) in zip(P,P[1:]):
        if X<=u: return ((q+(v-q)*(X-p)/(u-p))*k-y0)*s
    return (652*k-y0)*s
R=[]
for x in range(W):
    m=g(x); best=(-1e9,m)
    for y in range(max(4,int(m-22)),min(H-6,int(m+22))):
        d=sum(abs(a[x,y+3][i]-a[x,y-3][i]) for i in range(3))-((y-m)/22)**2*18
        if d>best[0]: best=(d,y)
    R.append(best[1])
r=[sorted(R[max(0,x-8):x+9])[len(R[max(0,x-8):x+9])//2] for x in range(W)]
r=[sum(r[max(0,x-4):x+5])/len(r[max(0,x-4):x+5]) for x in range(W)]
lum=lambda p:.45*p[0]+.4*p[1]+.15*p[2]
vals=sorted(lum(b[x,y]) for x in range(0,W,3) for y in range(0,H,2) if y-r[x]>6)
lo,hi=vals[int(len(vals)*.04)],vals[int(len(vals)*.993)]
out=Image.new('RGBA',(W,H)); o=out.load()
for x in range(W):
    e=min(1,x/(W*.10))
    for y in range(H):
        A=max(0,min(1,(y-r[x])/2.4+.5))*max(0,min(1,(H-y)/(H*.30)))*e
        v=max(0,min(1,(lum(b[x,y])-lo)/(hi-lo)))**1.25; q=round(v*255); o[x,y]=(q,q,q,round(A*255))
out=out.resize((1024,round(1024*H/W)),Image.LANCZOS); print(out.size)
out.save('public/textures/screen-ararat.webp',quality=82,method=6,alpha_quality=88)

