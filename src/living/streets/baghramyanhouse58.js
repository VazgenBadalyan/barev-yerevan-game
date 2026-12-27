// Baghramyan 58, the long house with the archway. Drawn after photos on Commons by
// 23artashes, 25 May 2019 (CC BY-SA 4.0): "Marshal Baghramyan avenue Yerevan 12.jpg"
// shows the archway from across the avenue, "06.jpg" the upper end and the long row.
// Five floors of brown and rose tuff, belts over the second and under the fifth floor,
// round windows on top, a dark cornice on brackets. Over the archway and in the head of
// the house a frame of flat pillars holds two loggias, with an arched door above.
// The map has two outlines with a gap of 5.7 m between them. The archway stands there.
// Shop names: open map data. Guess: which columns behind the trees have balconies, and
// what the shops without a name sell.
import { noise } from '../kit.js'

const long = '1263560366,-14104,-9527',
  short = '1263560366,-13810,-9288'
export const takes = [
  [long, 4],
  [short, 3],
]
export const places = [
  { name: 'Baghramyan 58, the upper end', wall: [long, 4], from: 0, to: 27.6, feature: [6.3], columns: [2.4, 10.2, 14.5, 18.2, 21.9, 25.6], open: [18.2] },
  { name: 'Baghramyan 58, the middle', wall: [long, 4], from: 27.6, to: 55.4, feature: [41.4], columns: [29.5, 33.2, 37, 45.8, 49.6, 53.4], open: [33.2, 49.6] },
  { name: 'Baghramyan 58, beside the archway', wall: [long, 4], from: 55.4, to: 82.74, feature: [], columns: [57.2, 61, 64.8, 68.6, 72.4, 76.2, 80], open: [61, 72.4] },
  { name: 'the archway of 58', spot: [-7408.2, 2049.1], look: 39, arch: true },
  { name: 'Baghramyan 58, the lower part', wall: [short, 3], from: 0, to: 32.2, feature: [], columns: [2.2, 6, 9.9, 13.8, 17.7, 21.6, 25.5, 29.6], open: [6, 13.8, 25.5] },
]

const tuff = 0x9c8375,
  edge = 0x7e695d, // belts and pillars, darker from the rain
  dark = 0x5e5048, // the cornice
  rail = 0x3a332f
const stone = { tone: tuff, course: 0.4 }
const frames = ['white', 'white', 0xd9d4c8, 'walnut']
const frame = (n) => frames[Math.floor(noise(n) * 4)]
// Heights below the roof edge, so that all parts agree whatever ground they stand on.
const sill = [18.6, 15.1, 11.6, 8.05, 4.55], // ground floor to fifth floor
  belts = [12.45, 5.3]

