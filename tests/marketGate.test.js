import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, east } from '../src/streets.js'
import { blueSite, benches, pool, treesInCourt, pointed } from '../src/bluePlan.js'
import { shuka, galleries, spanRadius, spring, curve } from '../src/shukaPlan.js'
const net = makeNetwork(data)
function hit(site, x, z, r = 0.46) {
  const p = site.world(x, z)
  return !!(net.solid(p.x, p.z) || net.contact(p.x, p.z, r))
}
test('the street-level arch is recessed between its piers, on the front part of the market only', () => {
  const market = net.blocks.filter((b) => b.id === 82550823)
  assert.equal(market.length, 2)
  for (const b of market) {
    assert.equal(b.profile.floors, 3)
    assert.equal(b.h === 21.44, Math.abs(b.pts[0].x - east + 923.5) < 0.01)
  }
  for (const x of [-18, 18]) assert.ok(hit(shuka, x, 2))
  for (let x = -14; x <= 14; x++) assert.ok(!hit(shuka, x, 1.5), x + 'm')
  assert.ok(hit(shuka, 1, 0.49))
  assert.equal(curve(Math.PI / 2, spanRadius, 1)[1], spring + spanRadius)
})
test('cars can still pass under both side galleries', () => {
  for (const q of galleries) assert.equal(q.ceiling, 4.82)
  for (const x of [-28.1, 25.25])
    for (let z = -8; z <= 10; z += 0.25) assert.ok(!hit(shuka, x, z, 1.16), [x, z].join())
})
test('the garden has two clear walks past a solid pool, seats and trunks', () => {
  for (const q of [pool, ...benches]) assert.ok(hit(blueSite, q.x, q.z))
  for (const [x, z] of treesInCourt) assert.ok(hit(blueSite, x, z))
  for (const x of [-4.64, 4.64])
    for (let z = 4; z <= 62; z += 0.25) assert.ok(!hit(blueSite, x, z), [x, z].join())
})
test('tile and masonry use the same pointed arch with a centred apex', () => {
  for (const [t, pt] of [
    [-1, [-2, 6]],
    [0, [0, 9]],
    [1, [2, 6]],
  ])
    assert.deepEqual(pointed(t, 2, 6, 3), pt)
})
