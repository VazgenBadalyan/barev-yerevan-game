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
import { noragyughWall } from '../src/noragyughWalls.js'
import { isakovSigns, isakovStops } from '../src/noragyughPlan.js'
import { hasNoragyugh } from '../tools/surveys/noragyughPlan.js'
import trees from '../src/noragyughTrees.json' with { type: 'json' }
import extra from '../src/noragyughInfill.json' with { type: 'json' }

const net = makeNetwork(data)
const plots = net.blocks.filter((b) => b.profile?.noragyugh)

test('Noragyugh survey binds a separate row to every ring, including unnumbered outbuildings', () => {
  const rows = readFileSync(new URL('../previews/Kentron/Noragyugh.csv', import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.split(',', 17))
  const index = new Map(rows.map((r) => [r.slice(1, 4).join(','), r]))
  const source = new Map(data.blocks.map(([id, h, c]) => [prospectKey(id, c), h]))
  assert.equal(rows.length, 748)
  assert.equal(index.size, rows.length)
  assert.equal(rows.filter((r) => r[0] === 'OSM').length, 727)
  assert.equal(data.blocks.filter(([id, , c]) => hasNoragyugh(id, c)).length, 727)
  assert.equal(plots.filter((b) => b.profile.en === 'Noragyugh Street').length, 572)
  assert.equal(plots.filter((b) => b.profile.floors).length, 6)
  assert.equal(
    plots.reduce((n, b) => n + b.pts.length, 0),
    3714,
  )
  for (const { id, pts, h, profile: p } of plots) {
    const key = prospectKey(id, [Math.round((pts[0].x - east) * 10), Math.round((pts[0].z - south) * 10)])
    const r = index.get(key),
      q = p.noragyugh
    assert.ok(r && index.delete(key), key)
    assert.equal(h, +r[15], key)
    if (p.floors) assert.equal(q.floors, p.floors)
    if (p.floors || p.measured) assert.equal(h, source.get(key))
    assert.equal(q.sides.length, pts.length)
    assert.equal(q.front, +r[11])
    assert.equal(q.sides[q.front], r[12])
    assert.ok(q.sides.every((b) => /^[gawvrbs-]*$/.test(b)))
    assert.equal(Boolean(p.gate), !!r[16])
    if (!source.has(key)) {
      assert.ok(!p.number && extra.some((row) => row[0] === id))
      const x = pts.reduce((n, p) => n + p.x, 0) / pts.length,
        z = pts.reduce((n, p) => n + p.z, 0) / pts.length
      assert.ok(net.solid(x, z, ground(x, z)), key)
    }
  }
  assert.equal(index.size, 0)
})
test('Street gates and yard gates open into clear ground, with planting away from either threshold', () => {
  assert.equal(plots.filter((b) => b.profile.gate).length, 737)
  for (const { id, pts, profile: p } of plots) {
    const q = p.noragyugh,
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
    for (const [u, v] of trees) {
      const dx = u + east - g.x,
        dz = v + south - g.z
      const s = Math.max(0, Math.min(3.44, g.nx * dx + g.nz * dz))
      assert.ok(Math.hypot(dx - s * g.nx, dz - s * g.nz) > 1.34, id.toString())
    }
  }
})
test('Hipped, gabled and lean-to roofs cover each building once, including recessed corners', () => {
  const counts = {}
  for (const b of plots) {
    const q = b.profile.noragyugh,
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
  assert.deepEqual(counts, { flat: 5, hip: 231, gable: 364, lean: 148 })
})
test('Noragyugh windows, arbours and Isakov shop signs use valid dimensions, pigments and rotations', () => {
  const { panels, boxes } = checkStreetWalls(
    plots,
    (q, p, k, f, add, ...args) => {
      noragyughWall(
        q,
        p,
        k,
        f,
        (x, y, z, w, h, d, col, roll = 0) => {
          assert.ok(Number.isInteger(col) && col >= 0 && col <= 0xffffff)
          assert.ok(Math.abs(roll) <= Math.PI)
          add(x, y, z, w, h, d, col, roll)
        },
        ...args,
      )
    },
    'noragyugh',
    isakovSigns,
  )
  assert.ok(panels > 10000 && boxes > 10000)
})
test('Travel points and food counters aim at the marked wall on Isakov', () => {
  assert.equal(isakovStops.length, 4)
  for (const { id, card, entrance, walk } of isakovStops) {
    const { pts, profile: p } = plots.find((b) => b.id === id),
      k = p.noragyugh.front
    const a = pts[k],
      b = pts[(k + 1) % pts.length],
      dx = b.x - a.x,
      dz = b.z - a.z,
      w = Math.hypot(dx, dz)
    const offset = ((card.z - a.z) * dx - (card.x - a.x) * dz) / w
    assert.ok(Math.abs(offset - 0.36) < 0.001)
    const t = ((card.x - a.x) * dx + (card.z - a.z) * dz) / w ** 2
    assert.ok(t > 0 && t < 1)
    for (const view of [walk[0], entrance].filter(Boolean)) {
      const d = Math.hypot(view.x - card.x, view.z - card.z)
      assert.ok(((card.x - view.x) * Math.sin(view.yaw) - (card.z - view.z) * Math.cos(view.yaw)) / d > 0.999)
    }
  }
})
