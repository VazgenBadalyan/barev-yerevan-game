import { vegetation } from '../src/vegetation.js'
import trees from '../src/isakovTrees.json' with { type: 'json' }
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ShapeUtils, Vector2 } from 'three'
import { checkStreetWalls } from './checkStreetWalls.js'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, pins, east, south } from '../src/streets.js'
import { prospectKey } from '../src/prospectPlan.js'
import { ground } from '../src/terrain.js'
import { terraceRoofs } from '../src/terraceRoofs.js'
import { sheetRoof } from '../src/noragyugh.js'
import { roofKind } from '../src/tinRoof.js'
import { southwestWall } from '../src/southwestWalls.js'
import { southwestSigns, southwestStops } from '../src/southwestPlan.js'
import { hasSouthwest } from '../tools/surveys/southwestPlan.js'

const net = makeNetwork(data)
const plots = net.blocks.filter((b) => b.profile?.southwest)
test('Southern Kentron records bind by map ID and first corner, including every wing', () => {
  const rows = readFileSync(new URL('../previews/Kentron/Southwest.csv', import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.split(',', 17))
  const index = new Map(rows.map((row) => [row.slice(1, 4).join(','), row]))
  assert.equal(index.size, 1903)
  assert.equal(data.blocks.filter(([id, , c]) => hasSouthwest(id, c)).length, 1903)
  assert.equal(plots.length, 1903)
  assert.equal(plots.filter((b) => b.profile.floors).length, 219)
  for (const { id, pts, h, profile: p } of plots) {
    const q = p.southwest
    const key = prospectKey(id, [Math.round((pts[0].x - east) * 10), Math.round((pts[0].z - south) * 10)])
    const row = index.get(key)
    assert.ok(row, key)
    assert.equal(q.sides.length, pts.length)
    assert.equal(q.kind, row[10])
    assert.equal(q.floors, +row[14])
    assert.ok(Math.abs(h - Number(row[15])) < 0.01, key)
    if (p.floors) assert.equal(q.floors, p.floors)
    assert.ok(q.front >= 0 && q.front < pts.length)
    index.delete(key)
  }
  assert.equal(index.size, 0)
})
test('Southern Kentron walls, gates and signs have valid sizes', () => {
  const { panels, boxes } = checkStreetWalls(plots, southwestWall, 'southwest', southwestSigns)
  assert.ok(panels > 10000 && boxes > 3000)
})
test('Street and yard thresholds sit on the selected unobstructed segment', () => {
  for (const { id, pts, profile: p } of plots) {
    const q = p.southwest,
      side = q.sides[q.front],
      g = p.gate
    if (p.pin) continue
    assert.ok(g, String(id))
    assert.ok(side.includes('g'))
    const a = pts[q.front],
      b = pts[(q.front + 1) % pts.length]
    const ratio = (side.indexOf('g') + 0.5) / side.length,
      t = p.sign === 1 ? ratio : 1 - ratio
    assert.ok(Math.hypot(g.x - a.x - (b.x - a.x) * t, g.z - a.z - (b.z - a.z) * t) < 0.001)
    const x = g.x + g.nx * 1.09,
      z = g.z + g.nz * 1.09
    assert.ok(!net.contact(x, z, 0.44, ground(x, z)), id.toString())
  }
})
test('Terraced, hipped, gabled and lean-to roofs cover each building once, including recessed corners', () => {
  const counts = {}
  for (const b of plots) {
    const q = b.profile.southwest,
      shape = b.pts.map((p) => new Vector2(p.x, p.z))
    counts[q.shape] = (counts[q.shape] || 0) + 1
    if (q.shape === 'flat') continue
    let area = 0
    const roof = q.row ? terraceRoofs : sheetRoof
    roof(b, q, b.h, ShapeUtils.triangulateShape(shape, []), {
      quad(points, kind, color, uv) {
        assert.ok(points.flat().every(Number.isFinite))
        if (!uv) return
        if (q.row) assert.ok(q.row.tones.includes(color))
        else assert.equal(color, q.roof)
        assert.equal(kind, roofKind(color))
        assert.ok(uv.flat().every(Number.isFinite))
        assert.ok(points.every(([, y]) => y > b.h && y < b.h + 2.62))
        area += Math.abs(ShapeUtils.area(points.map(([x, , z]) => new Vector2(x, z))))
      },
    })
    assert.ok(Math.abs(area - Math.abs(ShapeUtils.area(shape))) < 1e-4, String(b.id))
  }
  assert.equal(
    Object.values(counts).reduce((a, b) => a + b),
    1903,
  )
})

test('Southern landmarks have reachable pavement views', () => {
  for (const q of southwestStops) {
    const b = plots.find((b) => b.id === q.id)
    assert.ok(b, q.name)
    const p = q.walk[0],
      curb = net.nearest(p.x, p.z, true),
      road = net.nearest(p.x, p.z)
    assert.ok(net.route(pins[2], curb).length, q.name)
    assert.ok(road.d - road.edge.street.w / 2 > 0.7, q.name)
    const n = Math.ceil(Math.hypot(p.x - curb.x, p.z - curb.z) * 10)
    let h = ground(curb.x, curb.z)
    for (let i = 0; i <= n; i++) {
      const x = curb.x + ((p.x - curb.x) * i) / n,
        z = curb.z + ((p.z - curb.z) * i) / n,
        y = ground(x, z, h)
      assert.ok(!net.contact(x, z, 0.56, y) && Math.abs(y - h) < 0.31, q.name)
      h = y
    }
  }
})

test('Terraced streets keep their footprint and the roof seams line up on both faces', () => {
  const rows = plots.filter((b) => b.profile.southwest.row)
  assert.equal(rows.length, 23)
  for (const b of rows) {
    const q = b.profile.southwest
    const { at, span, faces, tones } = q.row
    assert.ok(span > 4 && span < 21, b.id + ' ' + span)
    assert.ok(tones.length >= 3 && new Set(tones).size > 1)
    assert.equal(at.length, b.pts.length)
    assert.equal(faces.length, b.pts.length)
    for (const [i, [u, d]] of faces.entries()) {
      assert.ok(Math.abs(u - 0.5 * d * b.profile.sign - at[i]) < 1e-6)
      assert.ok(Math.abs(u + 0.5 * d * b.profile.sign - at[(i + 1) % at.length]) < 1e-6)
    }
  }
})

test('The Isakov hillside uses vegetated sites outside traffic and gate clearances', () => {
  assert.ok(trees.length > 40)
  const gates = plots.filter((b) => b.profile.gate).map((b) => b.profile.gate)
  for (const [u, v, h] of trees) {
    const x = u + east,
      z = v + south
    const edge = net.nearest(x, z)
    assert.ok(vegetation(u, v) >= 0.325 && h < 13)
    assert.ok(edge.d - edge.edge.street.w / 2 >= 2.8)
    assert.ok(!net.contact(x, z, 3, ground(x, z)))
    assert.ok(gates.every((g) => Math.hypot(g.x - x, g.z - z) >= 5.3))
  }
})
