// The red house with the hollow front on Barekamutyun Square, Hrachya Kochar Street 2Ա.
// Followed: "Հայ Փոստ 2.JPG" (Chaojoker, CC BY-SA 3.0, 2013) for the front itself,
// "Barekamutyun Square, Yerevan.jpg" and "(1).jpg" (Armineaghayan, CC BY-SA 4.0, 2015) for
// the stone, the number of floors and the pillars of the metro on the pavement.
// Five floors of deep red tuff with black stones strewn in, tall round arches for the shops,
// a loggia between half columns on each corner.
// Guess: the side of Kochar Street, the shops, that the pillars still stand. The flyover of
// 2015 is not drawn: today's map has the two avenues crossing on one level.
import { noise } from '../kit.js'

const id = '98621612,-18344,-13948'
export const takes = [[id, 0, 13, 14, 15, 16, 17]]

const tuff = 0x855547,
  edge = 0x6d4539,
  black = 0x40322f,
  cream = 0xb79a72,
  rail = 0x2f2b29
// Window sill of each floor, counted down from the edge of the roof
const top5 = 2.95, top4 = 6.35, top3 = 9.55, top2 = 12.75, belt = 10.05

const axes = (from, to, n) => Array.from({ length: n }, (_, i) => from + ((i + 0.5) * (to - from)) / n)
export const places = [
  // Along the hollow front from the far corner to the near one
  { name: 'the far corner', wall: [id, 14], corner: [0, 4.4], axes: axes(4.6, 12.9, 3), rows: ['qrq', 'aaa', 'rrr', 'sss'],
    ground: [['shop', 2.2, 2.6, 'phones', 'ՀԵՌԱԽՈՍ', '#27425e'], ['arch', 6], ['arch', 8.8], ['arch', 11.5]] },
  { name: 'the hollow, first bend', wall: [id, 15], axes: axes(0.2, 5.4, 2), rows: ['rq', 'aa', 'rr', 'ss'], ground: [['arch', 1.5], ['door', 4.1]] },
  { name: 'the hollow, second bend', wall: [id, 16], axes: axes(0.2, 6.2, 2), rows: ['qr', 'aa', 'rr', 'ss'], ground: [['arch', 1.7], ['shop', 4.7, 2.4, 'flowers', 'ԾԱՂԻԿՆԵՐ', '#36543c']] },
  { name: 'the near corner towards the square', wall: [id, 17], corner: [7.4, 11.95], axes: axes(0.2, 7.2, 3), rows: ['rqr', 'aaa', 'rrr', 'sss'],
    ground: [['shop', 1.6, 2.3, 'pharmacy', 'ԴԵՂԱՏՈՒՆ', '#1f5d3f'], ['arch', 4.2], ['door', 6.3]], open: 9.7 },
  { name: 'the near corner towards Baghramyan Avenue', wall: [id, 0], corner: [0, 4.6], axes: axes(4.8, 19, 5), to: 19.2, rows: ['rrqrr', 'aadaa', 'rbrrb', 'sssss'],
    ground: [['shop', 6.6, 2.4, 'optics', 'ՕՊՏԻԿԱ', '#26262b'], ['arch', 9.6], ['arch', 13.2], ['door', 17.19]], open: 2.3 },
  { name: 'along Baghramyan Avenue', wall: [id, 0], from: 19.2, axes: axes(19.2, 33.6, 5), rows: ['rrqrr', 'aadaa', 'rbrrb', 'sssss'],
    ground: [['arch', 20.6], ['shop', 23.5, 2.6, 'grocery', 'ԽԱՆՈՒԹ', '#5b2f2a'], ['arch', 26.4], ['arch', 29.3], ['arch', 32.2]] },
  { name: 'the side of Kochar Street', wall: [id, 13], axes: axes(0.3, 22, 8), rows: ['rrqrrqrr', 'aadaaaad', 'rbrrrrbr', 'ssssssss'],
    ground: [['shop', 2, 2.6, 'bakery', 'ՀԱՑ', '#8a4a2c'], ['arch', 5], ['arch', 7.9], ['shop', 11, 2.6, 'salon', 'ՎԱՐՍԱՎԻՐԱՆՈՑ', '#3b2f3f'], ['arch', 14], ['door', 17.1], ['arch', 20.2]] },
  // The white pillars of the metro with their cluster of aerials
  { name: 'a pillar of the metro, far', spot: [-7829.5, 1577], look: 98, build: pillar },
  { name: 'a pillar of the metro, near', spot: [-7836.5, 1593], look: 115, build: pillar },
]

