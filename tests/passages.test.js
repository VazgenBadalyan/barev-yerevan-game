import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import pairs from '../src/passages.json' with { type: 'json' }
import views from '../src/passageStops.json' with { type: 'json' }
import { makeNetwork, east, south } from '../src/streets.js'
import { elevation } from '../src/elevation.js'
import { passageWall } from '../src/passageFront.js'
import { mixPoint } from '../src/passagePlan.js'
import { plotId } from '../src/plotVisit.js'
const net = makeNetwork(data)
test('Each crossing joins the two correct cuts in a single mapped building', () => {
  const index = new Map(net.blocks.map((b) => [plotId(b, east, south), b]))
  assert.equal(net.passages.length, 80)
  assert.equal(new Set(net.passages.map((q) => q.id)).size, 78)
  assert.equal(net.passages.filter((q) => q.limit).length, 32)
  for (const [first, k, second, m, way] of pairs) {
    const a = index.get(first),
      b = index.get(second)
    assert.equal(a.id, b.id)
    assert.notEqual(first, second)
    const one = a.passageWalls.get(k),
      two = b.passageWalls.get(m)
    assert.ok(one.owner && !two.owner)
    assert.equal(one.plan, two.plan)
    const q = one.plan
    assert.equal(q.way, way)
    assert.equal(q.pts[0], a.pts[k])
    assert.equal(q.pts[2], b.pts[m])
    assert.ok(q.peak > q.grade + 2.8 && q.top > q.peak)
  }
})
test('Car travel and water shots use different parts of the same overhead surface', () => {
  for (const q of net.passages) {
    const { entry, exit, way } = q
    for (let k = 0; k <= 80; k++) {
      const { x, z } = mixPoint(entry, exit, k / 80),
        y = elevation(x, z),
        h = q.soffit(x, z)
      assert.ok(h - y >= Math.max(q.limit, 2.72), String(way))
      assert.ok(!net.solid(x, z, y) && !net.contact(x, z, 1.055, y), String(way))
      if (k > 1 && k < 79) {
        assert.equal(net.solid(x, z, h + 0.06), true)
        assert.equal(net.solid(x, z, h - 0.051), false)
        const hit = net.rayDistance({ x, y: y + 1.26, z }, { x: 0, y: 1, z: 0 }, 19)
        assert.ok(Math.abs(y + 1.26 + hit - h) < 0.02, String(way))
      }
    }
    const start = mixPoint(entry, exit, -1 / q.depth)
    const boom = (height) =>
      net.rayDistance(
        { ...start, y: height },
        { x: (exit.x - entry.x) / q.depth, z: (exit.z - entry.z) / q.depth, y: 0 },
        q.depth + 1,
      )
    assert.ok(boom(q.grade + 1.71) > q.depth)
    assert.ok(Math.abs(boom(q.peak + 0.15) - 1) < 0.021, String(way))
  }
})

