import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { StillPlaces, around, turns } from '../src/stillPlaces.js'

const block = (x, z) => {
  const house = new T.Group()
  house.position.set(x, 0, z)
  for (let i = 0; i < 6; i++) {
    const wall = new T.Mesh(new T.BoxGeometry(4, 8, 1))
    wall.position.set(i * 4, 4, 0)
    house.add(wall)
  }
  return house
}
const at = (o) => o.matrixWorld.elements.slice(12, 15)
function city() {
  const scene = new T.Scene(), eye = new T.Vector3(), still = new StillPlaces(eye)
  const far = block(300, 0), close = block(10, 0)
  scene.add(far, close)
  const picture = (n = 1) => {
    while (n--) still.place(scene.children)
  }
  return { scene, eye, still, far, close, picture }
}
const renderer = () => {
  const seen = []
  return { seen, shadowMap: { render: () => seen.push('shadows') } }
}
const looking = (x, z) => {
  const camera = new T.PerspectiveCamera(60, 1.5, 0.1, 1000)
  camera.lookAt(x, 0, z)
  camera.updateMatrixWorld()
  return camera
}

test('around the player every part is followed in the same picture', () => {
  const { close, picture } = city()
  picture(3)
  for (let i = 1; i < 40; i++) {
    close.children[2].position.y = i
    picture()
    assert.equal(at(close.children[2])[1], i)
  }
})
test('a far house that starts to move is followed at once, and its door after a moment', () => {
  const { far, picture } = city()
  picture(3)
  far.position.x = 310
  picture()
  assert.equal(at(far)[0], 310)
  const two = city()
  two.picture(3)
  const door = two.far.children[1]
  let late = 0
  for (let i = 1; i < 100; i++) {
    door.position.y = i
    two.picture()
    if (at(door)[1] !== i) late = i
  }
  assert.ok(late > 0 && late <= 3 * turns, `last late picture ${late}`)
})
test('whatever is added or comes back stands in its place in the next picture', () => {
  const { scene, far, picture } = city()
  picture(3)
  const sign = new T.Object3D()
  sign.position.y = 5
  far.children[0].add(sign)
  picture()
  assert.deepEqual(at(sign), [300, 9, 0])
  far.visible = false
  picture(2)
  far.children[3].position.y = 20
  far.visible = true
  picture()
  assert.equal(at(far.children[3])[1], 20)
  const other = block(0, 400)
  scene.add(other)
  picture()
  assert.deepEqual(at(other.children[0]), [0, 4, 400])
})
test('a far house behind the camera is left out, and its shadow is not', () => {
  const { far, close, still, picture } = city(), r = renderer()
  picture(3)
  still.hide(r, looking(-1, 0))
  assert.equal(far.visible, false)
  assert.equal(close.visible, true, 'the library decides about everything around the player')
  r.shadowMap.render([])
  assert.deepEqual(r.seen, ['shadows'])
  assert.equal(far.visible, true)
  still.hide(r, looking(1, 0))
  assert.equal(far.visible, true)
  // Somebody else hid it, so it stays hidden.
  far.visible = false
  still.hide(r, looking(-1, 0))
  r.shadowMap.render([])
  assert.equal(far.visible, false)
})
test('no part that the library would draw is ever left out', () => {
  const scene = new T.Scene(), eye = new T.Vector3(3, 1.7, -4), still = new StillPlaces(eye), r = renderer()
  for (let i = 0; i < 400; i++) {
    const house = block(Math.sin(i * 2.399) * i * 1.3, Math.cos(i * 2.399) * i * 1.3)
    house.rotation.y = i
    house.scale.setScalar(0.5 + (i % 7) / 3)
    scene.add(house)
  }
  for (let i = 0; i < 2; i++) still.place(scene.children)
  const view = new T.Frustum(), m = new T.Matrix4()
  let left = 0
  for (let turn = 0; turn < 72; turn++) {
    const camera = new T.PerspectiveCamera(54, 0.5 + (turn % 5) / 3, 0.065, 1700)
    camera.position.copy(eye)
    camera.rotation.set(((turn % 9) - 4) / 5, turn / 11, 0, 'YXZ')
    camera.updateMatrixWorld()
    view.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    still.hide(r, camera)
    for (const house of scene.children) {
      if (house.visible) continue
      left++
      for (const wall of house.children) assert.equal(view.intersectsObject(wall), false)
    }
    still.show()
  }
  assert.ok(left > 72 * 150)
  assert.ok(around > 40)
})
test('lamps, people and things that are always drawn are never left out', () => {
  const { scene, far, still, picture } = city(), r = renderer()
  const lamp = block(300, 40), always = block(300, 80), birds = block(300, 120)
  lamp.add(new T.PointLight())
  always.children[0].frustumCulled = false
  const flock = new T.InstancedMesh(new T.BoxGeometry(), undefined, 3)
  flock.instanceMatrix.setUsage(T.DynamicDrawUsage)
  birds.add(flock)
  scene.add(lamp, always, birds)
  picture(3)
  still.hide(r, looking(-1, 0))
  assert.deepEqual([far, lamp, always, birds].map((o) => o.visible), [false, true, true, true])
})

test('a shadow map also leaves out whole houses, each map by its own view', () => {
  const { scene, far, close, still, picture } = city()
  const behind = block(-300, 0), light = new T.DirectionalLight(), wide = new T.DirectionalLight(), lamp = new T.PointLight()
  scene.add(behind)
  picture(3)
  const view = (x) => new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(looking(x, 0).projectionMatrix, looking(x, 0).matrixWorldInverse))
  light.shadow.getFrustum = () => view(1)
  wide.shadow.getFrustum = () => view(-1)
  const seen = [], shown = () => seen.push([far, close, behind].map((o) => o.visible))
  const shadowMap = {
    render(lights) {
      for (const { shadow } of lights) {
        if (!shadow.isPointLightShadow) shadow.getFrustum()
        shown()
      }
    },
  }
  for (let i = 0; i < 2; i++) {
    seen.length = 0
    still.hide({ shadowMap }, looking(1, 0))
    assert.equal(behind.visible, false)
    shadowMap.render([lamp, light, wide])
    assert.deepEqual(seen, [[true, true, true], [true, true, false], [false, true, true]])
    assert.deepEqual([far, close, behind].map((o) => o.visible), [true, true, true])
  }
  light.shadow.getFrustum()
  assert.equal(behind.visible, true, 'only while a map is drawn')
})
