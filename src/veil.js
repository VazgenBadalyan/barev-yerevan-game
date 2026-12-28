import { camera, renderer, scene } from './engine.js'
import { seeThrough } from './seeThrough.js'

// The see-through people of the city. A browser that cannot make graphics programs on
// the side would stand still for them, so there people stay solid.
export const veil = seeThrough((things) => {
  if (!renderer.extensions.has('KHR_parallel_shader_compile')) return false
  return renderer.compileAsync({ traverse: (use) => things.forEach(use), traverseVisible() {} }, camera, scene).then(() => true)
})
