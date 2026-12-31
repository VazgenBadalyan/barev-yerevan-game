import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { OutOfSight, big, close, jump, patience, rest, widening, worthAsking } from '../src/outOfSight.js'

// A graphics chip that answers `late` pictures after it was asked.
function chip(late = 1) {
  let now = 0
  const gl = {
    shows: () => false, lost: false, silent: false, asked: 0, open: null, made: 0,
    ANY_SAMPLES_PASSED_CONSERVATIVE: 1, QUERY_RESULT_AVAILABLE: 2, QUERY_RESULT: 3,
    isContextLost: () => gl.lost,
    createQuery: () => ({ id: gl.made++ }),
    deleteQuery() {},
    beginQuery(_kind, q) { assert.equal(gl.open, null); gl.open = q; gl.asked++ },
    endQuery() { gl.open.at = now; gl.open.answer = gl.shows(gl.box); gl.open = null },
    getQueryParameter: (q, what) => (what === 2 ? !gl.silent && now - q.at >= late : q.answer),
    next: () => now++,
  }
  return gl
}
function street(late) {
  const gl = chip(late), scene = new T.Scene(), camera = new T.PerspectiveCamera(), canvas = new EventTarget()
  const unseen = new OutOfSight(scene, camera), renderer = { getContext: () => gl, domElement: canvas }
  const person = (x) => {
    const body = new T.Mesh(new T.BufferGeometry())
    body.isSkinnedMesh = true
    body.boundingSphere = new T.Sphere(new T.Vector3(), 1.66)
    body.position.x = x
    body.updateMatrixWorld()
    scene.add(body)
    unseen.watch(body)
    return body
  }
  // Draws like the library: people first, then the boxes.
  const picture = ({ view = camera, target = null, inside = () => true } = {}) => {
    const left = [], drawn = []
    gl.next()
    unseen.begin(renderer, view, target, (body) => { body.visible = false; left.push(body) })
    const boxes = unseen.boxes.visible ? unseen.boxes.children.filter((q) => q.visible) : []
    for (const body of scene.children) if (body.isMesh && body.visible && inside(body)) {
      body.onBeforeRender(renderer, scene, view)
      drawn.push(body)
    }
    for (const box of boxes) if (inside(box.it.mesh)) { gl.box = box; box.onBeforeRender(); box.onAfterRender() }
    for (const body of left) body.visible = true
    unseen.end()
    return drawn
  }
  return { gl, scene, camera, canvas, unseen, person, picture }
}

test('whoever stands behind a building is left out, and is back when the box shows', () => {
  const { gl, person, picture } = street(), a = person(60), b = person(70)
  gl.shows = (box) => box.it.mesh === b
  for (let i = 0; i < rest + 3; i++) picture()
  assert.deepEqual(picture(), [b])
  gl.shows = () => true
  picture()
  assert.deepEqual(picture(), [a, b])
})

test('whoever is in sight is asked about only now and then', () => {
  const { gl, person, picture } = street()
  person(60)
  gl.shows = () => true
  for (let i = 0; i < 10 * rest; i++) assert.equal(picture().length, 1)
  assert.ok(gl.asked >= 8 && gl.asked <= 10, String(gl.asked))
})

test('people close by are always drawn', () => {
  const { gl, person, picture } = street(), a = person(close - 1)
  for (let i = 0; i < 3 * rest; i++) assert.deepEqual(picture(), [a])
  assert.equal(gl.asked, 0)
})

test('the box is wider than the thing, the more so the faster one goes', () => {
  const { camera, person, picture, unseen } = street()
  person(100)
  const reach = () => unseen.boxes.children[0].matrixWorld.elements[0]
  for (let i = 0; i < rest + 3; i++) picture()
  const standing = reach()
  assert.ok(standing > 1.66 + 0.5 + 1.5 && standing < 5, String(standing))
  for (let i = 0; i < 4; i++) {
    camera.position.z += 0.1
    camera.updateMatrixWorld()
    picture()
  }
  assert.ok(reach() > standing + 4, String(reach()))
  assert.equal(widening(10), 0.2)
})

