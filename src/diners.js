import { dinnerPerformance } from './armenPerformance.js'
import { armenHead } from './armenHead.js'
import { dress, wardrobe } from './armenShirt.js'
import { arms, seatedPose, tableFrame } from './armenArms.js'
import * as T from 'three'
import { PI, V, mesh, scene, std, textures, mat } from './engine.js'
import { resident } from './residents.js'
import { palmOffset } from './sleeves.js'
import { dough } from './khinkali.js'

const doughShell = dough(false, 84, 27)
const doughSkin = std(0xf7daa6, { vertexColors: true, side: T.DoubleSide, roughness: 0.31 })
export function dumpling(x, y, z, s = 0.054, parent = scene) {
  const d = mesh(doughShell, doughSkin, x, y, z, true, parent)
  d.scale.setScalar(s)
  return d
}

export function arm(bones, model, side) {
  const first = bones['UpperArm_' + side],
    second = bones['LowerArm_' + side],
    sign = side === 'R' ? -1 : 1
  const palm = palmOffset(V(), model, side)
  const a = second.position.length(),
    b = palm.length(),
    restA = second.position.clone().normalize(),
    restB = palm.normalize()
  const dir = V(),
    bend = V(),
    lower = V(),
    inv = new T.Quaternion()
  // Solve in the chest's local frame so both the hands and the food follow a lean.
  const startUpper = new T.Quaternion(), startLower = new T.Quaternion()
  return (x, y, z, weight = 1) => {
    if (weight <= 0) return
    if (weight < 1) {
      startUpper.copy(first.quaternion)
      startLower.copy(second.quaternion)
    }
    dir.set(x, y - 0.35, z + 0.024).sub(first.position)
    const length = T.MathUtils.clamp(dir.length(), Math.abs(a - b) + 0.002, a + b - 0.002)
    dir.normalize()
    bend.set(0.56 * sign, -1, -0.17)
    bend.addScaledVector(dir, -dir.dot(bend)).normalize()
    const along = (length * length + a * a - b * b) / (2 * length)
    bend.multiplyScalar(Math.sqrt(Math.max(0, a * a - along * along))).addScaledVector(dir, along)
    lower.copy(dir).multiplyScalar(length).sub(bend)
    first.quaternion.setFromUnitVectors(restA, bend.normalize())
    inv.copy(first.quaternion).invert()
    second.quaternion.setFromUnitVectors(restB, lower.applyQuaternion(inv).normalize())
    if (weight < 1) {
      first.quaternion.slerp(startUpper, 1 - weight)
      second.quaternion.slerp(startLower, 1 - weight)
    }
  }
}
const spoon = std(0xe1d5bb, { metalness: 0.7, roughness: 0.22 })
const ease = T.MathUtils.smoothstep
// Contact shadows stay on the wood and runner as each hand leaves the table.
function handShadow(x, z, side) {
  const material = mat.shade.clone()
  const shadow = mesh(
    new T.PlaneGeometry(0.186, 0.231),
    material,
    x + side * 0.313,
    0.815,
    z + (side < 0 ? 0.429 : 0.47),
    false,
  )
  shadow.rotation.set(-PI / 2, 0, -side * 0.32)
  return (weight) => {
    shadow.visible = weight > 0.005
    material.opacity = 0.76 * weight
  }
}

