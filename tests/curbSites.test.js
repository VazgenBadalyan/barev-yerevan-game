import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeNetwork, size } from '../src/streets.js'
import { addressIndex, key } from '../src/address.js'
import { elevation } from '../src/elevation.js'
import { curbDetails, gateId, stopId, spanId } from '../src/curbSites.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const map = makeNetwork(data)
const blocks = map.blocks.filter((b) => b.curb)
const get = (id) => blocks.find((b) => b.id === id)
const empty = (p, radius, y) => !map.solid(p.x, p.z, y) && !map.contact(p.x, p.z, radius, y)

function roadGap(p) {
  let gap = Infinity
  for (const e of map.near(p.x, p.z)) {
    const u = p.x - e.a.x,
      v = p.z - e.a.z
    const t = Math.min(e.length, Math.max(0, u * e.nx + v * e.nz))
    gap = Math.min(gap, Math.hypot(u - t * e.nx, v - t * e.nz) - e.street.w / 2)
  }
  return gap
}

test('the curb sites occur once in the building index, with visible models owned by their tiles', () => {
  const expected = [
    gateId, 972572116, 1195289075, 1195289087, 1353432483, 1381292119, 1384189933, 1426460646, 1511774955,
  ]
  assert.deepEqual(
    blocks.map((b) => b.id),
    expected,
  )
  for (const b of blocks) {
    assert.equal(map.blocks.filter((other) => b.id === other.id).length, 1)
    const { x, z } = b.curb.site.origin
    const here = map.features(Math.floor(x / size), Math.floor(z / size))
    assert.equal(here.filter((item) => item === b).length, 1)
    const pieces = [],
      signs = [],
      panels = [],
      stone = []
    curbDetails(
      b,
      pieces,
      elevation,
      (...args) => signs.push(args),
      (...args) => panels.push(args),
      stone,
    )
    const boxes = [...pieces, ...stone]
    assert.ok(boxes.length >= 12 && boxes.length < 128)
    for (const row of boxes) {
      assert.ok(row.every(Number.isFinite))
      assert.ok(row.slice(3, 6).every((n) => n > 0))
    }
    if (b.id === stopId) {
      assert.equal(panels.length, 3)
      assert.ok(b.curb.lit)
      assert.equal(signs[0][0], 'Բժշկական համալսարան')
      const stops = map.fixtures(Math.floor(x / size), Math.floor(z / size)).filter((f) => f.shelter === stopId)
      assert.equal(stops.length, 1)
    }
    if (b.id === 972572116) assert.equal(signs[0][0], '155')
  }
  assert.equal(get(1384189933).profile.material, 'metal')
  assert.equal(get(1426460646).profile.roof, 'flat')
  assert.equal(get(1426460646).profile.floors, 1)
})

test('no curb wall, post or bench crosses a carriageway, including at the two-street junction', () => {
  for (const b of blocks) {
    const { site, walls, level } = b.curb
    for (const o of walls) {
      const p = site.world(o.x, o.z)
      assert.ok(map.solid(p.x, p.z, level + 0.1))
      for (let i = -10; i <= 10; i++)
        for (let j = -6; j <= 6; j++) {
          const p = site.world(o.x + (o.w * i) / 10, o.z + (o.d * j) / 6)
          assert.ok(roadGap(p) > 0.29, b.id + ' at ' + i + ',' + j)
        }
    }
  }
})

test('Medical University has open boarding space, end openings, a solid bench and overhead cover', () => {
  const { site, level } = get(stopId).curb
  for (const x of [-2.77, 0, 2.77]) {
    for (let n = 0; n <= 24; n++) assert.ok(empty(site.world(x, 2.2 - n * 0.091), 0.285, level))
  }
  assert.ok(empty(site.world(0, 0), 0.28, level + 1.85))
  assert.ok(!empty(site.world(0, 0), 0.28, level + 2.78))
  assert.ok(!empty(site.world(0, -0.63), 0.28, level))
})

test('the lower service road passes through both ends of the garage with room for a car', () => {
  const { site, level } = get(spanId).curb
  for (let i = -32; i <= 32; i++) {
    for (const v of [-1.12, 0, 1.12]) assert.ok(empty(site.world(i / 4, v), 1.085, level))
  }
  assert.ok(empty(site.origin, 0.2, level + 3.4))
  assert.ok(!empty(site.origin, 0.2, level + 4.2))
})

test('Charents 155 resolves in both languages and looks along the pavement at the modelled door', () => {
  const book = addressIndex(map)
  for (const name of ['155 Charents Street', 'Չարենցի փողոց 155']) {
    const dest = book.locate(book.matches.get(key(name)))
    assert.equal(dest.id, 972572116)
    const p = dest.walk[0]
    assert.ok(empty(p, 0.52, 0))
    assert.ok(roadGap(p) > 0.32)
    const yaw = Math.atan2(dest.door.x - p.x, p.z - dest.door.z)
    assert.ok(Math.cos(p.yaw - yaw) > 0.99999)
    for (let k = 0; k < 8; k++)
      assert.ok(
        empty({ x: p.x + ((dest.door.x - p.x) * k) / 8, z: p.z + ((dest.door.z - p.z) * k) / 8 }, 0.045, 0),
      )
  }
})

test('the short garage leaves the adjacent courtyard gate accessible from Surb Hovhannes', () => {
  const gate = map.blocks.find(b => b.id === 1195289077).profile.gate
  assert.ok(gate)
  for (let step = 0.52; step < 3.85; step += 0.1) {
    const p = { x: gate.x + gate.nx * step, z: gate.z + gate.nz * step }
    assert.ok(empty(p, 0.45, elevation(p.x, p.z)))
  }
})


test('the Shengavit gate spans the service road without closing either mouth', () => {
  const { site, level } = get(gateId).curb
  for (let i = -18; i <= 18; i++) for (const v of [-1.05, 0, 1.05])
    assert.ok(empty(site.world(i / 4, v), 1.085, level))
  assert.ok(empty(site.origin, 0.2, level + 3.4))
  assert.ok(!empty(site.origin, 0.2, level + 4.2))
})

test('the four small Kentron buildings just above the source cutoff survive rounding', () => {
  for (const id of [1193176081, 1195289048, 1195289060, 1511742774]) {
    const matches = map.blocks.filter(b => b.id === id)
    assert.equal(matches.length, 1, String(id))
    const pts = matches[0].pts
    const x = pts.reduce((v, p) => v + p.x, 0) / pts.length
    const z = pts.reduce((v, p) => v + p.z, 0) / pts.length
    assert.ok(map.solid(x, z, elevation(x, z) + 0.1), String(id))
    assert.ok(pts.every(p => roadGap(p) > 0.29), String(id))
  }
})
