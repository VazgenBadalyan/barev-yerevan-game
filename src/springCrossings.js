// Centres and road tangents at the four pedestrian crossings on the
// Seven Springs walk. Keep a queue back from the walker in either lane.
const abovyan = { x: -6139.8, z: 3662.6, dx: -0.68, dz: 0.733 }
const abovyanNorth = { x: -6092.9, z: 3611.8, dx: -0.67, dz: 0.742 }
const aram = { x: -6102.8, z: 3609.8, dx: -0.74, dz: -0.67 }
const nalbandyan = { x: -5986.2, z: 3709.7, dx: 0.794, dz: -0.608 }

function crossing(street, p) {
  if (p.x < -6166 || p.x > -5960 || p.z < 3582 || p.z > 3736) return
  const q = street === 'Abovyan Street' ? (p.z < 3635 ? abovyanNorth : abovyan)
    : street === 'Aram Street' ? aram
      : street === 'Nalbandyan Street' ? nalbandyan : null
  if (!q || Math.abs(p.z - q.z) > 26 || Math.abs(p.x - q.x) > 26) return
  if (Math.abs((p.x - q.x) * q.dz - (p.z - q.z) * q.dx) < 6) return q
}

const along = (q, p) => (p.x - q.x) * q.dx + (p.z - q.z) * q.dz
const line = 5.4
export function clearOfSpringWalk(street, pos) {
  const q = crossing(street, pos)
  return !q || Math.abs(along(q, pos)) > line
}

// A boosted sprint reaches the kerb before a van can clear the far lane.
// Look along the walker's current course, never past a stationary pedestrian.
function approaching(q, walker, velocity) {
  if (!walker) return false
  const x = walker.x - q.x, z = walker.z - q.z
  if (Math.abs(x) > 30 || Math.abs(z) > 30) return false
  const a = along(q, walker), b = x * q.dz - z * q.dx
  if (Math.abs(a) < 5 && Math.abs(b) < 11) return true
  if (!velocity) return false
  const speed2 = velocity.x ** 2 + velocity.z ** 2
  if (speed2 < 1) return false
  const t = Math.min(1.65, -(x * velocity.x + z * velocity.z) / speed2)
  if (t <= 0) return false
  const u = x + velocity.x * t, v = z + velocity.z * t
  return u * u + v * v < 100
}

export function springWalkRoom(street, pos, dx, dz, walker, room, velocity) {
  const q = crossing(street, pos)
  if (!q) return room
  const d = -along(q, pos) * Math.sign(dx * q.dx + dz * q.dz)
  // A car already on the crossing should roll out of it.
  if (d < line || d > 25) return room
  if (room < d + line || approaching(q, walker, velocity)) return Math.min(room, d - line)
  return room
}
