import test from 'node:test'
import assert from 'node:assert/strict'
import { body, feel, finish, floorAt, kick, point, speedOf, step, tip } from '../src/tumble.js'
import { outside } from './outside.js'

const flat = () => 0
const box = (w, h, d) => [-w, w].flatMap((x) => [0, h].flatMap((y) => [-d, d].flatMap((z) => [x, y, z])))
const upright = [0, 0, 0, 1]
const low = (b) => {
  const at = []
  let least = Infinity
  for (let i = 0; i < b.n; i++) {
    point(b, i, at)
    least = Math.min(least, b.y + at[1] - floorAt(b, b.x + at[0], b.z + at[2]))
  }
  return least
}
const top = (b, h) => {
  // Where a point on its axis is now.
  const { qx, qy, qz, qw } = b, y = h - b.middle
  return [b.x + 2 * (qx * qy - qw * qz) * y, b.y + (1 - 2 * (qx * qx + qz * qz)) * y, b.z + 2 * (qy * qz + qw * qx) * y]
}

test('a bin that a car hits flies, tumbles and lies still soon, on the ground', () => {
  for (const speed of [3, 8, 15, 26]) {
    const b = body({ mass: 25, points: box(0.2, 0.9, 0.2), middle: 0.4, x: 0, y: 0, z: 0, turn: upright })
    feel(b, flat)
    kick(b, 0, 25 * Math.min(2.5, speed * 0.2), -25 * speed, 0.05, -0.1, 0.2)
    let t = 0, high = 0
    while (!step(b) && t < 13) {
      feel(b, flat)
      t += 1 / 120
      high = Math.max(high, b.y)
      assert.ok(Number.isFinite(b.x + b.y + b.z + b.qw))
      assert.ok(low(b) > -0.12, `${low(b).toFixed(3)} m into the ground`)
    }
    assert.ok(t < 8, `${speed} m/s: still after ${t.toFixed(1)} s`)
    assert.ok(b.z < -0.15 * speed && b.z > -45, `it lands ${(-b.z).toFixed(1)} m away`)
    assert.ok(low(b) > -0.03 && low(b) < 0.03)
    assert.ok(high < 6)
  }
})

test('no thing gains speed by itself', () => {
  const b = body({ mass: 150, points: [...box(0.1, 8.5, 0.1), 0, 8.4, 2], middle: 4.4, x: 0, y: 0, z: 0, turn: upright })
  feel(b, flat)
  kick(b, 0, 0, -900, 0, -3.8, 0)
  const energy = () => {
    // Fall and flight only: the turn is held back by the ground, never sped up by it.
    return speedOf(b) ** 2 / 2 + 9.81 * b.y
  }
  let most = energy() + 40
  for (let i = 0; i < 1200; i++) {
    step(b)
    feel(b, flat)
    assert.ok(energy() < most)
  }
  assert.ok(b.y < 1, 'it lies')
})

test('a lamp that is hit slowly falls away from the car, one that is hit fast lets it pass below', () => {
  const lamp = () => body({ mass: 150, points: [...box(0.12, 0.3, 0.12), ...box(0.05, 8.5, 0.05), 0, 8.4, 1.9], middle: 4.2, x: 0, y: 0, z: 0, turn: upright })
  // The car drives to -z.
  const slow = lamp()
  feel(slow, flat)
  tip(slow, 0, -1, { rate: 1.4, slide: 4 })
  finish(slow, flat)
  assert.ok(top(slow, 8.5)[2] < top(slow, 0)[2] - 7, 'the top lies ahead')
  assert.ok(top(slow, 0)[2] < -0.5, 'the car took the foot along')
  const fast = lamp()
  feel(fast, flat)
  kick(fast, 0, 0, -150 * 24 * 0.35, 0, -3.7, 0)
  finish(fast, flat)
  assert.ok(top(fast, 8.5)[2] > top(fast, 0)[2] + 6, 'the foot lies ahead')
  for (const b of [slow, fast]) {
    assert.ok(Math.abs(top(b, 8.5)[1] - top(b, 0)[1]) < 2.2, 'flat on the ground')
    assert.ok(low(b) > -0.05)
  }
})

test('on a hill it lies along the hill, and against a wall it leans', () => {
  const hill = (x, z) => 40 + z * 0.12
  const b = body({ mass: 30, points: box(0.3, 2.9, 0.04), middle: 1.6, x: 5, y: hill(5, 7), z: 7, turn: upright })
  feel(b, hill)
  assert.ok(Math.abs(b.slopeZ - 0.12) < 1e-9)
  tip(b, 0, 1, { rate: 2 })
  finish(b, hill)
  assert.ok(low(b) > -0.05 && low(b) < 0.05)
  assert.ok(top(b, 2.9)[1] > top(b, 0)[1] + 0.2)
  const w = body({ mass: 150, points: box(0.1, 8, 0.1), middle: 4, x: 0, y: 0, z: 0, turn: upright })
  feel(w, flat)
  tip(w, 1, 0, { rate: 1, most: 0.3 })
  finish(w, flat)
  const [x] = top(w, 8)
  assert.ok(Math.abs(x - 8 * Math.sin(0.3)) < 0.05)
})

test('a shape keeps few points, and they are its outermost', () => {
  const list = []
  for (let i = 0; i < 900; i++) list.push(Math.sin(i) * 0.3, (i % 90) / 10, Math.cos(i * 1.7) * 0.2)
  const points = outside(list)
  assert.ok(points.length / 3 <= 14 && points.length / 3 >= 6)
  assert.ok(points.some((v, i) => i % 3 === 1 && v > 8.8) && points.some((v, i) => i % 3 === 1 && v < 0.1))
})
