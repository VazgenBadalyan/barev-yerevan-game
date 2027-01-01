// Whether a wall in front can be climbed, and where he comes down. The walls of the city know
// their heights already, so nothing is placed by hand.
// clear(x, z, y): is there room for him with his feet at y? floor(x, z, y): what he stands on there.

// Lower than `step` he walks up. A jump gets his hands to a ledge of `highest`. Thin walls up to
// `vault` he takes in one go. Behind the wall it may go down as far as `deepest`.
export const step = 0.62, vault = 1.3, highest = 2.45, deepest = 7
const body = 0.298

function distance(p, angle, clear, most, side = 0) {
  const s = Math.sin(angle), c = Math.cos(angle), x = p.x + c * side, z = p.z - s * side
  const open = (d) => clear(x + s * d, z + c * d, p.y)
  let d = 0
  while (open(d)) if ((d += 0.05) > most) return null
  // To the centimetre.
  let near = Math.max(0, d - 0.05), far = d
  for (let i = 0; i < 3; i++) open((near + far) / 2) ? (near = (near + far) / 2) : (far = (near + far) / 2)
  return near
}

// reach: how far away it may be, more for whoever runs.
export function climbPlan(p, facing, { clear, floor }, reach = 0.6) {
  let angle = facing
  // Square to the wall, not the way he happened to run at it.
  for (let i = 0; i < 2; i++) {
    const left = distance(p, angle, clear, reach + 0.2, 0.15), right = distance(p, angle, clear, reach + 0.2, -0.15)
    if (left === null || right === null) break
    angle += Math.max(-0.7, Math.min(0.7, Math.atan((right - left) / 0.3)))
  }
  if (Math.cos(angle - facing) < 0.55) return null
  const room = distance(p, angle, clear, reach)
  if (room === null) return null
  const s = Math.sin(angle), c = Math.cos(angle)
  const at = (d) => [p.x + s * d, p.z + c * d]
  // Higher ground stops his middle, a wall his shoulders.
  const bank = floor(...at(room + 0.03), p.y + highest) > p.y + step
  const edge = room + (bank ? 0.02 : body)
  // The lowest height at which nothing is in his way any more.
  const over = at(room + 0.12)
  let low = p.y, high = p.y + highest + 0.05
  if (!clear(...over, high)) return null
  for (let i = 0; i < 9; i++) clear(...over, (low + high) / 2) ? (high = (low + high) / 2) : (low = (low + high) / 2)
  const top = Math.max(high, floor(...over, high + step))
  const height = top - p.y
  if (height < 0.3 || height > highest) return null
  // Never onto the rail of a bridge, or over it.
  if (floor(...at(edge + 2.2), top + 0.03) < top - deepest) return null
  // Along the top until he can stand, on it or behind it.
  // With something higher close behind, the narrow top in front of it will do.
  let narrow = null, gap = false
  for (let d = 0.12; d < 1.6; d += 0.08) {
    const spot = at(edge + d)
    // Not with a gap behind it that he would fall into and could not get out of.
    if (!clear(...spot, top + 0.03)) return gap ? null : narrow
    const y = floor(...spot, top + 0.03)
    if (y > top + 0.4 || top - y > deepest) return null
    const onTop = y > top - 0.35
    if (!clear(...spot, y + 0.02)) {
      if (top - y > highest) gap = true
      continue
    }
    const found = { angle, edge, height, top, x: spot[0], z: spot[1], y, far: d, onTop }
    if (!onTop || d > 0.34) return found
    narrow = found
  }
  return null
}
