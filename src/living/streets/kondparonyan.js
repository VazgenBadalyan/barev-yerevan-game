// Kond, the old quarter on the hill, as it shows itself to Paronyan Street.
// Followed: "Kond view from Paronyan St, Yerevan.jpg" (Shabashewitz, CC BY 4.0, 3 January 2024):
// a foot wall of old slabs laid like fish bones, small doors, a rusty stove pipe, an open
// upper floor with washing between grey pillars, boards, cloth and glass wherever a wall was
// missing, a room of tin on top. Bare vines in the photo, green ones here.
// Guess: that these are the same houses (the photo names only the street), and the smaller
// house to the left, which follows the other photos of Kond by Tiia Monto (CC BY-SA 3.0, 2018).
import { noise } from '../kit.js'

const long = '991108743,-12887,2355',
  low = '991108744,-12753,2131',
  left = '991108745,-12755,2077'
export const takes = [
  [long, 10],
  [low, 3],
  [left, 6, 0, 4, 5],
]
export const places = [
  { name: 'the long house, vines and glass', wall: [long, 10], from: 0, to: 13.6, build: vines },
  { name: 'the long house, washing', wall: [long, 10], from: 13.6, to: 26.1, build: washing },
  { name: 'the yard door', wall: [low, 3], build: yard },
  { name: 'the house with the veranda', wall: [left, 6], build: veranda },
  { name: 'its side to the yard', wall: [left, 0], build: side },
  { name: 'its side to the street', wall: [left, 4], build: side, panes: [3.2, 8.6] },
  { name: 'its corner', wall: [left, 5], build: side },
]
const clay = 0x8f857b,
  cement = 0x918d86,
  block = 0x85837e,
  board = 0x6e5a48,
  green = 0x566a5c,
  rust = 0x7a5644,
  tin = 0x8a8782

export const build = (w, place, kit) => place.build(w, place, kit.levels)

// Edge of a corrugated sheet that hangs over the wall, every sheet a little different
function sheets(w, from, to, y, out, { MIDDLE, NEAR }) {
  const n = Math.max(1, Math.round((to - from) / 1.7)),
    s = (to - from) / n
  for (let i = 0; i < n; i++) {
    const q = noise(i * 3.3 + from + y),
      x = from + (i + 0.5) * s,
      d = out + q * 0.25,
      t = q > 0.62 ? rust : q > 0.3 ? tin : 0x6d6a66
    w.quad([[x - s / 2, y - 0.12, d], [x + s / 2, y - 0.12, d], [x + s / 2, y + 0.16, -0.5], [x - s / 2, y + 0.16, -0.5]], t, { kind: 'metal' })
    w.quad([[x + s / 2, y - 0.16, d], [x - s / 2, y - 0.16, d], [x - s / 2, y + 0.1, -0.5], [x + s / 2, y + 0.1, -0.5]], 0x4a4541, { kind: 'metal', level: MIDDLE })
    w.box({ x, y: y - 0.17, z: d - 0.02, w: s, h: 0.05, d: 0.03, tone: t, faces: 'fb' })
    for (let k = 0; k < 9; k++) w.box({ x: x + ((k + 0.5) / 9 - 0.5) * s, y: y - 0.18, z: d, w: 0.07, h: 0.08, d: 0.03, tone: t, faces: 'flrb', level: NEAR })
  }
}
// Old slabs, laid slanting to the left and to the right in turn
function fishbone(w, from, to, lo, hi, { NEAR, MIDDLE }) {
  w.sheet((from + to) / 2, lo, 0.05, to - from, hi - lo, 0x6a5d52, 0, 'plaster')
  w.box({ x: (from + to) / 2, y: hi, w: to - from + 0.1, h: 0.12, d: 0.2, tone: 0x7f766c, faces: 'flrt' })
  const h = 0.36,
    s = 0.2
  for (let j = 0; lo + j * h < hi - 0.1; j++) {
    const top = Math.min(hi, lo + (j + 1) * h - 0.03),
      lean = j % 2 ? 0.24 : -0.24
    for (let x = from + 0.3, i = 0; x < to - 0.4; x += s, i++) {
      const q = noise(i * 7.7 + j * 31.1 + from)
      w.quad([[x, lo + j * h, 0.07], [x + s - 0.04, lo + j * h, 0.07], [x + s - 0.04 + lean, top, 0.07], [x + lean, top, 0.07]], [0x9a8778, 0xa89585, 0x857466, 0x93836f][Math.floor(q * 3.99)], { kind: 'plaster', level: j % 2 ? NEAR : MIDDLE })
    }
  }
}
function creeper(w, x, y, wide, high, z = 0.35, seed = 1) {
  const greens = [0x4d6033, 0x41542a, 0x5c6c3d]
  for (let i = 0, n = Math.round(wide / 0.7); i < n; i++) {
    const u = x - wide / 2 + (i + 0.5) * (wide / n),
      q = noise(seed + i * 5.1),
      d = high * (0.55 + q * 0.5)
    w.leaves([[u - 0.62, y - d, z - 0.1], [u + 0.62, y - d, z], [u + 0.62, y + 0.25, z + 0.12], [u - 0.62, y + 0.25, z]], greens[i % 3], 'twigs')
    if (i % 2) w.leaves([[u - 0.4, y - d * 0.5, z + 0.1], [u + 0.7, y - d * 0.5, z + 0.2], [u + 0.7, y + 0.35, z - 0.05], [u - 0.4, y + 0.35, z + 0.15]], greens[(i + 1) % 3], 'twigs', 1)
  }
}
function boards(w, x, y, wide, high, colour, { NEAR }) {
  w.sheet(x, y, 0.03, wide, high, colour, 0, 'wood')
  for (let i = 1, n = Math.round(wide / 0.22); i < n; i++) w.sheet(x - wide / 2 + (i * wide) / n, y, 0.035, 0.02, high, 0x3c332b, NEAR)
}