// Launch from the edge of the bite in restaurant space. Gravity takes the
// drops to the palm even when he pulls his head back.
function broth(outfit, food, rig) {
  const gold = std(0xf2c77a, { roughness: 0.13, metalness: 0.18, emissive: 0x6e3512 })
  const shape = new T.SphereGeometry(1, 10, 8)
  const drops = Array.from({ length: 13 }, (_, i) => {
    const object = mesh(shape, gold, 0, 0, 0, false, outfit)
    const r = 0.002 + 0.0018 * (0.5 + 0.5 * Math.cos(i * 9.33))
    object.scale.set(r, r * 2.06, r)
    return {
      object,
      origin: null,
      start: 2.095 + i * 0.019,
      velocity: V(
        0.18 + 0.23 * Math.sin(i * 3.719),
        0.295 + 0.19 * Math.cos(i),
        0.39 + 0.15 * Math.cos(i * 8.41),
      ),
    }
  })
  return (k, tableQ) => {
    if (k < 2.095 || k > 2.62) {
      for (const d of drops) {
        d.object.visible = false
        d.origin = null
      }
      return
    }
    const toTable = tableQ.clone().invert()
    const pivot = rig.bones.Chest.position.clone().applyQuaternion(rig.bones.Spine.quaternion)
    for (const d of drops) {
      const age = k - d.start
      if (age < 0) d.origin = null
      d.object.visible = age >= 0 && age < 0.211 + 0.016 * Math.cos(15 * d.start)
      if (!d.object.visible) continue
      if (!d.origin)
        d.origin = V(0, -0.039, 0.039)
          .applyQuaternion(food.quaternion)
          .add(food.position)
          .add(outfit.position)
          .applyQuaternion(toTable)
          .add(pivot)
      const p = d.origin.clone().addScaledVector(d.velocity, age)
      p.y -= 4.905 * age * age
      d.object.position.copy(p.sub(pivot).applyQuaternion(tableQ)).sub(outfit.position)
      d.object.rotation.z = -0.36 + 0.32 * Math.sin(age * 25)
    }
  }
}

