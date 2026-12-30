// The railway beside the metro: its tracks, the carriages and goods cars that stand there,
// masts, wires, the steel frames over the platforms and the station with its spire.
import { dice } from './metroYardsPaint.js'
import { toned } from './metroYardsKit.js'
import { away, frame, keyAt, land, offLine, paths, railway, wires } from './metroYardsLand.js'
import { hang } from './metroYardsTrack.js'

const { abs, atan2, cos, floor, hypot, max, min, PI, sin } = Math
const railTop = 0.36
// Where a siding joins the line only the line is drawn.
function apart(track) {
  const runs = [[]]
  for (const q of track.p) offLine(...q) < (keyAt(...q)[0] === '1' ? 3.6 : 5.6) ? runs.at(-1).length && runs.push([]) : runs.at(-1).push(q)
  return runs.filter((p) => p.length > 1).map((p) => ({ ...track, p }))
}
// Tracks: a low bed, sleepers, two rails.
export function rails(w, list, { phone }) {
  for (const { p, old, own } of list.flatMap(apart)) {
    const rows = p.map(([x, z], i) => {
      const a = p[max(0, i - 1)], b = p[min(p.length - 1, i + 1)], t = atan2(b[0] - a[0], a[1] - b[1])
      return { x, z, y: land(x, z) + railTop, cos: cos(t), sin: sin(t) }
    })
    const at = (f, u, y) => [f.x + f.cos * u, f.y + y, f.z + f.sin * u], c = old ? 0x8a7f6a : 0x857c70
    w.sheet(old ? 'earth' : 'ballast', rows.map((f) => [[-2, -0.35], [-1.45, -0.17], [1.45, -0.17], [2, -0.35]].map(([u, y]) => at(f, u, y))), { colours: [c, toned(c, 0.92), toned(c, 0.92), c], ao: [0.9, 0.95, 0.95, 0.9], snow: old ? 150 : 60 })
    for (const g of [-0.76, 0.76]) w.pull('plain', [[g - 0.06, -0.16], [g - 0.036, 0], [g + 0.036, 0], [g + 0.06, -0.16]], rows, { colours: [0x6e4c38, old ? 0x7a5a46 : 0xbfc1c3, 0x6e4c38], sorts: [0, old ? 0 : 3, 0], ao: 0.85 })
    for (let i = 0; i + 1 < rows.length; i++) {
      const a = rows[i], b = rows[i + 1], l = hypot(b.x - a.x, b.z - a.z), n = floor(l / (phone ? 1.3 : 0.65)), tint = own ? 0x9a968c : 0x7a6a5a
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n, f = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t, cos: a.cos, sin: a.sin }, e = (u, v) => [f.x + f.cos * u + f.sin * v, f.y - 0.12, f.z + f.sin * u - f.cos * v]
        w.quad('wood', e(-1.32, -0.12), e(1.32, -0.12), e(1.32, 0.12), e(-1.32, 0.12), { colour: toned(tint, 0.72 + (((k * 37 + i * 13) % 17) / 17) * 0.5), ao: 0.9 })
      }
    }
  }
}

