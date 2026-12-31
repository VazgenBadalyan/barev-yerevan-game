// The traffic of the city around the player: which street gets how many cars, how
// they follow their lane, turn, stop at lights and at bus stops, and how a jam opens
// again. What one driver sees of the others is in trafficFlow.js, the lights are in
// junctions.js, parked cars in carKerb.js.
import { berth, circulating, lanePlan, leaveRoad, overlapOf, trafficRoom, onShift, onZebras, responding, zebraRoom } from './trafficFlow.js'
import { clearOfSpringWalk, springWalkRoom } from './springCrossings.js'
import { clearOfGate, gateRoom } from './marketCrossing.js'
import { nearFair } from './marketQuarter.js'
import { daylight } from './squareShow.js'
import { roadLevel, alongLanding, yieldAtLanding } from './gorgePlan.js'
import { followGap, lamp, stopDistance } from './junctions.js'
import { alignToRoad, streetFloor } from './elevation.js'
import { yieldAtCrossing, avenueCoords, crossings } from './northPlan.js'
import { streets, inCentre, distance } from './streets.js'
import { about as furnished } from './streetFurniture.js'
import { camera, rnd, V } from './engine.js'
import { kerbPlan } from './carKerb.js'
import { boxOf, crossingPlan } from './carCrossings.js'
import { zoneAt } from './carMix.js'
import { bodies } from './carBodies.js'
import { timetable } from './busLines.js'
import { allowed, due } from './cyberWatch.js'

const { min, max, abs, hypot, sin, cos, atan2, sqrt } = Math
// Class of a street and whether it has trolley wires, asked for all the time.
const sorts = new WeakMap()
function about(street) {
  let row = sorts.get(street)
  if (!row) sorts.set(street, (row = furnished(street)))
  return row
}
const turned = (a) => atan2(sin(a), cos(a))
// Avenues are full and quick, a side street sees a car now and then.
const share = { A: 3.6, B: 2.4, C: 1.15, D: 0.42, E: 0.1 }
const haste = { A: 1.45, B: 1.25, C: 1, D: 0.86, E: 0.72 }
const pull = { A: 0.9, B: 0.35, C: 0, D: -0.5, E: -1.5 }
export const horizon = 168 // so far away cars come and go

// ---------------------------------------------------------------- the way

// Roads around a place, each with its part of the traffic.
export function weighOf(edge) {
  const f = edge.street
  if (f.type !== 'road' || !f.en || edge.length <= 10) return 0
  // Keep the residential bend quiet while allowing through traffic.
  const quiet = f.en === 'Simeon Yerevantsi Street' ? 0.16 : 1
  const { cls } = about(f)
  return edge.length * share[cls] * quiet * min(2.4, max(0.7, f.w / 7.2))
}
function neighbourhoodRoads() {
  let origin = V(Infinity, 0, Infinity),
    list = [],
    total = 0,
    here = ''
  const look = (p) => {
    if (distance(origin, p) <= 27) return
    origin.copy(p)
    const found = new Set()
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (const e of streets.near(p.x + 64 * i, p.z + 64 * j)) found.add(e)
    list = []
    total = 0
    let closest = 32
    here = ''
    const rows = []
    for (const e of found) {
      const dx = p.x - e.a.x,
        dz = p.z - e.a.z,
        t = max(0, min(e.length, dx * e.nx + dz * e.nz))
      const far = hypot(dx - e.nx * t, dz - e.nz * t)
      if (far > horizon) continue
      const weight = weighOf(e)
      if (!weight) continue
      rows.push([e, weight])
      if (far < closest) {
        closest = far
        here = e.street.en
      }
    }
    // Most of them on the street one looks along, as the others are out of sight.
    for (const [e, weight] of rows) {
      total += weight * (e.street.en === here ? 2.2 : 1)
      list.push([e, total])
    }
  }
  return {
    get here() {
      return here
    },
    near: (p) => (look(p), list.map((q) => q[0])),
    pick(p) {
      look(p)
      const at = rnd() * total
      let lo = 0,
        hi = list.length - 1
      while (lo < hi) {
        const m = (lo + hi) >> 1
        if (list[m][1] < at) lo = m + 1
        else hi = m
      }
      return list[lo]?.[0]
    },
  }
}

