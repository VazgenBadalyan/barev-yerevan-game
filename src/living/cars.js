// Hand-placed cars share the yard pool. A "drive: true" car is in the garage from the start.
import { spaces } from '../parkingSpaces.js'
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
  const stands = new Map()
  const lot = { cars, stands, change(i, vacant) {
    const c = cars[i]
    c.vacant = vacant
    if (c.wall) c.wall.ceiling = vacant ? Infinity : null
    c.stand?.show(false)
    stands.delete(i)
    at = null
  } }
  spaces.add(lot)
  const show = (p, range) => {
    if (at && at.range === range && Math.hypot(at.x - p.x, at.z - p.z) < 6) return
    at = { x: p.x, z: p.z, range }
    for (const [i, c] of cars.entries()) {
      const { x, z, yaw, type, tone, serial } = c
      const seen = !c.vacant && Math.hypot(x - p.x, z - p.z) <= range
      if (seen && !c.stand) {
        const body = bodyFor(type, serial)
        c.look = { color: tone ?? paintOf(body, chance(serial, 7)), seed: chance(serial, 8), dust: dustOf(chance(serial, 9)) }
        const s = (c.stand = new CarStand(body, c.look))
        const dx = Math.sin(yaw) * 1.4,
          dz = Math.cos(yaw) * 1.4
        const nose = elevation(x + dx, z + dz),
          tail = elevation(x - dx, z - dz)
        t.rotation.set(Math.atan2(tail - nose, 2.8), yaw, 0)
        s.position.set(x, (nose + tail) / 2 + 0.008, z)
        s.quaternion.copy(t.quaternion)
      }
      if (c.stand && c.stand.wanted !== seen) {
        c.stand.show(seen)
        if (seen) stands.set(i, c.stand)
        else stands.delete(i)
      }
    }
  }
  show.bindWalls = walls => {
    for (const c of cars) {
      c.wall = walls.find(o => o.x === c.x && o.z === c.z)
      if (c.wall) c.wall.ceiling = c.vacant ? Infinity : null
    }
  }
  show.retire = () => {
    spaces.remove(lot)
    for (const stand of stands.values()) stand.show(false)
    stands.clear()
  }
  return show
}
