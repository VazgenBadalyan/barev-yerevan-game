import { distance, east, south } from './streets.js'
import { adontsDrop, cascadeDrop } from './sites.js'

// Select the uphill carriageway at Saralanj, then the northbound side of
// Azatutyan. Keep each guide until the driver has reached that part of town.
export function scenic(map, p, q) {
  if (q.via || distance(p, cascadeDrop) > 1280 || p.z < south - 858) return q
  const home = distance(q, adontsDrop) < 35
  if (!home && distance(q, { x: east + 148, z: south - 1206 }) > 12) return q
  const via = [map.nearest(east + 740, south - 991)]
  if (home) via.push(map.nearest(east + 197.2, south - 1272.5))
  return { ...q, via }
}
export function roadTrip(map, p, q) {
  const path = []
  let a = p
  for (const b of [...(q.via || []), q]) {
    const leg = map.route(a, b)
    if (!leg.length) return []
    path.push(...(path.length ? leg.slice(1) : leg))
    a = b
  }
  return path
}
// Follow a multi-turn path from the curb to a park or courtyard. Once on
// that path, keep only the bends ahead, even after leaving the road behind.
export function walkingLeg(p, drop, walk) {
  let best = 7,
    next = -1
  for (let i = 0; i < walk.length; i++) {
    const a = i ? walk[i - 1] : drop,
      b = walk[i]
    const dx = b.x - a.x,
      dz = b.z - a.z
    const t = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1)))
    const d = Math.hypot(p.x - a.x - dx * t, p.z - a.z - dz * t)
    if (d <= best) {
      best = d
      next = i
    }
  }
  if (next === -1) return null
  if (next < walk.length - 1 && distance(p, walk[next]) < 2) next++
  return [{ x: p.x, z: p.z }, ...walk.slice(next)]
}

export function nextTurn(path) {
  if (!path.length) return { text: 'No through route here · M  Map', point: null }
  let d = 0,
    turn = '',
    meters = 0,
    point = path.at(-1)
  const fmt = (m) => (m >= 1000 ? (m / 1000).toFixed(1) + ' km' : Math.max(5, 5 * Math.round(m / 5)) + ' m')
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i]
    d += distance(a, b)
    if (turn || i === path.length - 1 || d < 3) continue
    let j = i + 1,
      k = i - 1
    while (j < path.length - 1 && distance(b, path[j]) < 9) j++
    while (k > 0 && distance(b, path[k]) < 9) k--
    const u = path[k],
      v = path[j]
    const angle = Math.atan2(v.z - b.z, v.x - b.x) - Math.atan2(b.z - u.z, b.x - u.x)
    if (Math.cos(angle) > 0.69 || distance(v, b) < 2) continue
    const degree = b.degree ?? b.links?.length
    if (!degree || (degree < 3 && Math.cos(angle) > 0.1)) continue
    const c = path[i + 1]
    const road = b.outgoing ?? (b.links?.find((l) => l.to === c)?.edge || c.edge)?.street.en
    turn = (Math.sin(angle) > 0 ? '↱ Right' : '↰ Left') + ' in ' + fmt(d)
    if (road) turn += ' · ' + road.replace(/ (Street|Avenue|Highway)$/, '')
    meters = d
    point = b
  }
  return { text: turn && meters < 400 ? turn : '↑  Follow gold · ' + fmt(d) + ' left', point }
}
