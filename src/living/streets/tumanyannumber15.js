// Tumanyan 15, a house of dark brown tuff from the 1940s: a great loggia of three arches
// in the middle, one more arch at each end, small round windows between them.
//
// Drawn after a photo of 24 February 2023 by Namastucci (Commons, "Tumanyan Street,
// 15.png", CC BY-SA 4.0), which shows the whole front from across the street. The four
// corners of the front were laid on the 50.35 m of the map: windows, belts and arches
// below are measured in it and are right to about 0.2 m. The names over the shops can be
// read in the same photo, the bank also stands on the map.
// Guess: the pub sign (only the map has it), what stands behind the glass.
import { noise } from '../kit.js'

const house = 31869260
export const takes = [[house, 2]]
const split = [0, 18, 31.45, 50.35] // the rain pipes part the front
export const places = [
  { name: 'Tumanyan 15, left part', wall: [house, 2], part: 0 },
  { name: 'Tumanyan 15, great loggia', wall: [house, 2], part: 1 },
  { name: 'Tumanyan 15, right part', wall: [house, 2], part: 2 },
]

const tuff = 0x9d8a81 // brown, hardly red: the shade of the street adds the red
const trim = 0x8b7870 // belts, rings and eaves
const wet = 0x70625c // stone balconies, dark from the rain
const clay = 0x96614f // painted balusters and slabs
const iron = 0x2f2c2b
const middle = 25.1 // axis of the front, everything stands left and right of it
const belt = 8.1
const top = 16.2 // under the eaves

export function build(w, { part }, kit) {
  const [from, to] = [split[part], split[part + 1]]
  w.stone({ tone: tuff, course: 0.4, from, to, top: 16.7 }) // up behind the eaves
  w.plinth({ tone: 0x73665f, kind: 'ashlar', course: 0.4, top: 0.42, out: 0.05, from, to })
  belts(w, from, to, kit.levels)
  ;[left, loggias, right][part](w, kit)
  ;[() => {}, dormers, () => {}][part](w, kit)
}

// The belt over the second floor with its teeth, and the eaves on their brackets.
function belts(w, from, to, { MIDDLE, NEAR }) {
  const x = (from + to) / 2,
    l = to - from
  w.box({ x, y: belt, w: l, h: 0.1, d: 0.06, tone: trim, faces: 'fb', level: MIDDLE })
  w.box({ x, y: belt + 0.26, w: l, h: 0.16, d: 0.2, tone: trim, faces: 'flrtb' })
  const teeth = Math.round(l / 0.3)
  for (let i = 0; i < teeth; i++) w.box({ x: from + ((i + 0.5) * l) / teeth, y: belt + 0.12, w: 0.14, h: 0.14, d: 0.13, tone: trim, faces: 'frb', level: NEAR })
  const a = from ? from : -0.85,
    b = to > 50 ? w.length + 0.85 : to
  w.band({ y: top - 0.42, h: 0.2, out: 0.03, tone: trim, carved: 'braid', from, to })
  w.box({ x: (a + b) / 2, y: top, w: b - a, h: 0.34, d: 0.16, z: 0, tone: trim, faces: 'flrb' })
  w.box({ x: (a + b) / 2, y: top + 0.34, w: b - a, h: 0.2, d: 0.88, tone: trim, faces: 'flrtb' })
  const n = Math.round(l / 0.8)
  for (let i = 0; i < n; i++) w.box({ x: from + ((i + 0.5) * l) / n, y: top + 0.02, w: 0.27, h: 0.32, d: 0.6, tone: wet, faces: 'flrb', level: MIDDLE })
}

