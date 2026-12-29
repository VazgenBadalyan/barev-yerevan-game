import * as T from 'three'
import { mesh, paint, phone, std } from './engine.js'
import { handOver, smallNumbers } from './smallNumbers.js'
import { evening } from './squareShow.js'
import { winter } from './season.js'
import { groundNoise } from './groundNoise.js'
import { matter, matterGLSL } from './matter.js'
import { bindLamps, lightFieldGLSL } from './streetLighting.js'
import { draw, size } from './matenadaranOrnament.js'

// The one material of all the stone of the Matenadaran. Every corner knows where it lies
// on its own piece of stone in metres, so the joints are drawn by the shader and stay
// sharp at any distance. The pieces are set by matenadaranMason.js.
const looks = `
 uniform sampler2D groundNoise, ornament;
 uniform float dusk, winter;
 varying vec4 vCut; varying float vLamp; varying vec3 vPlace, vFace;
 vec2 lean=vec2(0.);
 float gloss=0.;
 vec4 luck(vec2 id){ return textureLod(groundNoise,(id+.5)/256.,0.); }
 float seam(vec2 f, vec2 dq, float wide){
   vec2 blur=max(dq,vec2(.0012));
   vec2 line=(1.-smoothstep(vec2(wide),vec2(wide*1.8)+blur,f))*min(vec2(1.),vec2(wide*2.6)/blur);
   return max(line.x,line.y);
 }
 // Courses of one height, every block as long as it came from the quarry.
 // x is the joint, y the shade of the block, z its hue, w how near the edge is.
 vec4 blocks(vec2 q, vec2 dq, float high, float wide){
   float row=floor(q.y/high);
   float x=q.x+luck(vec2(row,17.)).r*23.7, cell=floor(x/wide), f=x-cell*wide;
   float cut=wide*(.30+.40*luck(vec2(cell,row+31.)).g), part=step(cut,f);
   vec2 id=vec2(cell*2.+part,row);
   vec2 rim=vec2(part>.5?min(f-cut,wide-f):min(f,cut-f),min(q.y-row*high,(row+1.)*high-q.y));
   float near=clamp(1.5-1.6*max(dq.x*2./wide,dq.y/high),0.,1.);
   vec4 a=luck(id*vec2(1.,3.)+7.), b=luck(id.yx*vec2(5.,1.)+91.);
   return vec4(seam(rim,dq,.0032),(a.r-.5)*near,(b.r-.5)*near,min(rim.x,rim.y));
 }
 float band(float d, float half_, float e){ return 1.-smoothstep(half_-e,half_+e,abs(d)); }
 // The terrace: two rows of twelve squares, each with its diagonals and a frame of dark
 // stone in the middle. Returns how dark the band is.
 float terraceBands(vec2 q, float e){
   vec2 at=vec2(q.x,q.y-.9), cell=floor(at/4.2), c=at-(cell+.5)*4.2, a=abs(c);
   float dark=0.;
   if(at.y>0.&&at.y<8.4&&abs(at.x)<25.2){
     float far=max(a.x,a.y);
     dark=max(band(a.x-2.1,.13,e),band(a.y-2.1,.13,e));
     float diagonal=band(a.x-a.y,.15,e*1.4)-.75*band(a.x-a.y,.045,e*1.4);
     dark=max(dark,diagonal*smoothstep(.95-e,.95+e,far));
     dark=max(dark,band(far-.86,.11,e));
     dark=max(dark,.45*(1.-smoothstep(.75-e,.75+e,far)));
     dark=max(dark,1.-smoothstep(.24-e,.24+e,far));
   }
   dark=max(dark,max(band(q.y-9.42,.12,e)*step(abs(q.x),25.3),band(abs(q.x)-25.32,.12,e)*step(.8,q.y)*step(q.y,9.5)));
   // The square on the platform over the head of Mashtots, and the bands beside it.
   vec2 m=abs(q-vec2(-.55,12.4)); float far=max(m.x,m.y);
   dark=max(dark,max(band(far-.74,.13,e),1.-smoothstep(.17-e,.17+e,far)));
   return max(dark,band(abs(q.x)-4.05,.12,e)*step(9.9,q.y));
 }
 float courtBands(vec2 q, float e){
   vec2 at=vec2(q.x-1.2,q.y-20.6), g=abs(fract(at/4.6+.5)-.5)*4.6;
   float dark=band(g.x,.12,e)*.8;
   return max(dark,band(g.y,.12,e)*.8);
 }
`
const body = `
 int kind=int(floor(vCut.z+.5));
 float seed=vCut.w;
 vec2 q=vCut.xy, dq=vec2(length(vec2(dFdx(q.x),dFdy(q.x))),length(vec2(dFdx(q.y),dFdy(q.y))));
 vec2 gx=dFdx(q), gy=dFdy(q);
 float px=max(dq.x,dq.y), up=vFace.y;
 vec3 tint=diffuseColor.rgb, snowy=vec3(0.);
 vec4 wide=texture2D(groundNoise,q*.047), fine=texture2D(groundNoise,q*.61);
 float hold=1.;
 if(kind==2||kind==3){
   vec3 art=texture2D(ornament,q).rgb;
   if(kind==2)tint*=art*2.05; else tint=art;
   gloss=kind==3?.34:.02; hold=kind==3?0.:.4;
 }else if(kind==4){
   tint*=.93+.10*fine.b+.05*wide.a;
 }else if(kind==5){
   // Felt in lanes, a little of last year's dust.
   tint*=(.80+.34*fine.b)*(.86+.3*wide.g)*(1.-.28*seam(vec2(abs(fract(q.y/1.02)-.5)*1.02,1.),dq,.008));
 }else if(kind==6){
   gloss=.42; hold=.25;
 }else if(kind==12){
   tint*=(.6+.55*fine.b+.35*texture2D(groundNoise,q*2.3).r);
 }else{
   vec4 b=vec4(0.); float layer=3., size=1.35, dark=0.;
   if(kind==0){ b=blocks(q,dq,.39,1.25); layer=mix(3.,4.,step(.5,seed)); }
   else if(kind==1)b=blocks(vec2(q.x,q.y*.001+.1),vec2(dq.x,.0),.39,2.6);
   else if(kind==13)b=blocks(vec2(q.x,.1),vec2(dq.x,0.),.39,1.45);
   else if(kind==7)b=blocks(vec2(q.x,q.y*.001+floor(vPlace.y*7.)*.39+.1),vec2(dq.x,0.),.39,2.9);
   else if(kind==8){
     dark=terraceBands(q,.7*px+.002);
     vec2 m=vec2(q.x+25.2,q.y-.9)/4.2; vec2 way=abs(fract(m)-.5);
     // The slabs run to the middle of each square from all four sides.
     vec2 lie=way.x>way.y?q:q.yx; vec2 far=way.x>way.y?dq:dq.yx;
     b=blocks(lie,far,.17,1.5);
   }else if(kind==9)b=blocks(q.yx,dq.yx,.19,1.7);
   else if(kind==10){ dark=courtBands(q,.7*px+.002); b=blocks(q,dq,.42,1.7); }
   // Its own shade and hue, the joint, and the skin of the sawn stone.
   float vary=kind==0?.31:kind==8||kind==9?.30:.20;
   tint*=1.+b.y*vary;
   tint*=1.+b.z*vec3(.055,-.012,-.030)+max(0.,b.z-.25)*vec3(.09,.05,-.02);
   vec2 at=q+b.yz*11.;
   vec3 skin=matterAt(layer,at,gx,gy,size);
   float close=1.-smoothstep(.012,.05,px);
   tint*=mix(1.,skin.r,kind==0?.66:.52)*(.90+.10*fine.b+.10*wide.a);
   lean=skin.gb*(kind==0?(seed>.5?1.25:.75):.55)*close;
   if(kind==0){
     // The edges of a block are a little rounded, water has run down from the copings.
     tint*=1.-.10*(1.-smoothstep(.0,.030+px,b.w))*close;
     float run=texture2D(groundNoise,vec2(q.x*.21,q.y*.012+seed)).g;
     tint*=1.-.26*seed*smoothstep(.52,.80,run);
   }
   if(kind==13){
     // Rain has drawn long grey and pale streaks down the tall slabs.
     float a=texture2D(groundNoise,vec2(q.x*.17,q.y*.014)).g, c=texture2D(groundNoise,vec2(q.x*.31+.4,q.y*.02)).a, d=texture2D(groundNoise,vec2(q.x*.23+.2,q.y*.05)).a;
     tint*=mix(vec3(1.04,1.03,1.),vec3(.70,.75,.80),smoothstep(.42,.66,a));
     tint*=1.-.42*smoothstep(.60,.78,c)*(.5+d);
     tint*=1.+.35*smoothstep(.62,.80,d);
   }
   tint=mix(tint,tint*vec3(.43,.42,.43),dark);
   tint*=1.-.42*b.x;
   if(kind>7)gloss=.08+.05*b.y;
 }
`
const after = `
 // Snow lies on what is flat, and in thin lines on the ledges.
 if(winter>0.&&hold>0.){
   vec4 drift=texture2D(groundNoise,vPlace.xz*.13);
   float lies=smoothstep(.55,.92,up)*hold;
   float trod=kind==8||kind==9||kind==10||kind==7?.34+.5*smoothstep(.45,.62,drift.g):.93;
   tint=mix(tint,vec3(.74,.84,.96)*(.80+.25*fine.g),lies*trod);
   tint=mix(tint,vec3(.70,.79,.90),.22*hold*(1.-lies)*smoothstep(.62,.86,fine.r)*step(-.2,up)*step(float(kind),1.5));
 }
 diffuseColor.rgb=tint;
 if(dusk>0.){
   vec3 flood=vec3(1.,.83,.62)*vLamp;
   float street=streetLight(vPlace.xz);
   totalEmissiveRadiance+=dusk*tint*(flood+vec3(.92,.65,.36)*street*.62*clamp(.35+up,.2,1.));
   if(kind==3)totalEmissiveRadiance+=dusk*vec3(.30,.20,.08)*smoothstep(.10,.32,tint.b-tint.r)*vLamp;
 }
`
let made
function material() {
  if (made) return made
  made = std(0xffffff, { vertexColors: true, roughness: 0.9 })
  made.customProgramCacheKey = () => 'matenadaran'
  made.onBeforeCompile = (s) => {
    s.uniforms.dusk = evening
    s.uniforms.winter = winter
    s.uniforms.groundNoise = { value: groundNoise() }
    s.uniforms.matter = { value: matter }
    s.uniforms.ornament = { value: paint(size, size, draw) }
    bindLamps(s)
    s.vertexShader = 'attribute vec4 cut; attribute float lamp; varying vec4 vCut; varying float vLamp; varying vec3 vPlace, vFace;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCut=cut; vLamp=lamp; vPlace=(modelMatrix*vec4(position,1.)).xyz; vFace=mat3(modelMatrix)*objectNormal;')
    s.fragmentShader = matterGLSL + lightFieldGLSL + looks + s.fragmentShader
      .replace('#include <map_fragment>', '')
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + body + after)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor-=gloss;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if(lean!=vec2(0.)){
          vec3 along=normalize(abs(vFace.y)>.7?vec3(1.,0.,0.):cross(vec3(0.,1.,0.),vFace)), rise=cross(normalize(vFace),along);
          normal=normalize(normal+(viewMatrix*vec4(along*lean.x+rise*lean.y,0.)).xyz);
        }`)
  }
  return made
}

// The pieces of a mason as one mesh in the scene.
export function lay(work, name, shadow = true) {
  const g = new T.BufferGeometry()
  for (const [key, size] of [['position', 3], ['normal', 3], ['color', 3], ['cut', 4], ['lamp', 1]]) g.setAttribute(key, new T.Float32BufferAttribute(work[key], size))
  g.setIndex(work.index)
  if (phone) handOver(smallNumbers(g))
  const m = mesh(g, material(), 0, 0, 0, shadow)
  m.name = name
  return m
}
