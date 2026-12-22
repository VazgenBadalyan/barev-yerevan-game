import { paronyanRow } from '../src/paronyanRow.js'
import { civicIds } from '../src/civicPlan.js'
import { elevation } from '../src/elevation.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeNetwork, east, south } from '../src/streets.js'
import { bank21, stoop, bank21Floor } from '../src/paronyanRowPlan.js'
import { ground, tyreSurface } from '../src/terrain.js'

const streets = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('The Paronyan facades on both pavements have finite surfaces and follow local grades', () => {
  const ids = new Set()
  for (const b of streets.blocks)
    for (const [k, p] of b.pts.entries()) {
      const draw = paronyanRow(b, k)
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
      if (b.id === 1303482091) assert.ok(b.h > 7 && b.h < 8)
      if (b.id === 119497695) assert.ok(b.h > 9 && b.h < 10)
    }
  assert.equal(ids.size, 26)
})
test('The raised shopfront at 21/1 has seven walkable treads and one level landing', () => {
  const s = stoop
  for (const shift of [-1.3, 0, 1.3]) {
    const at = (d) => bank21.world(s.center + shift, d)
    const start = at(s.foot + 0.025)
    assert.equal(bank21Floor(start.x, start.z), null)
    let prev = ground(start.x, start.z)
    for (let i = 0; i <= s.n + 1; i++) {
      const p = at(s.foot - (i + 0.5) * s.run),
        rise = ground(p.x, p.z),
        wheel = {}
      assert.equal(rise, bank21Floor(p.x, p.z))
      assert.ok(Math.abs(rise - prev - (i < s.n ? s.rise : 0)) < 0.012, [shift, i, prev, rise])
      assert.ok(!streets.contact(p.x, p.z, 0.35, rise))
      tyreSurface(p.x, p.z, wheel)
      assert.equal(wheel.floor, rise + 0.008)
      if (i < s.n) assert.ok(Math.abs(Math.hypot(wheel.gradeX, wheel.grade) - s.rise / s.run) < 0.00001)
      prev = rise
    }
  }
  const adjacent = bank21.world(s.center + s.half + 0.05, 2)
  assert.equal(bank21Floor(adjacent.x, adjacent.z), null)
})
test('The retail podium leaves the original apartment levels visible', () => {
  for (const [id, floors] of [
    [1133992197, 14],
    [796484668, 14],
    [1344566110, 19],
    [1565822543, 12],
  ]) {
    const b = streets.blocks.find((b) => b.id === id)
    assert.equal(b.profile.floors, floors)
    assert.ok(b.h > floors * 3)
  }
  const shop = streets.blocks.find((b) => b.id === 1303482091)
  assert.equal(shop.profile.estimate, 2)
  assert.ok(shop.h < 8)
})
