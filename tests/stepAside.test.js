import test from 'node:test'
import assert from 'node:assert/strict'
import { firm, stepAside, trunk } from '../src/posts.js'

// A street along z = 0, eight metres wide, and a drive that leaves it at x = 20.
const street = { a: { x: -100, z: 0 }, b: { x: 100, z: 0 }, nx: 1, nz: 0, length: 200, street: { w: 8 } }
const net = { nearest: (x, z) => ({ d: Math.abs(z), edge: street }) }
const items = [{ type: 'driveway', w: 3, pts: [{ x: 20, z: 4 }, { x: 20, z: 40 }] }]
const plane = 0
const anywhere = () => true
const solid = (trees) => firm(trees.map((t) => [t[0], t[1], trunk(t[3], t[2]), t]), { net, items }).length

test('a tree on the kerb or in a drive steps aside as little as it can, and stops cars there', () => {
  const trees = [[0, 3.9, 9, plane], [20.4, 12, 9, plane], [50, 9, 9, plane]],
    before = trees.map((t) => [...t])
  assert.equal(solid(trees), 1)
  stepAside(trees, { net, items, free: anywhere })
  assert.equal(trees.length, 3)
  assert.equal(solid(trees), 3)
  assert.deepEqual(trees[2], before[2])
  assert.ok(Math.hypot(trees[0][0] - 0, trees[0][1] - 3.9) < 0.6)
  assert.ok(Math.hypot(trees[1][0] - 20.4, trees[1][1] - 12) < 2)
})
test('it goes to the other side when the near one is taken, and away when both are', () => {
  const at = () => [[20.4, 12, 9, plane]]
  const other = at()
  stepAside(other, { net, items, free: (x) => x < 20 })
  assert.ok(other[0][0] < 20 && solid(other) === 1)
  const none = at()
  stepAside(none, { net, items, free: () => false })
  assert.equal(none.length, 0)
})
test('bushes have no trunk and stay', () => {
  const bush = [[0, 2, 1, 13]]
  assert.equal(trunk(13, 1), 0)
  stepAside(bush, { net, items, free: anywhere })
  assert.deepEqual(bush, [[0, 2, 1, 13]])
})
