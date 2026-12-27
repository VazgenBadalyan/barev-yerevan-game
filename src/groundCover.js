import * as T from 'three'
import { pavingReliefGLSL } from './pavingRelief.js'
import { vegetationGrid, vegetationExtent } from './vegetation.js'

const { width, height, spacing } = vegetationExtent
// All pavement tiles and the distant hill mesh share one single-channel
// sampler. No new draw calls or per-frame raster work.
const cover = new T.DataTexture(vegetationGrid, width, height, T.RedFormat)
cover.magFilter = cover.minFilter = T.LinearFilter
cover.needsUpdate = true
export function bindCover(shader, east, south) {
  shader.uniforms.vegetation = { value: cover }
  shader.uniforms.coverFrame = {
    value: new T.Vector4(east, south, 1 / (width * spacing), 1 / (height * spacing)),
  }
}
export const coverGLSL = `
 uniform sampler2D vegetation;
 uniform vec4 coverFrame;
 float summerIndex(vec2 p){
   return .75*texture2D(vegetation,.5+(p-coverFrame.xy)*coverFrame.zw).r;
 }
`

// Blades (turf.js) and the ground below them share growth and color. The ground
// can then take over from the geometry at any distance without a visible edge.
export const meadowGLSL = `
 float meadowHash(vec2 p){
   vec3 q=fract(p.xyx*.1031);
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
 float meadowNoise(vec2 p){
   vec2 i=floor(p), f=fract(p);
   f*=f*(3.-2.*f);
   return mix(mix(meadowHash(i),meadowHash(i+vec2(1.,0.)),f.x),
     mix(meadowHash(i+vec2(0.,1.)),meadowHash(i+1.),f.x),f.y);
 }
 float meadowGrowth(float ndvi,float park){
   return smoothstep(.14,.36,ndvi+.076*park);
 }
 bool grassPaint(vec3 base){
   return base.g>max(base.r*1.25,base.b)+.002;
 }
 bool marksLand(vec3 base){
   return base.g>base.r*1.40 && base.g>base.b*1.26;
 }
 // Open land rather than a park. The driest fields carry the bluest marker.
 float openGrass(vec3 base){
   float marker=base.b/max(base.r,.001);
   float park=smoothstep(.74,1.10,marker)*(1.-smoothstep(2.4,3.4,marker));
   return float(marksLand(base))*(1.-park);
 }
 // Bare hillsides, dry fields and overgrown pits are painted without red.
 // Only there does the satellite decide how much grows. A pixel of it is ten
 // metres wide, so elsewhere it would end a lawn in the middle of a verge.
 bool bareLand(vec3 base){
   return marksLand(base) && (base.b>base.r*2.4 || base.r<.006);
 }
 float grassGrowth(vec3 base,float ndvi){
   if(!bareLand(base))return float(grassPaint(base));
   return sqrt(meadowGrowth(ndvi,smoothstep(.74,1.10,base.b/max(base.r,.001))));
 }
 // Clumps keep a size of several pixels at any distance. They double from one
 // whole number to the next, and two sizes blend at any time.
 float clumpSize(float span){
   return max(0.,log2(span*4.2/.034));
 }
 // Grass that is too far away to have blades: closed and lit toward the
 // horizon, with some shade between the clumps when seen from above.
 float meadowBare(vec3 eye,vec3 up,vec2 p,float size){
   float closed=1.-smoothstep(.05,.42,abs(dot(eye,up)));
   float k=floor(size), scale=1./(.068*exp2(k));
   float clump=mix(meadowNoise(p*scale),meadowNoise(p*scale*.5),smoothstep(0.,1.,size-k))-.5;
   return mix(.80,1.,closed)*(1.+(.34-.20*smoothstep(4.,7.,size))*clump);
 }
 // Where clover has spread through the lawn, in patches of a step or two.
 float cloverPatch(vec2 p){
   return smoothstep(.46,.78,.62*meadowNoise(p*.62+71.)+.38*meadowNoise(p*1.9+23.));
 }
 // Soft changes of tone, each gone before it is smaller than a pixel. Mown
 // grass is even and green. Open land dries out in stretches of some metres.
 vec3 meadowColor(vec2 p,float ndvi,float open,float span){
   float dry=.65*meadowNoise(p*.12)+.35*meadowNoise(p*.43+17.)+.5*(ndvi-.32);
   vec3 tint=mix(vec3(1.12,.95,.80),vec3(.82,1.04,.92),smoothstep(.22,.78,dry));
   tint=mix(vec3(.80,1.03,.90),tint,.25+.75*open);
   // Clover is cooler and a little darker, also from far away.
   tint*=mix(vec3(1.),vec3(.84,.97,.90),.7*cloverPatch(p));
   float tone=(meadowNoise(p*1.6+9.)-.5)*(1.-smoothstep(.22,.62,span))
     +(meadowNoise(p*.47+31.)-.5)*(1.-smoothstep(.8,2.1,span));
   return vec3(.205,.282,.078)*tint*(1.+mix(.16,.34,open)*tone);
 }
`

