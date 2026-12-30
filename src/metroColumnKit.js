// What the two stations on columns, Barekamutyun and Marshal Baghramyan, need besides the
// shared equipment: light that is worked out in the cross-section of the hall and goes round
// its corners, the same cross-section as a mirror picture for film, brass and marble, old
// marble painted by code, and the sculptures at the ends of the halls.
import * as T from 'three'
import { phone } from './engine.js'
import { dice, painted } from './outingKit.js'
import { haze, mix, pane, skin, soft } from './metroPylonKit.js'

const { PI, abs, max, min, hypot, floor, ceil, sin, cos, sqrt, round } = Math

// ------------------------------------------------------------------ light in a long hall
// A hall is the same cut for a hundred metres. So its light is worked out in that cut only.
// walls: lines { x0, y0, x1, y1, paint: [r, g, b], pass } for x > 0, the other half is the
// same. pass: the share of light that goes through, for a row of columns with gaps.
// lamps: tubes along the hall { x, y, power, colour }. Light falls straight, then comes back
// from every wall a few times, so a dark brass tray stays dark below and a white vault
// fills the floor with light.
export function prism({ walls, lamps, rays = phone ? 20 : 36, bounces = 3, near = 0.12 }) {
  const lines = walls.map((w) => {
    const long = hypot(w.x1 - w.x0, w.y1 - w.y0), n = max(1, ceil(long / 0.4))
    // Light that leaves each piece of the wall, on either side of it.
    return { ...w, long, n, out: [new Float32Array(n * 3), new Float32Array(n * 3)] }
  })
  const all = lines.flatMap((w) => [1, -1].map((s) => ({ w, s, x: w.x0 * s, y: w.y0, ex: (w.x1 - w.x0) * s, ey: w.y1 - w.y0, pass: w.pass ?? 0 })))
  const tubes = lamps.flatMap((l) => [1, -1].map((s) => ({ x: l.x * s, y: l.y, power: l.power, c: new T.Color(l.colour ?? 0xffffff) })))
  // How much of a tube is seen from a point.
  function seen(x, y, lx, ly) {
    const dx = lx - x, dy = ly - y
    let share = 1
    for (const q of all) {
      const den = dx * q.ey - dy * q.ex
      if (abs(den) < 1e-9) continue
      const ax = q.x - x, ay = q.y - y, t = (ax * q.ey - ay * q.ex) / den, u = (ax * dy - ay * dx) / den
      if (t < 1e-4 || t > 0.999 || u < 0 || u > 1) continue
      share *= q.pass
      if (!share) return 0
    }
    return share
  }
  // A surface in the light of an endless tube, also when it is turned along the hall.
  const facing = (a, nz) => (a + sqrt(a * a + nz * nz)) / 2
  function direct(x, y, nx, ny, nz, out) {
    for (const l of tubes) {
      const dx = l.x - x, dy = l.y - y, r = hypot(dx, dy) || 1e-3, f = facing((nx * dx + ny * dy) / r, nz)
      if (f < 1e-3) continue
      // Three lines across the tube: the edge of a shadow is soft.
      let share = 0
      const ox = (-dy / r) * 0.05, oy = (dx / r) * 0.05
      for (const k of [-1, 0, 1]) share += seen(x, y, l.x + ox * k, l.y + oy * k) / 3
      const e = (share * l.power * f) / (r + near)
      out[0] += l.c.r * e
      out[1] += l.c.g * e
      out[2] += l.c.b * e
    }
  }
  const got = [0, 0, 0]
  // What the walls send to a point.
  function gather(x, y, nx, ny, nz, out) {
    got[0] = got[1] = got[2] = 0
    let sum = 0
    for (let k = 0; k < rays; k++) {
      const a = ((k + 0.5) / rays) * 2 * PI, dx = cos(a), dy = sin(a), f = facing(nx * dx + ny * dy, nz)
      if (f < 1e-3) continue
      sum += f
      let left = f, from = 1e-4
      for (let step = 0; step < 4 && left > 0.01; step++) {
        let best = 1e9, wall = null, at = 0, side = 0
        for (const q of all) {
          const den = dx * q.ey - dy * q.ex
          if (abs(den) < 1e-9) continue
          const ax = q.x - x, ay = q.y - y, t = (ax * q.ey - ay * q.ex) / den
          if (t <= from || t >= best) continue
          const u = (ax * dy - ay * dx) / den
          if (u < 0 || u > 1) continue
          best = t
          wall = q
          at = u
          side = den > 0 === q.s > 0 ? 0 : 1
        }
        if (!wall) break
        const o = wall.w.out[side], i = min(wall.w.n - 1, floor(at * wall.w.n)) * 3, e = left * (1 - wall.pass)
        got[0] += o[i] * e
        got[1] += o[i + 1] * e
        got[2] += o[i + 2] * e
        left *= wall.pass
        from = best + 1e-3
      }
    }
    if (sum) for (const c of [0, 1, 2]) out[c] += got[c] / sum
  }
  // The first light, then what comes back.
  const patches = lines.flatMap((w) => [0, 1].flatMap((side) => Array.from({ length: w.n }, (_, i) => {
    const t = (i + 0.5) / w.n, ex = (w.x1 - w.x0) / w.long, ey = (w.y1 - w.y0) / w.long, s = side ? -1 : 1
    // Side 0 is hit by rays with den > 0, so its front looks against them.
    const nx = -ey * s, ny = ex * s
    const q = { w, i, side, x: mix(w.x0, w.x1, t) + nx * 0.004, y: mix(w.y0, w.y1, t) + ny * 0.004, nx, ny, e: [0, 0, 0] }
    direct(q.x, q.y, nx, ny, 0, q.e)
    return q
  })))
  const settle = (b) => patches.forEach((q, k) => [0, 1, 2].forEach((c) => (q.w.out[q.side][q.i * 3 + c] = q.w.paint[c] * (q.e[c] + (b ? b[k][c] : 0)))))
  settle()
  for (let i = 0; i < bounces; i++) settle(patches.map((q) => {
    const b = [0, 0, 0]
    gather(q.x, q.y, q.nx, q.ny, 0, b)
    return b
  }))
  // The light of a place never changes along the hall, so every answer is kept.
  const known = new Map()
  function light(x, y, nx, ny, nz, out) {
    // Down in the dark between the rails a coarse answer is enough.
    const a = y < -0.2 ? 5 : 50, b = y < -0.2 ? 2 : 12, key = `${round(x * a)},${round(y * a)},${round(nx * b)},${round(ny * b)},${round(abs(nz) * b)}`
    let q = known.get(key)
    if (!q) {
      known.set(key, (q = [0, 0, 0]))
      const px = x + nx * 0.012, py = y + ny * 0.012
      direct(px, py, nx, ny, nz, q)
      gather(px, py, nx, ny, nz, q)
    }
    out[0] = q[0]
    out[1] = q[1]
    out[2] = q[2]
  }
  // A few walls for the shader: where they are and how bright at both ends. side: which of
  // the two faces it sees.
  const picture = (names) => names.flatMap(([name, side = 0]) => {
    const w = lines.find((q) => q.name === name), o = w.out[side], end = (w.n - 1) * 3
    return [1, -1].map((s) => ({ at: new T.Vector4(w.x0 * s, w.y0, w.x1 * s, w.y1), a: new T.Vector3(o[0], o[1], o[2]), b: new T.Vector3(o[end], o[end + 1], o[end + 2]) }))
  })
  return { light, picture, lines, known }
}

