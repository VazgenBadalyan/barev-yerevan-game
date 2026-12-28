import { church } from '../src/cathedralPlan.js'
import { walkingLeg } from '../src/driveRoute.js'
import { bridges, deck, pond, aragast } from '../src/gardenPlan.js'
import { insidePolygon } from '../src/streets.js'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { makeNetwork, pins, east, south, distance } from '../src/streets.js'
import { civic, civicIds, civicParking } from '../src/civicPlan.js'
import { addressIndex, key } from '../src/address.js'
import { frame } from '../src/sites.js'
import { ground, tyreSurface } from '../src/terrain.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const map = makeNetwork(data)
const book = addressIndex(map)

test('each imported footprint keeps its use, storeys, roof, material and front edge', () => {
  assert.equal(data.profiles.length, data.blocks.length)
  for (const { profile: p, pts } of map.blocks) {
    assert.ok(p.use)
    assert.ok(Number.isInteger(p.floors) && p.floors >= 0)
    assert.equal(typeof p.material, 'string')
    assert.equal(typeof p.roof, 'string')
    if (!p.door) continue
    assert.ok(Math.abs(1 - Math.hypot(p.door.nx, p.door.nz)) < 1e-6)
    const a = pts[p.front],
      b = pts[(p.front + 1) % pts.length]
    assert.ok(Math.abs(distance(p.door, a) + distance(p.door, b) - distance(a, b)) < 0.0001)
  }
})
test('house numbers and Armenian and English street names resolve to the same footprints', () => {
  for (const [text, id] of [
    ['Aram 9', -9009],
    ['19 Baghramyan', 1267676],
    ['Մարշալ Բաղրամյան պողոտա 19', 1267676],
    ['Marshal Baghramyan Avenue 26', 82683517],
    ['Abovyan 18', 31623414],
    ['18 Աբովյան փողոց', 31623414],
    ['Tumanyan 21', 32804175],
    ['Saryan 3', 48277828],
    ['31 Pushkin', 217848036],
    ['Moskovyan 40', 82550786],
    ['5 Mashtots', 82550823],
    ['Kond 11', 424289177],
  ])
    assert.equal(book.matches.get(key(text))?.id, id, text)
  assert.equal(book.matches.has(key('Abovyan 991231')), false)
})
test('at least 14,000 indexed addresses have a clear on-foot position in the footprint map', () => {
  let count = 0
  for (const entry of new Set(book.matches.values())) {
    const place = book.locate(entry)
    if (!place.walk) continue
    assert.ok(!map.solid(place.x, place.z))
    assert.ok(!map.contact(place.x, place.z, 0.52))
    count++
  }
  assert.ok(count >= 14000)
})
test('civic visits have a clear walking approach and keep players out of traffic', () => {
  const ids = new Set(map.blocks.map((q) => q.id))
  for (const id of civicIds) assert.ok(ids.has(id), String(id))
  assert.equal(civic.length, pins.filter((q) => q.id).length)
  for (const pin of pins.filter((q) => q.id)) {
    const { name, x, z, walk } = pin
    const road = map.nearest(x, z)
    assert.ok(road.d > road.edge.street.w / 2 + 0.5, name)
    assert.ok(!map.contact(x, z, 0.55), name)
    assert.ok(Number.isFinite(walk.at(-1).pitch) && Number.isFinite(walk.at(-1).yaw))
    let a = map.nearest(walk[0].x, walk[0].z)
    for (const b of walk) {
      for (let j = 0; j <= 100; j++)
        assert.ok(!map.solid(a.x + ((b.x - a.x) * j) / 100, a.z + ((b.z - a.z) * j) / 100), name)
      a = b
    }
  }
})
test('ascending landmark staircases raises both pedestrian and wheel contact', () => {
  for (const [x, z, angle, from, to] of [
    [189, 357, 1.512, 8.3, 2.4],
    [-486, -598, -2.984, 26, 13.3],
    [church.origin.x - east, church.origin.z - south, church.angle, 17.86, 10.45],
    [-426, -305.8, -0.783, 15, 0.29],
  ]) {
    const site = frame(x + east, z + south, angle)
    let low, high
    for (let v = from; v > to; v -= 0.1) {
      const a = site.world(0, v)
      low ??= ground(a.x, a.z)
      high = ground(a.x, a.z)
      const wheel = {}
      tyreSurface(a.x, a.z, wheel)
      assert.ok(Math.abs(wheel.floor - high - 0.008) < 0.001)
    }
    assert.ok(high > low + 1)
  }
})
test('street furniture is indexed on the tile containing its recorded coordinates', () => {
  assert.ok(data.fixtures.length > 14000)
  for (const [kind, u, v] of data.fixtures) {
    const x = east + u * 0.1,
      z = south + v * 0.1
    const near = map.fixtures(Math.floor(x / 144), Math.floor(z / 144))
    // Stripes move with a street that makes room for its pavement.
    const loose = kind === 'crossing' ? 2 : 0
    assert.ok(near.some((q) => q.kind === kind && Math.hypot(q.x - x, q.z - z) <= loose))
  }
})

