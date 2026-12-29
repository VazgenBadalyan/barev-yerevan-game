// Where cars stand along the kerbs of the city, by rules and not by hand: what the
// map says about parking, how many lanes a street has, and the rules of the road:
// nothing near a crossing, a zebra, lights, a bus stop, a gate or a yard drive.
// No browser code here, so that tests can walk along every street.
import { lanes } from './junctions.js'
import { about } from './streetFurniture.js'
import { settle } from './roadPaint.js'
import { central } from './roadPlan.js'
import { raisedRoad } from './gorgePlan.js'
import { chance, lookOf, pickCar, zoneAt } from './carMix.js'
import { bodies } from './carBodies.js'
import { bayLook } from './cyberWatch.js'
import { beforeSteps } from './saryanStairPlan.js'

export const pitch = 6 // metres of kerb for one car, like the red frames
const { min, max, abs, hypot, floor, round } = Math
// Squares and streets with an order of their own.
const never = /^(Republic Square|Sakharov Square|Simeon Yerevantsi|Hovsep Emin|Northern Avenue|Noragyugh|Kond)/
const quick = /Highway|Riverbank|Isakov|Tunnel|Bridge/i
// Half of a parked car and its distance from the stone.
const body = 0.9,
  gap = 0.17
export const seat = (street) => street.w / 2 - body - gap
// So far from its middle a lane needs free asphalt towards a parked car.
const free = 2.34

