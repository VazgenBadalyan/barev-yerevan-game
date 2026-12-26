import { noise } from '../kit.js'

// Abovyan 8, the brown tuff mansion of 1896 with the carved wooden door. Today the
// PAUL bakery is in its middle and right part.
//
// Seen in twelve photographs of 2014 and 2015, when the house stood empty. Four of them
// were used to work out where the photographer stood. All sizes below come from there
// and are good to about 0.1 m. The real street falls 0.6 m along the front, the game is
// flat here, so all heights count from the middle of the slope.
// The bakery itself is from the map data of 2026 and from the game before: sign, black
// awnings and lit windows. Nobody has seen its real sign for this file. It is fitted
// into the old openings, and nothing of it hides an arch or a column. The brown paper
// behind the upper windows of the front is from the photographs.
// Guesses: which windows belong to the bakery, the side wall beyond its first ten
// metres, and that no poster boxes stand here any more (there were two in 2015).
const house = 475880211
const long = 21.145 // the front
const a = 5.42 // here the left part ends and the middle begins
const b = 15.32 // and here the right part begins
const step = 0.28 // how far the outer parts stand before the middle
const turn = 0.2 // the same for the first part of the side wall

export const takes = [[house, 0, 5]]
export const clear = [{ from: [-5981.4, 3498.3], to: [-5996.4, 3513.8], width: 3.4, pave: true }]
export const places = [
  { name: 'Abovyan 8, part with the carved door', wall: [house, 5], part: 'left' },
  { name: 'Abovyan 8, middle with the balcony', wall: [house, 5], part: 'middle' },
  { name: 'Abovyan 8, right part with the bakery', wall: [house, 5], part: 'right' },
  { name: 'Abovyan 8, side near the corner', wall: [house, 0], part: 'corner' },
  { name: 'Abovyan 8, side further back', wall: [house, 0], part: 'side' },
  { name: 'pavement before Abovyan 8', wall: [house, 5], part: 'pavement' },
  { name: 'pots round the corner', wall: [house, 0], part: 'pots' },
]

const tuff = 0x6c5e51
const other = 0x736557 // every second stone of an arch
const pale = 0x7d6e5f // edges that catch the light
const deep = 0x473d34 // joints and shaded grounds
const dirt = 0x52473d // the foot of the house
const worn = 0x92836d // where the crust has come off
const wood = 0x5e4232 // window frames
const carving = 0x7d6148
const carved = 0x5a4534 // the ground behind the carving
const polished = 0x907255
const paper = [0x7c634f, 0x715945, 0x896f58] // what hangs behind the upper windows
const zinc = 0x77716a
const black = 0x1d1b19

// Heights: ledge under the windows, belt between the floors, ledge upstairs, frieze.
const sill = 1.46
const belt = 4.75
const upper = 6.12
const frieze = 9.3
const eaves = 10.42
// The joints between the rows of stones, for each part of the house.
const rows = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n)
const sideRows = rows(sill, belt, 10)
const doorRows = [1.46, 1.83, 2.2, 2.57, 2.94, 3.3, 3.66, 4.03, 4.4, belt]
const windowRows = [1.46, 1.796, 2.132, 2.468, 2.804, 3.14, 3.58, 4.06, 4.45, belt]
const upperRows = rows(upper, frieze, 10)

const bays = [6.31, 8.33, 10.35, 12.37, 14.39] // the five arches of the middle
const doorBay = 2
const gate = { x: 2.58, r: 0.81, spring: 2.86, from: 0.02 }
const trio = { left: [1.25, 2.58, 3.91], right: [16.95, 18.28, 19.61] }
const recess = { left: [0.6, 4.56], right: [16.28, 20.28] }

export function build(at, place, kit) {
  parts[place.part](at, kit)
}

// ---- Stones ----
const rim = 0.045
const edge = 0.065 // the plain strip between an opening and the raised stones
// One raised stone with sloping rims. points: from the lower left corner, anticlockwise.
// faces: its front in pieces of four corners. wrap: [x, 1 or -1], there the stone turns
// a corner of the house and has no rim. row: the front shows upright joints.
function stone(s, points, { MIDDLE, ALWAYS }, { z = 0, d = 0.06, faces = [[0, 1, 2, 3]], wrap = null, tone = tuff, row = false } = {}) {
  const n = points.length,
    turned = (p) => wrap && Math.abs(p[0] - wrap[0]) < 1e-6
  const normal = (i) => {
    const [p, q] = [points[i], points[(i + 1) % n]],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1
    return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]
  }
  const inner = points.map((p, i) => {
    const [u, v] = [normal((i + n - 1) % n), normal(i)],
      k = rim / Math.max(0.35, 1 + u[0] * v[0] + u[1] * v[1])
    return [turned(p) ? p[0] + wrap[1] * d : p[0] + (u[0] + v[0]) * k, p[1] + (turned(p) ? Math.sign(u[1] + v[1]) * rim : (u[1] + v[1]) * k), z + d]
  })
  // Each row takes its joints from another line of the stone pattern.
  const line = Math.round(points[0][1] * 3) + 5
  for (const f of faces) {
    const quad = f.map((i) => inner[i])
    s.quad(quad, tone, row ? { kind: 'ashlar', course: 0.9, level: ALWAYS, uv: quad.map(([x, y]) => [x + line, line * 0.9 + 0.25 + (y - inner[0][1])]) } : { kind: 'plaster', level: ALWAYS })
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    if (turned(points[i]) && turned(points[j])) continue
    const up = normal(i)[1]
    s.quad([[...points[i], z], [...points[j], z], inner[j], inner[i]], up < -0.5 ? pale : up > 0.5 ? deep : tuff, { level: MIDDLE })
  }
}
const straight = (s, l, r, lo, hi, L, more = {}) => stone(s, [[l, lo + 0.012], [r, lo + 0.012], [r, hi - 0.012], [l, hi - 0.012]], L, { row: true, ...more })
function stack(s, l, r, ys, L, more) {
  for (let i = 1; i < ys.length; i++) straight(s, l, r, ys[i - 1], ys[i], L, more)
}
// The narrow side of a part that stands forward: at x, facing right (1) or left (-1).
function cheek(w, x, side, depth, ys, L) {
  const s = side > 0 ? w.spot(x, depth, -90) : w.spot(x, 0, 90)
  s.Y = w.Y
  stack(s, 0, depth, ys, L, { wrap: side > 0 ? [0, -1] : [depth, 1] })
}

// Stones that bend from the rows into a round arch. An arch is { x, r, spring }, null
// means the end of the wall. joints: [height, distance of the bend from the middle of
// the arch, angle where the joint meets the opening].
const angle = Math.PI / 180
function meet({ x, r, spring }, side, [y, bend, a]) {
  const e = r + edge
  if (bend === null) return [[x + side * Math.sqrt(e * e - Math.max(0, y - spring) ** 2), y]]
  return [[x + side * e * Math.cos(a * angle), spring + e * Math.sin(a * angle)], [x + side * bend, y]]
}
function bent(s, from, to, joints, L, { left = null, right = null, ...more } = {}) {
  for (let i = 1; i < joints.length; i++) {
    const gap = 0.012
    const chain = (arch, side, j, up) => (arch ? meet(arch, side, j) : [[side > 0 ? from : to, j[0]]]).map(([x, y]) => [x, y + up * gap])
    // From the arch on the left to the one on the right, below and then back above.
    const low = [chain(left, 1, joints[i - 1], 1), chain(right, -1, joints[i - 1], 1)],
      high = [chain(left, 1, joints[i], -1), chain(right, -1, joints[i], -1)]
    const points = [...low[0], ...low[1].reverse(), ...high[1], ...high[0].reverse()]
    const at = (p) => points.indexOf(p),
      last = (list) => list.at(-1)
    const faces = [[at(last(low[0])), at(low[1][0]), at(last(high[1])), at(high[0][0])]]
    if (left) faces.push([at(low[0][0]), at(last(low[0])), at(high[0][0]), at(last(high[0]))])
    if (right) faces.push([at(low[1][0]), at(last(low[1])), at(high[1][0]), at(last(high[1]))])
    stone(s, points, L, { ...more, faces })
  }
}
// The plain strip round an opening, from the height "from" upwards.
function border(s, { x, r, spring, from }, { MIDDLE }, z = 0) {
  const o = { kind: 'plaster', level: MIDDLE },
    p = (i, e) => [x - Math.cos((i * Math.PI) / 12) * e, spring + Math.sin((i * Math.PI) / 12) * e, z + 0.02]
  for (let i = 0; i < 12; i++) s.quad([p(i, r), p(i + 1, r), p(i + 1, r + edge + 0.03), p(i, r + edge + 0.03)], tuff, o)
  for (const k of [-1, 1]) s.sheet(x + k * (r + edge / 2 + 0.015), from, z + 0.02, edge + 0.03, spring - from, tuff, MIDDLE, 'plaster')
}
// The three long wedge stones over an arch.
function keys(s, arch, top, [low, high], L, z = 0) {
  const { x, r, spring } = arch,
    foot = (u, e = edge) => [x + u, spring + Math.sqrt((r + e) ** 2 - u * u)]
  border(s, arch, L, z)
  for (const k of [-1, 1]) {
    const [p, q] = [k * low * 0.38, k * low].sort((m, n) => m - n),
      [t, v] = [k * high * 0.34, k * high].sort((m, n) => m - n)
    stone(s, [foot(p), foot(q), [x + v - 0.01, top], [x + t + 0.01, top]], L, { z })
  }
  stone(s, [foot(-low * 0.34, -0.03), foot(low * 0.34, -0.03), [x + high * 0.32, top], [x - high * 0.32, top]], L, { z, d: 0.11, tone: pale })
}

