// The spot of a message, as a link or the server tells it: [x, z, turn°, tilt°], and
// a height for places above the street.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export function readSpot(at) {
  if (!Array.isArray(at) || at.length < 4 || at.length > 5) return null
  if (!at.every((n) => /^-?\d{1,5}(\.\d{1,3})?$/.test(n))) return null
  // Without taking lists apart: the loading screen runs this in browsers from 2019 too.
  const n = at.map(Number)
  const spot = { x: n[0], z: n[1], yaw: (n[2] * Math.PI) / 180, pitch: clamp((n[3] * Math.PI) / 180, -0.87, 0.72) }
  if (n.length > 4) spot.y = clamp(n[4], -200, 500)
  return spot
}
