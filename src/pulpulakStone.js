// The stone, the brass and the water in the hollows of all drinking fountains, one
// material for everything. Dry stone is light, where the water runs it is dark and shines:
// a dark band under the rim, thin streaks down from it, a damp foot. Signs are cut in here
// and not into the shape, that is sharper and costs no triangles.
import { std } from './engine.js'
import { matter, matterGLSL } from './matter.js'
import { winter } from './season.js'
import { evening } from './squareShow.js'
import { bindLamps, lightFieldGLSL } from './streetLighting.js'

export const running = { value: 0 }
export const noiseGLSL = `
 float pulpDice(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
 float pulpNoise(vec2 p){
   vec2 i=floor(p), f=p-i; f=f*f*(3.-2.*f);
   return mix(mix(pulpDice(i),pulpDice(i+vec2(1.,0.)),f.x),mix(pulpDice(i+vec2(0.,1.)),pulpDice(i+1.),f.x),f.y);
 }
`
// How deep the signs are at p, from -1 (cut) to 0 (the face of the stone).
const signGLSL = `
 float pulpLine(float d,float w,float px){ return 1.-smoothstep(w-px,w+px,d); }
 float pulpPetal(vec2 p,float a,float from,float to,float w){
   vec2 q=vec2(dot(p,vec2(cos(a),sin(a))),dot(p,vec2(-sin(a),cos(a))));
   float t=clamp((q.x-from)/(to-from),0.,1.), wide=w*sin(3.14159*pow(t,.8));
   return clamp((wide-abs(q.y))/w,0.,1.)*step(from,q.x)*step(q.x,to);
 }
 float pulpFan(vec2 p,float r,float px){
   float d=length(p), a=atan(p.y,p.x);
   float rays=abs(fract(a*2.8648+.5)-.5)/2.8648*max(d,.05);
   float cutIn=max(pulpLine(rays,.022,px)*step(.2*r,d),pulpLine(abs(d-.96*r),.03,px));
   return cutIn*step(d,r);
 }
 float pulpSign(float kind,vec2 p,float px){
   float d=length(p);
   if(kind<1.5){
     // Eternity: arms that turn out of the middle in half circles, inside a ring.
     if(d>1.2) return 0.;
     float near=9.;
     for(int k=0;k<7;k++){
       float a=float(k)*.897598; vec2 way=vec2(cos(a),sin(a));
       if(way.x*p.y-way.y*p.x>0.) near=min(near,abs(length(p-.5*way)-.5));
     }
     float groove=max(pulpLine(near,.030,px)*step(d,1.),pulpLine(abs(d-1.),.034,px));
     return -max(groove,.28*step(d,1.)*smoothstep(.30,.0,near));
   }
   if(kind<2.5){
     // A flower: four long narrow petals, four short round ones, a button.
     float deep=0.;
     for(int k=0;k<4;k++){
       float a=float(k)*1.570796;
       deep=max(deep,pulpPetal(p,a,.11,1.,.125));
       deep=max(deep,pulpPetal(p,a+.785398,.12,.62,.20));
     }
     return -smoothstep(0.,.12,deep)*(.45+.55*deep)*step(.10,d);
   }
   if(kind<3.5){
     // A small cross with arms that open to their ends.
     vec2 q=abs(p); q.y=p.y>0.?q.y:q.y*.74;
     float arm=max(step(q.x,.10+.20*q.y*q.y)*step(q.y,.86-.12*q.x),step(q.y,.10+.20*q.x*q.x)*step(q.x,.72-.12*q.y));
     return -arm*step(max(abs(p.x),abs(p.y)),1.25);
   }
   if(kind<4.5){
     // Waves round the shaft: big scales, each with lines inside, a groove between them.
     vec2 q=vec2(p.x/.4189,p.y/.235); q+=vec2(.22*sin(p.y*13.+p.x*4.),.20*sin(p.x*15.));
     float row=floor(q.y); q.x+=.5*mod(row,2.);
     vec2 f=vec2(fract(q.x)-.5,fract(q.y)); float r=length((f+vec2(.10,0.))*vec2(1.,.60));
     float w=pulpLine(abs(r-.47),.034,px*3.)+.7*pulpLine(abs(r-.30),.022,px*3.)+.45*smoothstep(.30,.47,r)*step(r,.47);
     return -clamp(w,0.,1.)*step(.12,p.y)*step(p.y,.735);
   }
   if(kind<5.5){
     // Half circles hang in a row along the head.
     vec2 q=vec2(fract(p.x/.12)-.5,p.y/.12); float r=length(q-vec2(0.,1.32));
     return -(pulpLine(abs(r-.40),.045,px*8.)+.7*step(r,.30)*step(q.y,1.32))*step(p.y,.165)*step(.02,p.y);
   }
   if(kind<6.5){
     // The cross of a khachkar in its frame, a round sign below it.
     vec2 q=p-vec2(0.,.42), a=abs(q);
     float edge=max(abs(p.x)-.80,max(p.y-1.72,-1.7-p.y));
     float frame=max(pulpLine(abs(edge),.018,px),pulpLine(abs(edge+.13),.014,px));
     // A plait between the two lines of the frame.
     float band=step(edge,-.02)*step(-.11,edge);
     float s=abs(p.x)>.67?p.y:p.x;
     frame=max(frame,band*.75*pulpLine(abs(abs(fract(s*5.)-.5)-.25+.9*(edge+.065)),.09,px*5.));
     float inner=step(edge,-.145);
     float foot=q.y>0.?.82:1.02;
     float upright=step(a.x,.055+.11*smoothstep(.45,foot,a.y))*step(a.y,foot);
     float across=step(a.y,.055+.11*smoothstep(.25,.52,a.x))*step(a.x,.53);
     float buds=0.;
     for(int k=0;k<2;k++){ float x=k==0?-1.:1.; buds=max(buds,max(1.-smoothstep(.07,.08,length(q-vec2(x*.12,.84))),max(1.-smoothstep(.06,.07,length(q-vec2(.55*x,.12))),1.-smoothstep(.06,.07,length(q-vec2(.55*x,-.12)))))); }
     float cross=max(max(upright,across),buds);
     // Two leaves rise beside the foot of the cross.
     vec2 l=vec2(a.x-.10,q.y+1.02); float leaf=pulpLine(abs(length(l-vec2(.20,.10))-.20),.035,px)*step(0.,l.y);
     vec2 o=p-vec2(0.,-1.02); float ring=length(o);
     float sun=ring<.40?max(pulpFan(o,.40,px),.3*step(ring,.10)):1.;
     float field=mix(.62,0.,cross); field=max(field-.62*leaf,0.);
     if(ring<.40) field=.8*sun;
     return -max(frame,inner*field);
   }
   if(kind<7.5){
     // Saint Sarkis: a slender cross on three fans of rays, leaves that curl beside its
     // stem. All that stands on a ground that is cut away.
     vec2 a=vec2(abs(p.x),p.y);
     bool high=p.y>.42&&a.x<p.y; vec2 mid=high?vec2(0.,.90):vec2(.60,0.), q=(high?p:a)-mid*.45;
     float disc=length((high?p:a)-mid)-(high?.72:.50);
     float turn=atan(q.y,q.x), rays=abs(fract(turn*3.1831+.5)-.5)/3.1831*length(q);
     float deep=disc<0.?.8*max(pulpLine(rays,.020,px),pulpLine(abs(disc+.05),.025,px)):1.;
     float arm=max(a.x-(.065+.075*smoothstep(.55,1.2,p.y)),max(p.y-1.22,-2.2-p.y));
     arm=min(arm,max(abs(p.y)-(.065+.075*smoothstep(.5,1.,a.x)),a.x-1.03));
     vec2 l=vec2(a.x-.20,p.y+1.62);
     float leaf=max(pulpPetal(l,1.15,0.,1.0,.17),pulpPetal(l-vec2(.26,.16),.62,0.,.52,.12));
     float curl=length(a-vec2(.40,-1.58)), snail=min(abs(curl-.24),abs(curl-.11));
     if(leaf>0.) deep=min(deep,.55*pulpLine(leaf,.14,px*4.));
     deep=min(deep,1.-pulpLine(snail,.045,px));
     if(p.y<-1.98) deep=min(deep,.35);
     deep=max(deep,pulpLine(abs(arm-.03),.024,px));
     if(arm<0.) deep=.5*pulpLine(min(a.x,p.y>-.2&&a.x>.1?abs(p.y):9.),.014,px);
     float eye=length(p); if(eye<.19) deep=pulpLine(abs(fract(eye*10.5)-.5),.16,px*10.)*.7;
     return -deep*(1.-smoothstep(.98,1.04,a.x))*step(p.y,1.70);
   }
   if(kind<8.5){
     // Joints between big square slabs.
     vec2 g=abs(fract(p/1.5+.5)-.5)*1.5; float lay=min(g.x,g.y);
     return -pulpLine(lay,.006,px);
   }
   if(kind>11.5){
     // A row of rings, each with another one inside.
     vec2 q=vec2(fract(p.x)-.5,p.y-.5); float r=length(q);
     return -max(pulpLine(abs(r-.34),.055,px),max(.75*pulpLine(abs(r-.17),.04,px),.35*step(.42,r)))*step(0.,p.y)*step(p.y,1.);
   }
   if(kind>10.5){
     // Buds that hang side by side.
     vec2 q=vec2(abs(fract(p.x)-.5),p.y); float w=.27*sin(3.14159*pow(clamp((q.y-.08)/.84,0.,1.),.62));
     return -(.75*smoothstep(-.03,.03,q.x-w)+.6*pulpLine(q.x,.035,px)*step(.3,q.y)*step(q.x,w))*step(0.,p.y)*step(p.y,1.);
   }
   if(kind>9.5){
     // Above, fans that lean on each other; below, a plait.
     vec2 q=vec2(p.x/.1,(p.y-.055)/.09), f=vec2(fract(q.x)-.5,q.y);
     float fan=9.; for(int k=0;k<3;k++) fan=min(fan,abs(length(f-vec2(0.,.02))-.18-.15*float(k)));
     float up=max(.8*pulpLine(fan,.028,px*12.),.45*step(.52,length(f-vec2(0.,.02))))*step(.02,q.y)*step(q.y,.98);
     vec2 g=vec2(p.x/.05,(p.y-.022)/.022); float s=sin(g.x*6.2832);
     float plait=min(abs(g.y-.62*s),abs(g.y+.62*s)); float low=.8*pulpLine(plait,.20,px*30.)*step(abs(g.y),.95);
     float lines=max(pulpLine(abs(p.y-.048),.0022,px),pulpLine(abs(p.y-.148),.0022,px));
     return -max(max(up,low),lines);
   }
   // A groove down the front with leaves on both sides of its lower half.
   float groove=(1.-smoothstep(.05,.10,abs(p.x)))*step(-1.35,p.y);
   float leaves=0.;
   for(int k=0;k<4;k++){ float y=-1.12+.20*float(k); vec2 q=vec2(abs(p.x)-.09,p.y-y); leaves=max(leaves,pulpPetal(q,.75,0.,.36-.05*float(k),.075)); }
   return -max(groove,.8*leaves);
 }
`
const colour = `#include <color_fragment>
 float pulpKind=floor(pulpSkin.x+.5), pulpUp=normalize(pulpFace).y, pulpRough=.86, pulpMetal=0., pulpIce=0.;
 vec3 pulpLean=vec3(0.);
 {
   vec3 n=normalize(pulpFace), right=abs(n.y)>.75?vec3(1.,0.,0.):normalize(vec3(n.z,0.,-n.x)), upward=cross(n,right);
   vec2 m=abs(n.y)>.75?pulpAt.xz:vec2(pulpSkin.w,pulpAt.y);
   m+=pulpPlace.z*vec2(7.31,3.17);
   vec2 gx=dFdx(m), gy=dFdy(m);
   float px=max(length(gx),length(gy)), fine=1.-smoothstep(.0012,.0045,px), close=1.-smoothstep(.004,.02,px);
   if(pulpKind==2.){
     // Water in a hollow: one sees its dark ground, and the sky on top.
     vec2 q=pulpCut.xy; float r=length(q)+1e-4;
     float rings=exp(-r*9.)*cos(r*230.-running*11.)*.16+exp(-r*5.)*cos(r*120.-running*8.+3.*pulpNoise(q*20.))*.09;
     vec2 play=vec2(pulpNoise(q*36.+running*vec2(1.1,.7)),pulpNoise(q*36.+9.-running*vec2(.8,1.2)))-.5;
     vec2 lean=q/r*rings+play*(.07+.10*pulpCut.z);
     pulpLean=vec3(lean.x,0.,lean.y)*close;
     float ground=pulpNoise(q*30.+pulpPlace.z*90.);
     diffuseColor.rgb*=.75+.5*ground;
     float foam=smoothstep(.62,.80,pulpNoise(q*150.+running*vec2(3.,-4.))+.55*exp(-r*r*900.)-.15)*exp(-r*r*500.);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.66,.67),.75*foam);
     pulpRough=.05+.4*foam;
     float rim=winter*smoothstep(.72,1.,pulpSkin.z+.25*(ground-.5));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.68,.74),rim*.8); pulpRough+=rim*.2;
   }else if(pulpKind==1.){
     float spot=pulpNoise(m*140.)*.6+pulpNoise(m*37.)*.4;
     diffuseColor.rgb*=mix(1.,.55+.9*spot,close*.8);
     pulpMetal=.55; pulpRough=.38+.26*spot;
   }else{
     float lava=float(pulpKind==4.), sand=float(pulpKind==3.), tuff=float(pulpKind==5.), speckled=float(pulpKind==6.), marble=float(pulpKind==7.), smooth9=float(pulpKind==9.), banded=float(pulpKind==10.);
     float layer=sand>0.?1.:tuff>0.?0.:lava>0.?4.:3.;
     vec3 skin=matterAt(layer,m,gx,gy,sand>0.?1.1:tuff>0.?.9:lava>0.?.55:1.3);
     float body=speckled+marble+smooth9>0.?.12:lava>0.?.5:tuff+sand>0.?.55:.30;
     vec3 base=diffuseColor.rgb*mix(1.,skin.r,body);
     float cloud=pulpNoise(m*vec2(6.,2.6))*.6+pulpNoise(m*vec2(19.,8.))*.4;
     base*=.86+.28*cloud;
     float grain=pulpNoise(m*560.)*.6+pulpNoise(m*300.+5.)*.4;
     base*=1.+fine*(grain-.5)*(speckled>0.?1.5:lava>0.?.75:.34);
     if(banded>0.){
       float band=pulpNoise(vec2(m.x*34.+1.6*pulpNoise(m*vec2(7.,3.)),m.y*.9))*.65+pulpNoise(vec2(m.x*90.,m.y*1.6))*.35;
       base*=mix(.58,1.22,smoothstep(.25,.75,band));
     }
     if(speckled>0.) base+=fine*.16*step(.74,pulpNoise(m*420.+3.));
     // Small round holes, as in every lava stone.
     float pore=smoothstep(.78,.92,pulpNoise(m*(lava>0.?260.:150.)+11.))*(1.-speckled)*(1.-marble)*(1.-smooth9)*(1.-smoothstep(.0016,.006,px));
     base*=1.-(lava>0.?.50:.38)*pore;
     pulpLean+=(right*skin.g+upward*skin.b)*(lava>0.?.75:speckled+marble+smooth9>0.?.05:.45)*close;
     if(marble>0.){
       float vein=pulpNoise(m*vec2(8.,3.)+2.*pulpNoise(m*11.));
       base=mix(base,base*vec3(.74,.62,.50),smoothstep(.45,.85,vein)*.6);
     }

     // Where water runs.
     float wet=pulpSkin.y, run=pulpSkin.z, lime=0., front=pulpNoise(m*vec2(3.1,1.3)+31.);
     wet=smoothstep(.28,.62,wet+.55*(pulpNoise(m*23.)-.5)*(1.-abs(2.*wet-1.))+.10*(pulpNoise(m*70.)-.5));
     if(run>=0.){
       float bend=(pulpNoise(m*vec2(8.,17.))-.5)*.8;
       float drops=pulpNoise(vec2(m.x*104.+bend,m.y*1.3))*.42+pulpNoise(vec2(m.x*37.+bend*.5,m.y*.8+4.))*.26+pulpNoise(vec2(m.x*8.,m.y*.5+9.))*.32;
       // More water runs down on one side than on the others.
       float most=lava>0.?mix(.40,.72,smoothstep(-.05,1.,run+.55*(.5-front))):mix(.47,.76,smoothstep(-.05,.9,run+.7*(.5-front)+.35*(pulpPlace.z-.5)));
       float streak=smoothstep(most,most+.03,drops);
       wet=max(wet,streak*(1.-smoothstep(1.,1.45,run)));
       // Close to the rim the stone is never quite dry.
       wet=max(wet,.55*(1.-smoothstep(.02,.34,run+.5*(pulpNoise(m*vec2(11.,3.)+5.)-.5))));
       lime=smoothstep(most-.09,most-.02,drops)*(1.-streak)*smoothstep(.12,.6,run)*(1.-smoothstep(1.2,1.6,run));
       lime*=.22+.55*lava*smoothstep(.62,.95,run);
     }
     // The foot of the stone drinks from the floor.
     float foot=1.-smoothstep(.0,.13,pulpAt.y+.12*(pulpNoise(m*vec2(16.,5.))-.45));
     wet=max(wet,foot*.85*step(abs(n.y),.75));
     // Dirt sits in the lower part, thirty years of it.
     base*=1.-.16*(1.-smoothstep(0.,.55,pulpAt.y+.2*(cloud-.5)));

     if(pulpCut.z>.5){
       float e=max(.7*max(length(dFdx(pulpCut.xy)),length(dFdy(pulpCut.xy))),.004);
       float here=pulpSign(pulpCut.z,pulpCut.xy,e);
       vec2 slope=vec2(pulpSign(pulpCut.z,pulpCut.xy+vec2(e,0.),e),pulpSign(pulpCut.z,pulpCut.xy+vec2(0.,e),e))-here;
       float soft=1.-smoothstep(.02,.09,e);
       if(pulpCut.z<7.5||pulpCut.z>8.5) pulpLean-=(right*slope.x+upward*slope.y)*min(1.6,.028/e)*(.35+.65*soft);
       base*=1.+here*(pulpCut.z>7.5&&pulpCut.z<8.5||pulpCut.z<2.5&&pulpCut.z>1.5?.65:.42);
       // Water stays in what is cut.
       wet=max(wet,wet*1.2-here*(pulpCut.z>8.5&&pulpCut.z<9.5?.9:.25*smoothstep(1.,.2,run))*step(0.,run));
     }
     vec3 chalk=vec3(.60,.585,.545);
     base=mix(base,chalk,lime*.55*(.4+.6*pulpNoise(m*90.)));
     // Wet stone is darker and a little more coloured.
     vec3 soaked=mix(vec3(dot(base,vec3(.3,.6,.1))),base,1.02)*(marble>0.?.62:sand+tuff>0.?.56:lava>0.?.38:.44);
     pulpRough=sand>0.?.8:speckled+smooth9>0.?.34:marble>0.?.42:.88;
     base=mix(base,max(soaked,0.),wet);
     float film=wet*(.72+.28*pulpNoise(m*120.));
     pulpRough=mix(pulpRough,speckled+marble+smooth9>0.?.10:.24,film);
     pulpLean*=1.-.35*wet;
     if(winter>0.){
       // Snow on what looks up and is dry, thin ice where the water creeps.
       float lies=smoothstep(.55,.9,n.y)*(1.-smoothstep(.1,.55,wet))*smoothstep(.18,.5,cloud+.1);
       float ice=wet*step(0.,run)*smoothstep(.25,.7,run)*smoothstep(.35,.75,pulpNoise(m*vec2(30.,6.)+3.));
       base=mix(base,vec3(.50,.57,.63),ice*.62*winter);
       base=mix(base,vec3(.72,.79,.88),lies*.92*winter);
       pulpRough=mix(pulpRough,.16,ice*winter); pulpRough=mix(pulpRough,.9,lies*winter);
     }
     diffuseColor.rgb=base;
   }
 }`
