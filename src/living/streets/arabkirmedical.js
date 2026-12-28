// Arabkir Medical Center, Mamikonyants 30: the front of pink tuff and the garden
// between it and the street.
//
// Seen in photos of 23artashes on Wikimedia Commons (January 2019): Arabkir Medical
// Center 01 and 02. A man stands at the door in the first one, so a metre is about 117
// pixels: windows 1.1 m wide every 2.2 to 2.5 m, the portal 4 m high and 3.2 m wide, a
// belt at 8 m, arched windows above it. The path of the first photo leads from the
// street to the door between two trees with whitened trunks, the white stone figure of
// the second one stands before the right half. How the ends of the front look past the
// edge of the photos is a guess, and so is the figure: only its outline is kept.
import { noise } from '../kit.js'

const house = 3508050
export const takes = [[house, 11]]
// The way from the street to the door, paved, and room for the garden around it.
export const clear = [
  { from: [-5219.6, 304.8], to: [-5221.7, 331], width: 5, pave: true },
  { from: [-5219.6, 306], to: [-5221.4, 329], width: 40, keep: ['lamps'] },
]
export const places = [
  { name: 'medical centre, left half', wall: [house, 11], part: front, half: 0 },
  { name: 'medical centre, right half', wall: [house, 11], part: front, half: 1 },
  { name: 'medical centre, door', wall: [house, 11], part: portal },
  { name: 'medical centre, garden', wall: [house, 11], part: garden },
  { name: 'medical centre, stone figure', spot: [-5208.6, 317.5], look: 5, part: figure },
]
export function build(at, place, kit) {
  place.part(at, kit, place)
}

const tuff = 0xbd9d94 // pink tuff, every block another shade
const shades = [0xa98a87, 0xcdb5a8, 0xb48b80, 0x9b8587, 0xd2bfb0, 0xc09a7f]
const trim = 0xc4aaa0
const basalt = 0x85857f
const red = 0x5b2b2d // window frames
const pipe = 0x8b3339
const course = 0.42
const b = -1.25 // the ground before the front
const n = 17 // columns of windows
const margin = 1
const side = [-1, 1]
const doorway = { w: 1.6, h: 3.05, depth: 0.45, arch: 0.8, tone: basalt }
const column = (w, i) => margin + ((i + 0.5) * (w.length - 2 * margin)) / n

