// Tumanyan Street 21/1: a low house of nearly black tuff with red awnings, small
// places to eat on the ground floor and the pale metal sign of Tufenkian upstairs.
//
// Measured in "Tumanyan Street 21-1 - 2021-12-03.jpg" (Wikimedia Commons), taken from
// the other side of the street. x runs from the left corner. Heights are above the
// pavement at the wall. There the pavement falls by 0.4 m to the kerb, here it is flat,
// so what stands in front of the house begins 0.2 to 0.4 m higher than in the picture.
//
// Names: Mr. Gyros and Tumanyan Khinkali can be read in the picture and are on the map
// data of December 2026 for this house, Mer Taghe too. Tufenkian is the old sign on the
// wall, only the picture shows it. The tavern on the right had a name in 2021 that no
// newer source confirms, so its signs only say what it is.
import { noise } from '../kit.js'

const house = 168367661
const firm = 'TUFENKIAN'

export const takes = [[house, 2]]
// The old trees, benches and lamps before the house. The picture has a post with wires
// further left, but no street lamp here.
export const clear = [{ from: [-5891.7, 3204.9], to: [-5914.2, 3183.3], width: 8.2 }]
export const places = [
  { name: 'front', wall: [house, 2] },
  { name: 'terraces', wall: [house, 2] },
  { name: 'kerb', wall: [house, 2] },
]

export function build(at, { name }, kit) {
  if (name === 'front') front(at, kit)
  else if (name === 'terraces') terraces(at, kit)
  else kerb(at, kit)
}

const tuff = 0x3f3a39 // the dark stone, painted nearly black on the ground floor
const upper = 0x5a534f // the same stone upstairs, a little paler with dust
const ledge = 0x4a4442 // mouldings
const groove = 0x1f1c1c
const brown = 0x43261f // window frames
const planks = 0x4b3629 // wooden boxes of the balconies
const sheetRoof = 0x553a33 // red-brown roof metal
const pane = 0x51464a // glass that is dark in the picture
const cloth = 0xc4553f // awnings
const crimson = 0x8f3540 // the small awnings of Mr. Gyros
const canvas = 0x8c2f36 // the walls of the first terrace
const maroon = 0x4b322e // steps and posts of polished stone
const grid = 0xd9d5cc
const bulb = 0xffe9bd

// The house stands forward by a hand's breadth at both ends.
const left = 6.4,
  right = 21.45,
  out = 0.15
// Heights of the front: edges of the belt, upper windows, cornice
const belt = [4.68, 5.22],
  sill = 6.09,
  floor = 5.56,
  bar = 7.65,
  head = 8.42,
  roof = 9.62,
  eaves = [0.2, 9.98, 10.5] // step in the roof metal: distance from the wall, from, to
const wide = 1.35 // every window and balcony door upstairs

// ---- Small tools ----
const curve = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n))
// A bent bar: flat pieces from point to point, in the plane of the wall.
function bent(w, points, { t = 0.02, z = 0, tone = 'iron', level } = {}) {
  for (let i = 1; i < points.length; i++) {
    const [[a, b], [c, d]] = [points[i - 1], points[i]],
      l = Math.hypot(c - a, d - b) || 1,
      [u, v] = [((d - b) / l) * (t / 2), ((a - c) / l) * (t / 2)]
    w.quad([[a + u, b + v, z], [c + u, d + v, z], [c - u, d - v, z], [a - u, b - v, z]], tone, { level })
  }
}
// Words in the plane of the wall. x is their middle, y their lower edge.
const words = (w, x, y, z, width, h, text, more) => w.words([[x - width / 2, y, z], [x + width / 2, y, z], [x + width / 2, y + h, z], [x - width / 2, y + h, z]], { text, w: width, h, ...more })
// Points of light on a string along a straight line.
function bulbs(w, [x, y, z], [a, b, c], step, { NEAR }) {
  const n = Math.round(Math.hypot(a - x, b - y, c - z) / step)
  for (let i = 0; i <= n; i++) w.sheet(x + ((a - x) * i) / n, y + ((b - y) * i) / n, z + ((c - z) * i) / n, 0.028, 0.028, bulb, NEAR, 'glow')
}
// Cloth over a frame. line: [distance from the wall, height] from the wall outwards.
// It hangs down to "low" and ends in scallops.
function awning(w, { l, r, line, low, tone, scallops = 0, ribs = 0 }, { MIDDLE, NEAR }) {
  const o = { kind: 'cloth' },
    [front, fold] = line.at(-1)
  for (let i = 1; i < line.length; i++) {
    const [[a, v], [b, t]] = [line[i - 1], line[i]]
    w.quad([[l, t, b], [r, t, b], [r, v, a], [l, v, a]], tone, { ...o, shade: 0.93 })
    for (const u of [l, r]) w.quad([[u, fold, a], [u, fold, b], [u, t, b], [u, v, a]], tone, o)
    for (let k = 1; k < ribs; k++) {
      const u = l + (k * (r - l)) / ribs
      w.quad([[u - 0.02, t + 0.016, b + 0.012], [u + 0.02, t + 0.016, b + 0.012], [u + 0.02, v + 0.016, a + 0.012], [u - 0.02, v + 0.016, a + 0.012]], 0x74302f, { level: NEAR })
    }
  }
  w.quad([[l, low, front], [r, low, front], [r, fold, front], [l, fold, front]], tone, o)
  for (const u of [l, r]) w.quad([[u, low, line[0][0]], [u, low, front], [u, fold, front], [u, fold, line[0][0]]], tone, o)
  const p = (r - l) / (scallops || 1)
  for (let i = 0; i < scallops; i++) w.quad([[l + (i + 0.24) * p, low - 0.09, front], [l + (i + 0.76) * p, low - 0.09, front], [l + (i + 1) * p, low, front], [l + i * p, low, front]], tone, { ...o, level: MIDDLE })
}
// Leaves in loose bunches around a point: ivy and plants in boxes
function bunch(s, [x, y, z], r, n, tones, level, size = 0.45) {
  for (let i = 0; i < n; i++) {
    const k = (j) => noise(x * 7.1 + y * 3.3 + z * 5.7 + level * 13 + i * 5.3 + j),
      a = i * 2.4 + k(1),
      m = r * Math.sqrt(k(2)),
      turn = k(3) * 6.3,
      q = size * (0.75 + 0.5 * k(4)),
      [c, e] = [Math.cos(turn) * q, Math.sin(turn) * q],
      [u, v, t] = [x + Math.cos(a) * m, y + (k(5) - 0.5) * 1.6 * r - q, z + Math.sin(a) * m],
      [f, g] = [(k(6) - 0.5) * q, (k(7) - 0.5) * q]
    s.leaves([[u - c, v, t - e], [u + c, v, t + e], [u + c + f, v + 2 * q, t + e + g], [u - c + f, v + 2 * q, t - e + g]], tones[i % tones.length], 4 + (i % 2), level)
  }
}
// A shoot with its leaves: a strip of the picture of twigs, narrow at its foot. The whole
// picture is 0.8 m wide, so that a leaf is about 7 cm long.
function shoot(s, from, to, width, tone, level) {
  const [a, b, c] = to.map((v, i) => v - from[i]),
    turn = noise(to[0] * 5.1 + to[1] * 3.7 + to[2]) * 6.3,
    // Across the shoot, turned any way around it
    [u, v, t] = [Math.cos(turn) * b, Math.sin(turn) * c - Math.cos(turn) * a, -Math.sin(turn) * b],
    l = Math.hypot(u, v, t) || 1,
    p = (q, k) => q.map((e, i) => e + ([u, v, t][i] / l) * width * k),
    part = Math.min(1, width / 0.8),
    cut = (1 - part) * noise(to[0] * 9.7 + to[1])
  s.leaves([p(from, -0.15), p(from, 0.15), p(to, 0.5), p(to, -0.5)], tone, 'twigs', level, [[cut, 0], [cut + part, 0], [cut + part, 1], [cut, 1]])
}

