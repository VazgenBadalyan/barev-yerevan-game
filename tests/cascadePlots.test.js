import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, artsWalk } from '../src/streets.js'
import { elevation } from '../src/elevation.js'
import { hillWalk, hillCards, hillTitles } from '../src/cascadePlots.js'
import { cascadePlots } from '../tools/surveys/cascadePlots.js'
import { cascadeWall } from '../src/cascadeWalls.js'
const net = makeNetwork(data)
const plots = net.blocks.filter((b) => b.profile?.cascade)
test('Cascade addresses retain separate plans, mapped attributes and entrance positions', () => {
  const scheduled = readFileSync(new URL('../tools/cascade-plots.csv', import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((l) => l.split(','))
  const streets = {
    S: 'Sarmen Street',
    A: 'Antarayin Street',
    V: 'Verin Antarayin Street',
    E: 'Gevorg Emin Street',
  }
  assert.equal(scheduled.length, 265)
  assert.equal(plots.length, scheduled.length)
  assert.equal(new Set(plots.map((b) => b.id)).size, cascadePlots.size)
  assert.equal(plots.filter((b) => b.profile.floors).length, 135)
  assert.equal(
    plots.reduce((s, b) => s + b.pts.length, 0),
    1662,
  )
  const picked = new Map(plots.map((b) => [b.id, b]))
  for (const [s, no, id, levels, , , , feature] of scheduled) {
    const b = picked.get(+id),
      p = b.profile,
      q = p.cascade
    assert.equal(p.en || '', streets[s] || '')
    assert.equal(p.number || '', no)
    assert.equal(q.feature, feature)
    assert.equal(p.mappedStoreys ?? q.floors, +levels)
    assert.equal(cascadePlots.get(+id).floors, +levels)
    if (p.floors) assert.equal(p.floors, q.floors)
    if (p.measured) assert.equal(b.h, data.blocks.find((a) => a[0] === b.id)[1])
    assert.equal(b.pts.length, q.sides.length)
    assert.ok(q.sides.every((s) => /^[wpltegba-]*$/.test(s)))
    assert.ok(Number.isFinite(q.wall) && Number.isFinite(q.material) && q.roof !== undefined)
    picked.delete(b.id)
  }
  assert.equal(picked.size, 0)
  assert.equal(plots.find((b) => b.id === 461586407).profile.entrances.length, 3)
  assert.equal(plots.find((b) => b.id === 82681489).profile.cascade.sides[7], 'l'.repeat(14))
  for (const id of [531768994, 531768996]) {
    const q = cascadePlots.get(id)
    assert.equal(q.floors, 16)
    assert.ok(q.sides.includes('-') && q.sides.includes('l'))
  }
})
test('Facade batches stay finite on the measured slope, with valid atlas lookups and trims', () => {
  const labels = new Set()
  let panels = 0,
    boxes = 0
  const finite = (xs) => assert.ok(xs.every(Number.isFinite), xs.join(','))
  for (const { id, profile: p, h, pts } of plots) {
    const ground = Math.max(...pts.map((a) => elevation(a.x, a.z)))
    for (const [k, a] of pts.entries()) {
      const b = pts[(k + 1) % pts.length],
        width = Math.hypot(a.x - b.x, a.z - b.z)
      if (width < 1.78) continue
      function grade(x) {
        const m = 0.5 + (p.sign * x) / width
        return elevation(a.x + (b.x - a.x) * m, a.z + (b.z - a.z) * m)
      }
      const f = {
        width,
        panel(x, lo, hi, d, w, tint, kind) {
          finite([x, lo, hi, d, w, tint, kind])
          assert.ok(w > 0 && hi > lo, 'panel ' + id + ' ' + [k, w, lo, hi])
          panels++
        },
        quad(points, kind, tint, uv) {
          assert.equal(points.length, 4)
          assert.ok(!uv || uv.length === 4)
          finite([...points.flat(), kind, tint])
          panels++
        },
      }
      function add(x, y, z, w, h, d, tint, roll = 0) {
        finite([x, y, z, w, h, d, tint, roll])
        assert.ok(w > 0 && h > 0 && d > 0, 'box ' + id + ' ' + [k, w, h, d])
        boxes++
      }
      cascadeWall(
        p.cascade,
        p,
        k,
        f,
        add,
        (i, ...args) => {
          assert.ok(hillTitles[i])
          if (i === 2) assert.equal(id, 530859281)
          labels.add(i)
          finite(args)
        },
        ground + h,
        ground,
        grade,
        () => false,
      )
    }
  }
  assert.equal(labels.size, hillTitles.length)
  assert.ok(panels > 10000 && boxes > 3000)
})
test('Cascade map destinations have independent unobstructed approaches and corresponding information', () => {
  assert.equal(hillWalk.length, 6)
  for (const q of hillWalk) {
    assert.ok(artsWalk.includes(q))
    assert.ok(plots.find((b) => b.id === q.id))
    const p = q.walk.at(-1)
    assert.ok(p.visit && !net.solid(p.x, p.z) && !net.contact(p.x, p.z, 0.62))
    const card = hillCards.find((a) => a[2] === q.name)
    assert.ok(card, q.name)
    const [pt, h] = card,
      dx = pt.x - p.x,
      dz = pt.z - p.z
    assert.ok((dx * Math.sin(p.yaw) - dz * Math.cos(p.yaw)) / Math.hypot(dx, dz) > 0.83, q.name)
    assert.ok(h > 0 && card[4].length > 32)
  }
})

import { courtScreens, sarmenSite, towerLamps, sarmenKerb } from '../src/sarmenKerb.js'
test('The approach opposite Sarmen 92 stays open and the lights clear the driving lanes', () => {
  const boxes = [],
    lamps = []
  sarmenKerb(boxes, lamps, () => true)
  assert.equal(lamps.length, towerLamps.length + 2)
  for (const [u, v] of towerLamps) {
    const x = u - 6000,
      z = v + 3000,
      road = net.nearest(x, z)
    assert.ok(!net.solid(x, z) && road.d > road.edge.street.w / 2 + 0.4, u + ' ' + v)
  }
  for (const o of courtScreens) {
    const p = sarmenSite.world(o.x, o.z)
    assert.ok(net.solid(p.x, p.z, elevation(p.x, p.z)))
  }
  for (const u of [-21, -4])
    for (let v = 3.84; v < 10.2; v += 0.15) {
      const p = sarmenSite.world(u, v)
      assert.ok(!net.contact(p.x, p.z, 0.46, elevation(p.x, p.z)))
    }
  for (const box of boxes) assert.ok(box.every(Number.isFinite))
})
