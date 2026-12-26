import { checkStreetWalls } from './checkStreetWalls.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, tigran, khorenatsi } from '../src/streets.js'
import { avenueVisits, avenueSigns, prospectKey } from '../src/prospectPlan.js'
import { avenueWall } from '../src/prospectWalls.js'
import { firdus, yardEdges, yardParking, firdusDetail } from '../src/firdusCourt.js'
import { ground } from '../src/terrain.js'
import designs from '../src/prospectPlans.json' with { type: 'json' }
const net = makeNetwork(data)
const plots = net.blocks.filter((b) => b.profile?.prospect)
test('Plans for the two southern roads match each footprint and retain mapped heights and doors', () => {
  const catalogue = readFileSync(new URL('../previews/Kentron/Southern-avenues.csv', import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
  const keys = new Set(catalogue.map((row) => row.split(',').slice(2, 5).join(',')))
  assert.equal(plots.length, 486)
  assert.equal(catalogue.length, plots.length)
  assert.equal(catalogue.filter((row) => row.includes('map_action=pano')).length, 69)
  assert.equal(catalogue.filter((row) => row.includes('visityerevan.am')).length, 6)
  assert.equal(plots.filter((b) => b.profile.floors).length, 167)
  assert.equal(
    plots.reduce((n, b) => n + (b.profile.entrances?.length || 0), 0),
    138,
  )
  assert.equal(
    plots.reduce((n, b) => n + b.pts.length, 0),
    2667,
  )
  const source = new Map(data.blocks.map(([id, h, c]) => [prospectKey(id, c), h]))
  for (const { id, h, profile: p, pts, fact } of plots) {
    const key = prospectKey(id, [Math.round((pts[0].x + 6000) * 10), Math.round((pts[0].z - 3000) * 10)])
    assert.ok(keys.delete(key), key)
    const q = p.prospect
    assert.equal(q.sides.length, pts.length)
    assert.equal(q.front, designs[key][4])
    assert.ok(q.sides.every((s) => /^[wpltegbav-]*$/.test(s)))
    assert.ok(q.floors > 0 && q.front >= 0 && q.front < pts.length)
    // The table was measured from the air. A fact from a photo (src/houseFacts) knows better.
    if (p.floors) assert.equal(fact?.floors ?? q.floors, p.floors)
    if (p.measured) assert.equal(h, fact?.height ?? source.get(key))
  }
  assert.equal(keys.size, 0)
})
test('Six archways allow a car along their entire length', () => {
  const passages = plots.filter((b) => b.profile.prospect.arch)
  assert.equal(passages.length, 6)
  for (const b of passages) {
    const {
      depth,
      arch: { x, z, angle },
    } = b.profile.prospect
    for (let t = -2; t < depth + 0.5; t += 0.11) {
      const u = x + t * Math.sin(angle),
        v = z - t * Math.cos(angle),
        h = ground(u, v)
      assert.ok(!net.solid(u, v, h) && !net.contact(u, v, 1.2, h), b.id + ' at ' + t)
    }
  }
})
test('New Travel stops point to the corresponding face on the correct side of the road', () => {
  assert.equal(avenueVisits.length, 10)
  for (const q of avenueVisits) {
    const stop = [...tigran, ...khorenatsi].find((r) => r.name === q.name)
    assert.equal(stop.id, q.id)
    assert.ok(plots.some((b) => b.id === q.id))
    const p = stop.walk[0]
    assert.equal(p.yaw, Math.atan2(q.x - q.u, q.v - q.z))
    const dx = q.anchor.x - p.x,
      dz = q.anchor.z - p.z,
      dy = q.height - 1.76
    const dist = Math.hypot(dx, dz, dy)
    assert.ok(dist < 40 && Math.abs(Math.sin(p.yaw) * dz + Math.cos(p.yaw) * dx) < 5, q.name)
    const visible = net.rayDistance({ ...p, y: 1.76 }, { x: dx / dist, y: dy / dist, z: dz / dist }, dist)
    assert.ok(visible >= dist - 1.7, q.name)
    assert.ok(q.caption.length > 60)
  }
})
test('Facade batches stay finite on the measured slope, with valid atlas lookups and trims', () => {
  const { panels, boxes } = checkStreetWalls(plots, avenueWall, 'prospect', avenueSigns)
  assert.ok(panels > 10000 && boxes > 3000)
})
test('Yard objects stay off mapped lanes and the two archways share a driveable backyard', () => {
  const items = [],
    green = [],
    poles = []
  firdusDetail(items, green, poles, () => true)
  assert.ok(items.length > 0 && items.every((row) => row.every(Number.isFinite)))
  for (const { x, z, w, d, angle } of yardEdges) {
    const pos = firdus.world(x, z)
    assert.ok(net.solid(pos.x, pos.z, 0))
    for (const j of [-1, 0, 1])
      for (const k of [-1, 1]) {
        const p = firdus.world(
          x + j * w * Math.cos(angle) - k * d * Math.sin(angle),
          z + j * w * Math.sin(angle) + k * d * Math.cos(angle),
        )
        const closest = net.nearest(p.x, p.z)
        assert.ok(closest.d > closest.edge.street.w / 2)
      }
  }
  for (const [x, z, , a] of yardParking) {
    const p = firdus.world(x, z),
      near = net.nearest(p.x, p.z)
    assert.ok(near.d > near.edge.street.w / 2 + 1.12)
    for (const du of [-1.39, 0, 1.39]) {
      const u = p.x + du * Math.sin(a),
        v = p.z + du * Math.cos(a)
      assert.ok(!net.solid(u, v, 0) && !net.contact(u, v, 1.1, 0))
    }
  }
  const route = [
    [-68.85, 0.9],
    [-31, 2.6],
    [-28, 12],
    [-28, 32],
    [-34, 41],
    [-72.5, 41.24],
  ]
  for (let j = 1; j < route.length; j++) {
    const [x, z] = route[j - 1],
      [u, v] = route[j]
    for (let t = 0; t <= 1; t += 0.01) {
      const a = x + (u - x) * t,
        b = z + (v - z) * t,
        p = firdus.world(a, b)
      assert.ok(!net.solid(p.x, p.z, 0) && !net.contact(p.x, p.z, 1.32, 0), [a, b].join())
      assert.ok(yardParking.every(([X, Z]) => Math.hypot(X - a, Z - b) > 3.8))
      assert.ok(
        green.every(([X, Z]) => Math.hypot(X - p.x, Z - p.z) > 1.42),
        [a, b].join(),
      )
    }
  }
})
