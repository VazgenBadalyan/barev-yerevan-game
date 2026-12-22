import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { kingPap, makeNetwork } from '../src/streets.js'
import { centralWalks } from '../src/centralWalks.js'
import { ground, tyreSurface } from '../src/terrain.js'
import { verneuilStudy } from '../src/verneuilFronts.js'
import { foyer, returnWall, sosId, theatreParking, verneuilViews } from '../src/kingPapPlan.js'
import { checkStudiedWalls } from './checkStudiedWalls.js'
const streets = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('Verneuil, Saryan and the two wings of Buzand 107 have finite surfaces and follow local grades', () => {
  const { ids, faces } = checkStudiedWalls(streets, verneuilStudy)
  assert.deepEqual(ids, new Set([sosId, 800469769, 218006257, 800469024, 603468225, 173656549, 173656559]))
  assert.equal(faces, 35)
})
test('Both sides of the theatre porch have three accessible stone treads', () => {
  for (const [wall, u] of [
    [foyer, 11.8],
    [returnWall, -7],
  ]) {
    const levels = new Set()
    for (let d = 1.82; d > 0.47; d -= 0.032) {
      const { x, z } = wall.world(u, d)
      const y = ground(x, z)
      const wheel = {}
      tyreSurface(x, z, wheel, y)
      assert.ok(!streets.solid(x, z, y) && !streets.contact(x, z, 0.32, y))
      assert.ok(Math.abs(wheel.floor - y) < 0.02)
      levels.add(Math.round(y * 1000))
    }
    assert.deepEqual([...levels], [0, 146, 292, 438])
  }
})
test('Each Verneuil and Saryan view is accessible from the map and leaves room on the pavement', () => {
  assert.equal(verneuilViews.length, 5)
  for (const q of verneuilViews) {
    assert.ok(kingPap.includes(q))
    const { x, z } = q.lookout,
      y = ground(x, z)
    const near = streets.nearest(x, z, false, y)
    assert.ok(near.d - near.edge.street.w / 2 > 0.7, q.name)
    assert.ok(!streets.solid(x, z, y) && !streets.contact(x, z, 0.48, y), q.name)
    assert.ok(streets.blocks.some((b) => b.id === q.id))
  }
})
test('Theatregoers pass the parked cars on the pavement', () => {
  const paths = centralWalks(streets.blocks).filter((p) => p.id === sosId)
  assert.equal(paths.length, 2)
  for (const { a, b } of paths) {
    for (let i = 0; i <= 100; i++) {
      const p = foyer.local(a.x + ((b.x - a.x) * i) / 100, a.z + ((b.z - a.z) * i) / 100)
      for (const [x, z] of theatreParking) assert.ok(Math.abs(p.x - x) > 3 || Math.abs(p.z - z) > 1.58)
    }
  }
})
