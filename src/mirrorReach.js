import { Box3, Sphere, Vector3 } from 'three'

// A mirror of flat water cuts its picture off at the surface. That also tilts the
// far end of what it sees, and it used to draw the other half of the map, seven
// kilometres away. Leave out what the camera itself is too far away to show, and
// what lies under the water: lawns, paving and roads beside a raised pool.
export const spare = 60
const blade = 0.15 // grass grows in the shader, over the shape that is known here
export function mirrorReach(scene, now = () => performance.now()) {
  const eye = new Vector3(Infinity, Infinity, Infinity),
    ball = new Sphere(),
    box = new Box3(),
    hidden = []
  let far = 0,
    last = -Infinity,
    water = -Infinity,
    beyond = [],
    under = []
  function away(q, from) {
    // Not measured yet. The renderer does that when it first draws it.
    const own = q.boundingSphere ?? q.geometry.boundingSphere
    if (!own) return 0
    ball.copy(own).applyMatrix4(q.matrixWorld)
    return ball.center.distanceTo(from) - ball.radius
  }
  // How high something flat reaches. Infinity for all that is not known for sure.
  function top(q) {
    if (q.userData.top !== undefined) return q.userData.top
    const { geometry, matrixWorld } = q, own = geometry.boundingSphere
    if (!own || !q.isMesh || q.isInstancedMesh || q.isSkinnedMesh) return Infinity
    // The middle lies halfway up, so most of the city is out already.
    if (box.min.copy(own.center).applyMatrix4(matrixWorld).y > water) return Infinity
    if (!geometry.boundingBox) {
      const { position } = geometry.attributes
      if (!position.array?.length) return Infinity
      geometry.computeBoundingBox()
    }
    return box.copy(geometry.boundingBox).applyMatrix4(matrixWorld).max.y
  }
  function look(camera, level) {
    const time = now()
    if (far === camera.far && water === level && time - last < 5000 && eye.distanceTo(camera.position) < spare * 0.8) return
    far = camera.far
    water = level
    last = time
    eye.copy(camera.position)
    beyond = []
    under = []
    scene.traverseVisible((q) => {
      if (!q.geometry || q.children.length) return
      if (q.frustumCulled && away(q, eye) > far + spare) beyond.push(q)
      else if (top(q) + blade < water) under.push([q, q.geometry, q.matrixWorld.elements[13]])
    })
  }
  return (camera, draw, level = -Infinity) => {
    look(camera, level)
    for (const [q, geometry, y] of under)
      // The same mesh may be laid out somewhere else since the last look.
      if (q.visible && (q.userData.top === undefined ? q.geometry === geometry && q.matrixWorld.elements[13] === y : top(q) + blade < level)) {
        q.visible = false
        hidden.push(q)
      }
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
