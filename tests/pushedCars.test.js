import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { alone } from './alone.js'
import { berth, overlapOf } from '../src/trafficFlow.js'

const nothing = () => {},
  V = (...a) => new T.Vector3(...a),
  drawing = () => ({ tick: nothing, effect: nothing, spark: nothing })
globalThis.document ??= { querySelector: () => ({}), getElementById: () => ({}), createElement: () => ({ style: {} }), body: { append: nothing } }
globalThis.matchMedia ??= () => ({ matches: false })
const { interactions } = await alone('impacts.js', {
  albaPlan: {}, khorovats: {}, isahakyanPlan: {}, basin: {}, jet: {}, waterKit: { blaster: () => null },
  sites: {}, season: { winter: false }, winterPlan: {}, sound: {}, city: { parks: [] }, posts: {},
  streets: { inCentre: () => false, streets: {} },
  kerbFeel: { stoneUnder: () => 0 }, elevation: { elevation: () => 0 },
  carWalls: { carWall: () => false },
  terrain: { ground: () => 0, tyreSurface: nothing },
  dynamics: { stepCount: () => 1, suspension: () => 0 },
  actors: { dist: (a, b) => a.distanceTo(b), delta: (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)) },
  snowballs: { thrownFX: drawing },
  knocked: { sparks: drawing }, squareShow: { evening: { value: 0 } },
  engine: {
    V, PI: Math.PI, obstacles: [], scene: new T.Scene(), clamp: (x, a, b) => Math.min(b, Math.max(a, x)), damp: (a, b) => b,
    mesh: () => new T.Object3D(), std: nothing, flat: nothing,
  },
})
const car = (x, z, turn = 0) => {
  const group = new T.Group()
  group.rotation.y = turn
  group.position.set(x, 0, z)
  return { pos: group.position, group, long: 4.7, wide: 1.85, roof: 1.5, mass: 1680, hit: null, obj: new T.Group(), body: { load: 1, vertical: 0, crushed: [0, 0] }, update: nothing }
}
const seen = ({ pos, group: { rotation: { y } }, long, wide }) => ({ ...pos, x: pos.x, y: 0, z: pos.z, ux: Math.sin(y), uz: Math.cos(y), long, wide })

test('a car that is hit slides up to a parked one and not into it', () => {
  for (const speed of [3, 9, 24])
    for (const [dx, dz, spin] of [[1, 0, 0], [1, 0.3, 1.6], [0.8, -0.6, -1.6], [0.2, 1, 3]]) {
      // One between two at the kerb: beside it, and one ahead.
      const own = car(0, 10),
        parked = [car(2.4, 10.4, 0.02), car(2.4, 16.4), car(0.2, 17)]
      const { update } = interactions([], [own, ...parked], [])
      own.hit = { time: 0, yaw: 0, line: {}, v: V(dx, 0, dz).normalize().multiplyScalar(speed), spin }
      let moved = 0
      for (let i = 0; i < 150; i++) {
        update(1 / 60, own.pos)
        moved = Math.max(moved, Math.hypot(own.pos.x, own.pos.z - 10))
        for (const o of parked) assert.ok(overlapOf(seen(own), seen(o)) < 0.002, `${speed} m/s towards ${dx}/${dz}`)
      }
      assert.ok(moved > 0.2, 'it is pushed at all')
      assert.equal(own.hit, null, 'and comes to rest')
    }
})

test('two that already stand in each other can be pushed apart', () => {
  const own = car(0, 10),
    other = car(1.2, 10)
  const { update } = interactions([], [own, other], [])
  own.hit = { time: 0, yaw: 0, line: {}, v: V(-6, 0, 0), spin: 0 }
  for (let i = 0; i < 120; i++) update(1 / 60, own.pos)
  assert.equal(overlapOf(seen(own), seen(other)), 0)
})

test('who drives around something stays clear of the cars at the kerb', () => {
  const edge = { a: V(0, 0, 0), b: V(100, 0, 0), nx: 1, nz: 0 },
    parked = { x: 30, y: 0, z: 5.5, ux: 1, uz: 0, long: 4.6, wide: 1.8 },
    me = { edge, dir: 1, wide: 1.9, long: 4.8 }
  // Far away it does not matter, beside it there is room up to its doors.
  assert.equal(berth(me, [parked], 5, 2, 5), 5)
  const side = berth(me, [parked], 24, 2, 5)
  assert.ok(side < 5.5 - 0.9 - 0.95 && side > 3.4)
  // The lane itself was laid beside them, and the other side is free.
  assert.equal(berth(me, [parked], 24, 2, 2), 2)
  assert.equal(berth(me, [parked], 24, 2, -1), -1)
  // The other way round the same car stands on the left.
  const back = { ...me, edge: { ...edge }, dir: -1 }
  assert.ok(berth(back, [parked], 66, -2, -5) > -5)
})
