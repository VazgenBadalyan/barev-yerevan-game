// Two neighbours of dark tuff at the metro court. Nalbandyan 46 comes first, number 48
// follows in the second half of the file.
// Nalbandyan 46: two floors of nearly black tuff, 3 + 1 + 3 windows, a balcony over
// the door, and behind an iron parapet a red-brown attic with a gable in its middle.
//
// Measured in four photographs of March 2019 taken from across the street, solved
// together with the mapped length of the wall (17.61 m) as the scale. The windows fit
// to about 5 cm, the heights above the pavement to about 15 cm. Three more, taken on
// the pavement, show the door, the balcony, the ornaments and the planting.
// Smaller than in the photographs: the steps and the beds. The real pavement is about
// two metres deeper than the one in the game.
// Not here: the dark office house with the round column, right of this one. The game
// has the metro court there. Guesses: how far the attic goes back, its sides, its roof.
import { noise } from '../kit.js'

const house = 31855158
const bank = 31855159 // number 48
const long = 58.21
export const takes = [[house, 4], [bank, 14]]
export const places = [
  { name: 'Nalbandyan 46, wall', wall: [house, 4], part: 'front' },
  { name: 'Nalbandyan 46, ornaments', wall: [house, 4], part: 'trim' },
  { name: 'Nalbandyan 46, attic', wall: [house, 4], part: 'attic' },
  { name: 'Nalbandyan 46, steps and beds', wall: [house, 4], part: 'pavement' },
  ...[0, 1].flatMap((half) => {
    const side = half ? 'right half' : 'left half'
    return [
      { name: 'Nalbandyan 48, ' + side, wall: [bank, 14], part: 'bankWalls', half },
      { name: 'Nalbandyan 48, ornaments, ' + side, wall: [bank, 14], part: 'bankTrim', half },
      { name: 'Nalbandyan 48, roof, ' + side, wall: [bank, 14], part: 'bankRoof', half },
    ]
  }),
]
export function build(at, place, kit) {
  parts[place.part](at, kit, place.half)
}

const tuff = 0x514c47 // nearly black, a little brown
const worn = 0x625c55 // the same on edges, where rain and dust have bleached it
const pale = 0x857d74 // upper edges of the cut blocks
const deep = 0x2f2b28 // joints and sunk panels
const wine = 0x62504f // the attic, a dull red-brown
const wood = 0x5a4334 // window frames of both floors
const zinc = 0x6f7a80
const copper = 0x5d7467 // green flashing beside the attic windows
const slab = 0x5b5c59 // polished foot and steps

// Middles of the seven columns. The fourth is the door with the balcony above it.
const columns = [2.06, 3.81, 5.57, 8.76, 11.89, 13.65, 15.4]
const door = columns[3]
const low = { y: 1.74, h: 1.92, w: 1.1 }
const high = { y: 6.1, h: 1.83, w: 1.08 }
const threshold = 1
const lintel = 3.67
// Cut strips at the corners and on both sides of the door.
const strips = [0.35, 7.2, 10.32, 17.2]
// Rooms behind the windows of both floors: lit walls, and curtains in between.
const rooms = ['lobby', 'home', 'lobby', 'home', 'home', 'lobby', 'home']
// The wall between the strips.
const bays = [[0.7, 6.87], [7.53, 9.99], [10.65, 16.87]]
const foot = 1.05,
  belt = 4.43, // band with the circles
  middle = 5.31, // top of the cornice between the floors
  string = 8.5,
  eaves = 9.6, // top of the main cornice
  rim = 10.6 // top of the parapet
// Stone posts of the parapet, the wide one in the middle. Iron stands between them.
const posts = [[0, 0.95], [2.55, 3.45], [4.35, 5.25], [6.88, 10.7], [12.35, 13.25], [14.15, 15.05], [16.35, 17.61]]
const openings = posts.slice(1).map(([to], i) => [posts[i][1], to])

const parts = {
  front(w, { levels }) {
    w.stone({ tone: tuff, course: 0.35 })
    // Large polished slabs with light joints.
    w.plinth({ tone: slab, kind: 'ashlar', course: 0.5, top: foot, out: 0.1 })
    for (const [from, to] of [[0, door - 0.7], [door + 0.7, w.length]]) w.band({ y: foot, h: 0.09, out: 0.14, tone: worn, from, to })
    for (const [i, x] of columns.entries()) {
      if (x === door) continue
      sash(w, { x, ...low, seed: i, goods: rooms[i] }, levels)
      sash(w, { x, ...high, seed: i + 9, goods: rooms[6 - i] }, levels)
    }
    sash(w, { x: door, y: 5.5, h: 2.43, w: 1.2, seed: 4, goods: 'home' }, levels)
    entrance(w, levels)
    // Small windows of the cellar in the foot (the left one half hidden in the photo).
    for (const x of [1.95, 11.75]) {
      w.hole({ x, y: 0.3, w: 0.95, h: 0.42, depth: 0.22 })
      w.sheet(x, 0.3, -0.22, 0.95, 0.42, 'iron')
    }
    // The parapet is open between its posts.
    for (const [from, to] of openings) {
      const [x, h] = [(from + to) / 2, rim - eaves - 0.1]
      w.hole({ x, y: eaves + 0.1, w: to - from, h, depth: 0.3 })
      // Stands for the wall of the attic. Without it one looks under the old roof.
      w.sheet(x, eaves + 0.1, -0.3, to - from, h, 0x5a4a49, levels.ALWAYS, 'plaster')
      grating(w, from, to, levels)
    }
    balcony(w, levels)
    pipes(w)
    corner(w, levels)
  },
  trim(w, { levels }) {
    for (const x of strips) strip(w, x, levels)
    mouldings(w, levels)
    for (const x of columns) {
      medallion(w, x, levels)
      crown(w, x, x === door ? 1.29 : low.w, levels)
      if (x === door) continue
      apron(w, x, levels)
      architrave(w, x, levels)
    }
    parapet(w, levels)
    stains(w, levels)
    for (const x of [2.99, 4.67, 7.2, 10.3, 12.71, 16.96]) floodlight(w, x, Math.abs(x - door) < 2 ? 1.32 : 0.95, levels)
    // Plates beside the door and the old stone number, as worn as in the photo.
    for (const x of [7.2, 10.32]) {
      w.box({ x, y: 2.82, z: 0.085, w: 0.42, h: 0.45, d: 0.03, tone: 0xd4d0c8, level: levels.MIDDLE })
      face(w, x, 2.82, 0.13, 0.42, 0.45, { text: 'ՆԱԼԲԱՆԴՅԱՆ\n46', bg: 0xd4d0c8, fg: '#5a2a2a' })
    }
    face(w, 17.05, 2.66, 0.13, 0.36, 0.25, { text: '46', bg: 0x9a8d7a, fg: '#2b2420', border: true })
  },
  attic,
  bankWalls,
  bankTrim,
  bankRoof,
  pavement(w, kit) {
    stairs(w, kit)
    beds(w, kit.levels)
  },
}

// ---- Small tools ----
function face(w, x, y, z, width, h, words) {
  w.words([[x - width / 2, y, z], [x + width / 2, y, z], [x + width / 2, y + h, z], [x - width / 2, y + h, z]], { w: width, h, ...words })
}
// A block that hangs at the wall and gets wider or narrower upwards. The street lies in
// the shade, so the faces that look down are drawn darker, the others lighter.
function taper(w, x, y, h, below, above, tone, level) {
  const [a, b] = [below / 2, above / 2],
    [c, d] = [below, above].map((v) => 0.06 + v * 0.5),
    t = y + h,
    o = { level, shade: above > below + 0.02 ? 0.72 : above < below - 0.02 ? 1.3 : 1.1 }
  w.quad([[x - a, y, c], [x + a, y, c], [x + b, t, d], [x - b, t, d]], tone, o)
  w.quad([[x - a, y, 0], [x - a, y, c], [x - b, t, d], [x - b, t, 0]], tone, o)
  w.quad([[x + a, y, c], [x + a, y, 0], [x + b, t, 0], [x + b, t, d]], tone, o)
}
// A long stone cut like a gem.
function gem(w, x, y, width, h, z, d, tone, level) {
  const [l, r, t, m] = [x - width / 2, x + width / 2, y + h, y + h / 2],
    [a, b, f] = [l + h / 2, r - h / 2, z + d],
    o = { level }
  w.quad([[l, y, z], [r, y, z], [b, m, f], [a, m, f]], tone, { ...o, shade: 0.75 })
  w.quad([[a, m, f], [b, m, f], [r, t, z], [l, t, z]], tone, { ...o, shade: 1.3 })
  w.quad([[l, y, z], [a, m, f], [a, m, f], [l, t, z]], tone, o)
  w.quad([[b, m, f], [r, y, z], [r, t, z], [b, m, f]], tone, o)
}
// A flat iron ring, a part of one or, with shrink, a coil. side: it faces along the wall.
function curl(w, x, y, z, r, level, { side = false, from = 0, to = 1, n = 6, t = 0.02, tone = 'iron', shrink = 0 } = {}) {
  const p = (i, k) => {
    const a = (from + ((to - from) * i) / n) * 2 * Math.PI,
      m = k * (1 - (shrink * i) / n),
      [u, v] = [Math.cos(a) * m, Math.sin(a) * m]
    return side ? [x, y + v, z + u] : [x + u, y + v, z]
  }
  for (let i = 0; i < n; i++) w.quad([p(i, r - t), p(i, r), p(i + 1, r), p(i + 1, r - t)], tone, { level })
}

// ---- Openings ----
// Both front doors mirror the street in the photographs. This is a room without light
// or curtains, the seed was picked for that. A depth of ten more means a dark frame.
const darkGlass = (seed) => ({ goods: 'home', depth: 13.2, seed })
// Brown frame, white at number 48: one pane above, two leaves below.
function sash(w, o, { MIDDLE }) {
  const { x, y, w: width, h, frame = wood } = o,
    bar = y + h * 0.77
  w.window({ ...o, frame, depth: 0.24, panes: 'one', sill: null })
  w.sheet(x, bar, -0.2, width - 0.08, 0.075, frame, MIDDLE)
  w.sheet(x, y, -0.2, 0.1, bar - y, frame, MIDDLE)
}
// One sheet of glass with steel fittings and a long handle.
function entrance(w, { MIDDLE, NEAR }) {
  const width = 1.29,
    h = lintel - threshold,
    z = -0.3
  w.hole({ x: door, y: threshold, w: width, h, depth: 0.3 })
  w.kit.doors.push({ ...w.at(door, 3), name: 'door of number 46' })
  w.glass(door, threshold, z, width, h, darkGlass(11))
  for (const s of [-1, 1]) {
    w.box({ x: door + s * (width / 2 - 0.025), y: threshold, z, w: 0.05, h, d: 0.07, tone: 'iron', faces: 'flr', level: MIDDLE })
    w.sheet(door + s * 0.47, threshold, z + 0.03, 0.014, 2.17, 'iron', NEAR)
    w.box({ x: door + s * 0.41, y: threshold + 2.13, z, w: 0.2, h: 0.09, d: 0.06, tone: 'steel', kind: 'metal', level: NEAR })
  }
  w.box({ x: door, y: lintel - 0.05, z, w: width, h: 0.05, d: 0.07, tone: 'iron', faces: 'fb', level: MIDDLE })
  w.sheet(door, threshold + 2.17, z + 0.03, 0.94, 0.014, 'iron', NEAR)
  w.box({ x: door + 0.4, y: threshold + 0.01, z, w: 0.16, h: 0.07, d: 0.06, tone: 'steel', kind: 'metal', level: NEAR })
  w.box({ x: door - 0.39, y: threshold + 0.5, z: z + 0.04, w: 0.035, h: 1.18, d: 0.05, tone: 'aluminium', kind: 'metal', level: MIDDLE })
}

