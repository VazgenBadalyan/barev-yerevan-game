// Pushkin Street 38, the house of the merchant Araqel Afrikyan (architect V. Mirzoyan):
// two floors of dark grey-brown tuff with crenels on the roof edge.
//
// Measured in one straight picture (Wikimedia Commons, 2012), from 11.8 m in front of
// x 16.4. The scale comes from the 25 m of the wall on the map. A man on the pavement
// and the door say the same. The house is 12 m high up to its cornice and 13.7 m with
// the crenels. The game has 9.53 m, so the front goes on above the old roof and a
// piece of roof closes the gap behind it. The grilles and the plaque were seen from
// close by in two pictures of July 2017.
// Left out: the shop pin at x 14 and the two small boards right of the door. No picture
// from 2023 or later shows them.
import { noise } from '../kit.js'

const house = 168367696

export const takes = [[house, 0]]
export const places = [
  { name: 'ground floor', wall: [house, 0], part: 'ground' },
  { name: 'upper floor', wall: [house, 0], part: 'upper' },
  { name: 'roof edge', wall: [house, 0], part: 'roof' },
  { name: 'balconies', wall: [house, 0], part: 'iron' },
]
const parts = { ground, upper, roof, iron: balconies }
export function build(at, place, kit) {
  parts[place.part](at, kit.levels)
}

// The tower across the street keeps this front in the shade, so the stone is a little
// lighter here than one sees it. That shade is reddish: these tones come out grey-brown.
const stone = 0x807b6e
const light = 0x918b7d // edges that catch the light
const dark = 0x433e36 // the deep joints
const shade = 0x5d584e // stone behind carvings
const foot = 0x8d887a // porous blocks of the plinth
const slope = 0x928c7d // the same stone. Faces that look up come out darker
const cream = 0xc0bbaa // window frames
const pale = 0xa7ada3 // the grilles, white paint over green
const rail = 0xa59f90 // balcony iron
const rust = 0x74604f
const lace = 0x8e7766
const soot = 0x524e46 // the cornice, black with age
const zinc = 0x8f8d86 // sheet on the cornice
const pipe = 0x7a766c // as bright as the stone beside it. The sky already turns it cool
const green = 0x42685d

// Two bays of 4.8 m stand out by a quarter of a metre. z: the face of the wall. All of
// it lies a little before the old wall, so that the edge of the old roof (9.6 m up, z to
// 0.06) stays behind the new windows.
const end = 24.97
const sections = [
  { l: 0, r: 4.8, z: 0.54 },
  { l: 4.8, r: 20.2, z: 0.3 },
  { l: 20.2, r: end, z: 0.54 },
]
const [left, main, right] = sections
// Nine axes, the same on both floors: a bay, seven narrow windows, a bay.
const pitch = 2.18
const middle = Array.from({ length: 7 }, (_, i) => 12.55 + (i - 3) * pitch)
const axes = [2.4, ...middle, 22.6]
const between = middle.slice(1).map((x) => x - pitch / 2)
const zOf = (x) => sections.find((s) => x < s.r).z

// ---- Small tools ----
// A box from left to right, low to high and back to front.
function block(w, l, r, lo, hi, back, front, tone, more = {}) {
  w.box({ x: (l + r) / 2, y: lo, z: back, w: r - l, h: hi - lo, d: front - back, tone, kind: 'plaster', ...more })
}
// A course of stone along the whole front. It steps out with the bays, turns the free
// corner on the left and stops at the neighbour on the right.
const corner = -0.9 // so far back it goes
const flank = 0.14 // a strip of stone hides the pale corner of the old side wall
function course(w, lo, hi, out, tone, more) {
  for (const s of sections) {
    const l = s === main ? s.l : s.l - out - (s === left ? flank : 0),
      r = s === left ? s.r + out : s === right ? s.r + 0.015 : s.r
    block(w, l, r, lo, hi, s === left ? corner : 0, s.z + out, tone, { faces: 'flrtb', ...more })
  }
}
// One piece of the carved bands of the old centre: 0 braid, 1 flower, 2 vine, 3 fan.
function carved(w, points, row, from, wide, tone, level) {
  w.quad(points, tone, { kind: 'carved', level, uv: [[from, row], [from + wide, row], [from + wide, row + 0.999], [from, row + 0.999]] })
}
const flat = (l, r, lo, hi, z) => [[l, lo, z], [r, lo, z], [r, hi, z], [l, hi, z]]
// A bent bar. put: turns a point (u, v) of the drawing into a point in space.
function bent(w, put, points, t, tone, level) {
  for (let i = 1; i < points.length; i++) {
    const [[a, b], [c, d]] = [points[i - 1], points[i]],
      l = Math.hypot(c - a, d - b) || 1,
      [u, v] = [((d - b) / l) * (t / 2), ((a - c) / l) * (t / 2)]
    w.quad([put(a + u, b + v), put(c + u, d + v), put(c - u, d - v), put(a - u, b - v)], tone, { level })
  }
}
// Angles in half turns. With another radius at its end the arc is a scroll.
const arc = (x, y, r, from, to, n, end = r) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (from + ((to - from) * i) / n),
      q = r + ((end - r) * i) / n
    return [x + Math.cos(a) * q, y + Math.sin(a) * q]
  })

// The rooms behind the glass get curtains by their seed. In the picture the glass is dark
// and only a few windows upstairs have drapes at their sides.
const [bare, drapes] = [[0.88, 0.98], [0.42, 0.68]]
function seedFor(w, x, y, start, [from, to]) {
  for (let k = start; k < start + 200; k++) {
    const q = noise(w.seed + x * 3.1 + y * 17.3 + k),
      hung = (q * 3.7) % 1
    if (q > 0.02 && q < 0.97 && hung > from && hung < to) return k
  }
  return start
}

// ---- Ground floor ----
const sill = 2
const step = 0.37 // height of a course
const head = 4.67 // top of the windows and of the door
const ledge = 6.28
const openings = axes.map((x, i) => ({ x, w: i === 8 ? 1.44 : 1.26 }))