function front(w, kit, { half }) {
  const { MIDDLE, NEAR } = kit.levels,
    L = w.length,
    mid = L / 2,
    [from, to] = half ? [mid, L] : [0, mid],
    top = w.height
  // The door is drawn by the place of the portal, both halves leave its opening free.
  w.hole({ x: mid, y: b + 0.6, ...doorway })
  w.stone({ tone: tuff, course, from, to })
  w.plinth({ tone: basalt, kind: 'ashlar', course: 0.6, top: b + 1.2, out: 0.06, from, to })
  w.cornice({ y: top, h: 0.75, out: 0.6, tone: trim, from, to })
  const pitch = (L - 2 * margin) / n
  for (let i = 0; i < n; i++) {
    const x = column(w, i),
      k = i - (n - 1) / 2,
      joined = Math.abs(k) <= 4.5 // the arches of the middle part run into each other
    if (half ? x < mid - 0.01 : x > mid - 0.01) continue
    const o = { x, w: 1.15, panes: 'cross', frame: red, goods: 'office', depth: 0.24 }
    if (Math.abs(k) > 1.5) w.window({ ...o, y: b + 2.1, h: 2, sill: red, seed: i })
    w.window({ ...o, y: b + 5.35, h: 2.05, sill: red, seed: i + 31 })
    w.window({ ...o, y: b + 8.95, h: 2.75, arch: true, sill: joined ? null : trim, seed: i + 62 })
    if (kit.pen.dry) continue
    // Wedge stones over the flat windows, a round moulding over the arched ones.
    for (const y of [...(Math.abs(k) > 1.5 ? [b + 4.13] : []), b + 7.43])
      for (const v of [-1, 0, 1]) w.quad([[x + v * 0.36 - 0.13, y, 0.02], [x + v * 0.36 + 0.13, y, 0.02], [x + v * 0.52 + 0.17, y + 0.42, 0.02], [x + v * 0.52 - 0.17, y + 0.42, 0.02]], v ? 0xcbb0a4 : 0xd6c2b4, { kind: 'plaster', level: NEAR })
    const spring = b + 8.95 + 2.75 - 0.575
    w.ring({ x, y: spring, r: 0.74, t: 0.17, out: 0.09, tone: trim })
    w.ring({ x, y: spring, r: 0.92, t: joined ? pitch / 2 - 0.92 : 0.08, out: 0.05, tone: trim })
    if (joined) {
      // The arches stand on small blocks between the windows.
      for (const s of side) w.box({ x: x + (s * pitch) / 2, y: spring - 0.28, z: 0, w: 0.34, h: 0.28, d: 0.13, tone: trim, faces: 'flrb', level: MIDDLE })
    }
  }
  if (kit.pen.dry) return
  // A belt under the arches of the middle part, on brackets.
  const [l, r] = [Math.max(from, column(w, 4) - pitch / 2), Math.min(to, column(w, 12) + pitch / 2)]
  w.box({ x: (l + r) / 2, y: b + 8.62, z: 0, w: r - l, h: 0.2, d: 0.2, tone: trim })
  w.box({ x: (l + r) / 2, y: b + 8.4, z: 0, w: r - l, h: 0.22, d: 0.1, tone: trim, faces: 'flrb', level: MIDDLE })
  for (let i = 4; i <= 13; i++) {
    const x = column(w, i) - pitch / 2
    if (x < from || x > to || i % 2) continue
    w.box({ x, y: b + 7.98, z: 0, w: 0.34, h: 0.75, d: 0.16, tone: trim, faces: 'flrb', level: MIDDLE })
  }
  // Single blocks of another colour, as in every wall of mixed tuff.
  for (let i = 0; i < 250; i++) {
    const row = Math.floor(noise(i * 3.7 + half * 91) * 27),
      y = b + 1.26 + row * course,
      gap = Math.floor(noise(i * 9.1 + half * 17) * (n / 2 + 1)) + (half ? 8 : 0),
      wide = 0.42 + noise(i * 5.3) * 0.32,
      x = margin + gap * pitch + (noise(i * 2.9) - 0.5) * (pitch - 1.15 - wide - 0.1)
    if (x - wide / 2 < from + 0.02 || x + wide / 2 > to - 0.02 || y > b + 11.2) continue
    if (Math.abs(x - mid) < 2.4 && y < b + 5.2) continue
    if (y > b + 7.8 && y < b + 8.9 && x > l && x < r) continue
    if (y > b + 10.3 && x > l - 0.4 && x < r + 0.4) continue
    w.sheet(x, y, 0.017, wide, course - 0.025, shades[Math.floor(noise(i * 7.7) * shades.length)], MIDDLE, 'plaster')
  }
  // Dark red rain pipes part the front into three.
  for (const i of half ? [13, n] : [0, 4]) {
    const x = Math.min(L - 0.5, Math.max(0.5, margin + i * pitch)) - (half ? 0 : 0)
    w.pipe({ x, from: b + 0.05, to: top - 0.75, tone: pipe })
  }
}
// The door in a round portal of grey basalt, four low steps before it.
function portal(w, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    x = w.length / 2,
    floor = b + 0.6
  w.hole({ x, y: floor, ...doorway })
  w.solid({ x, z: 1.35, w: 7.2, d: 2.7, h: 0.5, name: 'steps' })
  if (kit.pen.dry) return
  const g = w.grade(x, 2)
  for (let i = 0; i < 4; i++) w.box({ x, y: g - 0.3, z: 0, w: 5.4 + i * 0.5, h: floor - g + 0.3 - i * 0.15, d: 1.5 + i * 0.36, tone: i % 2 ? 0x6f6f6c : 0x7b7b77, kind: 'plaster', faces: 'flrt' })
  // The portal: straight sides and a ring of wedge stones.
  const out = 0.16
  for (const s of side) w.box({ x: x + s * 1.22, y: floor, z: 0, w: 0.86, h: 2.27, d: out, tone: basalt, kind: 'ashlar', course: 0.45, faces: 'flr' })
  const spring = floor + 2.25,
    m = 11
  const p = (i, r) => [x - Math.cos((i * Math.PI) / m) * r, spring + Math.sin((i * Math.PI) / m) * r]
  for (let i = 0; i < m; i++) {
    const [a, c, d, e] = [p(i, 0.79), p(i + 1, 0.79), p(i + 1, 1.65), p(i, 1.65)]
    w.quad([[...a, out], [...c, out], [...d, out], [...e, out]], i % 2 ? 0x82827d : 0x8d8c86, { kind: 'plaster' })
    w.quad([[...e, out], [...d, out], [...d, 0], [...e, 0]], basalt, { level: MIDDLE })
  }
  w.ring({ x, y: spring, r: 0.8, t: 0.14, out: out + 0.05, tone: 0x9a9992 })
  // A dark glass door with brass bars.
  w.glass(x, floor, -0.42, 1.6, 3.05, { goods: 'lobby', depth: 7, near: false })
  for (const y of [0.32, 1.45, 2.25]) w.sheet(x, floor + y, -0.39, 1.6, y > 2 ? 0.2 : 0.07, 0x9a7a45, MIDDLE, 'metal')
  for (const s of side) {
    w.box({ x: x + s * 0.09, y: floor + 0.75, z: -0.38, w: 0.03, h: 0.75, d: 0.06, tone: 0xc9c9c4, kind: 'metal', level: NEAR })
    w.box({ x: x + s * 2.35, y: b + 3.65, z: 0, w: 0.26, h: 0.24, d: 0.3, tone: 0x2b2b2c, faces: 'flrtb', level: MIDDLE })
    w.box({ x: x + s * 2.35, y: floor - 0.02, z: 0.75, w: 0.24, h: 0.62, d: 0.24, tone: 0x8f9291, kind: 'metal', level: NEAR })
  }
  w.box({ x: x + 2.85, y: b + 2.45, z: 0, w: 1.05, h: 0.75, d: 0.05, tone: 0x5d605f, faces: 'flrt', level: MIDDLE })
  w.sign({ x, y: b + 4.88, z: 0, w: 5.2, h: 0.32, text: 'ԱՐԱԲԿԻՐ ԲԺՇԿԱԿԱՆ ՀԱՄԱԼԻՐ', style: 'letters', fg: '#7d5c2c', lit: false })
  w.sign({ x, y: b + 4.56, z: 0, w: 4.4, h: 0.29, text: 'ARABKIR MEDICAL CENTER', style: 'letters', fg: '#7d5c2c', lit: false })
}
// Clipped hedges on both sides of the path, two old trees with whitened trunks.
function garden(w, kit) {
  const { MIDDLE } = kit.levels,
    x = w.length / 2
  for (const s of side) {
    for (const [z, d] of [[6.4, 5], [12.4, 5], [18.4, 5]]) {
      const at = w.spot(x + s * 3.1, z, 90)
      at.hedge({ w: d, d: 0.8, h: 0.75, tone: 0x4c6636 })
    }
    w.hedge({ x: x + s * 7.4, z: 4.1, w: 7.4, d: 0.8, h: 0.75, tone: 0x4c6636 })
    w.tree({ x: x + s * 4.9, z: 6, h: 8, wide: 0.28, grate: false })
    w.tree({ x: x + s * 5.2, z: 15.5, h: 8.5, wide: 0.28, grate: false })
    if (!kit.pen.dry) for (const [u, z] of [[4.9, 6], [5.2, 15.5]]) w.post({ x: x + s * u, z, y: w.grade(x + s * u, z) - 0.05, r: 0.27, top: 0.235, h: 1.15, tone: 0xdedbd0, sides: 9, kind: 'plaster', level: MIDDLE })
    w.bench({ x: x + s * 9.5, z: 8.4, turn: 0, tone: 0x4d4640 })
    w.bin({ x: x + s * 11.2, z: 8.4 })
  }
  for (const [u, z] of [[-16.5, 5], [-13, 12.5], [17.5, 6]]) w.tree({ x: x + u, z, h: 9, kind: 'spruce', solid: true, grate: false })
}
// A pale stone figure: somebody kneels with a bowl, a tall flame rises from it.
function figure(at, kit) {
  const { MIDDLE } = kit.levels,
    stone = 0xd5d0c4
  at.solid({ x: 0, z: 0, w: 1.6, d: 1.4, h: 2.6, name: 'stone figure' })
  for (let i = 0; i < 6; i++) {
    const a = (i * 60 + 30) * (Math.PI / 180)
    at.spot(Math.sin(a) * 2.7, Math.cos(a) * 2.7, 180 - (a * 180) / Math.PI).hedge({ w: 2.5, d: 0.6, h: 0.5, tone: 0x48623a })
  }
  if (kit.pen.dry) return
  const part = (o) => at.post({ tone: stone, kind: 'plaster', sides: 7, ...o })
  part({ x: 0, z: 0, y: -0.1, r: 0.78, top: 0.6, h: 0.75 })
  part({ x: 0.28, z: 0.05, y: 0.6, r: 0.42, top: 0.3, h: 0.5 }) // knees
  part({ x: 0.33, z: 0, y: 1.05, r: 0.3, top: 0.22, h: 0.62 }) // back
  part({ x: 0.26, z: 0.08, y: 1.62, r: 0.13, top: 0.19, h: 0.17, sides: 6 })
  part({ x: 0.26, z: 0.08, y: 1.79, r: 0.19, top: 0.09, h: 0.17, sides: 6 })
  at.limb([0.32, 1.5, 0.12], [-0.3, 1.22, 0.32], 0.1, 0.07, { tone: stone, kind: 'plaster', level: MIDDLE })
  part({ x: -0.3, z: 0.18, y: 1.18, r: 0.12, top: 0.34, h: 0.14 }) // bowl
  part({ x: -0.32, z: 0.02, y: 0.6, r: 0.36, top: 0.28, h: 0.66 })
  // The flame: a few strands that lean and grow thin.
  for (const [dx, dz, h, r] of [[-0.42, 0, 2.85, 0.27], [-0.18, 0.1, 3.25, 0.24], [0.02, -0.08, 3.05, 0.2], [-0.3, -0.12, 2.5, 0.22]]) {
    const foot = [-0.3 + dx * 0.25, 1.28, dz],
      waist = [-0.3 + dx * 0.9, 1.28 + (h - 1.28) * 0.5, dz * 1.6]
    at.limb(foot, waist, r * 0.8, r, { tone: stone, kind: 'plaster', sides: 6 })
    at.limb(waist, [-0.2 + dx * 0.55, h, dz * 0.6], r, 0.04, { tone: stone, kind: 'plaster', sides: 6 })
  }
}
