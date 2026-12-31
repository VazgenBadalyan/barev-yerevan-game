// A trip from a district without water can reach a street fountain before
// any reflection programs have been prepared. Submit the visible materials
// in batches on approach. Keep the existing sky tint while the driver works.
export function preparePoolReflection(renderer, scene, pool, mirrored, reach = 320, now = () => performance.now()) {
  if (!renderer.extensions.has('KHR_parallel_shader_compile')) return () => {}
  const level = {value:0}
  const draw = pool.onBeforeRender
  pool.material.uniforms.mirrored = level
  let batch, finished = false, since, arrivalFrame, started
  let seen = new WeakMap()
  pool.onBeforeRender = function (...args) {
    if (!level.value) return
    // A turn after a jump can expose whole streets that were hidden
    // during the approach. Collect here, but never compile inside draw.
    if (seen) {
      const late = collect()
      seen = null
      if (late.list.length) {
        batch = late
        finished = false
        started = undefined
        level.value = 0
        return
      }
    }
    return draw.apply(this, args)
  }
  function collect() {
    const list = [], lights = []
    scene.traverseVisible(q => {
      if (q.isLight) lights.push(q)
      if (q === pool || !q.material || !q.layers.test(pool.camera.layers)) return
      if (seen?.get(q) === q.material) return
      seen?.set(q, q.material)
      list.push(q)
    })
    const world = Object.create(scene, {traverseVisible:{value:use => lights.forEach(use)}})
    return {list,world,offset:0,programs:new Set(renderer.info.programs)}
  }
  function advance() {
    const {list,world,programs} = batch
    if (batch.offset < list.length) {
      const previous = renderer.getRenderTarget()
      const start = now()
      try {
        renderer.setRenderTarget(pool.getRenderTarget())
        do {
          const slice = list.slice(batch.offset, batch.offset + 64)
          renderer.compile({traverseVisible(){}, traverse(use){slice.forEach(use)}},pool.camera,world)
          batch.offset += slice.length
        } while (batch.offset < list.length && now() - start < 2)
      } finally {
        renderer.setRenderTarget(previous)
      }
      return false
    }
    // Linking finishes in the background. Three also looks up all the
    // attributes and uniforms on first use. Spread that work out before
    // the first reflected frame. Only poll programs still in the renderer.
    const start = now()
    let ready = true
    for (const program of renderer.info.programs) {
      if (programs.has(program)) continue
      if (!program.isReady()) {
        ready = false
        continue
      }
      program.getUniforms()
      programs.add(program)
      if (now() - start >= 2) return ready && renderer.info.programs.every(p => programs.has(p))
    }
    return ready
  }
  return (distance, t) => {
    if (finished && (!seen || (mirrored.value && distance <= reach))) {
      level.value = mirrored.value * Math.min(1, Math.max(0,(t - since) * 3))
      return
    }
    if (!mirrored.value || distance > reach) {
      if (batch || finished) seen = new WeakMap()
      finished = false
      level.value = 0
      batch = arrivalFrame = started = undefined
      return
    }
    // The main camera assigns mobile scenery layers during its first pass
    // after a jump. Collect only after that pass can see the new street.
    if (renderer.info.render) {
      arrivalFrame ??= renderer.info.render.frame
      if (renderer.info.render.frame === arrivalFrame) return
    }
    batch ??= collect()
    started ??= t
    if (t - started < 2) {
      if (!advance()) return
      // Streets arrive over several frames. Take one more sample before
      // fading in. Waiting for a quiet frame can starve the reflection
      // while new pedestrians or distant houses appear on every frame.
      if (seen && !batch.followUp) {
        const late = collect()
        if (late.list.length) {
          late.followUp = true
          batch = late
          return
        }
      }
    } else seen = null
    batch = undefined
    since = t
    finished = true
  }
}