// ------------------------------------------------------------------ polished things
// What shines sees the hall itself, by arithmetic: the walls of the cut and the tubes with
// their gaps. No picture has to be taken, and it is right from every place.
// from: prism.picture(…). tubes: [[x, y, radius, power], …] for x > 0.
// gap: GLSL float gap(float z, float w): how much of a tube there is at z, w metres blurred.
const waves = {
  // Stretched film: nearly flat, with slow waves and small folds.
  film: `vec2 q=vec2(p.z,p.x*sign(n.x+1e-4));
float a=sin(q.x*.83+1.7*sin(q.x*.31))+.6*sin(q.x*2.1+q.y*3.1)+.35*sin(q.x*5.3-q.y*4.+2.*sin(q.x*1.3));
float b=cos(q.x*1.13+q.y*2.3)+.5*cos(q.x*3.7+1.3*sin(q.y*5.));
n=normalize(n+vec3(.011*a*n.y,-.011*a*n.x,.016*b));`,
  // The same in long sheets whose outer ones hang steeper than the round line, more creased.
  sheets: `vec2 q=vec2(p.z,p.x*sign(n.x+1e-4));float lean=.2*step(1.849,abs(p.x))*sign(p.x);n=vec3(n.x*cos(lean)+n.y*sin(lean),n.y*cos(lean)-n.x*sin(lean),n.z);
float a=sin(q.x*.83+1.7*sin(q.x*.31))+.6*sin(q.x*2.1+q.y*3.1)+.4*sin(q.x*5.3-q.y*4.+2.*sin(q.x*1.3))+.25*sin(q.x*13.+3.*sin(q.x*2.3)+q.y*7.);
float b=cos(q.x*1.13+q.y*2.3)+.5*cos(q.x*3.7+1.3*sin(q.y*5.))+.4*cos(q.x*9.1+q.y*11.);
n=normalize(n+vec3(.019*a*n.y,-.019*a*n.x,.013*b));`,
  // Metal beaten with a round hammer: every hollow is a small bowl.
  hammer: `vec2 g=vMapUv/.044,id=floor(g),fr=g-id;float d1=9.,d2=9.;vec2 to=vec2(0.);
for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=vec2(float(i),float(j)),h=fract(sin(vec2(dot(id+c,vec2(127.1,311.7)),dot(id+c,vec2(269.5,183.3))))*43758.5453);
vec2 o=c+.15+.7*h-fr;float d=dot(o,o);if(d<d1){d2=d1;d1=d;to=o;}else if(d<d2)d2=d;}
float fine=1.-smoothstep(.25,.9,length(fwidth(g)));
vec3 along=vec3(0.,0.,1.),up=normalize(cross(n,along));if(up.y<0.)up=-up;
dent=(sqrt(d2)-sqrt(d1))*fine;
n=normalize(n+(along*to.x+up*to.y)*.45*fine*beaten);`,
  // Slabs that were never quite in one plane.
  slabs: `vec2 id=floor(vMapUv*slabsOf)+floor(p.z*.23);vec2 h=fract(sin(vec2(dot(id,vec2(12.9,78.2)),dot(id,vec2(39.3,11.1))))*43758.5)-.5;
n=normalize(n+vec3(h.x*n.z,h.y*1.4,-h.x*n.x)*.05);`,
  // A floor on the phone, which has no real mirror: every slab breaks the light a little.
  floor: `vec2 id=floor(vMapUv*slabsOf)+floor(p.z*.23);vec2 h=fract(sin(vec2(dot(id,vec2(12.9,78.2)),dot(id,vec2(39.3,11.1))))*43758.5)-.5;
n=normalize(n+vec3(h.x*.022,0.,h.y*.02));`,
  none: '',
}
export function gleaming(m, { from, tubes, gap, wave = 'none', base = [0.045, 0.045, 0.045], blur = 0.01, power = 1, more = '', slabs = [6, 5.5], beaten = 1 }) {
  const own = m.onBeforeCompile, key = m.customProgramCacheKey(), n = from.length, rows = tubes.flatMap(([x, y, r, p]) => [new T.Vector4(x, y, r, p), new T.Vector4(-x, y, r, p)])
  const uniforms = { seenAt: { value: from.map((q) => q.at) }, seenA: { value: from.map((q) => q.a) }, seenB: { value: from.map((q) => q.b) }, tubesAt: { value: rows }, gleamBase: { value: new T.Vector3(...base) }, gleamPower: { value: power }, slabsOf: { value: new T.Vector2(...slabs) }, beaten: { value: beaten } }
  m.onBeforeCompile = (shader, renderer) => {
    own(shader, renderer)
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vHall,vHallN,vHallEye;')
      .replace('#include <project_vertex>', `#include <project_vertex>
vec4 hallAt=vec4(transformed,1.);vec3 hallN=objectNormal;
#ifdef USE_INSTANCING
hallAt=instanceMatrix*hallAt;hallN=mat3(instanceMatrix)*hallN;
#endif
vHall=hallAt.xyz;vHallN=hallN;vHallEye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vHall,vHallN,vHallEye;
uniform vec4 seenAt[${n}];uniform vec3 seenA[${n}],seenB[${n}];uniform vec4 tubesAt[${rows.length}];uniform vec3 gleamBase;uniform float gleamPower,beaten;uniform vec2 slabsOf;
${gap}
vec3 hallSeen(vec3 p,vec3 r,float blur){
vec3 c=vec3(.02);float best=1e5;
for(int i=0;i<${n};i++){vec4 w=seenAt[i];vec2 e=w.zw-w.xy,q=w.xy-p.xy;float den=r.x*e.y-r.y*e.x;
if(abs(den)<1e-5)continue;float t=(q.x*e.y-q.y*e.x)/den,u=(q.x*r.y-q.y*r.x)/den;
if(t>.03&&t<best&&u>=0.&&u<=1.){best=t;c=mix(seenA[i],seenB[i],u);}}
float rr=max(1e-4,dot(r.xy,r.xy));
for(int i=0;i<${rows.length};i++){vec4 l=tubesAt[i];vec2 q=l.xy-p.xy;float t=dot(q,r.xy)/rr;
if(t<.02||t>best+.25)continue;float d=length(r.xy*t-q),w=l.z+blur*t;
c+=l.w*gap(p.z+r.z*t,w)*exp(-d*d/(w*w))*(l.z/w);}
return c;}`)
      .replace('#include <opaque_fragment>', `
{vec3 p=vHall,n=normalize(vHallN),v=normalize(vHallEye-vHall);if(dot(n,v)<0.)n=-n;float dent=0.;
${waves[wave] ?? wave}
float facingIt=clamp(dot(n,v),0.,1.);vec3 r=reflect(-v,n);
vec3 f=gleamBase+(1.-gleamBase)*pow(1.-facingIt,5.)*.8;
vec3 seen=hallSeen(p,r,${blur.toFixed(4)});
${more}
outgoingLight+=seen*f*gleamPower*bright;}
#include <opaque_fragment>`)
  }
  m.customProgramCacheKey = () => key + ' gleaming ' + wave + blur + more + gap + n
  return m
}

