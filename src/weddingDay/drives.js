// For the chapters behind a wheel: where to start, the gold way, and whether you are there.
import { streets, distance } from '../streets.js'

// A place on the road, `on` metres further along the way from here to there, with the
// piece of road behind it. side: metres to the right of the middle of the street.
export function lineUp(from, to, on, side) {
  const a = streets.nearest(from.x, from.z, true), way = streets.route(a, to), out = []
  let s = 0
  for (let i = 1; i < way.length && s < on; i++) {
    const p = way[i - 1], q = way[i], l = distance(p, q)
    if (l < 0.01) continue
    const dx = (q.x - p.x) / l, dz = (q.z - p.z) / l
    for (let d = 0; d < l && s < on; d += 1.5, s += 1.5) out.push({ x: p.x + dx * d - dz * side, z: p.z + dz * d + dx * side, yaw: Math.atan2(dx, -dz) })
  }
  const last = out.at(-1)
  return { behind: out, start: { x: last.x, z: last.z, yaw: last.yaw, street: streets.nearest(last.x, last.z, true).edge.street } }
}
// The heading and the arrow of a drive. Says how far it still is.
export function guide(ui, nav, p, to, small, title) {
  const d = Math.hypot(to.x - p.x, to.z - p.z)
  ui.head(small, d < 60 ? `${title}  ·  ${Math.round(d)} m` : nav.guidance || 'Follow the gold route')
  const q = d < 70 ? to : nav.marker
  ui.where(q ? { x: q.x, y: p.y, z: q.z } : null, 2.6, q ? Math.round(Math.hypot(q.x - p.x, q.z - p.z)) + ' m' : '')
  return d
}
