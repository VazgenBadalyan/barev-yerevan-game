import { alongLanding, yieldAtLanding } from '../src/gorgePlan.js'
import { gorge, makeNetwork, pins, distance, insidePolygon, east, south } from '../src/streets.js'
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { riverSites, riverWings } from '../src/argishtiPlan.js'
import { victory, halfDeck, shore, slope, supports, onVictory, roadLevel } from '../src/gorgePlan.js'
import { gorgeHouse, gorgeFace } from '../src/cliffHomes.js'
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
test('Hrazdan approach houses use their mapped fronts and recorded levels', () => {
  let count = 0
  for (const b of net.blocks) {
    const plan = gorgeHouse(b.id, b.profile, b.h)
    if (!plan || civicIds.has(b.id)) continue
    count++
    if (b.profile.floors) assert.equal(plan.floors, b.profile.floors)
    checkFront(b, (id, primary, w) => gorgeFace(plan, primary, w))
  }
  assert.ok(count > 295)
})
test('seven Hrazdan approach buildings face outwards from their original walls', () => {
  assert.equal(riverSites.length, 7)
  for (const id of riverWings) assert.ok(civicIds.has(id))
  for (const q of riverSites) {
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
test('the Cascade connects to all the Hrazdan walks and the tavern door', () => {
  const stops = gorge
  assert.equal(stops.length, 30)
  for (const q of stops) {
    const p = q.lookout || q.walk.at(-1)
    const anchor = q.curb || (q.viaView ? p : q.entrance) || q.walk[0]
    const drop = net.nearest(anchor.x, anchor.z)
    assert.ok(net.route(pins[2], drop).length, q.name)
    const near = net.nearest(p.x, p.z)
    assert.ok(near.d - near.edge.street.w / 2 > 0.49, q.name)
    const path = q.entrance ? (q.viaView ? [p, q.entrance] : [q.entrance, p]) : q.walk
    clear([drop, ...path], q.name)
    if (q.name === 'Riverside Tavern') {
      assert.ok(q.cafe.items.length >= 2)
      assert.ok(distance(q.cafe, q.entrance) < 0.01)
    }
  }
})
test('both rails stop players and cars above the two open roads, and the piers stop them below', () => {
  for (const x of [-69, 27]) {
    for (const sign of [-1, 1]) {
      const p = victory.world(x, sign * (halfDeck - 0.196))
      const lower = ground(p.x, p.z, -Infinity)
      assert.ok(lower < -12)
      assert.equal(ground(p.x, p.z, 0), 0)
      assert.ok(net.solid(p.x, p.z, 0))
      assert.ok(!net.solid(p.x, p.z, lower))
      for (const r of [0.46, 1.14]) {
        assert.ok(net.contact(p.x, p.z, r, 0))
        assert.ok(!net.contact(p.x, p.z, r, lower))
      }
    }
  }
  for (const pier of supports) {
    const p = victory.world(pier.x, 0)
    assert.ok(net.solid(p.x, p.z, -15))
    assert.ok(!net.solid(p.x, p.z, 0))
  }
  const p = shore.find((p) => onVictory(p.x, p.z, -2))
  assert.ok(p.y < -28 && net.solid(p.x, p.z, p.y))
  assert.ok(!net.solid(p.x, p.z, 0))
})
function drive(path, first) {
  let y = first,
    travelled = 0,
    under = 0
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 1],
      b = path[j],
      d = distance(a, b),
      n = Math.ceil(d / 0.2)
    for (let i = 1; i <= n; i++) {
      const x = a.x + ((b.x - a.x) * i) / n,
        z = a.z + ((b.z - a.z) * i) / n
      const h = ground(x, z, y),
        wheel = {}
      tyreSurface(x, z, wheel, y)
      const where = [x - east, z - south, h].join(' / ')
      assert.ok(Math.abs(h - y) < 0.16, where)
      assert.ok(Math.abs(wheel.floor - h - 0.008) < 0.001, where)
      assert.ok(!net.contact(x, z, 1.15, h) && !net.solid(x, z, h), where)
      if (onVictory(x, z)) {
        assert.equal(h < -10, y < -10)
        assert.equal(roadLevel(net.nearest(x, z, false, h).edge.street) === -Infinity, h < -10, where)
        if (h < -10) under += d / n
      }
      y = h
    }
    travelled += d
  }
  return { travelled, under }
}
test('Seven spans uses the lower riverside lane, from both ends of the drive', () => {
  const p = gorge.find((q) => q.driveFrom)
  const a = net.nearest(p.driveFrom.x, p.driveFrom.z),
    b = net.nearest(p.x, p.z)
  for (const path of [net.route(a, b), net.route(b, a)]) {
    const t = drive(path, ground(path[0].x, path[0].z))
    assert.ok(t.travelled > 325 && t.travelled < 340)
    assert.ok(t.under > 28 && t.under < 35)
  }
})
test('Tairov stays underneath and the two bridge carriageways stay on top', () => {
  const roads = new Set(net.edges.filter((e) => onVictory(e.a.x, e.a.z, 8)).map((e) => e.street))
  const tairov = [...roads].find((q) => q.en === 'Tairov Street')
  for (const p of [tairov.pts, tairov.pts.slice().reverse()]) {
    const t = drive(p, ground(p[0].x, p[0].z))
    assert.ok(t.under > 28)
  }
  for (const s of [-1, 1]) {
    const path = [victory.world(-98 * s, 5.1 * s), victory.world(98 * s, 5.1 * s)]
    const t = drive(path, 0)
    assert.equal(t.under, 0)
  }
})
test('both stairs reach the factory landing from Isakov without a ledge', () => {
  for (const s of [-1, 1]) {
    const path = [slope.world(s * 5.21, 3), slope.world(s * 5.21, -72.26)]
    assert.ok(clear(path, 'ARARAT') > 15.6)
    assert.equal(clear(path.reverse(), 'Isakov'), 0)
  }
})

test('passing cars keep their lanes and yield before the ARARAT stairs', () => {
  for (const side of [-1, 1]) {
    const entry = slope.world(side * 15, -68.13),
      next = slope.world(side * 14, -68.13)
    const dx = next.x - entry.x,
      dz = next.z - entry.z
    for (const path of [-5.21, 5.21]) {
      const walker = slope.world(path, -53)
      assert.ok(yieldAtLanding(entry, dx, dz, walker))
      assert.ok(!yieldAtLanding(entry, -dx, -dz, walker))
      assert.ok(!yieldAtLanding(slope.world(side * 6, -68.13), dx, dz, walker))
      assert.ok(!yieldAtLanding(entry, dx, dz, slope.world(path, -73)))
      const p = slope.world(path, -68.13),
        e = net.nearest(p.x, p.z).edge
      const joint = distance(e.a, p) < distance(e.b, p) ? e.a : e.b
      assert.ok(Math.abs(alongLanding(joint) - path) < 0.5)
    }
  }
})
test('Each restaurant on the upper gorge has a menu on the sight line from its viewpoint', () => {
  const eateries = gorge.filter((q) => q.cafe && q.name !== 'Riverside Tavern')
  assert.deepEqual(
    eateries.map((q) => q.name),
    ['Monte Cristo', 'Parvana', 'Versal', 'Port 88'],
  )
  for (let q of eateries) {
    const start = q.walk[0],
      end = q.entrance
    const d = distance(start, end)
    assert.ok(
      d > 7 &&
        Math.abs((end.x - start.x) * Math.cos(start.yaw) + (end.z - start.z) * Math.sin(start.yaw)) < 0.04,
      q.name,
    )
    assert.ok(distance(end, q.cafe) < 0.001)
    assert.ok(
      q.cafe.items.length >= 2 && q.cafe.items.every(([item, cost, time]) => item && cost > 0 && time > 0),
    )
  }
})
