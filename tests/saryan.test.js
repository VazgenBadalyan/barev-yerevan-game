import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, distance, saryan, pins } from '../src/streets.js'
import { ground, tyreSurface } from '../src/terrain.js'
import { elevation } from '../src/elevation.js'
import { civicIds } from '../src/civicPlan.js'
import { saryanHomes } from '../src/saryanHomes.js'
import { koghHouse, koghFace } from '../src/koghHomes.js'
import { checkFront } from './checkFront.js'
import {
  postOffice,
  postSteps,
  sarian,
  studioDoor,
  easelView,
  museumId,
  inSarian,
  saryanWalk,
  gate,
} from '../src/saryanPlan.js'
const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('Saryan has an individual design on all 52 parts, with every return drawable', () => {
  const parts = net.blocks.filter((b) => b.profile?.en?.toLowerCase() === 'saryan street')
  assert.equal(parts.length, 52)
  assert.equal(new Set(parts.map((b) => b.id)).size, 50)
  assert.equal(new Set(parts.map((b) => b.profile.number)).size, 47)
  // 12/2 and 16/3 at the steps are drawn by hand, see saryanHouses.js.
  assert.equal(saryanHomes.size, 45)
  for (const b of parts) {
    const { id, profile: p, h } = b
    assert.equal(+saryanHomes.has(id) + civicIds.has(id), 1, String(id))
    if (civicIds.has(id)) continue
    const row = saryanHomes.get(id)
    assert.ok(row.door < row.rhythm.length)
    const design = koghHouse(id, p, h, row)
    checkFront(b, (_, primary, w) => koghFace(design, primary, w))
  }
})
test('The open arch leads to both sides of the exhibition and excludes cars', () => {
  const door = sarian.world(gate, -1.67),
    wing = sarian.world(5, 1)
  assert.ok(net.contact(door.x, door.z, 0.87))
  assert.ok(!net.contact(door.x, door.z, 0.495))
  assert.ok(!inSarian(wing))
  assert.ok(!inSarian(studioDoor.lookout))
  assert.ok(inSarian(easelView.lookout))
  assert.ok(pins.find((q) => q.id === museumId))
  for (let z = 4.45; z >= -7.87; z -= 0.125) {
    const p = sarian.world(gate, z)
    assert.ok(!net.solid(p.x, p.z) && !net.contact(p.x, p.z, 0.53))
    if (z < 0) assert.ok(inSarian(p))
  }
  for (let x = -7.63; x <= 7.52; x += 0.1) {
    const p = sarian.world(x, -7.806)
    assert.ok(!net.solid(p.x, p.z) && !net.contact(p.x, p.z, 0.507))
  }
  for (let [x, z] of [
    [gate, -9],
    [1.2, -9],
    [6, -5.9],
    [0, -12],
    [-8.5, 0.41],
    [1, -0.5],
  ]) {
    let p = sarian.world(x, z)
    assert.ok(net.solid(p.x, p.z), 'missing barrier at ' + [x, z])
  }
})
test('Saryan map visits have navigable approaches and the former post office has matching steps', () => {
  for (let q of saryanWalk) {
    assert.ok(saryan.includes(q))
    let p = q.curb || q.lookout,
      a = net.nearest(p.x, p.z, true)
    assert.equal(a.edge.street.en, 'Saryan Street')
    assert.ok(net.route(pins[2], a).length > 0)
    for (let b of q.walk) {
      const n = Math.ceil(distance(a, b) / 0.11)
      for (let j = 0; j <= n; j++) {
        const x = a.x + ((b.x - a.x) * j) / n,
          z = a.z + ((b.z - a.z) * j) / n
        assert.ok(!net.solid(x, z) && !net.contact(x, z, 0.49, ground(x, z)), q.name)
      }
      a = b
    }
  }
  const datum = elevation(postOffice.origin.x, postOffice.origin.z)
  for (let step of postSteps) {
    const { x, z } = postOffice.world(0, step.end - 0.08)
    const y = ground(x, z),
      tyre = {}
    assert.ok(Math.abs(y - Math.max(elevation(x, z), step.top + datum)) < 0.00001)
    tyreSurface(x, z, tyre)
    assert.equal(tyre.floor, y + 0.008)
  }
})