// ------------------------------------------------------------------ cars that stand there
const goods = [['box', 0x6c4438], ['box', 0x5e4a40], ['tank', 0x3b3d40], ['open', 0x5f6a62], ['box', 0x74594a], ['open', 0x6c4438], ['tank', 0x8f9294], ['hopper', 0x8a8f8c], ['flat', 0x4a4440]]
let parked = null
function park() {
  if (parked) return parked
  parked = new Map()
  const placed = [], roll = dice(77)
  railway().forEach(({ p, old }) => {
    // Walks along the track; a group of cars, a gap, another group.
    let along = 0, left = 0, group = 0, kind = null, look = 0
    const lengths = p.slice(1).map((q, k) => hypot(q[0] - p[k][0], q[1] - p[k][1])), whole = lengths.reduce((a, b) => a + b, 0)
    const at = (d) => { let k = 0; while (k < lengths.length - 1 && d > lengths[k]) d -= lengths[k++]; const t = d / lengths[k]; return [p[k][0] + (p[k + 1][0] - p[k][0]) * t, p[k][1] + (p[k + 1][1] - p[k][1]) * t] }

    for (along = 14 + roll() * 30; along < whole - 20; ) {
      if (!left) {
        // Next to the platforms of the station long-distance trains, elsewhere goods cars.
        const [x, z] = at(along), station = z > 6120 && z < 6640
        kind = station && x < -6612 ? 'coach' : roll() < 0.16 ? 'old' : 'goods'
        look = floor(roll() * goods.length)
        group = left = kind === 'goods' ? 3 + floor(roll() * 9) : 5 + floor(roll() * 5)
        if (station && x > -6612) { along += 60; left = 0; continue }
        if (old && roll() < 0.6) { along += 70; left = 0; continue }
      }
      const long = kind === 'goods' ? 14.7 : 25.3, a = at(along), b = at(min(whole - 1, along + long - 0.9)), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, yaw = atan2(b[0] - a[0], a[1] - b[1])
      const free = away(x, z) > 9.2 && away(...a) > 8.4 && away(...b) > 8.4 && placed.every((q) => hypot(q.x - x, q.z - z) > 26 || (() => { const u = abs((x - q.x) * cos(yaw) + (z - q.z) * sin(yaw)), v = abs((x - q.x) * sin(yaw) - (z - q.z) * cos(yaw)); return u > 3.9 || v > (long + q.long) / 2 - 0.2 })())
      along += long
      if (--left === 0) along += 24 + roll() * (kind === 'goods' ? 90 : 160)
      if (!free || along > whole - 4) continue
      const car = { x, z, yaw, long, kind, look: kind === 'goods' && roll() < 0.35 ? floor(roll() * goods.length) : look, n: placed.length, tone: 0.85 + roll() * 0.25, group }
      placed.push(car)
      const key = keyAt(x, z)
      parked.set(key, [...(parked.get(key) ?? []), car])
    }

  })
  return parked
}
export const carsAt = (key) => park().get(key) ?? []
export function cars(w, list) {
  for (const q of list) q.kind === 'goods' ? wagon(w, q, ...goods[q.look]) : carriage(w, q)
}
const local = (q) => { const c = cos(q.yaw), s = sin(q.yaw), y = land(q.x, q.z) + railTop; return (u, h, v) => [q.x + c * u + s * v, y + h, q.z + s * u - c * v] }
function trucks(w, q, at, reach, colour = 0x2c2a28) {
  for (const v of [-reach, reach]) {
    const [x, y, z] = at(0, 0.32, v)
    w.box('plain', x, y, z, 2.3, 0.5, 2.7, { yaw: q.yaw, colour, low: 0.5, ao: 0.7 })
    for (const k of [-0.95, 0.95]) for (const u of [-0.76, 0.76]) { const a = at(u - 0.07, 0.46, v + k), b = at(u + 0.07, 0.46, v + k); w.rod('plain', a, b, 0.46, { sides: 9, colour: 0x4a3a32, cap: true, ao: 0.7 }) }
  }
}
// A long-distance carriage: walls with windows, a round roof with vents.
function carriage(w, q) {
  const at = local(q), name = q.kind === 'coach' ? 'coach' : 'oldCoach', L = 12.2, W = 1.5, base = 1.05, wall = 2.35
  for (const s of [-1, 1]) w.quad(name, at(s * W, base, -L * s), at(s * W, base, L * s), at(s * W, base + wall, L * s), at(s * W, base + wall, -L * s), { whole: true, colour: toned(0xffffff, q.tone), low: 0.8, seed: q.n % 200 })
  const roof = [[1.5, 0], [1.42, 0.24], [1.05, 0.5], [0.45, 0.62], [-0.45, 0.62], [-1.05, 0.5], [-1.42, 0.24], [-1.5, 0]], c = name === 'coach' ? 0x8b9196 : 0x7d8488
  for (let i = 0; i + 1 < roof.length; i++) { const [a, b] = [roof[i], roof[i + 1]], y = base + wall; w.quad('plain', at(a[0], y + a[1], -L), at(a[0], y + a[1], L), at(b[0], y + b[1], L), at(b[0], y + b[1], -L), { colour: toned(c, q.tone), snow: 240 }) }
  for (const s of [-1, 1]) {
    const y = base + wall, c = toned(name === 'coach' ? 0x8b8f94 : 0x3e6488, 0.75)
    w.quad('plain', at(-W, base, L * s), at(W, base, L * s), at(W, y, L * s), at(-W, y, L * s), { colour: c, low: 0.7 })
    for (let i = 0; i + 2 < roof.length; i++) w.tri('plain', at(roof[0][0], y, L * s), at(roof[i + 1][0], y + roof[i + 1][1], L * s), at(roof[i + 2][0], y + roof[i + 2][1], L * s), { colour: c })
    // The black bellows people walk through.
    w.quad('plain', at(-0.6, base, (L + 0.28) * s), at(0.6, base, (L + 0.28) * s), at(0.6, base + 2.3, (L + 0.28) * s), at(-0.6, base + 2.3, (L + 0.28) * s), { colour: 0x232224 })
    for (const k of [-1, 1]) w.quad('plain', at(0.6 * k, base, L * s), at(0.6 * k, base, (L + 0.28) * s), at(0.6 * k, base + 2.3, (L + 0.28) * s), at(0.6 * k, base + 2.3, L * s), { colour: 0x1d1c1e })
  }
  for (let v = -10; v <= 10; v += 4) { const [x, y, z] = at(v % 8 ? 0.3 : -0.3, base + wall + 0.56, v); w.box('plain', x, y, z, 0.36, 0.22, 0.5, { yaw: q.yaw, colour: toned(c, 0.8), snow: 230 }) }
  { const [x, y, z] = at(0, 0.62, 0); w.box('plain', x, y, z, 2.6, 0.45, 9.4, { yaw: q.yaw, colour: 0x34322f, ao: 0.6, low: 0.4 }) }
  trucks(w, q, at, 8.6)
}
function wagon(w, q, kind, tint) {
  const at = local(q), L = 6.9, W = 1.5, base = 1.15, colour = toned(tint, q.tone), box = (h, wide, long, c, y, o = {}) => { const [a, b, d] = at(0, y, 0); w.box('plain', a, b, d, wide, h, long, { yaw: q.yaw, colour: c, ...o }) }
  box(0.28, 2.7, L * 2, toned(0x3c3632, q.tone), base - 0.28, { under: true, low: 0.6 })
  const sides = (h, y0, flare = 0) => { for (const s of [-1, 1]) { w.quad('goods', at(s * W, y0, -L * s), at(s * W, y0, L * s), at(s * (W + flare), y0 + h, L * s), at(s * (W + flare), y0 + h, -L * s), { whole: true, colour, low: 0.8 }); w.quad('goods', at(-W * s, y0, -L * s), at(W * s, y0, -L * s), at((W + flare) * s, y0 + h, -L * s), at(-(W + flare) * s, y0 + h, -L * s), { u1: 2.6, v1: 2.8, colour: toned(colour, 0.85), low: 0.75 }) } }
  if (kind === 'box') {
    sides(2.55, base)
    const roof = [[1.55, 0], [1.1, 0.36], [0, 0.56], [-1.1, 0.36], [-1.55, 0]], y = base + 2.55
    for (let i = 0; i < 4; i++) w.quad('tin', at(roof[i][0], y + roof[i][1], -L), at(roof[i][0], y + roof[i][1], L), at(roof[i + 1][0], y + roof[i + 1][1], L), at(roof[i + 1][0], y + roof[i + 1][1], -L), { colour: toned(0x8a8a86, q.tone), snow: 240 })
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) w.tri('plain', at(1.55, y, L * s), at(roof[i + 1][0], y + roof[i + 1][1], L * s), at(roof[i + 2][0], y + roof[i + 2][1], L * s), { colour })
  } else if (kind === 'open') {
    sides(2.1, base)
    const full = q.n % 3
    w.quad('ballast', at(-W, base + (full ? 1.75 : 0.3), -L), at(W, base + (full ? 1.75 : 0.3), -L), at(W, base + (full ? 1.75 : 0.3), L), at(-W, base + (full ? 1.75 : 0.3), L), { colour: full === 1 ? 0x8f8778 : 0x5a5450, ao: full ? 0.9 : 0.5, snow: 150 })
  } else if (kind === 'hopper') {
    sides(2.7, base + 0.2, 0.05)
    w.quad('plain', at(-W, base + 2.9, -L), at(W, base + 2.9, -L), at(W, base + 2.9, L), at(-W, base + 2.9, L), { colour: toned(colour, 1.05), snow: 235 })
    for (const v of [-4, 0, 4]) { const [x, y, z] = at(0, base + 2.9, v); w.rod('plain', [x, y, z], [x, y + 0.25, z], 0.4, { sides: 8, colour: toned(colour, 0.8), cap: true, snow: 230 }) }
  } else if (kind === 'tank') {
    w.rod('plain', at(0, base + 1.45, -L + 0.5), at(0, base + 1.45, L - 0.5), 1.42, { sides: 14, colour, snow: 200, cap: true })
    for (const s of [-1, 1]) w.rod('plain', at(0, base + 1.45, (L - 0.5) * s), at(0, base + 1.45, (L - 0.2) * s), 1.42, { r1: 0.95, sides: 14, colour: toned(colour, 0.92), cap: true })
    const [x, y, z] = at(0, base + 2.8, 0)
    w.rod('plain', [x, y, z], [x, y + 0.5, z], 0.5, { sides: 10, colour: toned(colour, 0.9), cap: true, snow: 230 })
    for (const v of [-4.6, 4.6]) { const [a, b, d] = at(0, base, v); w.box('plain', a, b, d, 2.7, 0.6, 0.35, { yaw: q.yaw, colour: 0x3a3634 }) }
    for (const s of [-1, 1]) w.rod('plain', at(0.55 * s, base + 2.9, -2.4), at(0.55 * s, base + 2.9, 2.4), 0.03, { sides: 4, colour: 0x55524e })
  } else if (q.n % 2) {
    // A flat car with a container.
    const c = [0x2f5f8a, 0x8a3b30, 0x4c6b56, 0xb0763a][q.n % 4]
    const [x, y, z] = at(0, base, 0)
    w.box('goods', x, y, z, 2.44, 2.6, 12.2, { yaw: q.yaw, top: 'tin', colour: toned(c, q.tone), lid: toned(c, 0.9), snow: 235 })
  }
  trucks(w, q, at, 4.6)
}

