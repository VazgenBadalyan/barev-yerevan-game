// Mashtots Avenue 9, the long house of four floors: brown rock-faced stone below and at
// both ends, pink plaster set back behind a terrace, a porch of two round columns in the
// middle and half of one beside each end.
//
// Seen in 14 openly licensed pictures: the front from across the avenue in 2015 and
// 2021, one end and the pavement in 2015. Places and heights are worked out from six
// pictures of the front together, good to about 0.2 m. The avenue is on the side of
// wall 0. Wall 2 looks into the yard and keeps its old look.
// Elen has its pin at this wall on the open maps, Hermitage at this house. Everything
// marked "guess" has not been seen or could not be read.
import { noise } from '../kit.js'

const house = 49735115
export const takes = [[house, 0, 1, 3]]
// The front in metres: length, middle, width of an end, how far the pink wall lies back
const long = 69.47,
  mid = long / 2,
  wing = 10.27,
  back = 1.8,
  // (2.1 in the pictures. The roof of the game ends at the front, so its edge would
  // hang out too far.) The middle porch is a place of its own, this far to both sides of the middle.
  porch = 2.9
// Old trees and lawns between the house and the kerb. Lamps stay.
export const clear = [{ from: [-6705.7, 3521.5], to: [-6655.6, 3468.5], width: 10.5, keep: ['lamps'], pave: true }]
export const places = [
  { name: 'Mashtots 9, left half', wall: [house, 0], part: front, from: 0, to: mid - porch },
  { name: 'Mashtots 9, middle porch', wall: [house, 0], part: middle, from: mid - porch, to: mid + porch },
  { name: 'Mashtots 9, right half', wall: [house, 0], part: front, from: mid + porch, to: long },
  { name: 'end towards number 11', wall: [house, 1], part: end, side: 1 },
  { name: 'end towards number 7', wall: [house, 3], part: end, side: -1 },
  { name: 'pavement, left half', wall: [house, 0], part: pavement, from: 0, to: 45 },
  { name: 'pavement, right half', wall: [house, 0], part: pavement, from: 45, to: long },
]
export const build = (at, place, kit) => place.part(at, place, kit)

// Colours. The pictures are cold evening ones, these are a little warmer.
const stone = 0x7d706d // rock-faced
const blocks = [stone, 0x8f7f7a, 0x7d706d, 0x716664, 0x867570, 0x776b6b] // single stones of it
const smooth = 0x84746f // sawn courses, piers and columns
const pillar = 0x94827b // round columns, lighter than the walls
const red = 0x84604f // mouldings and window surrounds
const pink = 0xd7b6af
const pale = 0xbb9c95 // balconies and balusters
const grey = 0x7d7072 // the cornice
const basalt = 0x5a5c5f // foot and doorways
const brown = 0x3f2a22 // doors and dark window frames
const wood = 0x5b4032 // old brown window frames. Which windows have them is as in 2015.
const steel = 0x9ba1a3

// The edge of the game's roof: just under its flat deck, the top of its edge, how far out
export const roofEdge = { deck: 17.07, top: 17.39, z: 0.06 }
// Heights over the pavement in the middle of the front
export const heights = { ledge: 4.9, terrace: 5.3, rail: 6.15, belt: 12.3, pinkFrom: 13.3, eaves: 16.2 }
const H = heights
// Floors: [lower edge, upper edge] of the windows in the stone ends
const floors = [
  [2.6, 4.2],
  [6.2, 8.1],
  [9.8, 11.65],
  [13.35, 15.1],
]
// How far the columns of windows lie from the middle, the same on both sides
export const bays = { near: 4.67, balconies: [9.44, 14], far: 18.56, porch: 23.33, ends: [28.2, 31.6] }

// ---- Pieces ----
// Rock-faced courses: every course stands 10 cm out, with sloping edges. cuts are the
// openings [left, right, low, high]. levels: heights where a course must begin.
const bulge = 0.1
function courses(w, l, r, levels, cuts, { MIDDLE }) {
  const o = { kind: 'rough', level: MIDDLE }
  for (let i = 1; i < levels.length; i++) {
    const from = levels[i - 1],
      n = Math.round((levels[i] - from) / 0.4),
      course = (levels[i] - from) / n
    for (let k = 0; k < n; k++) {
      const y = from + k * course,
        top = y + course,
        free = []
      let x = l
      for (const [a, b] of cuts.filter(([a, b, lo, hi]) => a < r && b > l && lo < top - 0.02 && hi > y + 0.02).sort((p, q) => p[0] - q[0])) {
        if (a > x + 0.05) free.push([x, a])
        x = Math.max(x, b)
      }
      if (r > x + 0.05) free.push([x, r])
      const rows = [
        [y, 0.004],
        [y + 0.08, bulge],
        [top - 0.07, bulge],
        [top, 0.004],
      ]
      for (const [a, b] of free) {
        for (let j = 1; j < 4; j++) {
          const [[lo, c], [hi, d]] = [rows[j - 1], rows[j]]
          // The faces of the stones differ in tone, as in every picture.
          for (let u = a, i = 0, v; u < b; u = v, i++) {
            const dice = noise(y * 13.7 + a * 3.1 + i * 7.9)
            v = j === 2 && b - u > 1.9 ? u + 0.85 + 0.75 * dice : b
            w.quad([[u, lo, c], [v, lo, c], [v, hi, d], [u, hi, d]], j === 2 ? blocks[Math.floor(dice * 997) % 6] : stone, { ...o, course, shade: [0.68, 1, 1.08][j - 1], uv: [[u, lo - from], [v, lo - from], [v, hi - from], [u, hi - from]] })
          }
        }
        for (const [u, s] of [[a, -1], [b, 1]]) w.quad((s > 0 ? [0, 1, 2, 3] : [3, 2, 1, 0]).map((i) => [u, ...rows[i]]), stone, { kind: 'plaster', level: MIDDLE })
      }
    }
  }
}
// Mouldings of several steps, [low, high, how far out]. ends: which ends stand free.
const bottomBelt = [[4.9, 5.04, 0.12], [5.04, 5.16, 0.22], [5.16, 5.3, 0.36]]
const topBelt = [[12.3, 12.4, 0.12], [12.4, 12.54, 0.26]]
function steps(w, l, r, rows, { MIDDLE }, { ends = '', run = [0, 0] } = {}) {
  for (const [i, [lo, hi, out]] of rows.entries()) {
    const a = l - (run[0] ? out : 0),
      b = r + (run[1] ? out : 0)
    w.box({ x: (a + b) / 2, y: lo, w: b - a, h: hi - lo, d: out, tone: red, faces: 'ftb' + ends, level: i === rows.length - 1 ? 0 : MIDDLE })
  }
}
// The cornice, from its foot up: a smooth course, small blocks before a dark gap, a
// slope and a lip. It stands out only as far as a forearm.
const cornice = { block: 0.43, over: 0.58, h: 0.9 }
function eaves(w, l, r, z, { MIDDLE }, { deep = 0, run = [0, 0] } = {}) {
  const faces = (run[0] ? 'l' : '') + (run[1] ? 'r' : ''),
    span = (out) => [l - (run[0] ? out : 0), r + (run[1] ? out : 0)]
  const row = (lo, hi, out, sides, level, tone) => {
    const [a, b] = span(out)
    w.box({ x: (a + b) / 2, y: H.eaves + lo, z: z - deep, w: b - a, h: hi - lo, d: out + deep, tone, faces: sides + faces, level })
  }
  row(0, 0.13, 0.07, 'fbt', MIDDLE, 0x716567)
  row(0.13, 0.31, 0.03, 'f', MIDDLE, 0x463c3e)
  row(0.31, 0.44, 0.34, 'fb', 0, 0x685c5f)
  const [[a, b], [c, d]] = [span(0.34), span(cornice.over - 0.03)],
    [lo, hi] = [H.eaves + 0.44, H.eaves + 0.8],
    [f, g] = [z + 0.34, z + cornice.over - 0.03]
  w.quad([[a, lo, f], [b, lo, f], [d, hi, g], [c, hi, g]], grey)
  if (run[0]) w.quad([[a, lo, z - deep], [a, lo, f], [c, hi, g], [c, hi, z - deep]], grey)
  if (run[1]) w.quad([[b, lo, f], [b, lo, z - deep], [d, hi, z - deep], [d, hi, g]], grey)
  row(0.8, cornice.h, cornice.over, 'fbt', 0, 0x8d8586)
  const n = Math.round((r - l) / cornice.block),
    small = { y: H.eaves + 0.145, h: 0.15, tone: 0x9d9090, level: MIDDLE }
  for (let i = 0; i < n; i++) w.box({ ...small, x: l + ((i + 0.5) * (r - l)) / n, z: z + 0.03, w: 0.15, d: 0.2, faces: 'flrb' })
  // Three more on the side of an end that looks over the terrace
  if (deep > 1) for (const [x, k] of [[l - 0.13, run[0]], [r + 0.13, run[1]]]) if (k) for (const v of [0.3, 0.73, 1.16]) w.box({ ...small, x, z: z - v - 0.07, w: 0.2, d: 0.15, faces: 'flrkb' })
}
// Turned stone posts: a wide belly low down and a thin neck.
const lathe = [[0, 0.055], [0.1, 0.05], [0.3, 0.09], [0.78, 0.036], [1, 0.06]]
function balusters(w, l, r, lo, hi, z, { NEAR, FAR }, { turned = false, tone = pale } = {}) {
  const n = Math.max(1, Math.round((r - l) / 0.245))
  for (let i = 0; i < n; i++) {
    const u = l + ((i + 0.5) * (r - l)) / n
    for (let j = 1; j < lathe.length; j++) {
      const [a, thick] = lathe[j - 1],
        [b, thin] = lathe[j]
      w.post({ x: turned ? z : u, z: turned ? u : z, y: lo + a * (hi - lo), r: thick, top: thin, h: (b - a) * (hi - lo), tone, sides: 4, level: NEAR })
    }
  }
  if (!turned) w.sheet((l + r) / 2, lo, z, r - l, hi - lo, 0x8f7470, FAR)
}
// A front between two posts and its rail. z is the middle of the wall it makes.
function parapet(w, l, r, y, top, z, levels, { tone = pale } = {}) {
  const x = (l + r) / 2
  w.box({ x, y, z: z - 0.11, w: r - l, h: 0.1, d: 0.22, tone, faces: 'fkt', level: levels.MIDDLE })
  w.box({ x, y: top - 0.13, z: z - 0.12, w: r - l, h: 0.13, d: 0.24, tone, faces: 'fktb' })
  balusters(w, l, r, y + 0.1, top - 0.13, z, levels, { tone })
}
// A small stone balcony on two bent brackets. y is its floor.
const balcony = { w: 2.45, out: 1.02 }
function stoneBalcony(w, x, y, levels, { rail = 0.82, tone = pale } = {}) {
  const { MIDDLE } = levels,
    { w: wide, out } = balcony,
    half = wide / 2
  w.box({ x, y: y - 0.12, w: wide + 0.1, h: 0.12, d: out + 0.05, tone, faces: 'flrtb' })
  w.box({ x, y: y - 0.22, w: wide - 0.04, h: 0.1, d: out - 0.03, tone, faces: 'flrb', level: MIDDLE })
  for (const s of [-1, 1]) {
    const u = x + s * (half - 0.24),
      // The bracket seen from its side: [out from the wall, height]
      line = [[0.92, y - 0.22], [0.92, y - 0.36], [0.62, y - 0.4], [0.42, y - 0.62], [0.1, y - 0.72], [0, y - 0.74]]
    for (const k of [-1, 1])
      for (const [a, b, c, d] of [[0, 1, 2, 3], [0, 3, 4, 5]]) w.quad([a, b, c, d].map((i) => [u + k * 0.13, line[i][1], line[i][0]]), tone, { level: MIDDLE })
    for (let i = 1; i < line.length; i++) {
      const [[a, b], [c, d]] = [line[i - 1], line[i]]
      w.quad([[u - 0.13, d, c], [u + 0.13, d, c], [u + 0.13, b, a], [u - 0.13, b, a]], tone, { level: MIDDLE, shade: 0.85 })
    }
    // The side: a post in front, three posts of the row, the rail
    w.box({ x: x + s * (half - 0.13), y, z: out - 0.26, w: 0.26, h: rail, d: 0.26, tone, faces: 'flrk', level: MIDDLE })
    w.box({ x: x + s * (half - 0.12), y: y + rail - 0.12, w: 0.26, h: 0.13, d: out - 0.02, tone, faces: 'lrtb' })
    balusters(w, 0.08, out - 0.28, y, y + rail - 0.12, x + s * (half - 0.12), levels, { turned: true, tone })
  }
  parapet(w, x - half + 0.02, x + half - 0.02, y, y + rail, out - 0.12, levels, { tone })
}
// Flat brown stone around a window, from "low" up to a head t high.
function surround(w, x, low, y, top, wide, t, { MIDDLE }, { sill = true } = {}) {
  const half = wide / 2
  for (const s of [-1, 1]) w.box({ x: x + s * (half + t / 2), y: low, w: t, h: top - low, d: 0.07, tone: red, faces: 'flr' })
  w.box({ x, y: top, w: wide + 2 * t, h: t, d: 0.07, tone: red, faces: 'flrtb' })
  if (sill) w.box({ x, y: y - 0.17, w: wide + 2 * t + 0.14, h: 0.17, d: 0.13, tone: red, faces: 'flrtb', level: MIDDLE })
}
const hoodSteps = [[0, 0.16, 0.12], [0.16, 0.3, 0.26], [0.3, 0.44, 0.4]]
function hood(w, x, y, wide, { MIDDLE }) {
  for (const [i, [lo, hi, out]] of hoodSteps.entries()) w.box({ x, y: y + lo, w: wide + 2 * out, h: hi - lo, d: out, tone: red, faces: 'flrtb', level: i === 2 ? 0 : MIDDLE })
}
// A dark sheet on thin struts over a balcony door
function shade(w, x, wide, y, out, { MIDDLE, NEAR }) {
  w.quad([[x - wide / 2, y - 0.08, out], [x + wide / 2, y - 0.08, out], [x + wide / 2, y, 0.02], [x - wide / 2, y, 0.02]], 0x4f4a4a, { kind: 'metal' })
  w.box({ x, y: y - 0.36, z: out - 0.03, w: wide, h: 0.29, d: 0.03, tone: 0x4a4343, kind: 'cloth', faces: 'fkb' })
  for (const s of [-1, 1]) w.quad([[x + (s * wide) / 2, y - 0.3, 0.02], [x + (s * wide) / 2, y - 0.36, out], [x + (s * wide) / 2, y - 0.08, out], [x + (s * wide) / 2, y, 0.02]], 0x4a4343, { kind: 'cloth', level: MIDDLE })
  for (const s of [-1, 1]) w.limb([x + s * (wide / 2 - 0.12), y - 1.1, 0.02], [x + s * (wide / 2 - 0.12), y - 0.33, out - 0.05], 0.02, 0.02, { sides: 3, tone: 'iron', kind: 'metal', level: NEAR })
}
// The glass picks curtains by a number, see materials.js. A bright room behind a bare
// pane is rare in the pictures, so dark panes and curtains take turns here.
const look = (x, y) => Math.floor(noise(x * 3.7 + y) * 90)
// A window of four panes from y up to top. With cuts it also stops the stone courses.
function pane(w, x, y, top, { cuts, ...o } = {}) {
  const wide = o.w ?? 1.33
  w.window({ x, y, w: wide, h: top - y, depth: cuts ? 0.22 : 0.2, panes: 'cross', sill: null, frame: 'white', seed: look(x, y), ...o })
  cuts?.push([x - wide / 2, x + wide / 2, y, top])
}

