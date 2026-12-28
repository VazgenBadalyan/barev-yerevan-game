// The head of Kievyan bridge and the archways of Kievyan Street. After a photo on
// Commons, "Yerevan, Kiev Bridge, Kiev Street, Armenia.jpg" by Vyacheslav Argenberg,
// 2013 (CC BY 4.0): beside number 1 and at the end of number 2 stands a tall house of
// brown rose stone each, three windows wide, a belt under the two top floors, and on the
// roof an open lantern on eight pillars. Together they are the gate to the street.
// The map has only the northern tower. The southern one stands on the end of number 2.
// The archways: the map has gaps in numbers 1, 4, 5, 15 and 26, five to six metres wide.
// In the photos (Commons, Armineaghayan) the houses of this street run on over them.
// "Plaques in Kievyan 5, Yerevan.jpg" shows the archway of 5 with its number.
// Guess: which windows have balconies, the shops, the look of the archways except 5.
import { noise } from '../kit.js'

const north = 463809131,
  south = 117953313
export const takes = [
  [north, 0, 1],
  [south, 0],
]
// No bench in front of the pharmacy door.
export const clear = [{ from: [-8608.6, 2123.7], to: [-8606.6, 2122.2], width: 3.2, keep: ['trees', 'lamps'] }]
const rose = { tone: 0xa98f82, edge: 0x86716a }
const rail = 0x2f2b29
export const places = [
  { name: 'the northern tower, side of the bridge', wall: [north, 0], xs: [2.5, 6.8, 11.1], open: [6.8], ground: [2.5, 11.1], lantern: true },
  { name: 'the northern tower, side of the street', wall: [north, 1], xs: [2.4, 6.1, 9.7, 13.4, 17], open: [9.7], ground: [], shops: true },
  { name: 'the southern tower', wall: [south, 0], add: 11.7, xs: [2.5, 6.8, 11.1], open: [6.8], ground: [11.1], lantern: true, low: 13.62 },
  ...[
    ['1', ['117953300,-26067,-8991', 1], ['117953300,-25142,-9496', 3], 0x9e8276, [-8525.4, 2058.9], 323],
    ['4', ['223145472,-24912,-9034', 1], ['223145472,-25315,-8714', 2], 0xb49983, [-8506.2, 2084.2], 142],
    ['5', ['15868958,-24432,-10238', 1], ['15868958,-23888,-10454', 3], 0xa6887f, [-8426.9, 1983.9], 322],
    ['15', ['117953311,-20042,-13460', 0], ['117953311,-19960,-13522', 0], 0xb3947d, [-7998.4, 1649.4], 322],
    ['26', ['117953297,-19656,-13104', 2], ['117953297,-19748,-13032', 2], 0xaa8d79, [-7977.4, 1678.9], 142],
  ].map(([number, left, right, tone, spot, look]) => ({ name: 'the archway of ' + number, spot, look, number, left, right, tone })),
]

export function build(w, place, kit) {
  if (place.number) return archway(place, kit)
  tower(w, place, kit)
}

