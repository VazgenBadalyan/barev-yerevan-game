import { noise } from '../kit.js'

// Abovyan 31, "the black house": four floors of black tuff in raised rows, two ends that
// stand 3.7 m in front of the middle, a loggia with three columns in between.
//
// The front to Abovyan Street are walls 3 to 7. Wall 11 looks into the yard. Nobody has
// photographed it, nor walls 0 and 1, so they keep their old look.
//
// Measured in two pictures of 9 September 2015 with a camera fitted to them, the length on
// the map gives the scale. Good to about 0.2 m, on the pavement to about 0.5 m. Details from
// seven close pictures of the same month. The cornice runs round the whole house at one height: the ends only look
// higher because they stand closer to the street.
// The real house is 15.35 m high above its plinth. All heights are written as in the photos
// and stretched by up() to the height the map gives.
// Shops: only Երևան Մոբայլ (also on a poster in the photo), Blit bakery and Մարինա are
// names, from OpenStreetMap. The other signs say what was sold there in 2015.
// Guesses: the left side (it repeats the right one the other way round), the shop windows
// under the awning, the right side beyond its first three windows.
const house = 49770052
export const takes = [[house, 2, 3, 4, 5, 6, 7, 8, 9, 10]]
// The black post of the game stood beside our lamp at the left end.
export const clear = [{ from: [-5331, 2744.4], to: [-5325.6, 2738.6], width: 6, keep: ['trees', 'furniture'] }]
export const places = [
  { name: 'Abovyan 31, middle', wall: [house, 5], part: 'middle' },
  { name: 'Abovyan 31, left end', wall: [house, 3], part: 'leftEnd' },
  { name: 'Abovyan 31, left end, inner side', wall: [house, 4], part: 'leftInner' },
  { name: 'Abovyan 31, right end, inner side', wall: [house, 6], part: 'rightInner' },
  { name: 'Abovyan 31, right end', wall: [house, 7], part: 'rightEnd' },
  { name: 'Abovyan 31, right side', wall: [house, 8], part: 'rightSide' },
  { name: 'Abovyan 31, pale annex, front', wall: [house, 9], part: 'annexFront' },
  { name: 'Abovyan 31, pale annex, side', wall: [house, 10], part: 'annexSide' },
  { name: 'Abovyan 31, left side', wall: [house, 2], part: 'leftSide' },
  { name: 'pavement, left half', wall: [house, 5], part: 'pavementLeft' },
  { name: 'pavement, right half', wall: [house, 5], part: 'pavementRight' },
]

const tuff = 0x57524d
const smooth = 0x524e49 // flat fields and mouldings
const sunk = 0x211e1d // the gaps between the rows
const ledge = 0x6e6862 // worn upper edges
const base = 0x5e5954
const white = 0xdfe0db
const pvc = 0xc3cbcd // the bluish frames of the stairs
const maroon = 0x4b302b // iron railings
const steel = 0x9c9b96
const red = 0xb3261f
const annex = 0xa59c97

// ---- Heights in metres above the plinth, as measured ----
const foot = -0.45 // top of the plinth in the game: 1.5 m above the pavement on the left, 0.6 on the right
const real = 15.35
const step = foot - 0.02 // the landings lie a little below the ledge of the plinth
const up = (w, v) => foot + (v * (w.height - foot)) / real
const shopTop = 2.9
const lowBelt = [3.05, 3.42] // also the floor of the balconies
const lowSill = 4.24
const second = [4.26, 6.01]
const third = [7.71, 9.51]
const highBelt = [10.18, 10.55]
const highSill = 11.33
const fourth = [11.35, 13.13]
const frieze = 13.95
const eaves = 14.55
// ---- and along the middle wall ----
const pane = 1.32
const stairs = [1.24, 17.02]
const columns = [4.55, 7.64, 10.62, 13.71]
const centre = 9.13

export function build(at, place, kit) {
  parts[place.part](at, kit)
}

// ---- Stone ----
// The free pieces of a strip that passes openings and everything in "keep":
// [left, right, low, high].
function pieces(w, from, to, lo, hi, keep = []) {
  const cuts = [...w.holes.map((q) => [q.l, q.r, q.lo, q.hi]), ...keep].filter((q) => q[2] < hi && q[3] > lo && q[1] > from && q[0] < to).sort((p, q) => p[0] - q[0])
  const free = []
  let x = from
  for (const [l, r] of [...cuts, [to, to]]) {
    if (l - x > 0.08) free.push([x, l])
    x = Math.max(x, r)
  }
  return free
}
// Rows of raised blocks with a bevel above and below, as many as fit between two heights.
// turn: 1 at an outer corner, where the front runs on to close it.
function rows(w, { from = 0, to = w.length, turn = [0, 0], keep }, [low, high], { out = 0.07, gap = 0.035 }, { MIDDLE, NEAR }) {
  const n = Math.round((high - low) / 0.36),
    course = (high - low) / n,
    // The painted joints count rows from zero.
    first = Math.max(0, Math.round(low / course))
  for (let i = 0; i < n; i++) {
    const [a, b] = [low + i * course + gap, low + (i + 1) * course - gap],
      v = (first + i) * course
    for (const [x, end] of pieces(w, from, to, a, b, keep)) {
      const [l, r] = [x === from ? x - turn[0] * out : x, end === to ? end + turn[1] * out : end]
      w.quad([[l, a, out], [r, a, out], [r, b, out], [l, b, out]], tuff, { kind: 'ashlar', course, uv: [[l, v + gap], [r, v + gap], [r, v + course - gap], [l, v + course - gap]] })
      w.quad([[l, b, out], [r, b, out], [r, b + gap * 0.9, 0.005], [l, b + gap * 0.9, 0.005]], ledge, { level: MIDDLE })
      w.quad([[l, a - gap * 0.9, 0.005], [r, a - gap * 0.9, 0.005], [r, a, out], [l, a, out]], sunk, { level: MIDDLE })
      w.side(l, a, b, 0, out, -1, tuff, { level: turn[0] && x === from ? MIDDLE : NEAR })
      w.side(r, a, b, 0, out, 1, tuff, { level: turn[1] && end === to ? MIDDLE : NEAR })
    }
  }
}
// A moulding along the wall. cut: it stops at openings.
function strip(w, { from = 0, to = w.length, turn = [0, 0], keep }, [lo, hi], out, tone = smooth, level, cut = false) {
  const [y, top] = [up(w, lo), up(w, hi)]
  for (const [a, b] of cut ? pieces(w, from, to, y, top, keep) : [[from, to]]) {
    const l = a === from ? a - turn[0] * out : a,
      r = b === to ? b + turn[1] * out : b
    w.box({ x: (l + r) / 2, y, w: r - l, h: top - y, d: out, tone, faces: 'flrtb', level })
  }
}
function flat(w, { from = 0, to = w.length, turn = [0, 0] }, lo, hi, out = 0.05, tone = smooth) {
  w.stone({ tone, kind: 'plaster', from: from - turn[0] * out, to: to + turn[1] * out, bottom: up(w, lo), top: up(w, hi), out })
}
function plinth(w, { from = 0, to = w.length, turn = [0, 0] }) {
  const out = 0.09
  w.stone({ tone: base, course: 0.55, from: from - turn[0] * out, to: to + turn[1] * out, top: foot - 0.12, out })
  strip(w, { from, to, turn }, [-0.13, 0], 0.2, ledge, undefined, true)
}
// The wide cornice on brackets, above it the low attic with a tin cover.
function crown(w, { from = 0, to = w.length, turn = [0, 0] }, { MIDDLE }, tin = 0x59504a) {
  const span = { from, to, turn }
  strip(w, span, [frieze, frieze + 0.16], 0.12, smooth, MIDDLE)
  strip(w, span, [frieze + 0.34, eaves - 0.12], 0.8)
  strip(w, span, [eaves - 0.12, eaves], 0.95, ledge)
  const n = Math.round((to - from) / 0.58)
  for (let i = 0; i < n; i++) w.box({ x: from + ((i + 0.5) * (to - from)) / n, y: up(w, frieze + 0.16), z: 0.05, w: 0.26, h: 0.2, d: 0.58, tone: smooth, faces: 'flrb', level: MIDDLE })
  strip(w, span, [real - 0.1, real + 0.03], 0.13, tin)
}
// Everything that runs round the black house, once its openings are cut. plain: the wall
// has no belt over the ground floor and no plinth from end to end.
function body(w, span, kit, plain = false) {
  const { MIDDLE } = kit.levels,
    y = (v) => up(w, v)
  w.stone({ tone: sunk, kind: 'plaster' })
  rows(w, span, [y(0) + 0.03, y(lowBelt[0])], {}, kit.levels)
  rows(w, span, [y(lowSill) + 0.02, y(highBelt[0])], {}, kit.levels)
  // On the top floor the blocks are nearly flush.
  rows(w, span, [y(highSill) + 0.02, y(frieze)], { out: 0.035, gap: 0.014 }, kit.levels)
  if (!plain) {
    plinth(w, span)
    lowBand(w, span, kit)
  }
  // The flat fields end a little below the top of the ledge, or the two would flicker.
  flat(w, span, highBelt[1], highSill - 0.03)
  strip(w, span, [highBelt[0], highBelt[0] + 0.2], 0.16, smooth, MIDDLE)
  strip(w, span, [highBelt[0] + 0.2, highBelt[1]], 0.4, ledge)
  strip(w, span, [highSill - 0.09, highSill], 0.16, ledge, MIDDLE, true)
  flat(w, span, frieze, real)
  crown(w, span, kit.levels)
}
function lowBand(w, span, { levels }) {
  flat(w, span, lowBelt[1], lowSill - 0.03)
  strip(w, span, [lowBelt[0], lowBelt[0] + 0.2], 0.15, smooth, levels.MIDDLE)
  strip(w, span, [lowBelt[0] + 0.2, lowBelt[1]], 0.36, ledge)
  strip(w, span, [lowSill - 0.09, lowSill], 0.14, ledge, levels.MIDDLE, true)
}

