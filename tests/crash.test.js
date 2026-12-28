import test from 'node:test'
import assert from 'node:assert/strict'
import { bounce, meet, strike } from '../src/crash.js'
import { overlapOf } from '../src/trafficFlow.js'

const kmh = 1 / 3.6
const wall = () => ({ light: 0, x: 0, z: 0, w: 0, rx: 0, rz: 0 })
// Driving to the north, the nose at -z.
const car = (speed, rx = 0, rz = -2.25, mass = 1700) => ({ light: 1 / mass, x: 0, z: -speed, w: 0, rx, rz })

test('a slow car springs back a little, a fast one hardly at all, and a touch not', () => {
  assert.equal(bounce(0.4), 0)
  assert.ok(Math.abs(bounce(5 * kmh) - 0.3) < 0.01)
  assert.ok(Math.abs(bounce(30 * kmh) - 0.15) < 0.01)
  assert.ok(Math.abs(bounce(60 * kmh) - 0.1) < 0.01)
  assert.equal(bounce(60), 0.1)
  // Faster is never less in metres, or a harder hit would look softer.
  let last = 0
  for (let v = 0.7; v < 40; v += 0.1) {
    assert.ok(v * bounce(v) >= last - 0.02, `at ${v.toFixed(1)} m/s`)
    last = Math.max(last, v * bounce(v))
  }
})

test('straight into a wall: stops, comes back a little and does not turn', () => {
  const own = car(20)
  assert.equal(strike(own, wall(), 0, 1), 20)
  assert.ok(Math.abs(own.z - 2) < 1e-9)
  assert.equal(own.x, 0)
  assert.equal(own.w, 0)
})

test('along a wall: the nose turns away and most of the speed stays', () => {
  // 94 km/h with the wall on the right, ten degrees to it.
  const a = (10 * Math.PI) / 180,
    v = 94 * kmh,
    nose = [Math.sin(a), -Math.cos(a)]
  const own = { light: 1 / 1700, x: nose[0] * v, z: nose[1] * v, w: 0, rx: nose[0] * 1.32 + 0.93, rz: nose[1] * 1.32 }
  strike(own, wall(), -1, 0)
  assert.ok(own.w < -1, 'to the left, away from it')
  assert.ok(Math.hypot(own.x, own.z) > v * 0.92)
})

test('two cars share the push by their weight, and nothing gets lost', () => {
  const own = car(14, 0.5),
    other = { light: 1 / 1290, x: 0, z: 0, w: 0, rx: 0.5, rz: 2.25 }
  strike(own, other, 0, 1)
  assert.ok(Math.abs(own.z * 1700 + other.z * 1290 + 14 * 1700) < 1e-6)
  assert.ok(other.z + other.w * other.rx < own.z + own.w * own.rx, 'where they touched they come apart')
  assert.ok(own.w > 0 && other.w < 0, 'touched on the right: the nose stays back there, and the other tail is pushed on')
  // Something as heavy as a bus stays nearly where it is.
  const bus = { light: 1 / 9800, x: 0, z: 0, w: 0, rx: 0, rz: 5 }
  strike(car(14), bus, 0, 1)
  assert.ok(Math.abs(bus.z) < 2.6)
})

test('no push ever makes them faster together', () => {
  let seed = 7
  const rnd = (a, b) => a + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (b - a)
  const energy = (o) => (o.x * o.x + o.z * o.z + 2 * o.w * o.w) / o.light
  for (let i = 0; i < 4000; i++) {
    const body = () => ({ light: 1 / rnd(900, 11000), x: rnd(-20, 20), z: rnd(-20, 20), w: rnd(-2, 2), rx: rnd(-2.3, 2.3), rz: rnd(-2.3, 2.3) })
    const a = body(), b = body(), t = rnd(0, 7), before = energy(a) + energy(b)
    strike(a, b, Math.cos(t), Math.sin(t))
    assert.ok(energy(a) + energy(b) <= before * (1 + 1e-9))
  }
})

test('two bodies meet exactly when they overlap, and the way out leads out', () => {
  let seed = 3, hits = 0
  const rnd = (a, b) => a + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (b - a)
  for (let i = 0; i < 3000; i++) {
    const body = (far) => { const t = rnd(0, 6.3); return { x: rnd(-far, far), y: 0, z: rnd(-far, far), ux: Math.sin(t), uz: Math.cos(t), long: rnd(3.6, 5.2), wide: rnd(1.6, 2.1) } }
    const a = body(4), b = body(1), hit = meet(a, b)
    assert.equal(!!hit, overlapOf(a, b) > 0)
    if (!hit) continue
    hits++
    assert.ok(Math.abs(hit.deep - overlapOf(a, b)) < 1e-9)
    assert.equal(overlapOf({ ...a, x: a.x + hit.nx * (hit.deep + 1e-6), z: a.z + hit.nz * (hit.deep + 1e-6) }, b), 0)
  }
  assert.ok(hits > 500)
})
