import { BackSide, Camera, DoubleSide, FrontSide, InstancedMesh, Mesh, MeshDepthMaterial, RGBADepthPacking, Scene, Sphere, Vector3, Vector4, WebGLRenderTarget } from 'three'
import { spare } from './mirrorReach.js'
import { soon } from './finer.js'
import { pictured } from './paintLater.js'
import { hairOf } from './peopleHair.js'
import { firstSight, plain, worthAsking } from './firstSight.js'

// The first view needs many small graphics programs and large textures. Drawing
// asks for them one after another, and the page stands still until the last one
// is done. Ask for all of the programs at once, so the browser prepares them side
// by side, and send the textures over a few at a time while they are being made.
// The city opens as soon as that one picture can be drawn, with what shows in it, see
// firstSight.js. Everything else, what stands behind the houses or behind the player,
// the first drive, the shadows and the reflections, is prepared in the same way while
// people already look around.
const patience = 25000
// After this long nobody waits for pigeons and flower pots any more. They follow.
const brief = 8000
// A very slow computer opens after "patience" with most of the picture. Waiting for a
// program by drawing with it would stop the whole page.
const most = 0.75
const longest = 60000
// So many programs at once while people play, like in cityPrep.js.
const cores = globalThis.navigator?.hardwareConcurrency ?? 4
const atOnce = cores > 4 ? 4 : 2
const share = 14
const near = 300
// While people walk, a frame gives this many milliseconds to what follows.
const spareTime = 5
const handful = 6
// The first use of a program makes the graphics chip wait too. So many per frame.
const fresh = 2
const nothing = () => {}
const eye = new Camera()
// The name of a thing, or of the first one around it that has a name.
const called = (q) => (q ? q.name || called(q.parent) : 'something without a name')

// The renderer only reads these two methods from the thing it prepares. done hears of
// each right after its turn.
const group = (list, done = nothing) => ({ list, traverse: (use) => list.forEach((q) => (use(q), done(q))), traverseVisible() {} })