// ------------------------------------------------------------------ old stone
// Slabs of white marble as they look after forty years: clouds, thin veins, brown water
// marks that run down from the joints, and dirt that climbs up from the floor. across ×
// rows slabs, whole picture = one height of a column.
export function oldMarble({ w = 1024, h = 1024, across = 6, rows = 5.5, base = [210, 210, 202], rust = [122, 100, 62], stains = 0.5, foot = 0.6, spread = 11, seed = 2 } = {}) {
  const roll = dice(seed), N = 256
  const clouds = haze(N, N, [150, 151, 142], (v) => 0.7 * soft(0.45, 0.85, v), { seed, cells: [3, 3], octaves: 5 })
  const veins = haze(N, N, [120, 116, 92], (v) => 0.2 * max(0, 1 - abs(v - 0.5) * 13) ** 2, { seed: seed + 3, cells: [2, 5], octaves: 4, fall: 0.5 })
  const rusty = haze(N, N, rust, (v) => 0.75 * soft(0.52, 0.8, v), { seed: seed + 5, cells: [4, 2], octaves: 5, fall: 0.6 })
  const drips = haze(N, N, rust, (v) => 0.8 * soft(0.55, 0.78, v), { seed: seed + 9, cells: [32, 2], octaves: 3, fall: 0.6 })
  return painted(w, h, (g, W, H) => {
    const sw = W / across, sh = H / rows
    for (let j = 0; j < rows; j++) for (let i = 0; i < across; i++) {
      // Counted from the floor: the short row is the top one.
      const x = i * sw, y = H - (j + 1) * sh, tone = (roll() - 0.5) * 2 * spread, warm = roll() * spread
      g.save()
      g.beginPath()
      g.rect(x, y, sw, sh)
      g.clip()
      g.fillStyle = `rgb(${base[0] + tone + warm * 0.3},${base[1] + tone},${base[2] + tone - warm * 0.7})`
      g.fillRect(x, y, sw, sh)
      for (const [sheet, share] of [[clouds, 0.6 + 0.4 * roll()], [veins, 1], [rusty, stains * (roll() < 0.4 ? 1 : 0.35)]]) {
        const big = (1.3 + roll()) * sh * 1.3
        g.save()
        g.globalAlpha = share
        g.translate(x + sw * roll(), y + sh * roll())
        g.rotate(roll() * 2 * PI)
        g.scale(1, 0.5 + roll() * 0.4)
        g.drawImage(sheet, -big, -big, 2 * big, 2 * big)
        g.restore()
      }
      // Water marks under the joint.
      g.globalAlpha = stains * (0.35 + 0.65 * roll())
      const cut = roll() * 150
      g.drawImage(drips, cut, 0, 60, 200, x, y, sw, sh * (0.5 + 0.5 * roll()))
      g.globalAlpha = 1
      // Dirt sits along the edges of a slab.
      for (const [x0, y0, x1, y1, a] of [[x, y, x + sw * 0.12, y, 0.16], [x + sw, y, x + sw * 0.9, y, 0.16], [x, y, x, y + sh * 0.05, 0.16], [x, y + sh, x, y + sh * 0.94, 0.2]]) {
        const s = g.createLinearGradient(x0, y0, x1, y1)
        s.addColorStop(0, `rgba(96,84,56,${a})`)
        s.addColorStop(1, 'rgba(96,84,56,0)')
        g.fillStyle = s
        g.fillRect(x, y, sw, sh)
      }
      g.restore()
      g.fillStyle = 'rgba(66,58,42,.8)'
      g.fillRect(x, y, sw, 1.6)
      g.fillRect(x, y, 2, sh)
      g.fillStyle = 'rgba(255,255,248,.28)'
      g.fillRect(x + 2.4, y + 2.6, sw - 3, 1.3)
    }
    // From the wet mop.
    const low = g.createLinearGradient(0, H, 0, H - sh * 1.25)
    low.addColorStop(0, `rgba(${rust[0] * 0.62},${rust[1] * 0.6},${rust[2] * 0.6},${foot})`)
    low.addColorStop(0.16, `rgba(${rust},${foot * 0.5})`)
    low.addColorStop(1, `rgba(${rust},0)`)
    g.fillStyle = low
    g.fillRect(0, H - sh * 1.25, W, sh * 1.25)
    g.globalAlpha = foot
    g.drawImage(drips, 0, 0, N, N, 0, H - sh * 1.1, W, sh * 1.1)
    g.globalAlpha = 1
  })
}
// Marble laid like bricks, sawn across its layers: every brick has slanted veins, and they
// lean another way in the next one. across × rows bricks. tones: a colour for each brick.
export function veinedBricks({ w = 1024, h = 1024, across = 8, rows = 8, base = [212, 212, 202], spread = 9, dark = [96, 100, 86], ochre = [172, 144, 100], power = 0.6, seed = 4, tones, joint = 'rgba(74,72,60,.7)' } = {}) {
  const roll = dice(seed), N = 256
  const layers = haze(N, N, dark, (v) => power * soft(0.5, 0.74, v), { seed, cells: [2, 14], octaves: 4, fall: 0.62 })
  const thin = haze(N, N, dark, (v) => power * 1.1 * max(0, 1 - abs(v - 0.5) * 18) ** 2, { seed: seed + 3, cells: [2, 10], octaves: 4, fall: 0.6 })
  const sand = haze(N, N, ochre, (v) => power * soft(0.5, 0.76, v), { seed: seed + 7, cells: [2, 9], octaves: 4, fall: 0.6 })
  return painted(w, h, (g, W, H) => {
    const sw = W / across, sh = H / rows
    for (let r = 0; r < rows; r++) for (let i = 0; i < across; i++) {
      const lean = (roll() < 0.6 ? -1 : 1) * (0.45 + 0.65 * roll()), tone = (roll() - 0.5) * 2 * spread, a = roll(), b = roll(), c = roll(), d = roll(), e = roll(), own = tones ? tones[floor(roll() * tones.length)] : base
      // A brick that hangs over the edge comes in again on the other side.
      for (const x of r % 2 && i === across - 1 ? [(i + 0.5) * sw, -0.5 * sw] : [(i + (r % 2) * 0.5) * sw]) {
        const y = r * sh, big = sw * 1.5
        g.save()
        g.beginPath()
        g.rect(x, y, sw, sh)
        g.clip()
        g.fillStyle = `rgb(${own[0] + tone},${own[1] + tone},${own[2] + tone})`
        g.fillRect(x, y, sw, sh)
        g.translate(x + sw / 2, y + sh / 2)
        g.rotate(lean)
        for (const [sheet, share, sx, sy] of [[sand, a < 0.35 ? 1 : 0.25 * a, b, c], [layers, c < 0.5 ? 1 : 0.35, c, d], [thin, 1, d, e]]) {
          g.globalAlpha = share
          g.drawImage(sheet, -big - sx * big * 0.4, -big + (sy - 0.5) * big, 2.6 * big, 2 * big)
        }
        g.restore()
        g.fillStyle = joint
        g.fillRect(x, y, sw, 1.8)
        g.fillRect(x, y, 1.8, sh)
        g.fillStyle = 'rgba(255,255,250,.3)'
        g.fillRect(x + 1.8, y + 1.8, sw - 2, 1.2)
      }
    }
  })
}

