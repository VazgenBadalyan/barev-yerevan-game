import { basinProfile } from '../src/basin.js'
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, distance } from '../src/streets.js'
import {
  cityPoint,
  plazaPoint,
  facades,
  overlook,
  basin,
  destinations,
  abovyanHeights,
} from '../src/republicPlan.js'

const map = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))

test('all nine footprint overrides still correspond to the mapped buildings and wings', () => {
  assert.equal(facades.size, 9)
  for (const [id, h] of facades) {
    const blocks = map.blocks.filter((b) => b.id === id)
    assert.ok(blocks.length, 'missing block ' + id)
    for (const block of blocks) {
      assert.equal(block.h, h)
      for (const p of block.pts) assert.ok(distance(p, cityPoint(...plazaPoint(p))) < 1e-8)
    }
  }
})

test('one closed oval connects to the five named approaches', () => {
  const square = 'Republic Square'
  const ring = map.edges.filter((e) => e.street.en === square)
  assert.ok(ring.length)
  const seen = new Set([ring[0].a]),
    streets = new Set()
  for (const vertex of seen) {
    const links = vertex.links.filter((l) => l.edge.street.en === square)
    assert.equal(links.length, 2)
    for (const link of links) seen.add(link.to)
    for (const { edge } of vertex.links)
      if (edge.street.en && edge.street.en !== square) streets.add(edge.street.en)
  }
  assert.equal(seen.size, ring.length)
  assert.deepEqual(
    streets,
    new Set([
      'Abovyan Street',
      'King Pap Street',
      'Vazgen Sargsyan Street',
      'Nalbandyan Street',
      'Tigran Mets Avenue',
    ]),
  )
})

test('promenade and shallow fountain are traversable, with a raised rim and jet island', () => {
  assert.ok(map.pool.length > 12)
  assert.ok(!map.solid(basin.x, basin.z))
  assert.ok(!map.solid(overlook.x, overlook.z))
  assert.ok(!map.contact(overlook.x, overlook.z, 3))
  const d = distance(overlook, basin)
  const dir = { x: (basin.x - overlook.x) / d, y: 0, z: (basin.z - overlook.z) / d }
  const floor = basinProfile(map.pool)
  assert.equal(floor(basin.x, basin.z), 0)
  const island = cityPoint(9.5, -118.56)
  assert.equal(floor(island.x, island.z), 0.678)
  let high = 0
  for (let i = 0; i <= d; i += 0.12) {
    const x = overlook.x + dir.x * i,
      z = overlook.z + dir.z * i
    assert.ok(!map.contact(x, z, 0.3))
    high = Math.max(high, floor(x, z) ?? 0)
  }
  assert.equal(high, 0.485)
  assert.equal(map.rayDistance({ ...overlook, y: 1.6 }, dir, d), d)
})

test('car clearance through the clock tower and post office and along all five approaches', () => {
  const approaches = [
    ['Clock', 66, -72.68, 99.3, -70.9],
    ['Postal', 74, 33, 101, 77],
    ['Abovyan', -58.1, -114, -55, -63],
    ['Nalbandyan', 53, -84, 46, -40],
    ['Tigran', 139, 17, 95, 7.2],
    ['Pap', -131, 16.8, -88, 15.4],
    ['Vazgen', 25, 99, 38, 54],
  ]
  for (const [name, x, z, tx, tz] of approaches) {
    const n = Math.ceil(4 * Math.hypot(tx - x, tz - z))
    for (let i = 0; i <= n; i++) {
      const p = cityPoint(x + ((tx - x) * i) / n, z + ((tz - z) * i) / n)
      assert.ok(
        !map.solid(p.x, p.z) && !map.contact(p.x, p.z, 1.32),
        name + ' obstructed at ' + plazaPoint(p),
      )
    }
  }
})

test('all first-block destinations open on Abovyan with a clear route from the square', () => {
  for (const [id, height] of abovyanHeights) {
    assert.ok(map.blocks.some((b) => b.id === id && b.h === height))
  }
  for (const place of destinations) {
    const road = map.nearest(place.x, place.z)
    assert.equal(road.edge.street.en, 'Abovyan Street', place.name)
    assert.ok(road.d < 0.1 && !map.contact(road.x, road.z, 1.32))
    assert.ok(map.route(overlook, place).length >= 2)
  }
})
