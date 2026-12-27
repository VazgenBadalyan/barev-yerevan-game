import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { existsSync, readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { offRoad } from '../src/walkPlan.js'
import { arriving, drive, drivers, grade, middle, olderCars, overlap, sizeIn, space, spaces, tip, toLot, toWorld } from '../src/parkingGuyPlan.js'

// The local cars when they are here, else the older models.
const local = new URL('../src/localCars.json', import.meta.url)
const cars = existsSync(local) ? JSON.parse(readFileSync(local, 'utf8')) : olderCars
const size = (name) => sizeIn(cars, name)
const ends = [-1, 1].map((k) => ({ u: k * ((spaces * space) / 2 + 1.05), v: 2.6, h: 0, ...size('sedan') }))

test('The lot is open, off the road, and clear of walls', () => {
  const map = makeNetwork(data)
  for (let u = -8; u <= 8; u += 2) for (let v = -2; v <= 15; v += 2) {
    const p = toWorld(u, v), q = toLot(p.x, p.z)
    assert.ok(Math.abs(q.u - u) < 1e-6 && Math.abs(q.v - v) < 1e-6)
    assert.ok(!map.solid(p.x, p.z) && !map.contact(p.x, p.z, 0.6) && offRoad(map, p, 0.3), `${u}, ${v}`)
  }
})

test('A driver whose car left the fleet comes in another one', () => {
  assert.ok(size('no-such-car').half > 1.5 && size('no-such-car').half < 3)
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
  const car = arriving(drivers[0], 0, size('sedan'))
  let bumps = 0
  for (let k = 0; k < 900; k++) if (['edge', 'scratch'].includes(drive(car, 'come', 0, 0.02, ends))) bumps++
  assert.ok(bumps >= 1)
  const alone = arriving(drivers[1], 1, size('old-saloon'))
  let end
  for (let k = 0; k < 3000 && !end; k++) end = drive(alone, 'stop', 0, 0.02, ends)
  assert.equal(end, 'gone')
})
