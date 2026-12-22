import { frame } from './sites.js'

// Midpoints of the two mapped carriageways at the two abutments.
// X runs from Arabkir to Davtashen. Y is the interpolated road surface,
// estimated from the terrain at the two ends of the viaduct.
export const davtashen = frame(-7846.475, 264.05, Math.atan2(-410.6, -278.35))
export const span = 496.1, halfWidth = 14.3, datum = 85.05, slope = -27.32 / span
export const deckHeight = u => datum + slope * u
const dx = Math.cos(davtashen.angle), dz = Math.sin(davtashen.angle)
export function davtashenDeck(x, z, pad = 0) {
  const a = x - davtashen.origin.x, b = z - davtashen.origin.z
  if (Math.abs(b) > 218 + 2 * pad || Math.abs(a) > 153 + 2 * pad) return
  const u = a * dx + b * dz
  if (Math.abs(u) <= span / 2 + pad && Math.abs(b * dx - a * dz) <= halfWidth + pad)
    return deckHeight(u)
}
export function deckGrade(wheel) {
  wheel.gradeX = -slope * dx
  wheel.grade = -slope * dz
}