// ---- Windows ----
// By day most panes are dark, some have curtains at their sides, a few a net curtain.
// The seed decides, see the glass in materials.js.
function pane(w, { seed = 0, ...o }) {
  const kind = noise(seed * 1.7 + o.x * 0.9),
    [from, to] = kind < 0.52 ? [0.88, 0.99] : kind < 0.84 ? [0.4, 0.7] : [0.02, 0.36]
  let k = 0
  for (; k < 200; k++) {
    const q = noise(w.seed + o.x * 3.1 + o.y * 17.3 + seed + k),
      hung = (q * 3.7) % 1
    if (q > 0.02 && q < 0.97 && hung > from && hung < to) break
  }
  w.window({ ...o, seed: seed + k })
}
const frame = (n) => ['white', 'white', 'white', 0x7a4a34][Math.floor(noise(n) * 4)]
const round = { w: 1.12, arch: true, panes: 'cross', sill: trim }
function ring(w, x, y, r, t = 0.27) {
  w.ring({ x, y, r, t, out: 0.03, tone: trim })
}
// Second, third and fourth floor of a plain column.
function plain(w, x, n, skip = '') {
  if (!skip.includes('2')) pane(w, { ...round, x, y: 5.85, h: 1.82, frame: frame(n), seed: n })
  if (!skip.includes('2')) ring(w, x, 7.11, 0.56)
  if (!skip.includes('3')) pane(w, { x, y: 9.65, w: 1.12, h: 1.85, panes: 'cross', sill: null, frame: frame(n + 7), seed: n + 7 })
  pane(w, { ...round, x, y: 13.3, w: 1, h: 1.85, frame: frame(n + 14), seed: n + 14 })
  ring(w, x, 14.65, 0.5, 0.24)
}
// A column with a door on the fourth floor and its little balcony on two brackets.
function doors(w, x, n, kit, third = true) {
  const { MIDDLE } = kit.levels
  pane(w, { ...round, x, y: 5.85, h: 1.82, frame: frame(n), seed: n })
  ring(w, x, 7.11, 0.56)
  if (third) {
    pane(w, { x, y: 8.62, w: 1.15, h: 2.88, panes: 'cross', sill: null, frame: frame(n + 7), seed: n + 7 })
    rail(w, x, 8.55, 1.55, 0.3, kit)
  }
  pane(w, { ...round, x, y: 12.62, w: 1.05, h: 2.55, sill: null, frame: frame(n + 14), seed: n + 14 })
  ring(w, x, 14.65, 0.53, 0.26)
  w.box({ x, y: 12.44, w: 1.95, h: 0.16, d: 0.72, tone: clay, faces: 'flrtb' })
  for (const s of [-1, 1]) w.box({ x: x + s * 0.72, y: 12.16, w: 0.24, h: 0.28, d: 0.5, tone: clay, faces: 'flrb', level: MIDDLE })
  rail(w, x, 12.6, 1.9, 0.68, kit)
}
// Thin iron bars, far cheaper than the balcony of the kit, eight metres up nobody sees
// the difference.
function rail(w, x, y, width, out, { MIDDLE, NEAR }, h = 0.95) {
  const bar = { tone: iron, kind: 'metal' }
  for (const [v, t] of [[h - 0.05, 0.05], [0.08, 0.03]]) {
    w.box({ x, y: y + v, z: out - 0.05, w: width, h: t, d: 0.045, faces: 'fkb', ...bar, level: v > 0.2 ? undefined : MIDDLE })
    for (const s of [-1, 1]) w.box({ x: x + s * (width / 2 - 0.02), y: y + v, z: 0, w: 0.04, h: t, d: out - 0.03, faces: 'lrb', ...bar, level: MIDDLE })
  }
  const n = Math.round(width / 0.15)
  for (let i = 0; i <= n; i++) w.box({ x: x + (i / n - 0.5) * (width - 0.04), y, z: out - 0.04, w: 0.022, h: h - 0.04, d: 0.02, faces: 'fk', ...bar, level: i % n ? NEAR : MIDDLE })
  if (out > 0.4) for (const s of [-1, 1]) for (const z of [0.12, 0.28, 0.44]) w.box({ x: x + s * (width / 2 - 0.02), y, z, w: 0.02, h: h - 0.04, d: 0.02, faces: 'lr', ...bar, level: NEAR })
}
// Balusters of painted stone between a foot and a rail.
function balusters(w, from, to, y, z, tone, { MIDDLE, NEAR, FAR }, h = 0.95) {
  const l = to - from,
    x = (from + to) / 2
  w.box({ x, y, z: z - 0.1, w: l, h: 0.12, d: 0.2, tone, faces: 'fkt', level: MIDDLE })
  w.box({ x, y: y + h - 0.13, z: z - 0.12, w: l, h: 0.13, d: 0.24, tone, faces: 'fktb' })
  const n = Math.max(3, Math.round(l / 0.25))
  for (let i = 0; i < n; i++) {
    const u = from + ((i + 0.5) * l) / n
    w.post({ x: u, y: y + 0.12, z, r: 0.05, top: 0.085, h: (h - 0.25) * 0.45, tone, sides: 4, level: MIDDLE })
    w.post({ x: u, y: y + 0.12 + (h - 0.25) * 0.45, z, r: 0.085, top: 0.045, h: (h - 0.25) * 0.55, tone, sides: 4, level: NEAR })
  }
  w.sheet(x, y + 0.1, z, l, h - 0.2, 0x6f4a40, FAR)
}
// A heavy stone balcony of the second floor.
function terrace(w, from, to, kit) {
  const { MIDDLE } = kit.levels,
    x = (from + to) / 2,
    l = to - from
  w.box({ x, y: 4.78, w: l, h: 0.2, d: 1.05, tone: wet, faces: 'flrtb' })
  balusters(w, from + 0.3, to - 0.3, 4.98, 0.9, clay, kit.levels)
  for (const u of [from, to]) {
    const s = u === from ? 1 : -1
    w.box({ x: u + s * 0.16, y: 4.98, z: 0.72, w: 0.32, h: 1, d: 0.34, tone: wet, faces: 'flrkt' })
    w.box({ x: u + s * 0.12, y: 4.98 + 0.82, z: 0, w: 0.24, h: 0.13, d: 0.75, tone: wet, faces: 'lrtb', level: MIDDLE })
    w.box({ x: u + s * 0.12, y: 4.98, z: 0, w: 0.16, h: 0.82, d: 0.72, tone: clay, faces: 'lr', level: MIDDLE })
  }
  const n = Math.max(2, Math.round(l / 2.7))
  for (let i = 0; i <= n; i++) w.box({ x: from + 0.35 + ((l - 0.7) * i) / n, y: 4.42, w: 0.36, h: 0.36, d: 0.72, tone: wet, faces: 'flrb', level: MIDDLE })
}
// An open room in the wall: painted walls behind the stone, with a window or a door.
function room(w, x, y, width, h, deep, paint, { arch = 0, pane = 0x7a4a34, glass = [0, 1.4, 2.2], seed = 0 }, { MIDDLE }) {
  w.hole({ x, y, w: width, h, depth: deep, arch, tone: paint })
  if (w.kit.pen.dry) return
  w.sheet(x, y, -deep, width, h, paint, undefined, 'plaster')
  const [u, a, b] = glass
  w.glass(x + u, y + 0.05, -deep + 0.03, a, b, { goods: 'home', seed })
  for (const s of [-1, 0, 1]) w.sheet(x + u + (s * (a - 0.08)) / 2, y + 0.05, -deep + 0.055, 0.08, b, pane, MIDDLE)
  for (const v of [0.05, b * 0.72, b]) w.sheet(x + u, y + v, -deep + 0.06, a, 0.07, pane, MIDDLE)
}
// The arch at either end, over three floors.
function bay(w, x, n, kit) {
  const { MIDDLE } = kit.levels,
    r = 1.05
  // Fourth floor: a deep arch on two carved heads.
  room(w, x, 12.35, r * 2, 2.6, 0.75, 0xc9a95a, { arch: r, pane: 0x5b3a40, glass: [0, 1.8, 2.05], seed: n }, kit.levels)
  for (const [k, t, out] of [[0.02, 0.2, 0.06], [0.24, 0.2, 0.13], [0.46, 0.1, 0.18]]) w.ring({ x, y: 13.9, r: r + k, t, out, tone: trim })
  for (const s of [-1, 1]) {
    w.box({ x: x + s * (r + 0.24), y: 13.45, w: 0.62, h: 0.44, d: 0.24, tone: trim, faces: 'flrtb' })
    w.box({ x: x + s * (r + 0.24), y: 13.3, w: 0.46, h: 0.15, d: 0.15, tone: trim, level: MIDDLE })
  }
  rail(w, x, 12.4, r * 2, 0.06, kit)
  w.box({ x, y: 12.02, w: r * 2 + 0.7, h: 0.32, d: 0.14, tone: trim, faces: 'flrtb', level: MIDDLE })
  // Third floor: a square opening behind painted balusters.
  room(w, x, 8.55, 2.2, 2.85, 0.75, 0xc7bd9c, { pane: 'white', glass: [-0.15, 1.6, 2.6], seed: n + 5 }, kit.levels)
  balusters(w, x - 1.1, x + 1.1, 8.56, -0.12, clay, kit.levels, 0.98)
  // Second floor: a wide round window over a stone balcony.
  pane(w, { x, y: 5, w: 1.72, h: 2.62, arch: true, panes: 'cross', sill: null, frame: 'white', depth: 0.32, seed: n + 9 })
  ring(w, x, 6.76, 0.86, 0.34)
  terrace(w, x - 1.65, x + 1.65, kit)
}