function vines(w, { from, to }, levels) {
  const H = w.height,
    g = Math.min(w.grade(from), w.grade(to)),
    mid = w.grade(7) + 2.95
  w.stone({ tone: clay, kind: 'plaster', from, to })
  fishbone(w, 0.1, 5.2, g - 0.1, mid - 0.35, levels)
  fishbone(w, 7, 10.4, g - 0.1, mid - 0.35, levels)
  // A door in a frame of cement between the two pieces, and a second one at the end
  for (const [x, t] of [[6.1, 'wood'], [12.4, 'wood']]) {
    for (const k of [-0.72, 0.72]) w.box({ x: x + k, y: g - 0.2, w: 0.3, h: mid + 0.1 - g, d: 0.1, tone: 0xb7a89b, kind: 'plaster', faces: 'flrt' })
    w.box({ x, y: w.grade(x) + 2.12, w: 1.74, h: mid - w.grade(x) - 2.12, d: 0.1, tone: 0xb7a89b, kind: 'plaster', faces: 'flb' })
    w.door({ x, w: 1, h: 2, style: t, frame: board, y: 0.05 })
  }
  // The grey slab between the floors
  w.box({ x: (from + to) / 2, y: mid, w: to - from, h: 0.14, d: 0.55, tone: cement, kind: 'plaster', faces: 'flrtb' })
  boards(w, 2.1, mid + 0.2, 3.6, 1.7, 0x6f7a70, levels)
  // A long window put together from four old ones, with net curtains
  for (let i = 0; i < 4; i++) w.window({ x: 5.2 + i * 1.22, y: mid + 1.05, w: 1.12, h: 1.45, panes: 'one', frame: 'white', sill: null, depth: 0.1, seed: i + 3 })
  boards(w, 7, mid + 0.2, 4.9, 0.72, 0x5b4a3e, levels)
  // Green boards with a striped cloth over them
  boards(w, 11.9, mid + 0.2, 3, 1.15, green, levels)
  const strip = [0x94655f, 0xb5aa9a, 0x6b7f8c, 0xa99f90, 0x7d6670, 0xb0a48f]
  w.sheet(11.9, mid + 1.4, 0.05, 2.9, 1.62, 0xa3988a, 0, 'cloth')
  for (let i = 0; i < 14; i++) w.sheet(11.9, mid + 1.4 + i * 0.116, 0.06, 2.9, 0.075, strip[i % 6], levels.MIDDLE, 'cloth')
  sheets(w, from, to, H, 0.7, levels)
  creeper(w, 2.4, H - 0.2, 4.6, 3.6, 0.5, 3)
  creeper(w, 0.9, mid + 0.6, 1.8, 2.4, 0.3, 40)
  // A room of tin and boards on the roof, with its own railing
  const l = 3.4,
    r = 10.6,
    z = -1.5,
    y = H + 0.1
  w.box({ x: (l + r) / 2, y, z: z - 3, w: r - l, h: 2.25, d: 3, tone: 0xa79788, kind: 'plaster', faces: 'flr' })
  w.quad([[l - 0.3, y + 2.2, z + 0.8], [r + 0.3, y + 2.2, z + 0.8], [r + 0.3, y + 2.62, z - 3.3], [l - 0.3, y + 2.62, z - 3.3]], 0x6d655e, { kind: 'metal' })
  w.box({ x: (l + r) / 2, y: y + 2.12, z: z + 0.74, w: r - l + 0.6, h: 0.1, d: 0.06, tone: rust, faces: 'fb' })
  for (let i = 0; i < 3; i++) {
    w.glass(5 + i * 1.05, y + 0.85, z + 0.02, 0.95, 1.05, { seed: i })
    w.box({ x: 5 + i * 1.05 - 0.52, y: y + 0.8, z, w: 0.08, h: 1.15, d: 0.06, tone: 'white', faces: 'flr' })
  }
  w.box({ x: 6.05, y: y + 1.9, z, w: 3.2, h: 0.08, d: 0.06, tone: 'white', faces: 'fb' })
  w.box({ x: 9.2, y, z, w: 1.1, h: 2, d: 0.05, tone: 0x8a5a3c, kind: 'wood', faces: 'flr' })
  for (const v of [0.5, 0.95]) w.box({ x: (l + r) / 2, y: y + v, z: -0.2, w: r - l, h: 0.04, d: 0.04, tone: 0x5a4f48, faces: 'fkt' })
  for (let i = 0; i <= 8; i++) w.box({ x: l + (i * (r - l)) / 8, y, z: -0.2, w: 0.04, h: 0.95, d: 0.04, tone: 0x5a4f48, faces: 'flr', level: 1 })
  aerial(w, 1.6, H, -1.2, 3.2)
  aerial(w, 11.8, H, -2, 2.6)
}
// An old television aerial
function aerial(w, x, y, z, h) {
  w.post({ x, y, z, r: 0.03, h, tone: 0x5c5a57, sides: 4 })
  w.box({ x, y: y + h - 0.1, z, w: 1.1, h: 0.03, d: 0.03, tone: 0x6d6b68, faces: 'fkb', level: 1 })
  for (const k of [-0.5, -0.25, 0, 0.25, 0.5]) w.box({ x: x + k, y: y + h - 0.1, z: z - 0.25, w: 0.025, h: 0.025, d: 0.5, tone: 0x6d6b68, faces: 'lrb', level: 1 })
}

