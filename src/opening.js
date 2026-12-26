import { Sphere } from 'three'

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

export function openingView(renderer, scene, now = () => performance.now()) {
  let state = renderer.extensions.has('KHR_parallel_shader_compile') ? 'new' : 'open',
    since = 0,
    textures = [],
    total = 1,
    drawn = false
  const programs = () => renderer.info.programs.filter((q) => !q.isReady()).length

  // Everything around the player, also behind the camera: reflections and the
  // first turn or drive need it a moment later.
  function gather(camera, extra) {
    const seen = new Set(),
      mirrors = []
    const eye = camera.position,
      ball = new Sphere()
    scene.traverseVisible((q) => {
      if (!q.material || !q.layers.test(camera.layers)) return
      if (q.frustumCulled && !q.isSprite && q.geometry) {
        if (q.boundingSphere === null) q.computeBoundingSphere()
        if (q.geometry.boundingSphere === null) q.geometry.computeBoundingSphere()
        ball.copy(q.boundingSphere || q.geometry.boundingSphere).applyMatrix4(q.matrixWorld)
        if (ball.center.distanceTo(eye) - ball.radius > near) return
      }
      seen.add(q)
      if (q.getRenderTarget && q.camera) mirrors.push(q)
    })
    // Cars that are parked out of sight until the first drive.
    for (const thing of extra) thing.traverse((q) => q.material && seen.add(q))
    return { seen: [...seen], mirrors }
  }
  function submit(camera, extra) {
    // Nothing has been drawn yet, so objects do not know where they stand.
    scene.updateMatrixWorld()
    camera.updateMatrixWorld()
    const { seen, mirrors } = gather(camera, extra)
    renderer.compile(group(seen), camera, scene)
    // Reflections are drawn in linear colour, which takes programs of its own.
    const target = renderer.getRenderTarget()
    for (const mirror of mirrors) {
      renderer.setRenderTarget(mirror.getRenderTarget())
      renderer.compile(group(seen.filter((q) => q !== mirror)), mirror.camera, scene)
    }
    renderer.setRenderTarget(target)
    const found = new Set()
    for (const { material } of seen)
      for (const one of [material].flat())
        for (const value of Object.values(one))
          if (value?.isTexture && !value.isRenderTargetTexture && value.version > 0 && (value.source?.painted || value.image)) found.add(value)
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
    // Called in place of the first draw. True when the draw has to wait.
    hold(camera, extra = []) {
      if (state !== 'new') return false
      state = 'waiting'
      since = now()
      submit(camera, extra)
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
