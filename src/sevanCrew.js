// The others on the ice. They skate by the same rules and with the same body as you: some
// draw long lines and do a spiral now and then, some play hockey stops, some are here for
// the first time. And the guide, who comes along beside you and shows how it is done.
import { rig } from './sevanSkater.js'
import { wrap } from './skating.js'

const { PI, sin, cos, abs, min, max, hypot, atan2, sign, random } = Math
const clamp = (x, a = 0, b = 1) => min(b, max(a, x))
const none = { push: 0, brake: 0, steer: 0, jump: false, spin: false, spiral: false, low: false }

// What somebody does with his hands for a move, t seconds after it began. Ends by itself.
const acts = {
  spiral: { long: 3, need: 2.8, keys: (t) => ({ spiral: t < 2.4 }) },
  onefoot: { long: 6, need: 2.2, keys: (t) => ({ spin: t < 3.4 }) },
  waltz: { long: 1.9, need: 2.8, keys: (t, way) => ({ jump: t < 0.32, steer: t > 0.34 && t < 0.5 ? way : 0 }) },
  single: { long: 2.4, need: 3.4, keys: (t, way) => ({ jump: t < 0.45, steer: t < 0.72 ? way : 0 }) },
  three: { long: 2.6, need: 2.4, keys: (t) => ({ brake: t < 0.1 ? 1 : 0 }) },
  low: { long: 3.2, need: 3.4, keys: (t, way) => ({ low: t < 2.5, steer: way * 0.8 }) },
  duck: { long: 2.8, need: 2.6, keys: (t) => ({ low: t < 2.1 }) },
  stop: { long: 2.6, need: 3, keys: (t) => ({ brake: t < 1.3 ? 1 : 0 }) },
  hop: { long: 1.3, need: 2, keys: (t) => ({ jump: t < 0.22 }) },
}
const kinds = {
  figure: { speed: 3.7, rest: 7, does: ['spiral', 'onefoot', 'waltz', 'three', 'single', 'duck'] },
  hockey: { speed: 5, rest: 8, does: ['stop', 'low', 'hop', 'stop'] },
  slow: { speed: 1.7, rest: 9, does: [] },
}

