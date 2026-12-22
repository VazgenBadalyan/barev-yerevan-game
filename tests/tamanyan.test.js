import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, distance } from '../src/streets.js'
import { hill, arcadeBlock } from '../src/sites.js'
import { checkFront } from './checkFront.js'
import { tamanyanHomes, tamanyanFace } from '../src/tamanyanHomes.js'
import {
  flats,
  atDoor,
  floorAt,
  canWalk,
  negotiate,
  readLease,
  positions,
  stairsHeight,
} from '../src/rentPlan.js'
import { basketCourts, freeThrows } from '../src/yardShot.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const building = (id) => net.blocks.find((b) => b.id === id)
test('Each numbered Tamanyan footprint has a distinct plan or the walkable arcade', () => {
  const row = net.blocks.filter((b) => b.profile?.en === 'Tamanyan Street')
  assert.equal(row.length, 8)
  for (const b of row) assert.ok(tamanyanHomes.has(b.id) || b.id === arcadeBlock)
  for (const [id, plan] of tamanyanHomes) {
    const b = building(id)
    for (const k of Object.keys(plan.faces)) assert.ok(k < b.pts.length)
    let edge = 0
    checkFront(b, () => tamanyanFace(id, edge++))
  }
})
test('The rental entrances meet the correct courtyard doors and open toward the sculpture garden', () => {
  for (const [i, f] of flats.entries()) {
    const b = building(f.id)
    const row = tamanyanFace(f.id, 2).row
    assert.equal(row.indexOf('d'), (row.length - 1) / 2)
    const [a, c] = b.pts.slice(2, 4)
    const at = f.site.world(0, f.depth + 8.26)
    assert.ok(distance(at, { x: (a.x + c.x) / 2, z: (a.z + c.z) / 2 }) < 0.01)
    assert.equal(atDoor(f.doorstep), i)
    assert.equal(atDoor(f.start), -1)
    for (let j = 0; j <= 40; j++) {
      const { x, z } = f.site.world(0, f.depth + 9.28 + (j * 8.3) / 40)
      assert.ok(!net.contact(x, z, 0.47) && !net.solid(x, z))
    }
    const outside = f.site.world(0, -1.65)
    assert.equal(net.solid(outside.x, outside.z), false)
    const cross = f.site.world(0, -29)
    assert.ok(Math.abs(hill.local(cross.x, cross.z).x) < 1)
  }
})
test('Both stairs are continuous to the window, with a narrow landing and solid furniture', () => {
  for (const f of flats) {
    const boxes = Object.values(positions(f))
    let prev = 0
    for (let z = f.depth + 7.86; z > 0.5; z -= 0.032) {
      assert.ok(canWalk(f, 0, z, boxes))
      const h = floorAt(f, z)
      assert.ok(h >= prev && h - prev < 0.03)
      prev = h
    }
    assert.equal(prev, stairsHeight)
    for (const [x, z] of boxes) assert.equal(canWalk(f, x, z, boxes), false)
    assert.ok(!canWalk(f, 0, 0.31, boxes) && !canWalk(f, 0.91, f.depth, boxes))
  }
})
test('Comparing listings improves the final counter and only valid leases persist', () => {
  for (const [index, f] of flats.entries()) {
    const solo = negotiate(f, 175, false),
      pair = negotiate(f, 175, true)
    assert.ok(!solo.deal && pair.counter < solo.counter)
    const deal = negotiate(f, pair.counter, true)
    assert.ok(deal.deal && deal.bonus > negotiate(f, 250, true).bonus)
    const lease = { index, price: deal.price }
    assert.deepEqual(readLease(JSON.stringify(lease)), lease)
  }
  for (const x of ['{', 'null', '{}', '{"index":-1,"price":250}', '{"index":0,"price":185}'])
    assert.equal(readLease(x), null)
})
test('Each free throw is aimed at the correct ring, including both directions behind No. 2', () => {
  const game = freeThrows()
  let now = 1
  for (const { pitch, throwMark: p, hoop } of basketCourts) {
    assert.equal(game.angle(p), pitch.angle)
    assert.equal(game.zone(p), true)
    assert.ok(!net.contact(p.x, p.z, 0.46))
    game.tap(p, now)
    now += Math.PI / 7.14
    game.tap(p, now)
    const [x, y, z] = game.ball(now + 1.21)
    assert.ok(Math.hypot(x, z + hoop) < 0.01 && Math.abs(y - 3.05) < 0.01)
    assert.ok(game.update(p, now + 1.26, true)?.hit)
    now += 3
    game.update(p, now, true)
  }
})
