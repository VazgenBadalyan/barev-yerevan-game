// Buses 1, 13 and 18 drive their real routes from stop to stop. tools/bus-routes.mjs
// works out the streets and the stops. All 32 buses are always under way: far from the
// player each is only a number of metres along its route, and close to him one of the
// buses of carBuses.js takes its place. carTraffic.js then drives it.
import routes from './busRoutes.json' with { type: 'json' }
import { streets, east, south } from './streets.js'

const same = (p, q) => Math.abs(p.x - q.x) < 0.06 && Math.abs(p.z - q.z) < 0.06
// The long buses drive on 1 and 13, the shorter ones on 18.
const bodies = { 1: 'bus12', 13: 'bus12', 18: 'bus8' }
// Metres a second with all the stops and lights, where nobody sees them.
const unseen = 6.2

// What the boards say: every route in both directions, then the numbers of the others.
// The order is the one of the picture in carSkins.js.
export const boards = [...routes.flatMap((r) => [[r.number, r.sign[1]], [r.number, r.sign[0]]]), ...[5, 9, 14, 26, 38, 62].map((n, k) => [n, k % 3 === 2 ? 'ԵՐԵՎԱՆ' : 'ԿԵՆՏՐՈՆ'])]
// The shader picks the board by the seed of a bus: floor(seed * 63) modulo 12.
export const boardSeed = (board, k = 0) => (board + 12 * (k % 5) + 0.5) / 63

// The streets of a route in their order, with the metres driven before each and the stops.
export function wayOf(route, net = streets) {
  const nodes = route.path.map(([x, z]) => ({ x: east + x, z: south + z })),
    legs = []
  let s = 0
  for (let i = 1; i < nodes.length; i++) {
    const a = nodes[i - 1],
      b = nodes[i]
    const edge = (net.busNear ?? net.near)(b.x, b.z).find((e) => (same(e.a, a) && same(e.b, b)) || (same(e.b, a) && same(e.a, b)))
    // A street was edited. This route rests until somebody runs tools/bus-routes.mjs.
    if (!edge) {
      console.warn('Bus route ' + route.number + ' leaves the map: run tools/bus-routes.mjs')
      return null
    }
    const end = s + edge.length
    legs.push({ edge, dir: same(edge.a, a) ? 1 : -1, s, stops: route.stops.filter((q) => q >= s && q < end).map((q) => ({ along: q - s, id: route.number + '/' + q })) })
    s = end
  }
  return { legs, length: s, half: route.half, number: route.number }
}

export function timetable(net = streets) {
  const runs = []
  for (const [k, route] of routes.entries()) {
    const way = wayOf(route, net)
    if (!way) continue
    // Spread along the whole loop. The first one starts short of the stop nearest to
    // Republic Square, so that somebody new soon meets it.
    for (let i = 0; i < route.buses; i++) {
      const s = route.hello - 60 - 130 * k + (i * way.length) / route.buses
      runs.push({ way, line: k, body: bodies[route.number], s: ((s % way.length) + way.length) % way.length, driver: null })
    }
  }
  const legAt = ({ legs }, s) => {
    let lo = 0,
      hi = legs.length - 1
    while (lo < hi) {
      const m = (lo + hi + 1) >> 1
      if (legs[m].s <= s) lo = m
      else hi = m - 1
    }
    return lo
  }
  return {
    runs,
    // A timetable is long-lived, the junctions it uses are local. Rebind
    // each shared route once, keeping every bus's driver, leg and mileage.
    reconnect() {
      const ways = routes.map(route => wayOf(route, net))
      for (const run of runs) run.way = ways[run.line]
    },
    pass(dt) {
      for (const run of runs) if (!run.driver) run.s = (run.s + unseen * dt) % run.way.length
    },
    // Which buses of this kind are close enough to be driven: places for carTraffic.js.
    due(body, p, reach) {
      const out = []
      for (const run of runs) {
        if (run.driver || run.body !== body) continue
        const leg = legAt(run.way, run.s),
          { edge, dir, s } = run.way.legs[leg]
        const along = Math.min(edge.length, run.s - s),
          a = dir > 0 ? edge.a : edge.b
        const far = Math.hypot(a.x + edge.nx * along * dir - p.x, a.z + edge.nz * along * dir - p.z)
        if (far < reach && (!net.busNear || edge.a.links && edge.b.links)) out.push({ edge, dir, along, run, leg, far })
      }
      return out.sort((a, b) => a.far - b.far)
    },
    // What it says over the windscreen now.
    board: (v) => v.run.line * 2 + (v.run.way.legs[v.leg].s + v.along < v.run.way.half ? 0 : 1),
    leave(v) {
      const { run } = v
      run.s = Math.min(run.way.length - 0.01, run.way.legs[v.leg].s + Math.max(0, v.along))
      run.driver = null
      v.run = null
    },
  }
}
