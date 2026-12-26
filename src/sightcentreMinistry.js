// Government House No. 2 (the ministry) at the corner of Abovyan Street, after
// photos taken across the basin: the bell tower stands beside the long wing and
// looks the same way, with one plain bay between it and the curved arcade. The wing
// has nine blind arches with pairs of slim columns, a gallery of 24 small arches
// under the roof, and an end pavilion that carries an open lantern.
// Metres in the frame of the square, see republicPlan.js.
import { mason, shadow } from './sightcentreMason.js'

const stone = 0xfff1da, light = 0xfff6e6, dark = 0x9c8b73, wood = 0x43362b, night = 0x5c6064, iron = 0x2f2a26
// "teeth" is the colour of the small brackets under a cornice, they are not cut from the picture of the wall.
const pale = { stone, light, dark, teeth: 0xa8906c, capital: 1 }
export const ministry = {
  wing: { from: [-77.2, -77.25], to: [-80.6, -134.5], bays: 9, pavilion: 11.2, height: 15.35 },
  tower: { from: [-71.2, -67.4], to: [-71.5, -77.2], cornice: 27.3 },
  // Between the tower and the wing the map leaves a slit that nobody can use.
  gap: { x: -77.6, z: -78.15, half: 1.15 },
}
// Middle of a bay, from the middle of the wing.
export const wingBay = (width, j) => {
  const { bays, pavilion } = ministry.wing
  return -width / 2 + ((width - pavilion) / bays) * (j + 0.5)
}

// An open row of arches: the wall around them, the thickness of the stone and a
// dark space with windows behind. With "columns" the piers are round shafts.
function row(m, f, xs, { r, sill, spring, top, l, right, z = 0, depth = 0.5, columns = 0, n = 8, glass = true }) {
  const { quad } = m, back = z - depth
  const flat = (p, q, lo, hi) => q - p > 0.01 && quad([[p, lo, z], [q, lo, z], [q, hi, z], [p, hi, z]])
  const gaps = [l, ...xs.flatMap((x) => [x - r, x + r]), right]
  for (let i = 0; i < gaps.length; i += 2) {
    const [p, q] = [gaps[i], gaps[i + 1]], end = i === 0 || i === gaps.length - 2
    flat(p, q, spring, top)
    if (columns && !end) {
      const x = (p + q) / 2, inner = z - 0.2
      m.shaft(x, inner, columns, sill, spring - 0.12, { cap: 0.2, wide: 1.7 })
      m.block(x - columns * 1.9, x + columns * 1.9, spring - 0.12, spring, back, z + 0.02)
      continue
    }
    flat(p, q, sill, spring)
    for (const [x, side] of [[p, -1], [q, 1]])
      if (!(i === 0 && side < 0) && !(i === gaps.length - 2 && side > 0)) {
        const [a, b] = side > 0 ? [back, z] : [z, back]
        quad([[x, sill, a], [x, sill, b], [x, spring, b], [x, spring, a]], m.dark, 1, null, 0.8)
      }
  }
  const from = xs[0] - r, to = xs.at(-1) + r
  quad([[from, sill, z], [to, sill, z], [to, sill, back], [from, sill, back]], m.light)
  for (const x of xs) {
    m.spandrel(x, spring, r, z, top, { n })
    m.ring(x, spring, r, r, back, z, m.dark, { shade: 0.7, n })
    if (glass) f.panel(x, sill, spring, back, 2 * r, wood, 50)
    else quad([[x - r, sill, back], [x + r, sill, back], [x + r, spring, back], [x - r, spring, back]], 0x5d5243, 21)
    m.fan(x, spring, r, back, glass ? night : 0x4a4136, { n })
  }
}
// A window with a round head that lies on the wall, between two raised ledges of stone.
function tall(m, f, x, { r, sill, spring, z = 0, hood = 0 }) {
  f.panel(x, sill, spring, z + 0.03, 2 * r, wood, 50)
  m.fan(x, spring, r, z + 0.03, night, { n: 8 })
  m.ring(x, spring, r, r + 0.1, z + 0.08, z + 0.08, m.light, { n: 8 })
  m.ring(x, spring, r, r, z + 0.02, z + 0.08, shadow, { n: 8 })
  for (const k of [-1, 1]) {
    const [p, q] = [k * r, k * (r + 0.1)].sort((a, b) => a - b)
    m.quad([[x + p, sill, z + 0.08], [x + q, sill, z + 0.08], [x + q, spring, z + 0.08], [x + p, spring, z + 0.08]], m.light)
  }
  if (hood) {
    m.ring(x, spring, r + 0.3, r + 0.3 + hood, z + 0.2, z + 0.2, m.teeth, { kind: 44, n: 10 })
    m.ring(x, spring, r + 0.3, r + 0.3, z, z + 0.2, shadow, { n: 10 })
    m.ring(x, spring, r + 0.3 + hood, r + 0.3 + hood, z, z + 0.2, m.dark, { n: 10 })
    for (const k of [-1, 1]) m.block(x + k * (r + 0.48) - 0.32, x + k * (r + 0.48) + 0.32, spring - 0.16, spring, z, z + 0.24)
  }
}
function balcony(m, x, y, half, z, deep) {
  m.block(x - half, x + half, y - 0.42, y, z, z + deep, m.light)
  m.block(x - half + 0.12, x + half - 0.12, y - 0.6, y - 0.42, z, z + deep * 0.6, m.dark)
  const front = z + deep - 0.05
  const bar = (l, r, lo, hi) => m.quad([[l, lo, front], [r, lo, front], [r, hi, front], [l, hi, front]], iron, 21)
  bar(x - half, x + half, y + 0.66, y + 0.72)
  bar(x - half, x + half, y + 0.3, y + 0.34)
  for (let i = 0; i <= 8; i++) bar(x + (half - 0.02) * (i / 4 - 1) - 0.02, x + (half - 0.02) * (i / 4 - 1) + 0.02, y, y + 0.7)
  for (const k of [-1, 1])
    for (const h of [0.31, 0.68]) m.quad([[x + k * half, y + h, z], [x + k * half, y + h, front], [x + k * half, y + h + 0.05, front], [x + k * half, y + h + 0.05, z]], iron, 21)
}

