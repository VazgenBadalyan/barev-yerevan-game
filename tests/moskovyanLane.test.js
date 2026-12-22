import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { plotVisit } from '../src/plotVisit.js'
import { ground } from '../src/terrain.js'
import { arabkirArea, adontsDrop } from '../src/sites.js'
import { komitas } from '../src/komitasPlan.js'
import { niva, serviceAxles } from '../src/serviceFleet.js'
import { bakeryStop, terraceStop, laneParking, lanePlanting } from '../src/moskovyanLane.js'
const map = makeNetwork(data)
test('The theatre lane has two reachable counters on their mapped blocks', () => {
  for (const s of [bakeryStop, terraceStop]) {
    assert.ok(map.blocks.some((b) => b.id === s.id))
    assert.ok(s.cafe.items.length >= 2)
    for (const { x, z } of [s.entrance, ...s.walk]) {
      const y = ground(x, z)
      assert.ok(!map.contact(x, z, 0.275, y) && !map.solid(x, z, y))
    }
  }
  assert.deepEqual(
    bakeryStop.cafe.items.find((a) => a[0] === 'Gata & coffee'),
    ['Gata & coffee', 1100, 45],
  )
})
test('Moskovyan 9 leaves the street camera and both approaches clear of trunks', () => {
  const block = map.blocks.find((b) => b.id === 137377151)
  const view = plotVisit(map, block)
  assert.equal(view.face, 0)
  for (const [x, z] of lanePlanting) {
    const dx = x - 6000 - view.x
    const dz = z + 3000 - view.z
    const along = Math.max(0, Math.min(6, dx * Math.sin(view.yaw) + dz * Math.cos(view.yaw)))
    assert.ok(Math.hypot(dx - along * Math.sin(view.yaw), dz - along * Math.cos(view.yaw)) > 2)
    for (const door of block.profile.entrances) {
      const u = x - 6000 - door.x
      const v = z + 3000 - door.z
      if (Math.hypot(u, v) < 13) assert.ok(Math.abs(u * door.nz - v * door.nx) > 1.3)
    }
  }
})
test('The theatre lane keeps cars and planted areas clear of buildings', () => {
  for (const [x, z, a] of laneParking) {
    for (const u of [-0.95, 0, 0.95])
      for (const v of [-2.31, 0, 2.31]) {
        const X = x - 6000 + Math.cos(a) * u + Math.sin(a) * v,
          Z = z + 3000 - Math.sin(a) * u + Math.cos(a) * v
        assert.ok(!map.solid(X, Z, ground(X, Z)))
      }
  }
  for (const [x, z] of lanePlanting) assert.ok(!map.solid(x - 6000, z + 3000, ground(x - 6000, z + 3000)))
})
test('Three-door Niva wheel spacing, roof and plate offsets are independent of the SUV', () => {
  const axles = serviceAxles(niva)
  assert.equal(axles.length, 4)
  assert.ok(Math.abs(axles[0].z - axles[2].z - 2.2) < 0.001)
  assert.ok(niva.roof > 1.6 && niva.plate[0] < 2)
})
test('The Arabkir note covers Komitas Avenue and Adonts without treating central Yerevan as approximate Arabkir', () => {
  for (const q of [...komitas, adontsDrop]) assert.equal(arabkirArea(q), true, q.name)
  for (const q of [bakeryStop, terraceStop, { x: -6040, z: 3600 }, { x: -5960, z: 2170 }])
    assert.equal(arabkirArea(q), false)
})
