import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { breakables, corners, sets, worth } from '../src/breakables.js'
import { all, bring, drawn, hit, lying, moving, poseOf, take, touched, update, world } from '../src/breaking.js'
import { allShapes } from '../src/streetFurnitureShapes.js'
import { solidOf } from '../src/streetFurniture.js'
import { outside } from './outside.js'

const kmh = 1 / 3.6
const thing = (kind, more = {}) => ({ kind, x: 0, y: 0, z: 0, angle: 0, ...more })
const nobody = () => true
const far = { x: 500, z: 500 }
// A car on the axis x = off drives to -z until something falls or it is past.
function drive(speed, { off = 0, mass = 1680, r = 0.93 } = {}) {
  const v = { x: 0, z: -speed },
    nose = { x: 0, z: -1 }
  let w = 0
  for (let z = 4; z > -4; z += v.z / 120)
    for (const s of [-1.32, 0, 1.32]) {
      const lost = hit(off, z - s, r, 0, s, nose, v, mass)
      if (!lost) continue
      v.x += lost.x
      v.z += lost.z
      w += lost.w
      return { v, w, speed: -v.z }
    }
  return null
}
const rest = (seconds = 14) => {
  let t = 0
  for (; t < seconds && moving.length; t += 1 / 60) update(1 / 60, { x: 0, z: 0 }, [], () => false)
  return t
}
const clean = () => [1, 2, 3].forEach(take)

test('each thing needs about the speed of the table, and a heavier car needs less', () => {
  for (const [kind, rule] of Object.entries(breakables)) {
    if (rule.soft) continue
    for (const mass of [1290, 1680, 9800]) {
      const need = rule.from * Math.sqrt(1680 / mass) * kmh
      bring(1, [thing(kind)])
      assert.equal(drive(need * 0.97, { mass }), null, `${kind} stands at ${(need * 3.49).toFixed(0)} km/h`)
      assert.ok(drive(need * 1.03, { mass }), `${kind} falls at ${(need * 3.7).toFixed(0)} km/h`)
    }
  }
  clean()
})

test('at 94 km/h a bin costs hardly any speed, a lamp 13 km/h', () => {
  const left = (kind) => {
    bring(1, [thing(kind)])
    return drive(94 * kmh).speed * 3.6
  }
  assert.ok(left('bin') > 91)
  assert.ok(Math.abs(left('avenue') - 81) < 2.5)
  assert.ok(Math.abs(left('mast') - 84) < 2)
  assert.ok(Math.abs(left('bench') - 89) < 2)
  clean()
})

test('whatever let cars through before never stops one, not even at walking pace', () => {
  for (const kind of ['crossingSign', 'scooter', 'bollard', 'chain', 'parasol', 'rack']) {
    bring(1, [thing(kind)])
    const after = drive(3 * kmh)
    assert.ok(after && after.speed > 2 * kmh, kind)
  }
  clean()
})

test('a lamp at one headlight turns the car towards it', () => {
  bring(1, [thing('avenue', { x: 0.6 })])
  const right = drive(94 * kmh)
  bring(1, [thing('avenue', { x: -0.6 })])
  const other = drive(94 * kmh)
  assert.ok(right.w > 0.6 && right.w < 1.4, `${((right.w * 180) / Math.PI).toFixed(0)} degrees a second`)
  assert.ok(Math.abs(right.w + other.w) < 1e-9)
  clean()
})

test('everything lies still soon, on the ground and not in it', () => {
  for (const kind of Object.keys(breakables))
    for (const speed of [12, 47, 94, 200]) {
      bring(1, [thing(kind, { angle: 0.7 })])
      if (!drive(speed * kmh, { off: 0.2 })) continue
      const t = rest()
      assert.ok(t < 9, `${kind} at ${speed}: ${t.toFixed(1)} s`)
      const e = all()[0],
        m = new T.Matrix4()
      poseOf(e.q, m.elements)
      const low = Math.min(...Array.from({ length: corners(e.rule).length / 3 }, (_, i) => new T.Vector3().fromArray(corners(e.rule), i * 3).applyMatrix4(m).y))
      assert.ok(low > -0.08 && low < 0.08, `${kind} at ${speed}: ${low.toFixed(2)}`)
      const up = new T.Vector3(0, 1, 0).transformDirection(m).y
      if (e.rule.tall) assert.ok(up < 0.45, `${kind} at ${speed} still stands (${up.toFixed(2)})`)
      assert.equal(lying.length, 1)
    }
  clean()
})