test('after a jump everything is drawn', () => {
  const { camera, person, picture } = street(), a = person(60)
  for (let i = 0; i < rest + 3; i++) picture()
  assert.deepEqual(picture(), [])
  camera.position.z += jump + 1
  camera.updateMatrixWorld()
  assert.deepEqual(picture(), [a])
  assert.deepEqual(picture(), [a])
})

test('a house gets the box of its own shape, wherever it is turned', () => {
  const { gl, scene, camera, unseen, picture } = street()
  const house = new T.Mesh(new T.BoxGeometry(30, 20, 10))
  house.position.set(0, 10, -80)
  house.rotation.y = 0.7
  house.scale.setScalar(2)
  house.updateMatrixWorld()
  scene.add(house)
  unseen.watch(house)
  for (let i = 0; i < rest + 3; i++) picture()
  assert.deepEqual(picture(), [])
  const box = unseen.boxes.children[0], corner = new T.Vector3()
  const own = new T.Box3().setFromBufferAttribute(house.geometry.attributes.position)
  const inside = new T.Matrix4().copy(box.matrixWorld).invert()
  for (const x of [own.min.x, own.max.x]) for (const y of [own.min.y, own.max.y]) for (const z of [own.min.z, own.max.z]) {
    corner.set(x, y, z).applyMatrix4(house.matrixWorld).applyMatrix4(inside)
    for (const v of corner.toArray()) assert.ok(Math.abs(v) < 0.99 && Math.abs(v) > 0.7, String(v))
  }
  // Right at its wall it is always there, however far its middle is.
  gl.asked = 0
  camera.position.copy(house.localToWorld(new T.Vector3(0, 0, 5 + (close - 1) / 2)))
  camera.updateMatrixWorld()
  for (let i = 0; i < 3 * rest; i++) assert.deepEqual(picture(), [house])
  assert.equal(gl.asked, 0)
})

test('only solid things with many triangles are worth a question', () => {
  const many = () => new T.PlaneGeometry(1, 1, big, 1), mesh = (g, m = {}) => new T.Mesh(g, new T.MeshStandardMaterial(m))
  assert.equal(worthAsking(mesh(many())), true)
  assert.equal(worthAsking(mesh(new T.BoxGeometry())), false)
  assert.equal(worthAsking(mesh(many(), { transparent: true })), false)
  const forest = (count) => new T.InstancedMesh(new T.BoxGeometry(), new T.MeshStandardMaterial(), count)
  assert.equal(worthAsking(forest(200)), true)
  assert.equal(worthAsking(forest(10)), false)
  const moving = forest(200)
  moving.instanceMatrix.setUsage(T.DynamicDrawUsage)
  assert.equal(worthAsking(moving), false)
  const always = mesh(many())
  always.frustumCulled = false
  assert.equal(worthAsking(always), false)
  const busy = mesh(many())
  busy.onBeforeRender = () => {}
  assert.equal(worthAsking(busy), false)
})

test('mirrors and portraits show everybody', () => {
  const { camera, person, picture } = street(), a = person(60)
  for (let i = 0; i < rest + 3; i++) picture()
  assert.deepEqual(picture(), [])
  assert.deepEqual(picture({ view: new T.PerspectiveCamera() }), [a])
  assert.deepEqual(picture({ target: {} }), [a])
  assert.deepEqual(picture({ view: camera }), [])
})

test('whoever left the picture is drawn at first when they come back', () => {
  const { person, picture } = street(), a = person(60)
  for (let i = 0; i < rest + 3; i++) picture()
  assert.deepEqual(picture(), [])
  for (let i = 0; i < 3; i++) picture({ inside: () => false })
  assert.deepEqual(picture(), [a])
})

test('without an answer everybody is drawn', () => {
  const { gl, person, picture } = street(), a = person(60)
  for (let i = 0; i < rest + 3; i++) picture()
  assert.deepEqual(picture(), [])
  gl.silent = true
  for (let i = 0; i <= patience + 1; i++) picture()
  for (let i = 0; i < 5; i++) assert.deepEqual(picture(), [a])
})

