// Kievyan Street between the school and Kievyan 8, and the long brown row of 22 and 24.
// The street was laid out in one go in the 1950s: tuff of another colour for each house,
// arched windows, archways, two square towers face to face. Drawn after photos on Commons
// by Armineaghayan (CC BY-SA 4.0), "Kievyan Street, Yerevan": (2) and (3) number 7, (4)
// numbers 12 and 10 at Orbeli Brothers Street, (6) the gable of 8, (7) numbers 24 and 22,
// (8) numbers 14Ա, 14 and 12 with the tower, and the end of 7.
// The map has gaps where the houses stand over an archway. The archways fill them.
// Shop names: open map data. Guess: windows behind trees and billboards, the shops
// without a name, the second half of each long front, and the archway of 22.
import { noise } from '../kit.js'

const n7 = '110780151,-23011,-11131',
  n7low = '110780151,-23708,-10588',
  n8 = '223145474,-24498,-9294',
  n8end = '223145474,-23953,-9768',
  n10 = 463804457,
  n10corner = 117960873,
  n12 = '223145464,-23318,-10362',
  n14 = 117960807,
  n14a = 117953370,
  n22 = '15665021,-20576,-12376',
  n22end = '15665021,-20644,-12324',
  n24 = 117953280

export const takes = [
  [n7, 0],
  [n8, 5, 6, 7, 8, 9],
  [n8end, 1],
  [n10, 3],
  [n10corner, 4, 5, 6, 7, 8, 9, 10],
  [n12, 0, 1, 6, 7, 8, 9],
  [n14, 3],
  [n14a, 5],
  [n22, 2],
  [n24, 3],
]

// Tuff and the darker stone of its belts and cornices
const red = { tone: 0xab7159, edge: 0x8d5c49 },
  ochre = { tone: 0xbc9064, edge: 0x9c754e },
  dark = { tone: 0x8f7b71, edge: 0x6d5d55 },
  rose = { tone: 0xa58e84, edge: 0x84706a },
  brown = { tone: 0x9d806d, edge: 0x7a6153 }
const rail = 0x2f2b29

// A front is a list of axes and of rows from the top floor down. `down` is the distance
// from the roof edge to the window sill, so that the rows of a sloping street agree.
// p two small arches, a arch, A wide arch, s narrow arch, R arch in a flat strip, r square,
// q narrow, b arched door with a balcony, d square door with a balcony, N niche over two
// floors, - nothing
const axes = (from, to, n) => Array.from({ length: n }, (_, i) => from + ((i + 0.5) * (to - from)) / n)
const five = [3.2, 6.75, 10.2, 13.55], // five floors, 20.6 m to the roof edge
  four = [3.5, 7.1, 10.6] // four floors, 17.2 m
