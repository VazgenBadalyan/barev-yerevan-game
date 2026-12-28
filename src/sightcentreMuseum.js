// The front of the History Museum on Republic Square, measured from photos taken
// from the edge of the basin. Four narrow arches on each side, then a middle part
// that stands a metre forward: one great portal of four orders between two
// smaller ones, an eye above each of these, and a carved band that climbs to a low
// gable. Behind the arches lies a deep, dark walk with doors.
// All sizes in metres, x from the middle of the front, y from the square.
import { mason, shadow } from './sightcentreMason.js'

const PI = Math.PI
export const museum = {
  floor: 1.18, // eight steps lead up to it
  impost: 9.15,
  cornice: 17.6,
  bay: 5.17,
  half: 36.33,
  middle: 14.55,
  wing: 1.22, // how far the two planes stand before the line of the wall
  front: 2.15,
  // Middle of each opening, half its width, and the outside of its rings.
  arches: [
    { x: 0, r: 3.2, out: 5.75, orders: 4 },
    ...[-1, 1].flatMap((k) => [
      { x: k * 9.87, r: 1.25, out: 2.75, orders: 3 },
      ...[0, 1, 2, 3].map((i) => ({ x: k * (16.8 + i * 5.17), r: 1.36, out: 2.44, orders: 2 })),
    ]),
  ],
}
// How far the carved band and the cornice have climbed at this place.
export const gable = (x) => Math.max(0, 1 - Math.abs(x) / 7.6) * 2.2

