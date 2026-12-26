// Parked cars that are only scenery, drawn together with all others of the city by
// carFleet.js. A car made with "drive: true" is a real one instead.
import * as T from 'three'
import { elevation } from '../elevation.js'
import { CarStand } from '../carFleet.js'
import { bodyFor, chance, dustOf, paintOf } from '../carTypes.js'

// list: [{ x, z, yaw, type, tone }], type 1 saloon, 2 hatchback, 4 jeep.
export function parkedCars(list) {
  const t = new T.Object3D()
  t.rotation.order = 'YXZ'
  const cars = list.map((c) => ({ ...c, serial: Math.round(c.x * 10) * 31 + Math.round(c.z * 10) }))
  let at = null
  return (p, range) => {
    if (at && at.range === range && Math.hypot(at.x - p.x, at.z - p.z) < 6) return
    at = { x: p.x, z: p.z, range }
    for (const c of cars) {
      const { x, z, yaw, type, tone, serial } = c
      const seen = Math.hypot(x - p.x, z - p.z) <= range
      if (seen && !c.stand) {
        const body = bodyFor(type, serial)
        const s = (c.stand = new CarStand(body, { color: tone ?? paintOf(body, chance(serial, 7)), seed: chance(serial, 8), dust: dustOf(chance(serial, 9)) }))
        const dx = Math.sin(yaw) * 1.4,
          dz = Math.cos(yaw) * 1.4
        const nose = elevation(x + dx, z + dz),
          tail = elevation(x - dx, z - dz)
        t.rotation.set(Math.atan2(tail - nose, 2.8), yaw, 0)
        s.position.set(x, (nose + tail) / 2 + 0.008, z)
        s.quaternion.copy(t.quaternion)
      }
      if (c.stand && c.stand.wanted !== seen) c.stand.show(seen)
    }
  }
}
