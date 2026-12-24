import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { BackSide, BoxGeometry, DirectionalLight, DoubleSide, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, Texture } from 'three'
import { phoneScenery, reflectedScenery } from '../src/phoneScenery.js'
import { openingView } from '../src/opening.js'

function stage(parallel = true, shadows = false) {
  const sent = []
  const programs = []
  let clock = 0
  const renderer = {
    extensions: { has: () => parallel },
    info: { programs },
    target: null,
    shadowMap: { enabled: shadows },
    getRenderTarget: () => renderer.target,
    setRenderTarget: (q) => (renderer.target = q),
    initTexture: (q) => {
      sent.push(q)
      clock += 9
    },
    compile: (list) => list.traverse(() => programs.push({ ready: false, isReady: () => programs.ready })),
  }
  const scene = new Scene(),
    camera = new PerspectiveCamera(50, 1, 0.1, 100)
  const map = new Texture({ width: 4, height: 4 })
  map.needsUpdate = true
  const seen = new Mesh(new BoxGeometry(), new MeshBasicMaterial({ map }))
  seen.position.z = -5
  const behind = new Mesh(new BoxGeometry(), new MeshBasicMaterial())
  behind.position.z = 5000
  scene.add(seen, behind)
  scene.updateMatrixWorld(true)
  return { renderer, scene, camera, programs, sent, map, tick: (ms) => (clock += ms), opening: openingView(renderer, scene, () => clock) }
}

test('The first view waits for its programs and textures, then never waits again', () => {
  const q = stage()
  assert.equal(q.opening.hold(q.camera), true)
  assert.equal(q.programs.length, 1, 'only what is near the player is prepared')
  q.opening.drew()
  assert.equal(q.opening.open, false, 'that pass only asked for the programs')
  assert.equal(q.opening.waiting, true)
  assert.deepEqual(q.sent, [q.map])
  assert.ok(q.opening.done > 0 && q.opening.done < 1)
  q.programs.ready = true
  assert.equal(q.opening.waiting, false)
  assert.equal(q.opening.open, false, 'nothing has been drawn yet')
  q.opening.drew()
  assert.equal(q.opening.open, true)
  assert.equal(q.opening.done, 1)
  assert.equal(q.opening.hold(q.camera), false)
})
test('A browser that never answers, or cannot prepare side by side, still opens the city', () => {
  const stuck = stage()
  stuck.opening.hold(stuck.camera)
  assert.equal(stuck.opening.waiting, true)
  stuck.tick(30000)
  assert.equal(stuck.opening.waiting, false)
  const old = stage(false)
  assert.equal(old.opening.hold(old.camera), false)
  assert.equal(old.opening.waiting, false)
  assert.equal(old.opening.open, false)
  old.opening.drew()
  assert.equal(old.opening.open, true)
})

// What the renderer is asked to prepare, and under which circumstances.
function asked(renderer) {
  const list = []
  renderer.compile = (things, camera, world) => {
    const one = { target: renderer.target, layers: camera.layers.mask, fog: world.fog ?? null, lights: 0, things: [] }
    world.traverseVisible((q) => q.isLight && q.layers.test(camera.layers) && one.lights++)
    things.traverse((q) => one.things.push({ q: Object.getPrototypeOf(q) instanceof Mesh ? Object.getPrototypeOf(q) : q, side: q.material.side, depth: !!q.material.isMeshDepthMaterial, cut: q.material.alphaTest }))
    list.push(one)
  }
  return list
}
function wall(x, z, size = 8) {
  const q = new Mesh(new BoxGeometry(size, size, size), new MeshBasicMaterial())
  q.position.set(x, 0, z)
  q.castShadow = true
  return q
}

test('Reflections on a phone are prepared with the lights on, for what they show', () => {
  const { renderer, scene, camera, opening } = stage()
  const list = asked(renderer), sun = new DirectionalLight(), water = wall(0, -20), house = wall(0, -30), cup = wall(1, -8, 0.2)
  water.isReflector = true
  water.camera = new PerspectiveCamera()
  water.camera.layers.set(reflectedScenery)
  water.getRenderTarget = () => 'mirror'
  scene.add(sun, water, house, cup)
  scene.onBeforeRender = phoneScenery(scene, sun, camera, () => 0)
  opening.hold(camera)
  const mirror = list.find((q) => q.target === 'mirror')
  assert.equal(mirror.lights, 1)
  assert.deepEqual(mirror.things.map((x) => x.q), [house])
  assert.equal(renderer.target, null)
})

test('Things far ahead are prepared, those far behind or beyond the view are not', () => {
  const { renderer, scene, camera, opening } = stage()
  camera.far = 524
  camera.updateProjectionMatrix()
  const list = asked(renderer), ahead = wall(0, -450), behind = wall(0, 450), beyond = wall(0, -7000), beside = wall(450, -20), close = wall(0, 200)
  scene.add(ahead, behind, beyond, beside, close)
  opening.hold(camera)
  const turn = (q) => list.findIndex((one) => one.things.some((x) => x.q === q))
  assert.deepEqual([ahead, close, behind, beyond, beside].map(turn), [0, 1, -1, -1, -1])
})

test('Shadows are prepared the way the sun draws them', () => {
  const { renderer, scene, camera, opening } = stage(true, true)
  const list = asked(renderer), sun = new DirectionalLight(), house = wall(0, -3, 2), fence = wall(1, -3, 1), away = wall(0, -90, 2), none = wall(0, -2, 1)
  sun.castShadow = true
  sun.position.set(0, 10, 0)
  fence.material.side = DoubleSide
  fence.material.alphaTest = 0.4
  none.castShadow = false
  scene.fog = { isFog: true }
  scene.add(sun, sun.target, house, fence, away, none)
  opening.hold(camera)
  const shade = list.find((one) => one.things.some((x) => x.depth))
  assert.deepEqual(shade.things.map(({ q, ...x }) => [q === house ? 'house' : q === fence ? 'fence' : 'other', x]), [
    ['house', { side: BackSide, depth: true, cut: 0 }],
    ['fence', { side: DoubleSide, depth: true, cut: 0.4 }],
  ])
  assert.equal(shade.lights, 1)
  assert.equal(shade.fog, null, 'the sun knows no fog')
  assert.ok(shade.target, 'and does not draw on the screen')
  assert.equal(house.material.isMeshBasicMaterial, true)
})

test('The city opens as soon as the first picture is ready, and the rest follows', () => {
  const { renderer, scene, camera, programs, opening } = stage()
  const ready = new Set()
  renderer.compile = (things) => things.traverse((q) => programs.push({ q, isReady: () => ready.has(q) }))
  const front = wall(0, -30), behind = wall(0, 60), road = wall(90, 40), car = wall(0, 0, 2)
  scene.add(front, behind, road)
  const view = camera.clone()
  view.position.set(0, 0, 40)
  view.lookAt(90, 0, 40)
  view.updateMatrixWorld()
  opening.hold(camera, () => ({ cars: [car], view }))
  const order = programs.map(({ q }) => q)
  assert.ok(order.indexOf(front) < order.indexOf(behind))
  assert.ok(order.indexOf(road) < order.indexOf(behind), 'the first drive looks there')
  assert.ok(order.includes(car))
  for (const q of order) if (q !== behind && q !== car) ready.add(q)
  assert.equal(opening.waiting, true, 'the car is still missing')
  programs.splice(order.indexOf(car), 1)
  assert.equal(opening.waiting, false, 'one that is thrown away is not waited for')
  assert.ok(order.includes(behind), 'and is on its way')
})
