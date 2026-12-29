// The television tower of 1977 on the hill of Nork, 312 m high. Everybody in the
// city sees it, including from outside the loaded terrain window. Place, feet and
// height: OpenStreetMap way 33837640, © OpenStreetMap contributors, ODbL. Shape and
// colours: photos by Aschroet (CC0) and Vladimer Shioshvili (CC BY-SA) on Commons.
export const feet = [[-4168.1, 4490.7], [-4130.6, 4539.4], [-4191.5, 4546]]
// Fix the base to the surveyed local heights. The skyline is drawn even
// when none of these terrain pages are resident.
export const tower = { x: -4163.4, z: 4525.4, height: 312, ground: 160.93 }
export const footLevels = [153.977, 165.576, 155.724]
const red = 0xb5392c,
  white = 0xe9e8e2,
  dark = 0x4a2622,
  glass = 0x3b4a55,
  paint = 21,
  lit = 31 // as paint by day, in the evening the lamps on it are switched on

export function drawTower(h) {
  const { x, z, ground } = tower,
    legs = feet.map(([a, b]) => {
      const r = Math.hypot(a - x, b - z)
      return [(a - x) / r, (b - z) / r]
    })
  const at = (k, r, y) => [x + legs[k][0] * r, ground + y, z + legs[k][1] * r],
    mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
  // A girder: four bars and between them strips to and fro.
  function girder(a, b, wide, thick, steps, tint) {
    const d = b.map((v, i) => v - a[i]),
      l = Math.hypot(...d),
      flat = Math.hypot(d[0], d[2]) || 1,
      s = [-d[2] / flat, 0, d[0] / flat],
      u = [(d[1] * s[2] - d[2] * s[1]) / l, (d[2] * s[0] - d[0] * s[2]) / l, (d[0] * s[1] - d[1] * s[0]) / l]
    const corner = (k, t) => {
      const [m, n] = [[-1, -1], [1, -1], [1, 1], [-1, 1]][k]
      return a.map((v, i) => v + d[i] * t + ((s[i] * m + u[i] * n) * wide) / 2)
    }
    for (let k = 0; k < 4; k++) {
      h.bar(corner(k, 0), corner(k, 1), thick, tint, paint)
      for (let i = 0; i < steps; i++) {
        const [p, q] = i % 2 ? [k, (k + 1) % 4] : [(k + 1) % 4, k]
        h.bar(corner(p, i / steps), corner(q, (i + 1) / steps), thick * 0.55, tint, paint)
      }
    }
  }
  // A round body, one ring of faces between two heights.
  function drum(r, R, lo, hi, tint, kind = lit, n = 8) {
    const p = (i, q, y) => [x + Math.cos((i / n) * Math.PI * 2) * q, ground + y, z + Math.sin((i / n) * Math.PI * 2) * q]
    for (let i = 0; i < n; i++) h.quad(p(i, r, lo), p(i + 1, r, lo), p(i + 1, R, hi), p(i, R, hi), kind, tint)
  }
  const lid = (r, y, tint, n = 8) => drum(r, 0.01, y, y + 0.02, tint, paint, n)

  // ---- three legs up to the lower ring, tied together at 38 m ----
  const reach = (y) => (y < 38 ? 34.9 - (y * 13) / 38 : y < 74 ? 21.9 - ((y - 38) * 8.2) / 36 : 13.7 - ((y - 74) * 5) / 56)
  for (let k = 0; k < 3; k++) {
    const n = (k + 1) % 3,
      foot = feet[k]
    girder([foot[0], footLevels[k] - 1, foot[1]], at(k, reach(38), 38), 2.7, 0.3, 12, red)
    girder(at(k, reach(38), 38), at(k, reach(72), 72), 2.3, 0.28, 11, red)
    // Ties round the legs and struts across every side.
    girder(at(k, reach(38), 38), at(n, reach(38), 38), 1.7, 0.2, 14, red)
    girder(at(k, reach(38), 38), [x, ground + 38, z], 1.4, 0.16, 8, red)
    const base = (i) => [feet[i][0], footLevels[i] + 2, feet[i][1]],
      middle = (y) => mix(at(k, reach(y), y), at(n, reach(y), y), 0.5)
    for (const i of [k, n]) {
      girder(base(i), middle(38), 1.5, 0.2, 12, red)
      girder(at(i, reach(38), 38), middle(71), 1.4, 0.18, 11, red)
    }
    // ---- the slimmer part between the two rings ----
    for (const [lo, hi, tint] of [[75, 94, white], [94, 113, red], [113, 130, red]]) {
      girder(at(k, reach(lo), lo), at(k, reach(hi), hi), 1.5, 0.21, 7, tint)
      h.bar(at(k, reach(lo), lo), at(n, reach(hi), hi), 0.24, tint, paint)
      h.bar(at(n, reach(lo), lo), at(k, reach(hi), hi), 0.24, tint, paint)
      if (lo > 75) {
        const p = [at(k, reach(lo) + 0.8, lo), at(n, reach(lo) + 0.8, lo)]
        h.quad(p[0], p[1], [p[1][0], p[1][1] + 0.9, p[1][2]], [p[0][0], p[0][1] + 0.9, p[0][2]], paint, dark)
        h.triangle(p[0], p[1], [x, ground + lo, z], paint, dark)
      }
    }
  }
  // The shaft with the lift.
  for (const [lo, hi, tint] of [[-1, 72, red], [75, 94, white], [94, 131, red], [141, 175, red]]) drum(2.6, 2.6, lo, hi, tint)

  // ---- lower ring: a triangle with cut corners ----
  const rim = legs.flatMap(([a, b]) => [-1, 1].map((s) => [a, b, s * 5.4]))
  const ring = (i, r, y) => {
    const [a, b, s] = rim[i % 6]
    return [x + a * r - b * s, ground + y, z + b * r + a * s]
  }
  for (let i = 0; i < 6; i++) {
    const band = (r, R, lo, hi, tint, kind) => h.quad(ring(i, r, lo), ring(i + 1, r, lo), ring(i + 1, R, hi), ring(i, R, hi), kind, tint)
    band(7, 14.2, 69.4, 71.4, dark, paint)
    band(14.2, 14.2, 71.4, 76.4, white, lit)
    band(14.3, 14.3, 73, 75, glass, paint)
    h.triangle(ring(i, 14.2, 76.4), ring(i + 1, 14.2, 76.4), [x, ground + 76.4, z], paint, 0x9a9890)
  }
  // ---- upper ring: round, wider at the top, two rows of windows ----
  drum(3, 8.1, 128, 131, dark, paint, 18)
  drum(8.1, 9.7, 131, 141.2, white, lit, 18)
  for (const [lo, hi] of [[133.2, 135.2], [137.3, 139.6]]) {
    const r = (y) => 8.22 + ((y - 131) * 1.6) / 10.2
    drum(r(lo), r(hi), lo, hi, glass, paint, 18)
  }
  lid(9.7, 141.2, 0x9a9890, 18)

  // ---- lattice drum with the aerials ----
  const pole = (i, y) => [x + Math.cos((i / 6) * Math.PI * 2) * 6, ground + y, z + Math.sin((i / 6) * Math.PI * 2) * 6]
  for (let i = 0; i < 6; i++) {
    h.bar(pole(i, 141), pole(i, 175), 0.4, red, paint)
    for (let j = 0; j < 8; j++) {
      const lo = 141 + j * 4.25
      h.bar(pole(i + (j % 2), lo), pole(i + 1 - (j % 2), lo + 4.25), 0.2, red, paint)
      h.bar(pole(i, lo + 4.25), pole(i + 1, lo + 4.25), 0.16, red, paint)
    }
    const [a, y, b] = pole(i, 175.4)
    h.bar([a, y, b], [a + (a - x) * 0.75, y + 1.2, b + (b - z) * 0.75], 0.14, dark, paint)
    // Dishes on the roof of the ring.
    if (i % 2) h.box(x + (a - x) * 1.35, z + (b - z) * 1.35, legs[0][0], legs[0][1], 1.9, 0.5, ground + 141.4, ground + 143.6, paint, 0xdedcd4)
  }
  drum(6.6, 6.6, 174.6, 175.6, dark, paint)
  lid(6.6, 175.6, dark)

  // ---- the mast ----
  for (const [lo, hi, r, R, tint] of [
    [175, 199, 2.3, 2.3, white], [199, 222, 2.15, 2, red], [222, 245, 1.85, 1.75, white],
    [245, 271, 1.5, 1.4, red], [271, 288, 1.15, 1.05, white], [288, 307, 0.8, 0.7, red], [307, 312, 0.22, 0.1, dark],
  ])
    drum(r, R, lo, hi, tint)
  for (const [y, r] of [[212, 4], [245, 3.4], [271, 3.3], [288, 3.4], [307, 1.5]]) {
    drum(r, r, y - 0.4, y + 0.5, dark, paint)
    lid(r, y + 0.5, dark)
    drum(0.9, r, y - 1.5, y - 0.4, dark, paint)
  }
  for (let y = 196, i = 0; y < 286; y += 3, i++) {
    const a = i * 1.1,
      r = 3.6 - (y - 196) * 0.012
    h.bar([x - Math.cos(a) * r, ground + y, z - Math.sin(a) * r], [x + Math.cos(a) * r, ground + y, z + Math.sin(a) * r], 0.09, 0x8a7f78, paint)
  }
  // Red lamps for the aeroplanes.
  for (const [y, r] of [[77, 13], [142.5, 9.4], [176.4, 6], [213.5, 3.4], [246.5, 2.8], [289.5, 2.6], [311, 0.2]])
    for (let i = 0; i < 3; i++) {
      const [a, , b] = at(i, r, 0)
      h.box(a, b, 1, 0, 0.9, 0.9, ground + y - 0.45, ground + y + 0.45, lit, 0xff2414)
    }
}

// The camera sees 3.4 km. From further away the tower is drawn nearer and smaller,
// which looks the same. m is the matrix of the mesh.
const range = 2900
export function towards(m, cx, cy, cz) {
  const d = Math.hypot(tower.x - cx, tower.z - cz),
    s = Math.min(1, range / d)
  m.set(s, 0, 0, cx * (1 - s), 0, s, 0, cy * (1 - s), 0, 0, s, cz * (1 - s), 0, 0, 0, 1)
  return s
}