export const places = [
  {
    name: 'Kievyan 14Ա', wall: [n14a, 5], look: red, axes: axes(0.6, 26, 6), belts: [3.55, 14.4], pipes: [0.3, 26.3],
    rows: [[five[0], 'pppppp'], [five[1], 'aabaaa'], [five[2], 'aaabNa'], [five[3], 'rrrr-r']],
    ground: [['shop', 3.6, 4.6, 'restaurant', 'ՌԵՍՏՈՐԱՆ', '#7d2a2f', 'wine'], ['door', 9.61], ['shop', 14, 3.4, 'grocery', 'ՄԹԵՐՔ', '#2d5138'], ['win', 18.4], ['door', 23.04]],
  },
  {
    name: 'Kievyan 14', wall: [n14, 3], look: red, axes: axes(0.4, 26.4, 6), to: 26.6, belts: [3.55, 14.4], pipes: [26.1],
    rows: [[five[0], 'pppppp'], [five[1], 'abaaab'], [five[2], 'abaNab'], [five[3], 'rrr-rr']],
    ground: [['shop', 2.9, 3.6, 'fastfood', 'ՍՐՃԱՐԱՆ', '#5a3a28', 'walnut'], ['win', 7], ['shop', 11.6, 4, 'clothes', 'ՀԱԳՈՒՍՏ', '#3a3d45'], ['win', 15.6], ['door', 19.82], ['shop', 24, 3.2, 'flowers', 'ԾԱՂԻԿՆԵՐ', '#36543c', 'green']],
  },
  {
    name: 'Kievyan 14, the tower', wall: [n14, 3], look: red, axes: axes(27.2, 37.5, 3), from: 26.6, belts: [3.55, 14.4], pipes: [37.8], tower: [26.6, 38.06],
    rows: [[five[0], 'ppp'], [five[1], 'aba'], [five[2], 'aAa'], [five[3], 'rrr']],
    ground: [['shop', 29, 3, 'pharmacy', 'ԴԵՂԱՏՈՒՆ', '#24614a'], ['shop', 34.6, 4.6, 'books', 'ԳՐԱՏՈՒՆ', '#3d3a52']],
  },
  {
    name: 'Kievyan 12, beside 14', wall: [n12, 6], look: red, axes: axes(0.3, 26, 7), to: 26, belts: [11.7], pipes: [0.4, 25.8], dormers: [3.9, 11.3, 18.6],
    rows: [[four[0], 'aaaaaaa'], [four[1], 'aabaaba'], [four[2], 'rrrrrrr']],
    ground: [['shop', 3.2, 3.2, 'phones', 'ՀԵՌԱԽՈՍ', '#27425e'], ['door', 7.01], ['shop', 11.2, 4.4, 'shoes', 'ԿՈՇԻԿ', '#4a3b33'], ['shop', 17.2, 4, 'optics', 'ՕՊՏԻԿԱ', '#1f3b4d'], ['win', 21.6], ['door', 25.45 - 1.2]],
  },
  {
    name: 'Kievyan 12, towards Orbeli Brothers Street', wall: [n12, 6], look: red, axes: axes(26, 51.8, 7), from: 26, belts: [11.7], pipes: [51.6], dormers: [29.8, 37.2, 44.5],
    rows: [[four[0], 'aaaaaaa'], [four[1], 'abaaaba'], [four[2], 'rrrrrrr']],
    ground: [['shop', 30.4, 4.6, 'clothes', 'ՀԱԳՈՒՍՏ', '#33363d'], ['win', 35.6], ['door', 40.42], ['shop', 47, 5.4, 'cafe', 'ՍՈՒՐՃ', '#40302a', 'graphite']],
  },
  { name: 'the corner of 12', wall: [n12, 8], look: red, build: corner12 },
  {
    name: 'Kievyan 10, the end at Orbeli Brothers Street', wall: [n10corner, 10], look: dark, axes: [2.3, 6.4, 10.2, 14.2], belts: [11.6], pipes: [16.9], brackets: true,
    rows: [[3.3, 'cccc'], [7, '-asa'], [10.4, '-rrr']], bays: [[2.3, 2.7]],
    ground: [['shop', 3.84, 5.3, 'office', 'CDEK', '#1f5a34'], ['shop', 11.81, 6.3, 'clothes', 'Zarina', '#2a2a2c']],
  },
  { name: 'the hollow corner of 10', wall: [n10corner, 7], look: dark, build: corner10 },
  {
    name: 'Kievyan 10, side of Orbeli Brothers Street', wall: [n10corner, 4], look: dark, axes: axes(0.4, 35, 10), belts: [11.6], pipes: [0.4, 17.8, 35], brackets: true,
    rows: [[3.3, 'rrdrrrrdrr'], [7, 'aaNaaaasNa'], [10.4, 'rr-rrrrr-r']],
    ground: [['win', 2.2], ['shop', 7.6, 3.4, 'grocery', 'ՄԹԵՐՔ', '#5b2f2a'], ['win', 12.4], ['shop', 17, 3.6, 'papered'], ['win', 21.5], ['shop', 26.4, 3.6, 'salon', 'ՎԱՐՍԱՎԻՐԱՆՈՑ', '#3b2f3f'], ['win', 32.6]],
  },
  {
    name: 'Kievyan 10', wall: [n10, 3], look: dark, axes: axes(0.3, 36, 10), belts: [11.6], pipes: [0.3, 36], brackets: true,
    rows: [[3.3, 'rcrrccrrcr'], [7, 'AsaAsaAsaA'], [10.4, 'rrdrrrrdrr']],
    ground: [['shop', 3.6, 4.4, 'jewellery', 'ՈՍԿԻ', '#2b2430'], ['win', 8.8], ['shop', 12.4, 3, 'bakery', 'ՀԱՑ', '#8a4a2c'], ['door', 16.94], ['shop', 22, 5, 'shoes', 'ԿՈՇԻԿ', '#2e3a3a'], ['win', 27], ['shop', 32.2, 4, 'toys', 'ԽԱՂԱԼԻՔՆԵՐ', '#30507a']],
  },
  { name: 'Kievyan 8, the gable over the archway', wall: [n8end, 1], look: rose, build: gable8 },
  {
    name: 'Kievyan 8, behind the lawn', wall: [n8, 7], look: rose, axes: axes(0.3, 30.2, 8), belts: [11.8], pipes: [0.35],
    rows: [[3.3, 'rcrrrrcr'], [7, 'asAsasAs'], [10.6, 'rrdrrdrr']],
    ground: [['win', 2.2], ['win', 5.9], ['door', 9.6], ['shop', 15.09, 5.3, 'bank', 'Յունիբանկ', '#1d6b57'], ['win', 20.6], ['door', 24.3], ['win', 28.2]],
  },
  {
    name: 'Kievyan 8, the lower part', wall: [n8, 9], look: rose, axes: axes(0.3, 27.4, 7), belts: [11.8], pipes: [27.3],
    rows: [[3.3, 'rcrcrcr'], [7, 'sAsAsAs'], [10.6, 'rdrrrdr']],
    ground: [['win', 2.2], ['win', 6.1], ['door', 10], ['win', 13.8], ['win', 17.7], ['door', 21.6], ['win', 25.4]],
  },
  { name: 'Kievyan 7, the tower over the archway', wall: [n7, 0], look: ochre, build: tower7 },
  {
    name: 'Kievyan 7, the three arches', wall: [n7, 0], look: ochre, axes: [7.9, 11.4, 14.9, 19.4, 22.7, 26, 30.6], from: 5.9, to: 32.4, belts: [3.5, 14.4], pipes: [6.2, 16.6, 28.9],
    rows: [[five[0], 'rrrrrrr'], [five[1], 'rdrrrrd'], [five[2], 'arr---r'], [five[3], 'rrr---r']], bays: [[19.4, 2.5], [22.7, 2.5], [26, 2.5]],
    ground: [['shop', 9.4, 4.6, 'bakery', 'ՀԱՑ', '#8a4a2c'], ['door', 14.6], ['shop', 20.4, 4.6, 'bank', 'ԲԱՆԿ', '#22499c', 'navy'], ['win', 25.4], ['door', 29.2]],
  },
  {
    name: 'Kievyan 7, beside the school', wall: [n7, 0], look: ochre, axes: axes(32.4, 57.4, 7), from: 32.4, belts: [3.5, 14.4], pipes: [32.8, 57.3], canopy: 35.2,
    rows: [[five[0], 'rrrrrrr'], [five[1], 'rrdrrdr'], [five[2], 'rrarrar'], [five[3], 'rrrrrrr']],
    ground: [['shop', 35.2, 4.8, 'restaurant'], ['win', 41.4], ['shop', 45, 3.2, 'phones', 'ՀԵՌԱԽՈՍ', '#36424f'], ['door', 49], ['shop', 53.8, 4.4, 'grocery', 'ՄԹԵՐՔ', '#2d5138', 'green']],
  },
  {
    name: 'Kievyan 24, the upper part', wall: [n24, 3], look: brown, axes: axes(0.4, 24, 7), to: 24, belts: [11.25], shelf: 3.9, pipes: [0.4, 14.1], fence: true,
    rows: [[2.75, 'rrrrrrr'], [6.65, 'RsRsRsR'], [10.35, 'rrrdrrr']],
    ground: [['arc', 2.1, 2.1], ['arc', 5.5, 2.1, 'wine', 'ԳԻՆԻ', '#5a2430'], ['arc', 8.8, 2.1], ['door', 12.2], ['arc', 15.6, 2.1, 'gallery', 'ՍՐԱՀ', '#26262c'], ['arc', 18.9, 1.9], ['arc', 22.3, 1.9]],
  },
  {
    name: 'Kievyan 24, the lower part', wall: [n24, 3], look: brown, axes: axes(24, 47.6, 7), from: 24, to: 47.6, belts: [11.25], shelf: 3.9, pipes: [34.1, 47.3], fence: true,
    rows: [[2.75, 'rrrrrrr'], [6.65, 'sRsRsRs'], [10.35, 'rrrrdrr']],
    ground: [['arc', 25.7, 1.9], ['door', 29], ['arc', 32.4, 1.9, 'jewellery', 'ՈՍԿԻ', '#26305a'], ['arc', 35.8, 1.9], ['arc', 39.2, 1.9], ['arc', 42.5, 1.9], ['arc', 45.8, 1.9]],
  },
  {
    // Three axes a little in front of the rest, tall arches below
    name: 'Kievyan 24, the three arches', wall: [n24, 3], look: brown, axes: [49.6, 52.3, 55], from: 47.6, belts: [11.25], shelf: 3.9, fence: true,
    rows: [[2.75, 'rrr'], [6.65, 'RRR'], [10.35, 'rrr']],
    ground: [['arc', 49.6, 1.8], ['arc', 52.3, 1.8], ['arc', 55, 1.8]],
  },
  {
    name: 'Kievyan 22, beside 24', wall: [n22, 2], look: brown, axes: axes(0.3, 22.5, 7), to: 22.5, belts: [7.9], pipes: [22.3],
    rows: [[3.3, 'qRqRqRq'], [7, 'rrrrrrr'], [10.95, 'qqqqqqq']],
    ground: [['shop', 2.6, 4, 'grocery', 'ՄԹԵՐՔ', '#2d5138', 'green'], ['win', 6.8], ['shop', 10.6, 4, 'fastfood', 'ՍՐՃԱՐԱՆ', '#7a3b26', 'wine'], ['door', 14.6], ['shop', 18.8, 4.4, 'flowers', 'ԾԱՂԻԿՆԵՐ', '#36543c']],
  },
  {
    name: 'Kievyan 22, the middle', wall: [n22, 2], look: brown, axes: axes(22.5, 41.5, 6), from: 22.5, to: 41.8, belts: [7.9], pipes: [41.5],
    rows: [[3.3, 'RqRqRq'], [7, 'rrdrrr'], [10.95, 'qqqqqq']],
    ground: [['shop', 25.6, 4.4, 'clothes', 'ՀԱԳՈՒՍՏ', '#33363d'], ['door', 29.8], ['shop', 36.2, 8, 'tableware', 'ԽԱՆՈՒԹ', '#6b2f2a', 'ochre']],
  },
  { name: 'Kievyan 22, the gable over the archway', wall: [n22, 2], look: brown, build: gable22 },
]

