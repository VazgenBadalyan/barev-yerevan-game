import test from 'node:test'
import assert from 'node:assert/strict'
import { bring, hit, moving, poseOf, take, update, world } from '../src/breaking.js'
import { hideCard, speedFor, treeRule, treeThings } from '../src/fallenTrees.js'
import { kinds, species } from '../src/treeShapes.js'
import { trunk } from '../src/posts.js'

const looks = ([x, z]) => ({ x, y: 0, z, turn: 0.4 })
const nose = { x: 0, z: 1 }
const drive = (kmh, tree) => {
  const list = [tree],
    cards = { instanceMatrix: { array: new Float32Array(16).fill(0).map((v, i) => (i ? 0 : 5)), addUpdateRange() {} } }
  treeThings(list, looks, cards)
  if (!tree.thing) return { fell: false }
  bring(1, [tree.thing])
  const lost = hit(tree[0], tree[1] - 0.95, 0.93, 0, 1.32, nose, { x: 0, z: kmh / 3.6 }, 1680)
  return { fell: !!tree.thing.down, lost, thing: tree.thing, cards }
}

test('the thicker the trunk, the faster the car must be', () => {
  assert.equal(speedFor(20), 30)
  assert.equal(speedFor(30), 45)
  assert.equal(speedFor(40), 80)
  assert.equal(speedFor(71), Infinity)
  for (let cm = 5; cm < 70; cm++) assert.ok(speedFor(cm + 1) > speedFor(cm))
})

test('an apricot tree never breaks, however fast the car is', () => {
  for (let h = 2; h < 9; h += 0.5) {
    assert.equal(treeRule(kinds.fruit, h).from, Infinity)
    assert.equal(drive(250, [0, 0, h, kinds.fruit]).fell, false)
  }
})

test('a young tree falls at 40, a thick plane tree stands at 200', () => {
  assert.ok(drive(40, [0, 0, 5, kinds.young]).fell)
  assert.ok(!drive(25, [0, 0, 5, kinds.young]).fell)
  assert.ok(!drive(200, [0, 0, 20, kinds.oldPlane]).fell)
  const cm = trunk(kinds.elm, 7) * 200
  assert.ok(cm > 20 && cm < 30)
  assert.ok(!drive(speedFor(Math.round(cm)) - 3, [0, 0, 7, kinds.elm]).fell)
  assert.ok(drive(speedFor(Math.round(cm)) + 3, [0, 0, 7, kinds.elm]).fell)
  take(1)
})

test('a tree that no car can fell trembles, lets nothing go and stands as before', () => {
  let shook = 0
  world.shook = (e, speed) => (shook = speed)
  const { fell, thing } = drive(70, [0, 0, 20, kinds.oldPlane])
  world.shook = () => {}
  assert.ok(!fell && shook > 19)
  const lean = () => { const m = poseOf(thing, []); return Math.hypot(m[4], m[6]) }
  let most = 0
  for (let t = 0; t < 1.5; t += 1 / 60) {
    update(1 / 60, { x: 0, z: 0 }, [], () => false)
    most = Math.max(most, lean())
  }
  assert.ok(most > 0.005 && most < 0.03, 'a little: ' + most)
  for (let t = 0; t < 1; t += 1 / 60) update(1 / 60, { x: 0, z: 0 }, [], () => false)
  assert.ok(lean() < 1e-6, 'straight again')
  take(1)
})

test('it falls the way the car drives, stays at its stump and comes to rest', () => {
  let landed = 0
  world.landed = () => landed++
  const { thing } = drive(90, [3, 4, 7, kinds.elm])
  for (let k = 0; k < 600 && moving.length; k++) update(1 / 60, { x: 0, z: 0 }, [], () => false)
  world.landed = () => {}
  assert.equal(moving.length, 0)
  assert.equal(landed, 1)
  const b = thing.down.body
  assert.ok(b.z > 4.5 + 0.5, 'its middle is ahead')
  assert.ok(Math.hypot(b.x - 3, b.z - 4) < 7 * 0.45 + 2.2, 'it did not fly away')
  assert.ok(1 - 2 * (b.qx ** 2 + b.qz ** 2) < 0.45, 'it lies')
  take(1)
})

test('a fallen tree has no picture far away until it stands again', () => {
  const { thing, cards } = drive(90, [0, 0, 7, kinds.elm])
  const data = cards.instanceMatrix.array
  hideCard(thing)
  assert.equal(data[0], 0)
  hideCard(thing)
  assert.equal(data[0], 0)
  take(1)
  hideCard(thing)
  assert.equal(data[0], 5)
  assert.equal(data[7], 0)
})

test('trees of one size share their rule', () => {
  const seen = new Set()
  for (let k = 0; k < 40000; k++) seen.add(treeRule(Math.floor(Math.random() * 13), 3 + Math.random() * 14))
  assert.ok(seen.size < 850, seen.size + '')
  assert.ok(Object.keys(species).length)
})

test('a car that comes down a bank breaks the trunk wherever the trunk would stop it', async () => {
  const { bring, hit, take } = await import('../src/breaking.js')
  const { clear, plant, postAt } = await import('../src/posts.js')
  const rule = treeRule(1, 5),
    tree = () => ({ kind: 'tree', rule, x: -5000, y: 0, z: 700, angle: 0 })
  assert.ok(rule.from < 100)
  for (const y of [-1.5, 0, 1.2, 1.9, 2.9, 3, 3.2]) {
    const q = tree()
    bring('bank', [q])
    plant('bank', [[q.x, q.z, rule.size[0], q.y, q]])
    const stops = !!postAt(q.x, q.z - 0.9, 0.93, y, true)
    hit(q.x, q.z - 0.9, 0.93, y, 0, { x: 0, z: 1 }, { x: 0, z: 40 }, 1680)
    if (stops) assert.ok(q.down, 'at ' + y + ' m it stops a car and cannot break')
    clear('bank')
    take('bank')
  }
})

test('the green heart of a clipped tree falls with it, and is back when it stands again', async () => {
  const { InstancedMesh, SphereGeometry, Matrix4 } = await import('three')
  const list = [[0, 0, 4.2, kinds.maple]]
  treeThings(list, looks, null)
  const { thing } = list[0], batch = new InstancedMesh(new SphereGeometry(1), undefined, 1)
  batch.setMatrixAt(0, new Matrix4().setPosition(0, 0, 0))
  Object.assign(thing, { parts: [{ batch, from: 0, count: 1 }], frame: new Matrix4().elements })
  const before = [...batch.instanceMatrix.array]
  const top = () => { const m = new Matrix4(); batch.getMatrixAt(0, m); return m.elements }
  bring(1, [thing])
  hit(0, -0.95, 0.93, 0, 1.32, nose, { x: 0, z: 25 }, 1680)
  for (let k = 0; k < 600 && moving.length; k++) update(1 / 60, { x: 0, z: 0 }, [], () => false)
  assert.ok(thing.down)
  const m = top(), pose = poseOf(thing, [])
  // Both lie: up is no longer up, and the middle of the crown is where the tree has it.
  assert.ok(m[5] < 0.6)
  for (const k of [0, 1, 2]) assert.ok(Math.abs(m[4 + k] * 2.7 + m[12 + k] - pose[4 + k] * 2.7 - pose[12 + k]) < 1e-3)
  take(1)
  assert.deepEqual([...batch.instanceMatrix.array], before)
})
