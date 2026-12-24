import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { BoxGeometry, Group, Mesh, PerspectiveCamera, Scene } from 'three'
import { mirrorReach } from '../src/mirrorReach.js'

function city() {
  const scene = new Scene(),
    camera = new PerspectiveCamera(50, 1, 0.1, 524)
  const at = (x, parent = scene) => {
    const q = new Mesh(new BoxGeometry(2, 2, 2))
    q.geometry.computeBoundingSphere()
    q.position.x = x
    parent.add(q)
    return q
  }
  return { scene, camera, at }
}

test('Reflections leave out what is too far away to see, and only while they are drawn', () => {
  const { scene, camera, at } = city()
  const near = at(100), edge = at(560), far = at(7000), row = new Group(), inside = at(7200, row), off = at(7100), always = at(7300)
  scene.add(row)
  off.visible = false
  always.frustumCulled = false
  scene.updateMatrixWorld()
  let drawn = 0
  mirrorReach(scene, () => 0)(camera, () => {
    drawn++
    assert.deepEqual([near, edge, far, inside, off, always].map((q) => q.visible), [true, true, false, false, false, true])
  })
  assert.equal(drawn, 1)
  assert.deepEqual([near, edge, far, inside, off, always].map((q) => q.visible), [true, true, true, true, false, true])
})

test('Travelling or a longer view brings the far part back into the water', () => {
  const { scene, camera, at } = city(), far = at(1200)
  scene.updateMatrixWorld()
  const within = mirrorReach(scene, () => 0)
  const shown = () => {
    let seen
    within(camera, () => (seen = far.visible))
    return seen
  }
  assert.equal(shown(), false)
  camera.far = 1700
  assert.equal(shown(), true)
  camera.far = 524
  assert.equal(shown(), false)
  camera.position.x = 900
  assert.equal(shown(), true)
})

test('A reflection that fails leaves the city as it was', () => {
  const { scene, camera, at } = city(), far = at(7000)
  scene.updateMatrixWorld()
  assert.throws(() => mirrorReach(scene)(camera, () => { throw Error('lost') }), /lost/)
  assert.equal(far.visible, true)
})

test('Somebody who suddenly stands nearby is in the water at once', () => {
  const { scene, camera, at } = city(), walker = at(2000), far = at(7000)
  scene.updateMatrixWorld()
  const within = mirrorReach(scene, () => 0)
  const shown = () => {
    let seen
    within(camera, () => (seen = [walker.visible, far.visible]))
    return seen
  }
  assert.deepEqual(shown(), [false, false])
  walker.position.x = 10
  scene.updateMatrixWorld()
  assert.deepEqual(shown(), [true, false])
})
