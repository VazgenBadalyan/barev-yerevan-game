// Abovyan Street 12: the long low plastered house with the tea house, craft shops
// and the way through to a restaurant in the courtyard.
//
// Measured in two pictures from across the street (Wikimedia Commons, December 2021).
// The house is 19.8 m long and about 8.1 m high there. In the game the roof has an edge
// that stands up to 9.4 m, so the cornice goes up to its top and heights are stretched
// by a seventh. The street falls by half a metre along the real house. Here it is flat,
// so doors and arches right of the step in the wall begin 0.25 m higher.
// The pavement is 6 m wide there and 3 m here. Everything on it stands closer to the
// wall, in the same order.
// Signs: only "Աբովյան 12" is a name (OpenStreetMap, seen 2026). The others say what is
// sold, because the pictures are too old for names.
import { noise } from '../kit.js'

const house = 1256986040

export const takes = [[house, 3]]
export const clear = [{ from: [-5919.8, 3430.9], to: [-5932.6, 3445.3], width: 3.7 }]
export const places = [
  { name: 'front', wall: [house, 3] },
  { name: 'pavement', wall: [house, 3] },
]

export function build(at, place, kit) {
  if (place.name === 'front') front(at, kit)
  else pavement(at, kit)
}

// The lamps of the evening picture made the wall orange. By day it is pale pink: "Abovyan
// street, Yerevan 28" and "41", 23artashes, 2019, CC BY-SA 4.0.
const upper = 0xc6ab9e // pale pink plaster
const lower = 0xc3a698 // a little darker below
const cream = 0xd0bcae // surrounds of the arches
const pale = 0xcfb9ac // surrounds upstairs
const edge = 0x6b4334 // the brown top of the cornice
const foot = 0x75695c // slabs of brownish grey stone
const trim = 0xcbb2a5 // thin lines on the wall
const wood = 0x5b2f1e // joinery on the left
const oak = 0x98572c // orange wood on the right
const rust = 0xa8603c
const butter = 0xdccca4 // window frames upstairs
// The left part of the wall stands out by a hand's breadth and ends at x 5.66.
const step = 5.66,
  out = 0.1
const roof = 9.45 // the top of the cornice

// ---- Wrought iron ----
// A bent bar: flat pieces from point to point, in the plane of the wall.
function bent(w, points, { t = 0.02, z = 0, tone = 'iron', level } = {}) {
  for (let i = 1; i < points.length; i++) {
    const [[a, b], [c, d]] = [points[i - 1], points[i]],
      l = Math.hypot(c - a, d - b) || 1,
      [u, v] = [((d - b) / l) * (t / 2), ((a - c) / l) * (t / 2)]
    w.quad([[a + u, b + v, z], [c + u, d + v, z], [c - u, d - v, z], [a - u, b - v, z]], tone, { level })
  }
}
// A scroll that winds inwards. from: where it starts on its circle, in half turns.
function scroll(x, y, r, from, way = 1, turns = 1.3, n = 9) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (from + (way * 2 * turns * i) / n),
      q = r * (1 - (0.72 * i) / n)
    return [x + Math.cos(a) * q, y + Math.sin(a) * q]
  })
}
const curve = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n))
// Words in the plane of the wall. x is their middle, y their lower edge.
const words = (w, x, y, z, wide, h, text, more) => w.words([[x - wide / 2, y, z], [x + wide / 2, y, z], [x + wide / 2, y + h, z], [x - wide / 2, y + h, z]], { text, w: wide, h, ...more })

