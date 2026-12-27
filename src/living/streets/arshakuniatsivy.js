// Arshakuniats Avenue: the house under the ivy, number 9/5, and the footbridge south of it.
// Followed: "Arshakunyats Avenue Yerevan 03" and "05" for the house, "01" and "02" for the
// bridge (all 23artashes, CC BY-SA 4.0, 20 May 2019). 04 shows the petrol station across the
// road and so where the house stands.
// Ten blind arches on carved capitals over pink violet tuff, a plain bay at the south end,
// ivy up the piers and over the arches, plants for sale along the foot.
// Guess: the exact spot of the bridge (between the car workshop and the food hall, where the
// map has a crossing), its stairs, and all of the ground floor behind the plants.
import { noise } from '../kit.js'

const id = '173300298,-7340,19851'
export const takes = [[id, 0, 5]]
const tuff = 0x8f7973,
  pale = 0x9f8b84,
  edge = 0x7a6660,
  first = 2.7,
  step = 5.34
const arches = Array.from({ length: 10 }, (_, i) => first + (i + 0.5) * step)
export const places = [
  { name: 'the arches, north half', wall: [id, 5], from: 0, to: first + 5 * step, arches: arches.slice(0, 5), ivy: [0, 1, 2, 3, 4, 5] },
  { name: 'the arches, south half', wall: [id, 5], from: first + 5 * step, to: 61.09, arches: arches.slice(5), ivy: [6, 7, 8, 9, 10], plain: 58.7 },
  { name: 'the south end', wall: [id, 0], build: end },
  { name: 'the footbridge', spot: [-6769.1, 4997.4], look: 25, build: bridge },
]

function skin(w, from, to, { NEAR }) {
  const H = w.height
  w.stone({ tone: tuff, course: 0.4, from, to })
  w.plinth({ tone: 'basalt', top: Math.min(w.grade(from), w.grade(to)) + 0.7, out: 0.06, from, to })
  w.cornice({ h: 0.5, out: 0.7, tone: edge, from, to })
  w.band({ y: H - 1.15, h: 0.5, out: 0.1, tone: edge, carved: 'braid', from, to })
  for (let i = 0, n = Math.round((to - from) / 0.8); i < n; i++) w.box({ x: from + ((i + 0.5) * (to - from)) / n, y: H - 0.66, w: 0.3, h: 0.18, d: 0.42, tone: edge, faces: 'flb', level: NEAR })
  // Tuff of many tones, laid block by block
  const s = 0.72,
    c = 0.4
  for (let j = 3; j * c < H - 1.6; j++)
    for (let x = from + (j % 2) * 0.36, i = 0; x + s <= to; x += s, i++) {
      const k = (Math.imul(Math.imul(i + 91, 73856093) ^ Math.imul(j + 7 + Math.round(from), 19349663), 0x5bd1e995) >>> 16) / 65536
      if (k > 0.2 || w.holes.some((q) => x + s > q.l - 0.05 && x < q.r + 0.05 && j * c + c > q.lo - 0.1 && j * c < q.hi + 0.05)) continue
      w.sheet(x + s / 2, j * c, 0.012, s - 0.02, c - 0.02, k < 0.1 ? 0x725c57 : 0xaa9a90, 1, 'ashlar')
    }
}

