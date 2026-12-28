// Two churches of the eastern hills that the map knows only as outlines.
//
// Holy Mother of God in Kanaker, 1695: a long hall without a dome, red and dark
// tuff in bands, a chequered gable over three arches, a small bell tower on the
// ridge. After the photos of Soghomon Matevosyan (CC BY-SA 4.0, 2016) on
// Wikimedia Commons, only looked at.
//
// Holy Mother of God in Nork: a cross with a round drum over the crossing. The
// plan is the outline of the map, no free photo was found, so heights and
// windows are a guess in the manner of the small new churches of the city.
import { frame } from './sites.js'

const { PI, hypot, atan2, sin, cos, floor, max, min, sqrt } = Math
const pair = [-1, 1]
const chance = (n) => {
  const v = sin(n * 91.73 + 4.1) * 43758.5453
  return v - floor(v)
}

export const kanakerId = 168103746
export const norkChurchId = 220951442
// Origin in the middle of the west front, z looks out of the door.
export const kanaker = frame(-4311.4, -921.45, 1.4364)
export const norkChurch = frame(-3788.45, 2798.2, PI / 2 + 0.057)
export const eastChurches = [
  { id: kanakerId, hy: 'Քանաքեռի Սուրբ Աստվածածին եկեղեցի', site: kanaker, draw: kanakerChurch },
  { id: norkChurchId, hy: 'Նորքի Սուրբ Աստվածածին եկեղեցի', site: norkChurch, draw: norkCross },
]

const red = 0xb8745c,
  rose = 0xc4886c,
  rust = 0xa7634c,
  dark = 0x685a55,
  ash = 0x7d6f69,
  slab = 0xa58a74,
  pale = 0xa3948a,
  wood = 0xa8703a

