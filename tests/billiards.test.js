import test from 'node:test'
import assert from 'node:assert/strict'
import { billiards, table } from '../src/billiards.js'

const settle = (g, seconds = 40) => {
  let t = 0
  for (; t < seconds && g.moving(); t += 1 / 60) g.step(1 / 60)
  return t
}
test('A rack is tight, and nothing moves by itself', () => {
  const g = billiards()
  assert.equal(g.balls.length, 16)
  for (const a of g.balls) for (const b of g.balls) if (a.id < b.id) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 2 * table.r)
  g.step(1)
  assert.equal(g.moving(), false)
})
test('A break scatters the rack, loses energy at every hit and comes to rest on the table', () => {
  const g = billiards(), energy = () => g.balls.reduce((s, b) => s + b.vx ** 2 + b.vz ** 2, 0)
  assert.ok(g.strike(0.01, 1))
  assert.equal(g.strike(0, 1), false, 'no second stroke while balls roll')
  let last = energy()
  for (let i = 0; i < 300; i++) {
    g.step(1 / 60)
    const now = energy()
    assert.ok(now <= last + 1e-9)
    last = now
  }
  assert.ok(settle(g) < 30)
  assert.ok(g.shower >= 13, String(g.shower))
  for (const b of g.balls) if (!b.down) assert.ok(Math.abs(b.x) <= table.w / 2 + table.r && Math.abs(b.z) <= table.l / 2 + table.r)
})
test('A soft stroke stops short, a straight one finds the pocket', () => {
  const g = billiards()
  g.strike(0, 0)
  settle(g)
  assert.equal(g.shower, 0)
  for (const b of g.balls) b.down = b.id > 1
  Object.assign(g.balls[1], { x: 0.4, z: -1.04 })
  Object.assign(g.cue, { x: 0.4 - 0.5, z: -1.04 + 0.5 })
  const { ball } = g.aim(Math.PI / 4)
  assert.equal(ball, g.balls[1])
  g.strike(Math.PI / 4, 0.4)
  settle(g)
  assert.ok(g.balls[1].down)
  g.spot()
  assert.equal(g.cue.down, false)
})
test('The same stroke always gives the same table', () => {
  const [a, b] = [billiards(), billiards()]
  for (const g of [a, b]) g.strike(0.02, 0.8), settle(g)
  assert.deepEqual(a.balls, b.balls)
})