function washing(w, { from, to }, levels) {
  const { MIDDLE, NEAR } = levels,
    H = w.height,
    L = w.length,
    mid = w.grade(18) + 2.95,
    sill = mid + 1.05,
    l = 14.1,
    r = 21.5,
    high = H - 0.35 - sill
  w.stone({ tone: 0x908880, kind: 'plaster', from, to })
  // The open floor: a deep dark room behind grey pillars
  w.hole({ x: (l + r) / 2, y: sill, w: r - l, h: high, depth: 1.9, tone: 0x57504a })
  w.sheet((l + r) / 2, sill, -1.85, r - l, high, 0x4b443f)
  w.sheet(l + 1.4, sill, -1.82, 1, 2, 0x6d4c39, MIDDLE, 'wood')
  for (const x of [l + 0.15, l + 3.75, r - 0.15]) w.box({ x, y: mid, z: -0.25, w: 0.36, h: H - mid - 0.3, d: 0.33, tone: cement, kind: 'plaster', faces: 'flr' })
  // Parapet of grey blocks
  w.sheet((from + r + 1.2) / 2 + 0.2, mid + 0.1, 0.03, r - from + 1.2, sill - mid - 0.1, block, 0, 'ashlar')
  w.box({ x: (l + r) / 2, y: sill, z: -0.1, w: r - l, h: 0.07, d: 0.24, tone: cement, faces: 'ftb' })
  // Two lines with washing
  const cloth = [0xb9532f, 0xd9a13b, 0xe4e0d6, 0xddd8cc, 0x8f2f33, 0x9d3a3c, 0x6d7f95, 0xe8e4da, 0xc9b7c8, 0xeeeae2, 0x5f6f58, 0xd8d2c4]
  let x = l + 0.75
  for (let i = 0; i < 12 && x < r - 0.7; i++) {
    const q = noise(i * 9.1),
      wide = 0.34 + q * 0.3,
      long = 0.75 + noise(i * 4.4) * 0.6
    if (Math.abs(x + wide / 2 - (l + 3.75)) < 0.5) x = l + 4.15
    w.quad([[x, H - 0.72 - long, -0.42], [x + wide, H - 0.72 - long, -0.36], [x + wide, H - 0.72, -0.42], [x, H - 0.72, -0.42]], cloth[i], { kind: 'cloth' })
    x += wide + 0.05
  }
  w.box({ x: (l + r) / 2, y: H - 0.73, z: -0.42, w: r - l, h: 0.015, d: 0.015, tone: 0xd9d5cc, faces: 'fb', level: MIDDLE })
  // Iron brackets below the parapet
  for (let i = 0; i < 6; i++) w.box({ x: 14.6 + i * 1.7, y: mid + 0.28, w: 0.04, h: 0.45, d: 0.28, tone: 0x5b5450, faces: 'flrt', level: NEAR })
  w.box({ x: (from + to) / 2, y: mid - 0.05, w: to - from, h: 0.16, d: 0.12, tone: cement, kind: 'plaster', faces: 'fltb' })
  // The room beside it: blocks and a window with one brown pane
  w.sheet(24.1, mid + 0.1, 0.03, 3.6, H - mid - 0.5, 0x8c8273, 0, 'ashlar')
  w.window({ x: 24, y: mid + 1.15, w: 1.5, h: 1.75, frame: 'white', sill: null, depth: 0.14, seed: 5 })
  w.sheet(24.8, mid + 0.1, 0.04, 2.4, 0.55, green, MIDDLE, 'wood')
  // Below: a cloth over a doorway, an iron gate with round lattices, a pale tin door
  const g = (u) => w.grade(u, 0.3)
  w.quad([[14.5, g(15.8) + 0.3, 0.16], [17.3, g(15.8) + 0.18, 0.2], [17.35, mid - 0.2, 0.06], [14.4, mid - 0.15, 0.06]], 0xa3a5a6, { kind: 'cloth' })
  for (let i = 1; i < 5; i++) w.sheet(14.5 + i * 0.56, g(15.8) + 0.35, 0.17, 0.03, mid - g(15.8) - 0.7, 0x85888a, NEAR, 'cloth')
  w.box({ x: 19.6, y: g(19.6), w: 3.3, h: 2.6, d: 0.08, tone: 0x9b9d9b, kind: 'metal', faces: 'flrt' })
  w.box({ x: 19.6, y: g(19.6) + 0.05, z: 0.08, w: 0.05, h: 2.5, d: 0.03, tone: 0x6d6f6d, faces: 'flr', level: MIDDLE })
  for (const k of [-0.8, 0.8]) {
    w.sheet(19.6 + k, g(19.6) + 1.45, 0.09, 1.15, 0.85, 0x4b4844)
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) w.disc({ x: 19.6 + k + (i - 1.5) * 0.28, y: g(19.6) + 1.6 + j * 0.28, z: 0.1, r: 0.125, tone: 0xb8a877, sides: 6, upright: true, level: j % 2 ? NEAR : MIDDLE })
  }
  w.box({ x: 23.1, y: g(23.1), w: 1.05, h: 2.05, d: 0.06, tone: 0xc9c6bd, kind: 'metal', faces: 'flrt' })
  w.sheet(23.45, g(23.1) + 1, 0.07, 0.05, 0.14, 0x55504a, NEAR)
  // The stove pipe goes up past the roof
  w.box({ x: 25.35, y: g(25.3), w: 0.8, h: 0.95, d: 0.45, tone: 0x5b4a42, kind: 'metal', faces: 'flrt' })
  w.post({ x: 25.35, z: 0.3, y: g(25.3) + 0.95, r: 0.15, h: H + 1.9 - g(25.3), tone: 0x5f4a40, sides: 8 })
  w.post({ x: 25.35, z: 0.3, y: H + 2.75, r: 0.24, h: 0.3, tone: 0x4d3d36, sides: 8 })
  sheets(w, from, to, H, 0.85, levels)
  creeper(w, L - 0.7, H - 0.3, 1.4, 2.6, 0.45, 60)
  aerial(w, 18, H, -1.6, 3)
  aerial(w, 22.6, H, -0.9, 2.2)
}