// A pointed gable: every quad has two corners on the ridge line.
function gable(f, w, y, rise, tint) {
  f.quad([[-w / 2, y, 0], [w / 2, y, 0], [0, y + rise, 0], [0, y + rise, 0]], 32, tint)
}
// Stones of another colour in the courses of a wall, a little in front of it.
function stones(f, w, lo, hi, seed, share, tints, free = () => false) {
  const row = 0.43,
    rows = floor((hi - lo) / row)
  for (let j = 0; j < rows; j++) {
    let x = -w / 2 + 0.05
    for (let k = 0; x < w / 2 - 0.5; k++) {
      const n = seed + j * 57 + k,
        long = min(0.5 + chance(n) * 0.75, w / 2 - 0.05 - x)
      const y = lo + j * row
      if (chance(n + 0.5) < share && !free(x + long / 2, y + row / 2)) f.panel(x + long / 2, y + 0.012, y + row - 0.012, 0.022, long, tints[floor(chance(n + 0.7) * tints.length)], 32)
      x += long
    }
  }
}
// Narrow light with a round head in a splayed frame.
function light(f, x, lo, hi, w, z = 0.03) {
  const r = w / 2,
    n = 6
  f.panel(x, lo - 0.1, hi, z, w + 0.24, pale, 32)
  f.panel(x, lo, hi, z + 0.02, w, 0x2b2a2c, 21)
  const p = (a, d, out) => [x + cos(a) * d, hi + sin(a) * d, out]
  for (let k = 0; k < n; k++) {
    const a = (k * PI) / n,
      b = ((k + 1) * PI) / n
    f.quad([p(a, r + 0.12, z), p(b, r + 0.12, z), p(b, 0, z), p(a, 0, z)], 32, pale)
    f.quad([p(a, r, z + 0.02), p(b, r, z + 0.02), p(b, 0, z + 0.02), p(a, 0, z + 0.02)], 21, 0x2b2a2c)
  }
}
// A round arch that stands out from the wall: face, underside and back filling.
function ring(f, x, spring, r, w, z, deep, tint, n = 14, kind = 32) {
  const p = (k, d, out) => [x + d * cos((k * PI) / n), spring + d * sin((k * PI) / n), out]
  for (let k = 0; k < n; k++) {
    f.quad([p(k, r, z), p(k, r + w, z), p(k + 1, r + w, z), p(k + 1, r, z)], kind, tint, null, k % 2 ? 0.94 : 1)
    f.quad([p(k, r, z - deep), p(k, r, z), p(k + 1, r, z), p(k + 1, r, z - deep)], 21, tint, null, 0.62)
    f.quad([p(k, r + w, z), p(k, r + w, z - deep), p(k + 1, r + w, z - deep), p(k + 1, r + w, z)], 21, tint, null, 0.9)
  }
}
// Two carved leaves of light wood in a stone frame under a round tympanum.
function door(f, x, y, w, h, z) {
  f.panel(x, y, y + h, z, w + 0.36, rose, 32)
  f.panel(x, y + h, y + h + 0.24, z + 0.02, w + 0.62, pale, 32)
  for (const s of pair) {
    f.panel(x + (s * w) / 4, y + 0.02, y + h - 0.02, z + 0.04, w / 2 - 0.025, wood, 43)
    for (const [a, b] of [[0.08, 0.3], [0.36, 0.62], [0.68, 0.92]]) f.panel(x + (s * w) / 4, y + a * h, y + b * h, z + 0.062, w / 2 - 0.24, 0x8d5a2c, 21)
  }
}
// Open lantern on the ridge: thin columns, a ring and a folded pyramid.
function belfry(f, y, r, h, rise, tint, cap, n = 6) {
  const side = 2 * r * sin(PI / n),
    R = r * cos(PI / n)
  for (let i = 0; i < n; i++) {
    const e = f.shift(R * sin((i * 2 * PI) / n), R * cos((i * 2 * PI) / n), (-i * 2 * PI) / n)
    e.panel(0, y - 1.3, y + 0.28, 0.1, side + 0.12, tint, 32)
    e.panel(0, y + h - 0.42, y + h, 0.06, side + 0.08, tint, 32)
    e.panel(0, y + h, y + h + 0.16, 0.16, side + 0.2, cap, 32)
    e.quad([[-side / 2 - 0.1, y + h + 0.16, 0.18], [side / 2 + 0.1, y + h + 0.16, 0.18], [0, y + h + rise, -R], [0, y + h + rise, -R]], 32, cap, null, i % 2 ? 0.92 : 1)
    e.box(tint, -side / 2, y + 0.28 + (h - 0.7) / 2, 0, 0.21, h - 0.7, 0.21)
    ring(e, 0, y + h - 0.86, side * 0.34, 0.12, 0.05, 0.16, tint, 6)
  }
}
// Two slopes of stone slabs with a low edge along the eaves.
function slopes(f, w, d, y, rise, tint, over = 0.28) {
  const e = w / 2 + over,
    low = y - (rise * over) / (w / 2)
  for (const s of pair) {
    const pts = [[s * e, low, 0.2], [s * e, low, -d - 0.2], [0, y + rise, -d - 0.2], [0, y + rise, 0.2]]
    f.quad(s > 0 ? pts : [pts[1], pts[0], pts[3], pts[2]], 34, tint)
    f.shift((s * w) / 2, -d / 2, (-s * PI) / 2).box(ash, 0, y - 0.1, 0.12, d + 0.3, 0.2, 0.3)
  }
}
// How far the wall has to go down so that it nowhere floats.
const footOf = (level, w, d) => min(-0.4, ...[-1, 0, 1].flatMap((s) => [0, 0.5, 1].map((t) => level((s * w) / 2, -t * d)))) - 0.5

