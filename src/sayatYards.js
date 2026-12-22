import { frame } from './sites.js'

// The origin and angle come from the same two mapped vertices used by the
// façade batch. Positive depth goes out towards the lane.
function court(ax, az, bx, bz) {
  return frame((ax + bx) / 2 - 6000, (az + bz) / 2 + 3000, Math.atan2(bz - az, bx - ax))
}
function box(x, z, width, depth, top) {
  return { x, z, w: width * 0.5, d: depth * 0.5, y: 0, top }
}
export const nurseryFront = court(504.4, 188.3, 520, 173.4)
export const garageFront = court(452.9, 127.6, 494.9, 82.3)

export const fence = [
  box(-4.32, 9.14, 12.26, 0.085, 1.389),
  box(7.53, 9.14, 5.84, 0.085, 1.389),
  box(-10.45, 4.57, 0.085, 9.14, 1.389),
  box(10.45, 4.57, 0.085, 9.14, 1.389),
]
export const climbingFrame = box(-1.64, 4.55, 1.622, 1.653, 2.51)
export const chute = box(-1.64, 6.607, 0.76, 2.508, 1.249)
export const garages = [box(-21.388, 12.28, 6.18, 4.66, 2.912), box(-12.742, 13.86, 5.814, 5.27, 3.418)]
export const yardObstacles = [
  [nurseryFront, [...fence, climbingFrame, chute]],
  [garageFront, garages],
]
const tree = (site, x, z, h, type = 1) => {
  const p = site.world(x, z)
  return [p.x + 6000, p.z - 3000, h, type]
}
export const yardTrees = [
  tree(nurseryFront, -7.043, 5.814, 9.82),
  tree(nurseryFront, 7.528, 4.336, 10.44, 2),
  tree(garageFront, -6.162, 12.177, 10.77),
  tree(garageFront, 1.723, 14.344, 9.352, 2),
  [437.78, 99.53, 9.6, 1],
  [442.85, 95.36, 10.81, 2],
  [487.5, 123.46, 8.63, 2],
  [503.42, 131.96, 8.46, 1],
  [517.09, 145.134, 10.155, 1],
  [527.74, 158.69, 7.772, 2],
  [461.3, 160.866, 10.77, 1],
]
