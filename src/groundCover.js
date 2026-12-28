import * as T from 'three'
import { groundCracks, groundNoise } from './groundNoise.js'
import { matter, matterGLSL } from './matter.js'
import { vegetationGrid, vegetationExtent } from './vegetation.js'
import { hillGLSL } from './hillCover.js'
import { bindWater, waterGLSL } from './waterCover.js'
import { bindLand, landGLSL, openGroundGLSL } from './openLandGround.js'
import { openSurface } from './openLandMap.js'

const { width, height, spacing } = vegetationExtent
// All pavement tiles and the distant hill mesh share one single-channel
// sampler. No new draw calls or per-frame raster work.
const cover = new T.DataTexture(vegetationGrid, width, height, T.RedFormat)
cover.magFilter = cover.minFilter = T.LinearFilter
cover.needsUpdate = true
export function bindCover(shader, east, south) {
  shader.uniforms.vegetation = { value: cover }
  shader.uniforms.groundNoise = { value: groundNoise() }
  shader.uniforms.groundCracks = { value: groundCracks() }
  shader.uniforms.matter = { value: matter }
  bindWater(shader)
  bindLand(shader)
  shader.uniforms.coverFrame = {
    value: new T.Vector4(east, south, 1 / (width * spacing), 1 / (height * spacing)),
  }
}
export const coverGLSL = `
 uniform sampler2D vegetation, groundNoise, groundCracks;
 uniform vec4 coverFrame;
 float summerIndex(vec2 p){
   return .75*texture2D(vegetation,.5+(p-coverFrame.xy)*coverFrame.zw).r;
 }
` + landGLSL

// The colours on the canvas of a tile say what lies there. The shader cuts a
// sharp border where one kind changes into the next, however coarse the canvas.
//   green            open land and gardens, the shade tells which
//   blue grey        asphalt, darker for the road, lighter for a footway
//   '#94788f' mauve  the ground of a yard
//   deep blue        water, see waterCover.js
//   anything else    paving in that colour, almost white is paint
export const keys = {
  road: '#686b72',
  lane: '#73757a',
  footway: '#7d8289',
  yard: '#94788f',
  // Dug beds of a garden, in the family of the yard colour: bare earth and a row of plants.
  soil: '#a56f88',
  crop: '#7c5366',
  basalt: '#96928a',
  wave: '#93918d',
  concrete: '#a8a093',
  tuff: '#a59890',
  // Grass that is watered, also where the satellite sees only a street.
  lawn: '#5a9c84',
}

