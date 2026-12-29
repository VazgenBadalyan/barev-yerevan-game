import test from 'node:test'
import assert from 'node:assert/strict'
import { crashes, dash, pace, rolling } from '../src/scooterPlan.js'
import { blocks, borrow, bring, closest, lying, moving, take, update } from '../src/breaking.js'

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

test('a wall throws him off, a kerb or a slow bump does not', () => {
  assert.ok(crashes(9, 0) && crashes(13, 2))
  assert.ok(!crashes(9, 8) && !crashes(9, 5) && !crashes(4, 0) && !crashes(-1.6, 0))
})

// Rides ahead from the south until something stops him. Gives where he is then.
const ride = (speed, from = -4) => {
  let z = from
  for (let k = 0; k < 240; k++) {
    const to = z + speed / 60
    if (blocks(0, z, 0, to, 0, 0, 1, speed)) return z
    z = to
  }
  return z
}
test('nobody rides over another scooter, whether it stands or lies', () => {
  for (const angle of [0, 0.8, Math.PI / 2]) {
    bring('here', [{ kind: 'scooter', x: 0, y: 0, z: 0, angle }])
    const e = closest('scooter', 0, 0, 1, 0)
    // Slowly he only stops at it.
    assert.ok(ride(1.5) < -0.6)
    assert.ok(!e.q.down)
    // Quickly he knocks it over.
    assert.ok(ride(9) < -0.6)
    assert.ok(e.q.down && moving.includes(e))
    for (let k = 0; k < 900 && moving.length; k++) update(1 / 60, { x: 0, z: 0 }, [], () => false)
    const { body } = e.q.down, at = ride(3, body.z - 4)
    if (Math.abs(body.x) < 0.3) assert.ok(at < body.z, `lies at ${body.z.toFixed(1)}, he came to ${at.toFixed(1)}`)
    take('here')
  }
})
test('a bicycle stand holds, and whoever stands in one gets out', () => {
  bring('here', [{ kind: 'rack', x: 0, y: 0, z: 0, angle: 0 }])
  assert.ok(ride(9) < -0.6)
  assert.equal(lying.length + moving.length, 0)
  assert.equal(blocks(0, 0.1, 0, 0.2, 0, 0, 1, 1), false)
  assert.equal(blocks(0, -0.2, 0, -0.1, 0, 0, 1, 1), true)
  // Beside it is room enough.
  assert.equal(blocks(1.3, -0.1, 1.3, 0.1, 0, 0, 1, 5), false)
  take('here')
})
