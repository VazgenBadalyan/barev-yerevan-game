import { isMissing } from '../src/missingHouses.js'
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { kozern, makeNetwork, pins, distance, east, south } from '../src/streets.js'
import { ground } from '../src/terrain.js'
import { gateHomes } from '../src/gateHomes.js'
import { atAssembly, parliament, kozernHeights } from '../src/kozernPlan.js'
import { rows, questions, atMic, inAisle, floorAt } from '../src/chamberPlan.js'
import { civicIds } from '../src/civicPlan.js'
const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
function clear(path, name, y = ground(path[0].x, path[0].z)) {
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 1],
      b = path[j],
      n = Math.ceil(distance(a, b) / 0.093) || 1
    for (let k = 0; k <= n; k++) {
      const x = a.x + ((b.x - a.x) * k) / n,
        z = a.z + ((b.z - a.z) * k) / n,
        h = ground(x, z, y)
      const here = name + ' at ' + [x - east, z - south, h]
      assert.ok(!net.solid(x, z, h) && !net.contact(x, z, 0.452, h), here)
      assert.ok(Math.abs(h - y) < 0.325, here)
      y = h
    }
  }
  return y
}

test('All Parliament tab visits connect to Cascade and have walkable last legs', () => {
  assert.equal(kozern.length, 46)
  const names = new Set()
  for (const q of kozern) {
    assert.ok(!names.has(q.name))
    names.add(q.name)
    const p = q.lookout || q.walk.at(-1)
    assert.ok(p.visit && Number.isFinite(p.yaw + p.pitch) && Array.isArray(q.aliases), q.name)
    const street = net.nearest(p.x, p.z)
    assert.ok(street.d - street.edge.street.w / 2 > 0.49, q.name)
    const a = q.curb || q.walk[0],
      drop = net.nearest(a.x, a.z, false)
    assert.ok(net.route(pins[2], drop).length, q.name)
    assert.ok(net.route(drop, pins[2]).length, q.name + ' to Cascade')
    clear([drop, ...q.walk], q.name)
    if (q.tour) {
      const end = q.walk.at(-1),
        d = distance(end, p)
      assert.ok(distance(end, { x: p.x + Math.sin(p.yaw) * d, z: p.z - Math.cos(p.yaw) * d }) < 0.001, q.name)
      clear([p, end], q.name)
    }
  }
})

test('The Parliament tour follows the central stair right up to the doors', () => {
  const [start, base, door] = kozern[0].walk
  assert.ok(atAssembly(door) && !atAssembly(base) && !atAssembly(start))
  assert.ok(!atAssembly(parliament.world(5, 12)))
  assert.ok(ground(door.x, door.z) - ground(base.x, base.z) > 4.8)
  const pin = pins.find((q) => q.name === 'Parliament').walk.at(-1)
  let distanceToEntry = distance(pin, door)
  assert.ok(
    atAssembly({
      x: pin.x + Math.sin(pin.yaw) * distanceToEntry,
      z: pin.z - Math.cos(pin.yaw) * distanceToEntry,
    }),
  )
})
test('Central aisle, two side aisles and the gallery path avoid desks and dais', () => {
  let height = 0
  for (let z = 1.1; z < 13.55; z += 0.025) {
    assert.ok(inAisle(0, z))
    let y = floorAt(0, z)
    assert.ok(y >= height && y - height < 0.22)
    height = y
    for (let s of [-1, 1]) assert.ok(inAisle(s * z, 0.6))
  }
  assert.equal(height, rows.at(-1).y)
  assert.ok(!inAisle(0, 0) && !inAisle(0, -1) && !inAisle(0, 15))
  for (let { r } of rows) assert.ok(!inAisle(r * 0.6, r * 0.8))
  assert.ok(atMic(0, 1.21) && !atMic(0, 3.03))
  for (let [, a, k] of questions) assert.ok(a[k] && a.length === 3)
})
test('Each mapped piece on the eight approaches has a selected design or a dedicated model', () => {
  const list = net.blocks.filter((b) => !isMissing(b.id) &&
    /^(Frik|Ler Kamsari|Gevorg Emin|Hovhannes Kozerni|Sose|Leonid Azgaldyan|India|8 of March) Street( 2nd lane)?$/.test(
      b.profile.en,
    ),
  )
  assert.equal(list.length, 95)
  for (let b of list) {
    const design = gateHomes.get(b.id)
    if (!design) assert.ok(kozernHeights.has(b.id), b.id + ' missing')
    else assert.ok(design.style && design.wall && design.spacing > 2.5)
  }
  for (let [id, h] of kozernHeights) {
    assert.ok(civicIds.has(id))
    assert.equal(net.blocks.find((b) => b.id === id).h, h)
  }
})
test('Lane designs reference mapped footprints and set valid bay spacing and gate details', () => {
  const ids = new Set(net.blocks.map((b) => b.id))
  for (const [id, design] of gateHomes) {
    assert.ok(ids.has(id) && design.spacing > 2.5 && design.wall > 0, String(id))
    if (design.style === 'ironGate') {
      assert.ok(design.offset > 0 && design.offset < 1 && design.iron && design.roof)
      assert.ok(['balcony', 'pipes', 'yard', 'porch'].includes(design.detail))
    }
  }
})
