import { plotId } from '../src/plotVisit.js'
import facts from '../src/houseFacts/missing.js'
import { checkStreetWalls } from './checkStreetWalls.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, narDos, cathedral } from '../src/streets.js'
import { southVisits, southeastSigns } from '../src/southPlan.js'
import { southeastWall } from '../src/southWalls.js'
import { prospectKey } from '../src/prospectPlan.js'
import { ground } from '../src/terrain.js'
import extra from '../src/southInfill.json' with { type: 'json' }
import elevations from '../src/southElevations.json' with { type: 'json' }

// Houses whose floors nobody had written down when the table was made.
const guessed = b => Object.hasOwn(facts, b.id) || Object.hasOwn(facts, plotId(b, -6000, 3000))
const net = makeNetwork(data)
const plots = net.blocks.filter((b) => b.profile?.southeast)
test('Southeast plans bind to exact rings and preserve mapped levels, heights and entrances', () => {
  const csv = readFileSync(new URL('../previews/Kentron/Southeast.csv', import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
  const rows = new Map(csv.map((r) => r.split(',')).map((r) => [r.slice(2, 5).join(','), r]))
  assert.equal(rows.size, 753)
  assert.equal(plots.length, rows.size)
  assert.equal(csv.filter((row) => row.includes(',district,')).length, 709)
  assert.equal(csv.filter((row) => row.includes(',extension,')).length, 14)
  assert.equal(
    plots.reduce((n, b) => n + b.pts.length, 0),
    3712,
  )
  assert.equal(csv.filter((r) => r.includes('map_action=pano')).length, 53)
  assert.equal(csv.filter((r) => r.includes('!1e3')).length, 32)
  assert.equal(plots.filter((b) => b.profile.floors && !guessed(b)).length, 102)
  assert.equal(
    plots.reduce((n, b) => n + (b.profile.entrances?.length || 0), 0),
    8,
  )
  const source = new Map(data.blocks.map(([id, h, c]) => [prospectKey(id, c), h]))
  for (const { id, h, profile: p, pts, fact } of plots) {
    const key = prospectKey(id, [Math.round((pts[0].x + 6000) * 10), Math.round((pts[0].z - 3000) * 10)])
    const q = p.southeast,
      record = rows.get(key)
    assert.ok(record && rows.delete(key), key)
    assert.equal(q.sides.length, pts.length)
    assert.equal(q.front, elevations[key][0])
    assert.equal(record[9], q.sides[q.front])
    assert.ok(q.sides[q.front].match(/[^-]/))
    assert.ok(q.sides.every((s) => /^[wplcbtgsvma-]*$/.test(s)))
    if (!guessed({id,pts})) {
      assert.ok(q.floors > 0 && h / q.floors >= 2.5, key)
      if (p.floors) assert.equal(q.floors, p.floors)
      if (p.measured || p.floors) assert.equal(h, source.get(key), key)
      assert.equal(h, +record[12], key)
    }
    if (p.gate) {
      const bays = q.sides[q.front],
        i = bays.indexOf('g')
      assert.ok(i >= 0, key)
      const a = pts[q.front],
        b = pts[(q.front + 1) % pts.length]
      const u = (i + 0.5) / bays.length,
        t = p.sign === 1 ? u : 1 - u
      assert.ok(Math.hypot(p.gate.x - a.x - (b.x - a.x) * t, p.gate.z - a.z - (b.z - a.z) * t) < 0.001, key)
    }
  }
  assert.equal(rows.size, 0)
})
test('South street, yard and tower faces produce finite geometry and valid shop signs', () => {
  const { panels, boxes } = checkStreetWalls(plots, southeastWall, 'southeast', southeastSigns)
  assert.ok(panels > 10000 && boxes > 1000)
})
test('Supplementary footprints have collisions and no invented addresses', () => {
  const ids = new Set(data.blocks.map(([id]) => id))
  assert.equal(extra.length, 30)
  for (const [id] of extra) {
    assert.ok(!ids.has(id))
    const b = plots.find((b) => b.id === id)
    assert.ok(b.profile.supplement && !b.profile.number && !b.profile.door && !b.profile.en)
    const [a, d] = b.pts,
      len = Math.hypot(d.x - a.x, d.z - a.z)
    const x = (a.x + d.x) / 2 + (0.18 * (d.z - a.z)) / len,
      z = (a.z + d.z) / 2 - (0.18 * (d.x - a.x)) / len
    assert.ok(net.solid(x, z, ground(x, z)), id)
    for (const pt of b.pts) {
      const road = net.nearest(pt.x, pt.z)
      assert.ok(road.d >= road.edge.street.w / 2, id)
    }
  }
})
for (const q of southVisits)
  test(q.name + ' has one Travel stop with a clear view of the marker', () => {
    const stops = [...narDos, ...cathedral].filter((s) => s.name === q.name)
    assert.equal(stops.length, 1)
    const [stop] = stops
    assert.equal(stop.id, q.id)
    const view = stop.walk?.[0] ?? stop
    const dx = q.x - 6000 - view.x,
      dz = q.z + 3000 - view.z
    if (!q.existing) assert.equal(view.yaw, Math.atan2(dx, -dz))
    const eye = ground(view.x, view.z) + 1.76,
      dy = ground(q.x - 6000, q.z + 3000) + q.height - eye
    const dist = Math.hypot(dx, dy, dz)
    const d = net.rayDistance({ ...view, y: eye }, { x: dx / dist, y: dy / dist, z: dz / dist }, dist)
    assert.ok(d >= dist - 1.7, q.name + ' ' + [d, dist])
  })
