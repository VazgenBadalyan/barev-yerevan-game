// Brings the plan of parked cars (carKerb.js) to life around the player. They are
// pictures first. The nearest ones have a real car standing in them, unseen: one
// bumps into it, may open it and drive away, and only then the picture gives way.
import * as T from 'three'
import { phone } from './engine.js'
import { streets, inCentre } from './streets.js'
import { alignToRoad, elevation } from './elevation.js'
import { CarStand } from './carFleet.js'
import { cityCar } from './carRig.js'
import { chassis } from './dynamics.js'
import { spaces } from './parkingSpaces.js'
import { cityKerbs } from './carTraffic.js'

const reach = phone ? 105 : 172
const pool = 22
// A walker is asked to get in only when he stands right beside a car. The others lie
// below the street with a longer roof: the same height for the camera, but no sign.
const depth = 3.05

export function parkedAlongKerbs(fleet) {
  const spares = []
  for (let k = 0; k < pool; k++) {
    const car = cityCar('astra', { model: 1, serial: 5000 + k, preset: k % 5 })
    car.pos.set(-9100 - k * 8, 0, 7100)
    car.group.visible = false
    const entry = { car, kerb: true, speed: 0, rolling: 0, spot: null, low: false }
    entry.home = car.pos.clone()
    // Called when it is pushed or when somebody gets in.
    entry.wake = () => {
      latest = entry
      wake(entry)
    }
    spares.push(entry)
    fleet.push(entry)
  }
  const shown = new Map(), // key -> { spot, stand }
    taken = new Set(),
    loose = []
  let plan = null,
    at = null,
    last = null,
    edges = [],
    latest = null,
    clock = 0

  function sink(entry, low) {
    if (entry.low === low) return
    entry.low = low
    entry.car.pos.y += low ? -depth : depth
    entry.car.roof += low ? depth : -depth
  }
  function wake(entry) {
    const { spot, car } = entry
    if (!spot) return
    sink(entry, false)
    entry.spot = null
    taken.add(spot.key)
    const picture = shown.get(spot.key)
    if (picture) {
      picture.stand.show(false)
      shown.delete(spot.key)
    }
    car.group.visible = true
    car.lights(false)
    loose.push({ entry, key: spot.key })
  }
  function fill(p, garage) {
    const next = cityKerbs(garage)
    if (plan !== next) {
      plan = next
      plan.empty = taken
      last = at = null
    }
    if (!last || Math.hypot(p.x - last.x, p.z - last.z) > 22) {
      last = { x: p.x, z: p.z }
      const found = new Set()
      for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (const e of streets.near(p.x + 64 * i, p.z + 64 * j)) found.add(e)
      edges = [...found]
      const wanted = new Set()
      for (const e of edges)
        for (const s of plan.spots(e)) {
          if (taken.has(s.key) || Math.hypot(s.x - p.x, s.z - p.z) > reach) continue
          wanted.add(s.key)
          if (!shown.has(s.key)) shown.set(s.key, { spot: s, stand: null })
        }
      for (const [key, q] of shown)
        if (!wanted.has(key)) {
          q.stand?.show(false)
          shown.delete(key)
        }
    }
    // A few new pictures in each frame, the closest streets were there before.
    let made = 0
    for (const q of shown.values()) {
      if (q.stand) continue
      const { spot } = q
      const stand = new CarStand(spot.body, spot)
      lay(spot, stand)
      stand.show(true)
      q.stand = stand
      if (++made > 40) break
    }
  }
  // A mission may put its car down where one is parked: the picture makes room.
  function room(garage, active) {
    for (const [key, { spot, stand }] of shown)
      for (const c of garage) {
        if (c === active || c.hit) continue
        const dx = c.pos.x - spot.x,
          dz = c.pos.z - spot.z
        if (Math.abs(dx) > 5 || Math.abs(dz) > 5) continue
        if (Math.abs(dx * spot.edge.nx + dz * spot.edge.nz) > 4.1 || Math.abs(dz * spot.edge.nx - dx * spot.edge.nz) > 1.55) continue
        stand?.show(false)
        shown.delete(key)
        taken.add(key)
        for (const entry of spares)
          if (entry.spot === spot) {
            sink(entry, false)
            entry.spot = null
            entry.car.pos.copy(entry.home)
          }
        break
      }
  }
  const model = new T.Object3D()
  model.rotation.order = 'YXZ'
  function lay(spot, to) {
    model.position.set(spot.x, elevation(spot.x, spot.z) + 0.008, spot.z)
    model.rotation.set(0, spot.yaw, 0)
    alignToRoad({ pos: model.position, group: model })
    to.position.copy(model.position)
    to.quaternion.copy(model.quaternion)
  }
  // Real cars go where the player is, or where he drives to.
  function lend(p, velocity, garage, active) {
    if (at && (spares.length || active || at.walking) && Math.hypot(p.x - at.x, p.z - at.z) < 2.5) return
    at = { x: p.x, z: p.z, walking: !active }
    const ahead = velocity ? 0.9 : 0,
      cx = p.x + (velocity?.x ?? 0) * ahead,
      cz = p.z + (velocity?.z ?? 0) * ahead
    const list = []
    for (const { spot, stand } of shown.values()) {
      if (!stand) continue
      const d = Math.min(Math.hypot(spot.x - p.x, spot.z - p.z) * 1.6, Math.hypot(spot.x - cx, spot.z - cz))
      if (d < (velocity ? 60 : 32)) list.push([d, spot, stand])
    }
    // Leave a slot for a nearby kerb, even after filling the pool in one lot.
    if (list.length && !spares.length && !active) makeRoom(p, garage)
    list.sort((a, b) => a[0] - b[0])
    const want = new Map(list.slice(0, spares.length).map(([, spot, stand]) => [spot.key, [spot, stand]]))
    const free = []
    for (const entry of spares) {
      if (entry.spot && want.has(entry.spot.key)) want.delete(entry.spot.key)
      else free.push(entry)
    }
    for (const entry of free) {
      const next = want.values().next().value
      if (!next) {
        if (entry.spot) {
          sink(entry, false)
          entry.spot = null
          entry.car.pos.copy(entry.home)
        }
        continue
      }
      const [spot, stand] = next
      want.delete(spot.key)
      assign(entry, spot, stand, spot)
    }
  }

  function assign(entry, spot, stand, look) {
    sink(entry, false)
    entry.spot = spot
    const { car } = entry
    car.become(stand.body, look)
    car.pos.copy(stand.position)
    car.group.quaternion.copy(stand.quaternion)
    car.group.visible = false
    Object.assign(car.body, { vertical: 0, pitchRate: 0, rollRate: 0, hang: 0, clearance: 0, load: 1 })
    return car
  }

  function recycle(k, garage) {
    const { entry, key } = loose[k]
    const { car } = entry
    const i = garage.indexOf(car)
    if (i >= 0) garage.splice(i, 1)
    if (!fleet.includes(entry)) fleet.push(entry)
    loose.splice(k, 1)
    taken.delete(key)
    spaces.release(key)
    // A recycled slot may have been stalled, skidding or lying on its side.
    car.body = chassis()
    car.group.visible = false
    car.pos.copy(entry.home)
    entry.spot = null
    spares.push(entry)
    at = last = null
  }

  // Prefer the most distant idle car. Never reclaim the last ride or a moving car.
  function makeRoom(p, garage) {
    let index = -1, far = -1
    for (let k = 0; k < loose.length; k++) {
      const { entry } = loose[k]
      if (entry === latest || entry.car.hit) continue
      const d = Math.hypot(entry.car.pos.x - p.x, entry.car.pos.z - p.z)
      if (d > far) { index = k; far = d }
    }
    if (index >= 0) recycle(index, garage)
    return index >= 0
  }

  // Only entering a yard car needs a slot. The fixed fleet already participates
  // in impacts, headlights and traffic, so don't append another physics car.
  function borrow({ parked, stand }, garage) {
    let index = -1, far = -1
    for (let k = 0; k < spares.length; k++) {
      const entry = spares[k]
      if (entry.car.hit || !fleet.includes(entry)) continue
      if (!entry.spot) { index = k; break }
      const d = Math.hypot(entry.spot.x - parked.x, entry.spot.z - parked.z)
      if (d > far) { index = k; far = d }
    }
    if (index < 0) {
      if (!makeRoom(parked, garage)) return null
      index = spares.length - 1
    }
    const [entry] = spares.splice(index, 1)
    at = null
    return assign(entry, { key: spaces.take(parked) }, stand, parked.look)
  }

  return {
    get plan() {
      return plan
    },
    shown,
    borrow,
    update(dt, p, active, garage, velocity) {
      if (!inCentre(p.x, p.z)) return
      fill(p, garage)
      for (let k = spares.length - 1; k >= 0; k--) {
        const entry = spares[k]
        if (entry.spot && entry.car.hit) {
          // It stays the way it was pushed.
          entry.car.hit.line = null
          spares.splice(k, 1)
          wake(entry)
        } else if (!fleet.includes(entry)) spares.splice(k, 1)
      }
      const fast = active && velocity && Math.hypot(velocity.x, velocity.z) > 2
      lend(p, fast ? velocity : null, garage, active)
      for (const entry of spares) {
        if (!entry.spot) continue
        const { x, z, yaw } = entry.spot,
          dx = p.x - x,
          dz = p.z - z,
          along = Math.abs(dx * Math.sin(yaw) + dz * Math.cos(yaw)),
          across = Math.abs(dx * Math.cos(yaw) - dz * Math.sin(yaw))
        const beside = across < 1.85 && along < 2.9
        sink(entry, !active && !(beside || (entry.low === false && across < 2.05 && along < 3.1)))
      }
      if ((clock -= dt) < 0) {
        clock = 0.5
        room(garage, active)
      }
      // Moved cars stay where they were left until nobody can see them any more.
      for (let k = loose.length - 1; k >= 0; k--) {
        const { entry } = loose[k],
          { car } = entry
        const far = Math.hypot(car.pos.x - p.x, car.pos.z - p.z)
        if (far < reach + 30 || car === active || car.hit) continue
        // The car somebody drove last stays his.
        if (entry !== latest) recycle(k, garage)
      }
    },
  }
}