export function skatingCrew({ world, tracks, spray }) {
  const all = []
  let clock = 0
  function take(person, { kind = 'figure', x = person.body.pos.x, z = person.body.pos.z, r = 20 } = {}) {
    const q = rig({ world, body: person.body, who: 'crew' + all.length, kind: kind === 'hockey' ? 'hockey' : person.style % 2 ? 'figure' : 'rental', tracks, spray, strong: 0.8 })
    Object.assign(q, { person, kind: kinds[kind] ?? kinds.figure, home: { x, z, r }, goal: null, act: null, next: 2 + random() * 6, wait: 0, led: null })
    q.k.put(x, z, random() * 6, 0)
    person.shown = true
    all.push(q)
    return q
  }
  // Skates towards a place, as fast as v.
  function towards(q, x, z, v, dt, quick = 0.7) {
    const { s, input } = q.k, off = wrap(atan2(x - s.x, -(z - s.z)) - s.course)
    input.steer = clamp(off * 1.5, -1, 1)
    const want = v * (abs(off) > 1.2 ? 0.6 : 1)
    input.push = s.speed < want - 0.15 ? clamp((want - s.speed) * 1.4, 0.4, 1) : 0
    // They know how to measure their speed out; nobody sees how.
    if (s.speed > want) s.speed = max(want, s.speed - 1.6 * dt)
    else if (s.speed < want) s.speed = min(want, s.speed + quick * dt)
    return off
  }
  function halt(q, dt, yaw) {
    const { s, input } = q.k
    Object.assign(input, none)
    s.speed = max(0, s.speed - 2.2 * dt)
    if (s.speed > 0.25 || yaw === undefined) return
    // Standing, he steps round to look at you.
    const off = wrap(yaw - s.course)
    if (abs(off) > 0.05) s.course += clamp(off * 3, -2.2, 2.2) * dt
  }
  function own(q, dt, me) {
    const { s, input } = q.k, { home, kind } = q
    Object.assign(input, none)
    if (q.act) {
      q.act.t += dt
      const { t, way, what } = q.act
      input.push = 0
      Object.assign(input, what.keys(t, way))
      if (t > what.long || s.mode === 'fall') {
        q.act = null
        q.next = kind.rest * (0.6 + random() * 0.8)
      }
      return
    }
    if ((q.wait -= dt) > 0) return halt(q, dt)
    if (!q.goal || hypot(q.goal.x - s.x, q.goal.z - s.z) < 3) {
      const a = random() * 2 * PI, d = home.r * Math.sqrt(random())
      q.goal = { x: home.x + sin(a) * d, z: home.z + cos(a) * d }
      if (random() < (kind === kinds.slow ? 0.4 : 0.12)) q.wait = 2 + random() * 4
    }
    let { x, z } = q.goal
    // Out of the way of the others, in good time.
    for (const o of [me, ...all]) {
      if (!o || o === q) continue
      const dx = o.k.s.x - s.x, dz = o.k.s.z - s.z, d = hypot(dx, dz), ahead = dx * sin(s.course) - dz * cos(s.course)
      if (d > 5.5 || ahead < 0) continue
      const left = dx * cos(s.course) + dz * sin(s.course) > 0 ? -1 : 1
      x = s.x + sin(s.course + left * 1.3) * 8
      z = s.z - cos(s.course + left * 1.3) * 8
    }
    towards(q, x, z, kind.speed * (0.75 + 0.25 * sin(clock * 0.21 + s.x * 0.01)), dt)
    if (kind === kinds.slow && random() < dt * 0.12) s.wobble = 0.8
    if ((q.next -= dt) < 0 && kind.does.length) {
      const id = kind.does[(random() * kind.does.length) | 0], what = acts[id]
      if (s.speed > what.need && hypot(home.x - s.x, home.z - s.z) < home.r + 6) q.act = { what, t: 0, way: random() < 0.5 ? 1 : -1 }
      else q.next = 0.5
    }
  }
  // The guide: beside you, or at a place, or showing a move.
  function led(q, dt, me) {
    const { s, input } = q.k, { led } = q
    Object.assign(input, none)
    if (led.act) {
      led.t += dt
      Object.assign(input, led.act.keys(led.t, led.way))
      if (led.t > led.act.long) led.act = null
      return
    }
    if (led.at) {
      const { x, z, yaw } = led.at, d = hypot(x - s.x, z - s.z)
      if (d < 0.9 || (d < 2.4 && s.speed < 0.6)) return halt(q, dt, led.look && me ? atan2(me.k.s.x - s.x, -(me.k.s.z - s.z)) : yaw)
      return void towards(q, x, z, min(led.speed ?? 4.5, 0.7 + d * 0.8), dt)
    }
    if (!me) return halt(q, dt)
    const m = me.k.s, fx = sin(m.course), fz = -cos(m.course), side = led.side ?? 1
    if (m.speed < 0.5) {
      const x = m.x + fx * 2.3 - fz * 1.5 * side, z = m.z + fz * 2.3 + fx * 1.5 * side, d = hypot(x - s.x, z - s.z)
      if (d < 1.4 || (d < 2.6 && s.speed < 0.4)) return halt(q, dt, atan2(m.x - s.x, -(m.z - s.z)))
      return void towards(q, x, z, min(4, 0.8 + d), dt)
    }
    // A little ahead, where one sees what he does. When you are faster he makes haste.
    const x = m.x + fx * 2.6 - fz * 2.5 * side, z = m.z + fz * 2.6 + fx * 2.5 * side, along = (x - s.x) * fx + (z - s.z) * fz
    towards(q, x + fx * 4.5, z + fz * 4.5, clamp(m.speed + along * 0.8, 0.5, 9), dt, 2.6)
  }
  const self = {
    all, take,
    guide: null,
    // The guide does something: { at: { x, z, yaw }, look }, { beside: true, side } …
    lead(how) {
      if (self.guide) self.guide.led = how
    },
    shows(id, way = 1) {
      const q = self.guide
      if (q?.led) Object.assign(q.led, { act: acts[id], t: 0, way })
    },
    update(dt, me) {
      clock += dt
      for (const q of all) {
        q.led ? led(q, dt, me) : own(q, dt, me)
        q.k.step(dt)
        for (const e of q.k.take()) q.dust(e)
        q.collide((x, z, y, r, visit) => {
          for (const o of [me, ...all]) {
            if (!o || o === q) continue
            const dx = x - o.k.s.x, dz = z - o.k.s.z, d = hypot(dx, dz)
            if (d < 0.85) visit(dx / (d || 1), dz / (d || 1), (0.85 - d) * 0.5)
          }
        })
        if (!q.k.s.on) {
          // Nobody ends in the snow.
          q.goal = null
          q.k.s.course = atan2(q.home.x - q.k.s.x, -(q.home.z - q.k.s.z))
          q.k.s.speed = max(q.k.s.speed, 1)
        }
        q.show(dt, q.k.s.on ? 0 : world.ground(q.k.s.x, q.k.s.z))
      }
    },
    // Everybody near you is glad.
    cheer(me, { far = 24, seconds = 2.4 } = {}) {
      let n = 0
      for (const q of all) {
        const d = hypot(q.k.s.x - me.k.s.x, q.k.s.z - me.k.s.z)
        if (d > far || q.act) continue
        q.does('clap', seconds)
        q.person.body.expression.w = 0.9
        n++
      }
      return n
    },
    contact(x, z, y, r, visit) {
      for (const q of all) {
        const dx = x - q.k.s.x, dz = z - q.k.s.z, d = hypot(dx, dz), gap = 0.3 + r
        if (d < gap) visit(dx / (d || 1), dz / (d || 1), gap - d)
      }
    },
  }
  return self
}
