import { Quaternion, Vector3 } from 'three'
import { average, legOf, legs, placeFoot } from './legReach.js'

// The recorded jog is that of an athlete: the chest turns 41 degrees to each side
// and the hips go up and down by 10 cm. Seen from behind that is far too much. This
// keeps the steps and the arms, and calms the body above them.
const front = new Vector3(0, 0, 1)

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
      for (const [at, joints] of legs) {
        // The shoes stay where they were, whatever the hips do.
        const { reach, shoe } = legOf(pose, at, joints)
        reach.y += hips[i] - height[i]
        placeFoot(pose, at, joints, reach, shoe)
      }
      return pose
    }),
  }
}