export function build(w, place, kit) {
  if (place.build) return place.build(w, place, kit)
  const { from = 0, to = w.length, look } = place
  skin(w, { ...place, from, to }, kit.levels)
  for (const [down, cells] of place.rows) [...cells].forEach((c, i) => cell(w, c, place.axes[i], w.height - down, look, kit.levels, i))
  for (const [x, s] of place.bays ?? []) bay(w, x, s, w.height - place.belts.at(-1) + 0.2, w.height - place.rows[0][0] - 0.5, look, kit.levels)
  for (const x of place.dormers ?? []) dormer(w, x, kit.levels)
  if (place.tower) crown(w, ...place.tower, look, kit.levels)
  if (place.canopy) canopy(w, place.canopy, kit.levels)
  street(w, place.ground, look, w.height - place.belts.at(-1))
  // Air conditioners and dishes hang where people wanted them.
  for (const [i, x] of place.axes.entries()) if (noise(x * 5.3) > 0.82) w.aircon({ x: x + (place.axes[1] - place.axes[0]) / 2, y: w.height - place.rows[i % place.rows.length][0] + 0.5 })
}

function skin(w, { from, to, look: { tone, edge }, belts, pipes = [], shelf, brackets, fence }, { MIDDLE, NEAR }) {
  const top = w.height
  w.stone({ tone, course: 0.4, from, to })
  w.plinth({ tone: 'basalt', top: Math.min(w.grade(from), w.grade(to)) + 0.7, out: 0.06, from, to })
  for (const y of belts) w.band({ y: top - y, h: 0.2, out: 0.11, tone: edge, from, to })
  if (shelf) {
    // The main cornice runs under the top floor, the roof edge above is plain.
    cornice(w, { y: top - shelf + 0.55, h: 0.6, out: 0.6, tone: edge, from, to })
    w.band({ y: top - 0.32, h: 0.32, out: 0.14, tone: edge, from, to })
  } else if (brackets) w.cornice({ h: 0.62, out: 0.78, tone: edge, from, to })
  else cornice(w, { y: top, h: 0.62, out: 0.78, tone: edge, from, to })
  if (brackets) for (let i = 0, n = Math.round((to - from) / 1.2); i < n; i++) w.box({ x: from + ((i + 0.5) * (to - from)) / n, y: top - 0.95, w: 0.26, h: 0.42, d: 0.5, tone: edge, faces: 'flrb', level: NEAR })
  if (fence) {
    w.box({ x: (from + to) / 2, y: top + 0.62, z: -0.3, w: to - from, h: 0.04, d: 0.04, tone: rail, faces: 'fkt', level: MIDDLE })
    for (let x = from; x <= to; x += 1.6) w.box({ x, y: top, z: -0.3, w: 0.04, h: 0.64, d: 0.04, tone: rail, faces: 'flrk', level: NEAR })
  }
  for (const x of pipes) w.pipe({ x, from: -3, to: top - 0.7, tone: 0x77706b })
}

// Teeth under a cornice, wider and fewer than those of the kit: three houses share a tile.
function cornice(w, o) {
  const { y, h, out, tone, from, to } = o
  w.cornice(o)
  for (let i = 0, n = Math.round((to - from) / 0.95); i < n; i++) w.box({ x: from + ((i + 0.5) * (to - from)) / n, y: y - h * 0.82, z: out * 0.35, w: 0.36, h: h * 0.24, d: out * 0.3, tone, faces: 'fb', level: 2 })
}

