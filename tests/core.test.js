import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ShapeUtils, Vector2 } from 'three'
import { checkStreetWalls } from './checkStreetWalls.js'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, east, south } from '../src/streets.js'
import { prospectKey } from '../src/prospectPlan.js'
import { ground } from '../src/terrain.js'
import { sheetRoof } from '../src/noragyugh.js'
import { roofKind } from '../src/tinRoof.js'
import { coreWall } from '../src/coreWalls.js'
import { hasCore } from '../src/corePlan.js'
import { panelIndex } from '../src/panelIndex.js'
const net = makeNetwork(data)
const plots = net.blocks.filter((b) => b.profile?.core)
test('Kond and Israyelyan records bind by map ID and first corner, including every wing', () => {
  const rows = readFileSync(new URL('../previews/Kentron/Core.csv', import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.split(',', 17))
  const index = new Map(rows.map((row) => [row.slice(1, 4).join(','), row]))
  assert.equal(index.size, 1032)
  assert.equal(data.blocks.filter(([id, , c]) => hasCore(id, c)).length, 1032)
  assert.equal(plots.length, 1032)
  assert.equal(plots.filter((b) => b.profile.floors).length, 100)
  assert.equal(plots.find((b) => b.id === 571300175).profile.roofLevel.levels, 1.5)
  for (const { id, pts, h, profile: p } of plots) {
    const q = p.core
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
test('Hillside walls, joined fronts, timber gates and steel extensions have valid sizes', () => {
  const { panels, boxes } = checkStreetWalls(plots, coreWall, 'core', [])
  assert.ok(panels > 10000 && boxes > 3000)
  for (const id of [424289182, 543673143, 543673146]) {
    const parts = plots.filter((b) => b.id === id).map((b) => b.profile.core)
    assert.ok(parts.length > 1)
    assert.equal(new Set(parts.map((q) => q.wall)).size, 1)
  }
})
test('Street and yard thresholds sit on the selected unobstructed segment', () => {
  for (const { id, pts, profile: p } of plots) {
    const q = p.core,
      side = q.sides[q.front],
      g = p.gate
    if (!g) continue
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
test('Hipped, gabled and lean-to roofs cover each building once, including recessed corners', () => {
  const counts = {}
  for (const b of plots) {
    const q = b.profile.core,
      shape = b.pts.map((p) => new Vector2(p.x, p.z))
    counts[q.shape] = (counts[q.shape] || 0) + 1
    if (q.shape === 'flat') continue
    let area = 0
    sheetRoof(b, q, b.h, ShapeUtils.triangulateShape(shape, []), {
      quad(points, kind, color, uv) {
        assert.ok(points.flat().every(Number.isFinite))
        if (!uv) return
        assert.equal(color, q.roof)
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
    1032,
  )
})
test('Distant masonry keeps the wall, glass, and seam winding in one draw buffer', () => {
  const panels = { pos: [], ids: [] }
  for (const [kind, w, h] of [
    [21, 0.05, 1],
    [8, 0.1, 1],
    [21, 2, 2],
    [21, 2, 0.04],
  ]) {
    panels.pos.push(0, 0, 0, w, 0, 0, w, h, 0, 0, h, 0)
    panels.ids.push(kind, kind, kind, kind)
  }
  const indices = panelIndex(16, panels)
  assert.equal(panels.coarseCount, 12)
  assert.deepEqual(
    [...indices.slice(0, 12)],
    [...panelIndex(8)].map((i) => i + 4),
  )
  assert.deepEqual(
    [...indices].sort((a, b) => a - b),
    [...panelIndex(16)].sort((a, b) => a - b),
  )
})