// One leaf of the gate, open against the wall. It rises from the hinge to its free
// end, both leaves together close the arch. side: -1 opens to the left.
function gate(w, x, side, { NEAR, MIDDLE }) {
  const g = w.spot(x, out + 0.05, side * 9),
    wide = 1,
    top = (t) => 2.08 + 0.37 * (1 - (1 - t) ** 2)
  const rail = (drop) => curve(6, (t) => [side * wide * t, top(t) - drop])
  g.box({ x: 0, y: 0.04, z: -0.02, w: 0.05, h: 2.06, d: 0.04, tone: 'iron', faces: 'flrk', level: MIDDLE })
  g.box({ x: side * wide, y: 0.04, z: -0.02, w: 0.045, h: 2.42, d: 0.04, tone: 'iron', faces: 'flrk', level: MIDDLE })
  bent(g, rail(0), { t: 0.04, level: MIDDLE })
  bent(g, rail(0.34), { t: 0.025, level: MIDDLE })
  for (const y of [0.1, 0.42]) bent(g, [[0, y], [side * wide, y]], { t: 0.03, level: MIDDLE })
  for (let i = 1; i < 9; i++) {
    const t = i / 9
    bent(g, [[side * wide * t, 0.42], [side * wide * t, top(t) - 0.34]], { t: 0.018, level: NEAR })
  }
  for (const [t, r] of [[0.2, 0.12], [0.5, 0.14], [0.8, 0.14]]) {
    const u = side * wide * t
    bent(g, scroll(u, top(t) - 0.17, r, side > 0 ? 1.2 : -0.2, -side), { level: NEAR })
    bent(g, scroll(u, 0.26, 0.13, side > 0 ? 0 : 1, side), { level: NEAR })
  }
  return g
}
// The narrow leaves of the second door, scrolls from top to bottom.
function lace(w, x, side, { NEAR, MIDDLE }) {
  const g = w.spot(x, 0.06, side * 12),
    wide = 0.47
  for (const [u, h] of [[0, 2.14], [wide, 2.32]]) g.box({ x: side * u, y: 0.03, z: -0.015, w: 0.035, h, d: 0.03, tone: 'iron', faces: 'flrk', level: MIDDLE })
  for (const y of [0.06, 0.44]) bent(g, [[0, y], [side * wide, y]], { t: 0.025, level: MIDDLE })
  for (const t of [0.25, 0.5, 0.75]) bent(g, [[side * wide * t, 0.06], [side * wide * t, 0.44]], { t: 0.016, level: NEAR })
  for (let i = 0; i < 4; i++) {
    const y = 0.68 + i * 0.44
    bent(g, scroll(side * 0.15, y, 0.13, 0.5, 1), { level: NEAR })
    bent(g, scroll(side * 0.33, y + 0.2, 0.13, 1.5, 1), { level: NEAR })
    bent(g, [[side * 0.02, y - 0.2], [side * 0.24, y + 0.1], [side * 0.45, y - 0.12]], { t: 0.015, level: NEAR })
  }
  bent(g, [[0, 2.14], [side * 0.2, 2.26], [side * 0.3, 2.18], [side * wide, 2.33]], { level: MIDDLE })
  g.disc({ x: side * (wide + 0.03), y: 1.28, z: 0.02, r: 0.075, sides: 6, tone: 'iron', upright: true, level: NEAR })
}
// Panels of a railing with crossing curves, as along the kerb.
function railing(s, length, posts, { NEAR, MIDDLE }) {
  const h = 0.92
  for (const [y, t] of [[h - 0.04, 0.045], [h - 0.13, 0.025], [0.12, 0.03]]) s.box({ y, z: -t / 2, w: length, h: t, d: t, tone: 'iron', faces: 'fktb', level: MIDDLE })
  for (let i = 0; i <= posts; i++) s.box({ x: (i / posts - 0.5) * length, z: -0.03, w: 0.06, h: h + 0.05, d: 0.06, tone: 'iron', faces: 'flrkt', level: MIDDLE })
  const n = Math.round(length / 0.17),
    p = length / n
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * p - length / 2
    bent(s, [[u, h - 0.02], [u, 0.7]], { t: 0.018, level: NEAR })
    for (const k of [-1, 1]) if (Math.abs(u + k * p) < length / 2) bent(s, curve(4, (t) => [u + k * p * t * t, 0.7 - 0.56 * t]), { t: 0.018, level: NEAR })
  }
}

// ---- Openings ----
// An opening with a flat arch: a hole, the corners above the arch and its underside.
function arch(w, { x, y = 0.02, width, top, rise, depth = 0.25, face = 0, tone = lower }, { MIDDLE }) {
  w.hole({ x, y, w: width, h: top - y, depth })
  // A door gets a stone threshold.
  const [l, r] = [x - width / 2, x + width / 2]
  if (y < 0.1) w.quad([[l, y + 0.006, face + 0.05], [r, y + 0.006, face + 0.05], [r, y + 0.006, -depth], [l, y + 0.006, -depth]], foot, { kind: 'plaster', level: MIDDLE })
  const line = curve(8, (t) => [l + t * width, top - rise * (2 * t - 1) ** 2])
  for (let i = 1; i < line.length; i++) {
    const [[a, b], [c, d]] = [line[i - 1], line[i]]
    w.quad([[a, b, face], [c, d, face], [c, top + 0.002, face], [a, top + 0.002, face]], tone, { kind: 'plaster' })
    w.quad([[a, b, -depth], [c, d, -depth], [c, d, face], [a, b, face]], tone, { kind: 'plaster', shade: 0.7, level: MIDDLE })
  }
}
// The flat painted border around such an arch, down to the stone foot.
function border(w, { x, width, top, rise, t, from, z = 0.025 }, { MIDDLE }) {
  const inner = (k) => [x + k * width * 0.5, top - rise * k * k, z],
    outer = (k) => [x + k * (width * 0.5 + t), top + t * 0.95 - (rise + 0.08) * k * k, z]
  for (let i = 0; i < 8; i++) {
    const [a, b] = [i / 4 - 1, i / 4 - 0.75]
    w.quad([inner(a), inner(b), outer(b), outer(a)], cream, { level: MIDDLE })
  }
  for (const k of [-1, 1]) {
    const [[u, v], [m, n]] = [inner(k), outer(k)]
    w.quad([[Math.min(u, m), from, z], [Math.max(u, m), from, z], k < 0 ? [u, v, z] : [m, n, z], k < 0 ? [m, n, z] : [u, v, z]], cream, { level: MIDDLE })
  }
}
// Upright and lying bars of a frame: [x, y, width, height]
const bars = (w, z, tone, list, level, kind = 'wood') => {
  for (const [x, y, wide, h] of list) w.sheet(x, y, z, wide, h, tone, level, kind)
}
const handle = (w, x, y, z, { NEAR }) => bent(w, curve(6, (t) => [x - 0.07 * Math.sin(Math.PI * t), y + 0.26 * t]), { t: 0.03, z, tone: 'steel', level: NEAR })

