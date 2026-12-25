// Mashtots Avenue 40 and 42A, two houses with round corners, and the KFC pavilion 40/3
// between them.
//
// Measured in one picture from the pavement across the avenue (Wikimedia Commons,
// February 2023). It shows number 40 up to x 7.4 of its long wall, both round corners,
// the last 7 m of 42A along the avenue and its side to the lane. Everything marked
// "guess" carries that rhythm on. The real houses are about 18.7 m (40) and 19.8 m (42A)
// high, in the game both have 17.1 m, so heights are multiplied by 0.91 and 0.86.
// In the map the round corners are three short walls. For number 40 they are the upper
// wall, and the shops stand 1.75 m before it, as in the picture.
import { around, noise } from '../kit.js'

const h40 = 82550775
const h42 = 631060830
const pavilion = 223846608

export const takes = [
  [h40, 4, 5, 6, 7, 8, 9, 10],
  [h42, 0, 5, 6, 7, 8, 9],
  [pavilion, 0, 1, 3, 4, 5, 6, 7],
]
export const clear = [{ from: [-6196, 3006], to: [-6216, 3027.5], width: 9, keep: ['lamps'] }]

// The circles, see "Round walls" below. from and to are the bearings of their ends.
const corner40 = { middle: [-6227.59, 3059.54], start: -50.7, step: 4.55, from: -50.7, to: 40.4 }
const corner42 = { middle: [-6205.07, 3031.79], start: -138.06, step: 4.581, from: -138.06, to: -46.44 }

export const places = [
  { name: 'Mashtots 40, round corner', spot: corner40.middle, part: round40 },
  { name: 'Mashtots 40, rough stone', wall: [h40, 10], part: rough40 },
  { name: 'Mashtots 40, right half', wall: [h40, 10], part: right40 },
  { name: 'Mashtots 40, side to the yard', wall: [h40, 4], part: yard40 },
  { name: 'Mashtots 42A, round corner', spot: corner42.middle, part: round42 },
  { name: 'Mashtots 42A, avenue', wall: [h42, 5], part: avenue42 },
  { name: 'Mashtots 42A, lane', wall: [h42, 0], part: lane42 },
  { name: 'KFC', wall: [pavilion, 6], part: kfc },
  { name: 'pavement at 40', wall: [h40, 10], part: pavement40 },
  { name: 'pavement at 42A', wall: [h42, 5], part: pavement42 },
]
export function build(at, place, kit) {
  place.part(at, kit)
}

// ---- Round walls ----
// A round corner is a circle around "middle". A bearing is the direction from there
// outwards, 0 north, 90 east, so it falls from left to right as seen from the street.
// The circle is drawn in flat steps, and all walls and ledges use the same steps.
const rad = Math.PI / 180
const pair = [-1, 1]
function on(d, a, r) {
  const k = (a - d.start) / d.step,
    i = Math.floor(k + 1e-6),
    [p, q] = [i, i + 1].map((n) => (d.start + n * d.step) * rad)
  return [Math.sin(p) + (Math.sin(q) - Math.sin(p)) * (k - i), -Math.cos(p) + (Math.cos(p) - Math.cos(q)) * (k - i)].map((v) => v * r)
}
// The steps between two bearings as [left, right].
function steps(d, from, to) {
  const list = [from]
  for (let i = Math.floor((from - d.start) / d.step + 1e-6) + 1; d.start + i * d.step < to - 1e-6; i++) list.push(d.start + i * d.step)
  return [...list, to].slice(1).map((left, i) => [left, list[i]])
}
// One step. The light follows the circle, so that a few flat faces look round.
function bent(s, points, bearings, tone, o) {
  const { pen } = s.kit
  if (pen.dry) return
  s.quad(points, tone, o)
  const { normal, count } = pen.stone
  bearings.forEach((a, i) => normal.set([Math.sin(a * rad) * 127, 0, -Math.cos(a * rad) * 127], (count - 4 + i) * 4))
}
// A piece of round wall with openings. back: closes its two ends up to that radius.
function wall(s, d, { r, y, top, from = d.from, to = d.to, tone, kind = 'plaster', course = 0.4, level, holes = [], back }) {
  const o = { kind, course, level }
  for (const q of around({ l: from, r: to, lo: y, hi: top }, holes))
    for (const [a, b] of steps(d, q.l, q.r)) {
      const p = (c, v) => {
        const [x, z] = on(d, c, r)
        return [x, v, z]
      }
      const [u, w] = [-a * rad * r, -b * rad * r]
      bent(s, [p(a, q.lo), p(b, q.lo), p(b, q.hi), p(a, q.hi)], [a, b, b, a], tone, { ...o, uv: [[u, q.lo], [w, q.lo], [w, q.hi], [u, q.hi]] })
    }
  if (back === undefined) return
  for (const [a, near, far] of [[to, back, r], [from, r, back]]) end(s, d, a, near, far, y, top, tone, o)
}
// An upright face along a radius.
function end(s, d, a, left, right, y, top, tone, o) {
  const [[x, z], [u, w]] = [on(d, a, left), on(d, a, right)]
  s.quad([[x, y, z], [u, y, w], [u, top, w], [x, top, z]], tone, { ...o, uv: [[left, y], [right, y], [right, top], [left, top]] })
}
// A level ring between two radii. Seen from below: under = true
function ring(s, d, { r, back, y, from = d.from, to = d.to, tone, kind = 'paint', level, under = false }) {
  for (const [a, b] of steps(d, from, to)) {
    const flat = (under ? [[a, back], [b, back], [b, r], [a, r]] : [[a, r], [b, r], [b, back], [a, back]]).map(([c, q]) => on(d, c, q))
    s.quad(flat.map(([x, z]) => [x, y, z]), tone, { kind, level, uv: flat, shade: under ? 0.8 : 1 })
  }
}
// A ledge that runs round. top and under: how far back the level faces go.
function ledge(s, d, { r, y, h, top, under, ...o }) {
  wall(s, d, { kind: 'paint', ...o, r, y, top: y + h })
  if (top) ring(s, d, { ...o, r, back: top, y: y + h })
  if (under) ring(s, d, { ...o, r, back: under, y, under: true })
}
// The kit's windows, doors and signs are flat: a straight piece of wall across the
// opening carries them.
function flat(s, a, r, w) {
  const half = Math.asin(w / 2 / r)
  const p = (k) => [s.X + Math.sin(a * rad + k * half) * r, s.Z - Math.cos(a * rad + k * half) * r]
  return s.kit.line(p(1), p(-1), 17.1)
}
// A window. In the picture most panes are dark and mirror the sky, but the kit hangs
// curtains by chance. This looks for a seed that leaves the glass bare, with the sums of
// window() in kit.js and of the glass in materials.js. lit: a lamp is on there at night.
function bare(w, x, y, lit) {
  for (let i = 0; ; i++) {
    const n = noise(w.seed + x * 3.1 + y * 17.3 + i)
    if ((n * 3.7) % 1 > 0.87 && (!lit || (n * 17.3) % 1 > 0.55)) return i
  }
}
const pane = (w, { lit, ...o }) => w.window({ sill: null, seed: bare(w, o.x, o.y, lit), ...o })
// Draws openings as { a: bearing, w, y, h, part, ... } and returns their holes.
function openings(s, r, tone, list) {
  return list.map(({ a, part = 'window', full, ...o }) => {
    const f = flat(s, a, r, o.w),
      half = Math.asin(o.w / 2 / r) / rad,
      top = o.y + (full ?? o.h)
    f.stone({ tone, kind: 'plaster', bottom: o.y, top })
    if (part === 'window') pane(f, { x: o.w / 2, ...o })
    else f[part]({ x: o.w / 2, ...o })
    return { l: a - half, r: a + half, lo: o.y, hi: top }
  })
}
// A board before a round wall. Its middle would stand in the wall otherwise.
function board(s, a, r, o) {
  flat(s, a, r, o.w).sign({ x: o.w / 2, z: r - Math.sqrt(r * r - (o.w * o.w) / 4) + 0.03, ...o })
}
// A point before a wall, as kit.line wants it.
const spotAt = (w, x, z) => {
  const p = w.at(x, z)
  return [p.x, p.z]
}
const middles = (d, n) => Array.from({ length: n }, (_, i) => d.from + ((i + 0.5) * (d.to - d.from)) / n)
const joints = (d, n) => Array.from({ length: n + 1 }, (_, i) => d.from + (i * (d.to - d.from)) / n)

// ---- Number 40, the round corner ----
// Radius of the shops, the columns and the balcony, and of the wall above.
const outer = 9,
  inner = 7.25
const lilac = 0xa0959a, // plaster of the first floor
  pillar40 = 0x867b77, // the stone pillars between
  stone40 = 0x71665c, // columns and ledges
  shop40 = 0x565251, // painted ground floor
  rose = 0xa3897b, // plaster of the upper floors
  hall40 = 0x9b8889, // and of the loggia
  oak = 0x85512f, // wooden windows
  rock = 0x655a52, // the joints and blocks of the straight part
  blocks40 = [0x8b7f74, 0x85796d, 0x887568, 0x7f7368, 0x8f8173, 0x82776c]

