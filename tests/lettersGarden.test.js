import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeNetwork, tumanyan, distance } from '../src/streets.js'
import { garden, gardenStop, lettersHouse, gardenFront, furnishGarden } from '../src/lettersGarden.js'
import { studyFace } from '../src/yardFronts.js'
import { imacOffice, laneHouse } from '../src/tumanyanStudios.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const block = (id) => net.blocks.find((b) => b.id === id)
const at = garden.world

function walk(...path) {
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 1],
      b = path[j],
      n = Math.ceil(distance(a, b) / 0.131)
    for (let i = 0; i <= n; i++) {
      const x = a.x + (i * (b.x - a.x)) / n,
        z = a.z + (i * (b.z - a.z)) / n
      assert.ok(!net.solid(x, z) && !net.contact(x, z, 0.51), JSON.stringify(garden.local(x, z)))
    }
  }
}
test('Letters and Numbers uses the café courtyard and keeps both nearby surveyed entrances', () => {
  const site = block(lettersHouse),
    lane = block(492137874),
    office = block(412858071)
  assert.equal(tumanyan.filter((q) => q.id === lettersHouse).length, 1)
  assert.equal(gardenStop.id, site.id)
  assert.equal(gardenStop.cafe.name, gardenStop.name)
  assert.equal(distance(gardenStop.entrance, gardenStop.cafe), 0)
  for (const k of [5, 6]) assert.equal(studyFace(site, k), gardenFront)
  const door = site.profile.entrances.find((e) => e.edge === 5)
  assert.ok(distance(door, at(0.88, 0)) < 0.03)
  assert.equal(studyFace(lane, 0), laneHouse)
  assert.ok(distance(door, lane.profile.entrances[0]) > 16)
  assert.equal(studyFace(office, 2), imacOffice)
  assert.deepEqual(
    office.profile.entrances.map((e) => e.edge),
    [0, 2],
  )
})
test('Both gates let the player reach the counter and the surveyed café door', () => {
  const door = at(0.88, -1)
  const { curb, entrance, viaView } = gardenStop
  const gate = gardenStop.walk[0]
  assert.ok(gate.visit && viaView && entrance.visit)
  walk(net.nearest(curb.x, curb.z, true), gate, entrance, door)
  walk(at(0, -13.52), at(0, -9.2), at(-0.9, -6.8), entrance)
  walk(at(0, -13.52), door)
})
test('Planters, screens, benches and the counter stop movement but leave the rear lane clear', () => {
  for (const [u, v] of [
    [4.12, -3.63],
    [-5, -1.64],
    [4.31, -8],
    [7.23, -3],
    [4.92, -10.2],
    [-4.6, -10.2],
  ]) {
    const p = at(u, v)
    assert.ok(net.solid(p.x, p.z))
  }
  for (let u = -7; u <= 7; u += 0.28) {
    const p = at(u, -13.51)
    assert.ok(!net.solid(p.x, p.z) && !net.contact(p.x, p.z, 1.15))
  }
})
test('Tiles split the courtyard without duplicate planting, furniture or stray trees at the counter', () => {
  const p = at(1.42, -3.55),
    mid = p.x
  const all = [],
    trees = [[p.x, p.z, 4, 0]]
  furnishGarden(all, trees, () => true)
  const parts = [],
    split = []
  for (const owns of [(x) => x < mid, (x) => x >= mid]) furnishGarden(parts, split, owns)
  assert.ok(all.length > 0 && trees.length > 0)
  assert.ok(trees.every(([x, z]) => Math.hypot(x - p.x, z - p.z) > 2))
  const keys = (list) => list.map((a) => JSON.stringify(a)).sort()
  assert.deepEqual(keys(parts), keys(all))
  assert.deepEqual(keys(split), keys(trees))
})
