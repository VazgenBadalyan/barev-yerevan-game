// The Saryan steps, opposite Pushkin Street: one plain step and three flights
// of fifteen, 7.6 m up to the yards behind the street. Feet, wheels, walls and
// the drawing in saryanSteps.js use these numbers.
import { frame } from './sites.js'
import { elevation } from './elevation.js'
import { edgeAt, foot, fromSteps, halfStair, laneSteps, rise, topLevel, topStart, tread, yardSteps } from './saryanRise.js'
export { halfStair }

// Houses that src/saryanHouses.js draws: kiosk, tiled roof, bar, the garage that
// made room for the planters, three rows of garages, Demirchyan 25 and 27/1.
export const drawnByHand = [1050741365, 1342546531, 1050240946, 1515355733, 82683535, 1050739235, 1376341484, 49735125, 471184225]
// Three of them have a shop in them. Its name stays on the wall: a row of garages
// each, and the bar at the top, whose closed side begins behind the open terrace.
export const shopsByHand = new Set([82683535, 1050739235, 1050240946])
// Shop rows count tenths of metres from (-6000, 3000), the middle of streets.js.
const barSide = fromSteps(37.4, -6.74)
export const barSign = [Math.round((barSide.x + 6000) * 10), Math.round((barSide.z - 3000) * 10)]

// Here x is the t of saryanRise.js and z runs down the steps. The lowest step
// begins at z = 4.8.
export const start = 4.8
export const saryanStair = frame(foot.x - 0.7373 * start, foot.z - 0.6755 * start, Math.atan2(-0.7373, 0.6755))
export const runs = []
function flight(count, delta, step = tread) {
  const last = runs.at(-1),
    z = last?.end ?? start,
    y = last?.top ?? 0
  runs.push({ z, y, count, step, delta, end: z - step * count, top: y + delta * count })
}
const landing = 2.9 - tread
flight(16, rise)
flight(1, 0, landing)
flight(15, rise)
flight(1, 0, landing)
flight(15, rise)
// Where the riser number i stands, from 0 at the street to 45.
export const riserAt = (i) => (i < 16 ? i * tread : i < 31 ? 8.15 + (i - 16) * tread : 15.95 + (i - 31) * tread)
export const above = (s) => {
  const r = runs.find((q) => start - s > q.end)
  return r ? r.y + (Math.floor((r.z - start + s) / r.step) + (r.delta ? 1 : 0)) * r.delta : topLevel
}
export function saryanFloor(x, z, wheel) {
  if (x < -6643 || x > -6609 || z < 2840 || z > 2872) return null
  const p = saryanStair.local(x, z),
    s = start - p.z
  if (s < 0) return null
  if (s < topStart) {
    if (Math.abs(p.x) > halfStair) return null
    const r = runs.find((q) => p.z > q.end),
      n = (r.z - p.z) / r.step
    if (wheel) {
      const slope = r.delta / r.step
      wheel.gradeX = -Math.sin(saryanStair.angle) * slope
      wheel.grade = Math.cos(saryanStair.angle) * slope
      wheel.floor = r.y + n * r.delta + 0.008
    }
    return above(s)
  }
  const up = Math.ceil((s - laneSteps.s) / laneSteps.tread)
  if (up > 0 && up <= laneSteps.count && p.x > laneSteps.t0 && p.x < laneSteps.t1) return topLevel + up * laneSteps.rise
  const side = Math.ceil((p.x - yardSteps.t) / yardSteps.tread)
  if (side > 0 && side <= yardSteps.count && s > yardSteps.s0 && s < yardSteps.s1) return topLevel + side * yardSteps.rise
  return null
}