export function kanakerChurch(f, outline, level, { cross }) {
  const W = 14.96,
    D = 24.62,
    H = 8.7,
    rise = 3.5,
    foot = footOf(level, W, D)
  // Bands of the long walls: the lowest courses are mixed, then dark and red in turn.
  const banded = (g, w, seed) => {
    g.panel(0, foot, H, 0, w, red, 32)
    g.panel(0, foot, 0.45, 0.16, w + 0.1, ash, 32)
    for (let j = 0; j < 7; j++) g.panel(0, 1.75 + j * 0.86, 2.18 + j * 0.86, 0.02, w, j % 3 === 1 ? 0x73625b : dark, 32)
    stones(g, w, 0.46, 1.74, seed, 0.42, [dark, rust, ash, rose])
    stones(g, w, 7.36, H - 0.1, seed + 900, 0.34, [dark, rust, ash, rose, rose])
    g.panel(0, H - 0.34, H, 0.05, w, pale, 32)
  }
  const south = f.shift(W / 2, -D / 2, -PI / 2),
    north = f.shift(-W / 2, -D / 2, PI / 2),
    east = f.shift(0, -D, PI)
  banded(south, D, 11)
  banded(north, D, 41)
  // From the south the west end is on the left. Three lights, a cross round the middle one.
  for (const g of [south, north]) {
    const s = g === south ? 1 : -1
    for (const x of [-6.4, 0.2, 6.2]) light(g, s * x, 5.5, 6.7, 0.36, 0.045)
  }
  south.panel(0.2, 7.05, 8.1, 0.06, 0.16, pale, 21)
  south.panel(0.2, 7.5, 7.68, 0.061, 0.74, pale, 21)
  for (const s of pair) south.panel(0.2 + s * 0.42, 5.75, 6.5, 0.05, 0.13, pale, 21)
  // Side door in a flat arch, three steps before it.
  const sill = max(0.3, min(1.1, level(W / 2 + 1, -D / 2) + 0.35))
  south.panel(0.2, foot, sill + 1.9, 0.18, 2.5, rust, 32)
  ring(south, 0.2, sill + 1.9, 0.98, 0.27, 0.18, 0.18, rose)
  half(south, 0.2, sill + 1.9, 0.98, 0.1, rust)
  door(south, 0.2, sill, 1.34, 1.95, 0.2)
  for (let j = 0; j < 3; j++) south.box(ash, 0.2, sill - 0.12 - j * 0.24, 0.62 + j * 0.34, 3.4 + j * 0.8, 0.24, 1 + j * 0.62)
  // East and west walls with their gables.
  for (const g of [f, east]) {
    g.panel(0, foot, H, 0, W, red, 32)
    g.panel(0, foot, 0.4, 0.16, W + 0.1, ash, 32)
    gable(g, W, H, rise, red)
    for (const s of pair) g.box(pale, (s * W) / 4, H + rise / 2 + 0.05, 0.1, hypot(W / 2, rise) + 0.4, 0.24, 0.34, -s * atan2(rise, W / 2))
  }
  stones(east, W, 0.45, H, 77, 0.2, [dark, rust, ash, rose])
  light(east, 0, 5, 6.5, 0.45)
  const under = (x, y) => pair.some(() => hypot(x, max(0, y - 3.3)) < 2.4 || hypot(x - 4.75, max(0, y - 3.3)) < 2.4 || hypot(x + 4.75, max(0, y - 3.3)) < 2.4)
  stones(f, W, 0.45, 7.2, 123, 0.3, [dark, rust, ash, rose], under)
  // The chequered field of the gable, stones standing on their corners.
  const q = 0.33
  for (let j = 0; j < 7; j++)
    for (let k = -14; k <= 14; k++) {
      const x = k * q * 2,
        y = 7.85 + j * q * 2
      if (Math.abs(x) + q > (W / 2) * (1 - max(0, y + q - H) / rise) - 0.35) continue
      if (Math.abs(x) < 0.62 && y > 8.2 && y < 10.5) continue
      f.quad([[x, y - q, 0.024], [x + q, y, 0.024], [x, y + q, 0.024], [x - q, y, 0.024]], 21, (k + j) % 5 ? dark : ash)
    }
  light(f, 0, 8.7, 9.9, 0.42, 0.045)
  for (const s of pair) light(f, s * 4.9, 6.35, 7.3, 0.32, 0.045)
  // Three arches on half columns. The middle one frames the carved portal.
  const spring = 3.3
  for (const x of [-4.75, 0, 4.75]) {
    ring(f, x, spring, 1.86, 0.42, 0.56, 0.56, x ? ash : pale, 18)
    if (x) {
      f.panel(x, foot, 2.5, 0.05, 2.1, rust, 32)
      ring(f, x, 2.5, 0.78, 0.27, 0.08, 0.08, rose, 10)
      half(f, x, 2.5, 0.78, 0.055, 0x4e4340)
      f.panel(x, 0.5, 2.5, 0.075, 1.56, 0x5a4c47, 32)
      // A cross stone in each niche.
      f.panel(x, 0.6, 2.75, 0.1, 0.86, 0x7a625a, 21)
      f.panel(x, 1.05, 2.5, 0.115, 0.12, 0xa08c80, 21)
      f.panel(x, 1.85, 1.99, 0.116, 0.52, 0xa08c80, 21)
    } else {
      f.panel(x, foot, spring, 0.05, 3.7, rust, 32)
      half(f, x, spring, 1.86, 0.05, rust)
      const bands = [[1.62, 0.2, rose], [1.4, 0.18, pale], [1.2, 0.16, rose]]
      for (const [j, [r, w, tint]] of bands.entries()) {
        ring(f, x, spring - 0.15, r, w, 0.2 - j * 0.04, 0.1, tint, 16, 21)
        for (const s of pair) f.panel(x + s * (r + w / 2), 0.4, spring - 0.15, 0.2 - j * 0.04, w, tint, 21)
      }
      f.panel(x, 2.95, 3.12, 0.09, 2.3, pale, 21)
      f.panel(x, 3.35, 4.05, 0.09, 0.56, 0x96837a, 21)
      door(f, x, 0.42, 1.64, 2.1, 0.1)
    }
  }
  for (const x of [-7.05, -2.37, 2.37, 7.05]) {
    f.box(ash, x, (spring - 0.3 + foot) / 2, 0.27, 0.66, spring - 0.3 - foot, 0.54)
    f.box(pale, x, spring - 0.42, 0.3, 0.92, 0.34, 0.66)
    f.box(ash, x, spring - 0.12, 0.3, 0.8, 0.28, 0.6)
    f.box(ash, x, 0.3, 0.31, 0.86, 0.5, 0.68)
  }
  for (let j = 0; j < 2; j++) f.box(ash, 0, 0.26 - j * 0.2, 1 + j * 0.42, 3 + j * 1.2, 0.22, 1.1 + j * 0.84)
  slopes(f, W, D, H, rise, slab)
  belfry(f.shift(0, -10.4), H + rise + 0.45, 1.02, 2.35, 1.75, red, rust)
  cross(f.shift(0, -10.4), H + rise + 4.4, 1.25)
  // The small eastern hood, only a bump on the ridge.
  f.box(rust, 0, H + rise + 0.15, -19.8, 0.7, 0.75, 0.7)
}
// Filled half circle of an arch.
function half(f, x, spring, r, z, tint, n = 12) {
  const p = (k) => [x + r * cos((k * PI) / n), spring + r * sin((k * PI) / n), z]
  for (let k = 0; k < n; k += 2) f.quad([p(k), p(k + 1), p(k + 2), [x, spring, z]], 32, tint)
}

