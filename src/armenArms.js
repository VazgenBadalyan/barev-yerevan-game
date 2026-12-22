import * as T from 'three'
import { panel, part, section } from './armenShirt.js'

const { sin, cos, PI } = Math
const { lerp: mix, smoothstep: ease } = T.MathUtils
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const X = V(1, 0, 0),
  Y = V(0, 1, 0)
const restPalm = V(0.046, -0.04, 0.134)
function attach(parent, name) {
  const o = new T.Group()
  o.name = name
  parent.add(o)
  return o
}

// All limb profiles run from the shoulder towards the fingertips, with the
// Z axis along the bone. The sleeve overlaps the upper arm above the elbow.
function loft(parent, m, sections, pleats = 0) {
  return panel(
    parent,
    m,
    sections.length * 4,
    36,
    (t, u) => {
      const [z, w, d, y, light] = section(sections, t),
        a = 2 * PI * u
      const ripple =
        pleats *
        (0.0029 * sin(7 * a + z * 19) + 0.0015 * cos(11 * a - 28 * z) + 0.0015 * sin(98 * z + 4 * sin(a)))
      return [
        (w + ripple) * sin(a),
        (d + ripple) * cos(a) + y,
        z + pleats * 0.006 * cos(a * 2 + z * 18),
        light + ripple * 13,
        u * 12,
        z * 28,
      ]
    },
    { closed: true },
  )
}
function sleeve(upper, m) {
  loft(
    upper,
    m.cloth,
    [
      [-0.081, 0.002, 0.002, 0, 0.96],
      [-0.074, 0.038, 0.037, -0.002, 0.995],
      [-0.054, 0.063, 0.062, -0.004, 0.995],
      [-0.023, 0.079, 0.078, -0.004, 1],
      [0.012, 0.085, 0.089, -0.003, 1],
      [0.044, 0.083, 0.089, -0.003, 0.99],
      [0.073, 0.083, 0.083, -0.002, 0.966],
      [0.109, 0.081, 0.081, -0.002, 0.96],
      [0.141, 0.077, 0.082, -0.002, 0.975],
      [0.17, 0.074, 0.078, 0, 0.941],
      [0.192, 0.077, 0.08, 0, 0.994],
      [0.214, 0.076, 0.079, 0, 0.981],
      [0.218, 0.076, 0.079, 0, 0.86],
      [0.221, 0.077, 0.08, 0, 0.984],
      [0.228, 0.077, 0.08, 0, 0.94],
      [0.23, 0.076, 0.079, 0, 0.799],
      [0.23, 0.06, 0.063, 0, 0.537],
      [0.214, 0.059, 0.061, 0, 0.475],
    ],
    0.81,
  )
}

