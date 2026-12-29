import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { addressGuide } from '../src/addressGuide.js'
import { cityClock } from '../src/dayCycle.js'
import { terraceGlow, terraces } from '../src/terraces.js'
import { makeNetwork } from '../src/streets.js'
import { walks, deckHeight, summitWalk, deck } from '../src/monumentWalk.js'
import { hill } from '../src/sites.js'
import { ground, tyreSurface, summit } from '../src/terrain.js'
import { loadBasin, wading } from '../src/basin.js'
import { cityPoint, plazaPoint } from '../src/republicPlan.js'
import { rounds, waterFight, keepInside } from '../src/vardavarPlan.js'
import { jet } from '../src/jet.js'
import { winter } from '../src/season.js'

// The pools and fountains have water in summer.
winter.value = 0

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
loadBasin(net.pool)

test('a continuous day, sunset, night, dawn and four clock shortcuts', () => {
  const c = cityClock()
  assert.equal(c.time(false), '18:42')
  assert.equal(c.time(true), '21:00')
  c.advance(96)
  assert.ok(c.darkness > 0.4 && c.darkness < 0.7)
  c.advance(96)
  assert.equal(c.index, 3)
  assert.equal(c.darkness, 1)
  c.advance(1728)
  assert.equal(c.time(false), '18:42')
  assert.deepEqual([c.skip(), c.skip(), c.skip(), c.skip()], ['Night', 'Morning', 'Afternoon', 'Golden hour'])
  for (let i = 0; i < 1920; i++) {
    c.advance(1)
    assert.ok(c.noon + c.morning + c.darkness <= 1.000001)
    assert.match(c.time(false), /^[0-2]\d:[0-5]\d$/)
  }
})

test('each supper terrace is warm nearby, with no lighting contribution far away', () => {
  assert.equal(terraces.length, 11)
  for (const { site } of terraces) assert.equal(terraceGlow(site.origin.x, site.origin.z), 1)
  assert.equal(terraceGlow(0, 0), 0)
})

test('the west path, arch steps, service lane and covered climb join the deck in both directions', () => {
  assert.equal(walks[0].h, summit)
  assert.ok(walks[2].x < -10)
  assert.equal(walks[3].steps, 40)
  assert.equal(
    walks.slice(8, 11).reduce((n, q) => n + q.steps, 0),
    29,
  )
  assert.deepEqual(
    walks
      .slice(15)
      .filter((q) => q.steps)
      .map((q) => q.steps),
    [10, 24, 3, 60, 16],
  )
  for (const reverse of [false, true]) {
    let h = reverse ? walks.at(-1).y : summit
    for (const q of reverse ? [...walks].reverse() : walks) {
      const n = Math.ceil(q.length / 0.083)
      for (let j = 0; j <= n; j++) {
        const t = reverse ? 1 - j / n : j / n,
          x = -6000 + q.a + (q.x - q.a) * t,
          z = 3000 + q.b + (q.z - q.b) * t
        const y = ground(x, z, h),
          wheel = {}
        assert.ok(Math.abs(y - h) < 0.32, 'broken step at ' + x + ' ' + z)
        assert.ok(!net.solid(x, z, y) && !net.contact(x, z, 0.43, y))
        tyreSurface(x, z, wheel, y)
        assert.ok(Math.abs(wheel.floor - y) < 0.29)
        assert.ok(Number.isFinite(wheel.grade + wheel.gradeX))
        h = y
      }
    }
  }
})
test('the bridge is walkable above both carriageways and preserves street-level tyres below', () => {
  for (let z = 1939; z <= 1956; z += 0.25) {
    const x = -5930,
      road = ground(x, z),
      tyre = {}
    assert.ok(road < deckHeight - 4)
    assert.equal(ground(x, z, deckHeight), deckHeight)
    assert.equal(summitWalk(x, z, road), undefined)
    tyreSurface(x, z, tyre, road)
    assert.ok(Math.abs(tyre.floor - road) < 0.05)
  }
  for (let z = deck.lip; z >= deck.back; z -= 0.22)
    assert.equal(ground(-5942, z + 3000, deckHeight), deckHeight)
  assert.equal(summitWalk(...Object.values(hill.world(20, -357)), summit), undefined)
})

test('Vardavar can reach water without moving the crowd lanes into the pool', () => {
  const a = rounds[0],
    p = a.world(0, -55)
  keepInside(a, p)
  assert.ok(plazaPoint(p)[1] < -89)
  assert.ok(wading({ ...p, y: 0 }))
  assert.ok(!wading({ ...p, y: 1.2 }))
  assert.ok(!wading({ ...cityPoint(8, -65), y: 0 }))
  assert.equal(a.laneDepth, 14)
})

test('a shot travels before scoring, leads the runner and misses if the runner escapes', () => {
  assert.ok(jet(16).duration > jet(4).duration)
  for (const hz of [30, 60, 120]) {
    for (const dodge of [true, false]) {
      const g = waterFight(0),
        p = g.site.start,
        target = g.actors[3]
      for (let i = 0; i < hz; i++) g.tick(1 / hz, p)
      g.tick(1 / hz, p, target, true)
      const flight = g.flights[0]
      assert.notEqual(flight.x, target.x)
      assert.equal(g.score, 0)
      if (dodge) target.x += 3
      while (flight.left > 1 / hz) g.tick(1 / hz, p)
      assert.equal(g.score, 0)
      g.tick(1 / hz, p)
      assert.equal(g.score, dodge ? 0 : 1)
      assert.equal(g.flights.length, 0)
    }
  }
})

test('building guide limits address data to nearby front doors with recorded facts', () => {
  const guide = addressGuide(net.blocks)
  const found = []
  guide.nearby(-6510, 2780, (q) => found.push(q))
  assert.ok(found.some((q) => q.name.includes('Saryan')))
  assert.ok(found.every((q) => q.story.includes('OpenStreetMap') && !q.story.includes('undefined')))
  guide.nearby(0, 0, () => assert.fail('out of city'))
  assert.equal(
    addressGuide([{ profile: { en: 'X', number: '2', door: { x: 0, z: 0, nx: 1, nz: 0 } } }]).count,
    0,
  )
})
