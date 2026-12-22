import { kievyan, deckY, onKievyan } from '../src/kievyanPlan.js'
import { roadLevel } from '../src/gorgePlan.js'
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { westTour, makeNetwork, pins, distance, east, south } from '../src/streets.js'
import { properties, hillHeights, parking } from '../src/westPlan.js'
import { hamalir, memory, spire, bowl, dalma, flights, summitY, footY } from '../src/westHill.js'
import { ground } from '../src/terrain.js'
import { mark, shot, playShot } from '../src/penalty.js'
import { civicIds } from '../src/civicPlan.js'
const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
function clear(path, name, y = ground(path[0].x, path[0].z)) {
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 1],
      b = path[j],
      n = Math.ceil(distance(a, b) / 0.093) || 1
    for (let k = 0; k <= n; k++) {
      const x = a.x + ((b.x - a.x) * k) / n,
        z = a.z + ((b.z - a.z) * k) / n,
        h = ground(x, z, y)
      const here = name + ' at ' + [x - east, z - south, h]
      assert.ok(!net.solid(x, z, h) && !net.contact(x, z, 0.452, h), here)
      assert.ok(Math.abs(h - y) < 0.325, here)
      y = h
    }
  }
  return y
}

test('All Hamalir tab visits connect to Cascade and have walkable last legs', () => {
  assert.equal(westTour.length, 38)
  const names = new Set()
  for (const q of westTour) {
    assert.ok(!names.has(q.name))
    names.add(q.name)
    const p = q.lookout || q.walk.at(-1)
    assert.ok(p.visit && Number.isFinite(p.yaw + p.pitch) && Array.isArray(q.aliases), q.name)
    const street = net.nearest(p.x, p.z)
    assert.ok(street.d - street.edge.street.w / 2 > 0.49, q.name)
    const a = q.curb || q.walk[0],
      drop = net.nearest(a.x, a.z, false)
    assert.ok(net.route(pins[2], drop).length, q.name)
    assert.ok(net.route(drop, pins[2]).length, q.name + ' to Cascade')
    clear([drop, ...q.walk], q.name)
    if (q.tour) {
      const end = q.walk.at(-1),
        d = distance(end, p)
      assert.ok(distance(end, { x: p.x + Math.sin(p.yaw) * d, z: p.z - Math.cos(p.yaw) * d }) < 0.001, q.name)
      clear([p, end], q.name)
    }
  }
})

test('Every Tsitsernakaberd Highway piece has an ID, height and place in the guide', () => {
  const road = net.blocks.filter((b) => b.profile.en === 'Tsitsernakaberd Highway')
  assert.equal(road.length, 19)
  for (const b of road) assert.ok(hillHeights.has(b.id), b.id + ' ' + b.profile.number)
  for (const [id, h] of hillHeights) {
    assert.ok(civicIds.has(id) && westTour.some((q) => q.id === id))
    const blocks = net.blocks.filter((b) => b.id === id)
    assert.ok(blocks.length)
    for (const b of blocks) assert.equal(b.h, h)
  }
  for (const [id, no, name] of properties)
    assert.equal(net.blocks.find((b) => b.id === id).profile.number, no, name)
})

