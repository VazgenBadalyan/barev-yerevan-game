// Small things that all sculptors of animals need.
import { Clay } from './clay.mjs'
import { fourLegs } from '../../src/animalRig.js'

export const clamp = (v) => Math.max(0, Math.min(1, v))
// An eye: "ring" (zone x) is 0 in the middle of the pupil and 1 at the edge.
export function ball(at, r, joint, what, look) {
  const clay = new Clay().ball(at, r, { joint }), l = Math.hypot(...look)
  return { clay, cell: r / 5, faces: [120, 40, 12], stuff: what, joint, paint: (p) => ({ zone: [clamp(Math.acos(Math.max(-1, Math.min(1, look.reduce((s, v, k) => s + (v / l) * (p[k] - at[k]), 0) / r))) / 1.2), 0, 0, 0] }) }
}
// Joints of the left side stand for both.
export function named(joints) {
  return fourLegs.names.map((n) => {
    if (joints[n]) return joints[n]
    const [x, y, z] = joints[n.slice(0, -1)]
    return [n.endsWith('R') ? -x : x, y, z]
  })
}