export function build(w, place, kit) {
  if (place.build) return place.build(w, kit)
  const { from = 0, to = w.length, corner } = place,
    { MIDDLE, NEAR } = kit.levels,
    H = w.height,
    foot = Math.min(w.grade(from), w.grade(to))
  w.stone({ tone: tuff, course: 0.4, from, to })
  w.plinth({ tone: 'basalt', top: foot + 0.75, out: 0.06, from, to })
  w.band({ y: H - belt, h: 0.2, out: 0.12, tone: edge, from, to })
  w.band({ y: H - top5 - 0.3, h: 0.12, out: 0.08, tone: edge, from, to })
  w.cornice({ h: 0.6, out: 0.7, tone: edge, from, to })
  for (let i = 0, n = Math.round((to - from) / 0.9); i < n; i++) w.box({ x: from + ((i + 0.5) * (to - from)) / n, y: H - 0.85, w: 0.3, h: 0.27, d: 0.4, tone: edge, faces: 'flrb', level: NEAR })
  const windows = []
  const add = (o) => (windows.push([o.x - o.w / 2 - 0.2, o.x + o.w / 2 + 0.2, o.y - 0.15, o.y + o.h + 0.25]), w.window(o))
  ;[top5, top4, top3, top2].forEach((down, row) =>
    [...place.rows[row]].forEach((c, i) => {
      const x = place.axes[i],
        y = H - down,
        seed = Math.round(x * 13 + row * 7),
        o = { y, seed, frame: noise(seed) > 0.25 ? 'white' : 'walnut', sill: edge }
      if (c === 'q') for (const k of [-0.58, 0.58]) add({ ...o, x: x + k, w: 0.8, h: 1.75, panes: 'one' })
      if (c === 'r') add({ ...o, x, w: 1.2, h: 1.8 })
      if (c === 's') add({ ...o, x, w: 1, h: 1.75, arch: true })
      if (c === 'a') {
        add({ ...o, x, w: 1.2, h: 2.1, arch: true })
        w.ring({ x, y: y + 1.5, r: 0.76, t: 0.2, out: 0.07, tone: edge })
      }
      if (c === 'b' || c === 'd') {
        add({ ...o, x, y: y - 0.7, w: 1.2, h: 2.6, arch: c === 'd', sill: null })
        w.balcony({ x, y: y - 0.7, w: 2.2, out: 0.9, h: 0.95, tone: edge })
        windows.push([x - 1.2, x + 1.2, y - 1.4, y + 0.4])
      }
      if (noise(seed + 3) > 0.8) w.aircon({ x: x + 1.15, y: y + 0.1 })
    }),
  )
  if (corner) loggias(w, ...corner, windows, kit.levels)
  ground(w, place, windows, H - belt)
  stones(w, windows, { from, to, foot: foot + 0.8, high: H - 0.95 }, MIDDLE)
  if (place.wall[1] !== 15 && place.wall[1] !== 16) w.pipe({ x: from + 0.25 + (corner && corner[0] === 0 ? corner[1] : 0), from: foot, to: H - 0.7, tone: 0x6a5a52 })
}

