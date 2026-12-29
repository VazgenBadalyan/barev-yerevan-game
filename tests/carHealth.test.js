import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { blow, dead, engineSmoke, harm, mend, pedal, smokes, stutters } from '../src/carHealth.js'

const make = () => ({ pos: { x: 0, y: 0, z: 0 }, group: { rotation: { y: 0 } }, body: { crushed: [0, 0] }, obj: { children: [] } })
const hits = (speed) => {
  const car = make()
  let n = 0
  while (!dead(car) && n < 99) harm(car, speed), n++
  return n
}
test('Enough hard hits kill the engine, touching a kerb never does', () => {
  assert.equal(blow(5.9), 0)
  assert.equal(hits(5), 99)
  assert.ok(hits(14) >= 11 && hits(14) <= 14, `${hits(14)}`)
  assert.ok(hits(40) >= 6)
})
test('A dead engine does not pull, but the brakes work, and a repair starts it again', () => {
  const car = make()
  assert.equal(pedal(car, 1, 5, 0), 1)
  for (let i = 0; i < 9; i++) harm(car, 25)
  assert.equal(pedal(car, 1, 5, 0), 0)
  assert.equal(pedal(car, -1, 0, 0), 0)
  assert.equal(pedal(car, -1, 5, 0), -1)
  mend(car)
  assert.ok(!dead(car) && pedal(car, 1, 5, 0) === 1)
})
test('A car hit by the player still drives, and a worse car is never made better', () => {
  const car = make()
  for (let i = 0; i < 9; i++) harm(car, 25, 0.9)
  assert.ok(car.harm === 0.9 && !dead(car))
  car.harm = 1
  assert.equal(harm(car, 25, 0.9), 1)
})
test('Smoke comes only from a damaged car, and clears', () => {
  const smoke = engineSmoke(new Scene()), car = make()
  for (let i = 0; i < 60; i++) smoke.from(car, 1 / 60)
  assert.equal(smoke.size, 0)
  car.harm = smokes + 0.1
  for (let i = 0; i < 60; i++) smoke.from(car, 1 / 60), smoke.tick(1 / 60)
  const some = smoke.size
  assert.ok(some > 2 && smoke.points.visible)
  car.harm = 1
  for (let i = 0; i < 6000; i++) smoke.from(car, 1 / 60), smoke.tick(1 / 60)
  assert.ok(smoke.size > some && smoke.size <= 180)
  for (let i = 0; i < 240; i++) smoke.tick(1 / 60)
  assert.ok(!smoke.points.visible)
})
test('In a taxi or with the cake a car smokes after many hits, but never stops', () => {
  const car = make()
  for (let i = 0; i < 30; i++) harm(car, 25, stutters)
  assert.ok(car.harm > smokes && !dead(car))
  for (let t = 0; t < 4; t += 0.05) assert.equal(pedal(car, 1, 5, t), 1)
})
