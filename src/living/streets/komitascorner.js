// The corner of Komitas Avenue and Gyulbenkyan Street: number 12, the brown tuff house
// with a cut corner and dark bank windows, and number 12/1 behind it, the pink tower
// whose white balconies run round its corner.
//
// Seen in photos on Wikimedia Commons: The crossroads of Komitas-Gyulbenkyan-Kasyan
// streets (Zyzzzzzy, 2014), Komitas-Gyulbenkian interchnage, Yerevan (Spetsnaz1991,
// 2015), Farmers' Market in Yerevan0525 (Preacher lad, 2016). In the first one a metre
// of the house is 14 to 15 pixels. The bank had a name there; no newer photo and no map
// entry confirms it, so the board only says bank. Guesses: the shops on the long side
// behind the trees, and the side of the tower that looks at the yard.
import { noise } from '../kit.js'

const house = 117960825
const tower = 117960810

export const takes = [
  [house, 0, 6, 7, 8],
  [tower, 1, 2, 3],
]
export const places = [
  { name: 'Komitas 12, left half', wall: [house, 6], part: long, half: 0 },
  { name: 'Komitas 12, right half', wall: [house, 6], part: long, half: 1 },
  { name: 'Komitas 12, cut corner', wall: [house, 7], part: cut },
  { name: 'Komitas 12, bank', wall: [house, 8], part: bank },
  { name: 'Komitas 12, end', wall: [house, 0], part: end },
  { name: 'Komitas 12/1, front', wall: [tower, 2], part: front },
  { name: 'Komitas 12/1, right side', wall: [tower, 3], part: right },
  { name: 'Komitas 12/1, left side', wall: [tower, 1], part: left },
]
export function build(at, place, kit) {
  place.part(at, kit, place)
}

