// The house in the fork of Tigran Mets Avenue and Khorenatsi Street, Tigran Mets 31A:
// five floors, violet grey tuff below, brown tuff of many tones above, three stacks of
// balconies with ribbed plastic fronts, a glass shop with a yellow edge and the letters
// of the bank on the roof.
//
// Seen in a photo of Dor Shabashewitz on Wikimedia Commons (31a Tigran Mets Ave, Yerevan,
// 12 March 2024). Worked out from it with the people at the shop as a measure: shop 3.95 m
// high, second floor at 7.1 m, floors 3 m apart, cornice at 17.4 m. The names Tashir Pizza
// and AraratBank can be read in it. Both signs are plain lettering without the marks of the
// firms. The long wall on the avenue behind the plane trees is drawn by its type
// (src/houseFacts/tigranmets.js), nobody has seen it.
import { noise } from '../kit.js'

const house = 223099237

export const takes = [[house, 2, 3, 4]]
export const places = [
  { name: 'Tigran Mets 31A, front to the fork', wall: [house, 4], part: front },
  { name: 'Tigran Mets 31A, shop and roof letters', wall: [house, 4], part: shop },
  { name: 'Tigran Mets 31A, Khorenatsi Street', wall: [house, 3], part: flank },
  { name: 'Tigran Mets 31A, yard', wall: [house, 2], part: back },
]
export function build(at, place, kit) {
  place.part(at, kit, place)
}

const brown = 0x9a8478 // upper floors, written lighter than in the photo: the front looks north and lies in the shade
const violet = 0xb3a3a0 // the two lower floors
const edge = 0x75645b // cornice, brackets
const pale = 0xc0b0ae // the course between them
const ribbed = 0xb9ad86 // yellowed plastic in the balconies
const dark = 0x33302e
const yellow = 0xe3b81f
const line = 7.05 // the course between violet and brown
const floors = [7.15, 10.1, 13.1] // the three brown ones

// Single blocks a shade lighter or darker, as in every wall of this street.
function patches(w, kit, count, lo, hi, base) {
  if (kit.pen.dry) return
  for (let i = 0; i < count; i++) {
    const a = noise(i * 1.7 + w.length),
      b = noise(i * 3.1 + 5),
      wide = 0.55 + noise(i + 9) * 0.55
    const x = 0.8 + a * (w.length - 1.6),
      y = Math.ceil(lo / 0.42 + (b * (hi - lo - 0.42)) / 0.42) * 0.42
    if (w.holes.some((q) => x + wide / 2 > q.l - 0.05 && x - wide / 2 < q.r + 0.05 && y + 0.42 > q.lo - 0.05 && y < q.hi + 0.05)) continue
    w.sheet(x, y + 0.01, 0.02, wide, 0.4, base[i % base.length], kit.levels.MIDDLE, 'plaster')
  }
}
function wall(w) {
  w.stone({ tone: violet, top: line })
  w.stone({ tone: brown, bottom: line })
  w.plinth({ tone: 0x6f6466, top: 0.55 })
  w.band({ y: line, h: 0.24, out: 0.12, tone: pale })
  w.cornice({ y: w.height + 0.05, h: 0.95, out: 0.62, tone: edge, teeth: true })
}
// Slab, dark frame, ribbed panels between the posts.
function balcony(w, kit, x, y, wide) {
  if (kit.pen.dry) return
  const { MIDDLE, NEAR } = kit.levels,
    out = 0.95
  w.box({ x, y: y - 0.16, w: wide, h: 0.16, d: out, tone: 0x57504b, faces: 'flrtb' })
  w.box({ x, y: y + 0.04, w: wide - 0.06, h: 0.78, d: out - 0.04, tone: ribbed, faces: 'flr', kind: 'plaster' })
  w.box({ x, y: y + 0.93, z: out - 0.06, w: wide, h: 0.06, d: 0.06, tone: dark, kind: 'metal' })
  for (const s of [-1, 1]) w.box({ x: x + s * (wide / 2 - 0.03), y: y + 0.93, w: 0.06, h: 0.06, d: out - 0.06, tone: dark, faces: 'lrtb', level: MIDDLE })
  const n = 4
  for (let i = 0; i <= n; i++) w.box({ x: x + (i / n - 0.5) * (wide - 0.06), y: y - 0.02, z: out - 0.05, w: 0.055, h: 0.98, d: 0.06, tone: dark, faces: 'flr', level: MIDDLE })
  const ribs = Math.round(wide / 0.13)
  for (let i = 1; i < ribs; i++) w.sheet(x + (i / ribs - 0.5) * (wide - 0.1), y + 0.05, out - 0.035, 0.025, 0.76, 0x8f8564, NEAR)
}
const above = (w, x, y, i, j, balconyDoor = true) =>
  w.window({ x, y: balconyDoor ? y + 0.06 : y + 0.75, w: i % 2 ? 1.45 : 1.55, h: balconyDoor ? 2.25 : 1.6, panes: 'cross', frame: (i * 3 + j) % 5 === 1 ? 0x6b4630 : 'white', sill: null, seed: i * 7 + j * 31 })