// ---- The porches: round columns that carry a balcony ----
const column = { r: 0.31, top: 0.26, z: -0.36, head: 11.3 }
function roundColumn(w, x, { MIDDLE, NEAR }) {
  const { r, top, z, head } = column
  w.box({ x, y: H.rail, z: z - 0.38, w: 0.76, h: 0.08, d: 0.76, tone: pillar, faces: 'flrkt', level: MIDDLE })
  w.post({ x, z, y: H.rail + 0.08, r: r + 0.07, h: 0.13, tone: pillar, sides: 12, level: MIDDLE })
  w.post({ x, z, y: H.rail + 0.21, r, top, h: head - H.rail - 0.21, tone: pillar, sides: 12, kind: 'ashlar' })
  // The rolled ends of the capital, in front and behind
  w.box({ x, y: head + 0.2, z: z - 0.34, w: 0.86, h: 0.12, d: 0.68, tone: pillar, faces: 'flrkb' })
  for (const s of [-1, 1]) {
    w.box({ x: x + s * 0.34, y: head - 0.02, z: z - 0.3, w: 0.2, h: 0.24, d: 0.58, tone: pillar, faces: 'lrb', level: MIDDLE })
    for (const [i, r] of [0.19, 0.12, 0.06].entries()) w.disc({ x: x + s * 0.33, y: head + 0.07, z: z + 0.31 + i * 0.016, r, tone: i === 1 ? 0x75655f : pillar, upright: true, sides: 10, level: i ? NEAR : MIDDLE })
  }
}
// The beam over the columns from l to r and the balcony on it. open: which ends are free.
function porchRoof(w, l, r, open, levels) {
  const { MIDDLE } = levels
  const rows = [[11.62, 11.98, 0], [11.98, 12.16, 0.1], [12.16, 12.34, 0.22], [12.34, 12.5, 0.36]]
  for (const [i, [lo, hi, out]] of rows.entries()) {
    const a = l - (open.includes('l') ? out : 0),
      b = r + (open.includes('r') ? out : 0)
    w.box({ x: (a + b) / 2, y: lo, z: -back, w: b - a, h: hi - lo, d: back - 0.02 + out, tone: i > 2 ? 0x5c4a45 : i ? red : smooth, faces: 'fbt' + open, level: i === 1 ? MIDDLE : 0 })
  }
  // Posts at the free corners, rows of balusters between them and back to the wall
  const top = 13.38,
    z = -0.14,
    post = 0.32
  for (const [k, x, s] of [['l', l, 1], ['r', r, -1]]) {
    if (!open.includes(k)) continue
    const u = x + s * (post / 2)
    w.box({ x: u, y: 12.5, z: z - 0.15, w: post, h: top - 12.5, d: 0.3, tone: pale, faces: 'flrkt' })
    w.box({ x: u, y: top - 0.13, z: 0.06 - back, w: 0.26, h: 0.13, d: back - 0.3, tone: pale, faces: 'lrtb' })
    balusters(w, 0.16 - back, z - 0.2, 12.5, top - 0.13, u, levels, { turned: true })
  }
  parapet(w, l + (open.includes('l') ? post : 0), r - (open.includes('r') ? post : 0), 12.5, top, z, levels)
}

