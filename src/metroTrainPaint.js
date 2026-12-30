// What the metro train is painted with. Three materials draw every car: one for the outside,
// one for the inside, one for the glass, and a fourth for the glow round the lamps.
//
// Outside, the train takes the light of the place it is in and loses it in the tunnel.
// Inside, the lamps of the car are always on: their light is kept in the shapes, and the
// glossy walls mirror the car itself, with the slight waves that real plastic sheets have.
import * as T from 'three'

const shared = `
attribute vec4 tone, finish, kind;
uniform vec2 slide;
uniform float roll, plate;
varying vec3 vPos, vN, vTone;
varying vec2 vUv;
varying vec4 vFinish, vKind;
void carry(inout vec3 p, inout vec3 n){
  float m=kind.y;
  if(m>.5&&m<4.5) p.z+=(mod(m,2.)>.5?-1.:1.)*(m<2.5?slide.x:slide.y);
  else if(m>4.5&&m<5.5){
    // Wheels turn about the nearest axle.
    float bogie=sign(p.z)*6.3, axle=bogie+sign(p.z-bogie)*1.05;
    float c=cos(roll), s=sin(roll);
    vec2 q=vec2(p.z-axle,p.y+.73);
    p.zy=vec2(axle,-.73)+vec2(q.x*c-q.y*s,q.x*s+q.y*c);
    n.zy=vec2(n.z*c-n.y*s,n.z*s+n.y*c);
  } else if(m>5.5) p=mix(vec3(0.,1.,p.z),p,plate);
  vPos=p; vN=n; vTone=tone.rgb*tone.rgb; vUv=uv; vFinish=finish; vKind=kind;
}`
// What the paint outside mirrors: rows of lamps under a pale vault, or the sky.
const around = `
uniform vec3 air;      // light of the place, share of open sky, share of light beyond the hall
uniform vec2 span;     // where the hall begins and ends
uniform vec3 skyTone;
float placeLight(float z){
  float within=smoothstep(span.x-5.,span.x+2.,z)*(1.-smoothstep(span.y-2.,span.y+5.,z));
  return mix(air.z,1.,within)*air.x;
}
vec3 mirrored(vec3 r, float rough){
  float up=r.y, side=r.y/max(.001,length(r.xy));
  vec3 hall=mix(vec3(.05,.047,.043),vec3(.34,.325,.3),smoothstep(-.15-rough*.4,.75,up));
  // Along the train the rows of lamps run together, and that far away they are weak.
  float w=.03+rough*.16;
  hall+=vec3(2.6,2.45,2.2)*(.03/w)*smoothstep(.3,.85,length(r.xy))*(exp(-pow((side-.62)/w,2.))+.6*exp(-pow((side-.97)/(w*.6),2.)));
  vec3 open=mix(vec3(.1,.09,.075),skyTone,smoothstep(-.06-rough*.3,.08+rough*.5,up));
  open*=1.+.35*smoothstep(.5,1.,up);
  return mix(hall,open,air.y);
}`

