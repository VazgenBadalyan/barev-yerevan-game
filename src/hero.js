import { peopleStride, legOf } from './peopleStride.js'
import { peopleMaterial } from './peopleMaterial.js'
import { PersonBody, figure, summerBody } from './peopleBody.js'
import { heroMotion } from './heroMotion.js'
import { heroSeat } from './heroSeat.js'
import { greetingRig } from './greeting.js'
import { aimRig } from './pose.js'
import * as T from 'three'
import { models, scene, mesh, mat, PI, TAU, clamp, damp, mix, rnd } from './engine.js'
const fade = (x, a, b) => T.MathUtils.smoothstep(x, a, b)

// Aram: a young man from Yerevan in his red varsity jacket with the mountain on
// its back. The figure, its pictures and joints come from models/aram.glb.
function gait(a, frames) {
  const phase = (a % 1) * frames.length,
    i = Math.floor(phase)
  return frames[i].map((v, k) => mix(v, frames[(i + 1) % frames.length][k], phase - i))
}
// Legs on stairs, in the water grip and in the air: thigh and knee.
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
// Other modules know the joints by these places in the list.
const order = ['Hips', 'Spine', 'Chest', 'Head']
for (const s of ['_L', '_R']) order.push('UpperArm' + s, 'LowerArm' + s, 'Hand' + s)
for (const s of ['_L', '_R']) order.push('UpperLeg' + s, 'LowerLeg' + s, 'Foot' + s)
const above = { Spine: 'Hips', Chest: 'Spine', Head: 'Chest', UpperArm: 'Chest', LowerArm: 'UpperArm', Hand: 'LowerArm', Fingers: 'Hand', Tips: 'Fingers', UpperLeg: 'Hips', LowerLeg: 'UpperLeg', Foot: 'LowerLeg', Toes: 'Foot' }

// The figure with its joints. The one who walks and the one at the wheel share the
// shape, the clothes and the face.
function person(own, skin) {
  const root = new T.Group(),
    named = {}
  for (const [name, at] of Object.entries(own.joints)) {
    const b = (named[name] = new T.Bone())
    b.name = name
    b.position.fromArray(at)
  }
  for (const [name, b] of Object.entries(named)) {
    const [part, side] = name.split('_'),
      up = above[part] && (named[above[part] + '_' + side] ? above[part] + '_' + side : above[part])
    if (up) b.position.sub(new T.Vector3().fromArray(own.joints[up]))
    ;(up ? named[up] : root).add(b)
  }
  const body = new PersonBody(summerBody('hero', models.aram.scene.getObjectByProperty('isMesh', true).geometry), skin)
  body.castShadow = body.receiveShadow = true
  body.frustumCulled = false
  // In winter he takes a scarf.
  body.outside = true
  body.style = 'hero'
  root.add(body)
  root.updateMatrixWorld(true)
  body.bind(new T.Skeleton(Object.values(named)))
  return { root, named }
}