function round40(s, kit) {
  const d = corner40,
    { MIDDLE } = kit.levels,
    bays = middles(d, 5),
    edges = joints(d, 5)
  // The walls of the map stand out of sight behind the round one.
  for (const k of [6, 7, 8]) kit.wall(h40, k).stone({ tone: stone40, out: -1.2 })
  returns40(kit)
  // Solid as far as it stands before the house on the map. The front edge stays 13 cm
  // inside the shop windows, so that nobody is caught between it and the straight part.
  for (let i = 0; i < 10; i++) {
    const a = d.from + ((i + 0.5) * (d.to - d.from)) / 10,
      [x, z] = on(d, a, 8.28)
    s.solid({ x, z, w: 1.42, d: 1.18, h: 6, turn: a + 180, name: 'round shops' })
  }

  // Shops. Seen: the two on the right with their dark glass and the glass door. Guess:
  // the two on the left.
  const glass = { frame: 'iron', y: 0.32, h: 2.62, part: 'display' }
  const shops = openings(s, outer, shop40, [
    { a: bays[0] - 0.2, w: 1.9, y: 0.32, h: 2.62, panes: 'two', frame: 0x8b929a, lit: true },
    { a: bays[1] - 0.2, w: 1.9, y: 0.32, h: 2.62, panes: 'one', frame: 0x4a4b50, lit: true },
    { a: bays[2] - 0.6, w: 1.1, y: 0.02, h: 2.25, fanlight: 0.7, full: 2.95, part: 'door', style: 'glass', frame: 'steel', goods: 'lobby' },
    { ...glass, a: bays[3], w: 1.7, goods: 'office' },
    { ...glass, a: bays[4], w: 1.7, goods: 'lobby' },
  ])
  wall(s, d, { r: outer, y: -0.3, top: 3.96, tone: shop40, holes: shops })
  board(s, 16, outer, { y: 3.12, w: 1.7, h: 0.76, text: 'ԱՎԻԱՏՈՄՍԵՐ', bg: 0x24285c, fg: '#dfe3f2' })
  board(s, -2.4, outer, { y: 3.12, w: 2.75, h: 0.8, text: 'MARATUK\nTours & Travel', bg: 0x2b2a66, fg: '#f1f0f6' })
  board(s, -22.6, outer, { y: 3.16, w: 2.1, h: 0.78, text: 'airarabia.com', bg: 0xa3222b, fg: '#f6e9e4' })
  board(s, -36.2, 9.06, { y: 2.98, w: 1.15, h: 0.6, text: 'ՓՈՒՉԻԿՆԵՐ', bg: 0xb9b4ac, fg: '#8d2747' })

  // First floor: painted panels between stone pillars, each under a flat arch.
  const white = { w: 1.43, y: 5.05, h: 1.42, frame: 'white', panes: 'two', sill: 0xb9b2ae }
  const first = openings(s, 8.95, lilac, bays.map((a, i) => ({ ...white, a })))
  wall(s, d, { r: 8.95, y: 3.96, top: 6.7, tone: lilac, holes: first })
  for (const [i, a] of bays.entries()) {
    const [from, to] = [edges[i] + 1.8, edges[i + 1] - 1.8]
    for (const [p, q] of steps(d, from, to)) {
      const arch = (b, v) => {
        const [x, z] = on(d, b, 8.99)
        return [x, v ?? 6.68 - 0.3 * ((2 * (b - a)) / (to - from)) ** 2, z]
      }
      bent(s, [arch(p), arch(q), arch(q, 6.7), arch(p, 6.7)], [p, q, q, p], stone40, { kind: 'plaster', level: MIDDLE })
    }
  }
  for (const a of edges) {
    const o = { r: 9.06, back: 8.9, from: Math.max(d.from, a - 1.8), to: Math.min(d.to, a + 1.8) }
    wall(s, d, { ...o, y: -0.3, top: 3.96, tone: shop40 })
    wall(s, d, { ...o, y: 3.96, top: 6.7, tone: pillar40, kind: 'ashlar', course: 0.52 })
  }

  // The loggia of the second floor: a ledge, columns, a dark beam and the terrace.
  ledge(s, d, { r: 9.14, y: 6.68, h: 0.2, under: 8.9, tone: stone40, level: MIDDLE })
  ledge(s, d, { r: 9.32, y: 6.88, h: 0.34, under: 9.1, top: 7.2, tone: stone40, kind: 'plaster' })
  for (const a of edges) {
    const [x, z] = on(d, Math.min(d.to - 1.4, Math.max(d.from + 1.4, a)), 8.75)
    s.post({ x, z, y: 7.22, r: 0.34, h: 0.14, tone: stone40, sides: 10, level: MIDDLE })
    s.post({ x, z, y: 7.36, r: 0.27, top: 0.24, h: 2, tone: stone40, sides: 10, kind: 'plaster' })
    s.post({ x, z, y: 9.36, r: 0.25, top: 0.37, h: 0.2, tone: stone40, sides: 10, level: MIDDLE })
    s.spot(x, z, a).box({ y: 9.56, z: -0.38, w: 0.76, h: 0.17, d: 0.76, tone: stone40, faces: 'flrkb', level: MIDDLE })
  }
  bars40(s, d, edges, { r: 9.14, y: 7.24, h: 0.72, gap: 0.13, wide: 0.022 }, kit.levels)
  ring(s, d, { r: 9, back: inner, y: 9.72, under: true, tone: 0x8d7f7c })
  ledge(s, d, { r: 9.02, y: 9.72, h: 0.26, tone: stone40, kind: 'plaster' })
  ledge(s, d, { r: 9.18, y: 9.98, h: 0.22, under: 9, tone: stone40, level: MIDDLE })
  ledge(s, d, { r: 9.42, y: 10.2, h: 0.4, under: 9.1, top: 7.2, tone: stone40, kind: 'plaster' })

  // The terrace: pale stone piers with dark slats between them.
  for (const a of edges) {
    const o = { from: Math.max(d.from, a - 1.8), to: Math.min(d.to, a + 1.8) }
    wall(s, d, { ...o, r: 9.3, back: 8.95, y: 10.6, top: 11.42, tone: 0x7c706b })
    ledge(s, d, { ...o, r: 9.35, y: 11.42, h: 0.08, top: 8.9, under: 9.2, tone: 0x7c706b, level: MIDDLE })
  }
  bars40(s, d, edges, { r: 9.16, y: 10.6, h: 0.78, gap: 0.125, wide: 0.075 }, kit.levels)

  // The wall behind, from the loggia to the roof.
  const hall = openings(s, inner, hall40, [
    { a: -43.3, w: 1.64, y: 8.03, h: 1.66, frame: 0xa9a49c, panes: 'cross', sill: stone40 },
    { a: -23, w: 1.02, y: 8.44, h: 1.24, frame: 0xa9a49c, panes: 'cross', sill: stone40 },
    { a: -9.1, w: 0.92, y: 7.24, h: 2.3, frame: 0xb0aaa0, panes: 'vent' },
    // Guess: the two bays that look towards the pavilion.
    { a: 12.5, w: 0.92, y: 7.24, h: 2.3, frame: oak, panes: 'vent' },
    { a: 30.5, w: 1.4, y: 8.1, h: 1.56, frame: 0xa9a49c, panes: 'cross', sill: stone40 },
  ])
  wall(s, d, { r: inner, y: 7.1, top: 9.75, tone: hall40, holes: hall })
  const brown = { frame: oak, depth: 0.16 }
  const high = openings(s, inner, rose, [
    { ...brown, a: -42.5, w: 1.48, y: 11.2, h: 1.96, panes: 'cross' },
    { ...brown, a: -24.7, w: 1.38, y: 11.2, h: 1.96, panes: 'cross' },
    { ...brown, a: -7, w: 1.24, y: 10.64, h: 2.5, panes: 'cross' },
    { ...brown, a: 10.2, w: 1.2, y: 10.64, h: 2.5, panes: 'cross' },
    { ...brown, a: 29, w: 1.38, y: 11.2, h: 1.96, panes: 'cross' },
    { ...brown, a: -42.6, w: 1.41, y: 14.6, h: 1.16, panes: 'two' },
    { ...brown, a: -24.4, w: 1.37, y: 14.62, h: 1.2, panes: 'two' },
    { ...brown, a: -6.3, w: 1.2, y: 14.1, h: 1.76, panes: 'cross', frame: 0xa5713a },
    { ...brown, a: 10.6, w: 1.25, y: 14.62, h: 1.3, panes: 'two' },
    { ...brown, a: 29, w: 1.37, y: 14.62, h: 1.2, panes: 'two' },
  ])
  wall(s, d, { r: inner, y: 10.5, top: 17, tone: rose, holes: high })
  // A thin dark roof edge. The roof of the game begins just above it. A low dark hatch
  // stands on it beside the straight part.
  s.spot(...on(d, -44, 6.6), 136).box({ y: 17, z: -0.5, w: 1.3, h: 0.62, d: 1, tone: 0x46403c, faces: 'flrkt', level: MIDDLE })
  ledge(s, d, { r: 7.52, y: 16.98, h: 0.2, under: 7.2, top: 6, tone: 0x3d3836, from: d.from - 2 })
}
// Upright bars between the pillars of a round balcony, with a rail above and below.
function bars40(s, d, edges, { r, y, h, gap, wide }, { MIDDLE, NEAR, FAR }) {
  const tone = 0x3c3836
  for (let i = 1; i < edges.length; i++) {
    const [from, to] = [edges[i - 1] + 1.75, edges[i] - 1.75]
    ledge(s, d, { from, to, r: r + 0.02, y: y + h - 0.05, h: 0.05, top: r - 0.04, under: r - 0.04, tone, level: MIDDLE })
    wall(s, d, { from, to, r: r + 0.01, y: y + 0.06, top: y + 0.1, tone, kind: 'paint', level: MIDDLE })
    wall(s, d, { from, to, r, y: y + 0.06, top: y + h, tone: 0x57504d, kind: 'paint', level: FAR })
    const n = Math.round(((to - from) * rad * r) / gap)
    for (let j = 0; j < n; j++) {
      const a = from + ((j + 0.5) * (to - from)) / n,
        half = (wide / 2 / r) / rad,
        [[x, z], [u, v]] = [on(d, a + half, r), on(d, a - half, r)]
      s.quad([[x, y + 0.05, z], [u, y + 0.05, v], [u, y + h - 0.04, v], [x, y + h - 0.04, z]], tone, { level: NEAR })
    }
  }
}
// The two flat walls at the ends of the round part.
function returns40(kit) {
  const left = kit.wall(h40, 5),
    right = kit.wall(h40, 9)
  left.stone({ tone: rose, kind: 'plaster', bottom: 3.96 })
  left.stone({ tone: shop40, kind: 'plaster', top: 3.96 })
  left.pipe({ x: 0.16, to: 16.8, tone: 0x3b3a3b })
  left.box({ x: left.length / 2, y: 16.98, z: -0.3, w: left.length + 0.1, h: 0.2, d: 0.42, tone: 0x3d3836 })
  right.stone({ tone: rock, kind: 'rough', course })
}