// ---- Mouldings ----
// A part of the front: where it begins and ends, how far it stands out, and at which
// ends its mouldings run round a corner.
const piece = {
  left: { l: 0, r: a, z: step, ends: [1, 1] },
  middle: { l: a, r: b, z: 0, ends: [0, 0] },
  right: { l: b, r: long + turn, z: step, ends: [1, 1] },
}
// One strip along a part. gaps: [from, to] for the doors.
function strip(s, p, y, h, out, { tone = tuff, level, faces = 'flrtb', gaps = [], kind = 'plaster' } = {}) {
  let from = p.l - p.ends[0] * out
  const to = p.r + p.ends[1] * out
  for (const [l, r] of [...gaps, [to, to]]) {
    if (l > from) s.box({ x: (from + l) / 2, y, w: l - from, h, d: p.z + out, tone, kind, faces, level })
    from = r
  }
}
// The foot of the house: a plain base, a round moulding, blocks and the heavy ledge.
function foot(s, p, L, { gaps = [], blocks, patches = true }) {
  const { MIDDLE } = L
  strip(s, p, -0.3, 0.64, 0.15, { tone: dirt, gaps, faces: 'flrt' })
  strip(s, p, 0.34, 0.09, 0.12, { tone: tuff, gaps, level: MIDDLE })
  strip(s, p, 0.43, 0.2, 0.09, { tone: dirt, gaps, level: MIDDLE })
  strip(s, p, 0.63, 0.1, 0.13, { tone: tuff, gaps, level: MIDDLE })
  strip(s, p, 1.25, 0.08, 0.07, { tone: deep, gaps, level: MIDDLE })
  strip(s, p, 1.33, 0.145, 0.15, { tone: pale, gaps })
  for (const [l, r, d = 0.06] of blocks) stone(s, [[l, 0.8], [r, 0.8], [r, 1.22], [l, 1.22]], L, { z: p.z, d, tone: dirt })
  if (patches) for (const [i, [l, r, d = 0.06]] of blocks.entries()) scars(s, l + 0.05, r - 0.05, p.z + d, i, L)
}
// Weather has taken the dark crust off some stones: ragged light places below the ledge
// or above the round moulding, brighter inside.
function scars(s, l, r, z, i, { MIDDLE, NEAR }) {
  const k = (n) => noise(s.seed + i * 7.3 + n * 3.1 + l)
  if (k(0) < 0.35) return
  const w = (r - l) * (0.35 + 0.6 * k(1)),
    x = l + (r - l - w) * k(2),
    n = Math.max(4, Math.round(w / 0.1)),
    [start, way] = k(3) > 0.3 ? [1.175, -1] : [0.845, 1]
  for (const [part, tone, level] of [[1, 0x62564a, MIDDLE], [0.6, worn, NEAR]]) {
    // Neighbours are alike, or it would look like teeth.
    const reach = (j) => (0.03 + 0.17 * k(4)) * Math.sin((Math.PI * j) / n) ** 0.3 * (0.55 + 0.45 * (k(j + 5) + k(j + 6)) * 0.5) * part,
      d = z + 0.034 - part * 0.017,
      points = Array.from({ length: n + 1 }, (_, j) => [x + w * (0.5 + (j / n - 0.5) * part + (j % n ? 0.03 * (k(j + 20) - 0.5) : 0)), start + way * reach(j)])
    if (way > 0) points.reverse()
    for (let j = 0; j < n; j++) s.quad([[...points[j], d], [...points[j + 1], d], [points[j + 1][0], start, d], [points[j][0], start, d]], tone, { kind: 'plaster', level })
  }
}
// Small teeth in a dark line.
function teeth(s, l, r, y, h, z, pitch, { NEAR }) {
  const n = Math.round((r - l) / pitch)
  for (let i = 0; i < n; i++) s.sheet(l + ((i + 0.5) / n) * (r - l), y, z, ((r - l) / n) * 0.58, h, pale, NEAR)
}
function beltOf(s, p, L) {
  const { MIDDLE } = L
  strip(s, p, belt - 0.04, 0.12, 0.08, { level: MIDDLE })
  strip(s, p, belt + 0.08, 0.13, 0.06, { tone: deep, level: MIDDLE })
  strip(s, p, belt + 0.21, 0.09, 0.2, {})
  strip(s, p, belt + 0.3, 0.13, 0.3, { tone: pale })
  teeth(s, p.l - p.ends[0] * 0.06, p.r + p.ends[1] * 0.06, belt + 0.1, 0.09, p.z + 0.076, 0.095, L)
}
// Upstairs the windows stand on blocks with a ledge.
function pedestal(s, p, L, { gaps = [], blocks }) {
  const { MIDDLE } = L
  strip(s, p, belt + 0.43, 0.22, 0.1, { gaps })
  strip(s, p, 5.9, 0.07, 0.05, { gaps, tone: deep, level: MIDDLE })
  strip(s, p, 5.97, 0.165, 0.13, { gaps, tone: pale })
  for (const [l, r, d = 0.06] of blocks) stone(s, [[l, 5.44], [r, 5.44], [r, 5.88], [l, 5.88]], L, { z: p.z, d })
}
// Frieze and cornice. panels: [from, to] of the carved fields, brackets: their middles.
function crown(s, p, L, { panels = [], brackets = [], braid = true }) {
  const { MIDDLE, NEAR } = L
  strip(s, p, frieze, 0.07, 0.04, { level: MIDDLE })
  strip(s, p, frieze + 0.1, 0.08, 0.08, { level: MIDDLE })
  strip(s, p, frieze + 0.21, 0.09, 0.12, { tone: pale, level: MIDDLE })
  strip(s, p, 9.92, 0.06, 0.07, { level: MIDDLE })
  strip(s, p, 9.98, 0.13, 0.05, { tone: deep, level: MIDDLE })
  strip(s, p, 10.11, 0.16, 0.15, { level: MIDDLE })
  teeth(s, p.l, p.r, 10.0, 0.085, p.z + 0.066, 0.1, L)
  for (const [l, r] of panels) {
    const [y, h, z] = [9.645, 0.24, p.z + 0.036]
    s.box({ x: (l + r) / 2, y: y - 0.02, z: p.z, w: r - l + 0.05, h: h + 0.04, d: 0.018, tone: deep, faces: 'f', level: MIDDLE })
    if (braid) s.quad([[l, y, z], [r, y, z], [r, y + h, z], [l, y + h, z]], 0x837669, { kind: 'carved', level: MIDDLE, uv: [[0, 0], [(r - l) / 0.9, 0], [(r - l) / 0.9, 0.999], [0, 0.999]] })
    else s.sheet((l + r) / 2, y, z, r - l, h, tuff, MIDDLE, 'plaster')
  }
  strip(s, p, eaves, 0.13, 0.6, { tone: tuff })
  strip(s, p, eaves + 0.13, 0.2, 0.66, { tone: 0x5a5047 })
  strip(s, p, eaves + 0.33, 0.165, 0.74, { tone: 0x57493f })
  for (const x of brackets) {
    s.box({ x, y: eaves - 0.15, z: p.z, w: 0.17, h: 0.15, d: 0.42, tone: tuff, faces: 'flrb', level: MIDDLE })
    s.sheet(x, eaves - 0.13, p.z + 0.436, 0.13, 0.11, pale, NEAR)
  }
}
// Low posts on the roof with turned balusters between some of them.
function parapet(s, posts, rails, { MIDDLE, FAR }) {
  const [foot, top] = [10.88, 11.85]
  for (const [l, r, tall = 0] of posts) {
    const o = { x: (l + r) / 2, z: -0.42, tone: tuff, kind: 'plaster' }
    s.box({ ...o, y: foot, w: r - l, h: top + tall - 0.14 - foot, d: 0.42, faces: 'flrk' })
    s.box({ ...o, y: top + tall - 0.14, z: -0.47, w: r - l + 0.1, h: 0.14, d: 0.52, tone: pale, faces: 'flrktb' })
  }
  for (const [l, r] of rails) {
    const [x, w] = [(l + r) / 2, r - l]
    s.box({ x, y: 11.55, z: -0.32, w, h: 0.15, d: 0.22, tone: tuff, kind: 'plaster', faces: 'fktb' })
    s.box({ x, y: foot, z: -0.32, w, h: 0.12, d: 0.22, tone: tuff, faces: 'fkt', level: MIDDLE })
    const n = Math.max(2, Math.round(w / 0.25))
    for (let i = 0; i < n; i++)
      for (const [y, r1, r2, h] of [[foot + 0.12, 0.05, 0.095, 0.2], [foot + 0.32, 0.095, 0.045, 0.24]]) s.post({ x: l + ((i + 0.5) / n) * w, y, z: -0.21, r: r1, top: r2, h, tone: tuff, sides: 5, level: MIDDLE })
    s.sheet(x, foot, -0.21, w, 0.7, tuff, FAR)
  }
}