// ------------------------------------------------------------------ masts and wires
function lattice(w, x, y, z, r0, r1, h, yaw, colour = 0x8a786c, rows = Math.round(h / 1.6)) {
  const c = cos(yaw), s = sin(yaw), at = (u, v, k) => [x + u * c - v * s, y + k, z + u * s + v * c]
  for (let i = 0; i < 4; i++) { const [a, b] = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].slice(i, i + 2); w.quad('lattice', at(a[0] * r0, a[1] * r0, 0), at(b[0] * r0, b[1] * r0, 0), at(b[0] * r1, b[1] * r1, h), at(a[0] * r1, a[1] * r1, h), { u0: 0, u1: 1, v1: rows, colour }) }
}
const portals = () => {
  // Every 58 metres a line is drawn across all tracks that are in use.
  const out = new Map(), tracks = railway().filter((q) => !q.old), path = paths[0]
  for (let s = 5960, n = 0; s < 8280; s += 58, n++) {
    const f = frame(path, s), hits = []
    for (const { p } of tracks) for (let i = 0; i + 1 < p.length; i++) {
      const u = ([x, z]) => (x - f.x) * f.cos + (z - f.z) * f.sin, v = ([x, z]) => (x - f.x) * f.sin - (z - f.z) * f.cos, a = v(p[i]), b = v(p[i + 1])
      if (a > 0 === b > 0) continue
      const t = a / (a - b), k = u(p[i]) + (u(p[i + 1]) - u(p[i])) * t
      if (abs(k) < 150 && abs(k) > f.side + 4) hits.push(k)
    }
    if (hits.length) out.set(n, { f, hits: hits.sort((a, b) => a - b), s, n })
  }
  return out
}
let gates = null
export function masts(w, path, s0, s1) {
  if (path.id) return
  gates ??= portals()
  for (const g of gates.values()) {
    if (g.s < s0 || g.s >= s1) continue
    const { f, hits } = g, at = (u) => [f.x + f.cos * u, f.z + f.sin * u], pole = (u, h) => { const [x, z] = at(u), y = land(x, z); w.rod('cast', [x, y, z], [x, y + h, z], 0.2, { r1: 0.13, sides: 7, colour: 0xc2beb4, low: 0.85 }) }
    const high = 7.6, next = gates.get(g.n + 1)
    // Groups of tracks with a gap between them have poles there.
    let from = 0
    for (let i = 1; i <= hits.length; i++) if (i === hits.length || hits[i] - hits[i - 1] > 11) {
      const a = max(hits[from] - 2.9, hits[0] < 0 ? -200 : f.side + 4), b = hits[i - 1] < 0 ? min(hits[i - 1] + 2.9, -f.side - 5.6) : hits[i - 1] + 2.9, wide = b - a
      pole(a, 9)
      if (wide > 7.5) {
        pole(b, 9)
        const [x0, z0] = at(a), [x1, z1] = at(b), y = high
        for (const d of [-0.22, 0.22]) w.quad('lattice', [x0 - f.sin * d, y + 0.55, z0 + f.cos * d], [x0 - f.sin * d, y, z0 + f.cos * d], [x1 - f.sin * d, y, z1 + f.cos * d], [x1 - f.sin * d, y + 0.55, z1 + f.cos * d], { u0: 0, u1: 1, v1: wide / 0.7, colour: 0x8f8074 })
      } else { const [x0, z0] = at(a), [x1, z1] = at(a + 3.4); w.rod('plain', [x0, 7.4, z0], [x1, 7.1, z1], 0.035, { sides: 4, colour: 0x6b625a }).rod('plain', [x0, 6, z0], [x1, 7.1, z1], 0.03, { sides: 4, colour: 0x6b625a }) }
      from = i
    }
    for (const u of hits) {
      const [x, z] = at(u)
      w.rod('plain', [x, 7.4, z], [x, 6.6, z], 0.05, { sides: 5, colour: 0x5a4034 })
      const m = next?.hits.reduce((best, k) => (abs(k - u) < abs(best - u) ? k : best), Infinity)
      if (next && abs(m - u) < 7) { const e = [next.f.x + next.f.cos * m, next.f.z + next.f.sin * m]; hang(w, [x, 7.2, z], [e[0], 7.2, e[1]], 0.75, 0.016); w.rod('plain', [x, 6.15, z], [e[0], 6.15, e[1]], 0.015, { sides: 3, colour: 0x33302e }) }
    }
    // The tall ones with lamps at the top stand in the yard, a few of them.
    if (g.n % 4 === 1 && hits.length > 3 && g.s < 7100) {
      const k = hits.findIndex((h, i) => i && h - hits[i - 1] > 6.2), u = k > 0 ? (hits[k] + hits[k - 1]) / 2 : hits[0] - 4, [x, z] = at(u), y = land(x, z), h = 25
      lattice(w, x, y, z, 0.95, 0.6, h, f.yaw, 0x7d6a60)
      w.box('plain', x, y + h, z, 2.6, 0.12, 2.6, { yaw: f.yaw, colour: 0x6a5c54, under: true })
      for (let i = 0; i < 8; i++) { const t = (i / 8) * 2 * PI, a = x + cos(t) * 1.25, b = z + sin(t) * 1.25; w.box('plain', a, y + h + 0.2, b, 0.42, 0.42, 0.3, { yaw: t + PI / 2, colour: 0x4a4644, sort: 0 }).box('plain', a + cos(t) * 0.16, y + h + 0.24, b + sin(t) * 0.16, 0.34, 0.34, 0.02, { yaw: t + PI / 2, colour: 0xfff4dc, sort: 4 }) }
    }
  }
}
// The big line of the power company. seen(x, z): does this place belong to the piece?
export function power(w, seen) {
  for (const p of wires()) p.forEach(([x, z], i) => {
    if (!seen(x, z)) return
    const a = p[max(0, i - 1)], b = p[min(p.length - 1, i + 1)], yaw = atan2(b[0] - a[0], a[1] - b[1]), y = 0, c = cos(yaw), s = sin(yaw), arm = 3.4
    lattice(w, x, y, z, 1.9, 0.5, 21, yaw, 0x9a9c9c, 7)
    for (const [h, l] of [[17, arm], [20.6, arm * 0.75]]) for (const k of [-1, 1]) w.rod('plain', [x, y + h, z], [x + c * l * k, y + h + 0.1, z + s * l * k], 0.09, { sides: 4, colour: 0x8f9192 })
    const n = p[i + 1]
    if (n) for (const [h, l] of [[16.4, arm], [16.4, -arm], [20, arm * 0.75], [20, -arm * 0.75]]) hang(w, [x + c * l, y + h, z + s * l], [n[0] + c * l, y + h, n[1] + s * l], 3.2, 0.03, 0x4a4c4e)
  })
}

