import { roadLevel } from '../src/gorgePlan.js'
import { elevation, streetFloor } from '../src/elevation.js'
import { ground, tyreSurface, levels, summit } from '../src/terrain.js'
import { hill, yard, adontsDrop, cascadeDrop, siteName, onSteps, setStorySet } from '../src/sites.js'
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { distance, makeNetwork, pins, inCentre, east, south } from '../src/streets.js'
const map = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('the drivable road graph is connected and extends to every pin', () => {
  const start = map.edges[0].a,
    seen = new Set([start])
  for (const n of seen) for (const { to } of n.links) seen.add(to)
  assert.equal(seen.size, map.vertices.size)
  for (const a of pins)
    for (const b of pins) {
      const path = map.route(a, b)
      assert.ok(path.length >= 2)
      assert.equal(distance(path[0], map.nearest(a.x, a.z)), 0)
      assert.equal(distance(path.at(-1), map.nearest(b.x, b.z)), 0)
      for (let i = 2; i < path.length - 1; i++) assert.ok(path[i - 1].links.some((l) => l.to === path[i]))
    }
})
test('people walk both ways along a one-way street and cars do not', () => {
  const long = (path) => path.slice(1).reduce((sum, q, i) => sum + distance(path[i], q), 0)
  const streets = map.edges.filter((e) => e.street.one && e.length > 60)
  assert.ok(streets.length > 20)
  let detours = 0
  for (const e of streets) {
    const at = (f) => ({ x: e.a.x + e.dx * f, z: e.a.z + e.dz * f })
    const from = at(0.8),
      to = at(0.2)
    if (map.nearest(from.x, from.z).edge !== e || map.nearest(to.x, to.z).edge !== e) continue
    assert.ok(Math.abs(long(map.route(from, to, true)) - e.length * 0.6) < 0.5)
    const drive = map.route(from, to)
    if (drive.length) assert.ok(long(drive) > e.length * 0.6 + 1)
    detours++
  }
  assert.ok(detours > 20)
})
test('the ground and vehicle clearance hold along every imported centreline', () => {
  let total = 0
  for (const e of map.edges) {
    const steps = Math.ceil(e.length)
    assert.ok(steps > 0)
    for (let i = 0; i <= steps; i++) {
      const x = e.a.x + (e.dx * i) / steps,
        z = e.a.z + (e.dz * i) / steps
      // The lower roads and Victory Bridge share x/z at two crossings.
      const level = roadLevel(e.street),
        y = ground(x, z, level)
      if (
        !Number.isFinite(y) ||
        y !== streetFloor(x, z, null, level) ||
        !inCentre(x, z) ||
        !map.contains(x, z) ||
        map.solid(x, z, y) ||
        map.contact(x, z, 1.32, y)
      ) {
        assert.fail('Blocked on ' + e.street.en + ' at ' + [x, z])
      }
    }
    total += e.length
  }
  // Streets that move over for their pavement get a little longer or shorter.
  assert.ok(Math.abs(total / 1000 - map.data.km) < 0.3)
})
test('the Opera blocks sightlines from Freedom Square and the spawn is clear', () => {
  const p = { x: east + 2, y: 1.5, z: south - 24 }
  assert.ok(!map.solid(p.x, p.z) && !map.contact(p.x, p.z, 2))
  const wall = map.rayDistance(p, { x: 0, y: 0, z: -1 }, 100)
  assert.ok(wall > 28 && wall < 42)
  assert.equal(map.rayDistance({ ...p, y: 95 }, { x: 0, y: 0, z: -1 }, 100), 100)
})

test('both mapped staircases reach the summit and match the course tyre profile', t => {
  // Sample the old course in its own scene. The rotated streets at hill
  // stay mapped while these same local coordinates also exist in Avan.
  setStorySet(true)
  t.after(() => setStorySet(false))
  for (const k of [-1, 1]) {
    for (let z = -301; z <= 5; z += 0.21) {
      const x = k * 20.45,
        p = hill.world(x, z),
        q = hill.local(p.x, p.z)
      assert.ok(distance(q, { x, z }) < 1e-9)
      assert.ok(map.contains(p.x, p.z))
      assert.ok(Math.abs(ground(p.x, p.z) - ground(x, z)) < 1e-7)
      const original = {},
        world = {}
      tyreSurface(p.x, p.z, world)
      tyreSurface(x, z, original)
      assert.ok(Math.abs(original.floor - world.floor) < 1e-6)
    }
    const q = hill.world(k * 20.45, -295)
    assert.equal(ground(q.x, q.z), summit)
    for (const l of levels) {
      const p = hill.world(k * 20, -l.end - 5)
      assert.equal(ground(p.x, p.z), l.top)
    }
  }
})
test('Tamanyan and Adonts have continuous surface routes to the square and each other', () => {
  const square = pins.find((p) => p.name === 'Republic Square')
  for (const [start, end] of [
    [cascadeDrop, square],
    [adontsDrop, square],
    [adontsDrop, cascadeDrop],
  ]) {
    const road = map.route(start, end)
    assert.ok(road.length > 10)
    for (const p of road) assert.equal(ground(p.x, p.z), streetFloor(p.x, p.z))
    assert.ok(
      road.some((p) =>
        p.links?.some((l) => l.edge.street.en.includes(start === cascadeDrop ? 'Tamanyan' : 'Adonts')),
      ),
    )
  }
})
test('the Yeraz courtyard, road and walkway stay at ground level north of the origin', () => {
  const p = yard.world(208, 55)
  assert.equal(siteName(p), 'Yeraz')
  assert.equal(siteName(adontsDrop), 'Adonts Street')
  for (let v = 27; v <= 114; v++) {
    // The front wing of No. 6 stands between the yard and the street.
    if (v > 76 && v < 97) continue
    const p = yard.world(208, v)
    assert.equal(onSteps(p.x, p.z), null)
    assert.ok(!map.solid(p.x, p.z))
    assert.equal(ground(p.x, p.z), 195)
    const wheel = {}
    tyreSurface(p.x, p.z, wheel)
    assert.equal(wheel.grade, 0)
    assert.equal(wheel.floor, 195.008)
  }
})
test('rotated site walls keep the entry clear and permit walking above a ledge', () => {
  const testMap = makeNetwork(map.data)
  testMap.registerSite(yard, [{ x: 208, z: 31, w: 1.5, d: 0.1, top: 3, y: 0, carsOnly: true }])
  const entry = yard.world(208, 31)
  assert.equal(testMap.contact(entry.x, entry.z, 0.3), null)
  assert.ok(testMap.contact(entry.x, entry.z, 0.96))
  testMap.registerSite(hill, [{ x: 0, z: -80, w: 16, d: 0.25, top: 19, y: 0, ledge: true }])
  const step = hill.world(0, -80)
  assert.equal(testMap.solid(step.x, step.z, 5), true)
  assert.equal(testMap.solid(step.x, step.z, 19), false)
})
test('shop positions refer to existing walls and have outward unit normals', () => {
  const ids = new Set(map.blocks.map((b) => b.id))
  assert.ok(map.data.shops.length > 1000)
  for (const [id, x, z, nx, nz, w, d, kind, name] of map.data.shops) {
    assert.ok(ids.has(id))
    assert.ok(Number.isFinite(x + z) && w > 0 && d > 0)
    assert.ok(Math.abs(Math.hypot(nx, nz) - 1) < 0.001)
    assert.ok(kind >= 12 && kind <= 20 && name.length > 0)
  }
})