// ---- The front ----
// Balusters and piers of the terrace, as distances from the middle
const rows = [[2.9, 6.3], [8.1, 11.12], [12.55, 15.63], [16.9, 20.33], [21.97, mid - wing]]
const piers = [[6.3, 8.1], [11.12, 12.55], [15.63, 16.9], [20.33, 21.97]]
// The pink wall behind the terrace, with x as on the front
function pinkWall(w, kit) {
  const at = (x) => { const p = w.at(x, -back); return [p.x, p.z] }
  return kit.line(at(0), at(long), w.height)
}
// Everything that runs on between the two ends: brown stone below, the terrace, the pink
// wall and the cornice. cuts are the openings of the ground floor.
function between(w, m, l, r, cuts, { levels: L }) {
  const wide = r - l,
    x = (l + r) / 2
  w.stone({ tone: stone, kind: 'rough', course: 0.4, from: l, to: r, top: H.terrace })
  w.hole({ x, y: H.terrace, w: wide, h: w.height - H.terrace, depth: 0 })
  m.stone({ tone: pink, kind: 'plaster', from: l, to: r, bottom: H.terrace })
  const lid = (low, a, high, b, tone) => w.quad([[l, low, a], [r, low, a], [r, high, b], [l, high, b]], tone, { kind: 'plaster' })
  lid(H.terrace, 0, H.terrace, -back, 0x7f7974)
  steps(w, l, r, bottomBelt, L)
  eaves(w, l, r, -back, L)
  // The roof of the game ends at the front, further out than the real one. The cornice
  // runs on below its flat deck up to that edge and covers it.
  const { deck, top, z } = roofEdge
  lid(deck, z, deck - 0.09, cornice.over - back - 0.04, 0x706b70)
  w.box({ x, y: deck, z: 0, w: wide, h: top - 0.1 - deck, d: z, tone: 0x7a6e70, faces: 'f' })
  w.box({ x, y: top - 0.1, z: 0, w: wide, h: 0.1, d: z + 0.05, tone: 0x8d8586, faces: 'ftb' })
  courses(w, l, r, [0.6, 2.6, 4.2, 5], cuts, L)
}
function terrace(w, X, rows, piers, L) {
  for (const [a, b] of rows) parapet(w, Math.min(X(a), X(b)), Math.max(X(a), X(b)), H.terrace, H.rail, -0.14, L)
  for (const [a, b] of piers) {
    const x = (X(a) + X(b)) / 2
    w.box({ x, y: H.terrace, z: -0.4, w: b - a, h: H.rail - H.terrace - 0.12, d: 0.42, tone: smooth, kind: 'ashlar', faces: 'flrk' })
    w.box({ x, y: H.rail - 0.1, z: -0.45, w: b - a + 0.1, h: 0.12, d: 0.52, tone: 0x8a7571, faces: 'flrktb', level: L.MIDDLE })
  }
}
const footing = { tone: basalt, kind: 'plaster', out: 0.1 }
// One end and the pink wall up to the middle porch, on either side
function front(w, { from, to }, kit) {
  const L = kit.levels,
    { MIDDLE } = L,
    left = from === 0,
    // x of a place u metres from the middle, on the side of this builder
    X = (u) => mid + (left ? -u : u),
    inside = left ? [wing, to] : [from, long - wing],
    own = left ? [0, wing] : [long - wing, long],
    middleOf = (own[0] + own[1]) / 2,
    m = pinkWall(w, kit)

  // The stone end
  const wall = (tone, kind, bottom, top) => w.stone({ tone, kind, course: 0.4, from: own[0], to: own[1], bottom, top })
  wall(stone, 'rough', undefined, H.terrace)
  wall(smooth, 'ashlar', H.terrace, 6.2)
  wall(stone, 'rough', 6.2, H.belt)
  wall(smooth, 'ashlar', H.belt, H.pinkFrom)
  wall(pink, 'plaster', H.pinkFrom, w.height)
  // Its flank above the terrace
  const edge = left ? wing : long - wing,
    s = left ? 1 : -1
  w.side(edge, H.terrace, H.belt, -back, 0, s, stone, { kind: 'rough', course: 0.4 })
  w.side(edge, H.belt, H.pinkFrom, -back, 0, s, smooth, { kind: 'ashlar', course: 0.4 })
  w.side(edge, H.pinkFrom, w.height, -back, 0, s, pink, { kind: 'plaster' })
  const free = [left && w.ends[0] > 0, !left && w.ends[1] > 0],
    ends = (free[0] ? 'l' : '') + (free[1] ? 'r' : '')
  steps(w, ...own, bottomBelt, L, { run: free, ends })
  steps(w, ...own, topBelt, L, { run: [free[0] || !left, free[1] || left], ends: 'lr' })
  for (const [y, d] of [[6.08, 0.13], [13.2, 0.12]]) w.box({ x: middleOf, y, w: wing, h: 0.13, d, tone: red, faces: 'flrtb' })
  eaves(w, ...own, 0, L, { deep: back, run: [free[0] || !left, free[1] || left] })

  const cuts = []
  for (const u of bays.ends) {
    const x = X(u)
    for (const f of [1, 2]) pane(w, x, ...floors[f], { cuts, frame: left && f === 2 && u < 30 ? wood : 'white' })
    w.box({ x, y: 9.68, w: 1.6, h: 0.12, d: 0.16, tone: red, faces: 'flrtb', level: MIDDLE })
    pane(w, x, ...floors[3], { cuts })
    surround(w, x, H.pinkFrom, floors[3][0], floors[3][1], 1.33, 0.26, L, { sill: false })
    if (left || u > 30) {
      pane(w, x, ...floors[0], { cuts, w: 1.36, frame: left && u > 30 ? 0x8a8368 : 'white' })
      bars(w, x, floors[0], 1.36, left && u > 30 ? 0x8d876d : 0xd5d5d2, L)
      w.box({ x, y: 2.48, w: 1.66, h: 0.12, d: 0.16, tone: red, faces: 'flrtb', level: MIDDLE })
    }
  }
  cuts.push(...(left ? leftShops : rightShops)(w, X, kit))

  // The foot stands higher at the left end, up to the door of Elen.
  const high = 14.6
  if (left) w.plinth({ ...footing, top: 1.4, to: high })
  w.plinth({ ...footing, top: 0.6, from: left ? high : from, to })
  courses(w, ...own, [left ? 1.4 : 0.6, 2.6, 4.2, 5], cuts, L)
  courses(w, ...own, [6.2, 8.1, 9.8, 11.65, H.belt], cuts, L)
  between(w, m, ...inside, left ? [...cuts, [0, high, 0, 1.4]] : cuts, kit)
  terrace(w, X, rows, piers, L)
  upstairs(w, m, X, left, kit)
}
// The porch of two columns over the main door
function middle(w, { from, to }, kit) {
  const L = kit.levels,
    m = pinkWall(w, kit),
    cuts = [portal(w, mid, L, true)]
  between(w, m, from, to, cuts, kit)
  w.plinth({ ...footing, top: 0.6, from, to })
  terrace(w, (u) => mid + u, [[-0.85, 0.85]], [[-porch, -0.85], [0.85, porch]], L)
  for (const k of [-1, 1]) roundColumn(w, mid + k * 1.3, L)
  porchRoof(w, mid - 1.64, mid + 1.64, 'lr', L)
  pane(m, mid, 12.6, 15.2)
  surround(m, mid, 12.55, 12.6, 15.2, 1.33, 0.25, L, { sill: false })
  pane(m, mid, 8.75, 11.6, { frame: brown, w: 1.4 })
  pane(m, mid, H.terrace + 0.1, 8.05, { w: 1.45 })
  ironBalcony(m, mid, 8.72, L)
  shade(m, mid - 0.1, 3.2, 16.02, 1.25, L)
  for (const [x, y] of [[33.05, 10.95], [32.4, 7.5], [36.05, 14.75]]) m.aircon({ x, y })
  // Memorial tablets. Their texts and faces are left out.
  for (const [x, wide] of [[32.35, 0.85], [36.35, 0.6], [37.1, 0.6]]) plaque(w, x, 2.2, wide, 0.85, 0x5d6062, L.MIDDLE)
}
// Upright bars in front of a window of the ground floor
function bars(w, x, [y, top], wide, tone, { NEAR, MIDDLE }) {
  const n = 9
  for (let i = 0; i <= n; i++) w.box({ x: x + (i / n - 0.5) * wide, y, z: 0.05, w: 0.02, h: top - y, d: 0.02, tone, faces: 'flr', level: NEAR })
  for (const v of [0.12, 0.5, 0.88]) w.box({ x, y: y + v * (top - y), z: 0.04, w: wide + 0.08, h: 0.03, d: 0.02, tone, faces: 'ftb', level: MIDDLE })
}

