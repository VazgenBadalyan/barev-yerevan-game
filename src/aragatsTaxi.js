// The yellow taxi that picks you up anywhere in the centre for the trip to Aragats.
import { damp } from './engine.js'
import { alignToRoad } from './elevation.js'
import { delta, vehicle } from './actors.js'
import { chime } from './sound.js'
import { pace, pickupLine } from './aragatsRoad.js'

const { PI, hypot } = Math

export function aragatsTaxi({ streets, floor, cars, garage, say, guide }) {
  let car = null, line = null, s = 0, speed = 0, state = '', held = 0, age = 0
  const gap = (p) => hypot(p.x - car.pos.x, p.z - car.pos.z)
  function put(q) {
    car.pos.set(q.x, floor(q.x, q.z) + 0.008, q.z)
    alignToRoad(car)
  }
  function away() {
    if (car) car.pos.set(-9400, 0, 6900)
    state = ''
    line = null
  }
  // Someone else on the lane: wait for them a little, then go around.
  function blocked() {
    const { x, z } = car.pos, a = PI - car.group.rotation.y, dx = Math.sin(a), dz = -Math.cos(a)
    return cars.some((v) => {
      if (v === car || !v.group.visible) return false
      const u = v.pos.x - x, w = v.pos.z - z, ahead = u * dx + w * dz
      return ahead > 1 && ahead < 7.5 && Math.abs(u * dz - w * dx) < 1.5
    })
  }
  return {
    get car() {
      return car
    },
    get state() {
      return state
    },
    call(p) {
      if (state && gap(p) < 60) return say('Your taxi is already here', 3)
      line = pickupLine(streets, p)
      if (!car) {
        car = vehicle(1, -9400, 6900, 0, 0xf4f1e6, true)
        garage.push(car)
        cars.push(car)
      }
      const end = streets.nearest(p.x, p.z, true, p.y)
      state = 'coming'
      s = held = age = 0
      speed = 9
      const q = line ? line.at(0) : { x: end.x - end.edge.nz * 1.6, z: end.z + end.edge.nx * 1.6, yaw: end.yaw }
      car.group.rotation.set(0, PI - q.yaw, 0, 'YXZ')
      put(q)
      if (!line) state = 'here'
      say(line ? 'Your taxi is on its way' : 'Your taxi waits on the street', 4)
      guide(end.d > 18 ? end : null)
    },
    ready: (p) => state === 'here' && Math.abs(p.y - car.pos.y) < 2.4 && gap(p) < 3.6,
    away,
    update(dt, p) {
      if (!state) return
      age += dt
      if (state === 'here') {
        // Nobody came: it takes somebody else.
        if (gap(p) > 240) away()
        return
      }
      const left = line.length - s, near = gap(p) < 6.2 && left < 26
      held = blocked() ? held + dt : 0
      const stop = near || (held > 0 && held < 3)
      speed = damp(speed, stop ? 0 : pace(left, age < 1 ? 9 : 11), stop ? 7 : 3, dt)
      s += speed * dt
      const q = line.at(s), turn = delta(car.group.rotation.y, PI - q.yaw)
      car.group.rotation.y += turn * (1 - Math.exp(-dt * 7))
      put(q)
      car.update(dt, speed, turn * 1.6, stop || left < 14)
      if (left < 0.35 || (near && speed < 0.25) || age > 60) {
        state = 'here'
        car.update(dt, 0, 0, true)
        chime()
        say('Your taxi is here', 3)
      }
    },
  }
}