// ---- Carved pieces ----
const petal = (s, [x, y], [u, v], wide, z, tone, level) => {
  const l = Math.hypot(u - x, v - y) || 1,
    [p, q] = [((v - y) / l) * wide, (-(u - x) / l) * wide],
    [m, n] = [x + (u - x) * 0.6, y + (v - y) * 0.6]
  s.quad([[x, y, z], [m + p, n + q, z], [u, v, z], [m - p, n - q, z]], tone, { level })
}
// Leaves spread from a knob in the middle and fill the field under each window.
function wings(s, x, y, w, h, z, { MIDDLE, NEAR }) {
  s.sheet(x, y, z, w, h, 0x554a41, MIDDLE)
  const [u, v] = [w / 2 - 0.02, h / 2 - 0.02],
    c = [x, y + h / 2]
  const tips = w > 0.8 ? [[1, 0], [1, 0.62], [0.94, 1], [0.6, 1], [0.3, 1], [0, 1]] : [[1, 0], [1, 0.8], [0.62, 1], [0, 1]]
  for (const [i, [m, n]] of tips.entries())
    for (const [k, e] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) if ((m || k > 0) && (n || e > 0)) petal(s, [c[0] + k * m * 0.05, c[1] + e * n * 0.05], [c[0] + k * m * u, c[1] + e * n * v], 0.045 + 0.02 * m, z + (i % 2 ? 0.034 : 0.016), i % 2 ? 0x7a6d61 : 0x6e6258, NEAR)
  s.disc({ x, y: c[1], z: z + 0.052, r: h * 0.16, tone: pale, sides: 8, upright: true, level: NEAR })
}
// Round the corner that field is only a sunken panel in a frame.
function panel(s, x, w, z, { MIDDLE }) {
  s.box({ x, y: 5.42, z, w, h: 0.48, d: 0.03, tone: tuff, kind: 'plaster', faces: 'flr' })
  s.sheet(x, 5.49, z + 0.045, w - 0.16, 0.34, 0x594d43, MIDDLE, 'plaster')
}
function rosette(s, x, y, r, z, { MIDDLE, NEAR }) {
  s.disc({ x, y, z, r, tone: deep, sides: 10, upright: true, level: MIDDLE })
  for (let i = 0; i < 8; i++) {
    const t = (i * Math.PI) / 4
    petal(s, [x, y], [x + Math.cos(t) * r * 0.96, y + Math.sin(t) * r * 0.96], r * 0.2, z + 0.02, pale, NEAR)
  }
  s.disc({ x, y, z: z + 0.036, r: r * 0.24, tone: tuff, sides: 6, upright: true, level: NEAR })
}
// A round column, half in the wall, and a capital with two scrolls. Those of the front
// have grooves, those round the corner are smooth.
function column(s, x, lo, hi, z, L, smooth) {
  const { MIDDLE, NEAR } = L,
    r = 0.135,
    [from, to] = [lo + 0.2, hi - 0.24]
  s.box({ x, y: lo, z: z - 0.18, w: 0.37, h: 0.07, d: 0.37, tone: tuff, faces: 'flrt', level: MIDDLE })
  s.post({ x, y: lo + 0.07, z, r: 0.185, top: 0.16, h: 0.13, tone: pale, sides: 10, level: MIDDLE })
  const p = (t, y, k) => [x + Math.sin(t) * r * k, y, z + Math.cos(t) * r * k]
  const n = 7,
    each = (210 / n) * angle,
    cut = smooth ? 1 : 0.7
  for (let i = 0; i < n; i++) {
    const t = -105 * angle + i * each
    s.quad([p(t, from, 1), p(t + each * cut, from, 1), p(t + each * cut, to, 0.92), p(t, to, 0.92)], i % 2 || smooth ? tuff : other, { kind: 'plaster' })
    if (!smooth) s.quad([p(t + each * 0.7, from, 0.97), p(t + each, from, 0.97), p(t + each, to, 0.89), p(t + each * 0.7, to, 0.89)], deep, { level: MIDDLE })
  }
  s.box({ x, y: to, z: z - 0.16, w: 0.3, h: 0.12, d: 0.31, tone: tuff, faces: 'flrb', level: MIDDLE })
  s.box({ x, y: hi - 0.09, z: z - 0.18, w: 0.42, h: 0.09, d: 0.36, tone: pale, faces: 'flrtb', level: MIDDLE })
  for (const k of [-1, 1]) {
    s.disc({ x: x + k * 0.16, y: hi - 0.16, z: z + 0.17, r: 0.085, tone: pale, sides: 10, upright: true, level: MIDDLE })
    s.disc({ x: x + k * 0.16, y: hi - 0.16, z: z + 0.186, r: 0.045, tone: deep, sides: 6, upright: true, level: NEAR })
  }
}

// ---- Windows ----
// Upstairs most windows of the front had brown paper or a blind behind the glass. It
// hangs in two tones, as the light falls on it. In the evening some of the rooms are lit.
function blind(w, x, y, width, top, z) {
  const k = (n) => noise(x * 5.1 + n),
    half = y + (top - y) * (0.35 + 0.3 * k(1)),
    n = Math.floor(k(2) * 3)
  for (const [lo, hi, tone] of [[y, half, paper[n]], [half, top, paper[(n + 1) % 3]]]) w.sheet(x, lo, z + 0.015, width, hi - lo, tone, undefined, k(3) > 0.5 ? 'glow' : 'cloth')
}
// A wide arch with two leaves and a round light above them.
function wideWindow(w, x, y, top, { MIDDLE }, { width = 1.3, closed = false, ...more } = {}) {
  const h = top - y,
    lower = h - width / 2 - 0.05
  w.window({ x, y, w: width, h, depth: 0.26, arch: true, panes: 'one', frame: wood, sill: null, ...more })
  if (closed) blind(w, x, y, width, top, -0.26)
  w.sheet(x, y, -0.213, 0.12, lower, wood, MIDDLE)
  for (const k of [-1, 1]) w.sheet(x + k * (width / 2 - 0.1), y, -0.214, 0.06, h - 0.35, carved, MIDDLE)
  w.box({ x, y: y + lower - 0.04, z: -0.26, w: width, h: 0.1, d: 0.07, tone: wood, faces: 'ftb', level: MIDDLE })
}
// Three narrow arches between columns, in a sunken field between two pillars. The field
// lies so deep that no column stands out before the pillars.
const field = { front: 0.06, side: 0 }
function arcade(w, xs, y, spring, L, { on = 'front', shop, rich } = {}) {
  const { MIDDLE, NEAR } = L,
    [r, inner, outer] = [0.42, 0.5, 0.74],
    ground = field[on],
    gap = xs.length > 1 ? (xs[1] - xs[0]) / 2 : 0.6
  for (const [i, x] of xs.entries()) {
    w.window({ x, y, w: r * 2, h: spring + r - y, depth: 0.2, arch: true, panes: 'one', frame: wood, sill: null, goods: shop ? 'bakery' : 'home', seed: i })
    if (!shop && on === 'front') blind(w, x, y, r * 2, spring + r, -0.2)
    w.box({ x, y: spring - 0.12, z: -0.2, w: r * 2, h: 0.09, d: 0.06, tone: wood, faces: 'ftb', level: MIDDLE })
    // The rings are a little wider than the space, so each ends where the next begins.
    const p = (j, e, z) => [x + Math.min(gap, Math.max(-gap, Math.cos(Math.PI * (1 - j / 12)) * e)), spring + Math.sin(Math.PI * (1 - j / 12)) * e, z]
    for (let j = 0; j < 12; j++) {
      const front = ground + 0.07
      w.quad([p(j, inner, front), p(j + 1, inner, front), p(j + 1, outer, front), p(j, outer, front)], j % 2 ? tuff : other, { kind: 'plaster' })
      w.quad([p(j, inner, ground), p(j + 1, inner, ground), p(j + 1, inner, front), p(j, inner, front)], deep, { level: MIDDLE })
      if (rich) w.quad([p(j, outer, front), p(j + 1, outer, front), p(j + 1, outer + 0.035, ground), p(j, outer + 0.035, ground)], pale, { level: MIDDLE })
    }
  }
  // The outer columns lean on the pillars.
  for (const x of [xs[0] - gap + 0.06, ...xs.slice(1).map((x) => x - gap), xs.at(-1) + gap - 0.06]) {
    column(w, x, y, spring, ground, L, on === 'side')
    // Small leaves where two arches meet
    if (rich) for (const [u, v] of [[-0.17, 0.72], [0, 0.78], [0.17, 0.72]]) petal(w, [x, spring + 0.52], [x + u, spring + v], 0.05, ground + 0.09 + Math.abs(u) * 0.1, pale, NEAR)
  }
}
// The inner sides of the two pillars beside such a field.
function reveal(w, l, r, lo, hi, out) {
  for (const [x, k] of [[l, 1], [r, -1]]) w.side(x + k * 0.016, lo, hi, 0, out, k, tuff, { kind: 'plaster' })
}
// The pointed band round the upper arches of the middle, and a flower between two.
function hood(w, x, { MIDDLE }) {
  const [r, spring, foot] = [0.68, 8.2, 8.18],
    n = 14,
    z = 0.06
  const at = (i) => {
    const t = Math.PI * (1 - i / n),
      [c, s] = [Math.cos(t), Math.sin(t)]
    return { in: [x + c * r, spring + s * r], out: [x + c * 1.0, foot + s * 1.04 + 0.07 * Math.max(0, 1 - Math.abs(c) / 0.35)] }
  }
  for (let i = 0; i < n; i++) {
    const [p, q] = [at(i), at(i + 1)],
      far = ([u, v], e) => [x + (u - x) * e, foot + (v - foot) * e, z + 0.03]
    w.quad([[...p.in, z], [...q.in, z], [...q.out, z], [...p.out, z]], i % 2 ? tuff : other, { kind: 'plaster' })
    w.quad([[...p.in, 0], [...q.in, 0], [...q.in, z], [...p.in, z]], deep, { level: MIDDLE })
    w.quad([far(p.out, 0.95), far(q.out, 0.95), far(q.out, 1), far(p.out, 1)], pale, { level: MIDDLE })
  }
}
// A black awning inside an opening, under its round light.
function shade(w, x, width) {
  const y = 3.04,
    p = (k, v, z) => [x + (k * width) / 2, v, z]
  w.awning({ x, y, w: width, out: 0.85, drop: 0.36, valance: 0.17, tone: black })
  // Its cloth begins at the window frame.
  w.quad([p(-1, y, 0.03), p(1, y, 0.03), p(1, y + 0.08, -0.19), p(-1, y + 0.08, -0.19)], black, { kind: 'cloth' })
}

