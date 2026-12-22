import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { hands, jacketSleeves } from '../src/playerArms.js'
import { varsity } from '../src/varsity.js'
import { portraitDetail } from '../src/portraitDetail.js'

function check(g) {
  const count = g.attributes.position.count
  for (const a of [...Object.values(g.attributes), ...Object.values(g.morphAttributes).flat()]) {
    assert.equal(a.count, count)
    assert.ok(a.array.every(Number.isFinite))
  }
  assert.ok(g.index.array.every((i) => i >= 0 && i < count))
  const w = g.attributes.skinWeight
  if (w)
    for (let i = 0; i < count; i++)
      assert.ok(Math.abs(w.getX(i) + w.getY(i) + w.getZ(i) + w.getW(i) - 1) < 0.00001)
}
const bones = Array.from({ length: 18 }, () => new T.Bone())
test('A wave opens only the right palm, and grasping the water sprayer overrides it', () => {
  const pose = hands(bones)
  const right = bones[9].getObjectByName('Right hand'),
    left = bones[6].getObjectByName('Left hand')
  assert.equal(right.geometry, left.geometry)
  check(right.geometry)
  pose(1, 0)
  assert.deepEqual(right.morphTargetInfluences, [1, 0])
  assert.deepEqual(left.morphTargetInfluences, [0, 0])
  pose(1, 1)
  for (const hand of [right, left]) assert.deepEqual(hand.morphTargetInfluences, [0, 1])
  pose(0.6, 0.5)
  assert.deepEqual(right.morphTargetInfluences, [0.3, 0.5])
})
test('The jacket follows both elbows throughout the bend', () => {
  const root = new T.Group(),
    body = new T.SkinnedMesh(new T.BufferGeometry(), new T.MeshStandardMaterial())
  for (const i of [4, 7]) {
    const s = i === 4 ? 1 : -1
    bones[i].position.set(s * 0.205, 0.157, -0.002)
    bones[i + 1].position.set(s * 0.057, -0.286, -0.02)
    bones[i + 2].position.set(s * 0.023, -0.253, 0.041)
  }
  body.bind(new T.Skeleton(bones))
  const move = jacketSleeves(root, body, bones)
  check(root.getObjectByName('Varsity sleeves').geometry)
  check(varsity(root, body, new T.Texture()).geometry)
  for (const a of [0, -0.1, -1.2, -2.24, 0]) {
    bones[5].rotation.x = a
    bones[8].rotation.x = -a
    move()
    assert.ok(Math.abs(bones[16].rotation.x - a / 2) < 1e-6)
    assert.ok(Math.abs(bones[17].rotation.x + a / 2) < 1e-6)
  }
})
test('Detailed heads are shared only on demand and switching back restores the scan', () => {
  const g = new T.SphereGeometry(0.087, 36, 32).translate(0, 0.76, 0.05)
  const head = new T.Group(),
    a = new T.Mesh(g),
    b = new T.Mesh(g)
  const show = (body) => portraitDetail(body, head, 3, [0.765, 0.143], [0.035, 0.092])
  const first = show(a),
    second = show(b)
  first(true)
  check(a.geometry)
  assert.ok(a.geometry.index.count > g.index.count)
  assert.equal(b.geometry, g)
  second(true)
  assert.equal(b.geometry, a.geometry)
  first(false)
  assert.equal(a.geometry, g)
  assert.notEqual(b.geometry, g)
  second(false)
  assert.equal(b.geometry, g)
})
