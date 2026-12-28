import { ShapeUtils, Vector2 } from 'three'
import { angle, centre, cityPoint } from './republicPlan.js'
import { avenueAngle, avenuePoint } from './northPlan.js'
import { stage } from './matenadaranPlan.js'
import { steps as museumStairs } from './sightcentreSteps.js'

const PI = Math.PI
// Where the stone floors of the great squares lie, in metres. No browser code:
// the tests and the picture tools read the same shapes. The kinds are drawn in
// sightcentrePaving.js.
export const kinds = {
  terrace: 1, carpet: 2, slabs: 3, avenue: 4, forum: 5,
  basalt: 6, rose: 7, white: 8, yellow: 9, soil: 10, cinema: 11,
}

// A floor collects flat pieces and kerbs in the frame of one square.
export function floor(origin, turn, height = 0) {
  const c = Math.cos(turn), s = Math.sin(turn)
  const out = { origin, position: [], normal: [], lay: [], index: [] }
  const put = (x, y, z, nx, ny, nz, u, v, kind, seed) => {
    out.position.push(c * x - s * z, y + height, s * x + c * z)
    out.normal.push(c * nx - s * nz, ny, s * nx + c * nz)
    out.lay.push(u, v, kind, seed)
    return out.position.length / 3 - 1
  }
  const same = (x, z) => [x, z]
  out.plate = (pts, kind, { seed = 0, y = 0.004, lay = same, holes = [] } = {}) => {
    const rings = [pts, ...holes].map((ring) => ring.map(([x, z]) => new Vector2(x, z)))
    if (ShapeUtils.isClockWise(rings[0])) rings[0].reverse()
    for (const hole of rings.slice(1)) if (!ShapeUtils.isClockWise(hole)) hole.reverse()
    const first = out.position.length / 3
    for (const ring of rings) for (const p of ring) put(p.x, y, p.y, 0, 1, 0, ...lay(p.x, p.y), kind, seed)
    // Seen from above, with z to the south, the turning sense is the other way round.
    for (const [a, b, d] of ShapeUtils.triangulateShape(rings[0], rings.slice(1))) out.index.push(first + a, first + d, first + b)
    return out
  }
  // Stone drawn along a line. The profile is a list of [distance to the left of
  // the way, height]; every stretch keeps its own flat light, so corners stay sharp.
  out.sweep = (pts, profile, { closed = false, kind = kinds.basalt, seed = 0.2, high = () => 1, last = null } = {}) => {
    const n = pts.length, count = closed ? n : n - 1
    const way = Array.from({ length: count }, (_, i) => {
      const a = pts[i], b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      return { u: (b[1] - a[1]) / l, v: -(b[0] - a[0]) / l, l }
    })
    const corner = (i) => {
      const a = way[closed ? (i + count - 1) % count : Math.max(0, i - 1)], b = way[closed ? i % count : Math.min(count - 1, i)]
      const q = Math.max(0.35, 1 + a.u * b.u + a.v * b.v)
      return [(a.u + b.u) / q, (a.v + b.v) / q]
    }
    let run = 0
    for (let i = 0; i < count; i++) {
      const { u, v, l } = way[i], ends = [[pts[i], corner(i), run], [pts[(i + 1) % n], corner(i + 1), run + l]]
      let w = 0
      for (let k = 1; k < profile.length; k++) {
        const [d0, h0] = profile[k - 1], [d1, h1] = profile[k], span = Math.hypot(d1 - d0, h1 - h0)
        if (span < 1e-6) continue
        const nd = -(h1 - h0) / span, ny = (d1 - d0) / span
        const end = last && k === profile.length - 1 ? last : null
        const [a, b, c1, d] = ends.flatMap(([p, m, at]) => [[d0, h0, w], [d1, h1, w + span]].map(([e, h, across]) => {
          const x = p[0] + m[0] * e, z = p[1] + m[1] * e
          return end
            ? put(x, h * high(p), z, u * nd, ny, v * nd, ...(end.lay || same)(x, z), end.kind, end.seed || 0)
            : put(x, h * high(p), z, u * nd, ny, v * nd, at, across, kind, seed)
        }))
        out.index.push(a, c1, b, b, c1, d)
        w += span
      }
      run += l
    }
    return out
  }
  // Kerb stones, the road on the right hand side of the way. As high as those of
  // the streets; a gentle ramp leads down behind the stone.
  out.kerb = (pts, { closed, high, ramp = 0.6, seed = 0.35, back = null, top = 0.12, wide = 0.18 } = {}) =>
    out.sweep(pts, [[0, 0], [0, top], [wide, top], [wide + ramp, 0.008]], { closed, high, seed, last: back })
  // A block of stone or a slab, turned by "way".
  out.block = (x, y, z, w, h, l, { kind = kinds.basalt, seed = 0.2, way = 0, taper = 0 } = {}) => {
    const cw = Math.cos(way), sw = Math.sin(way)
    const at = (a, b, k) => [x + cw * a * k - sw * b * k, z + sw * a * k + cw * b * k]
    const face = (corners, nx, ny, nz) => {
      const o = corners.map(([px, py, pz], i) => put(px, py, pz, cw * nx - sw * nz, ny, sw * nx + cw * nz, [0, 1, 1, 0][i] * (nx ? l : w), [0, 0, 1, 1][i] * (ny ? l : h), kind, seed))
      out.index.push(o[0], o[2], o[1], o[0], o[3], o[2])
    }
    const lo = (a, b) => { const [px, pz] = at(a * w / 2, b * l / 2, 1); return [px, y, pz] }
    const hi = (a, b) => { const [px, pz] = at(a * w / 2, b * l / 2, 1 - taper); return [px, y + h, pz] }
    face([hi(-1, -1), hi(1, -1), hi(1, 1), hi(-1, 1)], 0, 1, 0)
    face([lo(1, 1), lo(-1, 1), hi(-1, 1), hi(1, 1)], 0, 0, 1)
    face([lo(-1, -1), lo(1, -1), hi(1, -1), hi(-1, -1)], 0, 0, -1)
    face([lo(1, -1), lo(1, 1), hi(1, 1), hi(1, -1)], 1, 0, 0)
    face([lo(-1, 1), lo(-1, -1), hi(-1, -1), hi(-1, 1)], -1, 0, 0)
    return out
  }
  // Around an upright axis: [radius, height] from the ground up.
  out.turned = (x, z, profile, { sides = 32, turn = 0, ...rest } = {}) => {
    const ring = Array.from({ length: sides }, (_, i) => [Math.cos(turn - (i * 2 * PI) / sides), Math.sin(turn - (i * 2 * PI) / sides)])
    const r0 = profile[0][0]
    // The way runs against the clock seen from above, so the inside lies to its left.
    return out.sweep(ring.map(([a, b]) => [x + a * r0, z + b * r0]), profile.map(([r, y]) => [(r0 - r) * Math.cos(PI / sides), y]), { closed: true, ...rest })
  }
  return out
}
const steps = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n))
const arc = (x, z, r, from, to, n = 8) => steps(n, (t) => [x + r * Math.cos(from + (to - from) * t), z + r * Math.sin(from + (to - from) * t)])