export function ministryWing(b, sign) {
  const { from, to, bays, pavilion, height } = ministry.wing
  const f = b.edge(from, to), m = mason(f, pale), { quad, block } = m
  const W = f.width, step = (W - pavilion) / bays, l = -W / 2, end = W / 2 - pavilion
  const R = 1.86, spring = 8, deep = -0.55, r = 1.34, low = 2.75
  for (let j = 0; j < bays; j++) {
    const x = wingBay(W, j)
    for (const k of [-1, 1]) {
      const [p, q] = k < 0 ? [x - step / 2, x - R] : [x + R, x + step / 2]
      quad([[p, 0, 0], [q, 0, 0], [q, spring, 0], [p, spring, 0]])
      const [a, c] = k < 0 ? [0, deep] : [deep, 0]
      quad([[x + k * R, 0, a], [x + k * R, 0, c], [x + k * R, spring, c], [x + k * R, spring, a]], dark, 1, null, 0.85)
      // One column of each pair, the other one belongs to the next bay.
      const u = x + k * (step / 2 - 0.42)
      m.shaft(u, 0.02, 0.17, 0.62, spring - 0.14, { sides: 5, cap: 0.5, wide: 2 })
      block(u - 0.36, u + 0.36, spring - 0.14, spring, 0, 0.4)
      // The glazed arch on the pavement stands in the back of the niche.
      const [s, t] = k < 0 ? [x - R, x - r] : [x + r, x + R]
      quad([[s, 0, deep], [t, 0, deep], [t, low, deep], [s, low, deep]])
      const [d, e] = k < 0 ? [deep, deep - 0.3] : [deep - 0.3, deep]
      quad([[x + k * r, 0, d], [x + k * r, 0, e], [x + k * r, low, e], [x + k * r, low, d]], dark, 1, null, 0.8)
      quad([[s, low, deep], [t, low, deep], [t, 4.6, deep], [s, 4.6, deep]])
    }
    m.spandrel(x, low, r, deep, 4.6, { n: 10 })
    m.ring(x, low, r, r + 0.2, deep + 0.05, deep + 0.05, light, { n: 10 })
    m.ring(x, low, r, r, deep - 0.3, deep + 0.05, dark, { n: 10, shade: 0.7 })
    f.panel(x, 0.6, low, deep - 0.3, 2 * r, wood, 55)
    m.fan(x, low, r, deep - 0.3, night)
    quad([[x - R, 4.6, deep], [x + R, 4.6, deep], [x + R, spring, deep], [x - R, spring, deep]])
    m.fan(x, spring, R, deep, stone, { kind: 1, n: 12 })
    m.spandrel(x, spring, R, 0, 10.9, { n: 12 })
    for (const [p, q] of [[x - step / 2, x - R], [x + R, x + step / 2]])
      quad([[p, spring, 0], [q, spring, 0], [q, 10.9, 0], [p, 10.9, 0]])
    m.ring(x, spring, R, R, deep, 0.07, dark, { n: 12, shade: 0.75 })
    m.ring(x, spring, R, R + 0.2, 0.07, 0.07, light, { n: 12 })
    m.ring(x, spring, R + 0.2, R + 0.3, 0.13, 0.13, dark, { n: 12 })
    m.ring(x, spring, R + 0.3, R + 0.3, 0, 0.13, shadow, { n: 12 })
    tall(m, f, x, { r: 0.62, sill: 5.55, spring: spring + 0.2, z: deep })
    balcony(m, x, 5.5, 1.08, deep, 0.72)
  }
  // Eight arches of the gallery for every three bays below.
  const count = (bays * 8) / 3, pitch = (end - l) / count, xs = []
  for (let i = 0; i < count; i++) xs.push(l + pitch * (i + 0.5))
  row(m, f, xs, { r: 0.64, sill: 11.35, spring: 13.05, top: 14.05, l, right: end, depth: 0.6, columns: 0.15 })
  quad([[l, 10.9, 0], [end, 10.9, 0], [end, 11.35, 0], [l, 11.35, 0]])
  block(l, end, 11.29, 11.4, 0, 0.1)
  for (let i = 1; i < count; i++) block(l + pitch * i - 0.1, l + pitch * i + 0.1, 10.9, 11.29, 0, 0.34, light)
  const crown = (p, q, z) => {
    m.run([[p, 0], [q, 0]], 14.05, 14.32, z - 0.05, z + 0.14, m.teeth, 44, 0.6)
    block(p, q, 14.32, 14.48, z - 0.1, z + 0.46)
    block(p, q, 14.48, height, z - 0.6, z + 0.12, stone)
  }
  crown(l, end, 0)
  // The pavilion at the museum end stands a little forward.
  const x = (end + W / 2) / 2, z = 0.3, right = W / 2, G = 1.8
  for (const [p, q] of [[end, x - G], [x + G, right]]) quad([[p, 0, z], [q, 0, z], [q, 8.1, z], [p, 8.1, z]])
  for (const [p, q] of [[end, x - G], [x + G, right]]) quad([[p, 8.1, z], [q, 8.1, z], [q, 11.35, z], [p, 11.35, z]])
  m.spandrel(x, 8.1, G, z, 11.35, { n: 14 })
  m.ring(x, 8.1, G, G, z - 1, z + 0.06, dark, { shade: 0.6 })
  m.ring(x, 8.1, G, G + 0.22, z + 0.06, z + 0.06, light)
  m.ring(x, 8.1, G + 0.22, G + 0.34, z + 0.13, z + 0.13, dark)
  for (const k of [-1, 1]) {
    const [a, c] = k < 0 ? [z, z - 1] : [z - 1, z]
    quad([[x + k * G, 0, a], [x + k * G, 0, c], [x + k * G, 8.1, c], [x + k * G, 8.1, a]], dark, 1, null, 0.7)
    const u = x + k * (G + 0.55)
    block(u - 0.6, u + 0.6, 7.92, 8.1, z, z + 0.3)
    block(u - 0.3, u + 0.3, 7.5, 7.92, z, z + 0.2, dark)
  }
  f.panel(x, 0.6, 3.1, z - 1, 2 * G, wood, 55)
  f.panel(x, 3.1, 8.1, z - 1, 2 * G, wood, 50)
  m.fan(x, 8.1, G, z - 1, night, { n: 14 })
  row(m, f, [-1.5, -0.5, 0.5, 1.5].map((i) => x + i * 1.86), { r: 0.62, sill: 11.35, spring: 13.05, top: 14.05, l: end, right, z, depth: 0.6, columns: 0.15 })
  for (let i = -1; i <= 1; i++) block(x + i * 1.86 - 0.1, x + i * 1.86 + 0.1, 10.9, 11.3, z, z + 0.32, light)
  crown(end, right, z)
  for (const [u, k] of [[end, -1], [right, 1]]) {
    const [a, c] = k < 0 ? [0, z] : [z, 0]
    quad([[u, 0, a], [u, 0, c], [u, height, c], [u, height, a]], stone, 1, null, 0.85)
  }
  // Its lantern: square posts, sky between them, a shallow roof with wide eaves.
  const c = -4, lo = height - 0.05, hi = 17.75
  f.box(0xd2b88f, x, lo + 0.14, c, 7.6, 0.28, 5.6)
  for (const k of [-1, 1]) {
    for (let i = 0; i < 6; i++) f.box(0xd2b88f, x + (i / 2.5 - 1) * 3.4, (lo + hi) / 2, c + k * 2.4, 0.5, hi - lo, 0.5)
    for (const d of [-0.8, 0.8]) f.box(0xd2b88f, x + k * 3.4, (lo + hi) / 2, c + d, 0.5, hi - lo, 0.5)
  }
  f.box(0xc9b08a, x, hi + 0.14, c, 7.8, 0.28, 5.8)
  const eaves = [[-4.9, -3.9], [4.9, -3.9], [4.9, 3.9], [-4.9, 3.9]].map(([u, v]) => [u, v])
  for (let i = 0; i < 4; i++) {
    const [p, q] = [eaves[(i + 1) % 4], eaves[i]]
    const at = ([u, v], y, s = 1) => [x + u * s, y, c + v * s]
    quad([at(p, hi + 0.28), at(q, hi + 0.28), at(q, hi + 0.48), at(p, hi + 0.48)], light)
    quad([at(p, hi + 0.48), at(q, hi + 0.48), at(q, hi + 1.05, 0.42), at(p, hi + 1.05, 0.42)], 0xbab6aa, 21)
  }
  quad([[x - 4.9, hi + 0.28, c - 3.9], [x + 4.9, hi + 0.28, c - 3.9], [x + 4.9, hi + 0.28, c + 3.9], [x - 4.9, hi + 0.28, c + 3.9]], dark, 21)
  quad([[x - 2.06, hi + 1.05, c + 1.64], [x + 2.06, hi + 1.05, c + 1.64], [x + 2.06, hi + 1.05, c - 1.64], [x - 2.06, hi + 1.05, c - 1.64]], 0xbab6aa, 21)
  // The dining room behind the middle arches.
  if (sign) f.sign(sign, wingBay(W, 5), 4.45, deep + 0.09, 2.9, 0.42)
}