// ---- Openings ----
// White frame: one pane above, two leaves below. bar: height of the crossbar.
function casement(w, x, [lo, hi], { MIDDLE, NEAR }, { wide = pane, frame = white, bar = 0.7, mullion = [0, bar], door = false, sill = false, seed = 0, depth = 0.24, goods = 'home' } = {}) {
  const y = up(w, lo),
    h = up(w, hi) - y,
    z = 0.03 - depth
  w.hole({ x, y, w: wide, h, depth, tone: tuff })
  w.glass(x, y, -depth, wide, h, { goods, seed, depth: 3.4 })
  const line = (u, v, sw, sh, level) => w.sheet(x + u, y + v, z, sw, sh, frame, level)
  for (const s of [-1, 1]) line(s * (wide / 2 - 0.045), 0, 0.09, h, MIDDLE)
  for (const v of [0, h - 0.08]) line(0, v, wide, 0.08, MIDDLE)
  if (bar) line(0, bar * h - 0.05, wide, 0.09, MIDDLE)
  if (mullion) line(0, mullion[0] * h, 0.1, (mullion[1] - mullion[0]) * h, MIDDLE)
  if (door) line(0, 0, wide, 0.55, MIDDLE)
  if (sill) w.box({ x, y: y - 0.11, w: wide + 0.4, h: 0.11, d: 0.2, tone: ledge, faces: 'flrtb', level: MIDDLE })
}
// A stone bracket. shape: [out, height] from its top down to the wall.
function bracket(w, x, y, wide, shape, { MIDDLE }, tone = smooth) {
  const [l, r] = [x - wide / 2, x + wide / 2]
  for (let i = 1; i < shape.length; i++) {
    const [[a, h], [b, k]] = [shape[i - 1], shape[i]]
    w.quad([[l, y + k, b], [r, y + k, b], [r, y + h, a], [l, y + h, a]], tone, { level: MIDDLE })
    w.quad([[l, y + k, 0], [l, y + k, b], [l, y + h, a], [l, y + h, 0]], tone, { level: MIDDLE })
    w.quad([[r, y + k, b], [r, y + k, 0], [r, y + h, 0], [r, y + h, a]], tone, { level: MIDDLE })
  }
}
// Bars that swell out like a basket, a handrail on top.
function railing(w, x, y, wide, out, { MIDDLE, NEAR, ALWAYS }, { sides = true, belly = 0.15, high = 0.9 } = {}) {
  const curve = [[0, 0.02], [belly, 0.2], [belly * 0.75, 0.42], [0.02, high - 0.2]],
    t = 0.013
  for (const [v, h, level] of [[high - 0.05, 0.06, ALWAYS], [high - 0.2, 0.03, MIDDLE], [0, 0.04, MIDDLE]]) {
    w.box({ x, y: y + v, z: out - 0.04, w: wide + 0.04, h, d: 0.07, tone: maroon, faces: 'fktb', level })
    if (sides) for (const s of [-1, 1]) w.box({ x: x + (s * wide) / 2, y: y + v, w: 0.05, h, d: out, tone: maroon, faces: 'lrtb', level })
  }
  const n = Math.round(wide / 0.145)
  for (let j = 1; j < curve.length; j++) {
    const [[a, p], [b, q]] = [curve[j - 1], curve[j]]
    for (let i = 0; i <= n; i++) {
      const u = x + (i / n - 0.5) * wide
      w.quad([[u - t, y + p, out + a], [u + t, y + p, out + a], [u + t, y + q, out + b], [u - t, y + q, out + b]], maroon, { level: NEAR })
    }
    if (sides)
      for (const s of [-1, 1])
        for (let i = 1; i < 4; i++) {
          const [z, k] = [(i / 4) * out, x + (s * wide) / 2]
          w.quad([[k + s * a, y + p, z - t], [k + s * a, y + p, z + t], [k + s * b, y + q, z + t], [k + s * b, y + q, z - t]], maroon, { level: NEAR })
        }
  }
  // Small rolls between the two upper rails
  for (let i = 0; i < n; i++) w.box({ x: x + ((i + 0.5) / n - 0.5) * wide, y: y + high - 0.16, z: out - 0.01, w: 0.055, h: 0.07, d: 0.012, tone: maroon, faces: 'f', level: NEAR })
}
// The broken gable over the balcony doors, with a keystone below it.
function gable(w, x, { MIDDLE }) {
  const y = (v) => up(w, v)
  w.box({ x, y: y(second[1]), w: pane + 0.5, h: y(6.72) - y(second[1]), d: 0.075, tone: smooth, faces: 'flrt', level: MIDDLE })
  w.quad([[x - 0.17, y(6.03), 0.17], [x + 0.17, y(6.03), 0.17], [x + 0.25, y(6.55), 0.17], [x - 0.25, y(6.55), 0.17]], ledge, { level: MIDDLE })
  for (const s of [-1, 1]) w.quad([[x + s * 0.17, y(6.03), s < 0 ? 0 : 0.17], [x + s * 0.17, y(6.03), s < 0 ? 0.17 : 0], [x + s * 0.25, y(6.55), s < 0 ? 0.17 : 0], [x + s * 0.25, y(6.55), s < 0 ? 0 : 0.17]], sunk, { level: MIDDLE })
  for (const s of [-1, 1]) {
    w.box({ x: x + s * 0.78, y: y(6.42), w: 0.46, h: 0.16, d: 0.3, tone: ledge, faces: 'flrtb', level: MIDDLE })
    const [a, b] = [x + s * 1.1, x],
      [p, q, t] = [y(6.6), y(6.93), 0.15]
    const ends = s < 0 ? [[a, p], [b, q]] : [[b, q], [a, p]]
    const [[l, lo], [r, hi]] = ends
    w.quad([[l, lo, 0.36], [r, hi, 0.36], [r, hi + t, 0.36], [l, lo + t, 0.36]], smooth, { level: MIDDLE })
    w.quad([[l, lo + t, 0.36], [r, hi + t, 0.36], [r, hi + t, 0], [l, lo + t, 0]], ledge, { level: MIDDLE })
    w.quad([[l, lo, 0], [r, hi, 0], [r, hi, 0.36], [l, lo, 0.36]], smooth, { level: MIDDLE })
    w.side(a, p, p + t, 0, 0.36, s, smooth, { level: MIDDLE })
  }
}
// Balcony door of the second floor. The belt is its floor.
function balconyDoor(w, x, kit, more = {}) {
  casement(w, x, [lowBelt[1], second[1]], kit.levels, { bar: 0.78, door: true, ...more })
  strip(w, { from: x - 1.12, to: x + 1.12 }, [lowBelt[0] + 0.12, lowBelt[1] + 0.03], 0.66, ledge)
  railing(w, x, up(w, lowBelt[1] + 0.03), 2.06, 0.55, kit.levels)
  gable(w, x, kit.levels)
}
// Where the rows make room for a gable.
const gableRoom = (w, x) => [x - 0.92, x + 0.92, up(w, second[1]), up(w, 6.72)]

