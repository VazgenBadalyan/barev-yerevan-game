// Through the city he covers 3.86 m a second, which a real person can only just walk.
// A jog looked wrong for somebody who strolls past the shops, so this stretches the
// recorded walk to that speed: longer steps, less time on each foot, and arms that swing
// along. Nothing slides: while a shoe is down it moves exactly as in the recording.
import { Euler, Quaternion, Vector3 } from 'three'
import { average, legLength, legOf, legs, placeFoot } from './legReach.js'

const TAU = 2 * Math.PI
const up = new Vector3(0, 1, 0)
const mix = (a, b, t) => a + t * (b - a)
const ease = (t) => t * t * (3 - 2 * t)
const soft = (t) => ease(Math.min(1, Math.max(0, t)))
const about = (x, y, z) => new Quaternion().setFromEuler(new Euler(x, y, z))
// How high the ankle is above the ground while he stands, see hero.js.
const lift = 0.067

// from and to: metres per stride in the recording and here. lands and leaves: when the left
// shoe touches the ground in the recording. down: the part of a stride it is there now. roll: how much further the heel comes
// up before the toes leave, so that a long step needs no bent knees. frames: poses per
// stride.
export function briskWalk(gait, { from, to, lands, leaves, down, roll, high, turn, swing, bend, lean, hipTurn, bounce, frames = 64 }) {
  const length = gait.poses.length
  const sample = (phase, of) => {
    const x = (((phase % 1) + 1) % 1) * length, i = Math.floor(x) % length
    return of(i, (i + 1) % length, x - Math.floor(x))
  }
  const poseAt = (phase) => sample(phase, (i, j, t) => gait.poses[i].map((q, k) => q.clone().slerp(gait.poses[j][k], t)))
  const hipsAt = (phase) => sample(phase, (i, j, t) => mix(gait.hips[i], gait.hips[j], t))

  // The way of the left shoe through one stride of the recording, over the ground.
  const steps = 512, way = []
  for (let i = 0; i <= steps; i++) {
    const phase = lands + i / steps, pose = poseAt(phase), { reach, shoe } = legOf(pose, ...legs[0])
    const hip = legs[0][1][0].clone().applyQuaternion(pose[0])
    const more = roll * soft((phase - lands) / (leaves - lands) * 2 - 1) * (1 - soft((phase - leaves) / 0.2))
    // Around the toes, which stay where they are.
    const toes = new Vector3(0, -0.096, 0.239).applyQuaternion(shoe)
    shoe.premultiply(about(more, 0, 0))
    toes.sub(new Vector3(0, -0.096, 0.239).applyQuaternion(shoe))
    way.push({ z: reach.z + hip.z + from * phase + toes.z, y: reach.y + hip.y + hipsAt(phase) - lift + toes.y, shoe })
  }
  const at = (phase) => {
    const x = Math.min(1, Math.max(0, phase)) * steps, i = Math.min(steps - 1, Math.floor(x)), t = x - i
    return { z: mix(way[i].z, way[i + 1].z, t), y: mix(way[i].y, way[i + 1].y, t), shoe: way[i].shoe.clone().slerp(way[i + 1].shoe, t) }
  }
  const was = leaves - lands, touch = at(1), off = at(was)
  const flown = touch.z - off.z, further = to - (from - flown)
  // The same shoe here. In the air it goes further, lower and less steeply.
  function shoeAt(phase) {
    phase -= Math.floor(phase)
    if (phase < down) {
      const here = at((phase / down) * was)
      return { ...here, down: true }
    }
    const u = (phase - down) / (1 - down), here = at(was + u * (1 - was)), flat = off.shoe.clone().slerp(touch.shoe, ease(u)),
      line = mix(off.y, touch.y, ease(u)), k = mix(1, high, Math.sin(Math.PI * u))
    return { z: off.z + ((here.z - off.z) / flown) * further, y: line + (here.y - line) * k, shoe: flat.slerp(here.shoe, k) }
  }
  const foot = (phase) => {
    const s = shoeAt(phase)
    s.z -= to * (phase - Math.floor(phase))
    return s
  }

  // The trunk and the arms keep their time, with a bit more of everything.
  const trunk = Array.from({ length: frames }, (_, i) => poseAt(i / frames))
  const middle = Array.from({ length: 16 }, (_, k) => average(trunk.map((p) => p[k])))
  // Spine and chest are steadied against the street, not against the hips, or every tilt
  // of the hips would throw the head from side to side.
  const calm = (list) => {
    const mean = average(list)
    return list.map((q) => mean.clone().slerp(q, turn))
  }
  const spine = trunk.map((p) => p[0].clone().multiply(p[1])), chest = spine.map((q, i) => q.clone().multiply(trunk[i][2])),
    head = chest.map((q, i) => q.clone().multiply(trunk[i][3])), spineCalm = calm(spine), chestCalm = calm(chest)
  const poses = trunk.map((p, i) => {
    const pose = p.map((q) => q.clone())
    const side = Math.cos((TAU * i) / frames)
    pose[0].premultiply(new Quaternion().setFromAxisAngle(up, -hipTurn * side))
    // The shoulders turn against the hips.
    const forward = about(lean, hipTurn * 0.7 * side, 0), below = forward.clone().multiply(spineCalm[i]), above = forward.clone().multiply(chestCalm[i])
    pose[1].copy(pose[0]).invert().multiply(below)
    pose[2].copy(below).invert().multiply(above)
    // He looks where he goes.
    pose[3].copy(above).invert().multiply(head[i])
    for (const k of [4, 7]) {
      pose[k].copy(middle[k].clone().slerp(p[k], swing))
      pose[k + 1].copy(middle[k + 1].clone().slerp(p[k + 1], swing)).multiply(about(-bend, 0, 0))
    }
    return pose
  })

  // The middle of a long step is between the feet, so that neither leg has to stretch
  // more than the other. The hips sink after each touch and rise over the standing leg.
  const hipOf = (i, side) => legs[side][1][0].clone().applyQuaternion(poses[i][0])
  const wave = (i) => -Math.cos(2 * TAU * (i / frames - 0.03))
  const most = legLength * 0.992
  const room = (shift) => Math.min(...poses.map((_, i) => Math.min(...[0, 1].map((side) => {
    const s = foot(i / frames + side * 0.5)
    if (!s.down) return Infinity
    const hip = hipOf(i, side), z = s.z + shift - hip.z
    return s.y + lift + Math.sqrt(Math.max(0, most * most - z * z)) - hip.y - bounce * wave(i)
  }))))
  let shift = 0
  for (let k = -30; k <= 30; k++) if (room(k / 200) > room(shift)) shift = k / 200
  const level = room(shift), hips = poses.map((_, i) => level + bounce * wave(i))

  poses.forEach((pose, i) => legs.forEach(([at, joints], side) => {
    const s = foot(i / frames + side * 0.5), hip = hipOf(i, side), sideways = legOf(pose, at, joints).reach.x
    // The right shoe is the mirror image of the left one.
    const shoe = side ? new Quaternion(s.shoe.x, -s.shoe.y, -s.shoe.z, s.shoe.w) : s.shoe
    placeFoot(pose, at, joints, new Vector3(sideways, s.y + lift - hips[i] - hip.y, s.z + shift - hip.z), shoe, 0.995)
  }))
  return { poses, hips }
}
