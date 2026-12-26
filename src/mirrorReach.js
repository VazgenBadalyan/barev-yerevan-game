import { Sphere, Vector3 } from 'three'

// A mirror of flat water cuts its picture off at the surface. That also tilts the
// far end of what it sees, and it used to draw the other half of the map, seven
// kilometres away. Leave out what the camera itself is too far away to show.
export const spare = 60
export function mirrorReach(scene, now = () => performance.now()) {
  const eye = new Vector3(Infinity, Infinity, Infinity),
    ball = new Sphere(),
    hidden = []
  let far = 0,
    last = -Infinity,
    beyond = []
  function away(q, from) {
    // Not measured yet. The renderer does that when it first draws it.
    const own = q.boundingSphere ?? q.geometry.boundingSphere
    if (!own) return 0
    ball.copy(own).applyMatrix4(q.matrixWorld)
    return ball.center.distanceTo(from) - ball.radius
  }
  function look(camera) {
    const time = now()
    if (far === camera.far && time - last < 5000 && eye.distanceTo(camera.position) < spare * 0.8) return
    far = camera.far
    last = time
    eye.copy(camera.position)
    beyond = []
    scene.traverseVisible((q) => {
      if (!q.geometry || !q.frustumCulled || q.children.length) return
      if (away(q, eye) > far + spare) beyond.push(q)
    })
  }
  return (camera, draw) => {
    look(camera)
    for (const q of beyond)
      // A car or a person may have come here since the last look.
      if (q.visible && away(q, camera.position) > camera.far) {
        q.visible = false
        hidden.push(q)
      }
    try {
      draw()
    } finally {
      for (const q of hidden) q.visible = true
      hidden.length = 0
    }
  }
}
