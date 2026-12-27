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

export function lanePlan(garage) {
  const reductions = [new WeakMap(), new WeakMap()]
  const approaches = [new WeakMap(), new WeakMap()]
  const junctions = [new WeakMap(), new WeakMap()]
  const capacity = [new WeakMap(), new WeakMap()]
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
    const offsets = lanes(edge.street, dir)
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
    cache.set(edge, n)
    return n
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
        const through = lanes(best.edge.street, best.sign)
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
  return { count, mergeDistance, driveway, shift, through }
}

export function bumperGap(a, b) {
  // Allow room for the overhang of the large vans and truck.
  return (
    5.85 + (a === 'fire' || a === 'ambulance' ? 0.42 : 0) + (b === 'fire' || b === 'ambulance' ? 0.42 : 0)
  )
}

export function trafficRoom(v, other, dx, dz, merge, room) {
  if (v === other || !other.edge) return room
  const p = v.car.pos,
    q = other.car.pos
  const x = q.x - p.x,
    z = q.z - p.z
  if (Math.abs(x) > 26 || Math.abs(z) > 26 || Math.abs(q.y - p.y) > 2.35) return room
  const ahead = dx * x + dz * z,
    side = dx * z - dz * x
  const ox = other.edge.nx * other.dir,
    oz = other.edge.nz * other.dir
  const alignment = dx * ox + dz * oz,
    gap = bumperGap(v.car.service, other.car.service) + (other.ends ? other.nose - 2 : 0)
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
  const zipper = parallel && merge < 20 && Math.abs(side) < 4.5
  if (zipper && Math.abs(side) >= 2.09) {
    if (ahead > 0.25 || (ahead >= -0.25 && v.order > other.order))
      room = Math.min(room, Math.max(0, ahead - gap, merge - 7))
    return room
  }
  // At crossing paths reserve the conflict for the nearer car. Once its
  // rear has cleared the lane the other driver can pull away.
  if (Math.abs(alignment) < 0.86) {
    const cross = dx * oz - dz * ox
    const here = (x * oz - z * ox) / cross
    const there = -side / cross
    const priority = (other.responding ? 6 : 0) - (v.responding ? 6 : 0)
    const lead = here - there + priority
    const first = lead > 0.3 || (lead >= -0.3 && v.order > other.order)
    if (
      here > 3.8 &&
      here < 23 &&
      there > -4 &&
      there < 19 &&
      (there < 4 || (other.rolling > 0.3 && first))
    ) {
      room = Math.min(room, Math.max(0, here - 5.55))
    }
    if (there < 0) return room
  }
  if (ahead > 0 && ahead < 25 && Math.abs(side) < 2.09) room = Math.min(room, Math.max(0, ahead - gap))
  return room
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
