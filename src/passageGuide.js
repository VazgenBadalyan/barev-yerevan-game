import poses from './passageStops.json' with { type: 'json' }
import details from './passageStories.json' with { type: 'json' }

// Keep the existing street and entrance markers. The new marker sits on
// the lintel above the actual drive, a few metres in from the shop signs.
export function passageGuide(q) {
  const entry = details[q.way],
    view = poses[q.way]
  if (!entry || !view) return
  return { name: entry[0], text: entry[1], view }
}
export function passageVisit(q) {
  const view = poses[q.way]
  if (!view) return
  const [u, v, angle, pitch] = view
  return { x: u - 6000, z: v + 3000, yaw: (angle * Math.PI) / 180, pitch, visit: true }
}
export function passageStops(net) {
  const stops = []
  for (const q of net.passages || []) {
    const card = passageGuide(q),
      pose = passageVisit(q)
    if (!card || !pose) continue
    const a = q.face ? q.exit : q.entry,
      b = q.face ? q.entry : q.exit
    const yaw = Math.atan2(b.x - a.x, a.z - b.z)
    const drop = net.nearest(a.x, a.z, false, q.grade)
    stops.push({
      ...pose,
      name: card.name,
      walk: [pose],
      drop: { ...drop, x: a.x - Math.sin(yaw) * 4.3, z: a.z + Math.cos(yaw) * 4.3, yaw },
      guide: q.rise ? 'Walk through the arch' : 'Walk through the passage',
    })
  }
  return stops
}