function front(w, kit) {
  wall(w)
  const xs = [7, 10.7, 14.4]
  for (const [i, x] of xs.entries()) {
    for (const [j, y] of floors.entries()) {
      above(w, x, y, i, j)
      balcony(w, kit, x, y, 3.35)
      if ((i + j) % 3 !== 1) w.aircon({ x: x - 1.35, y: y + 1.65 })
    }
    w.window({ x, y: 4.55, w: 1.2, h: 1.75, panes: 'cross', sill: null, seed: i + 90 })
  }
  w.band({ y: 4.22, h: 0.2, out: 0.26, tone: 0x8a7879, from: 5.2, to: 16.2 })
  patches(w, kit, 90, line + 0.42, 16.2, [0xad988b, 0x88746a, 0xb7a498, 0x917d74])
  patches(w, kit, 26, 4.62, line - 0.4, [0xc4b4b2, 0xa29190])
}

// The glass shop runs along the whole front, one metre before the wall. Its middle part
// stands a little higher and further out.
function shop(w, kit) {
  const { ALWAYS, MIDDLE } = kit.levels,
    L = w.length,
    out = 1.24 // hides the awning of the older pizzeria front (mashtotsShops.js), which a mission uses
  const lo = Math.min(w.grade(0, out), w.grade(L, out), w.grade(L / 2, out))
  const part = (from, to, d, top, o = {}) => {
    const x = (from + to) / 2,
      wide = to - from
    w.box({ x, y: lo - 0.3, w: wide, h: 0.42 + 0.3, d, tone: 0x77736f, kind: 'plaster', faces: 'flrt' })
    w.glass(x, lo + 0.42, d - 0.04, wide, top - 0.5 - lo - 0.42, { goods: o.goods ?? 'restaurant', depth: 3.4, seed: from })
    for (const [u, s] of [[from, -1], [to, 1]]) w.glass(u, lo + 0.42, d / 2, d - 0.06, top - 0.5 - lo - 0.42, { goods: 'papered', depth: 2, side: s })
    w.box({ x, y: top - 0.5, w: wide + 0.1, h: 0.5, d: d + 0.05, tone: yellow, faces: 'flrtb' })
    const n = Math.round(wide / 1.12)
    for (let i = 0; i <= n; i++) w.box({ x: from + 0.04 + (i / n) * (wide - 0.08), y: lo + 0.1, z: d - 0.09, w: 0.08, h: top - 0.55 - lo, d: 0.11, tone: 0x2b3336, faces: 'flr', level: i % n ? MIDDLE : ALWAYS })
    // Frosted panes at both ends, clear ones in the middle.
    if (o.frost) for (let i = 0; i < n; i++) if (!o.clear?.includes(i)) w.sheet(from + ((i + 0.5) / n) * wide, lo + 0.42, d - 0.02, wide / n - 0.1, top - 0.95 - lo, 0xa9bfc2)
  }
  part(-0.05, 9, out, 3.75, { frost: true, clear: [5, 6] })
  part(9, 15, out + 0.3, 3.98, { goods: 'bank' })
  part(15, L + 0.05, out, 3.75, { frost: true })
  const door = 12,
    foot = w.grade(door, out + 0.5)
  w.box({ x: door, y: foot, z: out + 0.24, w: 1.9, h: 2.5, d: 0.1, tone: 0x2b3336, faces: 'flrt' })
  w.glass(door, foot + 0.08, out + 0.36, 1.7, 2.32, { goods: 'lobby', depth: 3 })
  w.sheet(door, foot + 0.08, out + 0.375, 0.07, 2.32, 0x2b3336, MIDDLE)
  w.box({ x: L / 2, y: 3.75, w: L, h: 0.05, d: out, tone: 0x8d8a85, faces: 't' })
  // On the frosted glass, black in the photo at the right end, white at the left.
  w.sign({ x: 3.1, y: 2.5, z: out, w: 4.4, h: 0.72, text: 'ՏԱՇԻՐ ՊԻՑՑԱ', style: 'letters', fg: '#f7f5ee' })
  w.sign({ x: 17.35, y: 2.52, z: out, w: 4, h: 0.62, text: 'TASHIR PIZZA', style: 'letters', fg: '#f7f5ee' })
  w.solid({ x: L / 2, z: out / 2, w: L + 0.1, d: out, h: 3.9 })
  // Letters on a steel frame above the cornice, seen from the whole crossing.
  const top = w.height + 0.1,
    [from, to] = [6.2, 17.6]
  for (const v of [0.95, 2.75]) w.box({ x: (from + to) / 2, y: top + v, z: -0.75, w: to - from, h: 0.06, d: 0.06, tone: 0x55585a, kind: 'metal', faces: 'fktb', level: MIDDLE })
  for (let i = 0; i <= 9; i++) {
    const x = from + (i / 9) * (to - from)
    w.box({ x, y: top - 0.1, z: -0.74, w: 0.05, h: 2.9, d: 0.05, tone: 0x55585a, faces: 'flrk', level: MIDDLE })
  }
  for (let i = 0; i < 9; i += 2) w.limb([from + (i / 9) * (to - from), top - 0.1, -2.1], [from + (i / 9) * (to - from), top + 2.6, -0.75], 0.03, 0.03, { sides: 3, tone: 0x55585a, level: MIDDLE, kind: 'metal' })
  w.sign({ x: (from + to) / 2, y: top + 0.3, z: -0.68, w: to - from - 0.2, h: 3.1, text: 'AraratBank', style: 'letters', fg: '#3c4d63', lit: true })
}

