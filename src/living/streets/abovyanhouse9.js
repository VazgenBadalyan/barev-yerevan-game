import { noise } from '../kit.js'

// Abovyan 9, corner of Tumanyan: the plain house of the Olympic Committee, three
// floors with two long solid balconies that turn round the corner.
//
// Seen in two photographs of December 2021, one from the crossing and one from the
// south-western end, and in two of July 2017 at the entrance. Measured in them, good
// to about 0.4 m: eight columns of windows on Abovyan, the wide windows at the corner,
// balconies, porch, rain pipes, air conditioners, trees and lanterns.
// The real street climbs one metre along the house, the game is flat here. So all
// floors stand half way between the heights seen at the two ends.
// The recess at the corner is about 4 m wide in the photographs and 2.76 m on the map,
// the blank wall beside it 5.9 m and 2.9 m. The map stays, so both are drawn narrower.
// Guesses: the lane side beyond its first ten metres, the wall to Tumanyan behind the
// trees, the pictures on the plates (the real ones show people) and the posters.
const house = 532973771
const long = 37.05 // Abovyan side
const deep = 2.76 // the recess at the corner

export const takes = [[house, 0, 1, 2, 3, 4]]
// The old trees, benches and bins on both pavements.
export const clear = [
  { from: [-5837.6, 3312.7], to: [-5811.2, 3285.4], width: 8.6, pave: true },
  { from: [-5806.6, 3285], to: [-5814, 3275.8], width: 8, pave: true },
]
export const places = [
  { name: 'Abovyan 9, end with the shop', wall: [house, 1], part: 'shopEnd' },
  { name: 'Abovyan 9, end with the porch', wall: [house, 1], part: 'porchEnd' },
  { name: 'Abovyan 9, recess at the corner', wall: [house, 2], part: 'recess' },
  { name: 'Abovyan 9, blank wall with the flags', wall: [house, 3], part: 'blank' },
  { name: 'Abovyan 9, side to Tumanyan', wall: [house, 4], part: 'toTumanyan' },
  { name: 'Abovyan 9, side to the lane', wall: [house, 0], part: 'lane' },
  { name: 'pavement on Abovyan', wall: [house, 1], part: 'pavement' },
  { name: 'pavement at the crossing', wall: [house, 1], part: 'crossing' },
]

const wallTone = 0x9b9383
const trim = 0xb1a999
const groove = 0x6f695f
const footTone = 0x85817a
const concrete = 0xb0a897
const slab = 0x98917f
const under = 0x5a5347 // the shaded underside of the balconies
const clad = 0xb09c7d // the beige sheets of the porch
const joint = 0x75664f // between them
const base = 0x8b8780
const black = 0x1f1f22
const red = 0xa3272a

// Heights above the pavement. foot and lo: underside of a balcony at the wall and at
// its edge, hi: top of the slab, rail and top: the parapet.
const roofEdge = 0.2
const belt = 11.86
const footTop = 2.3
const groundFloor = { y: 2.55, h: 1.55 }
const middleFloor = { y: 6.45, h: 1.55 }
const topFloor = { y: 9.75, h: 1.65 }
const wide = { lower: 5.95, upper: 9.3, h: 2.15 }
const landing = 0.85
const out = 1.15 // balconies
const lowBalcony = { from: 17.2, foot: 4.75, lo: 4.75, hi: 5.1, rail: 5.22, top: 6.1 }
const highBalcony = { from: 3.95, foot: 8.18, lo: 8.45, hi: 8.75, rail: 8.85, top: 9.72 }
const porchFrom = 28.65
const porchTop = lowBalcony.lo
const courses = [1.7, 2.55, 3.4, 4.25] // joints between the sheets of the porch
const halfway = 16.45

export function build(at, place, kit) {
  parts[place.part](at, kit)
}

