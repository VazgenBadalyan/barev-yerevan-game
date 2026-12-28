import { lanes } from './junctions.js'

// Sakharov has a tight ring of two- and three-metre map segments.
export const circulating = (edge) => edge.street.one && edge.street.en === 'Sakharov Square'
function roundabout(edge, dir) {
  let travel = 0
  while (travel <= 19) {
    const node = dir > 0 ? edge.b : edge.a
    if (node.links.some((q) => circulating(q.edge))) return { node, travel }
    if (node.links.length !== 2) break
    const next = node.links.find((q) => q.edge !== edge)
    if (!next || (next.sign < 0 && next.edge.street.one)) break
    edge = next.edge
    dir = next.sign
    travel += edge.length
  }
  return null
}

// Only change the mix when a vehicle is due to enter from outside the
// visible neighbourhood. Never remove a car when the player changes time.
export function onShift(slot, phase, service) {
  if (service) return true
  const rank = (slot * 13) % 32
  return rank < [29, 24, 32, 16][phase]
}

// Put an out-of-range driver back in the original off-map pool before
// looking for a new slot. Both lane following and physical collision tests
// must see the road as empty even when the driver sits out the night.
export function leaveRoad(v) {
  v.car.pos.copy(v.reserve)
  v.car.group.visible = false
  v.edge = null
  v.entry = null
  v.recycled = true
}

// Rotating, brief call-outs. Only one light bar runs at once. Never give
// a responding car permission to ignore a crossing or a red light.
const calls = { ambulance: 4, patrol: 38, fire: 72 }
export function responding(kind, seconds) {
  const t = (seconds % 108) - calls[kind]
  return t >= 0 && t < 14
}

