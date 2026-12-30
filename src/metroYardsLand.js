// The lie of the land beside the open metro line: where its walls stand, how high the
// ground is, and what the map says about houses, rails and trees. No pictures here.
import { routes } from './metroLine.js'
import { railAt, sideAt, single } from './metroCourse.js'
import map from './metroYards.json' with { type: 'json' }

const { abs, atan2, cos, exp, floor, hypot, max, min, sin } = Math
export const yardCredit = map.credit

// The two open stretches, in metres of their route.
export const paths = [
  { id: 0, route: routes.main, from: 5261, to: 8874 },
  // A little further than the line itself: to the wall behind the last buffer.
  { id: 1, route: routes.shuttle, from: 9936, to: 11411 },
]
const home = (i, k = 0) => paths[k].route.stops.find((q) => q.i === i).s
export const david = home(5), gortsaranain = home(6), charbakh = home(9, 1)

// A frame across the line: x, y (top of the rails), z, and the direction to the right of a
// train that runs away from Barekamutyun.
export function frame(path, s, off = 0) {
  const { way } = path.route, q = way.at(max(0, min(way.length, s))), c = cos(q.yaw), n = sin(q.yaw)
  // Beyond its last point the way goes on straight.
  const more = s > way.length ? s - way.length : 0
  return { s, x: q.x + n * more + c * off, y: railAt(path.route, s), z: q.z - c * more + n * off, cos: c, sin: n, yaw: q.yaw, side: sideAt(path.route, s) }
}
export const alone = (path, s) => path.id === 1 && s > single - 60

// The yard in front of Charbakh belongs to the station: its trees, houses and ground too.
let yard = null
export function inYard(x, z) {
  yard ??= frame(paths[1], charbakh)
  const u = (x - yard.x) * yard.cos + (z - yard.z) * yard.sin, v = -((x - yard.x) * yard.sin - (z - yard.z) * yard.cos)
  return u > 6 && u < 50 && v > -62 && v < 46
}

// ------------------------------------------------------------------ what stands beside it
// cut: concrete walls hold the ground back. ramp: such walls hold the line up. slab: the
// fence of ribbed slabs. bank: a slab fence on a bank of earth. box: the short tunnel.
// slope: grass goes up to the street. stone: grey stone walls of Gortsaranain.
const zones = [
  [
    [5439, 'cut'], [5626, 'ramp'], [5660, 'bridge'], [5895, 'ramp'], [6200, 'slab'], [6319, 'cut'], [6396, 'box'], [6503, 'cut'],
    [6722, 'david'], [7300, 'slab'], [7625, 'bank'], [7643, 'bridge'], [8296, 'bank'], [8497, 'stone'], [8539, 'arch'], [8716, 'bank'], [1e5, 'cut'],
  ],
  [[10050, 'cut'], [10326, 'slope'], [11286, 'slab'], [1e5, 'charbakh']],
]
export const zone = (path, s) => zones[path.id].find((q) => s < q[0])[1]
export const zoneEnds = (path) => zones[path.id].map((q) => q[0])
const smooth = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const wave = (s, k) => sin(s * 0.013 + k) * 0.5 + sin(s * 0.031 + k * 2.3) * 0.3 + sin(s * 0.0071 + k * 5.1) * 0.6
// From the middle of a track to the face of the wall beside it. side: 1 right, -1 left.
export function wallAt(path, s, side) {
  if (path.id === 1) {
    // Charbakh: the wall opposite the platform, and a wide place in front of the depot.
    const free = 3.4 + 0.5 * wave(s, side) + (side < 0 ? 1.2 : 0.4), narrow = 2.5
    const w = narrow + (free - narrow) * smooth(10040, 10120, s)
    return side < 0 ? w + (5.6 - w) * smooth(11220, 11286, s) : w + (8.5 - w) * smooth(11150, 11260, s)
  }
  const wide = side < 0 ? 4.3 + 0.7 * wave(s, 1) : 3.3 + 0.5 * wave(s, 2)
  const w = 2.32 + (wide - 2.32) * smooth(6790, 6880, s) * (1 - smooth(8190, 8290, s))
  return w + (3 - 2.32) * smooth(8560, 8620, s) * (1 - smooth(8690, 8720, s))
}
// How high the ground of the city lies: flat, but the sidings pass over the short tunnel.
let hill = null
export function land(x, z) {
  hill ??= frame(paths[0], 6357)
  const u = (x - hill.x) * hill.cos + (z - hill.z) * hill.sin, v = (x - hill.x) * hill.sin - (z - hill.z) * hill.cos
  return 0.98 * (1 - smooth(37, 72, abs(v))) * (1 - smooth(38, 95, abs(u)))
}

