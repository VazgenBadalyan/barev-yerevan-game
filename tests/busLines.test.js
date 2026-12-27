import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import routes from '../src/busRoutes.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { boards, boardSeed, timetable, wayOf } from '../src/busLines.js'
import { roads, crossing } from './trafficBench.js'

const net = makeNetwork(data)

test('every bus route is an unbroken loop along streets a bus may use', () => {
  for (const r of routes) {
    const way = wayOf(r, net)
    assert.ok(way, r.number + ' leaves the road')
    assert.deepEqual(r.path[0], r.path.at(-1))
    assert.ok(Math.abs(way.length - r.length) < 5)
    for (const [i, leg] of way.legs.entries()) {
      assert.ok(leg.edge.street.w >= 5 && !(leg.edge.street.one && leg.dir < 0))
      const next = way.legs[(i + 1) % way.legs.length],
        node = leg.dir > 0 ? leg.edge.b : leg.edge.a
      assert.ok(node.links.some((l) => l.edge === next.edge && l.sign === next.dir))
    }
    assert.equal(way.legs.reduce((n, leg) => n + leg.stops.length, 0), r.stops.length)
  }
})

test('stops are in order, apart from each other and on both ways', () => {
  for (const r of routes) {
    assert.ok(r.stops.length > 20)
    for (let i = 1; i < r.stops.length; i++) assert.ok(r.stops[i] - r.stops[i - 1] > 100)
    assert.ok(r.stops.some((s) => s < r.half) && r.stops.some((s) => s > r.half))
  }
})

test('every bus has the board of its route and direction', () => {
  assert.equal(boards.length, 12)
  for (let k = 0; k < 8; k++) for (const n of boards.keys()) assert.equal(Math.floor(boardSeed(n, k) * 63) % 12, n)
  const table = timetable(net)
  for (const run of table.runs)
    for (const [leg, { s }] of run.way.legs.entries()) {
      const [number, where] = boards[table.board({ run, leg, along: 0 })]
      assert.equal(number, run.way.number)
      assert.equal(where, routes[run.line].sign[s < run.way.half ? 1 : 0])
    }
})

test('a bus nobody sees goes on, and comes back where it was left', () => {
  const table = timetable(net),
    [run] = table.runs,
    before = run.s
  table.pass(10)
  assert.ok(run.s > before + 50 && run.s < before + 80)
  const { edge, dir, s } = run.way.legs[5]
  const p = dir > 0 ? edge.a : edge.b
  run.s = s + 1
  const found = table.due('bus12', p, 30).find((q) => q.run === run)
  assert.equal(found.leg, 5)
  assert.ok(Math.abs(found.along - 1) < 1e-6)
  const v = { ...found }
  run.driver = v
  assert.ok(!table.due('bus12', p, 30).some((q) => q.run === run), 'nobody else drives it')
  v.leg = 6
  v.along = 2
  table.leave(v)
  assert.equal(run.s, run.way.legs[6].s + 2)
  assert.equal(run.driver, null)
})

test('buses follow their streets and wait at their stops', async () => {
  const m = await roads()
  const way = timetable(m.streets).runs[0].way,
    s = routes[0].hello - 40
  const leg = way.legs.findLast((q) => q.s <= s),
    { edge, dir } = leg,
    a = dir > 0 ? edge.a : edge.b
  const world = crossing(m, { x: a.x + (edge.nx * (s - leg.s) - edge.nz * 14) * dir, z: a.z + (edge.nz * (s - leg.s) + edge.nx * 14) * dir })
  let waited = 0
  const met = new Set()
  for (let i = 0; i < 120 * 30; i++) {
    world.step(1 / 30)
    for (const v of world.drivers) {
      if (!v.run) continue
      met.add(v.run)
      const at = v.run.way.legs[v.leg]
      assert.ok(at.edge === v.edge && at.dir === v.dir, 'off the route')
      if (v.cause === 'stop' && v.rolling < 0.1) waited++
    }
  }
  assert.ok(met.size > 0, 'a bus comes')
  assert.ok(waited > 90, 'and waits at a stop')
})
