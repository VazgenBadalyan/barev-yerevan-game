import { westSites } from '../src/kondPlan.js'
import { frame } from '../src/sites.js'
import { furniture } from '../src/streetFurniture.js'
import { campusTap } from '../src/campusCourt.js'
import { courtTap } from '../src/abovyanCourt.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { ground } from '../src/terrain.js'
import {
  invitations,
  invitationAt,
  stampBook,
  taps,
  yerazTaps,
  nearestTap,
  springs,
  workingTap,
} from '../src/invitations.js'
import { tableStory } from '../src/tableStories.js'
import { breakfast } from '../src/charentsPlan.js'
const map = makeNetwork(data)
test('All invitations are distinct and the meal locations are reachable from free roam', () => {
  assert.equal(new Set(invitations.map((q) => q.id)).size, 4)
  for (const q of invitations) {
    if (!q.spot) continue
    const { x, z } = q.spot,
      h = ground(x, z)
    assert.equal(map.contact(x, z, 0.275, h), null, q.id)
    assert.ok(!map.solid(x, z, h), q.id)
    if (!q.prompt) continue
    assert.equal(invitationAt({ x: x + 0.9, z }), q)
    assert.equal(invitationAt({ x: x + 6, z }), undefined)
  }
})
test('The nardi invitation follows the actual table from every side', () => {
  const q = invitations.find((item) => item.id === 'nardi')
  assert.equal(invitationAt(q.spot), q)
  for (const [dx, dz] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) {
    const { x, z } = q.place
    assert.equal(invitationAt({ x: x + dx, z: z + dz }), q)
    assert.equal(invitationAt({ x: x + dx * 2, z: z + dz * 2 }), undefined)
    assert.ok(!map.contact(x + dx, z + dz, 0.275, ground(x + dx, z + dz)))
  }
})
test('Dvin welcomes walk-ins at each glass door and still accepts the curb arrival', () => {
  const q = invitations.find((entry) => entry.id === 'wedding')
  const site = westSites.find((item) => item.key === 'dvin')
  const front = frame(site.x - 6000, site.z + 3000, site.angle)
  assert.equal(invitationAt(q.spot), q)
  assert.equal(invitationAt(q.door), q)
  for (let door = -2; door <= 2; door++) {
    const p = front.world(door * 2.231, 2.3)
    assert.ok(!map.contact(p.x, p.z, 0.275, ground(p.x, p.z)))
    assert.equal(invitationAt(p), q)
  }
  for (const p of [front.world(0, -1), front.world(6, 2), front.world(0, 7)])
    assert.equal(invitationAt(p), undefined)
})
test('Reachable fountains keep their source nodes and fit in the shared draw buffers', () => {
  assert.equal(taps.length, 469 + yerazTaps.length)
  assert.equal(taps.filter((t) => !t.walkUp).length, 359)
  const located = [courtTap, campusTap, ...yerazTaps]
  assert.equal(taps.filter((t) => !located.includes(t)).length, 467)
  assert.ok(taps.includes(courtTap))
  assert.ok(taps.includes(campusTap))
  assert.equal(new Set(taps.map((q) => q.id)).size, taps.length)
  assert.equal(springs.id, 663429310)
  for (const q of taps) {
    assert.ok(map.contains(q.x, q.z))
    assert.equal(nearestTap(q), q)
    assert.ok(workingTap(q.x, q.z))
    if (!located.includes(q))
      assert.ok(
        data.fixtures.some(
          ([k, u, v]) =>
            k === 'drinking_water' && Math.hypot(q.x + 6000 - u * 0.1, q.z - 3000 - v * 0.1) < 0.17,
        ),
      )
    assert.ok(taps.filter((a) => Math.hypot(q.x - a.x, q.z - a.z) < 230).length * 11 <= 512)
    if (q.existing || q.walkUp) continue
    for (const [dx, dz] of [
      [1.4, 0],
      [-1.4, 0],
      [0, 1.4],
      [0, -1.4],
    ]) {
      const x = q.x + dx,
        z = q.z + dz,
        y = ground(x, z)
      assert.ok(!map.solid(x, z, y) && !map.contact(x, z, 0.3, y), String(q.id))
    }
  }
})
test('Every walk-up fountain is reachable on foot without a mission or a second decorative model', () => {
  const walkUps = taps.filter((t) => t.walkUp)
  assert.equal(walkUps.length, 110 + yerazTaps.length)
  const boxes = []
  for (const [kind, u, v] of data.fixtures)
    if (kind === 'drinking_water') furniture(boxes, { kind, x: u / 10 - 6000, z: v / 10 + 3000 })
  assert.equal(boxes.length, 0)
  for (const q of walkUps) {
    const h = ground(q.x, q.z)
    const approach = Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8).some((a) =>
      [0.88, 1.4, 1.9, 2.7, 3.5, 4.4, 5.2, 6.3].every((r) => {
        const x = q.x - Math.sin(a) * r,
          z = q.z + Math.cos(a) * r,
          y = ground(x, z)
        return (
          Math.abs(h - y) < 1.1 &&
          !map.solid(x, z, y) &&
          !map.contact(x, z, 0.34, y) &&
          (r > 1.9 || nearestTap({ x, z }) === q)
        )
      }),
    )
    assert.ok(approach, String(q.id))
  }
})
test('Optional trail counts walk-ups but offers its usual fast-travel stops', () => {
  const b = stampBook()
  const tap = taps.find((t) => t.id === 11512229918)
  assert.equal(nearestTap(tap), tap)
  assert.equal(nearestTap(tap, b.drank).walkUp, undefined)
  assert.equal(b.drank.size, 0)
  b.drink(tap)
  b.drink(tap)
  assert.equal(b.drank.size, 1)
})
test('The trail counts distinct stops and pays once per play session', () => {
  const b = stampBook()
  assert.equal(b.drink(springs), false)
  assert.equal(b.drink(springs), false)
  assert.equal(b.drank.size, 1)
  assert.equal(b.drink(nearestTap(springs, b.drank)), false)
  assert.equal(b.drink(nearestTap(springs, b.drank)), true)
  assert.equal(b.drink(springs), false)
  assert.ok(b.done.has('water'))
  assert.ok(!b.stamp('water') && !b.stamp('missing'))
})
test('Retired invitations cannot award stamps', () => {
  for (const id of ['family', 'khash', 'gata', 'breakfast']) assert.equal(stampBook().stamp(id),false)
})
test('Kond no longer starts a table mission on approach', () => {
  assert.equal(invitationAt({ x: -7060.67, z: 3284.21 }), undefined)
})
test('Khash needs three separate timings and a missed scoop is recoverable', () => {
  const s = tableStory('khash')
  assert.equal(s.choose(0, 0), false)
  const zones = []
  for (let i = 0; i < 3; i++) {
    s.tick(0.5)
    zones.push(s.view.target[0])
    assert.ok(s.choose(0, zones[i]))
  }
  assert.equal(new Set(zones).size, 3)
  assert.ok(s.complete)
  assert.equal(s.stars, 2)
})
