import * as T from 'three'
import { std, textures } from './engine.js'
import { evening } from './squareShow.js'
import { treeActive, winter } from './season.js'
import { bindLamps, lightFieldGLSL } from './streetLighting.js'
import { bindCover, coverGLSL, groundLean, pavingGLSL, surfaceGLSL } from './groundCover.js'
import { openings } from './northStreet.js'
import { cutHoles } from './metroCuts.js'
import { courtOpening } from './matenadaranPlan.js'
import { east, south } from './streets.js'
import { frameSide } from './roadPlan.js'
import { shineWater } from './waterCover.js'

// The three materials of a street: the ground itself, the kerb stones and the
// paint. They share their light, their holes and their asphalt.

// Openings in the ground: the metro, the lake, the shops below the avenue and
// the cutting under the bridge. Kerbs and road paint leave the same holes.
// metro: names of the metro cuts in this tile, see cutsAt() in metroCuts.js.
export const holes = (metro) => `
      ${openings}
      ${metro ? cutHoles(metro) : ''}
      ${courtOpening}
      if(length(streetUV-vec2(-8080.71,2916.))<14.71)discard;
      vec2 bridge=streetUV-vec2(-5070.,711.);
      float along=dot(bridge,vec2(.591923,-.805994));
      if(abs(dot(bridge,vec2(.805994,.591923))-1.52)<9.22 && abs(along-1.)>18.46 && abs(along)<105.9)discard;
`
const oval = `
      vec2 local=streetUV-vec2(-6207.,3815.);
      vec2 plaza=vec2(dot(local,vec2(.708,.706)),dot(local,vec2(-.706,.708)));
`
// Lamp light on the ground after dark, on top of the light of the scene.
const glow = `
      if(dusk>0.){
        float span=abs(plaza.x-8.);
        float spill=exp(-abs(plaza.y+88.)*.12)*step(span,36.);
        float lamps=streetLight(streetUV);
        vec3 warm=vec3(.92,.65,.36)*lamps;
        totalEmissiveRadiance+=dusk*diffuseColor.rgb*(spill*vec3(.16,.18,.32)+warm*(.67+asphalt*.87)+vec3(.39,.348,.31)*asphalt);
      }
`
const place = '#include <begin_vertex>\n streetUV=(modelMatrix*vec4(position,1.)).xz;'
function common(s) {
  s.uniforms.dusk = evening
  s.uniforms.winter = winter
  bindCover(s, east, south)
  bindLamps(s)
}
const shared = coverGLSL + lightFieldGLSL + pavingGLSL + 'uniform float dusk, winter; varying vec2 streetUV;\n'