test('a chip that lost the picture is asked with new questions', () => {
  const { gl, canvas, person, picture } = street(), a = person(60)
  for (let i = 0; i < rest + 3; i++) picture()
  gl.lost = true
  assert.deepEqual(picture(), [a])
  gl.lost = false
  canvas.dispatchEvent(new Event('webglcontextrestored'))
  const { made } = gl
  assert.deepEqual(picture(), [a])
  for (let i = 0; i < rest + 3; i++) picture()
  assert.deepEqual(picture(), [])
  assert.ok(gl.made > made)
})

test('somebody who picks their own detail before each picture still does', () => {
  const { scene, camera, unseen } = street()
  let picked = 0
  class Figure extends T.Mesh {
    onBeforeRender(_renderer, _scene, view) { assert.equal(this, one); assert.equal(view, camera); picked++ }
  }
  const one = new Figure()
  unseen.watch(one)
  one.onBeforeRender(null, scene, camera)
  assert.equal(picked, 1)
})

test('nothing is asked before the program of the boxes is ready, or a house in sight would vanish', () => {
  const { gl, person, picture, unseen } = street(), a = person(60)
  const look = {}, program = { ready: false, isReady() { return this.ready } }, programs = []
  const plain = unseen.begin.bind(unseen)
  unseen.begin = (renderer, ...rest) => plain(Object.assign(renderer, {
    info: { programs }, properties: { get: () => look },
    compile() { programs.push(program); look.currentProgram = program },
  }), ...rest)
  gl.shows = () => true
  for (let i = 0; i < 3 * rest; i++) assert.deepEqual(picture(), [a])
  assert.equal(gl.asked, 0)
  assert.equal(programs.length, 1, 'it is asked for once')
  program.ready = true
  for (let i = 0; i < 3 * rest; i++) picture()
  assert.ok(gl.asked > 0)
})

test('Offscreen passes with the city camera never retain streets that are streamed out', () => {
  const { scene, person, unseen, picture } = street()
  const target = {}
  for (let i = 0; i < 32; i++) {
    const tile = person(45 + i)
    assert.deepEqual(picture({ target }), [tile])
    scene.remove(tile)
  }
  assert.equal(unseen.things.size, 0)
  const next = person(55)
  assert.deepEqual(picture(), [next])
  assert.ok(unseen.things.has(next))
})

test('Query boxes release their mesh when the picture ends', () => {
  const { person, picture, unseen } = street()
  person(60)
  for (let i = 0; i < rest + 4; i++) picture()
  assert.ok(unseen.pool.length)
  assert.ok(unseen.pool.every(box => !box.it))
})

test('a mirror inside the street pass cannot release the main camera’s queued boxes', () => {
  const {gl,canvas,camera,person,unseen,picture} = street()
  const body = person(75)
  const renderer = {getContext:()=>gl,domElement:canvas}
  const mirror = new T.PerspectiveCamera()
  for (let n = 0; n < rest * 2; n++) picture()
  unseen.begin(renderer, camera, null, () => {})
  const box = unseen.pool.find(q => q.it?.mesh === body)
  assert.ok(box)
  const item = box.it, frame = unseen.picture
  unseen.begin(renderer, mirror, {}, () => {})
  unseen.begin(renderer, camera, {}, () => {})
  assert.equal(unseen.collecting, false)
  assert.equal(unseen.boxes.visible, false)
  unseen.end()
  assert.equal(unseen.collecting, false)
  unseen.end()
  assert.equal(unseen.collecting, true)
  assert.equal(unseen.picture, frame)
  assert.equal(box.it, item)
  gl.box = box
  const before = gl.asked
  box.onBeforeRender()
  box.onAfterRender()
  assert.equal(gl.asked, before + 1)
  assert.equal(item.last, frame)
  unseen.end()
  assert.equal(box.it, null)
  assert.equal(gl.open, null)
  // A previously queued callback after teardown cannot touch a retired mesh.
  box.onBeforeRender()
  box.onAfterRender()
  assert.equal(gl.asked, before + 1)
})