export function diner(x, z, angle, y, model, tile, serial, dish, shirt, parent = scene) {
  const host = dish === 'khinkali'
  const r = resident(0, () => new T.Object3D(), model, { tile, serial, shirt, armen: host, parent })
  r.group.position.set(x, y, z)
  r.group.rotation.y = angle
  const b = r.bones
  const food = new T.Group()
  let piece, poseArms, right, left, shadowL, shadowR, outfit, perform, splash, bitten, expression
  if (host) {
    expression = armenHead(b.Head, r.expression)
    const m = wardrobe(textures.armen)
    outfit = dress(b.Chest, m)
    poseArms = arms(outfit, m)
    shadowL = handShadow(x, z, 1)
    shadowR = handShadow(x, z, -1)
    outfit.add(food)
    piece = dumpling(0, -0.068, 0, 0.055, food)
    bitten = dough(true, 84, 27)
    splash = broth(outfit, food, r)
    perform = dinnerPerformance()
  } else {
    right = arm(b, model, 'R')
    left = model === 0 ? null : arm(b, model, 'L')
    b.Chest.add(food)
    mesh(new T.CylinderGeometry(0.004, 0.005, 0.18, 6), spoon, 0, 0, 0, true, food).rotation.z = -PI / 2
    mesh(new T.SphereGeometry(0.02, 8, 5), spoon, 0.095, 0, 0, true, food).scale.set(1.37, 0.32, 0.94)
    piece = mesh(
      new T.SphereGeometry(0.019, 7, 5),
      {
        cake: std(0xca8538),
        grill: std(0x8b4021),
        soup: std(0xd5802d),
        salad: std(0x58842a),
        dolma: std(0x68622c),
      }[dish],
      0.092,
      0.012,
      0,
      true,
      food,
    )
  }
  const update = (dt, t, sceneTime, talking, q, seat = 0, finished, amplitude = 0, spillAge = -1) => {
    const offset = t + serial * 2.316
    const act = host ? perform(dt, sceneTime, !!q && q.z < 0, amplitude) : null
    const k = host ? act.k : offset % (5.45 + (serial % 4))
    const lift = host ? act.lift : ease(k, 0.36, 1.39) - ease(k, 2.16, 3.36)
    const gesture = host ? act.gesture : 0
    const chat = host ? talking : k > 4.47 && Math.sin(offset * 2) > 0.1
    r.group.userData.talking = chat
    r.move(dt, 0)
    r.root.position.y = 0.597 / r.group.scale.y
    for (const sign of [-1, 1]) {
      const side = sign < 0 ? 'R' : 'L'
      b['UpperLeg_' + side].rotation.set(-1.5, -0.14 * sign, 0, 'YXZ')
      b['LowerLeg_' + side].rotation.x = 1.56
      b['Foot_' + side].rotation.x = -0.06
    }
    const breath = Math.sin(offset * 1.77)
    if (host) {
      const { rest, eaten, catchBroth, nod, lookDown, recoil, doubleTake, swallow } = act
      // Bend at the hips, then bring his chin toward the food. The glance
      // from the splash to the player leads the shoulders by half a beat.
      b.Spine.rotation.set(
        0.128 + 0.059 * seat + 0.101 * lift - 0.054 * recoil + 0.006 * breath,
        0.026 - 0.061 * lift,
        -0.028 + 0.051 * lift - 0.033 * gesture,
      )
      b.Chest.rotation.set(
        0.052 + 0.044 * lift - 0.034 * swallow + 0.007 * breath,
        0.041 - 0.097 * lift - 0.103 * gesture + 0.009 * Math.sin(offset * 1.22),
        0.016 * catchBroth,
      )
      b.Head.rotation.set(
        -0.045 +
          0.216 * lookDown +
          0.057 * nod -
          0.079 * swallow -
          0.054 * doubleTake -
          0.032 * seat +
          0.008 * breath,
        -0.094 + 0.024 * seat - 0.047 * lift + 0.099 * gesture + 0.098 * catchBroth,
        0.018 + 0.084 * doubleTake - 0.043 * nod - 0.044 * recoil,
      )
      expression.set(
        Math.max(lookDown * 0.84, act.chew) * (1 - ease(k, 2.96, 3.29)),
        doubleTake + 0.41 * recoil,
      )
      r.expression.y = act.mouth
      r.expression.x =
        sceneTime >= 0 && k < 7.55
          ? Math.max(0.19 * recoil, ease(k, 4.51, 4.59) - ease(k, 4.59, 4.68))
          : r.expression.x
      if (spillAge >= 0) {
        // His eyes reach the plate first, then the shoulders lift with a
        // quiet laugh. Both forearms stay on their existing table targets.
        const down = 1 - ease(spillAge, 0.15, 0.59)
        const grin = ease(spillAge, 0.29, 0.72) - ease(spillAge, 1.44, 1.97)
        const chuckle = Math.sin(13.3 * spillAge) * grin
        b.Head.rotation.x += 0.25 * down - 0.084 * grin + 0.046 * chuckle
        b.Head.rotation.z += 0.117 * grin
        b.Chest.rotation.x += 0.041 * down + 0.021 * chuckle
        expression.set(down * 0.87, grin)
        r.expression.w = 0.47 + 0.53 * grin
        r.expression.x = Math.max(0, chuckle * 0.64)
        r.expression.y = Math.max(act.mouth, grin * (0.23 + 0.17 * chuckle))
      }
      const knotHeight = 0.904 - 0.039 * eaten * ease(k, 2.77, 3.96)
      const { toChest, mouth, tableQ } = tableFrame(r, outfit)
      const pose = seatedPose({
        lift,
        rest,
        catchBroth,
        gesture,
        nod,
        tableQ,
        plate: toChest(-0.054, knotHeight, 0.428),
        leftRest: toChest(0.349, 0.842, 0.401),
        rightRest: toChest(-0.326, 0.844, 0.358),
        mouth,
      })
      shadowL((1 - gesture - catchBroth) ** 3)
      shadowR(rest ** 3)
      poseArms(pose)
      food.position.copy(pose.knot)
      food.quaternion.copy(pose.foodQ)
      const size = 0.055 * (1 - 0.61 * eaten)
      piece.geometry = k < 1.64 ? doughShell : bitten
      splash(k, tableQ)
      piece.scale.setScalar(size)
      piece.position.y = -1.23 * size
      return
    }
    const chew = ease(k, 1.15, 1.48) - ease(k, 3.45, 3.93)
    const nod = Math.sin(offset * 5.3)
    b.Spine.rotation.x = 0.051 + 0.065 * lift + 0.008 * nod
    b.Chest.rotation.y = 0.027 * Math.sin(offset * 1.22) - 0.076 * lift
    b.Head.rotation.set(
      0.026 + 0.156 * lift + 0.143 * (1 - ease(k, 0.12, 0.97)) + 0.032 * nod + (chat ? 0.039 * nod : 0),
      0.225 * Math.sin(offset * 1.36) * (1 - lift) - 0.106 * lift,
      0.012 * nod,
    )
    if (chew > 0) r.expression.y = chew * (0.49 + 0.43 * Math.cos(13 * k))
    const hx = -0.164 + 0.052 * lift,
      hy = 0.275 + 0.412 * lift,
      hz = 0.423 - 0.236 * lift + 0.065 * Math.sin(PI * lift)
    right(hx, hy, hz)
    left?.(0.244, 0.24, 0.38)
    food.position.set(hx, hy - 0.35, hz + 0.024)
    food.rotation.set(0.08, 0.17 * lift, 0.14 * lift)
    piece.visible = k < 1.46 || k > 3.28
  }
  update(0, 0, -1, false)
  if (parent !== scene) {
    update.guest = { rig: r, right, left, food, model }
    update.seat = (position, angle, portrait, color) => {
      r.group.position.copy(position)
      r.group.rotation.y = angle
      r.group.userData.changeGuest(portrait, color)
    }
  }
  return update
}