// Republic Square, in the frame of republicPlan.js.
// The terrace reaches from the oval road to the steps of the museum and from
// the kerb of Abovyan Street to the kerb of Nalbandyan Street.
const west = [[-49.9, -60], [-51.4, -69], [-52.3, -75], [-53.2, -93], [-54.1, -111], [-55, -129], [-55.6, -141]]
const east = [[58.3, -141], [56.6, -129], [54.1, -111], [51.5, -93], [49, -75], [47.9, -67], [47, -60]]
export const terrace = [
  ...arc(37.4, -59.1, 9.5, PI / 2, 0, 8),
  ...[...east].reverse(),
  ...[...west].reverse(),
  ...arc(-40.4, -59.1, 9.5, PI, PI / 2, 8),
].filter((p, i, all) => !i || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 0.3)
const slant = [Math.cos(0.038), Math.sin(0.038)]
export const terraceLay = (x, z) => {
  const u = x - 7, v = z + 92
  return [u * slant[0] - v * slant[1], u * slant[1] + v * slant[0]]
}
export const carpet = (grow = 0) => {
  const r = 13.15 + grow, a = 41
  const turn = ([x, z]) => [x * 0.99978 - z * 0.021, x * 0.021 + z * 0.99978]
  return [...arc(a, 0, r, PI / 2, -PI / 2, 20), ...arc(-a, 0, r, PI * 1.5, PI / 2, 20)].map(turn)
}
export const carpetLay = (x, z) => [x * 0.99978 + z * 0.021, z * 0.99978 - x * 0.021]

