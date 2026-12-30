// The stone of the two granite stations, Zoravar Andranik and Garegin Nzhdeh Square:
// pictures of granite, marble and plaster, a polish that mirrors the hall, and a way to
// build one bay of a long hall once and set it up many times.
//
// The polish knows the hall as a formula: a few lines of lamps and the outline of the
// walls. So every polished floor and pylon shows the lamps as long soft streaks and the
// arches upside down, on phones too, and nothing is drawn twice.
import * as T from 'three'
import { dice, painted } from './outingKit.js'
import { phone } from './engine.js'

const { PI, sin, cos, floor, max, round } = Math

// ---------------------------------------------------------------- pictures
// A piece of polished stone, seen from near: grains of a few colours, thrown close together.
function grains(n, colours, seed, { size = 2.2, base = colours[0] } = {}) {
  const c = document.createElement('canvas'), roll = dice(seed)
  c.width = c.height = n
  const g = c.getContext('2d')
  g.fillStyle = base
  g.fillRect(0, 0, n, n)
  const count = (n * n) / (size * size) * 1.1
  for (let i = 0; i < count; i++) {
    g.fillStyle = colours[floor(roll() ** 1.4 * colours.length)]
    const w = size * (0.4 + roll() * 1.3), h = size * (0.4 + roll() * 1.3)
    g.fillRect(roll() * n, roll() * n, w, h)
  }
  return c
}
// Rows of slabs. Each is cut from another place of the stone and has a tone of its own.
function slabs(g, W, H, stone, { cols, rows, shift = 0.5, seed = 3, tone = 0.12, joint = 'rgba(20,14,12,.75)', light = null, wide = 1.6, picks = null }) {
  const roll = dice(seed), w = W / cols, h = H / rows, n = stone.width
  for (let j = 0; j < rows; j++) for (let i = -1; i < cols; i++) {
    const x = (i + (j % 2 ? shift : 0)) * w, y = j * h
    // What leaves the picture on the right comes in again on the left.
    const same = dice(seed * 91 + j * 131 + ((i + cols) % cols) * 17), a = same(), b = same(), c = same()
    g.save()
    g.beginPath()
    g.rect(x, y, w, h)
    g.clip()
    g.fillStyle = g.createPattern(picks ? picks[floor(c * picks.length)] : stone, 'repeat')
    g.translate(floor(a * n), floor(b * n))
    g.fillRect(x - n, y - n, w + n, h + n)
    g.restore()
    g.fillStyle = c > 0.5 ? `rgba(255,236,220,${(c - 0.5) * tone})` : `rgba(8,4,2,${(0.5 - c) * tone * 2.4})`
    g.fillRect(x, y, w, h)
  }
  g.fillStyle = joint
  for (let j = 0; j < rows; j++) {
    g.fillRect(0, j * h - wide / 2, W, wide)
    if (!j) g.fillRect(0, H - wide / 2, W, wide)
    for (let i = 0; i <= cols; i++) g.fillRect((i + (j % 2 ? shift : 0)) * w - wide / 2, j * h, wide, h)
  }
  if (light) {
    g.fillStyle = light
    for (let j = 0; j < rows; j++) g.fillRect(0, j * h + wide / 2, W, 1)
  }
  return roll
}
// Soft stains: water, hands, years.
function stains(g, W, H, { count = 40, seed = 5, colour = '90,70,48', strong = 0.05, tall = 1, big = 0.12 } = {}) {
  const roll = dice(seed)
  for (let i = 0; i < count; i++) {
    const r = W * (0.02 + roll() * big), x = roll() * W, y = roll() * H
    for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) {
      if (x + dx + r < 0 || x + dx - r > W || y + dy + r * tall < 0 || y + dy - r * tall > H) continue
      g.save()
      g.translate(x + dx, y + dy)
      g.scale(1, tall)
      const s = g.createRadialGradient(0, 0, 0, 0, 0, r)
      s.addColorStop(0, `rgba(${colour},${strong * (0.3 + 0.7 * ((i * 7) % 10) / 10)})`)
      s.addColorStop(1, `rgba(${colour},0)`)
      g.fillStyle = s
      g.fillRect(-r, -r, 2 * r, 2 * r)
      g.restore()
    }
  }
}
// Thin wandering lines, for marble.
function veins(g, x, y, w, h, roll, { colour = '120,124,122', count = 5, strong = 0.3, turn = roll() * PI } = {}) {
  for (let i = 0; i < count; i++) {
    let px = x + roll() * w, py = y + roll() * h, a = turn + (roll() - 0.5) * 0.7
    g.beginPath()
    g.moveTo(px, py)
    for (let k = 0; k < 9; k++) {
      a += (roll() - 0.5) * 0.9
      px += (cos(a) * w) / 7
      py += (sin(a) * w) / 7
      g.lineTo(px, py)
    }
    g.strokeStyle = `rgba(${colour},${strong * (0.25 + roll() * 0.75)})`
    g.lineWidth = 0.6 + roll() * roll() * 7
    g.stroke()
  }
}
const pictures = {
  // Dark red-brown granite in upright slabs, for frames, benches and pylons. 2.8 m.
  granite: ({ colours = ['#5a382c', '#4b2d23', '#6a4435', '#2e1d17', '#7a5440', '#211511', '#84695a'], cols = 4, rows = 6, shift = 0.5, seed = 11, tone = 0.1, size = 2, joint = 'rgba(16,9,8,.8)', light = 'rgba(214,170,150,.16)' } = {}) => painted(1024, 1024, (g, W, H) => {
    slabs(g, W, H, grains(256, colours, seed, { size }), { cols, rows, shift, seed, tone, joint, light, wide: 2 })
  }),
  // Plaster that was painted white many times. 5 m.
  plaster: ({ colour = '#eeeeeb', seed = 21 } = {}) => painted(512, 512, (g, W, H) => {
    g.fillStyle = colour
    g.fillRect(0, 0, W, H)
    const roll = dice(seed)
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = roll() > 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(96,92,84,.045)'
      g.fillRect(roll() * W, roll() * H, 1 + roll() * 3, 1 + roll() * 3)
    }
    stains(g, W, H, { count: 34, seed, strong: 0.05, tall: 1.6 })
    // Hair cracks, and a patch that was filled.
    g.strokeStyle = 'rgba(80,74,64,.2)'
    for (let i = 0; i < 4; i++) {
      let x = roll() * W, y = roll() * H
      g.beginPath()
      g.moveTo(x, y)
      for (let k = 0; k < 12; k++) g.lineTo((x += (roll() - 0.5) * 22), (y += roll() * 16))
      g.lineWidth = 0.7
      g.stroke()
    }
  }),
}
export { grains, slabs, stains, veins, pictures }

