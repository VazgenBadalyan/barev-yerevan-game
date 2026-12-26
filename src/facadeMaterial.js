import { oldMasonry } from './kondStone.js'
import { evening } from './squareShow.js'
import * as T from 'three'
import { phone, std, textures } from './engine.js'
import { shopPicture } from './shopPictures.js'
import { behindGlass, insides, reflections, shopGlass } from './shopGlass.js'
import { matter, matterGLSL } from './matter.js'

// The number a panel is drawn with (kind), and what one sees:
//  0, 1    tuff in courses of 40 and 45 cm        32  sawn tuff          33  old hewn tuff
//  2 to 5  carved bands (public/textures/republic.png)
//  6 to 11 windows: white plastic, old wood, aluminium
//  12 to 20 shop windows (shopGlass.js)           21  plain paint        31  lit paint
//  22 to 25 rubble, old courses, old plaster, concrete (kondStone.js)
//  26 to 30 single fronts: gold glass, grey courses, mirror glass, round screens
//  34 limestone slabs     35 concrete panels (+ floor height / 10)       36  plaster
//  37 bare concrete       38 basalt               39  concrete blocks    40  rusticated stone
//  41 brick               42 ribbed sheet         43  boards             44  brackets
//  45 balusters           46 concrete lattice     47  polished slabs
//  48 white plastic window     49 old wooden window     50 aluminium     51  band of dark glass
//  52 stairwell glazing        53, 54 closed balcony, white and old      55  shop glass   56 barred
//  57 to 63 shop windows of one trade: pharmacy, flowers, fruit, optics, beauty, bank, grocery
// A fraction on 32, 33, 34, 36, 37, 39 and 40 is a foot of basalt: 32.25 is 1 m high.
// From 32 the colour of the panel is what one sees; on windows it is the frame.

// Clouds, fine grain, pores and rain streaks for every wall of the city.
let noise
export function grain() {
  if (noise) return noise
  const n = 256,
    data = new Uint8Array(n * n * 4)
  const hash = (x, y, s) => {
    const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453
    return v - Math.floor(v)
  }
  const smooth = (t) => t * t * (3 - 2 * t)
  // Value noise that repeats after n pixels. Tables keep it quick.
  const layer = (across, up, seed) => {
    const table = new Float32Array(across * up)
    for (let j = 0; j < up; j++) for (let i = 0; i < across; i++) table[j * across + i] = hash(i, j, seed)
    return (x, y) => {
      const u = (x / n) * across,
        v = (y / n) * up,
        i = Math.floor(u),
        j = Math.floor(v),
        a = smooth(u - i),
        b = smooth(v - j),
        i1 = (i + 1) % across,
        j1 = ((j + 1) % up) * across
      const low = table[j * across + i] * (1 - a) + table[j * across + i1] * a,
        high = table[j1 + i] * (1 - a) + table[j1 + i1] * a
      return low * (1 - b) + high * b
    }
  }
  const clouds = [layer(5, 5, 1), layer(13, 13, 2), layer(31, 31, 3)],
    fine = [layer(37, 37, 4), layer(89, 89, 5)],
    holes = layer(61, 71, 6),
    where = layer(9, 9, 7),
    rain = [layer(41, 3, 8), layer(97, 5, 9)]
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const k = (y * n + x) * 4
      data[k] = 255 * (clouds[0](x, y) * 0.5 + clouds[1](x, y) * 0.32 + clouds[2](x, y) * 0.18)
      data[k + 1] = 255 * (fine[0](x, y) * 0.35 + fine[1](x, y) * 0.35 + hash(x, y, 10) * 0.3)
      const pore = Math.max(0, holes(x, y) - 0.86 + 0.16 * where(x, y)) * 6
      data[k + 2] = 255 * (1 - Math.min(1, pore))
      data[k + 3] = 255 * Math.max(0, Math.min(1, (rain[0](x, y) * 0.65 + rain[1](x, y) * 0.35 - 0.45) * 2.6))
    }
  noise = new T.DataTexture(data, n, n)
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.magFilter = T.LinearFilter
  noise.minFilter = T.LinearMipmapLinearFilter
  noise.generateMipmaps = true
  noise.anisotropy = phone ? 2 : 8
  noise.needsUpdate = true
  return noise
}

