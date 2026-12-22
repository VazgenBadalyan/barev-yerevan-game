import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import data from '../public/map/kentron.json' with { type: 'json' }
import { projects, westWing, workViews } from '../src/kentronWorksPlan.js'
import { makeNetwork, insidePolygon } from '../src/streets.js'
import { frame } from '../src/sites.js'
import { clubHouse } from '../src/parajanov.js'
import { elevation } from '../src/elevation.js'
import { squarePatio, patioStop, seatRows } from '../src/squarePatioPlan.js'
const net = makeNetwork(data)
test('eight omitted work sites have solid edges and leave the carriageways clear', () => {
  assert.equal(projects.length, 9)
  for (const { pts, id, stage, high, low, top } of projects) {
    assert.ok(high >= low && top > high)
    assert.equal(
      net.blocks.some((b) => b.id === id),
      id === westWing,
    )
    if (stage === 'occupied') continue
    for (let j = 0; j < pts.length; j++) {
      const a = pts[j],
        b = pts[(j + 1) % pts.length]
      for (let t = 0.02; t <= 1; t += 0.04) {
        const x = a.x + (b.x - a.x) * t,
          z = a.z + (b.z - a.z) * t,
          r = net.nearest(x, z)
        assert.ok(net.contact(x, z, 0.25, elevation(x, z)), String(id))
        assert.ok(r.d > r.edge.street.w / 2 + 0.6, String(id))
      }
    }
  }
})
test('the hotel café aisle stays open from the square, with tables on both sides', () => {
  const entry = squarePatio.local(patioStop.cafe.x, patioStop.cafe.z)
  for (let z = entry.z; z < 8.45; z += 0.1)
    for (const x of [-0.32, 0, 0.32]) {
      const p = squarePatio.world(x, z)
      assert.ok(!net.contact(p.x, p.z, 0.33, 0) && !net.solid(p.x, p.z, 0))
    }
  for (const x of seatRows) {
    const p = squarePatio.world(x, 1.98)
    assert.ok(net.solid(p.x, p.z, 0))
  }
})

test('15/5 has a continuous convex glass facade inside the fence and a clear pavement view', () => {
  const site = projects.find((q) => q.stage === 'parajanov')
  assert.equal(site.floors, 21)
  const { x, z } = workViews.clubHouse
  assert.ok(!net.solid(x, z, elevation(x, z)) && !net.contact(x, z, 0.85, elevation(x, z)))
  const glass = []
  const noop = () => {}
  // Record the first full curtain wall course on the actual shifted footprint.
  function view(x, z, a) {
    const { world } = frame(x, z, a)
    return {
      shift(u, d, turn = 0) {
        const p = world(u, d)
        return view(p.x, p.z, a + turn)
      },
      point(u, d) {
        const p = world(u, d)
        return [p.x, p.z]
      },
      sign: noop,
      panel(u, lo, hi, d, w) {
        assert.ok(hi > lo && w > 0 && [u, lo, hi, d, w].every(Number.isFinite))
      },
      quad(pts, kind) {
        assert.ok(pts.flat().every(Number.isFinite))
        if (kind === 28 && Math.abs(pts[0][1] - site.bottom - 6.666) < 0.001 && pts[2][1] - pts[0][1] > 3)
          glass.push(world(pts[0][0], pts[0][2]))
      },
    }
  }
  clubHouse(
    {
      edge([x, z], [a, b]) {
        return view((x + a) / 2, (z + b) / 2, Math.atan2(b - z, a - x))
      },
    },
    site,
    noop,
    noop,
    noop,
  )
  const n = glass.length
  assert.ok(n >= 16)
  for (const [j, a] of glass.entries()) {
    const b = glass[(j + 1) % n],
      c = glass[(j + 2) % n]
    assert.ok(insidePolygon(site.pts, a.x, a.z))
    assert.ok((b.x - a.x) * (c.z - b.z) - (b.z - a.z) * (c.x - b.x) < 0)
  }
})
