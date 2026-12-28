import { BackSide, Camera, DoubleSide, FrontSide, InstancedMesh, Mesh, MeshBasicMaterial, MeshDepthMaterial, RGBADepthPacking, Scene, Sphere, Vector3, Vector4, WebGLRenderTarget } from 'three'
import { spare } from './mirrorReach.js'
import { soon } from './finer.js'
import { pictured } from './paintLater.js'
import { hairOf } from './peopleHair.js'

// The first view needs many small graphics programs and large textures. Drawing
// asks for them one after another, and the page stands still until the last one
// is done. Ask for all of the programs at once, so the browser prepares them side
// by side, and send the textures over a few at a time while they are being made.
// The city opens as soon as that one picture can be drawn. Everything else, what
// is behind the player, the first drive, the shadows and the reflections, is
// prepared in the same way while people already look around.
const patience = 25000
const share = 14
const near = 300
// While people walk, a frame gives this many milliseconds to what follows.
const spareTime = 5
const handful = 6
// The first use of a program makes the graphics chip wait too. So many per frame.
const fresh = 2
const nothing = () => {}
const eye = new Camera()

// The renderer only reads these two methods from the thing it prepares.
const group = (list) => ({ list, traverse: (use) => list.forEach(use), traverseVisible() {} })

// The strip of the city in front of the camera, from left to right. The picture
// shows it as far as the camera reaches, and so do the reflections in the water.
function ahead(camera) {
  const way = camera.getWorldDirection(new Vector3()).setY(0).normalize()
  // A little more than the picture, because looking down widens it.
  const wide = 1.15 / camera.projectionMatrix.elements[0]
  return ({ center, radius }) => {
    const x = center.x - camera.position.x,
      z = center.z - camera.position.z
    const along = x * way.x + z * way.z,
      aside = Math.abs(x * way.z - z * way.x)
    return aside - along * wide <= radius * Math.hypot(1, wide)
  }
}

// The sun draws the city too, with programs of its own. The renderer makes this
// plain material for them itself, one kind for every way a surface can be cut out.
const turned = { [FrontSide]: BackSide, [BackSide]: FrontSide, [DoubleSide]: DoubleSide }
function shadowed(list) {
  const plain = new MeshDepthMaterial({ depthPacking: RGBADepthPacking })
  return {
    traverseVisible() {},
    traverse(use) {
      for (const q of list)
        for (const m of [q.material].flat()) {
          const material = q.customDepthMaterial ?? plain
          material.side = m.shadowSide ?? turned[m.side]
          material.map = m.map ?? null
          material.alphaMap = m.alphaMap ?? null
          material.alphaTest = m.alphaToCoverage ? 0.5 : m.alphaTest
          use(Object.create(q, { material: { value: material } }))
        }
    },
  }
}