// "kerb" is the plan of carKerb.js: which lanes the parked cars leave free.
// "map" lets the two halves of a divided street keep apart, see ownSide.
export function lanePlan(garage, kerb = null, map = null) {
  const tracks = (edge, dir) => kerb?.open(edge, dir) ?? lanes(edge.street, dir)
  const reductions = [new WeakMap(), new WeakMap()]
  const approaches = [new WeakMap(), new WeakMap()]
  const junctions = [new WeakMap(), new WeakMap()]
  const capacity = [new WeakMap(), new WeakMap()]
  const inside = [new WeakMap(), new WeakMap()]
  // The one-way stretch of Hin Yerevantsi leaves a blind driveway
  // as the only exit in the opposite direction. Trace the bends back
  // to the last choice, so both spawned and arriving drivers avoid it.
  const routes = [new WeakMap(), new WeakMap()]
  function through(edge, dir) {
    const cache = routes[dir > 0 ? 1 : 0]
    if (cache.has(edge)) return cache.get(edge)
    let segment = edge, sign = dir
    for (let i = 0; i < 16; i++) {
      const node = sign > 0 ? segment.b : segment.a
      if (node.links.length !== 2) {
        const open = node.links.some(({ edge: road, sign: way }) => {
          if (road === segment || (way < 0 && road.street.one)) return false
          const end = way > 0 ? road.b : road.a
          return end.links.length > 1 || road.street.w >= 5.2 || !!road.street.en
        })
        // A named cul-de-sac may still serve local traffic.
        const result = open || (node.links.length === 1 && !!segment.street.en)
        cache.set(edge, result)
        return result
      }
      const next = node.links.find(q => q.edge !== segment)
      if (!next || (next.sign < 0 && next.edge.street.one)) {
        cache.set(edge, false)
        return false
      }
      segment = next.edge
      sign = next.sign
    }
    cache.set(edge, true)
    return true
  }
  // Reserve the kerb lane where the parking plan places cars on the asphalt.
  // Check it once per approach, independently of player braking and parking.
  function count(edge, dir) {
    const cache = capacity[dir > 0 ? 1 : 0]
    if (cache.has(edge)) return cache.get(edge)
    const offsets = tracks(edge, dir)
    let n = offsets.length
    if (circulating(edge)) n = 1
    if (n > 1) {
      for (const { pos } of garage) {
        const x = pos.x - edge.a.x,
          z = pos.z - edge.a.z
        const along = x * edge.nx + z * edge.nz
        if (along < -1 || along > edge.length + 1) continue
        const across = (z * edge.nx - x * edge.nz) * dir
        if (Math.abs(across - offsets[n - 1]) < 2.32) {
          n--
          break
        }
      }
    }
    // Where the other half of the street needs the inner lanes, fewer fit beside it.
    const right = n > 0 && n < offsets.length ? offsets[n - 1] + 0.3 : Math.max(offsets[n - 1], edge.street.w / 2 - 1.05)
    let inner = 0
    if (n > 1 && map && edge.street.one) {
      let own = -Infinity
      for (let s = 0; s <= edge.length; s += 4) own = Math.max(own, ownSide(map, edge, s))
      const fit = Math.max(1, Math.min(n, Math.floor((right - own) / 2.5) + 1))
      inner = n - fit
      n = fit
    }
    inside[dir > 0 ? 1 : 0].set(edge, { right: kerb?.open(edge, dir) ? offsets[inner + n - 1] + 0.3 : right, inner })
    cache.set(edge, n)
    return n
  }
  // Where a lane runs here: its own place, or as far right as the other half asks for,
  // but no farther than the kerb or those who park there.
  function track(edge, dir, slot, along = 0) {
    const offsets = tracks(edge, dir),
      n = count(edge, dir),
      { right, inner } = inside[dir > 0 ? 1 : 0].get(edge),
      at = offsets[Math.min(slot + inner, offsets.length - 1)]
    if (!map || !edge.street.one) return at
    const own = ownSide(map, edge, along)
    if (own <= offsets[inner]) return at
    return Math.max(at, Math.min(own + slot * 2.5, right - Math.max(0, n - 1 - slot) * 2.2))
  }
  // Look past shape points. Start merging while the lanes are still separate.
  function untilMerge(edge, dir) {
    const cache = approaches[dir > 0 ? 1 : 0]
    if (cache.has(edge)) return cache.get(edge)
    let e = edge,
      sign = dir,
      distance = 0
    const width = count(e, sign)
    while (distance < 22) {
      const n = sign > 0 ? e.b : e.a
      let best,
        score = 0.87
      for (const link of n.links) {
        if (link.edge === e || (link.sign < 0 && link.edge.street.one)) continue
        const alignment = (e.nx * link.edge.nx + e.nz * link.edge.nz) * link.sign * sign
        if (alignment > score) {
          score = alignment
          best = link
        }
      }
      if (!best) break
      const nextCount = count(best.edge, best.sign)
      if (nextCount < width) {
        const through = tracks(best.edge, best.sign)
        // At Northern Avenue the left lane of Pushkin becomes oncoming
        // traffic. Finish the merge a car length before the junction and
        // give the queue the same earlier point to start taking turns.
        const opposing = e.street.one && !best.edge.street.one && nextCount === 1
        const minimum = opposing ? Math.max(1.14, through[0]) : -Infinity
        if (opposing) distance -= 7
        reductions[dir > 0 ? 1 : 0].set(edge, { distance, minimum, limit: through[nextCount - 1] })
        break
      }
      e = best.edge
      sign = best.sign
      distance += e.length
    }
    cache.set(edge, distance)
    return distance
  }

  function mergeDistance(v) {
    const left = v.edge.length - v.along
    return left < 22 ? Math.max(0, left + untilMerge(v.edge, v.dir)) : Infinity
  }

  function driveway(v) {
    if (circulating(v.edge) || v.edge.length - v.along > 19) return null
    const cache = junctions[v.dir > 0 ? 1 : 0]
    if (!cache.has(v.edge)) cache.set(v.edge, roundabout(v.edge, v.dir))
    const way = cache.get(v.edge)
    if (way) v.toRing = v.edge.length - v.along + way.travel
    return way?.node
  }
  function shift(v, offset) {
    const remaining = v.edge.length - v.along
    if (remaining > 17) return offset
    untilMerge(v.edge, v.dir)
    const loss = reductions[v.dir > 0 ? 1 : 0].get(v.edge)
    if (!loss || (offset >= loss.minimum && offset <= loss.limit)) return offset
    // Match the through lane before the kerb narrows, never cross the
    // centreline to reach it. The queue holds the second car upstream.
    const minimum = v.edge.street.one ? loss.minimum : 1.14
    const target = Math.max(minimum, Math.min(offset, loss.limit))
    const blend = Math.max(0, 1 - Math.max(0, remaining + loss.distance) / 10)
    return offset + (target - offset) * blend
  }
  return { count, mergeDistance, driveway, shift, through, tracks, track }
}