// ---- Shops ----
// Pillars with a curled bracket on both sides of an opening. Gives the room they take.
function posts(w, x, wide, kit) {
  for (const s of [-1, 1]) {
    const u = x + s * (wide / 2 + 0.15)
    w.box({ x: u, y: foot, w: 0.3, h: up(w, 2.35) - foot, d: 0.1, tone: smooth, faces: 'flr' })
    w.box({ x: u, y: foot, w: 0.36, h: 0.3, d: 0.16, tone: ledge, faces: 'flrt', level: kit.levels.MIDDLE })
    w.box({ x: u, y: up(w, 2.3), w: 0.36, h: 0.09, d: 0.15, tone: ledge, faces: 'flrtb', level: kit.levels.MIDDLE })
    bracket(w, u, up(w, lowBelt[0]), 0.26, [[0.34, 0], [0.36, -0.14], [0.2, -0.36], [0.12, -0.66]], kit.levels)
  }
  return [x - wide / 2 - 0.3, x + wide / 2 + 0.3, foot - 0.1, up(w, lowBelt[0]) + 0.05]
}
// Glass from the plinth up, a pale frame, above it the box of a roller blind.
function shopGlass(w, x, wide, goods, kit, { blind = true, frame = pvc, bar = null, leaf = false } = {}) {
  const { MIDDLE } = kit.levels,
    top = up(w, blind ? 2.5 : 2.86),
    h = top - foot,
    z = -0.24
  w.hole({ x, y: foot, w: wide, h, depth: 0.24, tone: frame })
  w.glass(x, foot, z, wide, h, { goods, depth: 3.2, near: !leaf })
  for (const s of [-1, 1]) w.box({ x: x + s * (wide / 2 - 0.05), y: foot, z, w: 0.1, h, d: 0.1, tone: frame, faces: 'flr', level: MIDDLE })
  for (const v of [0, h - 0.09, ...(bar ? [bar] : [])]) w.box({ x, y: foot + v, z, w: wide, h: 0.09, d: 0.08, tone: frame, faces: 'ftb', level: MIDDLE })
  if (leaf) {
    w.box({ x, y: foot, z, w: 0.07, h: bar ?? h, d: 0.07, tone: frame, faces: 'flr', level: MIDDLE })
    w.box({ x: x + 0.12, y: foot + 0.75, z: z + 0.07, w: 0.035, h: 0.75, d: 0.05, tone: steel, kind: 'metal', level: MIDDLE })
  }
  if (blind) w.box({ x, y: top, w: wide + 0.12, h: up(w, shopTop) - top, d: 0.3, tone: 0xaeb0b3, kind: 'metal' })
}
// Steps straight out from the wall. The top one is as deep as "landing".
function flight(w, x, wide, z, tread = 0.3, tone = 0x8b8782) {
  const low = w.grade(x, z + 1),
    n = Math.max(2, Math.round((step - low) / 0.16))
  for (let i = 0; i < n - 1; i++) w.box({ x, y: low - 0.2, z, w: wide, h: 0.2 + ((step - low) * (n - 1 - i)) / n, d: tread * (i + 1), tone, kind: 'plaster', faces: 'flrt' })
  return { n, end: z + tread * (n - 1), low }
}
// A square steel handrail that follows the steps.
function handrail(w, x, from, to, low, { MIDDLE, NEAR }) {
  const high = 0.92,
    l = to - from
  w.limb([x, foot + high, from], [x, low + high, to], 0.035, 0.035, { sides: 4, tone: steel, kind: 'metal', level: MIDDLE })
  w.box({ x, y: foot + high - 0.03, w: 0.05, h: 0.05, d: from, tone: steel, kind: 'metal', level: MIDDLE })
  for (const z of [0.12, from]) w.box({ x, y: foot, z, w: 0.05, h: high, d: 0.05, tone: steel, kind: 'metal', faces: 'flrk', level: MIDDLE })
  for (let i = 1; i < 4; i++) {
    const t = i / 3,
      y = foot + (low - foot) * t
    w.box({ x, y: i < 3 ? y - 0.1 : low - 0.05, z: from + l * t - 0.05, w: 0.05, h: high + (i < 3 ? 0.1 : 0.05), d: 0.05, tone: steel, kind: 'metal', faces: 'flrk', level: i < 3 ? NEAR : MIDDLE })
  }
}

// ---- The walls ----
const parts = { middle, leftEnd, leftInner, rightInner, rightEnd, rightSide, annexFront, annexSide, leftSide, pavementLeft, pavementRight }