// ---- The house ----
function front(w, kit) {
  walls(w, kit.levels)
  corners(w, kit.levels)
  upstairs(w, kit.levels)
  company(w, kit.levels)
  gyros(w, kit)
  below(w, kit)
  // [x, height above the roof edge]: a pipe at the left corner, a flat one at the sign
  w.post({ x: 0.45, y: 9.9, z: -0.25, r: 0.13, h: 1.3, sides: 8, tone: 0x8a8d8d, kind: 'metal' })
  w.post({ x: 0.45, y: 11.1, z: -0.25, r: 0.17, h: 0.16, sides: 8, tone: 0x9a9d9c, kind: 'metal' })
  w.box({ x: 12.75, y: 9.9, z: -0.5, w: 0.32, h: 1.5, d: 0.3, tone: 0x6d6f66, faces: 'flrtk', kind: 'metal' })
  for (const x of [2.72, 17.08, 24.13]) dormer(w, x, kit.levels)
  // A cable sags from the pipe across the first bay.
  const sag = curve(8, (t) => [0.5 + 5.7 * t, 10.3 - 0.45 * t - 3.6 * t * (1 - t), 0.75])
  for (let i = 1; i < sag.length; i++) w.limb(sag[i - 1], sag[i], 0.014, 0.014, { sides: 3, tone: 0x6b5a4a, kind: 'paint', level: kit.levels.MIDDLE })
}

// Belt and cornice: [lower edge, height, how far out, colour, only from close by?]
const bands = [
  [belt[0], 0.07, 0.07, ledge, true],
  [belt[0] + 0.07, 0.09, 0.14, ledge],
  [belt[0] + 0.16, 0.26, 0.05, tuff, true],
  [belt[1] - 0.12, 0.12, 0.12, ledge],
  [9.08, 0.07, 0.05, ledge, true],
  [9.18, 0.1, 0.14, ledge],
  [9.28, 0.09, 0.27, ledge, true],
  [9.37, 0.19, 0.42, ledge],
  [9.56, roof - 9.56, 0.47, sheetRoof],
]
function walls(w, { MIDDLE, NEAR }) {
  const l = w.length,
    // Further on the left, over the cornice of the old side wall
    start = -0.42,
    [step, y, t] = eaves
  for (const [from, to, o] of [[0, left, out], [left, right, 0], [right, l, out]]) {
    w.stone({ tone: tuff, course: 0.36, from, to, out: o, top: belt[0] })
    w.stone({ tone: upper, course: 0.46, from, to, out: o, bottom: belt[0] })
    const a = from || start,
      less = o ? 0 : 0.01,
      z = 0.47 + o
    for (const [y, h, d, tone, near] of bands) w.box({ x: (a + to) / 2, y, w: to - a - less, h, d: d + o, tone, faces: 'flrtb', level: near ? MIDDLE : undefined })
    // The roof metal comes down to the cornice.
    w.quad([[a, roof, z], [to, roof, z], [to, y, step], [a, y, step]], sheetRoof, { kind: 'metal' })
    for (const u of [a, to]) w.quad([[u, roof, step], [u, roof, z], [u, y, step], [u, y, step]], sheetRoof, { kind: 'metal' })
    for (let u = from + 0.55; u < to - 0.2; u += 0.62) w.quad([[u - 0.012, roof + 0.02, z + 0.01], [u + 0.012, roof + 0.02, z + 0.01], [u + 0.012, y + 0.02, step + 0.01], [u - 0.012, y + 0.02, step + 0.01]], 0x43251f, { level: NEAR })
  }
  // A step in it and the sheet behind hide the gutter of the old roof.
  w.quad([[start, y, step], [l, y, step], [l, t, step], [start, t, step]], sheetRoof, { kind: 'metal' })
  w.quad([[start, t, step], [l, t, step], [l, t + 0.45, -1], [start, t + 0.45, -1]], sheetRoof, { kind: 'metal' })
  for (const u of [start, l]) w.quad([[u, roof, -1], [u, roof, step], [u, t, step], [u, t + 0.45, -1]], sheetRoof, { kind: 'metal' })
}
// Corner pillars of flat blocks, grooves of the ground floor, rain pipes
function corners(w, { MIDDLE, NEAR }) {
  const l = w.length
  // The corners go a little further than the wall, so that the pillars and belts of the
  // old walls around the corner do not look out beside the new front.
  const reach = 0.36
  for (const [y, top, tone] of [[-0.3, belt[0], tuff], [belt[0], roof, upper]]) {
    w.box({ x: -0.38, y, z: -0.4, w: 0.76, h: top - y, d: 0.84, tone, kind: 'ashlar', course: 0.46, faces: 'flr' })
    w.box({ x: l + reach / 2, y, z: -0.62, w: reach, h: top - y, d: 0.62 + out, tone, kind: 'ashlar', course: 0.36, faces: 'frk' })
  }
  // The capital of the old pillar on the left and the foot of the one on the right
  w.box({ x: -0.46, y: 3.18, z: 0.42, w: 0.6, h: 0.42, d: 0.15, tone: tuff, kind: 'ashlar', course: 0.42, faces: 'flrtb' })
  w.box({ x: l + 0.26, y: -0.3, z: -0.62, w: 0.44, h: 1.08, d: 0.67 + out, tone: tuff, kind: 'ashlar', course: 0.4, faces: 'flrkt' })
  for (const [y, h, d, tone] of bands) if (d > 0.1) w.box({ x: l + (reach + d) / 2, y, z: -0.62 - d, w: reach + d, h, d: 0.62 + 2 * d + out, tone, faces: 'frktb' })
  // The roof metal goes around the corner.
  const [step, , t] = eaves,
    far = l + reach + 0.47
  w.quad([[l, roof, 0.47 + out], [far, roof, 0.47 + out], [l, t, step], [l, t, step]], sheetRoof, { kind: 'metal' })
  w.quad([[far, roof, 0.47 + out], [far, roof, -1.09], [l, t, -1.09], [l, t, step]], sheetRoof, { kind: 'metal' })
  for (const x of [0.52, l - 0.52]) {
    w.box({ x, y: belt[1], z: out, w: 0.76, h: 9.08 - belt[1], d: 0.06, tone: upper, kind: 'ashlar', course: 0.35, faces: 'flr' })
    for (let y = belt[1] + 0.35; y < 9; y += 0.35) w.sheet(x, y, out + 0.075, 0.76, 0.025, groove, MIDDLE)
  }
  // [from, to] between the openings, for each part of the wall
  const spans = [[0, 1.8, out], [3.15, 4.4, out], [5.75, left, out], [left, 6.95, 0], [8.4, 9.6, 0], [11, 13.55, 0], [14.75, 16.45, 0], [17.95, 19.45, 0], [20.95, right, 0], [right, 22.3, out]]
  for (const [from, to, z] of spans) for (let y = 0.86; y < belt[0] - 0.1; y += 0.37) if (from < 6 || y > 2.5) w.sheet((from + to) / 2, y, z + 0.015, to - from, 0.022, groove, from < 6 ? MIDDLE : NEAR)
  for (const x of [left + 0.08, right - 0.08]) {
    w.box({ x, y: 0.2, z: 0.03, w: 0.12, h: 9, d: 0.13, tone: 0x4e3a34, kind: 'metal', faces: 'flr' })
    w.box({ x, y: 9.02, z: 0.03, w: 0.24, h: 0.2, d: 0.2, tone: 0x4e3a34, kind: 'metal', level: MIDDLE })
  }
}