// Upstairs: one pane on top, two leaves below. The two on the left are larger and dark.
function casement(w, { x, y, width, h, frame, face = 0, bar = 0.74, seed = 0 }, { MIDDLE, NEAR }) {
  const depth = 0.2,
    z = 0.03 - depth,
    dark = frame === wood,
    t = dark ? 0.06 : 0.085
  w.hole({ x, y, w: width, h, depth })
  w.glass(x, y, -depth, width, h, { seed, depth: dark ? 13.4 : 3.4 })
  bars(w, z, frame, [[x - (width - t) / 2, y, t, h], [x + (width - t) / 2, y, t, h], [x, y, width, t + 0.02], [x, y + h - t, width, t]], MIDDLE, 'paint')
  bars(w, z + 0.005, frame, [[x, y + h * bar, width, t], [x, y, t * 1.25, h * bar]], MIDDLE, 'paint')
  // Border in two steps, standing on the band below
  const b = 0.21
  for (const [k, thick, d, level] of [[b, b, 0.045, MIDDLE], [b, 0.07, 0.08, NEAR]]) {
    for (const s of [-1, 1]) w.box({ x: x + s * (width / 2 + k - thick / 2), y, z: face, w: thick, h: h + k, d, tone: pale, faces: 'flr', level })
    w.box({ x, y: y + h + k - thick, z: face, w: width + 2 * k - 2 * thick, h: thick, d, tone: pale, faces: 'ftb', level })
  }
}

// Windows upstairs as [x, seed]. The seeds choose curtains and, at night, lit rooms:
// the two on the left are lit in the evening picture, the one on the right is a guess.
const large = [[1.72, 0], [3.84, 6]],
  small = [[6.76, 27], [9.1, 5], [13.68, 10], [15.85, 8], [18.17, 10]],
  middle = 11.36

function front(w, kit) {
  walls(w, kit)
  for (const [x, seed] of large) casement(w, { x, y: 4.08, width: 1.12, h: 2.3, frame: wood, face: out, seed }, kit.levels)
  for (const [x, seed] of small) casement(w, { x, y: 4.1, width: 1, h: 2.2, frame: butter, seed }, kit.levels)
  casement(w, { x: middle, y: 3.14, width: 1, h: 3.16, frame: butter, bar: 0.81, seed: 3 }, kit.levels)
  balcony(w, kit.levels)
  souvenirs(w, kit)
  workshop(w, kit)
  teaHouse(w, kit)
  gata(w, kit)
  plate(w, kit.levels)
  for (const [x, y] of [[6.7, 7.08], [9.5, 7.1], [16.66, 6.95]]) w.aircon({ x, y })
  // Rain pipe with its funnel, first slanting to the corner
  w.limb([18.92, 7.4, 0.14], [18.92, 8.62, 0.33], 0.06, 0.19, { sides: 4, tone: rust, kind: 'metal' })
  w.limb([18.92, 7.42, 0.14], [19.6, 6.76, 0.12], 0.06, 0.06, { sides: 4, tone: rust, kind: 'metal', level: kit.levels.MIDDLE })
  w.pipe({ x: 19.6, from: 0.3, to: 6.8, tone: rust })
  bulbs(w, kit.levels)
}

function walls(w, { levels: { MIDDLE } }) {
  const l = w.length,
    line = 3.3
  for (const [from, to, o, base] of [[0, step, out, 0.28], [step, l, 0, 0.52]]) {
    w.stone({ tone: lower, kind: 'plaster', from, to, out: o, top: line })
    w.stone({ tone: upper, kind: 'plaster', from, to, out: o, bottom: line, top: roof })
    w.plinth({ tone: foot, kind: 'rough', course: 0.52, from, to, out: o + 0.045, top: base })
    // Bands: [lower edge, height, how far out, colour]
    const x = (from + to) / 2,
      wide = to - from
    const band = (y, h, d, tone, level, less = 0) => w.box({ x, y, w: wide - less, h, d: d + o, tone, faces: 'flrtb', level })
    // The lower cornice with its light upper edge, a plain strip, then the upper one.
    // The strip and all above it stand before the edge of the roof, which would show.
    band(8.08, 0.12, 0.1, upper, MIDDLE)
    band(8.2, 0.13, 0.18, upper)
    band(8.33, 0.05, 0.27, pale)
    band(8.38, 0.68, 0.2, upper)
    band(9.06, 0.12, 0.26, upper, MIDDLE)
    band(9.18, 0.11, 0.32, upper)
    band(9.29, 0.09, 0.38, upper)
    band(9.38, roof - 9.38, 0.41, edge)
    band(6.66, 0.1, 0.045, trim, MIDDLE, o ? 0.2 : 0)
    band(3.98, 0.1, 0.06, pale, MIDDLE)
  }
  // Between the floors a thin line, as far as the balcony
  w.box({ x: step / 2, y: line - 0.04, w: step, h: 0.09, d: out + 0.04, tone: pale, faces: 'frtb', level: MIDDLE })
  w.box({ x: (step + 9.8) / 2, y: line - 0.04, w: 9.8 - step, h: 0.09, d: 0.04, tone: trim, faces: 'frtb', level: MIDDLE })
  // A flat strip at the right corner. It also hides the end of a belt of the wall
  // between the houses, which sticks out of this one at 4.5 m.
  for (const [y, top, tone] of [[0.52, line, lower], [line, 8.08, upper]]) w.box({ x: l - 0.24, y, w: 0.48, h: top - y, d: 0.08, tone, kind: 'plaster', faces: 'flr' })
  w.plinth({ tone: foot, kind: 'rough', course: 0.52, from: l - 0.48, out: 0.09, top: 0.52 })
}

