import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { alone } from './alone.js'
import * as dynamics from '../src/dynamics.js'
import * as breaking from '../src/breaking.js'
import { overlapOf } from '../src/trafficFlow.js'

// drive() of the game on an empty plain, with one long wall and a few posts.
const nothing = () => {},
  V = (...a) => new T.Vector3(...a),
  drawing = () => ({ tick: nothing, effect: nothing, spark: nothing })
globalThis.matchMedia ??= () => ({ matches: false })
globalThis.document ??= { querySelector: () => ({}), getElementById: () => ({}), createElement: () => ({ style: {} }), body: { append: nothing } }
let wall = null,
  posts = []
const obstacles = []
let centre = true
const contact = (x, z, r) => {
  if (!wall) return null
  const far = (x - wall.x) * wall.nx + (z - wall.z) * wall.nz
  return Math.abs(far) < r ? { x: wall.nx * far, z: wall.nz * far } : null
}
const postAt = (x, z, r) => {
  for (const [a, b, w, what] of posts) {
    if (what?.down) continue
    const d = Math.hypot(x - a, z - b)
    if (d < r + w) return { x: ((x - a) / d) * (r + w - d), z: ((z - b) / d) * (r + w - d) }
  }
  return null
}
const { interactions } = await alone('impacts.js', {
  albaPlan: {}, khorovats: {}, isahakyanPlan: {}, basin: {}, jet: {}, waterKit: { blaster: () => null },
  sites: {}, season: { winter: false }, winterPlan: {}, sound: { actionSound: nothing, impact: nothing, knockSound: nothing }, city: { parks: [] },
  posts: { postAt }, breaking,
  streets: { inCentre: () => centre, streets: { contact, contains: () => true, nearest: () => ({ d: 9, edge: { street: { w: 2 } } }) } },
  kerbFeel: { stoneUnder: () => 0 }, elevation: { elevation: () => 0 },
  carWalls: { carWall: Object.assign(() => null, { standsIn: () => false }) },
  terrain: { ground: () => 0, tyreSurface: (x, z, w) => Object.assign(w, { floor: 0, grade: 0, gradeX: 0 }) },
  dynamics, actors: { dist: (a, b) => a.distanceTo(b) },
  snowballs: { thrownFX: drawing }, knocked: { sparks: drawing }, squareShow: { evening: { value: 0 } },
  engine: {
    V, PI: Math.PI, obstacles, scene: new T.Scene(), clamp: (x, a, b) => Math.min(b, Math.max(a, x)), damp: (a, b, r, dt) => b + (a - b) * Math.exp(-r * dt),
    mesh: () => new T.Object3D(), std: nothing, flat: nothing,
  },
})
const car = (x, z, yaw = 0, mass = 1680) => {
  const group = new T.Group()
  group.rotation.order = 'YXZ'
  group.rotation.y = Math.PI - yaw
  group.position.set(x, 0.008, z)
  const axles = [[0.76, 1.4], [-0.76, 1.4], [0.76, -1.4], [-0.76, -1.4]].map(([x, z]) => ({ x, z, rest: 0, scale: 1 }))
  return { name: 'sedan', pos: group.position, group, obj: { scale: { y: 1 }, children: [] }, axles, long: 4.6, wide: 1.8, roof: 1.45, mass, hit: null, body: dynamics.chassis(), update: nothing }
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

test('a car at 94 km/h goes through a lamp and keeps most of its speed, at 30 the lamp stops it', () => {
  wall = null
  for (const [kmh, falls] of [[94, true], [60, true], [30, false]]) {
    const lamp = { kind: 'avenue', x: 0.2, y: 0, z: -10, angle: 1 }
    breaking.bring(1, [lamp])
    posts = [[0.2, -10, 0.12, lamp]]
    const own = car(0, 0)
    const { v } = run(own, [], kmh / 3.6, 1.2)
    assert.equal(!!lamp.down, falls, `${kmh} km/h`)
    if (falls) assert.ok(own.pos.z < -12, 'the car is past it')
    else assert.ok(own.pos.z > -7.9 && v.length() < 3)
    // It rolls on without the foot down, 71 right after the lamp.
    if (kmh === 94) assert.ok(v.length() * 3.6 > 55)
  }
  breaking.take(1)
  posts = []
})

test('the push of a hard crash carries a parked car through a sign, and the sign falls', () => {
  wall = null
  posts = []
  const sign = { kind: 'crossingSign', x: 0, y: 0, z: -10.6, angle: 0 }
  breaking.bring(1, [sign])
  const own = car(0, 0), parked = car(0, -7)
  run(own, [parked], 25, 1.5)
  assert.ok(parked.pos.z < -8.5)
  assert.ok(sign.down)
  breaking.take(1)
})

// The hills outside the centre have a plain list of solid things.
const outsideTown = (what) => {
  obstacles.push({ x: 0, z: -12, w: 3, d: 0.5, y: 0, top: 2 })
  centre = false
  try {
    what()
  } finally {
    obstacles.length = 0
    centre = true
  }
}
test('a solid thing of the city stops the car, whatever else is told about the drive', () => {
  const own = car(0, 0)
  outsideTown(() => run(own, [], 14, 2))
  assert.ok(own.pos.z > -11.5 + 1.32 && own.pos.z < -6, 'the nose at the wall, z ' + own.pos.z)
})
test('a car that was hit does not slide through it either', () => {
  const own = car(0, 0),
    other = car(0, -6)
  outsideTown(() => run(own, [other], 22, 3))
  assert.ok(other.pos.z < -6 && other.pos.z > -11.5, 'z ' + other.pos.z)
})

test('only a real knock counts as a hit, a gentle touch does not', () => {
  wall = null
  posts = []
  for (const [speed, count] of [[2, 0], [9, 1]]) {
    const sign = { kind: 'crossingSign', x: 0, y: 0, z: -2.6, angle: 0 },
      own = car(0, 0)
    breaking.bring('knock', [sign])
    const game = interactions([], [own], [])
    let yaw = 0
    const v = V(0, 0, -speed)
    for (let t = 0; t < 3 && !sign.down; t += 1 / 60) ({ yaw } = game.drive(own, 1 / 60, v, yaw, 0, 0, false, false))
    assert.ok(sign.down, 'it falls at ' + speed)
    assert.equal(game.impacts, count)
    breaking.take('knock')
  }
})
