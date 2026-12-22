import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { abovyan, east, south, makeNetwork, pins } from '../src/streets.js'
import { cornerStudy, cornerSigns } from '../src/abovyanCorners.js'
import { courtTitles, yardLabels } from '../src/courtHomes.js'
import { marketId, marketFloor, flight } from '../src/abovyanSteps.js'
import { ground, tyreSurface } from '../src/terrain.js'
import { studyFace } from '../src/yardFronts.js'
import { streetSigns, streetExtras } from '../src/shopPlan.js'

const net = makeNetwork(data)
const byId = (id) => net.blocks.find((b) => b.id === id)

test('The two Abovyan corners and the market use the correct walls, displays and labels', () => {
  const shopIds = new Set(
    streetSigns(data.shops)
      .concat(streetExtras)
      .map((q) => q[0]),
  )
  const plans = [
    [32853598, [3, 4, 5]],
    [1132100987, [2, 3, 4, 5]],
    [475880211, [0]],
    [532973770, [8, 9]],
    [532973771, [1]],
    [marketId, [0, 3]],
  ]
  const labels = new Map()
  for (const [id, expected] of plans) {
    const b = byId(id)
    const seen = []
    for (const [k, a] of b.pts.entries()) {
      const draw = cornerStudy(b, k)
      if (!draw) continue
      seen.push(k)
      assert.equal(studyFace(b, k), draw)
      const d = b.pts[(k + 1) % b.pts.length],
        width = Math.hypot(d.x - a.x, d.z - a.z)
      const panels = []
      let quads = 0
      const frame = {
        panel(...p) {
          panels.push(p)
        },
        quad() {
          quads++
        },
      }
      draw(
        b,
        k,
        frame,
        width,
        b.h,
        () => 0,
        () => false,
      )
      assert.ok(panels.length + quads < 2500, id + ' / ' + k)
      if (id === 532973770 && k === 9) {
        assert.ok(!shopIds.has(id))
        assert.equal(panels.filter((p) => p[6] === 16).length, 6)
      }
      cornerSigns(id, k, width, b.h, (label, x, y, w, h, z) => {
        assert.ok(courtTitles[yardLabels[label]]?.[0])
        assert.ok(Math.abs(x) + w / 2 <= width / 2 && w > 0 && h > 0 && z > 0 && y > 0, label)
        assert.ok(!labels.has(label))
        labels.set(label, [id, k])
      })
    }
    assert.deepEqual(seen, expected)
  }
  assert.deepEqual(Object.fromEntries(labels), {
    aviatransHotel: [32853598, 5],
    aviatrans: [32853598, 5],
    brioni: [532973770, 9],
    canali: [532973770, 9],
    sportPoint: [532973771, 1],
    market88: [marketId, 3],
  })
})

test('Every tread, the market landing and both wheel contact axes line up with the actual map edge', () => {
  const b = byId(marketId),
    [a, d] = b.pts,
    width = Math.hypot(d.x - a.x, d.z - a.z)
  const vx = (d.x - a.x) / width,
    vz = (d.z - a.z) / width
  const at = (t, out) => [a.x + vx * t - vz * out, a.z + vz * t + vx * out]
  const stepTops = []
  cornerStudy(b, 0)(
    b,
    0,
    {
      quad() {},
      panel(x, lo, hi, z, w) {
        if (Math.abs(z - flight.width) < 1e-5) stepTops.push([x + width / 2, hi, w])
      },
    },
    width,
    b.h,
    () => 0,
    () => false,
  )
  assert.equal(stepTops.length, 21)
  for (const [index, [t, h, w]] of stepTops.entries()) {
    for (const pct of [-0.45, 0, 0.45]) {
      for (const out of [0.55, 1.48]) {
        const [x, z] = at(t + pct * w, out),
          wheel = {}
        if (index === flight.count && pct > 0) assert.ok(net.contact(x, z, 0.395, h), 'landing rail')
        else assert.ok(!net.solid(x, z, h) && !net.contact(x, z, 0.395, h), 'obstruction on stair ' + index)
        assert.ok(Math.abs(ground(x, z) - h) < 0.001, index)
        tyreSurface(x, z, wheel)
        assert.ok(Math.abs(wheel.floor - h - 0.008) < 0.001, index)
        const slope = index < flight.count ? flight.rise / flight.run : 0
        assert.ok(
          Math.abs(wheel.gradeX - vx * slope) < 1e-6 && Math.abs(wheel.grade - vz * slope) < 1e-6,
          index,
        )
      }
    }
  }
  assert.equal(marketFloor(...at(0.2, 1)), undefined)
  assert.equal(marketFloor(...at(2, flight.width + 0.2)), undefined)
})

test('New Abovyan stops are reachable in both directions and look at their own buildings', () => {
  for (const id of [32853598, marketId, 532973770]) {
    const stop = abovyan.find((q) => q.id === id)
    const p = stop.walk.at(-1),
      road = net.nearest(p.x, p.z, true)
    assert.ok(net.route(road, pins[2]).length && net.route(pins[2], road).length, stop.name)
    assert.ok(!net.solid(p.x, p.z) && !net.contact(p.x, p.z, 0.8))
    assert.ok(net.nearest(p.x, p.z).d > net.nearest(p.x, p.z).edge.street.w / 2 + 1)
    const pts = byId(id).pts
    assert.ok(
      pts.some(
        ({ x, z }) =>
          Math.abs(
            Math.atan2(
              Math.sin(Math.atan2(x - p.x, p.z - z) - p.yaw),
              Math.cos(Math.atan2(x - p.x, p.z - z) - p.yaw),
            ),
          ) < 0.365,
      ),
      id,
    )
    assert.ok(Math.hypot(p.x - east, p.z - south) < 560)
  }
})