function balcony(w, levels) {
  const { MIDDLE, NEAR } = levels,
    [x, wide, y, deep] = [11.38, 3.08, 3.14, 0.95]
  w.box({ x, y: y - 0.16, w: wide, h: 0.16, d: deep, tone: 0xc5ac9f, faces: 'flrtb' })
  w.box({ x, y: y - 0.24, w: wide - 0.16, h: 0.08, d: deep - 0.09, tone: 0xb89e92, faces: 'flrb', level: MIDDLE })
  const sides = [[w.spot(x, deep - 0.06), wide - 0.06], [w.spot(x - wide / 2 + 0.05, deep / 2, 90), deep - 0.1], [w.spot(x + wide / 2 - 0.05, deep / 2, 90), deep - 0.1]]
  for (const [s, l] of sides) {
    s.Y = w.Y + y
    s.box({ y: 1.05, z: -0.025, w: l, h: 0.04, d: 0.05, tone: 'iron', faces: 'fktb' })
    s.box({ y: 0.05, z: -0.015, w: l, h: 0.03, d: 0.03, tone: 'iron', faces: 'fkt', level: MIDDLE })
    const n = Math.round(l / 0.28),
      p = l / n
    for (let i = 0; i <= n; i++) s.box({ x: (i / n - 0.5) * l, z: -0.008, w: 0.018, h: 1.05, d: 0.016, tone: 'iron', faces: 'flrk', level: i % 2 ? NEAR : MIDDLE })
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n - 0.5) * l
      bent(s, [[u, 1.05], [u, 0.66]], { t: 0.016, level: NEAR })
      // Two bars bow apart, meet and bow again above the floor
      for (const k of [-1, 1]) bent(s, [[u, 0.66], [u + k * p * 0.36, 0.56], [u + k * p * 0.3, 0.44], [u + k * p * 0.08, 0.34], [u + k * p * 0.3, 0.24], [u + k * p * 0.26, 0.07]], { t: 0.016, level: NEAR })
    }
  }
  w.box({ x: x + 1.05, y, z: 0.35, w: 0.6, h: 0.55, d: 0.3, tone: 0x8a857c, level: MIDDLE })
}

// The wide arch on the left: wooden glazing, an arched board and two gate leaves.
// A tree hides the left half of the board and the top of the left leaf in the pictures.
// Both mirror the right half (guess).
function souvenirs(w, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    [x, width, top] = [2.64, 2.24, 2.42]
  arch(w, { x, width, top, rise: 0.36, face: out }, kit.levels)
  kit.doors.push({ ...w.at(x, 1), name: 'gift shop' })
  w.glass(x, 0.02, -0.25, width, top, { goods: 'souvenirs', depth: 3.2 })
  const l = x - width / 2,
    z = -0.2
  bars(w, z, wood, [[l + 0.04, 0.02, 0.08, top], [l + 0.65, 0.02, 0.13, top], [l + 1.61, 0.02, 0.15, top], [l + width - 0.04, 0.02, 0.08, top], [x, 0.02, width, 0.16]], MIDDLE)
  bars(w, z + 0.01, wood, [[l + 1.13, 2.02, 0.86, 0.09], [l + 1.13, 0.02, 0.06, 2]], NEAR)
  // Letters along the bow of the board
  const bow = (u, v) => [2.64 + u * (0.78 + v * 0.05), 2.5 + v * 0.42 - 0.17 * u * u, out + 0.1]
  for (let i = 0; i < 6; i++) {
    const [a, b] = [i / 3 - 1, i / 3 - 2 / 3]
    w.quad([bow(a, 0), bow(b, 0), bow(b, 1), bow(a, 1)], 0x2a2220)
    const [p, q] = [bow(a, 1), bow(b, 1)]
    w.quad([p, q, [q[0], q[1], out], [p[0], p[1], out]], 0x2a2220, { level: MIDDLE })
  }
  const text = 'ՀՈՒՇԱՆՎԵՐՆԵՐ'
  for (const [i, letter] of [...text].entries()) {
    const at = (k, v) => { const [a, b, c] = bow(((i + 0.5 + k) / text.length - 0.5) * 1.84, v); return [a, b, c + 0.008] }
    w.words([at(-0.5, 0.2), at(0.5, 0.2), at(0.5, 0.82), at(-0.5, 0.82)], { text: letter, fg: i % 3 ? '#efdcb8' : '#c8543a', w: 0.13, h: 0.26, lit: true, level: MIDDLE })
  }
  gate(w, x - width / 2 - 0.03, -1, kit.levels)
  const g = gate(w, x + width / 2 + 0.03, 1, kit.levels)
  // The round board that hangs on the right leaf
  g.disc({ x: 0.5, y: 1.42, z: 0.035, r: 0.31, sides: 12, tone: 0xd8c79a, upright: true, level: MIDDLE })
  for (const [y, text, fg] of [[1.43, 'ԲԱՐԻ', '#2f6a4a'], [1.24, 'ԳԱԼՈՒՍՏ', '#a33428']]) words(g, 0.5, y, 0.045, 0.52, 0.18, text, { fg, level: NEAR })
  // An old wooden tool on the wall and a candle light at the door
  w.box({ x: 0.3, y: 1.52, z: out, w: 0.26, h: 0.36, d: 0.14, tone: 0x3d2c22, kind: 'wood', level: MIDDLE })
  for (const [u, h] of [[0.22, 0.5], [0.4, 0.44]]) w.box({ x: u, y: 1.52 - h, z: out, w: 0.05, h, d: 0.05, tone: 0x3d2c22, kind: 'wood', faces: 'flrb', level: NEAR })
  w.box({ x: 1.72, z: out + 0.08, w: 0.14, h: 0.24, d: 0.14, tone: 0xffdf9e, kind: 'glow', faces: 'flrt', level: NEAR })
}

