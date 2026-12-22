import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, abovyan, distance } from '../src/streets.js'
import { addressGuide } from '../src/addressGuide.js'
import {
  writersId,
  writersCourt,
  writersStop,
  writersFront,
  lowWing,
  laneApartments,
  writersWalls,
  writersGarden,
} from '../src/writersCourt.js'
import { studyFace } from '../src/yardFronts.js'
import { elevation } from '../src/elevation.js'
import { checkStudiedWalls } from './checkStudiedWalls.js'

const net = makeNetwork(data)
const at = writersCourt.world
const museum = net.blocks.find((b) => b.id === writersId)
test('Abovyan 29 has two original storeys and one pale upper floor, plus six separately fitted neighbours', () => {
  const functions = new Set([writersFront, lowWing, laneApartments])
  const result = checkStudiedWalls(net, (b, k) => {
    const fn = studyFace(b, k)
    return functions.has(fn) ? fn : undefined
  })
  assert.deepEqual(
    result.ids,
    new Set([writersId, 827832146, 894380656, 995267350, 1381118271, 217836316, 827842618]),
  )
  assert.equal(result.faces, 24)
  assert.equal(museum.profile.estimate, 3)
  assert.equal(studyFace(museum, 3), writersFront)
  assert.ok(distance(museum.profile.door, at(0, 0)) < 0.04)
  const base = Math.max(...museum.pts.map((p) => elevation(p.x, p.z)))
  const grade = (x) => {
    const q = at(x, 0)
    return elevation(q.x, q.z) - base
  }
  const windows = []
  const f = {
    panel(x, lo, hi, z, w, c, t) {
      if (t >= 6 && t < 12 && x > 7) windows.push(lo)
    },
    quad() {},
  }
  writersFront(museum, 3, f, 21.21, museum.h, grade, () => false)
  assert.equal(windows.length, 3)
  assert.ok(windows[0] - grade(8) > 0.65 && windows[0] - grade(8) < 1.92)
})

test('The new travel stop faces the museum. The path and side lane remain open along the grade', () => {
  assert.equal(abovyan.filter((q) => q.id === writersId).length, 1)
  const p = writersStop.walk[0]
  assert.ok(Math.abs(p.yaw - Math.atan2(museum.profile.door.x - p.x, p.z - museum.profile.door.z)) < 0.01)
  for (const [a, b, r] of [
    [p, at(0, 0.88), 0.48],
    [at(8, 13), at(13, -6), 0.47],
    [at(21, 4), at(22, -29), 0.5],
    [at(1, 13), at(21, 12), 1.05],
  ]) {
    for (let j = 0; j <= 120; j++) {
      const x = a.x + ((b.x - a.x) * j) / 120,
        z = a.z + ((b.z - a.z) * j) / 120
      const ground = elevation(x, z)
      assert.ok(!net.solid(x, z, ground) && !net.contact(x, z, r, ground), [x, z].join(','))
    }
  }
  const stories = []
  addressGuide(net.blocks, [], true).nearby(p.x, p.z, (q) => stories.push(q))
  const card = stories.find((q) => q.id === writersId)
  assert.equal(card.name, writersStop.name)
  assert.match(card.story, /violin/)
  assert.doesNotMatch(card.story, /archive photo/)
})

test('The stele and five trunks are solid at their own ground elevations and drawn only by the owning tile', () => {
  const blocks = [],
    trees = []
  writersGarden(blocks, trees, () => false)
  assert.equal(blocks.length + trees.length, 0)
  writersGarden(blocks, trees, () => true)
  assert.equal(trees.length, 5)
  assert.ok(blocks.length > 50 && blocks.length < 125 && blocks.every((b) => b.every(Number.isFinite)))
  for (const w of writersWalls) {
    const q = at(w.x, w.z),
      floor = elevation(q.x, q.z)
    assert.ok(net.solid(q.x, q.z, floor + 1.45))
    assert.ok(!net.solid(q.x, q.z, floor + 3))
    const approach = at(w.x, w.z + w.d + 0.13)
    assert.ok(net.contact(approach.x, approach.z, 0.25, floor + 0.21))
  }
})