// ---- The carved door ----
function carvedDoor(w, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    { x, r, spring } = gate,
    z = -0.1
  w.hole({ x, y: 0.02, w: r * 2, h: spring + r - 0.02, depth: 0.1, arch: r, tone: deep })
  kit.doors.push({ ...w.at(x, 1), name: 'carved door' })
  w.sheet(x, 0.02, z, r * 2, spring + r - 0.02, carved, undefined, 'wood')
  const box = (u, y, width, h, d, tone = carving, level = MIDDLE, faces = 'flrtb') => w.box({ x: x + u, y, z, w: width, h, d, tone, kind: 'wood', faces, level })
  for (const k of [-1, 1]) box(k * (r - 0.05), 0.02, 0.1, spring - 0.02, 0.09)
  box(0, 0.02, 0.07, spring - 0.04, 0.1)
  box(0, spring - 0.06, r * 2, 0.11, 0.12)
  for (let i = 0; i < 16; i++) w.sheet(x - r + 0.07 + i * 0.099, spring - 0.05, z + 0.136, 0.05, 0.055, carved, NEAR)
  // Little figures, one above the other, on the post between the leaves
  for (let i = 0; i < 6; i++) w.disc({ x, y: 0.5 + i * 0.42, z: z + 0.116, r: 0.036, tone: polished, sides: 6, upright: true, level: NEAR })
  const plait = (u, y, width, h) => {
    const [l, t, d] = [x + u - width / 2, y + h, z + 0.03]
    // The braided borders use the carved band of the kit, upright where they are tall.
    const uv = h > width ? [[0, 0], [0, 0.999], [h / 0.42, 0.999], [h / 0.42, 0]] : [[0, 0], [width / 0.42, 0], [width / 0.42, 0.999], [0, 0.999]]
    w.quad([[l, y, d], [l + width, y, d], [l + width, t, d], [l, t, d]], carving, { kind: 'carved', uv, level: MIDDLE })
  }
  for (const k of [-1, 1]) {
    const c = k * 0.375, // middle of a leaf
      [half, low, mid, high] = [0.23, 0.22, 0.96, 2.62]
    for (const e of [-1, 1]) plait(c + e * (half + 0.055), low, 0.1, high - low + 0.1)
    for (const [y, h] of [[0.86, 0.1], [2.63, 0.1], [0.1, 0.11]]) plait(c, y, half * 2, h)
    // The upper field: a round head over a lattice with a bird in every opening
    for (const e of [-1, 1]) box(c + e * half, mid, 0.03, high - mid, 0.05)
    for (const y of [mid, high - 0.03]) box(c, y, half * 2, 0.03, 0.05)
    for (let i = 1; i < 4; i++) box(c - half + (i * half) / 2, mid + 0.34, 0.022, 1.13, 0.032, carving, NEAR, 'f')
    for (let i = 0; i < 10; i++) {
      const y = mid + 0.34 + i * 0.124
      box(c, y, half * 2, 0.022, 0.034, carving, NEAR, 'f')
      if (i < 9) for (let j = 0; j < 4; j++) petal(w, [x + c - half + 0.03 + j * 0.115, y + 0.04], [x + c - half + 0.105 + j * 0.115, y + 0.095], 0.018, z + 0.036, polished, NEAR)
    }
    const head = Array.from({ length: 7 }, (_, i) => [Math.cos((i * Math.PI) / 6) * (half - 0.03), Math.sin((i * Math.PI) / 6) * 0.2])
    for (let i = 1; i < 7; i++) w.quad([[x + c + head[i - 1][0], high - 0.24 + head[i - 1][1], z + 0.048], [x + c + head[i - 1][0] * 0.86, high - 0.24 + head[i - 1][1] * 0.86, z + 0.048], [x + c + head[i][0] * 0.86, high - 0.24 + head[i][1] * 0.86, z + 0.048], [x + c + head[i][0], high - 0.24 + head[i][1], z + 0.048]].reverse(), polished, { kind: 'wood', level: NEAR })
    for (const e of [-1, 1]) {
      // Two birds below and two at the ring above
      petal(w, [x + c + e * 0.03, mid + 0.08], [x + c + e * 0.2, mid + 0.29], 0.055, z + 0.034, polished, NEAR)
      petal(w, [x + c + e * 0.2, mid + 0.07], [x + c + e * 0.07, mid + 0.2], 0.03, z + 0.05, carving, NEAR)
      petal(w, [x + c + e * 0.1, high - 0.07], [x + c + e * 0.21, high - 0.14], 0.03, z + 0.034, polished, NEAR)
    }
    // The lower field: a wheel with leaves
    const m = [x + c, 0.54]
    for (const [q, tone, d] of [[0.225, carving, 0.016], [0.18, carved, 0.032], [0.15, polished, 0.048], [0.125, carved, 0.064]]) w.disc({ x: m[0], y: m[1], z: z + d, r: q, tone, sides: 14, upright: true, level: NEAR })
    for (let i = 0; i < 8; i++) petal(w, m, [m[0] + Math.cos(i * 0.785) * 0.12, m[1] + Math.sin(i * 0.785) * 0.12], 0.024, z + 0.08, polished, NEAR)
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) petal(w, [m[0] + u * 0.215, m[1] + v * 0.29], [m[0] + u * 0.1, m[1] + v * 0.24], 0.04, z + 0.034, carving, NEAR)
  }
  // Two animals and a medallion over scrolls, in the round head
  const flat = (points, thick, tone = carving, d = 0.03) => {
    for (let i = 1; i < points.length; i++) {
      const [[p, q], [u, v]] = [points[i - 1], points[i]],
        l = Math.hypot(u - p, v - q) || 1,
        [m, n] = [(-(v - q) / l) * thick, ((u - p) / l) * thick]
      w.quad([[x + p - m, q - n, z + d], [x + u - m, v - n, z + d], [x + u + m, v + n, z + d], [x + p + m, q + n, z + d]], tone, { level: NEAR, kind: 'wood' })
    }
  }
  const curl = (u, y, q, from, to, n = 9) => Array.from({ length: n + 1 }, (_, i) => {
    const t = from + ((to - from) * i) / n,
      e = q * (1 - (0.62 * i) / n)
    return [u + Math.cos(t) * e, y + Math.sin(t) * e]
  })
  flat(Array.from({ length: 13 }, (_, i) => [Math.cos((i * Math.PI) / 12) * (r - 0.05), spring + 0.05 + Math.sin((i * Math.PI) / 12) * (r - 0.05)]), 0.045)
  for (const k of [-1, 1]) {
    flat(curl(k * 0.33, spring + 0.21, 0.15, k > 0 ? 3.6 : -0.46, k > 0 ? -2.6 : 5.74), 0.02)
    flat(curl(k * 0.6, spring + 0.17, 0.09, k > 0 ? 0 : 3.14, k > 0 ? 5.6 : -2.46, 7), 0.018)
    flat([[0, spring + 0.33], [k * 0.12, spring + 0.24], [k * 0.22, spring + 0.1], [k * 0.45, spring + 0.07]], 0.022)
    // Body, neck with a head, wing and legs
    petal(w, [x + k * 0.56, spring + 0.36], [x + k * 0.16, spring + 0.52], 0.085, z + 0.036, polished, NEAR)
    flat([[k * 0.22, spring + 0.5], [k * 0.17, spring + 0.62], [k * 0.09, spring + 0.64]], 0.03, polished, 0.05)
    petal(w, [x + k * 0.36, spring + 0.44], [x + k * 0.6, spring + 0.52], 0.035, z + 0.052, carving, NEAR)
    for (const u of [0.24, 0.5]) flat([[k * u, spring + 0.42], [k * (u + 0.03), spring + 0.34]], 0.016, polished, 0.036)
  }
  w.disc({ x, y: spring + 0.42, z: z + 0.05, r: 0.1, tone: carving, sides: 12, upright: true, level: NEAR })
  w.disc({ x, y: spring + 0.42, z: z + 0.066, r: 0.07, tone: carved, sides: 10, upright: true, level: NEAR })
  // The white globe before the keystone
  const g = w.spot(x, step + 0.26)
  g.Y = w.Y
  for (const [y, r1, r2, h] of [[3.79, 0.04, 0.09, 0.04], [3.83, 0.09, 0.115, 0.05], [3.88, 0.115, 0.115, 0.05], [3.93, 0.115, 0.085, 0.055], [3.985, 0.085, 0.02, 0.035]]) g.post({ y, r: r1, top: r2, h, sides: 10, tone: 0xded8ca, kind: 'glow', level: MIDDLE })
  w.box({ x, y: 3.82, z: step, w: 0.05, h: 0.05, d: 0.2, tone: 'iron', level: NEAR })
}