// ---- Windows ----
// Nobody sees the top of a sill upstairs. A round head of eight pieces instead of the
// twelve of the kit: the street has more than two hundred of them.
function upstairs(w, o, stone, { MIDDLE, NEAR }) {
  const { x, y, w: s, h, arch, sill, depth = 0.2 } = o
  w.window({ ...o, arch: 0, sill: null })
  if (sill != null) w.box({ x, y: y - 0.09, z: -0.02, w: s + 0.22, h: 0.09, d: 0.15, tone: sill, faces: 'fb', level: NEAR })
  if (!arch) return
  const r = s / 2,
    top = y + h,
    p = Array.from({ length: 9 }, (_, i) => [x - Math.cos((i * Math.PI) / 8) * r, top - r + Math.sin((i * Math.PI) / 8) * r, 0]),
    l = [x - r, top, 0],
    q = [x + r, top, 0],
    wall = { kind: 'ashlar', course: 0.4 }
  w.quad([p[1], p[2], l, p[0]], stone, wall)
  w.quad([p[3], p[4], l, p[2]], stone, wall)
  w.quad([p[7], p[8], q, p[6]], stone, wall)
  w.quad([p[5], p[6], q, p[4]], stone, wall)
  const back = ([a, b]) => [a, b, -depth]
  for (let i = 0; i < 8; i++) w.quad([back(p[i]), back(p[i + 1]), p[i + 1], p[i]], stone, { kind: 'plaster', level: MIDDLE, shade: 0.8 })
  w.sheet(x, top - r - 0.07, 0.03 - depth, s, 0.07, o.frame, MIDDLE)
}
const frames = ['white', 'white', 'white', 0xd8d2c5, 'walnut', 0x7a4a33]
const pick = (n) => frames[Math.floor(noise(n) * frames.length)]
function cell(w, c, x, y, look, levels, i) {
  const { edge } = look,
    seed = Math.round(x * 13 + y * 7),
    o = { x, y, frame: pick(seed), sill: edge, seed, panes: noise(seed + 4) > 0.55 ? 'cross' : 'two' }
  if (c === 'p') for (const k of [-0.62, 0.62]) upstairs(w, { ...o, x: x + k, w: 0.82, h: 1.95, arch: true, panes: 'two', seed: seed + k }, look.tone, levels)
  else if (c === 'a') upstairs(w, { ...o, w: 1.25, h: 2, arch: true }, look.tone, levels)
  else if (c === 's') upstairs(w, { ...o, w: 1, h: 1.75, arch: true }, look.tone, levels)
  else if (c === 'A') {
    upstairs(w, { ...o, w: 1.8, h: 2.35, arch: true, panes: 'three' }, look.tone, levels)
    w.ring({ x, y: y + 1.45, r: 0.92, t: 0.2, out: 0.05, tone: edge })
  } else if (c === 'R') {
    // An arch that stands in a flat strip together with the window below
    upstairs(w, { ...o, w: 1.55, h: 2.35, arch: true }, look.tone, levels)
    w.ring({ x, y: y + 1.575, r: 0.98, t: 0.13, out: 0.05, tone: edge })
    for (const k of [-1, 1]) w.box({ x: x + k * 1.045, y: y - 4.4, w: 0.13, h: 5.975, d: 0.05, tone: edge, faces: 'flr', level: levels.MIDDLE })
  } else if (c === 'r') upstairs(w, { ...o, w: 1.32, h: 1.9 }, look.tone, levels)
  else if (c === 'q') upstairs(w, { ...o, w: 0.95, h: 1.8, panes: 'one' }, look.tone, levels)
  else if (c === 'c') {
    // Two windows between short columns
    for (const k of [-1, 1]) upstairs(w, { ...o, x: x + k * 0.66, w: 0.92, h: 2, seed: seed + k }, look.tone, levels)
    for (const k of [-1.32, 0, 1.32]) column(w, x + k, y, 2, 0.12, look, levels)
  } else if (c === 'b' || c === 'd') {
    upstairs(w, { ...o, y: y - 0.75, w: 1.25, h: 2.7, arch: c === 'b', sill: null }, look.tone, levels)
    balcony(w, x, y - 0.75, 2.3, look, levels, seed)
  } else if (c === 'N') {
    // A niche over two floors: square window, iron rail, arched window
    const lo = y - 3.45
    w.hole({ x, y: lo, w: 1.9, h: y + 2 - lo, depth: 0.32, arch: true && 0.95, tone: edge })
    pane(w, x, lo + 0.05, -0.3, 1.9, 1.95, o.frame, levels, seed)
    w.box({ x, y: lo + 2, z: -0.32, w: 1.9, h: 1.05, d: 0.1, tone: look.tone, faces: 'f' })
    w.box({ x, y: y - 0.32, z: -0.1, w: 1.9, h: 0.05, d: 0.05, tone: rail, faces: 'ftb', level: levels.MIDDLE })
    for (let k = -4; k <= 4; k++) w.box({ x: x + k * 0.2, y: y - 1.2, z: -0.09, w: 0.02, h: 0.9, d: 0.02, tone: rail, faces: 'f', level: levels.NEAR })
    pane(w, x, y - 0.4, -0.3, 1.9, 2.35, pick(seed + 9), levels, seed + 1)
    w.ring({ x, y: y + 1.05, r: 0.97, t: 0.26, out: 0.07, tone: edge })
  }
}
// Glass with a frame, set into an opening that is there already
function pane(w, x, y, z, s, h, frame, { MIDDLE, NEAR }, seed = 0) {
  w.glass(x, y, z, s, h, { goods: 'home', seed })
  for (const u of [-1, 1]) w.sheet(x + u * (s / 2 - 0.04), y, z + 0.03, 0.08, h, frame, MIDDLE)
  for (const v of [0, h * 0.66, h - 0.08]) w.sheet(x, y + v, z + 0.03, s, 0.08, frame, v && v < h - 0.1 ? NEAR : MIDDLE)
  for (const u of s > 2.2 ? [-0.25, 0, 0.25] : [0]) w.sheet(x + u * s, y, z + 0.03, 0.07, h, frame, u ? NEAR : MIDDLE)
}
function column(w, x, y, h, r, { tone, edge }, { MIDDLE, NEAR }) {
  w.post({ x, y, z: 0.04, r, h: h - 0.2, tone, sides: 8, level: MIDDLE })
  w.box({ x, y: y + h - 0.2, z: 0, w: r * 3, h: 0.2, d: r * 2, tone: edge, faces: 'flrtb', level: MIDDLE })
  for (const k of [-1, 1]) w.disc({ x: x + k * r * 1.35, y: y + h - 0.16, z: r * 2 + 0.015, r: r * 0.75, tone, upright: true, sides: 6, level: NEAR })
}
// A slab on pink brackets with an iron rail, as on 14
function balcony(w, x, y, s, { edge }, { MIDDLE, NEAR }, seed) {
  const out = 0.95,
    wash = [rail, rail, 0x4d5a4c, 0x7c7f80][Math.floor(noise(seed * 1.3) * 4)]
  w.box({ x, y: y - 0.15, w: s, h: 0.15, d: out, tone: edge, faces: 'flrtb' })
  for (const k of [-1, 1]) {
    w.box({ x: x + k * (s / 2 - 0.28), y: y - 0.5, w: 0.18, h: 0.35, d: out * 0.6, tone: 0xb98a78, faces: 'flrb', level: MIDDLE })
    w.box({ x: x + k * (s / 2 - 0.03), y: y + 0.9, w: 0.045, h: 0.045, d: out - 0.03, tone: wash, faces: 'lrt', level: MIDDLE })
    for (const z of [0.12, 0.38, 0.64]) w.box({ x: x + k * (s / 2 - 0.03), y, z, w: 0.02, h: 0.9, d: 0.02, tone: wash, faces: 'lr', level: NEAR })
  }
  w.box({ x, y: y + 0.9, z: out - 0.07, w: s, h: 0.05, d: 0.05, tone: wash, faces: 'fkt' })
  w.box({ x, y: y + 0.12, z: out - 0.06, w: s, h: 0.03, d: 0.03, tone: wash, faces: 'fk', level: MIDDLE })
  for (let i = 0, n = Math.round(s / 0.19); i <= n; i++) w.box({ x: x + (i / n - 0.5) * (s - 0.05), y, z: out - 0.055, w: 0.025, h: 0.9, d: 0.02, tone: wash, faces: 'f', level: NEAR })
}
// A tall arch over two floors with a glazed loggia behind it, between half columns
const paint = [0xb98e98, 0xb98e98, 0x5d7f62, 0xd9d6cc]
function bay(w, x, s, lo, hi, look, levels, n = Math.round(x)) {
  const { edge, tone } = look,
    r = s / 2,
    spring = hi - r,
    // the floor between the two loggias
    floor = lo + (spring - lo) * 0.66
  w.hole({ x, y: lo, w: s, h: hi - lo, arch: r, depth: 0.55, tone: edge })
  pane(w, x, lo + 0.8, -0.5, s, floor - lo - 1, 'white', levels, n)
  pane(w, x, floor + 0.75, -0.5, s, hi - floor - 0.75, 0x7a4a33, levels, n + 3)
  for (const [y, c] of [[lo, 0xd9d6cc], [floor - 0.05, paint[Math.floor(noise(n * 1.7) * 4)]]]) {
    w.box({ x, y, z: -0.5, w: s, h: 0.8, d: 0.2, tone: c, faces: 'ft', kind: 'metal' })
    w.box({ x, y: y + 0.76, z: -0.32, w: s, h: 0.06, d: 0.07, tone: rail, faces: 'ftb', level: levels.MIDDLE })
    for (let i = 0; i < s / 0.16; i++) w.box({ x: x - r + 0.08 + i * 0.16, y, z: -0.3, w: 0.025, h: 0.78, d: 0.02, tone: rail, faces: 'f', level: levels.NEAR })
  }
  w.box({ x, y: floor - 0.24, z: -0.5, w: s, h: 0.2, d: 0.24, tone, faces: 'fb' })
  for (const k of [-1, 1]) {
    w.post({ x: x + k * (r + 0.24), y: lo, z: 0.02, r: 0.21, h: spring - lo - 0.4, tone: edge, sides: 10, kind: 'plaster' })
    w.post({ x: x + k * (r + 0.24), y: spring - 0.4, z: 0.02, r: 0.2, top: 0.34, h: 0.28, tone: edge, sides: 8, level: levels.MIDDLE })
    w.box({ x: x + k * (r + 0.24), y: spring - 0.12, w: 0.72, h: 0.12, d: 0.4, tone: edge, faces: 'flrtb' })
  }
  w.ring({ x, y: spring, r, t: 0.16, out: 0.05, tone })
  w.ring({ x, y: spring, r: r + 0.16, t: 0.26, out: 0.12, tone: edge })
}
function dormer(w, x, { MIDDLE }) {
  const y = w.height
  w.box({ x, y, z: -2.6, w: 1.8, h: 1.75, d: 1.9, tone: 0x8a4136, kind: 'metal', faces: 'flr' })
  w.sheet(x, y + 0.35, -0.68, 1.4, 1.2, 'white')
  w.glass(x, y + 0.43, -0.66, 1.24, 1.04, { goods: 'home', seed: x })
  w.sheet(x, y + 0.43, -0.64, 0.07, 1.04, 'white', MIDDLE)
  w.box({ x, y: y + 1.75, z: -2.6, w: 2, h: 0.12, d: 2.1, tone: 0x74342b, kind: 'metal', faces: 'flrt' })
}

