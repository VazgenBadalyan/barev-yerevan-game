import * as T from 'three'

// Bends an arm or a leg so that its end comes to a place: upper and lower are the two
// joints, end the wrist or ankle. The bend points towards `pole`. Everything is in the world,
// and what is above the upper joint must be up to date.
const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), way = new T.Vector3(), side = new T.Vector3(), bend = new T.Vector3()
const by = new T.Quaternion(), above = new T.Quaternion(), own = new T.Quaternion()
function swing(joint, from, to) {
  by.setFromUnitVectors(from.normalize(), to.normalize())
  joint.getWorldQuaternion(own).premultiply(by)
  joint.quaternion.copy(joint.parent.getWorldQuaternion(above).invert()).multiply(own)
  joint.updateMatrixWorld(true)
}
export function reachFor(upper, lower, end, target, pole) {
  upper.updateMatrixWorld(true)
  a.setFromMatrixPosition(upper.matrixWorld)
  b.setFromMatrixPosition(lower.matrixWorld)
  c.setFromMatrixPosition(end.matrixWorld)
  const l1 = a.distanceTo(b), l2 = b.distanceTo(c)
  way.subVectors(target, a)
  const far = Math.min(way.length(), (l1 + l2) * 0.998)
  way.normalize()
  const cos = Math.min(1, Math.max(-1, (l1 * l1 + far * far - l2 * l2) / (2 * l1 * far)))
  side.copy(pole).addScaledVector(way, -pole.dot(way)).normalize()
  bend.copy(way).multiplyScalar(cos * l1).addScaledVector(side, Math.sqrt(1 - cos * cos) * l1)
  const goal = way.multiplyScalar(far).add(a).clone()
  swing(upper, b.sub(a), bend)
  b.setFromMatrixPosition(lower.matrixWorld)
  c.setFromMatrixPosition(end.matrixWorld)
  swing(lower, c.sub(b), goal.sub(b))
}
// Turns a joint so that it looks this way in the world.
export function face(joint, turned) {
  joint.quaternion.copy(joint.parent.getWorldQuaternion(above).invert()).multiply(turned)
  joint.updateMatrixWorld(true)
}