// Lawns with a flower bed in the middle, beside the basin. [x, z, width, depth]
// of the lawn; the bed keeps a strip of grass around it.
export const lawns = [
  { ring: [[-45.4, -128], [-35.4, -128], [-35.4, -90.5], [-45.4, -90.5]], bed: [-40.4, -109.3, 7.2, 34.6] },
  { ring: [[47.4, -128], [53.4, -128], [50, -90.5], [47.4, -90.5]], bed: null },
]
// Lines of the oval road: middles and radii of the lanes, zebras, arrows.
export const laneRings = [18.3, 22.2, 26.1, 30]
export const zebras = [
  [-55.5, -69, -0.072, 8.1], [59, -69, 0.076, 11.1], [-91, 9.4, -PI / 2, 20.2],
  [90, 11, PI / 2, 20.5], [-36.54, 67, 0.29, 10.9], [35.7, 61, 0.28, 7.7],
]
export const arrows = [
  [-72, 15, 0], [74, -1, PI], [-55, -52, PI / 2], [57, -52, PI / 2], [-33, 51, PI / 2], [37, 49, -PI * 0.43],
]
const turned = (x, z, a, pts) => pts.map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), z + u * Math.sin(a) + v * Math.cos(a)])
const bar = (w, h, x = 0, z = 0) => [[x - w / 2, z - h / 2], [x + w / 2, z - h / 2], [x + w / 2, z + h / 2], [x - w / 2, z + h / 2]]

