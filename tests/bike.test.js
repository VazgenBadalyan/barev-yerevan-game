import test from 'node:test'
import assert from 'node:assert/strict'
import { bikeLeg, bikeRound, atBike, stride, rideTime } from '../src/bikePlan.js'
import { kozern, parliament } from '../src/kozernPlan.js'

test('Lunch rush is reachable at Parliament, clear of the doors and street', () => {
  assert.equal(atBike(kozern[0]), true)
  assert.equal(atBike(kozern[1]), false)
  assert.equal(atBike(parliament.world(1, 112)), false)
})

test('Ankles follow both pedals with level feet through the cycle', () => {
  for (let i = 0; i < 120; i++) {
    const phase = (i * Math.PI) / 60
    const { y, z, upper: a, lower: q, foot } = bikeLeg(phase)
    const b = q + a
    assert.ok(Math.abs(b + foot) < 1e-8)
    assert.ok(q >= 0 && q < 2.6)
    const height =
      0.946 - 0.073 - 0.412 * Math.cos(a) - 0.006 * Math.sin(a) - 0.365 * Math.cos(b) + 0.016 * Math.sin(b)
    const forward =
      -0.027 - 0.412 * Math.sin(a) + 0.006 * Math.cos(a) - 0.365 * Math.sin(b) - 0.016 * Math.cos(b)
    assert.ok(Math.hypot(height - y - 0.102, forward - z + 0.098) < 0.0001)
  }
})
test('Timing, retries and payout respect the session best', () => {
  const r = bikeRound()
  for (const paid of [1000, 0]) {
    r.start()
    for (let j = 0; j < 5; j++) {
      r.tick(stride * 0.5)
      assert.equal(r.tap(), 'hit')
      assert.equal(r.tap(), undefined)
      r.tick(stride * 0.5)
    }
    r.tick(0.001)
    assert.equal(r.s.phase, 'selfie')
    r.tick(1.53)
    assert.equal(r.tap(), 'capture')
    assert.equal(r.tap(), undefined)
    r.tick(1.1)
    assert.equal(r.tap(), 'bite')
    r.tick(3)
    assert.equal(r.s.result, 1000)
    assert.equal(r.s.paid, paid)
    r.stop()
    assert.equal(r.s.phase, 'off')
  }
})
test('Missed cues never block progress or reward repeated taps', () => {
  const r = bikeRound()
  r.start()
  assert.equal(r.tap(), 'miss')
  r.tick(stride / 2)
  assert.equal(r.tap(), undefined)
  r.tick(rideTime)
  assert.equal(r.tap(), undefined)
  r.tick(3)
  r.tap()
  r.tick(0.62)
  r.tap()
  r.tick(4)
  assert.equal(r.s.result, 0)
  assert.equal(r.s.phase, 'done')
})