// A stone with bevelled edges. Its dark underside makes the deep joint.
function cut(w, l, r, y, z, { MIDDLE, NEAR }, h = step) {
  const b = 0.05,
    lo = y + 0.085,
    hi = y + h - 0.025,
    back = z,
    front = z + 0.1
  w.quad(flat(l + b, r - b, lo, hi, front), stone, { kind: 'plaster', level: MIDDLE })
  w.quad([[l, y + 0.01, back], [r, y + 0.01, back], [r - b, lo, front], [l + b, lo, front]], dark, { level: MIDDLE })
  w.quad([[l + b, hi, front], [r - b, hi, front], [r, y + h, back], [l, y + h, back]], light, { kind: 'plaster', level: NEAR })
  w.quad([[l, y, back], [l + b, lo, front], [l + b, hi, front], [l, y + h, back]], stone, { kind: 'plaster', level: NEAR })
  w.quad([[r - b, lo, front], [r, y, back], [r, y + h, back], [r - b, hi, front]], stone, { kind: 'plaster', level: NEAR })
}
// Five wedge stones over an opening. The outer two run on into the course beside them.
const rise = sill + 9 * step // 5.33
const wedge = (y, a, b) => a + ((y - head) / (rise - head)) * (b - a)
function wedges(w, x, k, z, { MIDDLE, NEAR }) {
  const p = (u, y, out) => [x + u * k, y, z + out]
  const at = sill + 8 * step + 0.07
  w.quad([p(-0.68, head, 0.02), p(0.68, head, 0.02), p(0.68, rise, 0.02), p(-0.68, rise, 0.02)], dark, { level: MIDDLE })
  w.quad([p(-0.68, head, 0), p(0.68, head, 0), p(0.68, head, 0.1), p(-0.68, head, 0.1)], dark, { level: MIDDLE })
  const face = (points, tone = stone) => w.quad(points, tone, { kind: 'plaster', level: MIDDLE })
  face([p(-0.2, head, 0.17), p(0.2, head, 0.17), p(0.28, rise, 0.17), p(-0.28, rise, 0.17)], light)
  for (const s of [-1, 1]) {
    w.quad([p(s * 0.2, head, 0.02), p(s * 0.2, head, 0.17), p(s * 0.28, rise, 0.17), p(s * 0.28, rise, 0.02)], stone, { kind: 'plaster', level: NEAR })
    face([p(s * 0.23, head, 0.1), p(s * 0.42, head, 0.1), p(s * 0.6, rise, 0.1), p(s * 0.315, rise, 0.1)])
    face([p(s * 0.45, head, 0.1), p(s * 0.68, head, 0.1), p(s * 0.8, at, 0.1), p(s * wedge(at, 0.45, 0.64), at, 0.1)])
    // Its deep joint runs down to the corner of the window.
    face([p(s * 0.68, head, 0.116), p(s * 0.72, head, 0.116), p(s * 0.86, at, 0.116), p(s * 0.8, at, 0.116)], dark)
  }
}
// White iron: bars, a rosette and three curls below and above it.
function grille(w, x, lo, hi, wide, { MIDDLE, NEAR, FAR }) {
  const z = zOf(x) + 0.03,
    put = (u, v) => [x + u, lo + v, z],
    h = hi - lo
  const line = (l, r, a, b, level) => w.quad([put(l, a), put(r, a), put(r, b), put(l, b)], pale, { level })
  const half = wide / 2 - 0.03
  for (const v of [0.03, h - 0.07]) line(-half, half, v, v + 0.04, MIDDLE)
  for (const s of [-1, 1]) line(s * half - 0.02, s * half + 0.02, 0.03, h - 0.03, MIDDLE)
  for (const v of [0.46, 1.9, 2.02]) line(-half, half, v, v + 0.022, NEAR)
  for (let i = 1; i < 10; i++) line((i / 5 - 1) * half - 0.011, (i / 5 - 1) * half + 0.011, 0.05, h - 0.05, NEAR)
  for (const u of [-0.4, 0, 0.4]) line(u - 0.03, u + 0.03, 0.05, h - 0.05, FAR)
  const near = (points, t = 0.022) => bent(w, (u, v) => [x + u, lo + v, z + 0.02], points, t, pale, NEAR)
  // Eight petals of bent iron around a ring
  near(arc(0, 1.42, 0.05, 0, 2, 6), 0.03)
  for (let i = 0; i < 8; i++) {
    const at = (r, turn) => [Math.cos((i / 4 + turn) * Math.PI) * r, 1.42 + Math.sin((i / 4 + turn) * Math.PI) * r]
    near([at(0.06, 0), at(0.15, 0.085), at(0.21, 0.05), at(0.22, 0), at(0.21, -0.05), at(0.15, -0.085), at(0.06, 0)], 0.026)
  }
  for (const u of [-0.36, 0, 0.36])
    for (const [v, way] of [[0.62, 1], [2.2, -1]]) for (const s of [-1, 1]) near(arc(u + s * 0.06, v, 0.055, s > 0 ? 1 : 0, (s > 0 ? 1 : 0) - way * s * 1.4, 4))
  for (let i = 0; i < 5; i++) near(arc((i / 2.5 - 0.8) * half, 0.13, 0.055, 0, -1, 3), 0.018)
}
function lowWindow(w, { x, w: wide }, i, levels) {
  const { MIDDLE, NEAR } = levels,
    h = head - sill,
    z = zOf(x) - 0.24
  w.hole({ x, y: sill, w: wide, h, depth: 0 })
  w.glass(x, sill, z - 0.02, wide, h, { goods: 'home', depth: 3.4, seed: seedFor(w, x, sill, i * 9, i % 4 === 1 ? drapes : bare) })
  const bar = (u, v, sw, sh, level = MIDDLE, d = 0.06) => w.box({ x: x + u, y: sill + v, z, w: sw, h: sh, d, tone: cream, faces: 'flrt', level })
  for (const s of [-1, 1]) bar(s * (wide / 2 - 0.035), 0, 0.07, h)
  bar(0, 0, 0.1, 2)
  bar(0, 2, wide, 0.11)
  bar(0, 0, wide, 0.12)
  bar(0, h - 0.08, wide, 0.08)
  bar(0, 0.42, wide, 0.05, NEAR)
  grille(w, x, sill, head, wide, levels)
}