// ---- Stone ornaments ----
// Nine cut blocks on each floor, a cap, and a plain field above it.
function strip(w, x, { MIDDLE, NEAR }) {
  const width = 0.66
  for (const [from, to] of [[foot + 0.09, 4.05], [middle, string - 0.06]]) {
    w.box({ x, y: from, w: width, h: to - from, d: 0.03, tone: deep, faces: 'flr' })
    const n = 9,
      step = (to - from) / n
    for (let i = 0; i < n; i++) w.box({ x, y: from + i * step + 0.03, w: width, h: step - 0.055, d: 0.085, tone: tuff, kind: 'plaster', faces: 'flr', level: MIDDLE })
    for (let i = 0; i < n; i++) w.box({ x, y: from + (i + 1) * step - 0.045, w: width - 0.02, h: 0.025, d: 0.102, tone: pale, faces: 'ft', level: NEAR })
  }
  w.box({ x, y: 4.05, w: width + 0.06, h: 0.08, d: 0.12, tone: worn, faces: 'flrtb', level: MIDDLE })
  w.box({ x, y: 4.13, w: width, h: 0.87, d: 0.07, tone: tuff, kind: 'plaster', faces: 'flr' })
  w.box({ x, y: string + 0.1, w: width, h: 0.62, d: 0.07, tone: tuff, kind: 'plaster', faces: 'flr' })
}
function mouldings(w, { MIDDLE, NEAR, FAR }) {
  const l = w.length
  // The cornices step forward over the strips.
  const step = (y, h, out, tone) => {
    for (const x of strips) w.box({ x, y, w: 0.82, h, d: out, tone, faces: 'flrtb', level: MIDDLE })
  }
  for (const [from, to] of bays) {
    const x = (from + to) / 2,
      width = to - from
    // Band with a pale upper edge. The circles sit on it.
    w.box({ x, y: belt, w: width, h: 0.27, d: 0.035, tone: tuff, kind: 'plaster', faces: 'ftb', level: MIDDLE })
    w.box({ x, y: belt + 0.25, w: width, h: 0.03, d: 0.055, tone: worn, faces: 'ft', level: MIDDLE })
    w.box({ x, y: belt - 0.02, w: width, h: 0.03, d: 0.05, tone: deep, faces: 'fb', level: MIDDLE })
    // Sill along the upper floor. The door to the balcony cuts through it.
    for (const [a, b] of from < door && to > door ? [[from, door - 0.66], [door + 0.66, to]] : [[from, to]]) {
      const o = { x: (a + b) / 2, w: b - a }
      w.box({ ...o, y: high.y - 0.1, h: 0.1, d: 0.17, tone: worn, faces: 'flrtb' })
      w.box({ ...o, y: high.y - 0.17, h: 0.07, d: 0.09, tone: tuff, faces: 'flrb', level: MIDDLE })
    }
    // Field with cut corners under the main cornice.
    w.box({ x, y: 8.72, w: width - 0.3, h: 0.36, d: 0.035, tone: tuff, kind: 'plaster', faces: 'flrtb', level: MIDDLE })
    w.box({ x, y: 8.8, w: width - 0.14, h: 0.2, d: 0.034, tone: tuff, kind: 'plaster', faces: 'flr', level: NEAR })
    w.box({ x, y: 8.69, w: width - 0.3, h: 0.03, d: 0.05, tone: worn, faces: 'ftb', level: MIDDLE })
  }
  // Between the floors, on teeth.
  w.box({ x: l / 2, y: 4.99, w: l, h: 0.17, d: 0.08, tone: deep, faces: 'fb' })
  w.box({ x: l / 2, y: 5.16, w: l, h: 0.08, d: 0.24, tone: tuff, faces: 'flrb' })
  w.box({ x: l / 2, y: 5.24, w: l, h: middle - 5.24, d: 0.31, tone: worn, faces: 'flrtb' })
  step(5.15, middle - 5.14, 0.38, worn)
  const n = Math.round(l / 0.21)
  for (let i = 0; i < n; i++) w.box({ x: ((i + 0.5) * l) / n, y: 5.03, z: 0.08, w: 0.11, h: 0.13, d: 0.12, tone: worn, faces: 'flrb', level: NEAR })
  w.sheet(l / 2, 5.03, 0.12, l, 0.06, tuff, FAR)
  w.band({ y: string, h: 0.1, out: 0.12, tone: worn })
  w.band({ y: string - 0.08, h: 0.08, out: 0.06, tone: tuff })
  step(string - 0.04, 0.15, 0.18, worn)
  w.cornice({ y: eaves, h: 0.44, out: 0.4, tone: worn })
  step(eaves - 0.27, 0.28, 0.47, worn)
}
// Where rain has washed lime out of the joints: [x, y, width, height]
function stains(w, { MIDDLE }) {
  for (const [x, y, width, h] of [[1.5, 8.98, 0.5, 0.17], [1.75, 8.84, 0.62, 0.14], [1.15, 8.8, 0.3, 0.2], [3.72, 8.4, 0.09, 0.4], [1.2, 5.55, 0.12, 0.5], [12.6, 8.95, 0.5, 0.1], [14.1, 8.86, 0.35, 0.12]]) w.sheet(x, y, 0.052, width, h, 0x615a53, MIDDLE, 'plaster')
  for (const [x, h] of [[7.66, 0.42], [8.02, 0.6], [8.2, 0.35], [9.02, 0.5], [9.62, 0.38], [2.85, 0.4], [12.7, 0.35], [14.75, 0.5]]) w.sheet(x, rim - 0.16 - h, 0.096, 0.07 + 0.08 * noise(x), h, 0x5e5750, MIDDLE, 'plaster')
}
function medallion(w, x, { MIDDLE, NEAR }) {
  const o = { x, y: belt + 0.135, upright: true, sides: 14 }
  w.disc({ ...o, z: 0.07, r: 0.235, tone: deep, level: NEAR })
  w.disc({ ...o, z: 0.083, r: 0.2, tone: worn, level: MIDDLE })
  w.disc({ ...o, z: 0.098, r: 0.15, tone: tuff, level: NEAR })
}
// Frame of an opening. At its top it steps outwards, like ears.
function eared(w, x, width, from, to, { MIDDLE }) {
  const ear = to - 0.32
  for (const s of [-1, 1]) {
    const box = (u, y, size, top, d, tone) => w.box({ x: x + s * (width / 2 + u + size / 2), y, w: size, h: top - y, d, tone, faces: 'flrb', level: MIDDLE })
    box(0, from, 0.16, to, 0.045, tuff)
    box(0.12, from, 0.05, ear, 0.085, worn)
    box(0.16, ear, 0.06, to + 0.12, 0.045, tuff)
    box(0.19, ear, 0.05, to + 0.12, 0.085, worn)
  }
  w.box({ x, y: to, w: width + 0.4, h: 0.13, d: 0.045, tone: tuff, faces: 'f', level: MIDDLE })
}
// A flat arch, and a vase of stone that hangs from a small capital.
function crown(w, x, width, levels) {
  const { MIDDLE, NEAR } = levels,
    to = lintel,
    half = width / 2
  eared(w, x, width, x === door ? threshold : low.y, to, levels)
  // The arch rises 9 cm in the middle.
  const n = 6,
    r = half + 0.25,
    p = (i) => [x + (i / n - 0.5) * 2 * r, to + 0.12 + 0.09 * (1 - (i / n - 0.5) ** 2 * 4)]
  for (let i = 0; i < n; i++) {
    const [[a, y], [b, v]] = [p(i), p(i + 1)]
    w.quad([[a, y, 0.11], [b, v, 0.11], [b, v + 0.09, 0.11], [a, y + 0.09, 0.11]], worn, { level: MIDDLE })
    w.quad([[a, y + 0.09, 0.11], [b, v + 0.09, 0.11], [b, v + 0.09, 0], [a, y + 0.09, 0]], worn, { level: MIDDLE })
    w.quad([[a, y, 0], [b, v, 0], [b, v, 0.11], [a, y, 0.11]], deep, { level: NEAR })
  }
  // From below: [length, width below, width above]
  let y = to - 0.01
  for (const [h, below, above] of [[0.1, 0.1, 0.27], [0.08, 0.27, 0.13], [0.04, 0.17, 0.17], [0.13, 0.13, 0.34], [0.02, 0.34, 0.2], [0.035, 0.17, 0.17], [0.12, 0.2, 0.42], [0.05, 0.47, 0.47]]) {
    taper(w, x, y, h, below, above, worn, h < 0.045 ? NEAR : MIDDLE)
    y += h
  }
  w.quad([[x - 0.235, y, 0.295], [x + 0.235, y, 0.295], [x + 0.235, y, 0], [x - 0.235, y, 0]], worn, { level: MIDDLE, shade: 1.2 })
}
// Sill on a moulding, and the sunk field with the cut stone below it.
function apron(w, x, { MIDDLE, NEAR }) {
  w.box({ x, y: low.y - 0.13, w: 1.56, h: 0.09, d: 0.22, tone: worn, faces: 'flrtb', level: MIDDLE })
  w.box({ x, y: low.y - 0.21, w: 1.42, h: 0.08, d: 0.13, tone: tuff, faces: 'flrb', level: MIDDLE })
  field(w, x, 1.19, 1, 0.31, { MIDDLE, NEAR })
}
function field(w, x, y, width, h, { MIDDLE, NEAR }) {
  w.sheet(x, y, 0.016, width, h, deep, MIDDLE)
  for (const v of [y - 0.02, y + h - 0.02]) w.box({ x, y: v, w: width + 0.08, h: 0.04, d: 0.045, tone: tuff, faces: 'ftb', level: NEAR })
  for (const s of [-1, 1]) w.box({ x: x + (s * width) / 2, y, w: 0.04, h, d: 0.045, tone: tuff, faces: 'flr', level: NEAR })
  gem(w, x, y + 0.06, width - 0.14, h - 0.12, 0.02, 0.09, worn, MIDDLE)
}
// The upper windows have a straight head.
function architrave(w, x, levels) {
  const top = high.y + high.h
  eared(w, x, high.w, high.y, top, levels)
  w.box({ x, y: top + 0.12, w: high.w + 0.5, h: 0.06, d: 0.11, tone: worn, faces: 'flrtb', level: levels.MIDDLE })
  field(w, x, 5.46, 0.96, 0.3, levels)
}
function parapet(w, { MIDDLE }) {
  w.box({ x: w.length / 2, y: eaves, w: w.length, h: 0.1, d: 0.12, tone: tuff, kind: 'plaster', faces: 'flrt' })
  for (const [from, to] of posts) {
    const x = (from + to) / 2,
      width = to - from,
      last = to > 17 || from < 0.1
    w.box({ x, y: eaves + 0.1, w: width, h: 0.8, d: 0.08, tone: tuff, kind: 'plaster', faces: 'flr' })
    // Slab with a pale rim. At the ends of the wall it does not run past the corner.
    w.box({ x, y: rim - 0.09, z: -0.32, w: width + (last ? 0 : 0.14), h: 0.11, d: 0.5, tone: worn, faces: 'flrtb' })
    w.box({ x, y: rim - 0.15, w: width + (last ? 0 : 0.06), h: 0.06, d: 0.13, tone: deep, faces: 'flrb', level: MIDDLE })
  }
  // Short pillars at the ends of the wide middle post.
  for (const x of [7.2, 10.38]) w.box({ x, y: eaves + 0.1, w: 0.62, h: 0.75, d: 0.12, tone: tuff, kind: 'plaster', faces: 'flr', level: MIDDLE })
}
// Round floodlights turned up at the wall. Those beside the door hang higher.
function floodlight(w, x, y, { MIDDLE, NEAR }) {
  w.box({ x, y, z: 0.06, w: 0.3, h: 0.14, d: 0.2, tone: 0x55575a, level: NEAR })
  const p = (i) => [y + 0.14 + 0.3 * Math.sin((i * Math.PI) / 6), 0.1 + 0.28 * Math.cos((i * Math.PI) / 6)]
  for (let i = 0; i < 3; i++) {
    const [[a, c], [b, d]] = [p(i), p(i + 1)]
    w.quad([[x - 0.21, a, c], [x + 0.21, a, c], [x + 0.21, b, d], [x - 0.21, b, d]], 0x686a6b, { level: MIDDLE })
    for (const s of [-0.21, 0.21]) w.quad([[x + s, y + 0.14, 0.1], [x + s, a, c], [x + s, b, d], [x + s, y + 0.14, 0.1]], 0x55575a, { level: NEAR })
  }
}

