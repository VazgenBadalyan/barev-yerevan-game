import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import {
  makeNetwork,
  kingPap,
  shahumyan,
  pins,
  distance,
  insidePolygon,
  east,
  south,
} from '../src/streets.js'
import { centreShops, centreSites } from '../src/centrePlan.js'
import { centreHouse, centreFace } from '../src/centreHomes.js'
import { ground } from '../src/terrain.js'
import { basinFloor, waterSurface } from '../src/basin.js'
import { garden, pools, flame, inShahumyan, gardenWalkers, waterLevel } from '../src/shahumyanPlan.js'
import { frame } from '../src/sites.js'
import { civicIds } from '../src/civicPlan.js'
import { checkFront } from './checkFront.js'
import { addressIndex, key } from '../src/address.js'
import { winter } from '../src/season.js'

// The pools and fountains have water in summer.
winter.value = 0
const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
function clear(path, name, y = 0) {
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 1],
      b = path[j],
      n = Math.ceil(distance(a, b) / 0.093) || 1
    for (let k = 0; k <= n; k++) {
      const x = a.x + ((b.x - a.x) * k) / n,
        z = a.z + ((b.z - a.z) * k) / n,
        h = ground(x, z, y)
      const here = name + ' at ' + [x - east, z - south, h]
      assert.ok(!net.solid(x, z, h) && !net.contact(x, z, 0.452, h), here)
      assert.ok(Math.abs(h - y) < 0.325, here)
      y = h
    }
  }
  return y
}
test('central houses use their mapped fronts and recorded levels', () => {
  let count = 0
  for (const b of net.blocks) {
    const plan = centreHouse(b.id, b.profile, b.h)
    if (!plan || civicIds.has(b.id)) continue
    count++
    if (b.profile.floors) assert.equal(plan.floors, b.profile.floors)
    checkFront(b, (id, primary, w) => centreFace(plan, primary, w))
  }
  assert.ok(count > 170)
})
test('fifteen central buildings face outwards from their original walls', () => {
  assert.equal(centreSites.length, 15)
  for (const q of centreSites) {
    const pieces = net.blocks.filter((b) => b.id === q.id)
    for (const b of pieces) assert.equal(b.h, q.height, q.name)
    const site = frame(east + q.x, south + q.z, q.angle)
    for (const sign of [-1, 1]) {
      const p = site.world(0, 0.674 * sign)
      assert.equal(
        pieces.some((b) => insidePolygon(b.pts, p.x, p.z)),
        sign < 0,
        q.name,
      )
    }
  }
})
test('the Cascade connects to King Pap and Shahumyan, the garden path and cafe doors', () => {
  const stops = [...kingPap, ...shahumyan]
  assert.equal(stops.length, 70)
  assert.ok(kingPap.find((p) => p.name === 'The Square Restaurant Terrace')?.cafe)
  for (const name of ['Amiryan 15', 'Amiryan arch', 'Amiryan courtyard', 'Blue glass'])
    assert.equal(kingPap.filter((q) => q.name === name).length, 1, name)
  for (const q of stops) {
    const p = q.lookout || q.walk.at(-1)
    const anchor = q.curb || (q.viaView ? p : q.entrance) || q.walk[0]
    const drop = net.nearest(anchor.x, anchor.z, true)
    assert.ok(net.route(pins[2], drop).length, q.name)
    const near = net.nearest(p.x, p.z)
    assert.ok(near.d - near.edge.street.w / 2 > 0.49, q.name)
    const path = q.entrance ? (q.viaView ? [p, q.entrance] : [q.entrance, p]) : q.walk
    // The stops on the Saryan slope start above the level of the square.
    clear([drop, ...path], q.name, ground(drop.x, drop.z))
    if (q.cafe) {
      assert.ok(q.cafe.items.length >= 2)
      assert.ok(distance(q.cafe, q.entrance) < 0.01)
    }
  }
  for (const q of centreShops)
    assert.ok(
      data.shops.some(([id, x, z]) => id === q.id && Math.hypot(q.x - x / 10, q.z - z / 10) < 0.36),
      q.name,
    )
})
test('all six basins are shallow and crossable while the brazier remains solid', () => {
  assert.equal(pools.length, 6)
  assert.equal(
    pools.reduce((n, p) => n + p.rows * 11, 0),
    2750,
  )
  const brazier = garden.world(flame.x, flame.z)
  assert.ok(net.solid(brazier.x, brazier.z))
  for (const { x, z, d } of pools) {
    const a = garden.world(x, z)
    assert.ok(inShahumyan(a))
    assert.ok(!net.solid(a.x, a.z))
    assert.equal(waterSurface(a.x, a.z), 0.302)
    const rim = garden.world(x, z + d / 2)
    assert.ok(!net.contact(rim.x, rim.z, 0.453, 0))
    assert.equal(basinFloor(rim.x, rim.z), 0.384)
  }
  for (const x of [28, 61, 101.49, 173]) clear([garden.world(x, -7), garden.world(x, 7)], 'Crosswalk ' + x)
  const tour = shahumyan[0]
  assert.equal(tour.walk[0], tour.lookout)
  assert.equal(tour.walk.at(-1), shahumyan[3].walk.at(-1))
})
test('English and Armenian address search understands both street names', () => {
  const { matches } = addressIndex(net)
  for (const n of [3, 5, 6, 9, 11, 12, 27]) {
    const e = matches.get(key('King Pap ' + n))
    assert.ok(e)
    for (const street of ['Amiryan', 'King Pap', 'Ամիրյան', 'Պապ Թագավորի'])
      assert.equal(matches.get(key(n + ' ' + street))?.id, e.id, street + ' ' + n)
  }
})

test('garden pedestrians use the paths and water sound falls away at the kerb', () => {
  for (const [, x, z, u, v] of gardenWalkers)
    clear([garden.world(x, z), garden.world(u, v)], 'Garden walkers')
  assert.ok(waterLevel(garden.world(80, 4)) > 0.7)
  assert.ok(waterLevel(garden.world(80, 4)) > waterLevel(garden.world(80, 12)))
  assert.equal(waterLevel(garden.world(80, 25)), 0)
  assert.equal(waterLevel(pins[2]), 0)
})