export function server() {
  const r = resident(0, () => new T.Object3D(), 0, { tile: 0, serial: 22, shirt: 0xf8eee1 })
  return (dt, t) => {
    const a = 0.65 * t,
      speed = Math.abs(Math.sin(a))
    r.pos.set(-8.18 + 1.97 * Math.sin(a), 0.04, -11.25)
    r.group.rotation.y = Math.atan(3.8 * Math.cos(a))
    r.move(dt, 1.28 * Math.abs(Math.cos(a)))
    r.bones.Head.rotation.y = 0.4 * speed
  }
}

// Carry the tray level between the service counter and the window tables.
export function waiter() {
  const body = resident(0, () => new T.Object3D(), 6, { tile: 11, serial: 20, shirt: 0x354459 })
  const reach = arm(body.bones, 6, 'R')
  const tray = mesh(
    new T.CylinderGeometry(0.245, 0.234, 0.023, 36),
    spoon,
    -0.146,
    0.314,
    0.427,
    true,
    body.root,
  )
  const apron = mesh(
    new T.CylinderGeometry(0.201, 0.216, 0.352, 18),
    std(0x202534),
    0,
    -0.173,
    -0.023,
    true,
    body.root,
  )
  apron.scale.z = 0.685
  const cup = std(0xfff3dc),
    coffee = std(0x391805)
  for (const s of [-1, 1]) {
    mesh(new T.CylinderGeometry(0.086, 0.067, 0.014, 20), cup, s * 0.101, 0.022, 0, true, tray)
    mesh(new T.CylinderGeometry(0.053, 0.038, 0.073, 20), cup, s * 0.101, 0.061, 0, true, tray)
    mesh(new T.CylinderGeometry(0.047, 0.047, 0.003, 20), coffee, s * 0.101, 0.099, 0, true, tray)
    mesh(new T.TorusGeometry(0.021, 0.006, 6, 18), cup, s * 0.155, 0.066, 0, true, tray)
  }
  let phase = 1
  return (dt, t, cue, talking, q) => {
    const a = phase * 0.372
    const x = -5.426,
      z = -5.312 + 3.582 * Math.sin(a)
    if (Math.hypot(x - q.x, z - q.z) < 0.879) return
    phase += dt
    body.pos.set(x, 0.034, z)
    body.group.rotation.y = Math.atan2(-0.148, Math.cos(a))
    body.move(dt, 1.31 * Math.abs(Math.cos(a)))
    body.bones.Chest.rotation.set(0, 0, 0)
    body.bones.Spine.rotation.set(0, 0, 0)
    reach(-0.146, 0.267, 0.427)
    body.bones.Head.rotation.y = 0.19 * Math.sin(t * 1.25)
  }
}