// ---- Number 40, the straight part of rough stone ----
// The first 4.3 m stand 0.4 m before the rest and have one window on each floor.
const step40 = 4.3,
  proud = 0.4,
  course = 0.385,
  white40 = 0xd9d8d6,
  navy = 0x2b3166
function rough40(w, kit) {
  const { MIDDLE } = kit.levels,
    b = kit.line(spotAt(w, 0, proud), spotAt(w, step40, proud), w.height)
  for (const v of [w, b]) v.stone({ tone: rock, kind: 'rough', course, to: step40 })
  for (const [x, side] of [[0, -1], [step40, 1]]) b.side(x, -0.3, w.height, -proud, 0, side, rock, { kind: 'rough', course })
  w.solid({ x: step40 / 2, z: proud / 2, w: step40, d: proud, h: 6, name: 'pillar' })
  pane(b, { x: 2.08, y: 11.55, w: 1.47, h: 2.14, panes: 'three', frame: oak })
  b.box({ x: 2.08, y: 11.55, z: -0.19, w: 1.4, h: 0.3, d: 0.06, tone: oak, kind: 'wood', level: MIDDLE })
  pane(b, { x: 2.08, y: 8.15, w: 1.47, h: 1.75, panes: 'three', frame: 0xa7a6a0 })
  pane(b, { x: 2.06, y: 4.65, w: 1.5, h: 1.82, panes: 'cross', frame: 'white', sill: 'white' })
  for (const [x, y] of [[2.08, 13.69], [2.08, 9.9]]) voussoirs(b, x, y, 1.47, kit.levels)
  // The pharmacy: name, words and boards are read in the picture.
  b.door({ x: 2.07, y: 0.16, w: 1.52, h: 2.15, fanlight: 0.72, style: 'glass', frame: 'steel', goods: 'pharmacy' })
  b.box({ x: step40 / 2 - 0.04, y: 3.27, w: step40 + 0.12, h: 0.68, d: 0.2, tone: white40 })
  b.sheet(step40 / 2 - 0.04, 3.52, 0.216, step40 + 0.12, 0.075, navy, MIDDLE)
  // A round white board with the two letters in plain type. The real mark is not copied.
  for (const [r, z, tone] of [[0.5, 0.22, navy], [0.455, 0.236, white40]]) b.disc({ x: 2, y: 3.75, z, r, tone, sides: 20, upright: true })
  b.words([[1.66, 3.34, 0.252], [2.34, 3.34, 0.252], [2.34, 4.14, 0.252], [1.66, 4.14, 0.252]], { text: 'RG', fg: '#2b3166', w: 0.68, h: 0.8, lit: true })
  b.box({ x: 0.82, y: 1.04, w: 0.33, h: 1.4, d: 0.06, tone: white40, level: MIDDLE })
  for (const [i, text] of [...'ԴԵՂԱՏՈՒՆ'].entries()) {
    const y = 2.24 - i * 0.165
    b.words([[0.67, y - 0.06, 0.066], [0.97, y - 0.06, 0.066], [0.97, y + 0.23, 0.066], [0.67, y + 0.23, 0.066]], { text, fg: '#26262c', w: 0.3, h: 0.29, level: MIDDLE })
  }
  b.sign({ x: 3.42, y: 1.6, w: 0.82, h: 0.66, text: 'ОПТИКА\nOPTICS', bg: 0x2a3f8c, fg: '#f0e9ea' })
  b.pipe({ x: -0.07, from: 0.15, to: 16.8, tone: 0x3f3d3d })
  b.box({ x: step40 / 2, y: 16.94, z: -proud - 0.1, w: step40 + 0.24, h: 0.26, d: proud + 0.26, tone: 0x3d3836 })
  // The blocks go around everything above, so they come last.
  const arches = [13.69, 9.9].map((y) => ({ l: 1, r: 3.16, lo: y - 0.1, hi: y + 0.46 }))
  rustic(b, { gaps: [...arches, { l: -1, r: 5, lo: 3.2, hi: 4 }, { l: 1.5, r: 2.5, lo: 4, hi: 4.3 }, { l: 0.6, r: 1.04, lo: 0.98, hi: 2.5 }, { l: 2.96, r: 3.88, lo: 1.54, hi: 2.32 }], full: 11 }, kit.levels)

  w.pipe({ x: step40 + 0.12, from: 0.15, to: 16.4, tone: 0x4a4848 })
  w.box({ x: 6, y: 3.27, w: 3.3, h: 0.68, d: 0.2, tone: white40 })
  w.sheet(6, 3.52, 0.216, 3.3, 0.075, navy, MIDDLE)
  w.sign({ x: 6.35, y: 3.56, z: 0.2, w: 2, h: 0.42, text: 'PHARMACY', style: 'letters', fg: '#2b3166', lit: false })
  w.display({ x: 6.05, w: 2.7, y: 0.5, h: 2.5, frame: 'steel', bays: 2, goods: 'pharmacy' })
  // Guess: the shape of these fronts. The names stand at this wall on open map data.
  w.door({ x: 9.2, w: 1.3, h: 2.3, y: 0.02, style: 'wood', fanlight: 0.5, surround: 0x6d5d55 })
  w.sign({ x: 10.3, y: 2.3, w: 0.5, h: 0.32, text: '40', style: 'plate' })
  w.display({ x: 12, w: 1.5, y: 0.6, h: 2.3, frame: 'white', goods: 'salon' })
  w.door({ x: 13.6, w: 1.1, h: 2.3, style: 'glass', frame: 'white', goods: 'lobby', fanlight: 0.5 })
  w.sign({ x: 12.7, y: 3.24, w: 3.4, h: 0.6, text: 'Yerevan Dental Clinic', bg: 0xd3dadb, fg: '#2c5a75' })
  for (const [x, y] of [[4.95, 14], [11.1, 7.2]]) w.aircon({ x, y })
  behind40(w, 0, [{ l: 4.3, r: 7.7, lo: 3.2, hi: 4 }, { l: 10, r: 10.6, lo: 2.2, hi: 2.7 }, { l: 10.9, r: 14.5, lo: 3.2, hi: 3.9 }], kit.levels)
}
// Guess: this half is not in the picture and carries on the rhythm of the other.
function right40(w, kit) {
  w.display({ x: 16.9, w: 2.3, y: 0.45, h: 2.5, bays: 2, goods: 'bar' })
  w.door({ x: 18.9, w: 1.2, h: 2.35, style: 'glass', goods: 'bar', fanlight: 0.55 })
  w.sign({ x: 17.7, y: 3.2, w: 3.8, h: 0.64, text: 'Pepela', font: 'serif', bg: 0x2e2422, fg: '#e8cf9c' })
  w.display({ x: 22, w: 2.3, y: 0.45, h: 2.5, bays: 2, goods: 'cafe' })
  w.door({ x: 24, w: 1.2, h: 2.35, style: 'glass', goods: 'cafe', fanlight: 0.55 })
  w.sign({ x: 22.8, y: 3.2, w: 3.8, h: 0.64, text: 'Lavoo', bg: 0x263238, fg: '#d6e4df' })
  for (const [x, y] of [[17.6, 7.3], [22.6, 14]]) w.aircon({ x, y })
  behind40(w, 2, [17.7, 22.8].map((x) => ({ l: x - 2, r: x + 2, lo: 3.1, hi: 3.9 })), kit.levels)
}
// Behind the step the windows stand in four groups of three around a balcony. This draws
// two groups with the stone and the roof edge. Seen: the first two columns with the
// balcony and the glazed loggia under the roof.
function behind40(w, first, gaps, levels) {
  const wide = (w.length - step40) / 4,
    from = step40 + first * wide,
    to = from + 2 * wide
  w.stone({ tone: rock, kind: 'rough', course, from, to })
  w.box({ x: (from + to) / 2, y: 16.94, z: -0.1, w: to - from, h: 0.26, d: 0.3, tone: 0x3d3836 })
  for (const m of [first, first + 1]) {
    const x = step40 + m * wide,
      columns = [x + 0.8, x + 2.6, x + 4.4],
      [p, q] = columns
    for (const [i, v] of columns.entries()) {
      const o = { x: v, w: 1.15 }
      pane(w, { ...o, y: 4.63, h: 1.82, panes: 'two', frame: (m + i) % 3 === 2 ? oak : 'white', sill: 'white' })
      pane(w, { ...o, y: 8.05, h: 1.72, panes: 'cross', frame: m % 2 && i !== 1 ? oak : 0xa7a6a0 })
      if (i !== 1) pane(w, { ...o, y: 11.5, h: 1.92, panes: 'cross', frame: oak })
      if (i === 2 || m % 2) pane(w, { ...o, y: 14.75, h: 1.6, panes: 'cross', frame: i ? oak : 'white' })
    }
    pane(w, { x: q, y: 11, w: 1.15, h: 2.42, panes: 'cross', frame: oak })
    w.balcony({ x: q, y: 10.98, w: 2, out: 0.9, h: 0.95, style: 'iron', tone: 0x5f453a, rail: 0x9a6f4d })
    gaps.push({ l: q - 1, r: q + 1, lo: 10.3, hi: 11 })
    if (m % 2) continue
    loggia(w, (p + q) / 2, 15.2, levels)
    gaps.push({ l: q - 2.7, r: q + 0.9, lo: 14.5, hi: 15.3 })
  }
  rustic(w, { from: first ? from : from + 0.2, to, gaps }, levels)
}
// Blocks with a broken face that bulges out of the wall: two uneven halves that meet in
// a ridge, and narrow sides that keep the joints dark. Higher up than "full" one only
// sees their undersides, so the other sides are left out.
function rustic(w, { from = 0, to = w.length, gaps, full = 5 }, { MIDDLE, NEAR }) {
  if (w.kit.pen.dry) return
  const holes = [...w.holes, ...gaps]
  for (let row = 0; (row + 1) * course <= 16.94; row++)
    for (let i = 0, x = from - noise(row * 3.7 + from) * 0.35; x < to; i++) {
      const k = noise(row * 17.3 + i * 5.1 + from),
        [l, r] = [Math.max(from, x), Math.min(to, x + 0.4 + 0.32 * k)]
      x += 0.4 + 0.32 * k
      for (const q of around({ l, r, lo: row * course, hi: (row + 1) * course }, holes)) {
        if (q.r - q.l < 0.1 || q.hi - q.lo < 0.1) continue
        const part = (j) => noise(row * 3 + i * 11.7 + j),
          o = { kind: 'plaster', level: MIDDLE },
          tone = blocks40[Math.floor(part(20) * 5.99)]
        const corners = [[q.l, q.lo, 1, 1], [q.r, q.lo, -1, 1], [q.r, q.hi, -1, -1], [q.l, q.hi, 1, -1]]
        const [a, b, c, d] = corners.map(([u, v, s, t], j) => [u + s * (0.02 + 0.035 * part(j)), v + t * (0.018 + 0.03 * part(j + 4)), 0.045 + 0.04 * part(j + 8)])
        const ridge = ([u, v], [e, f], j) => [u + (e - u) * (0.25 + 0.5 * part(j)), (v + f) / 2, 0.07 + 0.045 * part(j + 1)]
        const [m, n] = [ridge(a, b, 12), ridge(d, c, 14)]
        w.quad([a, m, n, d], tone, o)
        w.quad([m, b, c, n], tone, o)
        const foot = corners.map(([u, v, s, t]) => [u + s * 0.01, v + t * 0.01, 0.004]),
          side = (j, h, p, e) => w.quad([foot[j], foot[h], e, p], tone, { ...o, level: NEAR, shade: 0.8 })
        side(0, 1, a, b)
        if (q.lo > full) continue
        side(1, 2, b, c)
        side(3, 0, d, a)
        if (q.lo < 2.4) side(2, 3, c, d)
      }
    }
}
// Stones set upright above a window, as a flat arch.
function voussoirs(w, x, y, wide, { MIDDLE }) {
  const n = 9,
    h = 0.44
  for (let i = 0; i < n; i++) {
    const at = (k, v) => [x + (k / n - 0.5) * (wide + 0.3 + v * 0.7), y + v * h, 0.06 + 0.02 * v]
    const k = noise(i * 3.1 + y)
    w.quad([at(i + 0.04, 0.02), at(i + 0.96, 0.02), at(i + 0.96, 1), at(i + 0.04, 1)], blocks40[Math.floor(k * 5.99)], { kind: 'plaster', level: MIDDLE })
  }
}
// The glazed loggia under the roof with a fan of bars, on short brackets.
function loggia(w, x, y, levels) {
  const { MIDDLE, NEAR } = levels,
    tan = 0xb18f6e,
    wide = 3.1
  w.window({ x, y, w: wide, h: 1.55, depth: 0.1, panes: 'one', frame: tan, sill: null, seed: 4 })
  for (const s of pair) for (const u of [0.86, 1.2]) w.sheet(x + s * u, y, -0.06, 0.06, 1.55, tan, MIDDLE)
  w.sheet(x, y + 0.62, -0.055, 1.72, 0.05, tan, NEAR)
  const fan = (a, r) => [x + Math.cos(a) * r, y + 0.62 + Math.sin(a) * r, -0.05]
  for (let i = 0; i < 8; i++) {
    const [a, b] = [(i * Math.PI) / 8, ((i + 1) * Math.PI) / 8]
    w.quad([fan(a, 0.8), fan(a, 0.87), fan(b, 0.87), fan(b, 0.8)], tan, { level: NEAR })
    if (i) w.quad([fan(a - 0.04, 0.28), fan(a + 0.04, 0.28), fan(a + 0.014, 0.82), fan(a - 0.014, 0.82)], tan, { level: NEAR })
  }
  w.balcony({ x, y, w: wide + 0.3, out: 0.62, h: 0.82, style: 'iron', tone: 0x75665e, rail: 0x5c5450 })
}