// Single black stones in the red wall, the thing one remembers of this house
function stones(w, windows, { from, to, foot, high }, level) {
  const s = 0.62,
    c = 0.4,
    salt = Math.round(w.length * 10 + from)
  for (let y = Math.ceil(foot / c) * c, j = 0; y + c < high; y += c, j++)
    for (let x = from + ((j % 2) * s) / 2, i = 0; x + s <= to; x += s, i++) {
      if (Math.imul(Math.imul(i + 37, 73856093) ^ Math.imul(j + salt, 19349663), 0x5bd1e995) >>> 16 > 9800) continue
      if (windows.some(([l, r, lo, hi]) => x + s > l && x < r && y + c > lo && y < hi)) continue
      w.sheet(x + s / 2, y, 0.012, s - 0.03, c - 0.02, black, level, 'ashlar')
    }
}

// The bay on a corner: wide window, glazed loggia, an open one under an arch, half columns
function loggias(w, l, r, windows, { MIDDLE, NEAR }) {
  const H = w.height,
    x = (l + r) / 2,
    s = 2.5
  windows.push([l, r, H - top3 - 1, H - top4 + 3])
  w.window({ x, y: H - top2 - 0.1, w: 2.3, h: 1.95, panes: 'three', sill: edge, seed: 4 })
  windows.push([x - 1.4, x + 1.4, H - top2 - 0.3, H - top2 + 2.1])
  for (const k of [-0.75, 0.75]) w.window({ x: x + k, y: H - top5, w: 0.95, h: 1.8, frame: 'white', sill: edge, seed: Math.round(k * 9) })
  windows.push([x - 1.4, x + 1.4, H - top5 - 0.2, H - top5 + 2])
  // The tall opening over two floors
  const lo = H - top3 - 0.35,
    hi = H - top4 + 2.45,
    floor = H - top4 - 0.75
  w.hole({ x, y: lo, w: s, h: hi - lo, arch: s / 2, depth: 1.05, tone: cream })
  w.window({ x, y: lo, w: s, h: 0.01, depth: 0.01, sill: null, seed: 1 })
  w.glass(x, lo + 0.75, -0.18, s, floor - lo - 1, { goods: 'home', seed: 7 })
  w.box({ x, y: lo, z: -0.3, w: s, h: 0.75, d: 0.18, tone: tuff, kind: 'ashlar', faces: 'ft' })
  for (const u of [-0.48, -0.17, 0.17, 0.48]) w.box({ x: x + u * s, y: lo + 0.75, z: -0.16, w: 0.08, h: floor - lo - 1, d: 0.05, tone: 'white', faces: 'flr', level: MIDDLE })
  w.box({ x, y: lo + 1.9, z: -0.16, w: s, h: 0.07, d: 0.05, tone: 'white', faces: 'f', level: MIDDLE })
  w.box({ x, y: floor - 0.25, z: -1.05, w: s, h: 0.25, d: 1.1, tone: edge, faces: 'ftb' })
  // Back of the open loggia with its door
  w.sheet(x, floor, -1.04, s, hi - floor, cream, 0, 'plaster')
  w.glass(x + 0.3, floor, -1.02, 1.3, 2.1, { goods: 'home', seed: 3 })
  for (const u of [-0.35, 0.3, 0.95]) w.sheet(x + u, floor, -1, 0.08, 2.1, 'white', MIDDLE)
  w.box({ x, y: floor + 0.92, z: -0.1, w: s, h: 0.05, d: 0.05, tone: rail, faces: 'ftk' })
  for (let i = 1; i < 14; i++) w.box({ x: x + (i / 14 - 0.5) * s, y: floor, z: -0.09, w: 0.025, h: 0.92, d: 0.02, tone: rail, faces: 'f', level: MIDDLE })
  w.ring({ x, y: hi - s / 2, r: s / 2, t: 0.34, out: 0.12, tone: edge })
  for (const k of [-1, 1])
    for (const u of [0.32, 0.72]) {
      const c = x + k * (s / 2 + u)
      w.post({ x: c, y: lo - 0.4, z: 0.02, r: 0.17, h: hi - s / 2 - lo + 0.1, tone: tuff, sides: 8, kind: 'plaster' })
      if (u < 0.5) w.box({ x: c + k * 0.2, y: hi - s / 2 - 0.3, w: 0.95, h: 0.34, d: 0.32, tone: edge, faces: 'flrtb' })
    }
  w.box({ x, y: lo - 0.55, w: r - l - 0.1, h: 0.2, d: 0.34, tone: edge, faces: 'flrtb' })
}

