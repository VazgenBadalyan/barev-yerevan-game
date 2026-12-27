import { peopleStride, legOf } from './peopleStride.js'
import { peopleMaterial } from './peopleMaterial.js'
import { PersonBody, figure, legsOnly, second, summerBody } from './peopleBody.js'
import { lookOf, skins } from './peopleLooks.js'
import { walkPose, restPose, standLegs } from './peopleWalk.js'
import { winterDyes } from './winterCoats.js'
import * as T from 'three'
import { scene, camera, models, faces, arrival, PI, clamp, damp, unseen } from './engine.js'
import { isHere } from './lateArrivals.js'
import { Joint } from './joint.js'

// How tall each of the ten figures is, and which faces scenes ask for.
const height = [0.886, 0.969, 0.904, 0.977, 0.925, 0.88, 0.935, 0.862, 0.958, 0.91]
const tiles = [[0, 3, 5], [9, 11, 10], [1, 6, 3], [8, 14, 11], [13, 12], [5, 2, 0], [15, 11, 8], [7, 4, 2], [14, 9], [3, 1]]
const skirted = [5, 7, 9]
// Suit cloth in the bright colour of a shirt looks like a costume.
const jackets = [0, 1, 4]
function cloth(c) {
  const t = new T.Color(c), h = t.getHSL({})
  return h.l > 0.8 || h.s < 0.15 ? t : t.setHSL(h.h, h.s * 0.55, h.l * 0.5)
}
const choices = [
  [0, 2, 0],
  [1, 8, 1],
  [2, 0, 5],
  [3, 8, 3],
  [4, 4, 4],
  [5, 7, 5],
  [6, 3, 1],
]
const counts = choices.map(() => 0)
const smooth = (x, a, b) => T.MathUtils.smoothstep(x, a, b)

// Nobody looks at the joints of somebody who is not there. And of somebody far away and
// behind the camera, whom only a distant reflection could show, every fourth picture is
// enough. Whoever comes into view, or is put somewhere else, is looked at right away.
const resting = 45, turns = 4
let people = 0
class Someone extends T.Group {
  constructor() {
    super()
    this.turn = this.pose = people++ % turns
    this.lastX = this.lastZ = NaN
  }
  get away() {
    // Whoever sits in something goes where that goes.
    if (this.parent !== scene) return false
    const e = camera.matrixWorld.elements, { x, y, z } = this.position
    const dx = x - e[12], dy = y - e[13], dz = z - e[14], far = Math.sqrt(dx * dx + dy * dy + dz * dz)
    return far > resting && -(dx * e[8] + dy * e[9] + dz * e[10]) < 0.3 * far
  }
  // Whether the joints can stay as they are in this picture.
  rests() {
    this.pose = (this.pose + 1) % turns
    return this.pose !== 0 && this.away
  }
  updateMatrixWorld(force) {
    if (!this.visible) return
    const { x, z } = this.position
    this.turn = (this.turn + 1) % turns
    if (!force && this.turn && Math.abs(x - this.lastX) + Math.abs(z - this.lastZ) < 1 && this.away) return
    this.lastX = x
    this.lastZ = z
    super.updateMatrixWorld(force)
  }
}

const styleOf = (index, serial, custom) => custom ?? (index === 2 && serial === 2 ? 9 : choices[index][serial % 3])

// Hundreds of people live in the city and a phone sees a few dozen. Somebody far
// away has a place and a turn in the line, and gets a body when they are first seen.
export function residentWhenSeen(index, blob, custom, seated) {
  const serial = seated?.serial ?? counts[index]++
  const group = new Someone()
  scene.add(group)
  let body = null,
    waiting = []
  function here() {
    if (body) return body
    // A body is tied to its joints where the city begins, standing straight, and
    // nobody hidden moves their joints. Then it goes to its place.
    const { visible } = group,
      at = group.position.clone(),
      way = group.rotation.clone()
    group.visible = true
    group.position.set(0, 0, 0)
    group.rotation.set(0, 0, 0)
    body = resident(index, blob, custom, seated, true, { serial, group })
    group.position.copy(at)
    group.rotation.copy(way)
    group.visible = visible
    for (const use of waiting) use(body)
    waiting = null
    return body
  }
  const person = {
    group,
    pos: group.position,
    portrait: null,
    closeUp: false,
    canLift: true,
    // Asked for every picture, also of those who have no body yet.
    get figure() {
      return body?.figure
    },
    whenMade: (use) => (body ? use(body) : waiting.push(use)),
    move(...how) {
      if (body || group.visible) here().move(...how)
    },
  }
  for (const name of ['obj', 'bones', 'pockets', 'root', 'expression', 'eyes'])
    Object.defineProperty(person, name, { enumerable: true, get: () => here()[name] })
  return person
}