// The blue plate: the street in two scripts with a line between, the number beside them.
function numberPlate(w, x, y, z, { MIDDLE }) {
  const blue = '#2a62a0'
  w.sheet(x, y, z, 0.56, 0.28, 0xdedbd0, MIDDLE)
  w.sheet(x, y + 0.012, z + 0.015, 0.536, 0.256, 0x2a62a0, MIDDLE)
  const words = (text, u, v, width, h) => w.words([[u, v, z + 0.03], [u + width, v, z + 0.03], [u + width, v + h, z + 0.03], [u, v + h, z + 0.03]], { text, bg: blue, w: width, h, level: MIDDLE })
  words('ABOVYAN', x - 0.255, y + 0.145, 0.38, 0.11)
  words('ԱԲՈՎՅԱՆ', x - 0.255, y + 0.025, 0.38, 0.11)
  words('8', x + 0.135, y + 0.025, 0.12, 0.23)
  w.sheet(x - 0.065, y + 0.136, z + 0.045, 0.38, 0.008, 0xf4ecdc, MIDDLE)
}

// ---- The iron balcony ----
function ironBalcony(w, { MIDDLE, NEAR, ALWAYS }) {
  const [x, y, half, out, h] = [bays[doorBay], 5.24, 1.3, 1.08, 1.04]
  w.box({ x, y: y - 0.1, z: 0.05, w: half * 2, h: 0.1, d: out - 0.05, tone: deep, faces: 'flrtb' })
  w.box({ x, y: y - 0.2, z: 0.05, w: half * 2 - 0.14, h: 0.1, d: out - 0.14, tone: deep, faces: 'flrb', level: MIDDLE })
  const stroke = (s, points, thick, level) => {
    for (let i = 1; i < points.length; i++) {
      const [[p, q], [u, v]] = [points[i - 1], points[i]],
        l = Math.hypot(u - p, v - q) || 1,
        [m, n] = [(-(v - q) / l) * thick, ((u - p) / l) * thick]
      s.quad([[p - m, q - n, 0], [u - m, v - n, 0], [u + m, v + n, 0], [p + m, q + n, 0]], 'iron', { level })
    }
  }
  const s3 = Array.from({ length: 9 }, (_, i) => i / 8)
  const front = w.spot(x, out - 0.03)
  const left = w.spot(x - half + 0.03, out / 2, 90),
    right = w.spot(x + half - 0.03, out / 2, -90)
  for (const [s, wide, n] of [[front, half * 2 - 0.06, 9], [left, out - 0.06, 3], [right, out - 0.06, 3]]) {
    s.Y = w.Y
    s.box({ y: y + h - 0.04, z: -0.025, w: wide + 0.05, h: 0.04, d: 0.05, tone: 'iron', faces: 'fktb', level: ALWAYS })
    for (const v of [0.06, h - 0.155]) s.box({ y: y + v, z: -0.012, w: wide, h: 0.025, d: 0.025, tone: 'iron', faces: 'fktb', level: MIDDLE })
    for (let i = 0; i <= n; i++) s.box({ x: (i / n - 0.5) * wide, y, z: -0.012, w: 0.024, h: h - 0.03, d: 0.024, tone: 'iron', faces: 'flrk', level: MIDDLE })
    for (let i = 0; i < n; i++) {
      // Between two bars an S of iron, a ring above it
      const c = ((i + 0.5) / n - 0.5) * wide,
        k = i % 2 ? -1 : 1
      stroke(s, s3.map((t) => [c + k * 0.075 * Math.sin(t * 2 * Math.PI), y + 0.1 + t * (h - 0.3)]), 0.011, NEAR)
      for (const v of [0.24, 0.66]) stroke(s, s3.map((t) => [c - k * (v < 0.5 ? 1 : -1) * 0.035 + Math.cos(t * 5.5) * 0.04, y + v + Math.sin(t * 5.5) * 0.05]), 0.009, NEAR)
      s.disc({ x: c, y: y + h - 0.1, r: 0.035, tone: 'iron', sides: 6, upright: true, level: NEAR })
    }
  }
  // Two curled brackets carry it.
  const iron = { sides: 4, tone: 'iron', kind: 'paint', level: MIDDLE }
  for (const k of [-1, 1]) {
    const u = x + k * (half - 0.22)
    const arm = [[0.95, 5.02], [0.8, 4.82], [0.5, 4.72], [0.3, 4.5], [0.2, 4.2], [0.09, 3.9]]
    for (let i = 1; i < arm.length; i++) w.limb([u, arm[i - 1][1], arm[i - 1][0]], [u, arm[i][1], arm[i][0]], 0.024, 0.024, iron)
    w.box({ x: u, y: 3.84, z: 0.075, w: 0.04, h: 1.2, d: 0.025, tone: 'iron', faces: 'flr', level: MIDDLE })
    for (const [z, y0, q] of [[0.72, 4.93, 0.1], [0.34, 4.75, 0.13], [0.16, 4.02, 0.07]]) {
      const ring = Array.from({ length: 8 }, (_, i) => [u, y0 + Math.sin(i * 0.85) * q * (1 - i * 0.07), z + Math.cos(i * 0.85) * q * (1 - i * 0.07)])
      for (let i = 1; i < 8; i++) w.limb(ring[i - 1], ring[i], 0.012, 0.012, { ...iron, sides: 3, level: NEAR })
    }
  }
}
// A rain pipe in the corner between two parts, with its funnel at the edge of the roof.
// The way it goes: [x from the wall corner, height, distance from the wall].
function rainPipe(w, x, side, { MIDDLE }) {
  const way = [[0.85, 10.55, 0.8], [0.17, 9.45, 0.1], [0.17, 5.4, 0.1], [0.17, 5.16, 0.66], [0.17, 4.78, 0.66], [0.17, 4.6, 0.1], [0.17, 1.68, 0.1], [0.17, 1.42, 0.24], [0.17, 0.12, 0.24], [0.17, 0.02, 0.36]]
  const p = ([u, y, z]) => [x + side * u, y, z]
  for (let i = 1; i < way.length; i++) w.limb(p(way[i - 1]), p(way[i]), 0.058, 0.058, { sides: 6, tone: zinc, kind: 'metal', level: MIDDLE })
  w.box({ x: x + side * 0.88, y: 10.5, z: 0.68, w: 0.28, h: 0.36, d: 0.26, tone: 0x98938a, kind: 'metal', faces: 'flrtb', level: MIDDLE })
  for (const y of [8.6, 6.9, 3.6, 2.4]) w.box({ x: x + side * 0.17, y, z: 0.02, w: 0.15, h: 0.03, d: 0.15, tone: zinc, level: MIDDLE })
}

const brown = { kind: 'plaster', tone: deep }
const middleBlocks = (gaps) => {
  // One stone under every window and one under every pillar
  const list = []
  for (const x of bays) list.push([x - 0.62, x + 0.62])
  for (let i = 0; i < 4; i++) list.push([bays[i] + 0.67, bays[i + 1] - 0.67])
  list.push([a, bays[0] - 0.67], [bays[4] + 0.67, b])
  return list.filter(([l, r]) => !gaps.some(([p, q]) => r > p && l < q))
}
// Joints of the stones round an arch, see bent().
const windowBend = [[3.14, null], [3.58, 0.8, 25], [4.06, 0.72, 49], [4.45, 0.33, 70]]
const gateBend = [[2.94, null], [3.3, 1.17, 21], [3.66, 1.02, 40], [4.03, 0.8, 56], [4.4, 0.4, 71]]

// The stones and mouldings that both outer parts have upstairs: pillars, field, arches.
function upstairs(w, side, L) {
  const p = piece[side],
    [l, r] = recess[side],
    xs = trio[side]
  for (const [from, to] of [[p.l, l], [r, p.r]]) w.stone({ ...brown, from, to, out: step, bottom: belt, top: frieze })
  w.stone({ tone: tuff, kind: 'plaster', from: l, to: r, out: field.front, bottom: belt, top: frieze })
  w.stone({ tone: tuff, kind: 'plaster', from: p.l, to: p.r, out: step, bottom: frieze, top: w.height })
  const wrap = { left: [null, [a, 1]], right: [[b, -1], [p.r, 1]] }[side]
  stack(w, p.l, l, upperRows, L, { z: step, wrap: wrap[0] })
  stack(w, r, p.r, upperRows, L, { z: step, wrap: wrap[1] })
  arcade(w, xs, upper, 8.38, L, { rich: true })
  reveal(w, l, r, upper, frieze, step)
  // The wall behind the field under the windows
  w.box({ x: (l + r) / 2, y: belt + 0.4, w: r - l, h: upper - belt - 0.4, d: step - 0.02, tone: tuff, kind: 'plaster', faces: 'ft' })
  const gap = (xs[1] - xs[0]) / 2
  pedestal(w, p, L, { blocks: [[p.l, l - 0.04], [r + 0.04, p.r], ...[xs[0] - gap, ...xs.map((x) => x + gap)].map((x) => [x - 0.2, x + 0.2, 0.1])] })
  for (const x of xs) wings(w, x, 5.45, 0.66, 0.4, step + 0.018, L)
  const panels = [[p.l + 0.06, l + 0.12]],
    from = l + 0.2,
    each = (r - 0.12 - from) / 3
  for (let i = 0; i < 3; i++) panels.push([from + i * each + 0.03, from + (i + 1) * each - 0.05])
  panels.push([r - 0.09, p.r - 0.06])
  beltOf(w, p, L)
  crown(w, p, L, { panels, brackets: [p.l + 0.35, ...xs.slice(0, 3).map((x, i) => x + (i - 1) * 0.12), p.r - 0.35] })
}

