// Abovyan 7/3. The short end is on Hin Yerevantsi, and the steps
// follow wall 0 towards the upper door. Keep collision and mesh in sync.
import { frame } from './sites.js'
export const marketId = 1015155504
export const flight = { offset: 0.5, run: 0.284, rise: 0.176, count: 20, landing: 1.62, width: 2.12 }
const length = Math.hypot(25.4, 21.7),
  xDir = 25.4 / length,
  zDir = 21.7 / length

export const marketStair = frame(-5931, 3298, Math.atan2(21.7, 25.4))
const end = flight.offset + flight.count * flight.run + flight.landing
const top = flight.count * flight.rise + 1.04
// Divide the sloping rail into short segments so a jump over the low end
// does not collide with an invisible wall at the height of the landing.
export const marketRails = Array.from({ length: flight.count / 4 }, (_, i) => ({
  x: flight.offset + (i * 4 + 2) * flight.run,
  z: flight.width + 0.034,
  w: flight.run * 2,
  d: 0.033,
  y: 0,
  top: 1.04 + (i + 1) * 4 * flight.rise,
}))
marketRails.push(
  { x: end - flight.landing / 2, z: flight.width + 0.034, w: flight.landing / 2, d: 0.033, y: 0, top },
  { x: end, z: flight.width / 2, w: 0.041, d: flight.width / 2, y: 0, top },
)

export function marketFloor(x, z, wheel) {
  const u = x - marketStair.origin.x,
    v = z - marketStair.origin.z
  if (u < -1.5 || u > 6.5 || v < 0 || v > 7.1) return
  const t = u * xDir + v * zDir - flight.offset,
    d = v * xDir - u * zDir
  const run = flight.count * flight.run
  if (d < 0 || d > flight.width || t < 0 || t > run + flight.landing) return
  if (wheel && t < run) {
    wheel.gradeX = (xDir * flight.rise) / flight.run
    wheel.grade = (zDir * flight.rise) / flight.run
  }
  return flight.rise * Math.min(flight.count, 1 + Math.floor(t / flight.run))
}