// ---------------------------------------------------------------- polish
// see: GLSL with `vec3 room(vec3 p, vec3 r, float zone, float soft)`: what the ray r from the
// point p sees, in the frame of the hall. zone 0 is the middle hall, 1 a side hall; the one
// with the smaller x is turned over, so that x always counts from the middle outwards.
// lamps: rows of tubes along z that shine as streaks, three for each zone:
//   { x, y, gap, every, at, from, to }  gap: dark that far around at, at + every, …
// door: [from, to] in |x|, the passages between the halls. What lies there belongs to
//   the hall it looks to.
// lintel: how high these passages are.
// tilt, size: how uneven the slabs lie; [across, along, shift of every other row].
export function polish(m, { lamps, room, door = [3, 5], gloss = 0.05, face = 0.045, tubes = 7, tilt = 0, size = [0.6, 0.3, 0.5], grain = 0.5, mirror = 1, dark = 0.1, lintel = 2.5, name = '' }) {
  const before = m.onBeforeCompile, f = (v) => Number(v).toFixed(4)
  const rows = lamps?.map((q) => new T.Vector4(q.x, q.y, q.gap ?? 0, q.every ?? 1)), ends = lamps?.map((q) => new T.Vector3(q.from ?? -1e3, q.to ?? 1e3, q.at ?? 0))
  m.onBeforeCompile = (shader) => {
    before(shader)
    if (lamps) Object.assign(shader.uniforms, { rows: { value: rows }, ends: { value: ends } })
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAt;varying vec3 vFace;varying vec3 vEye;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
vAt=(instanceMatrix*vec4(position,1.)).xyz;vFace=mat3(instanceMatrix)*normal;
#else
vAt=position;vFace=normal;
#endif
vEye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vAt;varying vec3 vFace;varying vec3 vEye;
float dots(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
${room}
${lamps ? `uniform vec4 rows[${rows.length}];uniform vec3 ends[${rows.length}];
float streak(vec3 p,vec3 r,int i,float soft){
  vec4 q=rows[i];vec2 to=q.xy-p.xy;float l=length(r.xy)+1e-4;vec2 d=r.xy/l;float far=dot(to,d);
  if(far<=.02)return 0.;
  float a=abs(to.x*d.y-to.y*d.x)/far,z=p.z+r.z*far/l,s=.05+soft*far/(l*l)*.4;
  float on=smoothstep(ends[i].x-s,ends[i].x+s,z)*(1.-smoothstep(ends[i].y-s,ends[i].y+s,z));
  if(q.z>0.)on*=smoothstep(q.z-s,q.z+s,abs(mod(z-ends[i].z+q.w*.5,q.w)-q.w*.5));
  // A thin lamp far away fills little of a soft mirror.
  float w=soft+.022/far;
  return on*min(1.,.03/(far*w))*exp(-a*a/(w*w));
}` : ''}`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
{
  vec3 n=normalize(vFace),v=normalize(vAt-vEye);float soft=${f(gloss)};
  ${tilt ? `vec2 slab=vAt.xz/vec2(${f(size[0])},${f(size[1])});float line=floor(slab.y);slab.x+=mod(line,2.)*${f(size[2])};
  vec2 id=vec2(floor(slab.x),line);n=normalize(n+vec3(dots(id)-.5,0.,dots(id+7.7)-.5)*${f(tilt)});soft*=.75+.7*dots(id+3.1);` : ''}
  if(dot(n,v)>0.)n=-n;
  vec3 r=reflect(v,n),p=vAt;
  float turn=vAt.x<0.?-1.:1.,side=abs(vAt.x),zone=side<${f(door[0])}?0.:side>${f(door[1])}?1.:step(0.,(abs(n.x)>.2?n.x:r.x)*turn);
  // Seats and ledges have a wall behind them: no look through to the other hall.
  bool seat=n.y>.5&&vAt.y>.05&&side>${f(door[0])}&&side<${f(door[1])};if(seat)zone=step(${f((door[0] + door[1]) / 2)},side);
  if(zone>.5){p.x*=turn;r.x*=turn;}
  float c=max(0.,-dot(n,v)),shines=${f(face)}+${f(1 - face)}*pow(1.-c,5.);
  float rough=${f(1 - grain)}+${f(grain * 2.2)}*dot(diffuseColor.rgb,vec3(.6,.8,.6));
  vec3 seen=room(p,r,zone,soft)*${f(mirror)};
  ${lamps ? `int k=int(zone)*3;
  seen+=(streak(p,r,k,soft)+streak(p,r,k+1,soft)+streak(p,r,k+2,soft))*${f(tubes)}*vec3(.95,.98,1.);` : ''}
  // In a passage its own low roof is all that most rays see.
  if(!seat&&side>${f(door[0])}&&side<${f(door[1])}){
    float out1=(r.x*turn>0.?${f(door[1])}-side:side-${f(door[0])})/max(abs(r.x),1e-3);
    seen=mix(seen,vec3(.045,.036,.026),smoothstep(${f(lintel - 0.35)},${f(lintel + 0.1)},vAt.y+r.y*out1));
  }
  // A dark corner sees little of the lamps.
  totalEmissiveRadiance+=seen*shines*rough*bright*min(1.,dot(vGlow,vec3(.8))+${f(dark)});
}
material.specularColor=vec3(0.);`)
  }
  m.customProgramCacheKey = () => 'polish-' + name + [door, gloss, face, tubes, tilt, size, grain, mirror, dark, room.length, !!lamps].join()
  return m
}
// Surfaces that do not shine at all: the lamps for people leave no spot on them.
export function dull(m) {
  const before = m.onBeforeCompile
  m.onBeforeCompile = (shader) => {
    before(shader)
    shader.fragmentShader = shader.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor=vec3(0.);')
  }
  m.customProgramCacheKey = () => 'dull'
  return m
}

