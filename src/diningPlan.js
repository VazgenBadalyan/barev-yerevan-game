import { lavash } from './sites.js'

// All positions are metres in the shop's frame. The entrance faces +Z.
export const cabinetX = 2.052
export const hostTable = { x: 0, z: -9.18 }
export const tables = [
  [-2.56, -3.04, 'grill', 'dolma'],
  [2.48, -3.12, 'salad', 'soup'],
  [-2.89, -6.41, 'soup', 'grill'],
  [2.72, -6.73, 'dolma', 'salad'],
  [-7.79, -3.07, 'grill', 'soup'],
  [-7.53, -8.16, 'salad', 'dolma'],
  [-3.84, -10.72, 'dolma', 'grill'],
]

// The awning reaches the approach from Tumanyan. Keep the prompt and
// the discoverable marker in sync so a single doorway has one action.
export function lavashEntrance(p) {
  if (Math.abs(p.x - lavash.origin.x) > 8 || Math.abs(p.z - lavash.origin.z) > 8) return false
  const { x, z } = lavash.local(p.x, p.z)
  return Math.abs(x) < 1.16 && z >= 0.32 && x * x + (z - 1.65) ** 2 < 5.25 ** 2
}

export function mealResult(reward) {
  if (!reward) return null
  const clean = reward - 1
  return { clean, stars: Math.max(1, clean) }
}

export function diningCoords(p) {
  if (Math.abs(p.x - lavash.origin.x) > 24 || Math.abs(p.z - lavash.origin.z) > 24) return null
  const a = lavash.local(p.x, p.z)
  return a.x > -11.52 && a.x < 5.59 && a.z < 0.32 && a.z > -13.18 ? a : null
}
export function roomContact(x, z, r) {
  const q = lavash.local(x, z)
  if (q.z > 0.24 + r || q.z < -13.6 || q.x < -11.76 || q.x > 5.77) return null
  if (q.z > -0.32 - r) return Math.abs(q.x) + r > 0.99
  if (q.x < -11.27 + r || q.x > 5.43 - r || q.z < -12.15 + r) return true
  const hits = (x, z, w, d) => Math.abs(q.x - x) < w + r && Math.abs(q.z - z) < d + r
  return (
    hits(hostTable.x, hostTable.z, 0.87, 1.29) ||
    hits(-8.04, -11.37, 3.19, 1.63) ||
    hits(-10.69, -5.88, 0.76, 3.14) ||
    hits(3.62, -11.96, 1.9, 1.15) ||
    hits(0, -12.54, 1.85, 0.781) ||
    hits(cabinetX, -11.272, 0.355, 1.492) ||
    hits(-cabinetX, -11.272, 0.355, 1.492) ||
    hits(5.04, -6.276, 0.13, 1.434) ||
    tables.some(([x, z], i) => hits(x, z, 1.31, 0.64) || hits(x, z + (i % 2 ? -1 : 1) * 0.807, 0.27, 0.267))
  )
}
export const tableDistance = (q) => Math.hypot(q.x - hostTable.x, q.z - hostTable.z)
