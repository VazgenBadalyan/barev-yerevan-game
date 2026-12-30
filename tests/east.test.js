import { tashirEntrances, galleryWalk, access, rideFrame, interiorBlocked } from '../src/tashirPlan.js'
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import {
  makeNetwork,
  nalbandyan,
  campus,
  pins,
  distance,
  insidePolygon,
  east,
  south,
} from '../src/streets.js'
import { eastShops, eastSites, stadiumSite } from '../src/eastPlan.js'
import { easternHouse, easternFace } from '../src/eastHomes.js'
import { ground } from '../src/terrain.js'
import { courtSite, lower, metroFlights, pointOnFlight, petalPoint } from '../src/metroCourt.js'
import { frame } from '../src/sites.js'
import { civicIds } from '../src/civicPlan.js'
import { checkFront } from './checkFront.js'
import { shot, playShot } from '../src/penalty.js'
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
test('eastern houses use their mapped fronts and recorded levels', () => {
  let count = 0
  for (const b of net.blocks) {
    const plan = easternHouse(b.id, b.profile, b.h)
    if (!plan || civicIds.has(b.id)) continue
    count++
    if (b.profile.floors) assert.equal(plan.floors, b.profile.floors)
    checkFront(b, (id, primary, w) => easternFace(plan, primary, w))
  }
  assert.ok(count > 550)
})
test('nine custom entrances in the east face outwards from their original walls', () => {
  assert.equal(eastSites.length, 9)
  for (const q of eastSites) {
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
test('the Cascade connects to the new stops, doors and football walk routes', () => {
  const stops = [...nalbandyan, ...campus]
  assert.equal(stops.length, 37)
  assert.ok(stops.some((s) => s.id === 56071066))
  for (const q of stops) {
    const p = q.lookout || q.walk.at(-1)
    const anchor = q.curb || (q.viaView ? p : q.entrance) || q.walk[0]
    const drop = net.nearest(anchor.x, anchor.z, true)
    assert.ok(net.route(pins[2], drop).length, q.name)
    const near = net.nearest(p.x, p.z)
    assert.ok(near.d - near.edge.street.w / 2 > 0.49, q.name)
    const path = q.entrance ? (q.viaView ? [p, q.entrance] : [q.entrance, p]) : q.walk
    // The university park is above the flat part of Kentron. Begin at
    // the actual road elevation and keep checking every step from there.
    clear([drop, ...path], q.name, ground(drop.x, drop.z))
    if (q.cafe) {
      assert.ok(q.cafe.items.length >= 2)
      assert.ok(distance(q.cafe, q.entrance) < 0.01)
    }
  }
  for (const q of eastShops)
    assert.ok(
      data.shops.some(([id, x, z]) => id === q.id && Math.hypot(q.x - x / 10, q.z - z / 10) < 0.36),
      q.name,
    )
})
test('the three station flights work uphill and downhill and exclude cars', () => {
  const to = courtSite.world
  for (const q of metroFlights) {
    const at = (u, v = 0) => to(...pointOnFlight(q, u, v))
    const a = at(-0.71),
      b = at(q.length + 1.9)
    assert.ok(net.contact(a.x, a.z, 1.21, 0))
    for (const v of [0, q.half - 0.65, 0.65 - q.half]) {
      const line = [at(-0.77, v), at(q.length + 1.8, v)]
      assert.equal(clear(line, 'down'), lower)
      assert.equal(clear(line.reverse(), 'up', lower), 0)
    }
    for (let j = 0; j < q.count; j++) {
      // The pavement goes on over the lower part of the stair.
      const u = ((j + 0.5) * q.length) / q.count,
        p = at(u)
      assert.ok(Math.abs(ground(p.x, p.z, u < q.open ? 0 : lower) - (lower * (j + 1)) / q.count) < 0.0001)
      if (u > q.open) assert.equal(ground(p.x, p.z, 0), 0)
    }
    assert.equal(ground(b.x, b.z, lower), lower)
    assert.equal(ground(b.x, b.z, 0), 0)
  }
  for (let i = 0; i < 8; i++) {
    const p = to(...petalPoint(i, 0.5))
    assert.ok(net.contact(p.x, p.z, 0.451))
    assert.ok(!net.contact(p.x, p.z, 0.451, lower))
  }
  clear([to(-17.31, 21.7), to(-10, 19), to(10, 19), to(20.35, 19), to(20.35, 31)], 'park exit', lower)
  clear([to(-17.31, 21.7), to(-18.25, 1), to(-18.25, -12.72)], 'north exit', lower)
})
test('stadium west tunnel clears the stands and leads onto the pitch', () => {
  const s = stadiumSite
  for (const x of [-3, 0, 3]) clear([s.world(x, 38.75), s.world(x, -80)], 'tunnel')
  for (const x of [-8, 8]) {
    const p = s.world(x, -4)
    assert.ok(net.solid(p.x, p.z))
  }
  clear([s.world(-52, -80), s.world(52, -80)], 'halfway')
})
test('a shot resolves once, independently of the render rate', () => {
  for (const [angle, tilt, result] of [
    [0, -0.061, 'Goal'],
    [0, 0.3, 'Over the bar'],
    [0.53, -0.061, 'Wide'],
    [Math.atan(3.66 / 11), -0.061, 'Off the post'],
  ]) {
    for (const dt of [1 / 12, 1 / 60, 1 / 90]) {
      const b = shot(angle, tilt),
        calls = []
      while (b.time < 2.2) {
        const event = playShot(b, dt)
        if (event) calls.push(event)
      }
      assert.deepEqual(calls, [result])
    }
  }
})

test('all seven Tashir surface stops lead to the corresponding gallery exits', () => {
  assert.equal(tashirEntrances.length, 7)
  for (const [i, q] of tashirEntrances.entries()) {
    const drop = net.nearest(q.curb.x, q.curb.z, true)
    assert.ok(net.route(pins[2], drop).length, q.name)
    clear([drop, ...q.walk], q.name)
    const pose = q.walk.at(-1),
      door = access(pose)
    assert.equal(door.g.id, i + 1)
    assert.equal(door.up, false)
    const underground = rideFrame(door.g, false, 1)
    const back = access(underground)
    assert.equal(back.g.id, door.g.id)
    assert.ok(back.up)
    assert.ok(!interiorBlocked(underground.x, underground.z, 0.38, underground.y))
    const landing = rideFrame(door.g, true, 1)
    assert.ok(!net.contact(landing.x, landing.z, 0.45) && !net.solid(landing.x, landing.z))
  }
})

test('walks between Tashir entrances stay on the avenue and pass beside the glass', () => {
  for (const from of tashirEntrances)
    for (const to of tashirEntrances) {
      if (from === to) continue
      const a = from.walk.at(-1),
        b = to.walk.at(-1),
        path = galleryWalk(a, b)
      assert.equal(path.at(-1), b)
      assert.ok(path.reduce((sum, p, i) => sum + (i ? distance(p, path[i - 1]) : 0), 0) < distance(a, b) + 13)
      clear(path, from.name + ' to ' + to.name)
    }
})
