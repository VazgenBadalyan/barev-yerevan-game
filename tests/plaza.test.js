import { checkStreetWalls } from './checkStreetWalls.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, shahumyan, cathedral } from '../src/streets.js'
import { plazaVisits, plazaSigns } from '../src/plazaPlan.js'
import { plazaWall } from '../src/plazaWalls.js'
import { prospectKey } from '../src/prospectPlan.js'
import { ground } from '../src/terrain.js'
import elevations from '../src/plazaElevations.json' with { type: 'json' }

const net = makeNetwork(data)
const plots = net.blocks.filter((b) => b.profile?.plaza)
test('Plaza plans bind to exact rings, align gates and keep all source levels except the documented elevation', () => {
  const csv = readFileSync(new URL('../previews/Kentron/Plaza.csv', import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
  const rows = new Map(csv.map((r) => r.split(',')).map((r) => [r.slice(2, 5).join(','), r]))
  assert.equal(rows.size, 206)
  assert.equal(plots.length, rows.size)
  for (const [grade, count] of Object.entries({ front: 11, partial: 23, aerial: 33, inferred: 139 })) {
    assert.equal([...rows.values()].filter((r) => r[13] === grade).length, count)
  }
  assert.equal(
    plots.reduce((n, b) => n + b.pts.length, 0),
    1335,
  )
  assert.equal(plots.filter((b) => b.profile.floors).length, 137)
  assert.equal(
    plots.reduce((n, b) => n + (b.profile.entrances?.length || 0), 0),
    60,
  )
  const source = new Map(data.blocks.map(([id, h, c]) => [prospectKey(id, c), h]))
  for (const { id, h, profile: p, pts, fact } of plots) {
    const key = prospectKey(id, [Math.round((pts[0].x + 6000) * 10), Math.round((pts[0].z - 3000) * 10)])
    const q = p.plaza,
      record = rows.get(key)
    assert.ok(record && rows.delete(key), key)
    assert.equal(q.sides.length, pts.length)
    assert.equal(q.front, elevations[key][0])
    assert.equal(record[9], q.sides[q.front])
    assert.ok(q.sides[q.front].match(/[^-]/))
    assert.ok(q.sides.every((s) => /^[wplcbtgsvma-]*$/.test(s)))
    assert.ok(q.floors > 0 && h / q.floors >= 2.5, key)
    if (id === 31621510) {
      assert.equal(p.floors, 9)
      assert.equal(q.floors, 4)
      assert.equal(h, 18.1)
      assert.equal(record[13], 'front')
      continue
    }
    // The table was measured from the air. A fact from a photo (src/houseFacts) knows better.
    if (p.floors) assert.equal(fact?.floors ?? q.floors, p.floors)
    if (p.measured || p.floors) assert.equal(h, fact?.height ?? source.get(key), key)
    assert.equal(h, fact?.height ?? +record[12], key)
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
test('Shahumyan, hotel and office faces produce finite geometry and valid shop signs', () => {
  const { panels, boxes } = checkStreetWalls(plots, plazaWall, 'plaza', plazaSigns)
  assert.ok(panels > 10000 && boxes > 1000)
})
test('Travel stops and info cards are aligned with each facade', () => {
  assert.equal(plazaVisits.length, 12)
  for (const q of plazaVisits) {
    const matches = [...shahumyan, ...cathedral].filter((s) => s.name === q.name)
    assert.equal(matches.length, 1, q.name)
    const [stop] = matches
    assert.equal(stop.id, q.id)
    const view = stop.walk[0],
      dx = q.x - q.u,
      dz = q.z - q.v
    assert.equal(view.yaw, Math.atan2(dx, -dz))
    const eye = ground(view.x, view.z) + 1.76
    const dy = ground(q.x - 6000, q.z + 3000) + q.height - eye
    const dist = Math.hypot(dx, dy, dz)
    const d = net.rayDistance({ ...view, y: eye }, { x: dx / dist, y: dy / dist, z: dz / dist }, dist)
    assert.ok(d >= dist - 1.7, q.name)
  }
})
