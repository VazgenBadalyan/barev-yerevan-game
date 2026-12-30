// The frozen inlet as numbers: everything stands where it can, and nobody can walk off it.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { sevanGround } from '../src/sevanGround.js'
import { brim, inside, markers, spots } from '../src/sevanPlan.js'

const file = new URL('../public/map/sevan.json', import.meta.url)
const land = sevanGround(JSON.parse(readFileSync(file)))
const { sin, cos, hypot } = Math

test('the land is one small file', () => assert.ok(statSync(file).size < 250e3))

test('camp things stand on the shore, the car and the first steps on the ice', () => {
  for (const k of ['camp', 'tent', 'chair', 'skates', 'table', 'arrive']) {
    const { x, z } = spots[k]
    assert.ok(land.offshore(x, z) < 0, k + ' is on land')
    assert.ok(land.open(x, z), k + ' can be reached')
    assert.ok(land.ground(x, z) < 2, k + ' lies low')
  }
  for (const k of ['car', 'firstIce', 'lesson', 'middle', 'bubbles', 'view']) {
    const { x, z } = spots[k]
    assert.ok(land.ice(x, z).on, k + ' is on the ice')
    assert.equal(land.ground(x, z), 0)
    assert.ok(land.open(x, z))
  }
})

test('forty metres along the lesson are free, calm ice', () => {
  const { x, z, yaw } = spots.lesson
  for (let d = 0; d <= 40; d += 2) {
    const q = land.ice(x + sin(yaw) * d, z - cos(yaw) * d)
    assert.ok(q.on && q.shore > 4, d + ' m')
    assert.ok(q.edge > 60)
  }
})

test('the free round for the programme is ice everywhere, far from the untested part', () => {
  const { x, z, r } = spots.middle
  let snow = 0, n = 0
  for (let a = 0; a < 6.28; a += 0.2) for (let d = 0; d <= r; d += 5) {
    const q = land.ice(x + sin(a) * d, z - cos(a) * d)
    assert.ok(q.on)
    assert.ok(q.edge > 20)
    if (d < r * 0.55) { n++; snow += q.snow }
  }
  assert.ok(snow / n < 0.12, 'little snow in the middle: ' + snow / n)
})

test('the markers stand on thick ice, well before the edge', () => {
  for (let i = 1; i < markers.length; i++) for (let t = 0; t <= 1; t += 0.1) {
    const x = markers[i - 1][0] + (markers[i][0] - markers[i - 1][0]) * t, z = markers[i - 1][1] + (markers[i][1] - markers[i - 1][1]) * t
    assert.ok(inside(brim, x, z) > 25, x + ' ' + z)
  }
})

// Everybody who can be reached on foot or on skates from the camp, in steps of two metres.
test('nobody gets past the markers, into the water or out of the world', () => {
  const step = 2, seen = new Set(), todo = [[Math.round(spots.arrive.x / step), Math.round(spots.arrive.z / step)]]
  let ice = 0, least = Infinity
  while (todo.length) {
    const [i, j] = todo.pop(), key = i + ',' + j, x = i * step, z = j * step
    if (seen.has(key) || !land.open(x, z)) continue
    seen.add(key)
    const out = inside(brim, x, z)
    assert.ok(out > 0 && inside(markers, x, z) >= 0, 'past the markers at ' + key)
    assert.ok(x > -240 && x < 330 && z > -260 && z < 480, 'out of the world at ' + key)
    if (land.offshore(x, z) > 0) {
      ice++
      least = Math.min(least, out)
    } else assert.ok(land.ground(x, z) < 14)
    todo.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  assert.ok(ice * step * step > 100000, 'more than ten hectares of ice')
  assert.ok(least > 25)
})

test('the road leads without a jump to the ice by the camp', () => {
  const { road } = land
  let before = null
  for (let d = 0; d <= road.length; d += 5) {
    const { x, y, z } = road.at(d)
    if (before) {
      assert.ok(hypot(x - before.x, z - before.z) < 7)
      assert.ok(Math.abs(y - before.y) < 1.2, 'steep at ' + d)
    }
    before = { x, y, z }
  }
  assert.ok(hypot(before.x - spots.car.x, before.z - spots.car.z) < 25)
})
