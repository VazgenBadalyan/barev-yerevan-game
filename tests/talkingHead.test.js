import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { talkingHead } from '../src/talkingHead.js'

function fixture(n = 5) {
  const chest = new T.Group(),
    head = new T.Bone()
  chest.add(head)
  const shirt = new T.Mesh(new T.SphereGeometry(0.57, 18, 14), new T.MeshStandardMaterial())
  shirt.material.userData.studio = { value: 0 }
  const original = shirt.geometry
  const set = talkingHead(shirt, head, n, [0.751, 0.132], 5, new T.Vector4(), null)
  return { chest, head, set, shirt, original }
}
test('street, dialogue, street, and offscreen reuse the same meshes', () => {
  const { chest, head, set, shirt, original } = fixture()
  assert.equal(head.children.length, 0)
  set(false, true)
  const street = head.children[0]
  const cut = shirt.geometry
  assert.notEqual(cut, original)
  assert.ok(street.geometry.index.count < 36000)
  set(true)
  const rig = head.children[1]
  assert.ok(!street.visible && rig.visible)
  set(false, true)
  assert.equal(shirt.geometry, cut)
  assert.ok(street.visible && !rig.visible)
  set(true)
  assert.equal(head.children.length, 2)
  assert.equal(chest.children.length, 2)
  set(false)
  assert.equal(shirt.geometry, original)
  assert.equal(shirt.material.userData.studio.value, 0)
  assert.ok(!street.visible && !rig.visible && !chest.children[1].visible)
})
for (const n of [5, 0])
  test('portrait ' + n + ' shares topology, keeps independent expressions and valid vertices', () => {
    const a = fixture(n),
      b = fixture(n)
    a.set(true)
    b.set(true)
    const rig = a.head.children[0],
      other = b.head.children[0]
    assert.equal(rig.children[0].geometry, other.children[0].geometry)
    assert.notEqual(rig.children[0].material, other.children[0].material)
    assert.equal(
      rig.getObjectByName('Part and waves').geometry,
      other.getObjectByName('Part and waves').geometry,
    )
    assert.equal(rig.children[1].position.x, -rig.children[2].position.x)
    a.chest.traverse((o) => {
      if (!o.isMesh) return
      const g = o.geometry
      for (const attr of Object.values(g.attributes)) assert.ok(attr.array.every(Number.isFinite))
      assert.ok(g.index.array.every((x) => x < g.attributes.position.count))
    })
  })
