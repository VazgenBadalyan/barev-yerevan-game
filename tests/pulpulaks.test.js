import test from 'node:test'
import assert from 'node:assert/strict'
import plan from '../src/pulpulakPlan.json' with { type: 'json' }
import { nearestTap, springs, taps } from '../src/invitations.js'
import { writePlan } from '../tools/pulpulaks.js'
import { fountainAt, nearestWater, sipFrom, standBeside, within } from '../src/pulpulakPlaces.js'
import { kinds, room, shape } from '../src/pulpulakShapes.js'
import { sizes } from '../src/pulpulakSizes.js'

const { sin, cos, PI, hypot, abs, max } = Math
const all = taps.map(fountainAt).filter(Boolean)
const one = Object.fromEntries(all.map((f) => [f.kind, f]))
const around = Array.from({ length: 24 }, (_, i) => (i * PI) / 12)

test('Every drinking fountain has its own stone, and keeps it', async () => {
  // The others are the photographed ones that have their own models.
  assert.deepEqual(taps.filter((q) => !plan[q.id]).map((q) => q.id), [0, 'pushkin-garden', 'ysu-52'])
  assert.equal(all.length, Object.keys(plan).length)
  assert.deepEqual(Object.keys(sizes).sort(), [...kinds].sort())
  assert.deepEqual(Object.keys(one).sort(), [...kinds].sort(), 'no shape is made for nothing')
  assert.deepEqual(plan, await writePlan(), 'run: node tools/pulpulaks.js')
})

test('The well-known ones stand where people know them', () => {
  assert.equal(fountainAt(springs).kind, 'seven')
  const north = taps.find((q) => q.id === 10916150756)
  assert.equal(fountainAt(north).kind, 'north')
  assert.ok(north.walkUp)
  assert.equal(nearestTap(north), north)
  for (const [id, kind] of [[9086514436, 'table'], [614334755, 'flower'], [703779271, 'pillar'], [11140814605, 'sarkis'], [12438844663, 'kond'], [4250488801, 'trays']])
    assert.equal(plan[id][0], kind)
})

test('Shapes stay light, and lighter far away', () => {
  const near = { seven: 12000, north: 5000 }, far = { seven: 1550, north: 1300 }
  let points = 0, corners = 0
  for (const kind of kinds)
    for (const fine of [true, false]) {
      const g = shape(kind, fine), limit = (fine ? near : far)[kind] ?? (fine ? 2500 : 300)
      assert.ok(g.index.count / 3 <= limit, `${kind} ${fine} ${g.index.count / 3}`)
      assert.ok(g.attributes.position.array.every(Number.isFinite) && g.attributes.normal.array.every(Number.isFinite), kind)
      points += g.attributes.position.count
      corners += g.index.count
    }
  // All of them together fit into the room that pulpulaks.js asks for.
  assert.ok(points <= room.corners && corners <= room.entries, `${points} ${corners}`)
})

test('The outlines for walking fit the stones one sees', () => {
  for (const kind of kinds) {
    const { array } = shape(kind, true).attributes.position
    let x = 0, z = 0
    for (let i = 0; i < array.length; i += 3) {
      // The slabs round Seven Springs lie flat in the square.
      if (kind === 'seven' && array[i + 1] < 0.04) continue
      x = max(x, abs(array[i]))
      z = max(z, abs(array[i + 2]))
    }
    const { half } = one[kind]
    assert.ok(abs(half[0] - x) < 0.03 && abs(half[1] - z) < 0.03, `${kind}: ${x.toFixed(2)} ${z.toFixed(2)} but ${half.map((n) => n.toFixed(2))}`)
  }
})

test('Dogs, cats and birds find the water, its rim and a puddle', () => {
  for (const f of all)
    for (const q of f.drinks) {
      assert.equal(q.id, f.tap.id)
      assert.ok(q.water > 0.35 && q.water < 1.25 && q.rim > 0.4 && q.rim < 1.1, f.kind)
      for (const a of around) {
        const past = max(q.edge(a), q.foot(a)) + 0.01
        assert.ok(past < 3.2, f.kind)
        assert.ok(!within(f, q.x + sin(a) * past, q.z + cos(a) * past, 0), `${f.kind} ${a}`)
        // At the rim there is stone, just before it ends.
        const rim = q.edge(a) - 0.01
        assert.ok(within(f, q.x + sin(a) * rim, q.z + cos(a) * rim, 0), `${f.kind} ${a}`)
      }
      assert.ok(!within(f, q.puddle.x, q.puddle.z, 0.02), f.kind)
      assert.ok(hypot(q.puddle.x - f.x, q.puddle.z - f.z) < 1.3 && q.puddle.r > 0.1, f.kind)
      assert.equal(nearestWater(f, q.x, q.z), q)
    }
})

test('The player stands beside the stone and bends to the water in front', () => {
  for (const f of all) {
    const p = standBeside(f.tap, 0), sip = sipFrom(f.tap, p.x, p.z)
    assert.ok(!within(f, p.x, p.z, 0.4), f.kind)
    // Close enough for the button, see tapRange.
    assert.ok(hypot(p.x - f.x, p.z - f.z) < (f.tap.seven ? 2.84 : 2.156), f.kind)
    const back = (hypot(p.x - sip.x, p.z - sip.z) || 1), way = (sin(sip.angle) * (p.x - sip.x) + cos(sip.angle) * (p.z - sip.z)) / back
    assert.ok(way > 0.7, `${f.kind} drinks from the other side`)
    assert.ok(sip.height > 0.35 && sip.height < 1.25)
  }
  // The photographed ones have their own place.
  assert.equal(sipFrom(taps.find((q) => q.id === 'ysu-52'), 0, 0), null)
})