// Functions that kerbs, road paint and the ground use together.
// The asphalt alone is also laid on the decks of the bridges, see deckRoad.js.
export const asphaltGLSL = matterGLSL + `
 const vec3 asphaltTint=vec3(.985,1.,1.005);
 // Which way the asphalt leans here, east and south, and how much it shines. The sun
 // and the sky pick out the single stones with it, see groundLean.
 vec2 roadLean=vec2(0.);
 float roadGloss=0.;
 // Stones of a centimetre and sand, the same for the road and its patches.
 // The small picture repeats, the clouds of three sizes hide that.
 vec4 grit(vec2 p){ return texture2D(groundNoise,vec2(.8*p.x-.6*p.y,.6*p.x+.8*p.y)*2.3); }
 // The photograph lies on the road twice, straight and close, turned and large. The
 // two never fall in step, so one does not see where it begins again.
 vec3 asphaltColor(float tone, vec2 p, vec4 fine, vec4 wide, vec4 calm){
   mat2 turned=mat2(.8,.6,-.6,.8);
   vec2 dx=dFdx(p), dy=dFdy(p);
   // The stones are drawn larger than life: at their true size they are mere noise to
   // somebody who walks. And a little sharper than the card would choose by itself.
   vec3 stones=matterAt(5.,p,dx*.8,dy*.8,5.2), broad=matterAt(5.,turned*p,turned*dx,turned*dy,9.1);
   float worn=.5*wide.g+.5*calm.a;
   float age=1.+.30*(calm.g-.46)+.30*(wide.a-.53)+.12*(wide.g-.46)+.06*(fine.g-.46);
   roadLean=stones.gb*(.30-.12*worn);
   roadGloss=.14+.16*smoothstep(.45,.75,worn);
   // Dark tar, and pale stones in it, some a little brown and some a little blue.
   // The picture holds 0.55 of the contrast, see tools/matter.mjs.
   float body=max(.12,1.+(stones.r-1.)/.55), chip=smoothstep(1.2,2.,body);
   vec3 hue=mix(vec3(1.22,1.06,.84),vec3(1.,1.07,1.18),smoothstep(.35,.65,fine.r));
   return asphaltTint*mix(vec3(1.),hue,chip)*(.54*tone*age*body*mix(1.,broad.r,.38));
 }
 // How dark the cracks are here, 0 to 1. "old" says how many there are, px is
 // the size of a pixel in metres. Few places show the net of small ones.
 float crackShare(vec2 p, float old, float px, vec4 wide, vec4 calm){
   // The picture is 14 m wide. Laid side by side, the same bundle of cracks came back in
   // every yard. Pieces of ten metres are turned and moved by chance, some have none.
   vec2 piece=floor(p/9.7), q=p-piece*9.7;
   vec4 luck=fract(sin(dot(piece,vec2(12.9898,78.233))+vec4(0.,1.7,3.1,4.9))*43758.5453);
   vec2 rim=min(q,9.7-q);
   float open=smoothstep(.05,.9,min(rim.x,rim.y));
   vec2 turn=vec2(cos(luck.z*6.2832),sin(luck.z*6.2832));
   vec4 way=textureLod(groundCracks,vec2(turn.x*q.x-turn.y*q.y,turn.y*q.x+turn.x*q.y)/14.+luck.xy,max(0.,log2(px*36.6)));
   // Halfway between two cracks the way turns round. There its length says no.
   vec2 far=vec2(max(length(way.rg-.502)*.4,way.b*.2-.018),way.a*.2);
   // A crack begins and ends softly: it closes where the road is still good.
   float some=smoothstep(.70-.34*old,.92-.34*old,.40*calm.a+.60*wide.a);
   float net=smoothstep(.86-.20*old,1.-.20*old,.35*calm.g+.65*wide.g)*.5;
   vec2 thin=vec2(.010,.007);
   vec2 line=(1.-smoothstep(thin*.5,thin*1.4+px,far))*min(vec2(1.),thin*1.5/px);
   return open*max(line.x*some*step(.3,luck.w),line.y*net);
 }
`
// The lean of the surface and its shine go into the light of the scene. "lean" and
// "gloss" are the shares of all kinds of ground together.
export const groundLean = {
  normal: `
#include <normal_fragment_maps>
 if(lean!=vec2(0.))normal=normalize(normal+(viewMatrix*vec4(lean.x,0.,lean.y,0.)).xyz);
`,
  roughness: '#include <roughnessmap_fragment>\nroughnessFactor-=gloss;',
}
export const pavingGLSL = 'vec2 lean=vec2(0.); float gloss=0.;\n' + hillGLSL + waterGLSL + openGroundGLSL + asphaltGLSL + `
 // Slabs: x is the joint, y and z are chance numbers of one slab.
 vec3 slabs(vec2 q, vec2 dq, vec2 cell, float shift){
   float row=floor(q.y/cell.y);
   q.x+=shift*cell.x*mod(row,2.);
   vec2 id=vec2(floor(q.x/cell.x),row);
   vec2 f=fract(q/cell);
   f=min(f,1.-f)*cell;
   vec2 blur=max(dq,vec2(.0015));
   vec2 seam=(1.-smoothstep(vec2(.0022),vec2(.0045)+blur,f))*min(vec2(1.),.0075/blur);
   vec4 chance=textureLod(groundNoise,(id+.5)/256.,0.);
   float near=clamp(1.4-1.6*max(dq.x/cell.x,dq.y/cell.y),0.,1.);
   return vec3(max(seam.x,seam.y),(chance.r-.5)*near,(textureLod(groundNoise,(id.yx+71.5)/256.,0.).r-.5)*near);
 }
 // How fast a value changes per metre, seen from far away.
 float steepness(float value, vec2 gx, vec2 gy){
   vec2 slope=dFdx(value)*vec2(gy.y,-gy.x)+dFdy(value)*vec2(-gx.y,gx.x);
   return length(slope)/(abs(gx.x*gy.y-gx.y*gy.x)+1e-9);
 }
 // Grey concrete stones with a zigzag edge that lock into each other.
 vec3 wavePavers(vec2 q, vec2 dq){
   q.y+=.055*abs(fract(q.x/.11)-.5);
   return slabs(q,dq,vec2(.22,.11),.5);
 }
`