// Guess as a whole: the side to the yard, plain plaster with the windows of the rest.
function yard40(w) {
  const l = w.length
  w.stone({ tone: rose, kind: 'plaster' })
  w.plinth({ tone: stone40, kind: 'plaster', top: 0.7, out: 0.06 })
  w.windows({ y: [4.9, 8.15, 11.4, 14.6], count: 5, w: 1.3, h: 1.6, panes: 'two', frame: oak, sill: 0x7c706b })
  w.windows({ y: 1.5, count: 5, w: 1.2, h: 1.2, panes: 'two', frame: 'white', sill: 0x7c706b, grille: true, goods: 'office' })
  w.box({ x: l / 2, y: 16.98, z: -0.1, w: l, h: 0.2, d: 0.4, tone: 0x3d3836 })
  w.pipe({ x: 0.3, tone: 0x4a4848 })
  for (const [x, y] of [[4.7, 7.6], [11, 10.6]]) w.aircon({ x, y })
}

// ---- Number 42A ----
const tuff42 = 0x81746b, // brown-rose stone
  pink42 = 0x9f887d, // paler stone of the round part
  base42 = 0x574d48, // dark rough blocks at the foot
  ochre = 0xb08a5e, // edge of the cornice
  rust = 0x966a49, // its lower steps and teeth
  clay = 0x95674a, // the large columns
  amber = 0x9a6a3a // yellow-brown wood
// The cornice as [lower edge, height, how far out].
const crown = [[16.56, 0.17, 0.26, rust], [16.73, 0.17, 0.52, rust], [16.9, 0.24, 0.74, ochre]]
const belt = [[13, 0.16, 0.12, rust], [13.16, 0.24, 0.24, 0x8f7760]]
const foot = [[5.34, 0.24, 0.16, 0x75645a], [5.58, 0.36, 0.3, 0x75645a]]
const levels42 = (i, { MIDDLE }) => (i ? undefined : MIDDLE)

