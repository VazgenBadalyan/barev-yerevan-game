import test from 'node:test'
import assert from 'node:assert/strict'
import { Bone, Vector3 } from 'three'
import { greetingRig } from '../src/greeting.js'
const vec = (...a) => new Vector3(...a)
for (const fps of [24, 60, 144]) {
  test('right arm clears jacket, waves outside head and returns at ' + fps + ' fps', () => {
    const arm = new Bone(),
      forearm = new Bone(),
      hand = new Bone()
    arm.add(forearm)
    forearm.add(hand)
    arm.position.set(-0.205, 0.534, -0.034)
    forearm.position.set(-0.057, -0.286, -0.02)
    hand.position.set(-0.023, -0.253, 0.041)
    const greet = greetingRig([...Array(7), arm, forearm, hand])
    const first = forearm.position.length(),
      second = hand.position.length()
    let left = 0,
      right = -1
    for (let i = 0; i < fps * 3.5; i++) {
      const t = i / fps
      arm.rotation.set(0.084 + 0.52 * Math.cos(11 * t), -0.06, 0.031)
      forearm.rotation.set(-0.344, 0, 0)
      hand.rotation.set(0.04, 0, -0.045)
      const original = arm.quaternion.clone()
      greet(1 / fps, t < 2.85)
      arm.updateMatrixWorld(true)
      const elbow = forearm.getWorldPosition(vec()),
        wrist = hand.getWorldPosition(vec())
      const tip = hand.localToWorld(vec(0.013, -0.164, 0.031))
      assert.ok(Math.abs(elbow.distanceTo(arm.position) - first) < 1e-6)
      assert.ok(Math.abs(wrist.distanceTo(elbow) - second) < 1e-6)
      assert.ok(elbow.x < -0.223 && wrist.x < -0.223 && tip.x < -0.18, 'body clearance at ' + t)
      if (t > 0.55 && t < 2.85) {
        assert.ok(wrist.y > 0.602 && tip.y > 0.737)
        const normal = vec(0.87, 0, -0.49).transformDirection(hand.matrixWorld)
        assert.ok(normal.z > 0.89, 'wave palm faces forward')
        left = Math.min(left, tip.x)
        right = Math.max(right, tip.x)
      }
      if (t > 3.31) assert.ok(arm.quaternion.angleTo(original) < 1e-6)
    }
    assert.ok(right - left > 0.17)
  })
}