// ---- The ground floor ----
// `belt` is the height of the belt over it: tall arches reach up to it.
function street(w, list, { edge }, belt = 9) {
  for (const [kind, x, s, goods, text, bg, cloth] of list) {
    const y = w.grade(x)
    if (kind === 'door') {
      w.door({ x, y: 0.17, w: 1.25, h: 2.3, style: noise(x) > 0.5 ? 'iron' : 'wood', fanlight: 0.4, surround: edge })
      w.box({ x, y: y + 3.15, w: 2.1, h: 0.1, d: 0.8, tone: edge, faces: 'flrtb' })
    } else if (kind === 'win') w.window({ x, y: y + 1.45, w: 1.3, h: 1.9, frame: pick(x * 3), sill: edge, grille: true, goods: 'office', seed: Math.round(x) })
    else if (kind === 'arc') {
      if (goods) {
        w.door({ x, w: s, h: 2.45, arch: true, goods, frame: 'graphite', surround: edge })
        w.sign({ x, y: y + 2.55, w: Math.min(s - 0.2, text.length * 0.32 + 0.6), h: 0.42, z: 0.06, text, bg, lit: true })
      } else {
        const h = Math.max(2.4, Math.min(4.6, belt - y - 1.75))
        w.window({ x, y: y + 1, w: s, h, arch: true, panes: 'three', frame: pick(x * 3), sill: edge, goods: 'home', seed: Math.round(x) })
        w.ring({ x, y: y + 1 + h - s / 2, r: s / 2, t: 0.22, out: 0.07, tone: edge })
      }
    } else {
      const wide = s - 1.35
      w.display({ x: x - 0.65, w: wide, y: 0.55, h: 2.4, goods, frame: 'graphite', bays: wide > 2.4 ? 2 : 1 })
      w.door({ x: x + s / 2 - 0.6, w: 1.05, h: 2.4, goods, frame: 'graphite', fanlight: 0.5 })
      if (cloth) w.awning({ x, y: y + 3.45, w: s, out: 1, drop: 0.42, tone: cloth })
      if (text) w.sign({ x, y: y + (cloth ? 3.52 : 3.18), w: Math.min(s, text.length * 0.36 + 0.9), h: 0.5, text, bg, lit: true })
    }
  }
}
// The tiled roof on wooden posts in front of the restaurant in number 7
function canopy(w, x, { MIDDLE, NEAR }) {
  const y = w.grade(x) + 3.15,
    wood = 0x7a4c2c
  for (const k of [-1, 1]) w.box({ x: x + k * 2.6, y: y - 3.4, z: 1.45, w: 0.18, h: 3.4, d: 0.18, tone: wood, kind: 'wood', faces: 'flrk' })
  for (const k of [-1, 1]) w.solid({ x: x + k * 2.6, z: 1.54, w: 0.2, d: 0.2, h: 3 })
  w.box({ x, y, z: 1.42, w: 5.8, h: 0.24, d: 0.24, tone: wood, kind: 'wood' })
  w.quad([[x - 3, y + 0.1, 1.85], [x + 3, y + 0.1, 1.85], [x + 3, y + 0.85, 0.02], [x - 3, y + 0.85, 0.02]], 0x9c5136, { kind: 'metal' })
  w.quad([[x - 3, y + 0.8, 0.02], [x + 3, y + 0.8, 0.02], [x + 3, y + 0.06, 1.85], [x - 3, y + 0.06, 1.85]], 0x5b3a25, { kind: 'wood', level: MIDDLE })
  for (let i = 0; i <= 14; i++) w.box({ x: x - 2.9 + i * 0.414, y: y + 0.02, z: 1.78, w: 0.2, h: 0.12, d: 0.12, tone: 0x9c5136, faces: 'flrt', level: NEAR })
  w.sign({ x, y: y + 1, w: 4.4, h: 0.75, text: 'Գենացվալե', style: 'letters', fg: '#6b5236', font: 'serif' })
}