export function build(w, place, kit) {
  if (place.arch) return archway(w, kit)
  const { from, to, feature, columns, open } = place
  skin(w, from, to, kit.levels)
  for (const [i, x] of columns.entries()) column(w, x, from + i, open.includes(x), kit.levels)
  for (const x of feature) {
    loggias(w, x, 2.9, w.height, kit.levels)
    for (const f of [0, 1]) w.window({ x, y: w.height - sill[f], w: 1.4, h: f ? 1.8 : 1.9, frame: frame(x + f), sill: edge, grille: !f, seed: x + f })
  }
  // The head of the house stands out a little.
  if (!from && w.length > 60) {
    for (const x of [0.32, 12.2]) w.box({ x, y: -4, w: 0.6, h: w.height + 3.1, d: 0.16, tone: tuff, kind: 'ashlar', faces: 'flr' })
    for (const x of [2.4, 10.2]) w.door({ x, w: 1.9, h: 2.5, style: 'glass', frame: 'white', goods: 'office' })
  }
  shops(w, from, to)
  for (const x of columns) if (noise(x * 5.1) > 0.72) w.aircon({ x: x + 1.25, y: w.height - sill[1 + Math.floor(noise(x) * 4)] + 0.9 })
  w.pipe({ x: from + 0.4, from: -3, to: w.height - 0.9, tone: 0x8b8d8e })
}
function skin(w, from, to, { NEAR }) {
  const top = w.height
  w.stone({ ...stone, from, to })
  w.plinth({ tone: 'basalt', top: Math.min(w.grade(from), w.grade(to)) + 0.55, out: 0.06, from, to })
  for (const y of belts) w.band({ y: top - y, h: 0.2, out: 0.1, tone: edge, from, to })
  w.cornice({ h: 0.6, out: 0.75, tone: dark, from, to })
  const n = Math.round((to - from) / 0.66)
  for (let i = 0; i < n; i++) w.box({ x: from + ((i + 0.5) * (to - from)) / n, y: top - 0.8, w: 0.24, h: 0.3, d: 0.45, tone: dark, faces: 'flrb', level: NEAR })
}
// One column of windows. The fifth floor has round heads.
function column(w, x, n, open, { MIDDLE, NEAR }) {
  for (const f of [1, 2, 3, 4]) {
    const y = w.height - sill[f],
      round = f === 4,
      door = open && f > 1
    w.window({
      x, y: door ? y - 0.75 : y, w: 1.35, h: (round ? 2 : 1.82) + (door ? 0.75 : 0), arch: round, panes: noise(n + f) > 0.5 ? 'cross' : 'two',
      frame: frame(n * 1.7 + f), sill: door ? null : edge, seed: n * 5 + f,
    })
    if (door) balcony(w, x, y - 0.75, 2.5, 0.85, MIDDLE, NEAR)
  }
}
// A slab on two brackets with an iron rail that swells a little at its foot.
function balcony(w, x, y, s, out, MIDDLE, NEAR) {
  w.box({ x, y: y - 0.16, w: s, h: 0.16, d: out, tone: edge, faces: 'flrtb' })
  for (const k of [-1, 1]) {
    const u = x + k * (s / 2 - 0.3)
    w.box({ x: u, y: y - 0.46, w: 0.18, h: 0.3, d: out * 0.62, tone: edge, faces: 'flrb', level: MIDDLE })
    w.box({ x: x + k * (s / 2 - 0.04), y: y + 0.86, w: 0.045, h: 0.045, d: out - 0.04, tone: rail, faces: 'lrt', level: MIDDLE })
    for (const z of [0.1, 0.35, 0.6]) if (z < out - 0.1) w.box({ x: x + k * (s / 2 - 0.04), y, z, w: 0.02, h: 0.86, d: 0.02, tone: rail, faces: 'lr', level: NEAR })
  }
  w.box({ x, y: y + 0.86, z: out - 0.08, w: s - 0.04, h: 0.05, d: 0.05, tone: rail, faces: 'fkt' })
  const n = Math.round(s / 0.15)
  for (let i = 0; i <= n; i++) {
    const u = x + (i / n - 0.5) * (s - 0.1)
    w.quad([[u - 0.011, y, out - 0.02], [u + 0.011, y, out - 0.02], [u + 0.011, y + 0.42, out + 0.05], [u - 0.011, y + 0.42, out + 0.05]], rail, { level: NEAR })
    w.quad([[u - 0.011, y + 0.42, out + 0.05], [u + 0.011, y + 0.42, out + 0.05], [u + 0.011, y + 0.86, out - 0.05], [u - 0.011, y + 0.86, out - 0.05]], rail, { level: NEAR })
  }
}
// Third and fourth floor between two flat pillars, a shelf with teeth, the arched door.
function loggias(w, x, s, top, { MIDDLE, NEAR }) {
  const low = top - belts[0] + 0.2,
    high = top - belts[1] - 0.3
  for (const k of [-1, 1]) w.pier({ x: x + k * (s / 2 + 0.36), w: 0.62, bottom: low, top: high, out: 0.16, tone: tuff, cap: true })
  for (const f of [2, 3]) {
    const y = top - sill[f] - 0.7
    w.hole({ x, y, w: s, h: 2.75, depth: 0.55, tone: edge })
    w.glass(x, y, -0.55, s, 2.75, { goods: 'home', seed: x + f, depth: 13.4 })
    for (const u of [-0.5, -0.17, 0.17, 0.5]) w.sheet(x + u * (s - 0.07), y, -0.52, 0.08, 2.75, 'walnut', MIDDLE)
    for (const v of [0, 1.95, 2.68]) w.sheet(x, y + v, -0.52, s, 0.07, 'walnut', MIDDLE)
    w.box({ x, y: y + 0.88, z: -0.08, w: s, h: 0.05, d: 0.05, tone: rail, faces: 'ftb' })
    const n = Math.round(s / 0.14)
    for (let i = 1; i < n; i++) w.box({ x: x + (i / n - 0.5) * s, y, z: -0.07, w: 0.02, h: 0.88, d: 0.02, tone: rail, faces: 'f', level: NEAR })
  }
  w.box({ x, y: high, w: s + 1.6, h: 0.18, d: 0.32, tone: edge, faces: 'flrtb' })
  for (let i = 0; i < 16; i++) w.box({ x: x + ((i + 0.5) / 16 - 0.5) * (s + 1.3), y: high - 0.12, z: 0.1, w: 0.13, h: 0.12, d: 0.14, tone: edge, faces: 'flrb', level: NEAR })
  const y = top - belts[1] + 0.18
  w.window({ x, y, w: 1.4, h: 2.75, arch: true, panes: 'cross', frame: 'white', sill: null, seed: x })
  w.ring({ x, y: y + 2.05, r: 0.76, t: 0.34, out: 0.09, tone: edge })
  balcony(w, x, y, s + 1.4, 0.95, MIDDLE, NEAR)
}
// Ground floor: shops on some columns, plain windows with bars on the others
function shops(w, from, to) {
  const lower = w.length < 40
  const list = lower
    ? [
        { x: 2.6, w: 3, goods: 'salon', text: 'ՎԱՐՍԱՎԻՐԱՆՈՑ', awning: true },
        { x: 7.2, w: 3, goods: 'salon', awning: true },
        { x: 24.88, w: 4.8, goods: 'menswear', text: 'Պյեր Կարդեն', bg: '#2a2a2c' },
      ]
    : [
        { x: 41.37, w: 4.8, goods: 'sweets', text: 'Մառուշ', bg: '#7d2a2f' },
        { x: 56.8, w: 6, goods: 'menswear', text: 'Bugatti', bg: '#24272c' },
        { x: 66.6, w: 3.6, goods: 'pharmacy', text: 'ԴԵՂԱՏՈՒՆ', bg: '#24614a' },
      ]
  for (const { x, w: s, goods, text, bg, awning } of list) {
    if (x < from || x > to) continue
    const y = w.grade(x)
    if (s > 4) {
      const side = (s - 1.3) / 2
      for (const k of [-1, 1]) w.display({ x: x + k * (s / 2 - side / 2 + 0.03), w: side - 0.06, y: 0.45, h: 2.55, goods, frame: 'graphite', bays: 2 })
      w.door({ x, w: 1.2, h: 2.4, fanlight: 0.5, goods, frame: 'graphite' })
    } else {
      w.display({ x: x - 0.65, w: s - 1.4, y: 0.5, h: 2.45, goods, frame: 'aluminium' })
      w.door({ x: x + s / 2 - 0.65, w: 1.05, h: 2.35, goods, frame: 'aluminium' })
    }
    if (awning) w.awning({ x, y: y + 3.35, w: s, out: 0.9, drop: 0.4, tone: 'wine' })
    if (text) w.sign({ x, y: y + (awning ? 3.42 : 3.12), w: Math.min(s, text.length * 0.34 + 0.9), h: 0.46, text, bg: bg ?? 'graphite', lit: true })
  }
  const free = (x) => list.every((q) => Math.abs(q.x - x) > q.w / 2 + 0.95)
  const head = !lower && from === 0
  for (let i = 0, n = Math.round((to - from) / 3.8); i < n; i++) {
    const x = from + ((i + 0.5) * (to - from)) / n
    if (!free(x) || (head && x < 12.6) || Math.abs(x - 41.4) < 3) continue
    w.window({ x, y: w.grade(x) + 1.35, w: 1.35, h: 1.85, frame: frame(x * 3.7), sill: edge, grille: true, goods: 'office', seed: x })
  }
  if (lower) w.sign({ x: 0.55, y: w.grade(0.5) + 2.5, w: 0.5, h: 0.32, text: '58', style: 'plate' })
}

