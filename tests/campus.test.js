import { checkStreetWalls } from './checkStreetWalls.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, moskovyan } from '../src/streets.js'
import { campusVisits, campusSigns, officeCars } from '../src/campusPlan.js'
import { prospectKey } from '../src/prospectPlan.js'
import { campusWall } from '../src/campusWalls.js'
import { ground } from '../src/terrain.js'
import designs from '../src/campusProfiles.json' with { type: 'json' }
const net = makeNetwork(data)
const plots = net.blocks.filter((b) => b.profile?.campus)
test('Plans for the medical campus streets match each footprint and retain mapped heights and doors', () => {
  const catalogue = readFileSync(new URL('../previews/Kentron/Koryun-Heratsi.csv', import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
  const keys = new Set(catalogue.map((row) => row.split(',').slice(2, 5).join(',')))
  assert.equal(plots.length, 64)
  assert.equal(catalogue.length, plots.length)
  assert.equal(catalogue.filter((row) => row.includes('map_action=pano')).length, 40)
  assert.equal(catalogue.filter((row) => row.includes('visityerevan.am')).length, 1)
  assert.equal(plots.filter((b) => b.profile.floors).length, 47)
  assert.equal(
    plots.reduce((n, b) => n + (b.profile.entrances?.length || 0), 0),
    17,
  )
  assert.equal(
    plots.reduce((n, b) => n + b.pts.length, 0),
    383,
  )
  const source = new Map(data.blocks.map(([id, h, c]) => [prospectKey(id, c), h]))
  for (const { id, h, profile: p, pts } of plots) {
    const key = prospectKey(id, [Math.round((pts[0].x + 6000) * 10), Math.round((pts[0].z - 3000) * 10)])
    assert.ok(keys.delete(key), key)
    const q = p.campus
    assert.equal(q.sides.length, pts.length)
    assert.equal(q.front, designs[key][0])
    assert.ok(q.sides.every((s) => /^[wpltegbav-]*$/.test(s)))
    assert.ok(q.floors > 0 && q.front >= 0 && q.front < pts.length)
    if (p.floors) assert.equal(q.floors, p.floors)
    if (p.measured) assert.equal(h, source.get(key))
  }
  assert.equal(keys.size, 0)
})
test('Facade batches stay finite on the measured slope, with valid atlas lookups and trims', () => {
  const { panels, boxes } = checkStreetWalls(plots, campusWall, 'campus', campusSigns)
  assert.ok(panels > 2500 && boxes > 600)
})

test('Koryun 5 joins two pieces over a driveable First Lane', () => {
  const pieces = plots.filter((b) => b.profile.campus.feature === 'gateway')
  assert.equal(pieces.length, 2)
  assert.equal(pieces.filter((b) => b.profile.campus.bridge).length, 1)
  const owner = pieces.find((b) => b.profile.campus.bridge)
  const [a, b] = owner.pts.slice(1, 3)
  const angle = Math.atan2(b.z - a.z, b.x - a.x)
  for (let d = -2; d <= 15.1; d += 0.086) {
    const x = a.x - 3.885 * Math.cos(angle) + Math.sin(angle) * d
    const z = a.z - 3.885 * Math.sin(angle) - Math.cos(angle) * d
    const h = ground(x, z)
    assert.ok(!net.solid(x, z, h) && !net.contact(x, z, 1.24, h), 'd=' + d)
  }
})
test('Office car bays leave room at the street and the buildings', () => {
  assert.equal(officeCars.length, 27)
  for (const [x, z, a] of officeCars) {
    for (const along of [-2.3, 0, 2.3])
      for (const across of [-0.98, 0.98]) {
        const u = x + along * Math.sin(a) + across * Math.cos(a),
          v = z + along * Math.cos(a) - across * Math.sin(a)
        const p = net.nearest(u, v)
        assert.ok(p.d - p.edge.street.w / 2 > 0.16 && !net.solid(u, v, ground(u, v)), [u, v].join())
      }
    for (const q of campusVisits) assert.ok(Math.hypot(x - q.u + 6000, z - q.v - 3000) > 3.1, q.name)
  }
})
test('Travel stops and info cards are aligned with each facade', () => {
  assert.equal(campusVisits.length, 9)
  for (const q of campusVisits) {
    const stop = moskovyan.find((s) => s.name === q.name)
    assert.equal(stop.id, q.id)
    const view = stop.walk[0],
      dx = q.x - q.u,
      dz = q.z - q.v
    assert.equal(view.yaw, Math.atan2(q.x - 6000 - view.x, view.z - (q.z + 3000)))
    const eye = ground(view.x, view.z) + 1.76
    const dy = ground(q.x - 6000, q.z + 3000) + q.height - eye
    const dist = Math.hypot(dx, dy, dz)
    const d = net.rayDistance({ ...view, y: eye }, { x: dx / dist, y: dy / dist, z: dz / dist }, dist)
    assert.ok(d >= dist - 1.7, q.name)
  }
})
