import { MathUtils } from 'three'

// Coordinates measured at the palm of each scan relative to its elbow.
const hands = {
  0: [0.008, 0.318, 0.082],
  2: [0.099, 0.319, 0.019],
  3: [0.051, 0.336, 0.056],
  4: [0.024, 0.328, 0.045],
  5: [0.049, 0.333, 0.065],
  6: [0.042, 0.334, -0.003],
  7: [0.033, 0.322, 0.08],
  8: [0.051, 0.336, 0.052],
}
export function palmOffset(out, model, side) {
  const [x, y, z] = hands[model]
  return out.set(side === 'R' ? -x : x, -y, z)
}

// Underarm cuts measured on the ten scans. Zero marks a sleeve sewn to
// the body mesh or a hand in a pocket. Only the other five can lift a prop.
const cuts = [0, 0, 0.341, 0.326, 0.299, 0.301, 0.327, 0, 0, 0]
export const canLift = (style) => cuts[style] > 0
const smooth = MathUtils.smoothstep

// Select the connected hand and forearm below each armpit, including
// duplicate vertices at texture seams. A distance from the centre alone
// picks up the outside of the trousers, and leaves the inside of a cuff behind.
export function sleeveWeights(style, v, index) {
  const cut = cuts[style],
    result = new Float32Array(v.count)
  if (!cut) {
    // Retain a little wrist swing below a welded elbow. Fade out before
    // the seam. Pocketed hands and the close-fitting dress stay anchored.
    if (style === 0 || style === 7)
      for (let i = 0; i < v.count; i++) {
        const x = v.getX(i),
          y = v.getY(i)
        if (style === 0 && x > 0) continue
        result[i] =
          smooth(Math.abs(x), 0.226, 0.259) * smooth(y, -0.23, -0.165) * (1 - smooth(y, -0.04, 0.116))
      }
    return result
  }
  const parent = new Int32Array(v.count).fill(-1)
  const roots = new Map()
  for (let i = 0; i < v.count; i++) {
    const y = v.getY(i),
      x = v.getX(i)
    if (y < -0.26 || y > cut || Math.abs(x) < 0.115) continue
    const key = x + ',' + y + ',' + v.getZ(i)
    if (!roots.has(key)) roots.set(key, i)
    parent[i] = roots.get(key)
  }
  function find(i) {
    if (parent[i] === -1) return -1
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]]
      i = parent[i]
    }
    return i
  }
  for (let i = 0; i < index.length; i += 3) {
    let first = -1
    for (let k = i; k < i + 3; k++) {
      const r = find(index[k])
      if (r < 0) continue
      if (first < 0) first = r
      else parent[r] = first
    }
  }
  const hands = new Set()
  for (let i = 0; i < v.count; i++)
    if (v.getY(i) < 0.19 && v.getY(i) > -0.14 && Math.abs(v.getX(i)) > 0.261 && parent[i] >= 0)
      hands.add(find(i))
  const female = style === 2 || style === 5
  for (let i = 0; i < v.count; i++) {
    const x = Math.abs(v.getX(i)),
      y = v.getY(i)
    const edge = (female ? 0.149 : 0.171) - 0.047 * smooth(y, cut, 0.498)
    const shoulder = smooth(x, edge, edge + 0.092) * (1 - smooth(y, 0.428, 0.577))
    const blend = smooth(y, cut - 0.078, cut)
    result[i] = blend * shoulder + (hands.has(find(i)) ? 1 - blend : 0)
  }
  return result
}

// Add the expression after the gait has reset the skeleton. Keep elbows
// constrained on scans with fused sleeves, including during a return splash.
export function replyPose(body, mood, age, wind = 0) {
  const { Head, Chest, UpperArm_R, LowerArm_R } = body.bones
  const k = smooth(age, 0.14, 0.39) * (1 - smooth(age, 1.28, 1.78))
  const beat = Math.sin(12 * age)
  body.expression.w = mood === 'mad' ? 0 : Math.max(body.expression.w, k * 0.97)
  body.expression.y = Math.max(body.expression.y, k * (0.32 + beat * 0.23))
  if (mood === 'laugh') {
    Head.rotation.x -= k * (0.16 + 0.07 * beat)
    Chest.rotation.x += k * (0.064 + 0.047 * beat)
  } else if (mood === 'tease') {
    Chest.rotation.z -= 0.15 * k
    Head.rotation.z += 0.24 * k
  } else if (mood === 'mad') {
    Head.rotation.y += 0.13 * k * beat
    Chest.rotation.x += 0.13 * k
  } else Head.rotation.x += 0.14 * k * beat
  if (wind > 0 && body.canLift) {
    const throwWeight = smooth(wind, 0, 0.27) * (1 - smooth(wind, 0.43, 0.79))
    const release = smooth(wind, 0.19, 0.42)
    const blend = (v, end) => v + (end - v) * throwWeight
    UpperArm_R.rotation.x = blend(UpperArm_R.rotation.x, -0.61 - 0.67 * release)
    UpperArm_R.rotation.y = blend(UpperArm_R.rotation.y, 0.18)
    UpperArm_R.rotation.z = blend(UpperArm_R.rotation.z, -0.32)
    LowerArm_R.rotation.x = blend(LowerArm_R.rotation.x, -1.42 + 1.12 * release)
  }
}

export function splashPose(body, remaining) {
  const t = Math.max(0, 1.8 - remaining)
  const recoil = Math.sin(Math.PI * Math.min(1, t / 0.49))
  const shelter = smooth(t, 0.095, 0.49) * (1 - smooth(t, 1.14, 1.8))
  const { Spine, Chest, Head, UpperArm_R, LowerArm_R, UpperArm_L, LowerArm_L } = body.bones
  Spine.rotation.x -= 0.108 * recoil
  Chest.rotation.y += 0.18 * recoil + 0.164 * shelter
  Chest.rotation.z += 0.12 * recoil + 0.058 * shelter
  Head.rotation.x += 0.32 * recoil + 0.093 * shelter
  Head.rotation.y -= 0.18 * shelter
  Head.rotation.z -= 0.12 * shelter
  body.expression.x = Math.max(body.expression.x, recoil)
  if (!body.canLift) return
  // Shield the face, then lower the hand. Blend out the walking swing and
  // flex the elbow on its hinge instead of twisting the forearm sideways.
  const raise = (upper, lower, k, lift, bend, side) => {
    upper.rotation.x += (lift - upper.rotation.x) * k
    upper.rotation.z += (side - upper.rotation.z) * k
    lower.rotation.x += (bend - lower.rotation.x) * k
    upper.rotation.y -= side * 2.54 * k
  }
  raise(UpperArm_R, LowerArm_R, shelter, -0.93 - 0.046 * Math.sin(t * 9), -1.69, -0.25)
  raise(UpperArm_L, LowerArm_L, recoil, -0.44, -1.09, 0.19)
}
