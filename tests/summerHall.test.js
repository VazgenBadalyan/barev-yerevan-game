import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { makeNetwork, distance, east, south } from '../src/streets.js'
import { ground } from '../src/terrain.js'
const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
function clear(path, name, y = ground(path[0].x, path[0].z)) {
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 1],
      b = path[j],
      n = Math.ceil(distance(a, b) / 0.093) || 1
    for (let k = 0; k <= n; k++) {
      const x = a.x + ((b.x - a.x) * k) / n,
        z = a.z + ((b.z - a.z) * k) / n,
        h = ground(x, z, y)
      const here = name + ' at ' + [x - east, z - south, h]
      assert.ok(!net.solid(x, z, h) && !net.contact(x, z, 0.452, h), here)
      assert.ok(Math.abs(h - y) < 0.325, here)
      y = h
    }
  }
  return y
}

import {
  hall,
  summerStop,
  deck,
  rise,
  rows,
  landing,
  start,
  stepCount,
  tread,
  stairY,
  summerFloor,
} from '../src/summerPlan.js'
const at = hall.world
test('From Tumanyan, walk under the summer hall, climb to the screen, explore each wing and return', () => {
  const curb = summerStop.curb
  const drop = net.nearest(curb.x, curb.z, true)
  const approach = [drop, ...summerStop.walk, at(0, 4.85)]
  assert.equal(clear(approach, 'approach'), deck)
  for (const s of [-1, 1]) {
    const x = s * 2.7,
      path = [at(0, 4.85), at(x, 4.85), at(x, s < 0 ? 24 : 17.5)]
    const y = clear(path, 'aisle ' + s, deck)
    assert.ok(y > deck + 10 * rise)
    assert.equal(clear([...path.reverse(), ...approach.slice(0, -1).reverse()], 'back ' + s, y), 0)
  }
})
test('The entrance has a separate ground floor and all the stair treads meet the landing', () => {
  assert.equal(stairY(landing), deck)
  assert.equal(stairY(start), 0)
  for (let i = 0; i < stepCount; i++) {
    const q = at(0, landing + (i + 0.5) * tread)
    assert.equal(summerFloor(q.x, q.z), ((stepCount - i) * deck) / stepCount)
  }
  for (const { s, z, y, count } of rows) {
    const q = at(s * 2.7, z + 0.3)
    assert.ok(count > 0)
    assert.equal(ground(q.x, q.z, 0), 0)
    assert.equal(ground(q.x, q.z, y), y)
  }
})