// One wide pane on top, two leaves below. "dark": nothing to see behind the leaves.
function casement(w, { x, y, face = 0, seed, dark }, { MIDDLE, NEAR }) {
  const depth = 0.2,
    z = 0.03 - depth,
    h = head - y,
    from = dark ? bar : y
  w.hole({ x, y, w: wide, h, depth })
  w.glass(x, from, -depth, wide, head - from, { seed, depth: 13.4 })
  if (dark) w.sheet(x, y, -depth, wide, bar - y, pane, undefined, 'metal')
  for (const s of [-1, 1]) w.sheet(x + s * (wide / 2 - 0.055), y, z, 0.11, h, brown, MIDDLE)
  for (const [v, t] of [[y, 0.12], [bar - 0.06, 0.12], [head - 0.07, 0.07]]) w.sheet(x, v, z, wide, t, brown, MIDDLE)
  w.sheet(x, y, z + 0.005, 0.17, bar - y, brown, MIDDLE)
  // Three wedges of a flat arch above
  for (const s of [-1, 1]) w.quad([[x + s * 0.16 - 0.012, head, face + 0.014], [x + s * 0.16 + 0.012, head, face + 0.014], [x + s * 0.24 + 0.012, head + 0.42, face + 0.014], [x + s * 0.24 - 0.012, head + 0.42, face + 0.014]], groove, { level: NEAR })
  if (y < 6) return
  w.box({ x, y: y - 0.1, z: face - 0.03, w: wide + 0.1, h: 0.1, d: 0.13, tone: ledge, level: MIDDLE })
  w.box({ x, y: belt[1], z: face, w: wide, h: y - 0.1 - belt[1], d: 0.03, tone: upper, kind: 'plaster', faces: 'flr', level: MIDDLE })
}
// Low railings with a row of rings under the rail
function railing(w, { x, y, width, deep, h = 0.68, face = 0, buds = false }, levels) {
  const { MIDDLE, NEAR } = levels,
    d = deep - 0.05
  for (const [s, l] of [[w.spot(x, face + d), width - 0.08], [w.spot(x - width / 2 + 0.05, face + d / 2 + 0.03, 90), d - 0.06], [w.spot(x + width / 2 - 0.05, face + d / 2 + 0.03, 90), d - 0.06]]) {
    s.Y = w.Y + y
    s.box({ y: h - 0.04, z: -0.02, w: l, h: 0.04, d: 0.04, tone: 'iron', faces: 'fktb' })
    for (const v of [0.06, h - 0.2]) s.box({ y: v, z: -0.01, w: l, h: 0.022, d: 0.02, tone: 'iron', faces: 'fkt', level: MIDDLE })
    const n = Math.round(l / 0.15)
    for (let i = 0; i <= n; i++) s.box({ x: (i / n - 0.5) * l, z: -0.008, w: 0.018, h: h - 0.03, d: 0.016, tone: 'iron', faces: 'flrk', level: i % 2 ? NEAR : MIDDLE })
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n - 0.5) * l
      bent(s, curve(6, (t) => [u + 0.05 * Math.cos(t * 6.283), h - 0.12 + 0.05 * Math.sin(t * 6.283)]), { t: 0.014, level: NEAR })
      if (buds && i % 2) s.disc({ x: u, y: h + 0.02, r: 0.04, z: 0.036, sides: 6, tone: 0xd9c3bb, upright: true, level: NEAR })
    }
  }
}
function balcony(w, { x, width, face = 0, box = false }, levels) {
  const deep = 0.95 + face,
    { MIDDLE } = levels
  if (box) {
    // Boarded sides of old wood under the railing
    w.box({ x, y: 5.02, w: width, h: 0.36, d: deep, tone: planks, kind: 'wood', faces: 'flrtb' })
    w.box({ x, y: 5.32, w: width + 0.08, h: 0.06, d: deep + 0.04, tone: 0x5d4636, kind: 'wood', faces: 'flrtb', level: MIDDLE })
    railing(w, { x, y: 5.38, width, deep: 0.95, face, h: 0.78, buds: true }, levels)
  } else {
    w.box({ x, y: 5.36, w: width, h: 0.2, d: deep - 0.05, tone: ledge, kind: 'plaster', faces: 'flrt' })
    w.box({ x, y: 5.12, w: width + 0.14, h: 0.24, d: deep + 0.05, tone: tuff, kind: 'plaster', faces: 'flrtb' })
    w.box({ x, y: 5.08, w: width + 0.16, h: 0.04, d: deep + 0.07, tone: 0x3f2d28, faces: 'flrb', level: MIDDLE })
    railing(w, { x, y: floor, width, deep: 0.9, face }, levels)
  }
}
function upstairs(w, levels) {
  const { NEAR } = levels
  // [x, balcony door?, seed, dark?]. The seeds give rooms without curtains, those that are
  // not dark are lit at night. The window at 7.65 stands behind the tree in the picture, the
  // last door behind an awning and leaves: it follows the one at 17.7 (guess).
  for (const [x, door, seed, dark] of [[2.44, 1, 2, 1], [5.03, 0, 19, 1], [7.65, 0, 1], [10.3, 1, 16], [17.7, 1, 21], [20.2, 0, 4, 1], [22.86, 0, 5, 1], [25.7, 1, 13]])
    casement(w, { x, y: door ? (x > 17 ? 5.38 : floor) : sill, face: x < left || x > right ? out : 0, seed, dark }, levels)
  balcony(w, { x: 2.36, width: 2.45, face: out }, levels)
  balcony(w, { x: 10.3, width: 2.5 }, levels)
  balcony(w, { x: 17.7, width: 3.1, box: true }, levels)
  balcony(w, { x: 25.65, width: 3.1, face: out, box: true }, levels)
  for (const [l, r, o] of [[16.1, 19.45, 0], [23.75, 27.6, out]]) awning(w, { l, r, line: [[0.05 + o, 8.9], [0.75 + o, 8.42], [1.15 + o, 7.95]], low: 7.78, tone: cloth, scallops: 16 }, levels)
  bunch(w, [18.3, 5.75, 0.75], 0.25, 5, [0x6d7f3a, 0x84934a], NEAR, 0.24)
  bunch(w, [18.8, 5.75, 0.75], 0.25, 4, [0x6d7f3a, 0x84934a], NEAR, 0.24)
  w.aircon({ x: 8.76, y: 7.42 })
}
// Two sheets of pale metal, dark slats between them and the bar with the name.
function company(w, levels) {
  const { MIDDLE, NEAR } = levels,
    [lo, hi] = [5.24, 9.08],
    pale = 0xb9b5ad
  for (const [l, r] of [[12.47, 13.46], [14.74, 15.64]]) {
    w.box({ x: (l + r) / 2, y: lo, w: r - l, h: hi - lo, d: 0.09, tone: pale, kind: 'metal', faces: 'flrt' })
    for (const u of [l + 0.07, r - 0.07]) for (const v of [lo + 0.08, hi - 0.08]) w.disc({ x: u, y: v, z: 0.105, r: 0.018, sides: 4, tone: 0x55524e, upright: true, level: NEAR })
  }
  w.box({ x: 14.1, y: lo, w: 1.28, h: hi - lo, d: 0.03, tone: 0x1d1a1a, faces: 'flr' })
  w.box({ x: 14.1, y: lo, w: 1.14, h: hi - lo, d: 0.07, tone: pale, kind: 'metal', faces: 'flrt' })
  for (let i = 0; i < 10; i++) w.sheet(13.63 + i * 0.1045, 5.42, 0.088, 0.056, 3.5, 0x1b1919)
  w.box({ x: 14.05, y: 7.22, z: 0.09, w: 2.24, h: 0.47, d: 0.4, tone: 0xc2bdb3, kind: 'metal', faces: 'flrtb' })
  words(w, 14.05, 7.26, 0.51, 2.06, 0.39, firm, { fg: '#2a2726' })
  w.box({ x: 13.05, y: 5.1, z: 0.1, w: 0.26, h: 0.2, d: 0.2, tone: 'iron', level: MIDDLE })
  // The large air conditioner under it
  w.box({ x: 12.8, y: 4.2, z: 0.12, w: 1.02, h: 0.82, d: 0.36, tone: 0xd5d2ca, faces: 'flrtb' })
  w.disc({ x: 12.67, y: 4.62, z: 0.495, r: 0.34, sides: 12, tone: 0x5f5a55, upright: true, level: MIDDLE })
  w.disc({ x: 12.67, y: 4.62, z: 0.51, r: 0.06, sides: 6, tone: 0xd5d2ca, upright: true, level: NEAR })
  for (const s of [-1, 1]) w.box({ x: 12.8 + s * 0.36, y: 4.1, w: 0.05, h: 0.1, d: 0.5, tone: 'steel', level: NEAR })
}
// Small windows with a gable, on the edge of the roof
function dormer(w, x, { MIDDLE, NEAR }) {
  const [half, y, eave, top, z, back] = [0.63, 9.95, 10.98, 11.28, 0.28, -2.4],
    frame = 0x7c5442
  w.box({ x, y, z: back, w: 2 * half, h: eave - y, d: z - back, tone: 0x5b4036, kind: 'wood', faces: 'lr' })
  w.sheet(x, y, z, 2 * half, eave - y, frame)
  w.quad([[x - half, eave, z], [x + half, eave, z], [x, top, z], [x, top, z]], 0x6a4a3c)
  for (const s of [-1, 1]) {
    w.quad([[x + s * (half + 0.08), eave - 0.04, z + 0.12], [x, top + 0.03, z + 0.12], [x, top + 0.03, back], [x + s * (half + 0.08), eave - 0.04, back]], 0x4a3430, { kind: 'metal' })
    w.quad([[x + s * (half + 0.08), eave - 0.1, z + 0.12], [x + s * (half + 0.08), eave - 0.02, z + 0.12], [x, top + 0.04, z + 0.12], [x, top - 0.04, z + 0.12]], 0x3b2a27, { level: MIDDLE })
    w.glass(x + s * 0.25, 10.12, z + 0.02, 0.34, 0.74, { goods: 'home', seed: s, depth: 13.4 })
    w.sheet(x + s * 0.25, 10.44, z + 0.035, 0.34, 0.025, 0xb9a99b, NEAR)
  }
}