function ground(w, levels) {
  const { MIDDLE, NEAR } = levels
  for (const s of sections) w.stone({ tone: stone, kind: 'plaster', from: s.l, to: s.r, top: ledge + 0.1, out: s.z })
  block(w, -flank, 0, -0.3, ledge + 0.1, corner, left.z, stone, { kind: 'ashlar', course: step, faces: 'flrk' })

  const door = openings[8]
  // The plinth: rough blocks, a sloping course and a smooth slab under the windows.
  const pieces = [[left, -flank, left.r], [main, main.l, main.r], [right, right.l, door.x - door.w / 2], [right, door.x + door.w / 2, end]]
  for (const [s, from, to] of pieces) {
    const l = s !== main && from < door.x ? (out) => from - out : () => from,
      r = to === left.r ? (out) => to + out : () => to
    const layer = (lo, hi, out, more) => block(w, l(out), r(out), lo, hi, s === left ? corner : 0, s.z + out, foot, { faces: 'flrt', ...more })
    layer(-0.3, 0.357, 0.27, { kind: 'rough', course: 0.357 })
    layer(0.357, 1.07, 0.22, { kind: 'ashlar', course: 0.357 })
    layer(1.35, sill, 0.13)
    w.quad([[l(0.22), 1.07, s.z + 0.22], [r(0.22), 1.07, s.z + 0.22], [r(0.13), 1.35, s.z + 0.13], [l(0.13), 1.35, s.z + 0.13]], slope, { kind: 'plaster' })
    const back = s === left ? corner : 0
    if (l(1) < from) w.quad([[l(0.22), 1.07, back], [l(0.22), 1.07, s.z + 0.22], [l(0.13), 1.35, s.z + 0.13], [l(0.13), 1.35, back]], slope, { kind: 'plaster' })
    if (to === left.r) w.quad([[r(0.22), 1.07, s.z + 0.22], [r(0.22), 1.07, 0], [r(0.13), 1.35, 0], [r(0.13), 1.35, s.z + 0.13]], slope, { kind: 'plaster' })
    // Upright joints of the slab
    for (let x = from + 1.2; x < to - 0.4; x += 1.1 + noise(x) * 1.1) w.sheet(x, 1.36, s.z + 0.147, 0.012, sill - 1.38, 0x665e53, NEAR)
  }
  for (const [s, l, r] of [[left, -flank - 0.27, left.r], [main, main.l, main.r], [right, right.l, door.x - door.w / 2 - 0.2], [right, door.x + door.w / 2 + 0.2, end]])
    w.solid({ x: (l + r) / 2, z: (s.z + 0.25) / 2, w: r - l, d: s.z + 0.25, h: 2, name: 'plinth' })

  // The courses between the openings
  for (const s of sections) {
    const own = openings.filter((q) => q.x > s.l && q.x < s.r)
    const stops = [s.l, ...own.flatMap((q) => [q.x - q.w / 2, q.x + q.w / 2]), s.r]
    for (let i = 0; i < stops.length; i += 2) {
      const l = stops[i] + (i ? 0.08 : 0),
        r = stops[i + 1] - (i + 2 < stops.length ? 0.08 : 0)
      // Five piers have a row of small carved arches in the sixth course.
      const arches = r - l > 0.5 && (s === main ? i >= 4 && i <= 8 : i === 0)
      for (let j = 0; j < 7; j++) {
        const y = sill + j * step
        if (j === 5 && arches) {
          block(w, l, r, y + 0.1, y + step - 0.03, s.z, s.z + 0.07, shade, { faces: 'flrb', level: MIDDLE })
          const n = Math.round((r - l) / 0.23)
          for (let a = 0; a < n; a++) {
            const x = l + ((a + 0.5) * (r - l)) / n,
              put = (u, v) => [x + u, y + 0.12 + v, s.z + 0.095]
            bent(w, put, arc(0, 0.02, 0.095, 0, 1, 6), 0.045, light, MIDDLE)
            w.quad([put(-0.03, 0.01), put(0.03, 0.01), put(0.02, 0.06), put(-0.02, 0.06)], light, { level: NEAR })
          }
        } else cut(w, l, r, y, s.z, levels)
      }
      const a = i ? stops[i] - own[i / 2 - 1].w / 2 + (0.8 * own[i / 2 - 1].w) / 1.26 : l,
        b = i + 2 < stops.length ? stops[i + 1] + own[i / 2].w / 2 - (0.8 * own[i / 2].w) / 1.26 : r
      if (b - a > 0.2) cut(w, a, b, sill + 7 * step, s.z, levels)
      // The course the wedge stones grow out of
      const y = sill + 8 * step,
        k = (q) => q.w / 1.26
      const inner = (v, q, side) => q.x + side * k(q) * wedge(v, 0.45, 0.64)
      const lo = y + 0.07
      const span = (v) => [i ? inner(v, own[i / 2 - 1], 1) : l, i + 2 < stops.length ? inner(v, own[i / 2], -1) : r]
      const [[c, d], [e, f]] = [span(lo), span(rise)]
      w.quad([[c, lo, s.z + 0.1], [d, lo, s.z + 0.1], [f, rise, s.z + 0.1], [e, rise, s.z + 0.1]], stone, { kind: 'plaster', level: MIDDLE })
      if (b - a > 0.2) w.quad([[a, y + 0.01, s.z], [b, y + 0.01, s.z], [b, lo, s.z + 0.1], [a, lo, s.z + 0.1]], dark, { level: MIDDLE })
    }
    for (const q of own) wedges(w, q.x, q.w / 1.26, s.z, levels)
    for (const j of [9, 10]) cut(w, s.l, s.r, sill + j * step, s.z, levels)
    cut(w, s.l, s.r, sill + 11 * step, s.z, levels, ledge - sill - 11 * step + 0.03)
    // The side of a bay between the stones and the wall behind
    const x = s === left ? s.r + 0.015 : s === right ? s.l - 0.015 : null
    if (x !== null) for (let j = 0; j < 12; j++) w.side(x, sill + j * step + 0.01, sill + j * step + 0.09, main.z, s.z, s === left ? 1 : -1, dark, { level: NEAR })
  }
  for (const [i, q] of openings.slice(0, 8).entries()) lowWindow(w, q, i, levels)
  entrance(w, door.x, levels)
  plaque(w, (axes[4] + axes[5]) / 2, levels)
  // A name that the map has at this wall, on a small board one window further on.
  w.sign({ x: (axes[5] + axes[6]) / 2, y: 2.45, z: main.z + 0.105, w: 0.7, h: 0.32, text: 'ՌՈՒՄԶ', style: 'board', bg: 0x3a4148, fg: '#efe8da' })
}