// Paint on the asphalt, sharp at any distance.
export function squareLines(out) {
  const mark = (pts, kind = kinds.white, seed = 0.8) => out.plate(pts, kind, { seed, y: 0.012 })
  for (const r of laneRings) {
    const half = PI * r, round = 160 + 2 * half
    const at = (s) => {
      s = ((s % round) + round) % round
      if (s < 80) return [-40 + s, -r]
      if (s < 80 + half) return [40 + r * Math.sin((s - 80) / r), -r * Math.cos((s - 80) / r)]
      if (s < 160 + half) return [120 + half - s, r]
      const a = (s - 160 - half) / r
      return [-40 - r * Math.sin(a), r * Math.cos(a)]
    }
    const n = Math.round(round / 7.53)
    for (let i = 0; i < n; i++) {
      const from = (i * round) / n
      for (let k = 0; k < 2; k++) {
        const a = at(from + k * 1.675), b = at(from + (k + 1) * 1.675)
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (-(b[1] - a[1]) / l) * 0.07, v = ((b[0] - a[0]) / l) * 0.07
        mark([[a[0] + u, a[1] + v], [b[0] + u, b[1] + v], [b[0] - u, b[1] - v], [a[0] - u, a[1] - v]])
      }
    }
  }
  // Parking bays along both long sides of the oval.
  for (const [z, most] of [[-37, 12], [37, 9]]) for (let i = -most; i <= most; i++) mark(bar(0.1, 4.95, i * 2.74, z))
  for (const [x, z, a, wide] of zebras) {
    for (let k = -wide / 2 + 0.4, i = 0; k <= wide / 2; k += 1.02, i++) mark(turned(x, z, a, bar(0.5, 4.4, k, 0)), i % 2 ? kinds.yellow : kinds.white, 0.6)
    mark(turned(x, z, a, bar(wide, 0.34, 0, -4.3)))
  }
  for (const [x, z, a] of arrows) {
    mark(turned(x, z, a, bar(2.9, 0.3, -0.85, 0)))
    mark(turned(x, z, a, [[0.6, -0.7], [2.38, 0], [0.6, 0.7]]))
  }
  return out
}
// The kerb of the terrace has a dip where people cross the street.
const dip = ([x, z]) => (Math.abs(z + 69) < 3.4 && Math.abs(x) > 40 ? 0.16 : 1)
export function terraceKerb() {
  const ring = terrace.map((p) => p)
  const from = ring.findIndex(([x, z]) => x < 0 && z > -93.5)
  const line = [...ring.slice(from), ...ring.slice(0, ring.findIndex(([x, z]) => x > 0 && z < -92))]
  // More corners near the dips, so that they stay short.
  return line.flatMap((p, i) => {
    const q = line[i + 1]
    if (!q) return [p]
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2.4))
    return Array.from({ length: n }, (_, k) => [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n])
  })
}
// "pool" is the outline of the water in the frame of the square.
export const bowl = { x: 9.5, z: -118.56 }
export function squareFloor(pool) {
  const out = floor(centre, angle)
  out.plate(terrace, kinds.terrace, { lay: terraceLay, holes: [pool, ...lawns.map((l) => l.ring)] })
  out.plate(carpet(), kinds.carpet, { lay: carpetLay })
  out.kerb(terraceKerb(), { high: dip, back: { kind: kinds.terrace, lay: terraceLay } })
  for (const { ring, bed } of lawns) {
    // Seen from above the ring runs with the clock, the lawn on its right.
    out.sweep([...ring].reverse(), [[-0.02, 0], [-0.02, 0.1], [0.14, 0.1], [0.14, 0]], { closed: true, seed: 0.5 })
    if (bed) out.plate(bar(bed[2], bed[3], bed[0], bed[1]), kinds.soil, { y: 0.03 })
  }
  squareLines(out)
  poolStone(out, pool)
  museumSteps(out)
  return out
}
// Eight steps of basalt lead up to the walk behind the arches of the museum. They
// belong to the floor, which throws no shadow: a step is lower than a dot of the
// shadow map, and its edges would show as the teeth of a saw.
function museumSteps(out) {
  const { x, z, way, first, run, rise, count, wide } = museumStairs
  for (let j = 0; j < count; j++) {
    const d = first + (j + 0.5) * run + 0.05
    out.block(x - Math.sin(way) * d, 0, z + Math.cos(way) * d, wide + j * 0.12, rise * (count - j), run + 0.1, { seed: 0.36 + 0.05 * (j % 2), way })
  }
}
// The edge of the basin: black basalt, rolled like a cushion, with heavy cubes
// at the corners. People walk over it as basin.js says, so its height is fixed.
function poolStone(out, pool) {
  let area = 0
  pool.forEach(([x, z], i) => { const [a, b] = pool[(i + 1) % pool.length]; area += x * b - a * z })
  // The water has to lie on the right hand of the way.
  const ring = area > 0 ? pool : [...pool].reverse()
  const roll = [[-0.3, 0.1], [-0.3, 0.42], [-0.22, 0.47], [-0.06, 0.49], [0.14, 0.475], [0.27, 0.42], [0.33, 0.35], [0.31, 0.28], [0.2, 0.25], [0.2, 0.13], [0.3, 0.1], [0.3, 0]]
  out.sweep(ring, roll, { closed: true, seed: 0.02 })
  ring.forEach((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length], b = ring[(i + 1) % ring.length]
    const l = Math.hypot(p[0] - a[0], p[1] - a[1]), m = Math.hypot(b[0] - p[0], b[1] - p[1])
    const turn = Math.abs(((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) / (l * m))
    if (turn < 0.5 || Math.hypot(p[0] - bowl.x, p[1] - bowl.z) < 9 || l < 2 || m < 2) return
    out.block(p[0], 0, p[1], 1.5, 0.56, 1.5, { seed: 0.06, way: Math.atan2(b[1] - p[1], b[0] - p[0]) })
  })
  // The upper bowl before the steps of the museum, and the eight sided foot of the great jet.
  const at = [bowl.x, bowl.z]
  out.turned(...at, [[7.05, 0], [7.05, 0.2], [6.6, 0.2], [6.6, 0.4], [6.2, 0.4], [6.12, 0.58], [6, 0.66], [5.78, 0.69], [5.6, 0.66], [5.52, 0.5]], { sides: 48, seed: 0.03 })
  out.turned(...at, [[1.9, 0.5], [1.9, 0.82], [1.72, 0.9], [1.5, 0.98], [1.5, 1.1], [1.76, 1.16], [1.76, 1.3], [1.5, 1.34], [1.1, 1.34], [1.05, 1.2]], { sides: 8, turn: PI / 8, seed: 0.04 })
  for (const side of [-1, 1])
    out.turned(bowl.x + side * 5.3, bowl.z + 3.9, [[1, 0], [1, 0.72], [0.82, 0.8], [0.82, 0.92], [0.94, 0.98], [0.94, 1.06], [0, 1.06]], { sides: 8, turn: PI / 8, seed: 0.05 })
}

