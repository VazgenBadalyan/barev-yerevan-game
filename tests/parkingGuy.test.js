import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, size as tile } from '../src/streets.js'
import { lotsOf } from '../src/sightsouthLots.js'
import { planYard } from '../src/yardPlan.js'
import { offRoad } from '../src/walkPlan.js'
import { arriving, drive, drivers, grade, inTheWay, lot, middle, overlap, sizeOf, space, spaces, tip, toLot, toWorld } from '../src/parkingGuyPlan.js'

const size = sizeOf
const ends = [-1, 1].map((k) => ({ u: k * ((spaces * space) / 2 + 1.05), v: 2.6, h: 0, ...size('tiida') }))

test('The lot is open, off the road, and clear of walls', () => {
  const map = makeNetwork(data)
  for (let u = -8; u <= 8; u += 2) for (let v = -2; v <= 15; v += 2) {
    const p = toWorld(u, v), q = toLot(p.x, p.z)
    assert.ok(Math.abs(q.u - u) < 1e-6 && Math.abs(q.v - v) < 1e-6)
    assert.ok(!map.solid(p.x, p.z) && !map.contact(p.x, p.z, 0.6) && offRoad(map, p, 0.3), `${u}, ${v}`)
  }
})

test('Every driver comes in a car of the city that fits between two others', () => {
  for (const { car } of drivers) {
    const { half, wide } = size(car)
    assert.ok(half > 1.5 && half < 2.7 && wide * 2 < space - 0.3, `${car} ${half} ${wide}`)
  }
})

// A careful guy who only has the three hands the player has.
function guide(car, others) {
  let scratches = 0
  for (let k = 0; k < 3000; k++) {
    const off = car.u - middle(car.slot), wish = Math.max(-0.45, Math.min(0.45, off * 0.5))
    const turn = Math.abs(wish - car.h) < 0.05 ? 0 : wish > car.h ? 1 : -1
    const event = drive(car, car.v - car.half < 0.75 ? 'stop' : 'come', turn, 0.02, others)
    if (event === 'scratch' || event === 'edge') scratches++
    if (event === 'parked' || event === 'gone') return { event, scratches }
  }
  return { event: 'never', scratches }
}
test('All five cars fit in a row without a scratch', () => {
  const row = [...ends]
  for (const [i, d] of drivers.entries()) {
    const car = arriving(d, i, size(d.car)), { event, scratches } = guide(car, row)
    assert.equal(event, 'parked', d.who)
    assert.equal(scratches, 0, d.who)
    assert.ok(tip(car, grade(car, 0)) > 0)
    for (const o of row) assert.ok(overlap(car, o) <= 0)
    row.push(car)
  }
})
test('A driver who is only waved closer reaches the barrier, and one who sees nothing leaves', () => {
  const car = arriving(drivers[0], 0, size('tiida'))
  let bumps = 0
  for (let k = 0; k < 900; k++) if (['edge', 'scratch'].includes(drive(car, 'come', 0, 0.02, ends))) bumps++
  assert.ok(bumps >= 1)
  const alone = arriving(drivers[1], 1, size(drivers[1].car))
  let end
  for (let k = 0; k < 3000 && !end; k++) end = drive(alone, 'stop', 0, 0.02, ends)
  assert.equal(end, 'gone')
})

test('After a bump the driver pulls out, and the same car can still be parked', () => {
  for (const [i, d] of drivers.entries()) {
    const car = arriving(d, i, size(d.car)), row = [{ u: middle(i) + 2.5, v: 2.4, h: 0, ...size('camry') }]
    car.v = 4.6
    car.u = middle(i) + 0.55
    car.h = -0.2
    let bumps = 0
    for (let k = 0; k < 500 && !bumps; k++) if (drive(car, 'come', 0, 0.02, row) === 'scratch') bumps++
    assert.equal(bumps, 1, d.who)
    const at = car.v
    for (let k = 0; k < 400 && car.retry; k++) assert.notEqual(drive(car, 'stop', 0, 0.02, row), 'scratch', d.who)
    assert.ok(!car.retry && car.v > at + 1.5, d.who)
    const { event, scratches } = guide(car, row)
    assert.equal(event, 'parked', d.who)
    assert.equal(scratches, 0, d.who)
  }
})
test('Crooked at the barrier he tries again, and Forward brings a car back out', () => {
  const car = arriving(drivers[0], 2, size('camry'))
  Object.assign(car, { v: 3.4, u: middle(2) + 1, h: 0 })
  let event
  for (let k = 0; k < 500 && event !== 'edge'; k++) event = drive(car, 'come', 0, 0.02, [])
  assert.equal(event, 'edge')
  assert.ok(car.retry > 0)
  for (let k = 0; k < 400; k++) drive(car, 'stop', 0, 0.02, [])
  assert.ok(car.v > 4 && Math.abs(car.speed) < 0.01)
  const at = car.v
  for (let k = 0; k < 100; k++) drive(car, 'forward', 0, 0.02, [])
  assert.ok(car.v > at + 1)
  for (let k = 0; k < 900; k++) drive(car, 'forward', 0, 0.02, [])
  assert.ok(car.v <= 12.61)
})
test('A car on the guy or in the row is in the way, one behind him is not', () => {
  assert.ok(inTheWay({ u: -5.9, v: -1.4 }) && inTheWay({ u: 0, v: 3 }) && inTheWay({ u: 5, v: 12 }))
  assert.ok(!inTheWay({ u: -3, v: -9.5 }))
})
test('The yards put no parked cars, bays or islands into the lot', () => {
  const map = makeNetwork(data), i = Math.floor(lot.x / tile), j = Math.floor(lot.z / tile)
  let seen = 0
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
    for (const park of lotsOf(map, i + a, j + b)) for (const q of [...park.stalls, ...park.islands]) {
      seen++
      assert.ok(!inTheWay(toLot(q.x, q.z)), `${q.x | 0}, ${q.z | 0}`)
    }
    for (const c of planYard(map, i + a, j + b).cars) assert.ok(!inTheWay(toLot(c.x, c.z)), `${c.x | 0}, ${c.z | 0}`)
  }
  assert.ok(seen > 5)
})