// Cornice, belt and foot ledge on a straight piece of 42A.
function ledges42(w, from, to, kit, { ends = '' } = {}) {
  const x = (from + to) / 2
  for (const list of [crown, belt, foot])
    for (const [i, [y, h, d, tone]] of list.entries()) w.box({ x, y, w: to - from, h, d, tone, faces: 'ftb' + ends, level: levels42(i, kit.levels) })
  for (const [y, d, gap] of [[16.38, 0.2, 0.34], [12.88, 0.09, 0.3]]) {
    const n = Math.round((to - from) / gap)
    for (let i = 0; i < n; i++) w.box({ x: from + ((i + 0.5) * (to - from)) / n, y, w: gap * 0.5, h: 0.18, d, tone: rust, faces: 'flrb', level: kit.levels[y > 14 ? 'MIDDLE' : 'NEAR'] })
  }
}
function round42(s, kit) {
  const d = corner42,
    { MIDDLE, NEAR } = kit.levels,
    r = 7,
    deep = 5.5,
    // Bearings of the four columns
    posts = [-52.2, -78.9, -105.6, -132.3],
    bays = [-65.5, -92.25, -119]
  // The walls of the map, out of sight behind the loggias.
  for (const [k, out] of [[6, 0], [7, -0.6], [8, -2.2], [9, -2.1]]) kit.wall(h42, k).stone({ tone: tuff42, out })
  for (const a of [-51.5, -61, -70.5, -80, -89]) {
    const [x, z] = on(d, a, 6.5)
    s.solid({ x, z, w: 1.16, d: 0.95, h: 6, turn: a + 180, name: 'round corner' })
  }
  // Here the house on the map reaches nearly as far.
  const [x, z] = on(d, -98.5, 6.86)
  s.solid({ x, z, w: 1.1, d: 0.2, h: 6, turn: 81.5, name: 'round corner' })

  // Ground floor with the green board of the shop, and low windows with bars above it.
  const shop = openings(s, r, base42, [
    { a: -119, w: 1.7, y: 0.45, h: 1.92, part: 'display', goods: 'salon', frame: 'iron' },
    { a: -92.25, w: 1.2, y: 0.02, h: 2.3, part: 'door', style: 'glass', goods: 'salon' },
    { a: -65.5, w: 1.7, y: 0.45, h: 1.92, part: 'display', goods: 'salon', frame: 'iron' },
  ])
  const low = openings(s, r, pink42, bays.map((a, i) => ({ a, w: 1.62, y: 3.62, h: 1.3, panes: 'two', frame: amber, grille: true })))
  wall(s, d, { r, y: -0.3, top: 5.36, tone: pink42, kind: 'ashlar', course: 0.4, holes: [...shop, ...low] })
  ledge(s, d, { r: r + 0.12, y: 2.44, h: 0.56, from: -124, to: -51.5, back: r, top: r, under: r, tone: 0x1f4a41 })
  // Word by word, so that the letters follow the curve.
  for (const [a, w, text] of [[-60, 1.2, 'ԲՈԴԻ'], [-70, 0.95, 'ՇՈՓ'], [-97.5, 0.85, 'THE'], [-106.4, 1.15, 'BODY'], [-116.6, 1.15, 'SHOP']]) board(s, a, r + 0.12, { y: 2.33, w, h: 0.78, text, style: 'letters', fg: '#eceee6' })

  // Two floors of loggias behind large columns.
  for (const [i, [y, h, out, tone]] of foot.entries()) ledge(s, d, { r: r + out + 0.1, y, h, under: r, top: i ? deep : r, tone, level: levels42(i, kit.levels) })
  for (const a of posts) {
    const [x, z] = on(d, a, 6.72),
      p = s.spot(x, z, a)
    p.box({ y: 5.94, z: -0.52, w: 1.04, h: 0.72, d: 1.04, tone: 0x8a6f60, faces: 'flrkt' })
    s.post({ x, z, y: 6.66, r: 0.5, top: 0.44, h: 0.2, tone: clay, sides: 12, level: MIDDLE })
    s.post({ x, z, y: 6.86, r: 0.42, top: 0.37, h: 4.2, tone: clay, sides: 12, kind: 'plaster' })
    // The carved head: a collar, leaves that spread and a plate.
    s.post({ x, z, y: 11.06, r: 0.37, top: 0.44, h: 0.1, tone: clay, sides: 12, level: MIDDLE })
    s.post({ x, z, y: 11.16, r: 0.36, top: 0.56, h: 0.6, tone: 0x845a42, sides: 8, kind: 'plaster' })
    for (let i = 0; i < 8; i++) {
      const c = (i * Math.PI) / 4 + 0.39
      s.spot(x + Math.sin(c) * 0.42, z + Math.cos(c) * 0.42, -c / rad).quad([[-0.13, 11.2, 0], [0.13, 11.2, 0], [0.09, 11.62, 0.14], [-0.09, 11.62, 0.14]], clay, { kind: 'plaster', level: NEAR })
    }
    p.box({ y: 11.76, z: -0.56, w: 1.12, h: 0.16, d: 1.12, tone: clay, faces: 'flrkb', level: MIDDLE })
  }
  for (let i = 1; i < 4; i++) {
    const [from, to] = [posts[i] + 4.6, posts[i - 1] - 4.6]
    balusters(s, d, { from, to, r: 7.02, y: 5.94, h: 0.76 }, kit.levels)
    // The floor between, with its own low wall. White boards close the first one. The
    // others are hidden by the tree (guess).
    ledge(s, d, { from: from - 1.5, to: to + 1.5, r: 6.62, y: 9.02, h: 0.26, under: deep, tone: 0x8a7468 })
    if (i === 1) wall(s, d, { from: from - 1.5, to: to + 1.5, r: 6.6, y: 9.28, top: 10.12, tone: 0xc9c2b2, kind: 'paint' })
    else balusters(s, d, { from: from - 1.5, to: to + 1.5, r: 6.55, y: 9.28, h: 0.8 }, kit.levels)
  }
  const back = openings(s, deep, 0x9b8170, [
    ...bays.flatMap((a, i) => [6, 9.3].map((y, f) => ({ a: a + (i - 1) * 2, w: 1.5, y, h: 2.35, panes: 'cross', frame: (i + f) % 2 ? 'white' : amber }))),
  ])
  wall(s, d, { r: deep, y: 5.7, top: 11.95, tone: 0x9b8170, holes: back })
  ring(s, d, { r, back: deep, y: 11.92, under: true, tone: 0xa99480 })

  // The beam, the belt and the loggia of the top floor with its small round columns.
  wall(s, d, { r, y: 11.92, top: 13, tone: pink42, kind: 'ashlar', course: 0.36 })
  for (const [i, [y, h, out, tone]] of belt.entries()) ledge(s, d, { r: r + out, y, h, under: r - 0.02, top: r - 0.02, tone, level: levels42(i, kit.levels) })
  ledge(s, d, { r: 7.04, y: 13.4, h: 0.22, top: 6.45, tone: 0x8c7d72 })
  wall(s, d, { r: 6.45, y: 12.9, top: 13.62, tone: 0x8c7d72, level: MIDDLE })
  for (const a of posts) {
    const [x, z] = on(d, a, 6.74)
    s.post({ x, z, y: 13.62, r: 0.33, h: 0.1, tone: ochre, sides: 10, level: MIDDLE })
    s.post({ x, z, y: 13.72, r: 0.28, top: 0.25, h: 1.6, tone: 0xc29562, sides: 12, kind: 'plaster' })
    s.post({ x, z, y: 15.32, r: 0.27, top: 0.37, h: 0.12, tone: ochre, sides: 12, level: MIDDLE })
    s.post({ x, z, y: 15.44, r: 0.37, h: 0.08, tone: ochre, sides: 12, level: MIDDLE })
  }
  const top = openings(s, deep, 0xa3867a, [
    { a: -59, w: 0.95, y: 12.92, h: 2.2, panes: 'vent', frame: amber },
    { a: -72.5, w: 0.95, y: 12.92, h: 2.2, panes: 'vent', frame: amber },
    { a: -92.25, w: 1.5, y: 13.5, h: 1.62, panes: 'three', frame: 0x8a8378 },
    { a: -112, w: 0.95, y: 12.92, h: 2.2, panes: 'vent', frame: amber },
    { a: -125, w: 0.95, y: 12.92, h: 2.2, panes: 'vent', frame: amber },
  ])
  wall(s, d, { r: deep, y: 12.9, top: 15.54, tone: 0xa3867a, holes: top })
  ring(s, d, { r, back: deep, y: 15.52, under: true, tone: 0xc2ad92 })
  for (const a of [-66, -80]) flat(s, a, deep, 0.9).aircon({ x: 0.45, y: 14.35 })
  wall(s, d, { r, y: 15.52, top: 16.6, tone: pink42, kind: 'ashlar', course: 0.36 })
  for (const [i, [y, h, out, tone]] of crown.entries()) ledge(s, d, { r: r + out, y, h, under: r - 0.02, top: i > 1 ? 4.6 : undefined, tone, level: levels42(i, kit.levels) })
  for (const [y, out, gap] of [[16.38, 0.2, 0.34], [12.88, 0.09, 0.3]]) {
    const n = Math.round(((d.to - d.from) * rad * r) / gap)
    for (let i = 0; i < n; i++) s.spot(0, 0, d.from + ((i + 0.5) * (d.to - d.from)) / n + 180).box({ y, z: r - 0.03, w: gap * 0.5, h: 0.18, d: out + 0.03, tone: rust, faces: 'flrb', level: y > 14 ? MIDDLE : NEAR })
  }
  // The narrow walls at both ends close the loggias.
  for (const [from, to] of [[d.to - 2.6, d.to], [d.from, d.from + 2.6]])
    for (const [y, h] of [[5.94, 11.95], [13.6, 15.54]]) wall(s, d, { r, y, top: h, from, to, tone: tuff42, kind: 'ashlar', course: 0.4, back: deep })
}
// Turned white posts under a round rail.
function balusters(s, d, { from, to, r, y, h }, { MIDDLE, NEAR, FAR }) {
  const tone = 0xc8bfae
  ledge(s, d, { from, to, r: r + 0.1, y: y + h - 0.12, h: 0.12, top: r - 0.1, under: r - 0.1, tone })
  ledge(s, d, { from, to, r: r + 0.08, y, h: 0.08, top: r - 0.08, tone, level: MIDDLE })
  wall(s, d, { from, to, r: r - 0.05, y, top: y + h, tone: 0x6d6257, kind: 'paint', level: FAR })
  const n = Math.round(((to - from) * rad * r) / 0.24)
  for (let i = 0; i < n; i++) {
    const a = from + ((i + 0.5) * (to - from)) / n,
      [x, z] = on(d, a, r)
    s.spot(x, z, a + 180).sheet(0, y + 0.08, 0, 0.1, h - 0.2, tone, MIDDLE)
    s.post({ x, z, y: y + 0.08, r: 0.045, top: 0.08, h: (h - 0.2) * 0.4, tone, sides: 4, level: NEAR })
    s.post({ x, z, y: y + 0.08 + (h - 0.2) * 0.4, r: 0.08, top: 0.035, h: (h - 0.2) * 0.6, tone, sides: 4, level: NEAR })
  }
}

// Along the avenue. The wall runs on for 3.4 m past its end on the map, up to the
// round part. Seen: the last 7 m with one wide window on each floor. Guess: the rest.
function avenue42(w, kit) {
  const { MIDDLE } = kit.levels,
    long = w.length + 3.4
  w.stone({ tone: tuff42, course: 0.4, to: long, bottom: 5.3 })
  w.stone({ tone: base42, kind: 'rough', course: 0.42, to: long, top: 5.36 })
  w.solid({ x: w.length + 1.7, z: -0.72, w: 3.4, d: 1.4, h: 6, name: 'corner' })
  ledges42(w, 0, long, kit, { ends: 'l' })
  // A piece of roof behind the added wall
  w.quad([[w.length - 0.3, 17.13, 0.1], [long + 0.1, 17.13, 0.1], [long + 0.1, 17.13, -2.4], [w.length - 0.3, 17.13, -2.4]], 0x5a3b32, { kind: 'plaster' })
  for (let m = 0; m < 3; m++) {
    const x = long - 3.1 - m * 7.1
    for (const [i, [y, h]] of [[13.5, 1.24], [9.55, 1.72], [6.42, 1.56]].entries()) {
      const frame = (m + i) % 3 === 0 ? amber : (m + i) % 3 === 1 ? 'white' : 0x6f4a2e
      pane(w, { x, y, w: 2.75, h, panes: 'three', frame })
      for (const s of pair) w.sheet(x + s * 1.02, y, -0.165, 0.05, h, frame, MIDDLE)
      if (x - 3.4 > 1) pane(w, { x: x - 3.4, y, w: 1.3, h, panes: 'two', frame: i % 2 ? amber : 'white' })
    }
    pane(w, { x, y: 3.55, w: 2.5, h: 1.35, panes: 'three', frame: 0x6f4a2e, grille: true })
    if (x - 3.4 > 1) pane(w, { x: x - 3.4, y: 3.55, w: 1.2, h: 1.35, panes: 'two', frame: 0x6f4a2e, grille: true })
  }
  for (const x of [long - 0.55, long - 7.1, long - 14.2]) w.pipe({ x, from: 0.2, to: 16.3, tone: 0x8b8782 })
  for (const [x, y] of [[long - 5.4, 9.2], [6.6, 12]]) w.aircon({ x, y })
  // The restaurant is on the map at this wall, the phone shop on open map data. How
  // they look is a guess.
  w.display({ x: 3.4, w: 2, y: 0.5, h: 2.1, goods: 'restaurant', frame: 'walnut' })
  w.door({ x: 5.4, w: 1.2, h: 2.3, style: 'glass', frame: 'walnut', goods: 'restaurant', fanlight: 0.3 })
  w.display({ x: 7.4, w: 2, y: 0.5, h: 2.1, goods: 'restaurant', frame: 'walnut' })
  w.sign({ x: 5.4, y: 2.76, w: 4.6, h: 0.56, text: 'Nalbandyan', font: 'serif', bg: 0x3a251c, fg: '#e8d3a6' })
  w.door({ x: 11.4, w: 1.2, h: 2.25, style: 'wood', fanlight: 0.35 })
  w.sign({ x: 12.4, y: 2.2, w: 0.5, h: 0.32, text: '42Ա', style: 'plate' })
  w.door({ x: 15.4, w: 1.2, h: 2.3, style: 'glass', goods: 'phones', fanlight: 0.3 })
  w.display({ x: 17.6, w: 2.2, y: 0.5, h: 2.1, goods: 'phones' })
  w.sign({ x: 16.7, y: 2.76, w: 3.9, h: 0.54, text: 'snapp mobile', bg: 0x25282c, fg: '#f0f0ea' })
}