// The stepped planters between the steps and number 12: from s, to s, height.
export const terraces = [[0.7, 3.3, 1.15], [3.3, 5.7, 2.2], [5.7, 8.5, 3.2], [8.5, 11.2, 4.25], [11.2, 14, 5.3], [14, 17, 6.35], [17, 23.2, 7.95]]
export const planterEdge = 7.05
// Walls and rails: x, z, width, depth, top. All of them stand on the street level.
const wall = (t0, t1, s0, s1, top, y = 0) => ({ x: (t0 + t1) / 2, z: start - (s0 + s1) / 2, w: Math.abs(t1 - t0) / 2, d: (s1 - s0) / 2, y, top })
// The side walls climb in blocks: from s, to s, top of the coping.
export const sideWalls = []
for (let s = 0.35; s < topStart - 0.1; ) {
  const long = Math.min(1.4, topStart - s)
  sideWalls.push([s, s + long, above(Math.min(topStart, s + long) - 0.01) + 0.42])
  s += long
}
// Three pairs of rails in the middle, one for each flight.
export const middleRails = [[1.05, 6.1], [8.5, 13.9], [16.3, 21.7]]
const yardLevel = (s, t) => {
  const p = fromSteps(s, t)
  return elevation(p.x, p.z)
}
export const laneEnd = laneSteps.s + laneSteps.count * laneSteps.tread
// Where the street level ends and the hill begins eight metres higher stands a
// wall with a parapet, so that nobody falls down or walks into the hill:
// [t, s, top] of both ends. The first ones are the long wall behind Saryan 16
// and 18, the others close the gaps behind numbers 12, 10 and 8.
const parapet = (t, s = edgeAt(t)) => [t, s, yardLevel(s + 0.35, t) + 0.8]
const longPoints = []
for (let t = -171; t < -21.1; t += 7.5) longPoints.push(t)
longPoints.push(-21.1, -17.7, -14.4, -4.42)
export const longWallParts = longPoints.slice(1).map((t, i) => [parapet(longPoints[i], edgeAt(longPoints[i] + 0.001)), parapet(t)])
export const gapWalls = [
  [[39, 21.62, 7.9], [40.62, 21.2, 7.9]],
  [[74.3, 18.65, 4.7], [77.2, 18.65, 4.7]],
  [[87.2, 14.8, 2.4], [87.2, 22, 2.8]],
  [[-halfStair - 0.34, 29.3, 9.95], [-halfStair - 0.34, 27.3, 9.95]],
]
const between = ([a, b], thick = 0.2) => ({
  x: (a[0] + b[0]) / 2,
  z: start - (a[1] + b[1]) / 2,
  w: Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 + 0.1,
  d: thick,
  angle: Math.atan2(a[1] - b[1], b[0] - a[0]),
  y: 0,
  top: Math.max(a[2], b[2]) + 0.3,
})
// The round planters at the kerb: t of the middle of each, two and a half metres apart
// as on the photograph of the opening. One walks between them.
export const kerbPots = [-7.7, -5.1, -2.5, 0.1, 2.7, 5.3, 7.6]
export const potLine = -1.3
// The leaning concrete pole with the wires that cross the picture.
export const pole = { t: 8.5, s: -1.3 }
// Nobody parks in front of the steps: twelve metres to each side.
export function beforeSteps(x, z) {
  if (x < -6625 || x > -6590 || z < 2850 || z > 2890) return false
  const p = saryanStair.local(x, z)
  return Math.abs(p.x) < 14.4 && p.z > start - 1 && p.z < start + 7
}
// The yard of the composers: asphalt from wall to wall and two planted islands.
const ring = (points) => points.map(([s, t]) => fromSteps(s, t))
export const yardIslands = [
  [[40, 9], [40, 5], [42.5, 3.4], [54, 3.4], [55.4, 4.6], [55.6, 10]],
  [[64.1, 2.5], [69, 2.5], [63.9, 36], [62.2, 36]],
]
export const yardGround = [
  [[30.2, -6.3], [43.6, -6.2], [43.8, -15], [46, -15.5], [46.3, -40], [53.2, -40], [54.6, -17.6], [71.3, -17.4], [80.6, -13], [75, -1.4], [69.7, 44.5], [64.3, 44.7], [63.9, 47], [53.5, 47], [55.9, 10.2], [38.2, 8.8], [30.2, 8.6]],
  ...yardIslands,
].map(ring)
// What stands in it: [thing, x, z, turn]. A car lies along its turn, a bench across.
const alongT = Math.atan2(0.6755, -0.7373),
  bench = Math.atan2(0.7373, 0.6755)
