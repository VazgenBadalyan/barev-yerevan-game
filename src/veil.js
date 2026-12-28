import { camera, opening, renderer, scene } from './engine.js'
import { seeThrough } from './seeThrough.js'

// The see-through people of the city. A browser that cannot make graphics programs on
// the side would stand still for them, so there people stay solid.
export const veil = seeThrough((things) => {
  if (!renderer.extensions.has('KHR_parallel_shader_compile')) return false
  return new Promise((done) => {
    if (waiting.push({ things, done }) === 1) opening.whole().then(() => requestAnimationFrame(next))
  })
})
// One person a picture. Each request looks through the whole city for its lights.
const waiting = []
async function next() {
  const { things, done } = waiting.shift()
  if (waiting.length) requestAnimationFrame(next)
  try {
    await renderer.compileAsync({ traverse: (use) => things.forEach(use), traverseVisible() {} }, camera, scene)
    done(true)
  } catch {
    done(false)
  }
}