// Towards Khorenatsi Street. x = L is the corner of the front.
function flank(w, kit) {
  wall(w)
  const L = w.length,
    [a, b, c, d] = [L - 2, L - 5.1, L - 8.2, L - 12.7]
  for (const [j, y] of floors.entries()) {
    for (const [i, x] of [a, c].entries()) {
      above(w, x, y, i + j, j)
      // The lowest one is only a stone sill in the photo.
      if (j) balcony(w, kit, i ? x : x - 0.6, y, i ? 2.7 : 3.4)
      else w.box({ x, y: y - 0.2, w: 1.9, h: 0.18, d: 0.3, tone: edge, level: kit.levels.MIDDLE })
    }
    above(w, b, y, 2, j, false)
    above(w, d, y, 3, j, false)
    w.aircon({ x: a + 1.15, y: y + 1.9 })
    if (j !== 1) w.aircon({ x: c + 1.25, y: y + 1.2 })
  }
  // The outer window of the top floor stands on a small carved shelf.
  w.box({ x: d, y: floors[2] - 0.02, w: 2.6, h: 0.3, d: 0.24, tone: edge })
  for (const [i, x] of [a, b, c, d].entries()) w.window({ x, y: 4.45, w: 1.15, h: 1.85, panes: 'two', sill: 0x8a7879, frame: i > 1 ? 0x5a4636 : 'white', seed: i + 60 })
  // Ground floor: three arched windows and the door of the stairs.
  for (const [i, x] of [a, b, c].entries()) {
    w.window({ x, y: 0.55, w: 1.35, h: 2.45, arch: true, frame: 0x3a3a3c, sill: null, goods: 'office', seed: i })
    w.ring({ x, y: 2.33, r: 0.69, t: 0.26, out: 0.05, tone: 0x85757a })
  }
  w.door({ x: d, w: 1.15, h: 2.3, style: 'iron', surround: 0xc9c2b8, y: 0.05 })
  w.box({ x: d, y: w.grade(d) + 2.75, w: 2, h: 0.35, d: 0.3, tone: 0xb9b0a8 })
  w.pipe({ x: L - 0.35, from: 0.2, to: line, tone: 0x5b2f2a })
  w.pipe({ x: L - 0.35, from: line, to: w.height - 0.8, tone: 0x9ba1a3 })
  patches(w, kit, 70, line + 0.42, 16.2, [0xad988b, 0x88746a, 0xb7a498, 0x917d74])
  patches(w, kit, 34, 0.84, line - 0.4, [0xc4b4b2, 0xa29190, 0xb9a8a8])
}
// The short wall to the yard: a guess in the rhythm of its neighbour.
function back(w) {
  wall(w)
  for (const [j, y] of [1.1, 4.45, ...floors.map((f) => f + 0.75)].entries())
    for (const [i, x] of [2.2, 6.5, 10.8].entries()) w.window({ x, y, w: 1.25, h: 1.65, frame: (i + j) % 3 ? 'white' : 0x6b4630, sill: null, seed: i + j * 11, grille: j === 0 })
}
