// Only steer neighbours on the same pavement. Farther away the same
// authored routes stay in use, without running a city-wide pair search.
const clearance = .64
export function pavement() {
  const near = []
  let closest, steer
  function avoid(a, p, nx, nz, radius) {
    const x = p.x - a.x, z = p.z - a.z
    if (Math.abs(x) > 2.55 || Math.abs(z) > 2.55 || Math.abs(p.y - a.y) > 1.15) return
    const along = nx * x + nz * z
    if (along < -.01 || along > closest) return
    const lateral = nz * x - nx * z
    if (Math.abs(lateral) >= radius) return
    closest = along
    // Meeting head on, both keep to their own right. If already offset,
    // keep passing on the open side without zigzagging.
    const sign = lateral > .035 ? -1 : 1
    steer = sign * Math.min(1.65, (radius + .11 - Math.abs(lateral)) / Math.max(.35, along))
  }
  function wouldBump(a, p, dx, dz, radius) {
    const x = p.x - a.x, z = p.z - a.z
    if (Math.abs(x) > 1 || Math.abs(z) > 1 || Math.abs(p.y - a.y) > 1.15) return false
    // A walker who starts in an overlap may still separate.
    return x * dx + z * dz > 0 && (x - dx) ** 2 + (z - dz) ** 2 < radius * radius
  }
  function walk(person, player, dt, target, speed, floorAt) {
    const a = person.body.pos
    const x = target.x - a.x, z = target.z - a.z
    const length = Math.hypot(x, z)
    if (dt <= 0 || speed <= 0 || length < .001) return 0
    const nx = x / length, nz = z / length
    closest = 2.12
    steer = 0
    avoid(a, player, nx, nz, .87)
    for (const b of near) if (b !== person) avoid(a, b.body.pos, nx, nz, .74)
    const turn = steer ? person.detour || steer : 0
    const factor = Math.min(length, speed * dt) / Math.sqrt(1 + turn * turn)
    const dx = (nx + nz * turn) * factor, dz = (nz - nx * turn) * factor
    person.room = Math.max(0, (person.room || 0) - dt)
    // Probe ahead at walking intervals. Use the same lookup as a pedestrian
    // returning from a water fight, including parked cars and market stalls.
    if (!person.room || (person.bearing || 0) * turn < 0) {
      const radius = Math.min(length, .31 + speed * .14) / Math.sqrt(1 + turn * turn)
      const px = (nx + nz * turn) * radius, pz = (nz - nx * turn) * radius
      const next = floorAt(a.x + px, a.z + pz, a.y)
      if (next == null) {
        person.detour = 0
        if (steer && floorAt(a.x + (nx - nz * steer) * radius, a.z + (nz + nx * steer) * radius, a.y) != null) {
          person.detour = -steer
        }
        return 0
      }
      person.bearing = turn
      person.room = .12
      if (!steer || person.detour * steer > 0) person.detour = 0
    }
    if (wouldBump(a, player, dx, dz, .76)) return 0
    for (const b of near) if (b !== person && wouldBump(a, b.body.pos, dx, dz, clearance)) return 0
    a.x += dx
    a.z += dz
    person.course = Math.atan2(dx, dz)
    return Math.min(length / dt, speed)
  }
  return { near, walk }
}
