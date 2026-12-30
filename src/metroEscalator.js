// The escalators of the metro: steps that move, handrails that run along, the long tunnel
// around them. All steps of all lanes are one mesh, moved by its shader; each step is also
// a small moving floor, so your feet stand on it and not on an invisible ramp.
//
// Everything here uses the frame of the hall: metres, y up, and yaw as in the city's
// compass (0 looks towards −z, PI / 2 towards +x, PI towards +z).
import * as T from 'three'
import { painted } from './outingKit.js'

const { PI, sin, cos, tan, abs, max, min, floor, ceil, sqrt, hypot } = Math
const tilt = PI / 6, tread = 0.4, plate = 1.1, flat = 0.9, bend = 4
const curveRun = bend * sin(tilt), curveRise = bend * (1 - cos(tilt))
// Lane to lane, and half of what lies between the two panels of one lane.
export const lanePitch = 2.04, laneHalf = 0.54
const railHigh = 0.94, drum = 0.42, edge = 0.5

// How long and how wide an escalator gets, before it is built.
// → { run: metres from the first to the last centimetre on the map, width: from outer deck to outer deck }
export function escalatorSize({ rise, lanes = 3 }) {
  const count = Array.isArray(lanes) ? lanes.length : lanes
  return { run: 2 * (plate + flat + curveRun) + (rise - 2 * curveRise) / tan(tilt), width: (count - 1) * lanePitch + 2 * laneHalf + 2 * edge }
}
// Height of the line of the steps, u metres in from the foot. Flat, bend, slope, bend, flat.
function climb(rise) {
  const run = escalatorSize({ rise }).run, a = plate + flat, b = a + curveRun, d = run - a, c = d - curveRun
  const h = (u) => {
    if (u <= a) return 0
    if (u < b) return bend - sqrt(bend * bend - (u - a) ** 2)
    if (u <= c) return curveRise + (u - b) * tan(tilt)
    if (u < d) return rise - bend + sqrt(bend * bend - (d - u) ** 2)
    return rise
  }
  return { h, run, a, b, c, d }
}
// Places along the way where something is drawn: close together in the bends.
function marks(way, step, from = 0, to = way.run) {
  const us = new Set([from, to])
  for (const q of [way.a, way.b, way.c, way.d]) if (q > from && q < to) us.add(q)
  for (const [p, q] of [[way.a, way.b], [way.c, way.d]]) for (let i = 1; i < 5; i++) {
    const u = p + ((q - p) * i) / 5
    if (u > from && u < to) us.add(u)
  }
  for (let i = 1, n = ceil((way.c - way.b) / step); i < n; i++) {
    const u = way.b + ((way.c - way.b) * i) / n
    if (u > from && u < to) us.add(u)
  }
  return [...us].sort((p, q) => p - q)
}

// An outline [[across, up], …] led along a way of { u, v, nu, nv } (forward, height and the
// direction that counts as up there). Corners of the outline stay sharp, the way is smooth.
export function sweep(outline, way, { closed = false, smooth = false, flip = false, size = 1, lane = 0, wide = 1 } = {}) {
  const pts = closed ? [...outline, outline[0]] : outline, p = [], n = [], uv = [], idx = []
  const long = [0]
  for (let i = 1; i < way.length; i++) long.push(long[i - 1] + hypot(way[i].u - way[i - 1].u, way[i].v - way[i - 1].v))
  let run = 0
  const total = pts.slice(1).reduce((s, q, i) => s + hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0)
  const dir = (i) => {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = hypot(bx - ax, by - ay) || 1
    return [-(by - ay) / l, (bx - ax) / l]
  }
  for (let i = 0; i + 1 < pts.length; i++) {
    const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), here = dir(i), base = p.length / 3
    const mix = (j) => {
      if (closed) j = (j + pts.length - 1) % (pts.length - 1)
      if (!smooth || j < 0 || j + 1 >= pts.length) return here
      const o = dir(j), k = hypot(o[0] + here[0], o[1] + here[1]) || 1
      return [(o[0] + here[0]) / k, (o[1] + here[1]) / k]
    }
    const ends = [mix(i - 1), mix(i + 1)]
    way.forEach((q, k) => {
      for (const e of [0, 1]) {
        const [x, y] = pts[i + e], [nx, ny] = ends[e], s = flip ? -1 : 1
        p.push(x, q.v + y * q.nv, -(q.u + y * q.nu))
        const m = hypot(nx, ny * q.nv, ny * q.nu) || 1
        n.push((s * nx) / m, (s * ny * q.nv) / m, (-s * ny * q.nu) / m)
        uv.push(size ? (run + e * l) / size : lane + 0.02 + (0.96 * wide * (run + e * l)) / total, long[k] / (size || 1))
      }
      if (!k) return
      const a = base + k * 2 - 2
      flip ? idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) : idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    })
    run += l
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  return g
}
const upright = (us, h, lift = 0) => us.map((u) => ({ u, v: h(u) + lift, nu: 0, nv: 1 }))

