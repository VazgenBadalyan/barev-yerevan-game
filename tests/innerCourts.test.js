import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import farRoofs from '../public/map/roofs.json' with { type: 'json' }
import arabkir from '../tools/map-source/arabkir.json' with { type: 'json' }
import plans from '../src/innerCourtPlans.json' with { type: 'json' }
import { makeNetwork, insidePolygon, east, south } from '../src/streets.js'
import { plotId } from '../src/plotVisit.js'
import { courtEye } from '../src/roofView.js'
import { elevation } from '../src/elevation.js'
import { coreWall } from '../src/coreWalls.js'
const net = makeNetwork(data)
net.addRoofs(farRoofs)
const blocks = net.blocks.filter((b) => b.courts)
test('Each inner outline is assigned to one exact wing and carries real wall collisions', () => {
  assert.equal(blocks.length, 15)
  assert.equal(blocks.flatMap((b) => b.courts).length, 17)
  assert.deepEqual(blocks.map(b=>plotId(b,east,south)).sort(), Object.keys({...plans,...arabkir.courts}).sort())
  for (const b of blocks) {
    const key = plotId(b, east, south)
    assert.equal(b.courts.length, (plans[key] || arabkir.courts[key]).length)
    if (plans[key]) assert.ok(b.earlierRoof || b.roofSurvey)
    else assert.ok(!b.earlierRoof && !b.roofSurvey)
    for (const { x, z, pts } of b.courts) {
      const y = elevation(x, z) + 2
      assert.equal(net.solid(x, z, y), false)
      assert.ok(!net.contact(x, z, 1, y))
      assert.ok(insidePolygon(b.pts, x, z))
      for (const [i, p] of pts.entries()) {
        const q = pts[(i + 1) % pts.length],
          l = Math.hypot(q.x - p.x, q.z - p.z)
        const u = (q.z - p.z) / l,
          v = -(q.x - p.x) / l
        const a = (p.x + q.x) / 2,
          d = (p.z + q.z) / 2
        assert.ok(net.solid(a + u * 0.15, d + v * 0.15, y), key)
        assert.ok(!net.solid(a - u * 0.15, d - v * 0.15, y), key)
        assert.ok(net.contact(a - u * 0.15, d - v * 0.15, 0.18, y), key)
        const hit = net.rayDistance({ x: a - u * 0.66, z: d - v * 0.66, y }, { x: u, z: v, y: 0 }, 3)
        assert.ok(Math.abs(hit - 0.66) < 0.001, key)
      }
    }
  }
})
test('Camera orbits stay inside both simple and concave courtyards with room for near clipping', () => {
  for (const b of blocks) {
    for (const [i, c] of b.courts.entries()) {
      const project = courtEye(b, i)
      for (let k = 0; k < 36; k++)
        for (const tilt of [-1.23, 0.182, 1.27]) {
          const p = project((k * Math.PI) / 18, tilt, k % 2 ? 0.38 : 2.25)
          assert.ok(insidePolygon(c.pts, p.x, p.z))
          assert.ok(p.y > Math.max(...c.pts.map((a) => elevation(a.x, a.z))) + 1.3)
          assert.ok(p.y < Math.max(...b.pts.map((a) => elevation(a.x, a.z))) + b.h)
          assert.ok(p.fov >= 37 && p.fov <= 95)
          assert.ok(!net.contact(p.x, p.z, 0.56, p.y))
        }
    }
  }
})
test('Solar collectors on the gorge roof clear its open shaft', () => {
  const b = blocks.find((b) => b.id === 5751923),
    p = b.profile,
    k = p.core.front
  const a = b.pts[k],
    d = b.pts[k + 1],
    l = Math.hypot(d.x - a.x, d.z - a.z),
    u = (d.x - a.x) / l,
    v = (d.z - a.z) / l
  const noop = () => {}
  const f = { panel: noop, quad: noop, width: l }
  let count = 0
  coreWall(
    p.core,
    p,
    k,
    f,
    (x, y, z, w, h, t, c) => {
      if (c !== 0x2d3b4b) return
      count++
      for (const e of [x - w / 2, x + w / 2])
        for (const r of [z - t / 2, z + t / 2]) {
          const X = (a.x + d.x) / 2 + u * e - v * r,
            Z = (a.z + d.z) / 2 + v * e + u * r
          assert.ok(!insidePolygon(b.courts[0].pts, X, Z) && insidePolygon(b.pts, X, Z))
        }
    },
    noop,
    b.h,
    0,
    () => 0,
    () => false,
  )
  assert.ok(count > 24)
})

test('Arabkir wells leave room at the centre and keep pedestrians and cars inside the same walls', () => {
  for (const b of blocks.filter(b => arabkir.courts[plotId(b, east, south)])) {
    const [{ x, z, pts }] = b.courts
    const y = elevation(x, z)
    for (const radius of [0.37, 0.95]) {
      assert.ok(!net.contact(x, z, radius, y))
      for (const [i, a] of pts.entries()) {
        const d = pts[(i + 1) % pts.length]
        const midX = (a.x + d.x) / 2, midZ = (a.z + d.z) / 2
        const reach = radius * 0.9 / Math.hypot(d.x - a.x, d.z - a.z)
        assert.ok(net.contact(midX - (d.z - a.z) * reach, midZ + (d.x - a.x) * reach, radius, y))
      }
    }
  }
})
