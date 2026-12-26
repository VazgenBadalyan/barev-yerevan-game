import { yard } from './sites.js'

// Heights of the Yeraz quarter, in the local frame of Adonts 6. The satellite
// survey dates from before the quarter: east of No. 4 it still measured the
// roofs of the old factory, ten metres above the street in half a block.
// The courtyards of 6/1, 6 and 4 share one level deck. From there the ground
// climbs evenly to the business centre, like Adonts Street beside it.
export const deck = 195
const rects = [
  [12, 401, 0, 105],
  [110, 690, -110, 105],
]
// The lake outline follows the map. Its water is level inside a stone rim, on a
// hillside that falls towards the building site.
export const lake = [
  [750.7, -144], [749.3, -152], [756.9, -155.5], [757.7, -162.6], [752.6, -171], [748.3, -190.5],
  [759.6, -193.5], [753.3, -217.1], [735.2, -278.3], [729.7, -286.9], [722.4, -293.1], [707.6, -298.1],
  [681.1, -296.7], [670.4, -286.5], [659.7, -283.4], [741.4, -138.6],
]
export const waterLevel = 209.35
const bank = waterLevel - 0.14
export function shore(x, z) {
  let inside = false,
    d = Infinity
  for (let i = 0, j = lake.length - 1; i < lake.length; j = i++) {
    const [a, b] = lake[j],
      [u, v] = lake[i]
    if (v > z !== b > z && x < ((a - u) * (z - v)) / (b - v) + u) inside = !inside
    const t = Math.max(0, Math.min(1, ((x - a) * (u - a) + (z - b) * (v - b)) / ((u - a) ** 2 + (v - b) ** 2)))
    d = Math.min(d, Math.hypot(x - a - t * (u - a), z - b - t * (v - b)))
  }
  return inside ? -d : d
}
const ease = (t) => t * t * (3 - 2 * t)
export function levelYeraz(grid) {
  const survey = grid.slice()
  const at = (X, Z) => {
    const u = (X + 9840) / 12,
      v = (Z + 1560) / 12,
      i = Math.floor(u),
      j = Math.floor(v)
    const row = (n) => survey[n][i] + (survey[n][i + 1] - survey[n][i]) * (u - i)
    return row(j) + (row(j + 1) - row(j)) * (v - j)
  }
  for (let j = 88; j <= 149; j++) {
    const row = (grid[j] = grid[j].slice())
    for (let i = 354; i < 452; i++) {
      const { x, z } = yard.local(i * 12 - 9840, j * 12 - 1560)
      const t = Math.min(...rects.map(([a, b, c, d]) => Math.max(0, a - x, x - b, c - z, z - d))) / 44
      if (t < 1) {
        const foot = 401 - 50 * Math.min(1, Math.max(0, -z / 90)),
          top = yard.world(690, Math.max(-110, Math.min(105, z)))
        const rise = Math.max(0, Math.min(1, (x - foot) / (690 - foot)))
        const level = deck * 10 + (at(top.x, top.z) - deck * 10) * rise
        row[i] = level + (row[i] - level) * ease(t)
      }
      const d = shore(x, z)
      if (d < -3) row[i] = (waterLevel - 0.9) * 10
      else if (d < 46) row[i] = bank * 10 + (row[i] - bank * 10) * ease(Math.max(0, d - 12) / 34)
    }
  }
}