// Along the lane to the yard. A flat piece with one window follows the round part, then
// the wall steps out and has balconies. In the picture the step is about 1 m deep and
// the wall ends 11 m further on. Here the lane leaves room for 0.35 m.
function lane42(w, kit) {
  const { MIDDLE } = kit.levels,
    l = w.length,
    touch = 2.09,
    jog = 5.6,
    out = 0.35
  const b = kit.line(spotAt(w, jog, out), spotAt(w, l, out), w.height),
    long = l - jog
  w.stone({ tone: tuff42, to: touch, out: -1.7 })
  for (const [v, from, to] of [[w, touch, l], [b, 0, long]]) {
    v.stone({ tone: tuff42, course: 0.4, from, to, bottom: 5.3 })
    v.stone({ tone: base42, kind: 'rough', course: 0.42, from, to, top: 5.36 })
  }
  for (const [x, side] of [[0, -1], [long, 1]]) {
    b.side(x, 5.3, w.height, -out, 0, side, tuff42, { kind: 'ashlar', course: 0.4 })
    b.side(x, -0.3, 5.36, -out, 0, side, base42, { kind: 'rough', course: 0.42 })
  }
  w.solid({ x: (jog + l) / 2, z: out / 2, w: long, d: out, h: 6, name: 'step' })
  ledges42(w, touch, jog, kit)
  ledges42(b, 0, long, kit, { ends: 'lr' })
  pane(w, { x: 3.6, y: 13.45, w: 1.9, h: 1.42, panes: 'three', frame: amber })
  pane(w, { x: 3.75, y: 10.2, w: 1.1, h: 1.5, panes: 'two', frame: 'white' })
  pane(w, { x: 3.75, y: 6.6, w: 1.1, h: 1.6, panes: 'two', frame: 'white' })
  pane(w, { x: 3.75, y: 3.5, w: 1.1, h: 1.5, panes: 'two', frame: 0x6f4a2e, grille: true })
  for (const [i, x] of [1.55, 7.9, 11.4].entries()) {
    pane(b, { x, w: 1, y: 13.5, h: 1.6, panes: 'two', frame: i ? 'white' : 0x7d7468 })
    pane(b, { x, w: 1, y: 10.2, h: 1.56, panes: 'two', frame: i === 2 ? 'white' : amber })
    pane(b, { x, w: 1, y: 7, h: 1.52, panes: 'two', frame: 'white', sill: 0x75645a })
    pane(b, { x, w: 0.9, y: 3.55, h: 1.7, panes: 'one', frame: 0x4a4038, grille: i === 0 })
  }
  b.box({ x: 1.55, y: 15.18, w: 1.3, h: 0.05, d: 0.5, tone: 0x4a4038, faces: 'flrtb', level: MIDDLE })
  for (const [i, y] of [12.55, 9.55, 6.2].entries()) {
    pane(b, { x: 4.8, y: y + 0.02, w: 1, h: 2.4, panes: 'vent', frame: i === 1 ? amber : 'white' })
    b.balcony({ x: 6.1, y, w: 4, out: 0.8, h: 0.95, style: 'iron', tone: 0x6d5c52 })
  }
  w.pipe({ x: jog - 0.12, from: 0.2, to: 16.3, tone: 0x55504e })
  b.pipe({ x: 0.14, from: 0.2, to: 16.3, tone: 0x55504e })
  for (const [x, y] of [[5, 11.3], [4.95, 5.95]]) w.aircon({ x, y })
  for (const [x, y] of [[3.4, 11.2], [2.9, 4.6], [2.9, 3]]) b.aircon({ x, y })
}

// ---- KFC ----
// A flat glass pavilion on a floor 0.95 m above the street, 5.85 m high in front.
const coal = 0x2a2c30,
  slate = 0x4a4d52,
  red = 0xa81a22,
  floor = 0.95
// The front in two straight pieces that meet at "nose", just before the short walls of
// the map, seen from the street: [left end, nose, right end].
const front = { left: [-6215.86, 3040.96], nose: [-6219.1, 3043.73], right: [-6219.68, 3048.2] }

