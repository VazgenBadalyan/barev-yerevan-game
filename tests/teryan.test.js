import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { civicIds } from '../src/civicPlan.js'
import { makeNetwork, distance } from '../src/streets.js'
import { ground, tyreSurface } from '../src/terrain.js'
import { centreHouse, centreFace } from '../src/centreHomes.js'
import { teryan, children, flight, foot, reader, khnko, teryanHeights } from '../src/teryanPlan.js'
import { teryanHomes } from '../src/teryanHomes.js'
import { teryanWings } from '../src/teryanWings.js'
import { checkFront } from './checkFront.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('Teryan has an explicit model or front for every surveyed part, including split outlines', () => {
  const parts = net.blocks.filter((b) => b.profile?.en === 'Teryan Street')
  assert.equal(parts.length, 58)
  assert.equal(new Set(parts.map((b) => b.id)).size, 55)
  for (const b of parts) {
    assert.equal([teryanWings, teryanHomes, civicIds].filter((m) => m.has(b.id)).length, 1, String(b.id))
    if (teryanWings.has(b.id)) {
      const q = centreHouse(b.id, b.profile, b.h)
      assert.equal(q.style, 'faculty')
      checkFront(b, (_, primary, w) => centreFace(q, primary, w))
    }
  }
  const overlap = net.blocks.filter((b) => b.id === 18319282)
  assert.equal(overlap.length, 2)
  for (const wing of overlap) {
    assert.ok(civicIds.has(wing.id))
    assert.equal(wing.h, teryanHeights.get(18319282))
    assert.ok(wing.h < teryanHeights.get(133000049))
  }
})
test('All Teryan map stops have clear, walkable approaches from the adjoining road', () => {
  assert.equal(teryan.length, 18)
  for (const q of teryan) {
    const p = q.curb || q.walk[0]
    let a = net.nearest(p.x, p.z, true)
    assert.ok(['Teryan Street', 'Koryun Street'].includes(a.edge.street.en), q.name)
    let last = ground(a.x, a.z)
    for (const b of q.walk) {
      const n = Math.ceil(distance(a, b) / 0.095) || 1
      for (let i = 0; i <= n; i++) {
        const x = a.x + ((b.x - a.x) * i) / n,
          z = a.z + ((b.z - a.z) * i) / n,
          y = ground(x, z, last)
        assert.ok(!net.solid(x, z, y) && !net.contact(x, z, 0.47, y), q.name + ' at ' + [x, y, z])
        assert.ok(Math.abs(y - last) < 0.32, q.name + ' change of height ' + (y - last))
        last = y
      }
      a = b
    }
  }
})
test('The library climb has 23 usable treads, solid balustrades and a level landing', () => {
  const wheel = {}
  assert.equal(flight.n, 23)
  for (let k = 1; k <= flight.n; k++) {
    const z = foot - (k - 0.5) * flight.run,
      pt = children.world(flight.x, z)
    assert.equal(ground(pt.x, pt.z), k * flight.rise)
    tyreSurface(pt.x, pt.z, wheel)
    assert.ok(Math.abs(Math.hypot(wheel.gradeX, wheel.grade) - flight.rise / flight.run) < 1e-6)
    for (const s of [-1, 1]) {
      const side = children.world(flight.x + s * 2.03, z)
      assert.ok(net.solid(side.x, side.z, k * flight.rise))
    }
  }
  const door = children.world(flight.x, -0.902)
  assert.ok(net.solid(door.x, door.z, flight.n * flight.rise))
  const p = khnko.walk.at(-1)
  tyreSurface(p.x, p.z, wheel)
  assert.equal(wheel.grade, 0)
  assert.equal(wheel.floor, 23 * flight.rise + 0.008)
  const book = children.world(reader.x, reader.z)
  assert.ok(net.solid(book.x, book.z, 0))
})