const helpers = matterGLSL + `
  vec2 wallTilt=vec2(0.);
  float wallGloss=-1.;
  float wallHeight=128.;
  float chance(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  // A thin line that fades instead of flickering when it gets smaller than a pixel.
  float seam(float edge,float width,float pixel){
    float w=max(width,pixel*.75);
    return (1.-smoothstep(w*.45,w*1.25,edge))*min(1.,width/(pixel*.75));
  }
  // A flat roof (21.3): felt in strips of a metre, sealed with tar, mended here and
  // there, with rings where the rain stood. m: metres on the roof.
  float roofFelt(vec2 m,vec2 pixel){
    float strip=floor(m.x), roll=m.y+7.*chance(vec2(strip,3.)), piece=floor(roll/9.);
    float blur=max(pixel.x,pixel.y), near=1.-smoothstep(.12,.7,blur);
    vec4 cloud=texture2D(grainMap,m*.061), small=texture2D(grainMap,m*.43);
    float value=.98+(chance(vec2(strip,piece))-.5)*.13*near+(cloud.r-.5)*.34+(small.g-.5)*.12;
    // Newer pieces, darker than the rest.
    vec2 field=vec2(3.,4.4), cell=floor(m/field), at=fract(m/field)*field;
    float luck=chance(cell+17.);
    vec2 half_=vec2(.5+luck,.6+1.2*chance(cell+31.)), gap=half_-abs(at-field*.5);
    value*=1.-.17*step(.8,luck)*smoothstep(-blur,blur,min(gap.x,gap.y));
    float pool=smoothstep(.60,.66,cloud.g)-.45*smoothstep(.66,.74,cloud.g);
    value*=1.-.12*pool;
    float side=.5-abs(fract(m.x)-.5), end=(.5-abs(fract(roll/9.)-.5))*9.;
    return value*(1.-.34*max(seam(side,.022,pixel.x),seam(end,.022,pixel.y)));
  }
  // Stone, plaster, concrete, metal, wood. Gives the value of the surface and
  // changes "paint" where the colour is not that of the panel.
  float wallSurface(float kind,float extra,vec2 uv,vec2 uvPixel,inout vec3 paint){
    float bits=floor(extra*262144.+.5), foot=floor(bits/8192.)*.125, mark=mod(bits,8192.);
    bool edged=mark>.5;
    bool counted=kind>34.5&&kind<35.5||kind>43.5&&kind<46.5;
    vec2 p=uv*vec2(6.9,6.1);
    float height=128., under=128.;
    if(edged){
      height=kind>34.5&&kind<35.5?uv.y*3.:p.y;
      p.y=civic.y;
      under=mark*.0625-100.-civic.y;
      wallHeight=height;
    }
    vec2 pixel=counted?uvPixel:uvPixel*vec2(6.9,6.1);
    float blur=max(pixel.x,pixel.y);
    vec4 cloud=texture2D(grainMap,(counted?civic.xz*.7+civic.yy*vec2(.3,1.):p)*.127), fine=texture2D(grainMap,p*1.9);
    float close=1.-smoothstep(.004,.022,blur), near=1.-smoothstep(.006,.05,blur);
    float value=1.;
    // Where the photograph of the stone lies, and how fast it changes on the screen.
    vec2 dx=dFdx(p), dy=dFdy(p);
    vec3 skin=vec3(1.,0.,0.);
    wallGloss=.88;
    if(foot>.01&&height<foot){
      // Blocks of basalt stand a little proud of the wall and catch the light on top.
      float lip=seam(foot-height,.03,pixel.y);
      paint=vec3(.115,.108,.104)*(1.+1.1*lip);
      kind=38.;
    }
    bool aged=kind>23.5&&kind<24.5;
    if(aged)kind=36.;
    if(edged&&kind>21.5&&kind<22.5){
      // A whole wall of field stone as in the old lanes: rough blocks in rows of uneven
      // height, brown and grey, with pale mortar squeezed out between them.
      vec4 dent=texture2D(grainMap,p*.43);
      vec2 bent=p+(dent.rg-.5)*vec2(.07,.055);
      float pair=floor(bent.y/.46), cut=.38+.24*chance(vec2(pair,5.)), t=bent.y/.46-pair;
      float row=pair*2.+step(cut,t), y=t<cut?t:t-cut, tall=t<cut?cut:1.-cut;
      float u=bent.x/.74+chance(vec2(row,7.)), two=floor(u), part=.3+.4*chance(vec2(two,row)), v=u-two;
      vec2 own=vec2(two*2.+step(part,v),row), wide=vec2(v<part?part:1.-part,tall)*vec2(.74,.46);
      vec2 at=vec2(v<part?v:v-part,y)*vec2(.74,.46), edge=min(at,wide-at);
      float inset=.05-length(max(.05-edge,0.)), gap=.006+.012*chance(own+9.);
      float shown=1.-smoothstep(.22,.7,blur/.2), light=mix(.5,chance(own+3.1),shown), hue=mix(.5,chance(own+41.7),shown);
      float grey=dot(paint,vec3(.3,.5,.2)), w=max(.012,pixel.y*.9);
      vec3 stone=grey*mix(vec3(1.27,.96,.72),vec3(1.03,.97,.89),hue);
      paint=mix(paint,stone,.38+.3*hue)*(.86+.1*hue);
      skin=matterAt(4.,p+own*.37,dx,dy,1.1);
      value=(1.+(light-.5)*.5+(cloud.r-.5)*.2)*mix(1.,skin.r,.9);
      float line=(1.-smoothstep(gap,gap+w,inset))*shown*(1.-.55*smoothstep(.02,.09,blur));
      paint=mix(paint,grey*vec3(1.08,1.02,.92),line*.9);
      value=mix(value*(.84+.3*dent.b*dent.r),1.02+(fine.r-.5)*.24,line);
      wallTilt=(1.-line)*skin.gb*1.1+near*(1.-line)*((dent.rg-.5)*.8+(1.-smoothstep(vec2(.0),vec2(.05),edge))*sign(at-wide*.5)*.34);
      wallGloss=.95;
    }else if(kind<30.||kind<34.5||kind>37.5&&kind<41.5||kind>46.5){
      // Courses. Height, length, width of the joint, unevenness, difference between blocks, darkness of the joint.
      float course=.4, size=.74, joint=.0042, rough=.12, tone=.115, dark=.36;
      if(kind>32.5&&kind<33.5){ course=.25; size=.46; joint=.008; rough=.85; tone=.13; dark=.36; }
      else if(kind>21.5&&kind<22.5){ course=.31; size=.52; joint=.009; rough=.95; tone=.15; dark=.38; }
      else if(kind>22.5&&kind<23.5){ course=.27; size=.5; joint=.006; rough=.5; tone=.11; dark=.32; }
      else if(kind>26.5&&kind<27.5){ course=.36; size=.62; joint=.005; rough=.3; tone=.1; dark=.33; }
      else if(kind>33.5&&kind<34.5){ course=.6; size=1.2; joint=.003; rough=.04; tone=.05; dark=.3; }
      else if(kind>.5&&kind<1.5){ course=.45; size=.86; joint=.004; rough=.1; tone=.1; dark=.34; }
      else if(kind>37.5&&kind<38.5){ course=.45; size=.66; joint=.009; rough=1.; tone=.2; dark=.45; }
      else if(kind>38.5&&kind<39.5){ course=.2; size=.4; joint=.011; rough=.35; tone=.1; dark=-.14; }
      else if(kind>39.5&&kind<40.5){ course=.45; size=.95; joint=.026; rough=.3; tone=.1; dark=.52; }
      else if(kind>40.5&&kind<41.5){ course=.077; size=.26; joint=.01; rough=.2; tone=.2; dark=-.3; }
      else if(kind>46.5){ course=.9; size=.6; joint=.003; rough=0.; tone=.04; dark=.4; wallGloss=.24; }
      float row=floor(p.y/course);
      bool regular=kind>33.5&&kind<34.5||kind>38.5&&kind<39.5||kind>40.5;
      float span=regular?size:size*(.8+.62*chance(vec2(row,3.)));
      float u=p.x+span*(regular?.5*mod(row,2.):chance(vec2(row,7.)));
      if(kind>46.5)u=p.x;
      float column=floor(u/span);
      vec2 q=vec2(u-column*span,p.y-row*course), block=vec2(span,course), edge=min(q,block-q);
      float shown=1.-smoothstep(.22,.7,blur/course);
      float light=mix(.5,chance(vec2(column,row)),shown), hue=mix(.5,chance(vec2(row,column+19.)),shown);
      value=1.+(light-.5)*2.4*tone+(cloud.r-.5)*.24;
      // The skin of the stone, for every block cut from another place. Which one: tuff
      // full of pores, layers of travertine, hewn basalt, cast concrete.
      bool level=kind>33.5&&kind<34.5||kind>46.5, coarse=kind>37.5&&kind<38.5||kind>21.5&&kind<22.5||kind>32.5&&kind<33.5;
      float layer_=level?1.:coarse?4.:kind>38.5&&kind<39.5?3.:0.;
      vec2 from=p+shown*9.*vec2(chance(vec2(column,row+31.)),chance(vec2(row+53.,column)));
      skin=matterAt(layer_,from,dx,dy,level?1.5:kind>40.5&&kind<41.5?.7:1.25);
      value*=mix(1.,skin.r,kind>46.5?.5:level?1.25:.88);
      // Ash of other colours came down in one eruption: rose, orange, some blocks violet or brown.
      float vivid=layer_<.5?1.:.45, odd=chance(vec2(column+7.,row*3.+1.));
      paint*=mix(vec3(1.045,.992,.945),vec3(.958,1.004,1.045),mix(hue,cloud.r,.45));
      paint*=mix(vec3(1.),mix(vec3(1.10,.985,.88),vec3(.93,.985,1.09),hue),vivid*shown*.62);
      value*=1.-vivid*shown*.16*step(.84,odd);
      // Pores and shade are deeper in colour, worn grains are paler.
      paint*=mix(vec3(1.),mix(vec3(1.05,.985,.93),vec3(.985,1.005,1.03),smoothstep(.55,1.35,skin.r)),.8);
      float hidden=kind>39.5&&kind<40.5?1.:1.-smoothstep(.013,.034,blur);
      if(kind>37.5&&kind<38.5||kind>38.5&&kind<39.5)hidden=1.-smoothstep(.03,.09,blur);
      float line=max(seam(edge.x,joint,pixel.x),seam(edge.y,joint,pixel.y))*hidden;
      value*=1.-line*dark;
      vec2 rim=(1.-smoothstep(vec2(.002),vec2(.012+.06*rough),edge))*sign(q-block*.5);
      if(kind>39.5&&kind<40.5)rim=(1.-smoothstep(vec2(.01),vec2(.05),edge))*sign(q-block*.5)*1.7;
      wallTilt=near*rim*(.2+.4*rough)+skin.gb*(kind>46.5?.12:level?.6:coarse?1.05:.8);
      if(rough>.5){
        // Hewn faces: every block bulges in its own way.
        vec4 dent=texture2D(grainMap,p*.61+vec2(light,hue));
        wallTilt+=near*(vec2(dent.r,dent.g)-.5)*rough*.9;
        value*=.84+.32*dent.r;
      }
    }else if(kind<35.5){
      // Panels of a whole floor, with their edges a little chipped and patched.
      vec2 q=fract(uv), cell=floor(uv), size=vec2(3.2,3.), edge=min(q,1.-q)*size;
      vec2 line2=vec2(seam(edge.x,.018,pixel.x*3.2),seam(edge.y,.02,pixel.y*3.));
      skin=matterAt(3.,q*size+cell*1.37+7.*chance(cell),dFdx(uv)*size,dFdy(uv)*size,2.6);
      value=(.98+.16*(chance(cell+.5)-.5)+(cloud.r-.5)*.24)*mix(1.,skin.r,.62);
      float patchy=smoothstep(.09,.05,min(edge.x,edge.y))*smoothstep(.5,.62,cloud.r);
      value*=1.+.07*patchy;
      value*=1.-.5*max(line2.x,line2.y);
      vec2 rim=(1.-smoothstep(vec2(.01),vec2(.045),edge))*sign(q-.5);
      wallTilt=near*rim*.5+skin.gb*.9;
      wallGloss=.94;
    }else if(kind<36.5){
      skin=matterAt(2.,p,dx,dy,2.7);
      value=(.99+(cloud.r-.5)*.17)*mix(1.,skin.r,1.15);
      paint*=mix(vec3(1.02,.99,.955),vec3(1.),smoothstep(.75,1.05,skin.r));
      // Hairline cracks wander through a few places only.
      float crack=1.-smoothstep(0.,.006+.2*blur,abs(cloud.r-.47));
      value*=1.-.2*crack*close*smoothstep(.52,.7,texture2D(grainMap,p*.031).r);
      wallTilt=skin.gb*1.15;
      if(aged){
        // The old coat of a lane: clouds of damp, long cracks, and near the ground
        // places where it came off and the stone below looks out.
        vec4 broad=texture2D(grainMap,p*.057);
        value*=(.9+.24*broad.r)*(1.-.17*smoothstep(.55,.72,broad.g));
        value*=1.-.3*(1.-smoothstep(.002,.008+.25*blur,abs(broad.b-.5)))*close;
        float off=broad.r*.55+cloud.g*.5+.16*(1.-smoothstep(.2,1.9,height)), w=.012+blur*.4;
        float bare=smoothstep(.70-w,.70+w,off)*(1.-smoothstep(1.4,2.6,height));
        float lip=(smoothstep(.70-w-.02,.70-w,off)-smoothstep(.70,.70+w+.03,off))*near*(1.-smoothstep(1.4,2.6,height));
        paint*=mix(vec3(1.),vec3(.66,.56,.47),bare);
        value*=(1.+(fine.r-.5)*.5*bare)*(1.-.28*lip);
        wallTilt+=bare*(fine.rg-.5)*.7;
      }
      wallGloss=.93;
    }else if(kind<37.5){
      float board=chance(vec2(floor(p.y/.18),floor(p.x/2.6)));
      skin=matterAt(3.,p,dx,dy,2.3);
      value=(.97+(cloud.r-.5)*.3+(board-.5)*.08*near)*mix(1.,skin.r,.85);
      wallTilt=skin.gb;
      value*=1.-.16*seam(abs(fract(p.y/1.44)-.5)*1.44,.012,pixel.y);
      wallGloss=.95;
    }else if(kind<42.5){
      float t=fract(p.x/.15), sharp=1.-smoothstep(.03,.1,pixel.x);
      float slope=(smoothstep(.0,.12,t)-smoothstep(.12,.24,t))-(smoothstep(.5,.62,t)-smoothstep(.62,.74,t));
      value=.95+(cloud.r-.5)*.2+sharp*(.16*slope-.06*step(.62,t));
      paint=mix(paint,vec3(.17,.075,.035),.45*smoothstep(.76,.9,cloud.g*.35+texture2D(grainMap,p*.21).r*.8));
      wallTilt.x=sharp*slope*.45;
      wallGloss=.5;
    }else if(kind<43.5){
      float board=floor(p.x/.125), e=(.5-abs(fract(p.x/.125)-.5))*.125;
      float line=texture2D(grainMap,vec2(p.x*1.9+board*.37,p.y*.13)).g;
      value=(.84+.3*mix(.5,chance(vec2(board,5.)),1.-smoothstep(.04,.12,pixel.x)))*(.82+.36*line);
      value*=1.-.6*seam(e,.006,pixel.x);
      wallGloss=.8;
    }else if(kind<44.5){
      // Brackets under a cornice: lit face, shaded side, deep shadow between them.
      vec2 q=fract(uv);
      float w=clamp(pixel.x*1.2,.02,.4), body=smoothstep(.24-w,.24+w,q.x)-smoothstep(.72-w,.72+w,q.x);
      float scroll=smoothstep(.16,.3,q.y+.4*abs(q.x-.48));
      value=mix(.42-.12*q.y,.98,body*scroll);
      value*=1.-.34*(smoothstep(.72,.74,q.x)-smoothstep(.78,.98,q.x))*(1.-w*2.);
      value*=1.-.35*smoothstep(.78,1.,q.y);
    }else if(kind<45.5){
      // Turned balusters, thick below, with the dark balcony behind them.
      vec2 q=fract(uv);
      float r=.17+.15*sin(clamp(q.y*3.6,0.,3.1416))*step(q.y,.87)+.02*sin(q.y*28.);
      r=mix(r,.42,step(.93,q.y)+step(q.y,.05));
      float w=clamp(pixel.x*1.2,.03,.4), body=1.-smoothstep(r-w,r+w,abs(q.x-.5));
      float turn=(q.x-.5)/max(r,.1);
      value=mix(.16,1.04-.38*smoothstep(-.2,1.,turn),body);
      wallTilt.x=body*near*turn*.6;
    }else{
      // Concrete lattice of a stairwell.
      vec2 q=abs(fract(uv)-.5);
      float w=clamp(blur*1.2,.02,.35), hole=1.-smoothstep(.36-w,.36+w,max(q.x,q.y));
      vec2 inner=fract(uv);
      float lit=smoothstep(.0,.22,inner.x-.14)*.5+smoothstep(.0,.22,.86-inner.y)*.5;
      value=mix(.98+(cloud.r-.5)*.2,.1+.2*(1.-lit),hole);
    }
    if(edged){
      // Rain runs down from the cornice, feet and wheels splash the lowest metre.
      float streak=texture2D(grainMap,vec2(p.x*.19,p.y*.013)).a;
      value*=1.-.17*exp(-max(under,0.)*1.9)-.13*streak*exp(-max(under,0.)*.32);
      float splash=exp(-max(height+(cloud.r-.5)*.9,0.)*1.35);
      value*=1.-.24*splash;
      paint*=mix(vec3(1.),vec3(1.02,.985,.94),splash);
    }
    return value;
  }
`