// ---- Number 12 ----
const tuff = 0x907b72 // brown with a little violet
const foot = 0x7b6860
const eaves = 0x584a43
const night = 0x191b1c // the black fronts of the bank
const rows = [4.15, 7.35, 10.55, 13.7]
const fronts = [0xb9b2a4, 0x9fb0b4, 0xc9c2b2, 0x8d9f9c]
// White plastic, old white wood, and here and there brown: every flat chose its own.
const frame = (x, j) => ['white', 'white', 0xd8d2c4, 'white', 0x7a5640][Math.floor(noise(x * 3.7 + j * 11) * 5)]
function face(w, from, to) {
  w.stone({ tone: tuff, from, to, course: 0.46 })
  w.stone({ tone: foot, from, to, top: 3.62, out: 0.05, course: 0.5 })
  w.band({ y: 3.62, h: 0.2, out: 0.12, tone: eaves, from, to })
  w.cornice({ y: w.height + 0.1, h: 0.75, out: 0.62, tone: eaves, teeth: true, from, to })
}
const plain = (w, x, wide = 1.3) => {
  for (const [j, y] of rows.entries()) w.window({ x, y, w: wide, h: 1.6, frame: frame(x, j), sill: null, seed: x + j * 5 })
}
const stair = (w, x) => {
  for (const [j, y] of rows.entries()) w.window({ x, y: y - 1.3, w: 0.8, h: 1.25, panes: 'one', frame: 0xcfc8ba, sill: null, goods: 'lobby', seed: x + j })
}
// A door and a window beside each other with a balcony of iron. Some are closed in.
function flat(w, kit, x, wide = 2.4, closed = []) {
  const { MIDDLE } = kit.levels
  for (const [j, y] of rows.entries()) {
    const n = noise(x * 1.9 + j * 7)
    w.window({ x, y: y - 0.62, w: 1.25, h: 2.22, panes: 'vent', frame: frame(x + 1, j), sill: null, seed: x + j * 3 })
    if (closed.includes(j)) w.balcony({ x, y: y - 0.68, w: wide, out: 0.95, style: 'glazed', tone: 0x9c8a7d, rail: fronts[j % 4] })
    else {
      w.balcony({ x, y: y - 0.68, w: wide, out: 0.9, h: 0.98, style: 'iron', tone: 0x8b7a6e })
      if (n > 0.45) w.sheet(x, y - 0.6, 0.86, wide - 0.1, 0.8, fronts[Math.floor(n * 40) % 4], MIDDLE)
    }
  }
}
function long(w, kit, { half }) {
  const L = w.length,
    mid = 17.6,
    from = half ? mid : 0,
    to = half ? L : mid
  face(w, from, to)
  // The street falls by two metres here. The tops of the arches stay on one line.
  const arched = (x, goods, wide = 2.3) => w.display({ x, w: wide, y: 0.5, h: 2.6 - w.grade(x), arch: true, goods, frame: 0xd8d4ca, bays: 2, sill: 0x6d5a50 })
  if (!half) {
    plain(w, 1.7)
    flat(w, kit, 4.7, 2.5, [1])
    plain(w, 7.4)
    stair(w, 9.8)
    plain(w, 12.2)
    flat(w, kit, 15, 2.5, [2, 3])
    arched(2.6, 'optics')
    arched(6.2, 'optics')
    w.sign({ x: 4.4, y: 3.02, w: 2.2, h: 0.45, text: 'ՕՊՏԻԿԱ', style: 'letters', fg: '#e9eef2' })
    w.door({ x: 9.8, w: 1.3, h: 2.3, style: 'iron', surround: foot })
    w.sign({ x: 11, y: 1.5, w: 0.5, h: 0.32, text: '12', style: 'plate' })
    arched(13.2, 'cafe')
    arched(16.2, 'cafe')
    w.sign({ x: 14.7, y: 3.02, w: 2.2, h: 0.45, text: 'ՍՐՃԱՐԱՆ', style: 'letters', fg: '#f0e2c4' })
    w.pipe({ x: 0.3, tone: 0x9c9792 })
  } else {
    plain(w, 19.6)
    flat(w, kit, 22.4, 2.4, [3])
    plain(w, 25)
    stair(w, 27)
    // The pair next to the corner has one shallow balcony in front of two windows.
    plain(w, 29.6)
    plain(w, 32.4)
    for (const [j, y] of rows.entries()) w.balcony({ x: 31, y: y - 0.5, w: 3.9, out: 0.55, h: 0.8, style: 'iron', tone: 0x8b7a6e, rail: j % 2 ? 'iron' : 0xc7c3b8 })
    arched(20, 'bakery')
    arched(23, 'bakery')
    w.sign({ x: 21.5, y: 3.02, w: 1.7, h: 0.45, text: 'ՀԱՑ', style: 'letters', fg: '#f0e2c4' })
    w.door({ x: 27, w: 1.3, h: 2.3, fanlight: 0.7, style: 'wood', surround: foot })
    const top = w.grade(30.9) + 3.7
    w.display({ x: 30.9, w: 3.6, y: 0.12, h: 3.5, transom: 0.85, goods: 'flowers', frame: 'iron', bays: 3 })
    w.sign({ x: 30.9, y: top, w: 3.8, h: 0.55, text: 'ԾԱՂԻԿՆԵՐ', style: 'board', bg: 0x8e2f27, fg: '#f4ead8' })
    w.awning({ x: 30.9, y: top, w: 3.7, out: 1.1, drop: 0.4, tone: 0x9a3a30 })
    w.aircon({ x: 28.3, y: 8.4 })
    w.pipe({ x: L - 0.25, tone: 0x9c9792 })
  }
}
// Black metal and dark glass from the pavement up to the board of the bank.
function black(w, from, to, spans) {
  w.stone({ tone: night, kind: 'metal', from, to, top: 3.1, out: 0.07 })
  w.box({ x: (from + to) / 2, y: 3.05, w: to - from, h: 0.85, d: 0.24, tone: night, kind: 'metal' })
  for (const [x, wide, bays] of spans) {
    const y = w.grade(x) + 3.3
    w.display({ x, w: wide, y: 0.12, h: 3.05, goods: 'bank', frame: 'iron', bays })
    // Panes of dark glass stand above it.
    for (let i = 0; i < bays; i++) w.sheet(x - wide / 2 + ((i + 0.5) * wide) / bays, y, 0.09, wide / bays - 0.12, 2.85 - y, 0x39454b, 0, 'metal')
  }
}
function cut(w, kit) {
  const L = w.length
  face(w, 0, L)
  plain(w, L / 2, 1.25)
  w.window({ x: 1.4, y: 1.15, w: 1.1, h: 1.7, frame: 0xd8d4ca, grille: true, sill: null, goods: 'office' })
  black(w, L - 2.7, L, [[L - 1.35, 2.4, 2]])
  w.box({ x: L - 1.35, y: 3.38, z: 0.24, w: 2.7, h: 0.16, d: 0.03, tone: 0x63b83a, faces: 'f' })
}
function bank(w, kit) {
  const L = w.length
  face(w, 0, L)
  flat(w, kit, 2.75, 2.3, [])
  plain(w, 5.5)
  plain(w, 7.3)
  flat(w, kit, 9.9, 2.3, [])
  plain(w, 14.2)
  // Black over the whole ground floor, a green line on the board above it.
  black(w, 0, L, [[1.9, 3.1, 2], [5.3, 3.1, 2], [12.6, 5.6, 4]])
  for (const [x, wide] of [[3.2, 5.8], [12.1, 6.6]]) w.box({ x, y: 3.38, z: 0.24, w: wide, h: 0.16, d: 0.03, tone: 0x63b83a, faces: 'ftb' })
  w.sign({ x: 7.45, y: 3.2, z: 0.24, w: 1.9, h: 0.5, text: 'ԲԱՆԿ', style: 'letters', fg: '#e8f0ea' })
  w.door({ x: 8.2, w: 1.8, h: 2.75, style: 'glass', frame: 'iron', goods: 'bank' })
  w.sheet(8.2, w.grade(8.2) + 3.3, 0.09, 1.7, 2.85 - w.grade(8.2) - 3.3, 0x39454b, 0, 'metal')
  w.pipe({ x: 12.4, from: 4, tone: 0x9c9792 })
  w.aircon({ x: 12.9, y: 4.3 })
  w.aircon({ x: 6.4, y: 9.2 })
  
}
function end(w, kit) {
  const L = w.length
  face(w, 0, L)
  flat(w, kit, 2.3, 3, [0, 1, 3])
  plain(w, 5.6)
  // The ground is nearly four metres lower here than at the other end of the house.
  w.display({ x: 2.3, w: 2.8, y: 0.5, h: 2.4, goods: 'office', frame: 0xd8d4ca, bays: 2 })
  w.window({ x: 5.6, y: -2.3, w: 1.2, h: 1.7, grille: true, sill: null, goods: 'office' })
  for (const x of [1.4, 3.2, 5.6]) w.window({ x, y: 1, w: 1.2, h: 1.7, grille: true, sill: null, seed: x })
  w.pipe({ x: 0.25, tone: 0x9c9792 })
}

