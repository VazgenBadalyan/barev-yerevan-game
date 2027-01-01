import { test } from 'node:test'
import assert from 'node:assert/strict'
import { delivery, pickup, stops } from '../src/cakePlan.js'
import { challenges, missions, scoreBook, mountainMissions } from '../src/missionBook.js'
import { agreed, outingPlaces, placeOf } from '../src/outingPlaces.js'
import { service } from '../src/servicePlan.js'
import { readFileSync, existsSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { invitations } from '../src/invitations.js'
import { order } from '../src/weddingDay/chapters.js'
test('Mission posters, local stars and replay safeguards cover the entire menu', () => {
  assert.deepEqual(missions.map(([id]) => id).sort(), [
    'aragats',
    'brutents',
    'cake',
    'convoy',
    'door',
    'khash',
    'khinkali',
    'nardi',
    'narek',
    'parking',
    'paws',
    'ring',
    'sevan',
    'shoe',
    'storm',
    'suit',
    'vardavar',
    'water',
    'wedding',
  ])
  for (const [id] of missions) {
    const path = 'mission-' + id
    assert.ok(existsSync(new URL('../public/textures/' + path + '.jpg', import.meta.url)))
  }
  for (const { id } of invitations) assert.ok(missions.some((q) => q[0] === id))
  // Whatever the board shows, the game knows where it starts.
  const outingMissions = Object.values(outingPlaces).flatMap((q) => q.missions ?? [])
  assert.deepEqual(Object.keys(agreed), outingMissions, 'each of the two companies can be left out')
  const known = new Set([...challenges.map((q) => q[0]), ...invitations.map((q) => q.id), ...mountainMissions, ...outingMissions, ...order])
  known.delete('album')
  assert.deepEqual(new Set(missions.map((q) => q[0])), known)
  for (const id of outingMissions) assert.ok(placeOf(id), id + ' has a place')
  let jar = '{"family":2,"retired":3,"cake":99,"rent":2}'
  const storage = {
    getItem() {
      return jar
    },
    setItem(k, v) {
      jar = v
    },
  }
  const s = scoreBook(storage)
  assert.deepEqual(s.scores, {})
  assert.equal(s.record('cake', 2), true)
  assert.equal(s.record('cake', 1), false)
  assert.equal(s.record('missing', 1), false)
  assert.equal(s.record('family', 3), false)
  assert.equal(scoreBook(storage).scores.cake, 2)
  const readonly = scoreBook({
    getItem() {
      throw Error()
    },
    setItem() {
      throw Error()
    },
  })
  assert.ok(readonly.record('wedding', 3))
})
test('The delivery follows connected streets through Paronyan to the Dvin invitation', () => {
  const streets = makeNetwork(
    JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))),
  )
  for (const [i, q] of stops.entries()) {
    const a = i ? stops[0] : pickup
    const path = streets.route(a, q)
    assert.ok(path.length > 8)
    assert.ok(streets.nearest(q.x, q.z, true).d < 1)
    assert.ok(!streets.solid(q.x, q.z, 0))
  }
  const { spot } = invitations.find((q) => q.id === 'wedding')
  assert.ok(Math.hypot(spot.x - stops[1].x, spot.z - stops[1].z) < 9)
})
const advance = (d, t, v = 0, spin = 0, p = pickup, load = 1) => {
  for (let i = 0; i < Math.round(60 * t); i++) d.step(1 / 60, p, v, spin, 0, load)
}
test('Driving straight settles the spring, hard cornering tips the cake. Only one catch is possible.', () => {
  const d = delivery()
  advance(d, 4, 23)
  assert.ok(Math.abs(d.s.pitch) < 0.001 && d.s.damage < 0.04)
  advance(d, 1.3, 23, 1.7)
  assert.ok(d.s.alert)
  assert.ok(d.catchTier())
  assert.equal(d.catchTier(), false)
  advance(d, 5, 23, 1.7)
  assert.equal(d.s.layers, 2)
  assert.equal(d.catchTier(), false)
  advance(d, 16, 23, 1.7)
  assert.equal(d.s.layers, 0)
  assert.ok(!d.finish())
})
test('A scrape costs one impact. Finish once, stop on the road and earn only the applicable tip', () => {
  for (const [rush, time, expected] of [
    [true, 60, 1900],
    [false, 75, 1300],
    [true, 73, 900],
  ]) {
    const d = delivery(rush)
    d.impact()
    const a = d.s.damage
    for (let i = 0; i < 25; i++) d.impact()
    assert.equal(d.s.damage, a)
    advance(d, 0.1, 0, 0, stops[1])
    assert.ok(!d.finish())
    advance(d, 0.1, 1, 0, stops[0], 0)
    assert.equal(d.s.leg, 0)
    advance(d, 1, 1, 0, stops[0])
    assert.equal(d.s.leg, 1)
    advance(d, time, 5, 0, stops[1])
    assert.ok(!d.finish())
    advance(d, 0.1, 0, 0, stops[1])
    assert.ok(d.finish())
    assert.equal(d.s.tip, expected)
    assert.ok(!d.finish())
  }
})
test('Coffee needs three increasingly fast lifts and scorched foam retries the same step', () => {
  const g = service('gata')
  g.tick(15)
  assert.equal(g.s.time, 0)
  g.press('KeyE')
  g.tick(3)
  assert.equal(g.s.misses, 1)
  g.tick(0.7)
  const times = []
  for (let i = 0; i < 3; i++) {
    while (g.s.level < 0.75) g.tick(0.02)
    times.push(g.s.time)
    g.press('KeyE')
    g.tick(0.75)
  }
  assert.ok(g.s.done && g.s.stars === 2 && times[2] < times[1] && times[1] < times[0])
})
test('Breakfast expects tomato, egg and parsley in their own lanes and supports retries', () => {
  const g = service('breakfast', () => 0.04)
  g.press('Space')
  g.tick(3)
  assert.equal(g.s.misses, 1)
  g.tick(1)
  for (const i of [0, 0, 0, 1, 1, 2]) {
    assert.equal(g.target(), i)
    g.press('Digit' + (i + 1))
    g.tick(3)
    g.tick(1)
  }
  assert.ok(g.s.done && g.s.stars === 2)
})
