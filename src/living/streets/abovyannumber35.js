// Abovyan 35, the dark house of rough blocks at the corner of Koryun Street.
// Drawn after a photo of 25 February 2023 by Namastucci (Commons, "Abovyan Street,
// 33.png", CC BY-SA 4.0). It is called 33 there, but shows this corner house: the red
// one at its left edge is 33. The photo shows both streets, so every column of windows,
// the glazed stairs, the balconies, awnings and rain pipes stand where it has them, to
// about half a metre. Evrika, Pro mobile and Ollcell are shops of the open map here.
// Guess: what the shops towards Koryun Street and at the left end sell.
import { noise } from '../kit.js'

const house = 223127181
export const takes = [[house, 1, 2, 3, 4]]
export const places = [
  { name: 'Abovyan 35, the front to Abovyan', wall: [house, 1], part: 'front' },
  { name: 'Abovyan 35, the corner', wall: [house, 3], part: 'corner' },
  { name: 'Abovyan 35, the side to Koryun', wall: [house, 4], part: 'side' },
]

const tuff = 0x88776c // rough brown-grey blocks
const trim = 0x7a6a61
const sill = 0x9b8d80
const white = 'white'
const wood = 0x7a4a2c
const stone = { tone: tuff, kind: 'rough', course: 0.36 }
const floors = [2, 5.3, 8.6] // above the shops
const high = 13.35 // the corner stands a good metre above the wings

export function build(w, { part }, kit) {
  if (part === 'corner') corner(w, kit)
  else if (part === 'side') toKoryun(w, kit)
  else front(w, kit)
}
const frame = (n) => (noise(n * 3.3) > 0.45 ? white : wood)
const pane = (w, x, f, n, more) => w.window({ x, y: floors[f] + 0.9, w: 1.15, h: 1.75, panes: 'vent', frame: frame(n + f * 4), sill, seed: n + f * 5, ...more })
const door = (w, x, f, n, more) => pane(w, x, f, n, { y: floors[f] + 0.04, h: 2.5, sill: null, panes: 'cross', ...more })
function eaves(w, y, from, to) {
  w.box({ x: (from + to) / 2, y: y - 0.62, w: to - from, h: 0.12, d: 0.1, tone: trim, faces: 'flrb' })
  w.box({ x: (from + to) / 2, y: y - 0.32, w: to - from, h: 0.2, d: 0.2, tone: trim, faces: 'flrb' })
  w.box({ x: (from + to) / 2, y: y - 0.12, w: to - from, h: 0.14, d: 0.36, tone: 0x6b4c40, kind: 'metal', faces: 'flrtb' })
}
// A plain concrete slab with something to hold on to: closed panels or iron bars.
function balcony(w, x, f, width, { closed = null, rail = 'iron', out = 0.95 } = {}, { MIDDLE, NEAR }) {
  const y = floors[f]
  if (closed == null) return w.balcony({ x, y, w: width, out, h: 0.95, style: 'iron', tone: 0x8d8177, rail })
  w.box({ x, y: y - 0.16, w: width, h: 0.16, d: out, tone: 0x8d8177, faces: 'flrtb' })
  w.box({ x, y: y + 0.06, w: width - 0.04, h: 0.86, d: out - 0.04, tone: closed, kind: 'plaster', faces: 'flr' })
  w.sheet(x, y + 0.06, out - 0.12, width - 0.1, 0.86, 0x6d655d, MIDDLE)
  const n = Math.round(width / 0.55)
  for (let i = 1; i < n; i++) w.sheet(x + (i / n - 0.5) * width, y + 0.06, out - 0.033, 0.03, 0.86, 0x9a9186, NEAR)
}
const shade = (w, x, y, width, tone = 0xc9c0ad, out = 0.85) => w.awning({ x, y, w: width, out, drop: 0.3, valance: 0.12, tone })
// The stairs behind tall panes between the floors, and the house door below them.
function stairs(w, x, seed) {
  for (const [i, [y, h]] of [[1.15, 2], [4.35, 2], [7.4, 1.6], [9.95, 1.6]].entries()) w.window({ x, y, w: 0.95, h, panes: 'cross', frame: 0xb9b4a8, sill, seed: seed + i })
  w.door({ x, w: 1.15, h: 2.15, style: 'iron', frame: 0x5a3a30, depth: 0.25 })
}