// How much further the bumper of a long car or a bus is from its middle than usual.
const over = (v) => max(0, (v.long ?? 4.6) / 2 - 2.3)
const wide = (edge) => edge.street.w >= 6.9 && 'ABC'.includes(about(edge.street).cls)
const middle = (edge) => [(edge.a.x + edge.b.x) / 2, (edge.a.z + edge.b.z) / 2]
// Which streets are theirs: the big buses keep to the avenues, the trolleybuses to their
// wires, the minibuses to the districts around the centre.
export function busStreet(bus, edge) {
  if (!wide(edge)) return false
  if (bus === 'trolley') return about(edge.street).wired
  if (bus === 'minibus') return zoneAt(...middle(edge)) === 'outer'
  return 'AB'.includes(about(edge.street).cls)
}
// How far it turns from one street into the next, positive to the right.
function bendOf(e, dir, { edge, sign }) {
  const x = edge.nx * sign,
    z = edge.nz * sign,
    dx = e.nx * dir,
    dz = e.nz * dir
  return atan2(-dz * x + dx * z, dx * x + dz * z)
}
// Where to go at the end of this street. Known in advance, so that the car can
// take the right lane, slow down and show it.
function decide(v, plan, here) {
  const { edge: e, dir } = v
  const node = dir === 1 ? e.b : e.a
  // A bus with a number goes where its route goes.
  const onward = v.run && v.run.way.legs[(v.leg + 1) % v.run.way.legs.length]
  let best = (onward && node.links.find((link) => link.edge === onward.edge && link.sign === onward.dir)) ?? null,
    score = -Infinity
  for (const link of onward ? [] : node.links) {
    if (link.edge === e || (link.edge.street.one && link.sign < 0) || link.edge.street.type !== 'road') continue
    const next = link.edge
    if (!plan.through(next, link.sign)) continue
    const straight = (e.nx * next.nx + e.nz * next.nz) * dir * link.sign
    // Give circulating traffic a real exit. Scoring only by straightness
    // would keep cars following the same road name forever on a small ring.
    // Prefer a through street to cutting through a narrow courtyard.
    const alley = !next.street.one && !next.street.en && next.street.w < 5.2
    const exit = circulating(e) && !circulating(next)
    let value =
      (exit ? (v.ringMetres > 36 ? 4 : 1.65) : 0) +
      straight +
      pull[about(next.street).cls] +
      (next.street.en === here ? 0.7 : 0) +
      (next.street.en ? 0.4 : alley ? -3 : 0) +
      rnd(0, 1.3) +
      (straight > 0.92 && next.street.en === e.street.en && e.street.en ? 1 : 0)
    // Buses keep to wide streets, trolleybuses to the wires.
    if (v.bus) value += (wide(next) ? 2 : -3) + (straight > 0.7 ? 1.5 : 0) + (busStreet(v.bus, next) ? (v.bus === 'trolley' ? 6 : 3) : 0)
    if (v.cyber != null && !allowed(...middle(next))) value -= 6
    if (straight < -0.6) value -= 4
    if (value > score) {
      score = value
      best = link
    }
  }
  v.next = best
  v.bend = best ? bendOf(e, dir, best) : 0
  const n = plan.count(e, dir)
  v.want = v.bus || v.bend > 0.5 ? n - 1 : v.bend < -0.5 && n > 1 ? 0 : v.slot
}
function enter(v, plan) {
  const { edge: e, next } = v
  v.ringMetres = circulating(e) ? (v.ringMetres ?? 0) + e.length : 0
  v.edge = next.edge
  v.dir = next.sign
  if (v.run) v.leg = (v.leg + 1) % v.run.way.legs.length
  const n = plan.count(v.edge, v.dir)
  if (v.bend > 0.5) v.slot = n - 1
  else if (v.bend < -0.5) v.slot = 0
  else if (n > 1) {
    // The nearest lane goes on, whatever its number is on this stretch.
    const off = (i) => abs(plan.track(v.edge, v.dir, i) - v.lat)
    v.slot = 0
    for (let i = 1; i < n; i++) if (off(i) < off(v.slot)) v.slot = i
  } else v.slot = 0
  v.next = undefined
}
export function laneOffset(v, plan) {
  const options = plan.tracks(v.edge, v.dir)
  // A two-way stretch with just one mapped lane still needs two tracks.
  // Stay just inside the right edge through narrow stretches of Tumanyan.
  const street = v.edge.street
  if (circulating(v.edge)) return 0
  if (street.one) return plan.track(v.edge, v.dir, v.slot, v.along ?? 0)
  if (options.length > 1 || street.w < 4.45) return options[min(v.slot, options.length - 1)]
  return plan.moved(v.edge, v.dir) ? options[0] : max(options[0], 1.135)
}
const spot = V()
// The place beside the middle line of an edge: metres along, metres to the right.
function beside(edge, dir, along, side, out = spot) {
  const a = dir === 1 ? edge.a : edge.b
  out.x = a.x + (edge.nx * along - edge.nz * side) * dir
  out.z = a.z + (edge.nz * along + edge.nx * side) * dir
  return out
}
function seat(v, x, z, out) {
  const level = roadLevel(v.edge.street)
  const h = streetFloor(x, z, null, level)
  return out.set(x, h + 0.008, z)
}
// The curve of a turn: from the lane here to the lane there, along the point where
// the two lines meet.
function corner(v, plan) {
  const { edge: e, dir, next } = v
  if (!next || abs(v.bend) < 0.36 || abs(v.bend) > 2.6 || circulating(e) || circulating(next.edge)) return null
  const d1x = e.nx * dir,
    d1z = e.nz * dir,
    d2x = next.edge.nx * next.sign,
    d2z = next.edge.nz * next.sign
  const cross = d1x * d2z - d1z * d2x
  if (abs(cross) < 0.3) return null
  const n = plan.count(next.edge, next.sign),
    there = laneOffset({ edge: next.edge, dir: next.sign, slot: v.bend > 0 ? n - 1 : 0 }, plan)
  const wx = -d2z * there + d1z * v.lat,
    wz = d2x * there - d1x * v.lat
  const s = (wx * d2z - wz * d2x) / cross,
    u = (wx * d1z - wz * d1x) / cross
  const long = v.long > 7
  const R = v.bend > 0 ? (long ? 8.5 : 4.6) : long ? 10 : 7
  const s0 = max(s - R, -e.length * 0.86),
    u1 = min(u + R, next.edge.length * 0.86)
  if (s0 > s - 1 || u1 < u + 1) return null
  return { s, s0, u, u1, there, len: (s - s0 + (u1 - u)) * 0.9 }
}

// Two cars that stand nose to side in a crossing: one of them has to go on.
function tangled(v, other) {
  const a = v.car.pos,
    b = other.car.pos,
    apart = hypot(a.x - b.x, a.z - b.z)
  // Once begun it is finished, or they would stand inside each other.
  if (v.past === other) {
    if (apart < 6.6) return true
    v.past = null
  }
  // Four cars that wait in a ring stand further from each other than two.
  if (apart > (v.wait > 15 ? 6.4 : 3.2) || other.rolling > 0.3 || other.past === v) return false
  const mutual = (other.cause === 'cross' && other.block === a) || (other.cause === 'bump' && other.bumped === a)
  if (!(mutual && v.order < other.order) && !(v.wait > 8)) return false
  v.past = other
  return true
}

// The ground a car covers, where it stands or where it would stand next.
function outline(o, car, at = car.pos, turn = car.group.rotation.y) {
  o.x = at.x
  o.y = at.y
  o.z = at.z
  o.ux = sin(turn)
  o.uz = cos(turn)
  o.long = car.long ?? 4.6
  o.wide = car.wide ?? 1.8
  return o
}
const mineNow = {},
  mineNext = {},
  theirs = {}
// Not another driver, but a car that stands: at the kerb, or the one of the player.
const stone = {}
function behindView(q) {
  const e = camera.matrixWorld.elements
  return (q.x - e[12]) * e[8] + (q.z - e[14]) * e[10] > 8
}

// ---------------------------------------------------------------- driving

// One plan of the kerbs for the traffic and for the parked cars themselves.
let shared, kerbRoads, parkedAtStart
export function cityKerbs(garage) {
  if (kerbRoads !== streets.edges) {
    kerbRoads = streets.edges
    // A moving player car cannot change permanent parking bays on a swap.
    parkedAtStart ??= garage.map(c => ({ x:c.pos.x, z:c.pos.z }))
    shared = kerbPlan(streets, parkedAtStart)
  }
  return shared
}

// All entries of the traffic, for tests and for measuring.
export const drivers = { fleet: [] }

// These two drive the routes of busLines.js, the others wherever their streets go.
const numbered = (v) => v.bus === 'bus12' || v.bus === 'bus8'

// How full the streets are, from 0 to 1. A chase needs room: then the buses stay away too.
export const crowd = { share: 1 }
const resting = (v) => crowd.share < 1 && (!!v.bus || ((v.order * 7) % 20) / 20 >= crowd.share)

