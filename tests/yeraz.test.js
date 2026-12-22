import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import survey from '../public/map/kentron.json' with { type: 'json' }
import courts from '../src/yerazBlocks.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { yard, homeBlock } from '../src/sites.js'
import { ground } from '../src/terrain.js'

const net = makeNetwork(survey)
function walk(points) {
  for (let j = 1; j < points.length; j++) {
    const [a, b] = points[j - 1],
      [u, v] = points[j]
    const samples = Math.ceil(Math.hypot(u - a, v - b) / 0.24)
    for (let k = 0; k <= samples; k++) {
      const i = a + ((u - a) * k) / samples,
        l = b + ((v - b) * k) / samples
      const { x, z } = yard.world(i, l)
      assert.ok(Math.abs(ground(x, z) - 195) < 0.02, 'floor at ' + [i, l])
      assert.ok(!net.solid(x, z, 196) && !net.contact(x, z, 0.48, 195), 'blocked at ' + [i, l])
    }
  }
}
test('Adonts 6/1, 6 and 4 have ten foot passages plus a wider driveway with overhead cover', () => {
  const openings = Object.values(courts).flatMap((q) => q.portals)
  assert.equal(new Set(openings.map((g) => g.way)).size, 11)
  assert.equal(openings.filter((g) => g.width < 5).length, 10)
  for (const { a, b, width } of openings) {
    walk([a, b])
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      r = (width / 2 - 0.65) / Math.hypot(dx, dz)
    for (const sign of [-1, 1]) walk([a, b].map(([u, v]) => [u - sign * r * dz, v + sign * r * dx]))
    const p = yard.world((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    assert.ok(net.solid(p.x, p.z, 201))
    assert.ok(Math.abs(net.rayDistance({ ...p, y: 196.6 }, { x: 0, y: 1, z: 0 }, 9) - 2.6) < 0.02)
  }
})
test('continuous walking routes across the three courtyards, out the end passages and back to the lobby', () => {
  walk([
    [46, 83.21],
    [65.08, 73.36],
    [120.23, 72.72],
    [134.76, 72.7],
    [163, 72.05],
    [208, 72],
    [253, 71.98],
    [277.13, 74.71],
    [295.67, 74.59],
    [367.66, 72.43],
    [386, 64.57],
  ])
  walk([
    [82, 101],
    [81.52, 80.81],
    [95, 73],
    [95, 36.6],
    [119.68, 36.69],
    [134.98, 36.4],
    [163, 35.48],
    [174, 35.48],
    [208, 35],
    [242, 34.05],
    [253, 34.05],
    [277.08, 30.13],
    [295.61, 29.81],
    [322, 30],
    [322, 73],
  ])
  walk([
    [208, 114],
    [208, 27.8],
  ])
  assert.equal(courts[homeBlock].portals.length, 4)
  for (const {
    a: [, z],
    width,
  } of courts[homeBlock].portals) {
    assert.ok(z - width / 2 > 32 && z + width / 2 < 74, 'clear of the returns beside the lobby and shops')
  }
})
test('adjacent walls still block walking and the original addresses remain searchable', () => {
  for (const [id, number] of [
    [16234424, '6/1'],
    [16234425, '4'],
  ]) {
    assert.equal(String(net.blocks.find((b) => b.id === id).profile.number), number)
    for (const g of courts[id].portals) {
      const [x, z] = g.a,
        dx = g.b[0] - x,
        dz = g.b[1] - z
      const r = (g.width / 2 + 0.75) / Math.hypot(dx, dz)
      const p = yard.world(x + dx / 2 - dz * r, z + dz / 2 + dx * r)
      assert.ok(net.solid(p.x, p.z, 196))
    }
  }
})
