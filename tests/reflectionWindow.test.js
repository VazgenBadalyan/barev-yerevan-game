import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { reflectionWindow } from '../src/reflectionWindow.js'

const rim = [
  { x: 20, z: 4 },
  { x: 8, z: 17 },
  { x: -22, z: 5 },
  { x: -14, z: -20 },
  { x: 18, z: -14 },
]
function camera(x, y, z, focus = 0) {
  const c = new PerspectiveCamera(59, 1.74, 0.08, 1100)
  c.position.set(x, y, z)
  c.lookAt(focus, 2, 0)
  c.updateMatrixWorld()
  return c
}

test('Lake projection keeps the reflected shore, including ripples, without modifying the game camera', () => {
  const window = reflectionWindow(rim, 0)
  for (const focus of [-50, -28, 0, 35, 55]) {
    const c = camera(12, 4, 104, focus)
    const before = c.projectionMatrix.clone()
    const view = window.fit(c)
    assert.ok(view && view !== c && view.matrixWorld === c.matrixWorld && view.far === c.far)
    assert.ok(before.equals(c.projectionMatrix))
    assert.ok(window.scale.x > 1.25 && window.scale.y > 4)
    const virtual = camera(12, -4, 104, focus)
    virtual.up.set(0, -1, 0)
    virtual.lookAt(focus, -2, 0)
    virtual.updateMatrixWorld()
    for (const { x, z } of rim) {
      const normal = new Vector3(x, 0, z).project(c)
      const reflection = new Vector3(x, 0, z)
        .applyMatrix4(virtual.matrixWorldInverse)
        .applyMatrix4(view.projectionMatrix)
      assert.ok(Math.abs(normal.x) <= 1)
      assert.ok(Math.abs(reflection.x) + 0.004 * window.scale.x < 1)
      assert.ok(Math.abs(reflection.y) + 0.019 * window.scale.y < 1)
    }
  }
})
test('Water beside the camera uses the full projection and offscreen water skips the extra render', () => {
  const window = reflectionWindow(rim, 0)
  const onshore = camera(0, 2, 12)
  assert.notEqual(window.fit(camera(0, 4, 80)), null)
  assert.equal(window.fit(onshore), onshore)
  assert.deepEqual(window.scale.toArray(), [1, 1])
  assert.equal(window.fit(camera(0, 3, 120, 202)), null)
})
import { makeNetwork } from '../src/streets.js'
import data from '../public/map/kentron.json' with { type: 'json' }
import { surface } from '../src/basin.js'
import { basin } from '../src/republicPlan.js'

test('Fountain reflection fits the entire irregular basin from Buzand and stays full width when immersed', () => {
  const pool = makeNetwork(data).pool
  const window = reflectionWindow(pool, surface)
  const c = new PerspectiveCamera(60, 16 / 9, 0.07, 524)
  c.position.set(-6256, 3.53, 3578)
  c.lookAt(basin.x, surface, basin.z)
  c.updateMatrixWorld()
  const view = window.fit(c)
  assert.ok(view && view !== c && window.scale.x > 1.5 && window.scale.y > 3)
  const mirror = c.clone()
  mirror.position.y = 2 * surface - c.position.y
  mirror.up.set(0, -1, 0)
  mirror.lookAt(basin.x, surface, basin.z)
  mirror.updateMatrixWorld()
  for (const p of pool) {
    const q = new Vector3(p.x, surface, p.z)
      .applyMatrix4(mirror.matrixWorldInverse)
      .applyMatrix4(view.projectionMatrix)
    assert.ok(Math.abs(q.x) + 0.005 * window.scale.x < 1)
    assert.ok(Math.abs(q.y) + 0.019 * window.scale.y < 1)
  }
  c.position.set(basin.x, 2.18, basin.z)
  c.lookAt(basin.x, 2.18, basin.z - 20)
  c.updateMatrixWorld()
  assert.equal(window.fit(c), c)
  assert.deepEqual(window.scale.toArray(), [1, 1])
})