// ---- Ground floor, left: Mr. Gyros ----
function gyros(w, kit) {
  const { levels } = kit,
    { MIDDLE, NEAR } = levels
  w.display({ x: 2.47, w: 1.26, y: 0.92, h: 3, goods: 'fastfood', room: 3.4, sill: null })
  w.door({ x: 5.07, w: 1.3, h: 2.55, y: 0.86, style: 'glass', leaves: 1, goods: 'fastfood', fanlight: 0.55, steps: maroon })
  for (const [x, text] of [[2.42, 'Մր. ԳԻՐՈՍ'], [5.05, 'Mr. GYROS']]) {
    awning(w, { l: x - 0.71, r: x + 0.71, line: [[out, 4.18], [out + 0.52, 3.9]], low: 3.58, tone: crimson }, levels)
    words(w, x, 3.63, out + 0.535, 1.24, 0.24, text, { fg: '#f3ece4', lit: true })
  }
  w.box({ x: 5.07, y: 0.855, z: -0.28, w: 1.28, h: 0.03, d: 0.6, tone: maroon, kind: 'plaster', level: MIDDLE })
  // Strings of small lights follow the openings and the pillars.
  const z = out + 0.03
  for (const x of [0.97, 1.76, 3.18, 4.33, 5.82, 6.3]) bulbs(w, [x, 1, z], [x, x === 0.97 || x === 6.3 ? 4.5 : 4.2, z], 0.17, levels)
  bulbs(w, [0.97, 4.56, z], [6.3, 4.56, z], 0.17, levels)
  for (const x of [1.24, 3.76, 6.1]) {
    w.box({ x, y: 4.42, z: out, w: 0.05, h: 0.05, d: 0.24, tone: 0x8d8b88, level: NEAR })
    w.post({ x, y: 4.3, z: out + 0.24, r: 0.13, top: 0.05, h: 0.13, sides: 6, tone: 0x8d8b88, level: MIDDLE })
    w.disc({ x, y: 4.31, z: out + 0.24, r: 0.09, sides: 6, tone: bulb, kind: 'glow', level: NEAR })
  }
  w.sign({ x: 3.79, y: 2.72, z: out, w: 0.52, h: 0.28, text: '21/1', style: 'plate' })
  // Polished posts on both sides of the steps, the left one with golden rings
  w.box({ x: 3.72, z: 1.5, w: 0.36, h: 0.92, d: 0.36, tone: maroon, kind: 'plaster' })
  for (let i = 0; i < 3; i++) w.box({ x: 3.74, y: 0.93 + i * 0.07, z: 1.48, w: 0.42, h: 0.04, d: 0.42, tone: 'brass', kind: 'metal', level: MIDDLE })
  w.box({ x: 6.12, z: 1.3, w: 0.34, h: 1.62, d: 0.34, tone: maroon, kind: 'plaster' })
  bunch(w, [6.12, 2, 1.47], 0.22, 10, [0x6f7c3c, 0x8d8a48, 0x5a6a34], MIDDLE, 0.26)
  for (const [x, z] of [[3.72, 1.68], [6.12, 1.47]]) w.solid({ x, z, w: 0.4, d: 0.4, h: 1, name: 'post' })
  // The round sign, without the picture on it
  w.disc({ x: 3.6, y: 1.66, z: 1.3, r: 0.5, sides: 20, tone: 0x9aa7b3, upright: true })
  w.disc({ x: 3.6, y: 1.66, z: 1.315, r: 0.47, sides: 20, tone: 0xe4e4e2, upright: true })
  words(w, 3.6, 1.7, 1.33, 0.78, 0.24, 'Մր. ԳԻՐՈՍ', { fg: '#b3232d', level: MIDDLE })
  words(w, 3.6, 1.42, 1.33, 0.78, 0.24, 'Mr. GYROS', { fg: '#b3232d', level: MIDDLE })
  w.box({ x: 3.6, y: 0.9, z: 1.24, w: 0.06, h: 0.35, d: 0.05, tone: 'iron', level: NEAR })
  khinkali(w, levels)
}
// The way down to the khinkali place: a low wall around the stairs and an arch with
// letters along its bow. One cannot walk in, so everything there is flat.
function khinkali(w, levels) {
  const { MIDDLE, NEAR } = levels,
    rust = 0x71302a,
    [x, z, r] = [1.05, 2.1, 0.62]
  w.solid({ x: 1.85, z: 1.18, w: 3.3, d: 1.95, h: 1, name: 'stairs' })
  // The dark steps, seen from above
  w.quad([[0.25, 0.02, z], [3.45, 0.02, z], [3.45, 0.02, out], [0.25, 0.02, out]], 0x171414)
  for (let i = 0; i < 5; i++) w.quad([[0.45, 0.035, z - 0.3 - i * 0.3], [1.65, 0.035, z - 0.3 - i * 0.3], [1.65, 0.035, z - 0.42 - i * 0.3], [0.45, 0.035, z - 0.42 - i * 0.3]], [0x4a3f3b, 0x3f3532, 0x342c2a, 0x2a2422, 0x221d1c][i], { level: MIDDLE })
  const foot = { tone: 0x4d3b36, kind: 'plaster' }
  w.box({ ...foot, x: 2.6, z: z - 0.18, w: 1.75, h: 0.92, d: 0.16, faces: 'flrkt' })
  w.box({ ...foot, x: 0.28, z: out, w: 0.14, h: 0.92, d: z - out - 0.02, faces: 'flrkt' })
  words(w, 2.68, 0.56, z, 1.5, 0.28, 'ԽԻՆԿԱԼԻ', { bg: '#2c2321', fg: '#e8dfd2', level: MIDDLE })
  // Arch: a flat ring on two legs
  const at = (t, k) => [x - Math.cos(Math.PI * t) * (r + k), 1.92 + Math.sin(Math.PI * t) * (r + k)]
  for (const d of [0, -0.12])
    for (let i = 0; i < 10; i++) {
      const [a, b] = [i / 10, (i + 1) / 10]
      w.quad([[...at(a, -0.1), z + d], [...at(b, -0.1), z + d], [...at(b, 0.1), z + d], [...at(a, 0.1), z + d]], rust, { level: d ? MIDDLE : undefined })
      if (!d) w.quad([[...at(a, 0.1), z], [...at(b, 0.1), z], [...at(b, 0.1), z - 0.12], [...at(a, 0.1), z - 0.12]], rust, { level: MIDDLE })
    }
  for (const s of [-1, 1]) w.box({ x: x + s * r, z: z - 0.12, w: 0.2, h: 1.92, d: 0.12, tone: rust, faces: 'flrk' })
  const text = 'TUMANYAN KHINKALI'
  for (const [i, letter] of [...text].entries()) {
    if (letter === ' ') continue
    const a = Math.PI * (0.13 + (0.74 * (i + 0.5)) / text.length),
      [c, s] = [-Math.cos(a), Math.sin(a)]
    const p = (u, v) => [x + c * (r + v) + s * u, 1.92 + s * (r + v) - c * u, z + 0.015]
    w.words([p(-0.05, -0.075), p(0.05, -0.075), p(0.05, 0.075), p(-0.05, 0.075)], { text: letter, fg: '#efe6da', w: 0.1, h: 0.15, level: MIDDLE })
  }
  dumpling(w, [x + 0.05, 1.42, z - 0.08], 0.8, levels)
  for (const [u, v, m] of [[0.25, 2.3, 0.4], [1.2, 2.75, 0.35], [2, 2.35, 0.4], [0.1, 1.6, 0.25], [1.95, 1.8, 0.25]]) bunch(w, [u, v, 1.7], m, 6, [0x5f7038, 0x7d8544, 0x4a5b2f], NEAR, 0.24)
}
// A lamp like a dumpling: round below, pleated to a knot on top
function dumpling(s, [x, y, z], k, { MIDDLE, NEAR }) {
  const ring = [[0.12, 0], [0.24, 0.08], [0.25, 0.17], [0.13, 0.32], [0.05, 0.42], [0.09, 0.5]]
  for (let i = 1; i < ring.length; i++) s.post({ x, z, y: y + ring[i - 1][1] * k, r: ring[i - 1][0] * k, top: ring[i][0] * k, h: (ring[i][1] - ring[i - 1][1]) * k, sides: 8, tone: i % 2 ? 0xbdb39f : 0xa89e8b, kind: 'glow', level: i < 4 ? MIDDLE : NEAR })
}