// ---- Left part ----
function left(w, kit) {
  bay(w, middle - 22.4, 1, kit)
  doors(w, middle - 18.4, 3, kit, false)
  pane(w, { x: middle - 18.4, y: 9.4, w: 1.12, h: 2.1, panes: 'cross', sill: null, frame: 'white', seed: 4 })
  balusters(w, middle - 18.96, middle - 17.84, 8.6, 0.1, clay, kit.levels, 0.78)
  plain(w, middle - 15.8, 5)
  doors(w, middle - 13.3, 6, kit, false)
  pane(w, { x: middle - 13.3, y: 9.4, w: 1.12, h: 2.1, panes: 'cross', sill: null, frame: 'white', seed: 6 })
  balusters(w, middle - 13.86, middle - 12.74, 8.6, 0.1, clay, kit.levels, 0.78)
  plain(w, middle - 10.7, 8)
  // The last column has doors on all floors.
  const x = middle - 8.2
  pane(w, { ...round, x, y: 5.02, h: 2.65, sill: null, frame: 'white', seed: 10 })
  ring(w, x, 7.11, 0.56)
  w.box({ x, y: 4.8, w: 1.95, h: 0.16, d: 0.72, tone: wet, faces: 'flrtb' })
  rail(w, x, 4.96, 1.9, 0.68, kit)
  pane(w, { x, y: 8.62, w: 1.15, h: 2.88, panes: 'cross', sill: null, frame: 'white', seed: 11 })
  rail(w, x, 8.55, 1.9, 0.62, kit)
  pane(w, { ...round, x, y: 12.62, w: 1.05, h: 2.55, sill: null, frame: 'white', seed: 12 })
  ring(w, x, 14.65, 0.53, 0.26)
  w.box({ x, y: 12.44, w: 1.95, h: 0.16, d: 0.72, tone: clay, faces: 'flrtb' })
  rail(w, x, 12.6, 1.9, 0.68, kit)
  // Ground floor: plain windows with drawn curtains, the door of the house, the first
  // window of the shop under the lath roof.
  for (const u of [1.7, 5.85, 8.45]) w.window({ x: u, y: 1.85, w: 0.98, h: 1.75, panes: 'one', sill: null, frame: 0xcfc4a8, seed: u, goods: 'papered' })
  w.door({ x: 12.3, w: 1.3, h: 2.3, fanlight: 0.35, style: 'wood', frame: 0x6a3a2c, surround: trim })
  w.band({ y: 3.25, h: 0.4, out: 0.06, tone: trim, carved: 'vine', from: 11.3, to: 13.3 })
  w.box({ x: 12.3, y: 3.68, w: 2.3, h: 0.14, d: 0.24, tone: trim, faces: 'flrtb', level: kit.levels.MIDDLE })
  w.sign({ x: 7.15, y: 4, w: 2, h: 0.42, text: 'Yerevan Pub', style: 'board', bg: 'darkBasalt', fg: '#e3d7b9' })
  showcase(w, 16.15, kit)
  lath(w, 15.05, 18, kit)
  w.aircon({ x: 13.75, y: 3.5 })
  w.aircon({ x: 15.7, y: 14 })
  w.aircon({ x: 16.6, y: 11.65 })
  pipe(w, 18)
}
function pipe(w, x) {
  w.pipe({ x: x - 0.1, from: 4.4, to: top - 0.1, tone: 0x7d7f82 })
}
// One of the five tall windows of the shop, each with a blind.
function showcase(w, x, { MIDDLE }) {
  const lo = 0.4
  w.display({ x, w: 1.25, y: lo - w.grade(x), h: 3.35, goods: 'clothes', frame: 0x6f6a66, transom: 1, sill: null, depth: 0.2 })
  for (const s of [-1, 1]) w.box({ x: x + s * 0.72, y: lo - 0.1, w: 0.18, h: 3.6, d: 0.07, tone: 0x8f8983, faces: 'flr', level: MIDDLE })
  w.box({ x, y: lo + 3.36, w: 1.62, h: 0.16, d: 0.07, tone: 0x8f8983, faces: 'flrb', level: MIDDLE })
  w.awning({ x, y: 3.62, w: 1.3, out: 0.75, drop: 0.62, valance: 0.1, tone: 0x75695b })
}
function lath(w, from, to) {
  w.box({ x: (from + to) / 2, y: 4.1, w: to - from, h: 0.24, d: 0.42, tone: 0x9c958d, faces: 'flrtb' })
}

