import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { lavash } from '../src/sites.js'
import {
  diningCoords, roomContact, tables, tableDistance, hostTable, lavashEntrance, mealResult,
} from '../src/diningPlan.js'

function blocked(u, v) {
  const p = lavash.world(u, v)
  return roomContact(p.x, p.z, 0.298)
}
test('a pedestrian can enter through the hinged doors and walk right up to Armen', () => {
  for (let i = 5; i >= -74; i--) {
    for (const x of [-0.29, 0, 0.29]) assert.equal(blocked(x, i / 10), false)
  }
  const q = diningCoords(lavash.world(0, -4.53))
  assert.ok(tableDistance(q) < 4.85)
  assert.equal(blocked(hostTable.x, hostTable.z), true)
  assert.equal(blocked(0, -8.37), true)
  assert.equal(blocked(0, -9.98), true)
})
test('walls, counters, chairs and windows block passage, other streets keep the existing collision map', () => {
  for (const x of [-10, -3, -0.81, 0.81, 3.7]) assert.equal(blocked(x, 0.17), true)
  for (const [x, z] of tables) {
    for (const offset of [-0.806, 0, 0.806]) assert.equal(blocked(x + offset, z), true)
  }
  for (const [x, z] of [
    [-11.25, -1],
    [5.38, -6],
    [-2, -12.78],
    [-8, -10.22],
    [4, -11.1],
  ])
    assert.equal(blocked(x, z), true)
  for (const [x, z] of [
    [0, 6.51],
    [-12, -1],
    [6, -3],
    [0, -14],
  ]) {
    assert.equal(blocked(x, z), null)
    assert.equal(diningCoords(lavash.world(x, z)), null)
  }
})
test('side aisles remain accessible from the dining room', () => {
  for (let x = -89; x <= 44; x++) {
    assert.equal(blocked(x / 10, -1.21), false)
    assert.equal(blocked(x / 10, -4.79), false)
  }
})

test('Lavash alcove and serving chests leave a gap on each side of Armen', () => {
  for (const side of [-1, 1]) {
    assert.equal(blocked(side * 2.052, -10.163), true)
    for (let z = -8; z > -11.4; z -= 0.08) assert.equal(blocked(side * 1.25, z), false)
  }
  assert.equal(blocked(0, -11.951), true)
})

test('only the Lavash doorway shows the entry action on Tumanyan', () => {
  for (const [x, z] of [[0, 6.51], [-1.1, 2], [1.1, 0.33]]) {
    const p = lavash.world(x, z)
    assert.equal(lavashEntrance(p), true)
    assert.equal(diningCoords(p), null)
  }
  for (const [x, z] of [[0, 7], [1.17, 2], [-1.17, 2], [0, 0.31], [0, -5]])
    assert.equal(lavashEntrance(lavash.world(x, z)), false)
  // The ordering point across the street belongs to Tumanyan Shaurma.
  assert.equal(lavashEntrance({ x: -5872.7, z: 3197.55 }), false)
})

test('leaving a meal gives no result, finishing counts clean sips and earns at least one star', () => {
  assert.equal(mealResult(0), null)
  assert.deepEqual(mealResult(1), { clean: 0, stars: 1 })
  assert.deepEqual(mealResult(2), { clean: 1, stars: 1 })
  assert.deepEqual(mealResult(3), { clean: 2, stars: 2 })
  assert.deepEqual(mealResult(4), { clean: 3, stars: 3 })
})