// The pink wall: windows in brown stone beside the porches, two columns of balconies
// between them.
function upstairs(w, m, X, left, kit) {
  const L = kit.levels,
    { MIDDLE, NEAR } = L
  for (const u of [bays.near, bays.far]) {
    const x = X(u),
      last = u === bays.far
    pane(m, x, 13.35, 15.2)
    surround(m, x, 13.3, 13.35, 15.2, 1.33, 0.26, L)
    // The tall window under its hood. At the right end its lower half is walled up.
    const short = last && !left
    if (short) pane(m, x, 9.85, 11.6)
    else {
      pane(m, x, 8.83, 11.6, { frame: brown })
      m.box({ x, y: 9.62, z: -0.19, w: 1.33, h: 0.1, d: 0.08, tone: brown, faces: 'ftb', level: MIDDLE })
      for (let i = 1; i < 9; i++) m.box({ x: x + (i / 9 - 0.5) * 1.33, y: 8.85, z: -0.12, w: 0.025, h: 0.8, d: 0.02, tone: 'iron', faces: 'flr', level: NEAR })
    }
    surround(m, x, last ? H.terrace : 8.78, 8.78, 11.6, 1.4, 0.36, L, { sill: false })
    hood(m, x, 11.96, 2.12, L)
    if (!last && !left) glassRoom(w, m, L)
    else pane(m, x, H.terrace + 0.1, 8, { w: 1.42, panes: last ? 'cross' : 'two', frame: left ? wood : 'white' })
  }
  for (const [i, u] of bays.balconies.entries()) {
    const x = X(u)
    pane(m, x, 12.6, 15.15, { w: 1.3, frame: !left && i ? wood : 'white' })
    surround(m, x, 12.55, 12.6, 15.15, 1.3, 0.25, L, { sill: false })
    pane(m, x, 9, 11.6, { w: 1.3, frame: left && i ? wood : 'white' })
    pane(m, x, H.terrace + 0.08, 8, { w: 1.3, grille: i === 0, frame: left || !i ? wood : 'white' })
    stoneBalcony(m, x, 12.53, L)
    stoneBalcony(m, x, 8.92, L, { rail: 0.78 })
  }
  const x = X(bays.porch),
    wall = left ? wing : long - wing,
    inner = X(21.47)
  // The porch beside the end: stone up to the third floor, a pilaster, a door each floor
  const [a, b] = left ? [wing, inner] : [inner, wall]
  m.stone({ tone: smooth, course: 0.4, from: a - (left ? 0 : 0.9), to: b + (left ? 0.9 : 0), bottom: H.terrace, top: 8.7, out: 0.03 })
  pane(m, x, 9.3, 11.35)
  pane(m, x, H.terrace + 0.1, 7.9, { frame: brown, depth: 0.24 })
  pane(m, x, 12.6, 15.1, { frame: brown })
  surround(m, x, 12.55, 12.6, 15.1, 1.33, 0.25, L, { sill: false })
  m.pier({ x: X(21.8), w: 0.62, bottom: 8.7, top: 11.62, out: 0.12, tone: smooth, cap: false })
  roundColumn(w, X(21.72), L)
  porchRoof(w, a, b, left ? 'r' : 'l', L)
  // A narrow window in the flank of the end
  const s = left ? 1 : -1
  w.side(wall + s * 0.02, 13.45, 15, -1.25, -0.75, s, 0x33363a, { kind: 'paint', level: MIDDLE })
  w.side(wall + s * 0.035, 14.55, 14.63, -1.25, -0.75, s, 'white', { kind: 'paint', level: NEAR })

  onRoof(w, left, L)
  // A pink duct on the wall that bends out round the cornice, with a funnel at its top
  const duct = (x, low = H.terrace) => {
    const y = 15.95
    m.box({ x, y: low, z: 0.05, w: 0.15, h: y - low, d: 0.14, tone: 0xc4a39d, faces: 'flr', level: MIDDLE })
    m.limb([x, y, 0.12], [x, 17.2, back + 0.16], 0.1, 0.13, { sides: 4, tone: 0xb3958f, kind: 'plaster', level: MIDDLE })
    m.box({ x, y: 17.12, z: back + 0.05, w: 0.3, h: 0.3, d: 0.26, tone: 0xb3958f, faces: 'flrtb', level: MIDDLE })
  }
  if (!left) {
    duct(41.85)
    m.aircon({ x: X(16.4), y: 7 })
    shade(m, X(bays.balconies[0]), 1.9, 15.95, 0.8, L)
    return
  }
  shade(m, X(14), 2.7, 15.85, 0.9, L)
  duct(22.3)
  duct(22.72)
  // One of the two goes on above the roof, with a cap.
  w.post({ x: 22.3, z: 0.18, y: 17.4, r: 0.1, h: 0.75, tone: pink, sides: 8, level: MIDDLE })
  w.post({ x: 22.3, z: 0.18, y: 18.1, r: 0.19, h: 0.36, tone: 0xb9a184, sides: 8, level: MIDDLE })
  // The grey partition of the terrace beside the pipes, a dish and the cooling units
  w.box({ x: 23, y: H.terrace, z: -back, w: 0.06, h: 2.3, d: 1.5, tone: 0x9a9294, faces: 'flr', level: MIDDLE })
  for (const [x, y] of [[17.75, 14.55], [17.85, 11.1], [18.8, 11.2]]) m.aircon({ x, y })
  dish(w, 27.1, 7.3, -1.1, 0.62, L)
}
// What stands on the roof. The roof of the game lies further out than the real one and
// would hide it, so everything is as much higher as it takes to show over the edge like
// in the pictures from across the avenue.
export const roofs = {
  attics: [[46.5, 55.8, 18.55], [47.95, 49.65, 19], [52.3, 54, 19]],
  chimneys: [[4.05, -2.5, 0.38, 20.2], [27.68, -2, 0.18, 19.4], [27.95, -2, 0.36, 19.15]],
  dormers: [4.75, 17.5, 30.2, 39],
}
function onRoof(w, left, { MIDDLE }) {
  const here = (x) => x < mid === left,
    foot = 17.2
  // Grey attics with two dark openings
  for (const [l, r, top] of roofs.attics.filter(([l]) => here(l))) {
    const x = (l + r) / 2,
      open = r - l < 3
    w.box({ x, y: foot, z: open ? -3.6 : -3, w: r - l, h: top - foot, d: open ? 2.6 : 1.9, tone: 0x85817d, kind: 'ashlar', faces: 'flrt' })
    if (!open) continue
    w.sheet(x, foot + 0.3, -0.98, r - l - 0.3, top - foot - 0.44, 0x2f2d2e)
    w.box({ x, y: top, z: -3.6, w: r - l + 0.2, h: 0.08, d: 2.75, tone: 0x9a9b9c, kind: 'metal', faces: 'flrtb', level: MIDDLE })
  }
  for (const [x, z, wide, top] of roofs.chimneys.filter(([x]) => here(x))) w.box({ x, y: foot, z, w: wide, h: top - foot, d: 0.5, tone: 0xa8998a, kind: 'ashlar', course: 0.14, faces: 'flrkt' })
  // Small gables of red sheet
  for (const x of roofs.dormers.filter(here)) {
    const [low, side, top, z] = [17.4, 18.1, 18.42, -1.4]
    w.box({ x, y: low, z: z - 2, w: 0.84, h: side - low, d: 2, tone: 0x654640, faces: 'flr' })
    w.quad([[x - 0.42, side, z], [x + 0.42, side, z], [x, top, z], [x, top, z]], 0x654640)
    for (const s of [-1, 1]) w.quad([[x + s * 0.48, side - 0.03, z + 0.06], [x, top + 0.04, z + 0.06], [x, top + 0.04, z - 2], [x + s * 0.48, side - 0.03, z - 2]], 0x6f4b44, { kind: 'metal', level: MIDDLE })
  }
}
// The half round iron balcony between the columns
function ironBalcony(m, x, y, { MIDDLE, NEAR }) {
  const r = 0.87,
    n = 12,
    p = (i, k = r) => [x - Math.cos((i / n) * Math.PI) * k, Math.sin((i / n) * Math.PI) * k * 0.9]
  for (let i = 0; i < n; i++) {
    const [a, b] = p(i, 0.95),
      [c, d] = p(i + 1, 0.95)
    m.quad([[a, y - 0.2, b], [c, y - 0.2, d], [c, y, d], [a, y, b]], pale, { level: MIDDLE })
    m.quad([[x, y - 0.2, 0], [c, y - 0.2, d], [a, y - 0.2, b], [x, y - 0.2, 0]], pale, { level: MIDDLE, shade: 0.7 })
    const [e, f] = p(i),
      [g, h] = p(i + 1)
    for (const v of [0.12, 0.98, 1.16]) m.quad([[e, y + v, f], [g, y + v, h], [g, y + v + 0.05, h], [e, y + v + 0.05, f]], 'iron', { kind: 'metal', level: MIDDLE })
    for (const t of [0, 0.5]) m.box({ x: e + (g - e) * t, y: y + 0.1, z: f + (h - f) * t, w: 0.022, h: 1.06, d: 0.022, tone: 'iron', faces: 'flr', level: NEAR })
  }
}
// Somebody closed the terrace right of the middle porch with glass.
function glassRoom(w, m, { MIDDLE }) {
  const [l, r, y, top] = [36.75, 41.55, H.terrace + 0.75, 8],
    x = (l + r) / 2,
    z = -0.45
  w.box({ x, y: H.terrace, z: z - 0.03, w: r - l, h: y - H.terrace, d: 0.06, tone: 0x8a8d90, faces: 'flr' })
  w.glass(x, y, z, r - l, top - y, { goods: 'home', depth: 3.4, seed: 5 })
  // Pale curtains behind three of the four panes
  for (let i = 0; i < 15; i++) w.sheet(l + 0.14 + (i + 0.5) * 0.226, y + 0.05, z + 0.016, 0.226, top - y - 0.1, [0xa9aca8, 0xb7b9b4, 0x9a9e9c][i % 3], MIDDLE, 'cloth')
  for (let i = 0; i <= 4; i++) w.box({ x: l + 0.04 + (i / 4) * (r - l - 0.08), y, z: z - 0.03, w: 0.08, h: top - y, d: 0.06, tone: 0x8a9094, faces: 'flr', level: i % 4 ? MIDDLE : 0 })
  for (const [u, s] of [[l, -1], [r, 1]]) w.side(u, H.terrace, top, -back, z - 0.03, s, 0x55585b, { kind: 'metal' })
  w.quad([[l - 0.1, top, z + 0.2], [r + 0.1, top, z + 0.2], [r + 0.1, top + 0.32, -back], [l - 0.1, top + 0.32, -back]], 0x4d4f52, { kind: 'metal' })
  w.box({ x, y: top - 0.1, z: z + 0.1, w: r - l + 0.2, h: 0.12, d: 0.1, tone: 0x5b5e61, faces: 'fb', level: MIDDLE })
}
function dish(w, x, y, z, r, { MIDDLE, NEAR }) {
  const ring = 10,
    p = (i, k, d) => [x + Math.cos((i / ring) * 6.2832) * r * k, y + Math.sin((i / ring) * 6.2832) * r * k, z + d]
  for (let i = 0; i < ring; i += 2) w.quad([p(0, 0, 0), p(i, 1, 0.14), p(i + 1, 1, 0.14), p(i + 2, 1, 0.14)], 0xa9acae, { level: MIDDLE })
  w.limb([x, y - 0.1, z], [x, y - r - 0.6, z - 0.2], 0.03, 0.03, { sides: 4, tone: steel, kind: 'metal', level: NEAR })
  w.limb([x, y - r * 0.8, z + 0.12], [x, y, z + 0.6], 0.015, 0.015, { sides: 3, tone: steel, kind: 'metal', level: NEAR })
}

