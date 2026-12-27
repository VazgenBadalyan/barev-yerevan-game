import { carComing, crossingsOf, offRoad, walkLight } from './walkPlan.js'
import { streets, distance } from './streets.js'
import { streetFloor } from './elevation.js'
import { rnd, V } from './engine.js'
import { walkTick } from './sound.js'

// Residents who come to the lights, wait for green, cross and walk on. They are
// the same few people who fill the pavements around the player.
const most = 9, perCrossing = 3
const place = ({ x, z }) => V(x, streetFloor(x, z), z)

let around = [], origin = null, drivers = []
export const watchCars = (fleet) => (drivers = fleet)
export function crossingsNear(p) {
  if (!origin || distance(origin, p) > 20) {
    origin = V(p.x, 0, p.z)
    around = crossingsOf(streets).filter((c) => distance(c, p) < 150)
  }
  return around
}

function route(c) {
  const slot = [-1.05, -0.35, 0.35, 1.05][Math.floor(rnd(0, 4))]
  const from = rnd() > 0.5 ? 1 : -1
  const clear = (q) => !streets.solid(q.x, q.z) && !streets.contact(q.x, q.z, 0.42) && offRoad(streets, q, 0.35)
  // Along the pavement on either side of the stripes, as far as it stays open.
  function end(k) {
    for (const turn of rnd() > 0.5 ? [1, -1] : [-1, 1]) {
      let far = 0
      const over = c.wide + rnd(1.2, 1.7)
      for (let s = 2; s <= 17; s += 1.5) {
        if (!clear(c.at(k * over, turn * s))) break
        far = s
      }
      if (far >= 6.5) return c.at(k * over, turn * far)
    }
  }
  const a = end(from), b = end(-from)
  const curbs = [from, -from].map((k) => c.at(k * (c.wide + 0.85 + 0.25 * Math.abs(slot)), slot))
  if (!a || !b || !curbs.every(clear)) return
  return [a, ...curbs, b].map(place)
}

function lead(actor, leg) {
  const trip = actor.trip
  trip.leg = leg
  actor.start.copy(actor.body.pos)
  actor.end.copy(trip.route[leg + 1])
  actor.toEnd = true
  actor.waiting = actor.detour = 0
  trip.stuck = 0
}

export function crossingWalkers(locals) {
  // Near the lights the first few are kept for them. Elsewhere they fill the pavements.
  let open = []
  function send(p) {
    const busy = locals.filter((a) => a.trip)
    if (busy.length >= most) return
    const free = locals.find((a, i) => i < most && !a.trip && !a.hit && !a.chase && distance(a.body.pos, p) > 115)
    if (!free) return
    const near = [...open]
    const load = (c) => busy.reduce((n, a) => n + (a.trip.crossing === c), 0)
    near.sort((a, b) => load(a) * 40 + distance(a, p) - load(b) * 40 - distance(b, p))
    for (const c of near.slice(0, 4)) {
      if (load(c) >= perCrossing) continue
      const points = route(c)
      if (!points) continue
      const at = points[0].clone().lerp(points[1], rnd(0, 0.8))
      if (distance(at, p) < 24 || locals.some((o) => distance(o.body.pos, at) < 1)) continue
      free.trip = { crossing: c, route: points, pace: free.speed, leg: 0 }
      free.body.pos.copy(at)
      free.elapsed = free.wet = free.delay = 0
      lead(free, 0)
      free.body.group.rotation.y = Math.atan2(points[1].x - at.x, points[1].z - at.z)
      return
    }
  }
  function release(actor) {
    actor.speed = actor.trip.pace
    actor.trip = null
  }
  function step(actor, dt) {
    const { trip, body } = actor, { crossing: c, route } = trip
    actor.toEnd = true
    const left = distance(body.pos, actor.end)
    if (trip.leg === 0) {
      if (left < 0.55) lead(actor, 1), (trip.waits = true)
    } else if (trip.leg === 1 && trip.waits) {
      const { state, left: seconds } = walkLight(c, streets.signals.time)
      if (state !== 1) {
        // Keep facing the light. Some lose patience with nothing coming. Not these.
        actor.delay = 0.3
        return
      }
      // Green is not enough. They look first.
      if (carComing(c, drivers)) return void (actor.delay = 0.3)
      trip.waits = false
      actor.delay = rnd(0, 0.7)
      actor.speed = Math.max(trip.pace, Math.min(2.1, (left + 0.6) / Math.max(1, seconds - 1)))
    } else if (trip.leg === 1) {
      const across = (body.pos.x - c.x) * c.ax + (body.pos.z - c.z) * c.az
      const way = Math.sign((actor.end.x - body.pos.x) * c.ax + (actor.end.z - body.pos.z) * c.az)
      if (Math.abs(across) < c.wide + 0.3) c.feet.push({ across, way, x: body.pos.x, z: body.pos.z })
      // Never leave somebody in the road, whatever stands in the way.
      trip.stuck = (actor.pace || 0) < 0.15 && !body.group.userData.talking ? trip.stuck + dt : 0
      if (trip.stuck > 3) {
        const k = Math.min(1, (dt * 1.2) / (left || 1))
        body.pos.x += (actor.end.x - body.pos.x) * k
        body.pos.z += (actor.end.z - body.pos.z) * k
      }
      if (left < 0.55) {
        actor.speed = trip.pace
        lead(actor, 2)
      }
    } else if (left < 0.5) {
      // A short stop, then back the same way.
      route.reverse()
      lead(actor, 0)
      actor.delay = rnd(2, 9)
    }
  }
  let before = null
  const keeps = (actor) => !!actor.trip || locals.indexOf(actor) < Math.min(most, open.length * perCrossing)
  function update(p, dt) {
    open = crossingsNear(p).filter((c) => c.walkable && distance(c, p) < 85)
    for (const c of around) (c.feet ??= []).length = 0
    send(p)
    for (const actor of locals) {
      if (!actor.trip) continue
      if (distance(actor.body.pos, p) > 118) release(actor)
      else if (!actor.hit && !actor.chase) step(actor, dt)
    }
    // The player counts like everybody else.
    for (const c of around) {
      const x = p.x - c.x, z = p.z - c.z
      if (Math.abs(x * c.nx + z * c.nz) > 2.2) continue
      const across = x * c.ax + z * c.az
      if (Math.abs(across) > c.wide + 0.3 || Math.abs(p.y - streetFloor(c.x, c.z)) > 2.5) continue
      const moved = before ? (p.x - before.x) * c.ax + (p.z - before.z) * c.az : 0
      const way = moved < 0 ? -1 : 1
      c.feet.push({ across, way, x: p.x, z: p.z })
      // Standing still, they may go either way.
      if (Math.abs(moved) < 0.002) c.feet.push({ across, way: -way, x: p.x, z: p.z })
    }
    before = { x: p.x, z: p.z }
  }
  return { update, keeps }
}

// Heard only on the pavement beside the stripes, never from inside a car.
let beat = -1
export function crossingTicks(p, driving) {
  if (driving || !around.length) return
  let best, near = 13
  for (const c of around) {
    const d = Math.hypot(c.x - p.x, c.z - p.z) - c.wide
    if (d < near) (near = d), (best = c)
  }
  if (!best) return
  const { state } = walkLight(best, streets.signals.time)
  if (!state) return
  const n = Math.floor(streets.signals.time * (state === 1 ? 2 : 5))
  if (n === beat) return
  beat = n
  walkTick(1 - Math.max(0, near) / 13, state === 2)
}