// ---- The square tower on a roof: an open room between columns under a flat roof ----
function crown(w, l, r, look, { MIDDLE, NEAR }) {
  const { tone, edge } = look,
    y = w.height,
    s = r - l,
    x = (l + r) / 2,
    deep = Math.min(s, 11.4),
    stone = { tone, kind: 'ashlar' },
    foot = 1,
    high = 5.1
  w.box({ x, y, z: -deep, w: s, h: foot, d: deep, ...stone, faces: 'flrk' })
  // Solid at the back, open to the street
  w.box({ x, y: y + foot, z: -deep, w: s, h: high - foot, d: deep - 2.6, ...stone, faces: 'flrk' })
  for (const u of [l + 0.75, r - 0.75]) w.box({ x: u, y: y + foot, z: -1.5, w: 1.5, h: high - foot, d: 1.5, ...stone, faces: 'flrk' })
  w.quad([[l, y + foot, 0], [r, y + foot, 0], [r, y + foot, -2.6], [l, y + foot, -2.6]], edge, { kind: 'plaster' })
  w.sheet(x, y + foot, -2.57, s - 3, high - foot, 0x4b3d35)
  for (const k of [-1.5, -0.5, 0.5, 1.5]) {
    const u = x + (k * (s - 3.6)) / 3
    w.box({ x: u, y: y + foot, z: -0.62, w: 0.42, h: high - foot - 0.35, d: 0.5, ...stone, faces: 'flrk' })
    w.box({ x: u, y: y + high - 0.35, z: -0.68, w: 0.62, h: 0.35, d: 0.62, tone: edge, faces: 'flrkb', level: MIDDLE })
  }
  w.box({ x, y: y + high, z: -deep, w: s, h: 0.75, d: deep, ...stone, faces: 'flrkb' })
  for (const [v, h, out] of [[0.75, 0.3, 0.3], [1.05, 0.28, 0.75]]) w.box({ x, y: y + high + v, z: -deep - out, w: s + 2 * out, h, d: deep + 2 * out, tone: edge, faces: 'flrktb' })
  for (let i = 0, n = Math.round(s / 0.55); i < n; i++) w.box({ x: l + ((i + 0.5) * s) / n, y: y + high + 0.86, z: 0.3, w: 0.24, h: 0.19, d: 0.28, tone: edge, faces: 'flrb', level: NEAR })
}

// ---- Several walls in one line, drawn as one front: x and y count from the first ----
function together(walls) {
  let x = 0
  const parts = walls.map((w) => {
    const p = { w, l: x, r: x + w.length, y: walls[0].Y - w.Y }
    x = p.r
    return p
  })
  return { length: x, parts, at: (x, draw) => ((p) => draw(p.w, x - p.l, p.y))(parts.find((p) => x < p.r) ?? parts.at(-1)), all: (draw) => parts.forEach((p) => draw(p.w, p.y, p.l)) }
}
// The archway through a house where the map has a gap. Answers the front over it.
function gate(kit, left, right, look, { wide, high, deep = 15 }) {
  const a = left.at(left.length),
    b = right.at(0),
    front = kit.line([a.x, a.z], [b.x, b.z], 10)
  front.height = left.Y + left.height - front.Y
  const x = front.length / 2,
    low = front.grade(x, -1) - 1.2,
    crown = front.grade(x) + high,
    arch = { x, w: wide, arch: wide / 2 }
  front.hole({ ...arch, y: low, h: crown - low, depth: deep, tone: 0xb8a37c })
  // The yard side and the roof
  const c = right.at(0, -deep - 0.1),
    d = left.at(left.length, -deep - 0.1),
    yard = kit.line([c.x, c.z], [d.x, d.z], 10)
  yard.height = front.Y + front.height - yard.Y
  yard.stone({ tone: look.tone, course: 0.4 })
  const foot = yard.grade(yard.length / 2) - 1.2
  yard.hole({ x: yard.length / 2, w: wide, arch: wide / 2, y: foot, h: crown + front.Y - yard.Y - foot, depth: 0 })
  const h = front.height - 0.02
  front.quad([[0, h, 0], [front.length, h, 0], [front.length, h, -deep - 0.1], [0, h, -deep - 0.1]], 0x7d7671, { kind: 'metal' })
  return front
}
// A gable on brackets over a front that starts at x and is s wide
function pediment(w, x, s, y, rise, look, { NEAR }) {
  const { tone, edge } = look,
    m = x + s / 2
  w.quad([[x, y, 0], [x + s, y, 0], [m, y + rise, 0], [m, y + rise, 0]], tone, { kind: 'ashlar' })
  w.quad([[x + s, y, -4], [x, y, -4], [m, y + rise, -4], [m, y + rise, -4]], tone, { kind: 'plaster' })
  for (const k of [-1, 1]) {
    const e = m + k * (s / 2 + 0.5),
      foot = y - (0.5 / (s / 2)) * rise,
      out = 0.7
    // Upper side, face and underside of the sloping cornice
    const p = (u, v, z) => [u, v, z]
    const across = (a, b, c, d, t) => w.quad(k < 0 ? [a, b, c, d] : [b, a, d, c], t)
    across(p(e, foot + 0.55, out), p(m, y + rise + 0.55, out), p(m, y + rise + 0.55, -4.1), p(e, foot + 0.55, -4.1), 0x6f5a50)
    across(p(e, foot, out), p(m, y + rise, out), p(m, y + rise + 0.55, out), p(e, foot + 0.55, out), edge)
    across(p(e, foot, 0), p(m, y + rise, 0), p(m, y + rise, out), p(e, foot, out), edge)
    for (let i = 0, n = Math.round(s / 1.5); i < n; i++) {
      const t = (i + 0.5) / n,
        u = m + k * (s / 2) * t
      w.box({ x: u, y: y + rise * (1 - t) - 0.2, w: 0.3, h: 0.28, d: 0.42, tone: edge, faces: 'flrb', level: NEAR })
    }
    // A short level piece at each foot
    w.box({ x: m + k * (s / 2 - 0.85), y: y - 0.42, w: 1.7, h: 0.42, d: 0.6, tone: edge, faces: 'flrtb' })
  }
}