// The tall green door at the right end, a step back in the wall.
const threshold = 0.3
function entrance(w, x, { MIDDLE, NEAR }) {
  const wide = openings[8].w,
    z = right.z - 0.42,
    out = right.z
  w.hole({ x, y: threshold, w: wide, h: head - threshold, depth: 0 })
  w.kit.doors.push({ ...w.at(x, 2), name: 'door of number 38' })
  w.solid({ x, z: out + 0.55, w: 1.95, d: 0.62, h: 0.3, name: 'steps' })
  const slab = 0xa79c8d
  block(w, x - wide / 2, x + wide / 2, -0.1, threshold + 0.015, 0, out + 0.56, slab, { faces: 'flrt' })
  block(w, x - 0.98, x + 0.98, -0.1, 0.15, out + 0.2, out + 0.86, slab, { faces: 'flrt' })
  const part = (u, y, sw, sh, d, tone = green, level = MIDDLE) => w.box({ x: x + u, y, z, w: sw, h: sh, d, tone, level, faces: 'flrtb' })
  const deep = 0x2c4d45
  w.sheet(x, threshold, z, wide, head - threshold, green)
  // Upper light
  w.glass(x, 3.72, z + 0.02, 1.2, 0.84, { goods: 'home', depth: 13, seed: seedFor(w, x, 3.72, 0, bare) })
  for (const [u, y, sw, sh] of [[0, 3.66, wide, 0.07], [0, 4.55, wide, 0.12], [-0.66, 3.7, 0.12, 0.9], [0.66, 3.7, 0.12, 0.9]]) part(u, y, sw, sh, 0.1, deep)
  for (const u of [-0.42, 0.42]) part(u, 3.72, 0.035, 0.84, 0.05, deep, NEAR)
  for (const [u, s] of [[-0.51, 1], [0.51, 1]]) part(u * s, 4.12, 0.17, 0.03, 0.05, deep, NEAR)
  const put = (u, v) => [x + u, 4.12 + v, z + 0.045]
  bent(w, put, [[-0.36, 0], [-0.18, 0.18], [0, 0.26], [0.18, 0.18], [0.36, 0], [0.18, -0.18], [0, -0.26], [-0.18, -0.18], [-0.36, 0]], 0.02, 0x6d7a76, NEAR)
  // A small cornice between the light and the door
  part(0, 3.36, wide, 0.3, 0.1)
  part(0, 3.56, wide, 0.07, 0.2)
  part(0, 3.38, wide - 0.08, 0.06, 0.16)
  for (const s of [-1, 1]) {
    part(s * 0.58, threshold, 0.24, 3.06, 0.09)
    part(s * 0.58, 2.86, 0.19, 0.4, 0.13, 0x55796d)
    part(s * 0.58, 1.55, 0.26, 0.1, 0.13)
    part(s * 0.58, 0.45, 0.13, 1, 0.105, deep, NEAR)
    part(s * 0.44, threshold, 0.035, 3.06, 0.12, deep)
  }
  // The leaf: an arched pane behind iron, two panels and a fluted strip below
  const lo = 1.6,
    spring = 2.68,
    r = 0.33,
    front = z + 0.035
  w.glass(x, lo, front, r * 2, spring - lo + r, { goods: 'home', depth: 13, seed: seedFor(w, x, lo, 0, bare) })
  const curve = arc(x, spring, r, 1, 0, 8)
  for (let i = 1; i < curve.length; i++) {
    const [[a, b], [c, d]] = [curve[i - 1], curve[i]]
    w.quad([[a, b, front + 0.02], [c, d, front + 0.02], [c, spring + r + 0.02, front + 0.02], [a, spring + r + 0.02, front + 0.02]], green, { level: MIDDLE })
  }
  bent(w, (u, v) => [u, v, front + 0.035], curve, 0.05, 0x4c776b, MIDDLE)
  for (const s of [-1, 1]) part(s * (r + 0.02), lo, 0.05, spring - lo, 0.075, 0x4c776b)
  part(0, lo - 0.06, r * 2 + 0.1, 0.07, 0.09, 0x4c776b)
  const iron = (points, t = 0.02) => bent(w, (u, v) => [x + u, v, front + 0.05], points, t, 0x8fa79a, NEAR)
  iron([[-r, 2.5], [r, 2.5]], 0.035)
  for (const u of [-0.2, -0.07, 0.07, 0.2]) iron([[u, lo], [u, 2.5]])
  for (let i = 0; i < 6; i++) iron([[0, 2.74], [Math.cos((i * Math.PI) / 3) * 0.17, 2.74 + Math.sin((i * Math.PI) / 3) * 0.17]], 0.035)
  for (const s of [-1, 1]) for (const [y, way] of [[2.2, 1], [1.95, -1]]) iron(arc(s * 0.13, y, 0.07, 0, way * 1.4, 5))
  for (const s of [-1, 1]) {
    part(s * 0.24, 0.55, 0.2, 0.86, 0.05, 0x4c776b)
    w.sheet(x + s * 0.24, 0.6, z + 0.065, 0.13, 0.76, deep, NEAR)
  }
  for (const u of [-0.06, 0, 0.06]) part(u, 0.55, 0.03, 0.86, 0.06, 0x4c776b, NEAR)
  part(0.36, 1.45, 0.03, 0.16, 0.1, 'brass', NEAR)
  // The red number plate on the keystone
  const sign = right.z + 0.19
  block(w, x - 0.15, x + 0.15, 4.88, 5.18, right.z, sign, 0x5d3032, { kind: 'paint', level: MIDDLE })
  w.words(flat(x - 0.14, x + 0.14, 4.89, 5.17, sign + 0.015), { text: '38', bg: '#64333a', fg: '#efe4dc', w: 0.9, h: 0.9, level: MIDDLE })
}
// Red granite with the lines of the real plaque. It has a portrait of the general in
// bronze. We draw no faces, so a bronze laurel branch stands in its place.
function plaque(w, x, { MIDDLE, NEAR }) {
  const lo = 2.1,
    z = main.z + 0.1,
    front = z + 0.09,
    granite = 0x5f504c
  block(w, x - 0.34, x + 0.34, lo, 3.28, z, front, granite, { kind: 'paint', level: MIDDLE })
  for (let i = 0; i < 4; i++) block(w, x - 0.34 + i * 0.2, x - 0.26 + i * 0.2, 3.28, 3.36, z, front + 0.01, granite, { kind: 'paint', level: NEAR })
  const lines = ['ԱՅՍ ՏԱՆԸ 1918-20 ԹԹ. ԱՊՐԵԼ Է', 'ՍԱՐԴԱՐԱՊԱՏԻ ՃԱԿԱՏԱՄԱՐՏԻ', 'ՀԵՐՈՍ ԳԵՆԵՐԱԼ ՄՈՎՍԵՍ ՍԻԼԻԿՈՎԸ', '(ՍԻԼԻԿՅԱՆ) 1862-1937 ԹԹ.']
  // w and h are six times larger than the line, for letters one can read up close.
  for (const [i, text] of lines.entries()) {
    const half = Math.min(0.31, text.length * 0.0103)
    w.words(flat(x - half, x + half, 2.43 - i * 0.09, 2.51 - i * 0.09, front + 0.016), { text, fg: '#d8c3b6', w: half * 12, h: 0.48, font: 'narrow', level: NEAR })
  }
  const put = (u, v) => [x + u, 2.6 + v, front + 0.03]
  const branch = arc(0.3, 0.27, 0.23, 1.45, 0.85, 5)
  for (const s of [-1, 1]) {
    const points = branch.map(([u, v]) => [s * (u - 0.3), v])
    bent(w, put, points, 0.02, 'bronze', NEAR)
    for (const [i, [u, v]] of points.entries())
      for (const k of [-1, 1]) {
        const a = 1.2 + k * 0.8 - i * 0.05,
          [c, d] = [Math.cos(a) * 0.09 * s, Math.sin(a) * 0.09]
        w.quad([put(u, v), put(u + c * 0.5 + d * 0.2, v + d * 0.5 - c * 0.2), put(u + c, v + d), put(u + c * 0.5 - d * 0.2, v + d * 0.5 + c * 0.2)], 0x8d8267, { kind: 'metal', level: NEAR })
      }
  }
}

