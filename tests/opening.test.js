import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { BackSide, BoxGeometry, DirectionalLight, DoubleSide, InstancedMesh, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, Texture } from 'three'
import { phoneScenery, reflectedScenery } from '../src/phoneScenery.js'
import { openingView } from '../src/opening.js'
import { soon } from '../src/finer.js'

function stage(parallel = true, shadows = false, tidy = null) {
  const sent = []
  const programs = []
  const drawn = []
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
    render: (world) => drawn.push(world.children[0].geometry),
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
  const opening = openingView(renderer, scene, () => clock, tidy)
  // Everything up to the first picture, and then what follows it while people walk.
  const arrived = []
  const arrive = { drive: () => arrived.push('drive'), shadows: () => arrived.push('shadows'), reflections: () => arrived.push('reflections') }
  const first = () => {
    opening.hold(camera)
    programs.ready = true
    while (opening.waiting) clock += 10
    opening.drew()
  }
  const follow = (drive) => {
    for (let i = 0; i < 2000 && !arrived.includes('reflections'); i++) {
      opening.follow(camera, drive, arrive)
      clock += 16
    }
  }
  return { renderer, scene, camera, programs, sent, drawn, seen, map, arrived, arrive, first, follow, tick: (ms) => (clock += ms), now: () => clock, opening }
}

test('The first view waits for its programs and textures, then never waits again', () => {
  const q = stage(),
    own = q.programs.length
  assert.equal(own, 2, 'two plain programs that send the shapes over')
  assert.equal(q.opening.hold(q.camera), true)
  assert.equal(q.programs.length - own, 1, 'only what the picture shows is prepared')
  q.opening.drew()
  assert.equal(q.opening.open, false, 'that pass only asked for the programs')
  assert.equal(q.opening.waiting, true)
  assert.deepEqual(q.sent, [q.map])
  assert.ok(q.opening.done > 0 && q.opening.done < 1)
  assert.deepEqual(q.drawn, [q.seen.geometry], 'its shape is already there')
  assert.equal(q.renderer.target, null)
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
  const { renderer, scene, camera, first, follow } = stage()
  const list = asked(renderer), sun = new DirectionalLight(), water = wall(0, -20), house = wall(0, -30), cup = wall(1, -8, 0.2)
  water.isReflector = true
  water.camera = new PerspectiveCamera()
  water.camera.layers.set(reflectedScenery)
  water.getRenderTarget = () => 'mirror'
  scene.add(sun, water, house, cup)
  scene.onBeforeRender = phoneScenery(scene, sun, camera, () => 0)
  first()
  assert.ok(!list.some((q) => q.target === 'mirror'), 'the city opens without them')
  // The renderer calls this before every picture.
  scene.onBeforeRender(renderer, scene, camera)
  follow()
  const mirror = list.find((q) => q.target === 'mirror')
  assert.equal(mirror.lights, 1)
  assert.deepEqual(mirror.things.map((x) => x.q), [house])
  assert.equal(renderer.target, null)
})

test('Things far ahead are prepared, those far behind or beyond the view are not', () => {
  const { renderer, scene, camera, first, follow } = stage()
  camera.far = 524
  camera.updateProjectionMatrix()
  const list = asked(renderer), ahead = wall(0, -450), behind = wall(0, 450), beyond = wall(0, -7000), beside = wall(450, -20), close = wall(0, 200)
  scene.add(ahead, behind, beyond, beside, close)
  first()
  const has = (q) => list.some((one) => one.things.some((x) => x.q === q))
  assert.deepEqual([ahead, close, behind, beyond, beside].map(has), [true, false, false, false, false])
  follow()
  assert.deepEqual([ahead, close, behind, beyond, beside].map(has), [true, true, false, false, false], 'the first turn needs what is close')
})