// ---- Northern Avenue and Freedom Square, in the frame of northPlan.js ------
// Streets cross the avenue at a slant. [v on the axis, slope] of the edges of
// the asphalt: the avenue lies between them in three pieces.
export const avenueEdges = [
  [[92.4, 0.8], [215.2, -1.26]],
  [[228.1, -1.26], [401.8, 0.775]],
  [[411.9, 0.77], [554.9, -1.29]],
]
const half = 13.8
export const avenuePieces = avenueEdges.map(([a, b]) => [
  [-half, a[0] - a[1] * half], [half, a[0] + a[1] * half], [half, b[0] + b[1] * half], [-half, b[0] - b[1] * half],
])
// The paved field before the Opera as the map has it, and the walk to Tumanyan Street.
export const forum = [
  [-59.1, -47.8], [-57.3, -39.5], [-52.9, -28.9], [-48.6, -21.6], [-44.5, -16.7], [-40.3, -12.5], [-33.3, -7.2], [-25.1, -2],
  [-16.2, 1.9], [-10.8, 3.2], [-10.8, 66.3], [16.4, 88], [16.4, 2.1], [20.8, 0.9], [30.1, -2.9], [39.2, -8.6], [47.2, -15.6], [53, -23.7], [57.3, -33.5],
  [59.7, -42.4], [60.4, -47.9], [60.7, -51.4], [60.2, -61.9], [58.2, -71.8], [55.2, -80.9], [54.1, -83.4], [51.3, -85.3],
  [34.1, -85.1], [32, -79], [28.6, -72.8], [26, -69.2], [20.7, -64], [15.1, -60.5], [8.9, -58.2], [4.7, -57.3], [-2.9, -56.9],
  [-6.2, -57.2], [-11.9, -58.7], [-18.9, -62.4], [-24.2, -66.4], [-31.3, -75], [-34.6, -80.9], [-35.7, -84.8], [-51.4, -84.5],
  [-56.1, -71.6], [-58.5, -61.1],
]
export function avenueFloor(crossings) {
  const zero = avenuePoint(0, 0), out = floor(zero, avenueAngle)
  for (const piece of avenuePieces) {
    out.plate(piece, kinds.avenue)
    // A low border of dark stone where the asphalt begins.
    for (const k of [0, 2]) out.sweep([piece[k], piece[k + 1]], [[0, 0], [0, 0.035], [0.3, 0.035], [0.42, 0.006]], { seed: 0.4 })
  }
  out.plate(forum, kinds.forum)
  for (const { v, a, width } of crossings) {
    for (let j = -width / 2 + 0.48, i = 0; j < width / 2; j += 0.93, i++) out.plate(turned(0, v, a, bar(8.4, 0.46, 0, j)), i % 2 ? kinds.yellow : kinds.white, { seed: 0.6, y: 0.012 })
  }
  return out
}

