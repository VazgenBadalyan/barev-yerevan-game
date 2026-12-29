import { size } from './streets.js'
import { elevation } from './elevation.js'

const chance = (n) => {
  const x = Math.sin(n * 78.233 + 1.71) * 43758.5453
  return x - Math.floor(x)
}
const area = (pts) => Math.abs(pts.reduce((s, a, i) => s + a.x * pts[(i + 1) % pts.length].z - pts[(i + 1) % pts.length].x * a.z, 0)) / 2

// Where they stand: [x, z, size, turn, luck]. "dry" says that a place is free of roads and
// houses. Basins in parks have a kerb and are left out. "gap" is the way from one place
// to the next along the bank.
export function bankPlan(pts, i, j, dry, gap = 0.85) {
  const stones = [],
    reeds = []
  if (area(pts) < 2500) return { stones, reeds }
  let turn = 0
  for (const [k, a] of pts.entries()) turn += a.x * pts[(k + 1) % pts.length].z - pts[(k + 1) % pts.length].x * a.z
  const s = turn > 0 ? 1 : -1
  const owns = (x, z) => Math.floor(x / size) === i && Math.floor(z / size) === j
  for (const [k, a] of pts.entries()) {
    const b = pts[(k + 1) % pts.length],
      l = Math.hypot(b.x - a.x, b.z - a.z)
    if (l < 0.5) continue
    const dx = (b.x - a.x) / l,
      dz = (b.z - a.z) / l
    for (let d = 0.4; d < l; d += gap) {
      const x = a.x + dx * d,
        z = a.z + dz * d
      if (Math.abs(x - (i + 0.5) * size) > size / 2 + 8 || Math.abs(z - (j + 0.5) * size) > size / 2 + 8) continue
      const seed = x * 3.17 + z * 1.93,
        // Stretches of forty metres are more or less stony.
        rough = 0.5 + 0.5 * Math.sin(x * 0.071 + Math.sin(z * 0.053) * 2.1 + z * 0.041),
        r = chance(seed)
      // Inwards is towards the water.
      const place = (inside) => [x - s * dz * inside, z + s * dx * inside]
      if (r < 0.34 + 0.5 * rough) {
        const far = chance(seed + 1),
          [u, v] = place(-0.9 + 2.6 * far + (far > 0.82 ? 5 * chance(seed + 2) : 0)),
          h = 0.16 + 0.62 * chance(seed + 3) ** 2.4 + (chance(seed + 4) > 0.955 ? 0.55 : 0)
        if (owns(u, v) && dry(u, v, h)) stones.push([u, v, h, chance(seed + 5) * 6.28, chance(seed + 6)])
      }
      const calm = Math.sin(x * 0.047 - z * 0.063 + 2) + 0.5 * Math.sin(x * 0.19 + z * 0.11)
      if (calm > 0.35 && chance(seed + 7) < 0.8) {
        const [u, v] = place(-0.5 + 1.9 * chance(seed + 8))
        // Two steps away from the kerb, and not all as high as a person.
        if (owns(u, v) && dry(u, v, 1.1)) reeds.push([u, v, 0.8 + 1.0 * chance(seed + 9), chance(seed + 10) * 6.28, chance(seed + 11)])
      }
    }
  }
  return { stones, reeds }
}

// The stones that stop a car, see carWalls.js. The wheels take the small ones, as they take a
// kerb. The rock is wider than deep, see riverBanks.js.
export const rockWalls = (stones) => stones.flatMap(([x, z, h, turn]) => {
  if (h * 0.8 < 0.42) return []
  const y = elevation(x, z)
  return [{ x, z, w: h, d: h * 0.8, c: Math.cos(turn), s: -Math.sin(turn), low: y - 0.5, top: y + h * 0.8 }]
})
