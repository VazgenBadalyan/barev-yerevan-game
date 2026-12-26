// Pelvis, trunk and arms of a walk. The waves were measured on two recorded
// walks (a man and a woman) of the Rocketbox library: c and s are the cosine and
// sine of the step, zero when the left heel touches the ground.
const TAU = Math.PI * 2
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
// other, a look around.
export function restPose(bones, { time, serial, speaking, still, mobile }) {
  const breath = Math.sin(time * 1.75), look = Math.sin(time * 0.768) + 0.5 * Math.sin(time * 0.31 + serial)
  const lean = mobile ? still * Math.tanh(2.2 * Math.sin(time * 0.23 + serial * 1.9)) : 0
  const { Hips, Spine, Chest, Head } = bones
  Hips.position.x = lean * 0.016
  Hips.rotation.set(0, 0, 0)
  Spine.rotation.set(0.006 * Math.sin(time * 2), 0.012 * lean, lean * 0.022)
  Chest.rotation.set(0.011 * breath, -0.129 * speaking, 0.01 * Math.sin(time) - lean * 0.03)
  Head.rotation.set(
    (0.045 - 0.025 * speaking) * Math.cos(time * 1.52) + speaking * 0.033 * Math.sin(time * 5.7),
    (0.13 - 0.1 * speaking) * look * still + 0.236 * speaking,
    0.038 * Math.sin(time * 0.93) + lean * 0.012,
  )
  for (const side of [1, -1]) {
    const n = side > 0 ? '_L' : '_R', q = Math.sin(time * 0.9 + side + serial)
    bones['UpperArm' + n].rotation.set(0.012 * breath + (mobile ? 0.03 * still : 0), side * 0.03, side * ((mobile ? -0.075 : 0) + 0.008 * breath))
    bones['LowerArm' + n].rotation.set(mobile ? -still * (0.1 + 0.03 * q) : -0.03, 0, 0)
    bones['Hand' + n].rotation.set(0.03 * q, 0, 0)
    bones['Fingers' + n].rotation.set(0, 0, 0)
    bones['Tips' + n].rotation.set(0, 0, 0)
  }
}