// Continuous skin from under the sleeve to the knuckles. Each elbow ring
// rotates around a rounded bend instead of exposing two intersecting ends.
function armSkin(lower, m) {
  const profile = [
    [-0.118, 0.063, 0.064, 0, 0.52],
    [-0.081, 0.064, 0.062, 0, 0.61],
    [-0.068, 0.064, 0.062, 0, 0.76],
    [-0.054, 0.063, 0.061, 0, 0.87],
    [-0.038, 0.059, 0.057, 0, 0.939],
    [-0.023, 0.056, 0.055, 0, 0.975],
    [-0.011, 0.055, 0.054, 0, 0.982],
    [0, 0.055, 0.054, 0, 0.986],
    [0.013, 0.056, 0.055, 0, 0.994],
    [0.032, 0.059, 0.057, 0, 0.987],
    [0.078, 0.059, 0.056, 0, 0.978],
    [0.096, 0.057, 0.054, 0, 0.98],
    [0.116, 0.054, 0.051, 0, 0.91],
    [0.152, 0.05, 0.0455, 0, 0.975],
    [0.19, 0.042, 0.04, 0, 0.985],
    [0.227, 0.036, 0.033, -0.001, 0.98],
    [0.25, 0.033, 0.028, 0, 0.96],
    [0.26, 0.033, 0.025, 0, 0.94],
    [0.272, 0.033, 0.025, 0, 0.97],
    [0.289, 0.036, 0.026, 0.001, 0.97],
    [0.307, 0.041, 0.026, 0.001, 0.995],
    [0.327, 0.046, 0.023, 0.001, 0.972],
    [0.346, 0.045, 0.019, 0.003, 0.964],
    [0.354, 0.044, 0.016, 0.004, 0.928],
    [0.362, 0.041, 0.012, 0.004, 0.88],
    [0.366, 0.036, 0.008, 0.003, 0.824],
    [0.369, 0.001, 0.001, 0, 0.76],
  ]
  const surface = panel(
    lower,
    m.forearm,
    82,
    32,
    (t, u) => {
      const [z, w, d, y, light] = section(profile, t),
        a = 2 * PI * u
      const x = w * sin(a),
        top = cos(a)
      const tendons = Math.max(0, top) * cos(x * 296 + z * 3) * ease(z, 0.273, 0.326)
      const veins = 0.00095 * sin(168 * x + 59 * z + sin(z * 73)) * sin(z * 14) * ease(z, 0.114, 0.179)
      return [
        x,
        (d + veins) * top + y + 0.0012 * tendons,
        z,
        light + 0.052 * tendons + veins * 19,
        u * 1.4,
        z * 5,
      ]
    },
    { closed: true },
  )
  const g = surface.geometry,
    { position, normal } = g.attributes
  const base = position.clone(),
    normals = normal.clone()
  const weights = Array.from({ length: base.count }, (_, i) => ease(base.getZ(i), 0.241, 0.309))
  const p = V(),
    tmp = V(),
    q = new T.Quaternion()
  g.boundingSphere = new T.Sphere(V(0, 0, 0.132), 0.33)
  const tangent = V(),
    center = V(),
    axis = V(0, 0, 1)
  const bend = new T.Quaternion(),
    ring = new T.Quaternion()
  for (const attribute of [position, normal]) attribute.setUsage(T.DynamicDrawUsage)
  return (rotation, upperDirection) => {
    q.copy(lower.quaternion).invert()
    tangent.copy(upperDirection).applyQuaternion(q)
    bend.setFromUnitVectors(axis, tangent)
    q.multiply(rotation)
    for (let i = 0; i < position.count; i++) {
      const z = base.getZ(i),
        w = weights[i]
      if (z < 0.062) {
        if (i % 33 === 0) {
          const t = T.MathUtils.clamp((z + 0.062) / 0.124, 0, 1)
          ring.identity().slerp(bend, 1 - t)
          center.copy(tangent).multiplyScalar(z < -0.062 ? z : -0.062 * (1 - t) ** 2)
          center.z += 0.062 * t * t
        }
        p.set(base.getX(i), base.getY(i), 0).applyQuaternion(ring).add(center)
        position.setXYZ(i, p.x, p.y, p.z)
        p.fromBufferAttribute(normals, i).applyQuaternion(ring)
        normal.setXYZ(i, p.x, p.y, p.z)
        continue
      }
      if (!w) continue
      p.fromBufferAttribute(base, i)
      p.z -= 0.275
      p.lerp(tmp.copy(p).applyQuaternion(q), w)
      position.setXYZ(i, p.x, p.y, p.z + 0.275)
      p.fromBufferAttribute(normals, i)
      p.lerp(tmp.copy(p).applyQuaternion(q), w).normalize()
      normal.setXYZ(i, p.x, p.y, p.z)
    }
    position.needsUpdate = normal.needsUpdate = true
  }
}
function wristwatch(fore) {
  const leather = new T.MeshStandardMaterial({ color: 0x412720, roughness: 0.72, vertexColors: true })
  const steel = new T.MeshStandardMaterial({ color: 0xbebbb0, metalness: 0.82, roughness: 0.24 })
  const dial = new T.MeshStandardMaterial({ color: 0x122129, roughness: 0.255 })
  loft(fore, leather, [
    [0.21, 0.039, 0.035, 0, 0.76],
    [0.211, 0.043, 0.039, 0, 0.91],
    [0.215, 0.044, 0.04, 0, 0.98],
    [0.233, 0.041, 0.037, 0, 0.956],
    [0.236, 0.039, 0.036, 0, 0.79],
    [0.237, 0.033, 0.031, 0, 0.78],
  ])
  for (const [r, y, d, mat] of [
    [0.023, 0.037, 0.009, steel],
    [0.0198, 0.042, 0.001, dial],
  ]) {
    const bezel = part(fore, new T.CylinderGeometry(r, r, d, 44), mat)
    bezel.position.set(0, y, 0.223)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6
    const mark = part(fore, new T.BoxGeometry(0.00105, 0.001, 0.003), steel)
    mark.position.set(0.016 * sin(a), 0.0426, 0.223 + 0.016 * cos(a))
    mark.rotation.y = a
  }
  for (const [a, len] of [
    [0.53, 0.011],
    [-1.06, 0.016],
  ]) {
    const needle = part(fore, new T.BoxGeometry(0.0015, 0.001, len), steel)
    needle.position.set(0.5 * len * sin(a), 0.043, 0.223 + 0.5 * len * cos(a))
    needle.rotation.y = a
  }
}

