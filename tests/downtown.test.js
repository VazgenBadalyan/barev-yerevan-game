import { plotId } from '../src/plotVisit.js'
import facts from '../src/houseFacts/missing.js'
import avenueTrees from '../src/avenueTrees.json' with { type: 'json' }
import { vegetation } from '../src/vegetation.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ShapeUtils, Vector2 } from 'three'
import { checkStreetWalls } from './checkStreetWalls.js'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, pins, east, south } from '../src/streets.js'
import { prospectKey } from '../src/prospectPlan.js'
import { ground } from '../src/terrain.js'
import { sheetRoof } from '../src/noragyugh.js'
import { roofKind } from '../src/tinRoof.js'
import { downtownWall } from '../src/downtownWalls.js'
import { kiosk } from '../src/alphabetWallPlan.js'
import { downtownSigns, downtownStops } from '../src/downtownPlan.js'
import { hasDowntown } from '../tools/surveys/downtownPlan.js'

// Houses whose floors nobody had written down when the table was made.
const guessed = b => Object.hasOwn(facts, b.id) || Object.hasOwn(facts, plotId(b, -6000, 3000))
const net = makeNetwork(data)
const plots = net.blocks.filter((b) => b.profile?.downtown)
test('Inner Kentron records bind by map ID and first corner, including every wing', () => {
  const rows = readFileSync(new URL('../previews/Kentron/Downtown.csv', import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.split(',', 17))
  const index = new Map(rows.map((row) => [row.slice(1, 4).join(','), row]))
  assert.equal(index.size, 1311)
  assert.equal(data.blocks.filter(([id, , c]) => hasDowntown(id, c)).length, 1311)
  assert.equal(plots.length, 1311)
  assert.equal(plots.filter((b) => b.profile.floors && !guessed(b)).length, 464)
  for (const { id, pts, h, profile: p, fact } of plots) {
    const q = p.downtown
    const key = prospectKey(id, [Math.round((pts[0].x - east) * 10), Math.round((pts[0].z - south) * 10)])
    const row = index.get(key)
    assert.ok(row, key)
    assert.equal(q.sides.length, pts.length)
    assert.equal(q.kind, row[10])
    assert.equal(q.floors, +row[14])
    // The table was measured from the air. A fact from a photo (src/houseFacts) knows better.
    // The black glass kiosk beside the wall of the letters is drawn by hand after its photo.
    const measured = id === kiosk.id ? kiosk.h : Number(fact?.height ?? row[15])
    if (!guessed({id,pts})) assert.ok(Math.abs(h - measured) < 0.01, key)
    if (p.floors) assert.equal(fact?.floors ?? q.floors, p.floors)
    assert.ok(q.front >= 0 && q.front < pts.length)
    index.delete(key)
  }
  assert.equal(index.size, 0)
  // It is still a house on the map that nobody walks through.
  const x = kiosk.pts.reduce((sum, p) => sum + p[0], 0) / 4,
    z = kiosk.pts.reduce((sum, p) => sum + p[1], 0) / 4
  assert.ok(net.solid(x, z, ground(x, z)))
})
test('Inner Kentron walls, gates and signs have valid sizes', () => {
  const { panels, boxes } = checkStreetWalls(plots.filter((b) => !b.fact?.type), downtownWall, 'downtown', downtownSigns)
  assert.ok(panels > 10000 && boxes > 3000)
})
test('Street and yard thresholds sit on the selected unobstructed segment', () => {
  for (const { id, pts, profile: p } of plots) {
    const q = p.downtown,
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
    const q = b.profile.downtown,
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
    1311,
  )
})

test('All six new destinations have reachable pavement views', () => {
  for (const q of downtownStops) {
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

test('Myasnikyan has a plan for every numbered section and keeps both traffic lanes open', () => {
  const street = plots.filter((b) => b.profile.en === 'Myasnikyan Avenue')
  assert.equal(street.length, 71)
  assert.ok(street.every((b) => b.profile.number))
  assert.ok(avenueTrees.length > 200)
  for (const [u, v] of avenueTrees) {
    const x = u + east,
      z = v + south,
      r = net.nearest(x, z)
    assert.ok(r.d - r.edge.street.w / 2 >= 2.9)
    assert.ok(vegetation(u, v) >= 0.325)
    assert.ok(!net.solid(x, z) && !net.contact(x, z, 3.05, ground(x, z)))
  }
})