function front(w, kit) {
  const step = 24.75
  w.stone(stone)
  // The last bay before the corner stands a little further out.
  w.stone({ ...stone, from: step, out: 0.16 })
  eaves(w, w.height, 0, w.length)
  stairs(w, 9.1, 1)
  stairs(w, 22.7, 6)
  for (const [x, at] of [[1.8, [0, 1, 2]], [12.1, [0, 1, 2]], [19.6, [0, 1, 2]], [14.2, [0]]]) for (const f of at) pane(w, x, f, x)
  for (const x of [5.7, 17.4, 27.4]) for (const f of [0, 1, 2]) door(w, x, f, x + 1, x > step ? { depth: 0.36 } : {})
  for (const f of [1, 2]) door(w, 14.2, f, 9)
  const { levels } = kit
  balcony(w, 5.7, 0, 2.7, { closed: 0xcfc8bb }, levels)
  balcony(w, 5.7, 1, 2.7, { rail: 0xd8d4ca }, levels)
  balcony(w, 5.7, 2, 2.5, {}, levels)
  shade(w, 5.7, floors[2] + 2.85, 2.8)
  balcony(w, 13, 0, 3.2, { closed: 0xbfb6a8 }, levels)
  balcony(w, 17.1, 0, 3.3, {}, levels)
  balcony(w, 13.2, 1, 3.4, { rail: 0xc9c4ba }, levels)
  balcony(w, 17, 1, 3.4, {}, levels)
  shade(w, 14.2, floors[1] + 2.75, 2.2, white)
  shade(w, 17.3, floors[1] + 2.8, 2.7, 0xb9b2a4)
  for (const x of [14.2, 17.4]) w.box({ x, y: floors[2] + 0.04, z: 0.02, w: 1.35, h: 0.85, d: 0.05, tone: x > 15 ? 0x8f5136 : 'iron', kind: 'metal', faces: 'flrt' })
  balcony(w, 27.35, 0, 3.4, {}, levels)
  balcony(w, 27.35, 1, 3.5, { rail: 0xdedad0 }, levels)
  shade(w, 27.35, floors[1] + 2.95, 3.6, 0xa3947f, 1.1)
  w.box({ x: 27.4, y: floors[2] + 0.04, z: 0.16, w: 1.35, h: 0.9, d: 0.05, tone: 'iron', kind: 'metal', faces: 'flrt' })
  for (const x of [0.35, 10.5]) w.pipe({ x, from: -2.4, to: 11.5, tone: 0x77858c })
  // One pipe breaks off and runs down to the corner.
  w.pipe({ x: 20.95, from: 4.55, to: 11.5, tone: 0x77858c })
  w.limb([20.95, 4.55, 0.1], [25, 2.6, 0.24], 0.055, 0.055, { sides: 4, tone: 0x77858c, kind: 'metal', level: levels.MIDDLE })
  w.pipe({ x: 25, from: -1.6, to: 2.65, tone: 0x77858c })
  for (const [x, y] of [[3.2, 6.8], [7.6, 3.1], [16, 9.6], [15.8, 6.9], [21.7, 2.3], [25.6, 10.6], [29.1, 10.8], [25.5, 7.2], [25.9, 3.6]]) w.aircon({ x, y })

  // The shops. The pavement falls by a metre and a half to the left.
  w.door({ x: 2, w: 1.1, h: 2.3, y: 0.7, style: 'glass', goods: 'salon' })
  w.awning({ x: 2, y: 0.95, w: 2.6, out: 1.1, drop: 0.35, tone: 0xd6c6a2 })
  w.sign({ x: 5.4, y: -0.1, w: 2.8, h: 0.42, text: 'ԳԵՂԵՑԿՈՒԹՅԱՆ ՍՐԱՀ', style: 'board', bg: 0x3a2a26, fg: '#e0c48a' })
  w.display({ x: 5.4, w: 1.6, h: 1.8, y: 0.75, goods: 'salon' })
  const show = { y: 0.4, h: 2.3, goods: 'phones' }
  for (const [x, width] of [[12.4, 1.7], [16.3, 1.8], [20.2, 1.6]]) w.display({ ...show, x, w: width })
  for (const x of [14.3, 18.3]) w.door({ x, w: 1.2, h: 2.4, style: 'glass', goods: 'phones' })
  w.awning({ x: 14, y: 1.35, w: 5.1, out: 1.5, drop: 0.5, tone: 0x232326, valance: 0.34 })
  w.awning({ x: 19, y: 1.35, w: 4.7, out: 1.5, drop: 0.5, tone: 0x232326, valance: 0.34 })
  w.sign({ x: 14, y: 0.53, z: 1.5, w: 3.4, h: 0.3, text: 'PRO MOBILE', style: 'letters', fg: '#f0ede6' })
  w.sign({ x: 19, y: 0.53, z: 1.5, w: 3.4, h: 0.3, text: 'OLLCELL.AM', style: 'letters', fg: '#f0ede6' })
  w.advert({ x: 26.9, z: 0.62, text: 'ՍՈՒՐՃ', small: 'թարմ աղացած', bg: 0x6b241f })

  // Rooms were built on the roof behind the edge, with a wooden front.
  const back = -1.3
  w.box({ x: 15, y: w.height - 0.1, z: back - 5, w: 9.6, h: 2.3, d: 5, tone: 0x9a8f83, kind: 'plaster', faces: 'flrk' })
  w.quad([[10, w.height + 2.1, back + 0.5], [20.1, w.height + 2.1, back + 0.5], [20.1, w.height + 3.3, back - 5], [10, w.height + 3.3, back - 5]], 0x8b8d8c, { kind: 'metal' })
  for (const s of [0, 1]) w.quad(s ? [[19.8, w.height + 2.15, back], [19.8, w.height + 2.15, back - 5], [19.8, w.height + 3.25, back - 5], [19.8, w.height + 2.2, back]] : [[10.2, w.height + 2.15, back - 5], [10.2, w.height + 2.15, back], [10.2, w.height + 2.2, back], [10.2, w.height + 3.25, back - 5]], 0x857a6e, { kind: 'plaster' })
  for (const x of [11.8, 14, 16.2, 18.4]) {
    w.glass(x, w.height + 0.5, back + 0.02, 1.9, 1.35, { goods: 'home', depth: 13 })
    w.box({ x: x + 1.05, y: w.height + 0.4, z: back, w: 0.12, h: 1.6, d: 0.1, tone: wood, kind: 'wood', faces: 'flr', level: levels.MIDDLE })
  }
  w.glass(5.2, w.height + 0.1, -0.35, 7, 1, { goods: 'office', depth: 3 })
  w.box({ x: 5.2, y: w.height + 1.1, z: -0.38, w: 7.1, h: 0.05, d: 0.06, tone: 'aluminium', kind: 'metal' })
}