// ---- The middle: three arches over two floors, three more under them ----
function loggias(w, kit) {
  const { MIDDLE } = kit.levels
  const three = [-2.6, 0, 2.6].map((d) => middle + d),
    r = 0.93
  plain(w, middle - 5.35, 20)
  plain(w, middle + 5.15, 23)
  for (const [i, x] of three.entries()) {
    const paint = [0x8a7a68, 0xd6c27c, 0xd2ba6c][i]
    // The upper room, its floor is a beam between the columns.
    room(w, x, 12.12, r * 2, 3.16, 1.15, paint, { arch: r, glass: [0.2, 1.1, 2.1], seed: 30 + i }, kit.levels)
    for (const [k, t, out] of [[0.02, 0.17, 0.05], [0.2, 0.17, 0.11], [0.38, 0.09, 0.16]]) w.ring({ x, y: 14.35, r: r + k, t, out, tone: trim })
    rail(w, x, 12.16, r * 2, 0.04, kit)
    w.box({ x, y: 11.52, w: r * 2 + 0.1, h: 0.6, d: 0.06, z: 0.02, tone: trim, faces: 'fbt' })
    // The lower room. The first one is glazed.
    if (i) room(w, x, 8.55, r * 2, 2.95, 1.15, paint, { glass: [-0.1, 1.2, 2.2], seed: 40 + i }, kit.levels)
    else pane(w, { x, y: 9.4, w: r * 2 - 0.1, h: 2.1, panes: 'one', sill: null, frame: 0x6b5a50, depth: 0.45, seed: 40 })
    balusters(w, x - r, x + r, 8.56, 0.02, clay, kit.levels, 0.86)
    // Second floor: round doors in a deep reveal, one stone balcony for all three.
    pane(w, { x, y: 5, w: 1.52, h: 2.92, arch: true, panes: 'cross', sill: null, frame: 0x4d3a2e, depth: 0.6, seed: 50 + i })
    for (const [k, t, out] of [[0.02, 0.2, 0.04], [0.23, 0.14, 0.09]]) w.ring({ x, y: 7.16, r: 0.76 + k, t, out, tone: trim })
  }
  // Round columns with carved heads between the arches, half ones at the ends.
  for (const [i, d] of [-3.9, -1.3, 1.3, 3.9].entries()) {
    const x = middle + d,
      end = i % 3 === 0
    if (!end) w.post({ x, y: 8.52, z: 0, r: 0.4, top: 0.36, h: 5.2, sides: 10, tone: tuff, kind: 'plaster' })
    else w.box({ x: x + Math.sign(d) * 0.12, y: 8.52, w: 0.34, h: 5.2, d: 0.12, tone: tuff, kind: 'plaster', faces: 'flr', level: MIDDLE })
    w.box({ x, y: 13.68, w: end ? 0.7 : 0.8, h: 0.16, d: 0.4, tone: trim, faces: 'flrb', level: MIDDLE })
    w.box({ x, y: 13.84, w: end ? 0.8 : 0.96, h: 0.5, d: 0.46, tone: trim, faces: 'flrtb' })
    if (!end) w.box({ x, y: 11.3, w: 0.9, h: 0.26, d: 0.42, tone: trim, faces: 'flrtb', level: MIDDLE })
  }
  terrace(w, 20, 28.5, kit)
  for (const x of [18.95, 21.65, 24.35, 27.05]) showcase(w, x, kit)
  lath(w, 18, 28.45)
  // The household shop: glass from the pavement up, a white board above it.
  household(w, 28.55, 31.45, kit, true)
  for (const [x, y] of [[25.75, 7.95], [28.65, 11.2], [30.6, 5.05]]) w.aircon({ x, y })
  pipe(w, 31.45)
}
function household(w, from, to, kit, first) {
  const lo = 0.22
  if (first) {
    w.display({ x: (from + to) / 2 - 0.05, w: to - from - 0.2, y: lo - w.grade(30), h: 3.7, goods: 'tableware', frame: 0x8a5236, bays: 2, transom: 1.1 })
    w.box({ x: 30.85, y: 4, w: 4.7, h: 0.62, d: 0.1, tone: 0xe9e6df, faces: 'flrtb' })
    w.sign({ x: 30.85, y: 4.05, z: 0.1, w: 4.5, h: 0.52, text: 'ԱՄԵՆ ԻՆՉ ՏԱՆ ՀԱՄԱՐ', style: 'letters', fg: '#b3202a' })
  } else w.door({ x: 32.45, w: 1.25, h: 2.3, fanlight: 1.35, style: 'glass', frame: 0x8a5236, goods: 'tableware' })
}