// A finger has a curved pad, two thicker knuckles and a rounded nail.
// Mirror the whole assembly for the other hand, including the thumb.
export function digit(hand, m, line, radius, thumb = false, rows = 26, cols = 14) {
  const path = new T.CatmullRomCurve3(line.map((a) => V(...a)))
  const widths = [
    [0.0, 1.09],
    [0.19, 1.075],
    [0.31, 0.95],
    [0.42, 1.015],
    [0.54, 0.907],
    [0.64, 0.928],
    [0.733, 0.853],
    [0.84, 0.821],
    [0.9, 0.782],
    [0.96, 0.58],
    [1, 0.016],
  ]
  const frame = (t) => {
    const d = path.getTangent(t),
      a = thumb ? V(0.25, 0.9, -0.36) : V(1, 0, 0)
    const v = d.clone().cross(a).normalize(),
      u = v.clone().cross(d).normalize()
    const i = Math.max(
        1,
        widths.findIndex((k) => k[0] >= t),
      ),
      l = widths[i - 1],
      r = widths[i]
    const w = radius * mix(l[1], r[1], (t - l[0]) / (r[0] - l[0])) * (1 - 0.106 * ease(t, 0.48, 0.93))
    return { c: path.getPoint(t), u, v, w }
  }
  const surface = (t, a, nail = 0) => {
    const { c, u, v, w } = frame(t)
    const p = c.addScaledVector(u, w * sin(a)).addScaledVector(v, (w * 0.949 + nail) * cos(a))
    const crease = 0.15 * Math.exp(-(((t - 0.434) * 51) ** 2)) + 0.16 * Math.exp(-(((t - 0.667) * 56) ** 2))
    return [...p.toArray(), 0.818 + 0.155 * ease(t, 0.015, 0.58) + 0.051 * cos(a) - crease]
  }
  panel(hand, m.skin, rows, cols, (t, u) => surface(t, 2 * PI * u), { closed: true })
  panel(hand, m.nails, 8, 8, (t, u) =>
    surface(0.76 + 0.172 * t, (u - 0.5) * 1.47 * (0.71 + 0.29 * sin(t * PI)), 0.00048),
  )
}
function palm(root, m, side, pinch) {
  const hand = attach(root, pinch ? 'Pinch' : 'Resting hand')
  hand.scale.x = side === 1 ? -1 : 1
  if (pinch) {
    digit(
      hand,
      m,
      [
        [0.015, -0.004, 0.018],
        [0.037, -0.018, 0.045],
        [0.051, -0.034, 0.074],
        [0.055, -0.04, 0.1],
        [0.047, -0.041, 0.123],
      ],
      0.0157,
      true,
    )
    digit(
      hand,
      m,
      [
        [0.03, 0.004, 0.069],
        [0.034, 0.007, 0.109],
        [0.04, -0.003, 0.138],
        [0.044, -0.02, 0.149],
        [0.045, -0.042, 0.149],
      ],
      0.0125,
    )
    digit(
      hand,
      m,
      [
        [0.009, 0.003, 0.069],
        [0.01, 0.005, 0.108],
        [0.006, -0.006, 0.136],
        [0.003, -0.028, 0.146],
        [0.002, -0.05, 0.142],
      ],
      0.0127,
    )
    digit(
      hand,
      m,
      [
        [-0.011, 0.001, 0.069],
        [-0.014, 0.001, 0.107],
        [-0.018, -0.012, 0.129],
        [-0.02, -0.035, 0.133],
        [-0.019, -0.05, 0.121],
      ],
      0.0117,
    )
    digit(
      hand,
      m,
      [
        [-0.032, -0.003, 0.065],
        [-0.035, -0.005, 0.095],
        [-0.04, -0.017, 0.114],
        [-0.041, -0.036, 0.115],
        [-0.037, -0.046, 0.108],
      ],
      0.0105,
    )
  } else {
    digit(
      hand,
      m,
      [
        [0.017, -0.008, 0.023],
        [0.037, -0.015, 0.042],
        [0.057, -0.014, 0.067],
        [0.067, -0.018, 0.091],
        [0.069, -0.023, 0.104],
      ],
      0.015,
      true,
    )
    for (let i = 0; i < 4; i++) {
      const x = 0.031 - 0.021 * i,
        len = [0.078, 0.085, 0.078, 0.063][i],
        dx = (1.28 - i) * 0.005
      digit(
        hand,
        m,
        [
          [x, 0.002, 0.061],
          [x, 0.008, 0.085],
          [x + dx * 0.4, 0.006, 0.084 + len * 0.4],
          [x + dx * 0.72, -0.007, 0.084 + len * 0.75],
          [x + dx, -0.022, 0.082 + len],
        ],
        [0.0123, 0.0125, 0.0118, 0.0104][i],
      )
    }
  }
  return hand
}