// ---- Shops and doorways ----
const goldLetters = '#cdb06a'
// A house door in a frame of grey basalt under a stepped lintel. Gives its cut back.
function portal(w, x, { MIDDLE, NEAR }, steel) {
  const open = 1.36,
    jamb = 0.44
  w.door({ x, w: open, h: 2.35, y: 0.1, depth: 0.4, fanlight: 0.62, ...(steel ? { style: 'iron', frame: 0x6d4a44, leaves: 1 } : { style: 'wood', frame: brown }) })
  // Boarded up over the door
  w.sheet(x, 2.47, -0.37, open - 0.1, 0.61, 0x2c2422, 0, 'wood')
  for (const s of [-1, 1]) w.box({ x: x + s * (open / 2 + jamb / 2), w: jamb, h: 3.07, d: 0.14, tone: basalt, kind: 'plaster', faces: 'flr' })
  for (const s of [-1, 1]) w.box({ x: x + s * (open / 2 + 0.07), z: 0.14, w: 0.14, h: 3.07, d: 0.05, tone: 0x66686b, faces: 'flr', level: NEAR })
  w.box({ x, y: 3.07, w: open + 2 * jamb, h: 0.66, d: 0.14, tone: basalt, kind: 'plaster', faces: 'flrb' })
  for (const [i, [lo, hi, out]] of [[3.73, 3.86, 0.24], [3.86, 3.98, 0.34], [3.98, 4.12, 0.44]].entries()) w.box({ x, y: lo, w: open + 2 * jamb + 2 * (out - 0.14), h: hi - lo, d: out, tone: 0x64666a, faces: 'flrtb', level: i === 2 ? 0 : MIDDLE })
  if (steel) w.sheet(x - 0.1, 1.45, -0.345, 0.17, 0.72, 0x22282b, NEAR)
  return [x - open / 2 - jamb, x + open / 2 + jamb, 0, 4.2]
}
const plaque = (w, x, y, wide, h, tone, level) => w.box({ x, y, w: wide, h, d: bulge + 0.05, tone, kind: 'plaster', faces: 'flrtb', level })
// Three glass panes: a wide one between two narrow ones with a lit gold curtain
export const elen = [
  { u: 14, text: 'ԷԼԵՆ', small: 'ռեստորան' },
  { u: 9.44, text: 'ЭЛЕН', small: 'ресторан' },
  { u: 4.67, text: 'ELEN', small: 'restaurant' },
]
const slate = 0x55718a
function elenSign(w, x, y, { text, small }, z) {
  for (const s of [-1, 1]) w.sign({ x: x + s * 1.07, y, z, w: 0.76, h: 0.42, text: small, bg: slate, fg: '#c9d6df' })
  w.sign({ x, y, z: z + 0.02, w: 1.4, h: 0.46, text, bg: 0x5f7c95, fg: '#eef2f3' })
}
function leftShops(w, X, kit) {
  const L = kit.levels,
    { MIDDLE, NEAR } = L,
    cuts = [portal(w, X(bays.porch), L)]
  // Low windows of the cellar in the foot of the left end, with bars like a fan
  for (const u of bays.ends) {
    const x = X(u)
    w.sheet(x, 0.42, 0.115, 0.95, 0.62, 0x1d1c1d, MIDDLE)
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * Math.PI
      w.limb([x - Math.cos(a) * 0.1, 0.45, 0.14], [x - Math.max(-0.46, Math.min(0.46, Math.cos(a) * 0.62)), 0.45 + Math.sin(a) * 0.57, 0.14], 0.013, 0.013, { sides: 3, tone: 0xb9b8b0, kind: 'metal', level: NEAR })
    }
    w.box({ x, y: 0.42, z: 0.12, w: 0.95, h: 0.04, d: 0.03, tone: 0xb9b8b0, faces: 'ft', level: NEAR })
  }
  // More memorial tablets
  for (const [x, y, wide, h] of [[1.5, 1.72, 0.95, 0.72], [4.85, 1.72, 0.66, 0.92], [9.2, 1.75, 0.75, 1], [9.93, 1.72, 0.5, 1.05]]) plaque(w, x, y, wide, h, 0x5d6062, MIDDLE)
  relief(w, 13.1, L)

  // The restaurant Elen: its door under a blue-grey box, three windows under red cloth
  const door = 16,
    head = 4.05
  w.door({ x: door, w: 1.5, h: 2.7, y: 0.34, depth: 0.28, fanlight: head - 3.04, style: 'glass', frame: brown, goods: 'restaurant', steps: 0x2d3634 })
  for (const s of [-1, 1]) {
    w.display({ x: door + s * 1.03, w: 0.56, y: 0.34, h: head - 0.34, goods: 'restaurant', frame: brown, sill: null, depth: 0.26 })
    w.box({ x: door + s * 0.755, y: 0.34, z: -0.28, w: 0.1, h: head - 0.34, d: 0.29, tone: brown, faces: 'flr' })
  }
  w.box({ x: door, y: 3, z: -0.26, w: 2.6, h: 0.14, d: 0.12, tone: brown, faces: 'fb', level: MIDDLE })
  cuts.push([door - 1.31, door + 1.31, 0, 4.2])
  w.box({ x: door, y: head, w: 2.62, h: 0.15, d: bulge, tone: stone, kind: 'rough', faces: 'f', level: MIDDLE })
  w.box({ x: door, y: 4.12, z: 0.05, w: 2.9, h: 0.5, d: 0.85, tone: 0x4c6276, faces: 'flrtb' })
  for (const s of [-0.85, 0, 0.85]) w.quad([[door + s - 0.3, 4.1, 0.25], [door + s + 0.3, 4.1, 0.25], [door + s + 0.3, 4.1, 0.7], [door + s - 0.3, 4.1, 0.7]], 0xe9e4d3, { kind: 'glow', level: MIDDLE })
  elenSign(w, door, 4.14, elen[2], 0.9)
  // Two round steps of dark polished stone, over the square ones of the kit
  for (const [r, h] of [[1.75, 0.17], [1.35, 0.34]]) {
    const s = w.spot(door, 0.02)
    s.post({ r, h, tone: 0x2f3836, sides: 20, kind: 'plaster', y: 0 })
    s.disc({ y: h + 0.004, r, tone: 0x36413e, sides: 20 })
  }
  for (const s of [-1, 1]) pot(w, door + s * 1.62, 0.62, L)

  for (const q of elen) {
    const x = X(q.u),
      wide = 2.63
    w.display({ x, w: wide, y: 0.62, h: 3.5, goods: 'restaurant', frame: brown, transom: 1.05, depth: 0.3, sill: null, room: 4 })
    cuts.push([x - wide / 2, x + wide / 2, 0.6, 4.2])
    // Gold cloth with a light behind it, brightest along both edges
    w.sheet(x, 0.66, -0.284, wide - 0.08, 3.42, 0x9a7029, 0, 'glow')
    for (const s of [-1, 1]) {
      w.box({ x: x + s * 0.86, y: 0.62, z: -0.26, w: 0.08, h: 3.5, d: 0.08, tone: brown, faces: 'flr', level: MIDDLE })
      for (const [u, t, tone] of [[1.21, 0.1, 0xffe3a0], [1.08, 0.05, 0x7d571f], [0.98, 0.06, 0xd2a043]]) w.sheet(x + s * u, 0.7, -0.268, t, 3.35, tone, MIDDLE, 'glow')
    }
    for (let i = 0; i < 6; i++) w.sheet(x + (i - 2.5) * 0.27, 3.12, -0.268, 0.09, 0.95, i % 2 ? 0x7d571f : 0xbf923b, NEAR, 'glow')
    // The closed blind of gold slats
    w.sheet(x, 0.68, -0.266, 1.64, 2.36, 0x54401f, MIDDLE, 'wood')
    for (let i = 0; i < 18; i++) w.sheet(x, 0.78 + i * 0.125, -0.25, 1.6, 0.05, i % 5 ? 0x94733a : 0xc79a4a, NEAR, 'metal')
    w.box({ x, y: 0, w: wide + 0.1, h: 0.62, d: 0.13, tone: basalt, kind: 'plaster', faces: 'flrt' })
    w.awning({ x, y: 4.16, w: 3, out: 1.1, drop: 0.75, valance: 0.16, tone: 0x953a45 })
    elenSign(w, x, 4.2, q, bulge + 0.02)
  }
  const rain = 22.55
  w.box({ x: rain, y: 0.25, z: 0.08, w: 0.13, h: 4.6, d: 0.13, tone: 0x6b4037, faces: 'flr' })
  w.box({ x: rain, y: 4.78, z: 0.06, w: 0.26, h: 0.5, d: 0.4, tone: 0x6b4037, faces: 'flrtb', level: MIDDLE })
  silverPipe(w, 8.5, L)
  dish(w, 5.45, 11, 0.5, 0.55, L)
  for (const [x, y] of [[7.75, 11], [7.7, 14.2]]) w.aircon({ x, y })
  w.aircon({ x: 13.75, y: 4.24 })
  w.sign({ x: 13.95, y: 2.74, w: 0.5, h: 0.32, z: bulge, text: '9', style: 'plate' })
  return cuts
}
// A slab of red tuff beside the door of Elen, cut in steps, with carved ribs and a sun.
// Drawn freely after the picture, its letters are left out.
function relief(w, x, { MIDDLE, NEAR }) {
  const slab = { tone: 0x7c665e, kind: 'plaster' },
    z = 0.2
  w.box({ ...slab, x, y: 2.05, w: 0.86, h: 1.6, d: z, faces: 'flrtb' })
  w.box({ ...slab, x: x - 0.08, y: 1.78, w: 0.7, h: 0.27, d: z, faces: 'flrb', level: MIDDLE })
  w.box({ ...slab, x: x - 0.17, y: 1.2, w: 0.52, h: 0.58, d: z, faces: 'flrb', level: MIDDLE })
  // Two rows of tall ribs, a row of short ones above them and two long lines
  const rib = (u, y, h, i) => w.box({ x: x + u, y, z, w: 0.034, h, d: 0.03, tone: i % 2 ? 0x9c857b : 0x8c746a, kind: 'plaster', faces: 'flrt', level: NEAR })
  for (let i = 0; i < 12; i++) {
    const u = (i - 5.5) * 0.066
    if (Math.abs(u + 0.24) > 0.13) rib(u, 2.13, 0.2 + 0.13 * noise(i * 3.1), i)
    if (Math.abs(u - 0.22) > 0.13) rib(u, 2.5 + 0.05 * noise(i * 5.3), 0.36, i + 1)
    if (i > 2) rib(u, 2.98, 0.08 + 0.2 * noise(i * 7.7), i)
  }
  for (const u of [-0.36, -0.31]) rib(u, 2.98, 0.5, 1)
  for (const [u, v, r] of [[-0.24, 2.28, 0.13], [0.22, 2.7, 0.14]])
    for (const [k, tone] of [[1, 0x9c857b], [0.72, 0x67534c], [0.4, 0x95807a]]) w.disc({ x: x + u, y: v, z: z + 0.036 - (k - 1) * 0.05, r: r * k, tone, sides: 10, upright: true, level: NEAR })
}
// A clipped ball in a dark basket that widens upwards
function pot(w, x, z, { MIDDLE }) {
  const s = w.spot(x, z, 45)
  s.solid({ w: 0.42, d: 0.42, h: 1.2, name: 'planter' })
  s.post({ r: 0.2, top: 0.31, h: 0.85, tone: 0x322a2c, sides: 4, kind: 'plaster' })
  s.quad([[-0.2, 0.83, 0.2], [0.2, 0.83, 0.2], [0.2, 0.83, -0.2], [-0.2, 0.83, -0.2]], 0x2b231c, { level: MIDDLE })
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 8; i++) {
      const p = (a, b) => {
        const t = (b / 4) * Math.PI,
          k = 0.29 * Math.sin(t)
        return [Math.sin((a / 4) * Math.PI) * k, 1.08 - Math.cos(t) * 0.28, Math.cos((a / 4) * Math.PI) * k]
      }
      s.leaves([p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], 0x4d6a35, 'dense', 0, [[i * 0.2, j * 0.2], [i * 0.2 + 0.2, j * 0.2], [i * 0.2 + 0.2, j * 0.2 + 0.2], [i * 0.2, j * 0.2 + 0.2]])
    }
}
function silverPipe(w, x, { MIDDLE }) {
  const tone = 0xaab0b4,
    top = H.eaves
  w.box({ x, y: 0.2, z: 0.3, w: 0.13, h: top - 0.1, d: 0.12, tone, kind: 'metal', faces: 'flr' })
  w.limb([x, top + 0.06, 0.36], [x, top + 0.62, cornice.over + 0.08], 0.075, 0.075, { sides: 4, tone, kind: 'metal', level: MIDDLE })
  w.box({ x, y: top + 0.6, z: cornice.over - 0.02, w: 0.26, h: 0.28, d: 0.22, tone, kind: 'metal', faces: 'flrtb', level: MIDDLE })
  for (const y of [2, 6.6, 10.4, 14]) w.box({ x, y, w: 0.06, h: 0.05, d: 0.32, tone: steel, faces: 'lrtb', level: MIDDLE })
}
// A flat iron ring
function ring(w, x, y, z, r, level) {
  const p = (i, k) => [x + Math.cos((i * Math.PI) / 4) * r * k, y + Math.sin((i * Math.PI) / 4) * r * k, z]
  for (let i = 0; i < 8; i++) w.quad([p(i, 0.86), p(i, 1), p(i + 1, 1), p(i + 1, 0.86)], 'iron', { kind: 'metal', level })
}
// The perfume shop Hermitage has four wide windows, the third with its door.
function rightShops(w, X, kit) {
  const L = kit.levels,
    { MIDDLE, NEAR } = L,
    cuts = [portal(w, X(bays.porch), L)],
    wide = 2.88,
    top = 4.12
  const shop = { goods: 'salon', frame: 0x7d878a, sill: null, depth: 0.2, room: 4.5 }
  for (const [i, u] of [bays.near, ...bays.balconies, bays.far].entries()) {
    const x = X(u)
    cuts.push([x - wide / 2, x + wide / 2, 0, 4.2])
    if (i === 2) {
      w.door({ x: x - 0.62, w: 1.64, h: 2.5, y: 0.02, depth: 0.3, fanlight: top - 2.52, frame: 0x59483c, goods: shop.goods })
      w.display({ ...shop, x: x + 0.82, w: 1.24, y: 0.1, h: top - 0.1 })
      w.box({ x: x + 0.2, y: 0.04, z: -0.26, w: 0.1, h: top - 0.04, d: 0.27, tone: 0x59483c, faces: 'flr' })
    } else {
      w.display({ ...shop, x, w: wide, y: 0.36, h: top - 0.36 })
      // A milky strip at the side and across the glass, a poster in blue. The real ones
      // show a brand, these words are ours (guess), like the goods on the shelves.
      w.sheet(x + wide / 2 - 0.27, 0.42, -0.185, 0.4, top - 0.5, 0xb9c4c1, MIDDLE)
      w.sheet(x - 0.12, 1.55, -0.167, wide - 0.55, 0.3, 0xb5ac93, MIDDLE)
      w.words([[x - 0.3, 1.98, -0.17], [x + 0.75, 1.98, -0.17], [x + 0.75, 3.62, -0.17], [x - 0.3, 3.62, -0.17]], { text: ['ԲՈՒՐՄՈՒՆՔ\nամեն օր', 'PARFUM\nYerevan', '', 'ԲՈՒՐՄՈՒՆՔ\nամեն օր'][i], bg: 0x2f67a8, fg: '#e9f1f8', font: 'poster', w: 1.05, h: 1.64, lit: true, level: MIDDLE })
    }
    // The railing of an inner floor, black iron with rings
    if (i !== 2) {
      for (const v of [1.94, 2.78]) w.sheet(x - 0.2, v, -0.186, wide - 0.56, 0.035, 'iron', MIDDLE, 'metal')
      for (let k = 0; k < 6; k++) ring(w, x - 1.17 + k * 0.38, 2.38, -0.186, 0.18, NEAR)
    }
    w.box({ x, y: 0, w: wide, h: i === 2 ? 0.035 : 0.375, d: 0.13, tone: 0x8d9191, kind: 'plaster', faces: 'flrt', level: MIDDLE })
  }
  // One dark board over all four windows
  const board = [36.6 + 1.05, 56.2]
  w.box({ x: (board[0] + board[1]) / 2, y: 4.04, z: 0.04, w: board[1] - board[0], h: 0.68, d: 0.24, tone: 0x2b2c2f, faces: 'flrtb' })
  w.box({ x: (board[0] + board[1]) / 2, y: 4.06, z: 0.28, w: board[1] - board[0], h: 0.05, d: 0.02, tone: 0x8a7a52, faces: 'ftb', level: MIDDLE })
  const s = X(bays.balconies[1])
  w.sign({ x: s - 1.35, y: 4.16, z: 0.285, w: 2, h: 0.46, text: 'ՀԵՐՄԻՏԱԺ', style: 'letters', font: 'serif', fg: goldLetters })
  w.sheet(s - 0.02, 4.2, 0.3, 0.38, 0.38, 0xa58c50, MIDDLE, 'metal')
  w.sign({ x: s + 1.35, y: 4.16, z: 0.285, w: 2, h: 0.46, text: 'HERMITAGE', style: 'letters', font: 'serif', fg: goldLetters })
  // Small dark signs hang there, what they say is a guess.
  for (const x of [41.8, 56.1]) w.sign({ x, y: 2.75, z: 0.06, w: 1, h: 0.62, text: 'HERMITAGE\nbeauty house', style: 'hanging', font: 'serif', bg: 0x222326, fg: goldLetters })
  w.sign({ x: 51.05, y: 2.62, z: bulge, w: 0.9, h: 0.9, text: 'HERMITAGE\nbeauty house', font: 'serif', bg: 0x222326, fg: goldLetters })
  w.box({ x: 42.35, y: 0.2, z: 0.08, w: 0.12, h: 3.9, d: 0.12, tone: 0x3f3634, faces: 'flr', level: MIDDLE })
  plaque(w, 41.5, 2.2, 0.7, 0.9, 0x54575a, MIDDLE)
  plaque(w, 61.15, 2.3, 0.75, 0.75, 0x54575a, MIDDLE)

  // A shop front in pale green wood, seen in 2021. Its name could not be read (guess).
  const c = 63.3,
    mint = 0x5a7873,
    night = 0x3b5551 // its board
  w.display({ x: c - 0.93, w: 0.94, y: 0.95, h: 2.35, goods: 'cafe', frame: mint, sill: null })
  w.display({ x: c + 0.93, w: 0.94, y: 0.95, h: 2.35, goods: 'cafe', frame: mint, sill: null })
  w.door({ x: c, w: 0.92, h: 2.4, y: 0.05, depth: 0.24, fanlight: 0.85, frame: mint, goods: 'cafe' })
  for (const s of [-1, 1]) {
    w.box({ x: c + s * 0.46, y: 0.06, z: -0.2, w: 0.09, h: 3.26, d: 0.24, tone: mint, faces: 'flr' })
    w.box({ x: c + s * 0.93, y: 0, w: 0.94, h: 0.95, d: 0.12, tone: mint, faces: 'flrt' })
    w.box({ x: c + s * 0.93, y: 0.18, z: 0.12, w: 0.66, h: 0.58, d: 0.025, tone: 0x6b9c94, faces: 'flrt', level: NEAR })
    w.box({ x: c + s * 1.43, y: 0, w: 0.1, h: 4.12, d: 0.16, tone: mint, faces: 'flr' })
  }
  w.box({ x: c, y: 3.3, w: 2.8, h: 0.82, d: 0.14, tone: night, faces: 'flrtb' })
  w.sign({ x: c, y: 3.42, z: 0.14, w: 2.3, h: 0.5, text: 'ՍՐՃԱՐԱՆ', style: 'letters', fg: '#c9ddd6', lit: false })
  cuts.push([c - 1.48, c + 1.48, 0, 4.2])
  silverPipe(w, 60, L)
  silverPipe(w, long - 0.16, L)
  for (const [x, y] of [[60.95, 14.1], [64.6, 7.1]]) w.aircon({ x, y })
  dish(w, 60.3, 8.1, 0.45, 0.5, L)
  return cuts
}

