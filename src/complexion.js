import { winter } from './season.js'
import { coatGLSL, winterDyes } from './winterCoats.js'
import { lines, tones } from './portraitData.js'
import * as T from 'three'
import { textures } from './engine.js'

// Neutral landmarks measured on each mesh, metres from the tip of the nose.
// Socket height, chin drop, outer cheek radius and eye separation / 2.
export const shape = [
  [0.031, 0.077, 0.074, 0.031],
  [0.034, 0.091, 0.082, 0.033],
  [0.033, 0.083, 0.077, 0.031],
  [0.035, 0.092, 0.081, 0.032],
  [0.034, 0.087, 0.079, 0.032],
  [0.032, 0.074, 0.073, 0.031],
  [0.034, 0.086, 0.078, 0.031],
  [0.03, 0.091, 0.077, 0.031],
  [0.039, 0.081, 0.078, 0.031],
  [0.032, 0.076, 0.075, 0.03],
  [0.034, 0.083, 0.084, 0.032], // Aram
]

const growth = [0, 0, 0, 0, 0, 0, 0, 0, 0.87, 0.72, 0.36, 0.3, 0.61, 0.06, 0.99, 0.15]

const surface = `
varying vec3 rest;
uniform sampler2D portraits;
uniform vec4 tile,landmarks,face;
uniform vec3 dye,complexion;
uniform vec4 expression;
uniform float beard,style,outfit,studio,silver,winter;
uniform vec3 coat,scarf;
varying vec2 tailoring;
float seed21(vec2 p){
  vec3 p3 = fract(p.xyx * vec3(.1031,.1030,.0973));
  p3 += dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float grain(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(seed21(i),seed21(i+vec2(1,0)),f.x),mix(seed21(i+vec2(0,1)),seed21(i+1.),f.x),f.y);
}
`

