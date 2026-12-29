import { groundStride } from './groundStride.js'
import { jumpArc, jumpArm, jumpLean, jumpLeg, leapPhase, push } from './jumpPose.js'
import { gaitHeight, gaitMix, gaitPose } from './runMotion.js'
import { complexionMaterial } from './complexion.js'
import { nivaSeat } from './nivaSeat.js'
import { playerHair } from './playerHair.js'
import { underJacket, varsity } from './varsity.js'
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
        const under = underJacket(a, h)
        p.setX(j, u * under)
        p.setZ(j, (p.getZ(j) + 0.027) * under - 0.027)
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
  // Skating and others know the joints by the names of the people in the streets.
  const named = {}
  for (const [i, name] of ['Hips', 'Spine', 'Chest', 'Head', 'UpperArm_L', 'LowerArm_L', 'Hand_L', 'UpperArm_R', 'LowerArm_R', 'Hand_R',
    'UpperLeg_L', 'LowerLeg_L', 'Foot_L', 'UpperLeg_R', 'LowerLeg_R', 'Foot_R'].entries()) named[name] = bones[i]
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
  const arc = jumpArc()
  const euler = new T.Euler(),
    goal = new T.Quaternion(),
    point = V()
  const turn = (bone, x, z, amount) => bone.quaternion.slerp(goal.setFromEuler(euler.set(x, 0, z)), amount)
  // How high the hips must be for the lower shoe to clear the ground.
  function soleReach() {
    let low = 0
    bones[0].updateMatrix()
    for (const l of [10, 13]) {
      for (let i = l; i < l + 3; i++) bones[i].updateMatrix()
      for (const z of [-0.067, 0.239]) {
        point.set(0, -0.096, z)
        for (let i = l + 2; i >= l; i--) point.applyMatrix4(bones[i].matrix)
        low = Math.min(low, point.applyMatrix4(bones[0].matrix).y)
      }
    }
    return -low
  }
  let t = 0,
    a = 0,
    weight = 0,
    pace = 0,
    sprint = 0,
    speedNow = 0,
    facing,
    bank = 0,
    surge = 0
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
  ) => {
    const ready = focus?.ready || 0
    t += dt
    weight = damp(weight, Math.min(1, speed / 0.85), 13, dt)
    pace = damp(pace, clamp((speed - 2.3) / 2.3, 0, 1), 10, dt)
    // Lean into a bend, forwards while picking up speed and back while braking.
    const heading = group.rotation.y,
      spin = facing === undefined || dt <= 0 ? 0 : Math.atan2(Math.sin(heading - facing), Math.cos(heading - facing)) / dt,
      gain = dt > 0 ? (speed - speedNow) * 12 : 0
    facing = heading
    const loose = (1 - ready) * (1 - jump)
    bank = damp(bank, clamp((spin * speed) / 9.81, -1, 1) * 0.2 * loose, 7, dt)
    surge = damp(surge, clamp(gain / 30, -0.6, 1) * 0.13 * loose, 8, dt)
    root.rotation.set(surge, 0, -bank)
    speedNow = damp(speedNow, speed, 12, dt)
    sprint = damp(sprint, clamp((speed - 4) / 3.4, 0, 1), 10, dt)
    // The height comes from the character itself, so every place that can
    // jump gets the whole arc.
    const { flying, landed, weight: aloft, arms: reach, leap, lead, s, fall, sink, tuck } =
      arc.step(dt, group.position.y, jump, speed, a)
    if (landed && leap > 0.2) step.land(lead)
    a = step.advance(flying ? 0 : dt, speed, root.scale.z)
    // Stairs, the water grip, kicks and jumps have authored poses.
    const planted = kickPhase > 0 || weight < .001 ? 0 :
      (1 - ready) * (1 - aloft) * (1 - Math.min(1, 3 * slope)) * weight
    // Recorded gaits take over from the solved steps, except where a pose is authored.
    const free = (1 - ready) * (1 - Math.min(1, 3 * slope)) * (kickPhase > 0 ? 0 : 1),
      taken = gaitMix(speedNow),
      walking = taken.walk * free,
      striding = taken.brisk * free,
      running = taken.jog * free,
      flat = taken.sprint * free
    const f = weight * (1 - aloft),
      swing = Math.cos(TAU * a) * f,
      // Two small drops of the chest per stride, as each foot takes the weight.
      load = Math.cos(2 * TAU * (a - 0.12)) * pace * f
    // Knees bend this far when he lands on the spot. A runner's are solved.
    const crouch = sink * (1 - planted) * (1 - walking)
    hips.position.x = 0.009 * Math.sin(t * 1.8) * (1 - f) + 0.017 * swing
    // The recorded poses turn every axis. Clear them all before the next frame.
    hips.rotation.set(0, -0.11 * swing - 0.18 * ready, 0)
    spine.rotation.set(
      0.03 + (0.115 * pace + 0.1 * sprint) * f + 0.02 * load + jumpLean(s) * aloft + 0.17 * slope + 0.34 * sink * (1 - 0.6 * leap),
      (0.17 + 0.07 * pace) * swing,
      0.034 * swing,
    )
    // To throw, the right shoulder goes back and comes round with the arm.
    const snow = !!focus?.snow && ready > 0,
      twist = snow ? (-0.42 + 0.95 * focus.swing) * (1 - focus.lowering) : 0.125
    chest.rotation.set(0.014 * Math.sin(t * 3) + (0.05 * pace + 0.05 * sprint) * f + 0.012 * load, (0.074 + 0.05 * pace) * swing + twist * ready, 0.01 * Math.sin(t * 1.6))
    head.rotation.set(
      -(0.13 * pace + 0.12 * sprint) * f - 0.02 * load - 0.5 * jumpLean(s) * aloft - 0.2 * sink - 0.015 * Math.sin(t * 2.8) - ready * (tilt * 0.59 + 0.048),
      0.106 * Math.sin(t * 1.29) * (1 - f) - (0.1 + 0.09 * pace) * swing - (snow ? twist * 0.8 * ready : 0),
      0.011 * Math.cos(t * 1.32),
    )
    const windup = kickPhase < 0.35 ? Math.sin((PI * kickPhase) / 0.35) ** 2 : 0
    const strike = kickPhase > 0.19 ? Math.sin((PI * (kickPhase - 0.19)) / 0.81) ** 2 : 0
    spine.rotation.x += 0.133 * windup - 0.094 * strike
    chest.rotation.y += 0.332 * (strike - windup)
    let floor = Infinity
    for (let j = 0; j < 2; j++) {
      let b = 4 + j * 3,
        l = 10 + j * 3,
        k = j ? -1 : 1
      const [w1, w2] = gait(a + j * 0.5, walk),
        [r1, r2] = gait(a + j * 0.5, run)
      let thigh = mix(w1, r1, pace) * f - 0.015 - 0.25 * slope * f
      let calf = mix(w2, r2, pace) * f + 0.032 + 0.24 * slope * f
      const stride = Math.cos(TAU * a) * k * f
      thigh = mix(thigh, thigh * advance - 0.16, ready)
      thigh -= 1.02 * crouch
      calf += 1.76 * crouch + 0.19 * ready
      if (j === 1) {
        thigh += 0.359 * windup - 1.39 * strike
        calf += 1.23 * windup + 0.118 * strike
      }
      bones[l].rotation.set(
        thigh,
        0.11 * k * ready,
        0.036 * k * (1 - f) + 0.05 * k * (aloft * (1 - leap) + crouch) - 0.035 * k * pace * f +
          ready * (0.088 * k + 0.26 * strafe * stride),
      )
      bones[l + 1].rotation.set(calf, 0, 0)
      bones[l + 2].rotation.set(-thigh - calf + Math.max(0, calf - 0.51) * 0.49 * (1 - crouch), 0, 0)
      let limb =
        0.404 * Math.cos(thigh) +
        0.009 * Math.sin(thigh) +
        0.367 * Math.cos(thigh + calf) -
        0.025 * Math.sin(thigh + calf)
      floor = Math.min(floor, -limb)
      if (planted > 0) step.pose(j, bones[l], bones[l + 1], bones[l + 2], hips.rotation.y, planted)
      // Elbows stay folded at a run. They close as the hand comes up in
      // front of the chest and open as it passes the hip.
      const back = Math.cos(TAU * a) * weight * k
      bones[b].rotation.set(
        0.084 + (0.17 + 0.07 * sprint) * pace * weight + (0.36 + (0.16 + 0.2 * sprint) * pace) * back - 0.45 * crouch,
        0.06 * k - 0.2 * k * pace * weight,
        -k * (0.031 - (0.1 + 0.03 * sprint) * pace * weight + 0.014 * Math.cos(t * 2) - 0.3 * crouch),
      )
      // Restore every axis before blending a greeting or a two-handed grip.
      bones[b + 1].rotation.set(
        -0.124 - (0.22 + 1.36 * Math.min(1, 1.3 * pace)) * weight + 0.27 * pace * back - 0.5 * crouch, 0, 0)
      bones[b].rotation.z -= k * (0.331 * windup + 0.516 * strike)
      bones[b].rotation.x += k * (0.312 * windup - 0.464 * strike)
      bones[b + 2].rotation.set(0.058 * Math.sin(t * 1.5), 0, 0.045 * k)
    }
    gaitPose('walk', bones, a, walking)
    gaitPose('brisk', bones, a, striding)
    gaitPose('jog', bones, a, running)
    gaitPose('sprint', bones, a, flat)
    if (reach > 0) {
      // Arms circle for balance on a drop longer than his own jump.
      const flail = clamp((fall - 1.3 * push) / 5, 0, 1)
      for (let j = 0; j < 2; j++) {
        const b = 4 + j * 3, l = 10 + j * 3, k = j ? -1 : 1
        const [hip, knee, foot] = jumpLeg(s, j !== lead)
        const [up, out, elbow] = jumpArm(s, j !== lead)
        turn(bones[l], hip, 0.05 * k, aloft)
        turn(bones[l + 1], knee, 0, aloft)
        turn(bones[l + 2], foot - hip - knee, 0, aloft)
        turn(bones[b], up, k * out, reach)
        turn(bones[b + 1], elbow, 0, reach)
      }
      gaitPose('sprint', bones, leapPhase(s, lead), leap * aloft, leap * reach)
      for (let j = 0; j < 2 && flail > 0; j++)
        turn(bones[4 + j * 3], -0.8 - 0.55 * Math.sin(t * 11 + j * 2.4),
          (j ? -1 : 1) * (1 + 0.3 * Math.cos(t * 11 + j * 2.4)), flail * reach)
    }
    const greeting = greet(dt, wave && ready < 0.25, ready)
    updateHands(greeting, Math.max(ready, 0.5 * running))
    expression.set(
      1 - fade(Math.abs((t % 3.83) - 2.6), 0.014, 0.105),
      0,
      -0.25 * Math.sin(t * 1.29) * (1 - f),
      0.095 + greeting * 0.83,
    )
    if (focus?.snow) rig.toss(ready, tilt, focus.swing, focus.lowering, focus.since > 0.24)
    else rig.pose(ready, tilt, focus?.kick || 0, focus?.lowering || 0, focus?.shoulder ?? 1)
    updateArms()
    root.position.y =
      root.scale.y * mix(mix(clamp(0.175 - floor, 0.87 - 0.32 * crouch, 0.968), 0.945, aloft) +
        0.005 * Math.sin(t * 2.17), step.height(), planted)
    for (const [name, amount] of [['walk', walking], ['brisk', striding], ['jog', running], ['sprint', flat]])
      if (amount > 0.001)
        root.position.y = mix(root.position.y, root.scale.y * gaitHeight(name, a), amount * (1 - aloft))
    if (sink > 0.01 && walking > 0) {
      // Take the landing in the knees and carry on.
      const tall = soleReach(), bend = 0.36 * sink * walking
      for (const l of [10, 13]) {
        bones[l].rotateX(-bend)
        bones[l + 1].rotateX(2 * bend)
        bones[l + 2].rotateX(-bend)
      }
      root.position.y -= root.scale.y * (tall - soleReach())
    }
    if (tuck > 0) {
      // The hips stay where they were, and the knees bend as far as that needs.
      root.position.y -= tuck
      const room = root.position.y / root.scale.y
      for (let i = 0, bend = 0.6; i < 8 && (i || soleReach() > room); i++, bend /= 2) {
        const more = soleReach() > room ? bend : -bend
        for (const l of [10, 13]) {
          bones[l].rotateX(-more)
          bones[l + 1].rotateX(2 * more)
          bones[l + 2].rotateX(-more)
        }
      }
    }
    // `jump` is twice the height above the ground until it reaches one.
    if (jump < 1 && (reach > 0 || walking > 0.01)) root.position.y = Math.max(root.position.y, root.scale.y * soleReach() - jump / 2)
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
    named,
    expression,
    pos: group.position,
    move,
    tip: rig.tip,
    // After somebody else has moved the arms.
    fitSleeves: updateArms,
    // Closes both hands around something, from 0 to 1.
    grasp: (hold) => updateHands(0, hold),
    shoot: (weight, lift) => {
      rig.shoot(weight, lift)
      updateArms()
      updateHands(0, 0.38 * weight)
    },
  }
}