const parts = {
  left(w, kit) {
    const L = kit.levels
    w.stone({ ...brown, from: 0, to: a, out: step, top: belt })
    // The red house next door ends almost a metre before this one. Both touch in the photos.
    w.box({ x: -0.5, y: 0, z: -0.6, w: 1.04, h: 10.5, d: 0.7, tone: 0x4a3f39, kind: 'plaster', faces: 'fl' })
    w.box({ x: -0.5, y: 10.4, z: -0.6, w: 1.04, h: 0.5, d: 0.95, tone: 0x57493f, faces: 'ft' })
    w.box({ x: -1.12, y: 0, z: -0.7, w: 0.5, h: 0.6, d: 0.7, tone: dirt, kind: 'plaster', faces: 'flrt' })
    carvedDoor(w, kit)
    const [l, r] = [gate.x - gate.r - edge, gate.x + gate.r + edge]
    stack(w, 0, l, doorRows.slice(0, 5), L, { z: step })
    stack(w, r, a, doorRows.slice(0, 5), L, { z: step, wrap: [a, 1] })
    bent(w, 0, a, gateBend, L, { right: gate, z: step })
    bent(w, 0, a, gateBend, L, { left: gate, z: step, wrap: [a, 1] })
    keys(w, gate, 4.388, [0.28, 0.4], L, step)
    straight(w, 0, a, 4.4, belt, L, { z: step, wrap: [a, 1] })
    foot(w, piece.left, L, { gaps: [[l, r]], blocks: [[0, l - 0.02], [r + 0.02, a - 0.02]] })
    cheek(w, a, 1, step, doorRows, L)
    cheek(w, a, 1, step, upperRows, L)
    upstairs(w, 'left', L)
    parapet(w, [[0, 0.85, 0.08], [1.5, 2.02], [3.05, 3.58], [4.5, 5.35, 0.08], [5.35, 5.62, -0.14]], [[0.85, 1.5], [2.02, 3.05], [3.58, 4.5]], L)
    for (const [l, r] of [[0, l0], [r0, a]]) w.solid({ x: (l + r) / 2, z: 0.2, w: r - l, d: 0.4, h: 3, name: 'wall' })
  },
  middle(w, kit) {
    const L = kit.levels,
      { MIDDLE } = L,
      p = piece.middle,
      door = bays[doorBay]
    w.stone({ ...brown, from: a, to: b, top: 8.18 })
    w.stone({ tone: tuff, kind: 'plaster', from: a, to: b, bottom: 8.18 })
    const [r, spring] = [0.65, 3.16],
      arch = (i) => (bays[i] === undefined ? null : { x: bays[i], r, spring, from: i === doorBay ? 0.1 : sill })
    for (let i = 0; i <= 5; i++) {
      const [left, right] = [arch(i - 1), arch(i)],
        l = left ? left.x + r + edge : a,
        e = right ? right.x - r - edge : b
      stack(w, l, e, windowRows.slice(0, 6), L)
      bent(w, a, b, windowBend, L, { left, right })
      stack(w, l, e, rows(upper, 8.18, 6), L)
      if (!right) continue
      keys(w, right, 4.438, [0.23, 0.33], L)
      border(w, { ...right, spring: 8.2, from: upper }, L)
    }
    straight(w, a, b, 4.45, belt, L)
    for (const [i, x] of bays.entries()) {
      if (i === doorBay) {
        // The way into the bakery. Two low steps, brown wood, a round light on top.
        w.door({ x, w: 1.3, h: 2.55, y: 0.2, depth: 0.28, style: 'glass', frame: wood, goods: 'bakery', fanlight: 0.42, arch: true, leaves: 1 })
        w.box({ x, y: 2.72, z: -0.28, w: 1.3, h: 0.12, d: 0.1, tone: wood, faces: 'ftb', level: MIDDLE })
        wideWindow(w, x, 5.26, 8.85, L, { closed: true })
      } else {
        wideWindow(w, x, sill, spring + r, L, { goods: i < doorBay ? 'cafe' : 'bakery', seed: i })
        wideWindow(w, x, upper, 8.85, L, { closed: true })
        if (i > doorBay) shade(w, x, 1.28)
        wings(w, x, 5.45, 1.08, 0.4, 0.018, L)
      }
      hood(w, x, L)
      if (i) rosette(w, x - 1.01, 9.04, 0.17, 0.05, L)
    }
    const way = [[door - r - edge, door + r + edge]]
    foot(w, p, L, { gaps: way, blocks: middleBlocks(way) })
    pedestal(w, p, L, { gaps: way, blocks: middleBlocks([[a, b]]).concat(middleBlocks([]).filter(([l, r]) => r - l < 1.2 && r - l > 0.2)) })
    beltOf(w, p, L)
    const panels = bays.map((x) => [x - 0.63, x + 0.63]).concat(bays.slice(1).map((x) => [x - 1.34, x - 0.68]), [[bays[4] + 0.68, b - 0.04]])
    crown(w, p, L, { panels, brackets: bays.slice(1).flatMap((x) => [x - 1.3, x - 0.72]).concat([a + 0.95, b - 0.95]) })
    parapet(w, [[6.98, 7.59], [8.95, 9.7], [10.95, 11.68], [12.95, 13.7]], [[7.59, 8.95], [11.68, 12.95], [13.7, 14.85]], L)
    ironBalcony(w, L)
    rainPipe(w, a, 1, L)
    rainPipe(w, b, -1, L)
  },
  right(w, kit) {
    const L = kit.levels,
      { NEAR, MIDDLE } = L,
      p = piece.right,
      [l, r] = recess.right,
      xs = trio.right
    for (const [from, to] of [[b, l], [r, p.r]]) w.stone({ ...brown, from, to, out: step, bottom: sill, top: belt })
    w.stone({ tone: tuff, kind: 'plaster', from: l, to: r, out: field.front, bottom: sill, top: belt })
    w.stone({ ...brown, from: b, to: p.r, out: step, top: sill })
    stack(w, b, l, sideRows, L, { z: step, wrap: [b, -1] })
    stack(w, r, p.r, sideRows, L, { z: step, wrap: [p.r, 1] })
    cheek(w, b, -1, step, sideRows, L)
    cheek(w, b, -1, step, upperRows, L)
    arcade(w, xs, sill, 3.47, L, { shop: true })
    reveal(w, l, r, sill, belt, step)
    const gap = (xs[1] - xs[0]) / 2
    foot(w, p, L, { blocks: [[b, l - 0.04], [r + 0.04, p.r - 0.02], ...[xs[0] - gap, ...xs.map((x) => x + gap)].map((x) => [x - 0.2, x + 0.2, 0.1])] })
    upstairs(w, 'right', L)
    parapet(w, [[14.98, 15.3, -0.14], [15.3, 16.15, 0.08], [17.3, 17.65, -0.1], [18.6, 19.15], [20.45, 21.3, 0.08]], [[19.15, 20.45]], L)
    // The bakery: awnings under the round lights and the name in the plain field above.
    for (const x of xs) shade(w, x, 0.82)
    w.sign({ x: xs[1], y: 4.19, z: field.front + 0.02, w: 2.5, h: 0.48, text: 'PAUL', style: 'board', font: 'serif', bg: black, fg: '#f1e6cd', lit: true })
    // A stone tablet, a year scratched into the wall, and the number
    w.box({ x: 15.72, y: 1.9, z: step + 0.05, w: 0.62, h: 0.52, d: 0.05, tone: 0x8b8074, kind: 'plaster', level: MIDDLE })
    for (let i = 0; i < 4; i++) w.sheet(15.72, 2.02 + i * 0.09, step + 0.115, 0.44 - (i % 2) * 0.1, 0.025, 0x5f564d, NEAR)
    w.words([[15.5, 1.54, step + 0.078], [15.96, 1.54, step + 0.078], [15.96, 1.73, step + 0.078], [15.5, 1.73, step + 0.078]], { text: '1896', fg: '#b7a78f', font: 'script', w: 0.46, h: 0.19, level: NEAR })
    numberPlate(w, 20.82, 2.24, step + 0.08, L)
    w.solid({ x: (b + p.r) / 2, z: 0.2, w: p.r - b, d: 0.4, h: 3, name: 'wall' })
  },
  corner: cornerSide,
  side: farSide,
  pavement,
  pots(w, kit) {
    // Two clay pots with green plants and a short iron post at the corner
    for (const [x, h] of [[1.7, 0.5], [4.4, 0.42]]) {
      const s = w.spot(x, 1.25)
      s.solid({ w: 0.6, d: 0.6, h: 1, name: 'pot' })
      for (const [y, r, top, t] of [[0, 0.17, 0.3, 0.24], [0.24, 0.3, 0.28, h - 0.24], [h, 0.33, 0.33, 0.05]]) s.post({ y, r, top, h: t, tone: 0x6e5546, kind: 'plaster', sides: 10, level: kit.levels.MIDDLE })
      s.disc({ y: h + 0.03, r: 0.3, tone: 0x3d3023, level: kit.levels.MIDDLE })
      for (const [u, v, e, r] of [[0, 0.28, 0, 0.36], [0.16, 0.12, 0.1, 0.26], [-0.17, 0.14, -0.06, 0.26]]) tuft(s, [u, h + v, e, r], [0x3a5426, 0x55762f, 0x7a9a45], kit.levels, 4)
    }
    const post = w.spot(-0.1, 0.62)
    post.solid({ w: 0.2, d: 0.2, h: 0.9, name: 'post' })
    post.post({ r: 0.06, h: 0.88, tone: 'graphite', kind: 'metal', level: kit.levels.MIDDLE })
  },
}
const [l0, r0] = [gate.x - gate.r - 0.05, gate.x + gate.r + 0.05]