// Handmade things: a door between lace-like leaves and a window.
function workshop(w, kit) {
  const { MIDDLE, NEAR } = kit.levels
  const door = { x: 6.9, width: 1.02, top: 2.18, rise: 0.13 }
  arch(w, door, kit.levels)
  border(w, { ...door, t: 0.13, from: 0.52 }, kit.levels)
  kit.doors.push({ ...w.at(door.x, 1), name: 'craft shop' })
  w.glass(door.x, 0.02, -0.25, door.width, door.top, { goods: 'gallery', depth: 3.4 })
  bars(w, -0.21, wood, [[door.x - 0.43, 0.02, 0.16, door.top], [door.x + 0.45, 0.02, 0.12, door.top], [door.x, 1.98, 1.02, 0.2], [door.x, 0.02, 1.02, 0.1]], MIDDLE)
  lace(w, door.x - 0.56, -1, kit.levels)
  lace(w, door.x + 0.56, 1, kit.levels)
  // A large iron key with a ring of leaves, the letters beside it
  bent(w, curve(12, (t) => [6.8 + 0.15 * Math.cos(t * 2 * Math.PI), 2.79 + 0.18 * Math.sin(t * 2 * Math.PI)]), { t: 0.045, z: 0.05, level: MIDDLE })
  bent(w, [[6.72, 2.62], [6.62, 2.52], [7.5, 2.52], [7.62, 2.42]], { t: 0.035, z: 0.05, level: MIDDLE })
  bent(w, [[7.3, 2.52], [7.36, 2.43], [7.48, 2.52]], { t: 0.025, z: 0.05, level: NEAR })
  w.sign({ x: 7.8, y: 2.57, w: 1.6, h: 0.4, text: 'ձեռագործ', style: 'letters', font: 'script', fg: '#efe0c2' })

  const pane = { x: 9.23, y: 0.6, width: 0.94, top: 2.15, rise: 0.12 }
  arch(w, pane, kit.levels)
  border(w, { ...pane, t: 0.22, from: 0.52 }, kit.levels)
  shopWindow(w, pane, 'tableware', wood, kit.levels)
}
function shopWindow(w, { x, y, width, top }, goods, tone, { MIDDLE }) {
  w.glass(x, y, -0.25, width, top - y, { goods, depth: 3 })
  bars(w, -0.21, tone, [[x - width / 2 + 0.03, y, 0.06, top - y], [x + width / 2 - 0.03, y, 0.06, top - y], [x, y, width, 0.08], [x, top - 0.15, width, 0.06]], MIDDLE)
  w.box({ x, y: y - 0.05, z: -0.05, w: width + 0.06, h: 0.05, d: 0.13, tone: cream, level: MIDDLE })
}

function teaHouse(w, kit) {
  const { MIDDLE } = kit.levels
  board(w, 10.43, kit.levels, true)
  board(w, 12.77, kit.levels)
  // The door lies deep in the old wall.
  const door = { x: 11.61, width: 0.97, top: 2.14, rise: 0.1 },
    deep = 0.5,
    brown = 0x3b2119
  arch(w, { ...door, depth: deep }, kit.levels)
  border(w, { ...door, t: 0.22, from: 0.52 }, kit.levels)
  kit.doors.push({ ...w.at(door.x, 1), name: 'tea house' })
  w.glass(door.x, 0.02, -deep, door.width, door.top, { goods: 'cafe', depth: 3.2 })
  bars(w, 0.03 - deep, brown, [[door.x - 0.41, 0.02, 0.15, door.top], [door.x + 0.41, 0.02, 0.15, door.top], [door.x, 0.02, 0.97, 0.78], [door.x, 1.9, 0.97, 0.24]], MIDDLE)
  words(w, door.x, 1.32, 0.05 - deep, 0.62, 0.42, 'TEA HOUSE\nԹԵՅԱՏՈՒՆ', { font: 'serif', fg: '#f0e2c4', lit: true, level: MIDDLE })
  handle(w, 12, 0.92, 0.07 - deep, kit.levels)

  const pane = { x: 13.85, y: 0.62, width: 0.82, top: 2.15, rise: 0.1 }
  arch(w, pane, kit.levels)
  border(w, { ...pane, t: 0.22, from: 0.52 }, kit.levels)
  shopWindow(w, pane, 'sweets', oak, kit.levels)
}
// Chalk boards in wooden frames with a curved top. The first has words and a teapot.
function board(w, x, { MIDDLE, NEAR }, drawn = false) {
  const y = 0.88
  w.box({ x, y, w: 0.64, h: 1.3, d: 0.04, tone: oak, kind: 'wood', faces: 'flrtb', level: MIDDLE })
  const top = curve(6, (t) => [x + (t - 0.5) * 0.5, 2.18 + 0.12 * Math.sin(Math.PI * t)])
  for (let i = 1; i < top.length; i++) w.quad([[top[i - 1][0], 2.17, 0.035], [top[i][0], 2.17, 0.035], [...top[i], 0.035], [...top[i - 1], 0.035]], oak, { kind: 'wood', level: MIDDLE })
  const [low, high] = drawn ? [y + 0.26, y + 1.16] : [y + 0.07, y + 1.2]
  w.sheet(x, low, 0.045, 0.52, high - low, 0x1d1f20, MIDDLE)
  if (!drawn) return
  words(w, x, 1.72, 0.05, 0.48, 0.28, 'համեղ\nթեյ և գաթա', { font: 'script', fg: '#e9e6dc', level: NEAR })
  const china = { tone: 0xe4ded0, z: 0.052, level: NEAR }
  w.disc({ ...china, x: x + 0.03, y: 1.38, r: 0.12, sides: 12, upright: true })
  bent(w, [[x - 0.07, 1.36], [x - 0.15, 1.42], [x - 0.17, 1.5]], { ...china, t: 0.035 })
  bent(w, [[x + 0.12, 1.46], [x + 0.2, 1.44], [x + 0.19, 1.34], [x + 0.12, 1.31]], { ...china, t: 0.02 })
  bent(w, [[x - 0.02, 1.5], [x + 0.08, 1.5]], { ...china, t: 0.05 })
  w.sheet(x + 0.03, 1.53, 0.052, 0.03, 0.05, china.tone, NEAR)
  w.sheet(x, 1.2, 0.052, 0.42, 0.04, china.tone, NEAR)
}

