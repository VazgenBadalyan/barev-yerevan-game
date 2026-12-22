import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, saryan, distance } from '../src/streets.js'
import { elevation } from '../src/elevation.js'
import { ringo } from '../src/saryanPlan.js'
import { bakeryLabels, laneFlats, ringoWall } from '../src/ringo.js'
import { studyFace, yardFacade } from '../src/yardFronts.js'
import { plotVisit } from '../src/plotVisit.js'

const net = makeNetwork(data)
const bakery = net.blocks.find((b) => b.id === 1344566106)
const wings = net.blocks.filter((b) => b.id === 801961275)
const lane = net.blocks.find((b) => b.id === 662434121)
const level = (p) => elevation(p.x, p.z)
const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t })

test('The Ringo plot and travel menu face the hatch, with a clear last few metres to order', () => {
  assert.ok(saryan.includes(ringo))
  const spot = plotVisit(net, bakery)
  assert.equal(spot.face, 2)
  assert.ok(distance(spot, ringo) < 0.05, JSON.stringify(spot))
  assert.equal(ringo.cafe.name, ringo.name)
  assert.ok(ringo.cafe.items.some(([item]) => item.includes('ponchik')))
  for (let i = 0; i <= 36; i++) {
    const p = mix(spot, ringo.cafe, i / 36)
    assert.ok(!net.solid(p.x, p.z, level(p)) && !net.contact(p.x, p.z, 0.49, level(p)))
  }
  const p = mix(bakery.pts[2], bakery.pts[3], 0.5)
  assert.ok(net.contact(p.x + 0.27, p.z - 0.29, 0.27, level(p)))
  const ground = level(p),
    top = Math.max(...bakery.pts.map(level)) + bakery.h
  assert.ok(top - ground > 3.6 && top - ground < 4.35)
  bakeryLabels((label, x, y, w, h, d) => {
    assert.ok(y + h / 2 < top && y - h / 2 > ground + 1.8)
    assert.ok(Math.abs(x) + w / 2 < 3.87 && d < 1.25)
  }, ground)
})

test('Only the Demirchyan wing gets the canopy. Preserve the three stair façades and bound the mesh cost', () => {
  assert.equal(wings.filter((b) => studyFace(b, 0) === laneFlats).length, 1)
  assert.equal(
    wings.reduce((n, b) => n + b.pts.filter((_, k) => studyFace(b, k)?.name === 'stepsFront').length, 0),
    3,
  )
  assert.equal(studyFace(lane, 0), laneFlats)
  assert.equal(lane.h, 23.44)
  let quads = 0
  for (const b of [bakery, ...wings, lane]) {
    const base = Math.max(...b.pts.map(level))
    for (const [k, a] of b.pts.entries()) {
      const fn = studyFace(b, k)
      if (b === bakery) assert.equal(fn, ringoWall)
      if (fn !== laneFlats && fn !== ringoWall) continue
      const d = b.pts[(k + 1) % b.pts.length],
        w = distance(a, d)
      const grade = (x) => level(mix(a, d, 0.5 + x / w))
      let hatch = false
      const f = {
        panel(x, lo, hi, z, width, color, kind) {
          assert.ok([x, lo, hi, z, width, color, kind].every(Number.isFinite))
          assert.ok(
            lo < hi && hi <= base + b.h + 0.001 && width > 0 && Math.abs(x) + width / 2 <= w / 2 + 0.001,
            [b.id, k, x, width, w, lo, hi].join(','),
          )
          if (kind === 13) hatch = true
          quads++
        },
        quad(pts) {
          assert.ok(pts.flat().every(Number.isFinite))
          quads++
        },
      }
      yardFacade(b, k, f, w, base, b.h, grade, () => false)
      assert.equal(hatch, b === bakery && k === 2)
    }
  }
  assert.ok(quads > 0 && quads < 8000, String(quads))
})