// Plaster, the double line under the roof and the thin edge of the roof. ends: how far
// the edge runs past the corners.
function shell(w, { from = 0, to = w.length, bottom, ends = [0, 0] }, { MIDDLE }) {
  const over = 0.4,
    x = (from + to) / 2,
    l = to - from
  w.stone({ tone: wallTone, kind: 'plaster', from, to, bottom })
  w.box({ x, y: belt, w: l, h: 0.17, d: 0.035, tone: trim, faces: 'ftb', level: MIDDLE })
  for (const y of [belt - 0.03, belt + 0.07, belt + 0.17]) w.sheet(x, y, 0.047, l, 0.03, groove, MIDDLE)
  const a = from - ends[0] * over,
    b = to + ends[1] * over
  w.box({ x: (a + b) / 2, y: w.height - roofEdge, w: b - a, h: roofEdge, d: over, tone: 0xb7b3a8, faces: 'flrtb' })
}
// An ordinary white window.
function pane(w, x, { y, h }, width = 1.8, more = {}) {
  w.window({ x, y, w: width, h, panes: 'three', depth: 0.24, sill: null, seed: seedFor(w, x, y, Math.round(x + y) % 3 ? [0.86, 1] : [0.4, 0.7]), ...more })
}
// On the two lower floors four windows lie in one long flat frame with a groove.
function frame(w, l, r, { y, h }, { MIDDLE }) {
  for (const [e, d, tone] of [[0, 0.04, trim], [0.09, 0.03, groove]]) {
    const [lo, hi, span] = [y - 0.18 + e, y + h + 0.18 - e, r - l - 2 * e]
    for (const v of [lo, hi - 0.06]) w.box({ x: (l + r) / 2, y: v, w: span, h: 0.06, d, tone, faces: 'ftb', level: MIDDLE })
    for (const u of [l + e + 0.03, r - e - 0.03]) w.box({ x: u, y: lo, w: 0.06, h: hi - lo, d, tone, faces: 'flr', level: MIDDLE })
  }
}
// The glass picks its curtains by a number, see materials.js: from 0.86 on there are
// none, from 0.38 to 0.72 they hang at the sides. Most windows here are dark.
// lit: whether a lamp burns behind it at night.
function seedFor(w, x, y, [lo, hi], lit = null) {
  for (let i = 0; i < 200; i++) {
    const n = noise(w.seed + x * 3.1 + y * 17.3 + i),
      v = (n * 3.7) % 1
    if (n > 0.02 && n < 0.97 && v > lo && v < hi && (lit === null || (n * 17.3) % 1 > 0.55 === lit)) return i
  }
  return 0
}
// Bare glass without curtains
const bare = (w, x, y, z, width, h, lit) => w.glass(x, y, z, width, h, { goods: 'home', depth: 4, seed: seedFor(w, x, y, [0.88, 0.99], lit) })
// The wide windows at the corner: narrow, wide, narrow, with a bar above the middle.
function wideWindow(w, x, y, width, { MIDDLE }, bars = [-0.25, 0.25]) {
  const { h } = wide,
    z = -0.22
  w.hole({ x, y, w: width, h, depth: 0.22 })
  bare(w, x, y, z, width, h, Math.round(x + y) % 3 === 0)
  const strip = (u, v, sw, sh) => w.sheet(u, v, z + 0.03, sw, sh, 'white', MIDDLE)
  for (const s of [-1, 1]) strip(x + s * (width / 2 - 0.035), y, 0.07, h)
  for (const v of [0, 1.22, h - 0.07]) strip(x, y + v, width, 0.07)
  for (const b of bars) strip(x + b * width, y, 0.07, h)
  // Two sashes that open have a second frame.
  for (const s of bars.length > 1 ? [-1, 1] : [1]) {
    const sw = width * (bars.length > 1 ? 0.25 : 0.5)
    strip(x + s * (width / 2 - sw / 2), y + 1.14, sw, 0.09)
  }
}
// A balcony with a solid parapet. The slab gets thinner towards its edge, and a dark
// gap shows between the two. f to g is the front, a to b the part with a wall behind.
function balcony(w, { f, g, a, b }, { foot, lo, hi, rail, top }, { MIDDLE, NEAR }, { end = false, corner = false } = {}) {
  const x = (f + g) / 2,
    l = g - f
  w.sheet(x, lo, out, l, hi - lo, slab, undefined, 'plaster')
  w.quad([[f, hi, out], [g, hi, out], [g, hi, 0], [f, hi, 0]], slab, { level: MIDDLE })
  w.quad([[a, foot, 0], [b, foot, 0], [b, lo, out], [a, lo, out]], under, { kind: 'plaster', shade: 0.75 })
  if (corner) w.quad([[b, foot, 0], [b + out, lo, 0], [b + out, lo, out], [b, lo, out]], under, { kind: 'plaster', shade: 0.75 })
  w.sheet(x, hi, out - 0.1, l - (corner ? 0.2 : 0), rail - hi, 0x3d3832, MIDDLE)
  w.box({ x, y: rail, z: out - 0.13, w: l, h: top - rail, d: 0.13, tone: concrete, kind: 'plaster', faces: 'fktb' })
  w.box({ x, y: top - 0.07, z: out - 0.15, w: l + (corner ? 0.03 : 0), h: 0.09, d: 0.18, tone: trim, faces: 'ftb', level: MIDDLE })
  if (end) {
    w.quad([[f, foot, 0], [f, lo, out], [f, hi, out], [f, hi, 0]], slab, { kind: 'plaster' })
    w.box({ x: f + 0.065, y: rail, w: 0.13, h: top - rail, d: out - 0.13, tone: concrete, kind: 'plaster', faces: 'lrt' })
  }
  // Rain has drawn dark streaks down the parapet.
  const n = Math.round(l / 0.6),
    k = (i, j) => noise(w.seed + i * 3.7 + j * 57)
  for (let i = 0; i < n; i++) {
    const h = (top - rail) * (0.35 + 0.6 * k(i, 0))
    w.sheet(f + ((i + 0.2 + 0.6 * k(i, 1)) / n) * l, top - 0.07 - h, out + 0.012, 0.015 + 0.035 * k(i, 2), h, k(i, 0) > 0.5 ? 0x979080 : 0xa39b8b, NEAR, 'plaster')
  }
}