// "base" is the colour of the canvas, "crisp" the same without the soft curve
// of smoothBase(). Leaves the shares of each kind in
// roadShare, turfShare and pavedShare for snow and lamp light.
export const surfaceGLSL = `
 vec2 gp=streetUV-coverFrame.xy;
 vec2 gx=dFdx(gp), gy=dFdy(gp);
 vec4 fine=texture2D(groundNoise,gp*.71);
 vec4 wide=texture2D(groundNoise,gp*.043);
 vec4 calm=texture2D(groundNoise,gp*.0061);
 float whole=base.r+base.g+base.b+.0001;
 float mauve=(min(base.r,base.b)-base.g)/whole;
 float green=(base.g-max(base.r*1.2,base.b*1.1))/whole;
 float cool=(base.b*1.06-base.r)/whole;
 float mauveEdge=max(fwidth(mauve)*.75,.0005), greenEdge=max(fwidth(green)*.75,.0005), coolEdge=max(fwidth(cool)*.75,.0005);
 // How far away the next kind of ground is, for the border stone.
 #ifdef NEAR_SLOPES
 vec3 steep=mix(nearSlope,vec3(steepness(mauve,gx,gy),steepness(green,gx,gy),steepness(cool,gx,gy)),farShare);
 vec3 metres=(vec3(.045,.03,.014)-vec3(mauve,green,cool))/(steep+1e-6);
 float rim=min(metres.x,min(metres.y,metres.z));
 #else
 float rim=9.;
 #endif
 float yardShare=smoothstep(-mauveEdge,mauveEdge,mauve-.045);
 float turfShare=smoothstep(-greenEdge,greenEdge,green-.03)*(1.-yardShare);
 float neutral=1.-smoothstep(.10,.16,abs(base.b-base.r)/max(base.b,.001)-.16);
 float roadShare=smoothstep(-coolEdge,coolEdge,cool-.014)*neutral*(1.-yardShare)*(1.-turfShare);
 waterShare=smoothstep(.29,.36,(min(base.g,base.b)-base.r)/whole);
 yardShare*=1.-waterShare; turfShare*=1.-waterShare; roadShare*=1.-waterShare;
 float pavedShare=(1.-yardShare)*(1.-turfShare)*(1.-roadShare)*(1.-waterShare);
 // Halfway from the green of open land to the mauve of a yard the colour is grey, but
 // no stone lies there. All paving is lighter than that or more brown.
 // Neither does it between paving and asphalt, but that grey has more blue and green to
 // its red: without this a line of weeds ran along every border without a kerb stone.
 float weedy=max(smoothstep(1.81,1.77,(base.g+base.b)/max(base.r,.001)),step(base.r,base.g));
 float between=pavedShare*smoothstep(.80,.75,whole)*smoothstep(.392,.382,base.r/whole)*weedy;
 // The shade along the walls makes paving as dark, but there the next kind of ground is
 // farther away. Without this the slabs ended a metre before every house.
 #ifdef NEAR_SLOPES
 float dot1=max(length(gx),length(gy));
 between*=smoothstep(.36+2.*dot1,.16+dot1,rim);
 #endif
 yardShare+=between; pavedShare-=between;

 // Direction of the nearest street, so that slabs run along its kerb.
 vec4 way=texture2D(streetFrame,(streetUV-tileFrame.xy)*tileFrame.z);
 float turn=(way.r*255.*256.+way.g*255.)/65535.*3.14159265;
 vec2 ahead=vec2(cos(turn),sin(turn)), aside=vec2(-ahead.y,ahead.x);
 vec2 lay=vec2(dot(gp,ahead),dot(gp,aside)-way.b*1.2);
 vec2 spread=vec2(abs(dot(gx,ahead))+abs(dot(gy,ahead)),abs(dot(gx,aside))+abs(dot(gy,aside)));

 vec3 detail=vec3(.62+.5*fine.b);
 vec3 surface=vec3(0.);
 lean=vec2(0.); gloss=0.;
 if(roadShare>0.){
   float tone=dot(base,vec3(.3,.4,.3));
   // Footways of asphalt are lighter and were mended piece by piece.
   float foot=smoothstep(.197,.214,tone);
   vec2 piece=vec2(7.3,2.6);
   vec2 at=lay/piece;
   vec4 luck=textureLod(groundNoise,(floor(at)+.5)/256.,0.);
   tone*=1.+foot*(step(.66,luck.r)*(.5-luck.g)*.42);
   float px=max(length(gx),length(gy));
   float old=foot>.5?.28:smoothstep(.112,.182,tone);
   vec3 asphaltTone=asphaltColor(tone,gp,fine,wide,calm);
   if(px<.05)asphaltTone*=1.-.55*crackShare(gp+foot*vec2(5.3,2.7),old,px,wide,calm);
   surface+=roadShare*asphaltTone;
   lean+=roadShare*roadLean; gloss+=roadShare*roadGloss;
 }
 if(pavedShare>0.){
   vec3 plain=vec3(base.r,clamp(base.g,min(base.r,base.b),(base.r+base.b)*.53),base.b);
   float bright=smoothstep(.60,.70,min(plain.r,plain.g));
   vec3 stone;
   // Footways and pedestrian streets (keys.concrete, .100) stay slabs here too.
   if(designed>.5&&plain.r-plain.b>.102){
     stone=vec3(crisp.r,max(crisp.g,min(crisp.r,crisp.b)),crisp.b)*clamp(texture2D(concrete_pavement_02,streetUV*.30).rgb*2.72,vec3(.32),vec3(2.1));
   }else{
     float pink=step(1.18,plain.r/plain.g);
     float grey=step(plain.r-plain.b,.062);
     vec3 slab=pink>.5 ? slabs(lay,spread,vec2(.90,.60),.5)
       : plain.r-plain.b<.037 ? wavePavers(lay,spread)
       : grey>.5 ? slabs(lay,spread,vec2(.60,.30),.5)
       : slabs(lay,spread,vec2(.30,.30),0.);
     vec3 tint=pink>.5 ? vec3(1.+slab.z*.10,1.-slab.z*.05,1.-slab.z*.08) : vec3(1.+slab.z*.035,1.,1.-slab.z*.03);
     stone=plain*tint*(1.+slab.y*.19)*(1.-.34*slab.x);
     // The skin of the stone: tuff for red slabs, sawn basalt or concrete for the others.
     // Every slab was cut from another place.
     vec2 at=gp+vec2(slab.y,slab.z)*9.;
     vec3 skin=matterAt(pink>.5?0.:3.,at,gx,gy,pink>.5?1.3:1.7);
     vec4 grain=grit(gp);
     stone*=.82*mix(1.,skin.r,pink>.5?.55:.62)*(.94+.12*grain.b)*(.86+.20*wide.a+.16*calm.g);
     lean+=pavedShare*.7*skin.gb;
     gloss+=pavedShare*.12;
     // A narrow border stone where the paving ends.
     float pixel=max(length(gx),length(gy));
     float edging=(1.-smoothstep(.13-.5*pixel,.13+.5*pixel,rim))*min(1.,.13/pixel);
     stone=mix(stone,vec3(.285,.28,.268)*(.86+.2*grain.b),edging*(1.-bright)*.9);
   }
   vec3 paint=vec3(.72,.71,.67)*(.88+.2*fine.g);
   surface+=pavedShare*mix(stone,paint,bright);
 }
 if(turfShare+yardShare>0.){
   float marker=base.b/max(base.r,.001);
   float park=smoothstep(.74,1.10,marker)*turfShare;
   float campus=(1.-smoothstep(.26,.35,marker))*turfShare;
   // Dry fields flanking Ayas have little vegetation but no pavement.
   float field=smoothstep(2.4,3.4,marker)*turfShare;
   float tended=smoothstep(1.65,1.95,marker)*(1.-smoothstep(2.5,2.9,marker))*turfShare;
   float ndvi=mix(summerIndex(streetUV),.50,tended*.8);
   vec3 blades=textureGrad(leafy_grass,streetUV*.156,dFdx(streetUV)*.156,dFdy(streetUV)*.156).rgb;
   vec3 dust=textureGrad(grass_ground,streetUV*.111,dFdx(streetUV)*.111,dFdy(streetUV)*.111).rgb;
   // Seen from a hill every picture of grass would repeat in stripes. There only
   // large uneven patches are left, from two noises that never fall in step.
   float afar=.94*smoothstep(.010,.055,max(length(gx),length(gy)));
   vec2 askew=vec2(.82*gp.x-.57*gp.y,.57*gp.x+.82*gp.y);
   float uneven=.55*texture2D(groundNoise,askew*.087).g+.45*texture2D(groundNoise,vec2(askew.y,-askew.x)*.029+.3).a;
   dust=mix(dust,vec3(.178,.139,.077)*(.62+.8*uneven),afar);
   float shadeOf=clamp(whole/.56,.45,1.);
   float patchy=(wide.g-.46)*.20+(fine.g-.46)*.10+(dust.g-dust.r)*1.6;
   float value=ndvi+patchy+.075*park-.10*campus-.05*yardShare+.10*field-.045*turfShare*(1.-park)*(1.-field);
   // Ground that nobody planted: trodden earth, stones, old asphalt.
   float bare=.9+.2*calm.g;
   vec4 sand=grit(gp);
   vec3 earth=vec3(.254,.234,.190)*bare*(.72+.14*fine.b+.20*sand.b+.12*sand.r+(wide.a-.5)*.22);
   vec3 gravel=vec3(.272,.254,.224)*bare*(.62+.22*fine.b+.32*sand.b+.14*sand.r);
   vec3 ground=mix(earth,gravel,smoothstep(.30,.80,wide.a+(fine.g-.5)*.24));
   // Most yards were paved once. The old asphalt crumbles at its edges.
   vec3 looks=normalize(inverseTransformDirection(normalize(vNormal),viewMatrix));
   float hill=smoothstep(.998,.985,looks.y);
   float hard=(1.-hill)*smoothstep(.445,.480,calm.a+(wide.g-.46)*.42+(fine.g-.5)*.05+(fine.b-.5)*.03)*yardShare;
   if(hard>0.){
     float px=max(length(gx),length(gy));
     vec3 worn=asphaltColor(.192+.03*calm.g,gp,fine,wide,calm);
     if(px<.05)worn*=1.-.36*crackShare(gp,.8,px,wide,calm);
     ground=mix(ground,worn,hard);
     lean+=hard*(turfShare+yardShare)*roadLean;
   }
   // Only parks are watered. Everywhere else the summer leaves olive and gold.
   float thirsty=turfShare*(1.-park)*(1.-field)*(1.-tended);
   // Flat land without any use: weeds and stalks in patches, and the paths that
   // people tread across it. The paths are the long cracks, ten times as large.
   float idle=thirsty*(1.-campus)*(1.-hill), trail=0.;
   if(idle>0.){
     mat2 askance=mat2(.0062,.0024,-.0024,.0062);
     float away=textureGrad(groundCracks,askance*gp,askance*gx,askance*gy).b*2.14;
     trail=idle*smoothstep(.36,.50,calm.a)*(1.-smoothstep(.30,1.05,away+(fine.g-.5)*.3));
     ground*=1.+.20*trail;
     value+=idle*(.045+.20*(wide.a-.5)+.16*(calm.a-.5));
   }
   // Dry stalks first, then green grass, both in tufts.
   float dry=smoothstep(.17,.30,value+hill*(.12+.05*yardShare))*(1.-hard)*(1.-.9*trail);
   float lush=smoothstep(.285,.43,value)*(1.-hard)*(1.-trail);
   vec3 straw=vec3(.262,.228,.118)*clamp(dust*vec3(5.6,7.2,13.),.5,1.6);
   vec3 meadow=mix(vec3(.205,.212,.082),vec3(.108,.162,.056),smoothstep(.34,.62,ndvi));
   float grown=ndvi+(wide.g-.46)*.30+(calm.g-.46)*.24;
   meadow=mix(meadow,mix(vec3(.232,.208,.096),vec3(.122,.134,.052),smoothstep(.34,.70,grown)),.86*thirsty);
   vec3 turf=meadow*mix(clamp(blades*vec3(2.95,4.02,7.83),.42,1.75),vec3(.44+1.18*uneven+.34*(fine.g-.46)),afar);
   vec3 cover=shadeOf*mix(mix(ground,straw,dry),turf,lush);
   // Land that nobody planted or paved for the city, see openLandGround.js.
   float open_=(yardShare+thirsty)/(turfShare+yardShare);
   if(open_>0.){
     float px=max(length(gx),length(gy)), paved, tone;
     vec3 land=openGround(gp,ndvi,landAt(streetUV),fine,wide,calm,sand,vec2(blades.g*4.02,dust.g*7.2),px,hill,paved,tone);
     if(paved>0.){
       vec3 worn=asphaltColor(tone,gp,fine,wide,calm);
       if(px<.05)worn*=1.-.36*crackShare(gp,.8,px,wide,calm);
       land=mix(land,worn,paved);
     }
     // Halfway from the yard of a house to open land the colour is as brown as soil, but not
     // as mauve: without this a thin brown bed wound round every house.
     float dug=smoothstep(.080,.110,(base.r-base.b)/whole)*smoothstep(.030,.060,mauve)*yardShare;
     if(dug>0.)land=mix(land,dugGround(smoothstep(.70,.48,whole),ndvi,fine,wide,sand,vec2(blades.g*4.02,dust.g*7.2),px),dug);
     cover=mix(cover,shadeOf*land,open_);
   }
   // Slopes that nobody planted: stones, dry grass, and basalt where it is steep.
   float slope=smoothstep(.985,.93,looks.y)*(1.-tended);
   if(slope>0.){
     float rock;
     float high=cameraPosition.y-dot(viewMatrix[1].xyz,vViewPosition);
     vec3 wild=wildGround(gp,high,looks,ndvi,wide,calm,max(length(gx),length(gy)),rock);
     cover=mix(cover,wild,slope);
   }
   surface+=(turfShare+yardShare)*cover;
 }
 if(waterShare>0.)surface+=waterShare*waterColor(gp,1.-clamp(base.r/.0205,0.,1.),smoothstep(.275,.300,base.b),max(length(gx),length(gy)));
 diffuseColor.rgb=surface;
`

// Car parks have the asphalt of their lanes, or the lanes would show as stripes.
// Building sites and waste land are bare ground, not paving.
const colors = { lot: keys.lane, asphalt: keys.lane, walk: '#a5a199', court: '#958276', gravel: keys.yard, campus: '#4e9423' }
export function paintSurfaces(c, items, campus) {
  c.save()
  for (const f of items) {
    if (f.type !== 'surface' || (f.kind === 'campus') !== campus || (f.kind === 'walk' && openSurface(f))) continue
    c.beginPath()
    for (const ring of f.rings) {
      c.moveTo(ring[0].x, ring[0].z)
      for (let j = 1; j < ring.length; j++) c.lineTo(ring[j].x, ring[j].z)
      c.closePath()
    }
    c.fillStyle = colors[f.kind]
    c.fill('evenodd')
    if (f.kind === 'court') {
      c.lineWidth = 0.24
      c.strokeStyle = '#d7c9ac'
      c.stroke()
    }
  }
  c.restore()
}