function middle(w, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    y = (v) => up(w, v)
  // Windows of the stairs, one above the other in a flat field
  const shaft = (x) => [x - 0.88, x + 0.88]
  for (const [i, x] of stairs.entries()) {
    const o = { frame: pvc, seed: i + 3 }
    casement(w, x, [2.3, 4.77], kit.levels, { ...o, bar: 0.24, mullion: null })
    casement(w, x, [5.91, 8.31], kit.levels, { ...o, bar: 0.52, mullion: [0, 1] })
    casement(w, x, [10.6, 12.3], kit.levels, { ...o, bar: 0.5, mullion: [0, 1] })
    casement(w, x, [12.68, 13.13], kit.levels, { ...o, bar: 0, mullion: [0, 1] })
    const [l, r] = shaft(x)
    flat(w, { from: l, to: r }, -3, highBelt[0], 0.03, tuff)
    flat(w, { from: l, to: r }, highBelt[1], 13.4, 0.075, tuff)
    for (const u of [l, r]) for (const [lo, hi] of [[lowSill, highBelt[0]], [highSill, 13.4]]) w.box({ x: u, y: y(lo), w: 0.12, h: y(hi) - y(lo), d: 0.12, tone: smooth, faces: 'flr', level: MIDDLE })
    w.box({ x, y: y(13.36), w: 1.88, h: 0.1, d: 0.12, tone: smooth, faces: 'flrtb', level: MIDDLE })
    w.box({ x, y: y(12.34), w: 1.4, h: y(12.64) - y(12.34), d: 0.12, tone: smooth, faces: 'flrtb', level: MIDDLE })
  }
  for (const [i, x] of columns.entries()) {
    const inner = i === 1 || i === 2
    if (inner) {
      casement(w, x, second, kit.levels, { seed: i + 11 })
      casement(w, x, [7.12, third[1]], kit.levels, { seed: i + 21, bar: 0.76, door: true, depth: 0.4 })
      casement(w, x, [highBelt[1] + 0.06, fourth[1]], kit.levels, { seed: i + 31, bar: 0.72, door: true })
      // Five wedges make a flat arch, a carved garland hangs below the window.
      w.sheet(x, y(second[1]), 0.05, 1.8, y(6.6) - y(second[1]), smooth, MIDDLE)
      for (let k = -2; k <= 2; k++) w.quad([[x + k * 0.27 - 0.13, y(second[1]) + 0.02, 0.09], [x + k * 0.27 + 0.13, y(second[1]) + 0.02, 0.09], [x + k * 0.36 + 0.175, y(6.6), 0.09], [x + k * 0.36 - 0.175, y(6.6), 0.09]], tuff, { level: MIDDLE })
      w.quad([[x - 0.75, y(3.55), 0.085], [x + 0.75, y(3.55), 0.085], [x + 0.75, y(4.05), 0.085], [x - 0.75, y(4.05), 0.085]], ledge, { kind: 'carved', level: NEAR, uv: [[0, 2], [1, 2], [1, 2.999], [0, 2.999]] })
    } else {
      balconyDoor(w, x, kit, { seed: i + 11 })
      casement(w, x, third, kit.levels, { seed: i + 21, sill: true })
      casement(w, x, fourth, kit.levels, { seed: i + 31 })
    }
  }
  for (const x of [columns[1], columns[2]]) strip(w, { from: x - 1.2, to: x + 1.2 }, [lowBelt[0] + 0.15, lowBelt[1] + 0.02], 0.48, ledge)
  loggia(w, kit)
  // The rows stop at the shafts, the gables and the pillars of the shops.
  const [l, r] = [stairs[0] + 0.88, stairs[1] - 0.88]
  const keep = [
    ...stairs.map((x) => [...shaft(x), -3, y(13.44)]),
    ...[columns[0], columns[3]].map((x) => gableRoom(w, x)),
    ...[columns[1], columns[2]].map((x) => [x - 0.9, x + 0.9, y(second[1]), y(6.62)]),
    ...shops(w, kit),
  ]
  body(w, { keep }, kit, true)
  // The belt over the shops runs from one shaft to the other.
  lowBand(w, { from: l, to: r, keep }, kit)
  plinth(w, { from: l, to: r })
  for (const [from, to] of [[0, l - 1.76], [r + 1.76, w.length]]) {
    plinth(w, { from, to })
    flat(w, { from, to }, lowBelt[0], lowSill, 0.03)
  }
  w.aircon({ x: 5.85, y: y(4.36) })
  w.aircon({ x: 12.13, y: y(12.7) })
  // Somebody has hung up a bird house.
  w.box({ x: 3.1, y: y(4.95), z: 0.07, w: 0.22, h: 0.26, d: 0.2, tone: 0x665a4d, kind: 'wood', level: NEAR })
  w.box({ x: 3.1, y: y(4.95) + 0.26, z: 0.05, w: 0.3, h: 0.05, d: 0.28, tone: 0x57413a, level: NEAR })
  roofThings(w, kit)
}
// Three round columns on brackets carry the balcony of the fourth floor.
function loggia(w, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    y = (v) => up(w, v),
    half = 3.05,
    out = 1.05,
    at = [centre - 2.75, centre, centre + 2.75]
  const floor = y(7.07)
  w.box({ x: centre, y: y(6.82), w: 2 * half, h: floor - y(6.82) - 0.1, d: out - 0.08, tone: smooth, faces: 'flrb' })
  w.box({ x: centre, y: floor - 0.1, w: 2 * half + 0.14, h: 0.1, d: out + 0.05, tone: ledge, faces: 'flrtb' })
  for (const x of at) {
    bracket(w, x, y(6.82), 0.44, [[0.95, 0], [0.98, -0.22], [0.72, -0.42], [0.42, -0.62], [0.36, -0.86], [0.1, -1]], kit.levels)
    const z = out - 0.24
    w.box({ x, y: floor, z: z - 0.22, w: 0.44, h: 0.12, d: 0.44, tone: ledge, faces: 'flrkt', level: MIDDLE })
    w.post({ x, y: floor + 0.12, z, r: 0.185, top: 0.155, h: y(9.6) - floor - 0.12, sides: 9, tone: smooth })
    w.post({ x, y: y(9.6), z, r: 0.17, top: 0.24, h: 0.14, sides: 8, tone: ledge, level: MIDDLE })
    w.box({ x, y: y(9.6) + 0.14, z: z - 0.24, w: 0.48, h: y(9.85) - y(9.6) - 0.14, d: 0.48, tone: ledge, faces: 'flrk', level: MIDDLE })
    // Curled corners of the capitals
    for (const s of [-1, 1]) w.box({ x: x + s * 0.22, y: y(9.6) + 0.03, z: z + 0.15, w: 0.1, h: 0.13, d: 0.1, tone: ledge, faces: 'flrb', level: NEAR })
    // Flat pillars behind them on the wall
    w.box({ x, y: floor, w: 0.4, h: y(9.85) - floor, d: 0.11, tone: smooth, faces: 'flr', level: MIDDLE })
  }
  for (const s of [-1, 1]) railing(w, centre + s * 1.375, floor, 2.3, out - 0.2, kit.levels, { sides: false, belly: 0.1 })
  for (const s of [-1, 1]) w.box({ x: centre + s * 2.95, y: floor + 0.85, w: 0.05, h: 0.06, d: out - 0.3, tone: maroon, level: MIDDLE })
  // Beam, painted ceiling and the balcony on top
  w.box({ x: centre, y: y(9.85), z: out - 0.5, w: 2 * half, h: y(highBelt[0]) - y(9.85), d: 0.52, tone: smooth, faces: 'flrkb' })
  w.box({ x: centre, y: y(9.9), w: 2 * half, h: y(highBelt[0]) - y(9.9), d: out - 0.5, tone: 0x8d7c67, faces: 'b', level: MIDDLE })
  w.box({ x: centre, y: y(highBelt[0]), w: 2 * half + 0.1, h: y(highBelt[0] + 0.2) - y(highBelt[0]), d: out + 0.12, tone: smooth, faces: 'flrb' })
  w.box({ x: centre, y: y(highBelt[0] + 0.2), w: 2 * half + 0.5, h: y(highBelt[1]) - y(highBelt[0] + 0.2) + 0.03, d: out + 0.32, tone: ledge, faces: 'flrtb' })
  const top = y(highBelt[1]) + 0.03
  for (const s of [-1, 1]) w.box({ x: centre + s * 2.86, y: top, z: out - 0.32, w: 0.36, h: 0.95, d: 0.36, tone: smooth, faces: 'flrkt' })
  railing(w, centre, top, 5.3, out - 0.14, kit.levels, { sides: false, belly: 0.1 })
  for (const s of [-1, 1]) w.box({ x: centre + s * 2.86, y: top + 0.82, w: 0.05, h: 0.06, d: out - 0.3, tone: maroon, level: MIDDLE })
}
// Dish, chimney and aerials
function roofThings(w, { levels: { MIDDLE, NEAR } }) {
  const h = w.height
  w.box({ x: 1.1, y: h, z: -2.4, w: 0.55, h: 1.1, d: 0.55, tone: 0x9a7b62, kind: 'rough', course: 0.2, faces: 'flrkt' })
  w.post({ x: 4.6, y: h, z: -0.5, r: 0.03, h: 0.6, tone: steel, sides: 4, level: MIDDLE })
  const s = w.spot(4.6, -0.42, -25)
  s.Y = w.Y
  s.disc({ y: h + 0.62, r: 0.47, sides: 12, tone: 0xd6d6d1, upright: true, level: MIDDLE })
  for (const [x, tall, arms] of [[2.4, 4.2, 5], [3.5, 1.7, 3], [13.6, 2.6, 2], [15.9, 2.9, 4]]) {
    w.box({ x, y: h, z: -2, w: 0.05, h: tall, d: 0.05, tone: 0x5b5b5b, faces: 'flrk', level: MIDDLE })
    for (let i = 0; i < arms; i++) w.box({ x, y: h + tall - 0.12 - i * 0.24, z: -2, w: 1.5 - i * 0.18, h: 0.025, d: 0.025, tone: 0x6b6b6b, faces: 'flkt', level: NEAR })
  }
}

