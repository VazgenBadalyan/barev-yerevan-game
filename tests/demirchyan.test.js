import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, east, south, kozern } from '../src/streets.js'
import { hillsideHomes, hillsideHouse, hillsideFace } from '../src/demirchyanHomes.js'
import {
  gardenLane,
  vineSteps,
  vineRun,
  vineRise,
  vineLength,
  landing,
  trees,
  residents,
  backStreetCars,
  grill,
  alleyFloor,
} from '../src/hillsidePlan.js'
import { cookout, sprayCoals, atGrill, brazier } from '../src/khorovats.js'
import { ground, tyreSurface } from '../src/terrain.js'
import { checkFront } from './checkFront.js'
const map = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('Both streets have plans for every wall, including the separate halves of 17', () => {
  const pieces = map.blocks.filter((b) => /^(Derenik Demirchyan|Proshyan) Street$/.test(b.profile.en))
  assert.equal(pieces.length, 85)
  for (const b of pieces) if (b.id !== 1047606733) assert.ok(hillsideHomes.has(b.id), String(b.id))
  const seen = new Set(),
    halves = []
  for (const b of map.blocks) {
    const q = hillsideHouse(b)
    if (!q) continue
    assert.equal(q.faces.length, b.pts.length, String(q.id))
    assert.ok(q.faces[q.front].length > q.door, String(q.id))
    let edge = 0
    checkFront(b, () => hillsideFace(q, edge++))
    seen.add(q.id)
    if (q.id === 82683516) halves.push(q.faces)
  }
  assert.equal(seen.size, hillsideHomes.size)
  assert.equal(halves.length, 2)
  assert.notDeepEqual(...halves)
})
test('Vine stair treads climb on the west axis. Keep the centre of the passage walkable', () => {
  const start = kozern.find((q) => q.name === 'Vine stairs')
  let y = ground(start.x, start.z)
  const wheel = {}
  assert.equal(vineSteps.length, 7)
  for (const [i, startAt] of vineSteps.entries()) {
    const { x, z } = gardenLane.world(startAt + vineRun * 0.5, 0)
    assert.ok(Math.abs(z - start.z) < 0.001 && x < start.x)
    const h = ground(x, z)
    assert.ok(h > y && h - y < 0.24)
    assert.equal(h, landing(i))
    tyreSurface(x, z, wheel)
    assert.equal(wheel.floor, h + 0.008)
    assert.equal(wheel.gradeX, vineRise / vineRun)
    const next = vineSteps[i + 1] ?? vineLength
    if (next - startAt > 1) {
      for (let u = startAt + vineRun + 0.03; u < next; u += 0.21) {
        const p = gardenLane.world(u, 0)
        assert.equal(ground(p.x, p.z), h)
        tyreSurface(p.x, p.z, wheel)
        assert.equal(wheel.floor, h + 0.008)
        assert.equal(wheel.gradeX, 0)
      }
    }
    assert.ok(!map.solid(x, z) && !map.contact(x, z, 0.452, h))
    for (const [, a, b, u, v] of residents)
      if (x - east >= Math.min(a, u) && x - east <= Math.max(a, u))
        assert.ok(Math.min(Math.abs(b + 412), Math.abs(v + 412)) > 0.62)
    y = h
  }
  assert.equal(alleyFloor(start.x, start.z), null)
})
test('New people, trees and parked cars fit beside the mapped streets and clear the eleven arrivals', () => {
  for (const [x, z] of trees) {
    const a = map.nearest(x + east, z + south)
    assert.ok(!map.contact(x + east, z + south, 0.3) && a.d > a.edge.street.w / 2 + 0.15)
  }
  for (const [, x, z, u, v] of residents)
    for (let i = 0; i <= 40; i++) {
      let a = x + ((u - x) * i) / 40,
        b = z + ((v - z) * i) / 40
      assert.ok(!map.contact(a + east, b + south, 0.452))
      assert.ok(trees.every(([c, d]) => Math.hypot(a - c, b - d) > 0.74))
    }
  for (const [x, z, , yaw = 0.012] of backStreetCars)
    for (let j = -1; j <= 1; j++)
      assert.ok(!map.contact(east + x + Math.sin(yaw) * 1.4 * j, south + z + Math.cos(yaw) * 1.4 * j, 1))
  for (const p of kozern.slice(2, 13)) {
    const curb = map.nearest(p.x, p.z)
    for (let i = 0; i <= 60; i++) {
      const u = curb.x + ((p.x - curb.x) * i) / 60 - east,
        v = curb.z + ((p.z - curb.z) * i) / 60 - south
      assert.ok(
        trees.every(([x, z]) => Math.hypot(u - x, v - z) > 0.74),
        p.name,
      )
      assert.ok(
        backStreetCars.every(([x, z]) => Math.abs(x - u) > 1.54 || Math.abs(z - v) > 2.9),
        p.name,
      )
    }
  }
})
test('The Vardavar spray reaches the coals from the visit point and respects blocking objects', () => {
  const p = kozern.find((q) => q.name === 'Khorovats')
  assert.ok(atGrill(p))
  assert.ok(!atGrill(grill.world(0, -2)))
  const origin = { x: p.x, z: p.z, y: ground(p.x, p.z) + 1.42 }
  const dx = brazier.x - origin.x,
    dy = brazier.y - origin.y,
    dz = brazier.z - origin.z,
    d = Math.hypot(dx, dy, dz)
  const dir = { x: dx / d, y: dy / d, z: dz / d }
  assert.ok(Math.abs(sprayCoals(origin, dir, 18) - d) < 0.001)
  assert.equal(sprayCoals(origin, dir, d / 2), null)
  assert.equal(sprayCoals(origin, { x: 0, y: 1, z: 0 }, 18), null)
})
test('Grill rewards two timed turns with a water hit between them only once', () => {
  const c = cookout()
  c.tap(0)
  assert.equal(c.splash(1), undefined)
  c.tap(1.56)
  assert.equal(c.phase, 'flare')
  assert.equal(c.tap(1.79), undefined)
  c.splash(2)
  assert.equal(c.phase, 'turn')
  assert.equal(c.splash(2.3), undefined)
  const finish = c.tap(3.19)
  assert.equal(finish.reward, 1500)
  assert.equal(c.tap(3.24), undefined)
  c.update(6, true)
  assert.ok(!c.active)
})
test('Abandoned, late and overcooked skewers pay nothing and allow a retry', () => {
  const c = cookout()
  c.tap(0)
  c.tap(0.45)
  assert.equal(c.phase, 'turn')
  assert.ok(!c.update(3, true).reward)
  c.tap(4)
  c.tap(5.56)
  assert.ok(!c.update(11, true).reward)
  c.tap(12)
  c.update(12.11, false)
  assert.equal(c.phase, 'idle')
})
