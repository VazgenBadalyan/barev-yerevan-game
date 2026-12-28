import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { debris } from '../src/debris.js'

test('nothing is drawn until something breaks, but it is there to be prepared', () => {
  const scene = new T.Scene(),
    bits = debris(scene, 20)
  assert.equal(scene.children.length, 1)
  const [mesh] = scene.children
  assert.equal(mesh.visible, false)
  bits.tick(0.1)
  assert.equal(mesh.visible, false)
})
test('pieces fall to the ground, never through it, and are gone after a while', () => {
  const scene = new T.Scene(),
    bits = debris(scene, 40, () => 5),
    [mesh] = scene.children,
    at = new T.Vector3(),
    m = new T.Matrix4()
  bits.burst('leaf', 12, 3, 9, 4)
  bits.burst('splinter', 8, 3, 5.4, 4, { vx: 6 })
  assert.equal(bits.count, 20)
  for (let t = 0; t < 4; t += 1 / 60) {
    bits.tick(1 / 60)
    for (let k = 0; k < mesh.count; k++) {
      mesh.getMatrixAt(k, m)
      at.setFromMatrixPosition(m)
      assert.ok(at.y >= 5 && Number.isFinite(at.x + at.z), 'at ' + at.toArray())
    }
  }
  assert.ok(mesh.visible)
  for (let t = 0; t < 14; t += 1 / 30) bits.tick(1 / 30)
  assert.equal(bits.count, 0)
  assert.equal(mesh.visible, false)
})
test('there are never more than allowed', () => {
  const bits = debris(new T.Scene(), 30)
  for (let k = 0; k < 9; k++) bits.burst('paper', 14, 0, 1, 0)
  assert.equal(bits.count, 30)
})