// ------------------------------------------------------------------ sculpture
const asset = (path) => window.bundleFiles?.[path] || './' + path
const bytes = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0))
// The relief of an end wall. Its shape comes from heights, its small forms and its light
// from a picture: both are kneaded by our own tools (tools/reliefs). The wall round it goes
// on in the same colour, so the edge of the piece cannot be seen.
// → { geometry: x from the middle to the right, y from its lower edge, z out of the wall,
// material }
export async function relief({ paint, path, data, warm = [0.66, 0.55, 0.42], least = 0.45, form = 0.8, deep = 1, from, tubes, gap, gloss = 0.05, power = 1 }) {
  const map = await new T.TextureLoader().loadAsync(asset(path))
  map.colorSpace = T.NoColorSpace
  map.anisotropy = phone ? 4 : 8
  const { cols, rows, deep: far, w, h, data: text } = data, high = bytes(text), step = phone ? 2 : 1, nx = floor(cols / step), ny = floor(rows / step)
  const p = [], n = [], uv = [], idx = []
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const a = min(cols, i * step), b = min(rows, j * step)
    p.push((a / cols - 0.5) * w, (1 - b / rows) * h, (high[b * (cols + 1) + a] / 255) * far * deep)
    n.push(0, 0, 1)
    uv.push(a / cols, 1 - b / rows)
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + nx + 1
    // The diagonal follows the form, or thin edges get teeth.
    const z = (k) => p[k * 3 + 2]
    abs(z(a) - z(b + 1)) < abs(z(b) - z(a + 1)) ? idx.push(a, b, b + 1, a, b + 1, a + 1) : idx.push(a, b, a + 1, b, b + 1, a + 1)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geometry.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setIndex(idx)
  const material = paint.lit({ map, roughness: 0.5, mirror: 0 }), own = material.onBeforeCompile
  material.onBeforeCompile = (shader, renderer) => {
    own(shader, renderer)
    // Hollows are darker; and the lamps stand high on both sides before the wall, so a round
    // form is bright in front and falls off to its edges and below.
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `vec4 clay=texture2D(map,vMapUv);
float lightOf=pow(clay.b*clay.b*1.5,.8),deepOf=1.-smoothstep(.12,.8,lightOf);
vec3 clayN=vec3((clay.r*255.-127.5)/127.,(clay.g*255.-127.5)/127.,0.);clayN.z=sqrt(max(.04,1.-dot(clayN.xy,clayN.xy)));clayN=normalize(clayN);
float formOf=(.46*max(0.,dot(clayN,vec3(-.52,.42,.744)))+.4*max(0.,dot(clayN,vec3(.52,.42,.744)))+.26*(.55+.45*clayN.y))/.783;
diffuseColor.rgb*=mix(vec3(1.),vec3(${warm.map((v) => v.toFixed(3))})/${warm[0].toFixed(3)}*.94,deepOf)*mix(${least.toFixed(3)},1.,smoothstep(0.,.78,lightOf))*mix(1.,formOf,${form.toFixed(3)});`)
  }
  material.customProgramCacheKey = () => 'lit relief' + warm + least + form
  if (from) gleaming(material, { from, tubes, gap, base: [gloss, gloss, gloss], blur: 0.05, power, wave: `n=vec3((clay.r*255.-127.5)/127.,(clay.g*255.-127.5)/127.,0.);n.z=sqrt(max(.04,1.-dot(n.xy,n.xy)));` })
  return { geometry, material }
}
// A head carved in one piece: distances from its axis, round and up. It looks towards +z.
// → a shape with a colour for its hollows, in metres, its neck at y = 0.
export function carvedHead({ rows, cols, levels, wide, far, open }, step = phone ? 2 : 1) {
  const raw = bytes(far), shade = bytes(open), nx = cols / step, ny = rows / step, p = [], c = [], idx = []
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    // The same rule for the corners as in tools/reliefs/head.mjs.
    const o = j * step * (cols + 1) + i * step, u = i / nx - 0.5, a = 2 * PI * u - 0.85 * sin(2 * PI * u), r = ((raw[o * 2] + raw[o * 2 + 1] * 256) / 65535) * wide, dark = shade[o] / 255
    p.push(sin(a) * r, levels[j * step], cos(a) * r)
    // The dust of forty years lies on the crown.
    const old = 1 - 0.3 * soft(0.55, 0.88, levels[j * step])
    c.push(dark * old, dark * old ** 1.12 * dark ** 0.12, dark * old ** 1.4 * dark ** 0.3)
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + nx + 1
    idx.push(a, a + 1, b, a + 1, b + 1, b)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  // Both edges of the net meet at the back of the head.
  const n = g.attributes.normal
  for (let j = 0; j <= ny; j++) {
    const a = j * (nx + 1), b = a + nx, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = hypot(x, y, z) || 1
    n.setXYZ(a, x / l, y / l, z / l)
    n.setXYZ(b, x / l, y / l, z / l)
  }
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(((nx + 1) * (ny + 1)) * 2), 2))
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  g.setAttribute('glow', new T.BufferAttribute(new Float32Array(c.length), 3))
  return g
}