// Find the elbow by intersecting the shoulder and wrist reach spheres.
// A pole near the ribs keeps the elbow below the hand throughout a bite.
export function bendArm(shoulder, wrist, side) {
  const d = wrist.clone().sub(shoulder)
  const len = T.MathUtils.clamp(d.length(), 0.02501, 0.57499)
  d.normalize()
  const pole = V(side * 0.41, -1, 0.115)
  pole.addScaledVector(d, -pole.dot(d)).normalize()
  const along = (len * len + 0.3 * 0.3 - 0.275 * 0.275) / (2 * len)
  return shoulder
    .clone()
    .addScaledVector(d, along)
    .addScaledVector(pole, Math.sqrt(Math.max(0, 0.09 - along * along)))
}
function align(node, start, end) {
  const z = end.clone().sub(start).normalize()
  const x = X.clone().addScaledVector(z, -z.x).normalize()
  const y = z.clone().cross(x)
  node.position.copy(start)
  node.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z))
}
function arm(parent, m, side) {
  const upper = attach(parent, 'Sleeve'),
    lower = attach(parent, 'Forearm')
  sleeve(upper, m)
  if (side === 1) wristwatch(lower)
  const relaxed = palm(parent, m, side, false)
  const flex = armSkin(lower, m)
  if (side === -1) {
    // The same digits ease continuously between an open and a pinching pose.
    const grip = palm(new T.Group(), m, side, true)
    relaxed.children.forEach(({ geometry: g }, i) => {
      for (const attr of ['position', 'normal'])
        g.morphAttributes[attr] = [grip.children[i].geometry.attributes[attr]]
      relaxed.children[i].updateMorphTargets()
    })
  }
  const shoulder = V(side * 0.194, 0.53, -0.032)
  return (wrist, rotation, pinch) => {
    const elbow = bendArm(shoulder, wrist, side)
    align(upper, shoulder, elbow)
    lower.position.copy(elbow)
    const direction = wrist.clone().sub(elbow).normalize()
    lower.quaternion.setFromUnitVectors(V(0, 0, 1).applyQuaternion(rotation), direction).multiply(rotation)
    flex(rotation, elbow.clone().sub(shoulder).normalize())
    if (side === -1) for (const child of relaxed.children) child.morphTargetInfluences[0] = pinch
    relaxed.position.copy(wrist)
    relaxed.quaternion.copy(rotation)
  }
}
export function arms(parent, m) {
  const right = arm(parent, m, -1),
    left = arm(parent, m, 1)
  return (pose) => {
    right(pose.right, pose.rightQ, pose.pinch)
    left(pose.left, pose.leftQ, false)
  }
}
function handRotation(forward, up) {
  const z = forward.normalize(),
    x = up.clone().cross(z).normalize(),
    y = z.clone().cross(x)
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z))
}
const pinchLow = handRotation(V(0.816, -0.066, 0.578), V(0.082, 1, -0.06))
const pinchHigh = handRotation(V(0.796, 0.578, 0.155), V(-0.51, 0.405, 0.8))
const idleLeft = handRotation(V(-0.308, -0.06, 0.948), Y)
const idleRight = handRotation(V(0.39, -0.046, 0.929), Y)
const catchQ = handRotation(V(-0.972, 0.225, -0.058), V(-0.2, -0.98, 0.24))
const beckon = handRotation(V(-0.65, 0.22, 0.762), V(0.672, -0.611, 0.524))

