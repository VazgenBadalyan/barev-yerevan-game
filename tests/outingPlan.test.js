import assert from 'node:assert/strict'
import { test } from 'node:test'
import { floorPlan, joined } from '../src/outingPlan.js'

const go = (plan, p, dx, dz, steps = 200) => {
  for (let i = 0; i < steps; i++) {
    plan.walk(p, dx / steps, dz / steps)
    p.y = plan.height(p.x, p.z, p.y)
  }
  return p
}

test('you stop at a wall and slide along it', () => {
  const plan = floorPlan()
  plan.floor(0, 0, 20, 20)
  plan.wall(0, 5, 20, 0.4)
  const p = go(plan, { x: 0, y: 0, z: 0 }, 3, 9)
  assert.ok(Math.abs(p.z - 4.5) < 0.05, 'z ' + p.z)
  assert.ok(Math.abs(p.x - 3) < 0.1, 'x ' + p.x)
})
test('a turned wall stops you too', () => {
  const plan = floorPlan()
  plan.floor(0, 0, 40, 40)
  plan.fence(-8, 8, 8, -8, { thick: 0.2 })
  const p = go(plan, { x: -3, y: 0, z: -3 }, 9, 9)
  assert.ok(p.x + p.z < -0.3, p.x + ' ' + p.z)
})
test('stairs lead down to a floor under the first one, and up again', () => {
  const plan = floorPlan()
  plan.floor(0, -5, 4, 10, 0)
  plan.slope(0, 5, 4, 10, 0, -5)
  plan.floor(0, 0, 10, 40, -5)
  const p = go(plan, { x: 0, y: 0, z: -5 }, 0, 18)
  assert.ok(Math.abs(p.y + 5) < 0.01, 'y ' + p.y)
  go(plan, p, 0, -18)
  assert.ok(Math.abs(p.y) < 0.01 && Math.abs(p.z + 5) < 0.2, p.y + ' ' + p.z)
})
test('nobody steps off the edge of a platform', () => {
  const plan = floorPlan()
  plan.floor(0, 0, 8, 30, 0)
  plan.floor(0, 0, 20, 30, -1.2)
  const p = go(plan, { x: 0, y: 0, z: 0 }, 9, 2)
  assert.ok(p.x <= 4 && p.y === 0 && Math.abs(p.z - 2) < 0.05, p.x + ' ' + p.y)
})
test('an open door lets you through, a closed one does not', () => {
  const plan = floorPlan(), door = plan.part('door', true)
  plan.floor(0, 0, 10, 10)
  plan.wall(0, 2, 10, 0.2, { part: door })
  assert.ok(go(plan, { x: 0, y: 0, z: 0 }, 0, 4).z < 1.7)
  door.on = false
  assert.ok(go(plan, { x: 0, y: 0, z: 0 }, 0, 4).z > 3.9)
})
test('a low bench is in the way, a lamp over your head is not', () => {
  const plan = floorPlan()
  plan.floor(0, 0, 10, 10)
  plan.wall(0, 2, 4, 0.5, { h: 0.45 })
  plan.wall(0, -2, 4, 0.5, { y: 2.2, h: 0.4 })
  assert.ok(go(plan, { x: 0, y: 0, z: 0 }, 0, 4).z < 1.5)
  assert.ok(go(plan, { x: 0, y: 0, z: 0 }, 0, -4).z < -3.9)
})
test('you step from the platform into a train that stands there turned round', () => {
  const hall = floorPlan(), car = floorPlan(), door = car.part('door', false)
  hall.floor(0, 0, 8, 100)
  car.floor(0, 0, 2.7, 19)
  // The door is on the left of the car.
  car.floor(-1.45, 0, 0.5, 1.2, 0, { part: door })
  for (const z of [-5, 5]) car.wall(-1.35, z, 0.1, 8.8)
  car.wall(1.35, 0, 0.1, 19)
  const both = joined(() => [{ plan: hall, x: 0, z: 0, turn: 0 }, { plan: car, x: -5.45, z: 2, turn: Math.PI }])
  const p = { x: 0, y: 0, z: 2 }
  go(both, p, -6, 0)
  assert.ok(p.x > -4.1, 'the door is closed: ' + p.x)
  door.on = true
  go(both, p, -6, 0)
  assert.ok(p.x < -5.5 && p.x > -6.6, 'inside: ' + p.x)
})