const lamps = `#include <emissivemap_fragment>
 if(dusk>0.) totalEmissiveRadiance+=dusk*diffuseColor.rgb*(1.-pulpMetal)*vec3(.92,.65,.36)*streetLight(pulpOver)*.8*(.35+.65*clamp(pulpUp,0.,1.));`

export function pulpulakStone() {
  const m = std(0xffffff, { vertexColors: true, roughness: 0.86 })
  m.customProgramCacheKey = () => 'pulpulak stone'
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { matter: { value: matter }, winter, dusk: evening, running })
    bindLamps(s)
    s.vertexShader =
      'attribute vec4 skin; attribute vec3 cut; varying vec4 pulpSkin; varying vec3 pulpCut, pulpAt, pulpFace, pulpPlace; varying vec2 pulpOver;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         pulpSkin=skin; pulpCut=cut; pulpAt=position; pulpFace=normal;
         vec4 pulpHome=modelMatrix*batchingMatrix*vec4(0.,0.,0.,1.);
         vec2 pulpTurn=normalize(batchingMatrix[0].xz);
         pulpPlace=vec3(pulpTurn,fract(sin(dot(floor(pulpHome.xz*4.),vec2(12.9898,78.233)))*437.5453));
         pulpOver=(modelMatrix*batchingMatrix*vec4(position,1.)).xz;`,
      )
    s.fragmentShader =
      'uniform float winter, dusk, running; varying vec4 pulpSkin; varying vec3 pulpCut, pulpAt, pulpFace, pulpPlace; varying vec2 pulpOver;\n' +
      matterGLSL + lightFieldGLSL + noiseGLSL + signGLSL +
      s.fragmentShader
        .replace('#include <color_fragment>', colour)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=pulpRough;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=pulpMetal;')
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
           vec3 pulpTilt=vec3(pulpPlace.x*pulpLean.x-pulpPlace.y*pulpLean.z,pulpLean.y,pulpPlace.y*pulpLean.x+pulpPlace.x*pulpLean.z);
           normal=normalize(normal+(viewMatrix*vec4(pulpTilt,0.)).xyz);`,
        )
        // Round a hollow stands stone, not sky.
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n if(pulpKind==2.) reflectedLight.indirectSpecular*=pulpCut.z>.5?.45:.60;')
        .replace('#include <emissivemap_fragment>', lamps)
  }
  return m
}
