import { mirrored } from './finer.js'
// Reflection targets use linear colour and different shader variants from the
// main frame. Queue representative objects, never a copy of the city or a
// second render. The renderer keeps its ordinary program cache.
const samples = []
export function prepareReflection(...objects) {
  samples.push(...objects)
}
export function reflectionPrep(renderer, mirror, scene) {
  if (!renderer.extensions.has('KHR_parallel_shader_compile')) return () => {}
  let next = 0.71
  return (distance, t) => {
    if (!mirrored.value || !samples.length || distance > 415 || t < next) return
    const target = renderer.getRenderTarget()
    try {
      renderer.setRenderTarget(mirror.getRenderTarget())
      // On parallel drivers, submit just this object's programs. No readiness
      // polling is necessary, the normal draw will use them when it arrives.
      renderer.compile(samples.shift(), mirror.camera, scene)
    } finally {
      renderer.setRenderTarget(target)
    }
    next = t + 0.154
  }
}
