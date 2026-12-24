import { pictured } from './paintLater.js'

// Queue one operation per frame on approach. Work on the material and
// texture objects that the actual venue uses, never a duplicate render.
// After a teleport the regular renderer handles the entire visible venue.
export function venuePrep(renderer, camera, scene, root, limit, mirror) {
  let finished = false
  let queue = null
  const parallel = renderer.extensions.has('KHR_parallel_shader_compile')
  function prepare() {
    const programs = new Set(),
      textures = new Set(),
      steps = []
    root.traverse((obj) => {
      const m = obj.material
      if (!obj.isMesh || !m || Array.isArray(m)) return
      for (const key of ['map', 'normalMap', 'emissiveMap', 'metalnessMap', 'roughnessMap', 'alphaMap']) {
        const map = m[key]
        if (pictured(map) && !map.isVideoTexture && !map.isRenderTargetTexture) textures.add(map)
      }
      if (!parallel) return
      const key = [
        m.type,
        m.customProgramCacheKey(),
        m.side,
        !!m.transparent,
        !!m.vertexColors,
        !!m.map,
        !!m.normalMap,
        !!m.emissiveMap,
        !!m.roughnessMap,
        !!m.alphaTest,
        !!obj.isInstancedMesh,
        !!obj.instanceColor,
        !!obj.isSkinnedMesh,
        !!obj.morphTargetInfluences,
      ].join(',')
      if (programs.has(key)) return
      programs.add(key)
      steps.push([obj, false])
      if (mirror) steps.push([obj, true])
    })
    for (const texture of textures) steps.push([texture])
    return steps
  }
  return (distance) => {
    if (finished || distance > limit + 205) return
    if (distance < limit) {
      queue = null
      finished = true
      return
    }
    queue ??= prepare()
    const step = queue.shift()
    if (!step) {
      queue = null
      finished = true
      return
    }
    const [value, reflection] = step
    if (reflection === undefined) {
      renderer.initTexture(value)
    } else if (!reflection) {
      renderer.compile(value, camera, scene)
    } else {
      const prev = renderer.getRenderTarget()
      try {
        renderer.setRenderTarget(mirror.getRenderTarget())
        renderer.compile(value, mirror.camera, scene)
      } finally {
        renderer.setRenderTarget(prev)
      }
    }
  }
}
