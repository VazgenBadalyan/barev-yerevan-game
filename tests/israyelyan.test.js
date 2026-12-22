import { pool, courtParking, gorgeTrees } from '../src/dzorapiCourt.js'
import { ground, tyreSurface } from '../src/terrain.js'
import { addressGuide } from '../src/addressGuide.js'
import { israyelyan } from '../src/israyelyan.js'
import { civicIds } from '../src/civicPlan.js'
import { elevation } from '../src/elevation.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeNetwork, east, south } from '../src/streets.js'

const streets = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('Israyelyan and Dzorapi fronts have finite surfaces and follow local grades', () => {
  const ids = new Set()
  const counts = new Map()
  for (const b of streets.blocks)
    for (const [k, p] of b.pts.entries()) {
      const draw = israyelyan(b, k)
      if (!draw) continue
      assert.ok(!civicIds.has(b.id), 'Civic renderer would hide wall ' + b.id)
      ids.add(b.id)
      const d = b.pts[(k + 1) % b.pts.length]
      const w = Math.hypot(p.x - d.x, p.z - d.z)
      const base = Math.max(...b.pts.map((a) => elevation(a.x, a.z)))
      const grade = (x) =>
        elevation((p.x + d.x) / 2 + (x * (d.x - p.x)) / w, (p.z + d.z) / 2 + (x * (d.z - p.z)) / w) - base
      const wall = {
        panel(x, lo, hi, z, width, color, kind) {
          counts.set(b.id, (counts.get(b.id) || 0) + 1)
          assert.ok(
            hi > lo && width > 0 && [x, lo, hi, z, width, color, kind].every(Number.isFinite),
            [b.id, k, x, lo, hi, z, width].join(','),
          )
        },
        quad(points, kind, color) {
          counts.set(b.id, (counts.get(b.id) || 0) + 1)
          assert.ok([...points.flat(), kind, color].every(Number.isFinite))
        },
      }
      draw(b, k, wall, w, b.h, grade, () => false)
      draw(b, k, wall, w, b.h, grade, () => true)
    }
  for (const [id, quads] of counts) assert.ok(quads < 20000, id + ' has ' + quads / 2 + ' quads')
  assert.deepEqual(
    ids,
    new Set([
      218635810, 218635815, 1009503964, 474442408, 119497690, 1006196974, 563571177, 563571178, 424279797,
      424279799,
    ]),
  )
})

test('Israyelyan keeps the source floor counts and four access points at both residential addresses', () => {
  for (const [id, mapped, floors, height] of [
    [218635810, 9, 12, 39.73],
    [218635815, 5, 4, 16.2],
  ]) {
    const { profile: p, h } = streets.blocks.find((b) => b.id === id)
    assert.deepEqual([p.mappedStoreys, p.floors, p.core.floors, h], [mapped, floors, floors, height])
    assert.equal(p.entrances.length, 4)
  }
})

test('The Nor Dzoraberd forecourt keeps its parking and basin off the road', () => {
  for (const [x, z, r] of [
    ...courtParking.map(([x, z]) => [east + x, south + z, 2.68]),
    ...gorgeTrees.map(([x, z]) => [east + x, south + z, 1]),
    [pool.x, pool.z, pool.r + 0.57],
  ]) {
    const y = elevation(x, z),
      road = streets.nearest(x, z, false, y)
    assert.ok(road.d - road.edge.street.w / 2 > r, [x, z, 'road'].join(','))
    assert.ok(!streets.contact(x, z, r, y) && !streets.solid(x, z, y), [x, z, 'building'].join(','))
  }
  const { x, z, r } = pool
  for (const [distance, y] of [
    [0, 0.446],
    [r - 0.17, 0.574],
    [r + 0.09, 0],
  ]) {
    const tyre = {}
    tyreSurface(x + distance, z, tyre, 0)
    assert.equal(ground(x + distance, z), y)
    assert.ok(Math.abs(tyre.floor - y - 0.008) < 0.001)
  }
})

test('The works at No. 41 are labelled as an estimate on the street', () => {
  const guide = addressGuide(streets.blocks)
  const cards = []
  guide.nearby(east - 1181.2, south + 688.3, (q) => {
    if (q.id === 474442408) cards.push(q)
  })
  assert.equal(cards.length, 1)
  assert.ok(cards[0].named)
  assert.match(cards[0].story, /construction stage shown here is an estimate/)
  assert.doesNotMatch(cards[0].story, /5 floors|Mapped entrance/)
})