test('a slow hit bends a lamp away from the car, a fast one tears its foot off ahead', () => {
  const ends = (speed, seconds) => {
    bring(1, [thing('avenue')])
    drive(speed * kmh)
    rest(seconds)
    const m = new T.Matrix4()
    poseOf(all()[0].q, m.elements)
    return [new T.Vector3().applyMatrix4(m).z, new T.Vector3(0, 9.9, 0).applyMatrix4(m).z]
  }
  const [foot, top] = ends(48)
  assert.ok(top < foot - 7)
  // The car drives through below it.
  const [foot2, top2] = ends(94, 0.3)
  assert.ok(foot2 < top2 - 5 && foot2 < -5)
  clean()
})

test('too slow, it swings and stays a little crooked, but one with cables comes back straight', () => {
  for (const cabled of [false, true]) {
    const q = thing('avenue', { cabled })
    bring(1, [q])
    for (let i = 0; i < 9; i++) {
      assert.equal(drive(30 * kmh), null)
      for (let t = 0; t < 2; t += 1 / 60) update(1 / 60, far, [], nobody)
    }
    const m = new T.Matrix4()
    poseOf(q, m.elements)
    const tilt = Math.acos(m.elements[5])
    if (cabled) assert.ok(tilt < 0.001)
    else assert.ok(tilt > 0.02 && tilt < 0.08)
    // Away from the car.
    if (!cabled) assert.ok(m.elements[6] < 0)
  }
  bring(1, [thing('avenue', { cabled: true })])
  assert.equal(drive(200 * kmh), null, 'cables hold it at any speed')
  clean()
})

test('of a row only the posts fall that are hit', () => {
  const q = thing('bollards')
  bring(1, [q])
  assert.equal(all().length, 5)
  const mark = drawn.mark
  assert.ok(drive(60 * kmh))
  assert.equal(q.split.length, 5)
  assert.equal(q.split.filter((p) => p.down).length, 1)
  assert.ok(drawn.mark > mark)
  clean()
  assert.equal(q.split, undefined)
})

test('it stands again only far away and out of sight, and nothing is left of it', () => {
  const list = Array.from({ length: 300 }, (_, i) => thing(['bin', 'avenue', 'crossingSign', 'chain'][i % 4], { z: -i * 8 }))
  bring(1, list)
  for (let i = 0; i < 300; i++) {
    const v = { x: 0, z: -26 }
    for (let z = 2; z > -2; z -= 0.2) hit(0, z - i * 8, 0.93, 0, 1.32, { x: 0, z: -1 }, v, 1680)
    assert.ok(moving.length <= world.most)
  }
  rest()
  const down = all().filter((e) => e.q.down).length
  assert.ok(down >= 300)
  const wait = (eye, unseen) => { for (let i = 0; i < 40; i++) update(1 / 60, eye, [], unseen) }
  wait({ x: 0, z: -1200 }, () => false)
  assert.equal(all().filter((e) => e.q.down).length, down, 'somebody looks')
  wait({ x: 0, z: 0 }, nobody)
  const near = all().filter((e) => e.q.down)
  assert.ok(near.length && near.every((e) => e.q.z > -190), 'only those nearby are left')
  wait({ x: 900, z: 900 }, nobody)
  assert.equal(all().filter((e) => e.q.down || e.q.split).length, 0)
  assert.equal(lying.length + moving.length, 0)
  clean()
  assert.equal(all().length, 0)
})

test('on a lane it goes away after ten seconds, when nobody looks', () => {
  world.lane = () => true
  const q = thing('bin')
  bring(1, [q])
  drive(50 * kmh)
  rest()
  const wait = (seconds, unseen) => { for (let t = 0; t < seconds; t += 1 / 30) update(1 / 30, { x: 5, z: 5 }, [], unseen) }
  wait(8, nobody)
  assert.ok(!q.down.gone)
  wait(4, () => false)
  assert.ok(!q.down.gone)
  wait(2, nobody)
  assert.ok(q.down.gone)
  world.lane = () => false
  clean()
})