function shops(w, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    y = (v) => up(w, v),
    keep = columns.map((x) => posts(w, x, 1.36, kit))
  // Left pair: telephones. Right pair: perfume.
  shopGlass(w, columns[0], 1.36, 'phones', kit, { blind: false, frame: 0xb9bdb9, bar: 2.5 })
  shopGlass(w, columns[1], 1.36, 'phones', kit, { blind: false, frame: 0xb9bdb9, bar: 2.5, leaf: true })
  shopGlass(w, columns[2], 1.36, 'wine', kit)
  shopGlass(w, columns[3], 1.36, 'wine', kit, { leaf: true, bar: 2.3 })
  w.sign({ x: columns[1], y: y(2.42), z: 0.04, w: 1.34, h: 0.42, text: 'Երևան Մոբայլ', style: 'board', bg: 0x22252b, fg: '#eef0ee' })
  w.words([[4.05, y(1.45), -0.19], [5.05, y(1.45), -0.19], [5.05, y(2.1), -0.19], [4.05, y(2.1), -0.19]], { text: 'ԱՊԱՌԻԿ\nՏԵՂՈՒՄ', fg: '#e9efee', w: 1, h: 0.65 })
  w.sign({ x: 12.17, y: y(1.62), z: 0.05, w: 0.95, h: 0.3, text: 'ՕԾԱՆԵԼԻՔ', style: 'board', bg: 0xa3a5a6, fg: '#f4f4f0' })
  w.sign({ x: 15.28, y: y(2.08), z: 0.06, w: 0.62, h: 0.14, text: 'ԱԲՈՎՅԱՆ 31', style: 'board', bg: 0xb7b9ba, fg: '#2c2c2e' })
  // Lamps under the belt
  for (const x of [3.2, 6.1, 9.13, 12.17, 15.3]) w.box({ x, y: y(2.72), z: 0.1, w: 0.3, h: 0.16, d: 0.16, tone: 0xc9c9c3, kind: 'metal', level: NEAR })

  // The perfume shop has its steps right in front, the other one a landing to the right.
  const a = flight(w, columns[3], 2.1, 0.75)
  w.box({ x: columns[3], y: a.low - 0.2, w: 2.1, h: step - a.low + 0.2, d: 0.76, tone: 0x8b8782, kind: 'plaster', faces: 'flrt' })
  w.solid({ x: columns[3], z: a.end / 2, w: 2.1, d: a.end, h: foot - a.low, name: 'steps' })
  for (const s of [-1, 1]) handrail(w, columns[3] + s * 0.98, 0.75, a.end - 0.05, a.low, kit.levels)
  const low = w.grade(7.9, 1)
  w.box({ x: 7.85, y: low - 0.2, w: 2.3, h: step - low + 0.2, d: 1.15, tone: 0x7d7873, kind: 'plaster', faces: 'flrt' })
  w.solid({ x: 7.85, z: 0.575, w: 2.3, d: 1.15, h: foot - low, name: 'steps' })
  const b = flight(w, 8.45, 0.95, 1.14, 0.28)
  w.solid({ x: 8.45, z: 1.14 + (b.end - 1.14) / 2, w: 0.95, d: b.end - 1.14, h: 0.6, name: 'steps' })
  for (const x of [8.0, 8.9]) handrail(w, x, 1.12, b.end - 0.05, b.low, kit.levels)
  // Posters stand against the landing.
  w.sign({ x: 7.15, y: low + 0.2, z: 1.16, w: 1.05, h: 1.25, text: 'Երևան Մոբայլ\nհեռախոսներ', style: 'board', bg: 0xd9dad6, fg: '#2d5d74' })
  w.aircon({ x: 10.7, y: w.grade(10.7, 0.5) + 0.12 })

  // Entrance of the house on the right: a stone frame with a keystone, white iron leaves
  const [left, right] = stairs,
    top = y(1.32)
  const ground = w.grade(right, 0.6)
  w.door({ x: right, w: 1.28, h: top - ground - 0.02, y: 0.02, style: 'iron', frame: 0xc6c4bc, depth: 0.32 })
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) w.sheet(right - 0.49 + (i % 3) * 0.17 + (i > 2 ? 0.64 : 0), ground + 1.02 + j * 0.25, -0.255, 0.13, 0.2, 0x39444a, NEAR)
  // The one on the left belongs to a pastry school.
  const lane = w.grade(left, 0.6)
  w.door({ x: left, w: 1.28, h: 2.15, y: 0.02, style: 'glass', frame: 0x3a3634, goods: 'sweets', fanlight: top - lane - 2.17, depth: 0.32 })
  w.sign({ x: left - 0.1, y: y(1.45), z: 0.13, w: 1.2, h: 0.55, text: 'ՄՈՒՏՔ', style: 'board', bg: 0xc49a35, fg: '#3b2a18' })
  w.sign({ x: left - 0.1, y: y(0.72), z: 0.1, w: 1.3, h: 0.6, text: 'ՏՈՐԹԵՐ\nհրուշակեղեն', style: 'board', bg: 0x1f1d20, fg: '#f0e9e4' })
  for (const x of stairs) {
    for (const s of [-1, 1]) w.box({ x: x + s * 0.76, y: w.grade(x) - 0.2, w: 0.24, h: y(1.96) - w.grade(x) + 0.2, d: 0.13, tone: smooth, faces: 'flr' })
    w.box({ x, y: y(1.86), w: 1.8, h: 0.12, d: 0.17, tone: ledge, faces: 'flrtb', level: MIDDLE })
    if (x === right) {
      w.box({ x, y: top, w: 1.28, h: y(1.86) - top, d: 0.05, tone: smooth, faces: 'fb', level: MIDDLE })
      w.quad([[x - 0.16, top - 0.02, 0.15], [x + 0.16, top - 0.02, 0.15], [x + 0.24, y(1.86), 0.15], [x - 0.24, y(1.86), 0.15]], ledge, { level: MIDDLE })
    }
  }
  return keep
}

