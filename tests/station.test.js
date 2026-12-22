import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import {
  makeNetwork,
  tigran,
  khorenatsi,
  pins,
  distance,
  insidePolygon,
  east,
  south,
} from '../src/streets.js'
import {
  centralPool,
  southShops as counters,
  southSites,
  stationTaxis,
  stationWalks,
} from '../src/stationPlan.js'
import { southFace, southernHouse } from '../src/southHomes.js'
import { frame } from '../src/sites.js'
import { civicIds, civicParking } from '../src/civicPlan.js'
import { checkFront } from './checkFront.js'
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
test('street models follow the three mapped address labels', () => {
  for (const [en, n] of [
    ['Tigran Mets Avenue', 155],
    ['Movses Khorenatsi Street', 341],
    ['Sasuntsi Davit Street', 82],
  ]) {
    const buildings = net.blocks.filter((b) => b.profile.en === en)
    assert.equal(buildings.length, n)
    for (const b of buildings) {
      if (civicIds.has(b.id)) continue
      const q = southernHouse(b.id, b.profile, b.h)
      if (b.profile.floors) assert.equal(q.floors, b.profile.floors)
      checkFront(b, (id, primary, w) => southFace(q, primary, w))
    }
  }
  assert.equal(southernHouse(1, { en: 'Abovyan Street' }, 26), null)
})
test('the fountain is solid, actors and taxi spaces are clear', () => {
  assert.ok(insidePolygon(net.stationPool, centralPool.x, centralPool.z))
  assert.ok(net.solid(centralPool.x, centralPool.z))
  for (const [, x, z, u, v] of stationWalks)
    clear(
      [
        { x: x + east, z: z + south },
        { x: u + east, z: v + south },
      ],
      'station walk',
    )
  for (const { x, z } of stationTaxis) {
    const n = net.nearest(x, z)
    assert.ok(n.d > n.edge.street.w / 2 + 1.1)
    for (const a of [-1.97, 0, 1.97]) assert.ok(!net.contact(x, z + a, 1.15) && !net.solid(x, z + a))
  }
})
test('landmark fronts face out of their footprints at the assigned height', () => {
  assert.equal(southSites.length, 11)
  for (const q of southSites) {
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
test('routes from Cascade reach clear pavement and the market and restaurant counters', () => {
  const stops = [...tigran, ...khorenatsi]
  assert.equal(stops.length, 36)
  const parked = civicParking(net, [...new Set([...pins, ...stops])])
  for (const q of stops) {
    const p = q.walk.at(-1),
      d = q.entrance || p,
      c = q.curb || d,
      drop = net.nearest(c.x, c.z, true)
    assert.ok(net.route(pins[2], drop).length, q.name)
    const near = net.nearest(p.x, p.z)
    assert.ok(near.d - near.edge.street.w / 2 > 0.49, q.name)
    assert.ok(
      parked.every((c) => distance(c, p) > 7.99),
      q.name,
    )
    clear([drop, d, p], q.name)
    if (q.cafe) {
      assert.ok(q.cafe.items.length >= 2)
      assert.ok(distance(q.entrance, q.cafe) < 0.01)
    }
  }
  for (const q of counters) {
    assert.ok(
      data.shops.some(([id, x, z]) => id === q.id && Math.hypot(q.x - x / 10, q.z - z / 10) < 0.36),
      q.name,
    )
  }
})