function kfc(_, kit) {
  const { MIDDLE, NEAR } = kit.levels
  const wide = kit.line(front.left, front.nose, 5.85),
    side = kit.line(front.nose, front.right, 5.85)
  // The walls of the map: hidden in front, dark panels along both sides.
  for (const k of [5, 6, 7]) kit.wall(pavilion, k).stone({ tone: coal, kind: 'metal', out: -0.1 })
  const tail = kit.wall(pavilion, 4),
    bend = kit.wall(pavilion, 0),
    lane = kit.wall(pavilion, 3),
    yard = kit.wall(pavilion, 1)
  const cladding = (w, top = 5.62) => {
    w.stone({ tone: coal, kind: 'metal', bottom: floor, top: 4.2 })
    w.stone({ tone: 0x55534f, kind: 'plaster', top: floor, out: 0.05 })
    // It reaches below the edge of the old roof, which would shine through at 4.1 m.
    const board = { x: w.length / 2, y: 4.02, z: -0.12, w: w.length, h: top - 4.02, d: 0.26 }
    w.box({ ...board, tone: slate, kind: 'metal', faces: 'flrt' })
    // Metal seen from below would mirror the bright pavement.
    w.box({ ...board, tone: coal, faces: 'b' })
    w.sheet(w.length / 2, 4.9, 0.155, w.length, 0.03, coal, NEAR)
  }
  for (const w of [tail, bend, lane, yard]) cladding(w)
  // Seen: three tall windows to number 40. Guess: the fourth and the side to the lane.
  for (const x of [1.95, 5.3, 8.7, 12.1]) pane(yard, { x, w: 2.1, y: 1.2, h: 2.8, frame: 'iron', lit: true })
  for (const x of [3.2, 7.4, 11.6]) pane(lane, { x, w: 2.1, y: 1.2, h: 2.8, frame: 'iron', lit: true })
  lane.box({ x: 15, y: floor, w: 1.1, h: 2.2, d: 0.06, tone: slate, kind: 'metal' })
  // The old wall at the back keeps its look. Dark panels hide the old roof above it.
  const back = kit.line([-6206.8, 3060.9], [-6200.2, 3053.3], 5.62)
  back.box({ x: back.length / 2, y: 4.12, z: -0.1, w: back.length, h: 1.5, d: 0.3, tone: slate, kind: 'metal' })

  // Front left: grey panel, glass door, grey panel. Front right: one wall of glass.
  for (const v of [wide, side]) {
    v.stone({ tone: coal, kind: 'metal', bottom: floor, top: 4.2 })
    v.stone({ tone: 0x55534f, kind: 'plaster', top: floor })
  }
  for (const [x, w] of [[0.45, 0.95], [3.82, 0.6]]) wide.box({ x, y: floor, w, h: 3.2, d: 0.08, tone: 0x74787c, kind: 'metal', faces: 'flr' })
  // Behind the dark glass burn a few orange lamps.
  const glass = (v, x, y, w, h) => v.glass(x, y, 0.02, w, h, { seed: bare(v, x, y, true), depth: 13.4 })
  glass(wide, 2.4, floor, 1.05, 2.45)
  for (const x of [1.87, 2.93]) wide.box({ x, y: floor, w: 0.09, h: 2.5, d: 0.07, tone: 'iron', kind: 'metal', faces: 'flr', level: MIDDLE })
  wide.box({ x: 2.4, y: 3.4, w: 1.15, h: 0.09, d: 0.07, tone: 'iron', kind: 'metal', faces: 'fb', level: MIDDLE })
  wide.box({ x: 2.8, y: 1.85, z: 0.05, w: 0.035, h: 0.6, d: 0.05, tone: 'aluminium', kind: 'metal', level: NEAR })
  glass(side, 1.7, 1.1, 2.95, 3.05)
  for (const [x, y] of [[0.62, 2.95], [1.45, 2.8], [2.4, 2.9]]) side.post({ x, y, z: 0.03, r: 0.07, top: 0.05, h: 0.24, tone: 0xb8522a, sides: 6, kind: 'glow', level: MIDDLE })
  const bar = { tone: 'iron', kind: 'metal', level: MIDDLE }
  for (let i = 0; i < 5; i++) side.box({ x: 0.22 + i * 0.74, y: 1.08, w: 0.07, h: 3.08, d: 0.07, faces: 'flr', ...bar })
  for (const y of [1.06, 3.4]) side.box({ x: 1.7, y, w: 2.95, h: 0.07, d: 0.07, faces: 'ftb', ...bar })

  // The red box. The left half with the letters stands before the right one.
  wide.box({ x: 2.1, y: 4.12, z: -0.1, w: 4.75, h: 1.18, d: 0.72, tone: red, faces: 'flrtb' })
  side.box({ x: 2.2, y: 4.16, z: -0.1, w: 4.5, h: 0.94, d: 0.5, tone: red, faces: 'frtb' })
  for (const [v, x, w] of [[wide, 2.1, 4.5], [side, 2.25, 4.5]]) v.box({ x, y: 4.2, z: -0.1, w, h: 1.68, d: 0.24, tone: red, faces: 'flrtk' })
  tail.box({ x: 1.3, y: 4.14, z: -0.05, w: 1.6, h: 0.88, d: 0.5, tone: red, faces: 'flrtb' })
  // Leaning white letters, as a word and not as the company's mark.
  const slant = (x, y, z) => [x + (y - 4.7) * 0.2, y, z]
  for (const [z, fg, level] of [[0.635, '#5d1015', NEAR], [0.665, '#8f8b86', NEAR], [0.7, '#f3efe8', undefined]]) wide.words([slant(0.9, 3.55, z), slant(4.1, 3.55, z), slant(4.1, 5.8, z), slant(0.9, 5.8, z)], { text: 'KFC', fg, w: 3.2, h: 2.25, lit: level === undefined, level })
  roof(kit)
  terrace(wide, side, kit)
}
// A flat dark roof over the old one, whose ridge ends at 5.5 m.
function roof(kit) {
  const s = kit.ground(-6210, 3051)
  // The corners of the pavilion on the map
  const corners = [[-6219.2, 3047.8], [-6217.9, 3050.6], [-6206.8, 3060.9], [-6200.2, 3053.3], [-6213.3, 3041.5], [-6215.4, 3041.4], [-6217.3, 3042.6], [-6218.7, 3044.2]]
  const p = corners.map(([x, z]) => [x + 6210, 5.56, z - 3051])
  for (const [a, b, c, e] of [[0, 1, 2, 3], [0, 3, 4, 7], [4, 5, 6, 7]]) s.quad([p[a], p[b], p[c], p[e]], 0x3a3b3d, { kind: 'plaster', uv: [a, b, c, e].map((i) => [p[i][0], p[i][2]]) })
}
// Steps, a raised floor with railings and two closed red parasols on bent posts.
function terrace(w, side, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    concrete = 0x6b6864,
    deep = 1.65,
    from = 2,
    corner = w.length
  // Where the two front edges of the floor meet, in the frame of the left wall.
  const place = (v, x, z) => {
    const p = v.at(x, z),
      dx = p.x - w.X,
      dz = p.z - w.Z
    return [dx * w.cos + dz * w.sin, -dx * w.sin + dz * w.cos]
  }
  const [ax, az] = place(side, 0, 1.5),
    [bx, bz] = place(side, 1, 1.5),
    t = (deep - az) / (bz - az),
    nose = [ax + (bx - ax) * t, deep],
    far = place(side, 4.1, 1.5),
    wall = place(side, 4.1, 0),
    edge = [[from, 0], [from, deep], nose, far, wall]
  const o = { kind: 'plaster' }
  for (let i = 1; i < edge.length; i++) {
    const [[a, b], [c, e]] = [edge[i - 1], edge[i]]
    w.quad([[a, -0.1, b], [c, -0.1, e], [c, floor, e], [a, floor, b]], concrete, o)
  }
  for (const q of [[edge[1], nose, [corner, 0], edge[0]], [nose, far, wall, [corner, 0]]]) w.quad(q.map(([x, z]) => [x, floor, z]), 0x7d7a75, { ...o, uv: q })
  w.solid({ x: (from + corner + 0.4) / 2, z: deep / 2, w: corner + 0.4 - from, d: deep, h: 1.9, name: 'terrace' })
  side.solid({ x: 1.75, z: 0.75, w: 4.7, d: 1.5, h: 1.9, name: 'terrace' })
  // Six steps up to the door
  const n = 6
  for (let i = 0; i < n; i++) w.box({ x: 1.05, y: -0.1, w: 1.9, h: 0.1 + (floor * (n - i)) / n, d: 0.42 + i * 0.27, tone: concrete, kind: 'plaster', faces: 'flrt', level: i % 2 ? MIDDLE : undefined })
  w.solid({ x: 1.05, z: 0.85, w: 1.9, d: 1.7, h: 1.9, name: 'steps' })
  kit.doors.push({ ...w.at(1.05, 2.3), name: 'KFC' })
  const rail = ([a, b], [c, e], low = floor, high = low) => {
    const l = Math.hypot(c - a, e - b),
      m = Math.max(1, Math.round(l / 1.3)),
      at = (u, y) => [a + (c - a) * u, low + (high - low) * u + y, b + (e - b) * u],
      steel = { sides: 4, tone: 'steel', kind: 'metal' }
    for (let i = 0; i <= m; i++) w.limb(at(i / m, 0), at(i / m, 1.02), 0.024, 0.024, { ...steel, level: MIDDLE })
    w.limb(at(0, 1.02), at(1, 1.02), 0.026, 0.026, { ...steel, level: MIDDLE })
    for (const y of [0.24, 0.5, 0.76]) w.limb(at(0, y), at(1, y), 0.012, 0.012, { ...steel, sides: 3, level: NEAR })
  }
  const inset = 0.08
  rail([from + inset, deep - inset], [nose[0] - inset, deep - inset])
  rail([nose[0] - inset, deep - inset], [far[0] - inset, far[1]])
  rail([from + inset, 0.3], [from + inset, deep - inset])
  rail([0.12, 0.35], [0.12, 1.75], floor, 0)
  parasol(side.spot(2.2, 1.2), -1.6, floor, kit.levels)
  // In the picture the left one stands further out, where the game has the lane.
  const post = w.spot(-0.95, 0.95)
  parasol(post, 0.95, 0, kit.levels)
  post.solid({ w: 0.3, d: 0.3, h: 2.5, name: 'parasol' })
}
// A parasol that hangs u metres beside its post. foot: the height the post stands on.
function parasol(s, u, foot, { MIDDLE, NEAR }) {
  const white = { sides: 5, tone: 0xcfcdc8, kind: 'metal' },
    y = floor
  s.limb([0, foot, 0], [0, y + 2.55, 0], 0.04, 0.035, white)
  s.limb([0, y + 2.55, 0], [u, y + 2.95, 0], 0.035, 0.03, white)
  s.post({ x: 0, y: foot, r: 0.22, h: 0.06, tone: 'graphite', sides: 6, level: NEAR })
  // Folded cloth, tied in the middle and wider at its lower end
  for (const [v, r, top, h] of [[0.95, 0.25, 0.15, 0.55], [1.5, 0.15, 0.17, 0.7], [2.2, 0.17, 0.04, 0.62]]) s.post({ x: u, y: y + v, r, top, h, tone: 0x92272e, sides: 7, kind: 'cloth' })
  s.limb([u, y + 2.8, 0], [u, y + 2.97, 0], 0.02, 0.02, { ...white, level: MIDDLE })
}

