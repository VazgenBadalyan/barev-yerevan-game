import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { climbPlan, highest } from '../src/climbPlan.js'
import { curve, moves } from '../src/climbing.js'
import { fixes } from '../tools/wallMeasure.mjs'
import { falling, kneel, landing, recover } from '../src/falling.js'

// A wall across the way from z = 1, `thick` metres deep and `top` high, and the ground behind it.
const wall = (top, thick, behind = 0) => {
  const floor = (x, z, y) => (z > 1 && z < 1 + thick && top <= y + 0.32 ? top : z >= 1 + thick ? behind : 0)
  return {
    floor,
    clear: (x, z, y) => !(y < top && z > 1 - 0.298 && z < 1 + thick + 0.298) && floor(x, z, y) <= y + 0.62,
  }
}
const from = { x: 0, y: 0, z: 0.5 }

test('A thin wall is climbed over, a thick one gets him on top', () => {
  const over = climbPlan(from, 0, wall(1.1, 0.1))
  assert.equal(over.onTop, false)
  assert.equal(over.y, 0)
  assert.ok(Math.abs(over.height - 1.1) < 0.02)
  assert.ok(over.z > 1.39, 'clear of the wall on the other side')
  const up = climbPlan(from, 0, wall(1.8, 2))
  assert.equal(up.onTop, true)
  assert.ok(Math.abs(up.y - 1.8) < 0.02)
})

test('Higher ground behind a wall is climbed too', () => {
  const up = climbPlan(from, 0, { floor: (x, z) => (z > 1 ? 1.5 : 0), clear: (x, z, y) => (z > 1 ? 1.5 : 0) <= y + 0.62 })
  assert.equal(up.onTop, true)
  assert.equal(up.y, 1.5)
})

test('What is too high, too far, too deep behind or not there is left alone', () => {
  assert.equal(climbPlan(from, 0, wall(highest + 0.3, 0.1)), null)
  assert.equal(climbPlan({ x: 0, y: 0, z: -2 }, 0, wall(1.1, 0.1)), null)
  assert.equal(climbPlan(from, 0, wall(1.1, 0.1, -9)), null)
  assert.equal(climbPlan(from, Math.PI, wall(1.1, 0.1)), null)
})

test('He turns square to the wall', () => {
  const plan = climbPlan(from, 0.5, wall(1.1, 0.1))
  assert.ok(Math.abs(plan.angle) < 0.12, 'angle ' + plan.angle)
})

test('Every way over ends where he can stand, and the feet are there by then', () => {
  for (const plan of [
    { edge: 0.4, height: 1, top: 1, y: 0, far: 0.5, onTop: false },
    { edge: 0.4, height: 2.2, top: 2.2, y: 0, far: 0.5, onTop: false },
    { edge: 0.4, height: 0.7, top: 0.7, y: 0.7, far: 0.36, onTop: true },
    { edge: 0.4, height: 2.4, top: 2.4, y: 2.4, far: 0.36, onTop: true },
  ]) {
    const how = moves(plan)
    assert.ok(how.time > 0.5 && how.time < 1.4)
    for (const keys of [how.d, how.h, how.pitch, how.roll, ...how.feet]) {
      assert.equal(keys[0][0], 0)
      assert.equal(keys.at(-1)[0], 1)
      for (let i = 1; i < keys.length; i++) assert.ok(keys[i][0] > keys[i - 1][0])
    }
    assert.equal(curve(how.d, 1), plan.far)
    assert.equal(curve(how.h, 1), how.end)
    assert.ok(plan.top + how.end - 0.88 >= plan.y - 1e-9, 'not under the ground')
  }
})

test('A jump lands as always, a tall wall brings him to his knee, more knocks him down', () => {
  assert.equal(landing(1.2), null)
  assert.equal(landing(1.9), null)
  assert.equal(landing(2.4), 'heavy')
  assert.equal(landing(6), 'crash')
  assert.ok(kneel(0.2) > 0.98)
  assert.equal(kneel(recover), 0)
})

test('A wall that is drawn lower than it is solid gets its real height, a trunk or a parasol does not', () => {
  const box = (wide, deep) => [{ x: 0, z: 0 }, { x: wide, z: 0 }, { x: wide, z: deep }, { x: 0, z: deep }]
  const wall = (wide, deep, stored, ...drawn) => ({ site: {}, h: stored, pts: box(wide, deep), at: drawn.map((d) => ({ floor: 0, stored, drawn: d })) })
  const tops = (w) => Object.values(fixes([w], () => 'k'))[0]
  assert.deepEqual(tops(wall(4, 0.5, 2, 1, 1.02)), [102])
  assert.deepEqual(tops(wall(4, 0.5, 5, 1, 3)), [100, 300], 'a rail up a flight of steps')
  assert.equal(tops(wall(4, 0.5, 1, 1.05, 1.02)), undefined)
  assert.equal(tops(wall(1.8, 0.8, 0.95, 2.9)), undefined, 'a parasol over a table')
  assert.equal(tops(wall(0.4, 0.4, 3.9, 0.9)), undefined, 'a trunk')
  assert.equal(tops(wall(4, 0.5, 2, 0.06, 0.06)), undefined, 'nothing to see')
})

test('A fall is as deep as the air under him, and a journey in the air is no fall', () => {
  const player = { bones: [{ parent: { position: { x: 0, y: 0, z: 0 } } }], group: {}, named: {} }
  const faller = falling(player, { free: () => true, floor: () => 0 })
  const down = (...airs) => {
    for (const air of airs) assert.equal(faller.watch(air, -3), 0)
    return faller.watch(0, 0)
  }
  assert.equal(landing(down(6, 5, 3, 1)), 'crash')
  assert.equal(landing(down(3, 2, 0.5)), 'heavy')
  // A jump down a stair: five metres from top to bottom, but never far above the steps.
  assert.equal(landing(down(0.4, 1.2, 1.8, 1.9, 1)), null)
  assert.equal(faller.watch(0, 0), 0)
  faller.watch(8, -9)
  faller.stop()
  assert.equal(faller.watch(0, 0), 0)
})
test('He does not climb onto a rail with a deep gap behind it', () => {
  // A rail of 1.2 m, half a metre behind it a house, and between the two it goes down.
  const world = (behind) => {
    const floor = (x, z, y) => (z > 1 && z < 1.3 && y > 0.88 ? 1.2 : z >= 1.3 ? behind : 0)
    return { floor, clear: (x, z, y) => z < 1.58 && !(y < 1.2 && z > 0.702 && z < 1.598) && floor(x, z, y) <= y + 0.62 }
  }
  assert.ok(climbPlan(from, 0, world(0)), 'a shallow one he can climb out of')
  assert.equal(climbPlan(from, 0, world(-5)), null)
})
test('Whoever sets off on a journey stands on his feet', () => {
  const code = readFileSync(new URL('../src/game.js', import.meta.url), 'utf8')
  const part = (from, to) => code.slice(code.indexOf(from), code.indexOf(to, code.indexOf(from)))
  for (const [from, to] of [['function warp(', 'updateTarget()'], ['function ride(v)', 'driving = true'], ['    begin() {', 'nav.select'], ['const rideToAragats', 'aragats.begin(true)']]) assert.match(part(from, to), /onHisFeet\(\)/, from)
})