// ---- Ground floor, behind the terraces ----
function below(w, kit) {
  const { MIDDLE } = kit.levels
  // The door of Mer Taghe, up a few steps under its awning
  w.door({ x: 7.66, w: 1.36, h: 2.4, y: 0.86, style: 'glass', leaves: 2, frame: 0x2b3431, goods: 'restaurant', fanlight: 0.86, steps: 'darkBasalt' })
  // Tops of windows show above the awnings.
  for (const [x, seed] of [[10.3, 50], [17.2, 3], [20.2, 44]]) {
    w.hole({ x, y: 2.8, w: 1.4, h: 1.38, depth: 0.2 })
    w.glass(x, 2.8, -0.2, 1.4, 1.38, { goods: 'home', depth: 13.4, seed })
    w.sheet(x, 4.08, -0.17, 1.4, 0.1, brown, MIDDLE)
    w.sheet(x, 2.8, -0.17, 0.08, 1.38, brown, MIDDLE)
  }
  // Between the terraces an unlit doorway, as high as the belt
  w.door({ x: 14.15, w: 1.2, h: 2.5, style: 'iron', leaves: 2, frame: 0x2a2322 })
  w.hole({ x: 14.15, y: 2.6, w: 1.2, h: 1.98, depth: 0.3 })
  w.sheet(14.15, 2.6, -0.3, 1.2, 1.98, 0x171414)
  // The way into the tavern, dark in the picture. Door and window are a guess.
  w.door({ x: 22.05, w: 1.05, h: 2.35, style: 'glass', frame: 0x241d1c, goods: 'restaurant', fanlight: 0.4 })
  w.hole({ x: 25.1, y: 0.9, w: 4.4, h: 3.4, depth: 0.2, tone: 0x241d1c })
  w.glass(25.1, 0.9, -0.2, 4.4, 2.1, { goods: 'restaurant', depth: 3.2 })
  w.sheet(25.1, 3, -0.2, 4.4, 1.3, 0x35281f)
  for (const x of [22.98, 24, 25.1, 26.2, 27.22]) w.box({ x, y: 0.9, z: -0.2, w: 0.1, h: 3.4, d: 0.12, tone: 0x241d1c, faces: 'flr', level: MIDDLE })
  w.box({ x: 25.1, y: 2.95, z: -0.2, w: 4.4, h: 0.14, d: 0.13, tone: 0x241d1c, faces: 'ftb', level: MIDDLE })
}