// ---- Right part ----
function right(w, kit) {
  const { MIDDLE } = kit.levels
  doors(w, middle + 7.9, 60, kit)
  plain(w, middle + 10.55, 62)
  doors(w, middle + 13.15, 64, kit)
  plain(w, middle + 15.75, 66)
  doors(w, middle + 18.3, 68, kit)
  bay(w, middle + 22.3, 71, kit)
  household(w, 31.45, 33.2, kit, false)
  // The second door of the house in a frame with a straight cornice.
  w.door({ x: 37, w: 1.1, h: 2.35, fanlight: 0.35, style: 'wood', frame: 0x4d3a30 })
  for (const s of [-1, 1]) w.box({ x: 37 + s * 0.82, y: 0.1, w: 0.44, h: 3.3, d: 0.1, tone: trim, faces: 'flr' })
  w.box({ x: 37, y: 2.98, w: 2.08, h: 0.8, d: 0.1, tone: trim, faces: 'flrb' })
  w.box({ x: 37, y: 3.78, w: 2.5, h: 0.17, d: 0.28, tone: trim, faces: 'flrtb', level: MIDDLE })
  w.sign({ x: 34.4, y: 2.6, w: 0.62, h: 0.2, text: 'Թումանյան փողոց', style: 'plate' })
  w.sign({ x: 38.6, y: 2.6, w: 0.34, h: 0.24, text: '15', style: 'plate' })
  // The bank: three openings in broad stone frames.
  for (const [x, width, name] of [[40.45, 1.42, ''], [43.3, 1.45, ''], [47.1, 2.15, 'Էվոկաբանկ']]) {
    const g = w.grade(x),
      hi = name ? 4.05 : 3.92
    if (name) w.door({ x, w: width, h: 2.5, fanlight: hi - 2.52 - Math.max(0, w.grade(x, 0.6)), style: 'glass', frame: 0x9aa0a4, goods: 'bank' })
    else w.display({ x, w: width, y: 0.45 - g, h: hi - 0.45, goods: 'bank', frame: 0x4b3f74, transom: 0.62, sill: null })
    for (const s of [-1, 1]) w.box({ x: x + s * (width / 2 + 0.17), y: g - 0.1, w: 0.34, h: hi + 0.36 - g, d: 0.09, tone: trim, faces: 'flr' })
    w.box({ x, y: hi, w: width + 0.68, h: 0.34, d: 0.09, tone: trim, faces: 'flrtb' })
    w.box({ x, y: hi - 0.5, z: -0.14, w: width, h: 0.46, d: 0.06, tone: 0xe8e6e2, faces: 'fb' })
    w.box({ x, y: hi - 0.62, z: -0.14, w: width, h: 0.12, d: 0.06, tone: 0x4a3a8c, faces: 'fb', level: MIDDLE })
    if (name) w.sign({ x, y: hi - 0.47, z: -0.09, w: width * 0.92, h: 0.4, text: name, style: 'letters', fg: '#33324a' })
    for (const s of [-1, 1]) w.box({ x: x + s * (width / 2 + 0.52), y: 2.55, w: 0.1, h: 0.24, d: 0.12, tone: iron, faces: 'flrtb', level: MIDDLE })
  }
  w.band({ y: 4.3, h: 0.42, out: 0.07, tone: trim, carved: 'flower', from: 42.25, to: 44.35 })
  cash(w, 43.3, kit)
  for (const [x, y] of [[34.2, 11.55], [37.55, 7.55], [42.05, 11.35], [42.15, 7.35]]) w.aircon({ x, y })
  // Clipped evergreens in grey pots beside the bank.
  for (const x of [41.85, 44.85, 45.5, 48.75, 49.75]) pot(w, x, kit)
}
function cash(w, x, { MIDDLE, NEAR }) {
  const y = w.grade(x) + 0.55
  w.box({ x, y, z: -0.18, w: 0.95, h: 1.6, d: 0.16, tone: 0x4a3a8c, faces: 'flrt', level: MIDDLE })
  w.sheet(x, y + 0.12, 0, 0.7, 1.34, 0x35383c, MIDDLE)
  w.sheet(x, y + 0.86, 0.02, 0.44, 0.36, 0x7fa3b8, NEAR)
}
function pot(w, x, { MIDDLE }) {
  const s = w.spot(x, 0.55)
  s.solid({ w: 0.42, d: 0.42, h: 1.4, name: 'pot' })
  s.box({ z: -0.2, w: 0.4, h: 0.5, d: 0.4, tone: 0x8d8b88, faces: 'flrkt', level: MIDDLE })
  if (w.kit.pen.dry) return
  const p = (i, r, y) => [Math.sin((i * Math.PI) / 3) * r, y, Math.cos((i * Math.PI) / 3) * r]
  for (let i = 0; i < 6; i++) s.leaves([p(i, 0.24, 0.48), p(i + 1, 0.24, 0.48), p(i + 1, 0.03, 1.55), p(i, 0.03, 1.55)], 0x3f5a35, 'dense', MIDDLE, [[i * 0.25, 0], [i * 0.25 + 0.25, 0], [i * 0.25 + 0.25, 1.1], [i * 0.25, 1.1]])
}

// Four little houses with round shutters on the roof, seen from across the street.
function dormers(w, { levels: { MIDDLE } }) {
  if (w.kit.pen.dry) return
  for (const x of [25.3, 28.1, 30.9, 33.7]) {
    const [z, y] = [-2.4, top + 1.25] // the roof has risen a metre here
    w.box({ x, y, z: z - 1.6, w: 1.5, h: 1.25, d: 1.6, tone: 0xa58d80, kind: 'plaster', faces: 'flr' })
    w.box({ x, y: y + 1.25, z: z - 1.7, w: 1.75, h: 0.1, d: 1.95, tone: 0x9aa09f, kind: 'metal', faces: 'flrt' })
    for (let i = 0; i < 6; i++) {
      const a = [i, i + 1].map((k) => (k * Math.PI) / 6)
      w.quad([[x, y + 0.35, z + 0.03], [x + Math.cos(a[0]) * 0.5, y + 0.35 + Math.sin(a[0]) * 0.55, z + 0.03], [x + Math.cos(a[1]) * 0.5, y + 0.35 + Math.sin(a[1]) * 0.55, z + 0.03], [x, y + 0.35, z + 0.03]], 0x4a403b, { level: MIDDLE })
    }
  }
}