// The same surface draws the kerb stones and the ramp behind them. Which way
// the slabs run is only worked out for near tiles, see frames() in roadPlan.js.
export function groundMaterial(map, { x, z, span, designed, metro }) {
  const m = std(0xffffff, { map, roughness: 0.94 })
  const frame = new T.DataTexture(new Uint8Array(frameSide * frameSide * 4), frameSide, frameSide)
  m.addEventListener('dispose', () => frame.dispose())
  const uniforms = {
    treeActive,
    streetFrame: { value: frame },
    tileFrame: { value: new T.Vector3(x, z, 1 / span) },
    designed: { value: designed ? 1 : 0 },
  }
  frame.needsUpdate = true
  const lay = (way) => {
    frame.image.data.set(way)
    frame.needsUpdate = true
  }
  m.userData.street = { uniforms, metro, lay }
  m.userData.cut = holes(metro) // see firstSight.js
  m.customProgramCacheKey = () => 'ground' + metro
  m.onBeforeCompile = (s) => dressGround(s, uniforms, metro, false)
  return m
}
function dressGround(s, uniforms, metro, kerb) {
  common(s)
  Object.assign(s.uniforms, uniforms)
  for (const key of ['concrete_pavement_02', 'leafy_grass', 'grass_ground']) s.uniforms[key] = { value: textures[key] }
  s.vertexShader =
    'varying vec2 streetUV;\n' +
    (kerb ? 'attribute vec3 stone; varying vec3 stoneMark;\n' : '') +
    s.vertexShader.replace('#include <begin_vertex>', place + (kerb ? '\n stoneMark=stone;' : ''))
  s.fragmentShader =
    shared +
    `uniform float treeActive, designed; uniform vec3 tileFrame;
     uniform sampler2D streetFrame, concrete_pavement_02, leafy_grass, grass_ground;
     ${kerb ? 'varying vec3 stoneMark; uniform sampler2D streetMap;' : '#define NEAR_SLOPES'}\n` +
    s.fragmentShader.replace('void main() {', (kerb ? '' : smoothGLSL) + 'void main() {').replace(
      '#include <map_fragment>',
      `
      ${holes(metro)}
      ${kerb ? rampGLSL : 'vec3 base=smoothBase();'}
      ${surfaceGLSL}
      ${kerb ? kerbGLSL : ''}
      ${oval}
      if(winter>0.){
        // Parks collect the most snow. Keep road paint and the oval's mosaic legible.
        float snow=max((turfShare+yardShare*.86)*.91,pavedShare*smoothstep(.14,.36,base.r)*.46)*clamp(.66+.45*detail.r,.43,1.);
        vec3 ice=vec3(.72,.83,.96)*clamp(.67+.38*detail.g,.56,1.18);
        diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.96,.995,1.05),ice,snow);
        if(treeActive>0.){
          float radius=length(local);
          diffuseColor.rgb*=.47+.53*smoothstep(8.,11.,radius);
          totalEmissiveRadiance+=dusk*vec3(.64,.29,.065)*(1.-smoothstep(8.,19.,radius));
        }
      }
      float asphalt=.19*roadShare;
      ${glow}
    `,
    )
    .replace('#include <normal_fragment_maps>', groundLean.normal)
    .replace('#include <roughnessmap_fragment>', groundLean.roughness)
  if (!kerb) shineWater(s)
}
// Close to the eye one pixel of the canvas is as large as a hand. A soft curve
// through 16 pixels instead of 4 makes slanting borders straight.
// "nearSlope" says how fast the ground changes from one kind to the next, per
// metre. Measured across two pixels of the canvas, so that it does not flicker.
const smoothGLSL = `
 vec3 crisp, nearSlope;
 float farShare;
 vec3 kindsOf(vec3 c){
   float whole=c.r+c.g+c.b+.0001;
   return vec3(min(c.r,c.b)-c.g,c.g-max(c.r*1.2,c.b*1.1),c.b*1.06-c.r)/whole;
 }
 vec3 smoothBase(){
   vec3 plain=texture2D(map,vMapUv).rgb;
   crisp=plain;
   vec2 res=vec2(textureSize(map,0)), p=vMapUv*res;
   float far=smoothstep(.35,.9,max(length(dFdx(p)),length(dFdy(p))));
   farShare=far;
   nearSlope=vec3(0.);
   if(far>=1.)return plain;
   p-=.5;
   vec2 f=fract(p), i=p-f, g=1.-f;
   vec2 a=g*g*g/6., b=2./3.-.5*f*f*(2.-f), c=2./3.-.5*g*g*(2.-g), d=f*f*f/6.;
   vec2 lo=a+b, hi=c+d;
   vec2 u=(i-.5+b/lo)/res, v=(i+1.5+d/hi)/res;
   vec3 nw=textureLod(map,u,0.).rgb, ne=textureLod(map,vec2(v.x,u.y),0.).rgb,
     sw=textureLod(map,vec2(u.x,v.y),0.).rgb, se=textureLod(map,v,0.).rgb;
   vec3 upper=lo.x*nw+hi.x*ne, lower=lo.x*sw+hi.x*se;
   vec2 gap=(v-u)/tileFrame.z;
   vec3 across=(kindsOf(lo.y*ne+hi.y*se)-kindsOf(lo.y*nw+hi.y*sw))/gap.x, down=(kindsOf(lower)-kindsOf(upper))/gap.y;
   nearSlope=sqrt(across*across+down*down);
   return mix(lo.y*upper+hi.y*lower,plain,far);
 }
`
// Sawn stones of one metre, each with its own shade and a thin joint.
const kerbGLSL = `
      float block=max(fwidth(stoneMark.x),.002);
      if(stoneMark.y<.5){
        float end=fract(stoneMark.x);
        float seam=(1.-smoothstep(.003,.006+block,min(end,1.-end)))*min(1.,.012/block);
        vec4 luck=textureLod(groundNoise,vec2(floor(stoneMark.x)+.5,floor(stoneMark.z*977.)+.5)/256.,0.);
        vec4 grain=grit(gp);
        diffuseColor.rgb=vec3(1.01,1.,.975)*stoneMark.z*(.88+.24*luck.r)*(.86+.14*grain.r+.14*grain.b)*(1.-.55*seam);
      }
`
// The ramp behind the stone goes on with the ground that begins there.
const rampGLSL = `
      vec3 base=vec3(.3), crisp;
      if(stoneMark.y>.5){
        vec2 from=(stoneMark.xz-tileFrame.xy)*tileFrame.z;
        base=textureLod(streetMap,vec2(from.x,1.-from.y),0.).rgb;
      }
      crisp=base;
`
export function kerbMaterial(ground) {
  const { uniforms, metro } = ground.userData.street
  const m = std(0xffffff, { roughness: 0.9 })
  // A tile gets a sharper picture when the player comes near.
  const own = { ...uniforms, streetMap: { get value() { return ground.map } } }
  m.userData.cut = holes(metro)
  m.customProgramCacheKey = () => 'kerb' + metro
  m.onBeforeCompile = (s) => dressGround(s, own, metro, true)
  return m
}

