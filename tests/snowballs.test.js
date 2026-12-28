import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Bone, Group, Mesh, Scene, Vector3 } from 'three'
import { alone } from './alone.js'
import { capacity, focusState, rechargeTime, snowCapacity } from '../src/focus.js'

const engine = () => ({
  scene: new Scene(), std: (color, o) => new MeshBasicMaterial({ color }), flat: () => new MeshBasicMaterial(), warmUp: async () => {}, PI: Math.PI,
  V: (x = 0, y = 0, z = 0) => new Vector3(x, y, z), clamp: (v, a, b) => Math.min(b, Math.max(a, v)),
  mesh(geo, material, x, y, z, shadow, parent) { const m = new Mesh(geo, material); m.position.set(x, y, z); parent?.add(m); return m },
})

test('Winter gives six snowballs at the pace of an arm, summer the water back', () => {
  let cold = true
  const f = focusState(() => cold)
  for (const fps of [20, 30, 60, 144]) {
    cold = false
    f.update(1 / fps)
    assert.equal(f.remaining, capacity)
    cold = true
    f.shots = 0
    let time = 0
    while (f.recharge <= 0 && time < 9) (f.update(1 / fps, true), (time += 1 / fps))
    assert.equal(f.shots, snowCapacity)
    assert.ok(time > 2.1 && time < 2.7, fps + ' ' + time)
    for (let t = 0; t < rechargeTime + 0.05; t += 1 / fps) f.update(1 / fps)
    assert.equal(f.remaining, snowCapacity)
  }
  assert.equal(f.reload(), false)
})

test('The arm swings out at once, comes back slowly and is ready for the next ball', () => {
  const f = focusState(() => true)
  assert.equal(f.swing, 0)
  f.queue()
  f.update(0.001)
  const curve = Array.from({ length: 50 }, () => (f.update(0.01), f.swing))
  assert.ok(Math.max(...curve.slice(0, 10)) === 1)
  assert.ok(curve.every((v) => v >= 0 && v <= 1))
  assert.ok(curve[44] < 0.001)
})

test('A ball flies to the point that was aimed at, bursts and leaves a mark only on what stands still', async () => {
  const kit = engine(), { thrownFX, lob } = await alone('snowballs.js', { engine: kit })
  const fx = thrownFX(kit.scene), from = new Vector3(0, 1.6, 0), to = new Vector3(9, 1, 0)
  const lumps = () => kit.scene.children.find((o) => o.isInstancedMesh && o.geometry.attributes.position.count > 60)
  assert.equal(lumps(), undefined, 'nothing is made in summer')
  for (const [answer, marks] of [['still', true], [undefined, false], [false, false]]) {
    const { duration, high } = lob(from.distanceTo(to))
    assert.ok(duration > 0.4 && duration < 0.7 && high < 1.3)
    let landed = 0
    fx.snow(from, to, 0.84, duration, high, 0, () => (landed++, answer))
    fx.tick(0.02)
    assert.ok(lumps().count >= 1 && lumps().count <= 9)
    fx.tick(duration)
    assert.equal(landed, 1)
    fx.tick(0.05)
    assert.equal(lumps().count > 8, answer !== false)
    fx.tick(0.8)
    fx.tick(0.05)
    assert.equal(lumps().count > 0, marks)
    for (let i = 0; i < 100; i++) fx.tick(0.1)
    assert.equal(lumps().count, 0)
    assert.equal(lumps().visible, false)
    assert.equal(landed, 1)
  }
})

test('A snow fight never draws more than one batch of lumps', async () => {
  const kit = engine(), { snowFX } = await alone('snowballs.js', { engine: kit })
  const fx = snowFX(kit.scene)
  for (let i = 0; i < 60; i++) {
    for (let k = 0; k < 3; k++) fx.arc(new Vector3(), new Vector3(k, 1, 5), 1, 0.2, 0.2, 0, () => 'still')
    fx.tick(0.05)
  }
  const [lumps] = kit.scene.children
  assert.ok(kit.scene.children.length === 1 && lumps.count <= 560)
  fx.reset()
  assert.equal(lumps.count, 0)
})

test('The throwing hand goes from behind the ear to the front, and the water pistol comes back in summer', async () => {
  const { aimRig } = await alone('pose.js', { engine: engine() })
  const root = new Group(), bones = Array.from({ length: 10 }, () => new Bone())
  const chain = [[0, 0, 0], [0, 0.11, 0], [0, 0.2, 0], [0, 0.2, 0], [0.19, 0.17, 0], [0, -0.27, 0], [0, -0.25, 0], [-0.19, 0.17, 0], [0, -0.27, 0], [0, -0.25, 0]]
  const parent = [null, 0, 1, 2, 2, 4, 5, 2, 7, 8]
  bones.forEach((b, i) => { b.position.set(...chain[i]); (parent[i] === null ? root : bones[parent[i]]).add(b) })
  const rig = aimRig(root, bones), hand = () => { for (const b of bones) b.updateMatrix(); root.updateMatrixWorld(true); return bones[9].getWorldPosition(new Vector3()) }
  const rest = () => bones.forEach((b) => b.quaternion.identity())
  rig.toss(1, 0, 0, 0, true)
  const back = hand(), ball = rig.tip.parent
  assert.ok(back.z < 0.02 && back.y > 0.6 && back.x < -0.25, JSON.stringify(back))
  assert.ok(ball.visible && ball.getWorldPosition(new Vector3()).distanceTo(back) < 0.16)
  rest()
  rig.toss(1, 0, 1, 0, false)
  const front = hand()
  assert.ok(front.z > 0.35 && front.y < back.y, JSON.stringify(front))
  assert.equal(ball.visible, false)
  rest()
  rig.toss(1, 0.6, 1, 0, false)
  assert.ok(hand().y > front.y + 0.1, 'a throw upwards ends higher')
  rest()
  rig.pose(1, 0, 0, 0, 1)
  assert.notEqual(rig.tip.parent, ball)
  assert.equal(rig.tip.position.z, 0.392)
  assert.equal(ball.visible, false)
})