// The archway: a front, a vault through the whole house and a plain front to the yard.
function archway(_, kit) {
  const side = kit.wall(long, 4),
    top = side.Y + side.height
  const a = side.at(side.length),
    b = kit.wall(short, 3).at(0)
  const back = side.at(side.length, -14.6),
    end = kit.wall(short, 3).at(0, -14.6)
  const front = kit.line([a.x, a.z], [b.x, b.z], 10)
  front.height = top - front.Y
  const h = front.height,
    x = front.length / 2,
    { ALWAYS } = kit.levels
  front.stone(stone)
  for (const y of belts) front.band({ y: h - y, h: 0.2, out: 0.1, tone: edge })
  front.cornice({ h: 0.6, out: 0.75, tone: dark })
  // 4.2 m wide, 6.4 m high above the pavement
  const crown = front.grade(x) + 6.4
  front.hole({ x, y: front.grade(x, -1) - 1.2, w: 4.2, h: crown - front.grade(x, -1) + 1.2, arch: 2.1, depth: 14.5, tone: 0x7b6255 })
  front.ring({ x, y: crown - 2.1, r: 2.12, t: 0.4, out: 0.06, tone: edge })
  front.ring({ x, y: crown - 2.1, r: 2.5, t: 0.12, out: 0.11, tone: edge })
  loggias(front, x, 2.9, h, kit.levels)
  const yard = kit.line([end.x, end.z], [back.x, back.z], 10)
  yard.height = top - yard.Y
  yard.stone(stone)
  yard.hole({ x: yard.length / 2, y: yard.grade(yard.length / 2) - 1.2, w: 4.2, h: crown + front.Y - yard.Y - yard.grade(yard.length / 2) + 1.2, arch: 2.1, depth: 0 })
  yard.windows({ y: [h - sill[2], h - sill[3], h - sill[4]].map((v) => v + front.Y - yard.Y), at: [yard.length / 2], w: 1.35, h: 1.85, frame: 'white', sill: edge })
  // Its roof
  const roof = [[0, h - 0.02, 0], [front.length, h - 0.02, 0], [front.length, h - 0.02, -14.6], [0, h - 0.02, -14.6]]
  front.quad(roof, 0x7d7671, { kind: 'metal', level: ALWAYS })
}
