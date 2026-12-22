import { narHeights } from '../src/narDosPlan.js'
import { printHouse } from '../src/southernBlocks.js'
import {
  church,
  forecourt,
  floorLevel,
  lowerSteps,
  doorSteps,
  candlestands,
  standAt,
  churchName,
  pews,
} from '../src/cathedralPlan.js'
import { cathedral, makeNetwork, pins, distance, insidePolygon, east, south } from '../src/streets.js'
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { kocharSites } from '../src/kocharPlan.js'
import { kocharHouse, kocharFace } from '../src/kocharHomes.js'
import { ground, tyreSurface } from '../src/terrain.js'
import { frame } from '../src/sites.js'
import { civicIds } from '../src/civicPlan.js'
import { checkFront } from './checkFront.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
function clear(path, name, y = ground(path[0].x, path[0].z)) {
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
test('Homes near the cathedral use their mapped fronts and recorded levels', () => {
  let count = 0,
    rebuilt = 0
  for (const b of net.blocks) {
    const plan = kocharHouse(b.id, b.profile, b.h)
    if (!plan) continue
    if (narHeights.has(b.id)) {
      assert.ok(civicIds.has(b.id))
      assert.equal(b.h, narHeights.get(b.id))
      rebuilt++
      continue
    }
    if (civicIds.has(b.id)) continue
    count++
    if (b.profile.southPlot) {
      // New lane houses have clearance per wall, tested in print.test.js.
      const front = printHouse(b.id, b.profile, b.h)
      assert.ok(front)
      if (b.profile.floors) assert.equal(front.floors, b.profile.floors)
      continue
    }
    if (b.profile.floors) assert.equal(plan.floors, b.profile.floors)
    checkFront(b, (id, primary, w) => kocharFace(plan, primary, w))
  }
  assert.equal(rebuilt, 17)
  assert.ok(count + rebuilt >= 880)
})
test('four hotel façades face outwards from their original walls', () => {
  assert.equal(kocharSites.length, 4)
  for (const q of kocharSites) {
    assert.ok(civicIds.has(q.id))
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
test('the Cascade connects to all the cathedral views, addresses and four food counters', () => {
  const stops = cathedral
  assert.equal(stops.length, 32)
  assert.equal(stops.filter((q) => q.cafe).length, 4)
  for (const q of stops) {
    const p = q.lookout || q.walk.at(-1)
    const anchor = q.curb || (q.viaView ? p : q.entrance) || q.walk[0]
    const drop = net.nearest(anchor.x, anchor.z)
    assert.ok(net.route(pins[2], drop).length, q.name)
    const near = net.nearest(p.x, p.z)
    assert.ok(near.d - near.edge.street.w / 2 > 0.49, q.name)
    const path = q.entrance ? (q.viaView ? [p, q.entrance] : [q.entrance, p]) : q.walk
    clear([drop, ...path], q.name)
    if (q.cafe) {
      assert.ok(q.cafe.items.length >= 2)
      assert.ok(distance(q.cafe, q.entrance) < 0.01)
    }
  }
})
test('the west axis climbs sixty treads and fifteen portal steps into a clear central aisle', () => {
  const point = (z) => church.world(0, z)
  const first = point(175.64)
  assert.ok(distance(first, { x: east - 65.74, z: south + 1441.81 }) < 0.04)
  const step = point(25.23)
  assert.ok(distance(step, { x: east + 84.67, z: south + 1440.89 }) < 0.04)
  let height = 0,
    lower = 0,
    upper = 0
  for (let z = 179; z >= -77; z -= 0.097) {
    const p = point(z),
      y = ground(p.x, p.z, height)
    assert.ok(!net.contact(p.x, p.z, 0.455, y) && !net.solid(p.x, p.z, y), String(z))
    const delta = y - height
    if (Math.abs(delta) > 0.0001) {
      assert.ok(Math.abs(delta - (z > 25 ? 0.15 : 0.16)) < 0.0001, String(z))
      if (z > 25) lower++
      else upper++
    }
    const wheel = {}
    tyreSurface(p.x, p.z, wheel)
    assert.ok(Math.abs(wheel.floor - y - 0.008) < 0.01)
    height = y
  }
  assert.equal(lower, 60)
  assert.equal(lowerSteps.filter((q) => !q.landing).length, lower)
  assert.equal(upper, 15)
  assert.equal(doorSteps.count, upper)
  assert.equal(height, floorLevel)
  for (const s of [-1, 1]) {
    clear([church.world(s * 7.57, 178), church.world(s * 7.57, 24)], 'ramp')
    clear([church.world(s * 11.38, -43), church.world(s * 11.38, -70)], 'side aisle')
  }
})
test('pedestrians can pass through the door while vehicles stop, and pews and candle trays are solid', () => {
  const door = church.world(0, -9.22)
  assert.ok(net.contact(door.x, door.z, 1.14, floorLevel))
  assert.ok(!net.contact(door.x, door.z, 0.46, floorLevel))
  for (const { x, z } of pews) {
    const p = church.world(x, z)
    assert.ok(net.solid(p.x, p.z, floorLevel))
  }
  for (const [index, [x, z]] of candlestands.entries()) {
    const p = church.world(x, z)
    assert.ok(net.solid(p.x, p.z, floorLevel))
    assert.equal(standAt({ ...church.world(x - Math.sign(x) * 2, z), y: floorLevel }), index)
  }
  const v = cathedral.find((q) => q.name === 'Candle stand')
  assert.equal(standAt({ ...v, y: floorLevel }), 0)
  assert.equal(standAt({ ...v, y: 0 }), -1)
  assert.ok(net.solid(forecourt.origin.x, forecourt.origin.z, 0))
})

test('the last part of the climb is labelled through the porch, gallery and into the nave', () => {
  const tour = cathedral[0]
  const title = (p) => churchName(p.x, p.z)
  for (const [z, name] of [
    [15, 'Cathedral steps'],
    [5, 'Bell tower'],
    [-6, 'Bell tower'],
    [-15, 'West gallery'],
  ]) {
    assert.equal(title(church.world(0, z)), name)
  }
  const goal = tour.walk.at(-1)
  const local = church.local(goal.x, goal.z)
  assert.equal(title(church.world(local.x, local.z + 2.08)), 'Cathedral nave')
})
