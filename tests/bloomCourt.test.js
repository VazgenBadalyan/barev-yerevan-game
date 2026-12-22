import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, tumanyan, distance } from '../src/streets.js'
import { ground } from '../src/terrain.js'
import { bloom, bloomStop, bloomWalls, bloomFurniture } from '../src/bloomCourt.js'
import { bloomStudy } from '../src/bloomFronts.js'
import { courtTitles, yardLabels } from '../src/courtHomes.js'
import { hallStairs } from '../src/koghPlan.js'
import { checkStudiedWalls } from './checkStudiedWalls.js'

const net = makeNetwork(data)
const block = (id) => net.blocks.find((q) => q.id === id)

test('The courtyard uses four distinct outlines and retains the four surveyed tower doors', () => {
  const { ids, faces } = checkStudiedWalls(net, bloomStudy)
  assert.equal(faces, 13)
  assert.deepEqual(ids, new Set([1561760939, 1462174583, 49770043, 33292769]))
  assert.equal(block(49770043).profile.entrances.filter((q) => q.edge === 0).length, 4)
  assert.equal(courtTitles[yardLabels.bloom][0], bloomStop.name.toLowerCase())
  const { pts } = block(bloomStop.id)
  for (const [i, sign] of [
    [3, -1],
    [0, 1],
  ])
    assert.ok(distance(pts[i], bloom.world(sign * 2.87, 0)) < 0.04)
  const hall = block(33292769)
  const [a, b] = hall.pts.slice(1, 3)
  assert.ok(distance(hallStairs.f.origin, { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }) < 0.03)
  assert.equal(hall.h, 14.38)
  const { x, z } = hallStairs.f.world(0, 0.55)
  assert.equal(ground(x, z), hallStairs.rise * hallStairs.count)
})

test('The drink counter is reachable on foot between solid planters, separate from 27A', () => {
  assert.equal(tumanyan.filter((q) => q.id === bloomStop.id).length, 1)
  const pose = bloomStop.walk[0]
  for (let d = 0; d < 9; d += 0.1) {
    const x = pose.x + Math.sin(pose.yaw) * d,
      z = pose.z - Math.cos(pose.yaw) * d
    assert.ok(!net.solid(x, z) && !net.contact(x, z, 0.51))
  }
  assert.equal(distance(bloomStop.entrance, bloomStop.cafe), 0)
  assert.ok(distance(pose, bloomStop.cafe) > 8)
  for (const w of bloomWalls) {
    const p = bloom.world(w.x, w.z)
    assert.ok(net.solid(p.x, p.z, 0.1))
    const edge = bloom.world(w.x + w.w + 0.09, w.z)
    assert.ok(net.contact(edge.x, edge.z, 0.2, 0.1))
  }
  const boxes = [],
    trees = []
  bloomFurniture(boxes, trees, () => true)
  assert.equal(trees.length, 3)
  assert.ok(boxes.length > 40 && boxes.length < 200)
  assert.ok(boxes.every((b) => b.every(Number.isFinite) && b.slice(3, 6).every((d) => d > 0)))
})
