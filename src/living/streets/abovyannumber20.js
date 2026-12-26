// Abovyan 20, the long pale house between Tumanyan and the lower house beside 22.
// Drawn after photos of a walk along the street on 12 February 2019 by 23artashes
// (Commons, "Abovyan street, Yerevan 54, 56, 59, 61, 62, 63.jpg", CC BY-SA 4.0):
// 61 shows the part of the bank straight from the front, 62 the long wing, 56 the
// corner of Tumanyan. Measured from them to about a third of a metre.
// Guess: column 6 (hidden by a poplar in the photo) and what is sold in most shops.
// "Prime" and "Cool Club" are shops of the open map at this wall.
import { noise } from '../kit.js'

const house = 217834442
export const takes = [[house, 0, 3]]
// Along the wall to Abovyan: the high part with the bank ends here, the wing begins.
const high = { to: 13.2, top: 19.1 }
const cut = 39.6
// The lamps along this block are the old kind, an iron wheel with four lanterns (54, 62).
// Trees and benches stay.
export const clear = [{ from: [-5740.3, 3235.9], to: [-5770.4, 3267.9], width: 4, keep: ['trees', 'furniture'] }]
export const places = [
  { name: 'Abovyan 20, the bank under the arches', wall: [house, 3], part: 'bank' },
  { name: 'Abovyan 20, columns 1 to 6', wall: [house, 3], part: 'first' },
  { name: 'Abovyan 20, columns 7 to 12', wall: [house, 3], part: 'second' },
  { name: 'Abovyan 20, the side to Tumanyan', wall: [house, 0], part: 'side' },
]

const tuff = 0xc3b592 // pale tuff with a green breath
const trim = 0xc5b794
const turned = 0xc3aa93 // the balusters are a little pink
const red = 0x5e2724 // back walls of the loggias
const brown = 'walnut'
const stone = { tone: tuff, course: 0.46 }

export function build(w, { part }, kit) {
  if (part === 'first') w.lantern({ x: 14.1, z: 8.1, style: 'wheel' })
  if (part === 'second') w.lantern({ x: 46.6, z: 8.1, style: 'wheel' })
  if (part === 'bank') bank(w, kit)
  else if (part === 'side') toTumanyan(w, kit)
  else wing(w, part === 'second', kit)
}