// Grooved steel: riser below, tread above, yellow along both sides. The old steps carry
// painted numbers, the new ones are black with short yellow marks at the corners.
const stepPicture = (old) => painted(512, old ? 2048 : 512, (g, W, H) => {
  const count = old ? 16 : 4, S = H / count
  for (let q = 0; q < count; q++) {
    const top = q * S
    // The riser is the lower half of a step in the picture's own direction (v from 0 to 0.5).
    for (const [y, h, light] of [[top, S / 2, old ? 1.25 : 0.42], [top + S / 2, S / 2, old ? 0.86 : 0.2]]) {
      for (let x = 0; x < W; x += 5) {
        const c = light * (118 + ((x * 7 + q * 11) % 23))
        g.fillStyle = `rgb(${c},${c * 0.985},${c * 0.95})`
        g.fillRect(x, y, 3, h)
        g.fillStyle = `rgb(${c * 0.3},${c * 0.3},${c * 0.3})`
        g.fillRect(x + 3, y, 2, h)
      }
    }
    const shade = g.createLinearGradient(0, top + S / 2, 0, top + S)
    shade.addColorStop(0, 'rgba(0,0,0,.05)')
    shade.addColorStop(1, 'rgba(0,0,0,.6)')
    g.fillStyle = shade
    g.fillRect(0, top + S / 2, W, S / 2)
    // The worn front edge and the yellow sides.
    g.fillStyle = old ? 'rgba(235,232,220,.55)' : 'rgba(190,190,186,.4)'
    g.fillRect(0, top + S / 2 - S * 0.028, W, S * 0.025)
    g.fillStyle = old ? '#b8982c' : '#e0b21c'
    for (const x of [0, W - 14]) g.fillRect(x, top, 14, S / 2)
    if (!old) for (const x of [0, W - 60]) g.fillRect(x, top + S * 0.44, 60, S * 0.06)
    if (old && q % 4 === 1) {
      g.fillStyle = 'rgba(224,220,204,.72)'
      g.font = `600 ${S * 0.29}px "Inter",sans-serif`
      g.textAlign = 'center'
      g.fillText(String(260 - (q - 1) * 1.25), W / 2, top + S * 0.86)
    }
  }
})
const railPicture = () => painted(64, 1024, (g, W, H) => {
  g.fillStyle = '#1d1c1b'
  g.fillRect(0, 0, W, H)
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(${150 + (i % 60)},${148 + (i % 50)},140,${0.03 + (i % 7) * 0.012})`
    g.fillRect((i * 37) % W, (i * 197) % H, 1 + (i % 9), 4 + ((i * 13) % 60))
  }
  // Where the rubber is joined, and the number of the rail.
  g.fillStyle = 'rgba(120,118,112,.5)'
  g.fillRect(0, H * 0.31, W, 5)
  g.fillStyle = 'rgba(206,60,44,.75)'
  g.fillRect(W * 0.3, H * 0.6, W * 0.4, 26)
})

// Makes a lit material move: 'steps' climb along the way, 'rail' lets its picture run.
function moving(paint, map, kind, options, shared) {
  const m = paint.lit({ map, ...options }), own = m.onBeforeCompile
  m.onBeforeCompile = (shader) => {
    own(shader)
    Object.assign(shader.uniforms, shared)
    const head = `uniform vec4 runs;uniform vec4 turns;uniform vec4 way;uniform vec4 bends;uniform vec2 forth;uniform float period;
float climbAt(float u){float r=bends.x;float h;
if(u<=way.x)h=0.;else if(u<way.y)h=r-sqrt(r*r-(u-way.x)*(u-way.x));else if(u<=way.z)h=bends.y+(u-way.y)*.57735;
else if(u<way.w)h=bends.z-r+sqrt(r*r-(way.w-u)*(way.w-u));else h=bends.z;
return h-.09*(1.-smoothstep(${(plate - 0.05).toFixed(2)},${(plate + 0.1).toFixed(2)},u))-.09*smoothstep(bends.w-.1,bends.w+.05,u);}
float pick(vec4 v,float i){return i<.5?v.x:i<1.5?v.y:i<2.5?v.z:v.w;}
`
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\n' + head)
    shader.vertexShader = kind === 'steps'
      ? shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
float laneOf=floor(uv.x),slot=floor(uv.y),ahead=pick(runs,laneOf);
float from=slot*${tread},to=(slot+ahead)*${tread};
transformed.y+=climbAt(to+.2)-climbAt(from+.2);
transformed.xz+=forth*(to-from);
vMapUv.y=(uv.y-pick(turns,laneOf))*period;`)
      : shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
vMapUv.y=uv.y*.1087-(pick(turns,floor(uv.x))+pick(runs,floor(uv.x)))*.05;`)
  }
  m.customProgramCacheKey = () => 'lit-' + kind
  return m
}

// ------------------------------------------------------------------------------------
// escalator(kit, k, options): see the head of metroParts.js.
export function escalator(kit, k, {
  x = 0, z = 0, y = 0, yaw = 0, rise = 18, lanes = ['down', 'up', 'up'], speed = 1.6,
  look = 'old', wood = false, floorColour = 0x7d7a74, panel = look === 'new' ? 0x24241f : wood ? 0xb8742c : 0x6a2a20, deck = look === 'new' ? 0xb4b3ae : panel, trim = 0xb9bab6,
  lamps = look === 'new' ? 'lines' : 'domes', lampEvery = 4.6, lampPower = 0.55, lampColour = 0xf4f7ff, vault = {}, posters = 0, flags = null, screen = false,
} = {}) {
  const old = look !== 'new', has = (q) => lamps === q || (Array.isArray(lamps) && lamps.includes(q))
  const { paint, plan, phone } = kit, m = kit.materials
  if (typeof lanes === 'number') lanes = ['down', 'up', 'up', 'up'].slice(0, lanes)
  const way = climb(rise), { h, run } = way, count = lanes.length, laneX = (i) => (i - (count - 1) / 2) * lanePitch
  const forthX = sin(yaw), forthZ = -cos(yaw)
  // From the frame of the escalator (across, forward) into the hall.
  const at = (i, u) => [x + i * cos(yaw) + u * forthX, z + i * sin(yaw) + u * forthZ]
  const panelStuff = wood ? m.wood : m.gloss, deckStuff = old ? panelStuff : m.metal, end = run - plate
  k.into(x, y, z, -yaw)

  // Steps. The whole number in the picture's x is the lane, in its y the place in the row.
  const shared = {
    runs: { value: new T.Vector4() }, turns: { value: new T.Vector4() }, forth: { value: new T.Vector2(forthX, forthZ) }, period: { value: old ? 1 / 16 : 1 / 4 },
    way: { value: new T.Vector4(way.a, way.b, way.c, way.d) }, bends: { value: new T.Vector4(bend, curveRise, rise, end) },
  }
  const stepStuff = moving(paint, stepPicture(old), 'steps', { roughness: 0.5, metalness: 0.25 }, shared)
  const railStuff = moving(paint, railPicture(), 'rail', { roughness: 0.42 }, shared)
  const first = floor(plate / tread) - 1, last = ceil(end / tread) + 1
  // Under the combs the steps dive away. The shader says the same.
  const soft = (a, b, q) => { const t = max(0, min(1, (q - a) / (b - a))); return t * t * (3 - 2 * t) }
  const sink = (u) => h(u + 0.2) - 0.09 * (1 - soft(plate - 0.05, plate + 0.1, u + 0.2)) - 0.09 * soft(end - 0.1, end + 0.05, u + 0.2)
  for (let i = 0; i < count; i++) for (let s = first; s < last; s++) {
    const u = s * tread, v = sink(u), before = sink(u - tread), w = laneHalf - 0.03, g = new T.BufferGeometry()
    // Tread, riser with its foot behind the step before.
    g.setAttribute('position', new T.Float32BufferAttribute([-w, v, -u, w, v, -u, w, v, -u - tread, -w, v, -u - tread, -w, min(before, v) - 0.06, -u, w, min(before, v) - 0.06, -u, w, v, -u, -w, v, -u], 3))
    g.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3))
    const q = (a, b) => [i + 0.005 + 0.99 * a, s + b]
    const high = min(0.49, 0.06 + 0.43 * ((v - before + 0.06) / 0.29))
    g.setAttribute('uv', new T.Float32BufferAttribute([...q(0, 0.505), ...q(1, 0.505), ...q(1, 0.99), ...q(0, 0.99), ...q(0, 0.49 - high), ...q(1, 0.49 - high), ...q(1, 0.49), ...q(0, 0.49)], 2))
    g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7])
    k.add(stepStuff, g, laneX(i), 0, 0)
  }
  // The floor round the ends, and the landing plates with their combs.
  for (const [u, v] of [[plate / 2, 0], [run - plate / 2, rise]]) for (let i = 0; i <= count; i++) {
    const left = i ? laneX(i - 1) + laneHalf : laneX(0) - laneHalf - edge, right = i < count ? laneX(i) - laneHalf : laneX(count - 1) + laneHalf + edge
    k.box(m.stone, (left + right) / 2, v - 0.05, -u, right - left, 0.1, plate, { colour: floorColour, size: 1.2 })
  }
  for (let i = 0; i < count; i++) for (const [u0, u1, v] of [[0, plate, 0], [end, run, rise]]) {
    k.box(m.metal, laneX(i), v - 0.02, -(u0 + u1) / 2, laneHalf * 2, 0.04, u1 - u0, { colour: 0x8d8c86, cut: 1 })
    const lip = v ? u0 : u1
    k.box(m.metal, laneX(i), v + 0.004, -lip, laneHalf * 2 - 0.06, 0.024, 0.14, { colour: 0xc9a83a, cut: 2 })
  }

  // Balustrades: laminate or wood, steel along the edges, a drum at both ends.
  const us = marks(way, phone ? 3 : 1.3, drum, run - drum)
  const top = (off) => {
    const line = us.map((u) => ({ u, v: h(u) + railHigh + off * 1, nu: 0, nv: 1 })), bits = phone ? 6 : 10, turn = (n) => (n * PI) / bits
    const low = [], high = [], r = railHigh / 2
    for (let i = bits; i > 0; i--) low.push({ u: drum - sin(turn(i)) * (drum + off), v: r + cos(turn(i)) * (r + off), nu: -sin(turn(i)), nv: cos(turn(i)) })
    for (let i = 1; i <= bits; i++) high.push({ u: run - drum + sin(turn(i)) * (drum + off), v: rise + r + cos(turn(i)) * (r + off), nu: sin(turn(i)), nv: cos(turn(i)) })
    return [...low, ...line, ...high]
  }
  const rail = [], body = top(-0.075)
  const rubber = [[-0.045, -0.015], [-0.045, 0.012], [-0.03, 0.032], [0, 0.038], [0.03, 0.032], [0.045, 0.012], [0.045, -0.015]]
  const side = (cx, s) => {
    // The panel beside the steps, from the skirt up to the rail, with its rounded ends.
    const p = [], n = [], uv = [], idx = []
    const strip = []
    for (let i = 0, n = phone ? 4 : 7; i <= n; i++) strip.push(drum - drum * cos((i * PI) / 2 / n))
    const line = [...strip, ...us.slice(1, -1), ...strip.map((u) => run - u).reverse()]
    for (const u of line) {
      const e = min(u, run - u), r = railHigh / 2, k1 = e < drum ? sqrt(max(0, 1 - ((drum - e) / drum) ** 2)) : 1, base = u < run / 2 ? h(max(u, drum)) : h(min(u, run - drum))
      const hi = base + r + (r - 0.07) * k1, lo = e < drum ? base + r - (r - 0.02) * k1 : base - 0.22
      p.push(cx, lo, -u, cx, hi, -u)
      n.push(s, 0, 0, s, 0, 0)
      uv.push(u / 1.2, lo / 1.2, u / 1.2, hi / 1.2)
    }
    for (let i = 0; i + 1 < line.length; i++) {
      const a = i * 2
      s > 0 ? idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) : idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    k.add(panelStuff, g, 0, 0, 0, { colour: panel })
    // Steel skirt just above the steps, and joints between the panels.
    const skirt = upright(marks(way, phone ? 4 : 2, plate - 0.3, end + 0.3), h)
    k.add(m.metal, sweep(s > 0 ? [[cx + 0.012, 0.13], [cx + 0.012, -0.2]] : [[cx - 0.012, -0.2], [cx - 0.012, 0.13]], skirt), 0, 0, 0, { colour: old ? 0x77756f : 0xd2d1cc })
    for (let u = 1.4; u < run - 1; u += phone ? 2.6 : 1.3) k.box(m.metal, cx + s * 0.004, h(u) + 0.5, -u, 0.012, 0.74, 0.022, { colour: trim, cut: 9 })
  }
  const rails = (cx, s, i) => {
    // The rubber, in the direction of its lane, on a steel guide.
    k.add(railStuff, sweep(rubber, top(0), { smooth: true, size: 0, lane: i }), cx - s * 0.055, 0, 0)
    k.add(m.metal, sweep([[-0.052, -0.075], [-0.052, -0.012], [0.052, -0.012], [0.052, -0.075]], top(0)), cx - s * 0.055, 0, 0, { colour: trim })
    rail.push(cx)
  }
  const between = []
  for (let i = 0; i <= count; i++) {
    const left = i ? laneX(i - 1) + laneHalf : laneX(0) - laneHalf - edge, right = i < count ? laneX(i) - laneHalf : laneX(count - 1) + laneHalf + edge
    if (i) (side(left, -1), rails(left, -1, i - 1))
    if (i < count) (side(right, 1), rails(right, 1, i))
    const a = left + (i ? 0.1 : 0), b = right - (i < count ? 0.1 : 0)
    k.add(deckStuff, sweep([[a, 0], [b, 0]], body, { size: 1.2 }), 0, 0.02, 0, { colour: deck })
    for (let u = 1.4; u < run - 1; u += phone ? 2.6 : 1.3) k.box(m.metal, (a + b) / 2, h(u) + railHigh - 0.054, -u, b - a, 0.008, 0.022, { colour: trim, cut: 9, rx: 0 })
    between.push({ x: (a + b) / 2, w: b - a, outer: !i || i === count })
    // For feet and shoulders: a row of blocks that climbs along.
    for (let u = 0; u < run; u += 1.5) {
      const u1 = min(run, u + 1.5), [px, pz] = at((left + right) / 2, (u + u1) / 2), lo = h(u), hi = h(u1)
      plan.wall(px, pz, right - left, u1 - u, { turn: -yaw, y: y + lo - 1.2, h: hi - lo + 1.2 + railHigh, clear: true })
    }
  }

  // Lamps. tubes stand on the decks, candles are bundles of pipes with a small light on top,
  // lines run along the shoulders of the vault.
  const radius = vault === false ? 0 : vault.r ?? (count - 1) * lanePitch / 2 + laneHalf + edge + 0.14, axis = vault === false ? 0 : vault.axis ?? 1.25
  if (has('tubes') || has('candles') || has('domes')) for (const q of between) {
    if (q.outer) continue
    for (let u = 2.6; u < run - 2; u += lampEvery) {
      const v = h(u) + railHigh - 0.05
      if (has('domes')) {
        k.rod(m.metal, q.x, v - 0.01, -u, q.x, v + 0.035, -u, 0.17, { colour: trim, r1: 0.155, sides: 16 })
        k.add(m.gloss, new T.SphereGeometry(0.145, 14, 5, 0, 2 * PI, 0, PI / 2), q.x, v + 0.03, -u, { colour: 0xfff3d8, glow: 1.7, s: [1, 0.6, 1] })
        k.lamp(q.x, v + 0.45, -u, { power: lampPower * 0.6, colour: 0xffeccc, reach: 8 })
      } else if (has('tubes')) {
        k.rod(m.metal, q.x, v, -u, q.x, v + 0.1, -u, 0.1, { colour: trim, r1: 0.075 })
        k.rod(m.gloss, q.x, v + 0.1, -u, q.x, v + 1.2, -u, 0.07, { colour: 0xf6f8ff, glow: 1.9 })
        k.rod(m.metal, q.x, v + 1.2, -u, q.x, v + 1.25, -u, 0.078, { colour: trim })
        k.lamp(q.x, v + 0.8, -u, { power: lampPower, colour: lampColour, reach: 9 })
      } else {
        for (const [i, j, t] of [[-0.05, 0, 1.12], [0.05, 0.02, 1.02], [0, -0.07, 0.92]]) {
          k.rod(m.metal, q.x + i, v, -u + j, q.x + i, v + t, -u + j, 0.036, { colour: 0xb0aca4 })
          k.rod(m.gloss, q.x + i, v + t, -u + j, q.x + i, v + t + 0.05, -u + j, 0.034, { colour: 0xffc98a, glow: 2.2 })
        }
        k.lamp(q.x, v + 1.2, -u, { power: lampPower * 0.8, colour: 0xffc88c, reach: 8 })
      }
    }
  }
  // The vault, as an upright cut: an arch that climbs with the steps.
  if (vault !== false) {
    const { colour = 0xe9e8e2, material = m.matt, from = 0, to = run, size = 2, band = 0x8e2a20, ribs = 0, ribColour = colour } = vault
    const arch = []
    const foot = railHigh - 0.05, a0 = Math.asin(max(-1, min(1, (foot - axis) / radius)))
    for (let i = 0; i <= (phone ? 12 : 20); i++) {
      const a = PI - a0 - ((PI - 2 * a0) * i) / (phone ? 12 : 20)
      arch.push([radius * cos(a), axis + radius * sin(a)])
    }
    const line = upright(marks(way, phone ? 3 : 1.6, from, to), h)
    k.add(material, sweep(arch, line, { smooth: true, flip: true, size }), 0, 0, 0, { colour })
    if (band) for (const s of [-1, 1]) k.add(m.gloss, sweep(s < 0 ? [[-radius * cos(a0) + 0.03, foot + 0.14], [-radius * cos(a0) + 0.05, foot - 0.02]] : [[radius * cos(a0) - 0.05, foot - 0.02], [radius * cos(a0) - 0.03, foot + 0.14]], line, { flip: true }), 0, 0, 0, { colour: band })
    if (ribs) for (let u = from + ribs / 2; u < to; u += ribs) k.add(m.matt, sweep(arch.map(([i, j]) => [i * 0.988, axis + (j - axis) * 0.988]), upright([u - 0.05, u + 0.05], h), { smooth: true, flip: true }), 0, 0, 0, { colour: ribColour })
    if (has('lines')) for (const s of [-1, 1]) {
      const a = 0.72, lx = s * (radius - 0.09) * cos(a), ly = axis + (radius - 0.09) * sin(a), n = floor((to - from) / 1.7)
      for (let i = 0; i < n; i++) {
        const u0 = from + ((to - from) * (i + 0.04)) / n, u1 = from + ((to - from) * (i + 0.96)) / n
        k.rod(m.gloss, lx, h(u0) + ly, -u0, lx, h(u1) + ly, -u1, 0.035, { colour: 0xffffff, glow: 1.9, sides: 5 })
        if (i % 2 === 0) k.lamp(lx * 0.94, h(u1) + ly - 0.06, -u1, { power: lampPower * 0.62, colour: lampColour, reach: 10, long: 1.7, ry: PI / 2 })
      }
    }
    if (screen) {
      const v = rise + axis + radius
      k.box(m.gloss, 0, v - 0.75, -run + 1.6, 0.9, 0.52, 0.08, { colour: 0x131313, cut: 3 })
      for (const s of [-1, 1]) k.rod(m.metal, s * 0.2, v - 0.5, -run + 1.6, s * 0.2, v - 0.05, -run + 1.6, 0.014, { colour: 0x444444, sides: 5 })
    }
    // Frames with posters on the shoulders, and small flags in the middle.
    if (posters && kit.signs) kit.signs.slopePosters(k, { h, run, radius, axis, from, to, every: posters })
    if (flags && kit.signs) kit.signs.slopeFlags(k, { h, run, radius, axis, from, to, ...flags })
  }
  k.out()

  // ---------------------------------------------------------------- what you stand on
  const sign = lanes.map((q) => (q === 'up' ? 1 : q === 'down' ? -1 : 0)), across = speed * cos(tilt), floors = []
  const width = (count - 1) * lanePitch + 2 * laneHalf
  for (const [u0, u1, v] of [[-0.02, plate + 0.02, 0], [end - 0.02, run + 0.02, rise]]) {
    const [px, pz] = at(0, (u0 + u1) / 2)
    plan.floor(px, pz, width, u1 - u0, y + v, { turn: -yaw })
  }
  for (let i = 0; i < count; i++) {
    const carry = sign[i] ? [forthX * across * sign[i], 0, forthZ * across * sign[i]] : undefined
    for (let s = floor(plate / tread); s * tread < end; s++) {
      const [px, pz] = at(laneX(i), s * tread + tread / 2)
      floors.push({ i, s, q: plan.floor(px, pz, laneHalf * 2, tread + 0.01, y + h(s * tread + 0.2), { turn: -yaw, kind: 'stairs', carry }) })
    }
  }
  const phase = lanes.map((_, i) => i * 0.37), turned = lanes.map(() => 0)
  const names = ['x', 'y', 'z', 'w']
  function update(dt, you) {
    for (let i = 0; i < count; i++) {
      const go = phase[i] + (sign[i] * across * dt) / tread, whole = floor(go)
      phase[i] = go - whole
      turned[i] += whole
      shared.runs.value[names[i]] = phase[i]
      shared.turns.value[names[i]] = turned[i] % 80
    }
    // The floors only matter when somebody is near.
    if (you) {
      const dx = you.x - x, dz = you.z - z, u = dx * forthX + dz * forthZ
      if (u < -3 || u > run + 3 || abs(dx * cos(yaw) + dz * sin(yaw)) > 12) return
    }
    for (const { i, s, q } of floors) {
      const u = (s + phase[i]) * tread + tread / 2, [px, pz] = at(laneX(i), u)
      q.x = px
      q.z = pz
      q.y = y + h(min(u, end))
    }
  }
  update(0)
  const [bx, bz] = at(0, 0), [tx, tz] = at(0, run)
  return {
    run, width: width + 2 * edge, radius, axis, rise, lanes, update, height: (u) => y + h(u), laneX,
    bottom: { x: bx, z: bz, y, yaw }, top: { x: tx, z: tz, y: y + rise, yaw: yaw + PI },
    // A point of the escalator in the hall: across from its middle, forward from its foot.
    at: (i, u) => ({ x: at(i, u)[0], z: at(i, u)[1], y: y + h(max(0, min(run, u))) }),
    set speed(v) { speed = v },
  }
}

// stairs(kit, k, options): solid steps with a nose, and rails if you want them.
export function stairs(kit, k, { x = 0, z = 0, y = 0, yaw = 0, w = 3, rise = 1.5, step = 0.15, deep = 0.31, material, colour = 0x8c8880, nose = 0x6f6b64, size = 1.5, rails = 'sides', railColour = 0xb9bab6, landing = 0 } = {}) {
  const m = kit.materials, { plan } = kit, stuff = material ?? m.matt, n = max(1, Math.round(rise / step)), up = rise / n, run = n * deep
  const at = (i, u) => [x + i * cos(yaw) + u * sin(yaw), z + i * sin(yaw) - u * cos(yaw)]
  k.into(x, y, z, -yaw)
  for (let i = 0; i < n; i++) {
    k.box(stuff, 0, up * (i + 0.5), -(i * deep + (run - i * deep) / 2) * 1, w, up, i === n - 1 ? deep : 0.001 + (run - i * deep), { colour, size, cut: 1.5 })
    k.box(stuff, 0, up * (i + 1) - 0.018, -(i * deep - 0.012), w, 0.036, 0.03, { colour: nose, cut: 1.5, size })
  }
  const places = rails === 'sides' ? [-w / 2 + 0.08, w / 2 - 0.08] : rails === 'middle' ? [0] : rails === 'all' ? [-w / 2 + 0.08, 0, w / 2 - 0.08] : []
  for (const i of places) {
    k.rod(m.metal, i, 0.92, 0.2, i, rise + 0.92, -run, 0.024, { colour: railColour })
    k.rod(m.metal, i, 0.92, 0.2, i, 0.92, 0.32, 0.024, { colour: railColour })
    k.rod(m.metal, i, rise + 0.92, -run, i, rise + 0.92, -run - 0.3, 0.024, { colour: railColour })
    for (let u = 0; u <= run + 0.01; u += run / max(1, ceil(run / 1.5))) {
      const v = min(rise, floor(u / deep + 1e-6) * up + up)
      k.rod(m.metal, i, v, -u - 0.1, i, (rise * (u + 0.1)) / run + 0.9 + (0.2 * rise) / run * 0, -u - 0.1, 0.018, { colour: railColour })
    }
    if (abs(i) < w / 2 - 0.2) for (let u = 0; u < run; u += 1) {
      const [qx, qz] = at(i, u + 0.5)
      plan.wall(qx, qz, 0.08, 1, { turn: -yaw, y: y + (rise * u) / run - 0.2, h: 1.6, clear: true })
    }
  }
  k.out()
  // In the plan a slope begins at the end with the smaller z before turning: that is the top.
  const [px, pz] = at(0, run / 2)
  plan.slope(px, pz, w, run, y + rise, y, { turn: -yaw })
  const [tx, tz] = at(0, run)
  if (landing) {
    const [lx, lz] = at(0, run + landing / 2)
    plan.floor(lx, lz, w, landing, y + rise, { turn: -yaw })
  }
  return { run, rise, top: { x: tx, z: tz, y: y + rise }, bottom: { x, z, y } }
}
