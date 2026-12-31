import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { all, bring, hit, moving, take, update, world } from '../src/breaking.js'
import { bringMade, ruleOf, thingOf, storyProps } from '../src/madeThings.js'
import { carWalls } from '../src/carWalls.js'
import { makeNetwork } from '../src/streets.js'
import { recoil, stallOn } from '../src/dynamics.js'

// A bench of four boxes and its shadow in a place that is turned and moved, like the sights.
function place(x = -5000, z = 300, turn = 0.7) {
  const group = new T.Group()
  group.position.set(x, 12, z)
  group.rotation.y = turn
  const batch = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 6)
  const parts = []
  for (const [i, [u, y, v]] of [[-0.8, 0.2, 0], [0.8, 0.2, 0], [0, 0.45, 0], [0, 0.8, -0.25], [0, 0.02, 0]].entries()) {
    const matrix = new T.Matrix4().makeTranslation(3 + u, y, -2 + v)
    batch.setMatrixAt(i, matrix)
    parts.push({ mesh: batch, i, matrix, flat: i === 4, glow: false })
  }
  // Something else in the same batch that must stay.
  batch.setMatrixAt(5, new T.Matrix4().makeTranslation(9, 0, 9))
  group.add(batch)
  new T.Scene().add(group)
  return { group, batch, bench: { x: 3, z: -2, w: 1, d: 0.3, y: 0, high: 0.95, top: 0.95, kind: 'bench', parts } }
}
const spots = (batch, group) => [0, 1, 2, 3].map((i) => new T.Vector3().setFromMatrixPosition(new T.Matrix4().fromArray(batch.instanceMatrix.array, i * 16)).applyMatrix4(group.matrixWorld))
// A car comes to the thing from the side of its nose and drives on.
function run(q, speed) {
  const c = Math.cos(q.angle), s = Math.sin(q.angle), nose = { x: s, z: c }, v = { x: s * speed, z: c * speed }
  for (let k = 3; k > 0; k -= 0.1) if (hit(q.x - nose.x * k, q.z - nose.z * k, 0.93, q.y, 0, nose, v, 1680)) return true
  return false
}

test('a bench of a place that is turned and moved stands where it is seen, and flies in one piece', () => {
  world.ground = () => 12
  const { group, batch, bench } = place(),
    home = batch.instanceMatrix.array.slice(),
    q = thingOf(bench)
  const middle = group.localToWorld(new T.Vector3(3, 0, -2))
  assert.ok(middle.distanceTo(new T.Vector3(q.x, q.y, q.z)) < 1e-6)
  assert.ok(Math.abs(q.angle - 0.7) < 1e-9)
  bring('bench', [q])
  const before = spots(batch, group)
  assert.equal(run(q, 3), false, 'a gentle touch leaves it')
  assert.equal(run(q, 9), true)
  for (let t = 0; t < 8 && moving.length; t += 1 / 60) update(1 / 60, { x: q.x, z: q.z }, [], () => false)
  const after = spots(batch, group)
  assert.ok(after[2].distanceTo(before[2]) > 1, 'it has moved')
  for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) assert.ok(Math.abs(after[i].distanceTo(after[j]) - before[i].distanceTo(before[j])) < 1e-3)
  assert.ok(after.every((p) => p.y > 11.9), 'nothing is below the ground')
  assert.equal(batch.instanceMatrix.array[4 * 16], 0, 'its shadow is gone')
  assert.deepEqual([...batch.instanceMatrix.array.slice(80)], [...home.slice(80)], 'the neighbour stands')
  take('bench')
  assert.deepEqual([...batch.instanceMatrix.array], [...home], 'and it stands again as before')
})

test('what is a part of a large mesh moves without the rest of it', () => {
  world.ground = () => 3
  const corners = new T.BoxGeometry(1.9, 0.9, 0.5).translate(0, 0.45, 0).toNonIndexed(),
    n = corners.attributes.position.count,
    skin = new T.BufferGeometry()
  const twice = (list) => Float32Array.from([...list, ...list])
  skin.setAttribute('position', new T.BufferAttribute(twice(corners.attributes.position.array), 3))
  const turned = new Int8Array(n * 8)
  for (let i = 0; i < n * 2; i++) for (let k = 0; k < 3; k++) turned[i * 4 + k] = corners.attributes.normal.array[(i % n) * 3 + k] * 127
  skin.setAttribute('normal', new T.BufferAttribute(turned, 4, true))
  const home = skin.attributes.position.array.slice(),
    q = { kind: 'bench', rule: ruleOf('bench', 0.95, 0.9, 0.25), x: -5000, y: 3, z: 40, angle: 0, frame: new T.Matrix4().makeTranslation(-5000, 3, 40).elements, parts: [{ skin, from: n, count: n }] }
  bring('yard', [q])
  assert.equal(run(q, 9), true)
  for (let t = 0; t < 8 && moving.length; t += 1 / 60) update(1 / 60, { x: q.x, z: q.z }, [], () => false)
  const now = skin.attributes.position.array
  assert.deepEqual([...now.slice(0, n * 3)], [...home.slice(0, n * 3)])
  assert.ok(Math.hypot(now[n * 3] - home[n * 3], now[n * 3 + 2] - home[n * 3 + 2]) > 0.5)
  for (let i = n; i < 2 * n; i++) {
    const [x, y, z] = [0, 1, 2].map((k) => skin.attributes.normal.array[i * 4 + k])
    assert.ok(Math.abs(Math.hypot(x, y, z) - 127) < 3, 'light falls on it as on a turned thing')
  }
  assert.ok(skin.boundingSphere.radius > 20, 'it is still drawn where it lies')
  take('yard')
  assert.deepEqual([...skin.attributes.position.array], [...home])
})

