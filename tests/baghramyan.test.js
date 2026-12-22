import { baghramyanStudy, baghramyanWall } from '../src/baghramyanBlocks.js'
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import {
  makeNetwork,
  east,
  south,
  pins,
  distance,
  boulevard,
  insidePolygon,
  historic,
} from '../src/streets.js'
import {
  baghramyanHouses,
  avenueIds,
  boulevardSites,
  plots,
  houseFace,
  stairs,
} from '../src/baghramyanPlan.js'
import { civicParking } from '../src/civicPlan.js'
import { frame } from '../src/sites.js'
import { ground, tyreSurface } from '../src/terrain.js'
import { elevation } from '../src/elevation.js'
const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const map = makeNetwork(data)
const targets = map.blocks.filter((b) => avenueIds.has(b.id) || baghramyanHouses.has(b.id))

test('all selected house pieces present a detailed outward face and the seven public sites remain anchored', () => {
  const ids = new Set(targets.map((b) => b.id))
  assert.equal(ids.size, avenueIds.size + baghramyanHouses.size)
  assert.equal(targets.filter((b) => b.profile.en === 'Marshal Baghramyan Avenue').length, 51)
  for (const b of targets) {
    if (!baghramyanHouses.has(b.id)) continue
    assert.ok(
      b.pts.some((a, i) => {
        const d = b.pts[(i + 1) % b.pts.length],
          w = distance(a, d),
          s = b.profile.sign
        return houseFace(b.id, b.profile.front === i, w, Math.atan2(s * (a.z - d.z), s * (d.x - a.x)))?.front
      }),
      String(b.id),
    )
  }
  for (const q of boulevardSites) {
    const site = frame(q.x + east, q.z + south, q.angle)
    const p = site.world(0, -1.1),
      outside = site.world(0, 1.31)
    const b = targets.find((b) => b.id === q.id)
    assert.ok(insidePolygon(b.pts, p.x, p.z), q.name)
    assert.ok(!insidePolygon(b.pts, outside.x, outside.z), q.name)
    assert.equal(b.h, q.height)
  }
})
test('each Baghramyan visit has a drivable route from Cascade, a clear walk and a view of the correct building', () => {
  const parked = civicParking(map, [...new Set([...pins, ...historic, ...boulevard])])
  assert.equal(boulevard.length, 23)
  for (const q of boulevard) {
    const p = q.walk[0],
      road = map.nearest(q.x, q.z, true)
    assert.ok(map.route(pins[2], road).length, q.name)
    const curb = map.nearest(p.x, p.z)
    assert.ok(curb.d > curb.edge.street.w / 2 + 0.5, q.name)
    assert.ok(
      parked.every((car) => distance(p, car) > 7.99),
      q.name,
    )
    for (let i = 0; i <= 100; i++) {
      const x = p.x + ((road.x - p.x) * i) / 100,
        z = p.z + ((road.z - p.z) * i) / 100
      assert.ok(!map.solid(x, z) && !map.contact(x, z, 0.48), q.name)
    }
    const blocks = map.blocks.filter(
      (b) => Math.abs(b.pts[0].x - p.x) < 250 && Math.abs(b.pts[0].z - p.z) < 250,
    )
    let hit
    for (let d = 0; d < 110 && !hit; d += 0.25)
      hit = blocks.find((b) => insidePolygon(b.pts, p.x + d * Math.sin(p.yaw), p.z - d * Math.cos(p.yaw)))
    assert.equal(hit?.id, q.id, q.name)
  }
})
test('all ten garden gates admit a pedestrian, with solid ironwork on both sides and no fence in traffic', () => {
  for (const plot of plots) {
    const site = frame(east + plot.x, south + plot.z, plot.angle)
    for (let i = 0.92; i < plot.depth + 2; i += 0.18) {
      const p = site.world(0, i)
      assert.ok(!map.contact(p.x, p.z, 0.59) && !map.solid(p.x, p.z), plot.number)
    }
    for (const { u } of plot.bays) {
      const p = site.world(u, plot.depth),
        a = map.nearest(p.x, p.z)
      assert.ok(map.solid(p.x, p.z, elevation(p.x, p.z) + 0.15), plot.number)
      assert.ok(a.d > a.edge.street.w / 2 + 1, plot.number)
    }
  }
})
test('all four new flights have continuous approaches, matching tread height and tyre contact', () => {
  for (const [x, z, angle, w, start, base, top, n, d] of stairs) {
    const site = frame(east + x, south + z, angle),
      foot = site.world(0, start + d * n + 0.01)
    let prev = ground(foot.x, foot.z)
    for (let k = n - 1; k >= 0; k--) {
      const p = site.world(0, start + (k + 0.5) * d),
        y = ground(p.x, p.z),
        wheel = {}
      assert.ok(y > prev && y - prev < 0.23, [x, z, k, y - prev].join(' '))
      const expected = elevation(site.origin.x, site.origin.z) + top - ((top - base) * k) / n
      assert.ok(Math.abs(y - expected) < 0.01)
      tyreSurface(p.x, p.z, wheel)
      assert.ok(Math.abs(wheel.floor - y - 0.008) < 0.001)
      prev = y
    }
  }
})


test('Baghramyan studies follow the street grade on the specified rings and stay in the wall batch', () => {
  const ids = new Set()
  let total = 0,
    faces = 0
  for (const b of map.blocks)
    for (const [k, p] of b.pts.entries()) {
      const style = baghramyanStudy(b, k)
      if (!style) continue
      assert.equal(b.profile.en, 'Marshal Baghramyan Avenue')
      const q = b.pts[(k + 1) % b.pts.length],
        width = distance(p, q)
      const grade = (x) =>
        elevation((p.x + q.x) / 2 + ((q.x - p.x) * x) / width, (p.z + q.z) / 2 + ((q.z - p.z) * x) / width)
      const top = b.h + Math.max(...b.pts.map((t) => elevation(t.x, t.z)))
      let panels = 0
      const f = {
        width,
        panel(x, y, h, z, w, c, i) {
          assert.ok(
            h > y && w > 0 && [x, y, h, z, w, c, i].every(Number.isFinite),
            [b.id, k, x, y, h, w].join(),
          )
          panels++
        },
        quad(a, i, c) {
          assert.ok([...a.flat(), i, c].every(Number.isFinite))
          panels++
        },
      }
      baghramyanWall(style, b, k, f, top, grade, () => false)
      assert.ok(panels >= 10 && panels < 3200, [b.id, k, panels].join())
      total += panels
      ids.add(b.id)
      faces++
    }
  assert.equal(ids.size, 47)
  assert.equal(faces, 65)
  assert.ok(total < 62000)
})