// The corner: one bay beside the front (wall 2) and two towards the crossing (wall 3).
function corner(w, kit) {
  const first = kit.wall(house, 2),
    { MIDDLE } = kit.levels
  for (const q of [first, w]) {
    q.stone({ ...stone, top: high })
    eaves(q, high, 0, q.length)
    q.quad([[0, high, 0], [q.length, high, 0], [q.length, high, -5], [0, high, -5]], 0x6b4c40, { kind: 'metal' })
  }
  // What shows of the raised part above the roofs beside it.
  first.quad([[0, first.height - 0.4, -4.6], [0, first.height - 0.4, 0], [0, high, 0], [0, high, -4.6]], tuff, { kind: 'rough', course: 0.36 })
  w.quad([[w.length, w.height - 0.4, 0], [w.length, w.height - 0.4, -4.6], [w.length, high, -4.6], [w.length, high, 0]], tuff, { kind: 'rough', course: 0.36 })
  // Top floor: windows under blind round arches.
  const crown = (q, x, n, tall) => {
    const width = tall ? 1.5 : 1.2
    q.hole({ x, y: floors[2] + (tall ? 0.04 : 0.85), w: width, h: tall ? 3.6 : 2.75, depth: 0.16, arch: width / 2 })
    q.sheet(x, floors[2], -0.16, width, 3.7, 0x8a776d, undefined, 'plaster')
    const y = floors[2] + (tall ? 0.05 : 0.9),
      h = tall ? 2.55 : 1.85
    q.glass(x, y, -0.13, width - 0.1, h, { goods: 'home', depth: 13.4, seed: n })
    for (const s of [-1, 0, 1]) q.sheet(x + s * (width / 2 - 0.09), y, -0.1, 0.07, h, wood, MIDDLE)
    for (const v of [0, h * 0.7, h]) q.sheet(x, y + v, -0.1, width - 0.1, 0.07, wood, MIDDLE)
  }
  const a = 1.9
  crown(first, a, 3)
  for (const f of [0, 1]) pane(first, a, f, 30, { w: 1.3 })
  shade(first, a, floors[0] + 2.95, 1.7)
  const [b, c] = [2.15, 4.95]
  crown(w, b, 4, true)
  crown(w, c, 5)
  w.box({ x: b, y: floors[2] + 0.04, z: 0.02, w: 1.7, h: 0.95, d: 0.05, tone: 'iron', kind: 'metal', faces: 'flrt' })
  for (const f of [0, 1]) {
    door(w, b, f, 33, { w: 1.5, depth: 0.4 })
    pane(w, c, f, 35)
  }
  balcony(w, b, 0, 2.9, {}, kit.levels)
  balcony(w, b, 1, 2.9, { rail: 0xe2ded4 }, kit.levels)
  shade(w, b, floors[1] + 2.85, 2.9, 0xa3947f, 1.05)
  shade(w, b, floors[0] + 2.75, 1.8)
  shade(w, c, floors[0] + 2.95, 1.5)
  w.aircon({ x: 3.7, y: floors[1] + 2.35 })
  // The dish of the photo, turned to the south.
  w.limb([b + 0.4, floors[2] + 0.9, 0.05], [b + 0.4, floors[2] + 1.1, 0.4], 0.025, 0.025, { sides: 4, tone: 'steel', level: MIDDLE })
  w.disc({ x: b + 0.4, y: floors[2] + 1.15, z: 0.45, r: 0.46, tone: 0xdcd8ce, upright: true, sides: 10, level: MIDDLE })
  // Evrika has its door at the corner, with its name on a red round board.
  w.door({ x: b, w: 1.6, h: 2.35, fanlight: 0.3, style: 'glass', goods: 'grocery', frame: 'aluminium', surround: 0xd9d6cd })
  w.sign({ x: b, y: 1.12, w: 2.7, h: 0.5, text: 'ԷՎՐԻԿԱ', style: 'board', bg: 0x9c1f24, fg: '#f3d36a', lit: true })
  w.display({ x: c, w: 1.7, y: 0.45, h: 2.1, goods: 'grocery', frame: 'aluminium' })
  first.display({ x: a, w: 1.8, y: 0.45, h: 2.1, goods: 'wine', frame: 'aluminium' })
  first.sign({ x: a, y: 1, w: 2.2, h: 0.4, text: 'ԳԻՆԻ', style: 'letters', fg: '#e9ddc4' })
}