// Keep the lips in head space and tabletop targets fixed in the restaurant
// during a lean. The hip origin is inside the scaled character group.
export function tableFrame({ bones: b, root, group }, outfit) {
  const scale = group.scale.y
  const tableQ = b.Spine.quaternion.clone().multiply(b.Chest.quaternion).invert()
  const pivot = b.Chest.position
    .clone()
    .applyQuaternion(b.Spine.quaternion)
    .add(b.Spine.position)
    .add(b.Hips.position)
  const toChest = (x, height, z) =>
    V(x / scale, (height - group.position.y) / scale - root.position.y, z / scale)
      .sub(pivot)
      .applyQuaternion(tableQ)
      .sub(outfit.position)
  const mouth = V(-0.004, 0.091, 0.117)
    .applyQuaternion(b.Head.quaternion)
    .add(b.Head.position)
    .sub(outfit.position)
  return { toChest, tableQ, mouth }
}

// Pose in the torso's neutral frame. Use the same knot as the food and finger
// target so the grip stays closed while his body leans toward the table.
export function seatedPose({
  lift,
  catchBroth = 0,
  rest,
  gesture,
  nod,
  plate,
  leftRest,
  rightRest,
  mouth,
  tableQ = new T.Quaternion(),
}) {
  const arc = sin(lift * PI)
  const foodQ = tableQ.clone().slerp(new T.Quaternion().setFromEuler(new T.Euler(-0.21, 0, 1.11)), lift)
  const target = mouth
    .clone()
    .add(V(-0.021, -0.032, 0.033))
    .add(V(0, 0.043, 0).applyQuaternion(foodQ))
  const knot = plate
    .clone()
    .lerp(target, lift)
    .add(V(-0.014 * arc, 0.021 * arc, 0.065 * arc))
  const rightQ = tableQ.clone().multiply(pinchLow).slerp(pinchHigh, lift)
  const right = knot.clone().sub(restPalm.clone().applyQuaternion(rightQ))
  right.lerp(rightRest, rest)
  right.y += 0.025 * sin(PI * rest)
  rightQ.slerp(tableQ.clone().multiply(idleRight), rest)
  // The palm turns up underneath the dumpling before the wrist travels
  // back out to offer the player a seat. The elbow trails that motion.
  const left = leftRest
    .clone()
    .lerp(V(0.123, 0.51 + 0.011 * nod, 0.26), catchBroth)
    .lerp(V(0.238, 0.407 + 0.032 * nod, 0.358), gesture)
  left.y += 0.056 * sin(PI * catchBroth) + 0.038 * sin(PI * gesture)
  const leftQ = tableQ.clone().multiply(idleLeft).slerp(catchQ, catchBroth).slerp(beckon, gesture)
  return { right, rightQ, left, leftQ, knot, foodQ, pinch: 1 - ease(rest, 0.09, 0.81) }
}
