import { elevation } from './elevation.js'

// A building can have several pieces, including a freestanding shop or a
// driveway cut through the middle. Never substitute a different ring by ID.
export function plotId(b, east, south) {
  const p = b.plotOrigin ?? b.pts[0]
  return [b.id, Math.round((p.x - east) * 10), Math.round((p.z - south) * 10)].join(',')
}

function pavement(net, x, z, y) {
  if (net.solid(x, z, y) || net.contact(x, z, 0.71, y)) return false
  // Use the same projected road widths as the driving and pedestrian systems.
  for (const e of net.near(x, z)) {
    const u = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
    if ((x - e.a.x - u * e.nx) ** 2 + (z - e.a.z - u * e.nz) ** 2 < (e.street.w / 2 + 0.87) ** 2) return false
  }
  return true
}
// Prefer the address side. A narrow court or a party wall can put that
// view inside another house. Try both curbs by other visible elevations.
// Return no view where the mapped streets cannot offer a safe approach.
export function plotVisit(net, b) {
  if (!b || b.courtOnly || b.type === 'underground') return
  const { profile: p, pts } = b
  // The bakery's address plate is on the lane. Its counter is on
  // Demirchyan and stands above the sight line to the low roof datum.
  const bakery = b.id === 1344566106
  // The car wash faces the service drive, beside its narrow address wall.
  // Approach the mall from Arshakuniats. The nearest wall along
  // entrance C leads onto the one-way ramp into underground parking.
  const mall = b.id === 33771226 && b.overRoad
  const front = mall ? 0 : bakery || b.id === 1042654424
    ? 2
    : ((p?.southeast || p?.plaza || p?.noragyugh || p?.aygestan || p?.core || p?.downtown || p?.southwest)
        ?.front ?? p?.front)
  const sign =
    p?.sign ||
    Math.sign(
      pts.reduce((sum, a, i) => {
        const d = pts[(i + 1) % pts.length]
        return sum + a.z * d.x - a.x * d.z
      }, 0),
    )
  const faces = pts
    .map((a, i) => {
      const d = pts[(i + 1) % pts.length],
        dx = d.x - a.x,
        dz = d.z - a.z,
        w = Math.hypot(dx, dz)
      return { i, w, x: a.x + dx / 2, z: a.z + dz / 2, nx: (-sign * dz) / w, nz: (sign * dx) / w }
    })
    .filter((f) => f.w > 1.39)
    .sort((a, d) => Number(d.i === front) - Number(a.i === front) || d.w - a.w)
  for (const f of faces.slice(0, 10)) {
    const foot = elevation(f.x, f.z),
      wallY = foot + (bakery ? 1.94 : Math.min(b.h * 0.45, 4.8))
    const nearest = net.nearest(f.x, f.z, false, foot)
    if (!nearest || nearest.d > 62) continue
    const { edge: e } = nearest
    const out = Math.sign(f.nx * e.nz - f.nz * e.nx) || 1
    const radius = e.street.w / 2 + 1.58
    // At 41/2 the direct line crosses the grove. Look between two
    // mature trunks from the same pavement, still using all safety checks.
    const offsets = b.id === 827838817 ? [7.2, 3.4, 0, -3.4, -7.2] : [0, 3.4, -3.4, 7.2, -7.2]
    for (const shift of offsets) {
      for (const side of [1, -1]) {
        // Here the nearest road centreline belongs to the side alley.
        // Try the pavement directly opposite the hatch before the usual curbs.
        const hatch = bakery && f.i === front && shift === 0 && side === 1
        const x = hatch ? f.x + 3.86 * f.nx : nearest.x + shift * e.nx + side * out * radius * e.nz
        const z = hatch ? f.z + 3.86 * f.nz : nearest.z + shift * e.nz - side * out * radius * e.nx
        const dx = f.x - x,
          dz = f.z - z,
          range = Math.hypot(dx, dz)
        if (range < 3.13 || range > 68 || -dx * f.nx - dz * f.nz < range * 0.34) continue
        const floor = elevation(x, z)
        const shelter = b.yardUse?.pavilion
        if (shelter) {
          // For an open structure, the comparison point should also allow
          // the player to walk straight in between the posts and seats.
          const count = Math.ceil(Math.hypot(shelter.x - x, shelter.z - z) / 0.11)
          let blocked = false
          for (let j = 1; j <= count && !blocked; j++) {
            const u = x + ((shelter.x - x) * j) / count,
              v = z + ((shelter.z - z) * j) / count
            const grade = elevation(u, v)
            blocked = net.solid(u, v, grade) || !!net.contact(u, v, 0.38, grade)
          }
          if (blocked) continue
        }
        if (!pavement(net, x, z, floor)) continue
        const eye = { x, z, y: floor + 1.73 }
        const dir = { x: dx / range, z: dz / range, y: (wallY - eye.y) / range }
        if (net.rayDistance(eye, dir, range) < range - 0.22) continue
        if (net.rayDistance(eye, { x: -dir.x, z: -dir.z, y: 0.14 }, 2.25) < 1.18) continue
        const road = net.nearest(x, z, false, floor)
        if (road.d < road.edge.street.w / 2 + 0.8) continue
        // Do not drop the player on the wrong side of a fence.
        if (
          net.rayDistance(eye, { x: (road.x - x) / road.d, z: (road.z - z) / road.d, y: 0 }, road.d) <
          road.d - 0.1
        )
          continue
        const pitch = Math.max(
          -0.28,
          Math.min(0.49, Math.atan2(foot + (bakery ? 1.94 : Math.min(b.h * 0.43, 11.4)) - eye.y, range + 2)),
        )
        return {
          x,
          z,
          visit: true,
          pitch,
          yaw: shelter ? Math.atan2(shelter.x - x, z - shelter.z) : Math.atan2(dx, -dz),
          face: f.i,
        }
      }
    }
  }
}
