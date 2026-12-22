import { frame } from './sites.js'
import { elevation } from './elevation.js'

// Centre of the courtyard seen from the Kond panorama. All steps,
// furnishings and walking targets share this frame on the sloping lot.
export const vineCourt = frame(-7117.36, 3456.64, 0)
const origin = vineCourt.origin
export const courtDatum = elevation(origin.x, origin.z)
export const courtGrade = (u, v) => elevation(origin.x + u, origin.z + v) - courtDatum
export const courtStairs = [-3.071, 1.186].map((x, i) => {
  const z = i ? -1.65 : -1.859
  const count = i ? 8 : 7
  const y = courtGrade(x, z)
  return { x, z, y, count, depth: (3.491 + z) / count, rise: (1.661 - y) / count }
})
export function onCourtStep(x, z) {
  if (Math.abs(x - origin.x) > 4 || z > origin.z - 1.616 || z < origin.z - 3.955) return
  for (const step of courtStairs) {
    if (Math.abs(x - origin.x - step.x) > 0.601 || z > origin.z + step.z) continue
    const k = Math.min(step.count, 1 + Math.floor((step.z - (z - origin.z)) / step.depth))
    return courtDatum + step.y + k * step.rise
  }
}
export function vinePaving(c, x, z, r) {
  if (Math.abs(x - origin.x) > r + 12 || Math.abs(z - origin.z) > r + 12) return
  c.save()
  c.translate(origin.x, origin.z)
  c.beginPath()
  c.moveTo(-8.2, -0.64)
  for (const p of [
    [-3.8, -4.3],
    [2.11, -4.3],
    [2.11, -1.449],
    [6.87, -1.36],
    [6.87, 1.109],
    [2.64, 1.19],
    [2.38, 6.532],
    [2.02, 11.48],
    [-6.2, 10.75],
    [-6.713, 3.08],
    [-8.222, 3.08],
  ])
    c.lineTo(...p)
  c.closePath()
  c.clip()
  c.fillStyle = '#afa69a'
  c.fillRect(-9, -5, 17, 18)
  c.fillStyle = '#958874'
  c.fillRect(-3.87, -3.68, 0.739, 9.501)
  c.fillRect(0.62, 3.269, 2.276, 5.45)
  c.lineWidth = 0.046
  c.strokeStyle = '#7c746b'
  for (let i = -2; i < 7; i++) {
    c.beginPath()
    c.moveTo(-8, i * 1.874)
    for (let j = -7; j <= 6; j++) c.lineTo(j, i * 1.874 + 0.112 * Math.cos(i + 4 * j))
    c.stroke()
  }
  c.restore()
}
const block = (x, z, w, d, h) => ({
  x,
  z,
  w: w / 2,
  d: d / 2,
  y: courtDatum + courtGrade(x, z) - 0.29,
  top: courtDatum + courtGrade(x, z) + h,
})
export const vineObstacles = [
  block(-0.936, -3.341, 2.78, 0.874, 0.7),
  block(-0.957, -1.41, 0.105, 0.105, 4.21),
  block(-7.367, 1.34, 0.814, 2.377, 0.601),
  block(-6.079, 4.996, 0.613, 1.134, 0.33),
  block(2.95, -1.02, 1.328, 0.465, 0.803),
  block(1.06, 4.581, 0.383, 0.389, 3.471),
  block(1.327, 7.737, 0.71, 1.669, 0.715),
  block(-0.158, 10.481, 0.687, 0.603, 3.301),
  ...courtStairs.flatMap((s) =>
    [-1, 1].map((sign) => block(s.x + sign * 0.594, (s.z - 3.89) / 2, 0.036, 3.89 + s.z, 1.931)),
  ),
]
export function inVineCourt(p) {
  const x = p.x - origin.x,
    z = p.z - origin.z
  return (x >= -8.11 && x < 5.37 && z > -5 && z < 10.82) || (x > -10.6 && x < -0.92 && z > -15 && z <= -1.45)
}