// ---- Iron ----
// Rings below, thin bars above, as between the posts of the parapet.
function grating(w, from, to, { MIDDLE, NEAR }) {
  const x = (from + to) / 2,
    width = to - from,
    z = -0.1,
    y = eaves + 0.1
  for (const [v, t] of [[0.07, 0.03], [0.4, 0.03], [0.8, 0.04]]) w.box({ x, y: y + v, z, w: width, h: t, d: 0.03, tone: 'iron', faces: 'fb', level: MIDDLE })
  const n = Math.round(width / 0.29)
  for (let i = 0; i < n; i++) {
    const u = from + ((i + 0.5) * width) / n
    curl(w, u, y + 0.25, z, 0.14, MIDDLE, { n: 8, t: 0.03 })
    curl(w, u, y + 0.25, z, 0.07, NEAR, { t: 0.025 })
    w.sheet(u, y + 0.43, z, 0.02, 0.37, 'iron', MIDDLE)
    curl(w, u - width / n / 2, y + 0.62, z, 0.1, NEAR)
  }
}
function balcony(w, { ALWAYS, MIDDLE, NEAR }) {
  const [l, r, out, y, floor] = [7.36, 10.06, 1.38, 5.13, 5.48],
    x = (l + r) / 2
  // Clad in brown metal strips. Its front swells out in the middle, the rail is straight.
  const n = 10,
    p = (i) => [l + ((r - l) * i) / n, out + 0.3 * Math.sin((i * Math.PI) / n)]
  for (let i = 0; i < n; i++) {
    const [[a, c], [b, d]] = [p(i), p(i + 1)]
    w.quad([[a, y, c], [b, y, d], [b, floor, d], [a, floor, c]], 0x4b4338, { kind: 'metal' })
    w.quad([[a, y, 0], [b, y, 0], [b, y, d], [a, y, c]], 0x4a3a2c, { kind: 'metal' })
    w.quad([[a, floor, c], [b, floor, d], [b, floor, 0], [a, floor, 0]], 0x55504a, { level: MIDDLE })
    w.quad([[a, floor - 0.02, c + 0.012], [b, floor - 0.02, d + 0.012], [b, floor + 0.02, d + 0.012], [a, floor + 0.02, c + 0.012]], 0x7d6c4b, { kind: 'metal', level: MIDDLE })
    // Joints of the strips, seen from below.
    for (const k of [0.25, 0.75]) {
      const u = a + (b - a) * k,
        e = c + (d - c) * k
      w.quad([[u - 0.012, y - 0.015, 0.4], [u + 0.012, y - 0.015, 0.4], [u + 0.012, y - 0.015, e], [u - 0.012, y - 0.015, e]], 0x776547, { kind: 'metal', level: NEAR })
    }
  }
  for (const [u, s] of [[l, -1], [r, 1]]) {
    w.side(u, y, floor, 0, out, s, 0x5b513f, { kind: 'metal' })
    for (let i = 0; i < 12; i++) w.box({ x: u, y, z: 0.05 + (i * out) / 12, w: 0.03, h: floor - y, d: 0.025, tone: i % 2 ? 0x94866a : 0x3d3529, kind: 'metal', faces: 'lr', level: NEAR })
  }
  const top = 6.35,
    rail = (v, t, tone, level) => {
      w.box({ x, y: v, z: out - 0.05, w: r - l, h: t, d: 0.04, tone, faces: 'fktb', level })
      for (const u of [l + 0.02, r - 0.02]) w.box({ x: u, y: v, w: 0.04, h: t, d: out - 0.02, tone, faces: 'lrtb', level })
    }
  rail(top - 0.05, 0.05, 0x7a3b2a, ALWAYS)
  for (const v of [floor + 0.03, floor + 0.2, top - 0.2]) rail(v, 0.025, 'iron', MIDDLE)
  // Bars, and scrolls between them: a large pair in each field, small ones in both rows.
  const cell = 0.3
  const run = (length, put) => {
    const m = Math.round(length / cell)
    for (let i = 0; i <= m; i++) put((i / m) * length, i < m ? ((i + 0.5) / m) * length : null)
  }
  const bar = (u, z) => w.box({ x: u, y: floor, z: z - 0.01, w: 0.025, h: top - floor - 0.05, d: 0.025, tone: 'iron', faces: 'flr', level: MIDDLE })
  const scrolls = (u, z, side) => {
    const at = (d) => (side ? [u, z + d] : [u + d, z])
    for (const s of [-1, 1]) {
      const [a, c] = at(s * 0.07)
      for (const [v, size] of [[0.115, 0.06], [top - floor - 0.12, 0.055]]) curl(w, a, floor + v, c, size, NEAR, { side, n: 5, t: 0.016 })
      const [b, d] = at(s * 0.06)
      curl(w, b, floor + 0.43 + s * 0.09, d, 0.085, NEAR, { side, t: 0.018 })
    }
    curl(w, ...swap(at(0), floor + 0.43), 0.2, NEAR, { side, n: 8, t: 0.018 })
  }
  run(r - l - 0.05, (u, mid) => {
    bar(l + 0.025 + u, out - 0.03)
    if (mid !== null) scrolls(l + 0.025 + mid, out - 0.03, false)
  })
  for (const u of [l + 0.02, r - 0.02])
    run(out - 0.03, (z, mid) => {
      bar(u, z)
      if (mid !== null) scrolls(u, mid, true)
    })
  // The large air conditioner that stands on the balcony.
  w.box({ x: 9.42, y: floor + 0.08, z: 0.75, w: 0.92, h: 0.66, d: 0.34, tone: 0xd9d5cb, faces: 'flrt', level: MIDDLE })
  w.disc({ x: 9.27, y: floor + 0.41, z: 1.105, r: 0.27, tone: 0x3b3e40, upright: true, sides: 12, level: MIDDLE })
  w.disc({ x: 9.27, y: floor + 0.41, z: 1.12, r: 0.07, tone: 0xbfbbb2, upright: true, level: NEAR })
}
const swap = ([x, z], y) => [x, y, z]
// Rain pipes. From the gutter of the attic to the corner of the parapet, along its top,
// through a box in front of the cornice, round the ledge between the floors and down.
function pipes(w) {
  // [middle of the pipe, 1 left or -1 right, corner of the parapet, start at the attic, tone]
  for (const [x, s, corner, start, tone] of [[1.12, 1, 0.2, 0.69, zinc], [16.24, -1, 17.41, 16.78, 0x565c60]]) {
    const o = { tone, kind: 'metal', sides: 6 }
    const line = [[start, 13.87, -4.75], [corner, 10.72, 0], [x - s * 0.12, 10.5, 0.3], [x - s * 0.08, 9.75, 0.5], [x, 9.4, 0.5], [x, 8.95, 0.12], [x, 5.62, 0.12], [x - s * 0.06, 5.4, 0.42], [x - s * 0.06, 5.02, 0.42], [x, 4.78, 0.13], [x, 0.12, 0.16]]
    for (let i = 1; i < line.length; i++) w.limb(line[i - 1], line[i], 0.055, 0.055, i < 4 ? { ...o, tone: 0x3d4042 } : o)
    w.box({ x: x - s * 0.06, y: 9.5, z: 0.36, w: 0.3, h: 0.34, d: 0.3, tone, kind: 'metal', faces: 'flrt' })
  }
}
// The side towards the metro court keeps its pale old wall. Its ledges end in the air
// beside this front, so the dark stone goes round the corner for half a metre.
function corner(w, { MIDDLE }) {
  const x = w.length + 0.14,
    block = (y, h, more, front, tone, kind = 'paint', level) => w.box({ x: x + more / 2, y, z: -0.45 - more, w: 0.44 + more, h, d: 0.45 + more + front, tone, kind, course: 0.35, faces: y > 1 ? 'frktb' : 'frkt', level })
  block(foot, rim - 0.1 - foot, 0, 0.1, tuff, 'ashlar')
  block(-0.15, foot + 0.15, 0.05, 0.12, slab, 'ashlar')
  block(foot, 0.09, 0.09, 0.16, worn, 'paint', MIDDLE)
  block(5.16, middle - 5.16, 0.12, 0.31, worn)
  block(rim - 0.09, 0.11, 0.08, 0.18, worn)
  w.solid({ x, z: -0.2, w: 0.4, d: 0.5, h: 3, name: 'corner' })
}