// A row of turned posts between two rails. y is the lower edge.
function rail(w, { x, y, width, h = 0.75, z = 0 }, { MIDDLE, NEAR, FAR }) {
  w.box({ x, y, z: z - 0.09, w: width, h: 0.09, d: 0.2, tone: trim, faces: 'ft', level: MIDDLE })
  w.box({ x, y: y + h - 0.1, z: z - 0.09, w: width, h: 0.1, d: 0.22, tone: trim, faces: 'ftb', level: MIDDLE })
  const n = Math.round(width / 0.22)
  for (let i = 0; i < n; i++) {
    const u = x + ((i + 0.5) / n - 0.5) * width
    w.post({ x: u, y: y + 0.09, z, r: 0.065, top: 0.05, h: h - 0.19, sides: 4, tone: turned, level: NEAR })
  }
  w.sheet(x, y, z + 0.06, width, h, 0xa8937c, FAR)
}
function bars(w, { x, y, width, h = 0.95, z = -0.12, tone = 'iron' }, { MIDDLE, NEAR }) {
  w.box({ x, y: y + h - 0.05, z, w: width, h: 0.05, d: 0.05, tone, faces: 'ftb', level: MIDDLE })
  w.box({ x, y: y + 0.08, z, w: width, h: 0.04, d: 0.04, tone, faces: 'ft', level: MIDDLE })
  const n = Math.round(width / 0.15)
  for (let i = 1; i < n; i++) w.box({ x: x + (i / n - 0.5) * width, y: y + 0.1, z: z + 0.01, w: 0.02, h: h - 0.14, d: 0.02, tone, faces: 'flr', level: NEAR })
}
// A round column with foot and head.
function column(w, { x, y, h, r, z = 0.06 }, { MIDDLE }) {
  w.box({ x, y, z: z - r - 0.05, w: 2 * r + 0.1, h: 0.14, d: 2 * r + 0.1, tone: trim, faces: 'flrt', level: MIDDLE })
  w.post({ x, y: y + 0.14, z, r, top: r * 0.88, h: h - 0.14 - r * 1.9, sides: 10, tone: tuff, kind: 'plaster' })
  w.post({ x, y: y + h - r * 1.9, z, r: r * 0.9, top: r * 1.32, h: r * 1.5, sides: 8, tone: turned })
  w.box({ x, y: y + h - r * 0.4, z: z - r * 1.35, w: r * 2.7, h: r * 0.4, d: r * 2.7, tone: trim, faces: 'flrb', level: MIDDLE })
}
// A glazed door or window that stands at the back of a loggia.
function inner(w, x, y, z, width, h, frame, { MIDDLE }, bays = 2) {
  w.glass(x, y, z, width, h, { goods: 'home', depth: frame === 'white' ? 3.4 : 13.4 })
  for (let i = 0; i <= bays; i++) w.sheet(x + (i / bays - 0.5) * (width - 0.08), y, z + 0.03, 0.08, h, frame, MIDDLE)
  for (const v of [0, h * 0.7, h - 0.08]) w.sheet(x, y + v, z + 0.03, width, 0.08, frame, MIDDLE)
}
// Foot, shop floor, belts: the same all round the house.
function shell(w, from, to, corner = false) {
  w.stone({ ...stone, from, to })
  w.plinth({ tone: 'darkBasalt', kind: 'plaster', top: 0.8, out: 0.06, from, to })
  // The belts close the corner where the wall ends at Tumanyan.
  const run = (out) => (corner === 'right' ? { from, to: to + out } : corner === 'left' ? { from: from - out, to } : { from, to })
  w.band({ y: 6.12, h: 0.1, out: 0.05, tone: trim, ...run(0.05) })
  w.band({ y: 6.4, h: 0.2, out: 0.13, tone: trim, ...run(0.13) })
}

