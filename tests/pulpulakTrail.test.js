import test from 'node:test'
import assert from 'node:assert/strict'
import { stampBook, springs, taps, nearestTap } from '../src/invitations.js'
import { fountainWalk, pulpulakTrail, tapRange } from '../src/pulpulakTrail.js'
import { makeNetwork } from '../src/streets.js'
import { ground } from '../src/terrain.js'
import { neighborhoodCars } from '../src/parkingPlan.js'
import data from '../public/map/kentron.json' with { type: 'json' }

const second = nearestTap(springs, new Set([springs.id]))
const third = nearestTap(second, new Set([springs.id, second.id]))
const beside = q => ({ x: q.x, z: q.z + (q.seven ? 2.42 : 1.48) })
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
function setup() {
  const book = stampBook(), jumps = []
  const nav = { select(q) { this.destination = q } }
  const guide = { start(route) { this.route = route } }
  const trail = pulpulakTrail(book, nav, guide, q => jumps.push(q.id))
  return { book, trail, nav, jumps, guide }
}

test('drinks in free roam leave the map and mission book alone at every fountain', () => {
  const { trail, book, nav } = setup()
  const cafe = {x: -6000, z: 3000}
  nav.select(cafe)
  for (const tap of taps) {
    const sip = trail.drink(tap, beside(tap))
    assert.match(sip.message, /18 s sprint/)
    assert.equal(sip.stars, undefined)
    assert.equal(nav.destination, cafe)
    assert.equal(book.drank.size, 0)
  }
  assert.ok(!trail.pending && !trail.active)
})

test('a nearby walk-up can start the trail without teleporting and a duplicate is still just one stop', () => {
  const { trail, book, nav, jumps } = setup()
  const tap = taps.find(q => q.walkUp)
  trail.choose(null, beside(tap), tap)
  assert.equal(nav.destination.lookout, tap)
  assert.equal(jumps.length, 0)
  trail.drink(tap, beside(tap))
  const first = nav.destination
  assert.ok(!first.lookout.walkUp)
  assert.match(trail.drink(tap, beside(tap)).message, /Already visited/)
  assert.equal(nav.destination, first)
  assert.equal(book.drank.size, 1)
  nav.select({ name: 'another mission' })
  trail.drink(second, beside(second))
  assert.equal(book.drank.size, 1)
  assert.equal(nav.destination.name, 'another mission')
})

test('leaving halfway saves the next turn and resuming is free, including after a detour', () => {
  const { trail, book, jumps, nav, guide } = setup()
  trail.choose(null, { x: 0, z: 0 })
  trail.drink(springs, beside(springs))
  const mid = guide.route.walk.at(-3)
  trail.choose('leave', mid)
  assert.ok(!trail.active && trail.pending)
  assert.equal(nav.destination, null)
  trail.drink(third, beside(third))
  assert.equal(book.drank.size, 1)
  assert.equal(trail.choose(null, mid), 'Trail resumed')
  assert.equal(nav.destination.lookout, second)
  assert.deepEqual(guide.route.walk[0], mid)
  assert.equal(trail.stars, 3)
  assert.deepEqual(jumps, [springs.id])
  trail.choose('leave', mid)
  assert.match(trail.choose('restart', mid), /Trail restarted/)
  assert.equal(book.drank.size, 0)
  assert.equal(nav.destination.lookout, springs)
})

test('only deliberate jumps cost stars, a replay starts fresh and the payment is unique', () => {
  const { trail, book, nav, jumps } = setup()
  for (const count of [0, 2, 1, 0]) {
    trail.choose(null, beside(third))
    assert.equal(book.drank.size, 0)
    assert.equal(trail.stars, 3)
    let result
    for (const [i, q] of [springs, second, third].entries()) {
      assert.equal(nav.destination.lookout, q)
      if (i && i <= count) {
        const before = jumps.length
        assert.ok(trail.canJump())
        assert.equal(trail.canJump(q), false)
        assert.match(trail.choose('jump', beside(springs)), /−1 ★/)
        assert.equal(nav.destination.walk, undefined)
        assert.equal(trail.canJump(), false)
        assert.equal(jumps.length, before + 1)
      }
      result = trail.drink(q, beside(q))
    }
    assert.equal(result.first, jumps.length === 1)
    assert.equal(result.stars, 3 - count)
    assert.ok(!trail.active && !trail.pending && book.done.has('water'))
    assert.equal(nav.destination, null)
  }
})

test('museum walks clear buildings, fixed cars and basins and stop in drinking range', () => {
  const map = makeNetwork(data)
  const parked = neighborhoodCars((model, x, z) => ({ x, z }), map)
    .filter(p => distance(p, springs) < 220)
  assert.ok(parked.length > 0)
  for (const [from, to] of [[springs, second], [second, third]]) {
    const { walk } = fountainWalk(beside(from), from, to)
    assert.ok(distance(walk.at(-1), to) < tapRange(to))
    for (let i = 1; i < walk.length; i++) {
      const a = walk[i-1], b = walk[i], n = Math.ceil(distance(a,b)/0.12)
      for (let j = 0; j <= n; j++) {
        const x = a.x + (b.x-a.x)*j/(n || 1), z = a.z + (b.z-a.z)*j/(n || 1)
        const p = {x,z}, y = ground(x,z)
        assert.ok(!map.solid(x,z,y) && !map.contact(x,z,0.38,y), JSON.stringify(p))
        assert.ok(parked.every(car => distance(car,p) > 3.3), JSON.stringify(p))
        for (const q of [from,to]) assert.ok(distance(p,q) > (q.seven ? 1.84 : 0.58))
      }
    }
  }
})

test('preparing or cancelling a trail jump cannot charge a star or clear a drink',()=>{
  const {book,trail,jumps}=setup()
  assert.equal(trail.travelTarget(),springs)
  assert.equal(trail.pending,false)
  trail.choose('start',beside(springs),springs)
  trail.drink(springs,beside(springs))
  assert.equal(trail.travelTarget('jump'),second)
  assert.equal(trail.travelTarget('restart'),springs)
  assert.equal(trail.stars,3)
  assert.equal(book.drank.size,1)
  assert.ok(trail.canJump())
  assert.deepEqual(jumps,[])
  trail.choose('jump',beside(second))
  assert.equal(trail.stars,2)
  assert.deepEqual(jumps,[second.id])
})
