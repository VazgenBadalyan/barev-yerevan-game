import { StreetBody } from './winterCoats.js'
import { groundStride } from './groundStride.js'
import { talkingHead } from './talkingHead.js'
import { canLift, sleeveWeights } from './sleeves.js'
import { complexionMaterial, shape } from './complexion.js'
import { portraitDetail } from './portraitDetail.js'
import * as T from 'three'
import { scene, textures, models, faces, arrival, PI, clamp, damp, unseen } from './engine.js'
import { isHere } from './lateArrivals.js'

// Neutral-pose measurements in each source mesh. Nose height, depth, stature,
// two pocketed sleeves (1 for left only), and matching portrait tiles.
const fit = [
  [0.759, 0.131, 0.886, 1, [0, 3, 5]],
  [0.769, 0.137, 0.969, 2, [9, 11, 10]],
  [0.771, 0.151, 0.904, 0, [1, 6, 3]],
  [0.765, 0.143, 0.977, 0, [8, 14, 11]],
  [0.77, 0.135, 0.925, 0, [13, 12]],
  [0.751, 0.132, 0.88, 0, [5, 2, 0]],
  [0.766, 0.133, 0.935, 0, [15, 11, 8]],
  [0.766, 0.134, 0.862, 0, [7, 4, 2]],
  [0.757, 0.138, 0.958, 2, [14, 9]],
  [0.729, 0.128, 0.91, 0, [3, 1]],
]
const choices = [
  [0, 2, 0],
  [1, 8, 1],
  [2, 0, 5],
  [3, 8, 3],
  [4, 4, 4],
  [5, 7, 5],
  [6, 3, 1],
]
const counts = choices.map(() => 0),
  shapes = new Map()
const smooth = (x, a, b) => T.MathUtils.smoothstep(x, a, b)
function rigGeometry(n, source) {
  if (!shapes.has(n)) shapes.set(n, source.clone())
  const geo = shapes.get(n)
  if (geo.attributes.skinIndex) return geo
  // On a phone the figure can still be on its way. It moves into this shape,
  // which everybody of this build is already wearing.
  if (!isHere(source)) {
    arrival(faces[n], ({ scene }) => rigGeometry(n, scene.getObjectByProperty('isMesh', true).geometry))
    return geo
  }
  if (!isHere(geo)) geo.copy(source)
  const v = geo.attributes.position
  const arms = sleeveWeights(n, v, geo.index.array)
  const ids = new Uint16Array(v.count * 4),
    weight = new Float32Array(ids.length)
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      y = v.getY(i),
      u = Math.abs(x),
      side = x > 0 ? 0 : 1
    const sleeve = 4 + side * 2,
      hip = 8 + side * 3
    const arm = arms[i]
    const elbow = 1 - smooth(y, 0.185, 0.304)
    let base, blend
    if (y > 0.535) {
      base = 2
      blend = smooth(y, 0.574, 0.706)
    } else if (y > 0.147) {
      base = 1
      blend = smooth(y, 0.147, 0.34)
    } else if (y > -0.024) {
      base = 0
      blend = smooth(y, -0.024, 0.147)
    } else if (y > -0.29) {
      base = 0
      blend = smooth(-y, 0.024, 0.216) * smooth(u, 0.001, 0.051)
    } else if (y > -0.685) {
      base = hip
      blend = smooth(-y, 0.415, 0.555)
    } else {
      base = hip + 1
      blend = smooth(-y, 0.782, 0.9)
    }
    ids.set([base, base === 0 && y <= -0.024 ? hip : base + 1, sleeve, sleeve + 1], i * 4)
    weight.set([(1 - arm) * (1 - blend), (1 - arm) * blend, arm * (1 - elbow), arm * elbow], i * 4)
  }
  geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(ids, 4))
  geo.setAttribute('skinWeight', new T.Float32BufferAttribute(weight, 4))
  geo.computeBoundingBox()
  return geo
}

// Armen has a custom torso and arms. Retain just the seated lower body
// from his source scan, excluding the hands hanging next to the hips.
function trousers(source, n) {
  const geo = source.clone()
  if (!isHere(source)) {
    arrival(faces[n], () => geo.copy(trousers(source, n)))
    return geo
  }
  const pos = geo.attributes.position,
    ids = geo.index.array,
    kept = []
  const keep = (i) => pos.getY(i) < 0.036 && (pos.getY(i) < -0.21 || Math.abs(pos.getX(i)) < 0.221)
  for (let i = 0; i < ids.length; i += 3) {
    const a = ids[i],
      b = ids[i + 1],
      c = ids[i + 2]
    if (keep(a) && keep(b) && keep(c)) kept.push(a, b, c)
  }
  geo.setIndex(kept)
  return geo
}

