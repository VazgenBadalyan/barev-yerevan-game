import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, kond, saryan, pins, distance, insidePolygon, east, south } from '../src/streets.js'
import { westShops as counters, westWalks, westSites } from '../src/kondPlan.js'
import { westHouse, westFace } from '../src/kondHomes.js'
import { elevation, streetFloor } from '../src/elevation.js'
import { ground } from '../src/terrain.js'
import { flights } from '../src/kondSteps.js'
import { frame } from '../src/sites.js'
import { civicIds, civicParking } from '../src/civicPlan.js'
import { checkFront } from './checkFront.js'
const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
function clear(path, name) {
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 1],
      b = path[j],
      n = Math.ceil(distance(a, b) / 0.24) || 1
    for (let k = 0; k <= n; k++) {
      const x = a.x + ((b.x - a.x) * k) / n,
        z = a.z + ((b.z - a.z) * k) / n
      assert.ok(!net.solid(x, z) && !net.contact(x, z, 0.452), name + ' at ' + [x - east, z - south])
    }
  }
}
test('western house fronts fit the mapped walls and keep recorded levels', () => {
  let western = 0,
    lanes = 0
  for (const b of net.blocks) {
    const q = westHouse(b.id, b.profile, b.h, b.pts)
    if (!q || civicIds.has(b.id)) continue
    western++
    if (q.style === 'lane') lanes++
    if (b.profile.floors) assert.equal(q.floors, b.profile.floors)
    checkFront(b, (id, primary, w) => westFace(q, primary, w))
  }
  assert.ok(western > 1100 && lanes > 900)
})
test('stair runs are walkable on the visible treads and tyre gradients follow the hill', () => {
  assert.equal(flights.length, 22)
  for (const a of flights) {
    const at = (u) => ({ x: a.x + u * a.nx, z: a.z + u * a.nz })
    clear([at(0), at(a.length)], 'stair')
    for (const [i, h] of a.treads.entries()) {
      const { x, z } = at(a.run * (i + 0.5))
      assert.ok(Math.abs(ground(x, z) - h) < 0.001)
      const wheel = {}
      assert.equal(streetFloor(x, z, wheel), elevation(x, z))
      for (const [dx, dz, g] of [
        [0.001, 0, wheel.gradeX],
        [0, 0.001, wheel.grade],
      ]) {
        const diff = (elevation(x - dx, z - dz) - elevation(x + dx, z + dz)) / 0.002
        assert.ok(Math.abs(diff - g) < 0.04)
      }
    }
  }
})
test('landmark fronts face out of their footprints at the assigned height', () => {
  assert.equal(westSites.length, 6)
  for (const q of westSites) {
    const pieces = net.blocks.filter((b) => b.id === q.id)
    for (const b of pieces) assert.equal(b.h, q.height, q.name)
    const site = frame(east + q.x, south + q.z, q.angle)
    for (const sign of [-1, 1]) {
      const p = site.world(0, 0.674 * sign)
      assert.equal(
        pieces.some((b) => insidePolygon(b.pts, p.x, p.z)),
        sign < 0,
        q.name,
      )
    }
  }
})
test('routes from Cascade reach clear pavement and the west side café doors', () => {
  const stops = [...kond, ...saryan]
  assert.equal(stops.length, 70)
  assert.ok(stops.some((stop) => stop.name === 'Ringo' && stop.cafe))
  assert.ok(stops.some((stop) => stop.name === 'Saryan steps'))
  const parked = civicParking(net, [...new Set([...pins, ...stops])])
  for (const q of stops) {
    const p = q.lookout || q.walk.at(-1),
      d = q.entrance || p,
      c = q.curb || d,
      drop = net.nearest(c.x, c.z, true)
    assert.ok(net.route(pins[2], drop).length, q.name)
    const near = net.nearest(p.x, p.z)
    assert.ok(near.d - near.edge.street.w / 2 > 0.49, q.name)
    assert.ok(
      parked.every((c) => distance(c, p) > 7.99),
      q.name,
    )
    clear(q.climb || q.walk.length > 1 ? [drop, ...q.walk] : [drop, d, p], q.name)
    if (q.cafe) {
      assert.ok(q.cafe.items.length >= 2)
      assert.ok(distance(q.entrance, q.cafe) < 0.01)
    }
  }
  for (const q of counters) {
    assert.ok(
      data.shops.some(([id, x, z]) => id === q.id && Math.hypot(q.x - x / 10, q.z - z / 10) < 0.36),
      q.name,
    )
  }
})

test('Kond walkers follow clear ground and the climb ends at the coffee counter', () => {
  const hike = kond.find((q) => q.climb)
  const cafe = kond.find((q) => q.name === '100 Years').cafe
  assert.ok(distance(hike.walk.at(-1), cafe) < 0.01)
  // Holding W from the start should clear the first stairwell without a turn.
  const start = hike.lookout,
    d = distance(start, hike.walk[2])
  clear(
    [start, { x: start.x + d * Math.sin(start.yaw), z: start.z - d * Math.cos(start.yaw) }],
    'first stairwell',
  )
  for (const [, x, z, u, v] of westWalks)
    clear(
      [
        { x: east + x, z: south + z },
        { x: east + u, z: south + v },
      ],
      'local walker',
    )
})