export const groundPixelGLSL = `
 // Seen along the ground a pixel is far longer than it is wide.
 float groundPixel(vec2 p){
   float a=length(dFdx(p)), b=length(dFdy(p));
   return pow(max(a,b),.3)*pow(min(a,b),.7);
 }
`

// Green and teal underpainting mark open land and parks respectively.
// The blocks, paths, playing courts, paving and roads are painted over
// these masks. The selected surface breaks up the edge at street level.
export const surfaceGLSL = `
 // Weights for paving, dry ground and grass follow the same blend as color.
 vec3 surfaceWeights=vec3(0.);
 float grassScale=.156;
 // Share of the ground covered by standing grass, before the viewing angle.
 float growth=0.;
 float meadowSpan=max(length(dFdx(streetUV)),length(dFdy(streetUV)));
 float meadowPixel=groundPixel(streetUV);
 if(base.g>base.r*1.40 && base.g>base.b*1.26){
   float ndvi=summerIndex(streetUV);
   vec3 grass=texture2D(leafy_grass,streetUV*grassScale).rgb;
   vec3 dust=texture2D(grass_ground,streetUV*.111).rgb;
   // Painted grass is grass up to its edge. Paving is always painted as such,
   // so nothing here may turn into stone. Only bare land shows its soil.
   float wild=1.-smoothstep(.002,.006,base.r);
   float leaf=1.;
   if(bareLand(base)){
     float breakup=clamp(.55*grass.g+.45*dust.r,0.,.56)-.197;
     float value=mix(.244+ndvi*.37+breakup*.296,.27+breakup*.58,wild);
     leaf=smoothstep(.284,.557,value+.076);
   }
   vec3 earth=vec3(.315,.244,.147)*clamp(dust*vec3(5.81,7.46,14.73),.51,1.51)*mix(vec3(1.),vec3(.58,.63,.74),wild);
   vec3 meadow=mix(vec3(.239,.238,.099),vec3(.109,.192,.061),smoothstep(.36,.66,ndvi));
   vec3 turf=meadow*clamp(grass*vec3(2.95,4.02,7.83),.42,1.75);
   growth=grassGrowth(base,ndvi);
   surfaceWeights=vec3(0.,1.-leaf,leaf);
   diffuseColor.rgb=mix(earth,turf,leaf);
 }else{
   if(base.g>base.r*1.25 && base.g>base.b){
     grassScale=.165;
     detail=texture2D(leafy_grass,streetUV*grassScale).rgb*3.83;
     surfaceWeights.z=1.;
     growth=float(grassPaint(base));
   }
   else if(base.b>base.r && base.r<.235)detail=texture2D(asphalt_02,streetUV*.13).rgb*4.75;
   else if(base.r>base.b)surfaceWeights.x=smoothstep(.06,.18,base.r);
   diffuseColor.rgb=base*clamp(detail,vec3(.32),vec3(2.1));
 }
 growth*=1.-winter;
 if(growth>0.){
   // Looking down shows some shade between the blades. Toward the horizon
   // they close up, so only their lit tips remain.
   vec3 canopy=meadowColor(streetUV,summerIndex(streetUV),openGrass(base),meadowSpan)
     *meadowBare(normalize(vViewPosition),normalize(vNormal),streetUV,clumpSize(meadowPixel));
   float canopyCover=growth*.94;
   diffuseColor.rgb=mix(diffuseColor.rgb,canopy,canopyCover);
   surfaceWeights=mix(surfaceWeights,vec3(0.,0.,1.),canopyCover);
 }
`