// ------------------------------------------------------------------ the map
const open = (list) => {
  const out = [[list[0] / 10, list[1] / 10]]
  for (let i = 2, x = list[0], z = list[1]; i < list.length; i += 2) out.push([(x += list[i]) / 10, (z += list[i + 1]) / 10])
  return out
}
const numbers = (text, wide) => {
  const bytes = Uint8Array.from(atob(text), (c) => c.charCodeAt(0)), all = new Int16Array(bytes.buffer), out = []
  for (let i = 0; i < all.length; i += wide) out.push(all.subarray(i, i + wide))
  return out
}
export const chunk = 80
// Everything is put to the stretch of the line it is nearest to.
let near = null
export function beside() {
  if (near) return near
  const points = []
  near = new Map()
  for (const path of paths) for (let s = path.from + chunk / 2; s < path.to + chunk; s += chunk) {
    const c = frame(path, min(s, path.to))
    for (const d of [-26, 0, 26]) { const q = frame(path, min(s + d, path.to)); points.push({ x: q.x, z: q.z, key: path.id + ':' + floor((s - path.from) / chunk) }) }
    near.set(path.id + ':' + floor((s - path.from) / chunk), { path, x: c.x, z: c.z, houses: [], trees: [], rails: [] })
  }
  const at = (x, z) => {
    let best = Infinity, key = null
    for (const p of points) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < best) [best, key] = [d, p.key] }
    return [near.get(key), Math.sqrt(best)]
  }
  for (const [id, sort, levels, ...list] of map.near) {
    const p = open(list), x = p.reduce((s, q) => s + q[0], 0) / p.length, z = p.reduce((s, q) => s + q[1], 0) / p.length
    if (!inYard(x, z)) at(x, z)[0].houses.push({ id, sort, levels, p, x, z })
  }
  for (const [x, z, h] of numbers(map.trees, 3)) {
    if (inYard(x, z)) continue
    const [q, d] = at(x, z)
    if (d < 175) q.trees.push({ x, z, h: h / 2, near: d < 62 })
    else farTrees.push([x, z, h / 2])
  }
  // Railway tracks are cut where one stretch ends and the next begins.
  for (const [list, own] of [[map.rails, false], [map.sidings, true]]) for (const [old, ...pts] of list) {
    const p = open(pts)
    let run = [p[0]], last = null
    for (let i = 0; i + 1 < p.length; i++) {
      const [a, b] = [p[i], p[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]), n = max(1, Math.ceil(l / 20))
      for (let k = 1; k <= n; k++) {
        const x = a[0] + ((b[0] - a[0]) * k) / n, z = a[1] + ((b[1] - a[1]) * k) / n, [q] = at((run.at(-1)[0] + x) / 2, (run.at(-1)[1] + z) / 2)
        if (last && q !== last) {
          last.rails.push({ p: run, old, own })
          run = [run.at(-1)]
        }
        last = q
        run.push([x, z])
      }
    }
    if (run.length > 1) last.rails.push({ p: run, old, own })
  }
  return near
}
const farTrees = []
// The city further away, in squares.
export const square = 480
export function around() {
  beside()
  const out = new Map(), at = (x, z) => {
    const i = floor(x / square), j = floor(z / square), key = i + ',' + j
    return out.get(key) ?? out.set(key, { x: (i + 0.5) * square, z: (j + 0.5) * square, houses: [], trees: [], roads: [] }).get(key)
  }
  for (const [x, z, w, d, turn, levels, sort] of numbers(map.far, 7)) if (!inYard(x, z)) at(x, z).houses.push({ x, z, w: w / 2, d: d / 2, yaw: (turn * Math.PI) / 180, levels, sort })
  for (const t of farTrees) at(t[0], t[1]).trees.push(t)
  for (const [wide, bridge, ...list] of map.roads) {
    if (bridge) continue
    const p = open(list)
    // At a bend both pieces are cut along the line between them.
    const way = p.map((a, i) => { const b = p[min(p.length - 1, i + 1)], c = p[max(0, i - 1)], one = (u, v) => { const l = hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l] }, m = i ? one(c, a) : one(a, b), n = i < p.length - 1 ? one(a, b) : m, x = m[0] + n[0], z = m[1] + n[1], k = max(0.7, (x * x + z * z) / 2); return [x / k, z / k] })
    for (let i = 0; i + 1 < p.length; i++) if (![0, 0.25, 0.5, 0.75, 1].some((t) => inYard(p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t))) at((p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2).roads.push([wide, ...p[i], ...p[i + 1], ...way[i], ...way[i + 1]])
  }
  return out
}
export const wires = () => map.wires.map(open)
// Metres from a place to the middle of the open line, good to a few metres.
let marks = null
export function away(x, z) {
  marks ??= paths.flatMap((path) => { const out = []; for (let s = path.from; s <= path.to; s += 16) { const q = frame(path, s); out.push([q.x, q.z]) } return out })
  let best = Infinity
  for (const m of marks) best = min(best, (m[0] - x) ** 2 + (m[1] - z) ** 2)
  return Math.sqrt(best)
}
// The same to the centimetre: from the nearest mark to the lines on both sides of it.
export function offLine(x, z) {
  away(x, z)
  let best = Infinity, k = 0
  marks.forEach((m, i) => { const d = (m[0] - x) ** 2 + (m[1] - z) ** 2; if (d < best) [best, k] = [d, i] })
  best = Math.sqrt(best)
  for (const i of [k - 1, k]) {
    const a = marks[i], b = marks[i + 1]
    if (!a || !b) continue
    const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz, t = max(0, min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l))
    // Not from the end of one path to the start of the other.
    if (l < 900) best = min(best, hypot(a[0] + dx * t - x, a[1] + dz * t - z))
  }
  return best
}
// Which stretch a place belongs to.
export function keyAt(x, z) {
  let best = Infinity, key = null
  for (const [k, q] of beside()) { const d = (q.x - x) ** 2 + (q.z - z) ** 2; if (d < best) [best, key] = [d, k] }
  return key
}
// The tracks of the railway next door, whole. old: nobody drives there any more.
export const railway = () => map.rails.map(([old, ...p]) => ({ old, p: open(p) }))
