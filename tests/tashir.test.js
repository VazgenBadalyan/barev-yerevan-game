import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { avenuePoint, avenueCoords, tashirStop } from '../src/northPlan.js'
import { makeNetwork } from '../src/streets.js'
import {
  below,
  begin,
  end,
  access,
  portals,
  bays,
  interiorBlocked,
  rideFrame,
  nearestExit,
  inReach,
  coffee,
  stalls,
  displays,
  floorY,
} from '../src/tashirPlan.js'
const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const point = (u, v, y = floorY) => ({ ...avenuePoint(u, v), y })
const open = (p) => !interiorBlocked(p.x, p.z, 0.298, p.y)
test('the map places the player in range of the third canopy', () => {
  const p = { ...tashirStop.walk.at(-1), y: 0 }
  assert.ok(p.visit)
  assert.equal(access(p)?.g.id, 3)
  assert.equal(access(p).up, false)
  assert.ok(!net.solid(p.x, p.z) && !net.contact(p.x, p.z, 0.298))
})
test('each escalator and the lift go both ways with clear, reachable landings', () => {
  assert.equal(portals.length, 7)
  assert.equal(portals.filter((p) => p.lift).length, 1)
  for (const g of portals) {
    for (const up of [true, false]) {
      const a = rideFrame(g, up, 0),
        b = rideFrame(g, up, 1)
      assert.equal(below(a), up)
      assert.equal(below(b), !up)
      const street = up ? b : a,
        inside = up ? a : b
      assert.ok(Math.abs(street.y) < 0.00001)
      assert.equal(inside.y, floorY)
      assert.ok(open(inside))
      assert.ok(!net.solid(street.x, street.z) && !net.contact(street.x, street.z, 0.298))
      assert.equal(access(inside)?.g, g)
      assert.equal(access(inside)?.up, true)
      assert.equal(access(street)?.g, g)
      assert.equal(access(street)?.up, false)
      const [u, v] = avenueCoords(inside)
      assert.equal(nearestExit(v).door, g)
      for (const lane of [-3, 3])
        for (let n = 0; n <= 35; n++) assert.ok(open(point(u + ((lane - u) * n) / 35, v)), g.street)
      let last = a
      for (let n = 1; n <= 100; n++) {
        const p = rideFrame(g, up, n / 100)
        assert.ok((p.y - last.y) * (up ? 1 : -1) >= 0)
        assert.ok(Math.hypot(p.x - last.x, p.y - last.y, p.z - last.z) < 0.17)
        last = p
      }
    }
  }
})
test('both aisles are continuous and wells, counters, outer walls and display cases are solid', () => {
  assert.equal(bays * 2, 70)
  for (const u of [-3, 3])
    for (let v = begin + 1; v < end - 1; v += 0.15) {
      const p = point(u, v)
      assert.ok(below(p) && open(p), [u, v])
      assert.ok(!open(point(6.2, v)))
    }
  for (const g of portals) assert.ok(!open(point(0, g.v)))
  for (const d of displays) assert.ok(!open(point(0, d.v)))
  for (const q of [...stalls, ...coffee]) assert.ok(!open(point(q.u, q.v)))
})
test('the three exhibits, food counters and stalls have reachable interactions', () => {
  for (const [list, kind] of [
    [displays, 'exhibit'],
    [coffee, 'coffee'],
    [stalls, 'stall'],
  ]) {
    for (const d of list) {
      const p = point(d.u ? Math.sign(d.u) * 3.29 : 2, d.v)
      assert.ok(open(p) && !access(p) && inReach(p)?.[kind], kind + ' at ' + d.v)
    }
  }
})