test('Walk-up links start off the road and face a passage mouth', () => {
  assert.equal(Object.keys(views).length, net.passages.length)
  for (const q of net.passages) {
    const [u, v, dir, tilt, X, Z, nx, nz] = views[q.way]
    const x = u + east,
      z = v + south,
      y = elevation(x, z)
    const target = q.face ? q.exit : q.entry
    const road = net.nearest(x, z, false, y)
    assert.ok(!net.contact(x, z, 0.8, y) && !net.solid(x, z, y))
    assert.ok(road.d > road.edge.street.w / 2 + 1)
    assert.ok(Math.hypot(target.x - X - east, target.z - Z - south) < 0.001)
    assert.ok((u - X) * nx + (v - Z) * nz > 3.5)
    assert.ok(Math.abs(tilt) < 0.5)
    assert.ok(Math.cos((dir * Math.PI) / 180 - Math.atan2(target.x - x, z - target.z)) > 0.999)
  }
})
test('Inner walls and visible front and back elevations are finite', () => {
  let owners = 0,
    sides = 0,
    faces = 0
  const frame = (width) => ({
    width,
    panel(x, y, hi, z, w, tint, kind) {
      assert.ok([x, y, hi, z, w, tint, kind].every(Number.isFinite) && hi > y && w > 0)
      faces++
    },
    quad(v, kind, tint) {
      assert.equal(v.length, 4)
      assert.ok([...v.flat(), kind, tint].every(Number.isFinite))
      faces++
    },
  })
  const b = { frame: () => frame(0), edge: (a, d) => frame(Math.hypot(d[0] - a[0], d[1] - a[1])) }
  for (const p of net.blocks) {
    if (!p.passageWalls) continue
    for (const [k, wall] of p.passageWalls) {
      const a = p.pts[k],
        d = p.pts[(k + 1) % p.pts.length]
      passageWall(
        b,
        frame(Math.hypot(a.x - d.x, a.z - d.z)),
        wall,
        0xc08068,
        1,
        wall.plan.top,
        Math.min(elevation(a.x, a.z), elevation(d.x, d.z)),
      )
      sides++
      if (wall.owner) owners++
    }
  }
  assert.equal(owners, 80)
  assert.equal(sides, 160)
  assert.ok(faces > 0)
})

import { passageStops } from '../src/passageGuide.js'
import { passageSide, sideStudy } from '../src/passageSides.js'
import { addressGuide } from '../src/addressGuide.js'
import gallery from '../previews/Kentron/Passages/Fronts.json' with { type: 'json' }
test('The 41 photo-led stops have clear car and pedestrian starts plus an exact ID for their entrance', () => {
  const roadBook = addressGuide(net.blocks)
  const stops = passageStops(net)
  assert.equal(stops.length, 41)
  assert.equal(gallery.length, 41)
  for (const q of gallery) {
    const s = stops.find((s) => s.name === q.title)
    assert.ok(s?.walk[0].visit && q.reference.includes('map_action=pano'))
    const link = pairs.find((a) => a[4] === q.way)
    assert.equal(link[0], [q.id, q.x, q.z].join(','))
    const { x, z, yaw } = s.drop
    assert.ok(!net.contact(x, z, 1.055, elevation(x, z)), s.name)
    const p = net.passages.find((a) => a.way === q.way),
      a = p.face ? p.exit : p.entry
    assert.ok(Math.hypot(x + Math.sin(yaw) * 4.3 - a.x, z - Math.cos(yaw) * 4.3 - a.z) < 0.001)
    const set = []
    roadBook.nearby(s.x, s.z, (k) => {
      if (k.way === q.way) set.push(k)
    })
    assert.equal(set.length, 1, s.name)
    assert.ok(set[0].story.includes(q.note))
  }
})
test('Street façades follow both approach walls without zero-sized windows or trim', () => {
  const ids = new Set()
  let count = 0
  for (const b of net.blocks) {
    if (!b.passageWalls) continue
    for (let j = 0; j < b.pts.length; j++) {
      const q = sideStudy(b, j)
      if (!q) continue
      const p = b.pts[j],
        r = b.pts[(j + 1) % b.pts.length],
        w = Math.hypot(p.x - r.x, p.z - r.z)
      if (w < 1.78) continue
      const base = Math.max(...b.pts.map((p) => elevation(p.x, p.z)))
      const frame = {
        width: w,
        shift() {
          return this
        },
        panel(x, y, hi, z, w, c, t) {
          assert.ok([x, y, hi, z, w, c, t].every(Number.isFinite) && hi > y && w > 0, String(q.id))
        },
        quad(v, t, c) {
          assert.ok([...v.flat(), t, c].every(Number.isFinite))
        },
      }
      const grade = (x) => {
        const a = mixPoint(p, r, 0.5 + (x / w) * b.profile.sign)
        return elevation(a.x, a.z)
      }
      passageSide(q, frame, base, b.h, grade, () => false)
      ids.add(q.id)
      count++
    }
  }
  assert.equal(ids.size, 29)
  assert.ok(count >= 51)
})