function tower(w, { xs, open, ground, shops, lantern, add = 0, low = w.length }, kit) {
  const { tone, edge } = rose,
    { MIDDLE, NEAR } = kit.levels,
    roof = w.height, // of the house below
    top = roof + add,
    stone = { tone, course: 0.4 }
  w.stone({ ...stone, to: low, top })
  if (low < w.length) {
    w.stone({ ...stone, from: low })
    w.cornice({ y: roof, h: 0.6, out: 0.7, tone: edge, from: low })
    for (const f of [1, 2, 3, 4]) w.window({ x: (low + w.length) / 2, y: 1.25 + f * 3.42, w: 1.3, h: 1.8, frame: 'white', sill: edge, seed: f })
  }
  w.plinth({ tone: 'basalt', top: Math.min(w.grade(0), w.grade(w.length)) + 0.7, out: 0.06 })
  // Two floors above the belt, the others below
  const belt = top - 8.6,
    sills = [top - 3.3, top - 6.9]
  for (let y = belt - 3.3; y > Math.max(w.grade(0), w.grade(low)) + 4.4; y -= 3.6) sills.push(y)
  for (const y of [belt, sills.at(-1) - 1.15]) w.band({ y, h: 0.26, out: 0.16, tone: edge, to: low })
  w.cornice({ y: top, h: 0.66, out: 0.8, tone: edge, teeth: !!lantern, to: low })
  for (const [f, y] of sills.entries())
    for (const x of xs) {
      const seed = Math.round(x * 7 + f * 31),
        out = open.includes(x) && f > 1 && f < 5
      w.window({ x, y: out ? y - 0.75 : y, w: 1.3, h: out ? 2.6 : 1.85, frame: noise(seed) > 0.25 ? 'white' : 'walnut', panes: noise(seed + 2) > 0.5 ? 'cross' : 'two', sill: out ? null : edge, seed })
      if (out) balcony(w, x, y - 0.75, 2.6, edge, kit.levels)
      else if (noise(seed * 3.7) > 0.86) w.aircon({ x: x + 1.5, y: y + 0.4 })
    }
  for (const x of ground) w.window({ x, y: w.grade(x) + 1.5, w: 1.3, h: 1.8, frame: 'white', sill: edge, grille: true, goods: 'office', seed: x })
  if (shops) {
    w.display({ x: 2.4, w: 3.4, y: 0.5, h: 2.4, goods: 'pharmacy', frame: 'graphite', bays: 2 })
    w.sign({ x: 2.92, y: w.grade(2.9) + 3.2, w: 1.6, h: 0.6, text: '5+', bg: '#24614a', lit: true })
    w.door({ x: 5.2, w: 1.1, h: 2.4, goods: 'pharmacy', frame: 'graphite', fanlight: 0.5 })
    w.door({ x: 9.7, y: 0.17, w: 1.3, h: 2.3, style: 'wood', surround: edge })
    w.display({ x: 14.4, w: 3.6, y: 0.5, h: 2.4, goods: 'cafe', frame: 'walnut', bays: 2 })
    w.sign({ x: 14.4, y: w.grade(14.4) + 3.2, w: 3, h: 0.5, text: 'ՍՐՃԱՐԱՆ', bg: '#4a3022', lit: true })
    w.door({ x: 17.4, w: 1.1, h: 2.4, goods: 'cafe', frame: 'walnut', fanlight: 0.5 })
  }
  if (!lantern) return
  // What the map does not have of the southern tower: its other three sides
  const deep = 14.6,
    m = low / 2
  if (add) {
    const at = (x, z) => ((p) => [p.x, p.z])(w.at(x, z))
    const sides = [
      [at(0, -deep), at(0, 0)],
      [at(low, 0), at(low, -deep)],
      [at(low, -deep), at(0, -deep)],
    ]
    for (const [i, [a, b]] of sides.entries()) {
      const p = kit.line(a, b, 1),
        y = w.Y - p.Y
      p.height = top + y
      p.stone({ ...stone, bottom: roof + y - 0.35 })
      p.cornice({ y: top + y, h: 0.66, out: 0.8, tone: edge })
      p.band({ y: belt + y, h: 0.26, out: 0.16, tone: edge })
      for (const s of [top - 3.3, top - 6.9]) for (const k of [0.17, 0.5, 0.83]) p.window({ x: k * p.length, y: s + y, w: 1.3, h: 1.85, frame: 'white', sill: edge, seed: k * 9 + s + i })
    }
    w.quad([[0, top - 0.02, 0], [low, top - 0.02, 0], [low, top - 0.02, -deep], [0, top - 0.02, -deep]], 0x7d7671, { kind: 'metal' })
  }
  // The lantern
  const o = { x: m, z: add ? -deep / 2 : -9.7, kind: 'plaster' },
    y = top
  w.post({ ...o, y, r: 2.75, h: 1.5, tone, sides: 8 })
  w.disc({ ...o, y: y + 1.5, r: 2.75, tone: edge })
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * Math.PI) / 4,
      p = { x: o.x + Math.sin(a) * 2.3, z: o.z + Math.cos(a) * 2.3 }
    w.post({ ...p, y: y + 1.5, r: 0.36, h: 3.1, tone, sides: 6, kind: 'plaster' })
    w.post({ ...p, y: y + 4.35, r: 0.36, top: 0.5, h: 0.25, tone: edge, sides: 6, level: MIDDLE })
  }
  w.post({ ...o, y: y + 4.6, r: 2.7, h: 1.05, tone, sides: 8 })
  w.post({ ...o, y: y + 5.65, r: 2.7, top: 3.2, h: 0.3, tone: edge, sides: 8 })
  w.post({ ...o, y: y + 5.95, r: 3.2, h: 0.22, tone: edge, sides: 8 })
  w.disc({ ...o, y: y + 6.17, r: 3.2, tone: 0x7d7671 })
  // The ceiling under the ring, seen from the street
  const ring = Array.from({ length: 8 }, (_, i) => [o.x + Math.sin((i * Math.PI) / 4) * 2.7, y + 4.6, o.z + Math.cos((i * Math.PI) / 4) * 2.7])
  for (let i = 0; i < 6; i += 2) w.quad([ring[0], ring[(i + 3) % 8], ring[i + 2], ring[i + 1]], edge, { kind: 'plaster' })
  for (const x of [0.5, low - 0.5]) w.box({ x, y, z: -1, w: 0.8, h: 0.9, d: 0.8, tone, faces: 'flrkt', level: NEAR })
}