// Something with the materials of the kerbs and of the paint that belong to this ground, to
// have their programs made early. They stay: a program goes away with its last material.
const kept = []
export function streetSamples(ground) {
  const { uniforms, metro } = ground.material.userData.street
  const things = [kerbMaterial({ userData: { street: { uniforms, metro } }, map: null }), paintMaterial(metro)].map((m) => new T.Mesh(new T.BufferGeometry(), m))
  kept.push(things)
  return things
}

// All flat shapes on a street, one material for the whole city. The number of
// the kind comes from kinds in roadPaint.js.
const paints = new Map()
export function paintMaterial(metro) {
  if (paints.has(metro)) return paints.get(metro)
  const m = std(0xffffff, { transparent: true, depthWrite: false, roughness: 0.88, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })
  m.customProgramCacheKey = () => 'road paint' + metro
  m.onBeforeCompile = (s) => {
    common(s)
    s.vertexShader =
      'varying vec2 streetUV; attribute vec4 mark; varying vec4 roadMark;\n' +
      s.vertexShader.replace('#include <begin_vertex>', place + '\n roadMark=mark;')
    s.fragmentShader =
      shared +
      'varying vec4 roadMark;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
      ${holes(metro)}
      vec2 gp=streetUV-coverFrame.xy;
      vec4 fine=texture2D(groundNoise,gp*.71);
      vec4 wide=texture2D(groundNoise,gp*.043);
      vec4 calm=texture2D(groundNoise,gp*.0061);
      float kind=floor(roadMark.z+.5), seed=roadMark.w;
      vec2 at=roadMark.xy;
      float px=max(length(vec2(dFdx(at.x),dFdy(at.x))),length(vec2(dFdx(at.y),dFdy(at.y))))+.0005;
      vec3 tint=vec3(0.);
      float share=1.;
      if(kind<3.5){
        // Tyres rub the paint away in spots and long smears.
        tint=kind<1.5?vec3(.70,.70,.675):kind<2.5?vec3(.62,.36,.05):vec3(.33,.070,.050);
        vec4 grain=grit(gp);
        tint*=.86+.10*fine.g+.10*grain.b;
        float rub=.42*grain.b+.25*fine.b+.25*grain.r+.9*(wide.g-.46)+.8*(calm.a-.5)+.12;
        share=.96-.72*seed*smoothstep(.42,.90,rub);
        // Paint lies on the stones and wears off their tops first.
        vec3 stones=matterAt(5.,gp,dFdx(gp),dFdy(gp),2.3);
        share*=1.-.55*smoothstep(1.05,1.9,stones.r)*(.35+.65*seed);
        tint*=mix(1.,stones.r,.28);
        lean=stones.gb*.5;
      }else if(kind<4.5){
        tint=asphaltColor(.082+.05*seed,gp,fine,wide,calm);
        lean=roadLean; gloss=roadGloss;
        share=.94;
      }else if(kind<5.5){
        float ragged=abs(at.y)+.7*(fine.g-.5)+.3*(fine.b-.5);
        share=.85*(1.-smoothstep(.55,.85,ragged));
        tint=vec3(.040,.040,.042);
      }else if(kind<6.5){
        // Round iron cover in its frame, set in a collar of mortar.
        float r=length(at);
        vec2 grid=abs(fract(at/.075+.5)-.5)*.075;
        float knob=smoothstep(.012,.012+px,max(grid.x,grid.y));
        vec3 iron=vec3(.105,.098,.092)*(.75+.5*fine.r);
        tint=mix(iron*1.25,iron*.62,knob);
        tint=mix(tint,vec3(.018),smoothstep(.292-px,.292,r)*(1.-smoothstep(.305,.305+px,r)));
        tint=mix(tint,iron*1.1,smoothstep(.305,.305+px,r));
        tint=mix(tint,asphaltColor(.17,gp,fine,wide,calm),smoothstep(.345,.345+px,r));
        share=1.-smoothstep(.40-px,.42,r+.03*(fine.g-.5));
      }else if(kind<7.5){
        float bar=abs(fract(at.x/.062)-.5)*.062;
        float slot=(1.-smoothstep(.014,.014+px,bar))*step(abs(at.y),.145)*step(abs(at.x),.275);
        tint=mix(vec3(.12,.105,.095)*(.8+.4*fine.r),vec3(.010),slot);
      }else if(kind<8.5){
        // Bare soil round a tree inside a low frame of stone.
        float inset=seed*.5-max(abs(at.x),abs(at.y));
        vec3 soil=vec3(.165,.128,.092)*(.55+.55*fine.b+.35*fine.r);
        float tuft=smoothstep(.56,.70,wide.g*.4+fine.g*.6);
        soil=mix(soil,vec3(.115,.150,.050)*(.6+.8*fine.r),tuft);
        tint=mix(vec3(.36,.35,.33)*(.82+.2*fine.r+.15*fine.b),soil,smoothstep(.085,.085+px,inset));
        tint*=1.-.45*smoothstep(.085-px,.09,inset)*(1.-smoothstep(.09,.15,inset));
      }else if(kind<9.5){
        float ring=max(abs(at.x),abs(at.y)), inset=seed*.5-ring;
        float slot=step(.018,abs(fract(ring/.07)-.5)*.07)*smoothstep(.03,.03+px,min(abs(at.x-at.y),abs(at.x+at.y)));
        vec3 iron=vec3(.090,.080,.074)*(.8+.4*fine.r);
        tint=mix(iron,vec3(.018,.015,.012),slot*step(.05,inset));
        tint=mix(vec3(.13,.10,.075)*(.6+.6*fine.b),tint,smoothstep(.20,.20+px,ring));
      }else if(kind<10.5){
        tint=vec3(.150,.134,.112);
        share=.58*(1.-smoothstep(.0,.34,at.y))*smoothstep(.12,.62,.5*wide.a+.5*fine.g);
      }else{
        float edge=.33-max(abs(at.x),abs(at.y));
        tint=mix(vec3(.020),vec3(.165,.155,.145)*(.75+.5*fine.r)*(.9+.2*step(.5,fract((at.x+at.y)/.05))),smoothstep(.012,.012+px,abs(edge-.025)));
        share=smoothstep(-px,0.,edge);
      }
      diffuseColor=vec4(tint,share);
      if(winter>0.)diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.96,.995,1.05),vec3(.62,.72,.84),kind>7.5&&kind<8.5?.7:0.);
      ${oval}
      float asphalt=.19;
      ${glow}
    `,
      )
      .replace('#include <normal_fragment_maps>', groundLean.normal)
      .replace('#include <roughnessmap_fragment>', groundLean.roughness)
  }
  paints.set(metro, m)
  return m
}