// ---- Terraces ----
function terraces(w, kit) {
  merTaghe(w, kit.levels)
  glassRoom(w, kit.levels)
  tavern(w, kit.levels)
}
// A room of red canvas with three windows of small panes, under one long awning.
function merTaghe(w, levels) {
  const { MIDDLE, NEAR } = levels,
    [l, r, z, y, top] = [8.5, 13.3, 2.7, 1.02, 2.42],
    post = 0.13
  w.solid({ x: (l + r) / 2, z: z / 2, w: r - l, d: z, h: 2.8, name: 'terrace' })
  w.box({ x: (l + r) / 2, z: 0, w: r - l, h: y, d: z, tone: canvas, kind: 'cloth', faces: 'flr' })
  w.box({ x: (l + r) / 2, y: top, z: 0, w: r - l, h: 0.7, d: z, tone: canvas, kind: 'cloth', faces: 'flr' })
  w.box({ x: (l + r) / 2, y: top + 0.24, z, w: r - l + 0.04, h: 0.42, d: 0.05, tone: 0x6f252b, kind: 'cloth', faces: 'flrb', level: MIDDLE })
  w.glass((l + r) / 2, y, z - 0.03, r - l, top - y, { goods: 'restaurant', depth: 2.6, near: false })
  // The sides are dark. Glass would show a pale wall when one walks past.
  w.box({ x: (l + r) / 2, y, z: 0, w: r - l - 0.04, h: top - y, d: z - 0.1, tone: 0x2b2625, faces: 'lr' })
  const bay = (r - l) / 3
  for (let i = 0; i <= 3; i++) w.box({ x: l + i * bay + [0.5, 0, 0, -0.5][i] * post, y, z: z - 0.06, w: i % 3 ? post * 1.5 : post, h: top - y, d: 0.08, tone: canvas, kind: 'cloth', faces: 'flr' })
  for (let i = 0; i < 3; i++) {
    for (let k = 1; k < 6; k++) w.sheet(l + (i + k / 6) * bay, y, z, 0.022, top - y, grid, MIDDLE)
  }
  for (let k = 0; k <= 5; k++) w.sheet((l + r) / 2, y + ((top - y - 0.022) * k) / 5, z + 0.004, r - l - 0.2, 0.022, grid, MIDDLE)
  const s = w.spot(l - 0.02, z / 2, 90)
  for (let k = 0; k <= 5; k++) s.sheet(0, y + ((top - y - 0.022) * k) / 5, 0, z - 0.2, 0.022, grid, NEAR)
  for (let k = 0; k <= 9; k++) s.sheet((k / 9 - 0.5) * (z - 0.1), y, 0, k % 9 ? 0.022 : 0.12, top - y, k % 9 ? grid : canvas, NEAR)
  awning(w, { l: 6.45, r: 13.75, line: [[0.05, 3.9], [1.5, 3.84], [2.4, 3.62], [3, 3.24]], low: 2.98, tone: cloth, scallops: 18 }, levels)
  // Yellow ribbons with the name, the address small between them
  for (const [x, text] of [[7.5, 'ՄԵՐ ԹԱՂԸ'], [10.1, 'MER TAGHE'], [12.45, 'ՄԵՐ ԹԱՂԸ']]) {
    const [u, v, d] = [0.5, 2.96, 3.016]
    w.sheet(x, v, d, 2 * u, 0.25, 0xd9a33a, MIDDLE)
    for (const k of [-1, 1]) for (const h of [0, 0.125]) w.quad([[x + k * u, v - 0.05 + h, d - 0.004], [x + k * (u + (h ? 0.12 : 0.2)), v - 0.05 + h, d - 0.004], [x + k * (u + (h ? 0.2 : 0.12)), v + 0.075 + h, d - 0.004], [x + k * u, v + 0.075 + h, d - 0.004]], 0xb9822a, { level: NEAR })
    words(w, x, v + 0.02, d + 0.014, 0.92, 0.2, text, { font: 'serif', fg: '#4e2413', level: MIDDLE })
  }
  for (const x of [8.8, 11.28]) words(w, x, 3.02, 3.014, 0.95, 0.14, 'Թումանյան 21/1', { fg: '#e9c9a0', level: NEAR })
}
// Black steel and glass with garlands inside, a straight awning and an iron fretwork.
function glassRoom(w, levels) {
  const { MIDDLE, NEAR } = levels,
    [l, r, z, y, top] = [15.1, 21, 2.9, 0.9, 2.66],
    dark = 0x211d1e,
    x = (l + r) / 2
  // The drinking fountain of the map stands at x 15.1, z 1.6. The side steps back there.
  const [inner, back] = [15.66, 2.3]
  w.solid({ x: (inner + r) / 2, z: z / 2, w: r - inner, d: z, h: 2.8, name: 'terrace' })
  w.solid({ x: (l + inner) / 2, z: (back + z) / 2, w: inner - l, d: z - back, h: 2.8, name: 'terrace' })
  // Dark panels with plants behind them below, clear glass above
  w.box({ x, z: z - 0.1, w: r - l, h: 0.12, d: 0.1, tone: dark, faces: 'flrt' })
  w.sheet(x, 0.12, z - 0.03, r - l, y - 0.12, 0x2b2523)
  for (let u = l + 0.35; u < r - 0.2; u += 0.42) {
    const h = 0.42 + 0.2 * noise(u * 3)
    w.leaves([[u - 0.27, 0.14, z - 0.012], [u + 0.27, 0.14, z - 0.012], [u + 0.27, 0.14 + h, z - 0.012], [u - 0.27, 0.14 + h, z - 0.012]], [0x4a4a34, 0x5c3a30, 0x3f4732][Math.floor(noise(u * 7) * 3)], 'twigs', NEAR)
  }
  w.box({ x, y: y - 0.02, z: z - 0.05, w: r - l + 0.04, h: 0.16, d: 0.12, tone: dark, faces: 'flrtb' })
  w.box({ x, y: top, z: 0, w: r - l + 0.04, h: 0.3, d: z + 0.05, tone: dark, faces: 'flrb' })
  w.glass(x, y + 0.14, z - 0.03, r - l, top - y - 0.14, { goods: 'restaurant', depth: 2.8, near: false })
  w.box({ x: (l + inner) / 2, z: back, w: inner - l - 0.02, h: top, d: z - back - 0.04, tone: 0x2b2625, faces: 'lk' })
  for (const [u, s, deep] of [[inner, -1, back], [r - 0.045, 1, z]]) {
    w.quad([[u, 0, s > 0 ? deep : 0], [u, 0, s > 0 ? 0 : deep], [u, top, s > 0 ? 0 : deep], [u, top, s > 0 ? deep : 0]], 0x2b2625)
    const g = w.spot(u + s * 0.03, deep / 2, 90)
    for (let i = 0; i <= 4; i++) g.box({ x: (i / 4 - 0.5) * (deep - 0.08), y: 0, z: -0.03, w: 0.07, h: top, d: 0.06, tone: dark, faces: 'flrk', level: MIDDLE })
    for (const [v, h] of [[0, 0.12], [y - 0.02, 0.14]]) g.box({ y: v, z: -0.03, w: deep, h, d: 0.06, tone: dark, faces: 'fkt', level: MIDDLE })
  }
  // The corner post is of light wood.
  for (const u of [15.18, 16.5, 17.65, 18.68, 19.7, 20.92]) w.box({ x: u, y: 0, z: z - 0.05, w: 0.12, h: top, d: 0.1, tone: u < 16 ? 0x8f6a45 : dark, faces: 'flr' })
  for (const [a, b] of [[16.6, 17.55], [17.75, 18.6], [18.78, 19.6]]) for (let u = a; u < b - 0.1; u += 0.12) w.sheet(u + 0.06, 1.98 + 0.03 * noise(u * 9), z - 0.01, 0.13, 0.09, noise(u * 5) > 0.5 ? 0xc65a1e : 0xa83c1a, NEAR)
  bulbs(w, [15.3, top - 0.05, z + 0.07], [20.9, top - 0.05, z + 0.07], 0.2, levels)
  const [a, b, f, low] = [14.75, 21.2, 3.25, 2.88]
  awning(w, { l: a, r: b, line: [[0.05, 3.88], [f, 3.1]], low, tone: cloth }, levels)
  w.box({ x: (a + b) / 2, y: low - 0.05, z: f - 0.02, w: b - a, h: 0.05, d: 0.04, tone: 0xd9d2c4, faces: 'ftb', level: MIDDLE })
  for (const u of [16.05, 19.4]) words(w, u, low + 0.03, f + 0.014, 2.3, 0.17, 'ԹՈՒՄԱՆՅԱՆ ԽԻՆԿԱԼԻ', { fg: '#efe4d8', level: MIDDLE })
  // Iron crosses above the front edge
  const [lo, hi, d] = [2.98, 3.36, f + 0.1]
  for (const v of [lo, (lo + hi) / 2, hi]) w.box({ x: 19.2, y: v, z: d, w: 4, h: 0.03, d: 0.03, tone: 'iron', faces: 'ftb', level: MIDDLE })
  for (let i = 0; i <= 8; i++) {
    const u = 17.2 + i * 0.5
    w.box({ x: u, y: lo - 0.12, z: d, w: 0.035, h: hi - lo + 0.26, d: 0.035, tone: 'iron', faces: 'flr', level: MIDDLE })
    if (i < 8) for (const s of [-1, 1]) bent(w, [[u + 0.25 - s * 0.25, lo], [u + 0.25 + s * 0.25, hi]], { t: 0.03, z: d + 0.02, level: NEAR })
  }
}
// The tavern: a lit sign box around the corner bay and a round awning along a railing.
function tavern(w, levels) {
  const { MIDDLE, NEAR } = levels,
    [l, r, z, lo, hi] = [22.2, 27.75, 1.05, 4.32, 4.98],
    dark = 0x211b1a,
    olive = 0x6f6750
  // The box has a slanting side on the left.
  for (const [y, h, d, tone, level] of [[lo, hi - lo, 0, dark], [lo - 0.09, 0.09, 0.05, olive, MIDDLE], [hi, 0.13, 0.1, olive]]) {
    const p = [[21.42 - d, out], [l - d / 2, z + d], [r + d, z + d], [r + d, 0]]
    for (let i = 1; i < 4; i++) w.quad([[p[i - 1][0], y, p[i - 1][1]], [p[i][0], y, p[i][1]], [p[i][0], y + h, p[i][1]], [p[i - 1][0], y + h, p[i - 1][1]]], tone, { level })
    for (const v of [y, y + h]) w.quad([[p[0][0], v, p[0][1]], [p[1][0], v, p[1][1]], [p[2][0], v, p[2][1]], [p[3][0], v, p[3][1]]], tone, { level: MIDDLE })
  }
  words(w, 24.98, lo + 0.08, z + 0.016, 5.3, 0.52, 'ՊԱՆԴՈԿ • TAVERN', { fg: '#ffae1c', lit: true })
  const side = (t, y) => [21.42 + (l - 21.42) * t, y, out + (z - out) * t + 0.016]
  w.words([side(0.1, lo + 0.12), side(0.92, lo + 0.12), side(0.92, hi - 0.12), side(0.1, hi - 0.12)], { text: 'ՊԱՆԴՈԿ', fg: '#ffae1c', w: 0.95, h: 0.42, lit: true, level: MIDDLE })
  // Round awning. It runs on beyond the corner of the house.
  const [a, b, f] = [23.4, 30.3, 2.5]
  awning(w, { l: a, r: b, line: [[0.95, 3.52], [1.5, 3.47], [2, 3.3], [2.35, 3.05], [f, 2.82]], low: 2.55, tone: 0xa04244, ribs: 13 }, levels)
  for (const x of [26.7, 29]) words(w, x, 2.59, f + 0.016, 1.15, 0.17, x > 28 ? 'TAVERN' : 'ՊԱՆԴՈԿ', { fg: '#efe4d8', level: MIDDLE })
  // Railing with bows and a row of red pots on it
  w.solid({ x: 26.6, z: 1.45, w: 7.4, d: 2.1, h: 1.1, name: 'terrace' })
  const n = 20,
    from = 22.95,
    p = (b - from) / n
  for (const [y, t] of [[0.95, 0.06], [0.8, 0.025], [0.1, 0.03]]) w.box({ x: (from + b) / 2, y, z: f - 0.12, w: b - from, h: t, d: 0.05, tone: 'iron', faces: 'fktb', level: y > 0.9 ? undefined : MIDDLE })
  for (let i = 0; i <= n; i++) {
    const x = from + i * p
    w.box({ x, z: f - 0.11, w: 0.03, h: 0.95, d: 0.03, tone: 'iron', faces: 'flrk', level: i % 4 ? NEAR : MIDDLE })
    if (i === n) break
    bent(w, curve(5, (t) => [x + p * t, 0.13 + 0.6 * Math.sin(Math.PI * t)]), { z: f - 0.09, level: NEAR })
    bent(w, curve(4, (t) => [x + p * (0.2 + 0.6 * t), 0.76 - 0.4 * Math.sin(Math.PI * t)]), { z: f - 0.09, level: NEAR })
    w.box({ x: x + p / 2, y: 0.78, z: f - 0.06, w: 0.24, h: 0.13, d: 0.14, tone: 0x8a3129, faces: 'flrtb', level: MIDDLE })
    // Small iron bows hang under the awning.
    if (x > 27.6) bent(w, curve(4, (t) => [x + p * t, 2.5 - 0.26 * Math.sin(Math.PI * t)]), { z: f - 0.04, t: 0.025, level: NEAR })
  }
  for (const x of [23.5, 26.6, 30.2]) {
    w.box({ x, z: f - 0.16, w: 0.09, h: 2.6, d: 0.09, tone: 'iron', faces: 'flrk' })
    if (x < 30) bulbs(w, [x, 1.1, f - 0.055], [x, 2.45, f - 0.055], 0.14, levels)
  }
  const end = w.spot(b - 0.03, f / 2 + 0.15, 90)
  for (const [y, t] of [[0.95, 0.06], [0.8, 0.025], [0.1, 0.03]]) end.box({ y, z: -0.02, w: f - 0.55, h: t, d: 0.05, tone: 'iron', faces: 'fktb', level: MIDDLE })
  for (let i = 0; i <= 12; i++) end.box({ x: (i / 12 - 0.5) * (f - 0.58), z: -0.01, w: 0.03, h: 0.95, d: 0.03, tone: 'iron', faces: 'flrk', level: i % 4 ? NEAR : MIDDLE })
  // Tables behind the railing (guess)
  w.terrace({ x: 26.7, z: 1.5, columns: 3, gap: 2.3, umbrella: null, top: 'walnut' })
  for (const x of [24.35, 25.75]) lamp(w, x, 2.62, f + 0.16, levels)
}
// A lantern on a short arm: four panes, a pointed roof
function lamp(s, x, y, z, { MIDDLE, NEAR }) {
  s.box({ x, y: y + 0.5, z: z - 0.2, w: 0.03, h: 0.03, d: 0.22, tone: 'iron', level: NEAR })
  s.post({ x, z, y, r: 0.07, top: 0.11, h: 0.28, sides: 4, tone: 0xe9d6a8, kind: 'glow', level: MIDDLE })
  s.post({ x, z, y: y + 0.28, r: 0.17, top: 0.03, h: 0.17, sides: 6, tone: 'iron', level: MIDDLE })
  s.post({ x, z, y: y - 0.09, r: 0.02, top: 0.09, h: 0.1, sides: 6, tone: 'iron', level: NEAR })
  for (let i = 0; i < 4; i++) {
    const [c, e] = [Math.sin(i * 1.571), Math.cos(i * 1.571)]
    s.limb([x + c * 0.075, y, z + e * 0.075], [x + c * 0.115, y + 0.29, z + e * 0.115], 0.012, 0.012, { sides: 3, tone: 'iron', kind: 'paint', level: NEAR })
  }
}