function toKoryun(w, kit) {
  w.stone(stone)
  eaves(w, w.height, 0, w.length)
  for (const [i, x] of [2.7, 7.2, 12.4, 17.1, 22.4].entries())
    for (const f of [0, 1, 2]) {
      if (i === 3 && f < 2) {
        door(w, x, f, 50)
        balcony(w, x, f, 2.8, f ? {} : { closed: 0x8f877c }, kit.levels)
      } else pane(w, x, f, 40 + i * 3)
    }
  for (const x of [2.7, 7.2]) shade(w, x, floors[0] + 2.95, 1.7)
  w.pipe({ x: 6, from: -0.7, to: 11.5, tone: 0x77858c })
  w.pipe({ x: w.length - 0.3, from: 0.4, to: 11.5, tone: 0x77858c })
  for (const [x, y] of [[4.4, 3.2], [8.6, 2.9], [8.7, 10.2], [10.9, 6.5], [13.8, 9.2], [18.7, 9.3]]) w.aircon({ x, y })
  // The ground rises along Koryun Street, the shops get lower.
  w.display({ x: 2.8, w: 2.2, y: 0.5, h: 1.75, bays: 2, goods: 'optics' })
  w.door({ x: 5, w: 1.05, h: 2.15, style: 'glass', goods: 'optics' })
  w.sign({ x: 3.8, y: 1.35, w: 2.6, h: 0.42, text: 'ՕՊՏԻԿԱ', style: 'board', bg: 0x1f3b36 })
  w.display({ x: 9.4, w: 2, y: 0.5, h: 1.55, bays: 2, goods: 'sweets' })
  w.door({ x: 11.6, w: 1.05, h: 2.1, style: 'glass', goods: 'sweets' })
  w.sign({ x: 10.4, y: 1.45, w: 2.5, h: 0.4, text: 'ՔԱՂՑՐԱՎԵՆԻՔ', style: 'board', bg: 0x2a2624, fg: '#e6c98f' })
  w.window({ x: 20, y: 0.55, w: 1.1, h: 1.1, panes: 'two', frame: wood, sill, grille: true })
}