function endWall(w, kit, more) {
  const x = w.length / 2,
    span = { turn: [1, 1] }
  balconyDoor(w, x, kit, { seed: more.seed, ...more.door })
  casement(w, x, third, kit.levels, { seed: more.seed + 1, sill: true })
  casement(w, x, fourth, kit.levels, { seed: more.seed + 2 })
  const room = posts(w, x, more.wide, kit)
  body(w, { ...span, keep: [gableRoom(w, x), room] }, kit)
}
function leftEnd(w, kit) {
  const x = w.length / 2,
    y = (v) => up(w, v)
  // A dark window between the pillars, the boards of a printer below it
  casement(w, x, [0.95, 2.86], kit.levels, { wide: 1.36, frame: 0x6d6a66, goods: 'office', bar: 0.72, mullion: [0, 1] })
  endWall(w, kit, { wide: 1.36, seed: 41 })
  w.box({ x, y: foot, w: 1.36, h: y(0.95) - foot, d: 0.05, tone: smooth, faces: 'ft' })
  w.sign({ x: 0.78, y: y(0.12), z: 0.09, w: 1.25, h: 0.86, text: 'ՏՊԱԳՐՈՒԹՅՈՒՆ\nPRINTING', style: 'board', bg: red, fg: '#f6f2ea' })
  plate(w, 1.28, y(1.02), 0.09, kit)
  w.sign({ x: 3.1, y: y(0.1), z: 0.13, w: 2.9, h: 0.72, text: 'ՊԱՏՃԵՆԱՀԱՆՈՒՄ', style: 'board', bg: 0x78a9b4, fg: '#f3f4ee' })
  // The edge of the cornice is covered with pale tin here.
  w.box({ x, y: y(eaves), z: 0.8, w: w.length + 1.94, h: 0.05, d: 0.18, tone: 0xb3b1ab, kind: 'metal' })
  w.pipe({ x: 0.16, from: w.grade(0.16) + 0.1, to: y(frieze), tone: 0x7f8a90 })
}
// The number of the house: a dark plate in a pale frame with two round screws.
function plate(w, x, y, z, { levels: { MIDDLE, NEAR } }) {
  w.box({ x, y, z, w: 0.34, h: 0.27, d: 0.03, tone: 0xb9b8b2, level: MIDDLE })
  const p = (u, v) => [x + u * 0.15, y + 0.135 + v * 0.115, z + 0.048]
  w.words([p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], { text: '31', bg: '#1b1c1f', fg: '#e9e7df', font: 'narrow', w: 0.3, h: 0.23, level: MIDDLE })
  for (const s of [-1, 1]) w.disc({ x: x + s * 0.18, y: y + 0.135, z: z + 0.066, r: 0.045, sides: 8, tone: 0xb9b8b2, upright: true, level: NEAR })
}
function leftInner(w, kit) {
  body(w, {}, kit)
  w.pipe({ x: w.length - 0.55, from: w.grade(3) + 0.15, to: up(w, frieze), tone: 0x4f3530 })
  // A yellow banner of a translation office, to be read from below
  const [l, r, lo, hi] = [0.3, 0.86, up(w, -0.05), up(w, 1.75)]
  w.box({ x: (l + r) / 2, y: lo, z: 0.07, w: r - l, h: hi - lo, d: 0.05, tone: 0xd3a925, faces: 'flrtb' })
  w.words([[r, lo, 0.14], [r, hi, 0.14], [l, hi, 0.14], [l, lo, 0.14]], { text: 'ԹԱՐԳՄԱՆՈՒԹՅՈՒՆ', fg: '#231c12', font: 'narrow', w: hi - lo, h: r - l })
}
function rightInner(w, kit) {
  body(w, {}, kit)
}
function rightEnd(w, kit) {
  const x = w.length / 2,
    y = (v) => up(w, v)
  shopGlass(w, x, 1.36, 'shoes', kit, { blind: false, frame: 0x4a4542, bar: 2.35, leaf: true })
  // Brown leaves behind an open grille
  endWall(w, kit, { wide: 1.36, seed: 61, door: { frame: 0x4a2b22 } })
  // Low, wide steps that narrow upwards
  const low = w.grade(x, 1.5),
    n = Math.max(3, Math.round((step - low) / 0.16))
  for (let i = 0; i < n - 1; i++) w.box({ x, y: low - 0.25, w: 2.3 + i * 0.5, h: 0.25 + ((step - low) * (n - 1 - i)) / n, d: 0.75 + i * 0.32, tone: 0x77716c, kind: 'plaster', faces: 'flrt' })
  w.solid({ x, z: (0.75 + (n - 2) * 0.32) / 2, w: 2.3 + (n - 2) * 0.5, d: 0.75 + (n - 2) * 0.32, h: foot - low, name: 'steps' })
  // Red and black boards on both sides of the door and above it
  const board = (u, v, width, h, text, bg, z = 0.09) => w.sign({ x: u, y: y(v), z, w: width, h, text, style: 'board', bg, fg: '#f7f3ec' })
  board(1.02, 1.45, 1.75, 0.46, 'ԿՈՇԻԿ', red)
  board(1.72, 1.86, 0.95, 0.32, 'SHOES', 0x1d1d20, 0.18)
  board(5.33, 1.45, 1.5, 0.46, 'ՊԱՅՈՒՍԱԿ', 0x1d1d20)
  board(4.36, 1.5, 0.6, 0.32, 'BAG', red, 0.18)
  w.sign({ x, y: y(2.42), z: 0.12, w: 2, h: 0.6, text: 'ԿՈՇԻԿ', style: 'lightbox', bg: red, fg: '#fbf6ee' })
}

// Three windows on each floor. In the photo they are narrower than those of the front.
function flank(w, xs, kit, seed) {
  for (const [i, x] of xs.entries()) {
    const o = { wide: 1.15, seed: seed + i }
    casement(w, x, second, kit.levels, { ...o, frame: 0x6a4a3a, seed: seed + i + 10 })
    casement(w, x, third, kit.levels, { ...o, sill: true, seed: seed + i + 20 })
    casement(w, x, fourth, kit.levels, { ...o, seed: seed + i + 30 })
  }
}
// A thin stone plate on the lower edge of a shop window
const slab = (w, x, width, y) => w.box({ x, y, z: -0.06, w: width + 0.12, h: 0.025, d: 0.2, tone: ledge, faces: 'flrt' })
function rightSide(w, kit) {
  const { MIDDLE } = kit.levels,
    y = (v) => up(w, v),
    xs = [2.6, 5.5, 8.7]
  flank(w, xs, kit, 71)
  // Guess: what is behind the awning. The photo only shows dark glass.
  const shop = (x, width) => {
    const lo = w.grade(x) + 0.45
    w.display({ x, w: width, y: 0.45, h: y(2.45) - lo, goods: 'bakery', frame: 0x4a3526, transom: 0.6 })
    slab(w, x, width, lo)
  }
  shop(2.6, 1.9)
  shop(8.7, 1.9)
  w.door({ x: 5.5, w: 1.3, h: 2.15, y: 0.02, style: 'glass', frame: 0x4a3526, goods: 'bakery', fanlight: 0.4 })
  body(w, {}, kit)
  awning(w, 0.5, w.length - 0.02, y(3.02), kit)
  w.sign({ x: 4, y: y(3.5), z: 0.06, w: 2.9, h: 0.62, text: 'Blit bakery', style: 'letters', font: 'script', fg: '#d9b56a' })
  const down = 1.15
  w.pipe({ x: down, from: w.grade(down) + 0.1, to: y(frieze) - 0.2, tone: 0x8d979c })
  w.limb([down, y(frieze) - 0.22, 0.1], [down - 0.5, y(eaves) - 0.1, 1.02], 0.06, 0.06, { sides: 5, tone: 0x8d979c, kind: 'metal', level: MIDDLE })
  w.box({ x: down - 0.5, y: y(eaves) - 0.18, z: 0.95, w: 0.3, h: 0.34, d: 0.2, tone: 0xb8bcbc, kind: 'metal', level: MIDDLE })
  w.aircon({ x: 7.45, y: y(12.35) })
  w.aircon({ x: 7.3, y: y(3.75) })
  w.aircon({ x: 0.56, y: y(1.75) })
}
// The yellow awning with a scalloped edge. In the photo it reaches 1.7 m out and slopes
// more. Here the fruit stand of the game has its red one below, so it stays above that.
function awning(w, from, to, y, { levels: { NEAR } }) {
  const out = 1.2,
    low = y - 0.24,
    hem = 0.13,
    cloth = { kind: 'cloth' },
    skin = 0xb79d62,
    edge = 0xb98a45
  w.quad([[from, low, out], [to, low, out], [to, y, 0.04], [from, y, 0.04]], skin, cloth)
  w.quad([[from, low - hem, out], [to, low - hem, out], [to, low, out], [from, low, out]], edge, cloth)
  w.quad([[from, low - hem, 0.04], [from, low - hem, out], [from, low, out], [from, y, 0.04]], skin, cloth)
  const scallops = (n, at) => {
    for (let i = 0; i < n; i++) {
      const p = (t, d) => at((i + t) / n, low - hem - d)
      w.quad([p(0.2, 0.08), p(0.8, 0.08), p(1, 0), p(0, 0)], n > 9 ? edge : skin, { ...cloth, level: NEAR })
    }
  }
  scallops(Math.round((to - from) / 0.24), (t, v) => [from + t * (to - from), v, out])
  scallops(5, (t, v) => [from, v, 0.04 + t * (out - 0.04)])
}