// One window of any size, with its frame, curtains, the sky in the glass and
// a light behind some of them. "glow" is what shines by itself.
const windows = `
${reflections}
  vec3 wallWindow(float kind,float extra,vec2 uv,vec2 uvPixel,vec3 tint,out vec3 glow){
    float bits=floor(extra*262144.+.5), high=mod(bits,32.), wide=mod(floor(bits/32.),32.);
    float seed=floor(bits/1024.)/256., pick=fract(seed*17.31+.13), other=fract(seed*41.7+.61);
    vec2 size=bits>.5?.3*exp2(vec2(wide,high)*.22651):vec2(1.35,1.75);
    bool mapped=kind<11.5;
    // 0 white plastic, 1 old wood, 2 aluminium, 3 glass band, 4 stairwell, 5 white balcony, 6 old balcony, 8 bars
    float type=mapped?(kind<7.5||kind>8.5&&kind<9.5?0.:kind<8.5||kind>9.5&&kind<10.5?1.:2.):kind-48.;
    float sash=.78, fw=.062, floorY=60., vent=0.;
    vec3 frame=mapped?(type<.5?vec3(.74,.75,.74):type<1.5?(kind<9.?vec3(.13,.074,.044):vec3(.46,.42,.35)):vec3(.075,.07,.068))*clamp(dot(tint,vec3(.6)),.2,1.):tint;
    if(type>.5&&type<1.5){ sash=.62; fw=.055; vent=1.; }
    else if(type>1.5&&type<2.5){ sash=1.15; fw=.045; }
    else if(type>2.5&&type<3.5){ sash=1.2; fw=.028; floorY=3.2; }
    else if(type>3.5&&type<4.5){ sash=.45; fw=.022; floorY=.45; }
    else if(type>4.5&&type<5.5){ sash=.7; }
    else if(type>5.5&&type<6.5){ sash=.5; fw=.045; floorY=.6; }
    vec2 m=uv*size, pixel=uvPixel*size;
    float n=max(1.,floor(size.x/sash+.5)), unit=size.x/n, cell=min(n-1.,floor(m.x/unit)), mx=m.x-cell*unit;
    float rows=max(1.,floor(size.y/floorY+.5)), storey=size.y/rows, level=min(rows-1.,floor(m.y/storey)), my=m.y-level*storey;
    vec2 edge=vec2(min(mx,unit-mx),min(my,storey-my));
    float rim=min(edge.x,edge.y)-fw;
    float bar=mod(cell+floor(pick*2.),2.);
    if(vent>.5)rim=min(rim,abs(m.y-size.y*.7)-fw*.45*(.4+bar)+(1.-bar)*3.);
    float px=max(pixel.x,pixel.y), w=max(.004,px*.8);
    float solid=1.-smoothstep(-w,w,rim);
    float near=1.-smoothstep(.01,.06,px);
    vec3 eye=normalize(civic-cameraPosition), out3=outward(eye);
    // Rooms: dim, a little lighter towards the window sill.
    vec2 q=vec2(m.x/size.x,my/storey);
    vec3 inside=vec3(.03,.032,.034)+.035*vec3(1.,.9,.75)*smoothstep(.75,.1,q.y);
    float cloth=0., folds=1., glowing=.3;
    // Pleats hang unevenly and swing a little towards the hem.
    vec4 weave=texture2D(grainMap,vec2(m.x*(.62+.06*q.y)+seed*3.,other));
    float pleat=.5+.62*weave.r+.26*weave.g;
    float style=type>2.5&&type<4.5||type>7.5?1.:fract(seed*7.77+cell*step(4.5,type)*.37);
    if(style<.3){ cloth=.74+.1*q.y; folds=pleat; glowing=.62; }
    else if(style<.56){
      float half2=.17+.17*pick, inner=min(q.x,1.-q.x)+.035*sin(q.y*2.6+other*4.);
      cloth=1.-smoothstep(half2-.02-px*.5,half2+.02+px*.5,inner);
      folds=pleat*1.05-.05; glowing=.42;
    }else if(style<.66){
      float down=.25+.7*other;
      cloth=step(1.-down,q.y); folds=.86+.14*sin(m.y*150.)*(1.-smoothstep(.006,.02,pixel.y)); glowing=.5;
    }
    vec3 linen=pick<.6?vec3(.5,.495,.47):pick<.76?vec3(.48,.41,.32):pick<.9?vec3(.5,.42,.4):vec3(.36,.41,.38);
    // Folds blend into an even cloth when they get finer than a pixel.
    folds=mix(.86,folds,1.-smoothstep(.012,.04,pixel.x));
    vec3 room=mix(inside,linen*folds*.52,cloth);
    if(type>3.5&&type<4.5)room=vec3(.12,.125,.115)*(.7+.6*chance(vec2(cell,level)+seed*50.));
    if(type>5.5&&type<6.5&&chance(vec2(cell,level)+seed*70.)>.78)room=vec3(.33,.31,.28);
    // Most homes are photographs: curtains, a lamp, a plant, and the street in the glass.
    // Without one a pane is only a grey sheet, so just closed curtains and blinds stay drawn.
    float home=type<2.5||type>7.5?max(step(fract(seed*5.13+.07),.66),1.-step(.05,cloth)*step(style,.3)-step(.56,style)*step(style,.66)):type>4.5&&type<6.5?step(chance(vec2(cell,level)+seed*23.),.5):0.;
    vec3 shot=vec3(0.);
    if(home>.5){
      float luck=chance(vec2(cell+seed*91.,level+3.)), over=step(.5,fract(luck*7.));
      vec2 a=vec2(mix(mx/unit,1.-mx/unit,over),my/storey);
      shot=homeAt(floor(luck*5.999),a,vec2(pixel.x/unit,pixel.y/storey));
      room=shot*(.62+.55*other);
    }
    // Shadow of the reveal on the glass and on the curtain.
    room*=.34+.66*smoothstep(-.02,.24,size.y-m.y-fw)*smoothstep(-.02,.11,min(m.x,size.x-m.x)-fw*.5);
    room*=1.-.75*dusk;
    // Sky and the houses opposite. No two panes hang quite the same.
    vec3 bend=out3+.022*vec3(chance(vec2(cell+level*7.,seed*91.))-.5,chance(vec2(cell+3.,level+seed*57.))-.5,0.);
    vec3 mirror=streetInGlass(eye,bend);
    float facing=1.-abs(dot(eye,out3));
    float shine=.09+.6*facing*facing*facing*facing*facing;
    if(type>2.5&&type<3.5)shine=.24+.5*facing*facing*facing;
    if(type>3.5&&type<4.5)shine*=.5;
    shine*=1.-.45*home;
    float day=1.-.95*dusk;
    vec3 profile=frame*(.88+.12*smoothstep(-fw,0.,rim))*(1.-near*(.42*smoothstep(-.012,0.,rim)+.3*seam(abs(rim+fw*.52),.004,px)));
    if(type>7.5){
      // Iron bars stand in front of everything.
      float bars=max(seam(abs(fract(m.x/.13)-.5)*.13,.012,pixel.x),seam(abs(fract(m.y/.55)-.5)*.55,.014,pixel.y));
      profile=mix(profile,vec3(.03),bars*.9); room=mix(room,vec3(.03),bars*.9); shine*=1.-bars;
    }
    // About a third of the homes have their light on.
    float on=type>2.5&&type<3.5?step(chance(vec2(cell,level)+seed*33.),.3):step(seed,.36)*step(.002,seed);
    if(type>3.5&&type<4.5)on=1.;
    vec3 lamp=other<.62?vec3(1.,.6,.27):other<.92?vec3(.98,.76,.5):vec3(.6,.75,.95);
    float bulb=.35+.65*smoothstep(.1,1.,q.y);
    vec3 night=lamp*mix(.34*bulb,glowing*folds*(.6+.4*bulb),cloth);
    if(home>.5)night=shot*lamp*1.9+lamp*.03;
    if(type>3.5&&type<4.5)night*=.35;
    glow=(1.-solid)*(mirror*shine*day+dusk*(1.55*on*night+vec3(.01,.013,.02)));
    wallGloss=mix(.3,.55,solid);
    return mix(room*(1.-shine),profile,solid);
  }
`

