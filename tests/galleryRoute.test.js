import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { avenuePoint } from '../src/northPlan.js'
import { portals, rideFrame, floorY, interiorBlocked, begin, end } from '../src/tashirPlan.js'
import { galleryPath, galleryStops } from '../src/galleryRoute.js'

function check(p, target) {
  const { points, reached } = galleryPath(p, target)
  if (reached) return
  for (let i = 1; i < points.length; i++) {
    const [a, b] = points[i - 1],
      [c, d] = points[i],
      steps = Math.max(1, Math.ceil(Math.hypot(a - c, b - d) / 0.23))
    for (let j = 0; j <= steps; j++) {
      const u = a + ((c - a) * j) / steps,
        v = b + ((d - b) * j) / steps
      const { x, z } = avenuePoint(u, v)
      if (interiorBlocked(x, z, 0.291, floorY))
        assert.fail(target.name + ' at ' + [u, v] + ' from ' + points[0])
    }
  }
  const arrival = { ...avenuePoint(...points.at(-1)), y: floorY }
  assert.ok(galleryPath(arrival, target).reached, target.name)
}
test('all gallery map routes from the seven landings end in interaction range', () => {
  assert.equal(galleryStops.length, 16)
  for (const g of portals) for (const stop of galleryStops) check(rideFrame(g, false, 1), stop)
})
test('directions from both aisles avoid the wells, counters, cases and seats', () => {
  for (let v = begin + 0.61; v < end - 0.52; v += 10)
    for (let u of [-3.086, 3.086]) {
      const p = { ...avenuePoint(u, v), y: floorY }
      for (const goal of galleryStops) check(p, goal)
    }
})
