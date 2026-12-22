import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, campus, distance } from '../src/streets.js'
import {
  academyId,
  training,
  practice,
  trainingKick,
  trainingGoal,
  byPitch,
  halfWidth,
  halfLength,
} from '../src/academyPlan.js'
import { mark, shot, playShot } from '../src/penalty.js'
const net = makeNetwork(data)
test('The academy and its two neighbours frame an unobstructed grass field', () => {
  const school = net.blocks.find((b) => b.id === academyId)
  assert.equal(school.h, 8.63)
  for (const id of [223163845, 223163846]) assert.equal(net.blocks.find((b) => b.id === id).h, 52.7)
  for (let u = -halfLength + 1; u < halfLength; u += 1)
    for (let v = -halfWidth; v <= halfWidth; v += 1) {
      const { x, z } = training.world(u, v)
      assert.ok(byPitch(x, z))
      assert.ok(!net.contact(x, z, 0.45, 0), u + ',' + v)
    }
  for (const d of [-1, 1]) {
    const { x, z } = training.world(54.36 * d, 0)
    assert.ok(net.contact(x, z, 0.41, 0))
  }
})
test('Academy practice starts behind the ball and uses the eastern net', () => {
  const ball = trainingKick.world(mark, 0)
  assert.ok(campus.includes(practice))
  assert.ok(Math.abs(distance(ball, trainingGoal) - 11) < 0.001)
  assert.ok(distance(practice, ball) < 1)
  const b = shot(practice.yaw - training.angle - Math.PI / 2, practice.pitch)
  while (!b.result && b.time < 1.7) playShot(b, 1 / 60)
  assert.equal(b.result, 'Goal')
  assert.ok(distance(trainingKick.world(b.x, b.z), trainingGoal) < 0.65)
})
