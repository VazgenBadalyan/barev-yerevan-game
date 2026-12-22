import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { ground } from '../src/terrain.js'
import { bakery, pickup, atBakery, cartHit, delivery, stops } from '../src/cakePlan.js'
import { reception } from '../src/weddingStory.js'

test('The Paronyan cart can be visited from the pavement and the car has both legs to Dvin', () => {
  const map = makeNetwork(data)
  const { x, z } = bakery.origin
  assert.ok(cartHit(x, z, 0.3, ground(x, z)))
  const baker = bakery.world(-0.49, -0.76)
  assert.ok(cartHit(baker.x, baker.z, 0.3, ground(baker.x, baker.z)))
  for (const lateral of [-1.6, 0, 1.6]) {
    const p = bakery.world(lateral, 1.55)
    const y = ground(p.x, p.z)
    assert.ok(atBakery({ ...p, y }))
    assert.ok(!cartHit(p.x, p.z, 0.3, y))
    assert.ok(!map.contact(p.x, p.z, 0.3, y))
    assert.ok(!atBakery({ ...p, y: y + 4 }))
  }
  assert.ok(!atBakery({ ...pickup, y: 0 }))
  assert.ok(map.route(pickup, stops[0]).length > 2)
  assert.ok(map.route(stops[0], stops[1]).length > 2)
})

test('A failed delivery can bring gata to Dvin, with no stars or tip. Retrying starts fresh.', () => {
  const d = delivery(true)
  for (let i = 0; i < 60 * 18; i++) d.step(1 / 60, pickup, 23, 1.7, 0, 1)
  assert.equal(d.s.layers, 0)
  assert.equal(d.finish(), false)
  assert.equal(d.s.stars + d.s.tip, 0)
  assert.equal(reception(d.s.layers).tiers, 0)
  const fresh = delivery()
  assert.equal(fresh.s.layers, 3)
  assert.equal(fresh.s.damage, 0)
  assert.equal(fresh.s.left, 100)
})

test('A lost top tier carries over to dessert. Recovery still requires a stop at Dvin.', () => {
  const d = delivery()
  for (let i = 0; i < 60 * 4; i++) d.step(1 / 60, pickup, 23, 1.7, 0, 1)
  assert.equal(d.s.layers, 2)
  const visit = (p) => d.step(1 / 60, p, 0, 0, 0, 1)
  stops.forEach(visit)
  assert.ok(d.s.ready)
  d.recover()
  assert.ok(!d.finish())
  visit(stops[1])
  assert.ok(d.finish())
  assert.equal(d.s.tip, 1000)
  assert.equal(reception(d.s.layers).tiers, 2)
})
