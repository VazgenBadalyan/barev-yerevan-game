import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { stands, fares, gap, trip, stopReady } from '../src/driverPlan.js'

test('all three cab fares follow directed streets with clearance for the taxi', () => {
  const map = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
  const roads = ['Marshal Baghramyan Avenue', 'Moskovyan Street', 'Sayat-Nova Avenue', 'Abovyan Street']
  for (const [i, p] of stands.entries()) {
    const road = map.nearest(p.x, p.z)
    assert.equal(road.edge.street.en, roads[i])
    assert.ok(road.d < road.edge.street.w / 2 - 0.95)
    assert.ok(Math.cos(road.yaw - p.yaw) > 0.99)
    assert.ok(!map.contact(...p.wait, 0.42))
    if (!i) continue
    const path = map.route(stands[i - 1], p)
    assert.ok(path.length > 3)
    let travelled = 0
    for (let j = 1; j < path.length; j++) {
      const a = path[j - 1],
        b = path[j],
        len = gap(a, b)
      travelled += len
      if (a.links && b.links) assert.ok(a.links.some((l) => l.to === b && (!l.edge.street.one || l.sign > 0)))
      for (let v = 0; v < len; v += 0.5)
        assert.ok(!map.contact(a.x + ((b.x - a.x) * v) / len, a.z + ((b.z - a.z) * v) / len, 0.95))
    }
    assert.ok(Math.abs(travelled - [0, 652, 694, 330][i]) < 10)
  }
})
test('drop-offs require a slow, grounded vehicle close to the stand', () => {
  const p = stands[2]
  assert.ok(stopReady(p, p, 0.4, 0.95))
  assert.ok(!stopReady(p, p, 1, 1))
  assert.ok(!stopReady(p, p, 0, 0))
  assert.ok(!stopReady(stands[1], p, 0, 1))
})
test('the photographer pays for punctuality and each ride pays only once', () => {
  const ride = trip(0, true)
  ride.tick(52, 12, 0, false, 0)
  const payout = ride.finish()
  assert.equal(payout.bonus, fares[0].bonus)
  assert.equal(ride.finish(), null)
  const late = trip(0, true)
  late.tick(99, 1, 0, false, 0)
  const result = late.finish()
  assert.equal(result.bonus, 0)
  assert.ok(result.tip < payout.tip)
})
test('the cake depends on peak speed, the musician wants eight seconds of dhol', () => {
  const cake = trip(1, true)
  cake.tick(0.1, 15, 0, false, 0)
  assert.equal(cake.result().bonus, 500)
  cake.tick(0.1, 16, 0, false, 0)
  cake.tick(0.1, 15, 0, false, 0)
  assert.equal(cake.finish().bonus, 0)
  const band = trip(2, true)
  band.tick(5, 10, 0, true, 0)
  band.tick(4, 10, 0, false, 0)
  assert.equal(band.result().bonus, 0)
  band.tick(3, 7, 0, true, 0)
  assert.equal(band.finish().bonus, 350)
})
test('the standard fare and tips reflect rough handling and recovery', () => {
  const ride = trip(2, false)
  const start = ride.result()
  assert.equal(start.bonus, 100)
  ride.tick(0.05, 14, 1.18, false, 0)
  assert.ok(ride.result().tip < start.tip)
  ride.tick(2, 12, 0, false, 0)
  ride.impact()
  const first = ride.result().comfort
  ride.impact()
  assert.equal(ride.result().comfort, first)
  assert.ok(ride.result().comfort < 80)
  ride.recover()
  const result = ride.finish()
  assert.ok(result.comfort < 55 && result.elapsed > 10)
  assert.equal(result.amount, result.base + result.tip + 100)
})
