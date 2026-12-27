// Our player at the wheel of the Niva, in the place of nivaSeat.js, which knows the
// bones of the earlier figure. A second body of the same figure that never walks.
import * as T from 'three'
import { nivaWheel } from './niva.js'

const at = new T.Vector3(),
  to = new T.Vector3(),
  turn = new T.Quaternion(),
  above = new T.Quaternion()

// Turns a joint so that the next one lies in this direction of the root.
function aim(root, joint, next, way) {
  joint.parent.updateWorldMatrix(true, false)
  joint.parent.getWorldQuaternion(above).invert()
  root.getWorldQuaternion(turn)
  to.copy(way).applyQuaternion(turn).applyQuaternion(above).normalize()
  joint.quaternion.setFromUnitVectors(at.copy(next.position).normalize(), to)
  joint.updateWorldMatrix(false, true)
}
const place = (root, joint) => root.worldToLocal(joint.getWorldPosition(new T.Vector3()))

export function heroSeat({ root, named }) {
  root.name = 'Aram at the wheel'
  const [x, y, z] = nivaWheel
  root.position.set(x, y - 0.32, z - 0.495)
  root.scale.setScalar(0.855)
  // Leaning to the wheel, the eyes on the road.
  named.Spine.rotation.x = 0.2
  named.Chest.rotation.x = 0.05
  named.Head.rotation.x = -0.25
  root.updateMatrixWorld(true)
  for (const s of [1, -1]) {
    const side = s > 0 ? '_L' : '_R',
      part = (name) => named[name + side]
    part('UpperLeg').rotation.x = -1.81
    part('LowerLeg').rotation.x = 0.59
    part('Foot').rotation.x = 1.12
    // The palm goes to the rim, the elbow hangs down and a little outwards.
    const upper = part('UpperArm'),
      lower = part('LowerArm'),
      hand = part('Hand'),
      from = place(root, upper),
      rim = new T.Vector3(x + s * 0.175, y - 0.005, z - 0.085).sub(root.position).divideScalar(0.855),
      way = rim.sub(from),
      a = lower.position.length(),
      b = hand.position.length(),
      far = Math.min(way.length(), (a + b) * 0.995)
    way.normalize()
    const down = new T.Vector3(s * 0.45, -1, -0.1)
    down.addScaledVector(way, -down.dot(way)).normalize()
    const cos = (a * a + far * far - b * b) / (2 * a * far),
      elbow = way.clone().multiplyScalar(cos).addScaledVector(down, Math.sqrt(1 - cos * cos)),
      wrist = way.clone().multiplyScalar(far).addScaledVector(elbow, -a)
    aim(root, upper, lower, elbow)
    aim(root, lower, hand, wrist)
    part('Fingers').rotation.z = -s * 0.85
    part('Tips').rotation.z = -s * 0.8
  }
  root.updateMatrixWorld(true)
  return root
}