// ---- Attic ----
// It stands 4.85 m behind the front, measured by how it shifts between the photographs.
const back = 4.85
const merlons = [2.12, 3.87, 5.7, 11.99, 13.7, 15.45]
const gable = { l: 6.91, r: 10.8, eaves: 15.17, top: 16.38 }
const gutter = 14.35
function attic(w, kit) {
  const { MIDDLE, NEAR } = kit.levels
  const left = -0.45,
    right = 16.95,
    ends = [left, right].map((x) => w.at(x, -back)).map((p) => [p.x, p.z])
  const a = kit.line(...ends, 16.4)
  const u = (x) => x - left
  const course = 0.4
  a.stone({ tone: wine, course, bottom: eaves, top: gutter - 0.1 })
  for (const x of merlons) {
    a.stone({ tone: wine, course, from: u(x) - 0.52, to: u(x) + 0.52, bottom: gutter - 0.1, top: 15.23 })
    const o = { x: u(x < door ? x + 0.03 : x - 0.03), y: 13.27, w: 0.67, h: 1.58, depth: 0.14, sill: null, frame: 0xd8d6cf }
    a.window({ ...o, panes: 'one', seed: x })
    a.sheet(o.x, 13.8, -0.1, 0.6, 0.05, o.frame, MIDDLE)
    // Behind it the little roof of the window, with green copper on its sides.
    for (const s of [-1, 1]) a.quad([[u(x) + s * 0.52, gutter - 0.1, 0], [u(x) + s * 0.52, gutter + 0.8, -3.2], [u(x) + s * 0.52, 15.23, -3.2], [u(x) + s * 0.52, 15.23, 0]], copper, { kind: 'metal' })
    a.box({ x: u(x), y: 15.2, z: -3.2, w: 1.1, h: 0.06, d: 3.24, tone: 0x5a4340, faces: 'flrt' })
  }
  // Gutter between the windows. It is a box of dark metal.
  const walls = [[left, left], ...merlons.slice(0, 3).map((x) => [x - 0.52, x + 0.52]), [gable.l, gable.r], ...merlons.slice(3).map((x) => [x - 0.52, x + 0.52]), [right, right]]
  for (let i = 1; i < walls.length; i++) {
    const [from, to] = [walls[i - 1][1], walls[i][0]]
    a.box({ x: u((from + to) / 2), y: gutter - 0.27, z: -0.02, w: to - from, h: 0.27, d: 0.2, tone: 0x3f4344, kind: 'metal', faces: 'flrtb' })
  }
  middleGable(a, u, course, kit.levels)
  // Roof and sides (guess): blank walls, as next to a neighbour, seven metres deep.
  // They stand behind the roof edge of the old side walls.
  const far = -7,
    [bl, br] = [-1.1, 16.2].map(u),
    [fl, fr] = [0, a.length],
    ridge = 15.25,
    m = far / 2,
    [ml, mr] = [(fl + bl) / 2, (fr + br) / 2]
  const o = { kind: 'metal' }
  a.quad([[fl, gutter, 0], [fr, gutter, 0], [mr, ridge, m], [ml, ridge, m]], 0x56504d, o)
  a.quad([[ml, ridge, m], [mr, ridge, m], [br, gutter, far], [bl, gutter, far]], 0x56504d, o)
  const stone = { kind: 'ashlar', course }
  for (const [p, q, t] of [[fl, bl, ml], [fr, br, mr]]) {
    a.quad([[p, rim, 0], [q, rim, far], [q, gutter, far], [p, gutter, 0]], wine, { ...stone, uv: [[0, rim], [far, rim], [far, gutter], [0, gutter]] })
    a.quad([[p, gutter, 0], [q, gutter, far], [t, ridge, m], [t, ridge, m]], wine, { ...stone, uv: [[0, gutter], [far, gutter], [m, ridge], [m, ridge]] })
  }
  a.quad([[br, rim, far], [bl, rim, far], [bl, gutter, far], [br, gutter, far]], wine, stone)
  // Floodlights on the parapet.
  for (const x of [1.97, 6.45, 11, 15.8]) {
    w.limb([x, rim - 0.55, 0], [x, rim - 0.05, 0.35], 0.02, 0.02, { sides: 3, tone: 'iron', level: NEAR })
    w.box({ x, y: rim - 0.1, z: 0.2, w: 0.4, h: 0.13, d: 0.32, tone: 'graphite', kind: 'metal', faces: 'flrtb', level: MIDDLE })
  }
}
// The window follows the roof at its top and has a narrower foot.
function middleGable(a, u, course, { MIDDLE }) {
  const { l, r, eaves: low, top } = gable,
    x = 8.84,
    [p, q] = [7.69, 9.99],
    shoulder = 14.92,
    peak = 15.61
  const rise = (v) => low + ((top - low) * Math.min(v - l, r - v)) / ((r - l) / 2)
  a.stone({ tone: wine, course, from: u(l), to: u(r), bottom: gutter - 0.1, top: shoulder })
  a.hole({ x: u(x), y: 13.25, w: q - p, h: shoulder - 13.25, depth: 0 })
  a.hole({ x: u(x), y: 12.68, w: 1.32, h: 0.57, depth: 0 })
  const o = { kind: 'ashlar', course }
  for (const [c, d, y, v] of [[l, p, shoulder, shoulder], [p, x, shoulder, peak], [x, q, peak, shoulder], [q, r, shoulder, shoulder]]) a.quad([[u(c), y, 0], [u(d), v, 0], [u(d), rise(d), 0], [u(c), rise(c), 0]], wine, o)
  // Sides of the opening.
  const rim = [[-0.66, 12.68], [-0.66, 13.25], [p - x, 13.25], [p - x, shoulder], [0, peak], [q - x, shoulder], [q - x, 13.25], [0.66, 13.25], [0.66, 12.68], [-0.66, 12.68]]
  for (let i = 1; i < rim.length; i++) {
    const [[c, y], [d, v]] = [rim[i - 1], rim[i]]
    a.quad([[u(x + c), y, 0], [u(x + d), v, 0], [u(x + d), v, -0.16], [u(x + c), y, -0.16]], 0x47292a, { level: MIDDLE })
  }
  // One pane, so that one light burns behind it. The stone in front hides its corners.
  a.glass(u(x), 12.68, -0.16, q - p, peak - 12.68, { depth: 3.4 })
  const white = 0xd8d6cf,
    bar = (v, y, w, h) => a.sheet(u(v), y, -0.12, w, h, white, MIDDLE)
  for (const s of [-1, 1]) {
    bar(x + s * 0.62, 12.68, 0.08, 2.5)
    bar(x + s * 1.11, 13.25, 0.08, 1.7)
    bar(x + s * 0.31, 13.25, 0.05, 2)
    a.quad([[u(x + s * 1.15), shoulder - 0.09, -0.12], [u(x), peak - 0.09, -0.12], [u(x), peak, -0.12], [u(x + s * 1.15), shoulder, -0.12]], white, { level: MIDDLE })
  }
  bar(x, 12.68, 0.1, 2.85)
  bar(x, 12.68, 1.32, 0.08)
  bar(x, 13.25, 2.3, 0.08)
  bar(x, 14.1, 2.3, 0.1)
  // Its own roof runs back into the large one.
  const deep = -3.4
  for (const [c, d] of [[l, x], [r, x]]) {
    a.quad([[u(c), low, 0.06], [u(d), top, 0.06], [u(d), top, deep], [u(c), low, deep]], 0x5b5552, { kind: 'metal' })
    a.quad([[u(c), gutter - 0.1, 0], [u(c), gutter - 0.1, deep], [u(c), low, deep], [u(c), low, 0]], copper, { kind: 'metal' })
  }
}

