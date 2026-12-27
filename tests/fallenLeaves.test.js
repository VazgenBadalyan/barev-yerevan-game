import test from 'node:test'
import assert from 'node:assert/strict'
import { breeze, gustAt } from '../src/wind.js'

test('Gusts are steady at one moment, stay in range and are strong only now and then', () => {
  let strong = 0, n = 0
  for (let t = 0; t < 400; t += 2) {
    breeze.value = t
    for (let k = 0; k < 20; k++) {
      const x = -6000 + k * 31, z = 3700 - k * 17, gust = gustAt(x, z)
      assert.equal(gust, gustAt(x, z))
      assert.ok(gust >= 0 && gust <= 1)
      assert.ok(Math.abs(gust - gustAt(x + 0.01, z)) < 0.02)
      n++
      if (gust > 0.75) strong++
    }
  }
  assert.ok(strong / n > 0.01 && strong / n < 0.25, `${strong / n}`)
})
