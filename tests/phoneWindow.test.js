import { test } from 'node:test'
import assert from 'node:assert/strict'
import { areaAt } from '../src/region.js'
import { canReuse, nextRegion } from '../src/nextRegion.js'

function grid(side) {
  const squares = {}
  for (let i = -8; i <= 8; ++i) for (let j = -8; j <= 8; ++j)
    squares[i + '_' + j] = { local: true, shared: [] }
  return { side, squares }
}

for (const side of [288, 576]) test('Touch keeps every building tile, the route and the return road at ' + side + ' m seams', () => {
  const map = grid(side)
  let smaller = false
  for (const x of [-side, -1, 0, 18, side / 2]) for (const z of [side, 0, -11, side * .4])
    for (let i = 0; i < 32; i++) {
      const a = Math.PI * i / 16
      const p = { x, z }
      const v = { x: 80 * Math.cos(a), z: 80 * Math.sin(a) }
      const route = [p, { x: x - v.z * 4, z: z + v.x * 4 }]
      const flight = nextRegion(map, p, v, route, 1300, true)
      const desktop = nextRegion(map, p, v, route, 1300)
      assert.equal(desktop.centre, flight.centre)
      assert.deepEqual(desktop.points, flight.points)
      assert.ok(flight.active.every(id => desktop.active.includes(id)))
      if (flight.active.length < desktop.active.length) smaller = true
      for (const [i, q] of flight.points.entries()) {
        // The visible radius, half a tile diagonal and movement until the next check.
        const radius = 330 + (i ? 0 : 74) + Math.SQRT2 * 72 + 18
        for (const key of areaAt(map, q.x, q.z, radius)) assert.ok(flight.active.includes(key))
      }
    }
  assert.ok(smaller)
})
test('Touch rechecks omitted building pages and drops excess rear squares on a stop', () => {
  const index = grid(576)
  const p = { x: 0, z: 0 }
  const plan = nextRegion(index, p, { x: 50, z: 0 }, [], 900, true)
  const extra = '-2_0'
  const active = [...plan.active, extra]
  const key = active.join('/') + '|'
  assert.ok(!plan.active.includes(extra))
  assert.ok(canReuse(key, () => true, plan, active, index))
  assert.ok(!canReuse(key, (x, z, radius) => radius < 507, plan, active, index))
  const stop = nextRegion(index, p, { x: 0, z: 0 }, [], 900, true)
  assert.ok(!canReuse(key, () => true, stop, active, index))
})