export function resident(index, blob, custom, seated, outside = !seated, known) {
  const serial = known?.serial ?? seated?.serial ?? counts[index]++,
    n = styleOf(index, serial, custom)
  const id =
    seated?.tile ??
    (custom !== undefined ? tiles[n][0] : tiles[n][(Math.floor(serial / 3) + (serial % 3)) % tiles[n].length])
  const own = figure(n)
  const group = known?.group ?? new Someone(),
    obj = new T.Group(),
    root = new T.Group(),
    bones = {},
    list = []
  const parent = seated?.parent ?? scene
  if (!known) parent.add(group)
  group.add(obj)
  obj.add(root)
  const above = { Hips: null, Spine: 'Hips', Chest: 'Spine', Head: 'Chest', UpperArm: 'Chest', LowerArm: 'UpperArm', Hand: 'LowerArm', Fingers: 'Hand', Tips: 'Fingers', UpperLeg: 'Hips', LowerLeg: 'UpperLeg', Foot: 'LowerLeg', Toes: 'Foot' }
  for (const [name, at] of Object.entries(own.joints)) {
    const b = new Joint(), side = name.at(-2) === '_' ? name.slice(-2) : ''
    b.name = name
    b.position.fromArray(at)
    list.push(b)
    bones[name] = b
    const from = above[side ? name.slice(0, -2) : name]
    const up = from && (own.joints[from + side] ? from + side : from)
    if (up) b.position.sub(new T.Vector3().fromArray(own.joints[up]))
    b.userData.up = up
  }
  for (const b of list) {
    ;(b.userData.up ? bones[b.userData.up] : root).add(b)
    delete b.userData.up
  }
  const model = models[faces[n]].scene.getObjectByProperty('isMesh', true)
  const late = (use) => arrival(faces[n], ({ scene }) => use(scene.getObjectByProperty('isMesh', true).geometry))
  // Only free pedestrians change silhouette. Keep prop users, commuters
  // and seated guests aligned with their authored contact points.
  const mobile = !seated && custom === undefined
  const carriage = mobile ? Math.sin(2.389 * serial + 1.403 * n) : 0
  const cut = seated ? (seated.bright ? -2 : -1) : (n + 3 * Math.floor(serial / 3) + (serial % 3)) % 5
  const expression = new T.Vector4(0, 0, 0, 0)
  const turn = mobile ? Math.floor(serial / 3) * 2 + (serial % 3) : serial
  const first = lookOf(n, turn, id)
  // Rucksacks and hats stay on the street.
  const wear = seated || custom !== undefined ? first.wear.filter((x) => x === 2 || x === second || (outside && n === 8)) : first.wear
  // The face stays the one of these hair when only the clothes change.
  const twin = wear.includes(second) ? own.twin : undefined
  function dressed(face, shirt) {
    const look = lookOf(n, turn, face, !!twin), dyes = winterDyes(n, face, cut)
    // Scenes name the colour of a shirt. A dress is one piece with its skirt.
    if (shirt !== undefined) {
      look.top = jackets.includes(n) ? cloth(shirt) : shirt
      if (n === 9) look.bottom = shirt
      look.print = undefined
    }
    return peopleMaterial(model.material, {
      ...look, expression, eye: own.eye, jaw: own.jaw, twin, hairApart: true, skin: skins[(serial + face) % skins.length],
      serial: face, style: n, mission: shirt !== undefined, coat: dyes.coat, muffler: dyes.scarf,
    })
  }
  const geo = seated?.armen
    ? legsOnly(n, model.geometry, late)
    : summerBody(n, model.geometry, wear, late)
  const body = new PersonBody(geo, dressed(id, seated?.shirt))
  body.castShadow = body.receiveShadow = true
  // Encompass the whole walk cycle, including outstretched hands, without
  // skinning the mesh again just to recompute its bounds.
  body.boundingSphere = new T.Sphere(new T.Vector3(0, 0, 0), 1.66)
  body.outside = outside && !seated?.armen
  body.style = n
  if (outside) unseen.watch(body)
  root.add(body)
  group.updateMatrixWorld(true)
  body.bind(new T.Skeleton(list))
  group.scale.setScalar(height[n] + (serial % 4) * 0.009)
  if (mobile) {
    group.scale.x *= 1 + 0.05 * carriage
    group.scale.z *= 1 + 0.05 * carriage
    group.scale.y *= 1 + 0.018 * Math.sin(serial * 1.7 + n)
  }
  if (seated?.parent && seated.parent !== scene) {
    // Three casts share a rig. Only hair and clothes change.
    const looks = new Map([[id, body.material]])
    group.userData.changeGuest = (portrait, shirt) => {
      if (!looks.has(portrait)) looks.set(portrait, dressed(portrait, shirt))
      body.material = looks.get(portrait)
    }
  }
  const shadow = blob(group, 1.22, 0.8)
  if (!isHere(model.geometry)) {
    obj.visible = shadow.visible = false
    arrival(faces[n], () => (obj.visible = shadow.visible = true))
  }
  const step = peopleStride(legOf(own.joints), { floor: own.sole, skirt: skirted.includes(n), phase: (serial * 0.387) % 1 })
  let owed = 0, // time that has passed since the last pose
    time = index * 3.19 + serial,
    amount = 0,
    speakingTime = 0,
    idleSmile = 0
  function move(dt, velocity, jump = 0, wave = false, slope = 0, near = true) {
    owed += dt
    if (group.rests?.()) return
    dt = owed
    owed = 0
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
    const cycle = step.advance(dt, velocity, group.scale.z)
    const lean = restPose(bones, { time, serial, speaking, still: 1 - amount, mobile })
    walkPose(bones, cycle, amount, run, own.female, 1 + 0.12 * carriage)
    let floor = 0
    for (let i = 0; i < 2; i++) {
      const s = i ? '_R' : '_L', thigh = bones['UpperLeg' + s], knee = bones['LowerLeg' + s], ankle = bones['Foot' + s], toes = bones['Toes' + s]
      // Hips tilt, legs stay upright.
      const level = -bones.Hips.rotation.z - (i ? 1 : -1) * 0
      if (!slope) {
        thigh.rotation.set(0, 0, level)
        knee.rotation.set(0, 0, 0)
        ankle.rotation.set(0, 0, 0)
        toes.rotation.set(0, 0, 0)
        step.pose(i, thigh, knee, ankle, toes, bones.Hips.rotation.y, 1)
      } else {
        // Stairs and ramps have a higher knee and no level pavement.
        const k = 2 * PI * (cycle + i * 0.5) + PI * 0.5
        const swing = Math.sin(k) * amount,
          flex = Math.max(0, Math.cos(k)) * amount
        const leg = skirted.includes(n) ? 0.15 : 0.373 + 0.21 * run + 0.018 * carriage
        thigh.rotation.set(-leg * swing - flex * (0.23 + 0.28 * run + slope), 0, level)
        knee.rotation.set(flex * (0.58 + 0.59 * run + slope), 0, 0)
        ankle.rotation.set(-0.19 * flex + 0.14 * swing, 0, 0)
        toes.rotation.set(0, 0, 0)
        const upper = thigh.rotation.x,
          lower = upper + knee.rotation.x,
          foot = lower + ankle.rotation.x
        floor = Math.max(
          floor,
          step.lift + step.upper * Math.cos(upper) + step.lower * Math.cos(lower) + step.sole * Math.cos(foot) + 0.075 * Math.abs(Math.sin(foot)),
        )
      }
    }
    const sunk = lean && !slope ? standLegs(bones, lean, skirted.includes(n) ? 0.6 : 1) : 0
    root.position.y = slope ? floor : step.height() + sunk + 0.0015 * Math.sin(time * 1.84) * amount
    shadow.rotation.x = -PI / 2 + Math.cos(group.rotation.y) * slope
    shadow.position.y = slope ? 0.11 : 0.026
  }
  move(0, 0)
  const person = {
    group,
    obj,
    bones,
    pockets: 0,
    portrait: null,
    closeUp: false,
    canLift: true,
    root,
    expression,
    figure: body,
    move,
    pos: group.position,
    eyes: (own.eye[1] - own.sole) * group.scale.y,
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
  const source = figure.geometry, zone = source.attributes._zone, [start, count] = source.userData.levels[0]
  const geo = new T.BufferGeometry(), attr = source.attributes.position.clone(), vtx = new T.Vector3()
  for (let i = 0; i < attr.count; i++) {
    figure.applyBoneTransform(i, vtx.fromBufferAttribute(attr, i))
    attr.setXYZ(i, vtx.x, vtx.y, vtx.z)
  }
  geo.setAttribute('position', attr)
  geo.setAttribute('normal', source.attributes.normal.clone())
  geo.setAttribute('uv', source.attributes.uv)
  // Metal has no single hairs: of the hair stays the lowest, closed layer.
  const kept = []
  for (let i = start; i < start + count; i += 3) if (zone.getX(source.index.array[i]) !== 4 || zone.getY(source.index.array[i]) < 64) kept.push(...source.index.array.slice(i, i + 3))
  geo.setIndex(kept)
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  pose.group.removeFromParent()
  figure.skeleton.dispose()
  figure.material.dispose()
  return geo
}