// Two wooden doors on the right and the dark boards with a round loaf of gata.
function gata(w, kit) {
  const { MIDDLE, NEAR } = kit.levels
  const bakery = { x: 16.08, width: 1.22, top: 2.48, rise: 0.2 }
  arch(w, bakery, kit.levels)
  kit.doors.push({ ...w.at(bakery.x, 1), name: 'gata bakery' })
  w.glass(bakery.x, 0.02, -0.25, 1.22, 2.46, { goods: 'bakery', depth: 3.2 })
  const l = bakery.x - 0.61
  bars(w, -0.21, oak, [[l + 0.04, 0.02, 0.08, 2.46], [l + 0.4, 0.02, 0.2, 2.14], [l + 1.15, 0.02, 0.14, 2.46], [bakery.x, 2.1, 1.22, 0.13], [bakery.x, 0.02, 1.22, 0.14]], MIDDLE)
  handle(w, l + 0.6, 1, -0.17, kit.levels)

  const cafe = { x: 18.31, width: 1.3, top: 2.54, rise: 0.13 }
  arch(w, cafe, kit.levels)
  kit.doors.push({ ...w.at(cafe.x, 1), name: 'café' })
  w.glass(cafe.x, 0.9, -0.25, 1.3, 1.64, { goods: 'restaurant', depth: 3.2 })
  w.sheet(cafe.x, 0.02, -0.23, 1.3, 0.92, oak, undefined, 'wood')
  bars(w, -0.21, oak, [[17.71, 0.9, 0.1, 1.64], [18.31, 0.9, 0.24, 1.64], [18.91, 0.9, 0.1, 1.64], [18.31, 2.28, 1.3, 0.26]], MIDDLE)
  w.sheet(18.31, 0.02, -0.2, 0.025, 2.28, 0x3f2415, MIDDLE)
  for (const s of [-1, 1]) w.box({ x: 18.31 + s * 0.33, y: 0.24, z: -0.23, w: 0.4, h: 0.5, d: 0.04, tone: 0xa9683a, kind: 'wood', faces: 'flrt', level: NEAR })
  w.box({ x: 18.22, y: 0.98, z: -0.21, w: 0.03, h: 0.2, d: 0.05, tone: 'brass', kind: 'metal', level: NEAR })
  for (const x of [15.1, 17.28]) loaf(w, x, kit.levels)
}
function loaf(w, x, { MIDDLE, NEAR }) {
  const dark = 0x2b1c1a
  w.box({ x, y: 0.82, w: 0.46, h: 1.36, d: 0.03, tone: dark, faces: 'flrt', level: MIDDLE })
  for (const k of [-1, 0, 1]) w.quad([[x + k * 0.15, 0.7, 0.03], [x + k * 0.15 + 0.075, 0.83, 0.03], [x + k * 0.15, 0.83, 0.03], [x + k * 0.15 - 0.075, 0.83, 0.03]], 0x6b3a2c, { level: MIDDLE })
  // Carved rings, with short petals between them
  for (const [i, [r, tone]] of [[0.31, 0x7c4632], [0.27, 0x55291e], [0.24, 0x96593f], [0.14, 0x55291e], [0.11, 0x8a5138], [0.04, 0x55291e]].entries()) w.disc({ x, y: 1.55, z: 0.05 + i * 0.003, r, sides: 12, tone, upright: true, level: i ? NEAR : MIDDLE })
  for (let i = 0; i < 16; i++) {
    const [c, s] = [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8)]
    bent(w, [[x + 0.15 * c, 1.55 + 0.15 * s], [x + 0.225 * c, 1.55 + 0.225 * s]], { t: 0.03, z: 0.061, tone: 0x6d3a29, level: NEAR })
  }
  const line = (y, h, wide, text) => words(w, x, y, 0.036, wide, h, text, { fg: '#f3e6cc', lit: true, level: MIDDLE })
  line(2.07, 0.09, 0.42, 'Աբովյան 12')
  line(1.89, 0.17, 0.4, 'ԳԱԹԱ')
  line(1.04, 0.16, 0.4, 'GATA')
}

// The dark round plate with the street and the number, beside the step in the wall.
function plate(w, { MIDDLE, NEAR }) {
  // It hangs over the band below the windows.
  const x = 5.2,
    z = out + 0.07
  w.disc({ x, y: 4.03, z, r: 0.36, sides: 16, tone: 0x35181a, upright: true, level: MIDDLE })
  for (const [y, h, wide, text, fg, bg] of [
    [4.24, 0.09, 0.42, 'ԱԲՈՎՅԱՆ'],
    [4.135, 0.1, 0.2, '12'],
    [3.94, 0.18, 0.6, 'Աբովյան', '#35181a', 'white'],
    [3.77, 0.11, 0.36, 'փողոց'],
  ]) words(w, x, y, z + 0.01, wide, h, text, { fg: fg ?? '#efe6d6', bg, level: NEAR })
}

