import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { rockWalls } from '../src/bankPlan.js'
import { carWalls } from '../src/carWalls.js'
import { elevation } from '../src/elevation.js'

test('a car stops at a big rock on the bank and rolls over a small one', () => {
  const [x, z] = [-7641, 3297], y = elevation(x, z)
  const hit = (h) => {
    const walls = carWalls({ boxes: [[], [], [], [], [], [], []], posts: [[], [], [], []] })
    walls.bring('bank', rockWalls([[x, z, h, 0.7, 0.5]]))
    return (d, turn) => walls(x + Math.cos(turn) * d, z - Math.sin(turn) * d, 0.93, y)
  }
  assert.equal(hit(0.3)(0, 0), null)
  const big = hit(1.1)
  for (let turn = 0; turn < 6.3; turn += 0.4) assert.ok(big(1.6, turn))
  // The rock is turned by 0.7 and wider than deep.
  assert.ok(big(1.95, 0.7))
  assert.equal(big(1.95, 0.7 + Math.PI / 2), null)
  assert.equal(big(2.2, 0.7), null)
})
