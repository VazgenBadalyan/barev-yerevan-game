import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chassis, propel } from '../src/dynamics.js'
import { bodies } from '../src/carBodies.js'
import { known, rideOf } from '../src/rides.js'
import { lock } from '../src/tyres.js'

const h = 1 / 120
const all = ['camry', 'electric GT', 'l9', 'astra', 'lada07', 'rav4', 'gclass', 'niva', 'patrol', 'ambulance', 'fire']
// control(t) gives [steer, throttle, handbrake, boost].
function ride(speed, time, control, kind = 'camry', roof = 1.48) {
  const b = chassis(), v = { x: 0, z: -speed }
  const log = [], how = rideOf(kind, roof), gt = kind === 'electric GT'
  let yaw = 0
  for (let i = 0; i < time / h; i++) {
    const [steer, throttle = 0, handbrake = false, boost = false] = control(i * h)
    yaw = propel(b, v, yaw, steer, throttle, boost, handbrake, h, gt, how)
    const ahead = v.x * Math.sin(yaw) - v.z * Math.cos(yaw), right = v.x * Math.cos(yaw) + v.z * Math.sin(yaw)
    log.push({ yaw, turn: b.yawRate, speed: Math.hypot(v.x, v.z), slip: Math.atan2(-right, ahead), slide: b.slide })
  }
  return (t) => log[Math.min(log.length - 1, Math.round(t / h))]
}

test('The faster the car, the wider the turn, and full lock never spins it', () => {
  let last = 0
  for (const speed of [8, 14, 20, 26]) {
    const now = ride(speed, 3, () => [1, 0.5])(2), radius = now.speed / now.turn
    assert.ok(radius > last, `${speed}: ${radius}`)
    assert.ok(Math.abs(now.slip) < 0.2, `${speed}: ${now.slip}`)
    last = radius
  }
  assert.ok(lock(3) > 0.56 && lock(26) < 0.25)
})

test('The handbrake throws the tail out and it comes back by itself, not at once', () => {
  for (const kind of all) for (const speed of [13, 20]) for (const way of [1, -1]) {
    const at = ride(speed, 4, (t) => [t < 0.9 ? way : 0, 1, t < 0.7], kind)
    // The heavy ones only a little.
    const heavy = ['rav4', 'gclass', 'ambulance', 'fire'].includes(kind)
    assert.ok(at(0.8).slip * way > (kind === 'fire' ? 0.02 : heavy ? 0.08 : 0.3), `${kind} ${speed}: ${at(0.8).slip}`)
    if (!heavy) assert.ok(at(0.8).slide > 0.5 && at(1).slip * way > 0.1)
    assert.ok(Math.abs(at(3.5).slip) < 0.03 && Math.abs(at(3.5).turn) < 0.05)
    assert.ok(Math.abs(at(3.5).yaw) < 2.8)
  }
})

test('Straight driving stays straight, and left is the mirror of right', () => {
  const at = ride(24, 3, () => [0, 1])
  assert.equal(Math.abs(at(3).yaw), 0)
  for (const control of [(t) => [1, 1, t < 0.5], () => [1, -0.6], () => [1, 1, false, true]]) {
    const right = ride(20, 3, control)(2.5), left = ride(20, 3, (t) => { const c = control(t); return [-c[0], ...c.slice(1)] })(2.5)
    assert.ok(Math.abs(right.yaw + left.yaw) < 1e-9)
  }
})

test('Zigzag at speed does not end in a spin, in a tall car either', () => {
  for (const roof of [1.4, 2.8]) for (const kind of all) {
    const at = ride(26, 5, (t) => [t < 3 ? (Math.floor(t / 0.5) % 2 ? -1 : 1) : 0, 0.8], kind, roof)
    for (let t = 0; t < 5; t += 0.05) assert.ok(Math.abs(at(t).slip) < 0.5, `${t}: ${at(t).slip}`)
    assert.ok(Math.abs(at(4.8).turn) < 0.03)
  }
})

test('Every kind of car drives its own way, and a mountain car without a kind as before', () => {
  const after = (kind) => ride(0, 2, () => [0, 1], kind)(2).speed, stop = (kind) => ride(20, 0.7, () => [0, -1], kind)(0.7).speed
  assert.ok(after('electric GT') > after('l9') && after('l9') > after('camry'))
  assert.ok(after('camry') > after('lada07') && after('lada07') > after('fire'))
  assert.ok(stop('fire') > stop('lada07') && stop('lada07') > stop('camry'))
  assert.ok(rideOf('gclass', 1.93).tall > 1.1 && rideOf('electric GT', 1.405).tall < 0.8)
  assert.deepEqual(rideOf('something else'), rideOf('camry'))
})

test('Every body of the city has a way to drive of its own', () => {
  for (const body of Object.keys(bodies)) assert.ok(known(body), body)
})