test('The twin flights have 153 rises and level landings. Their central basins stay solid.', () => {
  assert.equal(flights.length, 9)
  assert.equal(
    flights.reduce((n, f) => n + f.count, 0),
    153,
  )
  for (const side of [-1, 1]) {
    const p = (z) => hamalir.world(side * 14.62, z),
      sample = (z) => ground(p(z).x, p(z).z)
    assert.ok(Math.abs(sample(281) - summitY - footY) < 0.0001)
    assert.equal(sample(124), summitY)
    clear([p(281), p(124), p(281)], 'stair bank ' + side)
    for (const { a, b, count, top, tread, rise } of flights) {
      for (let j = 0; j < count; j++)
        assert.ok(Math.abs(sample(a + (j + 0.5) * tread) - (summitY + top + 0.026 - rise * j)) < 0.0001)
      const q = hamalir.world(0, (a + b) / 2)
      assert.ok(net.solid(q.x, q.z, ground(q.x, q.z)))
    }
  }
})
test('The memorial floor steps down to the flower ring. The west gap stays open.', () => {
  const p = memory.world(-3.43, 0)
  assert.ok(Math.abs(clear([memory.world(-38, 0), p], 'flame') + 1.503) < 1e-6)
  for (const pt of [
    memory.origin,
    spire,
    memory.world(11 * Math.cos(Math.PI / 12), 11 * Math.sin(Math.PI / 12)),
  ]) {
    assert.ok(net.solid(pt.x, pt.z, ground(pt.x, pt.z)))
  }
  assert.ok(Math.abs(distance(spire, memory.origin) - 49.88) < 0.01)
})
test('Hrazdan west tunnel leads to a real penalty spot facing the south goal', () => {
  const q = westTour.find((q) => q.name === 'Hrazdan penalty')
  clear([bowl.world(0, 115), bowl.origin, q], 'tunnel')
  const side = bowl.world(7, 61)
  assert.ok(net.solid(side.x, side.z, 0))
  assert.ok(distance(q, bowl.world(mark, 0)) < 1)
  const ball = shot(q.yaw - bowl.angle - Math.PI / 2, q.pitch)
  assert.equal(playShot(ball, 1.2), 'Goal')
})
test('Dalma parking leaves the mapped aisles and portico walk clear', () => {
  const points = parking.map(([x, z]) => dalma.world(x, z))
  assert.equal(points.length, 15)
  for (const [i, p] of points.entries()) {
    const road = net.nearest(p.x, p.z)
    assert.ok(road.d - road.edge.street.w / 2 > 2.72)
    assert.ok(!net.solid(p.x, p.z, 0) && !net.contact(p.x, p.z, 2.35, 0))
    for (const q of points.slice(i + 1)) assert.ok(distance(p, q) > 2.74)
  }
})
test('Kievyan Bridge has two upper carriageways over three independent lower routes', () => {
  const upper = new Set(),
    lower = new Set()
  for (const e of net.edges) {
    if (Math.abs(e.a.x - kievyan.origin.x) > 205 || Math.abs(e.a.z - kievyan.origin.z) > 208) continue
    const n = Math.ceil(e.length / 0.33)
    let y
    for (let j = 0; j <= n; j++) {
      const x = e.a.x + (e.dx * j) / n,
        z = e.a.z + (e.dz * j) / n
      const h = ground(x, z, roadLevel(e.street))
      if (y != null && onKievyan(x, z, 4)) assert.ok(Math.abs(h - y) < 0.54, e.street.en)
      y = h
      if (!onKievyan(x, z, -1)) continue
      const nearest = net.nearest(x, z, false, h)
      assert.equal(roadLevel(nearest.edge.street), roadLevel(e.street))
      assert.equal(ground(x, z, h), h)
      if (e.street.en === 'Kievyan bridge') {
        assert.equal(h, deckY)
        upper.add(e)
      } else {
        assert.ok(h < deckY - 29)
        lower.add(e.street.en)
      }
    }
  }
  assert.equal(upper.size, 2)
  assert.deepEqual([...lower].sort(), ['', 'Hrazdan Riverbank Road', 'Nikita Simonyan Street'])
  const rail = kievyan.world(3, 12.82)
  assert.ok(net.solid(rail.x, rail.z, deckY))
  assert.ok(!net.solid(rail.x, rail.z, -33))
})
test('Leaving the Hamalir service court takes the real Kievyan turnaround and reaches the highway', () => {
  const path = net.route(westTour[0], westTour[10])
  assert.ok(path.length > 10)
  const roads = path.slice(1, -1).map((p, i) => p.links.find((v) => v.to === path[i + 2])?.edge.street.en)
  for (const name of [
    'Kievyan bridge',
    'Kievyan Street',
    'Kirk Kerkorian Street',
    'Monte Melkonian Avenue',
    'Tsitsernakaberd Highway',
  ])
    assert.ok(roads.includes(name), name)
})
