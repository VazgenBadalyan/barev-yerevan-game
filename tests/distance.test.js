import { test } from 'node:test'
import assert from 'node:assert/strict'
import { distanceUpTo } from '../src/distance.js'

test('Far checks agree with the original at every drive, portrait, shadow and visibility threshold', () => {
  const a = { x: -5938.75, z: 135.25 }
  for (const range of [1.25, 3.32, 8.5, 11, 35, 52, 95, 102, 190]) {
    for (const d of [0, .35, 1 - 1e-10, 1, 1 + 1e-10, 1.42, 49]) {
      for (let bearing = 0; bearing < 360; bearing += 3) {
        const t = bearing * Math.PI / 180
        const b = { x: a.x + d * range * Math.cos(t), z: a.z + d * range * Math.sin(t) }
        const baseline = Math.hypot(a.x - b.x, a.z - b.z)
        const value = distanceUpTo(a, b, range)
        assert.equal(value < range, baseline < range)
        assert.equal(value > range, baseline > range)
        if (baseline <= range) assert.equal(value, baseline)
      }
    }
  }
})

test('Vehicles beyond the search area stop at the first distant coordinate', () => {
  const point = { x: -7120, get z() { throw new Error('unnecessary z lookup') } }
  assert.equal(distanceUpTo(point, { x: -6110, z: 90 }, 190), Infinity)
})