const stone = 0xf2dfc8, light = 0xfcecd8, dark = 0xc4ab90, basalt = 0x73665c
export function museumFront(b) {
  const f = b.frame(7.5, -142, -0.044)
  const { floor, impost, cornice, half, middle } = museum
  const { quad, block, run, spandrel, fan, ...cut } = mason(f, { stone, light })
  const ring = (x, r, R, z, Z, tint, shade = 1, kind = 1) => cut.ring(x, impost, r, R, z, Z, tint, { shade, kind, n: R > 3 ? 24 : 14 })
  const shaft = (x, z, r) => cut.shaft(x, z, r, floor + 0.78, impost - 0.26)
  const step = 0.3
  function portal({ x, r, out, orders }, l, right, z, top) {
    // The outer ring lies on the wall, the others step back into it.
    const flat = orders > 3 ? 0.95 : orders > 2 ? 0.62 : 0.56
    const edge = out - flat, wide = (edge - r) / (orders - 1)
    spandrel(x, impost, edge, z, top, { n: out > 3 ? 24 : 14 })
    for (const [p, q] of [[l, x - edge], [x + edge, right]])
      if (q - p > 0.02) {
        quad([[p, floor, z], [q, floor, z], [q, impost, z], [p, impost, z]], stone, 1, null, 1)
        quad([[p, impost, z], [q, impost, z], [q, top(q), z], [p, top(p), z]])
        block(p, q, floor, floor + 0.78, z - 0.05, z + 0.07, basalt)
        block(p, q, impost - 0.26, impost, z - 0.05, z + 0.1)
      }
    ring(x, edge, out - 0.16, z + 0.07, z + 0.07, light, 1, orders > 3 ? 2 : 1)
    ring(x, out - 0.16, out, z + 0.13, z + 0.13, dark)
    ring(x, out - 0.16, out - 0.16, z + 0.07, z + 0.13, shadow)
    ring(x, out, out, z, z + 0.13, shadow)
    ring(x, edge, edge, z - step, z + 0.07, dark, 0.8)
    for (let i = 0; i < orders - 1; i++) {
      const R = edge - wide * i, q = R - wide, d = z - step * (i + 1)
      const last = i === orders - 2, deep = last ? z - step * orders - 0.5 : d - step
      ring(x, q, R, d, d, i % 2 ? stone : light, 0.93, orders > 3 && i === 1 ? 3 : 1)
      ring(x, q, q, deep, d, dark, 0.62)
      for (const k of [-1, 1]) {
        const [p, s] = k < 0 ? [x - R, x - q] : [x + q, x + R]
        quad([[p, floor, d], [s, floor, d], [s, impost, d], [p, impost, d]], light, 1, null, 0.92)
        // The side of the order before this one, and the way into the walk.
        quad([[x + k * R, floor, d], [x + k * R, floor, d + step], [x + k * R, impost, d + step], [x + k * R, impost, d]], dark, 1, null, 0.85)
        if (last) quad([[x + k * q, floor, deep], [x + k * q, floor, d], [x + k * q, impost, d], [x + k * q, impost, deep]], 0x8d8474, 1, null, 0.75)
        block(p - (k > 0 ? 0.07 : 0), s + (k < 0 ? 0.07 : 0), impost - 0.26, impost, d - 0.05, d + 0.1)
        block(p, s, floor, floor + 0.78, d - 0.05, d + 0.06, basalt)
        shaft(x + k * (q + wide * 0.5), d + 0.02, Math.min(0.2, wide * 0.36))
      }
    }
  }
  const spans = [...museum.arches].sort((p, q) => p.x - q.x)
  for (const arch of spans) {
    const at = Math.abs(arch.x), k = Math.sign(arch.x)
    if (at < 1) portal(arch, -6.4, 6.4, museum.front, (x) => cornice - 1.05 + gable(x))
    else if (at < middle) {
      const [l, r] = [k * 6.4, k * middle].sort((p, q) => p - q)
      portal(arch, l, r, museum.front, (x) => cornice - 1.05 + gable(x))
    } else {
      const inner = at < 17 ? middle : at - museum.bay / 2, outer = at > 32 ? half : at + museum.bay / 2
      const [l, r] = [k * inner, k * outer].sort((p, q) => p - q)
      portal(arch, l, r, museum.wing, () => cornice - 1.05)
    }
  }
  // Bands. The carved one runs only over the middle and climbs with the gable.
  const steps = [-middle, -7.6, 0, 7.6, middle].map((x) => [x, cornice + gable(x)])
  run(steps, -1.05, -0.62, museum.front - 0.1, museum.front + 0.06, light, 2, 1.5)
  const wings = [-1, 1].map((k) => [[k * middle, cornice], [k * half, cornice]].sort((p, q) => p[0] - q[0]))
  for (const [line, z] of [[steps, museum.front], ...wings.map((w) => [w, museum.wing])]) {
    if (z === museum.wing) run(line, -1.05, -0.62, z - 0.1, z + 0.05, stone)
    run(line, -0.62, -0.32, z - 0.1, z + 0.18, light, 44, 0.6)
    run(line, -0.32, -0.12, z - 0.1, z + 0.5, light)
    run(line, -0.12, 0, z - 0.6, z + 0.62, dark)
  }
  // Two string courses over the wings, tied by three short half columns.
  for (const k of [-1, 1]) {
    const [l, r] = [k * (middle + 1.2), k * (half - 1.5)].sort((p, q) => p - q)
    for (const y of [12.62, 14.42]) block(l, r, y, y + 0.16, museum.wing - 0.05, museum.wing + 0.1)
    for (let i = 0; i < 3; i++) {
      const x = k * (16.8 + museum.bay * (i + 0.5)), z = museum.wing + 0.09
      block(x - 0.42, x + 0.42, 12.78, 14.72, z - 0.1, z, stone)
      fan(x, 14.72, 0.42, z, stone, { kind: 1, n: 6 })
      cut.ring(x, 14.72, 0.42, 0.42, z - 0.1, z, dark, { n: 6 })
    }
  }
  // An eye of eight sides over each of the smaller portals.
  for (const k of [-1, 1]) {
    const x = k * 9.87, y = 14.05, z = museum.front
    const at = (i, r, d) => [x + r * Math.cos((i + 0.5) * PI / 4), y + r * 1.08 * Math.sin((i + 0.5) * PI / 4), z + d]
    for (let i = 0; i < 8; i++) {
      quad([at(i, 1, 0), at(i + 1, 1, 0), at(i + 1, 0.88, 0.16), at(i, 0.88, 0.16)], dark)
      quad([at(i, 0.88, 0.16), at(i + 1, 0.88, 0.16), at(i + 1, 0.56, 0.03), at(i, 0.56, 0.03)], 0x8f8676)
      quad([[x, y, z + 0.035], [x, y, z + 0.035], at(i, 0.58, 0.035), at(i + 1, 0.58, 0.035)], 0x2a2f33, 21)
    }
    for (const u of [-0.16, 0.16]) f.panel(x + u, y - 0.44, y + 0.44, z + 0.06, 0.15, 0xc9c7c0, 21)
  }
  // Parapets: low over the wings and the shoulders, high behind the gable.
  const attic = (l, r, lo, hi, z) => block(l, r, lo, hi, z - 0.7, z, 0xcdbfa6)
  attic(-7.5, 7.5, cornice, cornice + 2.75, museum.front - 0.5)
  attic(-7.8, 7.8, cornice + 2.75, cornice + 2.93, museum.front - 0.42)
  for (const k of [-1, 1]) {
    const pair = (p, q) => [k * p, k * q].sort((s, t) => s - t)
    attic(...pair(7.5, middle), cornice, cornice + 1.05, museum.front - 0.45)
    attic(...pair(middle - 1.5, middle + 0.1), cornice, cornice + 1.4, museum.front - 0.35)
    attic(...pair(middle, half - 0.1), cornice, cornice + 1.05, museum.wing - 0.4)
    attic(...pair(half - 1.7, half), cornice, cornice + 1.4, museum.wing - 0.3)
    // The ends of the raised front, and where the middle steps forward.
    const side = (x, lo, hi, from, to) => quad([[k * x, lo, from], [k * x, lo, to], [k * x, hi, to], [k * x, hi, from]], stone, 1, null, 0.9)
    side(half, 0, 15.2, -0.6, museum.wing)
    side(half, 15.2, cornice + 1.05, -9, museum.wing - 0.4)
    side(half, 15.2, cornice, museum.wing - 0.4, museum.wing)
    side(middle, floor, cornice, museum.wing, museum.front)
  }
  quad([[-half, cornice - 0.05, museum.wing], [half, cornice - 0.05, museum.wing], [half, cornice - 0.05, -9], [-half, cornice - 0.05, -9]], 0x8f877c, 21)
  quad([[-half, 15.2, -9], [half, 15.2, -9], [half, cornice + 0.6, -9], [-half, cornice + 0.6, -9]], 0xb3a994)
  // The walk behind the arches: floor, vault, and a wall that daylight hardly reaches.
  const back = -2.5, gloom = 0x4f483e
  quad([[-half, floor, museum.front + 0.1], [half, floor, museum.front + 0.1], [half, floor, back], [-half, floor, back]], 0x4c4742)
  quad([[-half, 12.75, 0.9], [half, 12.75, 0.9], [half, 12.75, back], [-half, 12.75, back]], 0x2c2824, 21)
  f.panel(0, floor, 12.8, back, 2 * half, gloom, 1, 0.75)
  for (const { x, r } of museum.arches) {
    const great = r > 2, w = great ? 2.45 : 0.72, y = great ? 8.1 : 3.35, z = back + 0.04
    f.panel(x, floor, y, z, 2 * w, 0x23282c, great ? 51 : 21)
    fan(x, y, w, z, 0x222a31)
    if (great) {
      for (let i = -2; i <= 2; i++) f.panel(x + i * 0.8, y, y + Math.sqrt(w * w - (i * 0.8) ** 2), z + 0.03, 0.09, 0x141414, 21)
      for (const q of [0.05, 0.9, 1.75]) f.panel(x, y + q, y + q + 0.09, z + 0.03, 2 * Math.sqrt(w * w - q * q), 0x141414, 21)
    } else {
      for (const u of [-0.36, 0.36]) f.panel(x + u, floor, y, z + 0.03, 0.06, 0x120f0d, 21)
      f.panel(x, y - 0.05, y + 0.05, z + 0.03, 2 * w, 0x120f0d, 21)
      f.panel(x, 6.9, 8.2, z, 1.04, 0x23282c, 21)
      fan(x, 8.2, 0.52, z, 0x222a31)
    }
  }
}