test('vehicles at the public approaches clear the drive lane, walls and visit positions', () => {
  const bays = civicParking(map, pins)
  assert.ok(bays.length >= 16)
  for (const spot of bays) {
    assert.ok(pins.every((p) => distance(p, spot) > 7.99))
    assert.ok(map.nearest(spot.x, spot.z).d > 3.15)
    assert.ok(!map.contact(spot.x, spot.z, 1.25))
    assert.ok(bays.every((q) => spot === q || distance(spot, q) > 6.29))
  }
})

test('21 park destinations are inside their named polygons with walkable road approaches', () => {
  assert.equal(map.gardens.length, 21)
  assert.equal(map.gardens.filter((q) => q.name.startsWith('Circular Park')).length, 7)
  for (const pin of map.gardens) {
    const { name, walk } = pin
    assert.ok(insidePolygon(pin.ring, pin.x, pin.z), name)
    let a = map.nearest(walk[0].x, walk[0].z)
    for (const b of walk) {
      for (let i = 0; i <= 100; i++) {
        const x = a.x + ((b.x - a.x) * i) / 100,
          z = a.z + ((b.z - a.z) * i) / 100
        assert.ok(!map.solid(x, z) && !map.contact(x, z, 0.38, ground(x, z)), name)
      }
      a = b
    }
  }
})
test('both wooden bridges cross Lovers’ Park pond to dry island ground', () => {
  assert.ok(map.lovers.length > 10)
  for (const b of bridges) {
    for (let i = 0; i <= 50; i++) {
      const x = pond.x + b.x + (b.dx * b.len * i) / 50,
        z = pond.z + b.z + (b.dz * b.len * i) / 50
      assert.ok(Math.abs(ground(x, z) - (pond.y + deck(i / 50))) < 0.09)
      assert.ok(!map.solid(x, z) && !map.contact(x, z, 0.38, ground(x, z)))
    }
  }
  assert.ok(map.solid(pond.x, pond.z))
})

test('the marker progresses from the curb through each turn to a park entrance or bridge', () => {
  for (const pin of [...map.gardens, ...pins].filter((q) => q.walk?.length > 1)) {
    const { walk, name } = pin
    const drop = map.nearest(walk[0].x, walk[0].z)
    assert.equal(walkingLeg({ x: 0, z: 0 }, drop, walk), null)
    for (let i = 0; i < walk.length; i++) {
      const a = i ? walk[i - 1] : drop,
        b = walk[i]
      assert.equal(walkingLeg(a, drop, walk)[1], b, name)
      const mid = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }
      assert.equal(walkingLeg(mid, drop, walk)[1], b, name)
    }
  }
})
test('walking forward from the Lovers’ Park visit stays on the deck to the island', () => {
  const start = map.gardens.find((q) => q.id === 32401461).walk.at(-1)
  const bridge = bridges[1]
  for (let d = 0; d < bridge.len + 1; d += 0.2) {
    const x = start.x + Math.sin(start.yaw) * d,
      z = start.z - Math.cos(start.yaw) * d
    assert.ok(!map.solid(x, z))
    assert.ok(!map.contact(x, z, 0.38, ground(x, z)))
    assert.ok(ground(x, z) > pond.y + 0.07)
  }
})

test('Poplavok shares a level waterline with the cafe and keeps pedestrians on the bank', () => {
  assert.ok(map.poplavok.length > 12)
  assert.ok(map.solid(aragast.x, aragast.z))
  for (const p of map.poplavok) assert.ok(Math.abs(ground(p.x, p.z) - aragast.y) < 0.001)
  assert.equal(map.gardens.find((q) => q.aliases.includes('Poplavok')).id, 31861365)
  assert.equal(map.gardens.find((q) => q.aliases.includes('Friendship Hands')).id, 31861367)
})
test('both timber bridge rails have collision along their spans', () => {
  for (const b of bridges)
    for (const side of [-0.72, 0.72]) {
      const x = pond.x + b.x + (b.dx * b.len) / 2 + b.dz * side,
        z = pond.z + b.z + (b.dz * b.len) / 2 - b.dx * side
      assert.ok(map.contact(x, z, 0.38, ground(x, z)))
    }
})

test('surveyed secondary doors stay on the correct footprint, even on reversed courtyard walls', () => {
  let total = 0,
    multiple = 0
  for (const { profile: p, pts } of map.blocks) {
    if (!p.entrances) continue
    if (p.entrances.length > 1) multiple++
    for (const q of p.entrances) {
      const a = pts[q.edge],
        b = pts[(q.edge + 1) % pts.length],
        w = distance(a, b)
      assert.ok(Math.abs(distance(a, q) + distance(b, q) - w) < 0.00001)
      assert.ok(Math.abs(q.offset - p.sign * (distance(a, q) - w / 2)) < 0.00001)
      assert.ok(Math.abs(Math.hypot(q.nx, q.nz) - 1) < 0.00001)
      assert.ok(Math.abs((b.x - a.x) * q.nx + (b.z - a.z) * q.nz) < 0.00001)
      assert.ok(Math.abs(q.offset) < w / 2 - 0.745)
      total++
    }
  }
  assert.ok(total >= 2250 && multiple >= 500)
})
