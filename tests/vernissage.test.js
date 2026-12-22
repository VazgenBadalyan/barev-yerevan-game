import { abovyanHeights } from '../src/republicPlan.js'
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, vernissage, pins, distance, insidePolygon, east, south } from '../src/streets.js'
import { aramSites, aramCounters, aramHomes, aramFace } from '../src/aramPlan.js'
import { civicIds, civicParking } from '../src/civicPlan.js'
import { frame } from '../src/sites.js'
import { oldTown } from '../src/oldTownPlan.js'
import { checkFront } from './checkFront.js'
import { market, bazaar, runs, marketLeg, marketWalks, passages } from '../src/vernissagePlan.js'
import {
  galleryShops,
  access,
  inReach,
  floorY,
  interiorBlocked,
  rideFrame,
  stalls,
} from '../src/tashirPlan.js'
import { avenuePoint, avenueCoords } from '../src/northPlan.js'
const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
function clear(path, name) {
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 1],
      b = path[j],
      n = Math.ceil(distance(a, b) / 0.24) || 1
    for (let k = 0; k <= n; k++) {
      const x = a.x + ((b.x - a.x) * k) / n,
        z = a.z + ((b.z - a.z) * k) / n
      assert.ok(!net.solid(x, z) && !net.contact(x, z, 0.452), name + ' at ' + [x - east, z - south])
    }
  }
}
test('Aram and Pavstos Buzand frontages have building assignments and valid trim', () => {
  for (const [name, n] of [
    ['Aram Street', 26],
    ['Aram Street lane', 4],
    ['Pavstos Buzand Street', 32],
  ]) {
    const blocks = net.blocks.filter((b) => b.profile.en === name)
    assert.equal(blocks.length, n)
    for (const b of blocks)
      assert.ok(
        [civicIds, aramHomes, oldTown, abovyanHeights].some((m) => m.has(b.id)),
        String(b.id),
      )
  }
  const seen = new Set()
  for (const b of net.blocks.filter((b) => aramHomes.has(b.id))) {
    checkFront(b, aramFace)
    seen.add(b.id)
  }
  assert.deepEqual(seen, new Set(aramHomes.keys()))
})
test('eight bespoke frontages align with the outer face of the corresponding street footprint', () => {
  assert.equal(aramSites.length, 8)
  for (const q of aramSites) {
    const b = net.blocks.find((b) => b.id === q.id)
    assert.equal(q.height, b.h, q.name)
    const site = frame(east + q.x, south + q.z, q.angle)
    for (const sign of [-1, 1]) {
      const p = site.world(0, 0.674 * sign)
      assert.equal(insidePolygon(b.pts, p.x, p.z), sign < 0, q.name)
    }
  }
})
test('route from Cascade reaches a clear pavement for each visit and each ordering position', () => {
  assert.equal(vernissage.length, 31)
  const parking = civicParking(net, [...new Set([...pins, ...vernissage])])
  for (const q of vernissage) {
    const p = q.walk.at(-1),
      d = q.curb || q.entrance || (q.gallery ? q : p),
      drop = net.nearest(d.x, d.z, true)
    assert.ok(net.route(pins[2], drop).length, q.name)
    const near = net.nearest(p.x, p.z)
    assert.ok(near.d - near.edge.street.w / 2 > 0.49, q.name)
    assert.ok(
      parking.every((c) => distance(p, c) > 7.99),
      q.name,
    )
    clear(q.market || q.gallery ? [drop, ...q.walk] : [drop, d, p], q.name)
  }
  for (const q of aramCounters) {
    assert.equal(
      data.shops.filter(([id, x, z]) => id === q.id && Math.hypot(q.x - x / 10, q.z - z / 10) < 0.36).length,
      1,
      q.name,
    )
    const entry = vernissage.find((p) => p.id === q.id),
      p = entry.walk[0]
    assert.equal(entry.cafe.items.length, 2)
    assert.ok(distance(entry.entrance, entry.cafe) < 0.01)
    const d = distance(p, entry.cafe)
    assert.ok(
      distance({ x: p.x + d * Math.sin(p.yaw), z: p.z - d * Math.cos(p.yaw) }, entry.cafe) < 0.25,
      q.name,
    )
  }
})
test('market has solid stalls, through-walks and a clear centre on both sides of the sales hut', () => {
  assert.equal(runs.length, 31)
  for (const { x, start, end } of runs) {
    const p = market.world(x, (start + end) * 0.5)
    assert.ok(net.solid(p.x, p.z))
  }
  for (const v of passages) clear([market.world(-9.8, v), market.world(9.8, v)], 'passage ' + v)
  for (const { p, q, speed } of marketWalks) if (speed) clear([p, q], 'market walkers')
  for (const stop of bazaar) {
    const d = stop.walk.at(-1)
    for (const q of bazaar) clear(marketLeg(q.walk.at(-1), d), q.name + ' to ' + stop.name)
    for (const x of [-9.8, 0, 9.8])
      for (const v of [44, 77, 91, 142, 185, 193, 217, 233, 263, 302, 321]) {
        clear(marketLeg(market.world(x, v), d), stop.name)
      }
  }
})
test('the fifth Tashir escalator leads to both home decor stalls on the same side', () => {
  const g = access({ ...galleryShops.walk.at(-1), y: 0 }).g
  assert.equal(g.id, 5)
  const p = rideFrame(g, false, 1)
  assert.equal(p.y, floorY)
  for (const booth of stalls.filter((d) => d.craft)) {
    const a = { ...avenuePoint(avenueCoords(p)[0], booth.v), y: floorY }
    assert.equal(inReach(a).craft, booth.craft)
    assert.ok(!access(a))
    for (let i = 0; i <= 300; i++)
      assert.ok(!interiorBlocked(p.x + ((a.x - p.x) * i) / 300, p.z + ((a.z - p.z) * i) / 300, 0.291, floorY))
  }
})