// ---------------------------------------------------------------- shapes
// A surface as a grid: at(u, v) gives [x, y, z] or [x, y, z, s, t] with its place in the
// picture. Its outside is the side from which u goes right and v goes up.
export function sheet(nu, nv, at, { flat = false } = {}) {
  const p = [], uv = [], idx = []
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const q = at(i / nu, j / nv)
    p.push(q[0], q[1], q[2])
    uv.push(q[3] ?? i / nu, q[4] ?? j / nv)
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1
    idx.push(a, b, d, a, d, c)
  }
  let g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  if (flat) g = g.toNonIndexed()
  g.computeVertexNormals()
  return g
}
// The same for a list of ready points: rows of [x, y, z].
export const skin = (rows, options) => sheet(rows[0].length - 1, rows.length - 1, (u, v) => rows[round(v * (rows.length - 1))][round(u * (rows[0].length - 1))], options)

// A wall between two outlines, both as functions of t from 0 to 1 that give [x, y]: the way
// round a door or an arch and the way along the edge of the wall. Looks towards −z.
export const between = (inner, outer, z, n, rings, size = 1) => sheet(n, rings, (u, v) => {
  const a = inner(1 - u), b = outer(1 - u), x = a[0] + (b[0] - a[0]) * v, y = a[1] + (b[1] - a[1]) * v
  return [x, y, z, x / size, y / size]
})
// The way round a list of points at an even pace.
export function along(points) {
  const long = [0]
  for (let i = 1; i < points.length; i++) long.push(long[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]))
  return (t) => {
    const d = t * long.at(-1)
    let i = 1
    while (i < points.length - 1 && long[i] < d) i++
    const k = (d - long[i - 1]) / (long[i] - long[i - 1] || 1)
    return [points[i - 1][0] + (points[i][0] - points[i - 1][0]) * k, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * k]
  }
}

