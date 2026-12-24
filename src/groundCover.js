import * as T from 'three'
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

// Green and teal underpainting mark open land and parks respectively.
// The blocks, paths, playing courts, paving and roads are painted over
// these masks. The selected surface breaks up the edge at street level.
export const surfaceGLSL = `
 if(base.g>base.r*1.40 && base.g>base.b*1.26){
   float marker=base.b/max(base.r,.001);
   float park=smoothstep(.74,1.10,marker);
   float campus=1.-smoothstep(.26,.35,marker);
   float ndvi=summerIndex(streetUV);
   vec3 grass=texture2D(leafy_grass,streetUV*.156).rgb;
   vec3 dust=texture2D(grass_ground,streetUV*.111).rgb;
   float breakup=clamp(.55*grass.g+.45*dust.r,0.,.56)-.197;
   // Dry fields flanking Ayas have little vegetation but no pavement.
   float field=smoothstep(2.4,3.4,marker);
   float value=ndvi+breakup*.224-.16*campus;
   value=mix(value,.244+ndvi*.37+breakup*.296,field);
   // Overgrown building ground: broken soil and weeds, no paving at all.
   float wild=1.-smoothstep(.002,.006,base.r);
   value=mix(value,.27+breakup*.58,wild);
   float soil=max(wild,smoothstep(.105,.307,value+.074*park));
   float leaf=smoothstep(.284,.557,value+.076*park);
   vec3 court=vec3(.372,.349,.313)*clamp(detail*vec3(1.11,1.22,1.48),.48,1.61);
   vec3 earth=vec3(.315,.244,.147)*clamp(dust*vec3(5.81,7.46,14.73),.51,1.51)*mix(vec3(1.),vec3(.58,.63,.74),wild);
   vec3 meadow=mix(vec3(.239,.238,.099),vec3(.109,.192,.061),smoothstep(.36,.66,ndvi));
   vec3 turf=meadow*clamp(grass*vec3(2.95,4.02,7.83),.42,1.75);
   diffuseColor.rgb=mix(mix(court,earth,soil),turf,leaf);
 }else{
   if(base.g>base.r*1.25 && base.g>base.b)detail=texture2D(leafy_grass,streetUV*.165).rgb*3.83;
   else if(base.b>base.r && base.r<.235)detail=texture2D(asphalt_02,streetUV*.13).rgb*4.75;
   diffuseColor.rgb=base*clamp(detail,vec3(.32),vec3(2.1));
 }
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