export function norkCross(f, outline, level, { cross }) {
  const tuff = 0xcf9f80,
    band = 0xb27c62,
    roof = 0x9a6f5c,
    A = 10.7, // width of the nave
    B = 7.2, // width of the arms to the sides
    D = 22,
    S = 14.8,
    mid = -9.1, // the crossing, behind the wall with the door
    H = 7.2,
    rise = 2.9,
    foot = footOf(level, S, D)
  const door0 = f
  f = f.shift(0.3, -1.4)
  const arm = (g, w, d, up) => {
    for (const s of pair) {
      const side = g.shift((s * w) / 2, -d / 2, (-s * PI) / 2)
      side.panel(0, foot, H, 0, d, tuff, 32)
      side.panel(0, foot, 0.7, 0.1, d + 0.1, dark, 38)
      side.panel(0, H - 0.5, H, 0.07, d + 0.1, band, 32)
    }
    for (const e of [g, g.shift(0, -d, PI)]) {
      e.panel(0, foot, H, 0, w, tuff, 32)
      e.panel(0, foot, 0.7, 0.1, w + 0.12, dark, 38)
      gable(e, w, H, up, tuff)
      for (const s of pair) e.box(band, (s * w) / 4, H + up / 2 + 0.06, 0.1, hypot(w / 2, up) + 0.4, 0.26, 0.4, -s * atan2(up, w / 2))
      light(e, 0, 4.6, 6.2, 0.62, 0.04)
      half(e, 0, H + 0.75, 0.34, 0.05, band)
    }
    slopes(g, w, d, H, up, roof, 0.3)
  }
  arm(f, A, D, rise)
  arm(f.shift(S / 2, mid, -PI / 2), B, S, rise * 0.8)
  // Drum of twelve sides with a tall folded cap over the crossing.
  const n = 12,
    r = 3.25,
    side = 2 * r * Math.tan(PI / n),
    y = H + rise - 0.7,
    h = 4.2,
    cap = 4.3
  const c = f.shift(0, mid)
  for (let i = 0; i < n; i++) {
    const e = c.shift(r * sin((i * 2 * PI) / n), r * cos((i * 2 * PI) / n), (-i * 2 * PI) / n)
    e.panel(0, y - 1.6, y + h, 0, side + 0.02, tuff, 32)
    e.panel(0, y + h - 0.45, y + h, 0.08, side + 0.08, band, 32)
    e.box(band, -side / 2, y + h / 2, 0.02, 0.2, h, 0.2)
    if (i % 3 === 0) light(e, 0, y + 1.1, y + 2.6, 0.5, 0.05)
    else ring(e, 0, y + 2.6, 0.42, 0.13, 0.06, 0.05, band, 8, 21)
    e.quad([[-side / 2 - 0.09, y + h, 0.28], [side / 2 + 0.09, y + h, 0.28], [0, y + h + cap, -r], [0, y + h + cap, -r]], 32, roof, null, i % 2 ? 0.9 : 1)
  }
  cross(c, y + h + cap, 1.5)
  // A porch as wide as the map draws it, door with a round tympanum, two steps.
  const p = door0,
    w = 5.2,
    top = 4.5
  for (const s of pair) p.shift((s * w) / 2, -0.75, (-s * PI) / 2).panel(0, foot, top, 0, 1.5, tuff, 32)
  p.panel(0, foot, top, 0, w, tuff, 32)
  p.panel(0, foot, 0.6, 0.08, w + 0.1, dark, 38)
  gable(p, w, top, 1.35, tuff)
  slopes(p, w, 1.5, top, 1.35, roof, 0.22)
  p.panel(0, 0.45, 2.9, 0.06, 2.9, band, 32)
  ring(p, 0, 2.9, 1.1, 0.35, 0.12, 0.12, band)
  half(p, 0, 2.9, 1.1, 0.08, rose)
  door(p, 0, 0.45, 1.7, 2.35, 0.09)
  for (let j = 0; j < 2; j++) p.box(ash, 0, 0.3 - j * 0.2, 0.7 + j * 0.4, 3.4 + j * 0.9, 0.22, 1.2 + j * 0.8)
}
