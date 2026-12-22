import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, distance } from '../src/streets.js'
import { ground } from '../src/terrain.js'
import { civicIds } from '../src/civicPlan.js'
import { oldTown } from '../src/oldTownPlan.js'
import { walkingLeg } from '../src/driveRoute.js'
import { koghHouse, koghFace } from '../src/koghHomes.js'
import { pushkinHomes } from '../src/pushkinHomes.js'
import {
  pushkin,
  pushkinHeights,
  churchWalk,
  candleWalk,
  courtyardWalk,
  byWick,
  inZoravor,
  zoravor,
  tamanyan,
  bayCenters,
} from '../src/pushkinPlan.js'
import { checkFront } from './checkFront.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('All mapped parts of Pushkin have an individual design, including divided addresses', () => {
  const parts = net.blocks.filter((b) => b.profile?.en?.toLowerCase() === 'pushkin street')
  assert.equal(parts.length, 46)
  assert.equal(new Set(parts.map((q) => q.id)).size, 43)
  assert.equal(new Set(parts.map((q) => q.profile.number)).size, 41)
  for (let b of parts) {
    assert.equal([pushkinHomes, civicIds, oldTown].filter((m) => m.has(b.id)).length, 1, String(b.id))
    if (pushkinHomes.has(b.id)) {
      const row = pushkinHomes.get(b.id)
      assert.ok(row.door >= 0 && row.door < row.rhythm.length)
      const q = koghHouse(b.id, b.profile, b.h, row)
      checkFront(b, (_, primary, w) => koghFace(q, primary, w))
    }
  }
  for (let [id, h] of pushkinHeights) {
    assert.ok(civicIds.has(id))
    assert.equal(net.blocks.find((b) => b.id === id).h, h)
  }
})
test('Walk from the car to all 22 views without crossing solid walls or clipping a pillar', () => {
  assert.equal(pushkin.length, 22)
  for (let q of pushkin) {
    const p = q.curb || q.walk[0]
    const drop = net.nearest(p.x, p.z, true)
    assert.ok(['Pushkin Street', 'Yeznik Koghbatsi Street'].includes(drop.edge.street.en))
    let a = drop
    for (let b of q.walk) {
      let n = Math.ceil(distance(a, b) / 0.107)
      if (q.walk.length > 1) assert.equal(walkingLeg(a, drop, q.walk)[1], b, q.name)
      for (let j = 0; j <= n; j++) {
        const x = a.x + ((b.x - a.x) * j) / n,
          z = a.z + ((b.z - a.z) * j) / n,
          y = ground(x, z)
        assert.ok(!net.solid(x, z, y) && !net.contact(x, z, 0.51, y), q.name + ' at ' + [x, z])
      }
      a = b
    }
  }
  assert.equal(courtyardWalk.walk.at(-1), candleWalk.lookout)
  assert.equal(
    walkingLeg(courtyardWalk.lookout, churchWalk.curb, courtyardWalk.walk)[1],
    courtyardWalk.walk[2],
  )
})
test('The main aisle is open on foot, while the portal keeps vehicles outside', () => {
  const entrance = zoravor.world(0, -0.18)
  assert.ok(!net.contact(entrance.x, entrance.z, 0.46))
  assert.ok(net.contact(entrance.x, entrance.z, 0.85))
  assert.ok(!inZoravor(churchWalk.lookout))
  assert.equal(byWick(churchWalk.lookout), -1)
  for (let z = 16; z >= -16.8; z -= 0.108) {
    const p = zoravor.world(0, z)
    assert.ok(!net.solid(p.x, p.z) && !net.contact(p.x, p.z, 0.53), 'Nave at ' + z)
    if (z < 0) assert.ok(inZoravor(p))
  }
  for (const s of [-1, 1]) {
    assert.equal(byWick(zoravor.world(0.71 * s, -4.223)), s === 1 ? 1 : 0)
    for (let [x, z] of [
      [2.36, -4.23],
      [2.525, -8.24],
      [2.525, -13.6],
      [4.296, -11.3],
      [7.561, 11],
      [3.4, -0.18],
      [5.66, -16],
    ]) {
      const p = zoravor.world(s * x, z)
      assert.ok(net.solid(p.x, p.z), 'Wall at ' + [x, z])
    }
  }
  for (let x of bayCenters) {
    const p = tamanyan.world(x, 1.17)
    assert.ok(net.solid(p.x, p.z))
  }
})
test('The mapped surface of Pushkin Street remains driveable through every segment', () => {
  const segments = net.edges.filter((q) => q.street.en === 'Pushkin Street')
  assert.equal(segments.length, 29)
  for (let e of segments) {
    const n = Math.ceil(distance(e.a, e.b) / 0.69)
    for (let j = 0; j <= n; j++) {
      const x = e.a.x + (e.dx * j) / n,
        z = e.a.z + (e.dz * j) / n,
        y = ground(x, z)
      assert.ok(!net.solid(x, z, y) && !net.contact(x, z, 1.05, y), 'Blocked road at ' + [x, z])
    }
  }
})