// ---- Along the kerb ----
// Three old planes, thick trunks and few leaves. Limbs: [radius below, above, points].
// The points are where the picture has them, only their depth is a guess.
// low: young shoots around the head of the trunk, from one height to another, how many.
const trees = [
  {
    x: 7.68,
    z: 5,
    low: [3.6, 6, 42],
    limbs: [
      [0.31, 0.27, [[0, -0.1, 0], [0.08, 2.2, 0], [0.12, 3.2, 0.02], [0.45, 4.3, 0.05]]],
      [0.16, 0.03, [[0.4, 4.2, 0.05], [-0.1, 6.4, 0.5], [-0.6, 7.9, 0.8], [-1.3, 10.1, 1], [-1.9, 11.5, 1.1]]],
      [0.14, 0.03, [[0.3, 4.3, 0], [-0.1, 6.7, -0.5], [-1.4, 8.8, -1], [-2.5, 11.1, -1.1]]],
      [0.17, 0.03, [[0.5, 4.2, 0.05], [0.7, 6.6, 0.1], [0.85, 8.8, -0.2], [1, 11.6, -0.1]]],
      [0.14, 0.03, [[0.6, 4.5, 0.05], [1.35, 6.9, -0.3], [1.8, 8, -0.3], [2.1, 9.5, 0.2], [2.5, 11.8, 0.3]]],
    ],
  },
  {
    x: 15.35,
    z: 5,
    low: [4, 5.4, 8],
    limbs: [
      [0.32, 0.27, [[0, -0.1, 0], [0.02, 1.9, 0], [0.08, 3.6, 0], [-0.1, 4.9, 0]]],
      [0.17, 0.03, [[-0.2, 4.8, 0], [-0.75, 6.2, 0.3], [-1.1, 7.4, 0.6], [-1.2, 9, 0.7], [-1.3, 12, 0.6]]],
      [0.14, 0.03, [[-0.15, 4.8, 0], [-0.55, 6.9, -0.5], [-0.5, 9.1, -0.9], [-0.3, 12.2, -1]]],
      [0.17, 0.03, [[0, 4.7, 0], [0.5, 7.1, 0.1], [0.8, 8.7, 0.1], [1.1, 10.9, -0.2], [1.5, 12.4, -0.3]]],
    ],
  },
  {
    x: 21.3,
    z: 5,
    low: [4.4, 7, 40],
    limbs: [
      [0.31, 0.2, [[0, -0.1, 0], [-0.08, 2, 0], [0.05, 3.8, 0], [0.3, 5.8, 0]]],
      [0.13, 0.03, [[0.25, 5.7, 0], [-0.55, 7, 0.4], [-1.3, 8.6, 0.7], [-2.1, 10.1, 0.8], [-2.7, 11.5, 0.7]]],
      [0.13, 0.03, [[0.3, 5.7, 0], [0.45, 7.8, -0.4], [0.7, 9.5, -0.6], [0.9, 12.6, -0.5]]],
      [0.13, 0.03, [[0.35, 5.6, 0], [1.6, 7.4, 0], [2.9, 9.2, 0.3], [3.8, 11.1, 0.5], [4.3, 12.8, 0.5]]],
      [0.09, 0.02, [[0.3, 5.5, 0], [-0.7, 6.3, -0.9], [-1.7, 7.4, -1.7], [-2.3, 8.7, -2.1]]],
    ],
  },
]
const autumn = [0xa8924e, 0xbd9857, 0x8c8a50, 0xb07f4b],
  bark = 0x443a32,
  twig = 0x5d4c3f