// ---- Around the monuments, each in the frame of its own site ---------------
const home = { x: 0, z: 0 }
const box4 = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]
// Alexander Tamanyan: grey slabs from kerb to kerb, a dark band around them.
export function forecourt() {
  const out = floor(home, 0)
  out.plate(box4(-16, 16, -6.4, 20), kinds.slabs, { seed: 0.42, y: 0.03 })
  const line = [[-16, -6.4], [-16, 20], [16, 20], [16, -6.4]]
  out.sweep(line, [[-0.42, 0.034], [0, 0.034]], { seed: 0.3 })
  for (const x of [-10.4, 13.6]) out.plate(box4(x - 0.21, x + 0.21, -6, 19.6), kinds.basalt, { y: 0.052, seed: 0.3 })
  return out
}
// Aram Khachaturian looks north over a half round court into the park.
export const court = { x: 0, z: 2.2, r: 15.6 }
export const courtBeds = [-1, 1].flatMap((s) => [
  [s * 6.7, 9.4, 2.2, 7.2],
])
// Young limes and spruces close the view to the avenue on both sides: x, z, height, kind. None
// on the asphalt: Mashtots and Sayat-Nova Avenue pass close behind the last ones.
export const courtLimes = [
  [-17.5, 6, 7.5, 0], [17.8, 7, 8, 1], [-15.4, 14.6, 7, 1], [15.2, 15.2, 7.4, 0], [-9, 20.4, 6.6, 0], [9.4, 20.8, 7, 1],
  [-24, 11, 9, 0], [23.9, 12, 8.6, 0], [-19, 17.7, 8.4, 1], [18, 19.4, 9, 0], [-28, 2, 8, 1], [28.4, 3, 8.4, 1],
]
export function philharmonicCourt() {
  const out = floor(home, 0), { x, z, r } = court
  const ring = [[-r, z - 5.6], ...arc(x, z, r, PI, 0, 22), [r, z - 5.6]]
  out.plate(ring, kinds.forum, { y: 0.03, lay: (a, b) => [a, b - z] })
  out.plate(box4(-2.3, 2.3, z + r - 0.3, z + r + 13), kinds.slabs, { y: 0.026, seed: 0.45 })
  // A low rim of dark stone holds the lawn back, open where the walks arrive.
  const rim = arc(x, z, r, PI, 0, 44)
  const gap = ([a, b]) => Math.abs(a) < 2.6 || (Math.abs(a) > 9.2 && Math.abs(a) < 13.4)
  let run = []
  for (const p of [...rim, null]) {
    if (p && !gap(p)) run.push(p)
    else {
      if (run.length > 1) out.sweep(run, [[-0.12, 0], [-0.12, 0.16], [0.12, 0.16], [0.12, 0]], { seed: 0.25 })
      run = []
    }
  }
  for (const [u, v, w, d] of courtBeds) {
    out.plate(box4(u - w / 2, u + w / 2, v - d / 2, v + d / 2), kinds.soil, { y: 0.12 })
    out.sweep(box4(u - w / 2, u + w / 2, v - d / 2, v + d / 2).reverse(), [[-0.16, 0], [-0.16, 0.24], [0.02, 0.24], [0.02, 0.1]], { closed: true, seed: 0.2 })
  }
  return out
}
// The level court below the wall of the Matenadaran: grey slabs with a dark
// band swinging around the stage, as the photo of 2026 shows it.
export const courtLawn = [[4.3, 14.08], [4.3, 15.25], [6.85, 17.1], [7.7, 16.9], [8.55, 16.05], [9.2, 15], [9.55, 14.08]]
export function matenadaranFloor(y) {
  const out = floor(home, 0), { half, front, rise } = stage
  out.plate(box4(-17.3, 17.3, 14.03, 28.9), kinds.slabs, { y: y + 0.006, seed: 0.22 })
  const band = [[-9.6, 18.6], ...arc(0, 18.6, 9.6, PI, 0, 28), [9.6, 18.6]].slice(1, -1)
  out.sweep(band, [[-0.2, y + 0.028], [0.2, y + 0.028]], { seed: 0.12 })
  out.plate(box4(-17.2, 17.2, 28.35, 28.75), kinds.basalt, { y: y + 0.028, seed: 0.12 })
  out.block(0, y, (14.03 + front) / 2, half * 2, rise, front - 14.03, { kind: kinds.slabs, seed: 0.62 })
  // A pale kerb bends from the corners of the stage back to the wall.
  const bend = [[7.2, 18.9], [7.75, 18.4], [8.45, 17.5], [9.05, 16.4], [9.45, 15.2], [9.62, 14.1]]
  for (const s of [-1, 1]) {
    const line = bend.map(([a, b]) => [s * a, b])
    out.sweep(s > 0 ? line : [...line].reverse(), [[-0.16, y], [-0.16, y + 0.4], [0.16, y + 0.4], [0.16, y]], { kind: kinds.slabs, seed: 0.95 })
    // Dark border of the lawn on the stage.
    const edge = [[4.3, 14.08], [4.3, 15.25], [6.85, 17.1]].map(([a, b]) => [s * a, b])
    out.sweep(s > 0 ? edge : [...edge].reverse(), [[-0.09, y], [-0.09, y + 0.4], [0.09, y + 0.4], [0.09, y]], { seed: 0.25 })
  }
  return out
}

