import { carsAround, circulating, lanePlan, leaveRoad, trafficRoom, onShift, responding, ownSide } from './trafficFlow.js'
import { clearOfSpringWalk, springWalkRoom } from './springCrossings.js'
import { clearOfGate, gateRoom } from './marketCrossing.js'
import { nearFair } from './marketQuarter.js'
import { daylight } from './squareShow.js'
import { roadLevel, alongLanding, yieldAtLanding } from './gorgePlan.js'
import { lanes, followGap, lamp, stopDistance } from './junctions.js'
import { alignToRoad, streetFloor } from './elevation.js'
import { yieldAtCrossing, avenueCoords, crossings } from './northPlan.js'
import { plazaPoint } from './republicPlan.js'
import { streets, inCentre, distance } from './streets.js'
import { giveWay, peopleInTurn } from './walkPlan.js'
import { crossingWalkers, crossingsNear, watchCars } from './crossingLife.js'
import { rnd, pick, V } from './engine.js'

// Reuse a small cast as the active neighbourhood changes.
function vicinity() {
  let origin = V(Infinity, 0, Infinity),
    roads = []
  return (p) => {
    if (distance(origin, p) > 27) {
      origin.copy(p)
      // A 300 m carriageway can run past the player with both endpoints
      // out of view. Query the nearby 64 m cells, then the actual segments.
      const candidates = new Set()
      for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++)
          for (const edge of streets.near(p.x + 64 * i, p.z + 64 * j)) candidates.add(edge)
      roads = []
      for (const e of candidates) {
        if (e.length <= 10) continue
        const dx = p.x - e.a.x,
          dz = p.z - e.a.z
        const t = Math.max(0, Math.min(e.length, dx * e.nx + dz * e.nz))
        if (Math.hypot(dx - e.nx * t, dz - e.nz * t) < 120) roads.push(e)
      }
    }
    return roads
  }
}
function walkway(q) {
  const [x, z] = plazaPoint(q)
  if (Math.abs(x) < 79 && z > -49 && z < 43) return false
  if (Math.abs(x - 7) < 38 && z > -134 && z < -81) return false
  if (streets.solid(q.x, q.z, q.y) || streets.contact(q.x, q.z, 0.44, q.y)) return false
  for (const e of streets.near(q.x, q.z)) {
    const x = q.x - e.a.x,
      z = q.z - e.a.z
    const along = Math.max(0, Math.min(e.length, x * e.nx + z * e.nz))
    if (Math.hypot(x - e.nx * along, z - e.nz * along) < e.street.w * 0.5 + 0.38) return false
  }
  return true
}
export function sidewalks(locals) {
  const around = vicinity()
  const cross = crossingWalkers(locals)
  return (p, dt) => {
    if (!inCentre(p.x)) return
    cross.update(p, dt)
    const edges = around(p)
    if (!edges.length) return
    let attempts = 0
    for (const actor of locals) {
      if (cross.keeps(actor) || actor.hit || actor.chase || distance(actor.body.pos, p) < 115) continue
      if (++attempts > 8) break
      for (let k = 0; k < 18; k++) {
        const e = pick(edges),
          s = (e.street.en === 'Komitas Avenue' || rnd() > 0.5 ? 1 : -1) * (e.street.w / 2 + rnd(0.85, 2.1))
        const x = e.a.x - e.nz * s,
          z = e.a.z + e.nx * s
        const at = (f) =>
          V(x + e.dx * f, streetFloor(x + e.dx * f, z + e.dz * f, null, roadLevel(e.street)), z + e.dz * f)
        const inset = Math.min(0.34, 7 / e.length)
        // A single driveway across a long block should only interrupt
        // that section of sidewalk, not suppress the whole avenue.
        const span = Math.min(1 - 2 * inset, 42 / e.length)
        const first = inset + rnd(0, Math.max(0, 1 - 2 * inset - span))
        const a = at(first),
          b = at(first + span)
        const steps = Math.ceil(distance(a, b) / 2.5)
        let clear = true
        for (let j = 0; j <= steps; j++)
          if (!walkway(at(first + (j / steps) * span))) {
            clear = false
            break
          }
        if (!clear) continue
        const start = at(rnd(first, first + span))
        if (
          distance(start, p) < 23 ||
          distance(start, p) > 100 ||
          locals.some((o) => distance(o.body.pos, start) < 2)
        )
          continue
        actor.start.copy(a)
        actor.end.copy(b)
        actor.body.pos.copy(start)
        actor.toEnd = rnd() > 0.5
        actor.body.group.rotation.y = Math.atan2(e.dx, e.dz) + (actor.toEnd ? 0 : Math.PI)
        actor.elapsed = actor.wet = actor.delay = 0
        break
      }
    }
  }
}
// Never the car in front in the same direction: that is simply the queue.
function worksPast(v, o) {
  if (o === v || !o.edge || o.rolling > 0.3) return false
  return (v.edge.nx * o.edge.nx + v.edge.nz * o.edge.nz) * v.dir * o.dir < 0.86
}
// How much further right a car has to go for the one that comes towards it.
function pullOver(v, o, dx, dz) {
  if (o === v || !o.edge || v.edge.street.one) return 0
  if ((dx * o.edge.nx + dz * o.edge.nz) * o.dir > -0.86) return 0
  const x = o.car.pos.x - v.car.pos.x, z = o.car.pos.z - v.car.pos.z
  const ahead = dx * x + dz * z, side = Math.abs(dx * z - dz * x)
  return ahead > -4 && ahead < 18 && side < 2.4 ? Math.min(0.9, 2.4 - side + (v.aside ?? 0) * 0.5) : 0
}
function choose(v, plan, crossings) {
  const { edge: e, dir } = v
  const node = dir === 1 ? e.b : e.a
  let best,
    score = -Infinity
  for (const link of node.links) {
    if (link.edge === e || (link.edge.street.one && link.sign < 0)) continue
    const next = link.edge
    if (!plan.through(next, link.sign)) continue
    const straight = (e.nx * next.nx + e.nz * next.nz) * dir * link.sign
    // Give circulating traffic a real exit. Scoring only by straightness
    // would keep cars following the same road name forever on a small ring.
    // Prefer a through street to cutting through a narrow courtyard.
    const alley = !next.street.one && !next.street.en && next.street.w < 5.2
    const exit = circulating(e) && !circulating(next)
    const value =
      (exit ? (v.ringMetres > 36 ? 4 : 1.65) : 0) +
      straight +
      (next.street.en ? 0.4 : alley ? -3 : 0) +
      rnd(0, 1.3) +
      (straight > 0.92 && next.street.en === e.street.en && e.street.en ? 1 : 0) -
      (peopleInTurn(crossings, node, next.nx * link.sign, next.nz * link.sign) ? 6 : 0)
    if (value > score) {
      score = value
      best = link
    }
  }
  if (!best && e.street.one) {
    v.stopped = true
    v.along = e.length
    v.rolling = 0
    return
  }
  v.ringMetres = circulating(e) ? (v.ringMetres ?? 0) + e.length : 0
  const remaining = v.along
  v.along = e.length
  v.fromLane = plan.shift(v, laneOffset(v))
  v.along = remaining
  v.edge = best?.edge || e
  v.dir = best?.sign || -dir
  const n = plan.count(v.edge, v.dir)
  v.slot = Math.min(v.slot, n - 1)
  // The right-hand lane on two-way Buzand continues into the right
  // lane of the one-way section. Its index changes at Hanrapetutyan.
  if (
    !e.street.one &&
    v.edge.street.one &&
    n > 1 &&
    (e.nx * v.edge.nx + e.nz * v.edge.nz) * dir * v.dir > 0.87
  ) {
    const offsets = lanes(v.edge.street, v.dir)
    for (let i = 0; i < n; i++)
      if (Math.abs(offsets[i] - v.fromLane) < Math.abs(offsets[v.slot] - v.fromLane)) v.slot = i
  }
}
function laneOffset(v) {
  const options = lanes(v.edge.street, v.dir)
  // A two-way stretch with just one mapped lane still needs two tracks.
  // Stay just inside the right edge through narrow stretches of Tumanyan.
  const street = v.edge.street
  const center = circulating(v.edge)
    ? 0
    : !street.one && options.length === 1 && street.w >= 4.45
      ? Math.max(options[0], 1.135)
      : options[v.slot]
  if (v.fromLane == null || v.along >= 10) return center
  // A turn or a lost kerb lane must not carry an offset across the
  // centre line or into a row of parked cars on the next segment.
  const delta = Math.max(-1.04, Math.min(1.04, v.fromLane - center))
  const offset = center + delta * Math.max(0, 1 - v.along / 9)
  return street.one ? offset : Math.max(Math.min(center, 1.14), offset)
}
function location(v, plan) {
  // Pulled over as far as the street allows, or else in the middle of the lane.
  if (v.aside > 0.02) {
    const right = Math.max(0, Math.min(v.aside, v.edge.street.w / 2 - 0.85 - laneOffset(v)))
    const pos = place(v, plan, right)
    if (!streets.contact(pos.x, pos.z, 1, pos.y) && !streets.solid(pos.x, pos.z, pos.y)) return pos
  }
  return place(v, plan, 0)
}
function place(v, plan, right) {
  const { edge: e, dir, along } = v,
    a = dir === 1 ? e.a : e.b
  // Keep the lane across map shape points. Only taper into a real turn
  // where there is no legal continuation in this direction.
  const b = dir === 1 ? e.b : e.a
  const lane = Math.max(plan.shift(v, laneOffset(v)) + right, ownSide(streets, e, along))
  function bend(n, d, s) {
    if (d >= 6 || alongLanding(n) != null) return 1
    return !e.street.one ||
      n.links.some(
        (q) =>
          q.edge !== e &&
          (!q.edge.street.one || q.sign === s) &&
          (e.nx * q.edge.nx + e.nz * q.edge.nz) * dir * q.sign * s > 0.87,
      )
      ? 1
      : Math.max(0, d / 6)
  }
  const offset = lane * Math.min(bend(a, along, -1), bend(b, e.length - along, 1))
  const x = a.x + (e.nx * along - e.nz * offset) * dir,
    z = a.z + (e.nz * along + e.nx * offset) * dir
  const roadY = roadLevel(e.street)
  const h = streetFloor(x, z, null, roadY)
  if (offset && (streets.contact(x, z, 1.12, h) || streets.solid(x, z, h)))
    return V(
      a.x + e.nx * along * dir,
      streetFloor(a.x + e.nx * along * dir, a.z + e.nz * along * dir, null, roadY) + 0.008,
      a.z + e.nz * along * dir,
    )
  return V(x, h + 0.008, z)
}
export function localTraffic(fleet, crossers = []) {
  const around = vicinity()
  watchCars(fleet)
  let slot = 0
  for (const v of fleet) {
    if (!v.central) continue
    v.order = slot++
    v.reserve = v.car.pos.clone()
  }
  let plan,
    origin = null,
    arms = [],
    queue = [],
    most = 32
  // Populate the block once on arrival, with staggered queues already at
  // red lights. During a drive replacements enter beyond the near field.
  function neighbourhood(p) {
    if (origin && distance(origin, p) < 24) return
    const jump = !origin || distance(origin, p) > 115
    origin = p.clone()
    // Finds the stripes too, and with them where the cars have to wait.
    crossingsNear(p)
    arms = streets.signals.arms.filter((a) => distance(a, p) < 172)
    most = nearFair(p) ? 32 : carsAround(around(p), p, plan.count)
    queue = []
    if (!jump) return
    if (nearFair(p)) {
      // Aram is too narrow for the general two-way traffic sampler.
      // Seed a short headway at the approach, then follow the mapped one-way.
      const edge = around(p)
        .filter((e) => e.street.en === 'Aram Street' && e.street.one === 1 && e.length > 26)
        .sort((a, b) => b.length - a.length)[0]
      if (edge)
        for (let j = 0; j < (daylight.index === 3 ? 1 : 3); j++)
          queue.push({ edge, dir: 1, along: edge.length - 6.5 - j * 7.46, slot: 0, queued: true })
    }
    const red = arms
      .filter((a) => !a.midway && lamp(a, streets.signals.time) === 2 && distance(a, p) < 106)
      .sort((a, b) => distance(a, p) - distance(b, p))
    for (const a of red) {
      const { edge, dir } = a
      const count = Math.min(3, plan.count(edge, dir))
      for (let row = 0; row < [4, 3, 4, 2][daylight.index]; row++)
        for (let slot = 0; slot < count; slot++) {
          const along = edge.length - a.back - (a.hold ?? 0) - 2.5 - row * 6.45 - slot * 0.21
          if (along > 4 && queue.length < 16 && (row !== 3 || slot !== 1))
            queue.push({ edge, dir, along, slot, queued: true })
        }
    }
  }
  return (v, dt, p, active, garage, velocity) => {
    if (!inCentre(p.x)) return
    plan ??= lanePlan(garage)
    neighbourhood(p)
    const car = v.car
    if (v.edge && distance(p, car.pos) > 124) leaveRoad(v)
    if (!v.edge) {
      if (!onShift(v.order, daylight.index, car.service)) return
      // A street between houses does not carry the traffic of an avenue.
      if (fleet.reduce((n, o) => n + (o.central && o.edge ? 1 : 0), 0) >= most) return
      const list = around(p)
      if (!list.length) return
      for (let i = 0; i < 28; i++) {
        let seed = queue.shift()
        if (!seed) {
          const edge = pick(list)
          if (
            !edge.street.en ||
            // Keep the residential bend quiet while allowing through traffic.
            (edge.street.en === 'Simeon Yerevantsi Street' && rnd() < 0.84) ||
            (edge.street.w < 5.2 &&
              !(edge.street.en === 'Aram Street' && edge.street.one === 1 && nearFair(edge.a)))
          )
            continue
          const dir = edge.street.one || rnd() > 0.5 ? 1 : -1
          seed = {
            edge,
            dir,
            along: rnd(0, edge.length),
            slot: Math.floor(rnd() * plan.count(edge, dir)),
            queued: false,
          }
        }
        const edge = seed.edge
        if (!plan.through(edge, seed.dir)) continue
        if (edge.length - seed.along < 7.2 && plan.driveway(seed)) continue
        const pos = location(seed, plan),
          d = distance(pos, p)
        if (alongLanding(pos) != null || !clearOfGate(pos) || !clearOfSpringWalk(edge.street.en, pos))
          continue
        const [u, z] = avenueCoords(pos)
        if (Math.abs(u) < 13 && crossings.some(({ v, a }) => Math.abs(z - v - u * Math.tan(a)) < 10)) continue
        if (
          d < (seed.queued ? 11 : v.recycled ? 75 : 30) ||
          d > 104 ||
          garage.some((c) => distance(c.pos, pos) < 8) ||
          fleet.some((o) => {
            if (o === v) return false
            if (o.ends?.some((q) => distance(q.pos, pos) < 8)) return true
            const q = o.car.pos
            if (distance(q, pos) > (seed.queued ? 5.99 : 8)) return false
            return edge !== o.edge || Math.abs((q.x - pos.x) * edge.nz - (q.z - pos.z) * edge.nx) < 2.55
          })
        )
          continue
        Object.assign(v, seed, { fromLane: null, ringMetres: 0 })
        car.pos.copy(pos)
        car.group.rotation.y = Math.atan2(edge.nx * v.dir, edge.nz * v.dir)
        v.stopped = false
        v.rolling = seed.queued ? 0 : v.speed
        break
      }
      if (!v.edge) return
    }
    if (car.service) {
      v.responding = !v.stopped && responding(car.service, streets.signals.time)
      car.beacon?.(v.responding, streets.signals.time)
    }
    if (v.stopped) {
      // The mapped road ends here. Make room once nobody is near.
      if (distance(p, car.pos) > 60) leaveRoad(v)
      return
    }
    const dx = v.edge.nx * v.dir,
      dz = v.edge.nz * v.dir
    let room = stopDistance(arms, streets.signals.time, car.pos, dx, dz, v.rolling)
    function follow(q, gap) {
      if (Math.abs(q.y - car.pos.y) > 2.35) return
      const x = q.x - car.pos.x,
        z = q.z - car.pos.z
      const ahead = dx * x + dz * z
      if (ahead > 0 && ahead < 25 && Math.abs(dz * x - dx * z) < 2.09)
        room = Math.min(room, Math.max(0, ahead - gap))
    }
    if (!active) {
      follow(p, 3.6)
      if (yieldAtCrossing(car.pos, dx, dz, p) || yieldAtLanding(car.pos, dx, dz, p)) room = 0
    }
    for (const c of garage) follow(c.pos, 5.78)
    v.entry = plan.driveway(v)
    const merge = plan.mergeDistance(v)
    // On narrow streets the two directions are closer than two cars are wide.
    // Drivers who meet pull over to the right.
    let aside = 0
    for (const o of fleet) aside = Math.max(aside, pullOver(v, o, dx, dz))
    v.aside = (v.aside ?? 0) + Math.max(-dt * 0.6, Math.min(dt * 1.4, aside - (v.aside ?? 0))) * (v.rolling > 0.1 || v.pass > 0)
    // Cars can still meet so that each waits for another one, in a junction or
    // nose to nose. After some seconds a driver works past those who stand still.
    // As soon as one of them moves, the others wait for that one again.
    v.jam = v.rolling < 0.1 && room > 1 ? (v.jam ?? 0) + dt : 0
    if (v.jam > 3 + (v.order % 5) * 0.4) (v.pass = 5), (v.jam = 0)
    else if (v.pass > 0) v.pass -= dt
    const past = v.pass > 0 ? fleet.filter((o) => worksPast(v, o)) : []
    for (const other of fleet) if (!past.includes(other)) room = trafficRoom(v, other, dx, dz, merge, room)
    if (v.edge.street.en === 'Hanrapetutyan Street') room = gateRoom(car.pos, active ? null : p, room)
    room = giveWay(crossingsNear(p), car.pos, dx, dz, room)
    room = springWalkRoom(v.edge.street.en, car.pos, dx, dz, active ? null : p, room, velocity)
    const aram = v.edge.street.en === 'Aram Street' && nearFair(car.pos)
    if (aram)
      for (const actor of crossers) {
        if (actor.inactive || actor.hit) continue
        const pos = actor.body.pos
        const x = pos.x - car.pos.x,
          z = pos.z - car.pos.z
        const ahead = dx * x + dz * z
        if (ahead > 0 && ahead < 16 && Math.abs(dz * x - dx * z) < 3.07)
          room = Math.min(room, Math.max(0, ahead - 4.48))
      }
    const pace = v.responding ? v.speed + 1.65 : v.speed
    const cruise = Math.min(aram ? 5.25 : circulating(v.edge) ? 5.6 : Infinity, pace, 3.7 + merge * 0.38)
    const { rolling, brake } = followGap(v.rolling, cruise, room, dt)
    v.rolling = rolling
    const previous = {
      along: v.along,
      edge: v.edge,
      dir: v.dir,
      slot: v.slot,
      fromLane: v.fromLane,
      ringMetres: v.ringMetres,
    }
    v.along += v.rolling * dt
    while (v.along > v.edge.length) {
      v.along -= v.edge.length
      choose(v, plan, crossingsNear(p))
    }
    const next = location(v, plan)
    // Check the curved path into a turn as well as the straight approach.
    const approaching = (c) => {
      if (c === car || Math.abs(car.pos.y - c.pos.y) > 1.65 || distance(c.pos, next) > 4.95) return false
      const x = c.pos.x - next.x,
        z = c.pos.z - next.z
      const d2 = x * x + z * z
      if (d2 >= (c.pos.x - car.pos.x) ** 2 + (c.pos.z - car.pos.z) ** 2) return false
      if (d2 < 2.18 ** 2) return true
      return dx * x + dz * z > 0 && Math.abs(dz * x - dx * z) < 2.22
    }
    if (garage.some(approaching) || fleet.some((o) => !past.includes(o) && (approaching(o.car) || o.ends?.some(approaching)))) {
      Object.assign(v, previous)
      v.rolling = 0
      car.update(dt, 0, 0, true)
      return
    }
    const yaw = Math.atan2(v.edge.nx * v.dir, v.edge.nz * v.dir) - car.group.rotation.y
    car.group.rotation.y += Math.atan2(Math.sin(yaw), Math.cos(yaw)) * Math.min(1, dt * 8)
    if (distance(car.pos, next) > 0.95) car.pos.lerp(next, Math.min(1, dt * 3))
    else car.pos.copy(next)
    alignToRoad(car)
    if (car.group.visible) car.update(dt, v.rolling, 0, brake)
  }
}