// The wing of Government House towards the museum is its sister: eleven tall arched
// windows between pairs of columns that carry lamps, three arches of the gallery
// over each of them, and a plain end. After a photo taken across the fountains.
export const government = { from: [88.3, -132.5], to: [81.4, -77.6], bays: 11, plain: 8.8, height: 15.2 }
export function governmentWing(b, bulb) {
  const { from, to, bays, plain, height } = government
  const f = b.edge(from, to), m = mason(f, { stone: 0xffffff, light: 0xf0dccf, dark: 0x9c8074, teeth: 0x9a7566, wall: 0, capital: 1 }), { quad, block } = m
  const W = f.width, l = -W / 2, start = l + plain, step = (W - plain) / bays
  const flat = (p, q, lo, hi) => quad([[p, lo, 0], [q, lo, 0], [q, hi, 0], [p, hi, 0]])
  flat(l, W / 2, 0, 10.9)
  flat(l, start, 10.9, 14.15)
  const xs = []
  for (let j = 0; j < bays; j++) {
    const x = start + step * (j + 0.5)
    for (const i of [-1, 0, 1]) xs.push(x + (i * step) / 3)
    // Two rings of stone around the window, the outer one stands forward.
    m.ring(x, 7.9, 0.92, 1.16, 0.1, 0.1, m.light, { n: 12 })
    m.ring(x, 7.9, 1.16, 1.36, 0.2, 0.2, m.stone, { n: 12 })
    m.ring(x, 7.9, 1.16, 1.16, 0.1, 0.2, m.dark, { n: 12 })
    m.ring(x, 7.9, 1.36, 1.36, 0, 0.2, m.dark, { n: 12 })
    for (const k of [-1, 1]) {
      const [p, q] = [x + k * 0.92, x + k * 1.16].sort((s, t) => s - t)
      quad([[p, 5.4, 0.1], [q, 5.4, 0.1], [q, 7.9, 0.1], [p, 7.9, 0.1]], m.light)
      block(x + k * 1.27 - 0.17, x + k * 1.27 + 0.17, 7.72, 7.9, 0, 0.24)
      const u = x + k * (step / 2 - 0.32)
      m.shaft(u, 0.05, 0.16, 0.95, 6.5, { sides: 5, cap: 0.42, wide: 1.9 })
      block(u - 0.3, u + 0.3, 6.5, 6.64, 0, 0.42)
      block(u - 0.27, u + 0.27, 0, 0.95, 0, 0.32, m.dark)
      if (bulb) f.box(bulb, u, 6.84, 0.24, 0.24, 0.32, 0.24)
    }
    f.panel(x, 5.4, 7.9, 0.03, 1.84, wood, 50)
    m.fan(x, 7.9, 0.92, 0.03, night, { n: 12 })
    for (const a of [0.8, 1.571, 2.342]) {
      const c = Math.cos(a), s = Math.sin(a), t = 0.03, y = 7.9
      quad([[x - s * t, y + c * t, 0.05], [x + s * t, y - c * t, 0.05], [x + 0.9 * c + s * t, y + 0.9 * s - c * t, 0.05], [x + 0.9 * c - s * t, y + 0.9 * s + c * t, 0.05]], 0x6b513f, 21)
    }
    block(x - 1.25, x + 1.25, 5.18, 5.4, 0, 0.34)
    // Below: a door in every third bay, windows with a flat head in the others.
    const door = j % 3 === 1
    f.panel(x, door ? 0.02 : 1.05, 3.3, 0.03, 1.7, wood, door ? 55 : 50)
    block(x - 1.02, x + 1.02, 3.3, 3.56, 0, 0.14)
  }
  row(m, f, xs, { r: 0.48, sill: 10.9, spring: 13.3, top: 14.15, l: start, right: W / 2, depth: 0.45, columns: 0.11 })
  block(start, W / 2, 10.74, 10.92, 0, 0.12)
  tall(m, f, l + plain / 2, { r: 0.5, sill: 6, spring: 7.6 })
  tall(m, f, l + plain / 2, { r: 0.5, sill: 11.2, spring: 13 })
  m.run([[l, 0], [W / 2, 0]], 14.15, 14.42, 0, 0.14, m.teeth, 44, 0.6)
  block(l, W / 2, 14.42, 14.6, -0.1, 0.5)
  block(l, W / 2, 14.6, height + 0.1, -0.6, 0.16, m.stone)
}