// ---- Pavement ----
// Everything here is measured from the wall it stands before.
function pavement40(w, kit) {
  const { levels } = kit
  tree(w, -2, 3.6, ash, levels)
  // A low fence of picture boards before the balloon shop. The pictures are left out.
  const f = w.spot(-3.35, 2, 4)
  f.solid({ w: 5.5, d: 0.14, h: 1.1, name: 'boards' })
  for (const [x, wide, tone] of [[-1.4, 2.6, 0x8d8288], [0.75, 1.7, 0x93a9b8], [2.15, 1.1, 0x96405e]]) f.box({ x, y: 0.08, z: -0.03, w: wide - 0.04, h: 1.02, d: 0.06, tone, faces: 'flrkt' })
  f.words([[-2.25, 0.38, 0.045], [-0.55, 0.38, 0.045], [-0.55, 0.82, 0.045], [-2.25, 0.82, 0.045]], { text: 'ՓՈՒՉԻԿՆԵՐ', fg: '#f3e6ea', w: 1.7, h: 0.44 })
  for (const x of [-2.7, -0.1, 2.7]) f.box({ x, z: -0.12, w: 0.05, h: 1.1, d: 0.06, tone: 'steel', kind: 'metal', level: levels.MIDDLE })
  // Balloon-shaped boards on sticks
  for (const [x, r, tone] of [[-0.9, 0.17, 0xa3222b], [0.75, 0.2, 0xa8285a], [1.95, 0.17, 0xc05a34]]) {
    f.box({ x, y: 1.1, z: -0.09, w: 0.025, h: 0.4, d: 0.025, tone: 'steel', level: levels.NEAR })
    f.disc({ x, y: 1.66, z: -0.07, r, tone, sides: 12, upright: true, level: levels.MIDDLE })
  }
  for (const x of [-3.05, 3]) pinkLamp(f.spot(x, 0.05), levels)
}
// Small painted lamp posts with two curled arms, at both ends of the fence.
function pinkLamp(s, { MIDDLE, NEAR }) {
  const tone = 0x9c7f83,
    o = { tone, sides: 5, kind: 'paint' }
  s.solid({ w: 0.24, d: 0.24, h: 2.2, name: 'small lamp' })
  s.post({ r: 0.12, top: 0.07, h: 0.4, tone, sides: 8, level: MIDDLE })
  s.post({ y: 0.4, r: 0.045, top: 0.035, h: 1.75, tone, sides: 6 })
  for (const k of pair) {
    const path = [[0, 1.45], [k * 0.22, 1.3], [k * 0.42, 1.42], [k * 0.44, 1.68]]
    for (let i = 1; i < path.length; i++) s.limb([...path[i - 1], 0], [...path[i], 0], 0.022, 0.02, { ...o, level: NEAR })
    s.post({ x: k * 0.44, y: 1.68, r: 0.05, top: 0.1, h: 0.16, tone: 0xe9dcc4, kind: 'glow', sides: 6, level: MIDDLE })
    s.post({ x: k * 0.44, y: 1.84, r: 0.11, top: 0.02, h: 0.07, tone, sides: 6, level: MIDDLE })
  }
}
// ---- Trees as in the picture, with thin crowns ----
// Limbs as [radius below, radius above, points], leaves as [x, y, z, radius], both from
// the foot of the trunk.
const ash = {
  bark: 0x6d5f52,
  tones: [0x5f4a35, 0x775c40, 0x8a6f50],
  // How many leaves hang around each point close by, further off and far away, and their size.
  count: [[14, 0.15], [5, 0.24], [4, 0.36]],
  limbs: [
    [0.1, 0.07, [[0, -0.1], [-0.12, 1.3], [-0.45, 2.9], [-0.7, 4.2]]],
    [0.06, 0.015, [[-0.7, 4.2], [-0.8, 5.6], [-0.7, 7], [-0.75, 8.3]]],
    [0.035, 0.012, [[-0.5, 3.1], [-1.3, 4.1], [-1.9, 5.2], [-2.2, 6]]],
    [0.035, 0.012, [[-0.62, 3.8], [0.1, 4.8], [0.7, 5.6], [1, 6.5]]],
    [0.03, 0.01, [[-0.78, 5], [-1.4, 6], [-1.6, 7.1]]],
    [0.03, 0.01, [[-0.75, 5.8], [-0.2, 6.7], [0.1, 7.6]]],
    [0.03, 0.01, [[-0.42, 2.8], [0.5, 3.5], [1.3, 3.8]]],
    [0.025, 0.01, [[-0.45, 2.9], [-1.5, 3.4], [-2.3, 3.6]]],
  ],
  leaves: [[-2.1, 5.9, 0, 0.5], [-1.7, 5, 0.2, 0.5], [-1.6, 7, 0.1, 0.45], [-1.3, 6, -0.3, 0.45], [-0.75, 8.1, 0, 0.5], [-0.7, 7, 0.2, 0.45], [0.1, 7.4, 0, 0.45], [-0.3, 6.5, 0.3, 0.4], [1, 6.3, 0.1, 0.5], [0.6, 5.4, -0.2, 0.5], [1.3, 3.9, 0, 0.45], [0.4, 3.6, 0.3, 0.4], [-2.3, 3.7, 0, 0.45], [-1.5, 3.5, 0.2, 0.4], [0.1, 4.8, 0.3, 0.4], [-1.3, 4.2, -0.2, 0.45], [-0.8, 5.5, -0.3, 0.4]],
}
// The large plane tree before 42A, pale and wider than high.
const plane = {
  bark: 0x9a8f7c,
  tones: [0x6f5038, 0x876144, 0x997553],
  count: [[46, 0.15], [16, 0.23], [22, 0.3]],
  limbs: [
    [0.3, 0.22, [[0, -0.1], [0.05, 1.6], [0.25, 3.2]]],
    [0.17, 0.05, [[0.22, 3.1], [-1.6, 4.2], [-3.8, 5], [-6.2, 5.6]]],
    [0.17, 0.04, [[0.25, 3.2], [1.2, 5], [3.2, 6.6], [5.6, 7.6]]],
    [0.15, 0.03, [[0.25, 3.2], [0.1, 5.4], [0.6, 7.8], [0.5, 10.6]]],
    [0.09, 0.03, [[-1.8, 4.3], [-2.5, 6], [-3.4, 7.4], [-3.6, 8.8]]],
    [0.08, 0.02, [[1.7, 5.5], [3.8, 5.7], [6.2, 5.3]]],
    [0.07, 0.02, [[0.3, 6.6], [-0.9, 8.2], [-1.5, 10]]],
    [0.07, 0.02, [[2.4, 6], [2.9, 8], [3.1, 9.6]]],
    [0.06, 0.02, [[-3.4, 4.9], [-4.6, 6.2], [-5.4, 7.3]]],
    [0.05, 0.02, [[0.8, 4.2], [2.2, 4.5], [3.7, 4.2]]],
  ],
  leaves: [[-6.3, 5.7, 0.2, 1.3], [-4.8, 5, -0.6, 1.2], [-5.3, 7.2, 0.3, 1.3], [-3.7, 6.4, 0.7, 1.3], [-3.6, 8.7, 0, 1.3], [-2.2, 7.4, -0.7, 1.3], [-2.4, 5.4, 0.9, 1.1], [-1.6, 9.9, -0.4, 1.4], [-0.8, 8.2, 0.8, 1.2], [0.5, 10.8, 0.1, 1.3], [0.9, 9, -0.8, 1.3], [-0.3, 6.6, -0.9, 1.1], [1.4, 7.3, 0.8, 1.2], [3.1, 9.5, 0, 1.4], [3, 7.8, -0.6, 1.2], [4.4, 7, 0.5, 1.3], [5.7, 7.8, 0.2, 1.3], [6.3, 5.6, 0.1, 1.3], [4.6, 5.3, 0.8, 1.2], [2.4, 5.4, -0.7, 1.1], [3.7, 4.2, 0, 1], [4.7, 8.9, -0.3, 1.1], [-5.8, 4.4, 0.6, 0.9]],
}
function pavement42(w, kit) {
  const { levels } = kit
  tree(w, 29.4, 2.5, plane, levels)
  // A grey poster column and a street lamp stand between the tree and the lane.
  w.advert({ x: 31.4, z: 1.9, turn: -10, text: 'ԹԱՏՐՈՆ', small: 'ամեն երեկո', bg: 'graphite' })
  w.bin({ x: 18.6, z: 3.9 })
  // At the kerb of the lane
  mast(kit.ground(-6211.45, 3035.95, 118), levels)
}
// A tall white mast with one lamp over the avenue and a warning sign.
function mast(s, { MIDDLE, NEAR }) {
  const white = { sides: 7, tone: 0xb9b8b3, kind: 'metal' }
  s.solid({ w: 0.28, d: 0.28, h: 4, name: 'mast' })
  s.post({ r: 0.15, top: 0.08, h: 9.2, tone: 0xb9b8b3, sides: 8, kind: 'metal' })
  s.limb([0, 9.1, 0], [-1.3, 10.2, 1.2], 0.05, 0.04, white)
  s.box({ x: -1.5, y: 10.16, z: 1.1, w: 0.7, h: 0.12, d: 0.28, tone: 0x8f9294, kind: 'metal' })
  s.quad([[-1.8, 10.155, 1.14], [-1.2, 10.155, 1.14], [-1.2, 10.155, 1.34], [-1.8, 10.155, 1.34]], 0xfff0cf, { kind: 'glow', level: MIDDLE })
  const triangle = (r, z, tone) => s.quad([[-r, 2.9 - r * 0.58, z], [r, 2.9 - r * 0.58, z], [0, 2.9 + r * 1.15, z], [0, 2.9 + r * 1.15, z]], tone, { level: MIDDLE })
  triangle(0.44, 0.18, 0xa3282d)
  triangle(0.3, 0.196, 0xd8d6cf)
  s.box({ y: 2.05, z: 0.16, w: 0.5, h: 0.34, d: 0.03, tone: 0xd8d6cf, level: NEAR })
}
function tree(w, x, z, { bark, tones, count, limbs, leaves }, { ALWAYS, MIDDLE, NEAR, CAST, FAR }) {
  const s = w.spot(x, z)
  s.solid({ w: 0.36, d: 0.36, h: 2.5, name: 'tree' })
  s.quad([[-0.6, 0.014, 0.6], [0.6, 0.014, 0.6], [0.6, 0.014, -0.6], [-0.6, 0.014, -0.6]], 0x4d3e2f, { kind: 'plaster', level: MIDDLE })
  for (const [i, [r, top, path]] of limbs.entries())
    for (let j = 1; j < path.length; j++) {
      const thick = (k) => r + ((top - r) * k) / (path.length - 1),
        // Limbs swing a little out of the plane of the picture.
        deep = (k) => (i ? (noise(i * 3.7) - 0.5) * 2.4 * (k / (path.length - 1)) ** 1.5 : 0)
      s.limb([...path[j - 1], deep(j - 1)], [...path[j], deep(j)], thick(j - 1), thick(j), { tone: bark, sides: i ? 5 : 7, level: i ? MIDDLE : ALWAYS })
      // Bare twigs
      for (let q = 0; i && q < 3; q++) {
        const k = (n) => noise(i * 9.1 + j * 4.3 + q * 2.7 + n) - 0.5,
          [a, b] = path[j - 1].map((v, n) => v + (path[j][n] - v) * (0.3 + 0.3 * q)),
          c = deep(j - 1) + (deep(j) - deep(j - 1)) * (0.3 + 0.3 * q)
        s.limb([a, b, c], [a + k(1) * 1.6, b + 0.35 + k(2) * 0.7, c + k(3) * 1.5], 0.014, 0.005, { tone: bark, sides: 3, level: NEAR })
      }
    }
  // Loose leaves: many small pictures close by, a few large ones far away.
  for (const [a, b, c, r] of leaves)
    for (const [q, level] of [NEAR, CAST, FAR].entries()) {
      const [n, size] = count[q]
      for (let i = 0; i < n; i++) {
        const k = (j) => noise(a * 7 + b * 3 + level * 19 + i * 5.3 + j),
          v = 1 - (2 * i + 1) / n,
          across = Math.sqrt(1 - v * v),
          m = r * (0.5 + 0.55 * k(1)),
          [turn, spin, tilt, wide] = [i * 2.4 + k(2), k(3) * 6.3, (k(4) - 0.5) * 2.2, size * r * (0.8 + 0.4 * k(5))]
        const o = [a + Math.cos(turn) * across * m, b + v * m * 0.85, c + Math.sin(turn) * across * m]
        const p = (g, h) => [o[0] + (Math.cos(spin) * g - Math.sin(spin) * Math.sin(tilt) * h) * wide, o[1] + Math.cos(tilt) * h * wide, o[2] + (Math.sin(spin) * g + Math.cos(spin) * Math.sin(tilt) * h) * wide]
        s.leaves([p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], tones[v > 0.3 ? 2 : v > -0.4 ? 1 : 0], 4 + (i % 2), level, undefined, [a, b - r, c])
      }
    }
}