test('Shadows are prepared the way the sun draws them', () => {
  const { renderer, scene, camera, first, follow } = stage(true, true)
  const list = asked(renderer), sun = new DirectionalLight(), house = wall(0, -3, 2), fence = wall(1, -3, 1), away = wall(0, -90, 2), none = wall(0, -2, 1)
  sun.castShadow = true
  sun.position.set(0, 10, 0)
  fence.material.side = DoubleSide
  fence.material.alphaTest = 0.4
  none.castShadow = false
  scene.fog = { isFog: true }
  scene.add(sun, sun.target, house, fence, away, none)
  first()
  assert.ok(!list.some((one) => one.things.some((x) => x.depth)), 'the city opens without them')
  follow()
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

test('The city opens as soon as the first picture is ready, and the rest follows one after another', () => {
  const { renderer, scene, camera, programs, opening, arrived, first, follow } = stage(true, true)
  const order = []
  renderer.compile = (things) => things.traverse((q) => { order.push(q); programs.push({ isReady: () => true }) })
  const front = wall(0, -30), behind = wall(0, 60), road = wall(90, 40), car = wall(0, 0, 2)
  scene.add(front, behind, road)
  const view = camera.clone()
  view.position.set(0, 0, 40)
  view.lookAt(90, 0, 40)
  view.updateMatrixWorld()
  opening.follow(camera, () => null, {})
  assert.deepEqual(order, [], 'nothing follows a picture that is not there')
  first()
  assert.ok(order.includes(front) && !order.includes(behind) && !order.includes(road) && !order.includes(car))
  assert.equal(opening.open, true)
  assert.deepEqual(arrived, [])
  follow(() => ({ cars: [car], view }))
  assert.ok(order.indexOf(road) < order.indexOf(behind), 'the first drive looks there')
  assert.ok(order.indexOf(car) < order.indexOf(behind))
  assert.deepEqual(arrived, ['drive', 'shadows', 'reflections'])
  const asked = order.length
  opening.follow(camera, () => null, {})
  assert.equal(order.length, asked, 'and then there is nothing left to do')
})

test('Without preparing side by side, the shadows and reflections still arrive', () => {
  const { arrived, first, follow, renderer } = stage(false, true)
  renderer.compile = () => assert.fail('the browser would stand still')
  first()
  follow()
  assert.deepEqual(arrived, ['drive', 'shadows', 'reflections'])
})

test('A program that is thrown away is not waited for', () => {
  const { opening, camera, programs } = stage()
  opening.hold(camera)
  while (opening.waiting && programs.some((q) => !q.done)) for (const q of programs) q.isReady = () => (q.done = q !== programs.at(-1)) || (q.done = true, false)
  assert.equal(opening.waiting, true, 'one is still missing')
  programs.pop()
  assert.equal(opening.waiting, false)
})

test('Lamps that are switched on a moment later are prepared too', () => {
  const { renderer, scene, first, follow } = stage()
  const lamp = wall(0, -9, 1), list = asked(renderer)
  lamp.visible = false
  scene.add(lamp)
  soon.push(lamp)
  try {
    first()
    follow()
  } finally {
    soon.length = 0
  }
  assert.equal(list.filter((one) => one.things.some((x) => x.q === lamp)).length, 1)
})

test('Every kind of surface is tried once on a single pixel before a picture needs it', () => {
  const { renderer, scene, camera, first, follow } = stage()
  const same = new MeshBasicMaterial(), kinds = new Map(), tries = []
  renderer.properties = { get: (m) => ({ currentProgram: { id: (kinds.has(m) || kinds.set(m, kinds.size), kinds.get(m)) } }) }
  let box = null, cut = false
  Object.assign(renderer, { getScissor: (q) => q, getScissorTest: () => cut, setScissor: (q) => (box = q), setScissorTest: (q) => (cut = q) })
  for (let i = 0; i < 5; i++) {
    const q = wall(0, 40 + i, 2)
    q.material = same
    scene.add(q)
  }
  scene.add(wall(0, 60, 2), wall(3, 60, 2))
  const plain = renderer.render
  renderer.render = (world, view) => (view === camera && tries.push([world.children.filter((q) => q.isMesh).length, cut, box?.width, world.background]), plain(world))
  first()
  follow()
  assert.deepEqual(tries, [[2, true, 1, null], [1, true, 1, null]], 'three kinds, two in a frame')
  assert.equal(cut, false)
})

test('When the preparation breaks, the drive, the shadows and the reflections come anyway', () => {
  const { renderer, opening, camera, first } = stage(), did = []
  first()
  renderer.compile = () => { throw Error('lost') }
  const arrive = { rest: 0, drive() { did.push('drive'); throw Error('this one too') }, shadows: () => did.push('shadows'), reflections: () => did.push('reflections') }
  const warn = console.warn
  console.warn = () => {}
  try {
    for (let i = 0; i < 5; i++) opening.follow(camera, () => null, arrive)
  } finally {
    console.warn = warn
  }
  assert.deepEqual(did, ['drive', 'shadows', 'reflections'], 'each of them once')
})

test('When the preparation breaks, a phone still waits for the turn of each extra', () => {
  const { renderer, opening, camera, first } = stage(), did = []
  let turn = 'people'
  first()
  renderer.compile = () => { throw Error('lost') }
  const arrive = {
    rest: 0, drive() {}, shadows: () => did.push('shadows'), reflections: () => did.push('reflections'),
    may: (name) => (name === turn ? 'now' : 'later'), done: (name) => name === 'drive' || did.push(name + ' done'),
  }
  const warn = console.warn
  console.warn = () => {}
  try {
    const walk = () => { for (let i = 0; i < 5; i++) opening.follow(camera, () => null, arrive) }
    walk()
    assert.deepEqual(did, [])
    turn = 'shadows'
    walk()
    assert.deepEqual(did, ['shadows', 'shadows done'])
    turn = 'reflections'
    walk()
    assert.deepEqual(did, ['shadows', 'shadows done', 'reflections', 'reflections done'])
  } finally {
    console.warn = warn
  }
})

test('A phone clears up before the pictures of the first view are sent, and goes on when that fails', async () => {
  for (const end of ['resolve', 'reject']) {
    let finish
    const q = stage(true, false, () => new Promise((resolve, reject) => (finish = { resolve, reject })[end]).catch(() => {}))
    q.opening.hold(q.camera)
    q.programs.ready = true
    for (let i = 0; i < 20; i++) {
      assert.equal(q.opening.waiting, true)
      q.tick(10)
    }
    assert.equal(q.sent.length, 0, 'the programs are ready, but no picture has left yet')
    finish[end]()
    await new Promise((ok) => setTimeout(ok))
    for (let i = 0; i < 20 && q.opening.waiting; i++) q.tick(10)
    assert.equal(q.opening.waiting, false)
    assert.ok(q.sent.includes(q.map))
  }
})

// A graphics chip that knows which things show, and how far the program of each is.
function chip({ hidden = [], tiny = [], tidy = null } = {}) {
  const q = stage(), canvas = (q.renderer.domElement = new EventTarget())
  const { renderer, scene, camera } = q, programs = q.programs, by = new Map(), drawn = []
  const wants = (m) => by.get(m) ?? (by.set(m, { ready: false, isReady() { return this.ready } }), programs.push(by.get(m)), by.get(m))
  const own = (thing) => (Object.hasOwn(thing, 'material') && Object.getPrototypeOf(thing) instanceof Mesh ? Object.getPrototypeOf(thing) : thing)
  const properties = new Map()
  renderer.properties = { get: (m) => properties.get(m) ?? (properties.set(m, {}), properties.get(m)) }
  renderer.compile = (things) => things.traverse((x) => (renderer.properties.get(x.material).currentProgram = wants(x.material)))
  renderer.renderBufferDirect = (_camera, _world, _geometry, _material, thing) => drawn.push(thing)
  renderer.clear = () => {}
  let asked = null, across = 0
  const shows = new Map()
  const gl = {
    ANY_SAMPLES_PASSED: 1, QUERY_RESULT_AVAILABLE: 2, QUERY_RESULT: 3,
    isContextLost: () => false, createQuery: () => ({}), deleteQuery() {}, endQuery: () => (asked = null),
    beginQuery: (_kind, question) => (asked = question),
    getQueryParameter: (question, what) => (what === 2 ? true : shows.get(question)),
  }
  renderer.getContext = () => gl
  renderer.render = (world) => {
    across = renderer.target?.width ?? 0
    for (const thing of world.children) {
      thing.onBeforeRender()
      const real = own(thing)
      if (asked) shows.set(asked, !hidden.includes(real.name) && !(tiny.includes(real.name) && across < 200))
      thing.onAfterRender()
    }
  }
  const opening = openingView(renderer, scene, () => q.now(), tidy)
  const add = (name, x, z) => {
    const thing = Object.assign(wall(x, z, 2), { name })
    scene.add(thing)
    return thing
  }
  // As the renderer goes through the city.
  const picture = () => {
    drawn.length = 0
    scene.traverseVisible((x) => x.material && renderer.renderBufferDirect(camera, scene, x.geometry, x.material, x, null))
    return drawn.map((x) => x.name).filter(Boolean)
  }
  const ready = (...things) => things.forEach((x) => (wants(x.material).ready = true))
  const wait = (ms = 200) => { for (let t = 0; t < ms && opening.waiting; t += 10) q.tick(10) }
  for (const m of programs) m.isReady = () => true
  // Nothing here leaves out what stands beyond the view, as the renderer does.
  scene.remove(scene.children.find((x) => x.position.z === 5000))
  return { ...q, opening, add, picture, ready, wait, wants, canvas, properties, asked: (x) => by.has(x.material) }
}

test('The city opens with what shows, and what stands behind a house follows without a stop', () => {
  const q = chip({ hidden: ['yard'] }), house = q.add('house', 0, -20), yard = q.add('yard', 0, -40)
  q.ready(q.seen)
  assert.equal(q.opening.hold(q.camera), true)
  q.wait()
  assert.equal(q.opening.waiting, true, 'the house is not ready')
  assert.equal(q.asked(yard), false, 'nobody waits for the yard')
  q.ready(house)
  q.wait()
  assert.equal(q.opening.waiting, false)
  assert.equal(q.opening.hold(q.camera), false)
  assert.deepEqual(q.picture(), ['house'])
  q.opening.drew()
  let here = false
  q.opening.whole().then(() => (here = true))
  for (let i = 0; i < 3; i++) q.opening.fill(q.camera)
  assert.equal(q.asked(yard), true)
  assert.equal(q.opening.full, false)
  assert.deepEqual(q.picture(), ['house'], 'drawing it now would stop the page')
  q.ready(yard)
  for (let i = 0; i < 3; i++) q.opening.fill(q.camera)
  assert.equal(q.opening.full, true)
  assert.deepEqual(q.picture(), ['house', 'yard'])
  return Promise.resolve().then(() => assert.equal(here, true))
})

test('What turns up in the first moments stays out of the picture until it is ready', () => {
  const q = chip()
  q.ready(q.seen)
  q.opening.hold(q.camera)
  q.wait()
  q.opening.hold(q.camera)
  q.opening.drew()
  const late = q.add('late', 0, -10)
  assert.deepEqual(q.picture(), [])
  q.opening.fill(q.camera)
  assert.deepEqual(q.picture(), [])
  q.ready(late)
  for (let i = 0; i < 3; i++) q.opening.fill(q.camera)
  assert.deepEqual(q.picture(), ['late'])
  // Two minutes later a new surface is drawn at once again, as everywhere in the game.
  q.tick(130000)
  q.opening.fill(q.camera)
  q.add('later', 0, -11)
  assert.deepEqual(q.picture(), ['late', 'later'])
})

test('What turned up while people waited is part of the first picture', () => {
  const q = chip()
  q.ready(q.seen)
  q.opening.hold(q.camera)
  q.wait()
  const grass = q.add('grass', 0, -10)
  assert.equal(q.opening.hold(q.camera), true, 'one more look')
  q.opening.drew()
  assert.equal(q.opening.open, false)
  q.wait()
  assert.equal(q.opening.waiting, true)
  q.ready(grass)
  q.wait()
  assert.equal(q.opening.hold(q.camera), false)
  assert.deepEqual(q.picture(), ['grass'])
})

test('After eight seconds nobody waits for small things, but for the large ones', () => {
  const q = chip({ tiny: ['pigeon'] }), house = q.add('house', 0, -20), pigeon = q.add('pigeon', 3, -20)
  q.ready(q.seen)
  q.opening.hold(q.camera)
  q.wait()
  q.tick(9000)
  assert.equal(q.opening.waiting, true, 'the house is missing')
  q.ready(house)
  assert.equal(q.opening.waiting, false)
  assert.deepEqual(q.picture(), ['house'])
  q.opening.drew()
  q.ready(pigeon)
  for (let i = 0; i < 3; i++) q.opening.fill(q.camera)
  assert.deepEqual(q.picture(), ['house', 'pigeon'])
  const quick = chip({ tiny: ['pigeon'] }), one = quick.add('pigeon', 3, -20)
  quick.ready(quick.seen)
  quick.opening.hold(quick.camera)
  quick.wait()
  quick.tick(3000)
  assert.equal(quick.opening.waiting, true, 'before that it is waited for')
  quick.ready(one)
  assert.equal(quick.opening.waiting, false)
})

test('A very slow computer opens with most of the city after 25 seconds, and in any case after a minute', () => {
  const q = chip(), houses = Array.from({ length: 12 }, (_, i) => q.add('house ' + i, i - 6, -30))
  q.ready(q.seen)
  q.opening.hold(q.camera)
  q.wait()
  q.ready(...houses.slice(0, 3))
  q.tick(26000)
  assert.equal(q.opening.waiting, true, 'too little of it is there')
  q.ready(...houses.slice(0, 10))
  assert.equal(q.opening.waiting, false)
  assert.equal(q.picture().length, 10)
  const slow = chip(), all = Array.from({ length: 12 }, (_, i) => slow.add('house ' + i, i - 6, -30))
  slow.ready(slow.seen, all[0])
  slow.opening.hold(slow.camera)
  slow.wait()
  slow.tick(55000)
  assert.equal(slow.opening.waiting, true)
  slow.tick(6000)
  assert.equal(slow.opening.waiting, false)
  assert.deepEqual(slow.picture(), ['house 0'])
})

test('When nobody can tell what shows, everything ahead is waited for', () => {
  const q = chip({ hidden: ['yard'] }), yard = q.add('yard', 0, -40), warn = console.warn
  q.ready(q.seen)
  q.renderer.getContext().createQuery = () => { throw Error('lost') }
  console.warn = () => {}
  try {
    q.opening.hold(q.camera)
    q.wait()
  } finally {
    console.warn = warn
  }
  assert.equal(q.asked(yard), true)
})

test('Whoever was on the mountain first still gets into the city, with everything prepared', () => {
  const q = chip()
  // The mountain is drawn for three minutes.
  q.opening.drew()
  q.tick(180000)
  q.opening.fill(q.camera)
  assert.equal(q.opening.ready, false)
  let greeted = false
  q.opening.greeted().then(() => (greeted = true))
  q.ready(q.seen)
  assert.equal(q.opening.hold(q.camera), true, 'the city is prepared like any other first picture')
  q.wait()
  assert.equal(q.opening.ready, true)
  q.opening.hold(q.camera)
  q.opening.drew()
  q.opening.fill(q.camera)
  q.add('late', 0, -10)
  assert.deepEqual(q.picture(), [], 'and what turns up now does not stop the page')
  return Promise.resolve().then(() => assert.equal(greeted, true))
})

test('A surface that single things and many copies share is asked about for each of them', () => {
  const q = chip({ hidden: ['copies'] }), house = q.add('house', 0, -20)
  const own = new Map(), programs = q.programs
  // As in the library: another program for copies, and only the last one is known.
  q.renderer.compile = (things) => things.traverse((x) => {
    const key = x.material.uuid + !!x.isInstancedMesh, p = q.renderer.properties.get(x.material)
    if (!own.has(key)) programs.push((own.set(key, { ready: !x.isInstancedMesh, isReady() { return this.ready } }), own.get(key)))
    Object.assign(p, { currentProgram: own.get(key), instancing: !!x.isInstancedMesh })
  })
  const copies = Object.assign(new InstancedMesh(new BoxGeometry(2, 2, 2), house.material, 1), { name: 'copies' })
  copies.position.set(0, 0, -40)
  q.scene.add(copies)
  q.opening.hold(q.camera)
  q.wait()
  q.opening.hold(q.camera)
  assert.deepEqual(q.picture(), ['house'])
  q.opening.drew()
  for (let i = 0; i < 3; i++) q.opening.fill(q.camera)
  assert.equal(own.size, 3, 'the copies are asked for')
  assert.deepEqual(q.picture(), ['house'], 'and the house stays where it is')
  own.get(house.material.uuid + true).ready = true
  for (let i = 0; i < 3; i++) q.opening.fill(q.camera)
  assert.deepEqual(q.picture(), ['house', 'copies'])
  // The other way round: a new single thing with a surface that only copies had so far.
  const other = Object.assign(new InstancedMesh(new BoxGeometry(2, 2, 2), new MeshBasicMaterial(), 1), { name: 'other copies' })
  q.scene.add(other)
  q.picture()
  for (let i = 0; i < 2; i++) q.opening.fill(q.camera)
  own.get(other.material.uuid + true).ready = true
  for (let i = 0; i < 3; i++) q.opening.fill(q.camera)
  const single = q.add('single', 0, -12)
  single.material = other.material
  assert.deepEqual(q.picture(), ['house', 'copies', 'other copies'], 'it has no program yet')
})

test('In a browser that never says when a program is ready the whole city is drawn', () => {
  const q = chip(), told = []
  q.add('house', 0, -20)
  q.opening.needs(() => [], () => told.push('no waiting'))
  for (const one of q.programs) one.isReady = () => false
  q.opening.hold(q.camera)
  q.wait()
  q.tick(26000)
  assert.equal(q.opening.waiting, false)
  assert.deepEqual(q.picture(), ['house'])
  assert.deepEqual(told, ['no waiting'])
})

test('When the graphics come back the city comes back at once', () => {
  const q = chip({ hidden: ['yard'] }), house = q.add('house', 0, -20)
  q.add('yard', 0, -40)
  q.ready(q.seen, house)
  q.opening.hold(q.camera)
  q.wait()
  q.opening.drew()
  assert.deepEqual(q.picture(), ['house'])
  q.properties.clear()
  q.canvas.dispatchEvent(new Event('webglcontextrestored'))
  assert.deepEqual(q.picture(), ['house', 'yard'])
  let whole = false
  q.opening.whole().then(() => (whole = true))
  q.opening.fill(q.camera)
  return Promise.resolve().then(() => assert.equal(whole, true))
})

test('A pigeon that is late does not keep the grass out of the first picture', () => {
  const q = chip({ tiny: ['pigeon'] })
  q.add('pigeon', 3, -20)
  q.ready(q.seen)
  q.opening.hold(q.camera)
  q.wait()
  q.tick(9000)
  assert.equal(q.opening.waiting, false)
  const grass = q.add('grass', 0, -10)
  assert.equal(q.opening.hold(q.camera), true, 'one more look')
  q.wait()
  assert.equal(q.opening.waiting, true)
  q.ready(grass)
  q.wait()
  assert.equal(q.opening.waiting, false)
  assert.equal(q.opening.hold(q.camera), false)
  assert.deepEqual(q.picture(), ['grass'])
})

test('The programs are asked for while a phone clears up, and only the pictures wait', async () => {
  let done = null
  const q = chip({ tidy: () => new Promise((ok) => (done = ok)) }), house = q.add('house', 0, -20)
  q.ready(q.seen, house)
  q.opening.hold(q.camera)
  q.wait()
  assert.equal(q.asked(house), true)
  assert.equal(q.opening.waiting, true)
  assert.deepEqual(q.sent, [])
  done()
  await new Promise((ok) => setTimeout(ok))
  q.wait()
  assert.equal(q.opening.waiting, false)
  assert.ok(q.sent.includes(q.map))
})

test('A box that asks what shows is never left out', () => {
  const q = chip()
  q.ready(q.seen)
  q.opening.hold(q.camera)
  q.wait()
  q.opening.drew()
  q.add('question', 0, -10).asks = true
  assert.deepEqual(q.picture(), ['question'])
})

// Like the real renderer: things that are drawn in the same way share a program.
function sharing(q) {
  const own = new Map(), made = new Map()
  q.renderer.properties = { get: (m) => (own.has(m) || own.set(m, {}), own.get(m)) }
  q.renderer.compile = (list) =>
    list.traverse((thing) => {
      const { material: m } = thing
      if (!made.has(m.kind)) {
        const program = { name: m.kind, ready: false, isReady: () => program.ready }
        made.set(m.kind, program)
        q.programs.push(program)
      }
      q.renderer.properties.get(m).currentProgram = made.get(m.kind)
    })
  return made
}

test('A program that was asked for while the city was built is not asked for again', () => {
  const q = stage(), made = sharing(q)
  const like = (kind) => {
    const thing = new Mesh(new BoxGeometry(), new MeshBasicMaterial())
    thing.material.kind = kind
    thing.name = 'the ' + kind
    return thing
  }
  q.seen.material.kind = 'wall'
  const door = like('door')
  door.position.z = -6
  q.scene.add(door)
  q.opening.foretell([like('wall')])
  q.opening.foretell([like('fence')])
  assert.deepEqual([...made.keys()], ['wall', 'fence'])
  assert.equal(q.opening.open, false, 'nothing waits, and nothing opens because of it')
  q.opening.hold(q.camera)
  assert.deepEqual([...made.keys()], ['wall', 'fence', 'door'], 'only the door is new')
  // The fence is nowhere in the picture, so nobody waits for it.
  made.get('door').ready = true
  assert.equal(q.opening.waiting, true, 'the wall is still missing')
  made.get('wall').ready = true
  while (q.opening.waiting) q.tick(10)
  q.opening.drew()
  assert.deepEqual(q.opening.foretold, { early: 1, needed: 2, late: ['the door'], idle: ['fence'] })
})
test('When the graphics were gone while the city was built, nobody waits for what was asked for before', () => {
  const opens = (lost) => {
    const q = chip(), house = q.add('house', 0, -20), fence = wall(0, -5)
    fence.material.userData.cut = 'if(streetUV.x>9.)discard;'
    q.opening.foretell([fence])
    if (lost) q.canvas.dispatchEvent(new Event('webglcontextrestored'))
    q.ready(q.seen, house)
    q.opening.hold(q.camera)
    q.wait()
    return !q.opening.waiting
  }
  assert.equal(opens(false), false, 'the outline of the fence is still on its way')
  assert.equal(opens(true), true, 'it will never come')
})
test('Nothing is asked for early where it does not help', () => {
  const old = stage(false), before = old.programs.length
  old.opening.foretell([wall(0, -5)])
  assert.equal(old.programs.length, before, 'without preparing side by side the page would stand still')
  const lost = stage(), own = lost.programs.length
  lost.renderer.getContext = () => ({ isContextLost: () => true })
  lost.opening.foretell([wall(0, -5)])
  assert.equal(lost.programs.length, own, 'the graphics are gone')
  const open = stage()
  open.first()
  const after = open.programs.length
  open.opening.foretell([wall(0, -5)])
  assert.equal(open.programs.length, after, 'the city is open already')
  assert.equal(open.opening.foretold, null)
})

test('The early things may go once the city behind the player is prepared, and not before', async () => {
  for (const broken of [false, true]) {
    const q = stage()
    let whole = false, settled = false
    q.opening.whole().then(() => (whole = true))
    q.opening.settled().then(() => (settled = true))
    assert.equal(q.opening.early, true)
    q.first()
    assert.equal(q.opening.early, false)
    q.opening.fill(q.camera)
    await null
    assert.deepEqual([whole, settled], [true, false], 'the first picture is there, but not what is behind')
    const house = new Mesh(new BoxGeometry(), new MeshBasicMaterial())
    house.position.z = 20
    q.scene.add(house)
    q.scene.updateMatrixWorld(true)
    const before = q.programs.length
    if (broken) q.renderer.compile = () => { throw new Error('gone') }
    for (let i = 0; i < 2000 && !settled; i++) {
      q.opening.follow(q.camera, () => null, q.arrive)
      q.tick(16)
      await null
    }
    assert.equal(settled, true)
    // The first drive comes right after everything around the player.
    assert.equal(q.arrived[0], 'drive')
    if (!broken) assert.ok(q.programs.length > before, 'the house behind has its program by then')
    await q.opening.settled()
  }
})
test('Asking early is for browsers that make programs on the side', () => {
  assert.equal(stage(false).opening.early, false)
  const lost = stage()
  lost.renderer.getContext = () => ({ isContextLost: () => true })
  assert.equal(lost.opening.early, false)
})