// A surface that single things and many copies share has a program for each way of using
// it. The renderer only tells which one came last.
const use = (q) => (q.isInstancedMesh ? (q.instanceColor ? 3 : 1) : 0) | (q.isBatchedMesh ? (q.colorTexture ? 12 : 4) : 0) | (q.isSkinnedMesh ? 16 : 0) | (q.morphTargetInfluences ? 32 : 0) | (q.geometry?.attributes?.color?.itemSize === 4 ? 64 : 0)
const usedLike = (p, q) => !!p.instancing === !!q.isInstancedMesh && !!p.instancingColor === !!(q.isInstancedMesh && q.instanceColor) && !!p.batching === !!q.isBatchedMesh && !!p.skinning === !!q.isSkinnedMesh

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
    drawn = false, // something, perhaps a room or the mountain
    begun = false, // the city itself
    openedAt = 0,
    following = null,
    tidied = null,
    sending = null,
    needed = new Set(),
    little = new Set(), // programs of the first picture that draw only small things
    beginning = null,
    filling = null,
    rounds = 3, // so often it looks for what turned up meanwhile
    foretold = null // how well the early ones fitted
  const sight = firstSight(renderer, now),
    out = new Set(), // things of the city that stay out of its pictures for now
    needs = new Map(), // which programs a thing of the first picture is drawn with
    told = new Set(), // programs that were asked for before the city stood
    cuts = [],
    also = [],
    after = [],
    greeting = [],
    settling = [],
    // What each surface is drawn with, for every way it is used.
    looks = new WeakMap()
  function remember(q, material = q.material) {
    for (const m of [material].flat()) {
      const program = m && renderer.properties?.get(m).currentProgram
      if (!program) continue
      if (!looks.has(m)) looks.set(m, new Map())
      looks.get(m).set(use(q), program)
    }
  }
  function programFor(q, material) {
    const known = looks.get(material)?.get(use(q))
    if (known) return known
    const own = renderer.properties?.get(material)
    return own?.currentProgram && usedLike(own, q) ? own.currentProgram : undefined
  }
  // Drawing with a program that is not ready stops the whole page until it is. In the
  // first moments, while much of the city turns up, such a thing stays out of the
  // picture and is asked for, see fill. Later everything is prepared ahead of time.
  let careful = parallel
  const draw = renderer.renderBufferDirect
  if (careful && draw)
    renderer.renderBufferDirect = function (camera, world, geometry, material, thing, group) {
      if (careful && world === scene && state === 'open') {
        if (out.has(thing)) return
        // Without the answer of such a box a house in plain sight would be left out.
        const program = !thing.asks && programFor(thing, material)
        if (!thing.asks && (!program || !(known.has(program) || program.isReady()))) return void out.add(thing)
        draw.call(renderer, camera, world, geometry, material, thing, group)
        return remember(thing, material)
      }
      return draw.call(renderer, camera, world, geometry, material, thing, group)
    }
  // Everything may be drawn, whatever it takes.
  function trust() {
    careful = false
    out.clear()
    cuts.length = 0
    filling = null
    for (const one of also) one.trust?.()
  }
  // After the graphics were gone nothing is ready, and waiting for it would leave the
  // city empty. So it comes back at once, as it always did.
  renderer.domElement?.addEventListener('webglcontextrestored', trust)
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
  function gather(camera, views, hair = true) {
    const first = [],
      later = [],
      mirrors = []
    const eye = camera.position,
      ball = new Sphere(),
      way = camera.getWorldDirection(new Vector3()),
      shown = views.map(ahead)
    scene.traverseVisible((q) => {
      if (!q.material || !q.layers.test(camera.layers)) return
      let front = true
      if (q.frustumCulled && !q.isSprite && q.geometry) {
        if (q.boundingSphere === null) q.computeBoundingSphere()
        if (q.geometry.boundingSphere === null) q.geometry.computeBoundingSphere()
        ball.copy(q.boundingSphere || q.geometry.boundingSphere).applyMatrix4(q.matrixWorld)
        const away = ball.center.distanceTo(eye) - ball.radius
        // The picture ends at a plane. The corners of a hillside reach further in.
        const deep = Math.min(away, ball.center.clone().sub(eye).dot(way) - ball.radius)
        front = deep < camera.far + spare && shown.some((see) => see(ball))
        if (!front && away > near) return
      }
      const list = front ? first : later, strands = hair && hairOf(q)
      list.push(q)
      if (strands) list.push(strands)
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
  const programsOf = (q) => [q, hairOf(q)].filter(Boolean).flatMap((one) => [one.material].flat().flatMap((m) => (m && programFor(one, m)) ?? []))
  // Asks for the programs of these things. Each of them belongs to somebody.
  function ask(things, camera, world = scene) {
    const before = renderer.info.programs.length
    renderer.compile(group(things.flatMap((q) => hairOf(q) ?? []).concat(things), (q) => remember(q)), camera, world)
    return [...renderer.info.programs.slice(before), ...things.flatMap(programsOf)]
  }
  // Up to the first picture. A step lasts one picture of the loading screen.
  function* begin(camera, all, first) {
    const lights = lamps(), world = lit(lights)
    const wait = (things, small = false) => {
      for (const one of ask(things, camera, world)) {
        if (!small) little.delete(one)
        else if (!needed.has(one)) little.add(one)
        needed.add(one)
      }
      for (const q of things) needs.set(q, programsOf(q))
    }
    for (const one of also) if (!one.asked) for (const program of ((one.asked = true), one.prepare(camera))) needed.add(program)
    if (sight.can) {
      const cut = [...cuts, ...sight.prepare(all.filter(worthAsking))]
      const questions = first.filter(worthAsking), sure = first.filter((q) => !worthAsking(q))
      wait(sure)
      yield
      for (const start = now(); now() - start < 3000 && cut.some((q) => !q.isReady()); ) yield
      let seen, large
      try {
        ;({ seen, large } = yield* sight.look(questions, camera, share, { all: all.filter(worthAsking), sent: (q) => sent.add(q.geometry) }))
      } catch (error) {
        console.warn('Nobody knows what shows in the first picture', error)
        seen = large = new Set(questions)
      }
      for (const q of questions) if (!seen.has(q)) out.add(q)
      first = sure.concat([...seen])
      // The large things first. The browser works through them in this order.
      for (const small of [false, true]) {
        const next = [...seen].filter((q) => large.has(q) !== small)
        while (next.length) {
          const start = now()
          do wait(next.splice(0, 4), small)
          while (next.length && now() - start < share)
          yield
        }
      }
    } else {
      wait(first)
      yield
    }
    textures = [...pictures(first.flatMap((q) => [q, hairOf(q)].filter(Boolean)))]
    total = Math.max(1, programs() + textures.length)
    sending = shapes(first)
  }

  // The shapes are sent over too, a few at a time. The renderer does that when it
  // draws something, so it draws them plainly, onto one hidden pixel.
  const sent = new WeakSet(),
    bench = new Scene(),
    paper = new WebGLRenderTarget(1, 1),
    plainly = plain({ depthTest: false, depthWrite: false }),
    shape = Object.assign(new Mesh(undefined, plainly), { frustumCulled: false })
  bench.matrixWorldAutoUpdate = false
  // Its own programs come first in the queue, or everybody would wait for them.
  if (parallel) {
    on(paper, () => renderer.compile(group([shape, new InstancedMesh(undefined, plainly, 1), ...(sight.can ? sight.samples() : [])]), eye, bench))
    needed = new Set(renderer.info.programs)
  }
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
    settle()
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
  let settled = false
  function settle() {
    settled = true
    for (const use of settling.splice(0)) use()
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
  // What the pictures go without comes in, nearest first. Every yield is a picture.
  function* fill(camera) {
    const coming = new Map(),
      ball = new Sphere(),
      world = lit(lamps())
    let queue = [],
      last = now()
    const far = (q) => {
      const round = q.boundingSphere || q.geometry?.boundingSphere
      return round ? ball.copy(round).applyMatrix4(q.matrixWorld).center.distanceTo(camera.position) - ball.radius : 0
    }
    while (out.size) {
      const start = now(),
        there = new Set(renderer.info.programs),
        making = new Set()
      for (const [q, list] of coming) {
        const missing = list.filter((one) => there.has(one) && !one.isReady())
        if (missing.length && start - last < patience) missing.forEach((one) => making.add(one))
        else {
          for (const one of list) if (there.has(one) && !known.has(one)) asked(one)
          coming.delete(q)
          out.delete(q)
          last = start
        }
      }
      if (!queue.length && out.size > coming.size) {
        const away = new Map([...out].filter((q) => !coming.has(q)).map((q) => [q, far(q)]))
        queue = [...away.keys()].sort((a, b) => away.get(a) - away.get(b))
      }
      while (queue.length && making.size < atOnce && now() - start < spareTime) {
        const q = queue.shift(),
          list = ask([q], camera, world)
        for (const picture of pictures([q, hairOf(q)].filter(Boolean))) renderer.initTexture(picture)
        for (const one of list) if (!one.isReady()) making.add(one)
        coming.set(q, list)
      }
      yield
    }
  }
  function step() {
    const start = now()
    // The programs are asked for while a phone clears up. Only the pictures wait for that.
    if (beginning) {
      if (!beginning.next().done) return
      beginning = null
    }
    if (tidied === false) return
    while (textures.length && now() - start < share) renderer.initTexture(textures.pop())
    if (!textures.length && sending?.next().done) sending = null
    const missing = programs(),
      time = now() - since
    const sentAll = !textures.length && !sending,
      large = () => [...needed].every((q) => known.has(q) || little.has(q) || !renderer.info.programs.includes(q))
    // A browser that has not told of a single one will not begin to now.
    const silent = missing === needed.size
    if (
      (sentAll && (!missing || (time > brief && large()))) ||
      (time > patience && (silent || missing <= needed.size * (1 - most))) ||
      time > longest
    ) {
      state = 'open'
      textures = []
      sending = null
      if (missing && silent) trust()
      else if (missing) for (const [q, list] of needs) if (list.some((one) => !known.has(one))) out.add(q)
      // What turned up meanwhile, like the grass, still gets its turn after "brief".
      if (missing && time > patience) rounds = 0
    }
  }
  return {
    // True while the first view is being prepared. Asking moves the work along.
    get waiting() {
      if (state === 'waiting') step()
      return state === 'waiting'
    },
    get done() {
      return state === 'waiting' ? (beginning ? 0 : 1 - (programs() + textures.length) / total) : 1
    },
    // Nothing holds a picture of the city back any more.
    get ready() {
      return state === 'open'
    },
    // Called in place of the first draw. True when the draw has to wait.
    hold(camera) {
      // Somebody may have been in a room or on the mountain before.
      if (state === 'waiting' || begun || !parallel || !rounds) return false
      // Nothing has been drawn yet, so objects do not know where they stand.
      scene.updateMatrixWorld()
      camera.updateMatrixWorld()
      const all = gather(camera, [camera], false).first
      let added = all.filter((q) => !needs.has(q) && !out.has(q))
      rounds = added.length ? rounds - 1 : 0
      if (state === 'new') since = now()
      else if (!added.length) return false
      const again = state === 'open'
      // Most of what turned up meanwhile looks like something that is there already.
      if (again) {
        const world = lit(lamps())
        for (const q of added) needs.set(q, ask([q], camera, world))
        added = added.filter((q) => needs.get(q).some((one) => !one.isReady()))
        if (!added.length) return false
      }
      state = 'waiting'
      beginning = begin(camera, all, added)
      beginning.next()
      if (again) return true
      if (tidy) {
        tidied = false
        tidy().finally(() => (tidied = true))
      }
      return true
    },
    // Whether it helps to ask before the city stands.
    get early() {
      return parallel && state === 'new' && !renderer.getContext?.().isContextLost()
    },
    // Asks for the programs of things that only look like those of the first picture, while
    // the city is still being built, see firstSurfaces.js. later: lights that come with it.
    // Nobody waits for these here: hold does, for those that the picture needs.
    foretell(things, later = []) {
      if (!this.early) return
      const own = new Set(renderer.info.programs)
      if (sight.can) cuts.push(...sight.prepare(things.filter(worthAsking)))
      for (const q of ask(things, eye, lit([...lamps(), ...later]))) if (!own.has(q)) told.add(q)
    },
    // How well that fitted the first picture: how many of its programs were asked for early,
    // who had to wait for a large one all the same, and which ones nobody needed.
    get foretold() {
      return foretold
    },
    // Programs that every picture goes through. prepare(camera) asks for them. trust() hears
    // that nobody can tell when they are ready, so there is no point in waiting.
    needs: (prepare, trust) => also.push({ prepare, trust }),
    // Called after every picture, also in a room or on a trip, because others wait for it.
    // Brings what stood out of sight in the first one.
    // Nothing of it moves the picture, so this does not wait for the hello.
    fill(camera) {
      if (!drawn) return
      if (careful && begun && (following?.over || now() - openedAt > longest * 2)) careful = false
      if (!out.size && !after.length) return
      try {
        if (out.size && !(filling ??= fill(camera)).next().done) return
      } catch (error) {
        console.warn('The rest of the first picture could not be prepared', error)
        careful = false
      }
      out.clear()
      filling = null
      for (const use of after.splice(0)) use()
    },
    get full() {
      return drawn && !out.size
    },
    // greeted: resolves with the first picture of the city.
    // whole: resolves once nothing is missing any more. What only the next minutes need asks
    // for its programs then, not while people wait for the city.
    greeted: () => (begun ? Promise.resolve() : new Promise((ok) => greeting.push(ok))),
    whole: () => (drawn && !out.size && !after.length ? Promise.resolve() : new Promise((ok) => after.push(ok))),
    // settled: resolves once everything around the player has its programs too.
    settled: () => (settled ? Promise.resolve() : new Promise((ok) => settling.push(ok))),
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
        settle()
        following = unprepared(arrive)
        if (!following.next().done) return
      }
      following = { over: true }
    },
    // Called after every pass of the game. The one that only asked for the
    // programs has not drawn anything yet.
    drew() {
      if (state === 'waiting') return
      drawn = true
      if (begun || state !== 'open') return
      begun = true
      openedAt = now()
      if (told.size) {
        const used = new Set([...needs.values()].flat())
        // Names, and not the things: those may leave with the city.
        const late = [...needs].filter(([q, list]) => q.isMesh && list.some((p) => !told.has(p)) && [q.material].flat().some((m) => !m.isShaderMaterial))
        foretold = { early: [...used].filter((p) => told.has(p)).length, needed: used.size, late: [...new Set(late.map(([q]) => called(q)))], idle: [...told].filter((p) => !used.has(p)).map((p) => p.name || p.type) }
      }
      needs.clear()
      for (const hello of greeting.splice(0)) hello()
    },
    // There is a picture of the city now, so the loading screen may go.
    get open() {
      return drawn
    },
  }
}
