// Moving the legs of a recorded pose without letting go of the ground.
import { Quaternion, Vector3 } from 'three'

// The joints of one leg, seen from the hips: thigh, knee and ankle. See hero.js.
const leg = (side) => [new Vector3(side * 0.099, -0.012, 0.003), new Vector3(side * 0.015, -0.404, 0.009), new Vector3(side * 0.005, -0.367, -0.025)]
// The first bone of each leg, and its joints. Left, then right.
export const legs = [[10, leg(1)], [13, leg(-1)]]
export const legLength = legs[0][1][1].length() + legs[0][1][2].length()

// Where a leg is: its shoe in the space of the character, and thigh to ankle.
export function legOf(pose, at, [, knee, ankle]) {
  const thigh = pose[0].clone().multiply(pose[at]), shin = thigh.clone().multiply(pose[at + 1]), shoe = shin.clone().multiply(pose[at + 2])
  const a = knee.clone().applyQuaternion(thigh), b = ankle.clone().applyQuaternion(shin)
  return { thigh, shin, shoe, a, b, reach: a.clone().add(b) }
}

// Bends the leg until its ankle is there, seen from the thigh, and turns the shoe.
// It never stretches quite straight, a knee that locks looks like a puppet's.
export function placeFoot(pose, at, joints, goal, shoe, stretch = 0.9995) {
  const { thigh, shin, a, b } = legOf(pose, at, joints)
  const upper = a.length(), lower = b.length(), far = Math.min(goal.length(), (upper + lower) * stretch)
  const axis = a.clone().cross(b).normalize()
  const flex = Math.acos(Math.max(-1, Math.min(1, (far * far - upper * upper - lower * lower) / (2 * upper * lower))))
  shin.premultiply(new Quaternion().setFromAxisAngle(axis, flex - a.angleTo(b)))
  const reach = joints[2].clone().applyQuaternion(shin).add(a).normalize()
  const swing = new Quaternion().setFromUnitVectors(reach, goal.clone().normalize())
  thigh.premultiply(swing)
  shin.premultiply(swing)
  pose[at].copy(pose[0]).invert().multiply(thigh)
  pose[at + 1].copy(thigh).invert().multiply(shin)
  pose[at + 2].copy(shin).invert().multiply(shoe)
}

export function average(list) {
  const sum = new Quaternion(0, 0, 0, 0)
  for (const q of list) {
    const k = q.dot(list[0]) < 0 ? -1 : 1
    sum.set(sum.x + k * q.x, sum.y + k * q.y, sum.z + k * q.z, sum.w + k * q.w)
  }
  return sum.normalize()
}
