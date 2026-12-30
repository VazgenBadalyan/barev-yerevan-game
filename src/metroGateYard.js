import { frame } from './sites.js'

// Behind the metro house on Marshal Baghramyan Avenue the park lies lower than the avenue:
// two curved stairs lead down to it. The height map of the city is too coarse to know this,
// so the ground sinks here to the level of the yard. May not import elevation.js.
// In this frame x runs along the avenue to the east and z into the park. The bridge and the
// doors lie on x = 0, the front glass of the house on z = 0.
export const metroHouse = frame(-6766.59, 2250.745, 0.1411)
// Its outline on the map (OpenStreetMap). A bridge goes right through it, so the walls
// come from metroGateBaghramyanPlan.js and not from the outline.
export const metroHouseId = 82681492
export const yardLevel = 24.27
const { x: ox, z: oz } = metroHouse.origin
const soft = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// How much of the ground follows the yard here, 0 to 1.
const share = (x, z) => soft(1, 26, z) * (1 - soft(43, 78, z)) * (1 - soft(11, 24.5, -x)) * (1 - soft(14, 42, x))
export function yardGround(x, z, y) {
  if (Math.abs(x - ox) > 80 || z < oz - 8 || z > oz + 90) return y
  const p = metroHouse.local(x, z)
  if (p.z <= 1 || p.z >= 78 || p.x <= -24.5 || p.x >= 42) return y
  return y + (yardLevel - y) * share(p.x, p.z)
}
