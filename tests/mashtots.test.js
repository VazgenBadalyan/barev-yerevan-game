import { isMissing } from '../src/missingHouses.js'
import { court, datum, flights, landing, lanes, museumName, streetLevel } from '../src/matenadaranPlan.js'
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import {
  makeNetwork,
  east,
  south,
  pins,
  distance,
  mashtots,
  insidePolygon,
  historic,
  boulevard,
} from '../src/streets.js'
import {
  mashtotsHouses,
  mashtotsFace,
  mashtotsSites,
  mashtotsSteps,
  counters,
  customWindow,
} from '../src/mashtotsPlan.js'
import { checkFront } from './checkFront.js'
import { civicIds, civicParking } from '../src/civicPlan.js'
import { frame } from '../src/sites.js'
import { ground, tyreSurface } from '../src/terrain.js'
import { elevation } from '../src/elevation.js'
import { postcards } from '../src/postcards.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
const blocks = net.blocks.filter((b) => b.profile.en === 'Mesrop Mashtots Avenue' && !isMissing(b.id))

test('each Mashtots footprint has a civic model or a front with finite panels and positive trim dimensions', () => {
  assert.equal(blocks.length, 119)
  assert.equal(new Set(blocks.map((b) => b.id)).size, 106)
  const built = new Set()
  for (const b of blocks) {
    if (civicIds.has(b.id)) continue
    checkFront(b, mashtotsFace)
    built.add(b.id)
  }
  assert.deepEqual(built, new Set(mashtotsHouses.keys()))
})
test('all seven distinct public façades are anchored to the correct side of the mapped building', () => {
  assert.equal(mashtotsSites.length, 7)
  for (const q of mashtotsSites) {
    const b = blocks.find((b) => b.id === q.id)
    const site = frame(east + q.x, south + q.z, q.angle)
    const inside = site.world(0, -1.1),
      out = site.world(0, 1.31)
    assert.ok(insidePolygon(b.pts, inside.x, inside.z), q.name)
    assert.ok(!insidePolygon(b.pts, out.x, out.z), q.name)
    assert.equal(b.h, q.height)
  }
})
function clear(a, b, name) {
  for (let i = 0; i <= 100; i++) {
    const x = a.x + ((b.x - a.x) * i) / 100,
      z = a.z + ((b.z - a.z) * i) / 100
    assert.ok(!net.solid(x, z) && !net.contact(x, z, 0.48), name)
  }
}
test('all 20 visits are reachable from Cascade, clear on foot, and face the selected property', () => {
  const slots = civicParking(net, [...new Set([...pins, ...historic, ...boulevard, ...mashtots])])
  assert.equal(mashtots.length, 20)
  for (const q of mashtots) {
    const p = q.walk.at(-1),
      walk = q.entrance ? [q.entrance] : q.walk
    const drop = net.nearest(walk[0].x, walk[0].z, true)
    assert.ok(net.route(pins[2], drop).length, q.name)
    const curb = net.nearest(p.x, p.z)
    assert.ok(curb.d > curb.edge.street.w / 2 + 0.5, q.name)
    assert.ok(
      slots.every((car) => distance(p, car) > 7.99),
      q.name,
    )
    for (const [i, b] of walk.entries()) clear(i ? walk[i - 1] : drop, b, q.name)
    const nearby = net.blocks.filter(
      (b) => Math.abs(b.pts[0].x - p.x) < 250 && Math.abs(b.pts[0].z - p.z) < 250,
    )
    let hit
    for (let d = 0; d < 120 && !hit; d += 0.25)
      hit = nearby.find((b) => insidePolygon(b.pts, p.x + d * Math.sin(p.yaw), p.z - d * Math.cos(p.yaw)))
    assert.equal(hit?.id, q.id, q.name)
  }
})
test('five shop windows replace exactly one business each and can be reached walking straight ahead', () => {
  assert.equal(data.shops.filter(([id, x, z]) => customWindow(id, x / 10, z / 10)).length, 5)
  for (const c of counters) {
    assert.equal(data.shops.filter(([id, x, z]) => id === c.id && customWindow(id, x / 10, z / 10)).length, 1)
    const q = mashtots.find((v) => v.name === c.name)
    const p = q.walk[0],
      r = distance(p, q.cafe)
    const end = { x: p.x + Math.sin(p.yaw) * r, z: p.z - Math.cos(p.yaw) * r }
    assert.ok(distance(end, q.cafe) < 0.17, c.name)
    clear(p, q.entrance, c.name)
    assert.ok(q.cafe.books || q.cafe.items.length >= 2, c.name)
  }
})
test('Bookinist postcards point to a routed destination and each picture ships locally', () => {
  const book = mashtots.find((q) => q.cafe?.books)
  assert.equal(new Set(postcards.map((q) => q[0])).size, 4)
  for (const [title, image] of postcards) {
    const pin = pins.find((p) => p.name === title),
      p = pin.walk[0]
    const drop = net.nearest(p.x, p.z, true)
    assert.ok(net.route(book.cafe, drop).length, title)
    clear(drop, p, title)
    const file = readFileSync(new URL('../public/textures/card-' + image + '.jpg', import.meta.url))
    assert.equal(file.readUInt16BE(0), 0xffd8)
  }
})
test('each Shahumyan School tread supports walking and vehicle contact at the visible height', () => {
  const [x, z, dir, , start, base, top, n, d] = mashtotsSteps
  const site = frame(east + x, south + z, dir)
  for (let j = 0; j < n; j++) {
    const p = site.world(0, start + (j + 0.5) * d),
      wheel = {}
    const y = elevation(site.origin.x, site.origin.z) + top - (j * (top - base)) / n
    assert.ok(Math.abs(ground(p.x, p.z) - y) < 0.01)
    tyreSurface(p.x, p.z, wheel)
    assert.ok(Math.abs(wheel.floor - y - 0.008) < 0.01)
  }
})

