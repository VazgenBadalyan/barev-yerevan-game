import { plazaPoint } from './republicPlan.js'

// Eight steps of basalt before the History Museum: one list for the eye and the foot.
export const steps = { x: 7.5, z: -142, way: -0.044, first: 2.155, run: 0.33, rise: 0.148, count: 8, wide: 73.7 }
const c = Math.cos(steps.way), s = Math.sin(steps.way)
// Height of the tread, of the walk behind it, or undefined anywhere else.
export function museumTread(x, z) {
  if (x < -6190 || x > -6050 || z < 3660 || z > 3790) return
  const [u, v] = plazaPoint({ x, z })
  const a = (u - steps.x) * c + (v - steps.z) * s, d = (v - steps.z) * c - (u - steps.x) * s
  if (d < -2.6 || Math.abs(a) > steps.wide / 2) return
  const down = Math.max(0, Math.ceil((d - steps.first - steps.run) / steps.run))
  return down < steps.count ? steps.rise * (steps.count - down) : undefined
}
