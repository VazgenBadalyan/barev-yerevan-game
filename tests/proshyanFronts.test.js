import { proshyanStudy } from '../src/proshyanFronts.js'
import { civicIds } from '../src/civicPlan.js'
import { elevation } from '../src/elevation.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeNetwork, east, south } from '../src/streets.js'
import {
  bakery,
  breadSteps as s,
  bakeryFloor,
  proshyanEdges,
  backStreetCars,
  trees,
  residents,
} from '../src/hillsidePlan.js'
import { ground, tyreSurface } from '../src/terrain.js'

const streets = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('The Proshyan facades on both pavements have finite surfaces and follow local grades', () => {
  const ids = new Set()
  for (const b of streets.blocks)
    for (const [k, p] of b.pts.entries()) {
      const draw = proshyanStudy(b, k)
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
      if (b.id === 542284842) assert.ok(b.h > 11)
      if (b.id === 563601592) assert.ok(b.h < 4.5)
    }
  assert.equal(ids.size, 28)
})

test('A person and a wheel meet the same bakery steps and level landing', () => {
  const wheel = {}
  for (const side of [-0.75, 0, 0.75]) {
    const at = (t) => bakery.world(s.center + side, s.foot - t * s.run)
    const start = at(-0.1)
    assert.equal(bakeryFloor(start.x, start.z), null)
    let last = ground(start.x, start.z)
    for (let i = 0; i < s.n + 3; i++) {
      const p = at(i + 0.5),
        y = ground(p.x, p.z)
      assert.equal(y, bakeryFloor(p.x, p.z))
      assert.ok(!streets.contact(p.x, p.z, 0.43, y))
      tyreSurface(p.x, p.z, wheel)
      assert.equal(wheel.floor, y + 0.008)
      if (i === 0) assert.ok(y > last && y - last < 0.27)
      else if (i < s.n) assert.ok(Math.abs(y - last - s.rise) < 1e-6)
      else assert.equal(y, last)
      assert.ok(Math.abs(Math.hypot(wheel.gradeX, wheel.grade) - (i < s.n ? s.rise / s.run : 0)) < 1e-6)
      last = y
    }
  }
})

test('The new wall runs clear both carriageways, residents and building footprints', () => {
  for (const { site, width, kind } of proshyanEdges) {
    for (let i = 0; i <= 40; i++) {
      const x = (i / 40 - 0.5) * width,
        p = site.world(x, 0)
      const road = streets.nearest(p.x, p.z)
      assert.ok(road.d > road.edge.street.w / 2 + 2)
      for (const d of kind === 'rust' ? [0, -3, -6.39] : [0]) {
        const q = site.world(x, d)
        assert.ok(!streets.contact(q.x, q.z, 0.21))
      }
    }
    for (const [, a, b, c, d] of residents) {
      for (let j = 0; j <= 25; j++) {
        const p = site.local(east + a + ((c - a) * j) / 25, south + b + ((d - b) * j) / 25)
        assert.ok(Math.abs(p.x) > width / 2 + 0.47 || p.z > 0.7 || p.z < -(kind === 'rust' ? 6.94 : 0.7))
      }
    }
  }
})
test('Cars keep the two downhill lanes open and do not intersect street trees', () => {
  const parked = backStreetCars.filter(([x, z]) => x < -875 && z < -296 && z > -644)
  assert.equal(parked.length, 12)
  for (const [x, z, , yaw] of parked) {
    const road = streets.nearest(x + east, z + south)
    assert.ok(road.d > road.edge.street.w / 2 + 1)
    for (const [a, b] of trees) {
      const dx = x - a,
        dz = z - b
      assert.ok(
        Math.abs(dx * Math.cos(yaw) - dz * Math.sin(yaw)) > 1.4 ||
          Math.abs(dx * Math.sin(yaw) + dz * Math.cos(yaw)) > 2.85,
      )
    }
  }
})
