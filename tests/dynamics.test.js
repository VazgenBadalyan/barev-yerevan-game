import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chassis, propel, stepCount, suspension } from '../src/dynamics.js'
import { ground, tyreSurface, rise, run, levels } from '../src/terrain.js'

import { setStorySet } from '../src/sites.js'

// The suspension fixture below travels in the original unrotated Cascade
// coordinates. The same x,z in the street map are on a hill in Avan.
// onTheSteps.test.js also samples the rotated, mapped Cascade.
test.before(() => setStorySet(true))
test.after(() => setStorySet(false))

function vehicle(z, lift = 0) {
  const x = -20.45
  return {
    pos: { x, y: ground(x, z) + 0.008 + lift, z },
    body: chassis(),
    group: { rotation: { x: 0, z: 0 } },
    axles: [-0.8, 0.8].flatMap((x) => [-1.44, 1.41].map((z) => ({ x, z }))),
  }
}

test('free fall follows gravity without steering or drive torque', () => {
  const car = vehicle(30, 12),
    v = { x: 1, z: 10 },
    h = 1 / 120
  const start = car.pos.y
  car.body.load = 0
  let yaw = Math.PI
  for (let i = 0; i < 120; i++) {
    yaw = propel(car.body, v, yaw, 1, 1, true, true, h)
    suspension(car, yaw, v, h, tyreSurface)
  }
  assert.equal(yaw, Math.PI)
  assert.deepEqual(v, { x: 1, z: 10 })
  assert.ok(Math.abs(car.body.vertical + 9.81) < 0.001)
  assert.ok(Math.abs(car.pos.y - (start - 4.905)) < 0.045)
  assert.ok(Math.abs(car.body.hang - 1) < 0.001)
})

test('hard landing rebounds then settles with four supported wheels', () => {
  const car = vehicle(30, 6)
  let strongest = 0,
    rebound = 0
  for (let i = 0; i < 480; i++) {
    strongest = Math.max(strongest, suspension(car, 0, { x: 0, z: 0 }, 1 / 120, tyreSurface))
    rebound = Math.max(rebound, car.body.vertical)
  }
  assert.ok(strongest > 9)
  assert.ok(rebound > 0 && rebound < 5)
  assert.ok(car.axles.every((w) => Math.abs(w.gap) < 0.004))
  assert.ok(Math.abs(car.body.vertical) < 0.01)
  assert.ok(Math.abs(car.body.load - 1) < 0.01)
})

test('a parked car follows the stair grade on either side and is level on each terrace', () => {
  for (const l of levels) {
    for (const side of [-1, 1]) {
      for (const [z, angle] of [
        [-(l.s + l.end) / 2, Math.atan(rise / run)],
        [-l.end - 5, 0],
      ]) {
        const car = vehicle(z)
        car.pos.x = side * 20.45
        for (let i = 0; i < 360; i++) suspension(car, Math.PI, { x: 0, z: 0 }, 1 / 120, tyreSurface)
        assert.ok(Math.abs(car.group.rotation.x - angle) < 0.025)
        assert.ok(Math.abs(car.group.rotation.z) < 0.005)
        assert.ok(car.body.load > 0.95)
      }
    }
  }
})

function descent(fps, boost) {
  const car = vehicle(-312),
    v = { x: 0, z: 0 }
  let yaw = Math.PI,
    clearance = 0,
    duration = 0
  const count = stepCount(1 / fps),
    h = 1 / fps / count
  for (let i = 0; i < fps * count * 6; i++) {
    yaw = propel(car.body, v, yaw, 0, 1, boost, false, h)
    car.pos.z += v.z * h
    const hit = suspension(car, yaw, v, h, tyreSurface)
    clearance = Math.max(clearance, car.body.clearance)
    duration = Math.max(duration, car.body.hang)
    if (hit > 2.45 && duration > 0.4) return { duration, clearance, z: car.pos.z }
  }
  assert.fail('Car failed to land after the summit launch')
}
test('boost clears more of the upper flight and lands consistently at different frame rates', () => {
  const regular = descent(60, false)
  const boosted = descent(60, true)
  assert.ok(regular.duration > 1 && boosted.duration > regular.duration)
  assert.ok(boosted.z > regular.z + 10 && boosted.clearance > regular.clearance + 2)
  for (const fps of [20, 30, 50, 90, 144]) {
    const result = descent(fps, true)
    assert.ok(Math.abs(boosted.duration - result.duration) < 0.04)
    assert.ok(Math.abs(boosted.z - result.z) < 0.85)
  }
})

test('electric GT has a separate motor, higher top speed and better downhill braking', () => {
  function run(gt, boost = false) {
    const b = chassis(),
      v = { x: 0, z: 0 }
    let sprint
    for (let i = 0; i < 1800; i++) {
      propel(b, v, 0, 0, 1, boost, false, 1 / 120, gt)
      if (i === 179) sprint = -v.z
    }
    return [sprint, Math.round(-v.z * 3.6)]
  }
  const sedan = run(false),
    gt = run(true)
  assert.ok(gt[0] > sedan[0] * 1.28)
  assert.equal(gt[1], 158)
  assert.equal(sedan[1], 94)
  assert.equal(run(true, true)[1], 216)
  const brake = (gt) => {
    const b = chassis(),
      v = { x: 0, z: 26 }
    b.grade = 0.12
    let distance = 0
    for (let i = 0; i < 360 && v.z > 0; i++) {
      propel(b, v, Math.PI, 0, -1, false, false, 1 / 120, gt)
      distance += v.z / 120
    }
    assert.ok(v.z <= 0)
    return distance
  }
  assert.ok(brake(true) < brake(false))
})