// ---- Upper floor ----
const floor = 6.43 // floor of the balconies
const high = 7.3 // foot of the ordinary windows
const top = 10.05
const opening = 1.26
const doors = [0, 3, 4, 5, 8] // axes with a balcony door
const crown = 10.66 // top of the capitals

// Cream wood: an upper light and two leaves with a small pane above a tall one.
function casement(w, x, y, seed, { MIDDLE, NEAR }) {
  const h = top - y,
    z = zOf(x) - 0.2
  w.hole({ x, y, w: opening, h, depth: 0 })
  w.glass(x, y, z - 0.02, opening, h, { goods: 'home', depth: 3.4, seed: seedFor(w, x, y, seed, seed % 2 ? drapes : bare) })
  const bar = (u, lo, hi, sw, d = 0.08, level = MIDDLE) => w.box({ x: x + u, y: lo, z, w: sw, h: hi - lo, d, tone: cream, faces: 'flrt', level })
  for (const s of [-1, 1]) bar(s * (opening / 2 - 0.05), y, top, 0.1, 0.14)
  bar(0, top - 0.12, top, opening, 0.12)
  w.box({ x, y: 9.33, z, w: opening, h: 0.12, d: 0.14, tone: cream, faces: 'fb', level: MIDDLE })
  bar(0, y, 9.35, 0.12, 0.11)
  bar(0, y, y + 0.12, opening, 0.1)
  bar(0, 8.98, 9.04, opening, 0.08, NEAR)
  bar(0, 7.58, 7.64, opening, 0.08, NEAR)
  if (y < 7) bar(0, y, 7.05, opening, 0.075)
  // A moulding of two steps in the stone around it
  for (const s of [-1, 1])
    for (const [from, wide, out, tone] of [[0, 0.09, 0.04, stone], [0.09, 0.12, 0.08, light]]) {
      const u = x + s * (opening / 2 + from + wide / 2)
      block(w, u - wide / 2, u + wide / 2, y, top, zOf(x), zOf(x) + out, tone, { faces: 'flr', level: MIDDLE })
    }
}
// A fluted pillar with a carved foot and an open capital.
function pilaster(w, x, wide, { MIDDLE, NEAR }) {
  const z = zOf(x),
    k = wide / 2
  const level = MIDDLE
  // Pedestal in the parapet zone, foot, carved block
  block(w, x - k - 0.07, x + k + 0.07, 6.47, 7.08, z, z + 0.12, stone, { faces: 'flr', level })
  block(w, x - k - 0.12, x + k + 0.12, 7.06, 7.32, z, z + 0.28, light, { faces: 'flrtb', level })
  block(w, x - k - 0.06, x + k + 0.06, 7.32, 7.45, z, z + 0.17, stone, { faces: 'flrt', level })
  block(w, x - k, x + k, 7.45, 8.02, z, z + 0.1, shade, { faces: 'flr', level })
  carved(w, flat(x - k + 0.02, x + k - 0.02, 7.48, 8, z + 0.125), 1, 0.13, 0.24, light, level)
  block(w, x - k - 0.05, x + k + 0.05, 8.02, 8.11, z, z + 0.17, stone, { faces: 'flrtb', level })
  block(w, x - k, x + k, 8.11, 10.12, z, z + 0.11, light, { faces: 'flr', level })
  const n = wide > 0.35 ? 4 : 2
  for (let i = 0; i < n; i++) {
    const u = x + (i - (n - 1) / 2) * 0.098
    w.sheet(u, 8.26, z + 0.126, 0.042, 1.7, 0x6f675d, NEAR)
    w.sheet(u + 0.032, 8.26, z + 0.126, 0.014, 1.7, 0xa59d90, NEAR)
  }
  block(w, x - k - 0.03, x + k + 0.03, 10.12, 10.18, z, z + 0.16, stone, { faces: 'flrtb', level })
  // The capital opens upwards like a basket.
  const [a, b] = [k + 0.02, k + 0.09]
  const p = (u, y, d) => [x + u, y, z + d]
  carved(w, [p(-a, 10.18, 0.12), p(a, 10.18, 0.12), p(b, 10.6, 0.22), p(-b, 10.6, 0.22)], 1, 0.62, 0.3, stone, level)
  for (const s of [-1, 1]) w.quad([p(s * a, 10.18, 0), p(s * a, 10.18, 0.12), p(s * b, 10.6, 0.22), p(s * b, 10.6, 0)], stone, { kind: 'plaster', level })
  block(w, x - b - 0.03, x + b + 0.03, 10.6, crown, z, z + 0.28, light, { faces: 'flrb', level })
  // Two rows of leaves that bend outwards, and a curl at each corner
  const leaf = (u, y, h, half, d) => {
    w.quad([p(u - half * 0.7, y, d), p(u + half * 0.7, y, d), p(u + half, y + h * 0.7, d + 0.06), p(u - half, y + h * 0.7, d + 0.06)], light, { kind: 'plaster', level: NEAR })
    w.quad([p(u - half, y + h * 0.7, d + 0.06), p(u + half, y + h * 0.7, d + 0.06), p(u + half * 0.4, y + h, d + 0.14), p(u - half * 0.4, y + h, d + 0.14)], stone, { kind: 'plaster', level: NEAR })
  }
  for (const u of n > 2 ? [-0.15, 0, 0.15] : [-0.07, 0.07]) leaf(u, 10.18, 0.22, 0.062, 0.13)
  for (const u of n > 2 ? [-0.09, 0.09] : [0]) leaf(u, 10.3, 0.22, 0.066, 0.16)
  for (const s of [-1, 1]) w.disc({ x: x + s * (b - 0.05), y: 10.51, z: z + 0.3, r: 0.075, tone: light, sides: 8, upright: true, kind: 'plaster', level: NEAR })
}
// The carved lintel with a console in the middle.
function lintel(w, x, half, { MIDDLE, NEAR }) {
  const z = zOf(x)
  block(w, x - opening / 2 - 0.21, x + opening / 2 + 0.21, top, top + 0.09, z, z + 0.1, light, { faces: 'flrtb', level: MIDDLE })
  block(w, x - half, x + half, top + 0.12, 10.46, z, z + 0.05, shade, { faces: 'flrt', level: MIDDLE })
  for (const s of [-1, 1]) {
    const [l, r] = s < 0 ? [x - half, x - 0.12] : [x + 0.12, x + half]
    carved(w, flat(l, r, top + 0.12, 10.46, z + 0.075), 2, s < 0 ? 0 : 0.5, 0.5, light, MIDDLE)
  }
  const p = (u, y, d) => [x + u, y, z + d]
  carved(w, [p(-0.09, 9.9, 0.09), p(0.09, 9.9, 0.09), p(0.15, 10.5, 0.24), p(-0.15, 10.5, 0.24)], 1, 0.15, 0.12, light, MIDDLE)
  for (const s of [-1, 1]) w.quad([p(s * 0.09, 9.9, 0), p(s * 0.09, 9.9, 0.09), p(s * 0.15, 10.5, 0.24), p(s * 0.15, 10.5, 0)], stone, { kind: 'plaster', level: NEAR })
  block(w, x - 0.18, x + 0.18, 10.46, 10.52, z, z + 0.27, light, { level: NEAR })
}
const pillars = [
  ...[-2.08, -1.48, 1.48, 2.08].map((d) => axes[0] + d),
  ...between,
  ...[-2.05, -1.45, 1.45, 2.05].map((d) => axes[8] + d),
]
function upper(w, levels) {
  const { MIDDLE } = levels
  for (const s of sections) w.stone({ tone: stone, kind: 'plaster', from: s.l, to: s.r, bottom: ledge, top: 12, out: s.z })
  block(w, -flank, 0, ledge, 12, corner, left.z, stone, { kind: 'ashlar', course: 0.5, faces: 'flrk' })
  // The cornice of the old side wall ends here. This stone covers its pale end.
  block(w, -0.52, -flank, 8.95, 9.74, corner - 0.05, 0.46, stone, { faces: 'flktb', level: MIDDLE })
  // The ledge between the floors, and the sill course broken by the balcony doors
  course(w, ledge, ledge + 0.08, 0.16, stone)
  course(w, ledge + 0.08, 6.47, 0.23, light)
  for (const s of sections) {
    const open = axes.filter((x, i) => doors.includes(i) && x > s.l && x < s.r)
    const stops = [s === left ? -flank - 0.015 : s.l, ...open.flatMap((x) => [x - opening / 2 - 0.015, x + opening / 2 + 0.015]), s.r]
    for (let i = 0; i < stops.length; i += 2) {
      block(w, stops[i], stops[i + 1], 7.08, 7.14, s.z - 0.05, s.z + 0.1, stone, { faces: 'flrb', level: MIDDLE })
      block(w, stops[i], stops[i + 1], 7.14, high + 0.015, s.z - 0.05, s.z + 0.18, light, { faces: 'flrtb' })
    }
  }
  for (const [i, x] of axes.entries()) {
    casement(w, x, doors.includes(i) ? floor + 0.02 : high, i * 3 + 20, levels)
    lintel(w, x, i % 8 ? pitch / 2 - 0.3 : 0.86, levels)
  }
  for (const x of pillars) pilaster(w, x, 0.44, levels)
  // Half pillars against the bays
  for (const x of [main.l + 0.33, main.r - 0.17]) pilaster(w, x, 0.22, levels)
}