// ------------------------------------------------------------------ the station
// Its steel frames stand over both platforms of the railway; behind them the long house of
// tuff, and the tower with the spire that everybody knows.
const house = [[-6592.7, 6353.4], [-6590.8, 6400.5], [-6581.3, 6400.9], [-6580.6, 6378.5], [-6575.6, 6378.7], [-6574.7, 6354], [-6545.3, 6355], [-6541.3, 6237.8], [-6570.7, 6236.8], [-6570.3, 6224.2], [-6584.7, 6223.7], [-6585.2, 6236.3], [-6589.6, 6249.8], [-6586.8, 6284.7], [-6588.6, 6337.6]]
export const stationKey = () => keyAt(-6650, 6320)
export function station(w) {
  const tuff = 0xcaa27c, y = 0, high = 12.6
  for (let i = 0; i < house.length; i++) {
    const a = house[i], b = house[(i + 1) % house.length], l = hypot(b[0] - a[0], b[1] - a[1]), n = max(1, Math.round(l / 4.2)), at = (t, h, d = 0) => { const nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l; return [a[0] + (b[0] - a[0]) * t + nx * d, y + h, a[1] + (b[1] - a[1]) * t + nz * d] }
    w.quad('homes', at(0, 0), at(1, 0), at(1, high), at(0, high), { colour: tuff, u1: n * 3.4, v1: 2 * 3.1, low: 0.7 })
    w.quad('plain', at(0, high, 0.5), at(1, high, 0.5), at(1, high + 0.9, 0.5), at(0, high + 0.9, 0.5), { colour: toned(tuff, 1.08) }).quad('plain', at(0, high, 0), at(1, high, 0), at(1, high, 0.5), at(0, high, 0.5), { colour: toned(tuff, 0.6), ao: 0.6 })
    w.quad('plain', at(0, 6.3, 0.15), at(1, 6.3, 0.15), at(1, 6.7, 0.15), at(0, 6.7, 0.15), { colour: toned(tuff, 1.1) })
  }
  w.quad('tin', [-6591, y + high + 0.9, 6236], [-6541, y + high + 0.9, 6236], [-6545, y + high + 0.9, 6400], [-6592, y + high + 0.9, 6400], { colour: 0x9a8f86, snow: 225 })
  // The tower: a hall on the roof, a gallery of arches, a small round temple, the spire.
  const [x, z] = [-6560, 6296], yaw = -0.03
  w.box('homes', x, 0, z, 17, 21, 17, { yaw, colour: tuff, top: 'felt', snow: 230 })
  w.box('plain', x, 21, z, 18.4, 0.8, 18.4, { yaw, colour: toned(tuff, 1.1), under: true, snow: 235 })
  w.box('tuff', x, 21.8, z, 12.6, 1.6, 12.6, { yaw, colour: tuff })
  const on = (u, v) => [x + u * cos(yaw) - v * sin(yaw), z + u * sin(yaw) + v * cos(yaw)]
  for (const s of [-1, 1]) for (let i = 0; i <= 4; i++) for (const [u, v] of [[s * 5.4, -5.4 + i * 2.7], [-5.4 + i * 2.7, s * 5.4]]) { const [a, b] = on(u, v); w.box('plain', a, 23.4, b, 0.95, 6, 0.95, { yaw, colour: toned(tuff, 1.06), low: 0.85 }) }
  w.box('plain', x, 23.4, z, 6.4, 6, 6.4, { yaw, colour: toned(tuff, 0.5), ao: 0.6 })
  w.box('tuff', x, 29.4, z, 12.4, 1.7, 12.4, { yaw, colour: tuff, under: true }).box('plain', x, 31.1, z, 13.4, 0.55, 13.4, { yaw, colour: toned(tuff, 1.1), under: true, snow: 235 })
  w.box('tuff', x, 31.6, z, 8.4, 1.8, 8.4, { yaw, colour: tuff, snow: 230 })
  for (let i = 0; i < 8; i++) { const t = ((i + 0.5) / 8) * 2 * PI; w.box('plain', x + cos(t) * 2.7, 33.4, z + sin(t) * 2.7, 0.6, 3.6, 0.6, { yaw: t, colour: toned(tuff, 1.06) }) }
  w.rod('plain', [x, 33.4, z], [x, 37, z], 1.5, { sides: 8, colour: toned(tuff, 0.5), ao: 0.6 })
  w.rod('tuff', [x, 37, z], [x, 38.3, z], 3.4, { r1: 3.3, sides: 12, colour: tuff, cap: true, snow: 235 }).rod('tuff', [x, 38.3, z], [x, 40.4, z], 2.2, { r1: 1.7, sides: 8, colour: tuff, cap: true })
  w.rod('plain', [x, 40.4, z], [x, 62, z], 0.95, { r1: 0.08, sides: 8, colour: 0xcdb48c })
  for (let i = 0; i < 5; i++) { const t = (i / 5) * 2 * PI + PI / 2, u = ((i + 0.5) / 5) * 2 * PI + PI / 2, v = ((i - 0.5) / 5) * 2 * PI + PI / 2, p = (q, r) => [x, 62.8 + sin(q) * r, z + cos(q) * r]; w.tri('plain', p(t, 1.1), p(u, 0.42), p(v, 0.42), { colour: 0xd8b25a }).tri('plain', p(u, 0.42), p(v, 0.42), [x, 62.8, z], { colour: 0xd8b25a }) }
  // Two long roofs on steel frames.
  for (const [x0, z0, x1, z1] of [[-6605.6, 6168, -6622.6, 6600], [-6588.6, 6168, -6596, 6600]]) {
    const l = hypot(x1 - x0, z1 - z0), t = atan2(x1 - x0, z0 - z1), c = cos(t), s = sin(t), n = 36, at = (i, u, h) => { const k = i / n; return [x0 + (x1 - x0) * k + c * u, h, z0 + (z1 - z0) * k + s * u] }, tan = 0xb08a64
    w.quad('asphalt', at(0, -3, 0.72), at(n, -3, 0.72), at(n, 3, 0.72), at(0, 3, 0.72), { colour: 0xb0aca4, u1: l, v1: 6, snow: 90 })
    for (const u of [-3, 3]) w.quad('cast', at(0, u, 0), at(n, u, 0), at(n, u, 0.72), at(0, u, 0.72), { colour: 0xb4ac9c, low: 0.6 })
    for (let i = 0; i <= n; i += 1) for (const u of [-1.9, 1.9]) if (i % 2 === 0) w.rod('plain', at(i, u, 0.72), at(i, u, 5), 0.13, { sides: 6, colour: tan })
    for (const u of [-3.1, 3.1]) w.quad('lattice', at(0, u, 5.9), at(0, u, 4.9), at(n, u, 4.9), at(n, u, 5.9), { u0: 0, u1: 1, v1: l / 1.5, colour: 0xd8ac80 })
    for (let i = 0; i < n; i++) if (i % 2 === 0) w.rod('plain', at(i, -3.1, 5.9), at(i, 3.1, 5.9), 0.06, { sides: 4, colour: tan }).rod('plain', at(i, -3.1, 5.9), at(i, 0, 6.9), 0.05, { sides: 4, colour: tan }).rod('plain', at(i, 3.1, 5.9), at(i, 0, 6.9), 0.05, { sides: 4, colour: tan })
    for (const k of [-1, 1]) w.quad('tin', at(0, 3.4 * k, 5.95), at(n, 3.4 * k, 5.95), at(n, 0, 7), at(0, 0, 7), { colour: 0x6b5c50, snow: 220, ao: 0.9 })
  }
}
