import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, insidePolygon } from '../src/streets.js'
import { approachHeight } from '../src/civicPlan.js'
import { elevation } from '../src/elevation.js'
import { frame } from '../src/sites.js'
import { adminUpper } from '../src/medicalCourt.js'
import { seating, administration, adminHeight, hallHeight } from '../src/medicalPlan.js'

test('Abovyan 50 has a low auditorium, an upper wing and a passable courtyard', () => {
  const net = makeNetwork(data),
    b = net.blocks.find((b) => b.id === administration)
  assert.equal(b.h, adminHeight)
  assert.equal(b.upperWing.base, hallHeight)
  for (const [u, v, upper] of [
    [871, -354, false],
    [906, -348, true],
    [882, -365, true],
  ]) {
    assert.equal(insidePolygon(b.pts, u - 6000, 3000 + v), true)
    assert.equal(insidePolygon(b.upperWing.pts, u - 6000, 3000 + v), upper)
  }
  const [x, z, a, width, start, lo, hi, n, run] = seating
  const site = frame(x - 6000, z + 3000, a),
    grade = elevation(site.origin.x, site.origin.z)
  for (let j = 0; j < n; j++) {
    const p = site.world(0, start + (j + 0.5) * run)
    const y = approachHeight(p.x, p.z)
    assert.ok(Math.abs(y - grade - hi + ((hi - lo) * j) / n) < 0.001)
    assert.ok(!net.contact(p.x, p.z, 0.25, y))
  }
  assert.ok(width < 19.6)
  let panels = 0
  function surface(w) {
    return {
      width: w,
      panel(x, y, h, d, l) {
        assert.ok([x, y, h, d, l].every(Number.isFinite) && h > y && l > 0)
        panels++
      },
      quad(points) {
        assert.ok(points.flat().every(Number.isFinite))
      },
    }
  }
  adminUpper(
    {
      edge([x, z], [u, v]) {
        return surface(Math.hypot(x - u, z - v))
      },
      frame() {
        return surface(0)
      },
    },
    b,
    hallHeight,
  )
  assert.ok(panels > 300)
})