const lookOf = (index, serial, custom) => custom ?? (index === 2 && serial === 2 ? 9 : choices[index][serial % 3])
const closeLook = (n, index, seated) => !seated && (n === 5 || (n === 0 && index !== 0))

// Hundreds of people live in the city and a phone sees a few dozen. Somebody far
// away has a place and a turn in the line, and gets a body when they are first seen.
export function residentWhenSeen(index, blob, custom, seated) {
  const serial = seated?.serial ?? counts[index]++,
    n = lookOf(index, serial, custom)
  const group = new T.Group()
  scene.add(group)
  let body = null,
    waiting = []
  function here() {
    if (body) return body
    body = resident(index, blob, custom, seated, true, { serial, group })
    for (const use of waiting) use(body)
    waiting = null
    return body
  }
  const person = {
    group,
    pos: group.position,
    canLift: canLift(n),
    closeUp: closeLook(n, index, seated),
    whenMade: (use) => (body ? use(body) : waiting.push(use)),
    move(...how) {
      if (body || group.visible) here().move(...how)
    },
    portrait(near, ...how) {
      if (body || near) here().portrait?.(near, ...how)
    },
  }
  for (const name of ['obj', 'bones', 'pockets', 'root', 'expression', 'eyes'])
    Object.defineProperty(person, name, { enumerable: true, get: () => here()[name] })
  return person
}

