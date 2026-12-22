import { tashirEntrances } from '../src/tashirPlan.js'
import { toTashir } from '../src/aznavourPlan.js'
import { walkingLeg } from '../src/driveRoute.js'
import { aznavour, makeNetwork, pins, distance, insidePolygon, east, south } from '../src/streets.js'
import {
  atChess,
  filmWalk,
  findStar,
  kerb,
  stars,
  structures,
  pool,
  water,
  palace,
} from '../src/aznavourPlan.js'
import { innerHouse, innerHomes, addressViews } from '../src/innerHomes.js'
import { easternFace } from '../src/eastHomes.js'
import { addressIndex } from '../src/address.js'
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { ground } from '../src/terrain.js'
import { civicIds } from '../src/civicPlan.js'
import { checkFront } from './checkFront.js'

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
test('The inner streets use their mapped fronts and recorded levels', () => {
  let count = 0
  for (const b of net.blocks) {
    const plan = innerHouse(b.id, b.profile, b.h)
    if (!plan || civicIds.has(b.id)) continue
    count++
    if (b.profile.floors) assert.equal(plan.floors, b.profile.floors)
    checkFront(b, (id, primary, w) => easternFace(plan, primary, w))
  }
  assert.equal(count, 84)
  assert.equal(innerHomes.size, 82)
})
test('the Cascade connects to all Aznavour Square stops and residential views', () => {
  const stops = [...aznavour, ...addressViews(east, south)]
  assert.equal(stops.length, 32)
  assert.equal(stops.filter((q) => q.cafe).length, 1)
  for (const q of stops) {
    const p = q.lookout || q.walk.at(-1)
    const anchor = q.curb || (q.viaView ? p : q.entrance) || q.walk[0]
    const drop = net.nearest(anchor.x, anchor.z)
    assert.ok(net.route(pins[2], drop).length, q.name)
    const near = net.nearest(p.x, p.z)
    assert.ok(near.d - near.edge.street.w / 2 > 0.49, q.name)
    const path = q.entrance ? (q.viaView ? [p, q.entrance] : [q.entrance, p]) : q.walk
    clear([drop, ...path], q.name)
    if (q.cafe) {
      assert.ok(q.cafe.items.length >= 2)
      assert.ok(distance(q.cafe, q.entrance) < 0.01)
    }
  }
})

test('Each viewpoint for an address still belongs to a searchable building', () => {
  const ids = new Set([...addressIndex(net).matches.values()].map((q) => q.id))
  for (const v of addressViews(east, south)) {
    assert.ok(ids.has(v.id), String(v.id))
    assert.ok(innerHomes.has(v.id))
  }
})
test('Every film star is readable from clear pavement and pays only once per visit', () => {
  const walk = filmWalk()
  assert.equal(stars.length, 30)
  for (const [i, p] of stars.entries()) {
    assert.equal(ground(p.x, p.z), 0, p.name)
    assert.equal(findStar(p), p)
    assert.ok(!atChess(p))
    clear([p, p], p.name)
    assert.ok(p.name && p.hy)
    assert.deepEqual(walk.discover(p), {
      fresh: true,
      count: i + 1,
      prize: i === 4 ? 1000 : i === 29 ? 6000 : 0,
    })
    assert.ok(walk.seen(p))
    assert.deepEqual(walk.discover(p), { fresh: false, count: i + 1, prize: 0 })
  }
})
test('The fountain, arcade piers and furniture have collision geometry with clear approaches', () => {
  assert.equal(kerb.length, 48)
  assert.ok(insidePolygon(kerb, pool.origin.x, pool.origin.z))
  assert.ok(net.solid(pool.origin.x, pool.origin.z, 0))
  for (const p of kerb) assert.ok(net.contact(p.x, p.z, 0.42, 0))
  for (const [site, walls] of structures)
    for (const w of walls) {
      const p = site.world(w.x, w.z)
      assert.ok(net.solid(p.x, p.z, 0))
    }
  assert.ok(atChess(aznavour.find((q) => q.chess)))
  assert.ok(
    distance(
      water.origin,
      aznavour.find((q) => q.name === 'Pulpulak'),
    ) < 2.156,
  )
  const foot = palace.world(0, 6.4),
    landing = palace.world(0, 2.23)
  assert.equal(clear([foot, landing], 'cinema steps'), 1.6)
})

test('Pushkin walk leads directly to the working fifth escalator without the one-way detour', () => {
  const walk = toTashir.walk
  assert.equal(walk.at(-1), tashirEntrances[4].walk.at(-1))
  assert.equal(aznavour.at(-1), toTashir)
  clear(walk, 'Abovyan and Pushkin')
  let length = 0
  for (let i = 1; i < walk.length; i++) {
    length += distance(walk[i - 1], walk[i])
    const leg = walkingLeg(walk[i - 1], walk[0], walk)
    assert.equal(leg.at(-1), walk.at(-1))
    assert.ok(leg.length <= walk.length - i + 1)
  }
  assert.ok(length > 215 && length < 285)
  clear([...walk].reverse(), 'Pushkin and Abovyan')
})
