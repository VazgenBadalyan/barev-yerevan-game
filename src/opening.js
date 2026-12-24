import { BackSide, DoubleSide, FrontSide, MeshDepthMaterial, RGBADepthPacking, Sphere, Vector3, WebGLRenderTarget } from 'three'
import { spare } from './mirrorReach.js'

// The first view needs well over a hundred small graphics programs and many
// large textures. Drawing asks for them one after another, and the page stands
// still until the last one is done. Ask for all of the programs at once, so the
// browser prepares them side by side, and send the textures over a few at a
// time while they are being made. The picture that follows is the same.
const patience = 25000
const share = 14
const near = 300

// The renderer only reads these two methods from the thing it prepares.
const group = (list) => ({ traverse: (use) => list.forEach(use), traverseVisible() {} })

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

export function openingView(renderer, scene, now = () => performance.now()) {
  let state = renderer.extensions.has('KHR_parallel_shader_compile') ? 'new' : 'open',
    since = 0,
    textures = [],
    total = 1,
    drawn = false,
    paper = null,
    needed = new Set()
  // One that was thrown away meanwhile would never be ready.
  const programs = () => renderer.info.programs.filter((q) => needed.has(q) && !q.isReady()).length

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
      ;(front ? first : later).push(q)
      if (q.getRenderTarget && q.camera) mirrors.push(q)
    })
    return { first, later, mirrors }
  }
  function shadows(seen, camera) {
    const target = renderer.getRenderTarget()
    const lights = []
    scene.traverseVisible((q) => q.isLight && lights.push(q))
    // The lights alone, without the fog of the scene: that is how shadows are drawn.
    const lit = { traverseVisible: (use) => lights.forEach(use) }
    for (const light of lights) {
      const { shadow } = light
      if (!light.castShadow || !shadow || light.isPointLight) continue
      shadow.updateMatrices(light)
      const reach = shadow.getFrustum()
      const list = seen.filter((q) => q.isMesh && q.castShadow && q.layers.test(camera.layers) && (!q.frustumCulled || reach.intersectsObject(q)))
      if (!list.length) continue
      paper ??= new WebGLRenderTarget(1, 1)
      renderer.setRenderTarget(paper)
      renderer.compile(shadowed(list), camera, lit)
    }
    renderer.setRenderTarget(target)
  }
  function ask(list, cars, camera, mirrors) {
    renderer.compile(group([...list, ...cars]), camera, scene)
    // Reflections are drawn in linear colour, which takes programs of its own.
    for (const mirror of mirrors) {
      const target = renderer.getRenderTarget()
      renderer.setRenderTarget(mirror.getRenderTarget())
      renderer.compile(group(list.filter((q) => q !== mirror && q.layers.test(mirror.camera.layers))), mirror.camera, scene)
      renderer.setRenderTarget(target)
    }
  }
  function submit(camera, drive) {
    // Nothing has been drawn yet, so objects do not know where they stand.
    scene.updateMatrixWorld()
    camera.updateMatrixWorld()
    const { first, later, mirrors } = gather(camera, drive ? [camera, drive.view] : [camera])
    // Cars that are parked out of sight until the first drive.
    const cars = []
    for (const thing of drive?.cars ?? []) thing.traverseVisible((q) => q.material && cars.push(q))
    // Phones choose here what their reflections show, the lights included. Before
    // that a mirror looks unlit, and programs made for it would be the wrong ones.
    scene.onBeforeRender(renderer, scene, camera)
    ask(first, cars, camera, mirrors)
    if (renderer.shadowMap.enabled) shadows([...first, ...later], camera)
    needed = new Set(renderer.info.programs)
    // Nobody waits for these. They are made while the first picture is drawn.
    ask(later, [], camera, mirrors)
    const found = new Set()
    for (const { material } of [...later, ...first, ...cars])
      for (const one of [material].flat())
        for (const value of Object.values(one))
          if (value?.isTexture && !value.isRenderTargetTexture && value.version > 0 && value.image) found.add(value)
    textures = [...found]
    total = Math.max(1, programs() + textures.length)
  }
  function step() {
    const start = now()
    while (textures.length && now() - start < share) renderer.initTexture(textures.pop())
    if (now() - since > patience || (!textures.length && !programs())) {
      state = 'open'
      textures = []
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
    // Called in place of the first draw. True when the draw has to wait. The
    // first drive has cars and a view of its own.
    hold(camera, drive) {
      if (state !== 'new') return false
      state = 'waiting'
      since = now()
      submit(camera, drive?.())
      return true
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