// ---- Number 8: three arches over two floors above the archway, the arcade, the gable ----
function gable8(w, { look }, kit) {
  const main = kit.wall(n8, 5),
    front = gate(kit, w, main, look, { wide: 3.5, high: 4.1 }),
    { edge, tone } = look,
    whole = together([w, front, main]),
    top = w.height,
    m = whole.length / 2,
    belt = top - 11.8
  whole.all((p, dy) => {
    p.stone({ tone, course: 0.4, top: top + dy })
    p.band({ y: belt + dy, h: 0.24, out: 0.14, tone: edge })
  })
  for (const x of [0, 2]) whole.parts[x].w.plinth({ tone: 'basalt', out: 0.05, top: Math.min(w.grade(0), w.grade(4)) + 0.5 + whole.parts[x].y })
  for (const x of [2.7, m, whole.length - 2.7]) whole.at(x, (p, u, dy) => bay(p, u, 2.5, belt + 0.26 + dy, belt + 7.4 + dy, look, kit.levels, Math.round(x)))
  const attic = belt + 8
  for (const x of [2.7, whole.length - 2.7])
    whole.at(x, (p, u, dy) => {
      for (const k of [-0.72, 0.72]) p.window({ x: u + k, y: attic + dy, w: 1.15, h: 2, frame: 'white', sill: null, seed: Math.round(x + k) })
      for (const k of [-1.44, 0, 1.44]) column(p, u + k, attic + dy, 2.05, 0.15, look, kit.levels)
    })
  whole.at(m, (p, u, dy) => {
    for (const k of [-0.9, 0.9]) {
      p.window({ x: u + k, y: attic - 0.3 + dy, w: 1.35, h: 2.95, arch: true, frame: k < 0 ? 0xbca9b8 : 0x5a4a42, sill: null, depth: 0.45, seed: k })
      p.ring({ x: u + k, y: attic + 1.98 + dy, r: 0.69, t: 0.24, out: 0.04, tone: edge })
    }
    for (const k of [-1.75, 0, 1.75]) column(p, u + k, attic - 0.3 + dy, 2.25, 0.16, look, kit.levels)
    // The round window in the gable
    p.disc({ x: u, y: top + 0.35 + dy, z: 0.03, r: 0.36, tone: 0x2b2523, upright: true, sides: 12 })
    p.ring({ x: u, y: top + 0.4 + dy, r: 0.52, t: 0.22, out: 0.08, tone: edge })
    p.ring({ x: u, y: p.grade(u) + 4.1 - 1.75, r: 1.76, t: 0.42, out: 0.03, tone: edge })
    pediment(p, u - m, whole.length, top - 0.05 + dy, 2.7, look, kit.levels)
  })
  for (const x of [2.7, whole.length - 2.7])
    whole.at(x, (p, u) => {
      const y = p.grade(u)
      p.window({ x: u, y: y + 2.3, w: 1.1, h: 1.7, arch: true, frame: x < 3 ? 'walnut' : 'white', sill: edge, seed: 5 })
      p.window({ x: u, y: y + 0.25, w: 1.2, h: 0.95, frame: 'graphite', sill: null, grille: true, goods: 'office', seed: 6 })
    })
  whole.at(whole.length - 3.4, (p, u) => p.sign({ x: u - 0.2, y: p.grade(u) + 2.1, w: 0.5, h: 0.32, text: '8', style: 'plate' }))
  for (const i of [6, 8]) kit.wall(n8, i).stone({ tone, course: 0.4 })
}

// ---- Number 22: the same idea, plainer ----
function gable22(w, { look }, kit) {
  const end = kit.wall(n22end, 2),
    from = 41.8,
    { tone, edge } = look,
    front = gate(kit, w, end, look, { wide: 3.2, high: 4 }),
    whole = together([w, front, end]),
    top = w.height,
    s = whole.length - from,
    m = from + s / 2
  w.stone({ tone, course: 0.4, from })
  w.plinth({ tone: 'basalt', top: w.grade(w.length) + 0.6, out: 0.06, from })
  whole.all((p, dy, l) => {
    if (p !== w) p.stone({ tone, course: 0.4, top: top + dy })
    p.band({ y: top - 7.9 + dy, h: 0.2, out: 0.11, tone: edge, from: l ? 0 : from })
  })
  for (const [i, x] of [from + 2.6, m, whole.length - 1.8].entries())
    whole.at(x, (p, u, dy) => {
      cell(p, i === 2 ? 'a' : 'R', u, top - 3.3 + dy, look, kit.levels, i)
      cell(p, 'r', u, top - 7 + dy, look, kit.levels, i)
      cell(p, 'q', u, top - 10.95 + dy, look, kit.levels, i)
    })
  whole.at(from + 2.6, (p, u) => p.window({ x: u, y: p.grade(u) + 1.4, w: 1.3, h: 1.9, arch: true, frame: 'white', sill: edge, grille: true, goods: 'office' }))
  whole.at(m, (p, u, dy) => pediment(p, u - s / 2, s, top - 0.05 + dy, 2.4, look, kit.levels))
  front.ring({ x: front.length / 2, y: front.grade(front.length / 2) + 2.4, r: 1.62, t: 0.36, out: 0.04, tone: edge })
}