export function kerbPlan(net, garage = []) {
  const plans = new WeakMap(),
    tracks = [new WeakMap(), new WeakMap()]
  let zebras, stops
  const cell = 64
  const at = (map, x, z, reach) => {
    const out = [],
      n = Math.ceil(reach / cell),
      i = floor(x / cell),
      j = floor(z / cell)
    for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) out.push(...(map.get(i + a + ',' + (j + b)) ?? []))
    return out
  }
  const put = (map, q) => {
    const key = floor(q.x / cell) + ',' + floor(q.z / cell)
    map.has(key) ? map.get(key).push(q) : map.set(key, [q])
  }
  function read() {
    zebras = new Map()
    stops = new Map()
    const seen = new Set()
    for (const e of net.edges)
      for (const v of [e.a, e.b]) {
        const i = floor(v.x / 144),
          j = floor(v.z / 144),
          key = i + ',' + j
        if (seen.has(key)) continue
        seen.add(key)
        for (const q of net.fixtures(i, j)) {
          if (q.kind === 'bus_stop') put(stops, q)
          if (q.kind !== 'crossing') continue
          put(zebras, q)
          for (const s of settle([q], net.signals.arms)) if (s.x !== q.x || s.z !== q.z) put(zebras, s)
        }
      }
  }
  // Stops of the buses along an edge: [{ dir, along }], metres in the direction of travel.
  const served = new WeakMap()
  function busStops(edge) {
    if (served.has(edge)) return served.get(edge)
    if (!stops) read()
    const out = []
    served.set(edge, out)
    const mx = (edge.a.x + edge.b.x) / 2,
      mz = (edge.a.z + edge.b.z) / 2
    for (const q of at(stops, mx, mz, edge.length / 2 + 20)) {
      const x = q.x - edge.a.x,
        z = q.z - edge.a.z
      const s = x * edge.nx + z * edge.nz,
        d = z * edge.nx - x * edge.nz
      if (s < 0 || s > edge.length || abs(d) > edge.street.w / 2 + 8 || abs(d) < edge.street.w / 2 - 2.5) continue
      const dir = d > 0 ? 1 : -1
      if (edge.street.one && dir < 0) continue
      // The stop belongs to the nearest street that could have it.
      const other = net.near(q.x, q.z).some((o) => {
        if (o === edge || o.street.type !== 'road' || o.street.w < 6) return false
        const u = max(0, min(o.length, (q.x - o.a.x) * o.nx + (q.z - o.a.z) * o.nz))
        return hypot(q.x - o.a.x - u * o.nx, q.z - o.a.z - u * o.nz) - o.street.w / 2 < abs(d) - edge.street.w / 2 - 0.05
      })
      if (!other) out.push({ dir, along: dir > 0 ? s : edge.length - s, id: q.x + '/' + q.z })
    }
    return out
  }

  // May one stand on this side? Gives the lanes that are left for driving.
  function rule(street, dir) {
    const m = street.marking,
      mine = lanes(street, 1),
      other = street.one ? [] : lanes(street, -1),
      { cls } = about(street, net),
      w = street.w,
      p = street.pts[0]
    if (street.type !== 'road' || !m || never.test(street.en) || quick.test(street.en) || raisedRoad(street)) return null
    if (cls === 'E' || w < 4.6 || (!street.en && w < 6)) return null
    const tag = dir > 0 ? m.right : m.left
    if (tag === -1) return null
    const inner = central(p.x, p.z)
    const wall = w / 2 - 2 * body - gap // the inner side of the parked cars
    // Offsets to the right of the direction of travel, for the lanes beside this kerb.
    const own = street.one ? mine.map((d) => d * dir) : dir > 0 ? mine : other
    const open = own.filter((d) => d <= seat(street) - free + 0.02)
    // Where the map says that one parks here, the class of the street does not matter.
    if (tag === 1 && open.length) return { open, own, shift: null, share: inner ? 0.86 : 0.5, cls }
    if (tag !== 1) {
      if (cls === 'A' && own.length < 3) return null
      if (cls === 'B' && own.length < 2 && w < 9) return null
      if (cls === 'A' && !inner && w > 14) return null
    }
    const share = tag === 1 ? 0.7 : inner ? (cls === 'A' ? 0.62 : cls === 'B' ? 0.7 : 0.8) : cls === 'D' ? 0.42 : 0.34
    if (open.length) return { open, own, shift: null, share, cls }
    // A single lane moves over when there is room beside the parked cars.
    if (street.one) {
      // Both kerbs of a narrow street are never full, the right one is the usual one.
      if (dir < 0) return null
      const lane = (-w / 2 + wall) / 2
      return wall + w / 2 < 2.75 ? null : { open: [lane], own, shift: lane, share, cls }
    }
    if (wall >= 2.35) return { open: [max(1.2, wall / 2)], own, shift: max(1.2, wall / 2), share, cls }
    // Two directions and one row of cars: everybody moves over a little.
    if (w >= 6.6 && dir > 0 && own.length === 1) {
      const half = (wall + w / 2) / 4
      return { open: [wall - half], own, shift: wall - half, back: w / 2 - half, share: share * 0.85, cls }
    }
    return null
  }

  function plan(edge) {
    if (plans.has(edge)) return plans.get(edge)
    if (!zebras) read()
    const { street: f, length } = edge
    const out = { spots: [], open: { 1: null, '-1': null }, moved: {} }
    plans.set(edge, out)
    if (length < 9) return out
    let sides = [1, -1].map((dir) => [dir, rule(f, dir)]).filter((q) => q[1])
    if (!sides.length) return out
    // Where both sides want the same single lane, only the right one parks.
    if (f.one && sides.length === 2) {
      const left = sides[0][1].own.filter((d) => sides.every(([dir, r]) => r.open.includes(d * dir) || r.open.some((o) => abs(o - d * dir) < 0.01)))
      const least = 'AB'.includes(sides[0][1].cls) ? 2 : 1
      if (left.length < least) sides = sides.filter(([dir]) => dir > 0 || f.marking.left === 1).slice(0, 1)
    }
    const near = net.near((edge.a.x + edge.b.x) / 2, (edge.a.z + edge.b.z) / 2)
    const around = new Set(near)
    for (const v of [edge.a, edge.b]) for (const e of net.near(v.x, v.z)) around.add(e)
    const mx = (edge.a.x + edge.b.x) / 2,
      mz = (edge.a.z + edge.b.z) / 2,
      reach = length / 2 + 24
    const crossings = at(zebras, mx, mz, reach),
      halts = busStops(edge)
    // Metres that stay empty at the ends: corners, gates and lights.
    const end = (v) => {
      let room = 2.6
      if (v.links.length > 2)
        for (const { edge: e } of v.links) {
          if (e === edge) continue
          const cross = abs(e.nx * edge.nz - e.nz * edge.nx)
          if (cross > 0.35) room = max(room, e.street.w / 2 / max(cross, 0.6) + (e.street.w > 5.2 ? 8.4 : 5.6))
        }
      else if (v.links.some(({ edge: e }) => e !== edge && abs(e.nx * edge.nz - e.nz * edge.nx) > 0.35)) room = 5.5
      for (const arm of net.signals.arms) if (arm.edge === edge && arm.node === v) room = max(room, arm.back + 9)
      return room
    }
    const lo = end(edge.a),
      hi = length - end(edge.b)
    const id = round(edge.a.x * 7 + edge.b.x * 3) * 31 + round(edge.a.z * 7 + edge.b.z * 3)
    for (const [dir, r] of sides) {
      const n = floor((hi - lo) / pitch)
      const d = seat(f) * dir
      const list = []
      for (let k = 0; k < n; k++) {
        const s = lo + (hi - lo - n * pitch) / 2 + (k + 0.5) * pitch
        const seed = (id + k * 7919 + (dir > 0 ? 0 : 104729)) | 0
        // Whole stretches are fuller or emptier than others.
        const busy = r.share * (0.62 + 0.62 * chance(floor((s + id) / 34), id + dir))
        if (chance(seed, 1) > busy) continue
        const x = edge.a.x + edge.nx * s - edge.nz * d,
          z = edge.a.z + edge.nz * s + edge.nx * d
        if (beforeSteps(x, z)) continue
        if (crossings.some((q) => abs((q.x - x) * edge.nx + (q.z - z) * edge.nz) < 8.2 && hypot(q.x - x, q.z - z) < f.w / 2 + 11)) continue
        if (halts.some((q) => q.dir === dir && within(s, dir > 0 ? q.along : length - q.along, dir))) continue
        if (garage.some((c) => abs(c.x - x) < 7 && abs(c.z - z) < 7 && hypot(c.x - x, c.z - z) < 6.4)) continue
        // Not on the asphalt of another street, and not where something stands.
        let shut = false
        for (const e of around) {
          if (e === edge || e.street === f || e.street.type !== 'road') continue
          const u = max(0, min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
          if (hypot(x - e.a.x - u * e.nx, z - e.a.z - u * e.nz) < e.street.w / 2 + (abs(e.nx * edge.nx + e.nz * edge.nz) > 0.9 ? 1.1 : 3.4)) {
            shut = true
            break
          }
        }
        if (shut) continue
        if ([-1.7, 0, 1.7].some((q) => net.contact(x + edge.nx * q, z + edge.nz * q, 0.95) || net.solid(x + edge.nx * q, z + edge.nz * q))) continue
        let look = pickCar(seed, zoneAt(x, z), { parked: true })
        // A big one does not get into a small gap, nor into a narrow street.
        if (bodies[look.body].long > pitch - 0.35 || (bodies[look.body].long > 5 && f.w < 7)) look = lookOf('tiida', seed)
        // The two steel pickups stand exactly in their place, with room before and behind.
        const bay = bayLook(x, z)
        look = bay ?? look
        const way = f.one ? 1 : dir
        const turn = chance(seed, 6) < 0.04 ? -1 : 1,
          loose = bay ? 0 : (chance(seed, 3) - 0.5) * 0.7
        list.push({
          x: x + edge.nx * loose - edge.nz * dir * (chance(seed, 4) - 0.75) * 0.16,
          z: z + edge.nz * loose + edge.nx * dir * (chance(seed, 4) - 0.75) * 0.16,
          yaw: Math.atan2(edge.nx * way * turn, edge.nz * way * turn) + (chance(seed, 5) - 0.5) * 0.045,
          ...look, dust: min(1, look.dust * 1.15),
          s, dir, edge, key: seed,
        })
      }
      if (!list.length) continue
      out.spots.push(...list)
      const way = f.one ? 1 : dir
      const lanesLeft = f.one ? r.open.map((q) => q * dir) : r.open
      if (r.shift != null) out.moved[way] = true
      if (r.back) {
        out.open[-1] = [r.back]
        out.moved[-1] = true
      }
      out.open[way] = out.open[way] ? out.open[way].filter((q) => lanesLeft.some((o) => abs(o - q) < 0.01)) : lanesLeft
    }
    return out
  }
  // The place of a bus: twelve metres before the post, and room to come in and out.
  const within = (s, stop, dir) => {
    const ahead = (stop - s) * dir
    return ahead > -8 && ahead < 25
  }
  return {
    spots: (edge) => plan(edge).spots,
    // Places whose car was pushed away or driven off. carPark.js keeps the list.
    empty: new Set(),
    busStops,
    // Did a single lane move over for the parked cars?
    shifted: (edge, dir) => !!plan(edge).moved[dir],
    // The lanes of a direction, from left to right, without those that are parked up.
    open(edge, dir) {
      const cache = tracks[dir > 0 ? 1 : 0]
      if (cache.has(edge)) return cache.get(edge)
      const left = plan(edge).open[dir]
      const list = left?.length ? [...left].sort((a, b) => a - b) : lanes(edge.street, dir)
      cache.set(edge, list)
      return list
    },
  }
}