test('both Matenadaran lanes climb round their hairpins onto one terrace, and two flights reach the carved door', () => {
  const y = elevation(court.origin.x, court.origin.z)
  assert.ok(Math.abs(y - datum) < 0.00001)
  const free = (u, v, name) => {
    const p = court.world(u, v),
      h = ground(p.x, p.z)
    assert.ok(!net.solid(p.x, p.z, h) && !net.contact(p.x, p.z, 0.4, h), name + ' ' + [u, v])
    return h - y
  }
  const [from, to] = lanes.centre
  for (const k of [-1, 1]) {
    // From the court over the lower lane, round the bend and back along the upper lane.
    const bend = lanes.end + 1.9
    const way = [[9, 24], [9.4, 21.2], [10.5, 19], [from, 17.7], [from + 4, 17.5], [bend - 1, 17.6], [bend + 1.5, 16.2], [bend + 1.5, 14.2], [bend - 1, 12.7], [from, 12.6], [5, 12.6], [2.6, 11.6], [0, 8]]
    let last = free(k * way[0][0], way[0][1], 'court')
    assert.ok(Math.abs(last - streetLevel) < 0.001)
    for (let i = 1; i < way.length; i++) {
      const [a, b] = [way[i - 1], way[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.15)
      for (let j = 1; j <= n; j++) {
        const h = free(k * (a[0] + ((b[0] - a[0]) * j) / n), a[1] + ((b[1] - a[1]) * j) / n, 'lane')
        assert.ok(h > last - 0.08 && h - last < 0.2, 'no step on the lane ' + [i, j, h, last])
        last = h
      }
    }
    assert.ok(Math.abs(last - landing) < 0.001)
  }
  assert.ok(to > from)
  let last = landing
  for (const { foot, tread, count, base, top } of [flights.main, flights.upper])
    for (let k = 0; k < count; k++) {
      const h = free(0, foot - (k + 0.5) * tread, 'step'),
        p = court.world(0, foot - (k + 0.5) * tread),
        wheel = {}
      assert.ok(h > last && h - last < 0.2)
      assert.ok(Math.abs(h - landing - base - ((k + 1) * (top - base)) / count) < 0.0001)
      tyreSurface(p.x, p.z, wheel)
      assert.ok(Math.abs(wheel.floor - h - y - 0.008) < 0.001)
      last = h
    }
  const plinth = court.world(0, 15.3)
  assert.ok(net.solid(plinth.x, plinth.z, y + streetLevel))
  const statue = court.world(0, 20)
  assert.equal(museumName(statue.x, statue.z), 'Mashtots & Koryun')
  for (let x = -8; x <= 8; x += 2) {
    const a = court.world(x, 24)
    assert.ok(Math.abs(ground(a.x, a.z) - streetLevel - y) < 0.001)
  }
})
