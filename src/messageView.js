import { PerspectiveCamera } from 'three'
import { aragatsOrigin, onAragats, toAragats } from './aragatsSpot.js'

// What the bubbles need to know about the place around you: where the camera is, how high
// the ground lies and what hides a bubble. That is Yerevan, or Mount Aragats while you are
// there. Vector3.project() takes it for a camera.
// camera, floor(x, z, y) and clear(dir, far) describe a place. clear: nothing stands
// between its camera and a bubble that far away.
export function messageView(city) {
  const moved = new PerspectiveCamera()
  let mountain = null
  const eye = () => (mountain ? moved : city.camera)
  return {
    get position() {
      return eye().position
    },
    get matrixWorldInverse() {
      return eye().matrixWorldInverse
    },
    get projectionMatrix() {
      return eye().projectionMatrix
    },
    get onMountain() {
      return !!mountain
    },
    // The mountain has a scene and metres of its own. Its camera is moved to where the
    // mountain lies on the map of the messages. Without a place you are back in Yerevan.
    follow(place) {
      mountain = place
      if (!place) return
      const { camera } = place
      moved.position.copy(camera.position)
      moved.position.x += aragatsOrigin.x
      moved.position.z += aragatsOrigin.z
      moved.quaternion.copy(camera.quaternion)
      moved.projectionMatrix.copy(camera.projectionMatrix)
      moved.updateMatrixWorld()
    },
    // Changes when other streets are loaded.
    get region() {
      return mountain ? null : city.region?.()
    },
    // A message of the other place is far out of sight, whatever its height.
    floor(x, z, y) {
      if (onAragats({ x, z }) !== !!mountain) return 0
      if (!mountain) return city.floor(x, z, y)
      const q = toAragats({ x, z })
      return mountain.floor(q.x, q.z)
    },
    clear: (dir, far) => (mountain || city).clear(dir, far),
  }
}