export function build(w, place, kit) {
  if (place.build) return place.build(w, kit)
  const { MIDDLE, NEAR } = kit.levels,
    H = w.height,
    spring = H - 3.55,
    { from, to } = place
  const win = (x, y, s, h, o) => w.window({ x, y, w: s, h, sill: edge, seed: Math.round(x * 7 + y), frame: noise(x * 3 + y) > 0.2 ? 'white' : 'walnut', ...o })
  for (const x of place.arches) {
    win(x, spring - 1.75, 1.35, 2.35, { arch: true, panes: 'cross' })
    for (const k of [-0.95, 0.95]) if (noise(x + k * 5) > 0.14) win(x + k, H - 7.65, 1.25, 1.6)
    for (const k of [-1.1, 1.1]) win(x + k, w.grade(x) + 0.85, 1.2, 1.3, { grille: k > 0, goods: 'office' })
    // Two rings, one before the other
    w.ring({ x, y: spring, r: 1.78, t: 0.26, out: 0.1, tone: edge })
    w.ring({ x, y: spring, r: 2.04, t: 0.24, out: 0.2, tone: pale })
    for (let i = 0; i < 12; i++) {
      // The outer edge of the ring, seen from below
      const a = (Math.PI * i) / 12,
        b = (Math.PI * (i + 1)) / 12,
        p = (t, r, z) => [x - Math.cos(t) * r, spring + Math.sin(t) * r, z]
      w.quad([p(a, 2.04, 0), p(b, 2.04, 0), p(b, 2.04, 0.2), p(a, 2.04, 0.2)], edge, { kind: 'plaster', level: MIDDLE, shade: 0.75 })
    }
    if (noise(x * 1.7) > 0.45) w.aircon({ x: x + 0.05, y: H - 7.45 })
  }
  for (const i of place.ivy) {
    // Capitals between the arches
    const x = first + i * step
    w.box({ x, y: spring - 0.42, w: 1.15, h: 0.42, d: 0.26, tone: pale, faces: 'flrtb' })
    w.box({ x, y: spring - 0.6, w: 0.7, h: 0.18, d: 0.18, tone: edge, faces: 'flrb', level: MIDDLE })
    for (const k of [-1, 1]) w.disc({ x: x + k * 0.36, y: spring - 0.21, z: 0.27, r: 0.15, tone: edge, upright: true, sides: 8, level: NEAR })
  }
  w.band({ y: H - 5.86, h: 0.14, out: 0.07, tone: edge, from, to })
  if (place.plain) {
    win(place.plain, spring - 1.35, 1.3, 1.8)
    win(place.plain, H - 7.65, 1.3, 1.6)
    w.door({ x: place.plain, y: 0.17, w: 1.4, h: 2.3, style: 'iron', surround: edge })
  } else w.door({ x: 1.3, y: 0.17, w: 1.1, h: 2.2, style: 'iron', surround: edge })
  skin(w, from, to, kit.levels)
  for (const i of place.ivy) if (i !== 9) climb(w, first + i * step, spring, i, kit.levels)
  // The plant sellers: a low green strip, pots and small trees along the foot of the wall
  for (const x of place.arches) {
    const g = [0x4f7036, 0x3f6233, 0x5d7c3a]
    for (let k = -2; k <= 2; k++) {
      const u = x + k * 0.95 + noise(x + k) * 0.3,
        h = 0.7 + noise(u * 2.3) * 1.3
      if (Math.abs(u - 1.3) < 1.2 || Math.abs(u - 58.7) < 1.2) continue
      w.bush({ x: u, z: 1.15, r: 0.34, h, tone: g[(k + 2) % 3], solid: false })
      w.post({ x: u, y: w.grade(u, 1.15) - 0.05, z: 1.15, r: 0.18, top: 0.24, h: 0.3, tone: k % 2 ? 0x6f5143 : 0x4a4d4a, sides: 7, level: MIDDLE })
    }
    w.solid({ x, z: 1.15, w: 4.4, d: 0.6, h: 0.9, name: 'plants' })
  }
}

// Ivy from the ground up a pier, spreading where the arches begin
const greens = [0x4a5f36, 0x55693c, 0x43572f, 0x5f7343]
function climb(w, x, spring, n, { MIDDLE, NEAR }) {
  const r = (k) => noise(n * 17.3 + k * 3.7),
    top = spring + [0.7, 2.2, -0.3, 1.4][(n * 3 + 1) % 4] + r(1) * 0.5,
    foot = w.grade(Math.max(0, Math.min(w.length, x))) + 0.2,
    rows = 15,
    dy = (top - foot) / rows
  // Half widths to the left and right for each height
  const half = (j, s) => {
    const y = foot + j * dy,
      t = (y - foot) / (spring - foot)
    let v = 0.35 + 1 * noise(n * 5.1 + s * 9.7 + j * 1.31) + (t > 0.72 ? 0.3 : 0) + (t > 0.35 && t < 0.55 ? 0.45 : 0)
    if (j === rows) v *= 0.35
    if (j === rows - 1) v *= 0.7
    return Math.min(v, 2)
  }
  const inside = (u) => Math.max(0.05, Math.min(w.length - 0.05, u))
  for (let j = 0; j < rows; j++) {
    const y = foot + j * dy,
      [a, b, c, d] = [inside(x - half(j, 0)), inside(x + half(j, 1)), inside(x + half(j + 1, 1)), inside(x - half(j + 1, 0))],
      z = 0.24 + 0.12 * r(j + 5),
      v = 0.24 + 0.12 * r(j + 6),
      green = greens[Math.floor(r(j + 30) * 4)]
    // The middle bulges, the edges lie on the wall.
    const m = inside(x + (r(j) - 0.5) * 0.5),
      q = inside(x + (r(j + 1) - 0.5) * 0.5)
    w.leaves([[a, y, 0.06], [m, y, z], [q, y + dy, v], [d, y + dy, 0.06]], green, 'dense', 0, [[a, y], [m, y], [q, y + dy], [d, y + dy]])
    w.leaves([[m, y, z], [b, y, 0.06], [c, y + dy, 0.06], [q, y + dy, v]], green, 'dense', 0, [[m, y], [b, y], [c, y + dy], [q, y + dy]])
    for (const [u, s] of [[a, -1], [b, 1]]) {
      const g = 0.45 + 0.3 * r(j * 2 + s)
      w.leaves([[u - g, y - 0.25, 0.1], [u + g, y - 0.25, 0.16], [u + g, y + 2 * g - 0.25, 0.2], [u - g, y + 2 * g - 0.25, 0.1]], green, 'twigs', MIDDLE)
    }
    if (j % 2) w.leaves([[m - 0.6, y - 0.2, z + 0.02], [m + 0.6, y - 0.2, z + 0.1], [m + 0.6, y + 0.9, z + 0.16], [m - 0.6, y + 0.9, z + 0.04]], greens[(j + n) % 4], 'twigs', NEAR)
  }
  // A few shoots that wander off over the arch
  for (let k = 0; k < 4; k++) {
    const s = k % 2 ? 1 : -1,
      t = 0.35 + 0.22 * k + 0.1 * r(k + 40),
      cx = x + (s * step) / 2,
      u = inside(cx - s * Math.cos(t) * 2.2),
      y = spring + Math.sin(t) * 2.2,
      g = 0.6
    w.leaves([[u - g, y - g, 0.24], [u + g, y - g, 0.28], [u + g, y + g, 0.24], [u - g, y + g, 0.22]], greens[k], 'twigs', MIDDLE)
  }
}