function tree(w, { x, z, low, limbs }, levels) {
  const { MIDDLE, NEAR, CAST, FAR } = levels,
    s = w.spot(x, z),
    k = (n) => noise(x * 3.7 + n * 1.9),
    // A point near p: which way, how far out, how much higher
    from = (p, turn, out, up) => [p[0] + Math.sin(turn) * out, p[1] + up, p[2] + Math.cos(turn) * out]
  s.solid({ w: 0.6, d: 0.6, h: 3, name: 'tree' })
  s.quad([[-0.7, 0.014, 0.6], [0.7, 0.014, 0.6], [0.7, 0.014, -0.7], [-0.7, 0.014, -0.7]], 0x4d3e2f, { kind: 'plaster', level: MIDDLE })
  for (const [i, [r, top, path]] of limbs.entries()) {
    const n = path.length - 1,
      thick = (j) => r + ((top - r) * j) / n
    for (let j = 1; j <= n; j++) s.limb(path[j - 1], path[j], thick(j - 1), thick(j), { sides: i ? 5 : 9, tone: i ? twig : bark })
    if (!i) {
      // Knots where branches were cut
      for (const [a, y] of [[2.2, 2.9], [3.9, 3.3], [0.6, 3.6], [5.2, 2.4]]) s.limb(from([0, y, 0], a, 0.16, 0), from([0, y, 0], a, 0.34, 0.12), 0.17, 0.1, { sides: 6, tone: bark, level: NEAR })
      continue
    }
    for (let m = 0; m < 9; m++) {
      const t = 0.16 + m * 0.105,
        j = Math.min(n - 1, Math.floor(t * n)),
        a = path[j].map((v, e) => v + (path[j + 1][e] - v) * (t * n - j)),
        turn = i * 1.7 + m * 2.4 + k(i * 9 + m),
        end = from(a, turn, 1.7 - 0.7 * t + 0.6 * k(i * 7 + m + 0.4), 0.6 + 0.9 * k(m + i)),
        half = a.map((v, e) => (v + end[e]) / 2 - (e === 1 ? 0.12 : 0)),
        tone = autumn[(i + m) % 4],
        // Below the branches still have their leaves, further up only a few are left.
        leafy = a[1] < 7.4
      s.limb(a, half, 0.035, 0.022, { sides: 3, tone: twig, level: MIDDLE })
      s.limb(half, end, 0.022, 0.008, { sides: 3, tone: twig, level: CAST })
      for (const [q, [p, d, up]] of [[half, 1.1, 0.75], [half, -0.9, 0.95], [end, 0.5, 0.8], [end, -0.7, 0.6]].entries()) {
        const tip = from(p, turn + d, 0.65, up)
        s.limb(p, tip, 0.012, 0.004, { sides: 3, tone: twig, level: NEAR })
        if (leafy || (q + m) % 2) shoot(s, p, tip, leafy ? 0.5 : 0.26, tone, q % 2 ? NEAR : CAST)
      }
      if (leafy || m % 2) shoot(s, half, from(end, turn, 0.2, 0.5), leafy ? 1.1 : 0.5, tone, FAR)
    }
  }
  const [y0, y1, count] = low
  for (let i = 0; i < count; i++) {
    const turn = i * 2.4,
      foot = from([limbs[0][2].at(-1)[0] * 0.6, y0 + ((y1 - y0) * i) / count, 0], turn, 0.2, 0),
      out = 0.6 + 1.5 * k(i + 0.5),
      rise = 0.1 + 0.9 * k(i + 0.7),
      half = from(foot, turn, out * 0.45, rise * 0.7),
      tip = from(foot, turn + 0.5 * k(i), out, rise)
    s.limb(foot, half, 0.02, 0.012, { sides: 3, tone: twig, level: NEAR })
    shoot(s, half, tip, 0.4 + 0.3 * k(i + 0.2), autumn[i % 3], i % 3 ? CAST : MIDDLE)
    shoot(s, half, from(half, turn - 0.9, out * 0.4, 0.5 * k(i + 0.9)), 0.4, autumn[(i + 1) % 3], NEAR)
  }
}
// Ivy on a trunk
function ivy(s, y0, y1, { MIDDLE }) {
  for (let i = 0; i < 16; i++) bunch(s, [Math.sin(i * 2.3) * 0.33, y0 + ((y1 - y0) * i) / 16 + 0.2, Math.cos(i * 2.3) * 0.33], 0.12, 2, [0x4c5d2f, 0x62703a, 0x7f7f40], MIDDLE, 0.26)
}
// A low fence of dark sticks around a tree
function pickets(w, l, r, z0, z1, { MIDDLE, NEAR }) {
  const x = (l + r) / 2,
    z = (z0 + z1) / 2,
    tone = 0x3a302c,
    h = 0.44
  w.solid({ x, z, w: r - l, d: z1 - z0, h: 0.5, name: 'fence' })
  w.quad([[l, 0.03, z1], [r, 0.03, z1], [r, 0.03, z0], [l, 0.03, z0]], 0x43362a, { kind: 'plaster', level: MIDDLE })
  for (const [s, long] of [[w.spot(x, z1), r - l], [w.spot(x, z0), r - l], [w.spot(l, z, 90), z1 - z0], [w.spot(r, z, 90), z1 - z0]]) {
    for (const v of [0.08, 0.32]) s.box({ y: v, z: -0.03, w: long, h: 0.05, d: 0.03, tone, kind: 'wood', faces: 'fkt', level: MIDDLE })
    const n = Math.round(long / 0.13)
    for (let i = 0; i <= n; i++) s.box({ x: (i / n - 0.5) * long, z: -0.012, w: 0.06, h: h - 0.04 * noise(i + x), d: 0.03, tone, kind: 'wood', faces: 'fkt', level: i % 2 ? NEAR : MIDDLE })
  }
}
function kerb(w, kit) {
  const { levels } = kit,
    { MIDDLE, NEAR } = levels
  for (const q of trees) tree(w, q, levels)
  pickets(w, 14.86, 16.7, 4.1, 5.5, levels)
  pickets(w, 20.45, 22.65, 4.45, 5.6, levels)
  ivy(w.spot(15.35, 5), 0.5, 3.6, levels)
  ivy(w.spot(21.3, 5), 0.6, 2.6, levels)
  bunch(w, [16.3, 0.35, 4.8], 0.25, 5, [0x4c5d2f, 0x62703a], MIDDLE, 0.3)
  // A low iron post with two lanterns
  const post = w.spot(14.5, 4.9)
  post.solid({ w: 0.3, d: 0.3, h: 2.6, name: 'lantern' })
  for (const [y, r, top, h] of [[0, 0.15, 0.11, 0.5], [0.5, 0.08, 0.06, 0.12], [0.62, 0.045, 0.035, 1.7]]) post.post({ y, r, top, h, sides: 8, tone: 'iron' })
  post.box({ y: 2.24, z: -0.02, w: 0.62, h: 0.035, d: 0.035, tone: 'iron', faces: 'fktb', level: MIDDLE })
  for (const s of [-1, 1]) lamp(post, s * 0.3, 1.88, 0, levels)
  // A menu on legs under a brown cover
  const menu = w.spot(13.85, 4.6, -6)
  menu.solid({ w: 0.75, d: 0.35, h: 1.5, name: 'menu' })
  menu.quad([[-0.36, 0.2, 0.14], [0.36, 0.2, 0.14], [0.33, 1.68, -0.02], [-0.33, 1.68, -0.02]], 0x5d453b, { kind: 'cloth' })
  menu.quad([[0.36, 0.2, -0.2], [-0.36, 0.2, -0.2], [-0.33, 1.68, -0.04], [0.33, 1.68, -0.04]], 0x5d453b, { kind: 'cloth' })
  for (const s of [-1, 1]) menu.quad([[s * 0.36, 0.2, 0.14], [s * 0.36, 0.2, -0.2], [s * 0.33, 1.68, -0.04], [s * 0.33, 1.68, -0.02]], 0x5d453b, { kind: 'cloth', level: MIDDLE })
  for (const s of [-1, 1]) menu.box({ x: s * 0.28, z: -0.04, w: 0.05, h: 0.24, d: 0.05, tone: 'walnut', level: NEAR })
  w.bin({ x: 17.15, z: 4.7, tone: 'iron' })
  piano(w, levels)
}
// An old piano with its stool serves as a flower box, under a tilted red umbrella.
function piano(w, levels) {
  const { MIDDLE, NEAR } = levels,
    s = w.spot(19.6, 4.6)
  s.solid({ w: 1.5, d: 0.62, h: 1.1, name: 'piano' })
  s.box({ z: -0.28, w: 1.45, h: 0.95, d: 0.4, tone: 0x2b2220, kind: 'wood', faces: 'flrkt' })
  s.box({ y: 0.58, z: 0.12, w: 1.45, h: 0.1, d: 0.2, tone: 0x352925, kind: 'wood', faces: 'flrtb', level: MIDDLE })
  for (const u of [-0.66, 0.66]) s.box({ x: u, z: 0.18, w: 0.08, h: 0.58, d: 0.1, tone: 0x2b2220, faces: 'flr', level: NEAR })
  for (const u of [-0.4, 0.4]) s.box({ x: u, y: 0.74, z: 0.12, w: 0.26, h: 0.1, d: 0.02, tone: 'brass', level: NEAR })
  bunch(s, [-0.2, 1, -0.1], 0.5, 9, [0x5c6d38, 0x7d8544, 0x94643a], MIDDLE, 0.2)
  dumpling(s, [0.1, 1.05, 0], 1.15, levels)
  const stool = w.spot(18.3, 4.75)
  stool.solid({ w: 1.1, d: 0.42, h: 0.5, name: 'stool' })
  stool.box({ y: 0.44, z: -0.2, w: 1.1, h: 0.1, d: 0.4, tone: 0x1f1c1c, faces: 'flrktb' })
  for (const u of [-0.48, 0.48]) for (const v of [-0.17, 0.13]) stool.box({ x: u, z: v, w: 0.05, h: 0.44, d: 0.05, tone: 'iron', faces: 'flrk', level: NEAR })
  // Umbrella: eight cloth triangles around a leaning stick
  const top = [-0.05, 2.95, 0.1],
    rim = (i) => [Math.sin((i * Math.PI) / 4) * 1.05 - 0.1, 2.5 + Math.sin((i * Math.PI) / 4) * 0.12, Math.cos((i * Math.PI) / 4) * 1.05]
  s.limb([0.2, 0.9, -0.1], top, 0.025, 0.02, { sides: 4, tone: 'iron', kind: 'paint', level: MIDDLE })
  for (let i = 0; i < 8; i++) s.quad([rim(i), rim(i + 1), top, top], i % 2 ? 0x8c3a43 : 0x98444c, { kind: 'cloth' })
}