export function ministryTower(b) {
  const { from, to, cornice } = ministry.tower
  const front = b.edge(from, to), half = front.width / 2
  const centre = front.shift(0, -half)
  const wide = half + 0.02
  for (let k = 0; k < 4; k++) {
    const f = centre.shift(0, 0, (k * Math.PI) / 2).shift(0, wide), m = mason(f, pale), { quad, block } = m
    const flat = (p, q, lo, hi, tint) => quad([[p, lo, 0], [q, lo, 0], [q, hi, 0], [p, hi, 0]], tint)
    if (k === 0) {
      // The gate: a round arch over a deep dark hall with glass doors.
      const r = 2.16, spring = 3.7
      for (const [p, q] of [[-wide, -r], [r, wide]]) {
        flat(p, q, 0, 2.8, 0xc9bda9)
        flat(p, q, 2.8, spring)
        flat(p, q, spring, 7.5)
      }
      m.spandrel(0, spring, r, 0, 7.5)
      m.ring(0, spring, r, r, -2.4, 0.06, dark, { shade: 0.6 })
      m.ring(0, spring, r, r + 0.24, 0.06, 0.06, light)
      m.ring(0, spring, r + 0.24, r + 0.36, 0.12, 0.12, dark)
      for (const s of [-1, 1]) {
        const [a, c] = s < 0 ? [0, -2.4] : [-2.4, 0]
        quad([[s * r, 0, a], [s * r, 0, c], [s * r, spring, c], [s * r, spring, a]], dark, 1, null, 0.6)
      }
      f.panel(0, 0, spring, -2.4, 2 * r, wood, 55)
      m.fan(0, spring, r, -2.4, night, { n: 14 })
      flat(-wide, wide, 7.5, 18.9)
      tall(m, f, 0, { r: 0.68, sill: 8.7, spring: 14.7, hood: 0.3 })
      block(-1, 1, 8.42, 8.66, 0, 0.34)
      block(-0.85, 0.85, 8.1, 8.42, 0, 0.2, dark)
      // Two small stones that stand out, and a slit, as on the photo.
      for (const [x, y, w, h] of [[2.95, 13.2, 0.42, 0.2], [2.95, 10, 0.2, 1.3]])
        quad([[x - w / 2, y, 0.03], [x + w / 2, y, 0.03], [x + w / 2, y + h, 0.03], [x - w / 2, y + h, 0.03]], shadow, 21)
    } else {
      flat(-wide, wide, k === 2 ? 16.8 : 0, 18.9)
      tall(m, f, 0, { r: 0.5, sill: 16.2 - 0.9, spring: 16.9 })
    }
    row(m, f, [-0.74, 0.74], { r: 0.47, sill: 18.9, spring: 21, top: 22.5, l: -wide, right: wide, depth: 0.35, columns: 0.13 })
    for (const s of [-1, 1]) {
      m.ring(s * 0.74, 21, 0.47, 0.68, 0.06, 0.06, light, { n: 8 })
      m.ring(s * 0.74, 21, 0.68, 0.68, 0, 0.06, dark, { n: 8 })
      block(s * 1.42 - 0.22, s * 1.42 + 0.22, 20.82, 21, 0, 0.14)
    }
    flat(-wide, wide, 22.5, 22.9)
    row(m, f, [-2, -1, 0, 1, 2].map((i) => i * 1.56), { r: 0.56, sill: 22.9, spring: 25.75, top: cornice, l: -wide, right: wide, depth: 0.75, glass: false })
    for (let i = -2; i <= 2; i++) {
      const x = i * 1.56
      m.ring(x, 25.75, 0.56, 0.68, 0.04, 0.04, light, { n: 8 })
      quad([[x - 0.56, 23.62, -0.1], [x + 0.56, 23.62, -0.1], [x + 0.56, 23.68, -0.1], [x - 0.56, 23.68, -0.1]], iron, 21)
      block(x - 0.09, x + 0.09, 22.52, 22.72, 0, 0.16, dark)
    }
    // Toothed band, six heavy brackets and a parapet of posts with iron rails.
    m.run([[-wide, 0], [wide, 0]], cornice - 0.36, cornice - 0.08, 0, 0.1, m.teeth, 44, 0.45)
    block(-wide - 0.36, wide + 0.36, cornice - 0.08, cornice + 0.2, -0.1, 0.36)
    for (let i = 0; i < 6; i++) {
      const x = (i / 2.5 - 1) * (wide - 0.62)
      block(x - 0.15, x + 0.15, cornice - 0.62, cornice - 0.08, 0, 0.3, dark)
      block(x - 0.18, x + 0.18, cornice + 0.2, cornice + 1.05, -0.08, 0.3)
    }
    for (const s of [-1, 1]) block(s * wide - 0.5, s * wide + 0.5, cornice + 0.2, cornice + 1.05, -0.4, 0.32)
    for (const y of [0.52, 0.94]) quad([[-wide, cornice + y, 0.12], [wide, cornice + y, 0.12], [wide, cornice + y + 0.05, 0.12], [-wide, cornice + y + 0.05, 0.12]], iron, 21)
    // The small house on the roof.
    const hut = f.shift(0, 3.05 - wide), top = mason(hut, pale)
    top.quad([[-3.05, cornice + 0.1, 0], [3.05, cornice + 0.1, 0], [3.05, cornice + 2.75, 0], [-3.05, cornice + 2.75, 0]])
    top.run([[-3.05, 0], [3.05, 0]], cornice + 2.5, cornice + 2.75, 0, 0.1, top.teeth, 44, 0.45)
    top.block(-3.2, 3.2, cornice + 2.75, cornice + 2.95, -0.1, 0.16)
    top.quad([[-0.3, cornice + 1.5, 0.03], [0.3, cornice + 1.5, 0.03], [0.3, cornice + 2.1, 0.03], [-0.3, cornice + 2.1, 0.03]], night, 21)
  }
  centre.box(0x847a6b, 0, cornice + 0.1, 0, 2 * wide, 0.12, 2 * wide)
  centre.box(0x847a6b, 0, cornice + 2.85, 0, 6.1, 0.12, 6.1)
  // The lower house behind the tower.
  const rear = 24.8 - 2 * half, behind = front.shift(0, -2 * half - rear / 2)
  for (const s of [-1, 1]) {
    const f = behind.shift(0, 0, (s * Math.PI) / 2).shift(0, half - 0.1)
    f.panel(0, 0, 17, 0, rear)
    f.cornice(rear, 16.8, 0.5, light)
  }
  const back = behind.shift(0, 0, Math.PI).shift(0, rear / 2)
  back.panel(0, 0, 17, 0, 2 * half - 0.2)
  for (const x of [-3.2, 0, 3.2]) for (const y of [5.2, 9.1, 13]) back.panel(x, y, y + 2.1, 0.03, 1.4, 0x6b4630, 49)
  behind.box(0x756455, 0, 16.9, 0, 2 * half - 0.3, 0.3, rear)
}

