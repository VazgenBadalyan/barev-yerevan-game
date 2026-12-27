import { Quaternion, Vector3 } from 'three'

// The recorded jog is that of an athlete: the chest turns 41 degrees to each side
// and the hips go up and down by 10 cm. He jogs whenever a player just walks through
// the city, and seen from behind for minutes that was far too much. This keeps the
// steps and the arms, and calms the body above them.
const up = new Vector3(0, 1, 0), front = new Vector3(0, 0, 1)

// The joints of one leg, seen from the hips: thigh, knee and ankle. See hero.js.
const leg = (side) => [new Vector3(side * 0.099, -0.012, 0.003), new Vector3(side * 0.015, -0.404, 0.009), new Vector3(side * 0.005, -0.367, -0.025)]
const legs = [[10, leg(1)], [13, leg(-1)]]

function average(list) {
  const sum = new Quaternion(0, 0, 0, 0)
  for (const q of list) {
    const k = q.dot(list[0]) < 0 ? -1 : 1
    sum.set(sum.x + k * q.x, sum.y + k * q.y, sum.z + k * q.z, sum.w + k * q.w)
  }
  return sum.normalize()
}

// Moves the ankle up by this much and leaves the shoe turned as it was.
function bend(pose, at, [hip, knee, ankle], rise) {
  const thigh = pose[0].clone().multiply(pose[at]), shin = thigh.clone().multiply(pose[at + 1]), shoe = shin.clone().multiply(pose[at + 2])
  const a = knee.clone().applyQuaternion(thigh), b = ankle.clone().applyQuaternion(shin)
  const goal = a.clone().add(b).addScaledVector(up, rise), upper = a.length(), lower = b.length()
  const far = Math.min(goal.length(), (upper + lower) * 0.9995)
  const axis = a.clone().cross(b).normalize()
  const flex = Math.acos(Math.max(-1, Math.min(1, (far * far - upper * upper - lower * lower) / (2 * upper * lower))))
  shin.premultiply(new Quaternion().setFromAxisAngle(axis, flex - a.angleTo(b)))
  const reach = ankle.clone().applyQuaternion(shin).add(a).normalize()
  const swing = new Quaternion().setFromUnitVectors(reach, goal.normalize())
  thigh.premultiply(swing)
  shin.premultiply(swing)
  pose[at].copy(pose[0]).invert().multiply(thigh)
  pose[at + 1].copy(thigh).invert().multiply(shin)
  pose[at + 2].copy(shin).invert().multiply(shoe)
}

// turn and bounce: how much of the recorded movement is left, from 0 to 1. swing: how
// much more the arms do by themselves, because the chest no longer carries them.
// tuck: how much closer to the body they are, in radians.
export function steadyRun({ poses, hips }, { turn, bounce, swing, tuck }) {
  const spine = poses.map((p) => p[0].clone().multiply(p[1])), chest = poses.map((p, i) => spine[i].clone().multiply(p[2])),
    head = poses.map((p, i) => chest[i].clone().multiply(p[3])),
    calm = (list) => {
      const middle = average(list)
      return list.map((q) => middle.clone().slerp(q, turn))
    },
    [low, high] = [calm(spine), calm(chest)],
    level = hips.reduce((sum, y) => sum + y, 0) / hips.length,
    arms = [[4, -tuck], [7, tuck]].map(([at, angle]) => {
      const list = poses.map((p) => p[at]), middle = average(list), closer = new Quaternion().setFromAxisAngle(front, angle)
      return [at, list.map((q) => middle.clone().slerp(q, swing).premultiply(closer))]
    }),
    height = hips.map((y) => level + (y - level) * bounce)
  return {
    hips: height,
    poses: poses.map((p, i) => {
      const pose = p.map((q) => q.clone())
      pose[1].copy(p[0]).invert().multiply(low[i])
      pose[2].copy(low[i]).invert().multiply(high[i])
      pose[3].copy(high[i]).invert().multiply(head[i])
      for (const [at, list] of arms) pose[at].copy(list[i])
      for (const [at, joints] of legs) bend(pose, at, joints, hips[i] - height[i])
      return pose
    }),
  }
}
