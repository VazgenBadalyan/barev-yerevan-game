// Pelvis, trunk and arms of a walk. The waves were measured on two recorded
// walks (a man and a woman) of the Rocketbox library: c and s are the cosine and
// sine of the step, zero when the left heel touches the ground.
const TAU = Math.PI * 2
const tilt = 0.055 // of the hips of somebody who stands on one leg
const mix = (a, b, t) => a + (b - a) * t
const add = (r, x, y, z) => { r.x += x; r.y += y; r.z += z }

export function walkPose(bones, cycle, amount, run, female, width = 1) {
  const c = Math.cos(TAU * cycle), s = Math.sin(TAU * cycle), a = amount
  const hipYaw = a * -(female ? 0.15 : 0.108) * c, hipRoll = a * (female ? 0.062 * s - 0.02 * c : 0.036 * s - 0.022 * c)
  const chestYaw = a * (female ? 0.05 * c + 0.09 * s : 0.1 * c + 0.03 * s) * (1 + 0.8 * run)
  add(bones.Hips.rotation, 0, hipYaw, hipRoll)
  add(bones.Spine.rotation, a * (0.024 + 0.055 * run), (chestYaw - hipYaw) * 0.5, -hipRoll * 0.62)
  add(bones.Chest.rotation, a * 0.012 * Math.cos(TAU * 2 * cycle), (chestYaw - hipYaw) * 0.5, -hipRoll * 0.3)
  // The face looks where the way goes.
  add(bones.Head.rotation, -a * (0.02 + 0.05 * run), -chestYaw * 0.86, 0)
  for (const side of [1, -1]) {
    const n = side > 0 ? '_L' : '_R', k = c * side, q = s * side
    const swing = a * width * (female ? 0.42 * k : 0.36 * k + 0.06 * q) * (1 + 0.75 * run)
    // The elbow gives way at the front of the swing and stretches behind.
    const flex = a * (mix(0.2, 1.42, run) - (female ? 0.24 : 0.16) * k - (female ? 0.1 : 0.07) * q)
    add(bones['UpperArm' + n].rotation, swing + a * 0.03, side * a * 0.05, side * a * (0.012 + 0.08 * run))
    add(bones['LowerArm' + n].rotation, -flex, -side * a * 0.1, -side * a * 0.06)
    add(bones['Hand' + n].rotation, -a * 0.06 * k, 0, 0)
    // A runner closes the hands.
    add(bones['Fingers' + n].rotation, 0, 0, -side * a * run * 0.75)
    add(bones['Tips' + n].rotation, 0, 0, -side * a * run * 0.7)
  }
}

// Somebody who stands is never quite still: breath, weight from one leg to the
// other, a look around. The hip above the loose leg sinks, the shoulders answer.
// Gives back how much of the weight is on the left leg (1) or on the right one (-1).
export function restPose(bones, { time, serial, speaking, still, mobile }) {
  const breath = Math.sin(time * 1.75), look = Math.sin(time * 0.768) + 0.5 * Math.sin(time * 0.31 + serial)
  const lean = mobile ? still * Math.tanh(2.2 * Math.sin(time * 0.23 + serial * 1.9)) : 0
  const { Hips, Spine, Chest, Head } = bones
  Hips.position.x = lean * 0.024
  Hips.rotation.set(0, lean * 0.05, lean * tilt)
  Spine.rotation.set(0.006 * Math.sin(time * 2) + 0.012 * Math.abs(lean), -0.03 * lean, -lean * tilt * 0.9)
  Chest.rotation.set(0.011 * breath, -0.129 * speaking - 0.02 * lean, 0.01 * Math.sin(time) - lean * tilt * 0.6)
  Head.rotation.set(
    (0.045 - 0.025 * speaking) * Math.cos(time * 1.52) + speaking * 0.033 * Math.sin(time * 5.7),
    (0.13 - 0.1 * speaking) * look * still + 0.236 * speaking,
    0.038 * Math.sin(time * 0.93) + lean * tilt * 0.5,
  )
  for (const side of [1, -1]) {
    const n = side > 0 ? '_L' : '_R', q = Math.sin(time * 0.9 + side + serial)
    // The arm on the side of the loose leg hangs a little further in front.
    const loose = Math.max(0, -side * lean)
    bones['UpperArm' + n].rotation.set(0.012 * breath + (mobile ? still * (0.05 - 0.1 * loose) : 0), side * 0.03, side * ((mobile ? -0.075 - 0.02 * still : 0) + 0.008 * breath))
    bones['LowerArm' + n].rotation.set(mobile ? -still * (0.2 + 0.03 * q + 0.08 * loose) : -0.03, 0, 0)
    bones['Hand' + n].rotation.set(0.03 * q, 0, 0)
    bones['Fingers' + n].rotation.set(0, 0, mobile ? -side * 0.16 * still : 0)
    bones['Tips' + n].rotation.set(0, 0, mobile ? -side * 0.22 * still : 0)
  }
  return lean
}
// The legs of somebody who stands: one carries, the other has a soft knee.
export function standLegs(bones, lean, soft = 1) {
  for (const side of [1, -1]) {
    const n = side > 0 ? '_L' : '_R', loose = Math.max(0, -side * lean) * soft, put = Math.abs(lean) * soft
    add(bones['UpperLeg' + n].rotation, -0.15 * loose, side * 0.1 * put, -0.027 * lean)
    add(bones['LowerLeg' + n].rotation, 0.29 * loose, 0, 0)
    add(bones['Foot' + n].rotation, -0.14 * loose, side * 0.1 * put, 0)
  }
  return -0.005 * Math.abs(lean)
}
