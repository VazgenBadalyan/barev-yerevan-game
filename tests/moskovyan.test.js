import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { east, south, makeNetwork, moskovyan, distance } from '../src/streets.js'
import { addressIndex, key } from '../src/address.js'
import { civicIds } from '../src/civicPlan.js'
import { ground, tyreSurface } from '../src/terrain.js'
import { moskovyanHomes, mosHouse, mosFace } from '../src/moskovyanHomes.js'
import {
  loft,
  loftDoor,
  loftSteps,
  schoolYard,
  schoolFlight,
  gateLine,
  pondCounter,
  waterside,
  counterPlaces,
  lakeOrder,
  toumanian,
  museumDatum,
  poetTreads,
  onPoetSteps,
  museumStart,
  mosStops,
  mosTrees,
  arcades,
  inArch,
  alleyStart,
  southArch,
  facingDownhill,
} from '../src/moskovyanWalk.js'
import { checkFront } from './checkFront.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
net.addRoofs(JSON.parse(readFileSync(new URL('../public/map/roofs.json', import.meta.url))))
test('Moskovyan, its first lane and Spendiarian use their own wall plans', () => {
  const blocks = net.blocks.filter((b) =>
    /^(Moskovyan Street( 1st lane)?|Aleksandr Spendiarian street)$/i.test(b.profile.en),
  )
  assert.equal(blocks.length, 44)
  for (const b of blocks) assert.ok(moskovyanHomes.has(b.id) || civicIds.has(b.id), String(b.id))
  const plans = net.blocks.filter((b) => moskovyanHomes.has(b.id))
  assert.equal(plans.length, 44) // excludes three civic landmarks, includes three courtyard pieces
  assert.equal(new Set(plans.map((b) => b.id)).size, 38)
  for (const b of plans) {
    const q = mosHouse(b)
    if (b.profile.floors) assert.equal(q.floors, b.profile.floors)
    let k = 0
    checkFront(b, () => mosFace(q, k++))
  }
})
test('Map visits, numeric address lookups and pavement trees agree with the street network', () => {
  const book = addressIndex(net)
  for (const stop of mosStops) {
    assert.ok(moskovyan.includes(stop))
    if (stop.driveIn) continue // both passages share the street address of No. 31
    const address = [stop.name, ...stop.aliases].map((a) => book.matches.get(key(a))).find(Boolean)
    assert.equal(address?.id, stop.id, stop.name)
    assert.equal(book.locate(address).name, stop.name)
  }
  for (const [u, v] of mosTrees) {
    const x = east + u,
      z = south + v,
      r = net.nearest(x, z)
    assert.ok(r.d - r.edge.street.w / 2 > 0.75 && !net.solid(x, z), [u, v].join(','))
  }
})
test('Each of the 54 museum treads is walkable, including the longer landings and the return view', () => {
  assert.equal(poetTreads.length, 54)
  const p = museumStart.lookout
  assert.equal(onPoetSteps(p.x, p.z), undefined)
  let h
  for (let i = 1; i <= 54; i++) {
    const step = poetTreads[54 - i]
    for (const v of [step.start + 0.01, step.end - 0.01]) {
      const { x, z } = toumanian.world(0, v)
      assert.equal(onPoetSteps(x, z).number, i)
      const y = ground(x, z)
      assert.ok(Math.abs(y - museumDatum - step.top) < 1e-5)
      if (h != null && v === step.start + 0.01) assert.ok(Math.abs(y - h - 0.146) < 1e-5)
      assert.ok(!net.contact(x, z, 0.47, y) && !net.solid(x, z, y))
      h = y
    }
  }
  const top = toumanian.world(0, 1)
  assert.equal(facingDownhill(top, p.yaw), false)
  assert.equal(facingDownhill(top, p.yaw + Math.PI), true)
  assert.equal(facingDownhill(p, p.yaw + Math.PI), false)
})
test('Both Zoryan vaults can be crossed on foot and driven into from the two-way access lanes', () => {
  for (const [index, { site, length }] of arcades.entries()) {
    const stop = [alleyStart, southArch][index],
      drive = stop.driveIn
    assert.equal(drive.yaw, site.angle)
    assert.ok(distance(drive, site.world(0, 9.6)) < 0.01)
    assert.ok(!inArch(drive))
    assert.ok(inArch(site.world(0, -length * 0.5)))
    assert.ok(!inArch(stop.walk.at(-1)))
    for (let z = 9.6; z > -length - 1.86; z -= 0.12) {
      const centre = site.world(0, z)
      const road = net.nearest(centre.x, centre.z)
      assert.equal(road.edge.street.one, 0)
      if (z < 0 && z > -length) assert.ok(road.d < 0.48)
      for (let side of [-0.36, 0, 0.36]) {
        const { x, z: v } = site.world(side, z)
        assert.ok(!net.contact(x, v, 1.35) && !net.solid(x, v), [index, side, z].join(','))
      }
    }
  }
})