// ---- The two ends ----
// Seen from close by at the end towards number 11, in parts at the other one, which is
// the same the other way round.
function end(w, { side }, kit) {
  const L = kit.levels,
    { MIDDLE, NEAR } = L,
    U = (v) => (side > 0 ? v : w.length - v),
    cuts = [],
    foot = side > 0 ? 0.6 : 1.4,
    columns = [5.6, 9.2]
  w.stone({ tone: stone, kind: 'rough', course: 0.4, top: H.ledge })
  w.stone({ tone: smooth, course: 0.42, bottom: H.ledge, top: 6.2 })
  w.stone({ tone: stone, kind: 'rough', course: 0.4, bottom: 6.2, top: H.belt })
  w.stone({ tone: smooth, course: 0.4, bottom: H.belt, top: H.pinkFrom })
  w.stone({ tone: pink, kind: 'plaster', bottom: H.pinkFrom })
  w.plinth({ tone: basalt, kind: 'plaster', out: 0.1, top: foot })
  for (const v of columns) {
    const x = U(v)
    pane(w, x, ...floors[0], { cuts, w: 1.36, frame: 'white' })
    bars(w, x, floors[0], 1.36, 0xd5d5d2, L)
    w.box({ x, y: 2.48, w: 1.66, h: 0.12, d: 0.16, tone: red, faces: 'flrtb', level: MIDDLE })
    pane(w, x, ...floors[1], { cuts, frame: 0x8d8778 })
    pane(w, x, 9, 11.65, { cuts })
    pane(w, x, 12.6, 15.1, { cuts, frame: brown })
    surround(w, x, 12.55, 12.6, 15.1, 1.33, 0.25, L, { sill: false })
    stoneBalcony(w, x, 8.92, L, { rail: 0.78 })
    stoneBalcony(w, x, 12.57, L, { tone: 0x9a8a86 })
    w.sheet(x, 0.12, 0.115, 0.7, 0.36, 0x1d1c1d, MIDDLE)
  }
  courses(w, 0, w.length, [foot, 2.6, 4.2, 5], cuts, L)
  courses(w, 0, w.length, [6.2, 8.1, 9.8, 11.65, H.belt], cuts, L)
  steps(w, 0, w.length, bottomBelt, L)
  steps(w, 0, w.length, topBelt, L)
  for (const y of [6.08, 13.2]) w.box({ x: w.length / 2, y, w: w.length, h: 0.13, d: 0.125, tone: red, faces: 'flrtb' })
  eaves(w, 0, w.length, 0, L, { deep: 0.1, run: [side < 0, side > 0] })
  // One long sheet over both upper balconies
  shade(w, U(7.4), 6.6, 16, 1.5, L)
  w.aircon({ x: U(7.4), y: 14.6 })
  // A strip that hides the belts of the old wall round the corner
  const rear = side > 0 ? w.length - 0.15 : 0.15
  w.box({ x: rear, y: H.pinkFrom, z: -0.05, w: 0.3, h: H.eaves - H.pinkFrom, d: 0.09, tone: pink, kind: 'plaster', faces: 'flr' })
  if (side < 0) return
  // A dentist upstairs. The real sign has a name, but no picture of it is new enough.
  for (const [y, text, wide] of [[4.27, 'ԴԵՆՏԱԼ', 2], [3.65, 'ԿԼԻՆԻԿԱ', 2.2]]) w.sign({ x: 2, y, z: bulge, w: wide, h: 0.58, text, style: 'letters', fg: '#3c63b4', lit: false })
  // Ivy from the terrace of the yard
  for (let i = 0; i < 40; i++) {
    const k = (n) => noise(i * 5.3 + n),
      x = 12.9 + k(1) * 3.1,
      y = 5 - k(2) * (1.1 + 1.2 * Math.abs(Math.sin(x * 2.1))),
      r = 0.26 + 0.16 * k(3)
    w.leaves([[x - r, y - r, 0.12 + 0.1 * k(4)], [x + r, y - r, 0.1 + 0.12 * k(5)], [x + r, y + r, 0.12], [x - r, y + r, 0.14]], i % 3 ? 0x4c5f35 : 0x5e7040, 4 + (i % 2), i % 3 ? MIDDLE : 0)
  }
  flowerStand(w, 2.1, 2.3, L)
}
// The flower seller at the corner: a white wooden stall under dark red cloth
function flowerStand(w, x, z, { MIDDLE, NEAR }) {
  const s = w.spot(x, z),
    wide = 3,
    deep = 1.3,
    white = 0xcfc8ba
  s.solid({ w: wide, d: deep, h: 2.6, name: 'flower stand' })
  for (const a of [-1, 1]) for (const b of [-1, 1]) s.box({ x: a * (wide / 2 - 0.05), z: b * (deep / 2 - 0.05) - 0.05, w: 0.1, h: 2.3, d: 0.1, tone: white, kind: 'wood', faces: 'flrk' })
  s.box({ y: 0, z: -deep / 2 + 0.02, w: wide, h: 2.3, d: 0.06, tone: 0x54443a, kind: 'wood', faces: 'fk' })
  for (const y of [0.85, 1.35, 1.8]) s.box({ y, z: -deep / 2 + 0.06, w: wide - 0.1, h: 0.05, d: y < 1 ? deep - 0.1 : 0.42, tone: white, kind: 'wood', faces: 'ftb', level: MIDDLE })
  s.box({ y: 0, z: deep / 2 - 0.12, w: wide - 0.1, h: 0.85, d: 0.05, tone: 0xb9b0a0, kind: 'wood', faces: 'fk' })
  const cloth = 0x7a2730
  const p = [[-0.95, 2.35], [-0.5, 2.62], [0.1, 2.68], [0.7, 2.5], [0.95, 2.22]]
  for (let i = 1; i < p.length; i++) {
    const [[a, b], [c, d]] = [p[i - 1], p[i]]
    s.quad([[-wide / 2 - 0.2, d, c], [wide / 2 + 0.2, d, c], [wide / 2 + 0.2, b, a], [-wide / 2 - 0.2, b, a]], cloth, { kind: 'cloth' })
  }
  s.quad([[-wide / 2 - 0.2, 1.98, 0.95], [wide / 2 + 0.2, 1.98, 0.95], [wide / 2 + 0.2, 2.22, 0.95], [-wide / 2 - 0.2, 2.22, 0.95]], cloth, { kind: 'cloth' })
  for (const k of [-1, 1]) {
    const u = k * (wide / 2 + 0.2)
    s.quad([[u, 2, 0.95], [u, 2, -0.95], [u, 2.35, -0.95], [u, 2.22, 0.95]], cloth, { kind: 'cloth', level: MIDDLE })
    s.quad([[u, 2.35, -0.95], [u, 2.22, 0.95], [u, 2.68, 0.1], [u, 2.62, -0.5]], cloth, { kind: 'cloth', level: MIDDLE })
  }
  // Bunches on the shelves and in buckets in front
  const petals = [0xd8b23a, 0xc4404a, 0xd9cfc6, 0xc25a86, 0xb8432f]
  for (let i = 0; i < 24; i++) {
    const row = i % 3,
      u = ((Math.floor(i / 3) + 0.5) / 8 - 0.5) * (wide - 0.3) + (noise(i) - 0.5) * 0.12,
      y = row < 2 ? [1.4, 1.85][row] : 0.9,
      v = row < 2 ? -deep / 2 + 0.3 : 0.2,
      r = 0.17 + 0.05 * noise(i * 3)
    s.leaves([[u - r, y, v], [u + r, y, v + 0.05], [u + r, y + r * 2.1, v + 0.05], [u - r, y + r * 2.1, v]], petals[Math.floor(noise(i * 2.7) * 5)], 'flowers', MIDDLE)
  }
  for (let i = 0; i < 6; i++) {
    const u = (i / 5 - 0.5) * (wide - 0.4),
      v = deep / 2 + 0.16
    s.post({ x: u, z: v, r: 0.12, top: 0.15, h: 0.32, tone: 0x4a4d50, sides: 6, level: NEAR })
    for (const t of [0.3, 1.8]) s.leaves([[u - Math.cos(t) * 0.24, 0.26, v - Math.sin(t) * 0.24], [u + Math.cos(t) * 0.24, 0.26, v + Math.sin(t) * 0.24], [u + Math.cos(t) * 0.24, 0.8, v + Math.sin(t) * 0.24], [u - Math.cos(t) * 0.24, 0.8, v - Math.sin(t) * 0.24]], petals[(i * 2) % 5], 'flowers', MIDDLE)
  }
  for (let i = 0; i < 5; i++) s.box({ x: (i / 4 - 0.5) * 2.4, y: 2.02, z: 0.5, w: 0.07, h: 0.09, d: 0.07, tone: 0xffe2ad, kind: 'glow', faces: 'flrkb', level: NEAR })
}