const pigment = `
#include <map_fragment>
float strand=0.,hair=0.,skin=0.,eyes=0.,pores=0.,bristles=0.;
float head=0.;
// Out here, because Pavel and the guests at the Dvin tasting use it in their own clothes.
vec3 natural=diffuseColor.rgb;
if(tailoring.x < -1.5){
  ${coatGLSL}
}else{
head=smoothstep(.59,.662,rest.y);
float cloth=smoothstep(-.07,.08,rest.y)*(1.-smoothstep(.54,.632,rest.y));
float warm=smoothstep(.051,.145,natural.r-natural.g)*smoothstep(.12,.27,natural.r);
float skinPatches=max(smoothstep(.503,.605,rest.y),smoothstep(.16,.21,abs(rest.x)));
float neckPatch=(1.-smoothstep(.065,.105,abs(rest.x)))*smoothstep(.507,.571,rest.y);
if(style==2.||style==7.) skinPatches=max(max(neckPatch,smoothstep(.605,.658,rest.y)),1.-smoothstep(-.035,.039,rest.y));
if(style==7.||style==2.)skinPatches*=smoothstep(.134,.317,natural.g/max(natural.r,.005));
if(style==9.)skinPatches*=1.-smoothstep(.813,.835,rest.y);
if(style==10.)skinPatches=smoothstep(.57,.62,rest.y);
warm*=skinPatches;
if(style==6.)cloth=smoothstep(.16,.38,natural.b)*(1.-smoothstep(.616,.661,rest.y))*(1.-smoothstep(.031,.083,natural.r-natural.g));
diffuseColor.rgb*=mix(vec3(1.),dye,cloth*(1.-warm));
// This shirt was scanned in green. A bright one keeps its folds, not its colour.
if(outfit<-1.5 && style==3.){
  float shirt=smoothstep(-.036,.075,(natural.g-max(natural.r,natural.b))/max(natural.g,.01))*(1.-smoothstep(.66,.69,rest.y))*smoothstep(-.075,-.066,rest.y);
  float folds=clamp(.27+.76*dot(natural,vec3(.29,.57,.14))/.21,.35,1.29);
  diffuseColor.rgb=mix(diffuseColor.rgb,dye*folds,shirt);
}
// Keep the original weave, pocket shadows and folds under the dye.
// Cloth follows the scan, including sleeve edges and the back of the neck.
if(outfit>=0. && rest.y>-.066 && rest.y<.69){
  float f=0.;
  float luma=dot(natural,vec3(.29,.57,.14));
  if(style==3.) f=smoothstep(-.036,.075,(natural.g-max(natural.r,natural.b))/max(natural.g,.01));
  if(style==2.) f=smoothstep(.037,.12,natural.g-natural.b)*smoothstep(.21,.43,natural.g/max(.01,natural.r));
  if(style==0.||style==5.||style==6.) f=smoothstep(.13,.4,natural.b)*(1.-warm);
  if(style==5.) f=max(f,smoothstep(.13,.46,natural.b)*smoothstep(.34,.72,natural.b/max(.01,natural.r)));
  if(style==7.)f=smoothstep(.66,.83,1.-natural.g/max(natural.r,.003))*(1.-smoothstep(.086,.143,natural.g));
  if(style==4.)f=1.-smoothstep(.052,.14,luma);
  if(f>.0){
    float y=rest.y+.006*sin(rest.x*18.+rest.z*9.)+.002*sin(rest.x*69.+rest.y*9.);
    float x=rest.x+.16*rest.z+.005*sin(35.*y);
    float bright=clamp(.27+.76*luma/max(.045,style==3.?.21:style==2.?.52:style==4.?.055:style==7.?.135:.8),.35,1.29);
    vec3 base=outfit==0.?vec3(.771,.776,.713):outfit==1.?vec3(.119,.223,.272):
       outfit==2.?vec3(.34,.119,.066):outfit==3.?vec3(.029,.047,.074):vec3(.126,.039,.043);
    if(style==5.)base=vec3(.158,.024,.032);
    if(style==0.)base=(tile.x==0. && tile.y==3.)?vec3(.771,.776,.713):vec3(.758,.679,.547);
    if(style==3.&&outfit==4.)base=vec3(.025,.051,.075);
    if(length(vViewPosition)<3.){
      float weave=grain(vec2(x,y)*vec2(503.,738.))-.5;
      bright*=1.+(.128*weave+.027*sin(x*330.+y*9.))*(1.-smoothstep(1.,3.,length(vViewPosition)));
    }
    if(style==0.&&outfit==0.)bright*=1.-.21*(1.-smoothstep(.00035,.00155,abs(mod(x,.007)-.0035)));
    if(style==3.){
      float ax=abs(rest.x);
      float collar=rest.y-(.612+.058*pow(min(1.,ax/.108),2.));
      if(rest.z>.02 && ax<.113){
        bright*=1.-.14*smoothstep(-.019,-.016,collar);
        bright*=1.-.15*(1.-smoothstep(.0004,.0019,abs(collar+.017)));
        if(ax<.021 && rest.y>.397){
          // Narrow buttoned opening with a recessed stitched edge.
          bright*=1.-.21*(1.-smoothstep(.012,.015,ax));
          bright+=.14*(1.-smoothstep(.00045,.00145,abs(ax-.012)));
          float button=length(vec2(rest.x,mod(rest.y-.001,.051)-.0255));
          float stud=1.-smoothstep(.004,.0056,button);
          base=mix(base,vec3(.56,.46,.31)*(1.-.8*(1.-smoothstep(.0003,.0014,abs(button-.0014)))),stud);
        }
      }
    }
    diffuseColor.rgb=mix(diffuseColor.rgb,bright*base*mix(vec3(1.),dye,.184),f);
  }
}

if(rest.y>.49 || warm>.03 || (style==5. && rest.y>.38)) {
  vec3 q=rest-vec3(0.,tile.z,tile.w);
  float u=abs(q.x),v=q.y,z=q.z;
  bool woman=tile.y>1.5;
  float lower=smoothstep(-.014,face.y,-v);
  float cheek=u/face.z;
  float temple=smoothstep(.54,1.,cheek);
  // Suppress the previous lips, eyelids and brows under the new albedo.
  float middle=(1.-smoothstep(.047,.072,u))*(1.-smoothstep(.038,.061,abs(v-.004)))*smoothstep(-.069,-.034,z);
  skin=max(warm,middle);
  // Desaturated patches of the source atlas on the temples and chin
  // must still pick up skin colour as the character turns.
  float rim=smoothstep(-.121,-.078,z)*(1.-smoothstep(.035,.071,v))*smoothstep(-.13,-.085,v);
  skin=max(skin,rim*smoothstep(.08,.27,natural.r)*(1.-smoothstep(1.04,1.17,cheek)));
  if(style==10.)skin=mix(1.,skin,smoothstep(-.071,-.036,v));
  float skinArea=skin*(.53+.47*head);
  if(style==5.)skinArea*=smoothstep(.55,.621,rest.y)*(1.-smoothstep(.039,.059,abs(rest.x))*(1.-smoothstep(.536,.698,rest.y)));
  float red=clamp(natural.r*.74+.55,.78,1.11);
  float underChin=(1.-smoothstep(-.09,-.048,v))*smoothstep(-.14,-.077,z);
  if(style==10.)red=mix(.918,red,smoothstep(-.084,-.056,v));
  red*=1.-.21*underChin;
  float ear=smoothstep(.94,1.11,cheek)*(1.-smoothstep(-.114,-.082,z))*smoothstep(-.089,-.055,v)*(1.-smoothstep(.03,.063,v));
  vec3 base=complexion*mix(red,.936,middle)*mix(vec3(1.),vec3(1.13,.83,.82),ear);
  base=mix(base,natural*vec3(.75,.64,.64),ear*.56*warm);
  vec2 side=vec2(q.x+sign(q.x)*.4*max(0.,-z-.026),v+.15*z);
  float closeUp=1.-smoothstep(2.,5.,length(vViewPosition));
  if(closeUp>.0){
    pores=(grain(side*730.)-.5)*closeUp;
    base*=1.+pores*.113+.087*(grain(side*188.)-.5);
    base.gb*=1.-.052*smoothstep(.22,.55,cheek)*(1.-smoothstep(.01,.04,abs(v-.009)));
  }
  diffuseColor.rgb=mix(diffuseColor.rgb,base,skinArea);
  // Fit the front to the sockets. Past each cheekbone follow the receding
  // surface of the jaw. Never sample hair, ears or backdrop from the atlas.
  float jaw=smoothstep(.25,1.,lower);
  float wrap=cheek*(.309+.043*jaw)+temple*max(0.,-z-.045)*.54;
  float su=mix(u/face.w*.142,wrap,smoothstep(.41,.84,cheek));
  // The silhouette tapers to the chin. A fixed crop would include
  // the studio backdrop at the jaw on a three-quarter view.
  float reach=.306-.069*jaw-.064*smoothstep(.76,1.,lower);
  float px=.5+sign(q.x)*min(reach,su);
  float eyeLine=face.x;
  float lipLine=-face.y*.388;
  float smile=expression.w;
  float blink=expression.x;
  float mouth=expression.y;
  float nearMouth=1.-smoothstep(.009,.044,abs(v-lipLine));
  float corners=smoothstep(.001,.024,u)*(1.-smoothstep(.024,.045,u));
  float lift=smile*nearMouth*corners*(.0034+.00072*sign(q.x));
  float lips=v-lipLine-lift;
  float oval=sqrt(max(0.,1.-pow(min(1.,u/(.019+.004*smile)),2.)));
  float gap=mouth*.0051*oval;
  float aperture=(1.-smoothstep(.019,.024,u))*(1.-smoothstep(.0001,.0011,abs(lips+gap*.29)-gap*.5))*smoothstep(.0,.0016,gap);
  // Pull the lower lip away from the upper. Preserve both lip edges when
  // the mouth opens, with the teeth recessed behind the upper lip.
  float savedV=v;
  v-=lift;
  v-=gap*nearMouth*(smoothstep(-.001,.001,lips+.29*gap)-.79);
  px-=sign(q.x)*.014*corners*nearMouth*smile;
  float eyeU=(u-face.w)/.016;
  float eyeV=(v-eyeLine+.001*abs(eyeU))/.0068;
  float eyeD=length(vec2(eyeU,eyeV));
  float lid=1.-smoothstep(.74,1.34,eyeD);
  float look=.007*expression.z;
  px-=look*lid;
  float brow=exp(-pow(abs((v-eyeLine-.014)/.009),2.))*(1.-smoothstep(.014,.029,abs(u-face.w)));
  v-=.0027*brow*(.38*smile+mouth*(q.x>0.?1.:.48));
  float py;
  if(v>eyeLine)py=landmarks.x-(v-eyeLine)*3.99;
  else if(v>-.007)py=mix(landmarks.x,landmarks.y,(eyeLine-v)/(eyeLine+.007));
  else if(v>lipLine)py=mix(landmarks.y,landmarks.z,(-.007-v)/(-.007-lipLine));
  else py=mix(landmarks.z,landmarks.w,(lipLine-v)/(face.y+lipLine));
  float coverage=smoothstep(-.108,-.047,z)*(1.-smoothstep(.71,1.04,cheek));
  coverage*=smoothstep(-face.y-.008,-face.y+.012,v)*(1.-smoothstep(.06,.095,v));
  coverage*=1.-smoothstep(reach-.083,reach+.014,su);
  v=savedV;
  vec2 uv=vec2(px,1.-clamp(py,.204,.969));
  vec3 features=texture2D(portraits,(uv*313.5+vec2(0.,.5))/314.).rgb;
  features*=vec3(.93,.94,.96);
  // Colour-match the skin in the unlit albedo before it reaches the sides.
  // The edge of the cheek previously had the studio portrait's baked shadow
  // on one side and the unshadowed scan albedo on the other.
  float edge=max(smoothstep(.43,.87,cheek),smoothstep(.034,.082,v));
  float faceSkin=smoothstep(.055,.235,features.r)*(1.-smoothstep(.7,1.,features.g/max(.001,features.r)));
  float edgeSkin=edge*smoothstep(.12,.47,faceSkin);
  vec3 matched=base*clamp(.73+.29*features/max(complexion,vec3(.04)),.74,1.13);
  features=mix(features,matched,edgeSkin);
  float satin=1.-smoothstep(-.108,-.049,z);
  coverage*=1.-.77*satin*edge;
  if(woman)coverage*=1.-smoothstep(.46,.91,cheek)*smoothstep(.29,.72,lower);
  if(closeUp>.0){
    float teeth=aperture*smoothstep(-.00042,.00037,lips+.0008*mouth)*smoothstep(.06,.55,mouth);
    vec3 opening=mix(vec3(.039,.008,.009),vec3(.245,.188,.153)*(.94+.06*cos(q.x*934.)),teeth);
    features=mix(features,opening,aperture*.86);
    // Upper lid travels down; the lower lid rises a little with a smile.
    float seam=-.21+.1*smile+.24*eyeU*eyeU;
    float cover=1.-smoothstep(.02,.19,abs(eyeV-seam)-.065);
    float upper=smoothstep(1.27-1.76*blink,1.48-1.76*blink,eyeV);
    float lowerLid=1.-smoothstep(-1.37+.19*smile+.98*blink,-1.21+.19*smile+.98*blink,eyeV);
    vec3 lidSkin=mix(base,features,.015)*(.77-.09*eyeU*eyeU-.63*cover);
    float closeLid=lid*max(upper,lowerLid);
    // Do not cross-fade the iris onto a closed lid.
    float shut=smoothstep(.32,.66,blink);
    float closedMask=(1.-smoothstep(.87,1.42,abs(eyeU)))*(1.-smoothstep(.92,1.51,abs(eyeV)));
    closeLid=max(closeLid,shut*closedMask);
    features=mix(features,lidSkin,closeLid);
    eyes=lid*(1.-closeLid)*(1.-blink);
    vec2 pupil=vec2((q.x-sign(q.x)*face.w)/.016-look*14.,eyeV*.425);
    float glint=1.-smoothstep(.014,.062,length(pupil-vec2(-.105,.072)));
    features+=vec3(.37,.41,.43)*glint*eyes*closeUp;
    features*=1.+pores*.066;
  }
  diffuseColor.rgb=mix(diffuseColor.rgb,features,coverage);
  // Stubble continues past the portrait boundary and under the jaw.
  if(beard>.0 && v<.044 && v>-.147){
    float outer=clamp(cheek+max(0.,-z-.04)*3.95,0.,1.);
    float boundary=-.068+.039*smoothstep(.17,.83,outer)+.021*smoothstep(.72,1.,outer);
    boundary+=.019*smoothstep(.083,.115,-z)*smoothstep(.74,1.,outer);
    float edge=boundary+.007*(grain(side*119.)-.5)-v;
    float beardArea=smoothstep(-.022,.016,edge)*smoothstep(-.135,-face.y+.005,v)*smoothstep(-.13,-.076,z);
    beardArea*=1.-smoothstep(.91,1.09,cheek);
    beardArea*=1.-.28*smoothstep(.041,.1,-z);
    float tips=grain(side*vec2(831.,418.)+pores*.4);
    float density=beard*beardArea*skin*(1.-smoothstep(.93,1.08,outer)*ear);
    bristles=density*mix(1.,.97+tips*.29,closeUp);
    vec3 pigment=style==4.?vec3(.25,.206,.17):vec3(.023,.013,.011);
    diffuseColor.rgb=mix(diffuseColor.rgb,pigment*(.27+tips*1.11),min(.98,bristles*(1.-coverage*.66)));
  }
  // Strand directions flow up from the temples, sweeping back across the crown.
  float hairZone=max(smoothstep(.04,.076,v),max(smoothstep(.67,.93,cheek),1.-smoothstep(-.145,-.07,z)));
  hair=hairZone*(1.-smoothstep(.064,.175,max(natural.r,natural.g)))*head*(1.-middle);
  hair*=smoothstep(-.147,-.091,v);
  // The scan has a bright spot on the crown. All of it is hair up there.
  if(style==10.)hair=max(hair,smoothstep(0.,.016,rest.y-.868+.033*smoothstep(.025,.105,-rest.z))*(1.-middle));
  if(style==4.)hair=max(hair,hairZone*(1.-warm)*smoothstep(-.012,.06,v));
  if(style==5.||style==8.){
    float auburn=1.-smoothstep(.34,.56,natural.g/max(natural.r,.01));
    float roots=max(smoothstep(.071,.106,v),smoothstep(.77,1.05,cheek)*smoothstep(-.012,.024,v));
    roots=max(roots,1.-smoothstep(-.16,-.115,z));
    if(style==5.){
      float mane=smoothstep(.041,.066,u)*smoothstep(.39,.451,rest.y);
      roots=max(roots,mane*auburn);
      roots=max(roots,1.-smoothstep(-.138,-.086,z))*smoothstep(.395,.45,rest.y)*max(auburn,smoothstep(.583,.667,rest.y));
      roots*=smoothstep(.384,.429,rest.y);
      float outline=smoothstep(.036,.056,u)*smoothstep(.01,.07,rest.z)*(1.-smoothstep(.114,.175,u));
      roots=max(roots,outline*(1.-smoothstep(.32,.68,natural.b))*smoothstep(.38,.418,rest.y));
      hair=max(hair,roots*(1.-middle));
    }else{
      hair=max(hair,roots*smoothstep(-.108,-.036,v)*(1.-middle)*(1.-ear*.68));
    }
  }
  if(hair>.001){
    float crown=smoothstep(.071,.143,v)*(1.-smoothstep(.048,.098,u));
    float comb=q.x-.30*z+.014*sin(26.*z+7.*q.x)+.005*sin(32.*v);
    float templeComb=z+.58*v+.006*sin(42.*v+13.*z);
    float across=mix(templeComb,comb,crown);
    if(woman)across=q.x+.31*z+.009*sin(28.*v+4.*z);
    across+=.0023*sin(46.*q.x+35.*v+11.*z)+.0008*sin(132.*v+98.*q.x)+.00036*sin(176.*z+61.*v);
    vec2 locks=vec2(across,v-.17*z);
    float coarse=grain(locks*vec2(136.,23.));
    strand=grain(locks*vec2(1140.,72.)+coarse*2.78)-.5;
    vec3 hairTint=style==4.?vec3(.22,.206,.195):vec3(.018,.011,.01);
    if(style==5.||style==8.)hairTint=vec3(.031,.016,.011);
    if(style==10.)hairTint=vec3(.013,.008,.007);
    vec3 dark=mix(hairTint,natural*vec3(.52,.57,.67),.32);
    dark=min(dark,hairTint*1.61);
    if(style==5.)dark=hairTint*clamp(.38+.71*natural.r,.35,1.2);
    dark*=.78;
    vec3 locked=dark*(.52+.95*coarse+strand*closeUp*.9);
    locked=mix(locked,vec3(.33,.318,.305)*(.86+.2*coarse+strand*closeUp*.34),silver);
    diffuseColor.rgb=mix(diffuseColor.rgb,locked,hair);
  }
}
if(studio>.5 && rest.y>.0 && (style==5. || style==0.)){
  float w=1.-smoothstep(.145,.189,abs(rest.x));
  float t=style==5.?smoothstep(.315,.366,rest.y):smoothstep(.105,.171,rest.y);
  float cloth=max(w,t)*smoothstep(.138,.168,rest.y);
  if(style==5.){
    float arm=smoothstep(.158,.189,abs(rest.x))*(1.-smoothstep(.309,.356,rest.y));
    diffuseColor.rgb=mix(diffuseColor.rgb,complexion*(.47+.75*natural.r),arm*.94);
  }
  vec2 p=vec2(rest.x+.14*rest.z+.003*sin(36.*rest.y),rest.y);
  float seam=.84+.039*sin(p.x*1460.)+.085*grain(p*vec2(543.,819.));
  vec3 weave=(style==5.?vec3(.158,.024,.032):vec3(.758,.679,.547))*seam;
  diffuseColor.rgb=mix(diffuseColor.rgb,weave,cloth);
  hair*=1.-cloth;
}
// Use bind-space boundaries for boots and felt. Interpolating an edge
// across a texture seam can leak colours from the summer atlas.
if(winter>0. && outfit>=0.){
  if(style==9. && (rest.y>.755+.36*rest.z || length(rest.xz)>.15)){
    diffuseColor.rgb=scarf*(.56+.38*natural.r);
    hair=0.;
  }
  if((style==0. || style==7.) && rest.y<-.737)
    diffuseColor.rgb=vec3(.027,.021,.019)*(.86+.24*natural.r);
}
}
`