// ------------------------------------------------------------------ beside the escalators
// The last hand of boards between the outer rail and a wide vault, for escalators that climb
// towards +z from the foot at z: rounded at the foot like the decks, and closed at the end,
// to: metres further. From there on the outer decks stand free and get a side of their own.
// band: the painted foot of the vault, up to bandTo. waist [from, x]: where the passage gets narrower.
export function besideStairs(k, material, stairs, { z, to = stairs.run, colour, panel = colour, waist = null, band, bandTo }) {
  const { radius, axis, height, run } = stairs, foot = radius * cos(Math.asin((0.86 - axis) / radius)) + 0.02, near = 3.05, side = 3.085, r = 0.47, drum = 0.42
  const out = (u) => (waist && u > waist[0] ? waist[1] : foot), end = bandTo ?? (waist ? waist[0] : to), us = []
  for (let u = drum; u < to; u += u < 6 || u > to - 6 ? 0.5 : 2.4) us.push(u)
  if (waist) us.push(waist[0], waist[0] + 0.02)
  us.push(to)
  us.sort((p, q) => p - q)
  const round = Array.from({ length: 8 }, (_, i) => PI - (i * PI) / 8), way = [...round.map((t) => [drum - sin(t) * (drum - 0.055), r + cos(t) * (r - 0.055) + 0.022]), ...us.map((u) => [u, height(u) + 0.907])]
  const long = way.reduce((l, q, i) => (i ? [...l, l[i - 1] + hypot(q[0] - way[i - 1][0], q[1] - way[i - 1][1])] : [0]), []), n = way.length - 1
  const on = (list, t) => {
    const i = max(0, min(n - 1, floor(t * n)))
    return mix(list[i], list[i + 1], t * n - i)
  }
  const at = way.map((q) => q[0]), up = way.map((q) => q[1]), turnEnd = 13
  for (const s of [-1, 1]) {
    k.add(material, skin((t, v) => [s * mix(near, out(on(at, t)), v), on(up, t), z + on(at, t)], n, 1, { to: [0, 1, 0], uv: (t, v) => [v / 4, on(long, t) / 1.2] }), 0, 0, 0, { colour })
    k.add(material, pane([[s * near, height(to) + 0.4, z + to], [s * out(to), height(to) + 0.4, z + to], [s * out(to), height(to) + 0.907, z + to], [s * near, height(to) + 0.907, z + to]], { cut: 0.5, to: [0, 0, 1] }), 0, 0, 0, { colour })
    const red = [...us.filter((u) => u < end - 0.01), end].map((u) => (u - drum) / (end - drum))
    if (band) k.add(material, skin((t, v) => [s * (foot - 0.035 - 0.02 * v), height(mix(drum, end, t)) + 0.87 + 0.18 * v, z + mix(drum, end, t)], 0, 1, { us: red, to: [-s, 0, 0] }), 0, 0, 0, { colour: band })
    // The free side of the outer deck, down to the floor, round at its end.
    const flank = Array.from({ length: turnEnd + 1 }, (_, i) => (i < 6 ? (i / 6) * (run - drum - to + 0.1) : run - drum - to + 0.1 + drum * sin(((i - 6) / 7) * PI / 2)) / (run - to + 0.1))
    k.add(material, skin((t, v) => {
      const u = mix(to - 0.1, run, t), k1 = sqrt(max(0, 1 - max(0, (u - run + drum) / drum) ** 2)), low = u < run - drum ? height(u) - 0.25 : height(run) + r - r * k1, top = height(u) + r + (r - 0.055) * k1 + 0.02
      return [s * side, mix(low, top, v), z + u]
    }, 0, 2, { us: flank, to: [s, 0, 0], uv: (t, v) => [(t * (run - to)) / 1.2, v] }), 0, 0, 0, { colour: panel })
  }
}