// The pale rendered annex. It ends below the cornice, above it the black house goes on.
const annexTop = 13.95
function annexShell(w, span, kit) {
  w.stone({ tone: annex, kind: 'plaster', top: up(w, annexTop) })
  w.stone({ tone: smooth, kind: 'plaster', bottom: up(w, annexTop) })
  strip(w, span, [annexTop - 0.08, annexTop + 0.05], 0.14, 0x7d929c)
  strip(w, span, [real - 0.1, real + 0.03], 0.13, 0x59504a)
}
const ribbed = (w, x, width, lo, hi, { MIDDLE, NEAR }) => {
  const y = up(w, lo),
    h = up(w, hi) - y
  w.box({ x, y, w: width, h, d: 0.03, tone: 0x938a87, faces: 'flrtb', level: MIDDLE })
  const n = Math.round(width / 0.13)
  for (let i = 0; i < n; i++) w.box({ x: x + ((i + 0.5) / n - 0.5) * width, y: y + 0.04, z: 0.03, w: 0.05, h: h - 0.08, d: 0.025, tone: annex, faces: 'flr', level: NEAR })
}
function annexFront(w, kit) {
  const x = w.length / 2
  // Loggias closed with glass later on
  casement(w, x, [11.4, 13.2], kit.levels, { wide: 1.25, bar: 0.8, mullion: [0, 1], frame: 0xc9c6c0, seed: 3 })
  casement(w, x, [7.85, 9.95], kit.levels, { wide: 1.46, bar: 0.72, mullion: [0, 1], frame: 0x8f8781, seed: 4 })
  for (const [lo, hi] of [[10.55, 11.3], [6.95, 7.75], [3.15, 4.1]]) ribbed(w, x, 1.5, lo, hi, kit.levels)
  annexShell(w, { turn: [0, 1] }, kit)
}
function annexSide(w, kit) {
  const { MIDDLE } = kit.levels,
    y = (v) => up(w, v)
  // Only the narrow windows near the corner are to be seen, the rest is a guess.
  casement(w, 4.6, [11.5, 13.2], kit.levels, { wide: 0.95, bar: 0.72, seed: 5 })
  casement(w, 6.5, [7.9, 9.7], kit.levels, { wide: 1.3, seed: 6 })
  casement(w, 3, [4.4, 6], kit.levels, { wide: 0.9, bar: 0, mullion: null, frame: 0x5f5653, seed: 7 })
  casement(w, 4.6, [7.9, 9.7], kit.levels, { wide: 0.95, seed: 8 })
  annexShell(w, {}, kit)
  // Thin raised frames, as on the panels of later houses
  for (const v of [3.2, 6.9, 10.5]) w.box({ x: w.length / 2, y: y(v), w: w.length, h: 0.09, d: 0.05, tone: 0x938a86, faces: 'flrtb', level: MIDDLE })
  for (const x of [1.7, 5.5]) w.box({ x, y: y(0.2), w: 0.09, h: y(10.5) - y(0.2), d: 0.04, tone: 0x938a86, faces: 'flr', level: MIDDLE })
  w.aircon({ x: 4.45, y: y(5.1) })
  // The round flue at the far end
  w.post({ x: 7.65, y: w.grade(7.65, 0.3), z: 0.3, r: 0.23, h: w.height + 0.5 - w.grade(7.65, 0.3), sides: 9, tone: 0xa7aaab, kind: 'metal' })
  w.post({ x: 7.65, y: w.height + 0.5, z: 0.3, r: 0.32, h: 0.5, sides: 9, tone: 0xb3b6b7, kind: 'metal', level: MIDDLE })
}
// Guess: nobody has photographed this side. It repeats the right one the other way round,
// with the shop that the map has here at the level of the pavement.
function leftSide(w, kit) {
  const y = (v) => up(w, v)
  flank(w, [1.35, 4.55, 7.45], kit, 91)
  for (const x of [2.6, 7.3]) {
    w.display({ x, w: 1.9, y: 0.55, h: 2.2, goods: 'clothes', frame: 'graphite' })
    slab(w, x, 1.9, w.grade(x) + 0.55)
  }
  w.door({ x: 5, w: 1.2, h: 2.3, y: 0.02, style: 'glass', goods: 'clothes', fanlight: 0.42 })
  body(w, {}, kit)
  w.sign({ x: 5, y: y(1.55), z: 0.09, w: 3.6, h: 0.6, text: 'Մարինա', style: 'board', bg: 0x5a2b3c })
}

