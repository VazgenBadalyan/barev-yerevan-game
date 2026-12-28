import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { alone } from './alone.js'
import * as dynamics from '../src/dynamics.js'
import { overlapOf } from '../src/trafficFlow.js'

// drive() of the game on an empty plain, with one long wall and a few posts.
const nothing = () => {},
  V = (...a) => new T.Vector3(...a),
  drawing = () => ({ tick: nothing, effect: nothing, spark: nothing })
globalThis.matchMedia ??= () => ({ matches: false })
globalThis.document ??= { querySelector: () => ({}), getElementById: () => ({}), createElement: () => ({ style: {} }), body: { append: nothing } }
let wall = null,
  posts = []
const contact = (x, z, r) => {
  if (!wall) return null
  const far = (x - wall.x) * wall.nx + (z - wall.z) * wall.nz
  return Math.abs(far) < r ? { x: wall.nx * far, z: wall.nz * far } : null
}
const postAt = (x, z, r) => {
  for (const [a, b, w] of posts) {
    const d = Math.hypot(x - a, z - b)
    if (d < r + w) return { x: ((x - a) / d) * (r + w - d), z: ((z - b) / d) * (r + w - d) }
  }
  return null
}
const { interactions } = await alone('impacts.js', {
  albaPlan: {}, khorovats: {}, isahakyanPlan: {}, basin: {}, jet: {}, waterKit: { blaster: () => null },
  sites: {}, season: { winter: false }, winterPlan: {}, sound: { actionSound: nothing, impact: nothing }, city: { parks: [] },
  posts: { postAt },
  streets: { inCentre: () => true, streets: { contact, contains: () => true } },
  carWalls: { carWall: Object.assign(() => null, { standsIn: () => false }) },
  terrain: { ground: () => 0, tyreSurface: (x, z, w) => Object.assign(w, { floor: 0, grade: 0, gradeX: 0 }) },
  dynamics, actors: { dist: (a, b) => a.distanceTo(b) },
  snowballs: { thrownFX: drawing }, knocked: { sparks: drawing },
  engine: {
    V, PI: Math.PI, obstacles: [], scene: new T.Scene(), clamp: (x, a, b) => Math.min(b, Math.max(a, x)), damp: (a, b, r, dt) => b + (a - b) * Math.exp(-r * dt),
    mesh: () => new T.Object3D(), std: nothing, flat: nothing,
  },
})
const car = (x, z, yaw = 0, mass = 1680) => {
  const group = new T.Group()
  group.rotation.order = 'YXZ'
  group.rotation.y = Math.PI - yaw
  group.position.set(x, 0.008, z)
  const axles = [[0.76, 1.4], [-0.76, 1.4], [0.76, -1.4], [-0.76, -1.4]].map(([x, z]) => ({ x, z, rest: 0, scale: 1 }))
  return { name: 'sedan', pos: group.position, group, obj: { scale: { y: 1 } }, axles, long: 4.6, wide: 1.8, roof: 1.45, mass, hit: null, body: dynamics.chassis(), update: nothing }
}
const seen = ({ pos, group: { rotation: { y } }, long, wide }) => ({ x: pos.x, y: 0, z: pos.z, ux: Math.sin(y), uz: Math.cos(y), long, wide })
function run(own, others, speed, seconds, { throttle = 0, dt = 1 / 60, each } = {}) {
  const game = interactions([], [own, ...others], [])
  let yaw = Math.PI - own.group.rotation.y
  const v = V(Math.sin(yaw) * speed, 0, -Math.cos(yaw) * speed)
  for (let t = 0; t < seconds; t += dt) {
    ;({ yaw } = game.drive(own, dt, v, yaw, 0, throttle, false, false))
    own.group.rotation.y = Math.PI - yaw
    game.update(dt, own.pos)
    each?.(t, yaw, v)
  }
  return { yaw, v }
}
const degrees = Math.PI / 180

test('scraping along a wall turns the car and leaves it nearly all of its speed', () => {
  wall = { x: 3, z: 0, nx: -1, nz: 0 }
  posts = []
  for (const dt of [1 / 60, 1 / 30]) {
    let flat = Infinity
    const own = car(1, 0, 10 * degrees)
    const { v } = run(own, [], 26, 1, { throttle: 1, dt, each: (t, yaw) => yaw < 2.5 * degrees && (flat = Math.min(flat, t)) })
    // It touches after 0.14 s.
    assert.ok(flat < 0.42, `along the wall after ${flat.toFixed(2)} s`)
    assert.ok(v.length() > 23)
    assert.ok(own.pos.x < 3 - 0.9, 'and never gets into it')
  }
})

test('with the foot down against a wall nothing trembles', () => {
  wall = { x: 0, z: -10, nx: 0, nz: 1 }
  const own = car(0, -7)
  let low = Infinity, high = -Infinity
  run(own, [], 6, 5, { throttle: 1, each: (t) => t > 4 && ((low = Math.min(low, own.pos.z)), (high = Math.max(high, own.pos.z))) })
  assert.ok(high - low < 0.002)
  assert.ok(Math.abs(own.pos.z - (-10 + 2.25)) < 0.03)
})

test('a lamp at the front corner turns the car around it', () => {
  wall = null
  posts = [[0.75, -10, 0.12]]
  const own = car(0, 0),
    { yaw } = run(own, [], 14, 1.6)
  assert.ok(yaw < -5 * degrees && yaw > -60 * degrees)
})

test('no corner of the own car gets into another one, and that one is pushed on', () => {
  wall = null
  posts = []
  for (const speed of [2, 8, 14, 26])
    for (const turn of [0, 0.5, 1.2, 1.57, 2.4])
      for (const x of [-1.4, 0, 0.6, 1.5]) {
        const own = car(0, 0),
          other = car(x, -7, turn, 1290),
          next = car(x, -12.6, 0)
        run(own, [other, next], speed, 1.5, {
          throttle: 1,
          each: () => {
            for (const [a, b] of [[own, other], [other, next], [own, next]]) assert.ok(overlapOf(seen(a), seen(b)) < 0.02, `${speed} m/s, turned ${turn}, ${x} aside: ${overlapOf(seen(a), seen(b)).toFixed(3)}`)
          },
        })
        if (Math.abs(x) < 1) assert.ok(other.pos.z < -7.2, 'it moved')
      }
})