// ---- Number 12/1 ----
const pink = 0xbf9f92
const white = 0xd9d5cb
const count = 12
const over = 1.35 // how far the balconies stand out
const start = 8.4 // where they begin on the front
const rise = (w) => w.height / count
// The outer edge of a balcony that runs round the right corner, in the frame of the front.
function edge(L) {
  const r = 3.4,
    x = L + over - r,
    z = over - r,
    points = [[start, 0.02], [start, over]]
  for (let i = 0; i <= 6; i++) {
    const a = (i * Math.PI) / 12
    points.push([x + r * Math.sin(a), z + r * Math.cos(a)])
  }
  return [...points, [L + over, -16.3], [L + 0.02, -16.3]]
}
// One storey of white parapet along a line of points, with its floor and underside.
// near gives the point of the wall behind a point of the edge.
function ledge(w, kit, points, y, near) {
  const { MIDDLE } = kit.levels
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]],
      [p, q] = [near(a), near(b)]
    w.quad([[a[0], y - 0.22, a[1]], [b[0], y - 0.22, b[1]], [b[0], y + 0.98, b[1]], [a[0], y + 0.98, a[1]]], white, { kind: 'plaster' })
    if (p[0] === a[0] && p[1] === a[1]) continue
    w.quad([[p[0], y - 0.22, p[1]], [q[0], y - 0.22, q[1]], [b[0], y - 0.22, b[1]], [a[0], y - 0.22, a[1]]], white, { kind: 'plaster', shade: 0.75 })
    w.quad([[a[0], y + 0.02, a[1]], [b[0], y + 0.02, b[1]], [q[0], y + 0.02, q[1]], [p[0], y + 0.02, p[1]]], 0x9b958b, { level: MIDDLE })
    w.quad([[b[0], y, b[1]], [a[0], y, a[1]], [a[0], y + 0.98, a[1]], [b[0], y + 0.98, b[1]]], white, { level: MIDDLE, shade: 0.8 })
  }
}
function base(w) {
  w.stone({ tone: pink, course: 0.5 })
  w.stone({ tone: 0x75645c, top: 3.5, out: 0.06, course: 0.5 })
}
function front(w, kit) {
  const { MIDDLE } = kit.levels,
    H = w.height,
    L = w.length,
    f = rise(w),
    points = edge(L),
    // Up to the third floor the low house next door stands against the side.
    short = [[start, 0.02], [start, over], [L - 0.2, over], [L - 0.2, 0.02]],
    wall = ([x, z]) => [Math.min(x, L), Math.min(z, 0)]
  base(w)
  for (let j = 1; j < count; j++) {
    const y = j * f
    ledge(w, kit, j > 3 ? points : short, y + 0.1, wall)
    w.window({ x: 1.9, y: y + 1.1, w: 0.7, h: 1.2, panes: 'one', frame: 0xcfc9bd, sill: null, goods: 'lobby', seed: j })
    w.window({ x: 6.7, y: y + 0.95, w: 1.1, h: 1.5, sill: null, seed: j + 4 })
    for (const [k, x] of [9.9, 12.4, 15].entries()) w.window({ x, y: y + 0.15, w: 1.7, h: 2.35, panes: k === 1 ? 'vent' : 'three', sill: null, frame: 'white', seed: j * 5 + k })
    // Every third flat has put glass on the round corner.
    if (j > 3 && noise(j * 5.3) > 0.42) {
      const arc = points.slice(2, 9)
      for (let i = 1; i < arc.length; i++) {
        const [a, b] = [arc[i - 1], arc[i]]
        w.quad([[a[0], y + 1.08, a[1]], [b[0], y + 1.08, b[1]], [b[0], y + f - 0.12, b[1]], [a[0], y + f - 0.12, a[1]]], noise(j * 3 + i) > 0.5 ? 0x7f98a5 : 0x6f8793, { kind: 'metal' })
        w.box({ x: a[0], y: y + 1.05, z: a[1] - 0.02, w: 0.07, h: f - 1.15, d: 0.06, tone: 'white', faces: 'flr', level: MIDDLE })
      }
    }
  }
  // A slim pillar of stone from bottom to top.
  w.box({ x: 4.3, y: 3.5, w: 1.9, h: H + 1.4 - 3.5, d: 0.35, tone: 0xb08f83, kind: 'ashlar', faces: 'flrtk' })
  w.box({ x: L / 2, y: H, z: -0.4, w: L, h: 0.9, d: 0.4, tone: pink, kind: 'ashlar', faces: 'flrtk' })
  // Round room on the corner and the housing of the lift behind it.
  if (!kit.pen.dry) {
    const [r, x, z] = [3.5, L + over - 3.4, over - 3.4],
      ring = (i) => [x + r * Math.sin((i * Math.PI) / 8), z + r * Math.cos((i * Math.PI) / 8)]
    for (let i = 0; i < 16; i++) {
      const [a, b] = [ring(i), ring(i + 1)]
      w.quad([[a[0], H - 0.12, a[1]], [b[0], H - 0.12, b[1]], [b[0], H + 1.1, b[1]], [a[0], H + 1.1, a[1]]], white, { kind: 'plaster' })
      if (i % 2 === 0) w.quad([[x, H + 1.1, z], a, b, ring(i + 2)].map((p) => (p.length === 3 ? p : [p[0], H + 1.1, p[1]])), 0xb9b3a7)
      if (i % 2 === 0) w.quad([ring(i + 2), b, a].map((p) => [p[0], H - 0.12, p[1]]).concat([[x, H - 0.12, z]]), white, { shade: 0.75 })
    }
    w.box({ x: L * 0.55, y: H, z: -15, w: L * 0.7, h: 3.1, d: 10, tone: pink, kind: 'ashlar', faces: 'flrkt' })
  }
  // Shops at the foot. The cafe is on the map, the others are plain.
  w.display({ x: 2.4, w: 3.2, y: 0.12, h: 2.6 - w.grade(2.4), goods: 'cafe', frame: 'iron', bays: 2 })
  w.sign({ x: 2.4, y: 2.95, w: 2, h: 0.5, text: 'Omo', style: 'letters', fg: '#f2ead8' })
  w.door({ x: 5.6, w: 1.5, h: 2.5, style: 'glass' })
  w.sign({ x: 6.9, y: 2, w: 0.6, h: 0.32, text: '12/1', style: 'plate' })
  w.display({ x: 9.6, w: 3.6, y: 0.12, h: 2.6 - w.grade(9.6), goods: 'pharmacy', frame: 'white', bays: 3 })
  w.sign({ x: 9.6, y: 2.92, w: 3.6, h: 0.55, text: 'ԴԵՂԱՏՈՒՆ', style: 'board', bg: 0x2f7a4c, fg: '#f4f7ee' })
  w.display({ x: 14, w: 4, y: 0.12, h: 2.6 - w.grade(14), goods: 'phones', frame: 'iron', bays: 3 })
  w.sign({ x: 14, y: 2.92, w: 3.6, h: 0.55, text: 'ՀԵՌԱԽՈՍ', style: 'board', bg: 'navy', fg: '#eef2f6' })
}
function right(w) {
  const L = w.length,
    f = rise(w)
  base(w)
  for (let j = 1; j < count; j++)
    for (const [k, x] of [2.4, 5.2, 8.2, 11.2, 14.2].entries())
      if (j > 2 || x > 9) w.window({ x, y: j * f + 0.15, w: k % 2 ? 1.2 : 1.8, h: 2.35, panes: k % 2 ? 'vent' : 'three', sill: null, seed: j * 7 + k })
  w.box({ x: L / 2, y: w.height, z: -0.4, w: L, h: 0.9, d: 0.4, tone: pink, kind: 'ashlar', faces: 'flrtk' })
}
function left(w, kit) {
  const L = w.length,
    f = rise(w),
    a = L - 9.2,
    b = L - 0.6,
    points = [[a, 0.02], [a + 0.25, 0.9], [a + 1.1, 1.6], [b - 1.1, 1.6], [b - 0.25, 0.9], [b, 0.02]]
  base(w)
  for (let j = 1; j < count; j++) {
    if (j < count - 1) ledge(w, kit, points, j * f + 0.1, ([x]) => [x, 0])
    for (const x of [a + 1.6, a + 4.3, a + 7]) w.window({ x, y: j * f + 0.15, w: 1.6, h: 2.35, panes: 'three', sill: null, seed: j * 3 + x })
    for (const x of [2.2, 6.4]) w.window({ x, y: j * f + 0.95, w: 1.4, h: 1.5, sill: null, seed: j + x })
  }
  w.box({ x: L / 2, y: w.height, z: -0.4, w: L, h: 0.9, d: 0.4, tone: pink, kind: 'ashlar', faces: 'flrtk' })
  w.window({ x: 6.4, y: 1.2, w: 1.4, h: 1.6, grille: true, sill: null })
}