// ---- Pictures of our own, each a few flat pieces ----
// p: { x, y, z } is the middle, r the size.
const disc = (w, p, r, tone, level, dz = 0, sides = 12) => w.disc({ ...p, z: p.z + dz, r, tone, sides, upright: true, level })
const bar = (w, [x, y], [u, v], z, thick, tone, level) => {
  const l = Math.hypot(u - x, v - y),
    a = (-(v - y) / l) * (thick / 2),
    b = ((u - x) / l) * (thick / 2)
  w.quad([[x - a, y - b, z], [u - a, v - b, z], [u + a, v + b, z], [x + a, y + b, z]], tone, { level })
}
const pictures = {
  football(w, p, r, level) {
    disc(w, p, r, 0xe8e4d8, level)
    disc(w, p, r * 0.36, black, level, r * 0.02, 6)
    for (let i = 0; i < 5; i++) {
      const a = i * 1.2566 + 0.3
      bar(w, [p.x + Math.cos(a) * r * 0.36, p.y + Math.sin(a) * r * 0.36], [p.x + Math.cos(a) * r * 0.95, p.y + Math.sin(a) * r * 0.95], p.z + r * 0.02, r * 0.1, black, level)
    }
  },
  basketball(w, p, r, level) {
    disc(w, p, r, 0xc8692c, level)
    for (const [a, b] of [[[-0.98, 0], [0.98, 0]], [[0, -0.98], [0, 0.98]], [[-0.66, -0.7], [-0.4, 0]], [[-0.4, 0], [-0.66, 0.7]], [[0.66, -0.7], [0.4, 0]], [[0.4, 0], [0.66, 0.7]]])
      bar(w, [p.x + a[0] * r, p.y + a[1] * r], [p.x + b[0] * r, p.y + b[1] * r], p.z + r * 0.02, r * 0.07, black, level)
  },
  hoop(w, p, r, level, back) {
    disc(w, p, r, 0xc23a3a, level)
    disc(w, p, r * 0.8, back, level, r * 0.02)
    disc(w, { ...p, x: p.x + r * 0.35, y: p.y - r * 0.4 }, r * 0.3, 0xe2b53c, level, r * 0.04, 8)
  },
  racket(w, p, r, level) {
    bar(w, [p.x - r * 0.85, p.y - r], [p.x, p.y], p.z, r * 0.16, 0x5a4636, level)
    disc(w, { ...p, x: p.x + r * 0.2, y: p.y + r * 0.25 }, r * 0.62, 0xe8e4d8, level, r * 0.02)
    disc(w, { ...p, x: p.x + r * 0.2, y: p.y + r * 0.25 }, r * 0.5, 0x7d8f8a, level, r * 0.04)
    disc(w, { ...p, x: p.x + r * 0.8, y: p.y - r * 0.55 }, r * 0.24, 0xd3dc4a, level, r * 0.02, 8)
  },
  medal(w, p, r, level) {
    for (const s of [-1, 1]) bar(w, [p.x + s * r * 0.5, p.y + r], [p.x, p.y - r * 0.1], p.z + (s > 0 ? r * 0.015 : 0), r * 0.3, s > 0 ? 0xc7702c : 0x2c4f94, level)
    disc(w, { ...p, y: p.y - r * 0.42 }, r * 0.55, 0xd2a640, level, r * 0.035)
    disc(w, { ...p, y: p.y - r * 0.42 }, r * 0.4, 0xe3c169, level, r * 0.055)
  },
  barbell(w, p, r, level) {
    bar(w, [p.x - r, p.y], [p.x + r, p.y], p.z, r * 0.1, 0xc9ccca, level)
    for (const s of [-1, 1]) for (const [u, h, tone] of [[0.62, 1.25, 0xc23a3a], [0.8, 0.8, 0xe2b53c]]) w.sheet(p.x + s * r * u, p.y - (r * h) / 2, p.z + r * 0.02, r * 0.15, r * h, tone, level)
  },
}

// Under each ground floor window hangs a plate with a sport. Below it a cellar window.
const plates = [
  [0xd9d2bd, 'medal'],
  [0x2f5c9c, 'basketball'],
  [0x2a5490, 'football'],
  [0xd6cfae, 'hoop'],
  [0x39464c, 'barbell'],
  [0x2f5c9c, 'racket'],
  [0x2d5894, 'medal'],
  [0xd5d6d2, 'football'],
]
const columns = plates.map((_, i) => (i < 4 ? 6.05 + 2.87 * i : 6.7 + 2.83 * i))
function groundFloorColumn(w, i, { MIDDLE, NEAR }) {
  const x = columns[i],
    [tone, picture] = plates[i],
    [lo, h, width] = [0.4, 0.58, 1.75]
  pane(w, x, groundFloor, 1.6)
  w.box({ x, y: 1.04, z: 0.05, w: 1.85, h: 1.2, d: 0.04, tone, faces: 'flrtb' })
  pictures[picture](w, { x, y: 1.64, z: 0.094 }, 0.42, NEAR, tone)
  w.hole({ x, y: lo, w: width, h, depth: 0.12 })
  w.sheet(x, lo, -0.12, width, h, 0x24262a)
  for (const u of [-0.5, -1 / 6, 1 / 6, 0.5]) w.sheet(x + u * (width - 0.06), lo, -0.1, 0.06, h, red, MIDDLE)
  for (const v of [lo, lo + h - 0.06]) w.sheet(x, v, -0.1, width, 0.06, red, MIDDLE)
}
// The foot of the house, darker and smooth up to the ground floor windows.
function foot(w, from, to, { MIDDLE }) {
  w.stone({ tone: footTone, kind: 'plaster', from, to, top: footTop, out: 0.05 })
  w.box({ x: (from + to) / 2, y: footTop, w: to - from, h: 0.07, d: 0.09, tone: trim, faces: 'ftb', level: MIDDLE })
}

