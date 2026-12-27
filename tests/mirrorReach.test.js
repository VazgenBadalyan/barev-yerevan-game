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

test('What lies under the water level is not drawn into the water', () => {
  const { scene, camera, at } = city()
  const flat = (y, tall = 0.04) => {
    const q = new Mesh(new BoxGeometry(20, tall, 20))
    q.geometry.computeBoundingSphere()
    q.position.y = y
    scene.add(q)
    return q
  }
  const road = flat(0), rim = flat(0.2), house = at(30), hill = flat(12), lawn = flat(0.1), paving = flat(0)
  paving.frustumCulled = false
  paving.userData.top = 0.02
  scene.updateMatrixWorld()
  const within = mirrorReach(scene, () => 0), all = [road, rim, house, hill, lawn, paving]
  const shown = (level) => {
    let seen
    within(camera, () => (seen = all.map((q) => q.visible)), level)
    return seen
  }
  // The lawn's blades may reach over the edge of the water.
  assert.deepEqual(shown(0.244), [false, true, true, true, true, false])
  assert.deepEqual(all.map((q) => q.visible), [true, true, true, true, true, true])
  assert.deepEqual(shown(undefined), [true, true, true, true, true, true])
  assert.deepEqual(shown(0.071), [true, true, true, true, true, true])
  assert.deepEqual(shown(0.244), [false, true, true, true, true, false])
  // The tile is laid out again on a hill before the next look.
  road.position.y = 12
  paving.userData.top = 12
  scene.updateMatrixWorld()
  assert.deepEqual(shown(0.244), [true, true, true, true, true, true])
})