// The photographs of rooms and shops behind the windows.
export function behind() {
  behindGlass.value = textures.insides ?? null
  return behindGlass
}

// Written colours come out as they are written (calm = 1, all mapped houses).
// The squares and hotels of the first version chose their tints for a stone
// that was red or yellow by itself: they keep that pigment (calm = 0).
export function masonry(calm = 0) {
  const material = std(0xffffff, {
    map: textures.republic,
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.81,
  })
  material.onBeforeCompile = (s) => {
    s.uniforms.dusk = evening
    s.uniforms.calm = { value: calm }
    s.uniforms.kondStone = { value: oldMasonry() }
    s.uniforms.retail = { value: shopPicture() }
    s.uniforms.grainMap = { value: grain() }
    s.uniforms.matter = { value: matter }
    s.uniforms.insides = behind()
    s.vertexShader =
      'varying vec3 civic; attribute float patchID; flat varying float surfaceType;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nsurfaceType=patchID;civic=position;',
      )
    s.fragmentShader =
      'uniform sampler2D kondStone, retail, grainMap; uniform float dusk, calm; varying vec3 civic; flat varying float surfaceType;\n' +
      s.fragmentShader
        .replace('void main() {', helpers + insides + windows + shopGlass + 'void main() {')
        .replace(
          '#include <map_fragment>',
          `
      vec2 uv=vMapUv;
      vec2 uvPixel=fwidth(uv);
      vec3 sampled;
      float kind=floor(surfaceType+.0000019), extra=surfaceType-kind;
      bool pane=kind>5.5&&kind<11.5||kind>47.5;
      bool early=kind>21.5&&kind<24.5||kind>26.5&&kind<27.5;
      if(kind<1.5||kind>31.5&&kind<47.5||early){
        // Stone is never as bright as paint. Strong reds come down to the red of tuff.
        vec3 paint=vColor.rgb;
        float most=max(paint.r,max(paint.g,paint.b)), least=min(paint.r,min(paint.g,paint.b));
        // Painted sheet on a roof is a little darker than the paint of the survey, not paler.
        bool roofed=kind>41.5&&kind<42.5&&extra>.031&&extra<.0315;
        if(roofed)paint*=.8;
        else{
          // Pink and red tuff keep their colour in the sun, what looks like fresh paint is held back.
          float strong=(most-least)/max(most,.01), yellow=smoothstep(.42,.62,(paint.g-least)/max(most-least,.004));
          paint=max(vec3(0.),mix(paint,dot(paint,vec3(.3,.59,.11))*vec3(1.09,.98,.89),calm*mix(.4*smoothstep(.62,.92,strong)-.14*smoothstep(.2,.45,strong)*(1.-smoothstep(.55,.72,strong)),.08+.42*smoothstep(.45,.95,strong),yellow)));
        }
        float value=wallSurface(kind,extra*(1.-(1.-calm)*float(early)),uv,uvPixel,paint);
        sampled=value*paint/max(vColor.rgb,vec3(.004));
        if(kind<1.5)sampled*=mix(kind<.5?vec3(.43,.19,.15):vec3(.6,.46,.34),vec3(1.),calm);
        if(calm<.5&&abs(kind-36.)>.5){
          // The models of single houses take the red of the old picture, but not all of it.
          // Painted plaster (36) has no picture behind it and keeps its paint: the orange Grand Hotel.
          vec3 shown=sampled*vColor.rgb;
          float high=max(shown.r,max(shown.g,shown.b)), span=(high-min(shown.r,min(shown.g,shown.b)))/max(high,.004);
          shown=mix(shown,dot(shown,vec3(.3,.59,.11))*vec3(1.16,.99,.84),.36*smoothstep(.55,.95,span));
          sampled=shown/max(vColor.rgb,vec3(.004));
        }
        if(early)sampled*=mix(kind<22.5?vec3(.31,.235,.17):kind<23.5?vec3(.35,.24,.19):kind<24.5?vec3(.66,.56,.42):vec3(.31+extra),kind<22.5?vec3(.70,.57,.46):kind<23.5?vec3(.86,.70,.58):kind<24.5?vec3(.93,.80,.68):vec3(1.),calm);
      }else if(pane||kind>11.5&&kind<20.5){
        vec3 glow;
        bool shop=kind<20.5&&kind>11.5||kind>54.5&&kind<55.5||kind>56.5;
        vec3 seen=shop?wallShop(kind,extra,uv,vColor.rgb,glow):wallWindow(kind,extra,fract(uv),uvPixel,vColor.rgb,glow);
        sampled=seen/max(vColor.rgb,vec3(.02));
        totalEmissiveRadiance+=glow;
      }else{
      vec2 span=vec2(.5,.124);
      vec2 corner=vec2(0.,(5.-kind)*.124+.002);
      vec2 texel=corner+mix(vec2(.0012),span-.0012,fract(uv));
      sampled=kind<5.5?textureGrad(map,texel,dFdx(uv)*span,dFdy(uv)*span).rgb:vec3(1.);
      // The bands were carved in yellow stone. On the houses they take the colour asked for.
      if(kind<5.5)sampled=mix(sampled,vec3(min(1.35,dot(sampled,vec3(.86)))),calm);
      if(kind<5.5&&calm<.5){
        // On single houses the red of the picture comes on top of an orange tint.
        vec3 shown=sampled*vColor.rgb;
        float high=max(shown.r,max(shown.g,shown.b)), span=(high-min(shown.r,min(shown.g,shown.b)))/max(high,.004);
        shown=mix(shown,dot(shown,vec3(.3,.59,.11))*vec3(1.22,.98,.80),.46*smoothstep(.55,.92,span));
        sampled=shown/max(vColor.rgb,vec3(.004));
      }
      if(kind>20.5)sampled=vec3(1.);
      if(kind>20.5&&kind<21.5&&extra>.29&&extra<.31)sampled=vec3(roofFelt(uv*vec2(5.8,4.22),uvPixel*vec2(5.8,4.22)));
      if(kind>=22. && kind<26.){
        vec2 tile=vec2(mod(kind-22.,2.),floor((kind-22.)*.5));
        sampled=textureGrad(kondStone,.5*(tile+mix(vec2(.003),vec2(.997),fract(uv))),dFdx(uv)*.5,dFdy(uv)*.5).rgb;
      }
      if(kind==31.)totalEmissiveRadiance+=vColor.rgb*(.06+1.17*dusk);
      if(kind==30.){
        // Circular recesses in the staggered concrete screens at Amiryan 12.
        // Blend to their mean coverage when a cell becomes subpixel.
        vec2 cells=uv;
        float pixel=max(length(dFdx(cells)),length(dFdy(cells)));
        cells.x+=.5*mod(floor(cells.y),2.);
        vec2 p=fract(cells)-.5;
        float r=length(p);
        float blur=clamp(pixel*.55,.024,.31);
        float rim=smoothstep(.336-blur,.336+blur,r);
        float shade=.082+rim*(.87+.46*p.y);
        sampled=vec3(mix(shade,.642,smoothstep(.34,.99,pixel)));
      }
      if(kind==27.){
        // Dressed grey tuff courses on the early Tigran Mets houses.
        vec3 stone=textureGrad(kondStone,.5*fract(uv),dFdx(uv)*.5,dFdy(uv)*.5).rgb;
        // Fractional IDs lift the base value of pale tuff without washing out the joints.
        sampled=vec3(.17+(surfaceType-27.)+.62*dot(stone,vec3(.32)));
      }
      if(kind==28.||kind==29.){
        // The opposing tuff frontage and tree line slide across each glass fold
        // with its own surface normal. The panel UVs remain fixed at night.
        // Differentiate camera-relative positions. At kilometre-scale world
        // coordinates the tiny differences between neighbouring pixels round
        // away, making even a flat sheet of glass shimmer as the player walks.
        vec3 normalGlass=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))*mat3(viewMatrix));
        vec3 ray=reflect(normalize(civic-cameraPosition),normalGlass);
        float depthGlass=34./max(.16,abs(dot(ray,normalGlass)));
        // The tuff houses facing Amiryan stand at street level, while
        // the original glass bays on the hill are 15 m above the square.
        vec2 street=kind==29.?vec2(.7374,.67546):vec2(.87,.493);
        vec2 hit=vec2(dot(civic.xz+depthGlass*ray.xz,street),civic.y+depthGlass*ray.y);
        float line=kind==29.?16.+3.*sin(hit.x*.057):28.+4.*sin(hit.x*.13)+2.*sin(hit.x*.41);
        float sky=smoothstep(line-.25,line+.25,hit.y);
        vec2 bay=fract(hit/vec2(3.32,3.1));
        float pane=step(.25,bay.x)*step(.21,bay.y)*step(bay.x,.78)*step(bay.y,.78);
        float clouds=sin(ray.x*18.+ray.y*61.+2.*sin(ray.x*14.))*.5+sin(ray.z*28.-ray.y*25.)*.5;
        float gleam=.73+.18*sin(ray.y*11.+ray.x*6.)+.21*clouds;
        // Half drawn blinds break up the reflections floor by floor.
        vec2 cell=vec2(dot(civic.xz,street)*.746,civic.y*.309);
        float office=fract(sin(dot(floor(cell),vec2(12.423,39.06)))*317.4);
        gleam+=step(.7,office)*step(fract(cell.y),office-.36)*.175;
        sampled=mix(vec3(.32-.17*pane),vec3(.71,.85,1.)*gleam,sky)*(1.-dusk*.69);
        totalEmissiveRadiance+=vColor.rgb*sampled*.57;
        if(surfaceType>kind+.05){
          // Blinds, warm ceiling light and furniture silhouettes remain fixed
          // to each floor, while street reflections move with the viewpoint.
          vec2 panel=fract(cell);
          float mask=smoothstep(.12,.61,panel.y)*(.67+.33*office);
          float divider=step(.039,panel.x)*step(panel.x,.965);
          float blind=step(.68,office)*step(office-.3,panel.y);
          vec3 warmth=mix(vec3(.57,.348,.157),vec3(.35,.344,.29),office);
          // Not everybody works late: more than half of the rooms are dark, the
          // others have a bright ceiling and get darker towards the floor.
          float late=step(.56,fract(office*7.31));
          float room=.16+mask*divider*(1.-.62*blind)*(.72+.45*smoothstep(.8,.97,panel.y));
          totalEmissiveRadiance+=dusk*warmth*mix(.05+.05*office,room,late);
        }
      }
      if(kind==26.){
        // Gold market curtain wall. Trace a virtual reflected sight line
        // across Khorenatsi to the three tower ends and their side walls.
        // The second plane stands behind the row. No reflection render pass.
        vec2 across=vec2(.846,-.533);
        vec2 along=vec2(-.533,-.846);
        vec2 local=civic.xz-vec2(-6361.,4301.);
        vec3 ray=reflect(normalize(civic-cameraPosition),vec3(across.x,0.,across.y));
        float depth=max(.06,dot(ray.xz,across));
        vec2 pos=vec2(dot(local,along),civic.y);
        vec2 hit=pos+vec2(dot(ray.xz,along),ray.y)*21.6/depth;
        float endWall=min(abs(hit.x-31.),min(abs(hit.x+24.),abs(hit.x-91.)));
        float building=1.-smoothstep(7.,7.5,endWall);
        vec2 second=pos+vec2(dot(ray.xz,along),ray.y)*53./depth;
        float back=1.-smoothstep(26.,27.,second.y-2.*sin(second.x*.14));
        vec2 windowCell=fract(second/vec2(3.7,3.14));
        float pane=step(.24,windowCell.x)*step(.21,windowCell.y)*step(windowCell.x,.79)*step(windowCell.y,.78);
        float sky=mix(.46+.166*ray.y,.064,dusk);
        float street=mix(sky,.25-pane*.152+dusk*pane*.22,back);
        sampled=vec3(.19+mix(street,.146,building*(1.-smoothstep(35.,36.,hit.y))));
        totalEmissiveRadiance+=vColor.rgb*sampled*(.38+.23*dusk);
      }
      }
      diffuseColor.rgb*=sampled;
      // Low amber wash on the façade with brighter pools at cornices.
      vec2 site=vec2(.708,.706);
      vec2 v=civic.xz-vec2(-6207.,3815.);
      vec2 plane=vec2(dot(v,site),dot(v,vec2(-site.y,site.x)));
      float height=civic.y;
      bool gallery=plane.y< -130.&&abs(plane.x-7.)<48.;
      float h=gallery?14.9:21.7;
      float f=sin(dot(civic.xz,vec2(.36,.49))+.2);
      float wash=.1+.47*pow(max(0.,1.-abs(height-9.)/9.),2.)*(.5+.5*f*f);
      wash+=.52*exp(-abs(height-h)*.62)+.39*exp(-abs(height-3.2)*.24);
      if(height>h)wash+=.23*(.7+.3*f);
      // The hotel has lit guest rooms and a stronger wash on its upper loggia.
      bool hotel=plane.y>22.&&plane.x< -48.;
      if(hotel)wash+=.28+.83*exp(-abs(height-19.)*.53);
      if(kind>5.5&&kind<31.5||pane)wash=(hotel?.33:.12)+.29*pow(abs(f),4.);
      if(kind>1.5&&kind<5.5)wash+=.29;
      // Untextured trim uses a white sample. Preserve its actual pigment
      // under the floodlights, especially iron doors and dark arch recesses.
      vec3 bounce=kind>=21. ? sampled*vColor.rgb : sampled;
      if(pane||kind>11.5&&kind<20.5)bounce=sampled*vColor.rgb*.3;
      if(calm>.5){
        // Ordinary streets have no floodlights: street lamps and shops warm the
        // lower floors, the rest of the wall is dark and its windows stand out.
        // Around Republic Square a little of the floodlight reaches the houses.
        bool shop=kind>11.5&&kind<20.5;
        if(!shop){
          // Under the lamps of today a red wall is brown, not orange.
          bounce=sampled*vColor.rgb;
          bounce=mix(bounce,vec3(dot(bounce,vec3(.3,.59,.11)))*vec3(.92,1.,1.25),.42);
        }
        wash=.018+.15*exp(-abs(wallHeight-2.9)*.33)+.28*wash*(1.-smoothstep(240.,480.,length(v)));
        diffuseColor.rgb*=1.-dusk*(shop?.2:.5);
      }else if(!pane){
        // The floodlights stand on Republic Square. A single model in another
        // street gets a weaker light, or it would glow among its neighbours, and
        // the light has the colour of its walls.
        float away=smoothstep(300.,620.,length(v));
        wash*=1.-.5*away;
        if(kind<21.)bounce=mix(bounce,sampled*vColor.rgb*1.2,away);
      }
      totalEmissiveRadiance+=dusk*bounce*vec3(1.72,1.17,.59)*wash;
   `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `if(wallTilt!=vec2(0.)){
          vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
          if(abs(dot(up,normal))<.7){
            vec3 right=normalize(cross(up,normal));
            normal=normalize(normal+right*wallTilt.x+up*wallTilt.y);
          }
        }`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\nif(wallGloss>0.)roughnessFactor=wallGloss;\nelse if(surfaceType==26.||surfaceType>=28.)roughnessFactor=.25;',
        )
  }
  return material
}