export function complexionMaterial(source, n, id, color, expression, nose, outfit = -1) {
  const m = source.clone()
  m.metalness = 0
  m.roughness = 0.94
  m.userData.studio = {value:0}
  m.userData.silver = {value:0}
  m.customProgramCacheKey = () => 'resident-surface-6'
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      winter,
      ...winterDyes(n, id, outfit),
      expression: { value: expression },
      tile: { value: new T.Vector4(id % 4, 3 - Math.floor(id / 4), ...nose) },
      face: { value: new T.Vector4(...shape[n]) },
      landmarks: { value: new T.Vector4(...lines[id]).multiplyScalar(1 / 275) },
      dye: { value: new T.Color(color) },
      portraits: { value: textures['aram-face'] },
      complexion: { value: new T.Color(tones[id]) },
      style: { value: n },
      studio:m.userData.studio,
      silver:m.userData.silver,
      beard: { value: growth[id] },
      outfit: { value: outfit },
      contours: {
        value: new T.Vector3(
          0.052 * Math.sin(id * 1.84),
          0.051 * Math.sin(id * 2.51),
          0.0041 * Math.cos(id * 1.71),
        ),
      },
    })
    s.vertexShader =
      'varying vec2 tailoring; varying vec3 rest; uniform vec4 expression; uniform vec4 tile,face; uniform vec3 contours;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
     #include <begin_vertex>
     rest=position;
     tailoring=uv;
     float jaw=1.-smoothstep(tile.z-face.y*.58,tile.z-.018,position.y);
     float cheek=abs(position.x)/face.z;
     float side=smoothstep(.17,.59,cheek)*(1.-smoothstep(.69,.95,cheek));
     float front=smoothstep(tile.w-.081,tile.w-.036,position.z);
     float smileZone=1.-smoothstep(.013,.056,abs(position.y-tile.z+.012));
     // Shape variation stays in bind space. The landmarks still follow
     // their original mesh coordinates at every point in a turn.
     float height=position.y-tile.z;
     float cranium=smoothstep(-.117,-.036,height)*(1.-smoothstep(.063,.119,height));
     float chin=smoothstep(.003,.067,-height);
     transformed.x*=1.+cranium*mix(contours.x,contours.y,chin);
     transformed.z+=contours.z*front*cranium*(1.-smoothstep(.002,.023,abs(position.x)))*(1.-smoothstep(.016,.05,abs(height)));
     transformed.y+=.0029*side*front*smileZone*expression.w;
     transformed.z+=.0022*side*front*smileZone*expression.w;
     jaw*=smoothstep(tile.z-.135,tile.z-.077,position.y)*smoothstep(tile.w-.094,tile.w-.035,position.z)*(1.-smoothstep(.028,.075,abs(position.x)));
     transformed.y-=.0063*jaw*expression.y;
     transformed.z+=.0016*jaw*expression.y;
   `,
      )
    s.fragmentShader =
      surface +
      s.fragmentShader
        .replace('#include <map_fragment>', pigment)
        .replace(
          '#include <normal_fragment_maps>',
          `
       vec3 skinNormal=normal;
       #include <normal_fragment_maps>
       normal=normalize(mix(normal,skinNormal,head));
       normal.xy+=vec2(1.,-.38)*(pores*.034+hair*strand*.13+bristles*pores*.075);
       normal=normalize(normal);
    `,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
      #include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,clamp(.81-.093*hair-.175*eyes+.093*bristles,.42,.96),head);
    `,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `
       #include <emissivemap_fragment>
       totalEmissiveRadiance+=eyes*.009*vec3(1.,.92,.76);
    `,
        )
  }
  return m
}
