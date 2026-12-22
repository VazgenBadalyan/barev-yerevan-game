import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, insidePolygon } from '../src/streets.js'
import { mashtotsUpper } from '../src/prospectFronts.js'
const net = makeNetwork(data)
test('the path under Mashtots 16Ա is clear from end to end', () => {
  const building = net.blocks.find((b) => b.id === 218664809)
  const path = net.footways.get(678922588)
  assert.equal(path.width, 2.82)
  assert.ok(building.footway.openings.has(4))
  for (const [i, a] of path.pts.slice(1).entries()) {
    const b = path.pts[i]
    for (let j = 0; j <= 60; j++) {
      const x = a.x + ((b.x - a.x) * j) / 60,
        z = a.z + ((b.z - a.z) * j) / 60
      assert.ok(!net.solid(x, z) && !net.contact(x, z, 0.48), [i, x, z].join())
    }
  }
})
test('the long Mashtots shopfront steps down on the left without affecting the mapped passage', () => {
  const b = net.blocks.find((b) => b.id === 82550809 && b.pts.length === 8)
  assert.ok(b.passageWalls.get(7))
  assert.equal(b.profile.floors, 9)
  const wing = b.upperWing
  assert.equal(wing.base, 17.05)
  assert.equal(b.h, 30)
  const a = b.pts[5],
    c = b.pts[6],
    w = Math.hypot(c.x - a.x, c.z - a.z)
  const dir = { x: (c.z - a.z) / w, y: 0, z: (a.x - c.x) / w }
  for (const t of [0.23, 0.59, 0.77]) {
    const eye = (y) => ({ x: a.x + (c.x - a.x) * t - dir.x * 4, z: a.z + (c.z - a.z) * t - dir.z * 4, y })
    const p = eye(24)
    assert.equal(insidePolygon(wing.pts, p.x + dir.x * 6, p.z + dir.z * 6), t > 0.66)
    assert.equal(net.rayDistance(p, dir, 7) < 5, t > 0.66)
    assert.ok(net.rayDistance(eye(14), dir, 7) < 5)
    assert.equal(net.rayDistance(eye(32), dir, 7), 7)
  }
  let panels = 0
  const mesh = {
    edge([x, z], [u, v]) {
      return {
        width: Math.hypot(x - u, z - v),
        panel(x, y, top, d, w, t, k) {
          assert.ok(
            [x, y, top, d, w, t, k].every(Number.isFinite) &&
              y < top &&
              w > 0 &&
              y >= wing.base - 0.1 &&
              top <= b.h + 0.02,
          )
          panels++
        },
        quad(points) {
          assert.ok(points.flat().every(Number.isFinite))
        },
      }
    },
  }
  mashtotsUpper(mesh, wing.pts, wing.base)
  assert.ok(panels > 300)
})
