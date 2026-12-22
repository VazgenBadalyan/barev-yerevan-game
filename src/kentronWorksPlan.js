import ways from './kentronWorks.json' with { type: 'json' }
import { elevation } from './elevation.js'

// The base import drops building=construction. Keep the sites separate
// from completed addresses, and give the existing west wing the same finish.
// OSM checked three Teryan ways Jan 2026. The east tower has conflicting
// height (6 m) and floor (18) tags. Use the visible paired massing.
export const westWing = 1204822772
export const projects = [
  // 15/5. Fence follows the construction parcel, inset along the
  // courtyard path and south of the tower for the station approach.
  [1119122644, 21, 'parajanov'],
  [westWing, 12, 'occupied'],
  [1204822656, 12, 'glazing'],
  [1204821789, 18, 'glazing'],
  [1204817140, 18, 'glazing'],
  [1560804422, 0, 'foundation'],
  [1350404429, 5, 'structure'],
  [1559424372, 2, 'structure'],
  [1559424373, 6, 'structure'],
].map(([id, floors, stage]) => {
  const pts = ways[id].map(([x, z], j) => {
    if (id === 1204817140) {
      // The generated slip road is wider than the gap at three corners.
      x -= { 9: 1, 10: 3.76, 12: 1.74, 14: 0.44 }[j] ?? 0
    }
    return { x: x - 6000, z: z + 3000 }
  })
  const ground = pts.map((p) => elevation(p.x, p.z)),
    low = Math.min(...ground),
    high = Math.max(...ground)
  const bottom =
    stage === 'glazing'
      ? high - (floors === 18 ? 7.6 : 3.1)
      : stage === 'occupied' || stage === 'parajanov'
        ? high
        : low
  const roof = bottom + floors * 3.333
  const top = Math.max(roof + (stage === 'parajanov' ? 3.7 : 1.7), high + 2.64)
  return { id, floors, stage, pts, low, high, bottom, roof, top }
})
export const workViews = {
  clubHouse: { x: -7318, z: 3529, yaw: -2.48, pitch: 0.632, visit: true },
  teryanRise: { x: -5149, z: 2262, yaw: -0.095, pitch: 0.39, visit: true },
  gasparyan: { x: -6091, z: 2037, yaw: 0.34, pitch: 0.062, visit: true },
}