test('No. 6 keeps the service drive open and the camera below the arch', async () => {
  const { oldRow, pushkinGate: q } = await import('../src/pushkinPlan.js')
  const site = oldRow[1]
  for (const d of [-1, 1]) {
    for (const side of [-0.74, 0, 0.74]) {
      for (let i = 0; i <= 76; i++) {
        const z = -3 + d * (i * 0.23 - 8.74)
        const p = site.world(q.x + side, z)
        assert.equal(net.solid(p.x, p.z, 0), false)
        assert.equal(net.contact(p.x, p.z, 1.13, 0.52), null)
      }
    }
  }
  for (const x of [q.x - 1.4, q.x, q.x + 1.4]) {
    const p = site.world(x, -3)
    const height = q.soffit(p.x, p.z)
    assert.ok(!net.solid(p.x, p.z, height - 0.04))
    assert.ok(net.solid(p.x, p.z, height + 0.04))
    const hit = net.rayDistance({ ...p, y: 1.74 }, { x: 0, y: 1, z: 0 }, 11)
    assert.ok(Math.abs(hit + 1.74 - height) < 0.008)
  }
})

test('Above-ground forms at Pushkin 3A, 6, 8 and 12 retain their original map counts', () => {
  for (const [id, height, old, n] of [
    [119521895, 4.5, 3, 1],
    [168367653, 9.45, 4, 2],
    [119521906, 9.16, 3, 2],
    [850604684, 9.38, 3, 2],
  ]) {
    const b = net.blocks.find((q) => q.id === id)
    assert.equal(b.h, height)
    assert.equal(b.profile.floors, n)
    assert.equal(b.profile.mappedStoreys, old)
  }
})

test('The photographed passage at No. 51 opens onto a courtyard without changing the mapped route count', () => {
  const b = net.blocks.find((q) => q.id === 82683487)
  assert.deepEqual(b.footway.ways, [])
  const [a, c, d, e] = b.footway.soffits[0]
  const x = (a.x + c.x) / 2,
    z = (a.z + c.z) / 2
  const dx = (d.x + e.x) / 2 - x,
    dz = (d.z + e.z) / 2 - z
  for (let j = -8; j <= 30; j++) {
    const X = x + (j * dx) / 24,
      Z = z + (j * dz) / 24
    assert.equal(net.contact(X, Z, 1.23), null)
    assert.ok(!net.solid(X, Z, 0))
    if (j > 0 && j < 24) assert.ok(net.solid(X, Z, b.footway.ceiling + 0.1))
  }
  const L = Math.hypot(dx, dz)
  for (const direction of [1, -1]) {
    const p = {
      x: x + dx * (0.5 - direction * 0.55),
      z: z + dz * (0.5 - direction * 0.55),
      y: b.footway.ceiling - 1,
    }
    assert.equal(
      net.rayDistance(p, { x: (dx * direction) / L, z: (dz * direction) / L, y: 0 }, L * 1.08),
      L * 1.08,
    )
  }
})

test('Parked cars at 38/1 leave the passenger path, tower entrance and through lanes clear', async () => {
  const { pushkinCars, pushkinTrees, pushkinCourt } = await import('../src/pushkinCourt.js')
  const visit = pushkin.find((q) => q.id === 405987050)
  assert.equal(pushkinCars.length, 6)
  for (const [i, [x, z, a]] of pushkinCars.entries()) {
    const px = x - 6000,
      pz = z + 3000
    for (const t of [-1.42, 0, 1.42]) {
      const u = px + t * Math.sin(a),
        v = pz + t * Math.cos(a)
      assert.ok(!net.contact(u, v, 1.08, ground(u, v)))
      const road = net.nearest(u, v)
      assert.ok(road.d > road.edge.street.w / 2 + 1)
      for (const [tx, tz] of pushkinTrees) assert.ok(Math.hypot(tx - 6000 - u, tz + 3000 - v) > 1.53)
      for (const [cx, cz, dir] of pushkinCars.slice(i + 1))
        for (const j of [-1.42, 0, 1.42])
          assert.ok(Math.hypot(cx - 6000 + j * Math.sin(dir) - u, cz + 3000 + j * Math.cos(dir) - v) > 2.13)
      for (const [j, p] of [...visit.walk, pushkinCourt.world(1.58, 1.1)].entries()) {
        if (j === 0) continue
        const start = visit.walk[j - 1]
        for (let k = 0; k <= 50; k++) {
          const gap = Math.hypot(
            u - start.x - ((p.x - start.x) * k) / 50,
            v - start.z - ((p.z - start.z) * k) / 50,
          )
          assert.ok(gap > 1.65)
        }
      }
    }
  }
})

test('Pushkin dining destinations have clear, separate counters and a drive from Cascade', () => {
  const food = pushkin.filter(q => q.cafe)
  assert.equal(food.length, 6)
  for(const q of food){
    const { x, z } = q.entrance
    assert.ok(q.cafe.items.length >= 2 && distance(q.entrance, q.cafe) < 1, q.name)
    assert.ok(!net.contact(x,z,.46,ground(x,z)) && !net.solid(x,z,ground(x,z)),q.name)
    const drop=net.nearest(x,z,true)
    assert.ok(net.route(net.nearest(-5958,2417,true),drop).length > 1,q.name)
    for(const other of food)if(q!==other)assert.ok(distance(q.cafe,other.cafe)>4.88, q.name)
  }
})
