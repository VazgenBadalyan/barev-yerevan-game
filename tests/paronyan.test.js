import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { east, south, distance, makeNetwork, kond } from '../src/streets.js'
import { checkFront } from './checkFront.js'
import { paronyanHouse, paronyanFace, paronyanHomes } from '../src/paronyanHomes.js'
import walls from '../src/paronyanWalls.json' with { type: 'json' }
import { civicIds } from '../src/civicPlan.js'
import { elevation } from '../src/elevation.js'
import { ground } from '../src/terrain.js'
import { addressIndex, key } from '../src/address.js'
import {
  westVisits,
  westResidents,
  westPlanting,
  bellVisit,
  belfry,
  inBelfry,
  hayasa,
  onHayasaSteps,
  president,
  hotelLift,
  lookoutLift,
  onTerrace,
  hotelPool,
  deckY,
} from '../src/paronyanPlan.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('Paronyan, Dzorapi, Leo and both hotel wings have wall plans which fit the mapped buildings', () => {
  // There is a second Hakob Paronyan Street west of the Hrazdan.
  // Keep the full 108-building test within the original neighbourhood.
  const streets = net.blocks.filter((b) => /^(Hakob Paronyan|Dzorapi|Leo) Street$/i.test(b.profile.en))
  const pieces = streets.filter((b) => b.pts[0].x > -10000)
  assert.ok(streets.some((b) => b.id === 1041972915 && b.pts[0].x < -14000 && b.profile.en === 'Hakob Paronyan Street'))
  assert.equal(pieces.length, 108)
  assert.equal(pieces.filter((b) => civicIds.has(b.id)).length, 2)
  for (const b of pieces) assert.ok(civicIds.has(b.id) || paronyanHomes.has(b.id))
  const planned = net.blocks.filter((b) => paronyanHomes.has(b.id))
  assert.equal(planned.length, 108)
  for (const b of planned) {
    const q = paronyanHouse(b)
    if (b.profile.floors) assert.equal(q.floors, b.profile.floors)
    assert.equal(walls[b.id].length, b.pts.length)
    assert.ok(walls[b.id][q.edge] > 0, String(b.id))
    let k = 0
    checkFront(b, (id, primary, w) => paronyanFace(q, k++, w))
  }
})
test('Paronyan 28 and 28Ա meet at one cornice above the lane', () => {
  const main = net.blocks.find((b) => b.id === 98621080)
  const wing = net.blocks.find((b) => b.id === 1181116177)
  assert.equal(main.profile.floors, 10)
  assert.equal(wing.profile.floors, 0)
  assert.equal(wing.h, main.h)
  assert.deepEqual(wing.pts[2], main.pts[2])
  assert.deepEqual(wing.pts[3], main.pts[1])
})
test('Kond tab and address lookups lead to the intended façades', () => {
  const index = addressIndex(net)
  assert.equal(westVisits.length, 19)
  for (const q of westVisits) assert.ok(kond.includes(q))
  for (const [query, name] of [
    ['Dzorapi 72', 'President Hotel'],
    ['Leo 54', 'Hayasa Hotel'],
    ['Hakob Paronyan 21', 'Nairi Medical Center'],
    ['Leo 1', 'Leo tower'],
  ]) {
    const item = index.matches.get(key(query))
    assert.ok(item, query)
    assert.equal(index.locate(item).name, name)
  }
})
function margin(x, z) {
  const r = net.nearest(x, z)
  return r.d - r.edge.street.w / 2
}
test('Pedestrians stay on the pavement clear of the pool, the road and the additional trees', () => {
  for (const [u, v] of westPlanting) {
    const x = u + east,
      z = v + south
    assert.ok(margin(x, z) > 0.7 && !net.solid(x, z), [u, v].join(','))
  }
  for (const [site, , u, v, a, b] of westResidents) {
    for (let j = 0; j <= 150; j++) {
      const p = site.world(u + ((a - u) * j) / 150, v + ((b - v) * j) / 150)
      const { x, z } = p,
        h = ground(x, z)
      assert.ok(!net.solid(x, z, h) && !net.contact(x, z, 0.49, h) && margin(x, z) > 0.72)
      for (let [s, t] of westPlanting) assert.ok(distance(p, { x: east + s, z: south + t }) > 0.89)
    }
  }
})
test('The bell opening is passable all the way to the church door but each pier is solid', () => {
  const a = bellVisit.lookout
  assert.ok(!inBelfry(a))
  for (let k = 0; k <= 222; k++) {
    const x = a.x + Math.sin(a.yaw) * k * 0.1,
      z = a.z - Math.cos(a.yaw) * k * 0.1
    const y = ground(x, z)
    assert.ok(!net.solid(x, z, y) && !net.contact(x, z, 0.47, y))
    if (k > 146 && k < 212) assert.ok(inBelfry({ x, z }))
  }
  for (let i of [-1, 1])
    for (let j of [-1, 1]) {
      const p = belfry.world(-0.294 + i * 2.295, 4.68 + j * 2.264)
      assert.ok(net.solid(p.x, p.z, 18.8))
    }
})
test('Terrace, loungers and lift share one level. A smooth grade joins Dzorapi outside the pool', () => {
  assert.ok(lookoutLift(hotelLift))
  for (let u = -6; u <= 17; u++)
    for (let v = 3; v <= 27; v += 1) {
      const p = president.world(u, v),
        wheel = {}
      assert.ok(onTerrace(p))
      assert.ok(Math.abs(elevation(p.x, p.z, wheel) - deckY) < 0.001)
      assert.ok(Math.hypot(wheel.gradeX, wheel.grade) < 0.001)
      if (Math.abs(u - hotelPool.x) < hotelPool.w / 2 && Math.abs(v - hotelPool.z) < hotelPool.d / 2)
        assert.ok(net.solid(p.x, p.z, deckY))
    }
  let prev
  for (let i = -6; i >= -32; i -= 0.25) {
    const p = president.world(i, 12),
      y = ground(p.x, p.z)
    if (prev != null) assert.ok(Math.abs(y - prev) < 0.17)
    prev = y
  }
})
test('Hayasa steps turn the corner at the same height as the straight run', () => {
  for (let i = 0; i < 6; i++) {
    for (let s of [-1, 0, 1]) {
      const a = s * 0.742,
        d = 2.15 - i * 0.295
      const { x, z } = hayasa.world(s * 1.134 + Math.sin(a) * d, Math.cos(a) * d)
      assert.equal(onHayasaSteps(x, z), 0.144 * (i + 1))
      assert.equal(ground(x, z), 0.144 * (i + 1))
      assert.ok(!net.solid(x, z))
    }
  }
})

test('Leo 44 and 48/1 use separate visual estimates without overriding map data', () => {
  for (const [id, h] of [
    [1010866047, 21.04],
    [1010865547, 21.52],
  ]) {
    const block = net.blocks.find((b) => b.id === id)
    assert.equal(block.profile.floors, 0)
    assert.equal(block.profile.measured, 0)
    assert.equal(block.profile.estimate, 6)
    assert.equal(block.h, h)
  }
})