function balcony(w, x, y, s, edge, { MIDDLE, NEAR }) {
  w.box({ x, y: y - 0.15, w: s, h: 0.15, d: 0.95, tone: edge, faces: 'flrtb' })
  for (const k of [-1, 1]) {
    w.box({ x: x + k * (s / 2 - 0.28), y: y - 0.45, w: 0.18, h: 0.3, d: 0.6, tone: edge, faces: 'flrb', level: MIDDLE })
    w.box({ x: x + k * (s / 2 - 0.03), y: y + 0.9, w: 0.045, h: 0.045, d: 0.92, tone: rail, faces: 'lrt', level: MIDDLE })
  }
  w.box({ x, y: y + 0.9, z: 0.88, w: s, h: 0.05, d: 0.05, tone: rail, faces: 'fkt' })
  for (let i = 0, n = Math.round(s / 0.19); i <= n; i++) w.box({ x: x + (i / n - 0.5) * (s - 0.05), y, z: 0.9, w: 0.02, h: 0.9, d: 0.02, tone: rail, faces: 'fk', level: NEAR })
}

// The house runs on over the way into the yard.
function archway({ number, left, right, tone }, kit) {
  const a = kit.wall(...left),
    b = kit.wall(...right),
    deep = 15.1,
    p = a.at(a.length),
    q = b.at(0),
    front = kit.line([p.x, p.z], [q.x, q.z], 10),
    edge = [16, 8, 0].reduce((n, s) => n | (Math.round(((tone >> s) & 255) * 0.78) << s), 0),
    stone = { tone, course: 0.4 }
  front.height = Math.max(a.Y + a.height, b.Y + b.height) - front.Y
  const x = front.length / 2,
    top = front.height,
    wide = Math.min(3.4, front.length - 1.6),
    low = front.grade(x, -1) - 1.2,
    crown = front.grade(x) + 4.1,
    seed = Number(number)
  front.stone(stone)
  front.hole({ x, w: wide, arch: wide / 2, y: low, h: crown - low, depth: deep - 0.1, tone: 0xb8a37c })
  front.ring({ x, y: crown - wide / 2, r: wide / 2 + 0.01, t: 0.4, out: 0.05, tone: edge })
  front.band({ y: crown + 0.75, h: 0.22, out: 0.12, tone: edge })
  front.cornice({ h: 0.6, out: 0.7, tone: edge })
  const rows = 3,
    step = (top - crown - 1.9) / rows
  for (let f = 0; f < rows; f++)
    for (const k of [-1, 1]) front.window({ x: x + k * 1.25, y: crown + 1.75 + f * step, w: 1.2, h: Math.min(2, step - 1), arch: f === rows - 1, frame: noise(seed + f * 3 + k) > 0.3 ? 'white' : 'walnut', sill: edge, seed: seed + f * 5 + k })
  front.sign({ x: x + wide / 2 + 0.5, y: front.grade(x) + 2.3, w: 0.5, h: 0.32, text: number, style: 'plate' })
  const c = b.at(0, -deep),
    d = a.at(a.length, -deep),
    yard = kit.line([c.x, c.z], [d.x, d.z], 10)
  yard.height = front.Y + top - yard.Y
  yard.stone(stone)
  const m = yard.length / 2,
    foot = yard.grade(m) - 1.2
  yard.hole({ x: m, w: wide, arch: wide / 2, y: foot, h: crown + front.Y - yard.Y - foot, depth: 0 })
  yard.windows({ y: [1, 2].map((f) => crown + 1.75 + f * step + front.Y - yard.Y), at: [m], w: 1.3, h: 1.6, frame: 'white', sill: edge })
  front.quad([[0, top - 0.02, 0], [front.length, top - 0.02, 0], [front.length, top - 0.02, -deep], [0, top - 0.02, -deep]], 0x7d7671, { kind: 'metal' })
}
