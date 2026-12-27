import { nearCrossing } from './asphaltRepairs.js'
import { elevation } from './elevation.js'
import { raisedRoad } from './gorgePlan.js'

export const long = 0.62, wide = 0.36
export const random = (n) => {
  const x = Math.sin(n * 71.3 + 9.1) * 27182.8
  return x - Math.floor(x)
}

function clear(streets, own, x, z) {
  for (const e of streets.near(x, z)) {
    if (e.street === own) continue
    const u = x - e.a.x, v = z - e.a.z, t = Math.max(0, Math.min(e.length, u * e.nx + v * e.nz))
    if (Math.hypot(u - t * e.nx, v - t * e.nz) < e.street.w / 2 + 0.6) return false
  }
  return true
}

// Along each curb every 24 to 42 m, the two sides out of step. Each one looks a few
// metres up and down the street for the lowest place, where the water would stand.
export function drainSites(streets, street) {
  const { pts, w, en } = street, out = []
  if (w < 6.6 || !en || en === 'Republic Square' || raisedRoad(street)) return out
  for (const side of [-1, 1]) {
    let next = 9 + 20 * random(pts[0].x + pts[0].z * side), from = 0
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], length = Math.hypot(b.x - a.x, b.z - a.z)
      const nx = (b.x - a.x) / (length || 1), nz = (b.z - a.z) / (length || 1)
      const off = side * (w / 2 - wide / 2 - 0.05)
      while (next < from + length) {
        const target = next - from
        next += 24 + 18 * random(next + pts[0].x * side)
        let best, low = Infinity
        for (const shift of [0, 3, -3, 6, -6]) {
          const u = target + shift
          if (u < (a.links.length > 2 ? 9 : 0.5) || length - u < (b.links.length > 2 ? 9 : 0.5)) continue
          const x = a.x + nx * u - nz * off, z = a.z + nz * u + nx * off
          if (nearCrossing(streets, x, z, 0.5) || !clear(streets, street, x, z)) continue
          const y = elevation(x, z) + Math.abs(shift) * 0.002
          if (y < low) (low = y), (best = { x, z, nx, nz, seed: random(x + z) })
        }
        if (best) out.push(best)
      }
      from += length
    }
  }
  return out
}
