import * as T from 'three'
import { mesh, std } from './engine.js'
import { groundNoise } from './groundNoise.js'
import { matter, matterGLSL } from './matter.js'
import { evening } from './squareShow.js'
import { winter } from './season.js'
import { bindLamps, lightFieldGLSL } from './streetLighting.js'

// How the stones of sighthillsSlabs.js look. One program for all sights.
const glsl = matterGLSL + `
 vec2 slabLean=vec2(0.);
 varying vec4 slabAt; varying vec2 slabOver; varying float slabUp;
 uniform sampler2D groundNoise; uniform float dusk, winter;
 float slabHash(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
 // Which piece of a lane, and how far its nearest end is.
 vec2 slabPiece(float t, float lane, float size, float play){
   float s=t/size+slabHash(vec2(lane,7.))*5., k=floor(s);
   float a=k+play*(slabHash(vec2(lane,k))-.5), b=k+1.+play*(slabHash(vec2(lane,k+1.))-.5);
   if(s<a){ b=a; k-=1.; a=k+play*(slabHash(vec2(lane,k))-.5); }
   else if(s>b){ a=b; k+=1.; b=k+1.+play*(slabHash(vec2(lane,k+1.))-.5); }
   return vec2(k,min(s-a,b-s)*size);
 }
`
const colour = `
 #include <color_fragment>
 {
   vec2 p=slabAt.xy;
   float way=floor(slabAt.z+.01), px=max(length(dFdx(p)),length(dFdy(p)));
   vec2 id=vec2(0.); float gap=9., seam=.008, play=.10, hue=.05, small=1., mark=.52;
   if(way<.5){
     vec2 m=floor(p/2.), f=fract(p/2.)*2.;
     bvec2 band=lessThan(f,vec2(.3));
     if(band.x||band.y){
       float t=band.x?f.y:f.x;
       vec2 h=step(1.,vec2(t));
       id=vec2(m.x*7.+(band.x?1.:3.),m.y*5.+(band.y?2.:4.))+h*31.;
       gap=band.x&&band.y?min(min(f.x,.3-f.x),min(f.y,.3-f.y)):(band.x?min(f.x,.3-f.x):min(f.y,.3-f.y));
       play=.07; small=.3;
     }else{
       vec2 q=f-.3;
       vec2 cut=vec2(slabHash(m)>.4?.85:.57,slabHash(m+9.)>.4?.85:1.13);
       vec2 s=step(cut,q);
       id=m*13.+s*vec2(3.,5.)+101.;
       vec2 e=min(min(q,1.7-q),abs(q-cut));
       gap=min(e.x,e.y); play=.15; hue=.035; small=.8;
     }
   }else if(way<1.5){
     float lane=floor(p.x/.92), f=fract(p.x/.92)*.92;
     vec2 k=slabPiece(p.y,lane,1.12,.62);
     id=vec2(lane,k.x); gap=min(min(f,.92-f),k.y); play=.15; hue=.045; small=.9;
   }else if(way<2.5){
     float lane=floor(p.x/1.13), f=fract(p.x/1.13)*1.13;
     vec2 k=slabPiece(p.y,lane,.86,.5);
     id=vec2(lane,k.x); gap=min(min(f,1.13-f),k.y); play=.12; hue=.045; small=.9; seam=.011;
   }else if(way<3.5){
     float row=floor(p.y/.52), f=fract(p.y/.52)*.52;
     vec2 k=slabPiece(p.x,row,.98,.5);
     id=vec2(k.x,row); gap=min(min(f,.52-f),k.y); play=.17; hue=.10; small=.52; seam=.007; mark=.62;
     // Now and then a block of paler, warmer tuff.
     if(slabHash(id+3.)>.86) diffuseColor.rgb*=vec3(1.24,1.13,1.02);
   }else if(way<4.5){
     float row=floor(p.y/.98), f=fract(p.y/.98)*.98;
     vec2 k=slabPiece(p.x,row,1.5,.3);
     id=vec2(k.x,row); gap=min(min(f,.98-f),k.y); play=.055; hue=.03; seam=.012; mark=1.24;
   }else if(way<5.5){
     id=floor(p/3.); play=.03; hue=.01; small=3.;
   }else if(way<6.5){
     float r=length(p), row=floor(r/.88), f=fract(r/.88)*.88, n=max(6.,floor(row*5.));
     float a=(atan(p.y,p.x)/6.2831853+.5)*n+.5*mod(row,2.);
     id=vec2(floor(a),row); gap=min(min(f,.88-f),min(fract(a),1.-fract(a))*r*6.2831853/n); play=.09; hue=.02;
   }else{
     vec2 g=p/.62, c=floor(g); float one=9., two=9.;
     for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
       vec2 k=c+vec2(i,j); float d=length(k+.5+.62*(vec2(slabHash(k),slabHash(k+5.))-.5)-g);
       if(d<one){ two=one; one=d; id=k; } else if(d<two) two=d;
     }
     gap=(two-one)*.31; seam=.016; play=.10; hue=.03; small=.6; mark=.78;
     float pick=slabHash(id+11.);
     diffuseColor.rgb*=mix(vec3(1.),pick<.3?vec3(1.12,.86,.76):pick<.55?vec3(.84,.92,.98):pick<.75?vec3(1.10,1.,.80):vec3(1.),1.-smoothstep(.2,1.4,px));
   }
   float clear=1.-smoothstep(.22,1.1,px/small), one=slabHash(id), two=slabHash(id.yx+17.);
   vec4 wide=texture2D(groundNoise,p*.043+.17*one), fine=texture2D(groundNoise,p*.83), dust=texture2D(groundNoise,p*3.1);
   diffuseColor.rgb*=1.+clear*2.*play*(one-.5);
   diffuseColor.rgb*=mix(vec3(1.),mix(vec3(1.+hue,1.,1.-hue),vec3(1.-hue,1.,1.+hue),two),clear);
   diffuseColor.rgb*=1.+.13*(wide.g-.46)+.10*(wide.a-.5)*step(slabUp,.5);
   diffuseColor.rgb*=mix(1.,.90+.14*fine.r+.07*dust.b,1.-smoothstep(.02,.4,px));
   // The skin of the stone. Every slab was cut from another place.
   vec2 cut=p+vec2(one,two)*7., gx=dFdx(p), gy=dFdy(p);
   vec3 skin=way>2.5&&way<3.5?matterAt(0.,cut,gx,gy,1.2):matterAt(3.,cut,gx,gy,1.5);
   diffuseColor.rgb*=mix(1.,skin.r,.75);
   slabLean=skin.gb*.7*step(.5,slabUp);
   float line=(1.-smoothstep(seam*.5,seam*.5+max(px,.003),gap))*min(1.,seam*1.3/max(px,.001));
   diffuseColor.rgb*=mix(1.,mark,line);
   // Feet, rain and dust: walls are darker at the foot and under the top edge.
   if(slabUp>.6) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.78,.88),winter*.82*smoothstep(.30,.62,wide.a+.35*fine.r));
 }`
