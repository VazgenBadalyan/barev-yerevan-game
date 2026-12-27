// Buses, trolleybuses and minibuses: long bodies with a stop at every post. The
// game's own collision knows only cars, so unseen cars drive along inside a bus.
import { CarStand } from './carFleet.js'
import { hiddenCar } from './carRig.js'
import { boardSeed } from './busLines.js'
import { busLook, chance, measures, nameOf } from './carTypes.js'

const { max, min } = Math

// Which ones, in the order in which they come out.
export const lines = ['bus12', 'trolley', 'bus8', 'minibus', 'bus12', 'trolley', 'minibus', 'bus8']
const drop = 3.2,
  depth = 40

export function busFleet() {
  const out = []
  for (const [k, body] of lines.entries()) {
    const size = measures(body)
    // The middle of the bus drives like any car of the traffic, the picture follows it.
    const mid = hiddenCar(size.roof)
    const seed = chance(k, 71)
    const stand = new CarStand(body, { ...busLook(body, k), seed: boardSeed(6 + (k % 6), k) })
    if (body === 'trolley') stand.travel[2] = 9
    const half = size.long / 2 - 2.28
    const parts = (size.long > 7 ? [half, 0, -half] : [half, -half]).map((d) => ({ d, car: hiddenCar(size.roof) }))
    // Another direction, another board, and other people inside.
    const board = (n) => {
      stand.traits[0] = boardSeed(n, k)
      stand.changed = true
    }
    let tick = 0,
      last = null,
      yaw = null,
      sunk = false
    mid.long = size.long
    mid.wide = size.wide
    mid.name = nameOf(body)
    mid.body.clearance = 1
    const entry = { car: mid, bus: body, central: true, speed: 6.6 + seed, long: size.long, stand, parts, board, wires: 0 }
    Object.defineProperty(mid, 'lamps', {
      get: () => size.lamps.map((v, j) => (j % 3 === 1 ? v + (sunk ? depth : 0) : v)),
    })
    mid.update = function (dt, speed, turn, stopping) {
      const h = max(dt, 0.001),
        soft = 1 - Math.exp(-dt * 4)
      const push = last == null ? 0 : max(-6, min(6, (speed - last) / h))
      const da = yaw == null ? 0 : this.group.rotation.y - yaw
      const swing = max(-1, min(1, Math.atan2(Math.sin(da), Math.cos(da)) / h))
      last = speed
      yaw = this.group.rotation.y
      stand.pitch += (max(-0.008, min(0.012, -push * 0.0022)) - stand.pitch) * soft
      stand.roll += (max(-0.03, min(0.03, speed * swing * 0.007)) - stand.roll) * soft
      stand.spin = (stand.spin + (speed * dt) / size.wheel) % (Math.PI * 2)
      stand.steer += (turn * 0.5 - stand.steer) * (1 - Math.exp(-dt * 7))
      stand.blur = max(0, min(1, (speed - 7) / 9))
      tick += dt
      const on = tick % 0.76 < 0.42 ? 1 : 0
      stand.left = this.signal === -1 || this.signal === 2 ? on : 0
      stand.right = this.signal === 1 || this.signal === 2 ? on : 0
      stand.lights = 1
      stand.brake = stopping ? 1 : 0
      this.braking = stopping
      if (body === 'trolley') {
        // The poles run on the wires over the kerb side, or lie down where there are none.
        const want = entry.wires ? max(-2.4, min(2.4, entry.lat - entry.wires)) : 0
        stand.travel[0] += (want - stand.travel[0]) * soft
        stand.travel[1] += ((entry.wires ? 0 : -2.1) - stand.travel[1]) * soft * 0.6
      }
    }
    // Before the traffic moves: everything back up to the road.
    entry.rise = () => {
      if (sunk) mid.pos.y += depth
      sunk = false
      // A bus is not pushed around by a car, it stops with its warning lights on.
      if (!mid.hit && !parts.some(({ car }) => car.hit)) return
      mid.hit = null
      for (const { car } of parts) car.hit = null
      if (!entry.edge) return
      entry.stopped = true
      entry.rolling = 0
      entry.rest = 5
    }
    // And after it: the picture and the unseen cars come along. While somebody walks
    // they lie under the asphalt and reach up through it, on the side where he is. So
    // nobody walks through a bus, but nobody is asked to get in either.
    entry.settle = (visible, p, active) => {
      stand.position.copy(mid.pos)
      stand.quaternion.copy(mid.group.quaternion)
      stand.changed = true
      if (stand.wanted !== visible) stand.show(visible)
      mid.group.visible = visible
      const a = mid.group.rotation.y,
        s = Math.sin(a),
        c = Math.cos(a)
      const x = p.x - mid.pos.x,
        z = p.z - mid.pos.z
      const side = max(-1, min(1, x * c - z * s)) * (size.wide / 2 - 0.94)
      const rise = Math.sin(mid.group.rotation.x)
      for (const { d, car } of parts) {
        car.pos.set(mid.pos.x + s * d + c * side, mid.pos.y - rise * d - (active ? 0 : drop), mid.pos.z + c * d - s * side)
        car.group.rotation.copy(mid.group.rotation)
        car.roof = active ? size.roof : 9
        car.body.clearance = 1
      }
      mid.body.clearance = 1
      mid.pos.y -= depth
      sunk = true
    }
    out.push(entry, ...parts.map(({ car }) => ({ car, part: entry, speed: 0, rolling: 0 })))
  }
  return out
}
