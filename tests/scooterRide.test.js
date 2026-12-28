import test from 'node:test'
import assert from 'node:assert/strict'
import { dash, pace, rolling } from '../src/scooterPlan.js'
import { borrow, bring, closest, lying, take } from '../src/breaking.js'

test('a scooter gets up to speed, brakes sooner than it rolls out, and turns right for right', () => {
  const s = rolling(), go = (n, ...keys) => { for (let i = 0; i < n * 60; i++) s.step(1 / 60, ...keys) }
  go(3, 0, 1, false)
  assert.equal(s.speed, pace)
  go(2, 0, 1, true)
  assert.equal(s.speed, dash)
  go(1, 0, 0, false)
  assert.ok(s.speed > 9)
  go(1, 0, -1, false)
  assert.ok(s.speed <= 0)
  const before = s.heading
  s.speed = 5
  go(0.5, 1, 1, false)
  assert.ok(s.heading < before)
})
test('the scooter that somebody takes is gone from the kerb', () => {
  bring('here', [{ kind: 'scooter', x: 2, y: 0, z: 3, angle: 0 }, { kind: 'bin', x: 2.2, y: 0, z: 3, angle: 0 }])
  const e = closest('scooter', 2.5, 3, 1.35, 0)
  assert.equal(e.q.kind, 'scooter')
  borrow(e)
  assert.equal(closest('scooter', 2.5, 3, 1.35, 0), null)
  assert.ok(lying.includes(e) && e.q.down.gone)
  take('here')
  assert.equal(lying.length, 0)
})