function ground(w, { ground: list, open }, windows, belt) {
  const keep = (x, s) => windows.push([x - s / 2 - 0.25, x + s / 2 + 0.25, -5, w.grade(x) + 4.1])
  if (open != null) {
    // The dark passage under the corner bay
    const y = w.grade(open)
    w.window({ x: open, y: y + 0.85, w: 2, h: 2.5, arch: true, frame: 'graphite', sill: edge, goods: 'office', seed: 9 })
    w.ring({ x: open, y: y + 2.35, r: 1, t: 0.32, out: 0.08, tone: edge })
    keep(open, 2.5)
  }
  for (const [kind, x, s = 1.6, goods, text, bg] of list) {
    const y = w.grade(x)
    keep(x, s)
    if (kind === 'door') w.door({ x, y: 0.17, w: 1.3, h: 2.3, style: 'iron', arch: true, surround: edge })
    else if (kind === 'arch') {
      w.window({ x, y: y + 1, w: s, h: Math.min(2.75, belt - y - 1.4), arch: true, panes: 'three', frame: noise(x) > 0.5 ? 'white' : 'walnut', sill: edge, grille: noise(x + 1) > 0.6, goods: 'office', seed: Math.round(x) })
      w.ring({ x, y: y + 1 + Math.min(2.75, belt - y - 1.4) - s / 2, r: s / 2, t: 0.28, out: 0.07, tone: edge })
    } else {
      // A shop inside a tall arch, its sign across the springing
      w.door({ x, w: s - 0.2, h: 2.35, arch: true, goods, frame: 'graphite', surround: edge })
      w.sign({ x, y: y + 2.42, w: Math.min(s + 0.5, text.length * 0.3 + 0.6), h: 0.42, z: 0.1, text, bg, lit: true })
    }
  }
}

function pillar(w, { levels: { MIDDLE } }) {

  const h = 12.5,
    white = 0xc9c6bd,
    red = 0x7a4239
  w.box({ x: 0, y: -0.3, z: -0.42, w: 0.84, h: h + 0.3, d: 0.84, tone: white, kind: 'plaster', faces: 'flrkt' })
  for (const [x, z, a, b] of [[0, 0.42, 0.24, 0.02], [0, -0.44, 0.24, 0.02], [0.42, -0.12, 0.02, 0.24], [-0.44, -0.12, 0.02, 0.24]]) w.box({ x: x + (a < 0.1 ? 0.01 : 0), y: 1.2, z, w: a, h: h - 1.6, d: b, tone: red, faces: 'flrk', level: MIDDLE })
  w.box({ x: 0, y: 0, z: -0.62, w: 1.24, h: 0.5, d: 1.24, tone: 'basalt', kind: 'rough', faces: 'flrkt' })
  for (const y of [h - 1.5, h - 1.1]) w.box({ x: 0, y, z: -0.52, w: 1.04, h: 0.09, d: 1.04, tone: 0x9d9a92, faces: 'flrktb', level: MIDDLE })
  // Aerials: slim boxes around the head
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    w.box({ x: Math.cos(a) * 0.72, y: h - 0.9, z: Math.sin(a) * 0.72 - 0.09, w: 0.2, h: 1.9, d: 0.18, tone: 0xb8bab8, faces: 'flrkt', kind: 'metal' })
  }
  w.solid({ x: 0, z: 0, w: 1.1, d: 1.1, h: 3, name: 'pillar' })
}