// ---- Number 7: the tower that faces the tower of 14 ----
function tower7(w, { look }, kit) {
  const low = kit.wall(n7low, 0),
    front = gate(kit, low, w, look, { wide: 2.9, high: 4 }),
    { tone, edge } = look,
    s = front.length,
    wide = s + 5.9,
    top = w.height + w.Y - front.Y
  front.height = top
  front.stone({ tone, course: 0.4 })
  w.stone({ tone, course: 0.4, to: 5.9 })
  w.plinth({ tone: 'basalt', top: Math.min(w.grade(0), w.grade(5.9)) + 0.7, out: 0.06, to: 5.9 })
  for (const [p, a, b, y] of [[front, 0, s, top], [w, 0, 5.9, w.height]]) {
    for (const v of [3.5, 14.4]) p.band({ y: y - v, h: 0.2, out: 0.11, tone: edge, from: a, to: b })
    cornice(p, { y, h: 0.62, out: 0.78, tone: edge, from: a, to: b })
  }
  const line = [wide / 6, wide / 2, (wide * 5) / 6]
  for (const [down, cells] of [[five[0], 'ppp'], [five[1], 'aba'], [five[2], 'aAa'], [five[3], 'rrr']])
    line.forEach((x, i) => (x < s ? cell(front, cells[i], x, top - down, look, kit.levels, i) : cell(w, cells[i], x - s, w.height - down, look, kit.levels, i)))
  crown(w, -s, 5.9, look, kit.levels)
  front.ring({ x: s / 2, y: front.grade(s / 2) + 4 - 1.45, r: 1.46, t: 0.36, out: 0.05, tone: edge })
  w.window({ x: 2.2, y: w.grade(2.2) + 1.5, w: 1.3, h: 1.9, arch: true, frame: 'walnut', sill: edge, grille: true, goods: 'office' })
  w.sign({ x: 0.5, y: w.grade(0.5) + 2.4, w: 0.5, h: 0.32, text: '7', style: 'plate' })
  // The end of the lower half shows above its roof.
  const end = front.at(0, -15),
    start = front.at(0),
    side = kit.line([end.x, end.z], [start.x, start.z], 1)
  side.height = front.Y + top - side.Y
  side.stone({ tone, course: 0.4, bottom: low.Y + low.height - side.Y - 0.3 })
}

// ---- The corner of 12: door with a stone portal, a niche, two small arches ----
function corner12(w, { look }, kit) {
  const { edge } = look,
    all = [6, 7, 8, 9, 0, 1].map((i) => [i, kit.wall(n12, i)]).filter(([i]) => i !== 6)
  for (const [i, p] of all) {
    const top = p.height,
      m = p.length / 2
    skin(p, { from: 0, to: p.length, look, belts: [11.7], pipes: i === 1 ? [0.3, 18.3] : [] }, kit.levels)
    if (i === 8) continue
    const xs = i === 1 ? axes(0.5, 18.2, 5) : [m]
    for (const [k, x] of xs.entries()) {
      cell(p, 'a', x, top - four[0], look, kit.levels, k)
      cell(p, i === 1 && k === 2 ? 'b' : 'a', x, top - four[1], look, kit.levels, k)
      cell(p, 'r', x, top - four[2], look, kit.levels, k)
    }
    if (i === 7) street(p, [['shop', m, 4.2, 'cafe']], look)
    if (i === 9 || i === 0) street(p, [['win', m]], look)
    if (i === 1) street(p, [['shop', 3.2, 3.8, 'souvenirs', 'ՆՎԵՐՆԵՐ', '#5a2f36'], ['win', 7.6], ['door', 11], ['win', 14.8]], look)
  }
  const top = w.height,
    x = w.length / 2,
    y = w.grade(x)
  cell(w, 'p', x, top - four[0], look, kit.levels, 0)
  w.ring({ x, y: top - four[0] + 1.5, r: 1.2, rise: 0.95, t: 0.16, out: 0.06, tone: edge })
  cell(w, 'N', x, top - four[1], look, kit.levels, 0)
  w.ring({ x, y: top - four[1] + 1.05, r: 1.3, t: 0.14, out: 0.1, tone: edge })
  w.box({ x, y: top - four[1] - 3.75, w: 2.8, h: 0.16, d: 0.55, tone: edge, faces: 'flrtb' })
  w.door({ x, y: 0.17, w: 1.5, h: 2.4, style: 'wood', surround: edge })
  for (const [v, s, out] of [[2.85, 2.3, 0.14], [3.2, 2.5, 0.2], [3.55, 2.8, 0.34]]) w.box({ x, y: y + v, w: s, h: 0.24, d: out, tone: edge, faces: 'flrtb' })
  for (const k of [-1, 1]) w.window({ x: x + k * 2.05, y: y + 2.5, w: 0.65, h: 0.8, frame: 'walnut', panes: 'one', sill: edge, goods: 'lobby' })
}

// ---- The hollow corner of 10: three tall arches between narrow piers ----
function corner10(w, { look }, kit) {
  const { tone, edge } = look
  for (const i of [5, 6, 7, 8, 9]) {
    const p = i === 7 ? w : kit.wall(n10corner, i),
      top = p.height,
      m = p.length / 2
    skin(p, { from: 0, to: p.length, look, belts: [11.6], brackets: true }, kit.levels)
    if (i % 2) {
      bay(p, m, Math.min(p.length - 1.05, 2.7), top - 11.4, top - 3.8, look, kit.levels, i)
      cell(p, p.length > 3 ? 'c' : 'r', m, top - 3.3, look, kit.levels, 0)
      const y = p.grade(m)
      if (i === 7) street(p, [['shop', m, 3.4, 'pharmacy', 'ԴԵՂԱՏՈՒՆ', '#1f5d3f']], look)
      else p.display({ x: m, w: p.length - 0.9, y: 0.5, h: 2.7, arch: i === 5 ? 0.7 : 0, goods: i === 5 ? 'pharmacy' : 'optics', frame: 'graphite' })
      if (i === 9) p.sign({ x: m, y: y + 3.4, w: 1.9, h: 0.45, text: 'ՕՊՏԻԿԱ', bg: '#26262b', lit: true })
    } else for (const k of [-0.32, 0.32]) p.post({ x: m + k * p.length, y: top - 11.35, z: 0.02, r: 0.17, h: 5.6, tone, sides: 8 })
    p.band({ y: top - 1.15, h: 0.14, out: 0.12, tone: edge })
  }
}