// Sets one finished piece of a hall up in many places. places: [{ x, y, z, turn, tint }].
// Neighbours differ a little in tone, as real ones do.
export function setUp(piece, places, parent, { seed = 7, vary = 0.05 } = {}) {
  const out = new T.Group(), at = new T.Matrix4(), roll = dice(seed), tint = new T.Color()
  for (const o of piece.children) {
    const many = new T.InstancedMesh(o.geometry, o.material, places.length)
    places.forEach((q, i) => {
      many.setMatrixAt(i, at.makeRotationY(q.turn ?? 0).setPosition(q.x ?? 0, q.y ?? 0, q.z ?? 0))
      const l = 1 - vary * roll(), w = vary * 0.25 * (roll() - 0.5)
      many.setColorAt(i, tint.setRGB(l + w, l, l - w, T.LinearSRGBColorSpace))
    })
    many.renderOrder = o.renderOrder
    many.matrixAutoUpdate = false
    many.computeBoundingSphere()
    out.add(many)
  }
  parent.add(out)
  return out
}
export const bend = (n) => max(3, round(n * (phone ? 0.6 : 1)))
// The first time a letter is cut out of metal costs a few thousandths of a second. This does
// it a few letters at a time. words: [[letters, look]…], share: how far the building is.
export async function learn(parts, heap, step, share, words) {
  for (const [text, look] of words) {
    parts.letters(heap({ seed: 1 }), { text, look, h: 0.3 })
    await step(share)
  }
}
