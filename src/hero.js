import { groundStride } from './groundStride.js'
import { complexionMaterial } from './complexion.js'
import { nivaSeat } from './nivaSeat.js'
import { playerHair } from './playerHair.js'
import { varsity } from './varsity.js'
import { hands, jacketSleeves } from './playerArms.js'
import { greetingRig } from './greeting.js'
import { aimRig } from './pose.js'
import * as T from 'three'
import { models, scene, mesh, mat, paint, PI, TAU, clamp, damp, mix, rnd, V } from './engine.js'
const fade = (x, a, b) => T.MathUtils.smoothstep(x, a, b)
function crest() {
  return paint(768, 640, (c) => {
    c.fillStyle = '#ffe3b7'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = '800 italic 162px "Barlow Condensed"'
    c.fillText('YEREVAN', 384, 98, 737)
    c.scale(1.5, 1.5)
    c.translate(0, -55)
    c.beginPath()
    c.moveTo(20, 342)
    c.lineTo(154, 219)
    c.lineTo(191, 240)
    c.lineTo(276, 186)
    c.lineTo(333, 194)
    c.lineTo(492, 334)
    c.lineTo(342, 245)
    c.lineTo(356, 270)
    c.lineTo(293, 235)
    c.lineTo(246, 293)
    c.lineTo(258, 254)
    c.lineTo(173, 322)
    c.lineTo(183, 282)
    c.lineTo(154, 263)
    c.fill()
    c.font = '700 46px "Noto Sans Armenian"'
    c.fillText('ՀԱՅԱՍՏԱՆ', 256, 389)
  })
}
// Retain the head and lower body. The cuffs and waist of the new
// garment overlap both sections in the rest pose.
function skin(g) {
  const geo = g.toNonIndexed(),
    p = geo.attributes.position
  const retained = []
  const indices = [],
    weights = []
  for (let i = 0; i < p.count; i += 3) {
    const x = Math.abs((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3),
      y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3
    if ((y > -0.014 && y < 0.595) || (x > 0.205 && y > -0.21)) continue
    for (let j = i; j < i + 3; j++) {
      retained.push(j)
      const h = p.getY(j),
        u = p.getX(j),
        a = Math.abs(u)
      const leg = u > 0 ? 10 : 13
      let idx = 0,
        idx2 = 1,
        w = 0
      if (h > 0.52) {
        idx = 2
        idx2 = 3
        w = fade(h, 0.618, 0.699)
        if (h > 0.844) p.setY(j, 0.844 + (h - 0.844) * 0.865)
        const slim = 1 - fade(h, 0.657, 0.705)
        const z = p.getZ(j) + 0.034
        const radius = Math.hypot(u, z)
        const squeeze = 1 - slim * Math.max(0, 1 - 0.066 / Math.max(radius, 0.001))
        p.setX(j, u * squeeze)
        p.setZ(j, z * squeeze - 0.034)
      } else if (h < 0.004) {
        if (h > -0.24) {
          idx = 0
          idx2 = leg
          w = (1 - fade(h, -0.19, 0.004)) * fade(a, 0.001, 0.056)
        } else if (h > -0.72) {
          idx = leg
          idx2 = leg + 1
          w = 1 - fade(h, -0.58, -0.36)
        } else {
          idx = leg + 1
          idx2 = leg + 2
          w = 1 - fade(h, -0.882, -0.775)
        }
      } else if (h > 0.21) {
        idx = 1
        idx2 = 2
        w = fade(h, 0.21, 0.46)
      } else w = fade(h, 0.018, 0.21)
      indices.push(idx, idx2, 0, 0)
      weights.push(1 - w, w, 0, 0)
    }
  }
  // Compact once so the GPU never has to skin the discarded triangles.
  for (const [key, attr] of Object.entries(geo.attributes)) {
    const width = attr.itemSize,
      data = new attr.array.constructor(retained.length * width)
    for (let i = 0; i < retained.length; i++)
      for (let k = 0; k < width; k++) data[i * width + k] = attr.array[retained[i] * width + k]
    geo.setAttribute(key, new T.BufferAttribute(data, width))
  }
  geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(indices, 4))
  geo.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
  return geo
}
function gait(a, frames) {
  const phase = (a % 1) * frames.length,
    i = Math.floor(phase)
  return frames[i].map((v, k) => mix(v, frames[(i + 1) % frames.length][k], phase - i))
}
const walk = [
  [-0.43, 0.1],
  [-0.31, 0.26],
  [-0.055, 0.14],
  [0.19, 0.1],
  [0.36, 0.15],
  [0.21, 0.71],
  [-0.24, 0.88],
  [-0.52, 0.47],
]
const run = [
  [-0.87, 0.53],
  [-0.67, 0.81],
  [-0.15, 0.67],
  [0.49, 0.26],
  [0.57, 0.79],
  [0.25, 1.61],
  [-0.58, 1.95],
  [-1.14, 1.32],
]
export function hero() {
  const group = new T.Group(),
    obj = new T.Group()
  group.add(obj)
  group.userData.contactShadow = true
  scene.add(group)
  const root = new T.Group()
  root.scale.setScalar(0.969)
  obj.add(root)
  const bones = [],
    rest = []
  function bone(name, parent, x, y, z) {
    const b = new T.Bone()
    b.name = name
    b.position.set(x, y, z)
    if (parent >= 0) b.position.sub(rest[parent])
    rest.push(V(x, y, z))
    bones.push(b)
    ;(parent < 0 ? root : bones[parent]).add(b)
    return b
  }
  const hips = bone('hips', -1, 0, -0.067, -0.038)
  const spine = bone('spine', 0, 0, 0.144, -0.028),
    chest = bone('chest', 1, 0, 0.377, -0.032),
    head = bone('head', 2, 0, 0.657, -0.013)
  for (const s of [1, -1]) {
    bone('arm' + s, 2, s * 0.205, 0.534, -0.034)
    bone('elbow' + s, bones.length - 1, s * 0.262, 0.248, -0.054)
    bone('wrist' + s, bones.length - 1, s * 0.285, -0.005, -0.013)
  }
  for (const s of [1, -1]) {
    bone('thigh' + s, 0, s * 0.099, -0.079, -0.035)
    bone('knee' + s, bones.length - 1, s * 0.114, -0.483, -0.026)
    bone('ankle' + s, bones.length - 1, s * 0.119, -0.85, -0.051)
  }
  for (const side of [1, -1]) bone('bend' + side, side > 0 ? 4 : 7, side * 0.262, 0.248, -0.054)
  const model = models.aram.scene.getObjectByProperty('isMesh', true)
  const expression = new T.Vector4(0, 0, 0, 0)
  const body = new T.SkinnedMesh(
    skin(model.geometry),
    complexionMaterial(model.material, 10, 8, 0xffffff, expression, [0.76, 0.136]),
  )
  body.castShadow = body.receiveShadow = true
  body.frustumCulled = false
  root.add(body)
  root.updateMatrixWorld(true)
  body.bind(new T.Skeleton(bones))
  varsity(root, body, crest())
  const updateArms = jacketSleeves(root, body, bones)
  const updateHands = hands(bones)
  playerHair(head, body.geometry, rnd)
  const shadow = mesh(new T.PlaneGeometry(1.39, 1.06), mat.shade, 0, 0.021, 0, false, group)
  const rig = aimRig(root, bones)
  const greet = greetingRig(bones)
  const step = groundStride(true, .096)
  let t = 0,
    a = 0,
    weight = 0,
    pace = 0
  const move = (
    dt,
    speed,
    jump = 0,
    wave = false,
    slope = 0,
    focus = null,
    tilt = 0,
    strafe = 0,
    advance = 1,
    kickPhase = 0,
    landing = 0,
  ) => {
    const ready = focus?.ready || 0
    t += dt
    weight = damp(weight, Math.min(1, speed / 0.85), 13, dt)
    pace = damp(pace, clamp((speed - 2.3) / 2.3, 0, 1), 10, dt)
    a = step.advance(dt, speed, root.scale.z)
    // Stairs, the water grip, kicks and landings have authored poses.
    const planted = kickPhase > 0 || weight < .001 ? 0 :
      (1 - ready) * (1 - jump) * (1 - landing) * (1 - Math.min(1, 3 * slope)) * weight
    const f = weight * (1 - jump),
      swing = Math.cos(TAU * a) * f
    hips.position.x = 0.009 * Math.sin(t * 1.8) * (1 - f) + 0.017 * swing
    hips.rotation.y = -0.11 * swing - 0.18 * ready
    spine.rotation.set(0.03 + 0.18 * pace * f + 0.085 * jump + 0.17 * slope, 0.17 * swing, 0.034 * swing)
    chest.rotation.set(0.014 * Math.sin(t * 3), 0.074 * swing + 0.125 * ready, 0.01 * Math.sin(t * 1.6))
    head.rotation.set(
      -0.12 * pace * f - 0.015 * Math.sin(t * 2.8) - ready * (tilt * 0.59 + 0.048),
      0.106 * Math.sin(t * 1.29) * (1 - f) - 0.1 * swing,
      0.011 * Math.cos(t * 1.32),
    )
    const windup = kickPhase < 0.35 ? Math.sin((PI * kickPhase) / 0.35) ** 2 : 0
    const strike = kickPhase > 0.19 ? Math.sin((PI * (kickPhase - 0.19)) / 0.81) ** 2 : 0
    spine.rotation.x += 0.22 * landing + 0.133 * windup - 0.094 * strike
    chest.rotation.y += 0.332 * (strike - windup)
    let floor = Infinity
    for (let j = 0; j < 2; j++) {
      let b = 4 + j * 3,
        l = 10 + j * 3,
        k = j ? -1 : 1
      const [w1, w2] = gait(a + j * 0.5, walk),
        [r1, r2] = gait(a + j * 0.5, run)
      let thigh = mix(w1, r1, pace) * f - 0.015 - 0.25 * slope * f - jump * (j ? 0.12 : 1.06)
      let calf = mix(w2, r2, pace) * f + 0.032 + 0.24 * slope * f + jump * 0.86
      const stride = Math.cos(TAU * a) * k * f
      thigh = mix(thigh, thigh * advance - 0.16, ready)
      thigh -= 0.49 * landing
      calf += 0.94 * landing + 0.19 * ready
      if (j === 1) {
        thigh += 0.359 * windup - 1.39 * strike
        calf += 1.23 * windup + 0.118 * strike
      }
      bones[l].rotation.set(
        thigh,
        0.11 * k * ready,
        0.036 * k * (1 - f) + ready * (0.088 * k + 0.26 * strafe * stride),
      )
      bones[l + 1].rotation.x = calf
      bones[l + 2].rotation.x = -thigh - calf + Math.max(0, calf - 0.51) * 0.49
      let limb =
        0.404 * Math.cos(thigh) +
        0.009 * Math.sin(thigh) +
        0.367 * Math.cos(thigh + calf) -
        0.025 * Math.sin(thigh + calf)
      floor = Math.min(floor, -limb)
      if (planted > 0) step.pose(j, bones[l], bones[l + 1], bones[l + 2], hips.rotation.y, planted)
      bones[b].rotation.set(
        0.084 + (0.36 + 0.32 * pace) * swing * k - 0.19 * jump,
        0.06 * k,
        -k * (0.031 - 0.06 * pace + 0.014 * Math.cos(t * 2) + jump * 0.65),
      )
      // Restore every axis before blending a greeting or a two-handed grip.
      bones[b + 1].rotation.set(-0.124 - (0.22 + pace * 0.74) * f - 0.16 * jump, 0, 0)
      bones[b].rotation.z -= k * (0.331 * windup + 0.516 * strike)
      bones[b].rotation.x += k * (0.312 * windup - 0.464 * strike)
      bones[b + 2].rotation.set(0.058 * Math.sin(t * 1.5), 0, 0.045 * k)
    }
    const greeting = greet(dt, wave && ready < 0.25, ready)
    updateHands(greeting, ready)
    expression.set(
      1 - fade(Math.abs((t % 3.83) - 2.6), 0.014, 0.105),
      0,
      -0.25 * Math.sin(t * 1.29) * (1 - f),
      0.095 + greeting * 0.83,
    )
    rig.pose(ready, tilt, focus?.kick || 0, focus?.lowering || 0, focus?.shoulder ?? 1)
    updateArms()
    root.position.y =
      root.scale.y * mix(mix(clamp(0.175 - floor, 0.87, 0.968), 0.921, jump) +
        0.005 * Math.sin(t * 2.17), step.height(), planted)
    shadow.rotation.x = -PI / 2 + Math.cos(group.rotation.y) * slope
    shadow.position.y = slope ? 0.155 : 0.026
  }
  move(0, 0)
  let driver
  return {
    atWheel() {
      // The face shares its material. Never freeze a mid-wave smile or a blink.
      expression.set(0, 0, 0, 0.095)
      return (driver ??= nivaSeat(root))
    },
    group,
    obj,
    bones,
    expression,
    pos: group.position,
    move,
    tip: rig.tip,
    shoot: (weight, lift) => {
      rig.shoot(weight, lift)
      updateArms()
      updateHands(0, 0.38 * weight)
    },
  }
}