const topRow = Array.from({ length: 8 }, (_, i) => 5.6 + 2.97 * i)
const parts = {
  shopEnd(w, kit) {
    const L = kit.levels
    shell(w, { from: 0, to: halfway, bottom: footTop, ends: [1, 0] }, L)
    w.stone({ tone: wallTone, kind: 'plaster', from: 0, to: 4.95, top: footTop })
    foot(w, 4.95, halfway, L)
    for (const i of [0, 1, 2, 3]) {
      groundFloorColumn(w, i, L)
      pane(w, topRow[i], topFloor, 1.85, { surround: trim })
      pane(w, 5.85 + 2.94 * i, middleFloor)
    }
    frame(w, 4.95, 15.8, groundFloor, L)
    frame(w, 4.75, 15.75, middleFloor, L)
    balcony(w, { f: highBalcony.from, g: halfway, a: highBalcony.from, b: halfway }, highBalcony, L, { end: true })
    // The rain pipe turns above the shop and goes down round the corner, see lane.
    w.pipe({ x: 3.8, from: 4.5, tone: 'aluminium' })
    w.box({ x: 1.88, y: 4.42, z: 0.04, w: 3.94, h: 0.11, d: 0.1, tone: 'aluminium', kind: 'metal', faces: 'flrtb', level: L.MIDDLE })
    for (const [x, y] of [[4.35, 4.5], [7.33, 7.3], [10.25, 7.3], [13.2, 7], [13.1, 10.8], [15.95, 10.8], [13.5, 3.55], [9.2, 0.14]]) w.aircon({ x, y })
    banner(w, L)
    shop(w, L)
  },
  porchEnd(w, kit) {
    const L = kit.levels,
      { MIDDLE, NEAR } = L
    shell(w, { from: halfway, to: long, bottom: porchTop, ends: [0, 1] }, L)
    w.stone({ tone: wallTone, kind: 'plaster', from: halfway, to: porchFrom, bottom: footTop, top: porchTop })
    foot(w, halfway, porchFrom, L)
    for (const i of [4, 5, 6, 7]) {
      groundFloorColumn(w, i, L)
      pane(w, topRow[i], topFloor, 1.85, { surround: trim })
    }
    for (const floor of [groundFloor, middleFloor]) frame(w, 16.9, 27.9, floor, L)
    for (const x of [18.15, 20.9, 23.65, 26.45]) pane(w, x, middleFloor)
    // 0.57 and 7.2 m from the corner, with a narrow pillar between the two
    for (const y of [wide.lower, wide.upper]) for (const x of [31.4, 34.88]) wideWindow(w, x, y, 3.15, L)
    for (const b of [lowBalcony, highBalcony]) {
      const from = Math.max(halfway, b.from)
      balcony(w, { f: from, g: long + out, a: from, b: long }, b, L, { end: b.from > halfway, corner: true })
    }
    // Two aerials on the roof
    for (const [x, h, n] of [[25.2, 2.6, 4], [21.8, 1.9, 3]]) {
      w.post({ x, y: 13, z: -3, r: 0.025, h: h + 0.3, tone: 0x6b4a40, sides: 4, level: MIDDLE })
      for (let i = 0; i < n; i++) w.box({ x, y: 13.1 + h - i * 0.28, z: -3, w: 1.3 - i * 0.16, h: 0.025, d: 0.025, tone: 'graphite', faces: 'fb', level: MIDDLE })
    }
    w.pipe({ x: 28.75, from: 5.2, tone: 'aluminium' })
    w.pipe({ x: 28.4, from: 0.1, to: porchTop, tone: 'bronze' })
    for (const [x, y] of [[28, 10.7], [29.2, 10.75], [27.7, 7.25], [27.75, 3.6], [16.85, 3.55], [18, 4.15], [21.4, 0.14]]) w.aircon({ x, y })

    // The porch: square pillars and dark glass on a grey base
    w.stone({ tone: clad, kind: 'plaster', from: porchFrom, to: long, bottom: landing, top: porchTop })
    w.stone({ tone: base, kind: 'plaster', from: porchFrom, to: long, top: landing, out: 0.25 })
    seams(w, porchFrom, long, [[29.65, 32.6], [33.35, 36.35]], L)
    for (const [l, r] of [[29.65, 32.6], [33.35, 36.35]]) darkBay(w, l, r, L)
    fascia(w, porchFrom, long + out, L)
    machine(w, { x: 31.1, y: landing, z: -0.4, w: 0.98, h: 2.35, d: 0.62, tone: red, head: 0xc4c5c1, text: 'ԲԱՆԿՈՄԱՏ', ink: '#8e2226' }, L)
    // A small landing before the machine and five steps down to the crossing
    const [a, b, deepness] = [30.3, 32.05, 1.2]
    w.box({ x: (a + b) / 2, y: -0.3, w: b - a, h: landing + 0.3, d: deepness, tone: base, kind: 'plaster', faces: 'flt' })
    for (let i = 0; i < 4; i++) w.box({ x: b + (i + 0.5) * 0.28, y: -0.3, w: 0.28, h: 0.3 + landing * (1 - (i + 1) / 5), d: deepness, tone: base, kind: 'plaster', faces: 'frt' })
    w.solid({ x: (a + b) / 2, z: deepness / 2, w: b - a, d: deepness, h: landing, name: 'steps' })
    w.solid({ x: b + 0.56, z: deepness / 2, w: 1.12, d: deepness, h: 0.6, name: 'steps' })
    const z = deepness - 0.06,
      steel = { tone: 'aluminium', kind: 'metal', sides: 4, level: MIDDLE }
    for (const [v, r] of [[0.95, 0.026], [0.68, 0.014], [0.45, 0.014], [0.22, 0.014]]) {
      const o = { ...steel, level: r > 0.02 ? MIDDLE : NEAR }
      w.limb([a + 0.05, landing + v, z], [b, landing + v, z], r, r, o)
      w.limb([b, landing + v, z], [b + 1.2, landing + v - 0.86, z], r, r, o)
      w.limb([a + 0.05, landing + v, 0.3], [a + 0.05, landing + v, z], r, r, o)
    }
    for (const [x, y] of [[a + 0.05, landing], [(a + b) / 2, landing], [b, landing], [b + 0.56, 0.42], [b + 1.16, 0]]) w.post({ x, y, z, r: 0.02, h: 0.95, ...steel })
  },
  recess(w, kit) {
    const L = kit.levels,
      { MIDDLE, NEAR } = L
    shell(w, { bottom: porchTop, ends: [1, 0] }, L)
    for (const y of [wide.lower, wide.upper]) wideWindow(w, 1.14, y, 1.45, L, [0])
    for (const b of [lowBalcony, highBalcony]) balcony(w, { f: -out, g: deep, a: -0.03, b: deep }, b, L)
    w.stone({ tone: clad, kind: 'plaster', bottom: landing, top: porchTop })
    w.stone({ tone: base, kind: 'plaster', top: landing })
    const door = [0.5, 1.72]
    seams(w, 0, deep, [door], L)
    darkBay(w, ...door, L, true)
    fascia(w, -out, deep, L, 0)
    // The gold plate beside the door. Only the name, in plain letters. The map data of
    // December 2026 still has the committee at this address.
    w.box({ x: 2.18, y: 2.4, w: 0.62, h: 0.86, d: 0.03, tone: 'brass', kind: 'metal', level: MIDDLE })
    w.sheet(2.18, 2.43, 0.036, 0.56, 0.8, 0xcdb27a, NEAR, 'metal')
    for (const [i, text] of ['ՀԱՅԱՍՏԱՆԻ', 'ԱԶԳԱՅԻՆ', 'ՕԼԻՄՊԻԱԿԱՆ', 'ԿՈՄԻՏԵ'].entries()) {
      const y = 3 - i * 0.16
      w.words([[1.92, y, 0.042], [2.44, y, 0.042], [2.44, y + 0.14, 0.042], [1.92, y + 0.14, 0.042]], { text, fg: '#26324f', w: 0.52, h: 0.14, level: NEAR })
    }
    // The platform before the door, with the steps cut into its right half
    const front = 1.95,
      [l, r, wall] = [1.1, 2.45, deep],
      top = 0.75
    const block = (u, v, y, z) => w.box({ x: (u + v) / 2, y: -0.3, w: v - u, h: y + 0.3, d: z, tone: base, kind: 'plaster', faces: 'flrt' })
    block(-0.25, l, landing, front)
    block(l, wall, landing, top)
    for (let i = 0; i < 4; i++) block(l, r, landing * (1 - (i + 1) / 5), top + 0.3 * (i + 1))
    // A sloping kerb between the steps and the blank wall
    w.quad([[r, 0.1, front + 0.1], [wall, 0.1, front + 0.1], [wall, landing + 0.06, top], [r, landing + 0.06, top]], trim, { kind: 'plaster' })
    w.quad([[r, -0.1, top], [r, 0.1, front + 0.1], [r, landing + 0.06, top], [r, landing + 0.06, top]], trim, { kind: 'plaster' })
    w.solid({ x: (l - 0.25) / 2, z: front / 2, w: l + 0.25, d: front, h: landing, name: 'steps' })
    w.solid({ x: (l + wall) / 2, z: front / 2, w: wall - l, d: front, h: landing, name: 'steps' })
    kit.doors.push({ ...w.at(1.7, front + 0.75), name: 'entrance' })
    flag(w, { x: 1.55, y: 5.5, z: out, tip: [0.75, 1.45, 0.95] }, L)
  },
  blank(w, kit) {
    const L = kit.levels
    shell(w, { ends: [0, 1] }, L)
    // The sheets of the porch end under the edge of the balcony.
    w.box({ x: out / 2, y: landing, w: out, h: porchTop - landing, d: 0.03, tone: clad, kind: 'plaster', faces: 'fr' })
    for (const y of courses) w.sheet(out / 2, y, 0.044, out, 0.02, joint, L.MIDDLE)
    w.pipe({ x: 1.95, from: 4.75, tone: 0xd6d4cb })
    w.box({ x: 2.46, y: 4.6, z: 0.05, w: 1.1, h: 0.11, d: 0.1, tone: 0xd6d4cb, kind: 'metal', level: L.MIDDLE })
    flag(w, { x: 1.62, y: 3.25, z: 0.06, tip: [-0.42, 1.35, 0.75] }, L)
    flag(w, { x: 1.66, y: 3.25, z: 0.06, tip: [0.45, 1.3, 0.85] }, L)
    // A round plate with the street and the number
    const p = { x: 2.4, y: 3.95, z: 0.05 }
    disc(w, p, 0.4, 0x6d2430, L.MIDDLE)
    w.sheet(p.x, p.y - 0.12, 0.065, 0.76, 0.24, 'white', L.MIDDLE)
    w.words([[p.x - 0.34, p.y - 0.11, 0.075], [p.x + 0.34, p.y - 0.11, 0.075], [p.x + 0.34, p.y + 0.11, 0.075], [p.x - 0.34, p.y + 0.11, 0.075]], { text: 'ԱԲՈՎՅԱՆ 9', fg: '#6d2430', w: 0.68, h: 0.22, level: L.NEAR })
  },
  toTumanyan(w, kit) {
    const L = kit.levels,
      { MIDDLE } = L
    shell(w, { ends: [1, 0] }, L)
    // A strip of four panes, almost at the corner
    const x = 0.72,
      width = 0.78,
      [lo, hi] = [4.9, 11.3],
      z = -0.2
    w.hole({ x, y: lo, w: width, h: hi - lo, depth: 0.2 })
    for (let i = 0; i < 4; i++) bare(w, x, lo + (i / 4) * (hi - lo), z, width, (hi - lo) / 4, true)
    for (const s of [-1, 1]) w.sheet(x + s * (width / 2 - 0.04), lo, z + 0.03, 0.08, hi - lo, 'white', MIDDLE)
    for (let i = 0; i <= 4; i++) w.sheet(x, lo + (i / 4) * (hi - lo - 0.12), z + 0.032, width, 0.12, 'white', MIDDLE)
    w.pipe({ x: 0.14, from: 0.15, to: 4.7, tone: 0xd6d4cb })
    w.pipe({ x: w.length - 0.08, tone: 0xd6d4cb })
    // Four machines in a row, without the names of their owners
    machine(w, { x: 1.05, w: 1.15, h: 2.45, d: 0.7, tone: 0xc9cbc8, head: 0xb3b6b5, low: 0x27375f, text: 'ԲԱՆԿՈՄԱՏ', ink: '#27375f' }, L)
    machine(w, { x: 2.25, w: 1, h: 2.3, d: 0.6, tone: 0xbd3f22, head: 0x8e2318, text: 'ՎՃԱՐՈՒՄՆԵՐ' }, L)
    machine(w, { x: 3.3, w: 0.85, h: 2.2, d: 0.55, tone: black, head: black, glow: 0x59c43c, text: 'ՎՃԱՐՈՒՄՆԵՐ' }, L)
    machine(w, { x: 5.2, w: 1.1, h: 2.2, d: 0.7, tone: 0xc9cbc8, head: 0x2f7a4a, low: 0x8d9290, text: 'ԲԱՆԿՈՄԱՏ' }, L)
    w.solid({ x: 2.1, z: 0.35, w: 3.3, d: 0.7, h: 2.3, name: 'machines' })
    w.solid({ x: 5.2, z: 0.35, w: 1.1, d: 0.7, h: 2.2, name: 'machine' })
  },
  // Metres here count from the corner with Abovyan, as in the photograph.
  lane(w, kit) {
    const L = kit.levels,
      x = (s) => w.length - s
    shell(w, { bottom: 0.9, ends: [0, 1] }, L)
    w.stone({ tone: footTone, kind: 'plaster', top: 0.9, out: 0.03 })
    // Here each window has its own frame, closed below too
    const framed = (s, { y, h }, width, more) => {
      pane(w, x(s), { y, h }, width, { surround: trim, ...more })
      w.box({ x: x(s), y: y - 0.15, w: width + 0.3, h: 0.15, d: 0.06, tone: trim, level: L.MIDDLE })
    }
    // Tall narrow windows of a staircase
    framed(1.5, { y: 3.6, h: 3.4 }, 0.72, { panes: 'one' })
    framed(1.5, { y: 7.35, h: 3.65 }, 0.72, { panes: 'one' })
    w.sheet(x(1.5), 9.05, -0.2, 0.72, 0.5, 'white', L.MIDDLE)
    w.pipe({ x: x(2.75), tone: 'aluminium' })
    w.pipe({ x: x(0.12), to: 4.53, tone: 'aluminium' })
    // A fat air duct from the cellar kitchen to the roof
    w.post({ x: x(4.7), y: 3.2, z: 0.24, r: 0.17, h: 10.3, tone: 'aluminium', kind: 'metal', sides: 8 })
    w.limb([x(4.7), 3.25, 0.24], [x(4.7), 2.95, -0.05], 0.17, 0.17, { sides: 8, tone: 'aluminium', kind: 'metal', level: L.MIDDLE })
    for (const s of [7.2, 10.3, 13.4, 16.4]) for (const floor of [groundFloor, middleFloor, topFloor]) framed(s, floor, 1.45)
    for (const [s, y] of [[5.6, 6.3], [5.6, 7.05], [8.7, 9.9], [11.85, 6.4]]) w.aircon({ x: x(s), y })
    w.pipe({ x: x(9.1), tone: 'steel' })
  },
  pavement(w, kit) {
    // Four trees at the kerb, none before the shop and the porch
    for (const [x, h, wide] of [[12.4, 11.2, 0.2], [18.2, 9.9, 0.21], [22.9, 11.4, 0.18], [26.9, 9.6, 0.21]]) w.tree({ x, z: 7, h, wide, tone: 0x5f7440 })
    for (const [x, z] of [[0.9, 4.4], [20.8, 6.9]]) w.lantern({ x, z })
    poster(w, 3.6, 5.6, ['ԵՐԵՎԱՆ', 'իմ քաղաք'], 0x3f8a3a, kit.levels)
    poster(w, 24.8, 6.8, ['ՀԱՄԵՐԳ', 'այս շաբաթ'], 0xd5d8dc, kit.levels, '#28335c')
    w.bench({ x: 16.3, z: 6.6, tone: 'walnut' })
  },
  crossing(w, kit) {
    const { MIDDLE } = kit.levels
    w.lantern({ x: 47.4, z: 4.2 })
    w.tree({ x: 47.4, z: 0.6, h: 10.5, wide: 0.17, tone: 0x6f7a3c })
    shrub(w, 46, 4.5, kit.levels)
    w.bin({ x: 47.2, z: -3.4 })
    for (const [x, z, text, small] of [[45.4, 6, 'arrow'], [41.6, 6.8, 'P', 'ՎՃԱՐՈՎԻ']]) {
      const s = w.spot(x, z, -50)
      s.solid({ w: 0.2, d: 0.2, h: 2.5, name: 'sign post' })
      s.post({ r: 0.035, h: 3.1, tone: 'steel', kind: 'metal', level: MIDDLE })
      s.box({ y: 2.45, z: 0.04, w: 0.66, h: 0.66, d: 0.03, tone: 'white', faces: 'flrtbk', level: MIDDLE })
      s.sheet(0, 2.48, 0.082, 0.6, 0.6, 0x1f4b94, MIDDLE)
      if (text === 'arrow') {
        s.sheet(0, 2.54, 0.095, 0.1, 0.3, 'white', MIDDLE)
        s.quad([[-0.16, 2.82, 0.095], [0.16, 2.82, 0.095], [0, 3.02, 0.095], [0, 3.02, 0.095]], 'white', { level: MIDDLE })
      } else {
        s.words([[-0.28, 2.5, 0.095], [0.28, 2.5, 0.095], [0.28, 3.06, 0.095], [-0.28, 3.06, 0.095]], { text, w: 0.56, h: 0.56, fg: '#ffffff', level: MIDDLE })
        s.sign({ x: 0, y: 2.1, z: 0.04, w: 0.62, h: 0.28, text: small, bg: 'white', fg: '#333333' })
      }
    }
  },
}

