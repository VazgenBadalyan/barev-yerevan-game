import { assemblyEdges, registerLobbies, residents, cornerShop } from '../src/hillsidePlan.js'
import { assemblyStudy } from '../src/assemblyFronts.js'
import { civicIds } from '../src/civicPlan.js'
import { elevation } from '../src/elevation.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeNetwork, east, south } from '../src/streets.js'
const streets = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('The Demirchyan facades on both pavements have finite surfaces and follow local grades', () => {
  const ids = new Set()
  for (const b of streets.blocks)
    for (const [k, p] of b.pts.entries()) {
      const draw = assemblyStudy(b, k)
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
          assert.ok(
            hi > lo && width > 0 && [x, lo, hi, z, width, color, kind].every(Number.isFinite),
            [b.id, k, x, lo, hi, z, width].join(','),
          )
        },
        quad(points, kind, color) {
          assert.ok([...points.flat(), kind, color].every(Number.isFinite))
        },
      }
      draw(b, k, wall, w, b.h, grade, () => false)
      draw(b, k, wall, w, b.h, grade, () => true)
      if (b.id === 503513249) assert.equal(b.h, 7.16)
    }
  assert.deepEqual(
    [...ids].sort(),
    [
      82681437, 168365221, 326693266, 457736523, 464565689, 503513249, 542146079, 991084221, 49735106,
      49735123, 133142439, 367801222, 471190331, 471201614, 1195288871, 1195288872, 1195288869, 563581290,
      1195288868,
    ].sort(),
  )
})
test('The rounded north shop fronts stop a walker at the glass and keep the apron open', () => {
  const edges = assemblyEdges(streets.blocks)
  assert.equal(edges.length, 4)
  const bays = edges.filter((b) => b.id === 542146079)
  assert.equal(bays.length, 2)
  for (const { site, w } of bays) {
    registerLobbies(streets, site, w)
    const p = site.world(0, 1.13),
      q = site.world(0, 3.01)
    assert.ok(streets.solid(p.x, p.z, elevation(p.x, p.z)))
    assert.ok(!streets.contact(q.x, q.z, 0.45, elevation(q.x, q.z)))
  }
})
test('The downhill footpath outside 22 clears the projecting red sill', () => {
  let seen = false
  for (const [, x, z, u, v] of residents) {
    for (let i = 0; i <= 120; i++) {
      const p = cornerShop.local(east + x + ((u - x) * i) / 120, south + z + ((v - z) * i) / 120)
      if (Math.abs(p.x + 8.91) > 6.32 || p.z > 5 || p.z < -3) continue
      seen = true
      assert.ok(p.z > 1.265 + 0.31 || p.z < -1.32)
    }
  }
  assert.ok(seen)
})
