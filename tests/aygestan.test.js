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
import { aygestanWall } from '../src/aygestanWalls.js'
import { gardenSigns, gardenStops } from '../src/aygestanPlan.js'
import { hasAygestan } from '../tools/surveys/aygestanPlan.js'
import { eastGardens } from '../src/norkPlan.js'
import trees from '../src/aygestanTrees.json' with { type: 'json' }
const net = makeNetwork(data)
const plots = net.blocks.filter((b) => b.profile?.aygestan)

test('Aygestan survey binds a separate row to every ring, including unnumbered outbuildings', () => {
  const rows = readFileSync(new URL('../previews/Kentron/Aygestan.csv', import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.split(',', 17))
  const index = new Map(rows.map((r) => [r.slice(1, 4).join(','), r]))
  const source = new Map(data.blocks.map(([id, h, c]) => [prospectKey(id, c), h]))
  assert.equal(rows.length, 464)
  assert.equal(index.size, rows.length)
  assert.equal(rows.filter((r) => r[0] === 'OSM').length, 464)
  assert.equal(data.blocks.filter(([id, , c]) => hasAygestan(id, c)).length, 464)
  assert.equal(plots.filter((b) => b.profile.en === 'Gevorg Jahukyan Street').length, 162)
  assert.equal(plots.filter((b) => b.profile.floors).length, 38)
  assert.equal(
    plots.reduce((n, b) => n + b.pts.length, 0),
    2448,
  )
  for (const { id, pts, h, profile: p } of plots) {
    const key = prospectKey(id, [Math.round((pts[0].x - east) * 10), Math.round((pts[0].z - south) * 10)])
    const r = index.get(key),
      q = p.aygestan
    assert.ok(r && index.delete(key), key)
    assert.equal(h, +r[15], key)
    if (p.floors) assert.equal(q.floors, p.floors)
    if (p.floors || p.measured) assert.equal(h, source.get(key))
    assert.equal(q.sides.length, pts.length)
    assert.equal(q.front, +r[11])
    assert.equal(q.sides[q.front], r[12])
    assert.ok(q.sides.every((b) => /^[gawvrbs-]*$/.test(b)))
    assert.equal(Boolean(p.gate), ['street', 'yard'].includes(r[16]), key)
    if (r[16] === 'mapped') assert.ok(p.entrances?.length)
    assert.ok(source.has(key))
  }
  assert.equal(index.size, 0)
})
test('Street gates and yard gates open into clear ground, with planting away from either threshold', () => {
  assert.equal(plots.filter((b) => b.profile.gate).length, 462)
  for (const { id, pts, profile: p } of plots) {
    const q = p.aygestan,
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
    const q = b.profile.aygestan,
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
  assert.deepEqual(counts, { flat: 33, hip: 149, gable: 186, lean: 96 })
})
test('Aygestan windows, arbours and school and restaurant signs use valid dimensions, pigments and rotations', () => {
  const { panels, boxes } = checkStreetWalls(
    plots,
    (q, p, k, f, add, ...args) => {
      aygestanWall(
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
    'aygestan',
    gardenSigns,
  )
  assert.ok(panels > 10000 && boxes > 10000)
})

test('All eight cards point at their own walls and the Lanj counter can be reached on foot', () => {
  assert.equal(gardenStops.length, 8)
  assert.equal(new Set(gardenStops.map((s) => s.id)).size, 8)
  for (const { id, x, z, name, card, entrance, yaw } of gardenStops) {
    const { pts, profile: p } = plots.find((plot) => plot.id === id)
    const offsets = pts.map((a, i) => {
      const b = pts[(i + 1) % pts.length],
        dx = b.x - a.x,
        dz = b.z - a.z
      const t = Math.max(0, Math.min(1, ((card.x - a.x) * dx + (card.z - a.z) * dz) / (dx * dx + dz * dz)))
      return Math.hypot(card.x - a.x - t * dx, card.z - a.z - t * dz)
    })
    assert.ok(Math.min(...offsets) < 0.9, name)
    assert.ok(Math.abs(Math.atan2(card.x - x, z - card.z) - yaw) < 0.001, name)
    if (!entrance) continue
    assert.equal(name, 'Lanj')
    assert.ok(Math.hypot(entrance.x - p.gate.x, entrance.z - p.gate.z) < 2.1)
    for (let j = 0; j <= 100; j++) {
      const u = x + ((entrance.x - x) * j) / 100,
        v = z + ((entrance.z - z) * j) / 100
      assert.ok(!net.contact(u, v, 0.61, ground(u, v)), name)
    }
  }
  const pair = plots.filter((b) => b.profile.number === '213/9').map((b) => b.profile.aygestan.kind)
  assert.deepEqual(pair.sort(), ['lanj', 'terrace'])
})
test('The end wall at No. 65 stays blind, with a separate rhythm on the long face and tower', () => {
  function detail(id, k) {
    const { pts, h, profile: p } = plots.find((plot) => plot.id === id)
    const a = pts[k],
      b = pts[(k + 1) % pts.length],
      patches = [],
      boxes = []
    const f = {
      width: Math.hypot(a.x - b.x, a.z - b.z),
      panel(...args) {
        patches.push(args[6])
      },
      quad(_, kind) {
        patches.push(kind)
      },
    }
    aygestanWall(
      p.aygestan,
      p,
      k,
      f,
      (...args) => boxes.push(args),
      () => {},
      h,
      0,
      () => 0,
      () => false,
    )
    return { patches, boxes, windows: patches.filter((k) => k >= 6 && k < 12).length }
  }
  const east = detail(32848392, 1)
  assert.equal(east.windows, 0)
  assert.ok(east.patches.includes(27))
  assert.ok(detail(32848392, 0).windows >= 55)
  assert.ok(detail(32848393, 11).windows >= 60)
  assert.ok(detail(462357131, 7).patches.filter((q) => q === 28.2).length >= 23)
  assert.ok(detail(475309250, 2).boxes.filter((a) => a[3] < 0.04 && a[4] > 0.8).length >= 36)
})

test('The original Aygestan XI 3/9 stop stays clear of the new planting', () => {
  const inFront = ([x, z]) => Math.hypot(x - 1408.76, z - 609.54) < 0.13
  assert.ok(trees.some(inFront))
  assert.ok(!eastGardens.some(inFront))
  assert.ok(eastGardens.length > 360)
})