// ---- Pavement ----
// Plane trees stand in a row between the pavement and the kerb, big old ones and young
// ones. Limbs as [radius below, above, points], leaves as [x, y, z, radius].
const plane = {
  limbs: [
    [0.3, 0.23, [[0, -0.1], [0.08, 2], [-0.05, 4.2]]],
    [0.2, 0.05, [[-0.05, 4.1], [-0.9, 6.8], [-1.5, 9.8], [-1.4, 13.2]]],
    [0.19, 0.04, [[-0.05, 4.2], [0.8, 6.6], [1.1, 9.6], [1.7, 12.6]]],
    [0.1, 0.03, [[0.7, 6.4], [2.2, 7.8], [3.5, 8.9]]],
    [0.1, 0.03, [[-0.8, 6.6], [-2.4, 7.9], [-3.7, 8.6]]],
    [0.08, 0.02, [[-0.3, 5], [-1.8, 5.7], [-3.4, 5.9]]],
    [0.08, 0.02, [[0.4, 5.6], [1.9, 5.9], [3.3, 5.7]]],
    [0.07, 0.02, [[-1.4, 9.2], [-2.6, 10.8], [-3, 12.2]]],
    [0.07, 0.02, [[1.1, 9.4], [2.4, 10.9], [2.9, 12]]],
    [0.06, 0.02, [[0.2, 7], [0.1, 10], [0.2, 13.8]]],
  ],
  leaves: [[-1.5, 13.3, 0, 1.3], [0.2, 14, 0.3, 1.25], [1.7, 12.8, -0.2, 1.3], [-3, 12, 0.3, 1.2], [2.9, 11.7, 0.4, 1.25], [-1.1, 11.2, -0.9, 1.3], [0.7, 11.2, 0.9, 1.3], [-2.6, 10.1, -0.4, 1.3], [2.6, 9.8, -0.7, 1.3], [-3.8, 8.7, 0.2, 1.35], [3.7, 8.9, 0.2, 1.35], [-0.2, 9.2, 1.1, 1.25], [-2.2, 7.8, 1, 1.25], [2, 7.7, 0.9, 1.25], [0.5, 8.2, -1.2, 1.25], [-3.5, 6.2, -0.4, 1.3], [3.4, 6.1, -0.3, 1.3], [-1.9, 6, -0.9, 1], [1.8, 6.1, 0.9, 1], [-3, 4.8, 0.3, 0.9], [2.9, 4.6, 0.4, 0.85]],
}
const young = {
  limbs: [
    [0.09, 0.07, [[0, -0.1], [0.05, 1.4], [0, 2.6]]],
    [0.06, 0.015, [[0, 2.6], [0.1, 4.2], [0, 6]]],
    [0.035, 0.01, [[0, 2.5], [-0.7, 3.3], [-1.2, 4.2]]],
    [0.035, 0.01, [[0.05, 2.8], [0.8, 3.5], [1.3, 4.1]]],
    [0.025, 0.01, [[0.08, 3.6], [-0.5, 4.6], [-0.7, 5.4]]],
  ],
  count: [[22, 0.29], [9, 0.38], [9, 0.48]],
  leaves: [[0, 6, 0, 0.6], [-0.7, 5.3, 0.1, 0.65], [0.5, 5.2, -0.1, 0.65], [-1.2, 4.2, 0, 0.65], [1.2, 4.1, 0.1, 0.65], [0, 4.4, 0.4, 0.6], [-0.6, 3.4, -0.2, 0.55], [0.7, 3.4, 0.1, 0.55]],
}
// The dead young tree before Elen
const bare = {
  limbs: [
    [0.1, 0.07, [[0.1, -0.1], [-0.05, 1.5], [0.15, 2.9]]],
    [0.05, 0.012, [[0.15, 2.9], [0.4, 4.6], [0.35, 7.2]]],
    [0.045, 0.012, [[0.1, 2.7], [-0.9, 4], [-1.6, 5.8]]],
    [0.035, 0.01, [[0.2, 3], [1.2, 3.8], [2.1, 5]]],
    [0.03, 0.01, [[-0.6, 3.6], [-1.6, 4.1], [-2.3, 4.4]]],
    [0.03, 0.01, [[0.35, 4.2], [1.1, 5.2], [1.5, 6.4]]],
    [0.025, 0.01, [[0.3, 3.8], [-0.4, 5], [-0.6, 6.4]]],
  ],
  leaves: [],
}
const greens = [0x4b5530, 0x606638, 0x7d6f3c]
function tree(w, x, z, { limbs, leaves, count = [[30, 0.225], [13, 0.3], [17, 0.38]] }, { h = 1, turn = 1, bark = 0x857c6d, white = true, full }, { ALWAYS, MIDDLE, NEAR, CAST, FAR }) {
  const s = w.spot(x, z),
    big = limbs[0][0] > 0.2
  s.solid({ w: big ? 0.62 : 0.3, d: big ? 0.62 : 0.3, h: 2.5, name: 'tree' })
  const q = big ? 0.8 : 0.5
  s.quad([[-q, 0.014, q], [q, 0.014, q], [q, 0.014, -q], [-q, 0.014, -q]], 0x4d3e2f, { kind: 'plaster', level: MIDDLE })
  const at = ([a, b], i, t) => [a * turn * h, b * h, (i ? (noise(i * 3.7 + x) - 0.5) * 3.4 * t ** 1.4 : 0) * h * (big ? 1 : 0.4)]
  for (const [i, [r, top, path]] of limbs.entries())
    for (let j = 1; j < path.length; j++) {
      const n = path.length - 1,
        [a, b] = [j - 1, j].map((k) => at(path[k], i, k / n)),
        thick = (k) => (r + ((top - r) * k) / n) * h
      s.limb(a, b, thick(j - 1), thick(j), { tone: bark, sides: i ? 4 : 8, level: i > 2 ? MIDDLE : ALWAYS })
      // Bare twigs
      for (let m = 0; i && m < (leaves.length ? 1 : 3); m++) {
        const k = (n) => noise(i * 9.1 + j * 4.3 + m * 2.7 + n + x) - 0.5,
          t = 0.35 + 0.28 * m,
          o = a.map((v, n) => v + (b[n] - v) * t)
        s.limb(o, [o[0] + k(1) * 1.7, o[1] + 0.4 + k(2) * 0.7, o[2] + k(3) * 1.6], 0.016, 0.005, { tone: bark, sides: 3, level: NEAR })
      }
    }
  // The foot of the trunk is painted white against insects.
  const [foot, bend] = limbs[0][2].map((p) => at(p, 0, 0)),
    r = limbs[0][0] * h + 0.02,
    k = 1.1 / bend[1]
  if (white && big) s.limb(foot, [bend[0] * k, 1.1, 0], r, r * 0.95, { tone: 0xc9c5ba, sides: 8, kind: 'plaster', level: MIDDLE })
  // Loose leaves: many small pictures close by, a few large ones far away.
  for (const [u, v, d, r0] of leaves)
    for (const [k, level] of [NEAR, CAST, FAR].entries()) {
      const [n, size] = (full ?? count)[k],
        [a, b, c, r] = [u * turn * h, v * h, d * h, r0 * h]
      for (let i = 0; i < n; i++) {
        const e = (j) => noise(u * 7 + v * 3 + level * 19 + i * 5.3 + j + x),
          up = 1 - (2 * i + 1) / n,
          across = Math.sqrt(1 - up * up),
          m = r * (0.55 + 0.6 * e(1)),
          spin = e(3) * 6.3,
          tilt = (e(4) - 0.5) * 2.2,
          wide = size * r * (0.8 + 0.45 * e(5)),
          o = [a + Math.cos(i * 2.4 + e(2)) * across * m, b + up * m * 0.85, c + Math.sin(i * 2.4 + e(2)) * across * m]
        const p = (g, f) => [o[0] + (Math.cos(spin) * g - Math.sin(spin) * Math.sin(tilt) * f) * wide, o[1] + Math.cos(tilt) * f * wide, o[2] + (Math.sin(spin) * g + Math.cos(spin) * Math.sin(tilt) * f) * wide]
        s.leaves([p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], greens[e(6) > 0.86 ? 2 : up > 0.1 ? 1 : 0], 4 + (i % 2), level, undefined, [a, b - r, c])
      }
    }
}
// A grey mast with two lamps over the road and a lower one over the pavement
function mast(w, x, z, { MIDDLE, NEAR }) {
  const s = w.spot(x, z),
    tone = 0x9ca1a3,
    pipe = { sides: 5, tone, kind: 'metal', level: MIDDLE }
  s.solid({ w: 0.3, d: 0.3, h: 4, name: 'mast' })
  s.post({ r: 0.15, top: 0.13, h: 1.5, tone, sides: 8, kind: 'metal' })
  s.post({ y: 1.5, r: 0.11, top: 0.07, h: 8, tone, sides: 8, kind: 'metal' })
  for (const [a, b, c, d] of [[8.6, 10.2, 2.3, 0], [7.9, 9.3, 1.7, 0.4], [5.1, 5.5, -1.3, 0.2]]) {
    s.limb([0, a, 0], [d * 0.4, b - 0.15, c * 0.45], 0.05, 0.045, pipe)
    s.limb([d * 0.4, b - 0.15, c * 0.45], [d, b, c], 0.045, 0.035, pipe)
    const k = Math.sign(c)
    s.box({ x: d, y: b - 0.06, z: k > 0 ? c - 0.1 : c - 0.6, w: 0.26, h: 0.13, d: 0.7, tone: 0x8a8f92, kind: 'metal' })
    const f = k > 0 ? c + 0.05 : c - 0.55
    s.quad([[d - 0.09, b - 0.08, f], [d + 0.09, b - 0.08, f], [d + 0.09, b - 0.08, f + 0.45], [d - 0.09, b - 0.08, f + 0.45]], 0xfff0cf, { kind: 'glow', level: NEAR })
  }
}
// Each tree: x, which one, size, side of its lean
export const trees = [
  [13.4, plane, { h: 1.22, turn: -1, full: [[56, 0.19], [16, 0.3], [19, 0.39]] }],
  [21.5, bare, { h: 1, white: false, bark: 0x7b746a }],
  [27.9, young, { h: 1.08 }],
  [34.4, young, { h: 0.98, turn: -1 }],
  [41.1, plane, { h: 0.86 }],
  [48.1, young, { h: 0.95 }],
  [60.6, plane, { h: 0.74, turn: -1 }],
  [67.8, plane, { h: 0.95 }],
]
const verge = 5.7
function pavement(w, { from, to }, { levels }) {
  for (const [x, kind, o] of trees) if (x >= from && x < to) tree(w, x, verge, kind, o, levels)
  if (from === 0) {
    mast(w, 17.3, verge + 0.9, levels)
    w.bin({ x: 24.6, z: verge + 0.3, tone: 0x7d4c2e })
    return
  }
  mast(w, 51, verge + 0.9, levels)
  w.bin({ x: 57, z: verge + 0.3, tone: 0x7d4c2e })
  w.bin({ x: 64.4, z: verge + 0.3, tone: 0x7d4c2e })
}
