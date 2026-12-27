import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { litter } from '../src/aragatsLand.js'
import { driveOn } from '../src/aragatsMotion.js'
import { chassis } from '../src/dynamics.js'

// One stone, twenty metres ahead on an even slope.
function road({ tall, slope = 0, off = 0, speed = 0, kind = 0 }) {
  const ground = {
    height: (x, z) => -z * slope, hill: (x, z) => -z * slope, stony: () => 0, wayAt: () => null, snow: () => 0,
    offshore: () => -9, open: () => true, top: { x: 1e5, z: 1e5 },
  }
  const field = litter(ground, new T.Scene(), true)
  const stone = { x: off, z: -20, y: 0, r: 1, turn: 1, kind, tint: 0.5 }
  stone.r = tall / (field.top(stone) - 0.22)
  stone.y = 20 * slope - stone.r * 0.22
  const stones = { ...field, near: (x, z, reach, list) => (list.splice(0, list.length, ...(Math.hypot(x - stone.x, z - stone.z) < reach + 1.35 * stone.r ? [stone] : [])), list) }
  const axles = [1.115, -1.085].flatMap((f) => [-0.712, 0.712].map((x) => ({ x, z: f, left: x, front: f, rest: 0.345 })))
  const car = { pos: { x: 0, y: 0, z: 0 }, axles, body: chassis(), group: { rotation: { x: -Math.atan(slope), y: 0, z: 0 } } }
  car.body.vertical = speed * slope
  const velocity = { x: 0, z: -speed }, seen = { high: 0, crash: 0, slowest: speed, tilt: 0 }
  let yaw = 0
  return {
    car, velocity, seen, stone, stones,
    // Drives until the time is over or the place is reached.
    go(seconds, { gas = 1, brake = false, fps = 60, until = () => false } = {}) {
      for (let t = 0; t < seconds && !until(); t += 1 / fps) {
        const steer = Math.max(-1, Math.min(1, -yaw * 2 - car.pos.x * 0.2)) * Math.sign(gas || 1)
        const q = driveOn(ground, car, 1 / fps, velocity, yaw, steer, gas > 0 && -velocity.z > speed ? 0 : gas, false, brake, () => {}, stones)
        yaw = q.yaw
        seen.crash = Math.max(seen.crash, q.crash)
        seen.high = Math.max(seen.high, car.pos.y + car.pos.z * slope)
        seen.slowest = Math.min(seen.slowest, -velocity.z)
        seen.tilt = Math.max(seen.tilt, Math.abs(car.group.rotation.z), Math.abs(car.group.rotation.x + Math.atan(slope)))
      }
      return this
    },
    past: () => car.pos.z < -27,
  }
}

test('The Niva rides over a low stone at any speed and on any slope', () => {
  for (const slope of [-0.3, 0, 0.24, 0.45])
    for (const speed of [3, 12, 26])
      for (const off of [0, 0.7]) {
        const q = road({ tall: 0.38, slope, speed, off })
        q.go(20, { until: q.past })
        const what = `slope ${slope}, ${speed} m/s, ${off} m aside`
        assert.ok(q.past(), 'stopped: ' + what)
        assert.equal(q.seen.crash, 0, 'crashed: ' + what)
        assert.ok(q.seen.high < 0.6 && q.seen.tilt < 0.6, 'thrown up by a small stone: ' + what)
      }
})
test('A high stone is a wall at walking pace and a jump at speed', () => {
  for (const slope of [0, 0.24]) {
    const slow = road({ tall: 0.7, slope, speed: 4 }), fast = road({ tall: 0.7, slope, speed: 24 })
    slow.go(5)
    assert.ok(slow.seen.crash > 3 && slow.seen.high < 0.3, 'climbed it at 4 m/s')
    fast.go(6, { until: fast.past })
    assert.ok(fast.past() && fast.seen.crash === 0, 'not over at 24 m/s')
    assert.ok(fast.seen.high > 0.5 && fast.seen.high < 2.2, 'jumped ' + fast.seen.high)
    assert.ok(fast.seen.slowest < 21.5, 'it cost no speed')
  }
  const rock = road({ tall: 1.2, speed: 26 })
  rock.go(3)
  assert.ok(rock.seen.crash > 20, 'a rock as high as the hood stays a wall')
})
test('A car can stop on a stone, stands still there, and leaves forwards or backwards', () => {
  for (const off of [0, 0.7])
    for (const gas of [1, -1])
      for (const at of [-18.9, -20, -21.1]) {
        const q = road({ tall: 0.42, speed: 3, off })
        q.go(12, { until: () => q.car.pos.z < at }).go(3, { gas: 0, brake: true })
        const rest = { ...q.car.pos }
        q.go(4, { gas: 0 })
        const what = `${off} m aside, stopped at ${at}, gas ${gas}`
        assert.ok(Math.hypot(q.car.pos.x - rest.x, q.car.pos.y - rest.y, q.car.pos.z - rest.z) < 0.05, 'moves on its own: ' + what)
        assert.equal(q.seen.crash, 0, 'the stone became a wall: ' + what)
        q.go(8, { gas })
        assert.ok(gas > 0 ? q.car.pos.z < -26 : q.car.pos.z > -14, 'stuck: ' + what + ', now at ' + q.car.pos.z)
      }
})
test('Slow and fast screens give the same ride, and a stone gives no speed away', () => {
  const [a, b] = [30, 144].map((fps) => {
    const q = road({ tall: 0.6, speed: 18, off: 0.4 }), energy = 18 * 18 / 2
    q.go(5, { gas: 0, fps, until: () => {
      assert.ok((q.velocity.x ** 2 + q.velocity.z ** 2 + q.car.body.vertical ** 2) / 2 + 9.81 * q.car.pos.y < energy + 3)
      return q.past()
    } })
    return q.seen
  })
  assert.ok(Math.abs(a.high - b.high) < 0.12 && Math.abs(a.slowest - b.slowest) < 0.7, JSON.stringify([a, b]))
})
test('The surface under the wheels is the one you see', () => {
  const scene = new T.Scene(), q = road({ tall: 0.6 }), field = litter({ height: () => 0, top: { x: 0, z: 0 } }, scene, true)
  for (const kind of [0, 1, 2]) {
    const s = { ...q.stone, kind, x: 0, z: 0, y: 0, r: 0.8, turn: 2, tint: 0.9 }, mesh = new T.Mesh(scene.children[kind].geometry)
    mesh.material.side = T.DoubleSide
    mesh.rotation.set(s.tint * 0.5 - 0.25, s.turn, 0)
    mesh.scale.setScalar(s.r)
    mesh.updateMatrixWorld()
    for (const [x, z] of [[0, 0], [0.3, 0.1], [-0.3, 0.3], [0.1, -0.4], [-0.4, -0.2]]) {
      const [seen] = new T.Raycaster(new T.Vector3(x, 5, z), new T.Vector3(0, -1, 0)).intersectObject(mesh)
      assert.ok(Math.abs(seen.point.y - field.rise(s, x, z)) < 0.04, `kind ${kind} at ${x} ${z}`)
    }
  }
})