// The plain bay left of the tower: three openings above each other.
export function ministryCorner(f, h) {
  const m = mason(f, pale), { quad, block } = m, w = f.width, x = -1.5
  const flat = (p, q, lo, hi) => quad([[p, lo, 0], [q, lo, 0], [q, hi, 0], [p, hi, 0]])
  const lo = 16.1, hi = 19.8, r = 0.95
  flat(-w / 2, w / 2, 0, lo)
  flat(-w / 2, x - r, lo, hi)
  flat(x + r, w / 2, lo, hi)
  flat(-w / 2, w / 2, hi, h)
  quad([[x - r, lo, 0], [x + r, lo, 0], [x + r, lo, -1.4], [x - r, lo, -1.4]], light)
  quad([[x - r, hi, -1.4], [x + r, hi, -1.4], [x + r, hi, 0], [x - r, hi, 0]], shadow)
  for (const k of [-1, 1]) {
    const [a, c] = k < 0 ? [0, -1.4] : [-1.4, 0]
    quad([[x + k * r, lo, a], [x + k * r, lo, c], [x + k * r, hi, c], [x + k * r, hi, a]], dark, 1, null, 0.8)
    block(x + k * (r + 0.32) - 0.42, x + k * (r + 0.32) + 0.42, hi - 0.2, hi, 0, 0.18)
    block(x + k * 1.62 - 0.22, x + k * 1.62 + 0.22, 11.3, 11.75, 0, 0.12, dark)
  }
  f.panel(x, lo, hi, -1.4, 2 * r, wood, 50)
  tall(m, f, x, { r: 0.44, sill: 13.35, spring: 14.4 })
  tall(m, f, x, { r: 0.58, sill: 7.1, spring: 9.4 })
  block(x - 0.95, x + 0.95, 6.1, 6.75, 0, 0.5)
  block(x - 0.8, x + 0.8, 5.7, 6.1, 0, 0.3, dark)
  f.cornice(w + 0.13, h, 0.87, 0xe2cfae)
}
