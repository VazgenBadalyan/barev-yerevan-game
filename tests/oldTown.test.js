import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, east, south, historic, pins, distance } from '../src/streets.js'
import { oldTown, streetFace } from '../src/oldTownPlan.js'
import { civicParking } from '../src/civicPlan.js'
import { layout, trafficLane } from '../src/roadMarkings.js'
import { lanterns } from '../src/oldStreet.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const map = makeNetwork(data)
const parked = civicParking(map, [...pins, ...historic])

test('every custom Abovyan face still matches one outward wall on its own building', () => {
  const hits = new Map()
  for (const b of map.blocks.filter((b) => oldTown.has(b.id))) {
    for (let i = 0; i < b.pts.length; i++) {
      const a = b.pts[i],
        d = b.pts[(i + 1) % b.pts.length],
        q = distance(a, d) * b.profile.sign
      const face = streetFace(
        b.id,
        (a.x + d.x) / 2 - east,
        (a.z + d.z) / 2 - south,
        (a.z - d.z) / q,
        (d.x - a.x) / q,
      )
      if (face) hits.set(face, (hits.get(face) || 0) + 1)
    }
  }
  assert.equal(hits.size, 25)
  for (const [id, def] of oldTown)
    for (const face of def.faces) assert.equal(hits.get(face), 1, id + ' ' + face[0])
})

function clear(a, b, name) {
  const steps = Math.ceil(distance(a, b) / 0.2)
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      x = a.x + (b.x - a.x) * t,
      z = a.z + (b.z - a.z) * t
    assert.ok(!map.solid(x, z) && !map.contact(x, z, 0.45), name + ' blocked at ' + [x, z])
  }
}

test('old street viewpoints and café counters are walkable from their connected drop-offs', () => {
  assert.equal(historic.length, 7)
  assert.equal(historic.filter((q) => q.entrance).length, 4)
  for (const q of historic) {
    for (const p of [q.walk[0], q.entrance].filter(Boolean)) {
      const drop = map.nearest(p.x, p.z)
      assert.ok(drop.d > drop.edge.street.w / 2 + 0.5, q.name)
      assert.ok(p.visit && Number.isFinite(p.yaw))
      assert.ok(map.route(pins[2], drop).length, q.name)
      clear(drop, p, q.name)
    }
    if (q.cafe) {
      assert.equal(distance(q.cafe, q.entrance), 0)
      assert.ok(q.cafe.items.length >= 2)
      const d = distance(q, q.cafe),
        { yaw } = q.walk[0]
      const aim = { x: q.x + Math.sin(yaw) * d, z: q.z - Math.cos(yaw) * d }
      assert.ok(distance(aim, q.cafe) < 2, q.name)
      clear(q, q.cafe, q.name)
    }
  }
})

test('local parking avoids posted restrictions and leaves room at the doors and viewpoints', () => {
  assert.ok(parked.length > civicParking(map, pins).length)
  for (const car of parked) {
    assert.notEqual(map.nearest(car.x, car.z).edge.street.marking.right, -1)
    for (const p of historic) {
      assert.ok(distance(p, car) > 7.99, p.name)
      if (p.cafe) assert.ok(distance(p.cafe, car) > 3.8, p.name)
    }
  }
})

test('lane metadata stays aligned with the street geometry and traffic stays on the asphalt', () => {
  assert.equal(data.roads.length, data.markings.length)
  const streets = new Set(map.edges.map((e) => e.street))
  assert.ok([...streets].filter((s) => s.marking.mapped).length > 1500)
  for (const s of streets) {
    const { count, split, span } = s.marking
    assert.ok(count >= 1 && split < count && span > 0)
    if (s.one) assert.equal(split, 0)
    for (const d of s.one ? [1] : [-1, 1]) assert.ok(Math.abs(trafficLane(s, d)) + 0.8 < s.w / 2, s.en)
  }
  const q = historic[0],
    s = map.nearest(q.x, q.z).edge.street
  assert.equal(s.en, 'Abovyan Street')
  assert.equal(s.marking.count, 3)
  assert.equal(s.one, 1)
  assert.ok(Math.abs(trafficLane(s, 1)) < 0.01)
})

test('a two-way road keeps its turns on both sides, and room for parking', () => {
  const w = 14,
    marking = layout(w, false, [4, 2, '31', '54', 1, -1])
  assert.equal(marking.min, -5.02)
  assert.equal(marking.max, 7)
  assert.deepEqual([marking.forward, marking.backward], ['31', '54'])
  assert.equal(layout(9, true, [3, 3, '14', '', 0, 0]).forward, '')
})

test('lantern geometry is finite', () => {
  const boxes = []
  lanterns(boxes, east, south, 0.82)
  assert.ok(boxes.length > 12)
  assert.ok(boxes.every((b) => b.every(Number.isFinite)))
})
