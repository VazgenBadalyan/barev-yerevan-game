import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { tumanyan, makeNetwork, pins } from '../src/streets.js'
import { yardShed, shedWalls } from '../src/pushkinPlan.js'
import { laneStudy } from '../src/tumanyanLane.js'
import { studyFace } from '../src/yardFronts.js'
import { centralWalks } from '../src/centralWalks.js'

const net = makeNetwork(data)
const block = (id) => net.blocks.find((q) => q.id === id)
test('The four buildings on the fork keep distinct walls on the two sides of the lane', () => {
  const areas = [
    [217630848, [2, 3]],
    [412858069, [0, 1]],
    [412858072, [3, 4]],
    [694821957, [1, 2]],
  ]
  const faces = new Set()
  for (const [id, walls] of areas) {
    const b = block(id)
    assert.deepEqual(
      b.pts.map((p, k) => k).filter((k) => laneStudy(b, k)),
      walls,
    )
    for (const k of walls) {
      const view = studyFace(b, k)
      assert.equal(view, laneStudy(b, k))
      faces.add(view)
    }
  }
  assert.equal(faces.size, 4)
  assert.equal(block(694821957).profile.downtown.floors, 3)
  assert.equal(block(694821957).h, 10.13)
  const paths = centralWalks(net.blocks).filter((q) => [217630848, 412858069].includes(q.id))
  assert.equal(new Set(paths.map((q) => q.id)).size, 2)
})

test('The green gates and utility building stop vehicles and walkers and leave both roads clear', () => {
  assert.equal(shedWalls.length, 2)
  for (const { x, z, w, d, top } of shedWalls) {
    const p = yardShed.world(x, z)
    assert.ok(net.solid(p.x, p.z, 0))
    assert.ok(!net.solid(p.x, p.z, top + 0.4))
    const step = yardShed.world(x, z + d + 0.25)
    for (const radius of [0.43, 1.11]) assert.ok(net.contact(step.x, step.z, radius, 0))
    for (let i = -10; i <= 10; i++)
      for (let j = -10; j <= 10; j++) {
        const a = yardShed.world(x + (w * i) / 10, z + (d * j) / 10)
        const road = net.nearest(a.x, a.z)
        assert.ok(road.d - road.edge.street.w / 2 > 1.45)
      }
  }
})

test('Both Tumanyan stops route from the centre and face the correct house from the pavement', () => {
  for (const id of [217630848, 412858069]) {
    const site = tumanyan.find((s) => s.id === id)
    const p = site.walk.at(-1)
    assert.ok(net.route(pins[2], net.nearest(p.x, p.z, true)).length > 0)
    const road = net.nearest(p.x, p.z)
    assert.ok(road.d - road.edge.street.w / 2 > 1.1)
    assert.ok(!net.solid(p.x, p.z) && !net.contact(p.x, p.z, 0.7))
    const pts = block(id).pts,
      c = Math.cos(p.yaw),
      s = Math.sin(p.yaw)
    const dx = (q) => (q.x - p.x) * c + (q.z - p.z) * s
    const forward = (q) => (q.x - p.x) * s - (q.z - p.z) * c
    const seen = pts.some((a, k) => {
      const b = pts[(k + 1) % pts.length]
      return laneStudy(block(id), k) && dx(a) * dx(b) < 0 && forward(a) > 0 && forward(b) > 0
    })
    assert.ok(seen, site.name)
  }
})