export function localTraffic(fleet, crossers = []) {
  drivers.fleet = fleet
  let roads, network
  let order = 0
  for (const v of fleet) {
    if (!v.central) continue
    v.order = order++
    v.reserve = v.car.pos.clone()
  }
  let plan,
    kerb,
    ways,
    origin = null,
    arms = [],
    queue = [],
    movers = [],
    size = -1,
    near = [],
    clock = 0,
    frame = 0,
    flow = 1,
    now = 0,
    stepping = null
  let routes = null
  const begin = (garage) => {
    network = streets.edges
    roads = neighbourhoodRoads()
    if (!routes) routes = timetable()
    else {
      routes.reconnect()
      for (const v of movers) {
        if (!v.edge) continue
        const edge = streets.matchRoad(v.edge)
        if (!edge) {
          leave(v)
          continue
        }
        v.edge = edge
        if (v.next) {
          const next = streets.matchRoad(v.next.edge)
          v.next = next ? { ...v.next, edge:next } : undefined
        }
        v.entry = null
      }
      arms = null
      queue = []
      clock = 0
    }
    ways = crossingPlan()
    kerb = cityKerbs(garage)
    plan = lanePlan(garage, kerb, streets)
    plan.moved = (edge, dir) => {
      const [only] = kerb.open(edge, dir)
      return only !== undefined && only < 1.135 && kerb.shifted(edge, dir)
    }
  }
  // Populate the block once on arrival, with staggered queues already at
  // red lights. During a drive replacements enter beyond the near field.
  function neighbourhood(p) {
    if (arms && origin && distance(origin, p) < 24) return
    const jump = !origin || distance(origin, p) > 115
    origin = p.clone()
    arms = streets.signals.arms.filter((a) => distance(a, p) < horizon + 40)
    queue = []
    if (!jump) return
    // The streets of another quarter are full of life at once, not only at their ends.
    for (const o of movers) {
      if (o.edge && distance(o.car.pos, p) > horizon + 22) leave(o)
      o.pause = 0
      if (!o.edge) o.recycled = false
    }
    flow = 1
    if (nearFair(p)) {
      // Aram is too narrow for the general two-way traffic sampler.
      // Seed a short headway at the approach, then follow the mapped one-way.
      const edge = roads
        .near(p)
        .filter((e) => e.street.en === 'Aram Street' && e.street.one === 1 && e.length > 26)
        .sort((a, b) => b.length - a.length)[0]
      if (edge)
        for (let j = 0; j < (daylight.index === 3 ? 1 : 3); j++)
          queue.push({ edge, dir: 1, along: edge.length - 6.5 - j * 7.46, slot: 0, queued: true })
    }
    const red = arms
      .filter((a) => lamp(a, streets.signals.time) === 2 && distance(a, p) < 150)
      .sort((a, b) => distance(a, p) - distance(b, p))
    for (const a of red) {
      const { edge, dir } = a
      const count = min(3, plan.count(edge, dir)),
        rows = max(1, [4, 3, 4, 2][daylight.index] - ('AB'.includes(about(edge.street).cls) ? 0 : 2))
      for (let row = 0; row < rows; row++)
        for (let slot = 0; slot < count; slot++) {
          const along = edge.length - a.back - 2.5 - row * 6.45 - slot * 0.21
          if (along > 4 && queue.length < 26 && (row !== 3 || slot !== 1)) queue.push({ edge, dir, along, slot, queued: true })
        }
    }
  }

  // A place on the road for a car that has none.
  function join(v, p) {
    const car = v.car
    // The buses with a route come from where they are on it.
    const due = numbered(v) ? routes.due(v.bus, p, horizon) : null
    for (let i = 0; i < (due ? due.length : v.recycled ? 7 : 28); i++) {
      let seed = due ? { ...due[i], slot: plan.count(due[i].edge, due[i].dir) - 1, queued: false } : v.bus || v.cyber != null ? null : queue.shift()
      if (!seed) {
        const edge = roads.pick(p)
        if (!edge) return
        if (edge.street.w < 5.2 && !(edge.street.en === 'Aram Street' && edge.street.one === 1 && nearFair(edge.a))) continue
        if (v.bus && !busStreet(v.bus, edge)) continue
        if (v.cyber != null && (!wide(edge) || !allowed(...middle(edge)))) continue
        const dir = edge.street.one || rnd() > 0.5 ? 1 : -1
        seed = { edge, dir, along: rnd(0, edge.length), slot: Math.floor(rnd() * plan.count(edge, dir)), queued: false }
        if (v.bus) seed.slot = plan.count(edge, dir) - 1
      }
      const { edge } = seed
      if (!plan.through(edge, seed.dir)) continue
      if (edge.length - seed.along < 7.2 && plan.driveway(seed)) continue
      const lat = laneOffset(seed, plan)
      beside(edge, seed.dir, seed.along, lat)
      const pos = seat(seed, spot.x, spot.z, V()),
        d = distance(pos, p)
      if (d < (seed.queued ? 11 : v.recycled ? 112 : v.bus ? 40 : 24) || d > horizon) continue
      // Who comes from afar mostly drives towards us, or the street runs empty.
      const toward = ((p.x - pos.x) * edge.nx + (p.z - pos.z) * edge.nz) * seed.dir
      if (v.recycled && !seed.queued && toward < 0 && (due || rnd() < 0.75)) continue
      if (ways.cuts(edge).some((c) => seed.along * seed.dir + (seed.dir === 1 ? 0 : edge.length) > c.from - 2 && seed.along * seed.dir + (seed.dir === 1 ? 0 : edge.length) < c.to + 2)) continue
      if (alongLanding(pos) != null || !clearOfGate(pos) || !clearOfSpringWalk(edge.street.en, pos)) continue
      const [u, z] = avenueCoords(pos)
      if (abs(u) < 13 && crossings.some(({ v, a }) => abs(z - v - u * Math.tan(a)) < 10)) continue
      const own = over(v),
        aside = (q) => abs((q.x - pos.x) * edge.nz - (q.z - pos.z) * edge.nx)
      if (
        // Cars at the kerb do not stand in the way of a bus that comes along its lane.
        near.some((c) => distance(c.pos, pos) < 8 + own && !(due && aside(c.pos) > 2.2)) ||
        movers.some((o) => {
          if (o === v || !o.edge) return false
          const q = o.car.pos,
            extra = own + over(o)
          if (distance(q, pos) > (seed.queued ? 5.99 : 8) + extra) return false
          return (edge !== o.edge && !due) || aside(q) < 2.55
        })
      )
        continue
      if (streets.contact(pos.x, pos.z, 1.12, pos.y) || streets.solid(pos.x, pos.z, pos.y)) continue
      Object.assign(v, seed, { lat, others: null, past: null, turn: null, wait: 0, ringMetres: 0, next: undefined, arc: null, dodge: null, halt: null, served: null, still: 0, patience: 0, back: 0, gives: 0, barred: 0, touch: null, dwell: 0, rest: undefined, stopped: false })
      v.hx = edge.nx * v.dir
      v.hz = edge.nz * v.dir
      if (due) {
        v.run.driver = v
        v.board(routes.board(v))
      }
      v.renew?.(pos.x, pos.z, 'AB'.includes(about(edge.street).cls))
      car.hit = null
      car.pos.copy(pos)
      car.group.rotation.set(0, atan2(v.hx, v.hz), 0)
      alignToRoad(car)
      v.rolling = seed.queued ? 0 : v.speed
      decide(v, plan, roads.here)
      return
    }
  }

  // Pushed off its lane: wait with both indicators, then find back.
  function recover(v, p, dt) {
    v.rest = (v.rest ?? 9 + v.order % 5) - dt
    v.car.signal = 2
    if (v.car.group.visible) v.car.update(dt, 0, 0, true)
    if (v.rest > 0) return
    const { edge: e, dir } = v,
      a = dir === 1 ? e.a : e.b
    const x = v.car.pos.x - a.x,
      z = v.car.pos.z - a.z
    const along = (x * e.nx + z * e.nz) * dir,
      side = (z * e.nx - x * e.nz) * dir
    const far = distance(v.car.pos, p) > 70
    if (far || !v.next) return far ? leave(v) : void (v.rest = 6)
    if (along < -4 || along > e.length + 4 || abs(side) > e.street.w / 2 + 3) return void (v.rest = 6)
    Object.assign(v, { along: max(0, min(e.length, along)), lat: side, arc: null, stopped: false, rest: undefined, rolling: 0, still: 0, patience: 4 })
    v.car.signal = 0
  }
  function leave(v) {
    if (v.run) routes.leave(v)
    leaveRoad(v)
    v.car.signal = 0
    v.arc = v.dodge = v.halt = v.came = null
    v.rest = undefined
  }

  function advance(v, ds, target) {
    // Change over to the wanted side no quicker than a car can.
    const pace = v.dodge ? 1.2 : v.meets ? 0.6 : v.halt || v.bus ? 0.26 : 0.34
    if (!v.arc) v.lat += max(-ds * pace, min(ds * pace, target - v.lat))
    v.along += ds
    if (v.arc) {
      const { arc } = v
      arc.q += ds
      if (!arc.over && arc.q > arc.len / 2) {
        arc.over = true
        v.came = null
        enter(v, plan)
        v.along = arc.u1 - (arc.len - arc.q)
      }
      if (arc.q >= arc.len) {
        v.along = arc.u1 + arc.q - arc.len
        v.lat = arc.there
        v.arc = null
        if (v.next === undefined) decide(v, plan, roads.here)
      }
      return true
    }
    if (v.edge.length - v.along < 22 && v.next) {
      const c = corner(v, plan)
      if (c && v.along >= v.edge.length + c.s0) {
        const node = v.dir === 1 ? v.edge.b : v.edge.a,
          { next } = v
        const from = beside(v.edge, v.dir, v.along, v.lat, V()),
          mid = beside(v.edge, v.dir, v.edge.length + c.s, v.lat, V()),
          to = V()
        to.x = node.x + (next.edge.nx * c.u1 - next.edge.nz * c.there) * next.sign
        to.z = node.z + (next.edge.nz * c.u1 + next.edge.nx * c.there) * next.sign
        // The length of the curve, close enough.
        const len = (hypot(mid.x - from.x, mid.z - from.z) + hypot(to.x - mid.x, to.z - mid.z) + hypot(to.x - from.x, to.z - from.z)) / 2
        if (len > 2) v.arc = { from, mid, to, len, q: 0, u1: c.u1, there: c.there, over: false }
        return true
      }
    }
    while (v.along > v.edge.length) {
      if (!v.next) {
        v.along = v.edge.length
        return false
      }
      const rest = v.along - v.edge.length
      v.came = { edge: v.edge, dir: v.dir, slot: v.slot }
      enter(v, plan)
      v.along = rest
      decide(v, plan, roads.here)
    }
    return true
  }
  const place = V()
  function where(v) {
    if (v.arc) {
      const { from, mid, to, q, len } = v.arc,
        t = min(1, q / len),
        a = (1 - t) * (1 - t),
        b = 2 * t * (1 - t),
        c = t * t
      v.hx = (mid.x - from.x) * (1 - t) + (to.x - mid.x) * t
      v.hz = (mid.z - from.z) * (1 - t) + (to.z - mid.z) * t
      const l = hypot(v.hx, v.hz) || 1
      v.hx /= l
      v.hz /= l
      return seat(v, from.x * a + mid.x * b + to.x * c, from.z * a + mid.z * b + to.z * c, place)
    }
    v.hx = v.edge.nx * v.dir
    v.hz = v.edge.nz * v.dir
    let side = v.lat
    // Keep the lane across map shape points. Only come to the middle of a small
    // lane where there is no way on in this direction.
    if (!v.next && !v.edge.street.one) side *= max(0, min(1, (v.edge.length - v.along) / 6))
    beside(v.edge, v.dir, v.along, side)
    const h = streetFloor(spot.x, spot.z, null, roadLevel(v.edge.street))
    if (side && v.edge.street.w < 8 && (streets.contact(spot.x, spot.z, 1.0, h) || streets.solid(spot.x, spot.z, h))) beside(v.edge, v.dir, v.along, side * 0.4)
    return seat(v, spot.x, spot.z, place)
  }

  function lookAround(v) {
    const { x, z } = v.car.pos
    v.look = 0.3 + (v.order % 5) * 0.02
    v.others = movers.filter((o) => o !== v && o.edge && abs(o.car.pos.x - x) < 46 && abs(o.car.pos.z - z) < 46)
    v.parked = []
    for (const e of new Set([v.edge, v.next?.edge, v.came?.edge]))
      if (e)
        for (const q of kerb.spots(e)) {
          if (abs(q.x - x) > 22 || abs(q.z - z) > 22 || kerb.empty.has(q.key)) continue
          const { long, wide = 1.8 } = bodies[q.body]
          v.parked.push((q.box ??= { x: q.x, y: 0, z: q.z, ux: sin(q.yaw), uz: cos(q.yaw), long, wide }))
        }
  }
  // Those who stand around a driver: at the kerb, pushed out of there, left on the road,
  // and the car of the player.
  const standing = []
  function stones(v, active) {
    const { x, y, z } = v.car.pos
    standing.length = 0
    for (const q of v.parked) {
      q.y = y
      standing.push(q)
    }
    for (const c of near) if (abs(c.pos.x - x) < 22 && abs(c.pos.z - z) < 22) standing.push(outline({}, c))
    if (active) standing.push(outline({}, active))
    return standing
  }
  // Does everybody here wait for the next one, and the last one for this one?
  function ring(v) {
    let o = v
    for (let i = 0; i < 8; i++) {
      o = o.waitsFor
      if (!o?.edge || o.rolling > 0.3 || (o !== v && o.patience > 0)) return false
      if (o === v) return i > 0
    }
    return false
  }

  // Two that stand nose to side: one backs off the way it came, as far as nobody is
  // behind, and lets the other one go.
  function retreat(v, dt, active, p) {
    const { car, arc } = v,
      ds = min(v.back, 1.35 * dt),
      { along, edge, dir, slot, next: onward, bend, want, came } = v,
      q = arc?.q
    lookAround(v)
    v.along = along - ds
    if (v.along < 0) {
      // Out of the crossing again, to the piece of street before.
      if (came && !arc && !v.bus) {
        v.next = { edge, sign: dir }
        v.edge = came.edge
        v.dir = came.dir
        v.slot = v.want = came.slot
        v.bend = bendOf(v.edge, v.dir, v.next)
        v.came = null
        v.along += v.edge.length
      } else v.along = 0
    }
    if (arc) {
      arc.q = q - ds
      if (arc.over) arc.q = max(arc.len / 2 + 0.01, arc.q)
      else if (arc.q <= 0) v.arc = null
    }
    const next = where(v),
      far = hypot(next.x - car.pos.x, next.z - car.pos.z),
      k = min(1, (ds * 1.3) / (far || 1))
    next.x = car.pos.x + (next.x - car.pos.x) * k
    next.z = car.pos.z + (next.z - car.pos.z) * k
    const turn = max(-ds * 0.4, min(ds * 0.4, turned(atan2(v.hx, v.hz) - car.group.rotation.y)))
    outline(mineNow, car)
    outline(mineNext, car, next, car.group.rotation.y + turn)
    const into = (c) => c !== car && overlapOf(mineNext, outline(theirs, c)) > overlapOf(mineNow, theirs) + 0.0005
    const behind = (c, room) => {
      const x = c.x - car.pos.x,
        z = c.z - car.pos.z,
        back = -(x * mineNow.ux + z * mineNow.uz)
      return back > 0 && back < mineNow.long / 2 + room && abs(x * mineNow.uz - z * mineNow.ux) < 1.4 && abs(c.y - car.pos.y) < 2
    }
    const tail = v.others.find((o) => o.edge && into(o.car))
    // Who stands behind backs off as well, and so on through the queue.
    if (tail && tail !== v.asked && !tail.back && !tail.barred && !tail.bus && !tail.stopped && tail.rolling < 0.3 && tail.hx * v.hx + tail.hz * v.hz > 0.5) {
      tail.back = tail.whole = min(8, v.back + 0.2)
      tail.touch = tail.asked = v
    }
    const wall = stones(v, active).some((q) => overlapOf(mineNext, q) > overlapOf(mineNow, q) + 0.0005)
    // Nor over somebody who crosses the street behind it.
    const crossing = [...onZebras, ...crossers].some((a) => !a.hit && !a.inactive && behind(a.body.pos, 1.6))
    if (far < 0.002 || tail || wall || crossing || (!active && behind(p, 1.6))) {
      Object.assign(v, { along, edge, dir, slot, next: onward, bend, want, came, arc })
      if (arc) arc.q = q
      where(v)
      // Did it get away from the other one at all?
      if (v.back > v.whole - 0.3) v.barred = tail?.back ? 0.8 : 4
      v.back = 0
    } else {
      car.pos.copy(next)
      car.group.rotation.y += turn
      alignToRoad(car)
      v.back -= ds
    }
    v.rolling = 0
    v.cause = 'back'
    if (v.back < 0.01) {
      v.back = 0
      if (!v.barred) v.gives = 3.5 + 1.5 * (v.tries ?? 1)
      v.still = 0
    }
    if (car.group.visible) car.update(dt, v.back ? -1.35 : 0, 0, false)
  }

  // Bus stops ahead on this side of the street.
  function halting(v) {
    if (v.halt && v.halt.edge !== v.edge) v.halt = null
    if (!v.halt && !v.arc) {
      const stops = v.run ? v.run.way.legs[v.leg].stops : kerb.busStops(v.edge).filter((q) => q.dir === v.dir)
      const stop = stops.find((q) => q.id !== v.served && q.along > v.along + 3)
      if (stop) {
        const at = min(v.edge.length - 1, max(3, stop.along - v.long / 2 + 0.7))
        if (at > v.along - 1) v.halt = { edge: v.edge, id: stop.id, at }
      }
    }
    if (!v.halt) return Infinity
    const left = v.halt.at - v.along
    if (left < 0.7 && (v.rolling < 0.3 || left < -1)) {
      v.dwell = (v.dwell || 6 + rnd() * 5) - v.step
      if (v.dwell <= 0) {
        v.served = v.halt.id
        v.halt = null
        v.pulling = 3
        if (v.run) v.board(routes.board(v))
        v.dwell = 0
        return Infinity
      }
      return 0
    }
    return max(0, left)
  }

  return (v, dt, p, active, garage, velocity) => {
    if (!inCentre(p.x, p.z)) return
    if (!plan || network !== streets.edges) begin(garage)
    if (fleet.length !== size) {
      size = fleet.length
      movers = fleet.filter((o) => o.central)
    }
    neighbourhood(p)
    // Which standing cars are close is asked for some times a second, not for each driver.
    if (v === movers[0]) {
      frame++
      now += dt
      routes.pass(dt)
      // They come before the others, who would leave no room for a bus.
      for (const o of movers) {
        if (!numbered(o) || resting(o) || o.edge || o.stopped || (o.pause = (o.pause ?? 0) - dt) > 0) continue
        join(o, p)
        if (!o.edge) o.pause = 0.35
      }
      const pace = active || !velocity ? 0 : hypot(velocity.x, velocity.z)
      stepping = null
      if (pace > 0.5) {
        const { edge, d } = streets.nearest(p.x, p.z)
        if (edge.street.type === 'road' && d < edge.street.w / 2) stepping = { x: p.x, z: p.z, to: { x: p.x + velocity.x * 3, z: p.z + velocity.z * 3 }, pace }
      }
      if ((clock -= dt) < 0) {
        clock = 0.4
        near = garage.filter((c) => c !== active && abs(c.pos.x - p.x) < horizon + 30 && abs(c.pos.z - p.z) < horizon + 30)
        // Parked cars that were pushed out of their place.
        for (const o of fleet) if ((o.kerb || o.own) && o.car.group.visible) near.push(o.car)
      }
    }
    const car = v.car
    if (resting(v)) {
      if (v.edge) leave(v)
      return
    }
    const away = v.edge ? distance(p, car.pos) : 0
    if (v.edge && away > horizon + 22) leave(v)
    if (v === movers[0]) {
      const on = movers.filter((o) => o.edge)
      flow += ((on.length ? on.filter((o) => o.rolling > 0.3 || o.cause === 'light').length / on.length : 1) - flow) * min(1, dt * 0.4)
    }
    // Where it hardly moves nobody drives in any more, until it does.
    if (!v.edge && v.recycled && flow < 0.55) return
    if (!v.edge) {
      if (numbered(v)) return
      v.pause = (v.pause ?? 0) - dt
      if (v.cyber != null && !due(v.cyber, streets.signals.time, p)) return
      if (v.pause > 0 || !(v.bus ? daylight.index < 3 || v.order % 4 === 0 : onShift(v.order, daylight.index, car.service))) return
      join(v, p)
      // Where there is no room now, there will be none in the next frame either.
      if (!v.edge) return void (v.pause = 0.35)
    }
    if (car.service) {
      v.responding = !v.stopped && responding(car.service, streets.signals.time)
      car.beacon?.(v.responding, streets.signals.time)
    }
    if (v.stopped) return recover(v, p, dt)
    // Far cars move every second or third frame, by as much more.
    v.debt = (v.debt ?? 0) + dt
    if (away > 70 && (frame + v.order) % (away > 115 ? 3 : 2)) return
    dt = min(0.12, v.debt)
    v.debt = 0
    v.step = dt
    if (v.back) return retreat(v, dt, active, p)
    v.gives = max(0, (v.gives ?? 0) - dt)
    v.barred = max(0, (v.barred ?? 0) - dt)
    const dx = v.hx,
      dz = v.hz,
      mine = over(v)
    const gate = ways.ahead(v, mine),
      line = gate ? gate.line : Infinity
    let light = v.arc ? Infinity : stopDistance(arms, streets.signals.time, mine ? beside(v.edge, v.dir, v.along + mine, v.lat, place) : car.pos, dx, dz, v.rolling)
    // Between the halves of two avenues there is no room to wait. The light that hangs
    // there counts before the first half, and who is past that drives on.
    if (light < Infinity) {
      if (v.along + light < boxOf(v.edge, -v.dir) + mine) light = Infinity
      else if (gate?.node && light > gate.mid - 6 && light < gate.mid + gate.span + mine) light = line > -0.4 ? max(0, line) : Infinity
    }
    let room = light,
      cause = light < 26 ? 'light' : ''
    const calm = v.patience > 0
    function follow(q, gap, what, half = 2.09) {
      if (abs(q.y - car.pos.y) > 2.35) return
      const x = q.x - car.pos.x,
        z = q.z - car.pos.z
      const ahead = dx * x + dz * z - mine
      if (ahead > 0 && ahead < 25 && abs(dz * x - dx * z) < half) {
        const left = max(0, ahead - gap)
        if (left < room) {
          room = left
          cause = what
          v.block = q
        }
      }
    }
    if (!active) {
      // Somebody who keeps standing on the road is driven around, slowly.
      v.dodge?.q === p ? follow(p, 2.5, 'walker', 1.4) : follow(p, 4.4, 'walker')
      if (yieldAtCrossing(car.pos, dx, dz, p) || yieldAtLanding(car.pos, dx, dz, p)) {
        room = 0
        cause = 'walker'
      }
    } else follow(active.pos, 5.78, velocity && hypot(velocity.x, velocity.z) > 1.5 ? 'player' : 'parked')
    for (const c of near) if (c.pos !== v.dodge?.q) follow(c.pos, 5.78, 'parked')
    // Only a few of the others are close. Who they are is asked three times a second.
    if (!v.others || (v.look = (v.look ?? 0) - dt) < 0) lookAround(v)
    v.entry = plan.driveway(v)
    let evade = 0,
      meet = false,
      by = null
    const merge = plan.mergeDistance(v)
    // Nobody drives onto a crossing that he cannot leave again, or where somebody
    // still drives across.
    if (v.turn) {
      if ((v.clear -= v.rolling * dt) < 0) v.turn = null
      else v.turn.last = now
    }
    const box = line > -0.6 && line < 22 ? gate.mid : Infinity,
      span = gate ? gate.span : 0,
      node = gate?.node
    // Who has to wait at the line is no obstacle for those who have their turn.
    v.held = false
    if (gate && line < 7 + v.rolling && !ways.enter(v, gate, now, mine)) {
      v.held = true
      if (max(0, line) < room) {
        room = max(0, line)
        cause = 'cross'
        v.block = null
      }
    }
    for (const other of v.others) {
      if (!other.edge) continue
      const q = other.car.pos
      if (abs(q.x - car.pos.x) > 34 || abs(q.z - car.pos.z) > 34) continue
      // Somebody who left the lane as well, into the same one, is in front again.
      if (q === v.dodge?.q) {
        if (other.edge === v.edge && other.dir === v.dir && abs(other.lat - v.dodge.side) < 1.9 && other.along > v.along) v.dodge = null
        else continue
      }
      if (other.stopped) {
        follow(q, 5.78 + over(other), 'parked')
        continue
      }
      const along = dx * (other.hx ?? 0) + dz * (other.hz ?? 0)
      // Two halves of an avenue can lie closer together on the map than their lanes
      // are wide. Who meets there goes to the right a little, as everywhere.
      if (along < -0.8) {
        const x = q.x - car.pos.x,
          z = q.z - car.pos.z,
          ahead = dx * x + dz * z,
          gap = dx * z - dz * x
        if (ahead > -6 && ahead < 30 && abs(gap) < 2.35) {
          evade = max(evade, (gap + 2.4) / 2)
          if (ahead > 0 && ahead < 14 && gap > -1.7) meet = true
        }
        continue
      }
      if (box < Infinity && along > 0.8 && other.rolling < 1) {
        const x = q.x - car.pos.x,
          z = q.z - car.pos.z,
          ahead = dx * x + dz * z - over(other)
        if (ahead > (node ? box : line + mine) && ahead < box + span + 7 && abs(dx * z - dz * x) < 2.2 && max(0, line) < room) {
          room = max(0, line)
          cause = 'box'
        }
      }
      if (box < Infinity && !calm && max(0, line) < room) {
        const far = over(other),
          x = q.x - car.pos.x,
          z = q.z - car.pos.z,
          ahead = dx * x + dz * z
        const inside = abs(along) < 0.8 && line > -0.4 && (node ? hypot(q.x - node.x, q.z - node.z) < v.edge.street.w / 2 + 3.1 + far : ahead > 0 && ahead < box + span && abs(dx * z - dz * x) < 3.4 + far)
        const full = node && v.next && abs(v.bend) > 0.36 && other.edge === v.next.edge && other.dir === v.next.sign && other.rolling < 1 && other.along < boxOf(v.next.edge, -v.next.sign) + 4 + far + mine
        if (inside || full) {
          room = max(0, line)
          cause = inside ? 'cross' : 'box'
          v.block = q
          by = other
        }
      }
      if (along < 0.8 && other.held && other.rolling < 0.5 && (v.turn || (gate?.t && line < -0.4))) continue
      // Who waited long enough no longer lets everybody else go first.
      if (along < 0.8) {
        if (tangled(v, other)) continue
        if (calm) {
          follow(q, 2.9, 'cross', 2.3)
          continue
        }
      }
      const left = trafficRoom(v, other, dx, dz, merge, room)
      if (left < room) {
        room = left
        cause = along > 0.8 ? 'lead' : 'cross'
        v.block = q
        by = other
      }
    }
    // The player on foot walks in front of the cars: they brake for the way ahead.
    if (stepping && away < 30) {
      const left = zebraRoom(v, stepping, dx, dz, mine)
      if (left < room && left > (v.rolling * v.rolling) / 12 && !v.dodge && !(v.still > 6)) {
        room = left
        cause = 'walker'
        v.block = p
      }
    }
    // For people on a zebra everybody stops, also the one who turns into the street.
    if (onZebras.size && !v.responding && !(v.cause === 'walker' && v.still > 12))
      for (const a of onZebras) {
        const cross = a.route?.cross
        if (!cross || a.hit) {
          onZebras.delete(a)
          continue
        }
        const { x, z } = a.body.pos
        if (abs(x - car.pos.x) > 30 || abs(z - car.pos.z) > 30) continue
        // At a light they go when it is their turn.
        if (cross.waits && (cross.way.arms.length || cross.since < 60 || cross.since > 1100)) continue
        const left = zebraRoom(v, { x, z, to: cross.waits ? cross.to : a.end, pace: 1.6, waits: cross.waits }, dx, dz, mine)
        if (left < room) {
          room = left
          cause = 'walker'
          v.block = null
        }
      }
    if (v.edge.street.en === 'Hanrapetutyan Street') room = gateRoom(car.pos, active ? null : p, room)
    room = springWalkRoom(v.edge.street.en, car.pos, dx, dz, active ? null : p, room, velocity)
    const aram = v.edge.street.en === 'Aram Street' && nearFair(car.pos)
    if (aram)
      for (const actor of crossers) {
        if (actor.inactive || actor.hit) continue
        follow(actor.body.pos, 4.48, 'walker')
      }
    if (v.bus) {
      const stop = halting(v)
      if (stop < room) {
        room = stop
        cause = 'stop'
      }
    }
    // Backed off for somebody: stays there until they are through.
    if (v.gives && v.touch?.edge && distance(v.touch.car.pos, car.pos) < 11 + mine) {
      room = 0
      cause = 'gives'
    }
    // Slower before a turn and in it.
    const remaining = v.edge.length - v.along
    const inTurn = (v.bend > 0 ? 4.4 : 5.4) - (v.long > 7 ? 1.3 : 0)
    const turn = v.arc ? inTurn : abs(v.bend) > 0.5 && remaining < 45 ? sqrt(inTurn * inTurn + 4 * max(0, remaining - 9)) : Infinity
    const { cls } = about(v.edge.street)
    const pace = (v.responding ? v.speed + 1.65 : v.speed) * haste[cls] * (v.bus ? 0.82 : 1)
    const cruise = min(aram ? 5.25 : circulating(v.edge) ? 5.6 : Infinity, pace, turn, 3.7 + merge * 0.38, v.dodge || meet || (calm && remaining < 26) ? 2.6 : Infinity)
    const { rolling } = followGap(v.rolling, cruise, room, dt)

    // Which side of the lane: around something that stands there, to a bus stop.
    let side = plan.shift(v, laneOffset(v, plan))
    side += min(evade, 1.6)
    v.meets = evade > 0
    if (v.halt && v.halt.at - v.along < 24) side = max(side, v.edge.street.w / 2 - v.car.wide / 2 - 0.32)
    const lane = min(side, laneOffset(v, plan)),
      body = { edge: v.edge, dir: v.dir, wide: car.wide, long: car.long }
    if (v.dodge) {
      const q = v.dodge.q,
        ahead = dx * (q.x - car.pos.x) + dz * (q.z - car.pos.z)
      if (ahead < -6.5 - mine || (v.dodge.left -= dt) < 0) v.dodge = null
      else side = v.dodge.side
    }
    // As far as those who stand at the kerb leave room.
    if (!v.arc && v.parked.length) side = berth(body, v.parked, v.along, lane, side)
    // Into the lane for the turn, when nobody is beside.
    // Also past a car or a bus that keeps standing in this one.
    const past = v.still > 2.5 && remaining > (v.still > 8 ? 13 : 30) && !v.bus && (cause === 'lead' || cause === 'parked')
    if ((past || (v.want !== v.slot && remaining > 24 && v.rolling > 2)) && !v.arc && (frame + v.order) % 20 === 0) {
      const n = plan.count(v.edge, v.dir),
        step = past ? (v.slot ? v.slot - 1 : min(n - 1, 1)) : min(n - 1, max(0, v.slot + Math.sign(v.want - v.slot)))
      const to = plan.track(v.edge, v.dir, step, v.along)
      if (step === v.slot) v.want = past ? v.want : v.slot
      else if (!v.others.some((o) => o.edge === v.edge && o.dir === v.dir && abs(o.along - v.along) < 8.5 + mine && abs(o.lat - to) < 1.9)) {
        v.shifting = Math.sign(step - v.slot) * 2.2
        v.slot = step
        // Stays there for a moment before it wants to go back.
        if (past) {
          v.want = step
          if (v.block) v.dodge = { q: v.block, side: to, left: 8 }
          v.still = 0
        }
      }
    }

    v.rolling = rolling
    const old = { leg: v.leg, edge: v.edge, dir: v.dir, slot: v.slot, next: v.next, bend: v.bend, want: v.want, ringMetres: v.ringMetres, arc: v.arc, q: v.arc?.q, over: v.arc?.over, along: v.along, lat: v.lat, hx: dx, hz: dz }
    if (!advance(v, rolling * dt, side)) {
      // The end of a small street. Out of sight he may drive on somewhere else.
      v.rolling = 0
      if (away > 60) return leave(v)
    }
    const next = where(v)
    // Where it really gets in this frame: no further than it drives, and the nose
    // follows the way, as far as the wheels can turn it.
    const ds = v.rolling * dt,
      gap = hypot(next.x - car.pos.x, next.z - car.pos.z)
    const k = gap > ds * 1.45 + 0.004 ? (ds * 1.45 + 0.004) / gap : 1
    const sx = (next.x - car.pos.x) * k,
      sz = (next.z - car.pos.z) * k
    const wantYaw = hypot(sx, sz) > 0.01 && sx * v.hx + sz * v.hz > 0 ? atan2(sx * 0.6 + v.hx * ds * 0.4, sz * 0.6 + v.hz * ds * 0.4) : atan2(v.hx, v.hz)
    const most = ds * (v.long > 7 ? 0.3 : 0.55)
    let yaw = max(-most, min(most, turned(wantYaw - car.group.rotation.y) * min(1, dt * (v.long > 7 ? 3.4 : 7))))
    next.x = car.pos.x + sx
    next.z = car.pos.z + sz
    // Check the curved path into a turn as well as the straight approach.
    const clash = (q, alignment) => {
      if (abs(car.pos.y - q.y) > 1.65) return false
      const x = q.x - next.x,
        z = q.z - next.z
      if (abs(x) > 5 || abs(z) > 5) return false
      const d2 = x * x + z * z
      if (d2 > 24.5 || d2 >= (q.x - car.pos.x) ** 2 + (q.z - car.pos.z) ** 2) return false
      if (d2 > 2.18 ** 2 && !(!calm && alignment && v.hx * x + v.hz * z > 0 && abs(v.hz * x - v.hx * z) < 2.0 && d2 < 17)) return false
      v.bumped = q
      return true
    }
    // Whatever the rules above allow: nobody drives into the body of another car.
    const closer = (q) => {
      const deep = overlapOf(mineNext, q)
      return deep > 0 && deep > overlapOf(mineNow, q) + 0.0005
    }
    const touches = (o) => o.edge && closer(outline(theirs, o.car))
    const inTheWay = () => v.others.find(touches) ?? (standing.some(closer) ? stone : undefined)
    if (rolling > 0) {
      outline(mineNow, car)
      outline(mineNext, car, next, car.group.rotation.y + yaw)
      stones(v, active)
      let body = inTheWay()
      // The tail of a long one would swing into somebody: first straight on, then turn.
      if (body && yaw) {
        outline(mineNext, car, next)
        if (!inTheWay()) {
          yaw = 0
          body = null
        }
      }
      // Or beside somebody: on along its own nose, to the lane when it is past.
      if (body && !v.arc && mineNow.ux * v.hx + mineNow.uz * v.hz > 0.9) {
        const { x, z } = next,
          a = v.dir === 1 ? v.edge.a : v.edge.b
        next.x = car.pos.x + mineNow.ux * ds
        next.z = car.pos.z + mineNow.uz * ds
        outline(mineNext, car, next)
        if (inTheWay()) {
          next.x = x
          next.z = z
        } else {
          yaw = 0
          body = null
          v.lat = ((next.z - a.z) * v.edge.nx - (next.x - a.x) * v.edge.nz) * v.dir
        }
      }
      if (body === stone) v.stuck = (v.stuck ?? 0) + dt
      else if (body) {
        v.touch = body
        body.touch ??= v
      } else if (rolling > 0.3) {
        v.touch = null
        v.stuck = 0
      }
      const hit =
        !!body ||
        near.some((c) => clash(c.pos, c.pos !== v.dodge?.q)) ||
        (active && clash(active.pos, true)) ||
        v.others.some((o) => {
            if (!o.edge) return false
            const way = dx * (o.hx ?? dx) + dz * (o.hz ?? dz),
              same = way > 0.5
            if (way < -0.8 || (!same && tangled(v, o))) return false
            if (!clash(o.car.pos, o.car.pos !== v.dodge?.q && same)) return false
            // Side by side the one in front goes first, or both would wait for ever.
            const lead = v.hx * (car.pos.x - o.car.pos.x) + v.hz * (car.pos.z - o.car.pos.z)
            return !same || lead < -0.2 || (lead < 0.2 && v.order > o.order)
          })
      if (hit) {
        const { q, over, ...rest } = old
        Object.assign(v, rest)
        if (v.arc) Object.assign(v.arc, { q, over })
        v.rolling = 0
        cause ||= 'bump'
      }
    }
    const moved = v.rolling > 0

    v.cause = cause
    v.waitsFor = cause === 'cross' || cause === 'lead' || cause === 'box' || cause === 'bump' ? by : null
    // At a green light nobody lets turning cars go first for ever.
    if (cause === 'cross' && gate && !gate.t && gate.node && line > -0.4 && v.still > 2) v.patience = max(v.patience, 4.5)
    // Waiting for others, lights and stops do not count.
    if (v.rolling > 2) v.wait = 0
    else if (v.rolling < 0.3 && cause !== 'light' && cause !== 'stop') v.wait = (v.wait ?? 0) + dt
    // A jam opens again: first the one who waited longest drives, then a driver goes
    // around what stands in the way, and out of sight the knot is taken away.
    v.patience = max(0, (v.patience ?? 0) - dt)
    const knot = v.touch?.edge && v.rolling < 0.3 && cause !== 'light' && cause !== 'gives' ? v.touch : null
    if (knot && overlapOf(outline(mineNow, car), outline(theirs, knot.car, knot.car.pos, knot.car.group.rotation.y)) === 0 && distance(knot.car.pos, car.pos) > 6 + mine + over(knot)) v.touch = null
    else if (knot) {
      if (knot.back || knot.gives) v.patience = max(v.patience, 1)
      else if (!v.bus && !v.barred && v.still > (v.order < knot.order || knot.barred || knot.bus ? 1.6 : 3.2)) {
        // Not far enough last time: further now.
        v.tries = min(3, (v.tries ?? 0) + 1)
        v.back = v.whole = 1.4 + 2 * v.tries
        v.asked = null
      }
    }
    // Too close to a parked car to get past it: back a little and out in a wider curve.
    if (v.stuck > 1.4 && !v.back && !v.barred && !v.bus) {
      v.tries = min(3, (v.tries ?? 0) + 1)
      v.back = v.whole = 1.2 + 1.2 * v.tries
      v.asked = null
      v.stuck = 0
    }
    if (v.rolling > 0.3 || cause === 'light' || cause === 'stop' || cause === 'player') v.still = 0
    else v.still = (v.still ?? 0) + dt
    if (v.still > (cause === 'walker' ? 6 : 3) && (cause === 'parked' || (cause === 'walker' && v.block === p)) && !v.dodge && !v.arc) {
      const q = v.block,
        a = v.dir === 1 ? v.edge.a : v.edge.b,
        at = ((q.z - a.z) * v.edge.nx - (q.x - a.x) * v.edge.nz) * v.dir,
        half = v.edge.street.w / 2 - 1.1,
        far = (q.x - car.pos.x) * dx + (q.z - car.pos.z) * dz
      // Not where cars are parked, neither here nor beside what is in the way.
      const free = (d) => abs(berth({ ...body, wide: car.wide }, v.parked, v.along, v.lat, d, max(0, far) + 5) - d) < 0.05
      const ways = [at - 2.7, at + 2.7].filter((d) => abs(d) < half && free(d))
      if (ways.length) v.dodge = { q, side: ways.sort((a, b) => abs(a - v.lat) - abs(b - v.lat))[0], left: 9 }
      v.still = 0
    }
    if (v.still > 3.5 && v.waitsFor && ring(v)) {
      v.patience = 4.5
      v.still = 0
    }
    if (cause !== 'walker' && v.still > (cause === 'cross' ? 14 : 17) + (v.order % 7) * 0.4) {
      v.patience = 4.5
      v.still = 0
      v.knots = (v.knots ?? 0) + 1
    }
    if (v.wait > 24 && away > 75 && cause !== 'walker') return leave(v)
    // Behind the back of the player nobody has to see how a knot is untied.
    if (v.wait > 12 && away > 30 && cause !== 'walker' && behindView(car.pos)) return leave(v)
    if (v.rolling > 3) v.knots = v.tries = 0

    if (moved) {
      car.pos.copy(next)
      car.group.rotation.y += yaw
      v.swing = (v.swing ?? 0) + ((ds > 0.01 ? (yaw / ds) * (v.long > 7 ? 5.8 : 2.7) : 0) - (v.swing ?? 0)) * min(1, dt * 8)
      alignToRoad(car)
    }
    if (v.bus === 'trolley') v.wires = about(v.edge.street).wired ? v.edge.street.w / 2 - 3 : 0
    if (!car.group.visible) return
    // Lamps: indicators before and in a turn, for a change of lane and at a stop.
    v.shifting = (v.shifting ?? 0) - Math.sign(v.shifting ?? 0) * min(dt, abs(v.shifting ?? 0))
    v.pulling = max(0, (v.pulling ?? 0) - dt)
    car.signal =
      v.pulling ? -1
      : v.halt && v.halt.at - v.along < 26 ? 1
      : v.arc || (abs(v.bend) > 0.5 && remaining < 34 && v.next !== undefined) ? Math.sign(v.arc && v.arc.over ? v.arc.sign ?? 0 : v.bend)
      : Math.sign(v.shifting)
    if (v.arc && !v.arc.sign) v.arc.sign = Math.sign(v.bend)
    const slowing = (v.last ?? 0) - v.rolling > 1.3 * dt || v.rolling < 0.25
    v.last = v.rolling
    v.braking = slowing ? 0.22 : max(0, (v.braking ?? 0) - dt)
    car.update(dt, v.rolling, max(-1, min(1, Math.atan(v.swing ?? 0) / 0.39)), v.braking > 0)
  }
}