// ---- Pavement ----
// Landing, five rounded steps, two blocks of red granite.
function stairs(w, kit) {
  const { MIDDLE } = kit.levels
  const n = 12,
    steps = 6,
    middle = 0.95
  const p = (k, i) => {
    const angle = (i / n - 0.5) * Math.PI
    return [door + Math.sin(angle) * (1.4 + k * 0.24), middle + Math.cos(angle) * (0.4 + k * 0.26)]
  }
  for (let k = 0; k < steps; k++) {
    const y = threshold * (1 - k / steps),
      under = k === steps - 1 ? -0.1 : y - threshold / steps
    for (let i = 0; i < n; i++) {
      const [[a, c], [b, d]] = [p(k, i), p(k, i + 1)]
      const [[e, g], [f, h]] = k ? [p(k - 1, i), p(k - 1, i + 1)] : [[a, 0.5], [b, 0.5]]
      w.quad([[a, under, c], [b, under, d], [b, y - 0.04, d], [a, y - 0.04, c]], 0x5c5f5f, { kind: 'plaster' })
      // A pale edge, so that the steps read from far away.
      w.quad([[a, y - 0.04, c + 0.012], [b, y - 0.04, d + 0.012], [b, y, d + 0.012], [a, y, c + 0.012]], 0x8b9090, { level: MIDDLE })
      w.quad([[a, y, c + 0.012], [b, y, d + 0.012], [f, y, h], [e, y, g]], 0x6f7678, { kind: 'plaster', uv: [[a, c], [b, d], [f, h], [e, g]] })
    }
  }
  w.box({ x: door, y: -0.1, z: 0.1, w: 3.7, h: threshold + 0.1, d: 0.83, tone: 0x6f7678, kind: 'plaster', faces: 'ft' })
  for (const s of [-1, 1]) {
    const x = door + s * 1.63
    // Low wall of the landing with a slab on it, then the red block.
    w.box({ x: door + s * 1.9, y: -0.1, w: 0.2, h: 1.26, d: 0.95, tone: slab, kind: 'plaster', faces: 'flrt' })
    w.box({ x, y: -0.1, z: 0.85, w: 0.75, h: 1.26, d: 0.72, tone: 0x6c5a53, kind: 'plaster', faces: 'flrk' })
    w.box({ x, y: 1.16, z: 0.82, w: 0.8, h: 0.06, d: 0.78, tone: 0x74797a, faces: 'flrktb' })
    w.solid({ x: door + s * 1.8, z: 0.8, w: 0.9, d: 1.6, h: 1.2, name: 'stone block' })
  }
  w.solid({ x: door, z: 1.1, w: 3.4, d: 2.2, h: threshold, name: 'steps' })
}
// Raised beds with clipped bushes, larger on the right with a young thuja.
function beds(w, levels) {
  const { NEAR } = levels
  for (const [from, to, z0, z1, h, tone] of [[3.35, 5.75, 0.45, 1.85, 0.22, 0x5a5552], [11.45, 17.3, 0.55, 2.35, 0.32, 0x6b4a42]]) {
    const n = 5,
      r = 0.7
    // The outline: straight along the wall, rounded towards the street at both ends.
    const line = []
    for (let i = 0; i <= n; i++) line.push([from + r - Math.cos((i * Math.PI) / 2 / n) * r, z1 - r + Math.sin((i * Math.PI) / 2 / n) * r])
    for (let i = n; i >= 0; i--) line.push([to - r + Math.cos((i * Math.PI) / 2 / n) * r, z1 - r + Math.sin((i * Math.PI) / 2 / n) * r])
    line.unshift([from, z0])
    line.push([to, z0])
    const [cx, cz] = [(from + to) / 2, (z0 + z1) / 2],
      inner = ([x, z]) => [cx + (x - cx) * (1 - 0.32 / (to - from)), cz + (z - cz) * (1 - 0.32 / (z1 - z0))]
    line.push(line[0])
    for (let i = 1; i < line.length; i++) {
      const [[a, c], [b, d]] = [line[i - 1], line[i]],
        [[e, g], [f, k]] = [inner(line[i - 1]), inner(line[i])]
      w.quad([[a, -0.05, c], [b, -0.05, d], [b, h, d], [a, h, c]], slab, { kind: 'plaster' })
      w.quad([[a, h, c], [b, h, d], [f, h, k], [e, h, g]], tone, { kind: 'plaster', uv: [[a, c], [b, d], [f, k], [e, g]] })
      if (i < line.length - 1) w.quad([[e, h - 0.03, g], [f, h - 0.03, k], [f, h - 0.03, inner(line[0])[1]], [e, h - 0.03, inner(line[0])[1]]], 0x55613a, { kind: 'plaster', uv: [[e, g], [f, k], [f, z0], [e, z0]] })
    }
    w.solid({ x: cx, z: cz, w: to - from, d: z1 - z0, h: h + 0.3, name: 'bed' })
    for (let i = 0; i < (to - from) * 4; i++) {
      const x = from + 0.35 + noise(i + from) * (to - from - 0.7),
        z = z0 + 0.3 + noise(i + 40) * (z1 - z0 - 0.6),
        a = noise(i + 80) * 3
      w.leaves([[x - Math.cos(a) * 0.2, h - 0.04, z - Math.sin(a) * 0.2], [x + Math.cos(a) * 0.2, h - 0.04, z + Math.sin(a) * 0.2], [x + Math.cos(a) * 0.2, h + 0.14, z + Math.sin(a) * 0.2], [x - Math.cos(a) * 0.2, h + 0.14, z - Math.sin(a) * 0.2]], 0x5d6f35, 'grass', NEAR)
    }
  }
  const [gold, green] = [0x65552f, 0x3f492d]
  shrub(w, 4.1, 1.15, 0.36, 0.72, 0.18, gold, levels)
  shrub(w, 4.95, 1.15, 0.4, 0.74, 0.18, green, levels)
  for (const [x, z, r, h, tone] of [[12.2, 1.75, 0.44, 0.78, green], [12.95, 1.95, 0.45, 0.86, 0x514e2c], [14.75, 0.95, 0.42, 0.95, green], [16.35, 1.35, 0.46, 0.9, green]]) shrub(w, x, z, r, h, 0.28, tone, levels)
  thuja(w, 14.05, 1.45, 0.28, levels)
}
function shrub(w, x, z, r, h, y, tone, levels) {
  rings(w, x, z, y, h, r, [[0.5, 0], [0.92, 0.25], [1, 0.6], [0.7, 0.93], [0, 1]], 7, tone, levels)
}
// Young and ragged: one sees its stem at the foot and gaps between the branches.
function thuja(w, x, z, y, levels) {
  w.limb([x, y - 0.1, z], [x + 0.05, y + 1.5, z], 0.045, 0.02, { level: levels.MIDDLE })
  rings(w, x, z, y + 0.3, 1.9, 0.62, [[0.3, 0], [0.95, 0.16], [0.9, 0.36], [0.62, 0.62], [0.34, 0.84], [0, 1]], 8, 0x3b452c, levels, 0.7)
}
// Leaves around an upright axis. ring: [part of the radius, part of the height]
// core: how much of the radius is a closed cushion. Outside it only twigs grow.
function rings(w, x, z, y, h, r, ring, n, tone, { ALWAYS, CAST, NEAR }, core = 1) {
  const p = (i, j) => {
    const a = ((i % n) * 2 * Math.PI) / n + j * 0.3,
      m = r * core * ring[j][0] * (0.78 + 0.4 * noise((i % n) * 3.7 + j * 11 + x))
    return [x + Math.sin(a) * m, y + ring[j][1] * h * (0.96 + 0.08 * noise((i % n) + j * 5 + x)), z + Math.cos(a) * m]
  }
  const heart = [x, y + h * 0.4, z],
    round = (2 * Math.PI * r) / n
  for (let j = 0; j < ring.length - 1; j++) {
    const [lo, hi] = [ring[j][1] * h, ring[j + 1][1] * h].map((v) => v * 1.7)
    for (let i = 0; i < n; i++) {
      const [a, b] = [i * round * 1.7, (i + 1) * round * 1.7]
      w.leaves([p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], tone, 'dense', ALWAYS, [[a, lo], [b, lo], [b, hi], [a, hi]], heart)
    }
  }
  // Loose twigs that break the outline.
  const count = Math.round((26 * h) / core ** 3)
  for (let i = 0; i < count; i++) {
    const a = i * 2.4,
      t = 0.06 + 0.9 * noise(i * 1.3 + x),
      k = ring.findIndex((q) => q[1] >= t),
      m = r * (ring[k - 1][0] + ((ring[k][0] - ring[k - 1][0]) * (t - ring[k - 1][1])) / (ring[k][1] - ring[k - 1][1])) * (core < 1 ? 0.5 + 0.45 * noise(i * 2.3) : 0.8),
      [s, c] = [Math.sin(a), Math.cos(a)],
      size = 0.13 + 0.09 * noise(i + z),
      q = (u, v, e) => [x + s * (m + e) + c * u, y + t * h + v, z + c * (m + e) - s * u]
    w.leaves([q(-size, -size, 0), q(size, -size, 0), q(size, size * 1.6, 0.16), q(-size, size * 1.6, 0.16)], tone, i % 2 ? 'twigs' : 'clump', core < 1 ? CAST : NEAR, undefined, heart)
  }
}

// ==== Nalbandyan 48 ====
// 58 m of the same tuff, a little browner: two end pieces with long stone balconies, two
// wings under a balustrade, in the middle a porch and a curved gable on the roof.
// Its places were solved from three of the photographs together with number 46. Their
// error grows from 5 cm at the right end to about 40 cm at the left.
// Heights are those of the photographs. The house on the map is 10.6 m high, so the
// upper part, its roof and its blank sides are drawn here as well.
// Guesses: roof and left side, the cellar windows hidden by cars, what the shops sell.
// In reality this house stands 2.3 m in front of number 46. On the map they are flush.
const ash = 0x5a544c
const trim = 0x605a51 // cornices, balconies, porch
const rubbed = 0x6e675d // thin edges that catch the light
const groove = 0x332e2a
const flute = 0x443d37
const lathe = 0x8f867b // balusters of the roof, much paler than the wall
const red = 0x7d3c36 // sheet metal on the edge of the roof
const mid = 31.41 // door, porch, gable
// "out": the ends and the middle stand 12 cm in front of the wings.
const sections = [
  { half: 0, from: 0, to: 10.9, out: 0.12, at: [2.91, 5.71, 8.51], pilasters: [1.5, 4.31, 7.11, 9.9], end: true },
  { half: 0, from: 10.9, to: 29.2, out: 0, at: [13.61, 16.51, 19.41, 22.31, 25.01, 27.61] },
  { half: 1, from: 29.2, to: 33.6, out: 0.12, at: [mid], pilasters: [mid - 1.5, mid + 1.5] },
  { half: 1, from: 33.6, to: 49.5, out: 0, at: [35.81, 38.41, 41.11, 43.71, 46.21, 48.71] },
  { half: 1, from: 49.5, to: 58.21, out: 0.12, at: [51.21, 53.71, 56.21], pilasters: [50.05, 52.46, 54.96, 57.36], end: true },
]
const lower = { y: 2.85, h: 2.25, w: 1.43 }
const arched = { y: 7.23, top: 10.15, w: 1.45 }
const spring = arched.top - arched.w / 2
const step48 = 0.315 // height of a cut course
const cap = 12.2 // top of the main cornice
const cellarDoors = { restaurant: 12.2, bar: 20.86, shop: 48.71 }
const offices = ['lobby', 'home', 'lobby', 'lobby', 'home']

function bankWalls(w, kit, half) {
  const { levels } = kit
  for (const { from, to, out, at, end } of sections.filter((s) => s.half === half)) {
    w.stone({ tone: ash, course: step48, from, to, bottom: 2.1, top: cap - 0.2, out })
    w.stone({ tone: ash, course: 0.53, from, to, top: 2.12, out: out + 0.1 })
    for (const [i, x] of at.entries()) {
      roundWindow(w, x, end ? 6.7 : arched.y, offices[(i * 3 + 1) % 5], i, levels)
      if (x === mid) continue
      sash(w, { x, ...lower, seed: i + half * 5, goods: offices[(i + half * 2) % 5], frame: 'white' }, levels)
      // Small windows of the cellar, one below each window (partly hidden by cars).
      if (x !== cellarDoors.shop) w.window({ x, y: 0.45, h: 0.92, w: 1.05, depth: 0.2, frame: 'white', sill: null, seed: i })
    }
  }
  if (half) porch(w, levels)
  cellars(w, half, levels)
  for (const x of half ? [33.85, 49.62] : [11.2, 28.95]) rainPipe(w, x)
}
function bankTrim(w, { levels }, half) {
  for (const s of sections.filter((q) => q.half === half)) {
    foot48(w, s, levels)
    courses(w, s, levels)
    cornices(w, s, levels)
    for (const x of s.at) archivolt(w, x, s.end ? 6.7 : arched.y, s.out, levels)
    for (const x of s.pilasters ?? []) pilaster(w, x, s.out, levels)
    if (s.end) gallery(w, s, levels)
  }
}
function bankRoof(w, { levels }, half) {
  for (const s of sections.filter((q) => q.half === half)) {
    if (s.end) endParapet(w, s, levels)
    else if (s.at.length > 1) balustrade(w, s, levels)
    else roofGable(w, levels)
  }
  if (half) upperHouse(w)
}