// tidy: before the pictures are sent, a phone throws away what is left from building the
// city. The programs are being made meanwhile, so that hardly takes longer.
export function openingView(renderer, scene, now = () => performance.now(), tidy = null) {
  const parallel = renderer.extensions.has('KHR_parallel_shader_compile')
  let state = parallel ? 'new' : 'open',
    since = 0,
    textures = [],
    total = 1,
    drawn = false,
    following = null,
    tidied = null,
    sending = null,
    needed = new Set()
  // One that was thrown away meanwhile would never be ready.
  const programs = () => {
    let missing = 0
    for (const q of renderer.info.programs) if (needed.has(q) && !known.has(q)) q.isReady() ? asked(q) : missing++
    return missing
  }
  // The renderer asks a program what it takes before its first use.
  const known = new WeakSet()
  function asked(q) {
    known.add(q)
    q.getUniforms?.()
    q.getAttributes?.()
  }

  // What the first picture shows, and everything else around the player: the first
  // turn needs that a moment later.
  function gather(camera, views) {
    const first = [],
      later = [],
      mirrors = []
    const eye = camera.position,
      ball = new Sphere(),
      shown = views.map(ahead)
    scene.traverseVisible((q) => {
      if (!q.material || !q.layers.test(camera.layers)) return
      let front = true
      if (q.frustumCulled && !q.isSprite && q.geometry) {
        if (q.boundingSphere === null) q.computeBoundingSphere()
        if (q.geometry.boundingSphere === null) q.geometry.computeBoundingSphere()
        ball.copy(q.boundingSphere || q.geometry.boundingSphere).applyMatrix4(q.matrixWorld)
        const away = ball.center.distanceTo(eye) - ball.radius
        front = away < camera.far + spare && shown.some((see) => see(ball))
        if (!front && away > near) return
      }
      const list = front ? first : later, hair = hairOf(q)
      list.push(q)
      if (hair) list.push(hair)
      if (q.getRenderTarget && q.camera) mirrors.push(q)
    })
    return { first, later, mirrors }
  }
  const lamps = () => {
    const lights = []
    scene.traverseVisible((q) => q.isLight && lights.push(q))
    return lights
  }
  // Looking for the lights of the city again for every handful takes too long.
  const lit = (lights) => Object.create(scene, { traverseVisible: { value: (use) => lights.forEach(use) } })
  const on = (target, compile) => {
    const before = renderer.getRenderTarget()
    renderer.setRenderTarget(target)
    try {
      compile()
    } finally {
      renderer.setRenderTarget(before)
    }
  }
  function pictures(things, found = new Set()) {
    for (const { material } of things)
      for (const one of [material].flat())
        for (const value of Object.values(one))
          if (value?.isTexture && !value.isRenderTargetTexture && value.version > 0 && pictured(value)) found.add(value)
    return found
  }
  function submit(camera) {
    // Nothing has been drawn yet, so objects do not know where they stand.
    scene.updateMatrixWorld()
    camera.updateMatrixWorld()
    const { first } = gather(camera, [camera])
    renderer.compile(group(first), camera, scene)
    needed = new Set(renderer.info.programs)
    textures = [...pictures(first)]
    total = Math.max(1, programs() + textures.length)
    sending = shapes(first)
  }

  // The shapes are sent over too, a few at a time. The renderer does that when it
  // draws something, so it draws them plainly, onto one hidden pixel.
  const sent = new WeakSet(),
    bench = new Scene(),
    paper = new WebGLRenderTarget(1, 1),
    plainly = new MeshBasicMaterial({ colorWrite: false, depthTest: false, depthWrite: false }),
    shape = Object.assign(new Mesh(undefined, plainly), { frustumCulled: false })
  bench.matrixWorldAutoUpdate = false
  // Its own programs come first in the queue, or everybody would wait for them.
  if (parallel) on(paper, () => renderer.compile(group([shape, new InstancedMesh(undefined, plainly, 1)]), eye, bench))
  const model = (q) => {
    if (q.isInstancedMesh) return Object.create(q, { material: { value: plainly }, children: { value: [] }, frustumCulled: { value: false }, instanceColor: { value: null }, onBeforeRender: { value: nothing }, onAfterRender: { value: nothing } })
    shape.geometry = q.geometry
    return shape
  }
  function* shapes(things, time = share) {
    const list = things.filter((q) => q.isMesh && !q.isBatchedMesh && !q.morphTargetInfluences && q.geometry?.attributes?.position && !sent.has(q.geometry))
    for (let i = 0; i < list.length; ) {
      const start = now()
      do {
        const q = list[i++]
        sent.add(q.geometry)
        bench.children = [model(q)]
        on(paper, () => renderer.render(bench, eye))
      } while (i < list.length && now() - start < time)
      yield
    }
    bench.children = []
  }

  // The chip prepares itself once for every program and every way the shapes that use
  // it are packed. One thing of each kind is enough. "used" keeps the known kinds.
  function kinds(things, used, found = []) {
    for (const q of things)
      for (const m of [q.material].flat()) {
        const program = renderer.properties?.get(m).currentProgram
        if (!program || !q.geometry?.attributes) continue
        const { attributes } = q.geometry
        const kind = [program.id, m.blending, m.wireframe, !!q.isLine, !!q.isPoints, ...Object.keys(attributes).map((name) => [name, attributes[name].itemSize, attributes[name].normalized, attributes[name].array?.constructor.name, attributes[name].data?.stride])].join()
        if (used.has(kind)) continue
        used.add(kind)
        found.push(q)
      }
    return found
  }
  // Draws those onto a single pixel, a few in a frame, before a real picture needs
  // all of them at once.
  function* tried(things, view, lights, target = null) {
    const list = [...new Set(things)].filter((q) => !q.isBatchedMesh)
    for (let i = 0; i < list.length; i += fresh) {
      const some = list.slice(i, i + fresh).map((q) => Object.create(q, { children: { value: [] }, visible: { value: true }, frustumCulled: { value: false }, onBeforeRender: { value: nothing }, onAfterRender: { value: nothing } }))
      const world = Object.create(scene, { children: { value: [...lights, ...some] }, background: { value: null }, matrixWorldAutoUpdate: { value: false }, onBeforeRender: { value: nothing }, onAfterRender: { value: nothing } })
      const place = target ?? renderer
      const box = target ? target.scissor.clone() : renderer.getScissor(new Vector4()),
        cut = target ? target.scissorTest : renderer.getScissorTest()
      const narrow = (where, on) => (target ? (target.scissor.copy(where), (target.scissorTest = on)) : (place.setScissor(where), place.setScissorTest(on)))
      narrow(pixel, true)
      try {
        on(target, () => renderer.render(world, view))
      } finally {
        narrow(box, cut)
      }
      yield
    }
  }
  const pixel = new Vector4(0, 0, 1, 1)

  // What follows the first picture. Every yield is a frame in which people walk.
  function* few(list, compile, after = nothing) {
    let start = now()
    for (let i = 0; i < list.length; i += handful) {
      const things = list.slice(i, i + handful)
      compile(group(things))
      // Right away, because the next picture gives the materials other programs.
      after(things)
      if (now() - start < spareTime) continue
      yield
      start = now()
    }
  }
  function* made() {
    needed = new Set(renderer.info.programs)
    for (const start = now(); programs() && now() - start < patience; ) yield
  }
  function* around(camera, drive) {
    const { first, later } = gather(camera, drive ? [camera, drive.view] : [camera])
    // Cars that are parked out of sight until the first drive.
    const cars = []
    for (const thing of drive?.cars ?? []) thing.traverseVisible((q) => q.material && cars.push(q))
    const list = [...soon, ...first, ...cars, ...later], lights = lamps(), world = lit(lights)
    const used = new Set(), next = []
    kinds(first, used)
    yield* few(list, (things) => renderer.compile(things, camera, world), (things) => kinds(things, used, next))
    for (const picture of pictures(list)) {
      const start = now()
      renderer.initTexture(picture)
      if (now() - start > 1) yield
    }
    yield* shapes(list, spareTime)
    yield* made()
    yield* tried(next, camera, lights)
  }
  function* shadows(camera) {
    const { first, later } = gather(camera, [camera]), lights = lamps()
    // The lights alone, without the fog of the scene: that is how shadows are drawn.
    const plain = { traverseVisible: (use) => lights.forEach(use) }
    for (const light of lights) {
      const { shadow } = light
      if (!light.castShadow || !shadow || light.isPointLight) continue
      shadow.updateMatrices(light)
      const reach = shadow.getFrustum()
      const list = [...first, ...later].filter((q) => q.isMesh && q.castShadow && q.layers.test(camera.layers) && (!q.frustumCulled || reach.intersectsObject(q)))
      yield* few(list, (things) => on(paper, () => renderer.compile(shadowed(things.list), camera, plain)))
    }
    yield* made()
  }
  // Reflections are drawn in linear colour, which takes programs of its own.
  function* reflections(camera) {
    const { first, later, mirrors } = gather(camera, [camera]), lights = lamps(), world = lit(lights)
    const used = new Set(), trials = []
    for (const mirror of mirrors) {
      const list = [...first, ...later].filter((q) => q !== mirror && q.layers.test(mirror.camera.layers)), next = [], target = mirror.getRenderTarget()
      yield* few(list, (things) => on(target, () => renderer.compile(things, mirror.camera, world)), (things) => kinds(things, used, next))
      trials.push([next, mirror.camera, lights, target])
    }
    yield* made()
    for (const trial of trials) yield* tried(...trial)
  }
  function* everything(camera, { drive, arrive }) {
    if (parallel) yield* around(camera, drive?.())
    arrive.drive()
    // One new thing at a time.
    yield* pause(arrive.rest)
    if (yield* turn(arrive, 'shadows')) {
      if (parallel && renderer.shadowMap.enabled) yield* shadows(camera)
      arrive.shadows()
      arrive.done?.('shadows')
    }
    yield* pause(arrive.rest)
    if (yield* turn(arrive, 'reflections')) {
      if (parallel) yield* reflections(camera)
      arrive.reflections()
      arrive.done?.('reflections')
    }
  }
  // A phone gets one extra after another, and goes without some, see extras.js.
  function* turn({ may }, name) {
    let answer
    while ((answer = may?.(name) ?? 'now') === 'later') yield
    return answer === 'now'
  }
  // The same without the preparation, each in its turn.
  function* unprepared(arrive) {
    for (const name of ['drive', 'shadows', 'reflections'])
      try {
        if (name !== 'drive' && !(yield* turn(arrive, name))) continue
        arrive[name]()
        arrive.done?.(name)
      } catch (problem) {
        console.warn(problem)
        arrive.done?.(name)
      }
  }
  function* pause(time = 700) {
    for (const start = now(); now() - start < time; ) yield
  }
  function step() {
    const start = now()
    if (tidied === false) return
    while (textures.length && now() - start < share) renderer.initTexture(textures.pop())
    if (!textures.length && sending?.next().done) sending = null
    if (now() - since > patience || (!textures.length && !sending && !programs())) {
      state = 'open'
      textures = []
      sending = null
    }
  }
  return {
    // True while the first view is being prepared. Asking moves the work along.
    get waiting() {
      if (state === 'waiting') step()
      return state === 'waiting'
    },
    get done() {
      return state === 'waiting' ? 1 - (programs() + textures.length) / total : 1
    },
    // Nothing holds a picture of the city back any more.
    get ready() {
      return state === 'open'
    },
    // Called in place of the first draw. True when the draw has to wait.
    hold(camera) {
      if (state !== 'new') return false
      state = 'waiting'
      since = now()
      submit(camera)
      if (tidy) {
        tidied = false
        tidy().finally(() => (tidied = true))
      }
      return true
    },
    // Called after every picture. Brings what the first one went without: the
    // first drive, which has cars and a view of its own, the shadows and the
    // reflections. "arrive" is told when each of them can be drawn.
    follow(camera, drive, arrive) {
      if (!drawn || following?.over) return
      following ??= everything(camera, { drive, arrive })
      try {
        if (!following.next().done) return
      } catch (error) {
        // Without the preparation they come all the same, which is better than never.
        console.warn('The rest of the city could not be prepared', error)
        following = unprepared(arrive)
        if (!following.next().done) return
      }
      following = { over: true }
    },
    // Called after every pass of the game. The one that only asked for the
    // programs has not drawn anything yet.
    drew() {
      if (state !== 'waiting') drawn = true
    },
    // There is a picture of the city now, so the loading screen may go.
    get open() {
      return drawn
    },
  }
}