function yard(w, place, levels) {
  const H = w.height,
    L = w.length
  w.stone({ tone: 0x9c8b7c, kind: 'plaster' })
  w.box({ x: L / 2 - 0.4, y: w.grade(L / 2) - 0.1, w: 1.9, h: 2.5, d: 0.07, tone: 0x7d8a86, kind: 'metal', faces: 'flrt' })
  for (let i = 0; i < 6; i++) w.sheet(L / 2 - 1.2 + i * 0.32, w.grade(L / 2), 0.08, 0.03, 2.3, 0x5f6b68, levels.NEAR)
  sheets(w, 0, L, H, 0.5, levels)
  creeper(w, L - 0.9, H, 1.8, 1.6, 0.3, 12)
}

function veranda(w, place, levels) {
  const { MIDDLE } = levels,
    H = w.height,
    L = w.length,
    mid = w.grade(L / 2) + 3
  w.stone({ tone: 0x887c70, kind: 'rough', course: 0.3 })
  w.sheet(L / 2, mid, 0.02, L, H - mid - 0.2, 0x9c9185, 0, 'plaster')
  // Glass in narrow brown frames over a parapet of boards
  boards(w, 3.4, mid + 0.15, 6.2, 0.85, board, levels)
  w.glass(3.4, mid + 1, 0.05, 6.2, 1.9, { seed: 4 })
  for (let i = 0; i <= 8; i++) w.box({ x: 0.3 + i * 0.775, y: mid + 1, z: 0.03, w: 0.09, h: 1.95, d: 0.07, tone: 0x7a5136, faces: 'flr' })
  for (const v of [1, 2.35, 2.88]) w.box({ x: 3.4, y: mid + v, z: 0.03, w: 6.3, h: 0.08, d: 0.08, tone: 0x7a5136, faces: 'ftb', level: v > 2 && v < 2.5 ? MIDDLE : 0 })
  w.box({ x: L / 2, y: mid - 0.08, w: L, h: 0.16, d: 0.3, tone: cement, kind: 'plaster', faces: 'flrtb' })
  w.window({ x: 7.9, y: mid + 1, w: 1.2, h: 1.5, frame: 'white', sill: null, seed: 8 })
  const g = w.grade(2)
  w.door({ x: 1.9, w: 1.05, h: 2.05, style: 'wood', frame: 0x5f7f86 })
  w.window({ x: 4.6, y: g + 1.1, w: 1.2, h: 1.2, frame: 'white', sill: cement, grille: true, seed: 2 })
  w.window({ x: 7.4, y: g + 1.1, w: 1.2, h: 1.2, frame: 'walnut', sill: cement, grille: true, seed: 6 })
  sheets(w, 0, L, H, 0.75, levels)
  creeper(w, 7.6, H - 0.2, 2.6, 2.2, 0.4, 25)
  aerial(w, 4.4, H, -1.4, 2.8)
}

// Plain old plaster with a foot of rough stone
function side(w, { panes = [] }, levels) {
  const H = w.height,
    L = w.length
  w.stone({ tone: 0x978c80, kind: 'plaster' })
  w.plinth({ tone: 0x7d7268, top: Math.max(w.grade(0), w.grade(L)) + 1.1, out: 0.05 })
  for (const x of panes) for (const y of [1.6, 4.3]) w.window({ x, y, w: 1.2, h: 1.4, frame: y > 2 ? 'white' : 'walnut', sill: cement, seed: x + y })
  if (L > 3) sheets(w, 0, L, H, 0.4, levels)
}