// White frame, a round pane above two leaves. Behind the balconies it is a door.
function roundWindow(w, x, y, goods, seed, { MIDDLE }) {
  w.window({ x, y, w: arched.w, h: arched.top - y, arch: true, depth: 0.24, panes: 'one', sill: null, goods, seed })
  w.sheet(x, y, -0.2, 0.13, spring - y, 'white', MIDDLE)
  const n = 8,
    p = (i, r) => {
      const a = Math.PI * (1 - i / n)
      return [x + Math.cos(a) * r, spring + Math.sin(a) * r, -0.2]
    }
  for (let i = 0; i < n; i++) w.quad([p(i, 0.65), p(i + 1, 0.65), p(i + 1, 0.735), p(i, 0.735)], 'white', { level: MIDDLE })
}
// Two ledges, a row of stones cut like gems, and the sill of the lower windows.
function foot48(w, { from, to, out, at }, { MIDDLE, NEAR }) {
  const middle = at[0] === mid
  // In the middle the opening of the door cuts through them.
  for (const [a, b] of middle ? [[from, mid - 1.03], [mid + 1.03, to]] : [[from, to]]) {
    const ledge = (y, h, d, tone, level, faces = 'flrt') => w.box({ x: (a + b) / 2, y, w: b - a, h, d: out + d, tone, faces, level })
    ledge(2.12, 0.05, 0.16, rubbed, MIDDLE)
    ledge(2.17, 0.07, 0.11, ash, NEAR)
    ledge(2.64, 0.1, 0.14, trim, undefined, 'flrtb')
  }
  if (middle) return
  const cut = (a, b) => gem(w, (a + b) / 2, 2.27, b - a - 0.06, 0.35, out + 0.02, 0.11, 0x6d645b, MIDDLE)
  let l = from
  for (const u of at) {
    cut(l, u - 0.85)
    cut(u - 0.85, u + 0.85)
    l = u + 0.85
  }
  cut(l, to)
}
// Horizontal joints: a dark line and below it the pale edge of the next stone.
function courses(w, { from, to, out, at }, { MIDDLE, NEAR }) {
  const line = (a, b, y) => {
    if (b - a < 0.08) return
    w.sheet((a + b) / 2, y, out + 0.017, b - a, 0.045, groove, MIDDLE)
    w.sheet((a + b) / 2, y - 0.024, out + 0.017, b - a, 0.024, rubbed, NEAR)
  }
  const rows = (y, top, half) => {
    for (; y < top; y += step48) {
      let l = from
      for (const u of at) {
        line(l, u - half, y)
        l = u + half
      }
      line(l, to, y)
    }
  }
  // The porch covers the middle.
  rows(lower.y + 0.29, lower.y + lower.h, at[0] === mid ? 1.05 : lower.w / 2 + 0.03)
  for (let y = 5.2; y < 6; y += step48) line(from, to, y)
  rows(arched.y + 0.29, 10.4, 1)
}
function cornices(w, { from, to, out, at, end }, { MIDDLE, NEAR, FAR }) {
  const x = (from + to) / 2,
    width = to - from,
    belt = (y, h, d, tone, level, faces = 'flrtb') => w.box({ x, y, w: width, h, d: out + d, tone, faces, level })
  // Between the floors.
  belt(6.32, 0.08, 0.16, ash, MIDDLE, 'flrb')
  belt(6.4, 0.13, 0.24, trim)
  // The sill of the upper floor stops at the doors to the balconies.
  const stops = [from, ...(end ? at.flatMap((u) => [u - 1, u + 1]) : []), to]
  for (let i = 0; i < stops.length; i += 2) w.box({ x: (stops[i] + stops[i + 1]) / 2, y: 7.06, w: stops[i + 1] - stops[i], h: 0.13, d: out + 0.15, tone: trim, faces: 'flrtb' })
  const n = Math.round(width / 0.3)
  for (let i = 0; i < n; i++) w.box({ x: from + ((i + 0.5) * width) / n, y: 6.18, w: 0.15, h: 0.13, d: out + 0.1, tone: rubbed, faces: 'fb', level: NEAR })
  w.sheet(x, 6.18, out + 0.03, width, 0.08, groove, FAR)
  // Under the roof: string, brackets with teeth between them, main cornice.
  belt(10.95, 0.09, 0.09, trim)
  w.cornice({ y: cap, h: 0.4, out: out + 0.85, tone: trim, from, to })
  const m = Math.round(width / 1.28),
    gap = width / m
  for (let i = 0; i < m; i++) {
    const u = from + (i + 0.5) * gap
    w.box({ x: u, y: 11.52, w: 0.2, h: 0.29, d: out + 0.6, tone: trim, faces: 'flrb', level: MIDDLE })
    w.box({ x: u, y: 11.28, w: 0.2, h: 0.24, d: out + 0.3, tone: ash, faces: 'flrb', level: MIDDLE })
    w.box({ x: u, y: 11.04, w: 0.17, h: 0.24, d: out + 0.09, tone: ash, faces: 'flr', level: NEAR })
    for (const k of [0.28, 0.5, 0.72]) w.box({ x: u + (k - (i === m - 1 ? 1 : 0)) * gap, y: 11.58, w: 0.15, h: 0.14, d: out + 0.2, tone: ash, faces: 'fb', level: NEAR })
  }
  if (!end && at.length > 1) w.box({ x, y: cap, w: width, h: 0.05, d: 0.87, tone: red, kind: 'metal', faces: 'ft' })
}
// Moulding round an upper window, ledges at the foot of its arch, carved keystone.
function archivolt(w, x, y, out, { MIDDLE, NEAR }) {
  const n = 8,
    p = (i, r, z) => {
      const a = Math.PI * (1 - i / n)
      return [x + Math.cos(a) * r, spring + Math.sin(a) * r, out + z]
    }
  for (let i = 0; i < n; i++) {
    w.quad([p(i, 0.75, 0.05), p(i + 1, 0.75, 0.05), p(i + 1, 0.91, 0.05), p(i, 0.91, 0.05)], ash, { level: MIDDLE, shade: 1.12 })
    w.quad([p(i, 0.91, 0.09), p(i + 1, 0.91, 0.09), p(i + 1, 0.99, 0.09), p(i, 0.99, 0.09)], rubbed, { level: MIDDLE })
    w.quad([p(i, 0.99, 0.09), p(i + 1, 0.99, 0.09), p(i + 1, 0.99, 0), p(i, 0.99, 0)], rubbed, { level: NEAR })
  }
  for (const s of [-1, 1]) {
    w.box({ x: x + s * 0.83, y, w: 0.18, h: spring - y, d: out + 0.05, tone: ash, faces: s > 0 ? 'fl' : 'fr', level: MIDDLE })
    w.box({ x: x + s * 0.95, y, w: 0.08, h: spring - y, d: out + 0.09, tone: rubbed, faces: 'flr', level: MIDDLE })
    w.box({ x: x + s * 0.88, y: spring - 0.05, w: 0.3, h: 0.09, d: out + 0.12, tone: rubbed, faces: 'flrtb', level: MIDDLE })
  }
  for (const [v, width, h, d, tone] of [[10.1, 0.17, 0.2, 0.13, rubbed], [10.3, 0.25, 0.17, 0.18, rubbed], [10.47, 0.36, 0.07, 0.21, ash]]) w.box({ x, y: v, w: width, h, d: out + d, tone, faces: 'flrb', level: MIDDLE })
}
function pilaster(w, x, out, { MIDDLE, NEAR }) {
  w.box({ x, y: 7.19, w: 0.6, h: 0.18, d: out + 0.14, tone: rubbed, faces: 'flrt', level: MIDDLE })
  w.box({ x, y: 7.19, w: 0.5, h: 3.3, d: out + 0.105, tone: ash, kind: 'plaster', faces: 'flr' })
  for (const u of [-0.15, 0, 0.15]) w.sheet(x + u, 7.55, out + 0.122, 0.055, 2.8, flute, NEAR)
  // Capital: a band, a cushion that rolls down at both ends, a slab. All in one tone,
  // because two round discs with dark middles look like eyes.
  w.box({ x, y: 10.42, w: 0.54, h: 0.06, d: out + 0.14, tone: rubbed, faces: 'flrtb', level: MIDDLE })
  w.box({ x, y: 10.48, w: 0.42, h: 0.16, d: out + 0.12, tone: ash, faces: 'flr', level: MIDDLE })
  w.box({ x, y: 10.64, w: 0.62, h: 0.18, d: out + 0.16, tone: trim, faces: 'flrb', level: MIDDLE })
  for (const s of [-1, 1]) w.disc({ x: x + s * 0.23, y: 10.64, z: out + 0.175, r: 0.12, tone: trim, upright: true, level: MIDDLE })
  w.box({ x, y: 10.82, w: 0.64, h: 0.1, d: out + 0.18, tone: rubbed, faces: 'flrtb', level: MIDDLE })
}
// Balusters are turned: thick below, thin above. list: [x, z]
function balusters(w, list, y, h, tone, { NEAR, FAR }) {
  for (const [x, z] of list) {
    w.post({ x, y, z, r: 0.05, top: 0.095, h: h * 0.38, tone, sides: 4, level: NEAR })
    w.post({ x, y: y + h * 0.38, z, r: 0.095, top: 0.045, h: h * 0.62, tone, sides: 4, level: NEAR })
    w.sheet(x, y, z, 0.12, h, tone, FAR)
  }
}
const spread = (from, to, gap) => {
  const n = Math.max(1, Math.round((to - from) / gap))
  return Array.from({ length: n }, (_, i) => from + ((i + 0.5) * (to - from)) / n)
}
// The stone balcony along three windows, on four large scrolls.
function gallery(w, { from, to, out, pilasters }, levels) {
  const { MIDDLE, NEAR } = levels,
    [l, r] = from === 0 ? [0.6, 10.45] : [49.6, 57.75],
    x = (l + r) / 2,
    width = r - l,
    d = 1.37,
    floor = 6.65,
    rail = 7.42
  w.box({ x, y: 6.26, w: width - 0.2, h: 0.14, d: d - 0.14, tone: ash, faces: 'flr' })
  // Its underside is painted, much paler than the stone.
  w.box({ x, y: 6.255, w: width - 0.24, h: 0.01, d: d - 0.16, tone: 0x918d88, faces: 'b' })
  w.box({ x, y: 6.4, w: width, h: floor - 6.4, d, tone: trim, faces: 'flrtb' })
  // Foot and handrail of the balustrade: front, then both ends.
  for (const [y, h, t] of [[floor, 0.07, 0.2], [rail, 0.1, 0.24]]) {
    w.box({ x, y, z: d - 0.1 - t / 2, w: width - 0.04, h, d: t, tone: ash, faces: 'fktb', level: y === floor ? MIDDLE : undefined })
    for (const u of [l + 0.14, r - 0.14]) w.box({ x: u, y, w: t, h, d: d - 0.1, tone: ash, faces: 'lrtb', level: y === floor ? MIDDLE : undefined })
  }
  const z = d - 0.1,
    posts = [l + 0.15, pilasters[1], pilasters[2], r - 0.15]
  for (const u of posts) {
    w.box({ x: u, y: floor, z: z - 0.13, w: 0.26, h: rail - floor, d: 0.26, tone: ash, faces: 'flrk', level: MIDDLE })
    w.box({ x: u, y: rail + 0.02, z: z - 0.17, w: 0.34, h: 0.11, d: 0.34, tone: trim, faces: 'flrkt', level: MIDDLE })
  }
  const list = []
  for (let i = 1; i < posts.length; i++) list.push(...spread(posts[i - 1] + 0.15, posts[i] - 0.15, 0.27).map((u) => [u, z]))
  for (const u of [l + 0.14, r - 0.14]) list.push(...spread(out, z - 0.13, 0.27).map((v) => [u, v]))
  balusters(w, list, floor + 0.07, rail - floor - 0.07, 0x6a6159, levels)
  for (const u of pilasters) scroll(w, u, out, d - 0.22, levels)
}
// A bracket that swings out from the wall. Its sides show a coil.
function scroll(w, x, out, far, { MIDDLE, NEAR }) {
  const top = 6.27,
    line = [[0, 5.28], [0.1, 5.36], [0.2, 5.62], [0.42, 5.86], [0.72, 6], [far - out, 6.08]].map(([z, y]) => [out + z, y]),
    half = 0.14
  for (let i = 1; i < line.length; i++) {
    const [[a, y], [b, v]] = [line[i - 1], line[i]]
    w.quad([[x - half, y, a], [x + half, y, a], [x + half, v, b], [x - half, v, b]], ash, { level: MIDDLE, shade: 0.8 })
    w.quad([[x + half, y, a], [x + half, v, b], [x + half, top, b], [x + half, top, a]].reverse(), ash, { level: MIDDLE })
    w.quad([[x - half, y, a], [x - half, v, b], [x - half, top, b], [x - half, top, a]], ash, { level: MIDDLE })
  }
  w.box({ x, y: 6.02, z: far - 0.06, w: 0.34, h: 0.2, d: 0.16, tone: trim, faces: 'flrb', level: MIDDLE })
  for (const s of [-1, 1]) curl(w, x + s * (half + 0.016), 5.88, out + 0.25, 0.2, NEAR, { side: true, to: 1.7, t: 0.035, n: 11, tone: rubbed, shrink: 0.75 })
  w.box({ x, y: 5.16, w: 0.24, h: 0.13, d: out + 0.13, tone: rubbed, faces: 'flrb', level: NEAR })
}

