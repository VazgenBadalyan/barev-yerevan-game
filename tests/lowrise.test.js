import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import data from '../public/map/kentron.json' with { type: 'json' }
import review from '../previews/Kentron/RoofNotes.json' with { type: 'json' }
import { makeNetwork, east, south, pins, kond } from '../src/streets.js'
import { screen, screenBays, hillLookouts } from '../src/paronyanPlan.js'
import { screenGeometry } from '../src/paronyanScreen.js'
import { ground } from '../src/terrain.js'
import { elevation } from '../src/elevation.js'
import { rustaveliHouse, rustaveliShop } from '../src/rustaveliHomes.js'

const net = makeNetwork(data)
const registry = new Map(
  net.blocks.map((b) => {
    const p = b.pts[0]
    return [[b.id, Math.round((p.x - east) * 10), Math.round((p.z - south) * 10)].join(','), b]
  }),
)

test('Every applied estimate has seven independent mapped examples and keeps tags intact', () => {
  const file = readFileSync(new URL('../previews/Kentron/LowRise.csv', import.meta.url), 'utf8')
  const rows = file.trim().split(/\r?\n/).slice(1)
  assert.equal(rows.length, 890)
  const samples = new Map(data.blocks.map(([id], i) => [id, data.profiles[i]]))
  const seen = new Set()
  for (const line of rows) {
    const [district, id, x, z, level, votes, others] = line.split(',')
    const key = [id, x, z].join(','),
      b = registry.get(key),
      p = b.profile
    assert.ok(!seen.has(key) && !review[key])
    seen.add(key)
    assert.ok(!p.floors && !p.measured && !p.estimate)
    assert.equal(p[district.toLowerCase()].floors, +level)
    assert.equal(b.h, +level === 1 ? 3.62 : 6.82)
    const examples = others.split(' ').map((s) => s.split('/').map(Number))
    assert.equal(examples.length, 7)
    assert.equal(new Set(examples.map(([n]) => n)).size, 7)
    assert.equal(examples.filter(([, l]) => l === +level).length, +votes)
    assert.ok(+votes >= 5)
    for (const [peer, l] of examples) {
      assert.notEqual(peer, +id)
      const t = samples.get(peer)
      assert.equal(data.buildingUses[t[0]], p.use)
      assert.equal(t[1], l)
      assert.ok(l > 0)
    }
  }
})

test('Five oversize towers give way to low roofs behind the street, with a second storey over the shop', () => {
  assert.equal(Object.keys(review).length, 25)
  const paronyan = new Map([
    [991108741, 1],
    [991108729, 2],
    [1193176058, 2],
    [1193176061, 1],
  ])
  for (const [id, levels] of paronyan) {
    const row = Object.entries(review).find(([key]) => key.startsWith(id + ','))
    assert.ok(row && row[1][2].includes('map_action=pano'))
    assert.equal(row[1][0], levels)
  }
  assert.ok(Object.keys(review).every((key) => registry.has(key)))
  const tall = new Set([991108743, 424288451, 1138237147, 563581287, 5751923])
  for (const [key, [floors, note, url]] of Object.entries(review)) {
    const b = registry.get(key)
    assert.equal(b.profile.core.floors, floors)
    assert.ok(!b.profile.measured && !b.profile.floors)
    assert.ok(note && url.startsWith('https://www.google.com/maps/'))
    if (tall.delete(b.id)) assert.ok(b.h < 8)
  }
  assert.equal(tall.size, 0)
  const shop = net.blocks.find((b) => b.id === rustaveliShop)
  assert.equal(rustaveliHouse(shop).floors, 2)
  assert.equal(shop.profile.number, '17/9')
  assert.ok(!shop.profile.floors)
})

test('The Paronyan screen follows the pavement without blocking the road or sidewalk', () => {
  const shape = screenGeometry(elevation),
    bays = screenBays(elevation)
  shape.computeBoundingBox()
  assert.ok(shape.attributes.position.array.every(Number.isFinite))
  assert.ok(shape.attributes.position.count < 40000)
  for (const b of bays) {
    const p = screen.world(b.x, 0)
    assert.ok(net.solid(p.x, p.z, b.y + 0.6))
    const pavement = screen.world(b.x, 1.35)
    const lane = net.nearest(pavement.x, pavement.z)
    assert.ok(lane.d - lane.edge.street.w * 0.5 > 0.7)
    assert.ok(!net.contact(pavement.x, pavement.z, 0.49, ground(pavement.x, pavement.z)))
    const road = net.nearest(p.x, p.z, true)
    assert.ok(!net.contact(road.x, road.z, 1.36, ground(road.x, road.z)))
    assert.ok(shape.boundingBox.max.y >= b.top - 0.001)
  }
  shape.dispose()
})

test('Three Kond travel stops have a drivable approach and a clear walk from the curb', () => {
  for (const q of hillLookouts) {
    assert.ok(kond.includes(q))
    const p = q.walk[0],
      curb = net.nearest(p.x, p.z, true),
      road = net.nearest(p.x, p.z)
    assert.ok(net.route(pins[2], curb).length, q.name)
    assert.ok(road.d - road.edge.street.w / 2 > 0.7, q.name)
    const n = Math.ceil(Math.hypot(p.x - curb.x, p.z - curb.z) * 10)
    let h = ground(curb.x, curb.z)
    for (let i = 0; i <= n; i++) {
      const x = curb.x + ((p.x - curb.x) * i) / n,
        z = curb.z + ((p.z - curb.z) * i) / n,
        y = ground(x, z, h)
      assert.ok(!net.contact(x, z, 0.56, y) && Math.abs(y - h) < 0.31, q.name)
      h = y
    }
  }
})