// ---- The pavement. x and z from two pictures, by the lines of sight that meet there. ----
// Almost everything stands in one line along the kerb, 10 to 11 m from the middle wall.
const poles = [[-5.4, 11.2], [15.5, 9.9]]
function pavementLeft(w, kit) {
  const { MIDDLE, NEAR } = kit.levels
  elm(w, -3.7, 11, { h: 6.3, r: 1.8, lean: -0.5, seed: 1, kind: 'pale' }, kit.levels)
  elm(w, -1.4, 9.2, { h: 6.8, r: 1.8, lean: 0.5, seed: 2, kind: 'pale' }, kit.levels)
  elm(w, 2.6, 11.7, { h: 10.6, r: 2.9, lean: -0.1, seed: 3 }, kit.levels)
  elm(w, 6.5, 6, { h: 3.2, r: 1, lean: 0.15, seed: 8, kind: 'young' }, kit.levels)
  pole(w, ...poles[0], kit.levels)
  // Cables sag from one lamp to the other.
  const [a, b] = poles.map(([x, z]) => [x, w.grade(x, z), z])
  for (const [high, sag] of [[5.6, 0.25], [5.2, 0.4], [7.6, 0.5]]) {
    const p = (t) => a.map((v, i) => v + (b[i] - v) * t + (i === 1 ? high - 4 * sag * t * (1 - t) : 0))
    for (let i = 0; i < 6; i++) w.limb(p(i / 6), p((i + 1) / 6), 0.014, 0.014, { sides: 3, tone: 'iron', kind: 'paint', level: MIDDLE })
  }
  w.advert({ x: -0.2, z: 10.6, turn: -40, text: 'ԵՐԵՎԱՆ', small: 'իմ քաղաք', bg: 0xb9b4ac, fg: '#4b3a36' })
  // A blue tin kiosk on short legs
  const s = w.spot(3.9, 10.2, -4)
  s.solid({ w: 2.3, d: 1.2, h: 1.9, name: 'kiosk' })
  s.box({ y: 0.22, z: -0.6, w: 2.3, h: 1.55, d: 1.2, tone: 0x2b5f9b, kind: 'metal', faces: 'flrkb' })
  for (const u of [-1, 0, 1]) s.box({ x: u * 1.14, y: 0.22, z: 0.6, w: 0.05, h: 1.55, d: 0.03, tone: 0x3c74b0, faces: 'flr', level: MIDDLE })
  s.quad([[-1.25, 1.77, 0.75], [1.25, 1.77, 0.75], [1.25, 1.98, -0.68], [-1.25, 1.98, -0.68]], 0x77706a)
  for (const u of [-1, 1]) for (const v of [-0.5, 0.42]) s.box({ x: u * 1.05, z: v, w: 0.08, h: 0.24, d: 0.08, tone: 'iron', level: NEAR })
}
function pavementRight(w, kit) {
  const { MIDDLE, NEAR } = kit.levels
  elm(w, 8.1, 12, { h: 11.4, r: 3.2, lean: 0.1, seed: 4 }, kit.levels)
  elm(w, 22.7, 11.2, { h: 11, r: 3.7, lean: -1.1, seed: 5 }, kit.levels)
  // A low one with darker leaves beside the steps
  elm(w, 23.2, 6.9, { h: 7, r: 2.2, lean: 0.2, seed: 6, kind: 'dark' }, kit.levels)
  elm(w, 18, 10.8, { h: 4.3, r: 1.9, lean: 0.25, seed: 7, kind: 'young' }, kit.levels)
  pole(w, ...poles[1], kit.levels)
  for (const [i, x] of [15.3, 16.9].entries()) {
    const s = w.spot(x, 11.2, i ? 4 : -3)
    s.solid({ w: 1.35, d: 1, h: 1.25, name: 'container' })
    s.quad([[-0.55, 0.16, 0.4], [0.55, 0.16, 0.4], [0.66, 1.05, 0.5], [-0.66, 1.05, 0.5]], 0x2c3233)
    s.quad([[0.55, 0.16, -0.4], [-0.55, 0.16, -0.4], [-0.66, 1.05, -0.5], [0.66, 1.05, -0.5]], 0x2c3233)
    for (const k of [-1, 1]) s.quad([[k * 0.55, 0.16, -k * 0.4], [k * 0.55, 0.16, k * 0.4], [k * 0.66, 1.05, k * 0.5], [k * 0.66, 1.05, -k * 0.5]], 0x262b2c)
    s.box({ y: 1.05, z: -0.52, w: 1.4, h: 0.09, d: 1.04, tone: 0x3b4344 })
    for (const u of [-0.45, 0.45]) s.box({ x: u, z: 0.28, w: 0.07, h: 0.17, d: 0.13, tone: 'iron', level: NEAR })
  }
  w.advert({ x: 13.2, z: 10.4, turn: -60, text: 'ԵՐԵՎԱՆ', small: 'իմ քաղաք', bg: 0xb9b4ac, fg: '#4b3a36' })
  w.advert({ x: 23.9, z: 11.3, turn: -45, text: 'ԱԲՈՎՅԱՆ', small: 'փողոց', bg: 0xb9b4ac, fg: '#4b3a36' })
  // Parking sign with two small plates below, turned to the traffic
  const s = w.spot(19.5, 10.6, -55)
  s.solid({ w: 0.12, d: 0.12, h: 3, name: 'post' })
  s.post({ r: 0.035, h: 3.3, tone: steel, kind: 'metal' })
  s.box({ y: 2.62, z: 0.04, w: 0.6, h: 0.62, d: 0.03, tone: 0xb9bab5, faces: 'flrtkb', level: MIDDLE })
  s.words([[-0.28, 2.64, 0.088], [0.28, 2.64, 0.088], [0.28, 3.22, 0.088], [-0.28, 3.22, 0.088]], { text: 'P', bg: '#1f4f94', fg: '#f2f3f0', w: 0.56, h: 0.58, level: MIDDLE })
  for (const y of [2.02, 2.32]) s.box({ y, z: 0.04, w: 0.6, h: 0.27, d: 0.03, tone: 0xd4d5d0, faces: 'flrtkb', level: MIDDLE })
}
// A tall street lamp: two bent arms over the road, a small lamp for the pavement.
function pole(w, x, z, { MIDDLE }) {
  const s = w.spot(x, z),
    tin = { tone: 0x9b9d9a, kind: 'metal' }
  s.solid({ w: 0.36, d: 0.36, h: 4, name: 'pole' })
  s.post({ r: 0.15, top: 0.1, h: 9.3, sides: 8, ...tin })
  // [foot of the arm, height of the lamp, how far out]
  for (const [y, top, reach] of [[5.6, 8.6, 3.2], [5.2, 8, 2.6], [4.4, 5, -0.8]]) {
    const path = [[0.1, 0], [0.12, 0.45], [0.38, 0.85], [1, 1]].map(([u, v]) => [0, y + (top - y) * v, u * reach])
    for (let i = 1; i < path.length; i++) s.limb(path[i - 1], path[i], 0.045, 0.04, { sides: 4, ...tin, level: MIDDLE })
    const size = reach > 0 ? 1 : 0.6,
      head = s.spot(0, reach, reach > 0 ? 0 : 180)
    head.Y = s.Y
    head.box({ y: top - 0.03, z: -0.12, w: 0.3 * size, h: 0.13, d: 0.7 * size, tone: 0xb9bab5, faces: 'flrkt', level: MIDDLE })
    head.quad([[-0.13 * size, top - 0.035, -0.1], [0.13 * size, top - 0.035, -0.1], [0.13 * size, top - 0.035, 0.52 * size], [-0.13 * size, top - 0.035, 0.52 * size]], 0xffe6bd, { kind: 'glow', level: MIDDLE })
  }
}
// The old elms: a dark, bent trunk with a whitewashed foot, a loose, uneven crown.
// kind: pale, dark, or young with yellow leaves.
const leafTones = { old: [0x3f443a, 0x51574a, 0x5f6555], pale: [0x4b4f3b, 0x62664a, 0x727656], dark: [0x343c2d, 0x3f4a35, 0x4b573f], young: [0x635f40, 0x7d7650, 0x8f8660] }
function elm(w, x, z, { h, r, lean, seed, kind = 'old' }, { MIDDLE, CAST, NEAR, FAR }) {
  const s = w.spot(x, z),
    young = kind === 'young',
    k = (n) => noise(seed * 17.3 + n * 1.37)
  s.solid({ w: young ? 0.2 : 0.4, d: young ? 0.2 : 0.4, h: 2.5, name: 'tree' })
  const thick = young ? 0.05 : 0.1 + h * 0.012,
    fork = h * (young ? 0.45 : 0.3),
    bark = kind === 'pale' ? 0x5d4d40 : 0x2f2723,
    neck = [lean, fork, 0.1]
  s.limb([0, -0.1, 0], [lean * 0.3, fork * 0.5, 0], thick * 1.3, thick * 1.05, { sides: 7, tone: bark })
  s.limb([lean * 0.27, fork * 0.45, 0], neck, thick * 1.05, thick * 0.85, { sides: 7, tone: bark })
  // The whitewash leans with the trunk.
  if (!young) s.limb([0, -0.05, 0], [(lean * 0.3 * 0.95) / (fork * 0.5), 0.95, 0], thick * 1.38, thick * 1.26, { sides: 7, tone: 0xc9c5ba, kind: 'plaster', level: MIDDLE })
  s.quad([[-0.6, 0.014, 0.6], [0.6, 0.014, 0.6], [0.6, 0.014, -0.6], [-0.6, 0.014, -0.6]], 0x4d3e2f, { kind: 'plaster', level: MIDDLE })
  const tones = leafTones[kind],
    n = young ? 6 : r > 2.5 ? 16 : 12,
    limbs = young ? 3 : 5
  const middle = [lean * 1.2, (fork + h) / 2 + h * 0.02, 0.1],
    tall = (h - fork) / 2
  for (let i = 0; i < limbs; i++) {
    const a = i * ((2 * Math.PI) / limbs) + k(i) * 1.1,
      m = r * (0.35 + 0.25 * k(i + 9))
    const knee = [neck[0] + Math.cos(a) * m, fork + tall * (0.6 + 0.35 * k(i + 20)), neck[2] + Math.sin(a) * m]
    s.limb(neck, knee, thick * 0.55, thick * 0.32, { tone: bark, level: MIDDLE })
    s.limb(knee, [knee[0] + Math.cos(a) * r * 0.3, knee[1] + tall * 0.75, knee[2] + Math.sin(a) * r * 0.3], thick * 0.32, thick * 0.08, { sides: 4, tone: bark, level: CAST })
  }
  for (let i = 0; i < n; i++) {
    // Clumps on an upright egg, wider above its middle
    const v = 1 - (2 * (i + 0.5)) / n,
      a = i * 2.39996 + k(i + 30),
      flat = Math.sqrt(1 - v * v) * (0.66 + 0.22 * k(i + 40))
    const c = [middle[0] + Math.cos(a) * r * flat, middle[1] + v * tall * 0.86, middle[2] + Math.sin(a) * r * flat],
      size = r * (0.36 + 0.16 * k(i + 50))
    for (const [m, wide, level] of [[11, 0.4, NEAR], [6, 0.52, CAST], [4, 0.85, FAR]])
      for (let j = 0; j < m; j++) {
        const q = (b) => noise(seed * 31 + i * 7.7 + j * 3.1 + level * 13 + b),
          t = 1 - (2 * j + 1) / m,
          b = j * 2.4 + q(1) * 2,
          e = Math.sqrt(1 - t * t),
          d = size * (0.55 + 0.45 * q(2))
        const o = [c[0] + Math.cos(b) * e * d, c[1] + t * d, c[2] + Math.sin(b) * e * d],
          g = q(3) * 6.3,
          l = size * wide * (0.8 + 0.5 * q(4)),
          tip = (q(5) - 0.5) * 1.6
        const p = (u, y) => [o[0] + Math.cos(g) * u * l - Math.sin(g) * tip * y * l, o[1] + y * l, o[2] + Math.sin(g) * u * l + Math.cos(g) * tip * y * l]
        s.leaves([p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], tones[v + t * 0.5 > 0.45 ? 2 : v + t * 0.5 > -0.35 ? 1 : 0], 4 + (j % 2), level, undefined, [middle[0], h * 0.45, middle[2]])
      }
  }
}
