// Marshal Baghramyan Avenue 43: the old two-storey house below the grey tin roof.
// Followed: "Marshal Baghramyan avenue Yerevan 38.jpg" (23artashes, CC BY-SA 4.0, 2019):
// brown violet tuff, arched windows upstairs under stone hoods, small barred ones below,
// two pointed gables of dark wood on the roof, light rain pipes on the corners.
// Guess: that the photo shows this number (the only house of that length, height and roof
// on this part of the avenue), and the two short sides.
import { noise } from '../kit.js'

const id = '82683509,-12429,-7768'
export const takes = [[id, 1, 2, 3]]
const tuff = 0x85706a,
  edge = 0x685650,
  tones = [0x725e58, 0x99847b, 0x7c675f],
  tin = 0x9ba1a3
export const places = [
  { name: 'the front on the avenue', wall: [id, 2], n: 8, door: 3, gables: [21.6, 27.2], hatch: 11 },
  { name: 'the west side', wall: [id, 3], n: 5 },
  { name: 'the east side', wall: [id, 1], n: 5 },
]

export function build(w, { n, door, gables = [], hatch }, { levels: { MIDDLE, NEAR } }) {
  const H = w.height,
    L = w.length,
    step = (L - 1.6) / n,
    floor = H - 4.3,
    taken = []
  w.stone({ tone: tuff, course: 0.42 })
  w.plinth({ tone: 'basalt', top: Math.min(w.grade(0), w.grade(L)) + 0.75, out: 0.08 })
  w.band({ y: floor - 0.15, h: 0.26, out: 0.12, tone: edge })
  w.cornice({ h: 0.62, out: 0.62, tone: edge })
  // The gutter of tin along the edge of the roof
  w.box({ x: L / 2, y: H - 0.02, z: 0.5, w: L + 1, h: 0.14, d: 0.2, tone: tin, kind: 'metal', faces: 'flrtb' })
  for (let i = 0, k = Math.round(L / 0.62); i < k; i++) w.box({ x: ((i + 0.5) * L) / k, y: H - 0.82, w: 0.28, h: 0.24, d: 0.3, tone: edge, faces: 'flb', level: NEAR })
  // Flat pilasters on the corners
  for (const x of [0.42, L - 0.42]) w.pier({ x, w: 0.84, bottom: 0.75, top: H - 0.6, out: 0.1, tone: 0x7d6862, cap: false })
  for (let i = 0; i < n; i++) {
    const x = 0.8 + (i + 0.5) * step,
      y = w.grade(x),
      frame = noise(i * 3.7 + n) > 0.65 ? 'white' : 0x5a3a2c
    w.window({ x, y: floor + 0.75, w: 1.35, h: 2.35, arch: true, panes: 'cross', frame, sill: edge, seed: i })
    w.ring({ x, y: floor + 0.75 + 2.35 - 0.675, r: 0.82, t: 0.24, out: 0.12, tone: edge })
    for (const k of [-1, 1]) w.box({ x: x + k * 0.98, y: floor + 2.1, w: 0.36, h: 0.18, d: 0.16, tone: edge, faces: 'flrtb', level: MIDDLE })
    taken.push([x - 1.2, x + 1.2, floor + 0.5, floor + 3.6])
    if (i === door) {
      w.door({ x, y: 0.17, w: 1.4, h: 2.3, style: 'wood', surround: edge })
      w.box({ x, y: y + 2.85, w: 2.3, h: 0.14, d: 0.95, tone: 0x6d3f35, kind: 'metal', faces: 'flrtb' })
    } else {
      const h = Math.min(1.75, floor - y - 1.75)
      w.window({ x, y: y + 1.25, w: 1.15, h, frame: 'white', sill: edge, grille: true, goods: 'office', seed: i + 20 })
      // A small stone roof on two brackets
      w.box({ x, y: y + 1.4 + h, w: 1.75, h: 0.16, d: 0.34, tone: edge, faces: 'flrtb', level: MIDDLE })
    }
    taken.push([x - 1.1, x + 1.1, -4, y + 3.4])
    if (noise(i * 5.1 + L) > 0.7) w.aircon({ x: x + step / 2 - 0.2, y: floor + 0.4 })
  }
  for (const x of [0.12, L - 0.12]) w.pipe({ x, from: 0.2, to: H - 0.3, tone: 0xb9bcbb })
  const s = 0.7,
    c = 0.42
  for (let j = 2; j * c < H - 1; j++)
    for (let x = 0.95 + (j % 2) * 0.35, i = 0; x + s < L - 0.9; x += s, i++) {
      const k = (Math.imul(Math.imul(i + 17, 73856093) ^ Math.imul(j + 5 + n, 19349663), 0x5bd1e995) >>> 16) / 65536
      if (k > 0.2 || (j * c < floor + 0.2 && j * c + c > floor - 0.2) || taken.some(([l, r, lo, hi]) => x + s > l && x < r && j * c + c > lo && j * c < hi)) continue
      w.sheet(x + s / 2, j * c, 0.012, s - 0.02, c - 0.02, tones[Math.floor(k * 14.9)], MIDDLE, 'ashlar')
    }
  // Pointed gables: a triangle of dark boards under two slopes of tin that run back into the roof
  for (const x of gables) {
    const y = H + 0.42,
      a = 1.75,
      t = 2.7,
      z = -0.75,
      back = -5.2
    const p = [[x - a, y, z], [x + a, y, z], [x, y + t, z]]
    w.quad([p[0], p[1], p[2], p[2]], 0x4a332b, { kind: 'wood' })
    for (let i = -4; i <= 4; i++) {
      const u = (i / 5) * a
      w.box({ x: x + u, y: y + 0.05, z, w: 0.06, h: t * (1 - Math.abs(i) / 5) - 0.1, d: 0.05, tone: 0x38261f, faces: 'flr', level: NEAR })
    }
    const q = (u, v, d) => [x + u, y + v, d]
    w.quad([q(-a - 0.2, -0.1, z + 0.3), q(0, t + 0.14, z + 0.3), q(0, t + 0.14, back), q(-a - 0.2, -0.1, back)], tin, { kind: 'metal' })
    w.quad([q(0, t + 0.14, z + 0.3), q(a + 0.2, -0.1, z + 0.3), q(a + 0.2, -0.1, back), q(0, t + 0.14, back)], tin, { kind: 'metal' })
    for (const k of [-1, 1]) {
      const strip = [q(k * (a + 0.2), -0.1, z + 0.31), q(0, t + 0.14, z + 0.31), q(0, t - 0.1, z + 0.31), q(k * a, -0.1, z + 0.31)]
      w.quad(k > 0 ? strip : [...strip].reverse(), 0x7b8183, { kind: 'metal' })
    }
  }
  if (hatch) {
    w.box({ x: hatch, y: H + 0.5, z: -2.4, w: 1, h: 1, d: 1.3, tone: tin, kind: 'metal', faces: 'flrt' })
    w.sheet(hatch, H + 0.62, -1.09, 0.72, 0.72, 0x2b2f33)
  }
}