// Strings of light bulbs over the right two thirds: [from, to, sag, bulbs]
const strings = [
  [[7.3, 3.55, 0.1], [9.85, 3.4, 0.9], 0.1, 8],
  [[12.95, 3.62, 0.9], [19.6, 3.95, 0.16], 0.2, 17],
  [[12.95, 3.4, 0.9], [19.6, 3.65, 0.16], 0.28, 19],
]
function bulbs(w, { MIDDLE, NEAR }) {
  const at = ([a, b, sag], t) => a.map((v, i) => v + (b[i] - v) * t - (i === 1 ? 4 * sag * t * (1 - t) : 0))
  for (const s of strings) {
    const n = s[3]
    for (let i = 0; i < 7; i++) w.limb(at(s, i / 7), at(s, (i + 1) / 7), 0.009, 0.009, { sides: 3, tone: 'iron', kind: 'paint', level: MIDDLE })
    for (let i = 0; i < n; i++) {
      const [x, y, z] = at(s, (i + 0.5) / n)
      w.sheet(x, y - 0.12, z, 0.018, 0.12, 'iron', NEAR)
      const glass = { x, z, h: 0.055, sides: 5, tone: 0xffcf74, kind: 'glow' }
      w.post({ ...glass, y: y - 0.225, r: 0.018, top: 0.05, level: MIDDLE })
      w.post({ ...glass, y: y - 0.17, r: 0.05, top: 0.015, level: NEAR })
    }
  }
}

// Black cables hang from the lantern to both ends of the house.
function cables(w, { MIDDLE }) {
  const post = [5.25, 6, 2.45]
  for (const [end, sag] of [[[0.1, 6.9, 0.15], 0.15], [[19.7, 4.6, 0.12], 0.3]]) {
    const at = (t) => post.map((v, i) => v + (end[i] - v) * t - (i === 1 ? 4 * sag * t * (1 - t) : 0))
    for (let i = 0; i < 8; i++) w.limb(at(i / 8), at((i + 1) / 8), 0.013, 0.013, { sides: 3, tone: 'iron', kind: 'paint', level: MIDDLE })
  }
}

// ---- Along the kerb ----
function pavement(w, kit) {
  const { levels } = kit
  for (const q of trees) tree(w, q, levels)
  w.lantern({ x: 5.25, z: 2.45, turn: 18, style: 'wheel', lamps: [0, 6, 9] })
  cables(w, levels)
  w.bin({ x: 6.9, z: 2.45, tone: 0x33251f })
  const [from, to, z, back] = [10.45, 17.8, 2.62, 0.62],
    middle = (from + to) / 2
  railing(w.spot(middle, z), to - from, 4, levels)
  w.solid({ x: middle, z, w: to - from, d: 0.1, h: 1, name: 'railing' })
  for (const x of [from, to]) {
    railing(w.spot(x, z - back / 2, 90), back, 1, levels)
    w.solid({ x, z: z - back / 2, w: 0.1, d: back, h: 1, name: 'railing' })
  }
  w.bin({ x: 15.1, z: 0.36 })
  // Past the end of the house, so that the pipe and the last door stay in sight.
  w.advert({ x: 20.5, z: 2.3, text: 'ԵՐԵՎԱՆ', small: 'իմ քաղաք' })
}