// ---- The high part with the bank, x 0 to 13.2 ----
const axes = [2.6, 6.55, 10.5]
const pillars = [1.17, 3.98, 5.12, 7.98, 9.12, 11.93]
function bank(w, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    { to, top } = high,
    x = to / 2
  shell(w, 0, to)
  w.stone({ ...stone, from: 0, to, bottom: w.height, top })
  // The upper storey stands free above the houses beside it.
  w.box({ x, y: w.height - 0.3, z: -8, w: to, h: top - w.height + 0.3, d: 8, tone: tuff, kind: 'ashlar', course: 0.46, faces: 'klr' })
  w.quad([[0, top, 0], [to, top, 0], [to, top, -8], [0, top, -8]], 0x7d6a5e, { kind: 'plaster' })
  // The edge of the old roof runs along here, just behind this course of stone.
  w.stone({ ...stone, from: 0, to, bottom: 17.05, top: 17.75, out: 0.05 })
  crown(w, { y: top + 0.02, h: 0.95, out: 0.85, from: 0, to, ends: true }, kit)

  // Three round arches over two floors, with columns in pairs before the dark red wall.
  const back = -1.75,
    floor = 9.8,
    middle = 12.86
  for (const c of axes) {
    w.hole({ x: c, y: floor, w: 2.26, h: 6.28, depth: 0.42, arch: 1.12 })
    w.ring({ x: c, y: 14.96, r: 1.13, rise: 1.12, t: 0.3, out: 0.07, tone: trim })
    w.ring({ x: c, y: 14.96, r: 1.36, rise: 1.35, t: 0.07, out: 0.1, tone: turned })
  }
  for (const c of [4.55, 8.55]) w.hole({ x: c, y: floor, w: 0.6, h: 4.5, depth: 0.42 })
  w.quad([[0.9, floor, back], [12.2, floor, back], [12.2, 16.1, back], [0.9, 16.1, back]], red, { kind: 'plaster' })
  for (const [u, s] of [[0.9, 1], [12.2, -1]]) w.side(u, floor, 16.1, back, -0.42, s, red, { kind: 'plaster' })
  w.quad([[0.9, floor, -0.42], [12.2, floor, -0.42], [12.2, floor, back], [0.9, floor, back]], 0x8d8072, { kind: 'plaster' })
  w.quad([[0.9, 16.1, back], [12.2, 16.1, back], [12.2, 16.1, -0.42], [0.9, 16.1, -0.42]], red, { kind: 'plaster', shade: 0.7 })
  w.box({ x: 6.55, y: middle, z: back, w: 11.3, h: 0.2, d: -back - 0.1, tone: trim, faces: 'ftb' })
  for (const [i, c] of axes.entries()) {
    bars(w, { x: c, y: middle + 0.2, width: 2.26, tone: 0x5a2f2c }, kit.levels)
    for (const [v, frame] of [[floor + 0.05, i === 1 ? 'oak' : 'white'], [middle + 0.25, i === 1 ? 0x5a2a26 : brown]]) {
      if (i === 1) for (const s of [-0.72, 0, 0.72]) inner(w, c + s, v, back + 0.03, 0.52, 2.3, frame, kit.levels, 1)
      else inner(w, c, v, back + 0.03, 1.15, 2.3, frame, kit.levels)
    }
    // A stone balcony stands before each pair of columns.
    w.box({ x: c, y: floor - 0.24, w: 3.42, h: 0.24, d: 0.5, tone: trim, faces: 'flrtb' })
    for (const s of [-1.35, 1.35]) w.box({ x: c + s, y: floor - 0.66, w: 0.4, h: 0.42, d: 0.36, tone: trim, faces: 'flrb', level: MIDDLE })
    rail(w, { x: c, y: floor, width: 2.7, h: 0.92, z: 0.38 }, kit.levels)
    for (const s of [-1.53, 1.53]) w.box({ x: c + s, y: floor, z: 0.26, w: 0.36, h: 0.94, d: 0.24, tone: trim, faces: 'flrtk', level: MIDDLE })
  }
  for (const u of pillars) column(w, { x: u, y: floor, h: 4.42, r: 0.25, z: 0.05 }, kit.levels)
  // The beam on the columns, open where the arches stand.
  for (const [a, b] of [[0, 1.46], [3.74, 5.41], [7.69, 9.36], [11.64, to]]) w.box({ x: (a + b) / 2, y: 14.3, w: b - a, h: 0.62, d: 0.2, tone: tuff, kind: 'plaster', faces: 'flrtb' })
  for (const [a, b] of [[0, 1.5], [3.7, 5.45], [7.65, 9.4], [11.6, to]]) w.box({ x: (a + b) / 2, y: 14.82, w: b - a, h: 0.12, d: 0.27, tone: trim, faces: 'flrtb', level: MIDDLE })

  // Second floor: three deep openings with balusters.
  for (const [i, c] of axes.entries()) {
    w.hole({ x: c, y: 6.62, w: 2.25, h: 2.6, depth: 0.7 })
    w.sheet(c, 6.62, -0.7, 2.25, 2.6, red, undefined, 'plaster')
    inner(w, c, 7.1, -0.66, i === 1 ? 2 : 1.4, 2, brown, kit.levels, i === 1 ? 3 : 2)
    rail(w, { x: c, y: 6.62, width: 2.25, h: 0.82, z: -0.12 }, kit.levels)
  }

  // Ground floor: a double oak door in a deep stone frame, a window on each side.
  w.door({ x: 6.55, w: 1.9, h: 4.05, y: 0.32, depth: 0.42, style: 'wood', frame: 0x80522f })
  const foot = w.grade(6.55, 0.6) + 0.32
  for (const [e, t, d] of [[0.95, 0.32, 0.1], [1.27, 0.24, 0.2]]) {
    for (const s of [-1, 1]) w.box({ x: 6.55 + s * (e + t / 2), y: foot, w: t, h: 4.05 + (e - 0.95) + t, d, tone: trim, faces: 'flr' })
    w.box({ x: 6.55, y: foot + 4.05 + (e - 0.95), w: 2 * e, h: t, d, tone: trim, faces: 'fb' })
  }
  w.box({ x: 6.55, y: foot + 4.62, w: 3.3, h: 0.34, d: 0.24, tone: turned, faces: 'flr', kind: 'carved' })
  w.box({ x: 6.55, y: foot + 4.96, w: 3.7, h: 0.16, d: 0.42, tone: trim, faces: 'flrtb' })
  for (const c of [2.55, 10.55]) w.window({ x: c, y: 2.5, w: 1.25, h: 2.55, panes: 'one', frame: brown, sill: trim, surround: trim, goods: 'bank' })
  w.sign({ x: 2.55, y: 5.42, w: 3.3, h: 0.5, text: 'ՀԱՅԷԿՈՆՈՄԲԱՆԿ', style: 'letters', fg: '#eeeae0' })
  w.sign({ x: 10.55, y: 5.42, w: 3.3, h: 0.5, text: 'ARMECONOMBANK', style: 'letters', fg: '#eeeae0' })
  w.sign({ x: 0.5, y: 4.2, w: 0.55, h: 0.75, text: 'AEB', style: 'hanging', bg: 0x1d2c4a })
  for (const c of [4.5, 8.7]) {
    w.box({ x: c, y: 2.35, w: 1.05, h: 0.8, d: 0.05, tone: 0x9d8f78, level: MIDDLE })
    w.sheet(c, 2.41, 0.055, 0.93, 0.68, 0xc9bfa9, NEAR)
  }
  w.lamp({ x: 6.55, y: 5.72, style: 'spot' })
  for (const c of [0.12, to - 0.12]) w.pipe({ x: c, from: 0.4, to: 16.9 })
}
// Cornice on broad stone teeth over a line of small ones, as on the whole house.
function crown(w, { y, h, out, from, to, ends = false }, { levels }) {
  w.box({ x: (from + to) / 2, y: y - h, w: to - from + (ends ? 0.2 : 0), h: h * 0.3, d: 0.1, tone: trim, faces: 'flrb', level: levels.MIDDLE })
  w.cornice({ y, h: h * 0.62, out, tone: trim, from, to })
  if (ends) {
    // Free ends: the shelf turns back along both sides.
    for (const s of [0, 1]) {
      const u = s ? to : from,
        k = s ? 1 : -1
      w.box({ x: u + (k * out) / 2, y: y - h * 0.15, z: -8, w: out, h: h * 0.15, d: 8 + out, tone: trim, faces: 'flrktb' })
      w.box({ x: u + (k * out) / 3, y: y - h * 0.38, z: -8, w: out * 0.66, h: h * 0.23, d: 8 + out * 0.8, tone: trim, faces: 'flrkb' })
    }
  }
  const n = Math.round((to - from) / 0.66)
  for (let i = 0; i < n; i++) w.box({ x: from + ((i + 0.5) * (to - from)) / n, y: y - h * 0.66, z: 0, w: 0.26, h: h * 0.3, d: out * 0.72, tone: trim, faces: 'flrb', level: levels.MIDDLE })
}

