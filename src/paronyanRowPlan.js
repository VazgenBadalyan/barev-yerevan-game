import { frame } from './sites.js'
import { elevation } from './elevation.js'

// Ground and geometry use the same local metres, up the steps on the
// western pavement. The site frame uses the first two vertices of edge 5.
export const bank21 = frame(-7361.75, 3318.55, -1.461442)
export const stoop = { center: 5.7, half: 1.945, n: 7, run: 0.303, rise: 0.152, foot: 3.12 }
const foot = bank21.world(stoop.center, stoop.foot)
export function bank21Base() {
  return elevation(foot.x, foot.z)
}
export function bank21Floor(x, z, wheel) {
  if (Math.abs(x - bank21.origin.x) > 6 || Math.abs(z - bank21.origin.z) > 9) return null
  const p = bank21.local(x, z),
    s = stoop
  if (p.z < -0.05 || p.z > s.foot || Math.abs(p.x - s.center) > s.half) return null
  const n = Math.floor((s.foot - p.z) / s.run)
  if (wheel && n < s.n) {
    wheel.gradeX = (Math.sin(bank21.angle) * s.rise) / s.run
    wheel.grade = (-Math.cos(bank21.angle) * s.rise) / s.run
  }
  return bank21Base() + Math.min(n + 1, s.n) * s.rise
}