// The three trees as in the pictures: thin and open, two of them lean to the left.
// Everything is measured from the foot of the trunk: limbs as [radius below, radius
// above, points on the way], leaves as [x, y, z, radius].
const trees = [
  {
    x: 0.7,
    z: 2.3,
    tones: [0x3f5429, 0x55703a, 0x6b8447],
    limbs: [
      [0.1, 0.065, [[0, -0.1], [0.03, 1], [0, 1.9]]],
      [0.06, 0.02, [[0, 1.85], [-0.35, 2.7], [-0.55, 3.9], [-0.25, 5], [0.3, 5.7]]],
      [0.06, 0.02, [[0, 1.85], [0.45, 2.8], [0.8, 3.9], [1, 5.3]]],
      [0.045, 0.015, [[0.12, 2.1], [0.9, 2.9], [1.9, 3.4], [2.6, 3.6]]],
    ],
    leaves: [[-0.6, 3.4, 0.2, 0.7], [-0.35, 4.7, -0.2, 0.8], [0.4, 5.7, 0, 0.75], [1.1, 5, 0.2, 0.8], [0.5, 3.9, 0.3, 0.75], [1.6, 4, -0.1, 0.65], [2.5, 3.75, 0.1, 0.5]],
  },
  {
    x: 9.8,
    z: 2.3,
    tones: [0x66722f, 0x7f8a3e, 0x98a04a],
    limbs: [
      [0.1, 0.07, [[0, -0.1], [-0.06, 0.6], [-0.3, 1.2], [-0.7, 1.75]]],
      [0.06, 0.02, [[-0.68, 1.72], [-1.4, 2.4], [-2.2, 3], [-3, 3.8]]],
      [0.05, 0.02, [[-1, 2.02], [-1.5, 2.9], [-1.9, 4], [-1.9, 5]]],
      [0.05, 0.015, [[-0.3, 1.2], [-0.35, 2.1], [0, 2.9], [0.4, 3.6]]],
      [0.035, 0.015, [[-0.33, 2], [-0.7, 3.1], [-0.6, 4.3]]],
    ],
    leaves: [[-3, 3.8, 0, 0.55], [-2.3, 3.5, 0.3, 0.45], [-2, 4.3, 0, 0.55], [-1.8, 5.1, 0.1, 0.5], [-1.2, 3.7, -0.2, 0.45], [-0.6, 4.4, 0.1, 0.55], [0.4, 3.7, 0.1, 0.5]],
  },
  {
    x: 13.9,
    z: 2.05,
    tones: [0x4a5e2e, 0x63793f, 0x7b8f4c],
    limbs: [
      [0.25, 0.15, [[0, -0.1], [0.02, 1.7], [-0.12, 3.2], [-0.75, 4.6], [-1.75, 6.1]]],
      [0.12, 0.03, [[-1.72, 6.05], [-2.4, 6.9], [-3.2, 7.8], [-4.4, 9.2]]],
      [0.06, 0.02, [[-2.9, 7.45], [-3.2, 8.8], [-3, 10.4]]],
      [0.05, 0.02, [[-3.3, 7.9], [-4.4, 8.2], [-5.3, 8.7]]],
      [0.11, 0.03, [[-1.72, 6.05], [-1.6, 7.3], [-1.85, 8.6], [-1.4, 10.2]]],
      [0.05, 0.02, [[-1.68, 7.8], [-0.9, 8.9], [-0.1, 9.6]]],
    ],
    leaves: [[-4.6, 9.3, 0.1, 1], [-5.4, 8.8, 0.2, 0.75], [-3.7, 8.6, 0.3, 0.8], [-3.1, 10.5, 0, 1.1], [-2, 9.3, 0.2, 0.85], [-1.3, 10.6, 0, 1.1], [0, 9.8, 0.1, 0.95], [-0.9, 9.1, 0.5, 0.75]],
  },
]
function tree(w, { x, z, tones, limbs, leaves }, levels) {
  const s = w.spot(x, z)
  s.solid({ w: 0.36, d: 0.36, h: 2.5, name: 'tree' })
  s.quad([[-0.6, 0.014, 0.5], [0.6, 0.014, 0.5], [0.6, 0.014, -0.6], [-0.6, 0.014, -0.6]], 0x4d3e2f, { kind: 'plaster', level: levels.MIDDLE })
  // From far away the trunk is enough.
  for (const [i, [r, top, path]] of limbs.entries()) tube(s, smooth(path), r, top, i ? levels.MIDDLE : levels.ALWAYS)
  for (const q of leaves) tuft(s, q, tones, levels)
}
// More points on the way, so that a trunk bends without edges.
function smooth(path, n = 3) {
  return path.flatMap((b, i) => {
    if (!i) return [b]
    const a = path[i - 1],
      [o, c] = [path[i - 2] ?? a, path[i + 1] ?? b]
    return Array.from({ length: n }, (_, j) => {
      const t = (j + 1) / n
      return a.map((v, k) => v + 0.5 * t * (b[k] - o[k] + t * (2 * o[k] - 5 * v + 4 * b[k] - c[k] + t * (3 * (v - b[k]) + c[k] - o[k]))))
    })
  })
}
// A bent limb in one piece: two pieces that meet share their ring.
function tube(s, path, r, top, level, sides = 7) {
  const rings = path.map(([x, y], i) => {
    const [a, b] = [path[i - 1] ?? path[i], path[i + 1] ?? path[i]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      thick = r + ((top - r) * i) / (path.length - 1)
    return Array.from({ length: sides + 1 }, (_, k) => {
      const u = (Math.sin((k * 2 * Math.PI) / sides) * thick) / l
      return [x + u * (b[1] - a[1]), y - u * (b[0] - a[0]), Math.cos((k * 2 * Math.PI) / sides) * thick]
    })
  })
  for (let i = 1; i < rings.length; i++)
    for (let k = 0; k < sides; k++) {
      const [u, v, y, t] = [k * 0.1, k * 0.1 + 0.1, path[i - 1][1], path[i][1]]
      s.quad([rings[i - 1][k], rings[i - 1][k + 1], rings[i][k + 1], rings[i][k]], 0x40342c, { kind: 'bark', level, uv: [[u, y], [v, y], [v, t], [u, t]] })
    }
}
// Loose leaves around the end of a limb, darker below: many small pictures close by,
// a few large ones far away.
function tuft(s, [x, y, z, r], tones, { NEAR, CAST, FAR }) {
  for (const [n, size, level] of [[13, 0.42, NEAR], [8, 0.5, CAST], [5, 0.8, FAR]])
    for (let i = 0; i < n; i++) {
      const k = (j) => noise(x * 7 + y * 3 + level * 19 + i * 5.3 + j),
        v = 1 - (2 * i + 1) / n,
        flat = Math.sqrt(1 - v * v),
        m = r * (0.55 + 0.4 * k(1)),
        [a, turn, tilt, wide] = [i * 2.4 + k(2), k(3) * 6.3, (k(4) - 0.5) * 2.2, size * r * (0.8 + 0.4 * k(5))]
      const c = [x + Math.cos(a) * flat * m, y + v * m * 0.8, z + Math.sin(a) * flat * m]
      const p = (g, h) => [c[0] + (Math.cos(turn) * g - Math.sin(turn) * Math.sin(tilt) * h) * wide, c[1] + Math.cos(tilt) * h * wide, c[2] + (Math.sin(turn) * g + Math.cos(turn) * Math.sin(tilt) * h) * wide]
      s.leaves([p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], tones[v > 0.3 ? 2 : v > -0.4 ? 1 : 0], 10 + (i % 2), level, undefined, [x, y - r, z])
    }
}