export function resident(index, blob, custom, seated, outside = !seated, known) {
  const serial = known?.serial ?? seated?.serial ?? counts[index]++,
    n = lookOf(index, serial, custom)
  const [, , height, pockets, tiles] = fit[n],
    id =
      seated?.tile ??
      (custom !== undefined ? tiles[0] : tiles[(Math.floor(serial / 3) + (serial % 3)) % tiles.length])
  const female = id < 8
  const group = known?.group ?? new T.Group(),
    obj = new T.Group(),
    root = new T.Group(),
    bones = {},
    list = [],
    rest = []
  const parent = seated?.parent ?? scene
  if (!known) parent.add(group)
  group.add(obj)
  obj.add(root)
  function joint(name, parent, x, y, z) {
    const b = new T.Bone()
    b.name = name
    b.position.set(x, y, z)
    rest.push(b.position.clone())
    if (parent >= 0) b.position.sub(rest[parent])
    const node = parent < 0 ? root : list[parent]
    node.add(b)
    list.push(b)
    bones[name] = b
  }
  joint('Hips', -1, 0, -0.065, -0.025)
  joint('Spine', 0, 0, 0.11, -0.026)
  joint('Chest', 1, 0, 0.35, -0.024)
  joint('Head', 2, 0, 0.632, -0.01)
  for (const side of ['L', 'R']) {
    const f = side === 'L' ? 1 : -1
    joint('UpperArm_' + side, 2, f * (female ? 0.169 : 0.204), 0.515, -0.025)
    joint('LowerArm_' + side, list.length - 1, f * (female ? 0.232 : 0.264), 0.24, -0.025)
  }
  for (const side of ['L', 'R']) {
    const f = side === 'L' ? 1 : -1
    joint('UpperLeg_' + side, 0, f * 0.099, -0.073, -0.027)
    joint('LowerLeg_' + side, list.length - 1, f * 0.107, -0.485, -0.021)
    joint('Foot_' + side, list.length - 1, f * 0.11, -0.85, -0.037)
  }
  const model = models[faces[n]].scene.getObjectByProperty('isMesh', true)
  const geo = rigGeometry(n, model.geometry)
  const color = [0xffffff, 0x878ea4, 0xd4bf9f, 0x606674, 0x86a49e, 0xdda7a0][
    custom !== undefined ? 0 : serial % 6
  ]
  // Only free pedestrians change silhouette. Keep prop users, commuters
  // and seated guests aligned with their authored contact points.
  const mobile = !seated && custom === undefined && canLift(n)
  const carriage = mobile ? Math.sin(2.389 * serial + 1.403 * n) : 0
  const cut = seated ? (seated.bright ? -2 : -1) : (n + 3 * Math.floor(serial / 3) + (serial % 3)) % 5
  const expression = new T.Vector4(0, 0, 0, 0)
  const Body = outside ? StreetBody : T.SkinnedMesh
  const body = new Body(
    seated?.armen ? trousers(geo, n) : geo,
    seated?.armen
      ? model.material
      : complexionMaterial(
          model.material,
          n,
          id,
          seated?.shirt ?? color,
          expression,
          fit[n].slice(0, 2),
          cut,
        ),
  )
  body.castShadow = body.receiveShadow = true
  // Encompass the whole walk cycle, including outstretched hands, without
  // skinning the mesh again just to recompute its bounds.
  body.boundingSphere = new T.Sphere(new T.Vector3(0, 0, 0), 1.66)
  if (outside) unseen.watch(body)
  root.add(body)
  root.updateMatrixWorld(true)
  body.bind(new T.Skeleton(list))
  group.scale.setScalar(height + (serial % 4) * 0.009)
  if (mobile) {
    group.scale.x *= 1 + 0.064 * carriage
    group.scale.z *= 1 + 0.073 * carriage
  }
  if (seated?.parent && seated.parent !== scene) {
    // Three casts share a rig. Only the portrait and fabric material change.
    const looks = new Map([[id, body.material]])
    group.userData.changeGuest = (portrait, shirt) => {
      if (!looks.has(portrait))
        looks.set(
          portrait,
          complexionMaterial(model.material, n, portrait, shirt, expression, fit[n].slice(0, 2)),
        )
      body.material = looks.get(portrait)
    }
  }
  const shadow = blob(group, 1.22, 0.8)
  if (!isHere(geo)) {
    obj.visible = shadow.visible = false
    arrival(faces[n], () => (obj.visible = shadow.visible = true))
  }
  let step
  let phase = serial * 2.43,
    time = index * 3.19 + serial,
    amount = 0,
    speakingTime = 0,
    idleSmile = 0
  function move(dt, velocity, jump = 0, wave = false, slope = 0, near = true) {
    time += dt
    const speaking = group.userData.talking ? 1 : 0
    speakingTime = speaking ? speakingTime + dt : 0
    const emphasis = Math.sin(time * 4.81 + serial * 0.82)
    const glance = Math.tanh(3.6 * Math.sin(time * 1.31 + index) + 0.75 * Math.sin(time * 4.5))
    expression.z = damp(expression.z, speaking ? 0.39 + glance * 0.083 : 0.42 * glance, 18, dt)
    // Keep the resting face independent of overlays such as posing or laughing.
    idleSmile = damp(
      idleSmile,
      speaking ? 0.58 + 0.25 * emphasis : 0.084 + 0.12 * (1 + Math.sin(time * 0.75)),
      7,
      dt,
    )
    expression.w = idleSmile
    // Hold eye contact for the first phrase before the first blink.
    const gazeTime = speaking ? speakingTime + index * 0.136 - 0.94 : time
    expression.x = 1 - smooth(Math.abs((gazeTime % (3.1 + 0.11 * index)) - 1.7), 0.015, 0.084)
    const syllable = 0.43 + 0.32 * Math.sin(time * 17.21) + 0.26 * Math.cos(time * 27.4)
    const pause = smooth(Math.abs(Math.sin(time * 1.26 + index)), 0.04, 0.31)
    expression.y = damp(
      expression.y,
      speaking * pause * clamp(syllable * (0.83 + 0.25 * emphasis), 0, 1),
      26,
      dt,
    )

    const speed = Math.abs(velocity)
    amount = damp(amount, clamp(speed / 1.22, 0, 1), 10, dt)
    const run = clamp((speed - 1.72) / 2, 0, 1)
    const plant = near && !slope && amount > .001
    if (plant) {
      // Seed from the cheaper far gait so a closer view keeps the same leading foot.
      step ??= groundStride(false, -geo.boundingBox.min.y - .85, (phase / (2 * PI) + .75) % 1, n === 9)
      phase = 2 * PI * step.advance(dt, velocity, group.scale.z) + PI * .5
    } else {
      step = null
      phase += (velocity < 0 ? -dt : dt) * Math.min(10.3, (4.25 + speed * 1.61) * (1 - 0.038 * carriage)) * amount
    }
    const sway = Math.sin(phase) * amount
    const restShift = mobile ? (1 - amount) * Math.sin(0.81 * time + serial) * 0.014 : 0
    list[0].position.x = restShift
    list[0].rotation.set(0, -sway * 0.088, 0.027 * sway - restShift * 1.4)
    list[1].rotation.set(
      0.008 * Math.sin(time * 2) + amount * 0.055 + run * 0.12,
      0.164 * sway,
      -sway * 0.042 + restShift * 0.87,
    )
    list[2].rotation.set(
      0.012 * Math.sin(time * 1.75),
      0.056 * sway - 0.129 * speaking,
      0.01 * Math.sin(time),
    )
    list[3].rotation.set(
      (0.045 - 0.025 * speaking) * Math.cos(time * 1.52) -
        run * 0.15 +
        speaking * 0.033 * Math.sin(time * 5.7),
      (0.147 - 0.105 * speaking) * Math.sin(time * 0.768) - 0.104 * sway + 0.236 * speaking,
      0.038 * Math.sin(time * 0.93),
    )
    let floor = 0
    for (let i = 0; i < 2; i++) {
      const k = phase + i * PI,
        b = 4 + i * 2,
        j = 8 + i * 3
      if (plant) {
        list[j].rotation.y = list[j].rotation.z = 0
        step.pose(i, list[j], list[j + 1], list[j + 2], list[0].rotation.y, 1)
      } else {
        const swing = Math.sin(k) * amount,
          flex = Math.max(0, Math.cos(k)) * amount
        const leg = n === 9 ? 0.15 : 0.373 + 0.21 * run + 0.018 * carriage
        list[j].rotation.set(-leg * swing - flex * (0.23 + 0.28 * run + slope), 0, 0)
        list[j + 1].rotation.set(flex * (0.58 + 0.59 * run + slope), 0, 0)
        list[j + 2].rotation.set(-0.19 * flex + 0.14 * swing, 0, 0)
        const upper = list[j].rotation.x,
          lower = upper + list[j + 1].rotation.x,
          foot = lower + list[j + 2].rotation.x
        floor = Math.max(
          floor,
          0.073 +
            0.412 * Math.cos(upper) +
            0.365 * Math.cos(lower) +
            (-geo.boundingBox.min.y - 0.85) * Math.cos(foot) +
            0.075 * Math.abs(Math.sin(foot)),
        )
      }
      const arc = canLift(n) ? 1 : 0.14
      const sign = i ? -1 : 1
      const armSwing = Math.sin(k - 0.18) * amount
      const relaxed = mobile ? (1 - run) * (0.073 + 0.02 * carriage) : 0
      list[b].rotation.set(
        arc * (armSwing * (0.29 + 0.26 * run) + relaxed - 0.025),
        arc * sign * (relaxed * 0.51 + 0.067 * amount),
        sign * (0.017 + run * 0.07 - relaxed + 0.011 * Math.sin(time * 1.41 + i)),
      )
      list[b + 1].rotation.set(
        -arc * (amount * (0.17 + 0.71 * run) + 0.068 * (1 + armSwing) + 1.64 * relaxed),
        0,
        sign * relaxed * 0.21,
      )
    }
    root.position.y = plant ? step.height() : floor + 0.003 * Math.sin(time * 1.84)
    shadow.rotation.x = -PI / 2 + Math.cos(group.rotation.y) * slope
    shadow.position.y = slope ? 0.11 : 0.026
  }
  move(0, 0)
  const closeUp = closeLook(n, index, seated)
  const face = seated
    ? null
    : closeUp
      ? talkingHead(body, bones.Head, n, fit[n], id, expression, textures.yerevantsis)
      : portraitDetail(body, bones.Head, n, fit[n].slice(0, 2), shape[n])
  const portrait = face && ((...how) => isHere(geo) && face(...how))
  if (outside) body.style = n
  const person = {
    group,
    obj,
    bones,
    pockets,
    portrait,
    closeUp,
    canLift: canLift(n),
    root,
    expression,
    move,
    pos: group.position,
    eyes: (fit[n][0] + 0.03 - geo.boundingBox.min.y) * group.scale.y,
    whenMade: (use) => use(person),
  }
  return person
}

// Bronze people. The statue is handed over once the figure is here, without
// changing who comes next.
export function bakePose(index, applyPose, use) {
  const turn = counts[index]++
  arrival(faces[index], () => {
    const next = counts[index]
    counts[index] = turn
    use(cast(index, applyPose))
    counts[index] = next
  })
}
function cast(index, applyPose) {
  const pose = resident(index, () => new T.Object3D(), index, undefined, false)
  const figure = pose.group.getObjectByProperty('isSkinnedMesh', true)
  const { bones } = pose
  applyPose(bones)
  pose.group.updateMatrixWorld(true)
  figure.skeleton.update()
  const geo = figure.geometry.clone(),
    attr = geo.attributes.position,
    vtx = new T.Vector3()
  for (let i = 0; i < attr.count; i++) {
    figure.applyBoneTransform(i, vtx.fromBufferAttribute(attr, i))
    attr.setXYZ(i, vtx.x, vtx.y, vtx.z)
  }
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  pose.group.removeFromParent()
  figure.skeleton.dispose()
  figure.material.dispose()
  return geo
}
