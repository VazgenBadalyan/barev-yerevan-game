import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chassis, propel, suspension } from '../src/dynamics.js'
import { rideOf } from '../src/rides.js'
import { rescue } from '../src/tipping.js'

const h = 1 / 120
// control(t) gives [steer, throttle]. Returns the roll in degrees over time.
function run(kind, speed, time, control, start = () => {}, roof = 1.93) {
  const car = {
    pos: { x: 0, y: 0, z: 0 }, group: { rotation: { x: 0, z: 0 } }, body: chassis(), ride: rideOf(kind, roof),
    axles: [-0.8, 0.8].flatMap((x) => [-1.44, 1.41].map((z) => ({ x, z }))),
  }
  const v = { x: 0, z: -speed }, log = []
  let yaw = 0
  start(car)
  for (let i = 0; i < time / h; i++) {
    const [steer, throttle] = control(i * h)
    yaw = propel(car.body, v, yaw, steer, throttle, false, false, h, false, car.ride)
    car.pos.x += v.x * h
    car.pos.z += v.z * h
    suspension(car, yaw, v, h, (x, z, w) => { w.floor = w.grade = w.gradeX = 0 })
    if (car.body.over) {
      const l = Math.hypot(v.x, v.z), k = Math.max(0, l - 6 * h) / (l || 1)
      v.x *= k
      v.z *= k
    }
    rescue(car.body, steer, Math.hypot(v.x, v.z), h)
    log.push((car.group.rotation.z * 180) / Math.PI)
  }
  return { car, log, most: Math.max(...log.map(Math.abs)), at: (t) => log[Math.round(t / h)] }
}

test('A car leans out of the turn, to both sides alike', () => {
  const right = run('camry', 15, 1, () => [1, 0.5]), left = run('camry', 15, 1, () => [-1, 0.5])
  // The right side goes up when the left one goes down.
  assert.ok(right.at(0.9) < -1 && right.at(0.9) > -5)
  assert.ok(Math.abs(right.at(0.9) + left.at(0.9)) < 1e-6)
})
test('No tall car goes over from steering alone, not even in a long swerve with boost', () => {
  for (const [kind, roof] of [['niva', 1.62], ['nivaUp', 1.75], ['rav4', 1.68], ['rx', 1.7], ['cx5', 1.68], ['l9', 1.8], ['song', 1.67], ['gclass', 1.93], ['minibus', 2.2]])
    for (const speed of [13, 20, 26, 38])
      for (const control of [() => [1, 1], (t) => [t < 0.8 ? 1 : t < 3 ? -1 : 0, 1], (t) => [Math.floor(t / 0.6) % 2 ? 1 : -1, 1]]) {
        const { car, most } = run(kind, speed, 5, control, undefined, roof)
        assert.ok(most < 12 && !car.body.tip, `${kind} ${speed} ${most}`)
      }
})
test('A hard shove puts an off-roader on its side, where it stays', () => {
  for (const way of [1, -1]) {
    const { car, at } = run('gclass', 12, 9, () => [0, 0], (car) => { car.body.rollRate = 3.4 * way; car.group.rotation.z = 0.25 * way; car.body.tip = way })
    assert.equal(car.body.over, way)
    assert.ok(Math.abs(at(8.9) - 90 * way) < 0.1)
    assert.ok(car.pos.y > 0.7 && car.pos.y < 1.1)
  }
})
test('Low cars stay on their wheels however they are steered', () => {
  for (const kind of ['camry', 'electric GT', 'astra', 'lada07', 'qin'])
    for (const control of [() => [1, 1], (t) => [Math.floor(t / 0.6) % 2 ? 1 : -1, 1]])
      assert.ok(run(kind, 26, 5, control, undefined, 1.45).most < 8, kind)
})
test('A hard shove from the side can tip a car, a light one cannot', () => {
  const shoved = (rate) => run('camry', 0, 4, () => [0, 0], (car) => { car.body.rollRate = rate; car.group.rotation.z = 0.1; car.body.tip = 1 }, 1.46)
  assert.equal(shoved(1).car.body.over, 0)
  assert.equal(shoved(4).car.body.over, 1)
})
test('Steering while it lies still puts it back on its wheels', () => {
  const lie = (car) => { car.group.rotation.z = Math.PI / 2; car.body.tip = car.body.over = 1; car.body.load = 0 }
  assert.equal(run('gclass', 0, 4, () => [0, 0], lie).car.body.over, 1)
  const up = run('gclass', 0, 5, () => [1, 0], lie)
  assert.ok(!up.car.body.over && !up.car.body.tip && Math.abs(up.at(4.9)) < 1)
})