// Long tubes in pairs on both shoulders of the vault, thick and glaring, on steel holders.
// They cover the thin lines of the escalator (lamps: 'lines'), which give the light.
export function slopeTubes(k, { gloss, metal }, stairs, { z, from = 0, to = stairs.run, sides = 7 }) {
  const { radius, axis, height } = stairs, a = 0.72, r = radius - 0.095, x = r * cos(a), n = floor((to - from) / 1.7), long = (to - from) / n
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const u0 = from + long * (i + 0.045), u1 = from + long * (i + 0.955), y = axis + r * sin(a)
    k.rod(gloss, s * x, height(u0) + y, z + u0, s * x, height(u1) + y, z + u1, 0.052, { colour: 0xffffff, glow: 12, sides })
    for (const u of [u0, u1]) k.rod(metal, s * x, height(u) + y, z + u, s * (x + 0.075), height(u) + y + 0.062, z + u, 0.06, { colour: 0x8d918e, sides: 6 })
  }
}

// ------------------------------------------------------------------ doors to the street
// Narrow swing doors of aluminium in a row: frames, glass, handles, a small word on each.
// x, z: the middle of the row. They are read from the side where yaw looks.
export function doorRow(k, parts, { x = 0, z, y = 0, yaw = 0, count = 8, w = 0.95, h = 2.15, colour = 0xb4b6b3, ways = (i) => (i < count / 2 ? 'in' : 'out') }) {
  const { metal, glass } = parts.materials, long = count * w, at = (i) => (i - (count - 1) / 2) * w
  k.into(x, y, z, -yaw)
  for (let i = 0; i <= count; i++) k.box(metal, i * w - long / 2, h / 2 + 0.03, 0, 0.07, h + 0.06, 0.1, { colour, cut: 0.8 })
  k.box(metal, 0, h + 0.04, 0, long + 0.07, 0.08, 0.1, { colour, cut: 0.9 })
  for (let i = 0; i < count; i++) {
    for (const [yy, high] of [[0.07, 0.14], [1.02, 0.06], [h - 0.05, 0.1]]) k.box(metal, at(i), yy, 0, w - 0.07, high, 0.05, { colour, cut: 1 })
    for (const s of [-1, 1]) k.box(metal, at(i) + s * (w / 2 - 0.065), h / 2, 0, 0.06, h - 0.1, 0.05, { colour, cut: 1 })
    k.box(glass, at(i), h / 2, 0, w - 0.18, h - 0.2, 0.012)
    const s = i % 2 ? 1 : -1
    k.rod(metal, at(i) + s * (w / 2 - 0.14), 0.82, -0.075, at(i) + s * (w / 2 - 0.14), 1.24, -0.075, 0.014, { colour: 0xe4e4e0, sides: 6 })
  }
  k.out()
  for (let i = 0; i < count; i++) {
    const way = ways(i)
    parts.board(k, { x: x + at(i) * cos(yaw) + 0.035 * sin(yaw), z: z + at(i) * sin(yaw) - 0.035 * cos(yaw), y: y + 1.6, yaw, w: 0.4, h: 0.17, key: 'door ' + way, draw: (g, W, H) => {
      g.fillStyle = way === 'in' ? '#1f8a48' : '#b8262c'
      g.fillRect(-9, -9, W + 18, H + 18)
      g.fillStyle = '#fff'
      g.font = `800 ${H * 0.6}px "Noto Sans Armenian","Inter",sans-serif`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(way === 'in' ? 'ՄՈՒՏՔ' : 'ԵԼՔ', W / 2, H * 0.54, W * 0.9)
    } })
  }
}