// ---- What stands on the main cornice ----
// Balustrade of a wing: pale balusters between dark posts.
function balustrade(w, { from, to }, levels) {
  const { MIDDLE } = levels,
    x = (from + to) / 2,
    y = cap + 0.05
  w.box({ x, y, w: to - from, h: 0.2, d: 0.3, z: -0.05, tone: ash, faces: 'fkt' })
  w.box({ x, y: 13.16, w: to - from, h: 0.16, d: 0.34, z: -0.07, tone: trim, faces: 'fktb' })
  const n = 3,
    posts = Array.from({ length: n + 1 }, (_, i) => from + 0.35 + (i * (to - from - 0.7)) / n)
  for (const u of posts) {
    w.box({ x: u, y, z: -0.12, w: 0.62, h: 1.1, d: 0.44, tone: ash, kind: 'plaster', faces: 'flrk' })
    w.box({ x: u, y: 13.35, z: -0.18, w: 0.76, h: 0.13, d: 0.56, tone: trim, faces: 'flrktb', level: MIDDLE })
  }
  const list = []
  for (let i = 1; i <= n; i++) list.push(...spread(posts[i - 1] + 0.34, posts[i] - 0.34, 0.31).map((u) => [u, 0.1]))
  balusters(w, list, y + 0.2, 13.16 - y - 0.2, lathe, levels)
}
// Wall above an end piece, raised in its middle. [from, to, top] as parts of its width.
function endParapet(w, { from, to, out }, { MIDDLE }) {
  const width = to - from,
    k = (v) => (from === 0 ? from + v * width : to - v * width)
  for (const [a, b, top] of [[0, 0.135, 13.85], [0.135, 0.345, 13.32], [0.345, 0.735, 14.7], [0.735, 0.875, 13.32], [0.875, 1, 13.8]]) {
    const [l, r] = [k(a), k(b)].sort((p, q) => p - q),
      x = (l + r) / 2,
      high = top > 14
    w.box({ x, y: cap, z: -0.34, w: r - l, h: top - cap - 0.12, d: 0.36 + out + (top > 13.5 ? 0.05 : 0), tone: ash, kind: 'ashlar', course: 0.6, faces: 'flrk' })
    w.box({ x, y: top - 0.14, z: -0.42, w: r - l + (high ? 0.3 : top > 13.5 ? 0.1 : 0), h: 0.14, d: 0.62 + out, tone: trim, faces: 'flrktb' })
    if (high) w.box({ x, y: top - 0.36, z: -0.36, w: r - l + 0.16, h: 0.22, d: 0.48 + out, tone: ash, faces: 'flrkb', level: MIDDLE })
  }
}
// A round hood on a stone box, a quarter of a circle leaning against it on each side.
function roofGable(w, { MIDDLE }) {
  const out = 0.12,
    base = cap,
    n = 6
  for (const s of [-1, 1]) {
    // From the cornice, steep at first, up to the box.
    const p = (i, k, z) => {
      const a = ((i / n) * Math.PI) / 2
      return [mid + s * (0.95 + (1.2 + k) * Math.cos(a)), base + (1.62 + k) * Math.sin(a), z]
    }
    const turn = (q) => (s > 0 ? q.reverse() : q)
    for (let i = 0; i < n; i++) {
      const foot = (j) => [p(j, 0, 0)[0], base, out]
      w.quad(turn([foot(i), foot(i + 1), p(i + 1, 0, out), p(i, 0, out)]), ash, { kind: 'plaster', shade: 0.8 })
      w.quad(turn([p(i, 0, 0.5), p(i + 1, 0, 0.5), p(i + 1, 0.2, 0.5), p(i, 0.2, 0.5)]), trim)
      w.quad(turn([p(i, 0.2, 0.5), p(i + 1, 0.2, 0.5), p(i + 1, 0.2, -0.4), p(i, 0.2, -0.4)]), 0x5e5550)
      w.quad(turn([p(i, 0, 0), p(i + 1, 0, 0), p(i + 1, 0, 0.5), p(i, 0, 0.5)]), groove, { level: MIDDLE })
    }
  }
  // The box runs back two metres under a flat cornice.
  w.box({ x: mid, y: base, z: -1.9, w: 1.9, h: 2.6, d: 1.9 + out, tone: ash, kind: 'ashlar', course: 0.6, faces: 'flrk' })
  w.box({ x: mid, y: 14.8, z: -2.05, w: 2.2, h: 0.2, d: 2.2, tone: trim, faces: 'flrktb' })
  w.box({ x: mid, y: 14.62, z: -1.97, w: 2.04, h: 0.18, d: 2.09, tone: ash, faces: 'flrkb', level: MIDDLE })
  for (const s of [-1, 1]) w.box({ x: mid + s * 0.78, y: base, w: 0.3, h: 2.15, d: out + 0.12, tone: ash, kind: 'plaster', faces: 'flr', level: MIDDLE })
  // Hood
  const low = 14.3,
    q = (i, r, z) => {
      const a = Math.PI * (1 - i / 10)
      return [mid + Math.cos(a) * r, low + Math.sin(a) * r, z]
    }
  for (let i = 0; i < 10; i++) {
    w.quad([q(i, 0.86, 0.62), q(i + 1, 0.86, 0.62), q(i + 1, 1.1, 0.62), q(i, 1.1, 0.62)], trim)
    w.quad([q(i, 1.1, 0.62), q(i + 1, 1.1, 0.62), q(i + 1, 1.1, -0.1), q(i, 1.1, -0.1)], 0x5e5550)
    w.quad([q(i, 0.86, 0), q(i + 1, 0.86, 0), q(i + 1, 0.86, 0.62), q(i, 0.86, 0.62)], groove, { level: MIDDLE })
  }
  for (let i = 0; i < 10; i += 2) w.quad([[mid, low, 0.17], q(i, 1.05, 0.17), q(i + 1, 1.05, 0.17), q(i + 2, 1.05, 0.17)].reverse(), ash, { shade: 0.75 })
  for (const s of [-1, 1]) w.box({ x: mid + s * 0.98, y: low - 0.16, w: 0.36, h: 0.16, d: 0.66, tone: trim, faces: 'flrtb', level: MIDDLE })
  // Carved oval shield
  for (const [k, z, tone] of [[1, 0.08, rubbed], [0.72, 0.1, ash]]) {
    const o = (i) => [mid + Math.cos((i * Math.PI) / 5) * 0.32 * k, 13.42 + Math.sin((i * Math.PI) / 5) * 0.46 * k, out + z]
    for (let i = 0; i < 10; i += 2) w.quad([[mid, 13.42, out + z], o(i), o(i + 1), o(i + 2)], tone, { level: MIDDLE })
  }
}
// What the map does not have: 1.6 to 3 m of house above the old roof (guess, except for
// the blank wall towards number 46, which the photographs show).
function upperHouse(w) {
  const back = -13,
    [l, r] = [-0.28, 56.3], // the sides of the house do not stand quite square
    low = 10.4,
    eave = 12.1,
    ridge = 13.05,
    m = back / 2,
    o = { kind: 'ashlar', course: 0.6 },
    tiles = { kind: 'plaster' }
  const fire = 13.72
  w.quad([[long, low, 0], [r, low, back], [r, fire, back], [long, fire, 0]], 0x322d28, { ...o, uv: [[0, low], [-back, low], [-back, fire], [0, fire]] })
  w.quad([[r - 0.4, eave, back], [long - 0.4, eave, -0.3], [long - 0.4, fire, -0.3], [r - 0.4, fire, back]], ash, { kind: 'plaster' })
  w.quad([[long - 0.4, fire, 0], [long, fire, 0], [r, fire, back], [r - 0.4, fire, back]], trim)
  w.quad([[l, low, back], [0, low, 0], [0, eave, 0], [l, eave, back]], ash, { ...o, uv: [[back, low], [0, low], [0, eave], [back, eave]] })
  w.quad([[l, eave, back], [0, eave, 0], [l / 2, ridge, m], [l / 2, ridge, m]], ash, { kind: 'plaster' })
  w.quad([[r, low, back], [l, low, back], [l, eave, back], [r, eave, back]], ash, o)
  w.quad([[r, eave, back], [r - 0.4, fire, back], [r, fire, back], [r, eave, back]], ash, { kind: 'plaster' })
  // The cornice goes round the free corner.
  w.box({ x: -0.32, y: cap - 0.16, z: back, w: 0.9, h: 0.16, d: -back, tone: trim, faces: 'ltkb' })
  const [a, b] = [(long + r) / 2 - 0.3, l / 2]
  w.quad([[0, eave, 0], [long - 0.3, eave, 0], [a, ridge, m], [b, ridge, m]], 0x5c312b, tiles)
  w.quad([[r - 0.3, eave, back], [l, eave, back], [b, ridge, m], [a, ridge, m]], 0x5c312b, tiles)
}