// Derivatives must be taken before branching on the surface mask. All three
// maps use world XZ, so the tangent frame also follows the slope across tiles.
export const surfaceNormalsGLSL = `
 vec2 dx=dFdx(streetUV), dy=dFdy(streetUV);
 float relief=(1.-smoothstep(18.,55.,length(vViewPosition)))*(1.-.75*winter);
 if(relief>0.){
   vec2 slope=vec2(0.);
   if(surfaceWeights.x>0.){
     vec2 paving=textureGrad(normalMap,vNormalMapUv,dx*.30,dy*.30).rg*2.-1.;
     slope+=paving*surfaceWeights.x*1.25;
   }
   if(surfaceWeights.y>0.){
     vec2 soil=textureGrad(grass_ground_n,streetUV*.111,dx*.111,dy*.111).rg*2.-1.;
     slope+=soil*surfaceWeights.y*.8;
   }
   if(surfaceWeights.z>0.){
     vec2 grass=textureGrad(leafy_grass_n,streetUV*grassScale,dx*grassScale,dy*grassScale).rg*2.-1.;
     slope+=grass*surfaceWeights.z*1.1;
   }
   normal=normalize(tbn*vec3(slope*relief,1.));
 }
 float pavingWeight=surfaceWeights.x*relief;
 ${pavingReliefGLSL}
`

// Mapped gravel is mostly bare hillside. The satellite index decides between
// dry earth and grass there. Paving stones would look like unfinished ground.
const colors = { lot: '#797b80', walk: '#b1a99f', court: '#958276', gravel: '#169f68', campus: '#4e9423' }
export function paintSurfaces(c, items, campus) {
  c.save()
  for (const f of items) {
    if (f.type !== 'surface' || (f.kind === 'campus') !== campus) continue
    c.beginPath()
    for (const ring of f.rings) {
      c.moveTo(ring[0].x, ring[0].z)
      for (let j = 1; j < ring.length; j++) c.lineTo(ring[j].x, ring[j].z)
      c.closePath()
    }
    c.fillStyle = colors[f.kind]
    c.fill('evenodd')
    if (f.kind === 'lot' && f.rings.length === 1 && f.pts.length === 4) parkingBays(c, f.pts)
    if (f.kind === 'lot' || f.kind === 'court') {
      c.lineWidth = 0.24
      c.strokeStyle = f.kind === 'lot' ? '#aaa39b' : '#d7c9ac'
      c.stroke()
    }
  }
  c.restore()
}
// Mark stalls only on straight rectangular surface lots. Leave the
// irregular parking yards unstriped when the orientation is unclear.
function parkingBays(c, p) {
  const sides = p.map((q, i) => Math.hypot(q.x - p[(i + 1) % 4].x, q.z - p[(i + 1) % 4].z))
  const k = sides.indexOf(Math.max(...sides)),
    w = sides[k],
    d = sides[(k + 1) % 4]
  if (
    w < 10 ||
    d < 4.45 ||
    d > 8.5 ||
    Math.abs(w - sides[(k + 2) % 4]) > 0.7 ||
    Math.abs(d - sides[(k + 3) % 4]) > 0.43
  )
    return
  const a = p[k],
    b = p[(k + 1) % 4],
    q = p[(k + 3) % 4]
  const dx = b.x - a.x,
    dz = b.z - a.z
  if (Math.abs((q.x - a.x) * dx + (q.z - a.z) * dz) > 0.4 * w) return
  const n = Math.floor(w / 2.46)
  c.save()
  c.clip()
  c.translate(a.x, a.z)
  c.rotate(Math.atan2(dz, dx))
  c.fillStyle = '#ece2c28c'
  const s = dx * (q.z - a.z) - dz * (q.x - a.x) > 0 ? 1 : -1
  for (let i = 1; i < n; i++) c.fillRect((w * i) / n, s * 0.32, 0.119, s * (Math.min(d, 5.56) - 0.67))
  c.restore()
}