export function bumperGap(a, b) {
  // Allow room for the overhang of the large vans and truck.
  return (
    5.85 + (a === 'fire' || a === 'ambulance' ? 0.42 : 0) + (b === 'fire' || b === 'ambulance' ? 0.42 : 0)
  )
}

// How deep two cars stand inside each other, seen from above. 0 when they are apart.
// Each is { x, y, z, ux, uz, long, wide }, u is where its nose points. The mirrors and
// the round corners of a body do not count.
export function overlapOf(a, b) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    far = (a.long + b.long) / 2 + 1
  if (Math.abs(dx) > far || Math.abs(dz) > far || Math.abs(a.y - b.y) > 1.8) return 0
  let least = Infinity
  for (const [x, z] of [[a.ux, a.uz], [a.uz, -a.ux], [b.ux, b.uz], [b.uz, -b.ux]]) {
    const reach = (o) => (o.long / 2 - 0.1) * Math.abs(o.ux * x + o.uz * z) + (o.wide / 2 - 0.08) * Math.abs(o.uz * x - o.ux * z)
    const deep = reach(a) + reach(b) - Math.abs(dx * x + dz * z)
    if (deep <= 0) return 0
    least = Math.min(least, deep)
  }
  return least
}

// How far to the side a car may go on its street without touching those who stand
// there. "standing" are bodies as in overlapOf, "at" is where it is and "lane" where its
// lane runs, both in metres to the right of the middle of the edge.
export function berth({ edge, dir, wide = 1.8, long = 4.6 }, standing, at, lane, side, ahead = 9) {
  const a = dir === 1 ? edge.a : edge.b,
    nx = edge.nx * dir,
    nz = edge.nz * dir
  let least = -Infinity,
    most = Infinity
  for (const o of standing) {
    const x = o.x - a.x,
      z = o.z - a.z,
      along = x * nx + z * nz - at,
      across = z * nx - x * nz,
      skew = Math.abs(o.ux * nz - o.uz * nx),
      half = (o.long * Math.sqrt(1 - Math.min(1, skew * skew)) + o.wide * skew) / 2
    if (along + half < -long / 2 || along - half > long / 2 + ahead) continue
    const room = (o.wide * Math.sqrt(1 - Math.min(1, skew * skew)) + o.long * skew + wide) / 2 + 0.14
    if (across > lane) most = Math.min(most, across - room)
    else least = Math.max(least, across + room)
  }
  // Never out of its own lane for somebody at the kerb: the lanes were laid beside them.
  return Math.max(Math.min(least, lane), Math.min(Math.max(most, lane), side))
}

// Buses are longer than the car the numbers here were made for.
const longer = (v) => Math.max(0, ((v.long ?? 4.6) - 4.6) / 2)

