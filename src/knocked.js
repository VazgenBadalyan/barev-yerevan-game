// Someone hit by a car: thrown, down for a moment, then up and back to where they
// stood. Yerevan and Aragats share it, so people react the same in both.
import * as T from 'three'
import { PI, V, clamp, flat, mesh } from './engine.js'
import { dist, delta } from './actors.js'

const ease = (a) => {
  const u = clamp(a, 0, 1)
  return u * u * (3 - 2 * u)
}
// A car at (X, Y, Z) moving along motion meets somebody at q.
export function shoved(X, Z, q, motion) {
  const side = (q.x - X) * motion.z - (q.z - Z) * motion.x > 0 ? 1 : -1
  return motion.clone().set(motion.x + side * motion.z * 0.77, 0, motion.z - side * motion.x * 0.77)
}

export function knockPerson(actor, dir, force) {
  if (actor.hit && actor.hit.time < (force > 6 ? 0.22 : 0.32)) return
  const { body } = actor
  const home = actor.hit?.home || body.pos.clone()
  const velocity = dir
    .clone()
    .setY(0)
    .normalize()
    .multiplyScalar(clamp(force, 3.7, 14))
  actor.hit = { time: 0, home, angle: actor.hit?.angle ?? body.group.rotation.y, velocity, force }
  body.group.rotation.y = Math.atan2(-velocity.x, -velocity.z)
}
// step: the height of a free place to slide to, or nothing. floor: the way back.
export function react(actor, dt, step, floor) {
  const { hit: h, body } = actor
  const t = (h.time += dt),
    p = body.pos,
    v = h.velocity
  const heavy = h.force > 6
  const rest = heavy ? 1.72 : 0.71
  const fall = ease(t / (heavy ? 0.36 : 0.21)) * (1 - ease((t - rest) / 0.67))
  if (t < rest + 0.67) {
    const x = p.x + v.x * dt,
      z = p.z + v.z * dt,
      y = step(x, z, p)
    if (y != null) {
      p.set(x, y, z)
    } else v.set(0, 0, 0)
    v.multiplyScalar(Math.exp(-dt * 3.8))
    body.obj.rotation.x = -fall * (heavy ? 1.49 : 0.59)
    body.obj.rotation.z = fall * 0.15
    body.obj.position.y =
      fall * (heavy ? 0.24 : 0.02) + Math.sin(Math.min(1, t / 0.56) * PI) * (heavy ? 0.69 : 0.13)
    body.move(dt, 0)
    for (const side of ['L', 'R']) {
      body.bones['UpperArm_' + side]?.rotateX(-fall * 0.94)
      body.bones['LowerArm_' + side]?.rotateX(-fall * 0.61)
      body.bones['LowerLeg_' + side]?.rotateX(fall * 0.41)
    }
  } else {
    body.obj.rotation.x = body.obj.rotation.z = body.obj.position.y = 0
    const d = dist(p, h.home)
    if (d < 0.07) {
      p.copy(h.home)
      body.group.rotation.y = h.angle
      actor.hit = null
      body.move(dt, 0)
    } else {
      const yaw = Math.atan2(h.home.x - p.x, h.home.z - p.z)
      body.group.rotation.y += delta(body.group.rotation.y, yaw) * Math.min(1, dt * 10)
      p.lerp(h.home, Math.min(1, (dt * 2.25) / d))
      p.y = floor(p.x, p.z, p.y)
      body.move(dt, 2.25)
    }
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