// ---- Cornice, crenels and roof ----
const eaves = 12
function roof(w, { MIDDLE, NEAR }) {
  course(w, crown, 10.75, 0.12, stone, { level: MIDDLE })
  course(w, 10.75, 10.85, 0.18, stone)
  course(w, 11.1, 11.3, 0.12, shade, { level: MIDDLE })
  for (const s of sections) {
    const r = s === left ? s.r + 0.12 : s.r,
      l = s === right ? s.l - 0.12 : s.l
    carved(w, flat(l, r, 11.11, 11.29, s.z + 0.14), 0, 0, Math.round((r - l) / 0.8), 0x6b6255, MIDDLE)
    const n = Math.round((r - l) / 0.24)
    for (let i = 0; i < n; i++) {
      const x = l + ((i + 0.5) * (r - l)) / n
      w.box({ x, y: 11.32, z: s.z + 0.08, w: 0.13, h: 0.12, d: 0.14, tone: shade, faces: 'flb', level: NEAR })
    }
  }
  course(w, 11.44, 11.52, 0.24, soot, { level: MIDDLE })
  // Pairs of small beams under the overhang, over every pillar
  for (const x of [...between, ...[-1.78, 1.78].flatMap((d) => [axes[0] + d, axes[8] + d])])
    for (const s of [-1, 1]) block(w, x + s * 0.17 - 0.08, x + s * 0.17 + 0.08, 11.44, 11.56, zOf(x) + 0.2, zOf(x) + 0.42, shade, { faces: 'flrb', level: MIDDLE })
  course(w, 11.56, 11.77, 0.45, soot)
  // The last moulding leans out.
  const [a, b] = [0.45, 0.71]
  for (const s of sections) {
    const l = (d) => (s === main ? s.l : s.l - d - (s === left ? flank : 0)),
      r = (d) => (s === left ? s.r + d : s.r)
    w.quad([[l(a), 11.77, s.z + a], [r(a), 11.77, s.z + a], [r(b), eaves, s.z + b], [l(b), eaves, s.z + b]], soot, { kind: 'plaster' })
    if (s !== main) {
      const back = s === left ? corner : 0
      w.quad([[l(a), 11.77, back], [l(a), 11.77, s.z + a], [l(b), eaves, s.z + b], [l(b), eaves, back]], soot, { kind: 'plaster' })
      w.quad([[r(a), 11.77, s.z + a], [r(a), 11.77, 0], [r(b), eaves, 0], [r(b), eaves, s.z + b]], soot, { kind: 'plaster' })
    }
    block(w, l(b + 0.02), r(b + 0.02), eaves, eaves + 0.04, corner, s.z + b + 0.02, zinc, { kind: 'metal' })
  }

  // The parapet of a bay: two piers and a lower wall between them
  const cap = (l, r, y, back, front) => {
    block(w, l - 0.05, r + 0.05, y, y + 0.12, back - 0.05, front + 0.05, stone, { faces: 'flrkb', level: MIDDLE })
    block(w, l - 0.1, r + 0.1, y + 0.12, y + 0.26, back - 0.1, front + 0.1, light, { faces: 'flrktb' })
  }
  for (const s of [left, right]) {
    const [l, r] = [s.l + (s === left ? 0 : 0.1), s.r - 0.12]
    for (const [from, to] of [[l, l + 1.1], [r - 1.1, r]]) {
      block(w, from, to, eaves, 13.44, -0.5, 0.3, stone, { faces: 'flrk' })
      cap(from, to, 13.44, -0.5, 0.3)
    }
    block(w, l + 1.1, r - 1.1, eaves, 13.3, -0.45, 0.17, stone, { faces: 'fk' })
    cap(l + 1.2, r - 1.2, 13.3, -0.4, 0.17)
  }
  // Six crenels over the pillars, half a one beside each bay
  const [back, front] = [-0.63, -0.1]
  for (const x of between) {
    block(w, x - 0.52, x + 0.52, eaves, 13.34, back, front, stone, { faces: 'flrk' })
    cap(x - 0.52, x + 0.52, 13.34, back, front)
    block(w, x - 0.29, x + 0.29, eaves, 13.475, back - 0.02, front + 0.09, stone, { faces: 'flrk' })
    cap(x - 0.29, x + 0.29, 13.475, back - 0.02, front + 0.09)
  }
  for (const [l, r] of [[main.l - 0.1, main.l + 0.42], [main.r - 0.42, main.r + 0.2]]) {
    block(w, l, r, eaves, 13.3, back, front, stone, { faces: 'flrk' })
    cap(l, r, 13.3, back, front)
  }
  // Wrought iron between them: two scrolls and a spike on a rail
  const ends = [main.l + 0.42, ...between.flatMap((x) => [x - 0.52, x + 0.52]), main.r - 0.42]
  for (let i = 0; i < ends.length; i += 2) {
    const x = (ends[i] + ends[i + 1]) / 2,
      half = (ends[i + 1] - ends[i]) / 2,
      put = (u, v) => [x + u, 13.12 + v, -0.15]
    const iron = (points, t, level = MIDDLE) => bent(w, put, points, t, 0x4b3b38, level)
    iron([[-half, 0], [half, 0]], 0.04)
    iron([[-half, -0.5], [half, -0.5]], 0.04)
    for (let u = -half + 0.1; u < half; u += 0.16) iron([[u, -0.5], [u, 0]], 0.018, NEAR)
    iron([[0, 0], [0, 0.4]], 0.028)
    iron([[-0.035, 0.44], [0.035, 0.44]], 0.11, NEAR)
    for (const s of [-1, 1]) {
      iron(arc(s * 0.19, 0.2, 0.17, s > 0 ? 1 : 0, (s > 0 ? 1 : 0) - s * 2.6, 8, 0.05), 0.026)
      iron(arc(s * (half - 0.08), 0.09, 0.08, 0.5, 0.5 + s * 1.8, 5, 0.024), 0.022, NEAR)
    }
  }
  // Roof from the new edge down to the old ridge, which lies 7.2 m further back, and its
  // two ends. Nobody sees it from the street (guess).
  const [ridge, far, r] = [11.37, -7.2, w.length]
  w.quad([[-0.08, eaves, -0.5], [r, eaves, -0.5], [r, ridge, far], [-0.08, ridge, far]], 0x858783, { kind: 'plaster', uv: [[0, 0], [r, 0], [r, 7], [0, 7]] })
  w.quad([[-0.01, ridge - 0.06, far], [-0.01, w.height - 0.1, 0], [-0.01, eaves, -0.5], [-0.01, ridge, far]], stone, { kind: 'plaster' })
  w.quad([[r - 0.02, w.height - 0.1, 0], [r - 0.02, ridge - 0.06, far], [r - 0.02, ridge, far], [r - 0.02, eaves, -0.5]], stone, { kind: 'plaster' })
  pipes(w, { MIDDLE, NEAR })
}
// Two wide zinc pipes beside the bays, with a funnel under the cornice
function pipes(w, { MIDDLE, NEAR }) {
  for (const x of [main.l + 0.2, main.r - 0.2]) {
    const z = main.z + 0.35,
      look = { tone: pipe, kind: 'paint' }
    w.post({ x, y: 2.65, z, r: 0.085, h: 8.2, sides: 8, level: MIDDLE, ...look })
    w.limb([x, 10.8, z], [x, 11.75, z + 0.5], 0.085, 0.12, { sides: 8, level: MIDDLE, ...look })
    block(w, x - 0.17, x + 0.17, 11.72, 12.06, z + 0.3, z + 0.64, pipe, { level: MIDDLE })
    w.limb([x, 2.68, z], [x, 2.52, z + 0.16], 0.085, 0.085, { sides: 8, level: NEAR, ...look })
    for (const y of [3.3, 5.1, 7.6, 9.4]) w.post({ x, y, z, r: 0.1, h: 0.05, sides: 8, level: NEAR, ...look })
  }
}