export function trafficRoom(v, other, dx, dz, merge, room) {
  if (v === other || !other.edge) return room
  const p = v.car.pos,
    q = other.car.pos
  const x = q.x - p.x,
    z = q.z - p.z
  if (Math.abs(x) > 26 || Math.abs(z) > 26 || Math.abs(q.y - p.y) > 2.35) return room
  const ahead = dx * x + dz * z,
    side = dx * z - dz * x
  // In a turn a car looks another way than its street.
  const ox = other.hx ?? other.edge.nx * other.dir,
    oz = other.hz ?? other.edge.nz * other.dir
  const mine = longer(v),
    theirs = longer(other)
  const alignment = dx * ox + dz * oz,
    gap = bumperGap(v.car.service, other.car.service) + mine + theirs
  if (v.entry && circulating(other.edge)) {
    const x = v.entry.x - q.x,
      z = v.entry.z - q.z
    if (x * x + z * z < 169 && x * ox + z * oz > -4.5 && v.toRing >= 5.5)
      return Math.min(room, Math.max(0, v.toRing - 7.2))
  }
  if (other.entry && circulating(v.edge) && other.toRing >= 5.5) return room
  const parallel = alignment > 0.86
  // Hold back at a shared node until the preceding car has a clear exit.
  // This also protects a slower outer approach joining a faster inner one.
  if (v.edge !== other.edge && v.edge.length - v.along < 18 && alignment > -0.86) {
    const junction = v.dir > 0 ? v.edge.b : v.edge.a
    const d = v.edge.length - v.along
    if (junction.links.length > 2 && !circulating(v.edge)) {
      const target = other.dir > 0 ? other.edge.b : other.edge.a
      const line = parallel ? gap : 7.45
      if (junction === target) {
        const lead = other.edge.length - other.along
        if (
          d > 4.5 &&
          (lead < 5.5 || other.rolling > 0.15) &&
          (lead < d - 0.35 || (lead < d + 0.35 && other.order < v.order))
        )
          return Math.min(room, Math.max(0, d - line))
        if (Math.abs(side) > 2.2 || (!parallel && lead >= 6)) return room
      } else if (
        !parallel &&
        junction === (other.dir > 0 ? other.edge.a : other.edge.b) &&
        other.along < 4.5 &&
        d > 4.5
      )
        return Math.min(room, Math.max(0, d - line))
    }
  }
  // Two in one lane that still drive beside each other, just after a street got
  // narrower: the one behind waits until there is room.
  if (parallel && v.edge === other.edge && v.dir === other.dir && v.slot === other.slot && Math.abs(side) >= 2.09 && Math.abs(side) < 4.5 && Math.abs((v.lat ?? 0) - (other.lat ?? 0)) > 1.2) {
    if (ahead > 0.25 || (ahead >= -0.25 && v.order > other.order)) return Math.min(room, Math.max(0, ahead - gap))
    return room
  }
  const zipper = parallel && merge < 20 && Math.abs(side) < 4.5
  if (zipper && Math.abs(side) >= 2.09) {
    // Behind the merge there is only one queue: close up to its end.
    if (ahead > merge + 1.5) return Math.min(room, Math.max(0, ahead - gap))
    // Who has been waiting at the merge for long is let in, or a full lane never ends.
    const waited = (other.wait ?? 0) - (v.wait ?? 0)
    if (waited < -1.4 && ahead < 4 && v.edge === other.edge) return room
    if (ahead > 0.25 || (ahead >= -0.25 && v.order > other.order) || (waited > 1.6 && merge > 6.5 && ahead > -2.5 - theirs))
      room = Math.min(room, Math.max(0, ahead - gap, merge - 7))
    return room
  }
  // At crossing paths reserve the conflict for the nearer car. Once its
  // rear has cleared the lane the other driver can pull away.
  if (Math.abs(alignment) < 0.86) {
    const cross = dx * oz - dz * ox
    const here = (x * oz - z * ox) / cross
    const there = -side / cross
    // After some seconds somebody lets the one in who waits at the side.
    const patient = other.cause === 'cross' && other.wait > 6
    const priority = (other.responding ? 6 : 0) - (v.responding ? 6 : 0) + Math.min(6, (other.wait ?? 0) / 2) - Math.min(6, (v.wait ?? 0) / 2)
    const lead = here - there + priority
    const first = lead > 0.3 || (lead >= -0.3 && v.order > other.order)
    if (
      here > 3.8 + mine &&
      here < 23 + mine &&
      there > -4 - theirs &&
      there < 19 &&
      (there < 4 || ((other.rolling > 0.3 || patient) && first))
    ) {
      room = Math.min(room, Math.max(0, here - 5.55 - mine))
    }
    if (there < 0) return room
  }
  if (ahead > 0 && ahead < 25 + mine + theirs && Math.abs(side) < 2.09) room = Math.min(room, Math.max(0, ahead - gap))
  return room
}

// People on a zebra or waiting before one. passersby.js puts them in, the drivers look.
export const onZebras = new Set()