// ---- Ground floor of number 48 ----
// Two columns on high banded blocks carry a gable. Behind it a round door of iron and glass.
function porch(w, { MIDDLE, NEAR }) {
  const width = 1.64,
    y = 0.1,
    crown = 3.62,
    r = width / 2,
    z = -0.35
  w.hole({ x: mid, y, w: width, h: crown - y, depth: 0.35, arch: r })
  w.kit.doors.push({ ...w.at(mid, 2.1), name: 'door of number 48' })
  w.glass(mid, y, z, width, crown - y, darkGlass(32))
  const leaf = 0x3c4441,
    pale = 0xb7b3a8
  for (const [u, t] of [[-r + 0.05, 0.1], [0, 0.12], [r - 0.05, 0.1]]) w.box({ x: mid + u, y, z, w: t, h: crown - r - y, d: 0.07, tone: leaf, faces: 'flr', level: MIDDLE })
  w.box({ x: mid, y: crown - r - 0.06, z, w: width, h: 0.13, d: 0.09, tone: leaf, faces: 'ftb', level: MIDDLE })
  for (const s of [-1, 1]) {
    w.sheet(mid + s * 0.4, y, z + 0.05, 0.66, 0.62, leaf, MIDDLE, 'metal')
    // White scrolls on the glass.
    const coil = (u, v, size, start) => curl(w, mid + s * u, y + v, z + 0.04, size, NEAR, { from: start, to: start + 0.62, n: 6, t: 0.035, tone: pale })
    for (const [v, start] of [[0.95, 0.2], [1.37, 0.7], [1.79, 0.2], [2.21, 0.7]]) {
      coil(0.4, v, 0.25, start)
      coil(0.4 + (start < 0.5 ? 0.06 : -0.06), v, 0.12, start + 0.5)
    }
    coil(0.34, 2.98, 0.24, 0.1)
    w.box({ x: mid + s * 0.1, y: 1.15, z: z + 0.07, w: 0.03, h: 0.4, d: 0.05, tone: 'brass', kind: 'metal', faces: 'flr', level: NEAR })
  }
  w.ring({ x: mid, y: crown - r, r: r + 0.01, t: 0.2, out: 0.24, tone: trim })
  w.box({ x: mid, y: -0.05, w: 2.3, h: 0.15, d: 0.75, tone: 0x6d6a66, kind: 'plaster', faces: 'flrt' })
  for (const s of [-1, 1]) {
    const x = mid + s * 1.5,
      c = 1.12
    w.box({ x, y: 0, w: 0.5, h: 3.8, d: 0.32, tone: ash, kind: 'ashlar', course: 0.53, faces: 'flr' })
    w.box({ x, y: -0.05, z: c - 0.29, w: 0.58, h: 1.8, d: 0.58, tone: ash, kind: 'plaster', faces: 'flrk' })
    for (const v of [0.42, 0.98, 1.55]) w.box({ x, y: v, z: c - 0.35, w: 0.7, h: 0.23, d: 0.7, tone: v > 1.5 ? trim : ash, faces: 'flrktb', level: v > 1.5 ? undefined : MIDDLE })
    w.post({ x, z: c, y: 1.78, r: 0.3, top: 0.27, h: 0.1, tone: trim, sides: 8, level: MIDDLE })
    w.post({ x, z: c, y: 1.86, r: 0.25, top: 0.21, h: 1.74, tone: ash, sides: 8, kind: 'plaster' })
    w.post({ x, z: c, y: 3.56, r: 0.22, top: 0.3, h: 0.12, tone: trim, sides: 8, level: MIDDLE })
    w.box({ x, y: 3.68, z: c - 0.32, w: 0.64, h: 0.13, d: 0.64, tone: trim, faces: 'flrkb', level: MIDDLE })
    w.solid({ x, z: c, w: 0.7, d: 0.7, h: 3.8, name: 'column' })
  }
  const beam = 3.8,
    eave = 4.8,
    front = 1.46
  w.box({ x: mid, y: beam, w: 3.62, h: eave - beam, d: front, tone: ash, kind: 'plaster', faces: 'flrb' })
  w.box({ x: mid, y: beam + 0.22, w: 3.7, h: 0.07, d: front + 0.05, tone: trim, faces: 'flrtb', level: MIDDLE })
  for (const u of spread(mid - 1.75, mid + 1.75, 0.16)) w.sheet(u, beam + 0.36, front + 0.017, 0.05, 0.5, flute, NEAR)
  w.box({ x: mid, y: eave, w: 4.1, h: 0.15, d: front + 0.26, tone: trim, faces: 'flrtb' })
  // Gable with a deep edge and a metal roof.
  const [e, top, f] = [2.05, 5.82, front + 0.26]
  w.quad([[mid - e, eave + 0.15, 1.2], [mid + e, eave + 0.15, 1.2], [mid, top - 0.1, 1.2], [mid, top - 0.1, 1.2]], groove)
  for (const s of [-1, 1]) {
    const side = [[mid + s * e, eave + 0.13, f], [mid, top - 0.17, f], [mid, top, f], [mid + s * e, eave + 0.3, f]]
    w.quad(s > 0 ? [side[1], side[0], side[3], side[2]] : side, trim)
    const slope = [[mid + s * (e + 0.05), eave + 0.28, f], [mid, top, f], [mid, top, 0], [mid + s * (e + 0.05), eave + 0.28, 0]]
    w.quad(s > 0 ? [slope[1], slope[0], slope[3], slope[2]] : slope, 0x5d5c57, { kind: 'plaster' })
  }
}
// Three doors into the cellar. The photographs of 2019 show what stood before them, the
// names on it cannot be read or are out of date. A bar is listed where the oval sign hangs.
function cellars(w, half, { MIDDLE, NEAR }) {
  const door48 = (x, goods, width = 1.1) => w.door({ x, w: width, h: 1.95, goods, frame: 'graphite' })
  if (half) {
    // Black iron canopy, a small sign in red over the door.
    const x = cellarDoors.shop
    door48(x, 'grocery')
    const [l, r, y, d] = [45.95, 49.35, 2.32, 1]
    w.box({ x: (l + r) / 2, y: y + 0.36, w: r - l, h: 0.05, d, tone: 'iron', faces: 'flrtb' })
    w.box({ x: (l + r) / 2, y, z: d - 0.03, w: r - l, h: 0.04, d: 0.03, tone: 'iron', faces: 'fktb', level: MIDDLE })
    for (const u of [l, 47.1, 48.2, r]) w.box({ x: u, y, z: d - 0.03, w: 0.04, h: 0.38, d: 0.03, tone: 'iron', faces: 'flr', level: MIDDLE })
    // A fan of thin bars in each field.
    for (const [a, b] of [[l, 47.1], [47.1, 48.2], [48.2, r]])
      for (let i = 0; i < 9; i++) {
        const angle = ((i + 0.5) * Math.PI) / 9
        w.limb([(a + b) / 2, y + 0.04, d - 0.01], [(a + b) / 2 + (Math.cos(angle) * (b - a)) / 2, y + 0.04 + Math.sin(angle) * 0.32, d - 0.01], 0.01, 0.01, { sides: 3, tone: 'iron', kind: 'paint', level: NEAR })
      }
    // The words on it cannot be read in the photograph, so it only says "shop".
    face(w, x, 2.1, 0.13, 1.1, 0.3, { text: 'ԽԱՆՈՒԹ', bg: 0xd9d2c6, fg: '#9c2020', border: true })
    // Plate of the bank that has its seat here today.
    w.box({ x: 34.5, y: 1.3, z: 0.09, w: 0.7, h: 0.5, d: 0.04, tone: 'brass', kind: 'metal', level: MIDDLE })
    face(w, 34.5, 1.3, 0.146, 0.7, 0.5, { text: 'ԱՄԻՕ ԲԱՆԿ\nAMIO BANK', bg: 0x4a4038, fg: '#e9dcc0', border: true })
    return
  }
  const x = cellarDoors.restaurant
  door48(x, 'restaurant', 1.3)
  // Long red canopy that falls towards the street.
  const [l, r, d] = [8.7, 14.35, 1.15],
    [hi, lo] = [2.72, 2.42]
  w.quad([[l, lo, d], [r, lo, d], [r, hi, 0.1], [l, hi, 0.1]], 0x5c302b, { kind: 'metal' })
  w.quad([[l, lo - 0.05, 0.1], [r, lo - 0.05, 0.1], [r, lo - 0.05, d], [l, lo - 0.05, d]], 0x3b2220, { level: MIDDLE })
  w.box({ x: (l + r) / 2, y: lo - 0.2, z: d - 0.03, w: r - l, h: 0.22, d: 0.03, tone: 0x66342f, faces: 'fklrb' })
  face(w, x, lo - 0.18, d + 0.016, 1.9, 0.19, { text: 'ՌԵՍՏՈՐԱՆ', bg: 0x66342f, fg: '#efd9b4' })
  for (const [u, s] of [[l, -1], [r, 1]]) w.quad(s > 0 ? [[u, lo - 0.05, d], [u, lo - 0.05, 0.1], [u, hi, 0.1], [u, lo, d]] : [[u, lo - 0.05, 0.1], [u, lo - 0.05, d], [u, lo, d], [u, hi, 0.1]], 0x4f2a26, { kind: 'metal' })
  door48(cellarDoors.bar, 'bar', 1)
  w.sign({ style: 'hanging', x: 21.72, y: 2.02, w: 0.62, h: 0.6, text: 'WHY NOT\nEVN', bg: 0xd9d3c6, fg: '#2a2522' })
}
// From the gutter under the cornice to the wall, round the ledges, down to the pavement.
function rainPipe(w, x) {
  const o = { tone: 0x55514d, kind: 'metal', sides: 5 },
    z = x > 49 ? 0.24 : 0.12
  const line = [[11.95, 0.78], [11.05, z], [6.62, z], [6.42, z + 0.24], [6.2, z + 0.22], [5.95, z], [2.86, z], [2.62, z + 0.16], [0.1, z + 0.16]]
  for (let i = 1; i < line.length; i++) w.limb([x, ...line[i - 1]], [x, ...line[i]], 0.065, 0.065, o)
  w.box({ x, y: 11.72, z: 0.5, w: 0.26, h: 0.3, d: 0.4, tone: 0x4c4845, kind: 'metal', faces: 'flrb' })
}
