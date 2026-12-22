import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, distance, westTour } from '../src/streets.js'
import {
  pyunik,
  pyunikKick,
  pyunikPenalty,
  goal,
  end,
  side,
  clay,
  clayCourts,
  tennisWalk,
  sportsGround,
  lawns,
} from '../src/pyunikPlan.js'
import { mark, shot, playShot } from '../src/penalty.js'
const net = makeNetwork(data)
const contact = ({ x, z }) => !!net.contact(x, z, 0.4, 0)
test('Pyunik has a clear pitch, a gate and a collidable stand', () => {
  assert.ok(westTour.includes(pyunikPenalty))
  for (let x = 1 - end; x < end; x++)
    for (let z = -side; z <= side; z++) {
      const p = pyunik.world(x, z)
      assert.equal(sportsGround(p.x, p.z), 'Pyunik Stadium')
      assert.ok(!contact(p) && !net.solid(p.x, p.z, 0), [x, z].join())
    }
  assert.ok(!contact(pyunik.world(54.35, -8.22)))
  assert.ok(contact(pyunik.world(0, 33.91)))
  for (let s of [-1, 1]) {
    assert.ok(contact(pyunik.world(s * 52.74, 0)))
    assert.ok(contact(pyunik.world(s * 54.33, 25.92)))
    assert.ok(contact(lawns[0][0].world(s * (lawns[0][1] * 0.5 - 1.995), -2.5)))
  }
})
test('The Pyunik ball lines up with the penalty spot 11 m from the south goal', () => {
  const p = pyunikKick.world(mark, 0)
  assert.ok(distance(p, pyunikPenalty) < 1)
  assert.ok(Math.abs(distance(p, goal) - 11) < 0.001)
  const b = shot(pyunikPenalty.yaw - pyunik.angle - Math.PI / 2, pyunikPenalty.pitch)
  while (!b.result && b.time < 1.7) playShot(b, 1 / 60)
  assert.equal(b.result, 'Goal')
  assert.ok(distance(pyunikKick.world(b.x, b.z), goal) < 0.65)
})
test('Six courts have separate nets and the centre path stays open', () => {
  assert.ok(westTour.includes(tennisWalk))
  assert.equal(clayCourts.length, 6)
  for (const { x, z } of clayCourts) {
    const p = clay.world(x, z)
    assert.equal(sportsGround(p.x, p.z), 'Orange tennis courts')
    assert.ok(contact(p))
    for (const s of [-1, 1]) assert.ok(!contact(clay.world(x, z + s * 11.885)))
  }
  for (let i = -39; i <= 39; i++) assert.ok(!contact(clay.world(-10.14, i)))
})
test('The lower Pyunik clubhouse and the red roof across the field keep separate addresses', () => {
  const addr = (id) => net.blocks.find((b) => b.id === id)
  assert.equal(addr(1005877372).profile.number, '4/7')
  assert.equal(addr(1005877372).h, 4.31)
  assert.equal(addr(379074873).profile.number, '16')
  assert.equal(addr(379074873).profile.floors, 3)
  assert.equal(addr(379074873).h, 10.6)
  for (const id of [456091965, 456091966, 1136904890]) assert.ok(addr(id).h < 6 && !addr(id).profile.floors)
})