// How far a driver may go before a person who walks, or wants to walk, over the
// street. `x, z` is where the person is, `to` where they go next, `pace` how quick.
// Somebody who still waits only stops those who can brake in comfort.
export function zebraRoom(v, person, dx, dz, mine = 0) {
  const { x, z, to, pace, waits } = person
  const px = x - v.car.pos.x,
    pz = z - v.car.pos.z,
    ahead = dx * px + dz * pz - mine
  // Beside the doors nobody is in the way any more.
  if (ahead < 2.4 || ahead > 26) return Infinity
  const side = dx * pz - dz * px
  if (Math.abs(side) > 15) return Infinity
  const room = Math.max(0, ahead - 4.3)
  let ux = to.x - x,
    uz = to.z - z
  const l = Math.hypot(ux, uz) || 1
  ux /= l
  uz /= l
  // Someone who walks along the street, not over it, is no reason to stop.
  const over = dx * uz - dz * ux
  if (Math.abs(over) < 0.5) return Math.abs(side) < 1.7 ? room : Infinity
  if (waits) return side * over < 0 && room > (v.rolling * v.rolling) / 5 + 0.5 ? room : Infinity
  // Where they are when the car gets there: in front of it, or past it.
  const later = side + over * Math.min(l, pace * (ahead / Math.max(v.rolling, 3.5) + 0.8))
  return Math.min(side, later) < 1.9 && Math.max(side, later) > -1.9 ? room : Infinity
}

// Is there a car on this spot? For people who walk over the street between cars that
// stand in a queue.
export function carOn({ car, long = 4.6, edge, hx, hz }, x, z, room = 0.4) {
  if (!edge || hx === undefined) return false
  const u = x - car.pos.x,
    w = z - car.pos.z
  return Math.abs(u * hx + w * hz) < long / 2 + room && Math.abs(u * hz - w * hx) < (car.wide ?? 1.8) / 2 + room
}

// How many cars the streets around somebody carry. An avenue or a wide street has one
// every 24 m in each lane, a divided street in a quarter of homes such as Adonts one
// every 75, and a street between houses one every 100.
const headway = ({ w, one, en }) => (w >= 10 || (one && /avenue/i.test(en)) ? 24 : one ? 75 : w >= 8.5 ? 45 : 100)
const step = 12
export function carsAround(edges, p, lanes, reach = 104) {
  let cars = 0
  for (const e of edges) {
    if (!e.street.en || e.street.w < 5.2) continue
    let metres = 0
    for (let s = Math.min(step, e.length) / 2; s < e.length; s += step)
      if (Math.hypot(e.a.x + e.nx * s - p.x, e.a.z + e.nz * s - p.z) < reach) metres += Math.min(step, e.length)
    const count = e.street.one ? lanes(e, 1) : lanes(e, 1) + lanes(e, -1)
    cars += (metres * count) / headway(e.street)
  }
  return Math.max(3, Math.min(32, Math.round(cars)))
}

// Many divided streets have two halves that lie closer together than their lanes are
// wide, so that the inner lanes of both directions cover each other. This gives the
// offset from the middle of its own half that a car has to keep, to stay on its side.
const sides = new WeakMap()
export function ownSide(map, edge, along) {
  if (!edge.street.one || !edge.street.en) return -Infinity
  const parts = Math.max(1, Math.ceil(edge.length / 4))
  let list = sides.get(edge)
  if (!list) {
    list = []
    for (let k = 0; k <= parts; k++) {
      const m = (edge.length * k) / parts,
        x = edge.a.x + edge.nx * m,
        z = edge.a.z + edge.nz * m
      let apart = 40
      for (const e of map.near(x, z)) {
        if (!e.street.one || e.street.en !== edge.street.en || e.nx * edge.nx + e.nz * edge.nz > -0.9) continue
        const dx = x - e.a.x,
          dz = z - e.a.z,
          t = dx * e.nx + dz * e.nz
        if (t < -6 || t > e.length + 6) continue
        const left = dx * e.nz - dz * e.nx
        if (left > -0.5) apart = Math.min(apart, Math.max(0, left))
      }
      list.push((2.4 - apart) / 2)
    }
    sides.set(edge, list)
  }
  const at = Math.max(0, Math.min(parts - 0.001, (along / edge.length) * parts)),
    i = Math.floor(at)
  return list[i] + (list[i + 1] - list[i]) * (at - i)
}
