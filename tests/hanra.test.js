import { isMissing } from '../src/missingHouses.js'
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, hanra, pins, distance } from '../src/streets.js'
import { addressIndex, key } from '../src/address.js'
import { ground } from '../src/terrain.js'
import { hanraHomes } from '../src/hanraHomes.js'
import { kingHouse, kingFace, plotKey } from '../src/kingPapHomes.js'
import { civicIds } from '../src/civicPlan.js'
import { marketHomes } from '../src/marketHomes.js'
import { aramHomes } from '../src/aramPlan.js'
import { crossHomes } from '../src/crossroadsPlan.js'
import {
  mansion,
  inMansion,
  paintedRoom,
  hanraStops,
  hanraWalkers,
  yard76,
  yardTrees,
} from '../src/hanraPlan.js'
import { checkFront } from './checkFront.js'
const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
test('Hanrapetutyan has an individual design for each named section, including both wings at 62 and 67', () => {
  const pieces = net.blocks.filter((b) => b.profile.en === 'Hanrapetutyan Street' && !isMissing(b.id))
  assert.equal(pieces.length, 45)
  for (const b of pieces)
    assert.ok(
      [civicIds, marketHomes, aramHomes, crossHomes, hanraHomes].some((m) => m.has(b.id)),
      String(b.id),
    )
  const custom = net.blocks.filter((b) => hanraHomes.has(b.id))
  assert.equal(custom.length, 30)
  assert.equal(new Set(custom.map(plotKey)).size, 30)
  for (const b of custom) {
    const q = kingHouse(b)
    assert.ok(q.hanra)
    assert.equal(q.surfaces.length, b.pts.length)
    assert.ok(q.surfaces[q.edge])
    if (b.profile.floors) assert.equal(q.floors, b.profile.floors)
    let i = 0
    checkFront(b, (id, primary, w) => kingFace(q, i++, w))
  }
})
function pass(a, b, name) {
  const n = Math.ceil(distance(a, b) / 0.09) || 1
  let y = ground(a.x, a.z)
  for (let i = 0; i <= n; i++) {
    const x = a.x + ((b.x - a.x) * i) / n,
      z = a.z + ((b.z - a.z) * i) / n,
      h = ground(x, z, y)
    assert.ok(
      !net.contact(x, z, 0.46, h) && !net.solid(x, z, h) && Math.abs(h - y) < 0.31,
      name + ' at ' + [x + 6000, z - 3000, h],
    )
    y = h
  }
}
test('The map offers a route, a safe starting view and a walk from the kerb for each new stop', () => {
  assert.equal(hanra.length, 12)
  for (const q of hanraStops) {
    assert.ok(hanra.includes(q))
    const r = net.nearest(q.x, q.z)
    assert.ok(r.d - r.edge.street.w / 2 > 0.495, q.name)
    const drop = net.nearest(q.x, q.z, true)
    assert.ok(net.route(pins[2], drop).length, q.name)
    let a = drop
    for (const b of q.walk) {
      pass(a, b, q.name)
      a = b
    }
  }
})
test('No. 32 uses its mapped gate, admits people through the side door and excludes vehicles', () => {
  const index = addressIndex(net)
  for (const name of ['Hanrapetutyan 32', 'Հանրապետության 32']) {
    const entry = index.matches.get(key(name))
    assert.equal(index.locate(entry).lookout, paintedRoom.lookout)
    assert.ok(distance(entry.door, mansion.world(-1.9, 0)) < 0.035)
  }
  const gate = mansion.world(-1.9, 0.15)
  assert.ok(net.contact(gate.x, gate.z, 0.86, 0))
  assert.ok(!inMansion(paintedRoom.lookout))
  let a = paintedRoom.walk.at(-1)
  for (const [x, z] of [
    [1.15, -4.12],
    [4.81, -7.334],
    [5.142, -1.3],
    [0.68, -1.397],
    [0.68, -4.128],
    [-1.865, -4.123],
  ]) {
    const b = mansion.world(x, z)
    assert.ok(inMansion(b))
    pass(a, b, 'painted room')
    a = b
  }
  pass(a, paintedRoom.lookout, 'return to street')
})

test('The residents cross the gardens without entering traffic, buildings or furniture', () => {
  for (const [f, , x, z, u, v] of hanraWalkers) pass(f.world(x, z), f.world(u, v), 'resident')
  for (const [x, z] of yardTrees) {
    const p = yard76.world(x, z),
      s = net.nearest(p.x, p.z)
    assert.ok(s.d > s.edge.street.w * 0.5 + 1)
  }
})
