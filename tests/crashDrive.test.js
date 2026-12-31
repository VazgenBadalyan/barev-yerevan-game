import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { alone } from './alone.js'
import * as dynamics from '../src/dynamics.js'
import * as breaking from '../src/breaking.js'
import { overlapOf } from '../src/trafficFlow.js'
import { treeRule } from '../src/fallenTrees.js'
import { kinds } from '../src/treeShapes.js'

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
const knocked = await alone('knocked.js', {
  engine: { V, PI: Math.PI, clamp: (x, a, b) => Math.max(a, Math.min(b, x)) }, actors: {}, ragdoll: {},
})
const { interactions } = await alone('impacts.js', {
  albaPlan: {}, khorovats: {}, isahakyanPlan: {}, basin: {}, jet: {}, waterKit: { blaster: () => null },
  sites: {}, season: { winter: false }, winterPlan: {}, sound: { actionSound: nothing, impact: nothing, knockSound: nothing }, city: { parks: [] },
  posts: { postAt }, breaking,
  streets: { inCentre: () => centre, streets: { contact, contains: () => true, nearest: () => ({ d: 9, edge: { street: { w: 2 } } }) } },
  kerbFeel: { stoneUnder: () => 0 }, elevation: { elevation: () => 0 },
  carWalls: { carWall: Object.assign(() => null, { standsIn: () => false }) },
  terrain: { ground: () => 0, tyreSurface: (x, z, w) => Object.assign(w, { floor: 0, grade: 0, gradeX: 0 }) },
  dynamics, actors: { dist: (a, b) => a.distanceTo(b) },
  snowballs: { thrownFX: drawing }, knocked: { ...knocked, sparks: drawing }, squareShow: { evening: { value: 0 } },
  engine: {
    V, PI: Math.PI, obstacles, camera: { position: V(0, 3, 6) }, scene: new T.Scene(), clamp: (x, a, b) => Math.min(b, Math.max(a, x)), damp: (a, b, r, dt) => b + (a - b) * Math.exp(-r * dt),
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
  return { yaw, v, game }
}
const degrees = Math.PI / 180
// How deep the trunk of a falling or fallen tree is inside a car, seen from above and from the side.
const trunkIn = (own, { down }, rule) => {
  const b = down.body, a = own.group.rotation.y, [r, high] = rule.size
  let most = 0
  for (let y = 0; y <= high; y += 0.2) {
    const m = y - b.middle, { qx, qy, qz, qw } = b
    const X = b.x + 2 * (qx * qy - qw * qz) * m - own.pos.x, Y = b.y + (1 - 2 * (qx * qx + qz * qz)) * m - own.pos.y, Z = b.z + 2 * (qy * qz + qw * qx) * m - own.pos.z
    const f = Math.abs(X * Math.sin(a) + Z * Math.cos(a)), l = Math.abs(X * Math.cos(a) - Z * Math.sin(a))
    const roof = own.roof * (f > 1.15 ? 0.66 : 1)
    if (Y + r < 0.24 || Y > roof) continue
    most = Math.max(most, Math.min(own.long / 2 - f, own.wide / 2 - l, roof - Y))
  }
  return most
}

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

test('a tree that a car knocks over never ends up inside the car', () => {
  wall = null
  const seen = []
  for (const [kind, h] of [[kinds.young, 5], [kinds.elm, 7], [kinds.globe ?? kinds.maple, 4.2]])
    for (const kmh of [60, 90, 140])
      for (const x of [0, 0.35, -0.8])
        for (const throttle of [0, 1]) {
          const rule = treeRule(kind, h)
          const tree = { kind: 'tree', rule, x, y: 0, z: -10, angle: 0.7 }
          breaking.bring(1, [tree])
          posts = [[x, -10, rule.size[0], tree]]
          const own = car(0, 0)
          let deep = 0, long = 0
          run(own, [], kmh / 3.6, 4, { throttle, each: () => {
            if (!tree.down) return
            const now = trunkIn(own, tree, rule)
            deep = Math.max(deep, now)
            if (now > 0.15) long += 1 / 60
          } })
          seen.push([h, kmh, x, throttle, !!tree.down, +deep.toFixed(2), +long.toFixed(2)])
          breaking.take(1)
        }
  posts = []
  if (process.env.SHOW) console.log(seen.map((q) => q.join(' ')).join('\n'))
  for (const [h, kmh, x, throttle, fell, deep, long] of seen) if (fell) assert.ok(deep < 0.35 && long < 0.1, `${h} m, ${kmh} km/h, ${x} aside, foot ${throttle}: ${deep} m deep for ${long} s`)
})

test('the tow truck pushes cars out of its way and never stands in one', () => {
  posts = []
  for (const [x, turn, side] of [[0, 0, null], [0.9, 0.6, null], [-0.7, 1.57, null], [0.3, 0, 1.4]]) {
    wall = side === null ? null : { x: side, z: 0, nx: -1, nz: 0 }
    const truck = Object.assign(car(0, 0, 0, 6800), { bus: true, long: 7.45, wide: 2.2 }),
      parked = car(x, -9, turn),
      next = car(x, -14.5, 0),
      game = interactions([], [parked, next], [])
    game.cars.push(truck)
    let v = 9, stops = 0
    for (let t = 0; t < 3; t += 1 / 60) {
      const from = truck.pos.z
      truck.pos.z -= v / 60
      if (game.plough(truck, 0, -v).held) (truck.pos.z = from), stops++
      game.update(1 / 60, truck.pos)
      for (const q of [parked, next]) assert.ok(overlapOf(seen(truck), seen(q)) < 0.05, `${x} ${turn} ${side}: ${overlapOf(seen(truck), seen(q)).toFixed(2)} m after ${t.toFixed(2)} s`)
    }
    assert.ok(truck.pos.z < -9, `it gets through, ${truck.pos.z.toFixed(1)}, stopped ${stops}`)
    assert.ok(parked.harm > 0)
  }
  wall = null
})

test('a tree that comes down on a parked car lies on it, comes to rest and falls on when the car leaves', () => {
  wall = null
  for (const away of [5.5, 7, 8]) {
    const rule = treeRule(kinds.elm, 7), tree = { kind: 'tree', rule, x: 0, y: 0, z: -10, angle: 0 }
    breaking.bring(1, [tree])
    posts = [[0, -10, rule.size[0], tree]]
    const own = car(0, 0), parked = car(0.4, -10 - away, 1.57)
    let late = 0
    // It brakes as soon as the tree falls, and the parked car stands well ahead.
    const { game } = run(own, [parked], 18, 9, { each: (t, yaw, v) => {
      if (tree.down) v.multiplyScalar(0.8)
      if (tree.down && t > 2) late = Math.max(late, trunkIn(parked, tree, rule), trunkIn(own, tree, rule))
    } })
    assert.ok(tree.down && late < 0.15, `${away}: ${late.toFixed(2)} m in a car`)
    assert.equal(breaking.moving.length, 0, away + ': it lies still')
    const high = tree.down.body.y
    if (tree.down.on?.[0] === parked) {
      parked.pos.x += 30
      for (let t = 0; t < 4; t += 1 / 60) game.update(1 / 60, own.pos)
      assert.ok(tree.down.body.y <= high + 0.01, 'it does not hang in the air')
    }
    breaking.take(1)
  }
  posts = []
})

test('who drives just ahead of the tow truck is nudged and not thrown away', () => {
  posts = []
  const truck = Object.assign(car(0, 0, 0, 6800), { bus: true, long: 7.45, wide: 2.2 }),
    ahead = car(0, -5.95, 0),
    line = { car: ahead, rolling: 14, edge: null },
    game = interactions([], [truck], [line])
  game.plough(truck, 0, -15)
  assert.ok(Math.abs(ahead.hit.v.z + 15) < 0.5, 'goes on at ' + -ahead.hit.v.z)
  assert.ok(!(ahead.harm > 0), 'a touch is no crash')
  // What it carries, and what is far away, is left alone.
  const load = car(0, 0), far = car(60, 0), other = interactions([], [truck, load, far], [])
  assert.deepEqual({ ...other.plough(truck, 0, -15, load) }, { held: null, x: 0, z: 0 })
  assert.equal(load.hit ?? far.hit, null)
})

test('Bumper probes keep the exact reach and pick up people who move between frames', () => {
  wall = null
  posts = []
  obstacles.length = 0
  const pedestrian = (x, y, z) => ({ body: { group: new T.Group(), pos: V(x, y, z) } })
  for (const direction of [-1, 1]) {
    const own = car(0, 0)
    // Align with the first substep exactly, including rolling resistance.
    const guide = car(0, 0)
    interactions([], [guide], []).drive(guide, 1 / 120, V(0, 0, direction * 8), 0, 0, 0, false, false)
    const near = pedestrian(1.25, 0, guide.pos.z)
    const far = pedestrian(-1.251, 0, guide.pos.z)
    const high = pedestrian(0, 3, 0)
    const absent = pedestrian(0, 0, 0)
    absent.inactive = true
    const entering = pedestrian(17, 0, 3)
    const game = interactions([far, high, absent, near, entering], [own], [])
    const v = V(0, 0, direction * 8)
    game.drive(own, 1 / 30, v, 0, 0, 0, false, false)
    assert.ok(near.hit)
    assert.equal(game.impacts, 1)
    assert.ok(!far.hit && !high.hit && !absent.hit && !entering.hit)
    entering.body.pos.copy(own.pos)
    game.drive(own, 1 / 30, v, 0, 0, 0, false, false)
    assert.ok(entering.hit)
    assert.equal(game.impacts, 2)
  }
})

test('Fast movement can leave the initial pedestrian search area during a single drive call', () => {
  wall = null
  posts = []
  obstacles.length = 0
  const own = car(0, 0)
  const actor = { body: { group: new T.Group(), pos: V(0, 0, -8) } }
  const game = interactions([actor], [own], [])
  game.drive(own, 0.25, V(0, 0, -40), 0, 0, 0, false, false)
  assert.ok(actor.hit)
  assert.equal(game.impacts, 1)
})
