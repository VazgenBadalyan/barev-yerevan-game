import * as T from 'three'
import { renderer, scene, camera, finish, opening } from './engine.js'
import { screenLike, softStreet } from './finish.js'

// Keep the face in focus and soften scenery behind a conversation. Both ways draw the
// scene exactly as while walking, or the first talk stands still until the graphics card
// has prepared every material a second time. See softStreetGLSL in finish.js.
export function portraitLens() {
  if (finish) {
    opening.whole().then(finish.ready)
    return () => {
      finish.focus = true
      try {
        renderer.render(scene, camera)
      } finally {
        finish.focus = false
      }
    }
  }
  // Phones draw straight to the screen otherwise.
  const size = new T.Vector2(),
    view = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    target = screenLike(renderer),
    plane = softStreet(target.texture, target.depthTexture, 0.45)
  opening.whole().then(() => renderer.compile(plane, view))
  return () => {
    renderer.getDrawingBufferSize(size)
    target.setSize(size.x, size.y)
    plane.material.uniforms.dot1.value.set(1 / size.x, 1 / size.y)
    plane.material.uniforms.near.value = camera.near
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(plane, view)
  }
}