// ---- Balconies ----
const terraces = [
  { x: axes[0], w: 3.08, rings: 5 },
  { x: axes[4], w: 6.4, rings: 10 },
  { x: axes[8], w: 3.08, rings: 5 },
]
const reach = 1.42
function balconies(w, levels) {
  for (const q of terraces) terrace(w, q, levels)
  flag(w, terraces[2].x + 1.42, levels)
}
function terrace(w, { x, w: wide, rings }, { MIDDLE, NEAR, FAR }) {
  const wall = zOf(x),
    front = wall + reach,
    [l, r] = [x - wide / 2, x + wide / 2]
  block(w, l, r, floor - 0.13, floor, wall, front, rust, { kind: 'paint', faces: 'flrt' })
  w.quad([[l, floor - 0.13, wall], [r, floor - 0.13, wall], [r, floor - 0.13, front], [l, floor - 0.13, front]], 0x3b322d, { kind: 'wood' })
  // Three sides of iron. Each has a drawing plane: u along it, v up from the floor.
  const sides = [
    { long: wide, n: rings, put: (u, v) => [l + u, floor + v, front] },
    { long: reach, n: 2, put: (u, v) => [l, floor + v, wall + u] },
    { long: reach, n: 2, put: (u, v) => [r, floor + v, front - u] },
  ]
  for (const { long, n, put } of sides) {
    const line = (v, t, level, tone = rail) => bent(w, put, [[0, v], [long, v]], t, tone, level)
    line(0.93, 0.05, 0)
    line(0.78, 0.035, MIDDLE)
    line(0.21, 0.035, MIDDLE)
    line(0.03, 0.05, MIDDLE)
    for (const u of [0.02, long - 0.02]) bent(w, put, [[u, 0], [u, 0.93]], 0.05, rail, MIDDLE)
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) * long) / n,
        v = 0.495
      bent(w, put, arc(u, v, 0.265, 0, 2, 14), 0.032, rail, NEAR)
      bent(w, put, arc(u, v, 0.175, 0, 2, 10), 0.028, rail, NEAR)
      bent(w, put, arc(u, v, 0.23, 0, 2, 7), 0.07, rail, FAR)
      // Half of the inner rings are filled with slanting bars, half with a net.
      for (const way of i % 2 ? [1] : [1, -1])
        for (const d of [-0.09, -0.03, 0.03, 0.09]) {
          const e = Math.sqrt(0.17 ** 2 - d * d) * 0.707,
            c = d * 0.707
          bent(w, put, [[u - e + c, v - way * (e + c)], [u + e + c, v + way * (e - c)]], 0.016, rail, NEAR)
        }
      // Ties between the rings, dots above and below them
      if (i) bent(w, put, [[u - long / n / 2, v - 0.05], [u - long / n / 2, v + 0.05]], 0.09, rail, NEAR)
      for (const k of [-1, 1]) for (const y of [0.12, 0.855]) bent(w, put, [[u + k * 0.15 - 0.035, y], [u + k * 0.15 + 0.035, y]], 0.07, rail, NEAR)
    }
    // Lace of small arches hanging from the edge
    const count = Math.round(long / 0.256)
    bent(w, put, [[0, -0.15], [long, -0.15]], 0.04, lace, MIDDLE)
    bent(w, put, [[0, -0.21], [long, -0.21]], 0.09, lace, FAR)
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) * long) / count
      bent(w, put, arc(u, -0.235, 0.105, 0.05, -1.05, 5), 0.03, lace, NEAR)
      bent(w, put, [[u, -0.17], [u, -0.29]], 0.055, lace, NEAR)
      bent(w, put, [[u - 0.05, -0.23], [u + 0.05, -0.23]], 0.04, lace, NEAR)
    }
  }
  // A low bracket at each end: an iron bow from the wall up to the edge, filled with scrolls
  for (const x of [l + 0.05, r - 0.05]) {
    const bow = [[0.1, 5.94], [0.5, 5.98], [0.95, 6.08], [reach - 0.05, 6.27]].map(([u, v]) => [x, v, wall + u])
    for (let i = 1; i < bow.length; i++) w.limb(bow[i - 1], bow[i], 0.022, 0.022, { sides: 4, tone: lace, kind: 'paint', level: MIDDLE })
    for (const [u, v, size, way] of [[0.23, 6.12, 0.12, 1], [0.48, 6.13, 0.11, -1], [0.72, 6.17, 0.1, 1], [0.93, 6.2, 0.07, -1]])
      bent(w, (a, b) => [x, b, wall + a], arc(u, v, size, 1.4, 1.4 + way * 2.8, 9, 0.03), 0.035, lace, NEAR)
  }
}
// The flag of Armenia hangs in folds from a slanting pole.
function flag(w, x, { MIDDLE }) {
  const foot = [x, 7.2, right.z + reach - 0.06],
    tip = [x + 0.24, 9.75, foot[2] + 0.12]
  w.limb(foot, tip, 0.022, 0.016, { sides: 5, tone: 0xb9b2a5, kind: 'paint', level: MIDDLE })
  const on = (t) => foot.map((v, i) => v + (tip[i] - v) * t)
  // Four columns of cloth, from the pole to the free edge that falls down
  const colours = [0xa3262c, 0x2a3f7d, 0xd98a2f]
  const p = (i, j) => {
    const [a, b, c] = on(0.99 - (j / 3) * 0.32),
      u = i / 4
    return [a - u * 0.5 + (j / 3) * 0.12 * u, b - u * u * 1.05 - u * 0.12, c + 0.02 + Math.sin(i * 2.1 + j) * 0.07 * (i ? 1 : 0)]
  }
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) w.quad([p(i + 1, j + 1), p(i, j + 1), p(i, j), p(i + 1, j)], colours[j], { kind: 'cloth', level: MIDDLE })
}