// ---- The wing, twelve columns, and the side to Tumanyan ----
const columns = Array.from({ length: 12 }, (_, i) => 15.4 + i * 4.38)
const frameOf = (i, f) => (noise(i * 5.1 + f * 1.7) > 0.52 ? 'white' : brown)
const pane = { w: 1.2, panes: 'cross' }
function plain(w, x, i, kit, { round = false, shop = false } = {}) {
  const frame = (f) => ({ frame: frameOf(i, f), seed: i * 7 + f })
  w.window({ ...pane, ...frame(1), x, y: 4.33, h: 1.6, sill: trim })
  w.window({ ...pane, ...frame(2), x, y: 6.82, h: 2.7, sill: null })
  rail(w, { x, y: 6.82, width: 1.2, h: 0.78, z: -0.07 }, kit.levels)
  if (round) w.window({ ...pane, ...frame(3), x, y: 11, h: 2.1, sill: trim, arch: true, surround: trim })
  else w.window({ ...pane, ...frame(3), x, y: 11.05, h: 1.95, sill: trim })
  w.window({ ...pane, ...frame(4), x, y: 14.35, h: 1.5, sill: trim, surround: i % 3 === 1 ? trim : null })
}
// Two narrow arches with a column between them, on a stone balcony.
function twin(w, x, i, kit) {
  const frame = (f) => ({ frame: frameOf(i, f), seed: i * 7 + f })
  w.window({ ...pane, ...frame(1), x, y: 4.33, h: 1.6, sill: trim })
  w.window({ ...pane, ...frame(2), x, y: 6.82, h: 2.7, sill: null })
  rail(w, { x, y: 6.82, width: 1.2, h: 0.78, z: -0.07 }, kit.levels)
  for (const s of [-0.46, 0.46]) w.window({ x: x + s, y: 10.72, w: 0.7, h: 2.35, arch: true, panes: 'one', ...frame(3), sill: null, surround: trim })
  w.post({ x, y: 10.72, z: 0.02, r: 0.1, h: 2, sides: 8, tone: trim, level: kit.levels.MIDDLE })
  w.balcony({ x, y: 10.7, w: 3, out: 0.95, h: 0.95, style: 'stone', tone: turned })
  w.window({ ...pane, ...frame(4), x, y: 14.35, h: 1.5, sill: trim, surround: trim })
}
// One stack of open loggias with columns at its sides, up to a flat arch.
function loggias(w, x, kit) {
  const wide = 2.1,
    deep = 1.2,
    back = 0xa2957a
  const recess = (y, h, arch = 0) => {
    w.hole({ x, y, w: wide, h, depth: deep, arch })
    w.sheet(x, y, -deep, wide, h, back, undefined, 'plaster')
  }
  recess(6.82, 2.75)
  inner(w, x + 0.2, 6.9, 0.03 - deep, 1.2, 2.2, brown, kit.levels)
  rail(w, { x, y: 6.82, width: wide, h: 0.85, z: -0.1 }, kit.levels)
  recess(10.75, 5.25, 0.55)
  w.box({ x, y: 13.62, z: -deep, w: wide, h: 0.2, d: deep - 0.02, tone: trim, faces: 'ftb' })
  inner(w, x - 0.2, 10.8, 0.03 - deep, 1.2, 2.25, brown, kit.levels)
  inner(w, x + 0.15, 13.85, 0.03 - deep, 1.2, 1.9, 'white', kit.levels)
  w.box({ x, y: 10.55, w: 3.1, h: 0.2, d: 0.45, tone: trim, faces: 'flrtb' })
  rail(w, { x, y: 10.75, width: 3, h: 0.85, z: 0.34 }, kit.levels)
  bars(w, { x, y: 13.82, width: wide, h: 0.9 }, kit.levels)
  for (const s of [-1.3, 1.3]) column(w, { x: x + s, y: 10.75, h: 4.75, r: 0.2, z: 0.07 }, kit.levels)
  w.window({ ...pane, x, y: 4.33, h: 1.6, frame: brown, sill: trim, seed: 71 })
}
const canopy = (w, x, y, width, kit) => w.quad([[x - width / 2, y - 0.28, 1], [x + width / 2, y - 0.28, 1], [x + width / 2, y, 0.02], [x - width / 2, y, 0.02]], 'graphite', { kind: 'metal', level: kit.levels.MIDDLE })