export const yardThings = [
  ...[[57.3, -12.9], [60, -12.8], [65.4, -12.9], [68.1, -12.7]].map((p) => ['car', p, alongT]),
  ...[[62.75, 7], [62.4, 13.2], [61.6, 25.5], [46.95, -28.5]].map((p) => ['car', p, alongT]),
  ['table', [47.6, 6.3], bench], ['bench', [51.6, 8.2], bench], ['line', [43.4, 6.7], bench],
  ['table', [65.8, 9.2], bench], ['bench', [65.4, 16], bench], ['bench', [64.6, 24], bench + Math.PI], ['bins', [54.1, -13.4], bench],
].map(([kind, [s, t], yaw]) => {
  const { x, z } = fromSteps(s, t)
  return [kind, x, z, yaw]
})
export const stairRails = [
  ...sideWalls.flatMap(([a, b, top]) => [-1, 1].map((k) => wall(k * halfStair, k * (halfStair + 0.4), a, b, top + 0.55))),
  ...middleRails.flatMap(([a, b]) => {
    const parts = []
    for (let s = a; s < b - 0.01; s += (b - a) / 4) parts.push(wall(-0.2, 0.2, s, s + (b - a) / 4, above(Math.min(topStart, s + (b - a) / 4)) + 0.98))
    return parts
  }),
  ...terraces.map(([a, b, top]) => wall(halfStair + 0.4, 8.45, a, b, top + 0.75)),
  // around the landing at the top: a bench on the left, the walls of the little park
  wall(-halfStair - 0.4, -halfStair, topStart, laneSteps.s, topLevel + 1.05),
  wall(-halfStair - 0.4, laneSteps.t0, laneSteps.s, laneSteps.s + 0.42, yardLevel(28, -3) + 0.75),
  wall(laneSteps.t1, halfStair + 0.4, laneSteps.s, laneSteps.s + 0.42, yardLevel(28, 3) + 0.75),
  wall(halfStair, halfStair + 0.4, yardSteps.s1, laneSteps.s + 0.42, yardLevel(26.5, 5) + 0.75),
  wall(halfStair, halfStair + 0.4, topStart, yardSteps.s0, topLevel + 1.05),
  // walls beside the short stairs
  wall(laneSteps.t0 - 0.3, laneSteps.t0, laneSteps.s + 0.42, laneEnd, yardLevel(29, -3) + 0.75),
  wall(laneSteps.t1, laneSteps.t1 + 0.3, laneSteps.s + 0.42, laneEnd, yardLevel(29, 3) + 0.75),
  wall(halfStair + 0.4, yardSteps.t + yardSteps.count * yardSteps.tread, yardSteps.s1, yardSteps.s1 + 0.3, yardLevel(27, 5.5) + 0.75),
  // no car climbs the steps, from below or from above
  { ...wall(-halfStair, halfStair, 0.05, 0.3, 1.4), carsOnly: true },
  { ...wall(laneSteps.t0, laneSteps.t1, laneEnd - 0.3, laneEnd - 0.05, topLevel + 3.4), carsOnly: true },
  { ...wall(yardSteps.t + 1.9, yardSteps.t + 2.15, yardSteps.s0, yardSteps.s1, topLevel + 2.8), carsOnly: true },
  // the wall on the hill, the fence over the tiled roof, planters and the board with the name
  ...longWallParts.map((q) => between(q)),
  ...gapWalls.map((q) => between(q)),
  wall(-14.4, -halfStair - 0.4, 29.1, 29.4, 10.6),
  ...kerbPots.map((t) => wall(t - 0.32, t + 0.32, potLine - 0.32, potLine + 0.32, 1.3)),
  wall(halfStair + 0.3, halfStair + 0.95, 0.02, 0.4, 2.1),
  wall(-9.5, -9.1, 12.5, 12.9, 6),
  wall(pole.t - 0.15, pole.t + 0.15, pole.s - 0.15, pole.s + 0.15, 9),
]
// The map still has the short drive to the garage that stood where the planters are now.
const oldGarage = fromSteps(6.1, 6.3)
export const oldDrive = (pts) => pts.length < 4 && Math.hypot(pts.at(-1).x - oldGarage.x, pts.at(-1).z - oldGarage.z) < 1
export function onStairSite(x, z) {
  if (x < -6645 || x > -6605 || z < 2836 || z > 2876) return false
  const p = saryanStair.local(x, z)
  return p.z < 6 && p.z > start - laneEnd - 3 && p.x > -5.4 && p.x < 8.6
}
