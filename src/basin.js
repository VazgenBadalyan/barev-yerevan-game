import { garden, pools } from './shahumyanPlan.js'
import { cityPoint } from './republicPlan.js'
import { museumTread } from './sightcentreSteps.js'
import { winter } from './season.js'

// One surveyed outline drives the rendered coping, tyre contacts and wading.
// Return undefined outside the approach. The short bevel lets a foot climb
// the kerb and the car's four suspension contacts ride over it independently.
const island = cityPoint(9.5, -118.56)
export const surface = 0.244
export const poolSnow = 0.31
export function basinProfile(pool) {
  const xs = pool.map((q) => q.x),
    zs = pool.map((q) => q.z)
  const west = Math.min(...xs) - 1.2,
    east = Math.max(...xs) + 1.2,
    north = Math.min(...zs) - 1.2,
    south = Math.max(...zs) + 1.2
  return (x, z) => {
    if (x < west || x > east || z < north || z > south) return
    // The round jet plinth sits in a notch outside the main polygon.
    const r = Math.hypot(x - island.x, z - island.z)
    if (r < 7.08) return 0.678 * Math.min(1, 7.08 - r)
    let inside = false,
      r2 = Infinity
    for (let i = 0, j = pool.length - 1; i < pool.length; j = i++) {
      const a = pool[i],
        b = pool[j],
        dx = b.x - a.x,
        dz = b.z - a.z
      if (a.z > z !== b.z > z && x < a.x + (dx * (z - a.z)) / dz) inside = !inside
      const t = Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)))
      r2 = Math.min(r2, (x - a.x - t * dx) ** 2 + (z - a.z - t * dz) ** 2)
    }
    if (!inside && r2 > 1.21) return
    const lip = 0.485 * Math.min(1, Math.max(0, (1.1 - Math.sqrt(r2)) / 0.7))
    if (!inside) return lip
    return lip
  }
}
let squareFloor = () => undefined
export function loadBasin(pool) {
  squareFloor = basinProfile(pool)
}
function gardenFloor(x, z) {
  if (x < -6470 || x > -6260 || z < 3863 || z > 3993) return
  const p = garden.local(x, z)
  for (const q of pools) {
    const edge = Math.max(Math.abs(p.x - q.x) - q.w / 2, Math.abs(p.z - q.z) - q.d / 2)
    if (edge >= 0.64) continue
    const h = 0.384 * Math.max(0, Math.min(1, (0.75 - Math.abs(edge + 0.11)) / 0.62))
    // In winter the dry pools are filled with snow up to the line of the water.
    return winter.value && edge < -0.11 ? Math.max(h, poolSnow) : h
  }
}
export function basinFloor(x, z) {
  return squareFloor(x, z) ?? gardenFloor(x, z) ?? museumTread(x, z)
}
// Is this inside one of the pools that can be waded through, or on its edge, water or not?
export const inBasin = (x, z) => squareFloor(x, z) !== undefined || gardenFloor(x, z) > 0
export function waterSurface(x, z) {
  // The fountains are switched off for the winter.
  if (winter.value) return null
  const h = squareFloor(x, z)
  if (h !== undefined) return h < surface ? surface : null
  return gardenFloor(x, z) < 0.302 ? 0.302 : null
}
export function wading(p) {
  if (p.y > 0.34) return false
  const level = waterSurface(p.x, p.z)
  return level !== null && p.y <= level + 0.03
}