export function trainPaint({ phone }) {
  const lamps = { value: [1, 0, 1, 0, 1, 1, 0.02, 0, 1, 0, 1, 0] }
  const blank = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1)
  blank.needsUpdate = true
  const own = () => ({
    eye: { value: new T.Vector3() }, slide: { value: new T.Vector2() }, roll: { value: 0 }, plate: { value: 0 }, lamps,
    air: { value: new T.Vector3(1, 0, 1) }, span: { value: new T.Vector2(-1e4, 1e4) }, skyTone: { value: new T.Color(0.75, 0.82, 0.95) },
    sheet: { value: blank }, lengthwise: { value: blank }, page: { value: 0 }, serial: { value: 0 },
  })

  const outer = new T.ShaderMaterial({
    name: 'train outside', lights: true, fog: true,
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.lights), ...T.UniformsUtils.clone(T.UniformsLib.fog), ...own() },
    vertexShader: `${shared}
#include <fog_pars_vertex>
varying vec3 vWorld, vWN;
void main(){
  vec3 p=position,n=normal;
  carry(p,n);
  vec4 w=modelMatrix*vec4(p,1.);
  vWorld=w.xyz; vWN=mat3(modelMatrix)*n;
  vec4 mvPosition=viewMatrix*w;
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
}`,
    fragmentShader: `
#include <common>
#include <lights_pars_begin>
#include <fog_pars_fragment>
uniform sampler2D sheet, lengthwise;
uniform float lamps[12], page, serial;
varying vec3 vPos, vN, vTone, vWorld, vWN;
varying vec2 vUv;
varying vec4 vFinish, vKind;
${around}
float dice(vec2 p){ return fract(sin(dot(p,vec2(12.7,78.2)))*43758.5); }
float cloud(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(dice(i),dice(i+vec2(1,0)),f.x),mix(dice(i+vec2(0,1)),dice(i+vec2(1,1)),f.x),f.y); }
void main(){
  int code=int(vKind.z+.5);
  vec2 at=vUv; if(code==4||code==9) at.y-=page; if(vKind.x>3.5) at.x+=serial*.2;
  // The red lamps sit behind the glass of the sign: while they are off nobody sees them. And
  // nobody drives from the last cab.
  if((code==3||code==8||code==6||code==11)&&lamps[code]<.01) discard;
  vec4 a=texture2D(sheet,at), b=texture2D(lengthwise,vUv);
  vec3 c=vTone;
  float rough=vFinish.x, metal=vFinish.y;
  if(vKind.x>2.5){ if(a.a<.5) discard; c*=a.rgb/a.a; } else if(vKind.x>1.5) c*=b.rgb; else if(vKind.x>.5) c*=a.rgb/max(a.a,.01);
  vec3 N=normalize(vWN), V=normalize(vWorld-cameraPosition);
  if(!gl_FrontFacing) N=-N;
  // Brake dust and tunnel dirt: thick low down, in runs from the ribs and the roof.
  float runs=cloud(vec2(vPos.z*9.+vPos.x*3.,vPos.y*.8)), low=smoothstep(.55,-.25,vPos.y+.35*(cloud(vPos.zy*vec2(1.3,2.))-.5));
  float dirt=vFinish.z*(.5*low*(.6+.4*runs)+.16*runs*runs);
  c=mix(c,vec3(.075,.06,.047),dirt);
  rough=mix(rough,.85,dirt);
  vec3 light=ambientLightColor;
  vec3 vn=normalize((viewMatrix*vec4(N,0.)).xyz);
  #if NUM_HEMI_LIGHTS > 0
  for(int i=0;i<NUM_HEMI_LIGHTS;i++) light+=getHemisphereLightIrradiance(hemisphereLights[i],vn);
  #endif
  #if NUM_DIR_LIGHTS > 0
  for(int i=0;i<NUM_DIR_LIGHTS;i++) light+=directionalLights[i].color*max(0.,dot(vn,directionalLights[i].direction));
  #endif
  float here=placeLight(vWorld.z), open=1.-vKind.w/255.;
  // Under the floor and between the cars little light arrives.
  float deep=smoothstep(-.95,.1,vPos.y);
  vec3 o=c*RECIPROCAL_PI*1.22*light*here*open*mix(.22,1.,deep)*(1.-.75*metal);
  float f=pow(1.-clamp(-dot(V,N),0.,1.),5.), gloss=(1.-rough)*(1.-rough);
  vec3 m=mirrored(reflect(V,N),rough);
  o+=m*here*open*deep*mix(vec3((.045+.6*f)*gloss),c*(1.-rough*.6),metal);
  float glow=vFinish.w*4.25*lamps[code];
  o+=c*glow;
  gl_FragColor=vec4(o,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`,
  })

  const inner = new T.ShaderMaterial({
    name: 'train inside', fog: true,
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), ...own(), room: { value: null }, mirror: { value: 0 }, day: { value: new T.Color(0, 0, 0) } },
    vertexShader: `${shared}
#include <fog_pars_vertex>
attribute vec3 glow;
uniform vec3 day;
varying vec3 vGlow;
void main(){
  vec3 p=position,n=normal;
  carry(p,n);
  vGlow=glow;
  // Daylight comes in through the windows on both sides.
  float pane=.8+.2*cos(6.2832*p.z/2.3);
  for(int i=0;i<2;i++){
    vec2 d=vec2(i==0?1.34:-1.34,1.42)-p.xy;
    vGlow+=day*pane*max(0.,dot(normalize(d),n.xy)+.12)/(.55+dot(d,d));
  }
  vec4 mvPosition=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
}`,
    fragmentShader: `
#include <common>
#include <fog_pars_fragment>
uniform sampler2D sheet, lengthwise;
uniform samplerCube room;
uniform float mirror;
uniform vec3 eye;
varying vec3 vPos, vN, vTone, vGlow;
varying vec2 vUv;
varying vec4 vFinish, vKind;
void main(){
  vec4 a=texture2D(sheet,vUv), b=texture2D(lengthwise,vUv);
  vec3 c=vTone;
  float rough=vFinish.x, metal=vFinish.y;
  if(vKind.x>2.5){ if(a.a<.5) discard; c*=a.rgb/a.a; } else if(vKind.x>1.5) c*=b.rgb; else if(vKind.x>.5) c*=a.rgb/max(a.a,.01);
  vec3 N=normalize(vN), V=normalize(vPos-eye);
  if(!gl_FrontFacing) N=-N;
  vec3 o=c*vGlow*(1.-.7*metal);
  if(mirror>0.){
    vec3 s=vPos*vec3(5.1,4.3,3.7);
    vec3 W=normalize(N+vFinish.z*.075*vec3(sin(s.z*1.7+s.y*1.9+sin(s.z*.9)*1.6),sin(s.x*1.9+s.z*.8),sin(s.z*2.3+s.x*2.7+sin(s.y*3.)*1.3)));
    vec3 r=reflect(V,W);
    r+=vec3(lessThan(abs(r),vec3(1e-4)))*1e-4;
    vec3 far=max((vec3(1.27,2.14,9.3)-vPos)/r,(vec3(-1.27,-.02,-9.3)-vPos)/r);
    vec3 q=vPos+r*max(0.,min(min(far.x,far.y),far.z))-vec3(0.,1.25,0.);
    vec3 m=textureLod(room,q,rough*6.5).rgb;
    float f=pow(1.-clamp(-dot(V,W),0.,1.),5.);
    o+=m*mirror*min(1.,.25+dot(vGlow,vec3(.6)))*mix(vec3((.05+.13*vFinish.z*(1.-rough)+.7*f*(1.-rough))*(1.-rough*.8)),c*.95,metal);
  }
  o+=c*vFinish.w*4.25;
  gl_FragColor=vec4(o,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`,
  })

  // Glass. From inside it mirrors the lit car, which one sees as soon as it is dark outside.
  const glass = new T.ShaderMaterial({
    name: 'train glass', transparent: true, depthWrite: false, side: T.DoubleSide,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    uniforms: { ...own(), room: { value: null }, mirror: { value: 0 } },
    vertexShader: `${shared}
varying vec3 vWorld, vWN;
void main(){
  vec3 p=position,n=normal;
  carry(p,n);
  vec4 w=modelMatrix*vec4(p,1.);
  vWorld=w.xyz; vWN=mat3(modelMatrix)*n;
  gl_Position=projectionMatrix*viewMatrix*w;
}`,
    fragmentShader: `
#include <common>
uniform sampler2D sheet;
uniform samplerCube room;
uniform float mirror;
uniform vec3 eye;
varying vec3 vPos, vN, vTone, vWorld, vWN;
varying vec2 vUv;
varying vec4 vFinish, vKind;
${around}
void main(){
  vec4 t=texture2D(sheet,vUv);
  vec3 V=normalize(vPos-eye), N=normalize(vN);
  bool within=dot(V,N)>0.;
  if(within) N=-N;
  vec4 o;
  if(vKind.x>.5) o=vec4(t.rgb*.62,t.a);
  else{
    float f=.085+.9*pow(1.-clamp(-dot(V,N),0.,1.),5.);
    vec3 r=reflect(V,N), m;
    if(within&&mirror>0.){
      r+=vec3(lessThan(abs(r),vec3(1e-4)))*1e-4;
      vec3 far=max((vec3(1.27,2.14,9.3)-vPos)/r,(vec3(-1.27,-.02,-9.3)-vPos)/r);
      m=textureLod(room,vPos+r*max(0.,min(min(far.x,far.y),far.z))-vec3(0.,1.25,0.),0.).rgb*(1.6-.5*air.y);
    }else m=mirrored(reflect(normalize(vWorld-cameraPosition),normalize(vWN)*(within?-1.:1.)),.1)*placeLight(vWorld.z);
    float film=vFinish.w;
    o=vec4(m*f+vTone*film*(within?.55:.12),min(1.,.07+f+film*(within?1.:.45)));
  }
  gl_FragColor=o;
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  })

  // The halo of a lamp, and the light that runs ahead along the wall of the tunnel.
  const glare = new T.ShaderMaterial({
    name: 'train glare', transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    uniforms: { lamps, span: { value: new T.Vector2() }, air: { value: new T.Vector3(1, 0, 1) } },
    vertexShader: `
attribute vec4 look;   // width, height, which lamp, 1 for the light on the wall
varying vec2 vUv; varying vec4 vLook; varying vec3 vWorld; varying float vFar;
void main(){
  vUv=uv; vLook=look; vFar=position.z;
  vec4 w=modelMatrix*vec4(position,1.);
  vWorld=w.xyz;
  vec4 v=viewMatrix*w;
  if(look.w<.5){
    // Seen from the side a lamp has no halo.
    vec3 out_=normalize(mat3(modelMatrix)*normal), to=normalize(cameraPosition-w.xyz);
    float seen=smoothstep(.05,.7,dot(out_,to)), far=clamp(length(v.xyz)/14.,1.,3.);
    v.xy+=uv*look.xy*seen*far; v.xyz+=normalize(-v.xyz)*.12;
  }
  gl_Position=projectionMatrix*v;
}`,
    fragmentShader: `
uniform float lamps[12];
uniform vec2 span; uniform vec3 air;
varying vec2 vUv; varying vec4 vLook; varying vec3 vWorld; varying float vFar;
void main(){
  int code=int(vLook.z+.5);
  vec3 c=code==3||code==8?vec3(1.,.09,.05):vec3(1.,.9,.72);
  float a;
  if(vLook.w<.5){
    float d=length(vUv);
    a=(.27*exp(-d*d*11.)+.07*max(0.,1.-d)*max(0.,1.-d))*(1.-.45*air.y);
  }else{
    float within=smoothstep(span.x-1.,span.x+1.,vWorld.z)*(1.-smoothstep(span.y-1.,span.y+1.,vWorld.z)), d=vUv.y;
    a=.2*exp(-d/11.)*(1.-exp(-d*d/9.))*(1.-within)*(1.-min(1.,air.z*4.))*(.75+.25*vUv.x);
  }
  gl_FragColor=vec4(c*a*lamps[code],1.);
  #include <colorspace_fragment>
}`,
  })
  return { outer, inner, glass, glare, lamps, blank, phone }
}
