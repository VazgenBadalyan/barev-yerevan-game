import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, kogh, size } from '../src/streets.js'
import { centralWalks } from '../src/centralWalks.js'
import { lane, laneWalls, buildLane } from '../src/buzandLane.js'

const map = makeNetwork(data)
const homes = [534599511, 534599512]
function build(owns = () => true) {
  const boxes = [],
    stone = [],
    trees = [],
    poles = []
  buildLane(boxes, stone, trees, poles, owns)
  return { boxes, stone, trees, poles }
}

test('Koghbatsi lane keeps both courtyard walks and residents clear of walls and planting', () => {
  const { trees } = build()
  const clear = (a, b, r) => {
    const steps = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 0.08)
    for (let i = 0; i <= steps; i++) {
      const x = a.x + ((b.x - a.x) * i) / steps,
        z = a.z + ((b.z - a.z) * i) / steps
      assert.ok(!map.solid(x, z) && !map.contact(x, z, r), 'obstruction at ' + [x, z])
      for (const [u, v] of trees) assert.ok(Math.hypot(x - u, z - v) > r + 0.22, 'tree at ' + [u, v])
    }
  }
  const routes = kogh.filter((q) => homes.includes(q.id))
  assert.equal(routes.length, 2)
  for (const { walk } of routes) {
    for (let i = 1; i < walk.length; i++) clear(walk[i - 1], walk[i], 1.08)
  }
  const residents = centralWalks(map.blocks).filter((q) => homes.includes(q.id))
  assert.deepEqual(residents.map((q) => q.name).sort(), ['Areg', 'Mariam'])
  for (const { a, b } of residents) clear(a, b, 0.44)
})

test('The low roofs, bench, walls and lamps share solid positions with their visible geometry', () => {
  const { boxes, stone, trees, poles } = build()
  for (const o of laneWalls) {
    const { x, z } = lane.world(o.x, o.z)
    assert.ok(map.solid(x, z), 'no collision at ' + [x, z])
    assert.ok(
      [...boxes, ...stone].some(([u, , v]) => Math.hypot(x - u, z - v) < 0.09),
      'missing geometry at ' + [x, z],
    )
    assert.ok(!map.solid(x, z, o.top + 0.24))
  }
  assert.equal(poles.length, 2)
  for (const [x, z] of trees) assert.ok(!map.solid(x, z))
})

test('The courtyard crosses tile seams without duplicated geometry or a tree in the lane', () => {
  const all = build(),
    cells = new Set()
  const tile = (x, z) => [Math.floor(x / size), Math.floor(z / size)].join(',')
  for (const [x, , z] of [...all.boxes, ...all.stone]) cells.add(tile(x, z))
  assert.ok(cells.size > 1)
  const pieces = Array.from(cells, (k) => build((x, z) => tile(x, z) === k))
  for (const key of Object.keys(all)) {
    const rows = (entries) => entries.map((q) => JSON.stringify(q)).sort()
    assert.deepEqual(rows(pieces.flatMap((part) => part[key])), rows(all[key]))
  }
  const p = lane.world(-21.6, 13.5),
    outside = lane.world(-58, 50)
  const trees = [
    [p.x, p.z, 4, 1],
    [outside.x, outside.z, 4, 1],
  ]
  buildLane([], [], trees, [], () => true)
  assert.deepEqual(trees, [[outside.x, outside.z, 4, 1], ...all.trees])
})
