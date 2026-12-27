import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import routes from '../src/busRoutes.json' with { type: 'json' }
import cars from '../src/localCars.json' with { type: 'json' }
import { makeNetwork, east, south } from '../src/streets.js'

const net = makeNetwork(data)
test('Every bus route is an unbroken loop along streets a bus may use', () => {
  for (const r of routes) {
    assert.ok(cars[r.bus].bus)
    assert.deepEqual(r.path[0], r.path.at(-1))
    let length = 0
    for (let i = 1; i < r.path.length; i++) {
      const [a, b] = [r.path[i - 1], r.path[i]].map(([x, z]) => ({ x: east + x, z: south + z }))
      const is = (p, q) => Math.hypot(p.x - q.x, p.z - q.z) < 0.09
      const e = net.near(b.x, b.z).find((e) => (is(e.a, a) && is(e.b, b)) || (!e.street.one && is(e.b, a) && is(e.a, b)))
      assert.ok(e, r.number + ' leaves the road at ' + r.path[i])
      assert.ok(e.street.w >= 5)
      length += e.length
    }
    assert.ok(Math.abs(length - r.length) < 5)
  }
})
test('Stops are in order, apart from each other and on both ways', () => {
  for (const r of routes) {
    assert.ok(r.stops.length > 20)
    for (let i = 1; i < r.stops.length; i++) assert.ok(r.stops[i] - r.stops[i - 1] > 100)
    assert.ok(r.stops.some((s) => s < r.half) && r.stops.some((s) => s > r.half))
  }
})
