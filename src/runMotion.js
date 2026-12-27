// Walking, the easy run and the sprint come from clips in Quaternius' Universal
// Animation Library (CC0), fitted to the hero's skeleton and to his speeds. Each
// has 32 poses per stride, beginning as the left foot touches down. While a shoe
// is on the ground it travels back at exactly the speed of its gait.
import { Quaternion } from 'three'
import clips from './runClips.json' with { type: 'json' }
import { briskWalk } from './briskWalk.js'
import { steadyRun } from './steadyRun.js'

const unpack = (row, i) => new Quaternion(row[i], row[i + 1], row[i + 2], row[i + 3]).normalize()
const gaits = Object.fromEntries(
  Object.entries(clips).map(([name, rows]) => [
    name,
    {
      poses: rows.map((row) => Array.from({ length: 16 }, (_, i) => unpack(row, i * 4))),
      hips: rows.map((row) => row[64] / 10000),
    },
  ]),
)
gaits.jog = steadyRun(gaits.jog, { turn: 0.25, bounce: 0.5, swing: 1.6, tuck: 0.17 })
gaits.brisk = briskWalk(gaits.walk, {
  from: 1.75, to: 2.2, lands: 0.03, leaves: 0.545, down: 0.49, roll: 0.55, high: 0.8, turn: 0.25, swing: 1.45, bend: 0.2, lean: 0.045, hipTurn: 0.1, bounce: 0.02,
})
const q = new Quaternion()
const place = (phase, length) => {
  const x = (((phase % 1) + 1) % 1) * length,
    i = Math.floor(x) % length
  return [i, (i + 1) % length, x - Math.floor(x)]
}
// Bones 4 to 9 are the arms. They may follow at their own pace.
export function gaitPose(name, bones, phase, weight, arms = weight) {
  if (weight < 0.001 && arms < 0.001) return
  const { poses } = gaits[name],
    [a, b, t] = place(phase, poses.length)
  for (let i = 0; i < 16; i++)
    bones[i].quaternion.slerp(q.slerpQuaternions(poses[a][i], poses[b][i], t), i > 3 && i < 10 ? arms : weight)
}
export function gaitHeight(name, phase) {
  const { hips } = gaits[name],
    [a, b, t] = place(phase, hips.length)
  return hips[a] + (hips[b] - hips[a]) * t
}
const smooth = (x, a, b) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// How far each gait has taken over at this speed, in metres per second. Slower
// than a stroll, the legs are solved step by step in groundStride.js.
export const gaitMix = (speed) => ({
  walk: smooth(speed, 1.1, 1.8),
  brisk: smooth(speed, 2.4, 3.4),
  jog: smooth(speed, 4.1, 5),
  sprint: smooth(speed, 5.3, 7.2),
})
// Metres covered by a left and a right step together.
export function gaitStride(speed) {
  const m = gaitMix(speed)
  const slow = Math.min(1.75, speed / (0.71 + 0.195 * speed))
  const walk = slow + (1.75 - slow) * m.walk
  const brisk = walk + (2.2 - walk) * m.brisk
  return (brisk + (2.95 - brisk) * m.jog) * (1 - m.sprint) + 4.8 * m.sprint
}
