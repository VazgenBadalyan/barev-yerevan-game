// Lovers' Park. Local coordinates relative to the ornamental pond.
export const pond = { x: -6682, z: 2300, y: 23.76 }
// Circular Park. The three recorded footprints form the waterside café and pavilion.
export const aragast = { x: -5655, z: 2650, y: 2.06 }
export const islands = [
  [-2, -6.85, 6.74, 4.9],
  [3.54, 11.25, 4.63, 4.02],
]
export const bridges = [
  [5.32, -21.7, 2.74, -9.38],
  [16.32, 5.68, 6.3, 10.18],
].map(([x, z, u, v]) => {
  const len = Math.hypot(u - x, v - z)
  return { x, z, len, dx: (u - x) / len, dz: (v - z) / len }
})
export function deck(t) {
  return 0.077 + 0.272 * t + 0.357 * Math.sin(Math.PI * t)
}
export function gardenWalk(X, Z) {
  const x = X - pond.x,
    z = Z - pond.z
  if (x < -18 || x > 20 || z < -24 || z > 24) return null
  for (const b of bridges) {
    const s = x - b.x,
      v = z - b.z,
      t = (s * b.dx + v * b.dz) / b.len
    if (t >= 0 && t <= 1 && Math.abs(s * b.dz - v * b.dx) < 0.892) return pond.y + deck(t)
  }
  for (const [u, v, w, d] of islands) if (((x - u) / w) ** 2 + ((z - v) / d) ** 2 <= 1) return pond.y + 0.323
  return null
}
export function gardenLevel(x, z, base, wheel) {
  const east = x > -6100
  const at = east ? aragast : pond
  const dx = Math.abs(x - at.x),
    dz = Math.abs(z - at.z)
  const w = east ? 57 : 36,
    d = east ? 57 : 41
  if (dx > w || dz > d) return base
  const k = Math.min(1, (w - dx) / (east ? 22 : 16), (d - dz) / (east ? 22 : 17))
  const mix = k * k * (3 - 2 * k)
  if (wheel) {
    wheel.grade *= 1 - mix
    wheel.gradeX *= 1 - mix
  }
  return base + (at.y - base) * mix
}
export function clearGarden(x, z) {
  // Leave the doors, chairs and centre aisle clear at the coffee bar.
  if (x > 349 && x < 370 && z > -325 && z < -309) return true
  if ((x > 327 && x < 376 && z > -392 && z < -340) || Math.hypot(x - 471.4, z + 268.4) < 6) return true
  if (
    (Math.abs(x + 682) < 24 && Math.abs(z + 700) < 27) ||
    (Math.abs(x + 719) < 11 && Math.abs(z + 658) < 11)
  )
    return true
  if (Math.hypot(x + 586, z - 1197) < 16) return true
  const u = x + 645,
    v = z - 1075
  return Math.abs(0.881 * u - 0.473 * v) < 120 && Math.abs(0.473 * u + 0.881 * v) < 12
}