// Joints between the beige sheets. open: where the glass is.
function seams(w, from, to, open, { MIDDLE }) {
  const walls = []
  let x = from
  for (const [l, r] of [...open, [to, to]]) {
    walls.push([x, l])
    x = r
  }
  const top = courses.at(-1)
  for (const [l, r] of walls) if (r - l > 0.05) for (const y of courses) if (y < top) w.sheet((l + r) / 2, y, 0.012, r - l, 0.02, joint, MIDDLE)
  w.sheet((from + to) / 2, top, 0.012, to - from, 0.02, joint, MIDDLE)
}
function darkBay(w, l, r, { MIDDLE, NEAR }, door = false) {
  const x = (l + r) / 2,
    width = r - l,
    z = -0.5,
    h = 4.2 - landing
  w.hole({ x, y: landing, w: width, h, depth: 0.5, tone: clad })
  // Tinted panes, nearly black in the picture. Only the door lets one see the lobby.
  if (door) w.glass(x, landing, z, width, h, { goods: 'lobby', depth: 5, near: false })
  else for (const [lo, hi, tone] of [[landing, 3.2, 0x33383c], [3.2, landing + h, 0x4d565d]]) w.sheet(x, lo, z, width, hi - lo, tone, undefined, 'metal')
  const strip = (u, y, sw, sh, level = MIDDLE) => w.sheet(u, y, z + 0.03, sw, sh, 'iron', level, 'metal')
  for (const s of [-1, 1]) strip(x + s * (width / 2 - 0.04), landing, 0.08, h)
  for (const y of [landing, 3.2, 4.12]) strip(x, y, width, 0.09)
  strip(x, landing, 0.09, door ? 2.35 : h)
  if (!door) return
  // Curved steel handles, bent outwards from the middle
  for (const s of [-1, 1])
    for (const [y, v, p, q] of [[1.5, 1.9, 0.07, 0.15], [1.9, 2.3, 0.15, 0.15], [2.3, 2.7, 0.15, 0.07]])
      w.limb([x + s * p, y, z + 0.09], [x + s * q, v, z + 0.09], 0.018, 0.018, { sides: 4, tone: 'aluminium', kind: 'metal', level: NEAR })
}
// The beige sheets go round the edge and the underside of the lower balcony. Small
// lamps sit in it. start: where the underside begins, only one side may draw the corner.
function fascia(w, from, to, { MIDDLE, NEAR }, start = from) {
  const x = (from + to) / 2,
    l = to - from,
    { lo, hi } = lowBalcony,
    n = Math.round(l / 0.95)
  w.sheet(x, lo - 0.02, out + 0.02, l + 0.02, hi - lo + 0.02, clad, undefined, 'plaster')
  w.quad([[start, lo - 0.02, 0], [to, lo - 0.02, 0], [to, lo - 0.02, out + 0.02], [start, lo - 0.02, out + 0.02]], clad, { shade: 0.7 })
  for (let i = 1; i < n; i++) w.sheet(from + (i / n) * l, lo - 0.02, out + 0.024, 0.02, hi - lo + 0.02, joint, NEAR)
  for (let i = 0; i < n; i += 3) {
    const u = from + ((i + 0.5) / n) * l,
      y = lo - 0.03
    if (u > start) w.quad([[u - 0.07, y, 0.5], [u + 0.07, y, 0.5], [u + 0.07, y, 0.64], [u - 0.07, y, 0.64]], 0xffe2ad, { kind: 'glow', level: MIDDLE })
  }
}
// A cash or payment machine. y is its foot above the pavement, z its back.
function machine(w, { x, y = 0, z = 0, w: width, h, d, tone, head, low = null, glow = null, text, ink = '#f4ecdc' }, { MIDDLE, NEAR }) {
  const f = z + d,
    top = 0.3
  w.box({ x, y, z, w: width, h: h - top, d, tone, kind: 'metal' })
  w.sign({ x, y: y + h - top, z: f - 0.07, w: width, h: top, text, bg: head, fg: ink, lit: true })
  w.box({ x, y: y + h - top, z, w: width, h: top, d: d - 0.07, tone: head, faces: 'lrt', level: MIDDLE })
  if (low !== null) w.sheet(x, y, f + 0.012, width, 0.85, low, MIDDLE)
  if (glow !== null) w.sheet(x, y + 0.95, f + 0.012, width * 0.72, 0.95, glow, MIDDLE, 'glow')
  w.sheet(x, y + 0.98, f + 0.024, width * 0.62, 0.87, 0x2b2e33, MIDDLE)
  w.sheet(x, y + 1.42, f + 0.034, width * 0.4, 0.32, 0x7f9db4, NEAR, 'glow')
  w.box({ x, y: y + 1.05, z: f, w: width * 0.42, h: 0.05, d: 0.14, tone: 'steel', kind: 'metal', level: NEAR })
}
// A loose shrub: thin stems from one root with small leaves all the way up.
function shrub(w, x, z, { CAST }) {
  const s = w.spot(x, z)
  s.solid({ w: 0.6, d: 0.6, h: 1.4, name: 'shrub' })
  for (let i = 0; i < 9; i++) {
    const h = 1.2 + 0.7 * noise(i + 3),
      lean = 0.3 + 0.5 * noise(i * 5 + 1),
      on = (t, up) => [Math.cos(i * 2.4) * lean * t, h * up, Math.sin(i * 2.4) * lean * t]
    s.limb([0, 0, 0], on(0.4, 0.5), 0.02, 0.014, { sides: 3 })
    s.limb(on(0.4, 0.5), on(1, 1), 0.014, 0.005, { sides: 3, level: CAST })
    for (let k = 0; k < 4; k++) {
      const t = 0.35 + 0.2 * k + 0.12 * noise(i * 7 + k),
        size = 0.13 + 0.08 * noise(i * 3 + k),
        // the stem bends at 0.4 of its way out and half its height
        [u, v, d] = on(t, t < 0.4 ? t * 1.25 : 0.5 + (t - 0.4) / 1.2),
        a = Math.cos(i * 1.7 + k * 2.1) * size,
        b = Math.sin(i * 1.7 + k * 2.1) * size
      s.leaves([[u - a, v - size, d - b], [u + a, v - size, d + b], [u + a, v + size, d + b], [u - a, v + size, d - b]], 0x66793f, 'twigs')
    }
  }
}
// The flag of Armenia hanging from a slanting pole. tip: where the pole ends.
function flag(w, { x, y, z, tip }, { MIDDLE }) {
  const end = [x + tip[0], y + tip[1], z + tip[2]]
  w.limb([x, y, z], end, 0.018, 0.014, { sides: 4, tone: 'steel', kind: 'metal', level: MIDDLE })
  w.box({ x, y: y - 0.12, z: z - 0.05, w: 0.08, h: 0.2, d: 0.1, tone: 'iron', level: MIDDLE })
  const on = (t, fall, fold) => [x + tip[0] * t + fold[0] * fall, y + tip[1] * t - fall, z + tip[2] * t + fold[1] * fall]
  const folds = [
    [0, 0.62, [-0.1, -0.12], [-0.1, -0.12]],
    [0.62, 1.15, [-0.1, -0.12], [-0.02, -0.2]],
  ]
  for (const [i, tone] of [0xb3262e, 0x2f4790, 0xd98a2b].entries()) {
    const t = 0.98 - i * 0.19
    for (const [a, b, p, q] of folds) w.quad([on(t - 0.19, b, q), on(t, b, q), on(t, a, p), on(t - 0.19, a, p)], tone, { kind: 'cloth', level: MIDDLE })
  }
}
// A lit poster box high up on one post, read while walking along the street.
function poster(w, x, z, [text, small], bg, { MIDDLE }, fg = '#f6f3e8') {
  const s = w.spot(x, z, 90)
  s.solid({ w: 0.3, d: 0.3, h: 2.4, name: 'poster' })
  s.box({ x: 0, z: -0.09, w: 0.16, h: 4.75, d: 0.18, tone: black, kind: 'metal', faces: 'flrkt' })
  s.box({ x: -0.72, y: 2.55, z: -0.11, w: 1.32, h: 2.1, d: 0.22, tone: black, kind: 'metal', faces: 'flrktb' })
  for (const k of [-1, 1]) {
    const p = (u, y) => [-0.72 + k * u, y, k * 0.125]
    s.words([p(-0.58, 2.64), p(0.58, 2.64), p(0.58, 4.56), p(-0.58, 4.56)], { text: text + '\n' + small, bg, fg, font: 'poster', w: 1.16, h: 1.92, lit: true, level: MIDDLE })
  }
}
// The tall panel on the blank end. In 2021 it showed a sports event. This one is ours.
function banner(w, { MIDDLE, NEAR }) {
  const x = 1.92,
    [lo, hi] = [4.85, 11.62],
    z = 0.09
  w.box({ x, y: lo, w: 3.2, h: hi - lo, d: 0.08, tone: 0xd3d3cc, faces: 'flrtb' })
  pictures.football(w, { x, y: 10.35, z }, 0.72, MIDDLE)
  w.words([[x - 1.3, 8.45, z], [x + 1.3, 8.45, z], [x + 1.3, 9.35, z], [x - 1.3, 9.35, z]], { text: 'ՍՊՈՐՏ', fg: '#33706e', w: 2.6, h: 0.9 })
  for (const [i, tone] of [0x2f7f86, 0xd9b53a, 0x7fae3e].entries()) w.sheet(x, 8.2 - i * 0.16, z, 2.3, 0.09, tone, MIDDLE)
  for (const [i, [u, y, r, tone]] of [[-0.35, 6.55, 0.78, 0x8fb83c], [0.5, 6.1, 0.72, 0xc9c43a], [0.62, 6.95, 0.42, 0x59a99a], [-1, 5.75, 0.26, 0x4fae76], [-0.55, 5.45, 0.2, 0x8fb83c], [1.15, 5.45, 0.16, 0xc9c43a], [-1.15, 7.15, 0.14, 0x59a99a]].entries()) disc(w, { x: x + u, y, z }, r, tone, MIDDLE, 0.008 * i)
  pictures.basketball(w, { x: x + 0.52, y: 6.2, z: z + 0.06 }, 0.36, NEAR)
  pictures.racket(w, { x: x - 0.45, y: 6.5, z: z + 0.06 }, 0.5, NEAR)
  for (const u of [-0.8, 0.8]) w.lamp({ x: x + u, y: 11.98, style: 'spot' })
}
// The black shop front. The picture of 2021 is too old for its name.
function shop(w, { MIDDLE, NEAR }) {
  const x = 2.5,
    f = 0.75
  w.box({ x: 2.48, y: 3.12, w: 4.9, h: 1.08, d: f, tone: black, faces: 'flrtb' })
  w.box({ x: 2.48, y: 4.2, w: 4.94, h: 0.07, d: f + 0.03, tone: red, faces: 'flrt' })
  w.sign({ x: 2.48, y: 3.36, z: f, w: 4.5, h: 0.62, text: 'ՍՊՈՐՏԱՅԻՆ ԱՊՐԱՆՔՆԵՐ', style: 'letters', fg: '#eceae4' })
  w.door({ x, w: 1.55, h: 2.2, y: 0.3, fanlight: 0.42, style: 'glass', leaves: 2, frame: red, goods: 'shoes', surround: footTone, steps: base })
  w.sheet(x, 1.95, -0.262, 1.43, 0.34, red, MIDDLE)
  for (const [u, set] of [[0.62, ['football', 'hoop', 'barbell']], [4.34, ['basketball', 'racket', 'medal']]]) {
    w.box({ x: u, y: 0.42, w: 1.1, h: 2.7, d: 0.07, tone: black, faces: 'flrt' })
    for (const [i, name] of set.entries()) pictures[name](w, { x: u, y: 2.55 - i * 0.78, z: 0.075 }, 0.25, NEAR, black)
  }
  for (const u of [0.7, 2.5, 4.3]) w.quad([[u - 0.16, 3.115, 0.4], [u + 0.16, 3.115, 0.4], [u + 0.16, 3.115, 0.52], [u - 0.16, 3.115, 0.52]], 0xfff1d6, { kind: 'glow', level: MIDDLE })
}