// ---- Round the corner ----
// x counts from the corner. The first part stands forward and has one arch between two
// columns. Then a rain pipe and single arches. Upstairs the second one is a blind niche.
const first = { l: 0, r: 3.25, z: turn, ends: [0, 1] }
const back = { l: 3.25, r: 27.3, z: 0, ends: [0, 0] }
const till = 14
const single = [5.45, 7.33, 9.21]
const bay = { l: 10.45, r: 13.55, z: 0.115, ends: [1, 1], x: 12 }
function cornerSide(w, kit) {
  const L = kit.levels,
    { MIDDLE } = L,
    [l, r, x] = [0.86, 2.3, 1.58]
  // The corner itself, up to the frieze in rows like the front
  w.stone({ ...brown, from: 0, to: 3.25, out: turn, top: sill })
  for (const [lo, hi, ys] of [[sill, belt, sideRows], [belt, frieze, upperRows]]) {
    for (const [from, to] of [[0, l], [r, 3.25]]) {
      w.stone({ ...brown, from, to, out: turn, bottom: lo, top: hi })
      stack(w, from ? from : -step, to, ys, L, { z: turn, wrap: from ? [to, 1] : [-step, -1] })
    }
    w.stone({ tone: tuff, kind: 'plaster', from: l, to: r, bottom: lo, top: hi })
    reveal(w, l, r, lo, hi, turn)
    cheek(w, 3.25, 1, turn, ys, L)
  }
  w.stone({ tone: tuff, kind: 'plaster', from: 0, to: 3.25, out: turn, bottom: frieze })
  arcade(w, [x], sill, 3.47, L, { on: 'side', shop: true })
  arcade(w, [x], upper, 8.38, L, { on: 'side' })
  shade(w, x, 0.82)
  w.sign({ x, y: 4.2, z: field.side + 0.02, w: 1.16, h: 0.36, text: 'PAUL', style: 'board', font: 'serif', bg: black, fg: '#f1e6cd', lit: true })
  w.box({ x, y: belt + 0.4, w: r - l, h: upper - belt - 0.4, d: turn - 0.02, tone: tuff, kind: 'plaster', faces: 'ft' })
  foot(w, first, L, { blocks: [[0.02, 1], [1.05, 2.1], [2.15, 3.23]] })
  pedestal(w, first, L, { blocks: [[0, l - 0.04], [r + 0.04, 3.23], [x - 0.8, x - 0.44, 0.1], [x + 0.44, x + 0.8, 0.1]] })
  panel(w, x, 0.8, turn, L)
  // Then the plain row of arches as far as the next part
  w.stone({ ...brown, from: 3.25, to: till, top: frieze })
  w.stone({ tone: tuff, kind: 'plaster', from: 3.25, to: till, bottom: frieze })
  const [e, spring] = [0.5, 3.3],
    arches = single.map((x) => ({ x, r: e, spring, from: sill }))
  const bend = [[3.29, null], [3.62, 0.72, 27], [4.06, 0.64, 52], [4.45, 0.27, 72]],
    ys = [...rows(sill, 3.29, 5)]
  for (let i = 0; i <= 3; i++) {
    const [left, right] = [arches[i - 1] ?? null, arches[i] ?? null],
      from = left ? left.x + e + edge : 3.25,
      to = right ? right.x - e - edge : bay.l
    stack(w, from, to, ys, L)
    bent(w, 3.25, bay.l, bend, L, { left, right })
    if (right) keys(w, right, 4.438, [0.18, 0.27], L)
  }
  straight(w, 3.25, bay.l, 4.45, belt, L)
  for (const [i, x] of single.entries()) {
    wideWindow(w, x, sill, spring + e, L, { width: e * 2, goods: 'cafe', seed: i + 9 })
    const top = 8.35
    if (i === 1) {
      w.hole({ x, y: upper, w: e * 2, h: top + e - upper, depth: 0.22, arch: e, tone: tuff })
      w.sheet(x, upper, -0.22, e * 2, top + e - upper, 0x594f47, undefined, 'plaster')
    } else wideWindow(w, x, upper, top + e, L, { width: e * 2, seed: i })
    ring(w, x, top, e, L)
    panel(w, x, 1.06, 0, L)
  }
  roundRows(w, 3.25, bay.l, single, 8.35, 0.86, L)
  // The next part stands forward a little. Its one window is a guess.
  w.stone({ ...brown, from: bay.l, to: bay.r, out: bay.z, top: frieze })
  const high = { x: bay.x, r: e, spring, from: sill }
  for (const [from, to, left, right] of [[bay.l, bay.x - e - edge, null, high], [bay.x + e + edge, bay.r, high, null]]) {
    stack(w, from, to, ys, L, { z: bay.z })
    bent(w, bay.l, bay.r, bend, L, { left, right, z: bay.z })
  }
  panel(w, bay.x, 1.1, bay.z, L)
  keys(w, high, 4.438, [0.18, 0.27], L, bay.z)
  straight(w, bay.l, bay.r, 4.45, belt, L, { z: bay.z })
  wideWindow(w, bay.x, sill, spring + e, L, { width: e * 2, goods: 'cafe', seed: 21 })
  wideWindow(w, bay.x, upper, 8.35 + e, L, { width: e * 2 })
  ring(w, bay.x, 8.35, e, L, bay.z)
  roundRows(w, bay.l, bay.r, [bay.x], 8.35, 0.86, L, bay.z)
  stack(w, bay.r, till, windowRows, L)
  stack(w, bay.r, till, upperRows, L)
  const run = { ...back, r: till }
  const blocks = single.flatMap((x) => [[x - 0.52, x + 0.52], [x + 0.57, x + 1.31]])
  const gaps = [[bay.l, bay.r]]
  foot(w, run, L, { gaps, blocks: [[3.3, 4.88], ...blocks.slice(0, -1), [9.78, 10.4], [13.6, till]] })
  foot(w, bay, L, { blocks: [[10.5, 11.4], [11.45, 12.55], [12.6, 13.5]] })
  pedestal(w, run, L, { gaps, blocks: [[3.3, 4.88], ...blocks.filter((_, i) => i % 2 && i < 5), [9.78, 10.4]] })
  pedestal(w, bay, L, { blocks: [[10.5, 11.4], [12.6, 13.5]] })
  for (const p of [first, run, bay]) {
    beltOf(w, p, L)
    const n = Math.round((p.r - p.l) / 1.5),
      each = (p.r - p.l) / n
    const cut = p === run ? [bay.l, bay.r] : [99, 99]
    const spans = Array.from({ length: n }, (_, i) => [p.l + i * each + 0.05, p.l + (i + 1) * each - 0.05]).filter(([l, r]) => r < cut[0] || l > cut[1])
    crown(w, p, L, { panels: spans, brackets: spans.map(([l, r]) => (l + r) / 2), braid: false })
  }
  // A red rain pipe, and floodlights on the belt
  for (const u of [4.17, 13.8]) {
    w.post({ x: u, y: 0.1, z: 0.22, r: 0.06, h: 9.4, tone: 0x64463c, sides: 6, level: MIDDLE })
    w.limb([u, 9.5, 0.22], [u, 10.5, 0.8], 0.06, 0.06, { sides: 6, tone: 0x64463c, kind: 'paint', level: MIDDLE })
    w.box({ x: u, y: 0.02, z: 0.16, w: 0.13, h: 0.12, d: 0.26, tone: 0x3a2f2a, level: L.NEAR })
  }
  for (const u of [3.4, 8.3]) {
    w.box({ x: u, y: 5.2, z: 0.2, w: 0.04, h: 0.16, d: 0.3, tone: 'iron', level: L.NEAR })
    w.box({ x: u, y: 5.3, z: 0.34, w: 0.34, h: 0.24, d: 0.18, tone: 'iron', faces: 'flrtb', level: MIDDLE })
    w.sheet(u, 5.33, 0.536, 0.26, 0.18, 0xcfc9b8, L.NEAR)
  }
  w.solid({ x: 1.6, z: 0.16, w: 3.3, d: 0.32, h: 3, name: 'wall' })
}
// A flat ring of stones round an upper arch of the side.
function ring(w, x, spring, r, { MIDDLE }, z = 0) {
  const p = (i, e, d) => [x + Math.cos(Math.PI * (1 - i / 12)) * e, spring + Math.sin(Math.PI * (1 - i / 12)) * e, z + d]
  for (let i = 0; i < 12; i++) {
    w.quad([p(i, r + 0.02, 0.07), p(i + 1, r + 0.02, 0.07), p(i + 1, 0.82, 0.07), p(i, 0.82, 0.07)], i % 2 ? tuff : other, { kind: 'plaster' })
    w.quad([p(i, 0.82, 0.07), p(i + 1, 0.82, 0.07), p(i + 1, 0.85, 0), p(i, 0.85, 0)], pale, { level: MIDDLE })
    w.quad([p(i, r + 0.02, 0), p(i + 1, r + 0.02, 0), p(i + 1, r + 0.02, 0.07), p(i, r + 0.02, 0.07)], deep, { level: MIDDLE })
  }
}
// The rows of the upper floor between those rings.
function roundRows(w, from, to, xs, spring, r, L, z = 0) {
  const edge = (y, low) => (y <= spring ? low : y >= spring + r ? 0 : Math.sqrt(r * r - (y - spring) ** 2))
  for (let i = 1; i < upperRows.length; i++) {
    const [lo, hi] = [upperRows[i - 1] + 0.012, upperRows[i] - 0.012]
    for (let j = 0; j <= xs.length; j++) {
      const [left, right] = [xs[j - 1], xs[j]],
        reach = lo < spring ? (hi > spring + 0.1 ? r : 0.53) : null
      const side = (x, k, y, end) => (x === undefined ? end : x + k * (reach ?? edge(y, 0.53)))
      const points = [[side(left, 1, lo, from), lo], [side(right, -1, lo, to), lo], [side(right, -1, hi, to), hi], [side(left, 1, hi, from), hi]]
      if (points[1][0] - points[0][0] > 0.12) stone(w, points, L, { z, row: true })
    }
  }
}
// Beyond the photographs: the same stone, rows and mouldings without windows (guess).
function farSide(w, kit) {
  const L = kit.levels,
    p = { ...back, l: till },
    to = w.length
  w.stone({ ...brown, from: till, to, top: frieze })
  w.stone({ tone: tuff, kind: 'plaster', from: till, to, bottom: frieze })
  stack(w, till, to, windowRows, L)
  stack(w, till, to, upperRows, L)
  const spans = rows(till, to, 9).slice(1).map((x) => [x - (to - till) / 9 + 0.04, x - 0.04])
  foot(w, p, L, { patches: false, blocks: spans })
  pedestal(w, p, L, { blocks: spans })
  beltOf(w, p, L)
  crown(w, p, L, { panels: spans, brackets: spans.map(([l, r]) => (l + r) / 2), braid: false })
}

