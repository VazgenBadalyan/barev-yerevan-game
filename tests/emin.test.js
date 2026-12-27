import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, pins, distance, east, south } from '../src/streets.js'
import { ground } from '../src/terrain.js'
import { dailySigns as streetExtras } from '../src/shopPlan.js'
import { neighborhoodCars } from '../src/parkingPlan.js'
import { addressGuide } from '../src/addressGuide.js'
import shopWalks from '../src/shopWalks.json' with { type: 'json' }
import { eminCars, eminKerb, eminWalls } from '../src/eminStreet.js'
import { shopColor } from '../src/dailyShops.js'
import { drawFront } from '../src/shopFronts.js'
import { makers } from '../src/shopSheet.js'

const net = makeNetwork(data)
const shops = new Map(streetExtras.map((row) => [row[10], row]))
const marked = [12745724114, 11323288561, 11323244529, 11323288560]

test('Gevorg Emin 8 keeps its entrance and separates the seven-level estimate from map attributes', () => {
  const { profile: p, h } = net.blocks.find((b) => b.id === 775356320)
  assert.equal(p.cascade.feature, 'emin')
  assert.equal(p.cascade.floors, 7)
  assert.equal(p.floors, 0)
  assert.equal(p.front, 16)
  assert.equal(p.entrances[0].edge, 16)
  assert.ok(Math.abs(p.entrances[0].offset) < 0.1)
  assert.ok(Math.abs(h - 21.65) < 0.01)
})
test('Daily shops have unique sources, correct-facing wall coordinates, valid atlas UVs and free doors', () => {
  assert.equal(streetExtras.length, 213)
  assert.equal(shops.size, streetExtras.length)
  assert.equal(new Set(streetExtras.map((row) => row[0])).size, 192)
  for (const node of marked) assert.ok(shops.has(node))
  const blocks = new Map(
    net.blocks.map((b) => [
      [b.id, Math.round((b.pts[0].x - east) * 10), Math.round((b.pts[0].z - south) * 10)].join(),
      b,
    ]),
  )
  for (const [id, u, v, nx, nz, w, , , name, role, node, , x0, z0] of streetExtras) {
    const { pts, profile: p } = blocks.get([id, x0, z0].join()),
      x = east + u / 10,
      z = south + v / 10
    assert.ok(
      pts.some((a, i) => {
        const b = pts[(i + 1) % pts.length],
          length = distance(a, b)
        const center = ((x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z)) / length
        return (
          center > w / 2 &&
          center < length - w / 2 &&
          Math.abs((x - a.x) * nx + (z - a.z) * nz) < 0.081 &&
          ((b.x - a.x) * nz - (b.z - a.z) * nx) * p.sign > length * 0.999
        )
      }),
      name + ' ' + id,
    )
    for (const d of p.entrances || []) assert.ok(Math.hypot(x - d.x, z - d.z) > w / 2 + 1.05, name)
    const accent = shopColor(role, name)
    let count = 0
    const spot = { left: 0, right: 0.1, top: 1, bottom: 0.99, long: 5 }
    const seed = 2,
      shop = { w, d: 0.4, kind: 15, role, name, node, seed, accent }
    drawFront(
      makers((corners, look, at) => {
        count++
        assert.ok(corners.flat().concat(at.flat(), look.front).every(Number.isFinite))
        for (const [a, h] of corners) assert.ok(a >= -w / 2 - 0.001 && a <= w / 2 + 0.001 && h > -0.13 && h < 2.89, name)
        // Letters and papers lie within their pictures.
        if (look.at && look.front[0] >= 64 && !(look.front[0] >= 192 && look.front[0] < 384) && look.front[0] < 512)
          assert.ok(at.flat().every((v) => v >= 0 && v <= 1), name)
        assert.match(look.tint, /^#[a-f0-9]{6}$/i)
      }),
      shop,
      () => spot,
    )
    assert.ok(count >= 12)
  }
})
test('Shop visits face the mapped wall and connect to an unobstructed approach from a drivable road', () => {
  const guide = addressGuide(net.blocks, streetExtras)
  const parked = neighborhoodCars((_, x, z) => ({ x, z }), net)
  assert.equal(new Set(shopWalks.map((r) => r[1])).size, 193)
  for (const [node, name, x, z, yaw] of shopWalks) {
    const [, u, v] = shops.get(node)
    const p = { x: x + east, z: z + south }
    assert.ok(
      parked.every((car) => distance(car, p) >= 3.05),
      name,
    )
    const road = net.nearest(p.x, p.z, true),
      closest = net.nearest(p.x, p.z)
    assert.ok(closest.d >= closest.edge.street.w / 2 + 0.7, name)
    assert.ok(net.route(pins[2], road).length, name)
    assert.ok(
      !data.fixtures.some(([kind, a, b]) => kind === 'tree' && Math.hypot(a / 10 - x, b / 10 - z) < 1.29),
      name,
    )
    const dx = u / 10 - x,
      dz = v / 10 - z
    assert.ok((Math.sin(yaw) * dx - Math.cos(yaw) * dz) / Math.hypot(dx, dz) > 0.999, name)
    const n = Math.ceil(distance(p, road) / 0.24)
    let y = ground(road.x, road.z)
    for (let i = 0; i <= n; i++) {
      const a = road.x + ((p.x - road.x) * i) / n,
        b = road.z + ((p.z - road.z) * i) / n,
        h = ground(a, b, y)
      assert.ok(!net.solid(a, b, h) && !net.contact(a, b, 0.56, h) && Math.abs(y - h) < 0.31, name)
      y = h
    }
    let found = false
    guide.nearby(p.x, p.z, (q) => {
      if (q.node === node) found = q.story.includes('OpenStreetMap') && !q.story.includes('undefined')
    })
    assert.ok(found, name)
  }
  for (const node of marked) assert.ok(shopWalks.some((q) => q[0] === node))
})
test('Parking leaves the roads free and both garden entrances are walkable on the slope', () => {
  assert.equal(eminCars.length, 16)
  for (const [i, [x, z, a]] of eminCars.entries()) {
    const near = net.nearest(x, z)
    assert.ok(near.d > near.edge.street.w / 2 + 1.15)
    for (const offset of [-1.38, 0, 1.38]) {
      const X = x + offset * Math.sin(a),
        Z = z + offset * Math.cos(a)
      assert.ok(!net.contact(X, Z, 1.07, ground(X, Z)))
    }
    for (const [u, v] of eminCars.slice(i + 1)) assert.ok(Math.hypot(x - u, z - v) > 2.72)
  }
  const [site] = eminWalls[0]
  for (const u of [10.4, 24.1]) {
    const p = site.world(u, 0)
    assert.ok(!net.contact(p.x, p.z, 0.61, ground(p.x, p.z)))
  }
  const parts = []
  eminKerb(parts, () => true)
  assert.ok(parts.length > 100 && parts.every((q) => q.every(Number.isFinite)))
  for (const [site, sections] of eminWalls)
    for (const o of sections) {
      const p = site.world(o.x, o.z)
      assert.ok(net.solid(p.x, p.z, ground(p.x, p.z)))
    }
})
