// A trip from a district without water can reach David of Sasun before
// any reflection programs have been prepared. Submit the visible materials
// in batches on approach. Keep the existing sky tint while the driver works.
export function prepareStationPool(renderer, scene, pool, mirrored, now = () => performance.now()) {
  if (!renderer.extensions.has('KHR_parallel_shader_compile')) return () => {}
  const level = {value:0}
  const draw = pool.onBeforeRender
  pool.material.uniforms.mirrored = level
  pool.onBeforeRender = function (...args) {
    if (level.value) return draw.apply(this, args)
  }
  let batch, finished = false, since, arrivalFrame
  function collect() {
    const list = [], lights = []
    scene.traverseVisible(q => {
      if (q.isLight) lights.push(q)
      if (q !== pool && q.material && q.layers.test(pool.camera.layers)) list.push(q)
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
    if (finished) {
      level.value = mirrored.value * Math.min(1, Math.max(0,(t - since) * 3))
      return
    }
    if (!mirrored.value || distance > 320) {
      batch = arrivalFrame = undefined
      return
    }
    // The main camera assigns mobile scenery layers during its first pass
    // after a jump. Collect only after that pass can see the new street.
    if (renderer.info.render) {
      arrivalFrame ??= renderer.info.render.frame
      if (renderer.info.render.frame === arrivalFrame) return
    }
    if (!batch) {
      batch = collect()
      since = t
    }
    if (t - since < 2 && !advance()) return
    batch = undefined
    since = t
    finished = true
  }
}