// ---- The pavement ----
// Measured in the photographs: one old low oak with a wide crown, two young trees, the
// old lantern with its iron ring, a brown bin. The trunks are white with lime below.
const trees = [
  {
    x: 6.7,
    z: 3.3,
    white: [0.17, 0.62],
    tones: [0x31362c, 0x43493c, 0x5b6152],
    limbs: [
      [0.16, 0.14, [[0, -0.1, 0], [0.04, 1, 0], [-0.02, 1.85, 0]]],
      [0.1, 0.03, [[0, 1.75, 0], [-0.7, 2.6, 0.1], [-1.8, 3.3, 0.2], [-3.3, 3.9, 0.1]]],
      [0.1, 0.03, [[-0.02, 1.8, 0], [-0.15, 3, -0.2], [-0.4, 4.3, -0.3], [-0.2, 5.6, -0.3]]],
      [0.11, 0.03, [[0, 1.75, 0], [0.55, 2.7, 0.1], [1.1, 4, 0], [1.7, 5.6, 0.1], [2.1, 6.4, 0]]],
      [0.07, 0.02, [[0.4, 2.45, 0.1], [1.6, 3.05, 0.3], [3, 3.6, 0.2]]],
      [0.05, 0.02, [[1.1, 4, 0], [2.2, 4.7, -0.2], [3.3, 5, -0.2]]],
    ],
    leaves: [[-3.5, 3.9, 0.1, 0.8], [-2.8, 4.8, -0.2, 0.9], [-2.6, 3.4, 0.4, 0.75], [-1.8, 5.5, -0.1, 0.95], [-1.6, 4.3, 0.6, 0.85], [-1.2, 3.3, -0.5, 0.65], [-0.6, 5.2, 0.5, 0.9], [-0.3, 6.2, -0.3, 0.9], [0.3, 4.3, 0.6, 0.8], [0.9, 5.5, 0.4, 0.9], [1.2, 6.6, -0.1, 0.9], [2.2, 6.9, 0, 0.85], [2, 5.6, -0.4, 0.95], [3, 5.9, 0.2, 0.85], [1.7, 4.4, 0.4, 0.85], [2.9, 4.8, -0.2, 0.9], [3.8, 4.6, 0.1, 0.8], [2.4, 3.6, 0.4, 0.75], [3.5, 3.5, 0.1, 0.75], [1.1, 3.4, 0.6, 0.6]],
  },
  {
    x: 11.1,
    z: 3.3,
    white: [0.045, 0.95],
    tones: [0x4a4f38, 0x5d6247, 0x737858],
    limbs: [
      [0.042, 0.03, [[0, -0.1, 0], [0.05, 1.1, 0], [0.12, 2.3, 0]]],
      [0.026, 0.01, [[0.12, 2.2, 0], [0.1, 3.2, 0.1], [0.3, 4.4, 0]]],
      [0.02, 0.008, [[0.12, 2.1, 0], [-0.4, 2.8, 0.2], [-0.8, 3.3, 0.2]]],
      [0.02, 0.008, [[0.12, 2.3, 0], [0.6, 2.9, -0.1], [1, 3.2, -0.1]]],
    ],
    leaves: [[0.3, 4.4, 0, 0.45], [0.05, 3.7, 0.1, 0.5], [0.5, 3.4, -0.1, 0.5], [-0.7, 3.2, 0.2, 0.5], [-0.3, 2.7, 0.1, 0.45], [0.9, 3, -0.1, 0.45], [0.3, 2.6, 0.2, 0.45]],
  },
  {
    x: 14.75,
    z: 3.3,
    white: [0.045, 0.9],
    tones: [0x3d463a, 0x505a4a, 0x67715e],
    limbs: [
      [0.045, 0.03, [[0, -0.1, 0], [0.14, 1.1, 0], [0.2, 2.1, 0]]],
      [0.026, 0.01, [[0.2, 2, 0], [0.35, 3, 0], [0.4, 4, 0.1]]],
      [0.022, 0.008, [[0.2, 2, 0], [-0.3, 2.5, 0.1], [-0.8, 2.8, 0.1]]],
      [0.022, 0.008, [[0.2, 2.1, 0], [0.9, 2.6, -0.1], [1.4, 3, 0]]],
    ],
    leaves: [[0.4, 4, 0.1, 0.4], [0.3, 3.4, 0, 0.5], [-0.2, 2.9, 0.1, 0.5], [-0.8, 2.8, 0.1, 0.45], [0.9, 3, -0.1, 0.5], [1.4, 3, 0, 0.45], [0.4, 2.6, 0.2, 0.45], [1.1, 2.4, 0.1, 0.4]],
  },
]
function pavement(w, kit) {
  for (const t of trees) plant(w, t, kit.levels)
  w.lantern({ x: 3.95, z: 3.45, style: 'wheel', turn: 45 })
  w.bin({ x: 9, z: 3.4, tone: 0x43241e })
}
function plant(w, { x, z, white, tones, limbs, leaves }, levels) {
  const { MIDDLE, ALWAYS } = levels,
    s = w.spot(x, z)
  s.solid({ w: 0.34, d: 0.34, h: 2.5, name: 'tree' })
  s.quad([[-0.6, 0.014, 0.5], [0.6, 0.014, 0.5], [0.6, 0.014, -0.6], [-0.6, 0.014, -0.6]], 0x4d3e2f, { kind: 'plaster', level: MIDDLE })
  for (const [i, [r, top, path]] of limbs.entries()) {
    const n = path.length - 1
    for (let j = 1; j <= n; j++) s.limb(path[j - 1], path[j], r + ((top - r) * (j - 1)) / n, r + ((top - r) * j) / n, { sides: i ? 5 : 8, level: i ? MIDDLE : ALWAYS, tone: 0x37302b })
  }
  const [from, to] = limbs[0][2],
    lean = ((to[0] - from[0]) / (to[1] - from[1])) * white[1]
  s.limb([from[0] + lean * 0.11, 0, 0], [from[0] + lean * 1.1, white[1], 0], white[0] + 0.016, white[0] + 0.012, { sides: 8, tone: 0xc9c2b2, kind: 'plaster', level: MIDDLE })
  for (const q of leaves) tuft(s, q, tones, levels)
}
// Loose leaves round the end of a branch, darker below: many small pictures close by,
// a few large ones far away.
// crown: 10 for leaves that fall in winter, 4 for box in a pot.
function tuft(s, [x, y, z, r], tones, { NEAR, CAST, FAR }, crown = 10) {
  for (const [n, size, level] of [[13, 0.44, NEAR], [8, 0.52, CAST], [5, 0.8, FAR]])
    for (let i = 0; i < n; i++) {
      const k = (j) => noise(x * 7 + y * 3 + level * 19 + i * 5.3 + j),
        v = 1 - (2 * i + 1) / n,
        flat = Math.sqrt(1 - v * v),
        m = r * (0.55 + 0.4 * k(1)),
        [t, roll, tilt, wide] = [i * 2.4 + k(2), k(3) * 6.3, (k(4) - 0.5) * 2.2, size * r * (0.8 + 0.4 * k(5))]
      const c = [x + Math.cos(t) * flat * m, y + v * m * 0.8, z + Math.sin(t) * flat * m]
      const p = (g, h) => [c[0] + (Math.cos(roll) * g - Math.sin(roll) * Math.sin(tilt) * h) * wide, c[1] + Math.cos(tilt) * h * wide, c[2] + (Math.sin(roll) * g + Math.cos(roll) * Math.sin(tilt) * h) * wide]
      s.leaves([p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], tones[v > 0.3 ? 2 : v > -0.4 ? 1 : 0], crown + (i % 2), level, undefined, [x, y - r, z])
    }
}
