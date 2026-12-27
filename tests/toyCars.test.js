import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { avenueCoords, avenuePoint } from '../src/northPlan.js'
import { board, driveHome, fleet, guy, hits, onSquare, roll, table, touches, toy } from '../src/toyCarsPlan.js'

const map = makeNetwork(data)
const solid = (x, z, r) => !onSquare(x, z) || !!map.contact(x, z, r, 0) || map.solid(x, z)
const nothing = () => false

test('The stand is between the two statues, on open paving', () => {
  for (const q of [guy, table, board, ...fleet.map((c) => c.slot)]) {
    const [u, v] = avenueCoords(q)
    assert.ok(u > -24 && u < 26 && v < -38 && v > -48, `${u}, ${v}`)
    assert.ok(!solid(q.x, q.z, 0.6))
  }
  for (const [i, a] of fleet.entries()) for (const b of fleet.slice(i + 1)) assert.ok(!hits(toy(a.slot), b.slot.x, b.slot.z, 0.5))
})
test('It is slow, a little less slow with turbo, and turns right when told to', () => {
  const car = toy({ x: 0, z: 0, yaw: 0 })
  for (let k = 0; k < 200; k++) roll(car, { go: 1 }, 0.02, nothing)
  assert.ok(car.speed > 2.5 && car.speed < 3.2 && car.z < -5 && Math.abs(car.x) < 1e-6)
  for (let k = 0; k < 200; k++) roll(car, { go: 1, turbo: true }, 0.02, nothing)
  assert.ok(car.speed > 4 && car.speed < 5)
  roll(car, { go: 1, turn: 1 }, 0.05, nothing)
  for (let k = 0; k < 20; k++) roll(car, { go: 1, turn: 1 }, 0.02, nothing)
  assert.ok(car.yaw > 0.2 && car.x > 0)
})
test('The battery gives up', () => {
  const car = toy({ x: 0, z: 0, yaw: 0 })
  let time = 0
  while (car.battery > 0 && time < 400) {
    roll(car, { go: 1, turn: 1 }, 0.05, nothing)
    time += 0.05
  }
  assert.ok(time > 100 && time < 200, String(time))
  for (let k = 0; k < 100; k++) roll(car, { go: 1 }, 0.05, nothing)
  assert.equal(car.speed, 0)
})
test('Statues and the edge of the square stop it, and it can back out', () => {
  const car = { ...toy(avenuePoint(-27, -30)), yaw: 0.08187 }
  let bump = 0
  for (let k = 0; k < 500; k++) bump = Math.max(bump, roll(car, { go: 1 }, 0.02, solid))
  assert.ok(bump > 1 && !touches(car, solid))
  const z = car.z
  for (let k = 0; k < 200; k++) roll(car, { go: -1 }, 0.02, solid)
  assert.ok(car.z > z + 1)
})
test('Every car finds its place again from anywhere on the square', () => {
  let slow = 0, all = 0
  for (const { slot } of fleet) for (let u = -40; u <= 40; u += 8) for (let v = -52; v <= -4; v += 8) for (const yaw of [0, 1.6, 3.1, 4.7]) {
    const car = { ...toy(avenuePoint(u, v)), yaw }
    if (touches(car, solid)) continue
    let time = 0
    while (!driveHome(car, slot, 0.04, solid) && time < 90) time += 0.04
    assert.ok(time < 90, `${u}, ${v}, ${yaw}`)
    assert.ok(Math.hypot(car.x - slot.x, car.z - slot.z) < 0.03)
    all++
    if (time > 70) slow++
  }
  assert.ok(slow < all * 0.02, `${slow} of ${all} were carried back`)
})