// ---- Charles Aznavour Square before the Moscow cinema ----------------------
// From the footway of Abovyan Street to the walls of the cinema and the hotel.
export const cinemaGround = [
  [-5832, 3336], [-5883, 3392], [-5884, 3402.3], [-5876.9, 3403], [-5863.7, 3406.8], [-5855.1, 3406.8], [-5847.9, 3403.1], [-5839.5, 3398],
  [-5821.2, 3379.2], [-5813.8, 3370.8], [-5811.1, 3363.2], [-5811, 3353.6], [-5815.2, 3342.6], [-5824.3, 3333.3], [-5829.4, 3333.2],
]
export function cinemaFloor() {
  const origin = { x: -5819.12, z: 3351.59 }, turn = 0.725, c = Math.cos(turn), s = Math.sin(turn)
  const out = floor(origin, turn)
  const local = cinemaGround.map(([x, z]) => [(x - origin.x) * c + (z - origin.z) * s, (z - origin.z) * c - (x - origin.x) * s])
  // The name stones lie in the middle of the squares of the net.
  return out.plate(local, kinds.cinema, { lay: (x, z) => [x + 2.897 / 2, z + 2.897 / 2] })
}

// Swan Lake: a grey coping one can sit on, and a walk of slabs along the water.
const walkWidth = 3.3
export function lakeFloor(lake, at) {
  let pts = lake.map((p) => [p.x - at.x, p.z - at.z]).filter((p, i, all) => { const q = all[(i + 1) % all.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.07 })
  let area = 0
  pts.forEach(([x, z], i) => { const [a, b] = pts[(i + 1) % pts.length]; area += x * b - a * z })
  // The water lies on the right hand of the way.
  if (area < 0) pts = pts.reverse()
  const out = floor(at, 0), n = pts.length
  out.sweep(pts, [[-0.3, 0], [-0.3, 0.2], [-0.26, 0.235], [0.26, 0.235], [0.3, 0.2], [0.3, 0.004]], { closed: true, seed: 0.42 })
  const away = ([x, z]) => Math.min(...pts.map(([a, b], i) => {
    const [c, d] = pts[(i + 1) % n], t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)))
    return Math.hypot(x - a - t * (c - a), z - b - t * (d - b))
  }))
  // The far edge keeps the same distance everywhere; in the bays of the shore
  // the points that would cross over are left out.
  const edge = pts.flatMap(([a, b], i) => {
    const [c, d] = pts[(i + 1) % n], l = Math.hypot(c - a, d - b), u = ((d - b) / l) * walkWidth, v = (-(c - a) / l) * walkWidth
    return [0.02, 0.5, 0.98].map((t) => [a + (c - a) * t + u, b + (d - b) * t + v])
  }).filter((p) => away(p) > walkWidth - 0.03).filter((p, i, all) => { const q = all[(i + 1) % all.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.5 })
  out.plate(edge, kinds.slabs, { y: 0.012, seed: 0.3, holes: [pts] })
  out.sweep(edge, [[0, 0.014], [0, 0.05], [0.12, 0.05], [0.2, 0.004]], { closed: true, seed: 0.3 })
  return out
}

// Clipped trees stand in a row before each arcade of Republic Square, every six
// and a half metres, with a gap at the gateways and at the café of the hotel.
const arcades = [
  // Ministry and its lower wing towards the museum
  { line: [[-112.5, -3.2], [-109.8, -21.33], [-100.8, -38.59], [-86.5, -52.7], [-81.5, -55.6]], off: 8.6 },
  // One tree left of the bell tower, none before its gate.
  { line: [[-75, -62.4], [-75.1, -65]], off: 9.8 },
  { line: [[-71.4, -82], [-71, -120]], off: 6.4 },
  // Government House
  { line: [[116.5, -5.8], [113.21, -21.43], [104.55, -35.5], [91.1, -47.28], [84.5, -52.2]], off: 8.6 },
  { line: [[81.8, -80], [87.6, -128]], off: 7.8 },
  // Hotel, beside its café, and the post office
  { line: [[-107.2, 27.3], [-94, 44.7], [-86.5, 50.41]], off: 9 },
  { line: [[109.7, 31.1], [93.3, 52.4], [91.4, 53.6]], off: 8.6 },
  { line: [[82.5, 59], [67.84, 64.36], [51.5, 66.8]], off: 8.6 },
]
export function clippedRows(gap = 6.3) {
  const out = []
  for (const { line, off } of arcades) {
    let last = null
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
      for (let way = 0; way < l; way += 0.2) {
        const x = a[0] + u[0] * way, z = a[1] + u[1] * way, side = u[0] * z - u[1] * x > 0 ? -1 : 1
        const p = [x - u[1] * off * side, z + u[0] * off * side]
        // The houses are hollow curves: count the distance where the trees stand.
        if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < gap) continue
        out.push((last = p))
      }
    }
  }
  return out
}
