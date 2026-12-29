// Someone hit by a car: thrown, down until the body settles, then up and back to
// where they stood. Yerevan and Aragats share it, so people react the same in both.
import * as T from 'three'
import { PI, V, clamp, flat, mesh } from './engine.js'
import { dist, delta } from './actors.js'
import { canFall, ragdoll } from './ragdoll.js'

// A car at (X, Y, Z) moving along motion meets somebody at q.
export function shoved(X, Z, q, motion) {
  const side = (q.x - X) * motion.z - (q.z - Z) * motion.x > 0 ? 1 : -1
  return motion.clone().set(motion.x + side * motion.z * 0.77, 0, motion.z - side * motion.x * 0.77)
}

// How fast somebody leaves the bumper of a car going at this speed, both in metres
// per second. A slow car pushes people over. A faster one throws them
// further, but less and less so: a true throw at speed is not nice to watch.
export const thrown = (speed) => 2.6 + 8 * (1 - Math.exp(-speed / 11))

// Somebody hit by a car takes some of its speed. The true share of 80 kg would be three
// or four percent, which nobody feels at the wheel, so it is more here.
export const weight = (speed) => Math.min(speed * 0.4, 0.45 + speed * 0.075)
// car: what the body lands on, see carried() in ragdoll.js. Without it there is only the push.
export function knockPerson(actor, dir, speed, car = null) {
  if (actor.hit?.time < 0.22) return
  const { body } = actor
  const home = actor.hit?.home || body.pos.clone()
  const velocity = dir
    .clone()
    .setY(0)
    .normalize()
    .multiplyScalar(thrown(speed))
  actor.hit = { time: 0, home, angle: actor.hit?.angle ?? body.group.rotation.y, velocity, force: Math.max(7.9, speed), car }
}
const push = V()
// step: the height of a free place to slide to, or nothing. floor: the way back.
export function react(actor, dt, step, floor) {
  const { hit: h, body } = actor,
    p = body.pos
  h.time += dt
  if (!h.standing) {
    // Joints as they are now, so a second car can catch somebody getting up.
    if (!h.doll && canFall(body)) h.doll = ragdoll(body, h.velocity)
    if (!h.doll) return stumble(actor, dt)
    const under = (q) => floor(q.x, q.z, p.y)
    // The face and the standing pose. The fall then takes over the bones.
    if (!h.down) {
      const from = p.clone()
      body.move(dt, 0)
      h.down = h.doll.fall(dt, under, (q) => {
        const y = step(q.x, q.z, from)
        if (y == null) return push.set(from.x - q.x, 0, from.z - q.z)
        from.set(q.x, y, q.z)
        return null
      }, h.car)
    } else {
      body.move(dt, 0)
      h.standing = h.doll.rise(dt, under)
    }
    return
  }
  const d = dist(p, h.home)
  if (d > 0.07) {
    // Shaken, he walks back at an ordinary pace.
    const yaw = Math.atan2(h.home.x - p.x, h.home.z - p.z)
    h.pace = Math.min(d > 5 ? 2.2 : 1.5, (h.pace ?? 0) + dt * 1.8)
    body.group.rotation.y += clamp(delta(body.group.rotation.y, yaw) * dt * 6, -dt * 3.4, dt * 3.4)
    p.lerp(h.home, Math.min(1, (dt * h.pace) / d))
    p.y = floor(p.x, p.z, p.y)
    return body.move(dt, h.pace)
  }
  p.copy(h.home)
  body.move(dt, 0)
  const turn = delta(body.group.rotation.y, h.angle)
  body.group.rotation.y += clamp(turn * dt * 6, -dt * 3.4, dt * 3.4)
  if (Math.abs(turn) < 0.04) {
    body.group.rotation.y = h.angle
    actor.hit = null
  }
}
// A figure without these joints only staggers.
function stumble(actor, dt) {
  const { hit: h, body } = actor
  const lean = Math.sin(PI * Math.min(1, h.time / 0.9)) * 0.35
  body.move(dt, 0)
  body.obj.rotation.x = -lean
  if (h.time > 0.9) {
    body.obj.rotation.x = 0
    h.standing = true
  }
}
// Sparks of a crash, and whatever else flies for a moment.
export function sparks(root) {
  const fx = []
  const gold = flat(0xffb638),
    white = flat(0xfff8d6)
  const shard = new T.BoxGeometry(0.041, 0.041, 0.17)
  function effect(g, m, at, life, velocity) {
    const item = mesh(g, m, at.x, at.y, at.z, false, root)
    fx.push({ item, life, time: life, velocity })
    return item
  }
  function spark(at, force = 1) {
    for (let i = 0; i < Math.ceil(8 * force); i++) {
      const v = V(Math.random() - 0.5, Math.random() * 0.72, Math.random() - 0.5).multiplyScalar(
        4 + force * 2,
      )
      const item = effect(shard, i % 3 === 0 ? white : gold, at, 0.19 + Math.random() * 0.28, v)
      item.quaternion.setFromUnitVectors(V(0, 0, 1), v.clone().normalize())
    }
  }
  function tick(dt) {
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i],
        m = f.item
      const k = (f.time -= dt) / f.life
      if (k <= 0) {
        root.remove(m)
        fx.splice(i, 1)
      } else {
        f.velocity.y -= dt * 15
        m.position.addScaledVector(f.velocity, dt)
        m.scale.setScalar(k)
      }
    }
  }
  return { effect, spark, tick }
}