export function hero() {
  const group = new T.Group(),
    obj = new T.Group()
  group.add(obj)
  group.userData.contactShadow = true
  scene.add(group)
  const expression = new T.Vector4(0, 0, 0, 0)
  const own = figure('hero')
  const skin = peopleMaterial(models.aram.scene.getObjectByProperty('isMesh', true).material, {
    hair: 0x1f1611, top: 0xa3222c, bottom: 0x1f2430, shoes: 0xe2e0da, shirt: 0xe4e2dc, scarf: 0, bag: 0,
    expression, eye: own.eye, jaw: own.jaw, looseHair: true, coat: { value: new T.Color() }, muffler: { value: new T.Color(0x2c3444) },
  })
  const { root, named } = person(own, skin)
  root.scale.setScalar(0.969)
  obj.add(root)
  const bones = order.map((name) => named[name])
  const [hips, spine, chest, head] = bones
  // His hair used to be planted at random. The city behind it is laid out with
  // the numbers that follow, so they still have to be drawn.
  for (let i = 0; i < 104 * 5; i++) rnd()
  const shadow = mesh(new T.PlaneGeometry(1.39, 1.06), mat.shade, 0, 0.021, 0, false, group)
  const rig = aimRig(root, bones)
  const greet = greetingRig(bones)
  const step = peopleStride(legOf(own.joints), { floor: own.sole, hero: true })
  const motion = heroMotion(named),
    waist = hips.position.clone()
  const tall = step.lift + step.sole + step.upper + step.lower
  // One number for both joints of the fingers: 0 relaxed, 1 a fist, below 0 flat.
  function grip(left, right) {
    for (const [s, k, v] of [['_L', -1, left], ['_R', 1, right]]) {
      named['Fingers' + s].rotation.z = k * v * 0.95
      named['Tips' + s].rotation.z = k * v * 0.9
    }
  }
  let t = 0,
    a = 0,
    weight = 0,
    pace = 0,
    turn = null,
    lean = 0,
    push = 0,
    before = 0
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
    pace = damp(pace, clamp((speed - 1.7) / 1.3, 0, 1), 10, dt)
    a = motion.advance(dt, speed, root.scale.z)
    // The water grip, jumps, kicks and landings have authored poses, everything else
    // is recorded.
    const recorded = kickPhase > 0 ? 0 : (1 - ready) * (1 - jump) * (1 - landing)
    // Into a bend one leans, at the start forwards, and backwards to stop.
    const yaw = group.rotation.y,
      bend = turn === null || !dt ? 0 : Math.atan2(Math.sin(yaw - turn), Math.cos(yaw - turn)) / dt
    turn = yaw
    lean = damp(lean, clamp(-bend * speed * 0.016, -0.2, 0.2), 7, dt)
    push = damp(push, dt ? clamp(((speed - before) / dt) * 0.012, -0.1, 0.12) : 0, 6, dt)
    before = speed
    root.rotation.set(push * recorded, 0, lean * recorded)
    const f = weight * (1 - jump),
      still = 1 - f,
      breath = Math.sin(t * 1.9)
    hips.position.copy(waist)
    hips.position.x += 0.011 * Math.sin(t * 0.62) * still * (1 - recorded)
    hips.rotation.set(0, -0.18 * ready, 0)
    spine.rotation.set(0.012 + 0.03 * pace * f + 0.085 * jump + 0.17 * slope, 0, 0.012 * Math.sin(t * 0.62) * still)
    // To throw, the right shoulder goes back and comes round with the arm.
    const snow = !!focus?.snow && ready > 0,
      twist = snow ? (-0.42 + 0.95 * focus.swing) * (1 - focus.lowering) : 0.125
    chest.rotation.set(0.012 * breath, twist * ready, 0.008 * Math.sin(t * 1.6))
    head.rotation.set(
      -0.015 * Math.sin(t * 2.1) - ready * (tilt * 0.59 + 0.048),
      0.106 * Math.sin(t * 0.83) * still - (snow ? twist * 0.8 * ready : 0),
      0.011 * Math.cos(t * 1.32),
    )
    for (const [b, k] of [[4, 1], [7, -1]]) {
      // In a leap the arm opposite the front leg swings forward, the other one back.
      bones[b].rotation.set(0.02 + (k > 0 ? 0.42 : -0.85) * jump + 0.01 * breath, 0.05 * k, k * (0.2 * jump - 0.07 * (1 - ready)))
      // Restore every axis before blending a greeting or a two-handed grip.
      bones[b + 1].rotation.set(-0.14 - 0.03 * Math.sin(t * 0.9 + k) - 0.75 * jump, 0, 0)
      bones[b + 2].rotation.set(0.04 * Math.sin(t * 1.5), 0, 0.03 * k)
    }
    if (snow) spine.rotation.x += ready * (0.2 * focus.swing + 0.24 * focus.lowering - 0.05)
    grip(0.06, 0.06)
    const windup = kickPhase < 0.35 ? Math.sin((PI * kickPhase) / 0.35) ** 2 : 0
    const strike = kickPhase > 0.19 ? Math.sin((PI * (kickPhase - 0.19)) / 0.81) ** 2 : 0
    spine.rotation.x += 0.22 * landing + 0.133 * windup - 0.094 * strike
    chest.rotation.y += 0.332 * (strike - windup)
    let floor = Infinity
    for (let j = 0; j < 2; j++) {
      const b = 4 + j * 3,
        l = 10 + j * 3,
        k = j ? -1 : 1,
        toes = named[j ? 'Toes_R' : 'Toes_L']
      const [w1, w2] = gait(a + j * 0.5, walk),
        [r1, r2] = gait(a + j * 0.5, run)
      let thigh = mix(w1, r1, pace) * f - 0.004 - 0.25 * slope * f - jump * (j ? 0.12 : 1.06)
      let calf = mix(w2, r2, pace) * f + 0.012 + 0.24 * slope * f + jump * 0.86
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
        ready * (0.088 * k + 0.26 * strafe * stride),
      )
      bones[l + 1].rotation.x = calf
      bones[l + 2].rotation.x = -thigh - calf + Math.max(0, calf - 0.51) * 0.49
      toes.rotation.x = 0
      floor = Math.min(floor, -(step.upper * Math.cos(thigh) + step.lower * Math.cos(thigh + calf)))
      bones[b].rotation.z += k * (0.331 * windup + 0.516 * strike)
      bones[b].rotation.x += k * (0.312 * windup - 0.464 * strike)
    }
    motion.pose(weight, recorded)
    hips.position.x += motion.sway() * recorded
    hips.position.z += motion.fore() * recorded
    if (slope && recorded) {
      // Up the stairs the knees come higher.
      for (const l of [10, 13]) {
        const up = Math.max(0, -bones[l].rotation.x) * slope * 0.9 * recorded
        bones[l].rotation.x -= up
        bones[l + 1].rotation.x += up * 1.25
        bones[l + 2].rotation.x -= up * 0.25
      }
      spine.rotation.x += 0.2 * slope * recorded
    }
    if (recorded) grip(mix(0.12, 0.62, pace * weight), mix(0.12, 0.62, pace * weight))
    const greeting = greet(dt, wave && ready < 0.25, ready)
    if (greeting || ready) grip(mix(0.06, 0.85, ready), mix(mix(0.06, -0.28, greeting), snow ? 0.42 : 0.85, ready))
    expression.set(
      1 - fade(Math.abs((t % 3.83) - 2.6), 0.014, 0.105),
      0,
      -0.25 * Math.sin(t * 1.29) * still,
      0.095 + greeting * 0.83,
    )
    if (focus?.snow) rig.toss(ready, tilt, focus.swing, focus.lowering, focus.since > 0.24)
    else rig.pose(ready, tilt, focus?.kick || 0, focus?.lowering || 0, focus?.shoulder ?? 1)
    root.position.y =
      root.scale.y * mix(mix(clamp(step.lift + step.sole - floor, tall - 0.11, tall - 0.004), tall - 0.05, jump) +
        0.003 * breath * still, motion.height(), recorded)
    // The lean turns about his feet, not about his waist.
    root.position.x = -root.position.y * Math.sin(root.rotation.z)
    root.position.z = root.position.y * Math.sin(root.rotation.x)
    shadow.rotation.x = -PI / 2 + Math.cos(group.rotation.y) * slope
    shadow.position.y = slope ? 0.155 : 0.026
  }
  move(0, 0)
  let driver
  return {
    atWheel() {
      // The face shares its material. Never freeze a mid-wave smile or a blink.
      expression.set(0, 0, 0, 0.095)
      return (driver ??= heroSeat(person(own, skin)))
    },
    group,
    obj,
    bones,
    named,
    expression,
    pos: group.position,
    move,
    tip: rig.tip,
    shoot: (weight, lift) => {
      rig.shoot(weight, lift)
      grip(0.32 * weight, 0.32 * weight)
    },
  }
}