function wing(w, second, kit) {
  const from = second ? cut : high.to,
    to = second ? w.length : cut
  shell(w, from, to, second ? 'right' : false)
  crown(w, { y: w.height, h: 0.8, out: 0.6, from, to }, kit)
  for (const [i, x] of columns.entries()) {
    if (x < from || x > to) continue
    if (i === 10) loggias(w, x, kit)
    else if ([1, 3, 5, 7].includes(i)) twin(w, x, i, kit)
    else plain(w, x, i, kit, { round: i === 9 || i === 11 })
  }
  const door = { style: 'glass', w: 1.2, h: 2.4, fanlight: 0.4 },
    show = { frame: 'iron', y: 0.36, h: 2.6 }
  if (!second) {
    canopy(w, columns[1], 13.95, 3.2, kit)
    canopy(w, columns[3], 13.95, 3, kit)
    // A book shop with a café under a round red awning, two flags at its door.
    w.display({ ...show, x: 14.55, w: 1.5, goods: 'books' })
    w.door({ ...door, x: 16.25, w: 1.4, goods: 'cafe' })
    w.awning({ x: 15.4, y: 3.95, w: 4, out: 1.3, drop: 0.75, tone: 0x9e2530, style: 'round' })
    w.sign({ x: 15.4, y: 2.99, z: 1.31, w: 2.6, h: 0.24, text: 'ԳՐՔԵՐ · ՍՈՒՐՃ', style: 'letters', fg: '#f4ecdc' })
    // Cool Club, clothes for children, is on the map here.
    w.display({ ...show, x: 19.1, w: 2, goods: 'clothes' })
    w.door({ ...door, x: 21, goods: 'clothes' })
    w.sign({ x: 20, y: 3.3, w: 3.6, h: 0.5, text: 'Cool Club', style: 'letters', fg: '#3a4a66' })
    w.display({ ...show, x: 24.2, w: 1.5, goods: 'toys' })
    w.door({ ...door, x: 28.5, goods: 'salon' })
    w.display({ ...show, x: 30.1, w: 1.5, goods: 'salon' })
    w.awning({ x: 29.2, y: 3.75, w: 3.7, out: 1.2, drop: 0.6, tone: 0x35363a })
    w.sign({ x: 32.5, y: 2.4, w: 1.9, h: 0.5, text: 'ԳԵՂԵՑԿՈՒԹՅԱՆ ՍՐԱՀ', style: 'letters', fg: '#6b532d', lit: false })
    // Prime is on the map here.
    w.sign({ x: 35.9, y: 3.36, w: 5.4, h: 0.55, text: 'Prime', style: 'board', bg: 0x1f2a3c })
    w.display({ ...show, x: 34.4, w: 1.9, goods: 'menswear' })
    w.door({ ...door, x: 36.3, goods: 'menswear' })
    w.display({ ...show, x: 38, w: 1.4, goods: 'menswear' })
    w.pipe({ x: columns[2] + 1.9, from: 0.4, to: 16.4 })
    for (const [x, y] of [[21.4, 14.7], [21.9, 6.75], [30.4, 12], [26.6, 5], [31.6, 4.6]]) w.aircon({ x, y })
    return
  }
  w.display({ ...show, x: 41.4, w: 1.6, goods: 'shoes' })
  w.door({ ...door, x: 43.1, goods: 'shoes' })
  w.sign({ x: 42.2, y: 3.32, w: 3.4, h: 0.5, text: 'ԿՈՇԻԿ', style: 'letters', fg: '#4a2a1c' })
  w.display({ ...show, x: 46.1, w: 1.7, goods: 'optics' })
  w.door({ ...door, x: 47.9, goods: 'optics' })
  w.awning({ x: 47, y: 3.6, w: 3.8, out: 1.1, drop: 0.5, tone: 'wine' })
  w.door({ x: 50.6, w: 1.25, h: 2.4, style: 'wood', fanlight: 0.5, surround: trim })
  w.sign({ x: 51.75, y: 2.5, w: 0.5, h: 0.32, text: '20', style: 'plate' })
  w.pipe({ x: columns[8] + 2.1, from: 0.4, to: 16.4 })
  for (const [x, y] of [[44, 14.7], [44.1, 11.4], [48.5, 11.9], [48.3, 8.2], [57.2, 8.3]]) w.aircon({ x, y })
  winterGarden(w, 53.4, 65.4, kit)
}
// The glass terrace of the restaurant at the corner: posts, panes and a sloping roof.
function winterGarden(w, from, to, kit) {
  const { MIDDLE } = kit.levels,
    out = 2.7,
    n = 6,
    step = (to - from) / n
  for (const x of [55.2, 59.6, 64]) w.display({ x, w: 1.9, y: 0.36, h: 2.6, goods: 'restaurant', frame: brown })
  const low = Math.min(...[from, to].map((x) => w.grade(x, out)))
  w.solid({ x: (from + to) / 2, z: out / 2, w: to - from, d: out, h: 3, name: 'terrace' })
  const roof = (z) => 3.62 - (z / out) * 0.85
  w.quad([[from - 0.15, roof(out + 0.2), out + 0.2], [to + 0.15, roof(out + 0.2), out + 0.2], [to + 0.15, roof(0), 0.03], [from - 0.15, roof(0), 0.03]], 0x9c9298, { kind: 'metal' })
  w.box({ x: (from + to) / 2, y: roof(out + 0.2) - 0.16, z: out + 0.12, w: to - from + 0.3, h: 0.16, d: 0.08, tone: 'wine', kind: 'metal', faces: 'fklrb' })
  for (const [x, s] of [[from, -1], [to, 1]]) {
    const z = [0.03, out]
    const [a, b] = s < 0 ? z : [z[1], z[0]]
    w.quad([[x, low - 0.1, a], [x, low - 0.1, b], [x, roof(b), b], [x, roof(a), a]], 0x59615f, { kind: 'metal' })
    w.glass(x + s * 0.02, 0.55, out / 2, out - 0.3, 2.05, { goods: 'restaurant', depth: 6, side: -s })
  }
  w.box({ x: (from + to) / 2, y: low - 0.1, z: out - 0.1, w: to - from, h: 0.6 - low, d: 0.12, tone: 'graphite', kind: 'plaster', faces: 'flrt' })
  w.glass((from + to) / 2, 0.5, out, to - from, roof(out) - 0.5, { goods: 'restaurant', depth: 3.4 })
  for (let i = 0; i <= n; i++) w.box({ x: from + i * step, y: 0.5, z: out - 0.04, w: 0.08, h: roof(out) - 0.5, d: 0.09, tone: 'graphite', kind: 'metal', faces: 'flr' })
  w.box({ x: (from + to) / 2, y: 2.15, z: out - 0.02, w: to - from, h: 0.06, d: 0.06, tone: 'graphite', kind: 'metal', faces: 'ftb', level: MIDDLE })
  w.sign({ x: 59.6, y: 3.72, w: 3.6, h: 0.46, text: 'ՌԵՍՏՈՐԱՆ', style: 'letters', fg: '#7b2531' })
}
function toTumanyan(w, kit) {
  shell(w, 0, w.length, 'left')
  crown(w, { y: w.height, h: 0.8, out: 0.6, from: 0, to: w.length }, kit)
  plain(w, 2.65, 12, kit, { round: true })
  loggias(w, 7.1, kit)
  plain(w, 11.4, 13, kit, { round: true })
  const show = { frame: brown, y: 0.36, h: 2.6, goods: 'restaurant' }
  for (const x of [2.65, 11.2]) w.display({ ...show, x, w: 2.4, bays: 2 })
  w.door({ x: 6.6, w: 1.5, h: 2.4, style: 'glass', fanlight: 0.4, frame: brown, goods: 'restaurant' })
  w.awning({ x: 6.6, y: 3.7, w: 3.6, out: 1.1, drop: 0.45, tone: 'wine' })
  for (const x of [4.5, 8.8]) w.lamp({ x, y: 2.5 })
  w.pipe({ x: w.length - 0.25, from: 0.4, to: 16.4 })
  for (const [x, y] of [[4.4, 4.6], [9.2, 11.6]]) w.aircon({ x, y })
}