import { scenic, roadTrip, nextTurn } from '../src/driveRoute.js'
import { lavash, lavashDoor } from '../src/sites.js'
import { lambada } from '../src/elevation.js'
test('Monument drive climbs the northbound route and stays on top of Lambada', () => {
  const q = scenic(map, cascadeDrop, adontsDrop)
  const path = roadTrip(map, cascadeDrop, q)
  let meters = 0
  const roads = []
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i]
    const link = a.links?.find((l) => l.to === b && (!l.edge.street.one || l.sign === 1))
    if (a.links && b.links) assert.ok(link)
    const edge = link?.edge || a.edge || b.edge
    if (edge.street.one) assert.ok((b.x - a.x) * edge.nx + (b.z - a.z) * edge.nz >= -0.001)
    const name = edge.street.en
    if (name && name !== roads.at(-1)) roads.push(name)
    const length = distance(a, b)
    meters += length
    for (let n = 0; n < length; n++) {
      const x = a.x + ((b.x - a.x) * n) / length,
        z = a.z + ((b.z - a.z) * n) / length
      const wheel = {}
      tyreSurface(x, z, wheel)
      assert.ok(Math.hypot(wheel.grade, wheel.gradeX) < 0.15)
      if (Math.hypot(x - lambada.x, z - lambada.z) < 32) assert.ok(Math.abs(wheel.floor - 179.008) < 0.02)
    }
  }
  assert.ok(meters > 6300 && meters < 6500)
  assert.match(
    roads.join('/'),
    /Teryan.*Myasnikyan.*Saralanj.*Azatutyan.*Lambada.*Komitas.*Shirvanzade.*Adonts/,
  )
  assert.match(nextTurn(path).text, /Right.*Moskovyan/)
  assert.equal(ground(cascadeDrop.x, cascadeDrop.z), 0)
  assert.equal(ground(east + 187, south - 1210), 114)
  assert.equal(ground(adontsDrop.x, adontsDrop.z), 195)
})
test('underground route passes beneath the deck without a height jump', () => {
  const { x, z, angle } = lambada
  let y = elevation(x, z)
  for (let v = -124; v <= 124; v += 0.25) {
    const a = x + 6 * Math.cos(angle) + v * Math.sin(angle),
      b = z + 6 * Math.sin(angle) - v * Math.cos(angle)
    const next = ground(a, b, y)
    if (v > -124) assert.ok(Math.abs(y - next) < 0.05)
    if (Math.abs(v) < 18) assert.ok(elevation(a, b) - next > 6)
    y = next
  }
  assert.equal(ground(x, z, 179), 179)
})
test('reverse on a one-way segment requires a detour', () => {
  const e = map.edges.find((k) => k.street.one && k.length > 30 && k.street.en === 'Azatutyan Avenue')
  const pt = (t) => ({ x: e.a.x + t * e.dx, z: e.a.z + t * e.dz })
  assert.equal(map.route(pt(0.1), pt(0.9)).length, 2)
  assert.ok(map.route(pt(0.9), pt(0.1)).length > 2)
})
test('Lavash pin opens on Tumanyan and the northern building import extends past Adonts', () => {
  const q = map.nearest(lavashDoor.x, lavashDoor.z)
  assert.equal(q.edge.street.en, 'Tumanyan Street')
  assert.ok(map.route(cascadeDrop, q).length > 2)
  for (let z = 1.6; z < 6; z += 0.25) {
    const p = lavash.world(0, z)
    assert.ok(!map.solid(p.x, p.z))
  }
  assert.ok(map.blocks.filter((b) => b.pts[0].z < south - 3100).length > 1000)
})