test('All three Pushkin School entrances share seven steps with the streamed court and tyres', () => {
  const building = net.blocks.find((b) => b.id === 32861125)
  assert.ok(building.earlierRoof)
  assert.equal(building.h, 16.28)
  assert.equal(schoolFlight.length, 7)
  for (const u of [-2.944, 0, 2.944]) {
    const sample = (v) => {
      const p = schoolYard.world(u, v)
      return ground(p.x, p.z)
    }
    let prev = sample(4.1)
    assert.equal(prev, 0.08)
    for (const step of schoolFlight) {
      const p = schoolYard.world(u, step.depth - 0.18),
        wheel = {}
      const y = ground(p.x, p.z)
      assert.equal(y, step.top)
      assert.ok(!net.contact(p.x, p.z, 0.41, y))
      assert.ok(y > prev && y - prev < 0.15)
      tyreSurface(p.x, p.z, wheel, y)
      assert.ok(Math.abs(wheel.floor - y - 0.008) < 0.001)
      assert.ok(Math.hypot(wheel.gradeX, wheel.grade) > 0.41)
      prev = y
    }
    assert.equal(sample(0.83), prev)
    assert.equal(sample(gateLine + 1), 0)
  }
  const landing = schoolYard.world(9.41, 2)
  assert.equal(ground(landing.x, landing.z), schoolFlight[0].top)
})

test('The lakeside coffee route avoids the shop, case, tables and umbrella bases', () => {
  const cafe = net.blocks.find((b) => b.id === waterside.id)
  assert.equal(cafe.h, 3.38)
  assert.equal(waterside.cafe, lakeOrder)
  assert.ok(distance(waterside.lookout, lakeOrder) < 2.44)
  const drop = net.nearest(waterside.curb.x, waterside.curb.z, true)
  const line = [drop, ...waterside.walk, waterside.lookout, pondCounter.world(0, 6.3)]
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1],
      b = line[i]
    for (let j = 0; j <= 125; j++) {
      const X = a.x + ((b.x - a.x) * j) / 125,
        Z = a.z + ((b.z - a.z) * j) / 125
      const { x, z } = pondCounter.local(X, Z)
      assert.ok(!net.solid(X, Z, ground(X, Z)) && !net.contact(X, Z, 0.47, ground(X, Z)))
      assert.ok(Math.hypot(x + 4.647, z - 0.407) > 1.02)
      for (const [u, v, busy] of counterPlaces) {
        assert.ok(Math.abs(x - u) > 1.52 || Math.abs(z - v) > 0.946)
        if (Math.abs(u) < 4) assert.ok(Math.hypot(x - u - (busy ? 0 : 0.854), z - v - 0.851) > 0.62)
      }
    }
  }
})

test('Moskovyan 3A entrance rises from the side street to the projecting glass lobby', () => {
  for (const step of loftSteps) {
    const q = loft.world(loftDoor - step.run + 0.155, 1.45)
    assert.ok(Math.abs(ground(q.x, q.z) - step.top) < 0.0001)
  }
  const q = loft.world(loftDoor, 1.52)
  assert.equal(ground(q.x, q.z), loftSteps.at(-1).top)
})
