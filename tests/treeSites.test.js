import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, east, south } from '../src/streets.js'
import { trees, quarter } from '../src/hillsidePlan.js'
import { roomForTree } from '../src/treeSites.js'

const place = ([u, v]) => ({ x: east + u, z: south + v })
test('A tree is not removed because of its own solid trunk', () => {
  const map = makeNetwork(data)
  const room = () => trees.map((t) => { const p = place(t); return roomForTree(map, p.x, p.z) })
  const before = room()
  // What demirchyan.js adds while the game loads.
  map.registerSite(quarter, trees.map((t) => {
    const p = place(t), { x, z } = quarter.local(p.x, p.z)
    return { x, z, w: 0.215, d: 0.215, y: -0.3, top: 3.9 }
  }))
  assert.deepEqual(room(), before)
  assert.ok(before.filter(Boolean).length < trees.length * 0.05)
  // The trunk still stops people, and another tree beside it has no room.
  const p = place(trees[before.indexOf('')])
  assert.ok(map.solid(p.x, p.z) && map.contact(p.x, p.z, 0.3))
  assert.equal(roomForTree(map, p.x + 0.6, p.z), 'wall')
})