const light = `
 #include <emissivemap_fragment>
 if(dusk>0.){
   float lamps=streetLight(slabOver)*(.35+.65*clamp(slabUp,0.,1.));
   totalEmissiveRadiance+=dusk*diffuseColor.rgb*(vec3(.92,.65,.36)*lamps*.7+vec3(1.,.90,.74)*slabAt.w);
 }`
let shared
export function stoneMaterial() {
  if (shared) return shared
  shared = std(0xffffff, { vertexColors: true, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 })
  shared.customProgramCacheKey = () => 'sighthills'
  shared.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { groundNoise: { value: groundNoise() }, matter: { value: matter }, dusk: evening, winter })
    bindLamps(s)
    s.vertexShader =
      'attribute vec4 slab; varying vec4 slabAt; varying vec2 slabOver; varying float slabUp;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        slabAt=slab; slabOver=(modelMatrix*vec4(position,1.)).xz; slabUp=normalize((modelMatrix*vec4(normal,0.)).xyz).y;`,
      )
    s.fragmentShader =
      glsl + lightFieldGLSL + s.fragmentShader.replace('#include <color_fragment>', colour).replace('#include <emissivemap_fragment>', light)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if(slabLean!=vec2(0.))normal=normalize(normal+(viewMatrix*vec4(slabLean.x,0.,slabLean.y,0.)).xyz);')
  }
  return shared
}

export function stoneMesh(slabs, name, shadow = true) {
  const m = mesh(slabs.geometry(), stoneMaterial(), 0, 0, 0, shadow)
  m.name = name
  return m
}