test('a car pushes on what lies before it, and drives over what is flat', () => {
  const car = (z) => ({ pos: { x: 0, y: 0, z }, group: { rotation: { y: Math.PI } }, long: 4.6, wide: 1.8, roof: 1.45 })
  const q = thing('bin')
  bring(1, [q])
  drive(30 * kmh)
  rest()
  const from = q.down.body.z
  let z = from + 6
  for (let t = 0; t < 1.5; t += 1 / 60) {
    z -= 10 / 60
    update(1 / 60, { x: 0, z: 0 }, [[car(z), 0, -10]], () => false)
  }
  assert.ok(q.down.body.z < from - 4 || Math.abs(q.down.body.x) > 0.9, 'out of the way')
  clean()
})

test('things made of boxes move with all their parts, and come back exactly', () => {
  const batch = new T.InstancedMesh(new T.BoxGeometry(), undefined, 6),
    o = new T.Object3D()
  for (let i = 0; i < 6; i++) {
    o.position.set(10 + i * 0.1, 3 + i * 0.2, 20)
    o.scale.set(0.4, 0.2 * (i + 1), 0.3)
    o.rotation.set(0, 0.4 * i, 0)
    o.updateMatrix()
    batch.setMatrixAt(i, o.matrix)
  }
  const before = batch.instanceMatrix.array.slice(),
    q = { kind: 'litterBin', x: 10.2, y: 3, z: 20, parts: [{ batch, from: 2, count: 3 }] }
  world.ground = () => 3
  bring(1, [q])
  hit(10.2, 20.9, 0.93, 3, 1.32, { x: 0, z: -1 }, { x: 0, z: -14 }, 1680)
  rest()
  const m = new T.Matrix4(), a = new T.Matrix4(), b = new T.Matrix4(), pose = new T.Matrix4()
  poseOf(q, pose.elements)
  for (let i = 0; i < 6; i++) {
    a.fromArray(before, i * 16)
    batch.getMatrixAt(i, b)
    if (i >= 2 && i < 5) a.premultiply(m.makeTranslation(-10.2, -3, -20)).premultiply(pose)
    a.elements.forEach((v, k) => assert.ok(Math.abs(v - b.elements[k]) < 1e-4))
  }
  for (let i = 0; i < 40; i++) update(1 / 60, far, [], nobody)
  assert.equal(q.down, undefined)
  assert.deepEqual([...batch.instanceMatrix.array], [...before])
  world.ground = () => 0
  clean()
})

test('the table knows the real size of each shape, and nothing solid is larger than what falls', () => {
  const shapes = allShapes()
  for (const [kind, rule] of Object.entries(breakables)) {
    // The signs with the names of streets are in shops.test.js.
    if (['mast', 'tallMast', 'walkPost', 'litterBin', 'nameSign'].includes(kind)) continue
    const shape = shapes.get(kind)
    assert.ok(shape, `there is a shape ${kind}`)
    const real = outside(shape.attributes.position.array),
      mine = corners(rule)
    for (const axis of [0, 1, 2]) {
      const span = (list) => [Math.min, Math.max].map((f) => f(...list.filter((_, i) => i % 3 === axis)))
      const [a, b] = span(real), [c, d] = span(mine)
      assert.ok(Math.abs(a - c) < 0.17 && Math.abs(b - d) < 0.17, `${kind}: ${a.toFixed(2)} to ${b.toFixed(2)}, not ${c} to ${d}`)
    }
    for (const [x, z, w, d] of solidOf(kind) ?? []) assert.ok(!x && !z && w <= rule.foot[0] + 0.05 && d <= rule.foot[1] + 0.05, kind)
  }
  for (const [kind, parts] of Object.entries(sets)) {
    assert.ok(shapes.has(kind))
    for (const [part] of parts) assert.ok(breakables[part])
  }
  assert.ok(worth(breakables.avenue) > 100e3 && worth(breakables.avenue) < 150e3)
})
