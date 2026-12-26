import * as T from 'three'
import { scene, std } from './engine.js'
import { evening } from './squareShow.js'
import { treeActive, winter } from './season.js'
import { bindLamps, lightFieldGLSL } from './streetLighting.js'
import { bindCover, coverGLSL, groundLean, pavingGLSL } from './groundCover.js'
import { openings } from './northStreet.js'
import { east, south } from './streets.js'

// The stone floors of the great squares. The picture of a ground tile is too
// coarse for a carpet of stones, so these floors are a mesh of their own that
// lies exactly on the flat ground, and the shader draws every slab. All of them
// share one material. Kinds are listed in sightcentrePlan.js.
const pattern = `
 const vec3 GREY=vec3(.236,.220,.204), PALE=vec3(.330,.312,.290), DARK=vec3(.112,.104,.100),
   CREAM=vec3(.560,.440,.320), RED=vec3(.205,.118,.096), ROSE=vec3(.395,.352,.318);
 float ringBand(float d, float lo, float hi, float e){ return smoothstep(lo-e,lo+e,d)*(1.-smoothstep(hi-e,hi+e,d)); }
 float frameDist(vec2 q, vec2 h){ vec2 a=abs(q)-h; return max(a.x,a.y); }
 float rhomb(vec2 q, vec2 h){ q=abs(q); return (q.x/h.x+q.y/h.y-1.)/length(1./h); }
 vec3 layer(vec3 below, vec3 tint, float d, float e){ return mix(tint,below,smoothstep(-e,e,d)); }
 // One stone among its neighbours: its own shade, its joint, its grain.
 vec3 dressed(vec3 tint, vec3 s, vec2 p, vec4 wide, vec4 calm){
   vec4 grain=grit(p);
   tint*=(1.+s.y*.30)*(1.+s.z*vec3(.10,0.,-.09))*(1.-.46*s.x);
   // The skin of sawn basalt and, on the pale and red bands, of tuff with its pores.
   // Every slab was cut from another place.
   vec2 at=p+s.yz*9., gx=dFdx(p), gy=dFdy(p);
   float tuff=smoothstep(.05,.10,tint.r-tint.b);
   vec3 skin=mix(matterAt(3.,at,gx,gy,1.5),matterAt(0.,at,gx,gy,1.2),tuff);
   lean+=skin.gb*.8; gloss+=.12;
   return tint*mix(1.,skin.r,.72)*(.86+.09*grain.r+.11*grain.b)*(.84+.22*wide.a+.16*calm.g);
 }
 // The fields of nested frames before the fountains, cream bands in grey basalt.
 vec3 terraceFloor(vec2 q, float e){
   vec3 tint=GREY;
   vec2 cell=vec2(6.76,9.60), o=q-vec2(-37.18,8.40), n=floor(o/cell);
   if(n.x>=0.&&n.x<11.&&n.y>=0.&&n.y<3.){
     float d=-frameDist(o-(n+.5)*cell,vec2(3.00,4.42));
     tint=mix(tint,CREAM,max(ringBand(d,0.,.55,e),ringBand(d,1.38,1.78,e)));
     tint=mix(tint,DARK*1.35,smoothstep(2.20-e,2.20+e,d));
   }
   float field=frameDist(q-vec2(0.,22.80),vec2(37.18,14.40));
   tint=mix(tint,DARK,max(ringBand(field,.55,.72,e),ringBand(field,1.45,1.62,e)));
   // Slanting pairs of bands on the walks at both ends of the basin.
   if(abs(q.x)>34.8&&abs(q.x)<43.&&q.y<4.4&&q.y>-34.){
     float along=mod(q.y+abs(q.x)*.8,7.4);
     tint=mix(tint,CREAM,max(ringBand(along,0.,.62,e),ringBand(along,1.5,2.05,e)));
   }
   // The row of squares below the steps of the museum.
   float k=clamp(floor(q.x/6.25+.5),-6.,6.);
   float d=-frameDist(q-vec2(k*6.25,-43.77),vec2(2.86));
   tint=mix(tint,CREAM,ringBand(d,0.,.48,e));
   tint=mix(tint,DARK*1.25,ringBand(d,1.05,2.10,e));
   return tint;
 }
 // The stone carpet in the middle of the oval.
 vec3 carpetFloor(vec2 q, float e){
   vec3 tint=GREY*mix(.92,1.10,step(.5,fract(q.y/1.92)));
   float k=clamp(floor(q.x/21.12+.5),-2.,2.);
   vec2 u=vec2(q.x-21.12*k,q.y);
   tint=layer(tint,CREAM,rhomb(u,vec2(14.5,12.8)),e);
   tint=layer(tint,DARK,rhomb(u,vec2(11.5,9.31)),e);
   tint=layer(tint,PALE*.92,rhomb(u,vec2(10.8,8.62)),e);
   tint=layer(tint,CREAM,rhomb(u,vec2(8.1,6.5)),e);
   tint=layer(tint,RED,rhomb(u,vec2(6.92,5.46)),e);
   tint=layer(tint,DARK,rhomb(u,vec2(4.33,3.58)),e);
   tint=layer(tint,PALE,rhomb(u,vec2(2.95,2.4)),e);
   tint=layer(tint,CREAM,rhomb(vec2(abs(u.x)-7.34,u.y),vec2(2.32,2.22)),e);
   tint=layer(tint,RED,rhomb(vec2(abs(u.x)-7.34,u.y),vec2(1.35,1.28)),e);
   tint=layer(tint,RED*1.15,rhomb(vec2(u.x,abs(u.y)-8.2),vec2(2.,1.6)),e);
   float m=clamp(floor(q.x/21.12),-2.,1.);
   vec2 v=vec2(q.x-21.12*(m+.5),abs(q.y)-8.27);
   tint=layer(tint,CREAM,rhomb(v,vec2(5.63,4.52)),e);
   tint=layer(tint,DARK,rhomb(v,vec2(3.69,3.12)),e);
   tint=layer(tint,PALE,rhomb(v,vec2(2.88,2.31)),e);
   tint=layer(tint,RED*1.2,rhomb(v,vec2(1.27,1.17)),e);
   float rim=13.15-length(vec2(max(abs(q.x)-41.,0.),q.y));
   tint=mix(CREAM,tint,smoothstep(.62-e,.62+e,rim));
   return mix(tint,DARK,ringBand(rim,.62,1.05,e));
 }
 // Northern Avenue: pale rose rows with thin strips of dark red between them.
 vec3 avenueFloor(vec2 q, float e){
   float row=floor(q.y/2.52), in1=fract(q.y/2.52)*2.52;
   vec3 tint=ROSE*(.95+.10*step(.5,fract(row*.5)));
   tint=mix(tint,vec3(.250,.245,.245),ringBand(in1,.84,.98,e)*step(.30,fract(q.x*.11+row*.37)));
   tint=mix(tint,vec3(.150,.070,.058),ringBand(in1,0.,.115,e));
   float side=abs(abs(q.x)-7.);
   tint=mix(tint,vec3(.265,.255,.250),1.-smoothstep(.16-e,.16+e,side));
   float drain=abs(fract(q.y/26.+.5)-.5)*26.;
   float slot=step(.35,fract(q.x/.62))*step(.35,fract(q.x/.052));
   return mix(tint,mix(vec3(.13),vec3(.03),slot),1.-smoothstep(.13-e,.13+e,drain));
 }
 // Freedom Square: grey slabs in a wide net of darker and lighter bands.
 vec3 forumFloor(vec2 q, float e){
   vec2 g=abs(fract(q/7.2+.5)-.5)*7.2;
   float line=min(g.x,g.y), node=max(g.x,g.y);
   vec3 tint=mix(PALE*.96,PALE*.82,step(.5,fract((floor(q.x/7.2)+floor(q.y/7.2))*.5)));
   tint=mix(DARK*1.5,tint,smoothstep(.30-e,.30+e,line));
   tint=mix(ROSE,tint,smoothstep(.60-e,.60+e,node));
   // A ring around the middle of the square.
   float ring=length(q-vec2(0.,-21.));
   tint=mix(tint,DARK*1.25,max(ringBand(ring,28.4,28.7,e),ringBand(ring,30.7,31.,e)));
   return mix(tint,ROSE*1.08,ringBand(ring,28.7,30.7,e));
 }
 // Aznavour Square: pale slabs in a net of dark lines, a rosy stone where they meet.
 vec3 cinemaFloor(vec2 q, float e){
   vec2 cell=q/2.897, at=(fract(cell)-.5)*2.897, n=floor(cell);
   vec2 g=2.897*.5-abs(at);
   float line=min(g.x,g.y), node=max(g.x,g.y);
   float turn=step(.5,fract((n.x+n.y)*.5));
   vec3 tint=mix(PALE*1.04,PALE*.90,turn);
   tint=mix(tint,PALE*.74,ringBand(max(abs(at.x),abs(at.y)),.80,.90,e));
   tint=mix(GREY*.80,tint,smoothstep(.17-e,.17+e,line));
   return mix(ROSE*.86,tint,smoothstep(.17-e,.17+e,node));
 }
`
// The same light at night and the same snow as on the streets around.
const finish = `
 vec2 local=streetUV-vec2(-6207.,3815.);
 vec2 plaza=vec2(dot(local,vec2(.708,.706)),dot(local,vec2(-.706,.708)));
 if(winter>0.){
   float snow=smoothstep(.10,.36,tint.r)*(kind>7.5?.12:.44)*clamp(.66+.45*fine.b,.43,1.);
   if(abs(kind-10.)<.5)snow=.86;
   tint=mix(tint*vec3(.96,.995,1.05),vec3(.72,.83,.96)*clamp(.67+.38*fine.g,.56,1.18),snow);
   if(treeActive>0.){
     float radius=length(local);
     tint*=.47+.53*smoothstep(8.,11.,radius);
     totalEmissiveRadiance+=dusk*vec3(.64,.29,.065)*(1.-smoothstep(8.,19.,radius));
   }
 }
 diffuseColor.rgb=tint;
 if(dusk>0.){
   float spill=exp(-abs(plaza.y+88.)*.12)*step(abs(plaza.x-8.),36.);
   vec3 warm=vec3(.92,.65,.36)*streetLight(streetUV);
   totalEmissiveRadiance+=dusk*tint*(spill*vec3(.16,.18,.32)+warm*(.67+(kind>7.5&&kind<9.5?.17:0.)));
 }
`
let material
export function pavingMaterial() {
  if (material) return material
  material = std(0xffffff, { roughness: 0.86, polygonOffset: true, polygonOffsetFactor: -0.5, polygonOffsetUnits: -1 })
  material.customProgramCacheKey = () => 'square paving'
  material.onBeforeCompile = (s) => {
    s.uniforms.dusk = evening
    s.uniforms.winter = winter
    s.uniforms.treeActive = treeActive
    bindCover(s, east, south)
    bindLamps(s)
    s.vertexShader =
      'varying vec2 streetUV; attribute vec4 lay; varying vec4 vLay;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n streetUV=(modelMatrix*vec4(position,1.)).xz; vLay=lay;',
      )
    s.fragmentShader =
      coverGLSL + lightFieldGLSL + pavingGLSL + pattern +
      'uniform float dusk, winter, treeActive; varying vec2 streetUV; varying vec4 vLay;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
      ${openings}
      // Blocks and rims have upright sides, so their grain follows the stone.
      vec2 gp=abs(vLay.z-6.)<.5?vLay.xy:streetUV-coverFrame.xy;
      vec4 fine=texture2D(groundNoise,gp*.71);
      vec4 wide=texture2D(groundNoise,gp*.043);
      vec4 calm=texture2D(groundNoise,gp*.0061);
      vec2 q=vLay.xy;
      float kind=floor(vLay.z+.5), seed=vLay.w;
      vec2 dq=vec2(length(vec2(dFdx(q.x),dFdy(q.x))),length(vec2(dFdx(q.y),dFdy(q.y))));
      float e=.5*max(dq.x,dq.y)+.0015;
      vec3 tint;
      if(kind<1.5)tint=dressed(terraceFloor(q,e),slabs(q,dq,vec2(.90,.45),.5),gp,wide,calm);
      else if(kind<2.5)tint=dressed(carpetFloor(q,e),slabs(q,dq,vec2(.48,.48),0.),gp,wide,calm);
      else if(kind<3.5)tint=dressed(mix(GREY,PALE,seed),slabs(q,dq,vec2(.90,.45),.5),gp,wide,calm);
      else if(kind<4.5)tint=dressed(avenueFloor(q,e),slabs(q,dq,vec2(.84,.42),.5),gp,wide,calm);
      else if(kind<5.5)tint=dressed(forumFloor(q,e),slabs(q,dq,vec2(.60,.60),0.),gp,wide,calm);
      else if(kind<6.5)tint=dressed(mix(DARK*1.2,PALE,seed)*mix(.42,1.,smoothstep(.065,.10,seed)),slabs(q,dq,vec2(1.05,4.),0.),gp,wide,calm);
      else if(kind<7.5)tint=dressed(mix(ROSE,vec3(.36,.20,.155),seed),slabs(q,dq,vec2(.60,.30),.5),gp,wide,calm);
      else if(kind<9.5){
        // Tyres rub the paint away in spots.
        tint=kind<8.5?vec3(.70,.70,.675):vec3(.64,.43,.07);
        vec4 grain=grit(gp);
        tint*=.86+.10*fine.g+.10*grain.b;
        float rub=.42*grain.b+.25*fine.b+.25*grain.r+.9*(wide.g-.46)+.8*(calm.a-.5)+.12;
        tint=mix(tint,vec3(.165),.72*seed*smoothstep(.42,.90,rub));
      }else if(kind>10.5){
        tint=dressed(cinemaFloor(q,e),slabs(q+.0,dq,vec2(.7243,.7243),0.),gp,wide,calm);
      }else{
        // Loose soil of a flower bed, raked into rows.
        float row=abs(fract(q.y/.46)-.5);
        tint=vec3(.150,.112,.080)*(.55+.5*fine.b+.3*fine.r)*(.70+.7*smoothstep(.05,.42,row));
      }
      ${finish}
    `,
      )
        .replace('#include <normal_fragment_maps>', groundLean.normal)
        .replace('#include <roughnessmap_fragment>', groundLean.roughness)
  }
  return material
}

export function pavingMesh(name, { origin, position, normal, lay, index }, parent = scene) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setAttribute('lay', new T.Float32BufferAttribute(lay, 4))
  g.setIndex(index)
  const m = new T.Mesh(g, pavingMaterial())
  m.position.set(origin.x, 0, origin.z)
  m.receiveShadow = true
  m.name = name
  m.raycast = () => {}
  parent.add(m)
  return m
}