// The end wall: plain windows in two rows, the cornice runs round
function end(w, kit) {
  const H = w.height
  for (const [i, x] of [2.4, 6.4, 9.6, 13.6].entries()) {
    w.window({ x, y: H - 5, w: 1.3, h: 1.9, sill: edge, seed: i })
    w.window({ x, y: H - 7.75, w: 1.3, h: 1.8, sill: edge, seed: i + 5 })
    if (i % 2) w.window({ x, y: w.grade(x) + 0.9, w: 1.3, h: 1.3, sill: edge, seed: i + 9, grille: true, goods: 'office' })
  }
  w.pipe({ x: 11.6, from: w.grade(11.6), to: H - 0.8, tone: 0x77706b })
  skin(w, 0, w.length, kit.levels)
}

// ---- The footbridge ----
// x runs across the avenue, z towards the south. Nobody can climb it yet.
function bridge(w, { levels: { MIDDLE, NEAR } }) {
  const l = -19,
    r = 17.8,
    m = (l + r) / 2,
    s = r - l,
    wide = 2.3,
    grey = 0x98938a,
    dark = 0x7d7971,
    iron = 0x8b8e8d,
    y = Math.max(w.grade(-18), w.grade(0), w.grade(16)) + 5.5
  // Deck: slab, edge beams and a thinner strip under it
  w.box({ x: m, y: y - 0.22, z: -wide / 2, w: s, h: 0.22, d: wide, tone: grey, kind: 'plaster', faces: 'flrktb' })
  for (const z of [-0.75, 0.45]) w.box({ x: m, y: y - 0.72, z, w: s - 0.6, h: 0.5, d: 0.3, tone: dark, kind: 'plaster', faces: 'fkb' })
  // Piers on both pavements and between the carriageways
  for (const [x, a] of [[-17.9, 1.1], [0, 0.9], [15.9, 1]]) {
    const g = w.grade(x) - 0.4
    w.box({ x, y: g, z: -0.45, w: a, h: y - 1.35 - g, d: 0.9, tone: grey, kind: 'plaster', faces: 'flrk' })
    w.box({ x, y: y - 1.35, z: -1.05, w: a + 0.2, h: 0.63, d: 2.1, tone: grey, kind: 'plaster', faces: 'flrkb' })
    if (x) w.solid({ x, z: 0, w: a, d: 0.9, h: 5, name: 'bridge pier' })
  }
  // Railing, and above it the light frame that carries small lamps
  for (const k of [-1, 1]) {
    const z = k * (wide / 2 - 0.06)
    for (const v of [0.14, 1.05, 2.15]) w.box({ x: m, y: y + v, z: z - 0.025, w: s, h: 0.05, d: 0.05, tone: iron, faces: v > 2 ? 'fkb' : 'fkt', level: v === 0.14 ? MIDDLE : 0 })
    for (let i = 0, n = 17; i <= n; i++) {
      const x = l + 0.05 + (i * (s - 0.1)) / n
      w.box({ x, y, z: z - 0.03, w: 0.06, h: 2.2, d: 0.06, tone: iron, faces: 'flrk', level: MIDDLE })
      if (i % 2) continue
      w.box({ x, y: y + 2.2, z: z - 0.02, w: 0.04, h: 0.3, d: 0.04, tone: iron, faces: 'flrk', level: MIDDLE })
      w.box({ x: x + 0.12, y: y + 2.46, z: z - 0.08, w: 0.32, h: 0.12, d: 0.16, tone: 0x3d4040, faces: 'flrktb', level: MIDDLE })
    }
    for (let i = 0, n = Math.round(s / 0.2); i <= n; i++) w.box({ x: l + (i * s) / n, y: y + 0.14, z: z - 0.01, w: 0.025, h: 0.92, d: 0.02, tone: iron, faces: 'fk', level: NEAR })
  }
  // Two boards for posters: one with a picture on both sides, one empty with its frame
  const board = (x, bw, bh, z, front, back) => {
    w.box({ x, y: y - 0.2, z: z - 0.18, w: bw, h: bh, d: 0.36, tone: 0x2e3032, kind: 'metal', faces: 'flrktb' })
    if (front) w.words([[x - bw / 2 + 0.12, y - 0.08, z + 0.2], [x + bw / 2 - 0.12, y - 0.08, z + 0.2], [x + bw / 2 - 0.12, y + bh - 0.32, z + 0.2], [x - bw / 2 + 0.12, y + bh - 0.32, z + 0.2]], { text: front, bg: 'wine', fg: '#f6ead2', font: 'poster', w: bw - 0.24, h: bh - 0.24, lit: true })
    if (back) w.words([[x + bw / 2 - 0.12, y - 0.08, z - 0.2], [x - bw / 2 + 0.12, y - 0.08, z - 0.2], [x - bw / 2 + 0.12, y + bh - 0.32, z - 0.2], [x + bw / 2 - 0.12, y + bh - 0.32, z - 0.2]], { text: back, bg: '#23405a', fg: '#f6ead2', font: 'poster', w: bw - 0.24, h: bh - 0.24, lit: true })
  }
  board(7.2, 7.2, 4.2, wide / 2 + 0.22, 'ԵՐԵՎԱՆ')
  board(-8.6, 7.2, 4.2, -wide / 2 - 0.22, null, 'ԲԱՐԵՎ')
  board(-10.2, 5, 3.1, wide / 2 + 0.22)
  for (let i = -2; i <= 2; i++) w.box({ x: -10.2 + i * 1.1, y: y - 0.15, z: wide / 2 + 0.4, w: 0.06, h: 3, d: 0.05, tone: 0x595d5f, faces: 'flr', level: MIDDLE })
  // Stairs along the pavement towards the north
  for (const x of [-18.1, 16.95]) {
    const start = -wide / 2,
      long = 9.6,
      g = w.grade(x, start - long),
      rise = y - g,
      a = 1.5
    const p = (u, v, d = 0) => [x + u * (a / 2), y - rise * v - d, start - long * v]
    w.quad([p(-1, 0, 0.3), p(-1, 1, 0.3), p(1, 1, 0.3), p(1, 0, 0.3)].reverse(), dark, { kind: 'plaster' })
    w.quad([p(1, 0), p(1, 1), p(-1, 1), p(-1, 0)], grey, { kind: 'plaster' })
    for (const k of [-1, 1]) {
      const side = [p(k, 0, 0.42), p(k, 1, 0.42), p(k, 1), p(k, 0)]
      w.quad(k < 0 ? side.reverse() : side, dark, { kind: 'plaster' })
      w.quad(k < 0 ? side : [...side].reverse(), dark, { kind: 'plaster' })
      for (const v of [-0.95, -0.12]) {
        const bar = [p(k * 0.97, 0, v), p(k * 0.97, 1, v), p(k * 0.97, 1, v - 0.06), p(k * 0.97, 0, v - 0.06)]
        w.quad(bar, iron)
        w.quad([...bar].reverse(), iron)
      }
      for (let i = 0; i <= 24; i++) {
        const q = p(k * 0.97, i / 24)
        w.box({ x: q[0], y: q[1] + 0.05, z: q[2] - 0.015, w: 0.025, h: 0.95, d: 0.03, tone: iron, faces: 'lr', level: i % 6 ? NEAR : MIDDLE })
      }
    }
    for (let i = 0, n = 32; i < n; i++) w.box({ x, y: y - (rise * (i + 1)) / n, z: start - (long * (i + 1)) / n, w: a - 0.1, h: rise / n + 0.02, d: long / n, tone: grey, kind: 'plaster', faces: 'fkt', level: NEAR })
    w.solid({ x, z: start - long * 0.62, w: a, d: long * 0.7, h: 3, name: 'bridge stairs' })
  }
}
