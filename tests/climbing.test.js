import { test } from 'node:test'
import assert from 'node:assert/strict'
import { climbPlan, highest } from '../src/climbPlan.js'
import { curve, moves } from '../src/climbing.js'

// A wall across the way from z = 1, `thick` metres deep and `top` high, and the ground behind it.
const wall = (top, thick, behind = 0) => {
  const floor = (x, z, y) => (z > 1 && z < 1 + thick && top <= y + 0.32 ? top : z >= 1 + thick ? behind : 0)
  return {
    floor,
    clear: (x, z, y) => !(y < top && z > 1 - 0.298 && z < 1 + thick + 0.298) && floor(x, z, y) <= y + 0.62,
  }
}
const from = { x: 0, y: 0, z: 0.5 }

test('A thin wall is climbed over, a thick one gets him on top', () => {
  const over = climbPlan(from, 0, wall(1.1, 0.1))
  assert.equal(over.onTop, false)
  assert.equal(over.y, 0)
  assert.ok(Math.abs(over.height - 1.1) < 0.02)
  assert.ok(over.z > 1.39, 'clear of the wall on the other side')
  const up = climbPlan(from, 0, wall(1.8, 2))
  assert.equal(up.onTop, true)
  assert.ok(Math.abs(up.y - 1.8) < 0.02)
})

test('Higher ground behind a wall is climbed too', () => {
  const up = climbPlan(from, 0, { floor: (x, z) => (z > 1 ? 1.5 : 0), clear: (x, z, y) => (z > 1 ? 1.5 : 0) <= y + 0.62 })
  assert.equal(up.onTop, true)
  assert.equal(up.y, 1.5)
})

test('What is too high, too far, too deep behind or not there is left alone', () => {
  assert.equal(climbPlan(from, 0, wall(highest + 0.3, 0.1)), null)
  assert.equal(climbPlan({ x: 0, y: 0, z: -2 }, 0, wall(1.1, 0.1)), null)
  assert.equal(climbPlan(from, 0, wall(1.1, 0.1, -4)), null)
  assert.equal(climbPlan(from, Math.PI, wall(1.1, 0.1)), null)
})

test('He turns square to the wall', () => {
  const plan = climbPlan(from, 0.5, wall(1.1, 0.1))
  assert.ok(Math.abs(plan.angle) < 0.12, 'angle ' + plan.angle)
})

test('Every way over ends where he can stand, and the feet are there by then', () => {
  for (const plan of [
    { edge: 0.4, height: 1, top: 1, y: 0, far: 0.5, onTop: false },
    { edge: 0.4, height: 2.2, top: 2.2, y: 0, far: 0.5, onTop: false },
    { edge: 0.4, height: 0.7, top: 0.7, y: 0.7, far: 0.36, onTop: true },
    { edge: 0.4, height: 2.4, top: 2.4, y: 2.4, far: 0.36, onTop: true },
  ]) {
    const how = moves(plan)
    assert.ok(how.time > 0.5 && how.time < 1.4)
    for (const keys of [how.d, how.h, how.pitch, how.roll, ...how.feet]) {
      assert.equal(keys[0][0], 0)
      assert.equal(keys.at(-1)[0], 1)
      for (let i = 1; i < keys.length; i++) assert.ok(keys[i][0] > keys[i - 1][0])
    }
    assert.equal(curve(how.d, 1), plan.far)
    assert.equal(curve(how.h, 1), how.end)
    assert.ok(plan.top + how.end - 0.88 >= plan.y - 1e-9, 'not under the ground')
  }
})