test('the walls of a thing go with it, and those beside it stay', () => {
  const { bench } = place(),
    net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))),
    walls = carWalls({ boxes: [[], [], [], [], [], [], []], posts: [[], [], [], []] })
  const q = thingOf(bench)
  net.registerSite({ world: (u, v) => ({ x: q.x + u, z: q.z + v }) }, [{ x: 0, z: 0, w: 0.2, d: 0.2, y: 0, top: 13 }, { x: 0, z: 1.6, w: 1, d: 0.2, y: 0, top: 13 }])
  walls.bring('here', [0, 1.6].map((far) => ({ x: q.x, z: q.z + far, w: 0.2, d: 0.2, c: 1, s: 0, low: 12, top: 13 })))
  net.claim(q, 1.1, 0.4)
  walls.claim(q, 1.3, 0.6)
  const stops = (z, r = 0.3) => [!!net.contact(q.x, q.z + z, r, 12, true), !!walls(q.x, q.z + z, r, 12)]
  assert.deepEqual(stops(0), [true, true])
  q.down = { body: {} }
  assert.deepEqual(stops(0), [false, false])
  assert.deepEqual(stops(1.6), [true, true])
  assert.ok(net.contact(q.x, q.z, 0.3, 12), 'whoever plans the city still sees it')
})

test('story places keep their own way, and nothing is handed over twice', () => {
  const near = place(20, 40), far = place()
  const list = [far.bench]
  const placeInAvan = place(20, 40)
  const result = storyProps(list, () => {
    list.push(near.bench)
    return near.group
  })
  assert.equal(result, near.group)
  list.push(placeInAvan.bench)
  assert.equal(bringMade(list, { bring, claim: () => {} }), 2)
  assert.equal(list.length, 0)
  assert.equal(all().length, 2)
  assert.equal(placeInAvan.bench.of, all()[1].q)
  assert.equal(near.bench.of, undefined)
  assert.equal(far.bench.of, all()[0].q)
  take('place 1')
})

test('a trunk throws the car back a little, more when it was faster, and the engine stalls', () => {
  assert.ok(!recoil(1.5))
  assert.ok(recoil(5) > 0 && recoil(5) < recoil(8))
  assert.ok(recoil(60) <= 0.13)
  const slow = {}, fast = {}
  stallOn(slow, 2)
  stallOn(fast, 15)
  assert.ok(!slow.stall && fast.stall > 0.2 && fast.stall <= 0.55)
})

test('a street that is drawn anew brings its things again, and their walls follow the new ones', () => {
  const walls = carWalls({ boxes: [[], [], [], [], [], [], []], posts: [[], [], [], []] }),
    seat = () => ({ kind: 'bench', x: -5200, y: 0, z: 320, angle: 0 })
  walls.bring('here', [{ x: -5200, z: 320, w: 0.4, d: 0.2, c: 1, s: 0, low: 0, top: 1 }])
  const old = seat(), now = seat()
  walls.claim(old, 1, 1)
  walls.claim(now, 1, 1)
  now.down = { body: {} }
  assert.ok(!walls(-5200, 320, 0.3, 0))
  // But nobody takes the wall of a neighbour.
  walls.claim({ ...seat(), x: -5200.5 }, 2, 1)
  assert.ok(!walls(-5200, 320, 0.3, 0))
})

test('what a car pushes far away is still drawn there', () => {
  world.ground = () => 12
  const { batch, bench } = place(-5000, 900, 0),
    q = thingOf(bench)
  bring('bench', [q])
  assert.equal(run(q, 9), true)
  update(1 / 60, { x: q.x, z: q.z }, [], () => false)
  const { center, radius } = batch.boundingSphere
  for (const far of [30, 60]) {
    q.down.body.x = q.x + far
    if (!moving.length) moving.push(all().find((e) => e.q === q))
    update(1 / 60, { x: q.x, z: q.z }, [], () => false)
    assert.ok(batch.boundingSphere.radius > far, 'the sphere reaches to it')
  }
  assert.ok(batch.boundingSphere.radius < 60 + radius + 30 && batch.boundingSphere.center.equals(center))
  // Something was added to the batch, so it is measured anew.
  batch.boundingSphere = null
  update(1 / 60, { x: q.x, z: q.z }, [], () => false)
  if (batch.boundingSphere) assert.ok(batch.boundingSphere.radius > 60)
  take('bench')
})
