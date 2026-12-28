// Draws every ordinary car, van and bus of the city in one draw call, and the soft
// shade below them in a second one. A car is a "stand": it follows an object that
// drives, or stays where it was parked. Its wheels, lamps and dips go into a small
// table for the shader, so nothing is built or cloned when a car comes near.
import * as T from 'three'
import { scene, phone, models } from './engine.js'
import { bodies } from './carBodies.js'
import { careful, carGeometry, room } from './carModels.js'
import { nivaStep } from './niva.js'
import { carTable, carSurface, carShade, carBeam, markOf, rowLength } from './carPaint.js'
import { plateFor } from './carMix.js'
import { evening } from './squareShow.js'
import { measures } from './carTypes.js'
import { packed } from './dents.js'

export const most = phone ? 180 : 420
// Up to where the full body and the middle one are drawn, for the usual view.
const reach = { near: 20, mid: 55, far: 185, shade: 95 }
const [corners, faces] = phone ? room.phone : room.computer

let batch, table, shade, beam, conductor
// The scene that shows the cars, and the only camera that counts there.
let stage = scene,
  lens = null
const shapes = new Map() // name + level -> id in the batch
const waiting = [] // shapes still to be made in quiet moments
const shown = new Set(),
  spare = []
const color = new T.Color(),
  m = new T.Matrix4(),
  one = new T.Vector3(1, 1, 1),
  eye = new T.Vector3(),
  box = new T.Box3(),
  ball = new T.Sphere(),
  nothing = () => {}

const lists = () => [batch.geometry.index, ...Object.values(batch.geometry.attributes)]
function begin() {
  table = carTable(most)
  batch = new T.BatchedMesh(most, corners, faces, carSurface(table))
  batch.name = 'cars'
  // The paint reads a colour, also when its program is made before the first car.
  batch._initColorsTexture()
  // Solid things need no order. Hidden cars are left out one by one.
  batch.sortObjects = false
  batch.frustumCulled = false
  batch.castShadow = batch.receiveShadow = true
  const cast = batch.onBeforeShadow
  batch.onBeforeShadow = function (...all) {
    // The plain body throws the same shadow.
    const kept = []
    for (const s of shown) {
      const plain = shapes.get(s.body + 2)
      if (plain == null || s.level === 2) continue
      kept.push([batch._instanceInfo[s.id], batch._instanceInfo[s.id].geometryIndex])
      batch._instanceInfo[s.id].geometryIndex = plain
    }
    cast.apply(this, all)
    for (const [info, id] of kept) info.geometryIndex = id
  }
  const flat = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
  shade = new T.InstancedMesh(flat, carShade(), most)
  shade.name = 'cars · contact'
  shade.frustumCulled = false
  shade.count = 0
  shade.renderOrder = 1
  // The light of the head lamps on the road, only in the dark.
  beam = new T.InstancedMesh(flat, carBeam(), most)
  beam.name = 'cars · light'
  beam.frustumCulled = false
  beam.visible = false
  beam.count = 0
  beam.renderOrder = 2
  // The renderer calls update() of such a node each time before it draws.
  conductor = new T.Object3D()
  conductor.isLOD = conductor.autoUpdate = true
  conductor.update = sync
  scene.add(conductor, batch, shade, beam)
  for (const level of [2, 1, 0]) for (const [name, b] of Object.entries(bodies)) if (level || careful(b, nearby)) waiting.push([name, level])
  quiet()
}
// The first cars are made when they are needed, the others while nothing happens.
function quiet() {
  const idle = globalThis.requestIdleCallback ?? ((f) => setTimeout(() => f({ timeRemaining: () => 5 }), 60))
  const step = (time) => {
    do {
      const next = waiting[0]
      if (!next) return phone && letShapesGo()
      // The careful Niva takes a dozen steps of its own.
      if (bodies[next[0]].panels && next[1] < 2 && nivaStep(next[1] ? 'far' : 'near')) continue
      waiting.shift()
      shapeOf(...next)
    } while (time.timeRemaining() > 12)
    idle(step)
  }
  idle(step)
}
// A phone never gets another shape after these. The next time the cars have been drawn,
// the graphics chip has all of them, and the page does not need a copy of 12 MB.
function letShapesGo() {
  // Whoever measures a car later finds the answer here.
  for (const id of new Set(shapes.values())) {
    batch.getBoundingBoxAt(id, box)
    batch.getBoundingSphereAt(id, ball)
  }
  batch.onAfterRender = () => {
    if (lists().some((q) => q.sent !== q.version)) return
    batch.onAfterRender = nothing
    for (const q of lists()) q.array = new q.array.constructor(0)
  }
}
// The careful shapes come in a file of their own, long after the city has opened, and
// only to computers. Until then the middle ones stand in for them.
let nearby = null
export function closer(model) {
  nearby = model
  if (!batch) return
  const idle = !waiting.length
  for (const [name, b] of Object.entries(bodies)) if (careful(b, nearby) && !shapes.has(name + 0) && !waiting.some(([n, l]) => n === name && !l)) waiting.push([name, 0])
  if (idle) quiet()
}
let made = 0,
  opened = false // the first picture has every car, however many shapes it takes
function shapeOf(name, level) {
  const key = name + level
  let id = shapes.get(key)
  if (id != null) return id
  // Phones show the middle body also up close. It is stored only once.
  if (phone && level === 0) {
    id = shapeOf(name, 1)
    shapes.set(key, id)
    return id
  }
  if (!level && !careful(bodies[name], nearby)) return shapeOf(name, 1)
  made++
  const g = carGeometry(bodies[name], level, models.fleet, nearby)
  id = batch.addGeometry(g)
  // The lists exist since the first shape. Each remembers what the chip has of it.
  if (phone && shapes.size === 0) for (const q of lists()) q.onUpload(function () { this.sent = this.version })
  g.dispose()
  shapes.set(key, id)
  return id
}
// Takes the wanted shape, or for one moment another level that is there already.
function ready(name, level) {
  const id = shapes.get(name + level)
  if (id != null) return id
  if (made < 2) return shapeOf(name, level)
  for (const other of [2, 1, 0]) if (shapes.has(name + other)) return shapes.get(name + other)
  return made < 4 ? shapeOf(name, 2) : null
}

// All cars are drawn as one object, and that can only be in one scene. A trip with a
// scene of its own takes it along: until it calls fleetGoes() again without a scene,
// only the cars that stand in the other scene are drawn, as seen by that camera.
export function fleetGoes(to = scene, through = null) {
  if (!batch) begin()
  stage = to
  lens = through
  stage.add(conductor, batch, shade, beam)
}
// What draws the cars, for whoever empties the city around them, see cityGone.js.
export function fleetParts() {
  if (!batch) begin()
  return [conductor, batch, shade, beam]
}
// Cars of a trip that is over have no scene at all.
const elsewhere = (s) => (stage === scene ? !!s.follow && !s.follow.parent : s.follow?.parent !== stage)

export class CarStand {
  // look: what carMix.js says about a car: color, seed (0..1), dust (0..1), plate, foil,
  // wear, skin, odd, tone, dent. "follow" is a three.js object.
  constructor(body, look = {}, follow = null) {
    if (!batch) begin()
    this.follow = follow
    this.position = follow?.position ?? new T.Vector3()
    this.quaternion = follow?.quaternion ?? new T.Quaternion()
    this.id = -1
    this.level = -1
    this.spin = this.steer = this.pitch = this.roll = 0
    this.lights = this.brake = this.left = this.right = this.blur = 0
    this.travel = [0, 0, 0, 0]
    this.grounded = true
    // The shade lies this much higher: on the edges of steps, not cut by them.
    this.over = 0
    this.changed = true
    this.beacon = 0
    // Someone sits in a real cabin: no painted windows. See nivaCabin.js.
    this.open = false
    this.wanted = false
    this.wear(body, look)
  }
  show(on) {
    this.wanted = on
    on ? all.add(this) : leave(this)
  }
  // Another car stands here from now on.
  become(body, look = {}) {
    this.wear(body, { color: this.tone, seed: this.traits[0], dust: this.traits[1], ...look })
    this.level = -1
    this.changed = true
    if (this.id >= 0) batch.setColorAt(this.id, color.setHex(this.tone))
  }
  wear(body, { color: tone = 0xffffff, seed = 0.5, dust = 0.4, plate = plateFor('civil', seed), foil = 0, wear = 0, music = 0, ...marks }) {
    this.body = body
    this.tone = tone
    this.music = music
    this.size = measures(body)
    this.traits = [seed, dust, bodies[body].high]
    this.marks = [plate, foil, wear, markOf(marks)]
    // See dents.js. The outline is only made for a car that was hit.
    this.dents = this.outline = null
  }
  // The corners of its plain shape, to find out where its metal ends.
  points() {
    const id = shapeOf(this.body, 2),
      { vertexStart, vertexCount } = batch.getGeometryRangeAt(id),
      { array } = batch.geometry.attributes.position
    if (array.length) return array.slice(vertexStart * 3, (vertexStart + vertexCount) * 3)
    // A phone has let the shapes go, see letShapesGo(). Its size is still known.
    const { min, max } = batch.getBoundingBoxAt(id, box),
      list = []
    for (let i = 0; i <= 8; i++)
      for (let j = 0; j <= 20; j++) {
        const x = min.x + ((max.x - min.x) * i) / 8,
          z = min.z + ((max.z - min.z) * j) / 20
        // Its corners are round.
        const out = i % 8 || j % 20 ? 1 : 0.9
        list.push(x * out, 0.6, z * out)
      }
    return new Float32Array(list)
  }
}
const all = new Set()
// The nearest car that plays its music for the street, in traffic, at a kerb or in a yard.
export function loudest(p, reach, own = null) {
  let best = null
  for (const s of all) {
    if (!s.music || (own && s.follow === own) || elsewhere(s) || (s.follow && (!s.follow.visible || s.hidden))) continue
    const away = s.position.distanceTo(p)
    if (away < reach) (reach = away), (best = { number: s.music, away, x: s.position.x, z: s.position.z })
  }
  return best
}

// Cars that stand near a place, the closest first: { x, y, z, yaw, body, long }.
export function parkedNear(x, z, reach) {
  const list = []
  for (const s of all) {
    if (s.follow || elsewhere(s)) continue
    const away = Math.hypot(s.position.x - x, s.position.z - z)
    if (away < reach) list.push({ away, x: s.position.x, y: s.position.y, z: s.position.z, yaw: 2 * Math.atan2(s.quaternion.y, s.quaternion.w), body: s.body, size: s.size })
  }
  return list.sort((a, b) => a.away - b.away)
}
// The bonnet of a body: how high it is and how far in front of the middle, or null for
// vans and buses. Measured once on its far shape.
const bonnets = new Map()
export function bonnetOf(body) {
  if (!bonnets.has(body)) {
    const g = carGeometry(bodies[body], 2, models.fleet, null), p = g.attributes.position, z = bodies[body].axles[0] + 0.02
    let high = 0
    for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) < 0.45 && Math.abs(p.getZ(i) - z) < 0.3) high = Math.max(high, p.getY(i))
    g.dispose()
    bonnets.set(body, high > 0.6 && high < bodies[body].high * 0.78 ? { high, z } : null)
  }
  return bonnets.get(body)
}

function take(stand, tone) {
  let id = spare.pop()
  if (id == null) {
    if (batch.instanceCount >= most) return -1
    id = batch.addInstance([...shapes.values()][0])
  }
  batch.setColorAt(id, color.setHex(tone))
  return id
}
function release(part) {
  if (part.id < 0) return
  batch.setVisibleAt(part.id, false)
  spare.push(part.id)
  part.id = -1
  part.level = -1
}
function leave(stand) {
  all.delete(stand)
  hide(stand)
}
function hide(stand) {
  if (stand.id < 0) return
  release(stand)
  shown.delete(stand)
}

const spot = new T.Matrix4(),
  size = new T.Matrix4()
let marks = 0
const seen = new T.Vector3(),
  back = new T.Quaternion()
function within(s) {
  if (s.position.distanceToSquared(eye) > (s.size.long / 2 + 1.4) ** 2) return false
  seen.copy(eye).sub(s.position).applyQuaternion(back.copy(s.quaternion).invert())
  // A little more room when it is hidden already, so that it does not flicker.
  const more = s.id < 0 ? 0.35 : 0.2
  return Math.abs(seen.x) < s.size.wide / 2 + more && Math.abs(seen.z) < s.size.long / 2 + more && seen.y > -0.5 && seen.y < s.size.roof + more
}
function sync(camera) {
  // A mirror or a window in the other scene draws what the player's camera chose.
  if (lens && camera !== lens) return
  made = opened ? Math.max(0, made - 2) : -Infinity
  eye.setFromMatrixPosition(camera.matrixWorld)
  const zoom = camera.isPerspectiveCamera ? Math.max(0.6, Math.min(3.2, camera.projectionMatrix.elements[5] / 1.6)) : 1
  const near = reach.near * zoom * (phone ? 0.6 : 1),
    mid = reach.mid * zoom * (phone ? 0.7 : 1),
    far = reach.far * Math.max(1, zoom * 0.8) * (phone ? 0.7 : 1)
  // The evening of the city does not reach other places.
  const dark = stage === scene && evening.value > 0.05
  let count = 0,
    lit = 0,
    touched = false
  for (const s of all) {
    if (elsewhere(s) || (s.follow && (!s.follow.visible || s.hidden))) {
      hide(s)
      continue
    }
    // The camera behind the player often comes to stand in a parked car. Nobody
    // wants to see its inside: it is left out until the camera is out of it.
    if (within(s)) {
      hide(s)
      continue
    }
    const d = s.position.distanceTo(eye) - (s.size.long - 4.5) / 2
    if (d > far + (s.id < 0 ? 0 : 6)) {
      hide(s)
      continue
    }
    // Two metres of play, so that no car changes back and forth.
    const level = d < near + (s.level === 0 ? 2 : 0) ? 0 : d < mid + (s.level === 1 ? 3 : 0) ? 1 : 2
    if (s.id < 0) {
      if (!shapes.size && ready(s.body, level) == null) continue
      s.id = take(s, s.tone)
      if (s.id < 0) continue
      s.changed = true
      s.level = -1
      shown.add(s)
    }
    if (level !== s.level) {
      const shape = ready(s.body, level)
      batch.setVisibleAt(s.id, shape != null)
      if (shape != null) batch.setGeometryIdAt(s.id, shape)
      // Ask again next time as long as another level stands in.
      s.level = shapes.has(s.body + level) ? level : -1
    }
    if (s.follow || s.changed) {
      m.compose(s.position, s.quaternion, one)
      batch.setMatrixAt(s.id, m)
      write(s.id, s)
      s.place = s.place ?? new T.Matrix4()
      s.place.copy(m)
      s.changed = false
      touched = true
    }
    if (d < reach.shade && s.grounded && count < most) {
      size.makeScale(s.size.wide * 1.26, 1, s.size.long * 1.1)
      size.elements[13] = 0.022 + s.over
      shade.setMatrixAt(count++, spot.multiplyMatrices(s.place, size))
    }
    if (dark && s.lights && d < reach.shade && lit < most) {
      size.makeScale(5.2, 1, 9)
      size.elements[13] = 0.035
      size.elements[14] = s.size.long / 2 + 4.3
      beam.setMatrixAt(lit++, spot.multiplyMatrices(s.place, size))
    }
  }
  batch.visible = shown.size > 0
  if (!opened && shown.size) {
    opened = true
    made = 0
  }
  beam.visible = lit > 0
  if (lit) {
    beam.count = lit
    beam.material.opacity = 0.34 * evening.value
    beam.instanceMatrix.needsUpdate = true
  }
  shade.visible = count > 0
  if (count || shade.count) {
    shade.count = count
    shade.instanceMatrix.clearUpdateRanges()
    shade.instanceMatrix.addUpdateRange(0, count * 16)
    shade.instanceMatrix.needsUpdate = true
  }
  if (touched) table.needsUpdate = true
  marks++
}
function write(id, s) {
  const a = table.image.data,
    q = s.size
  let k = id * rowLength * 4
  a[k++] = s.spin
  a[k++] = s.steer
  a[k++] = s.pitch
  a[k++] = s.roll
  a[k++] = s.lights
  a[k++] = s.brake
  a[k++] = s.left
  a[k++] = s.right
  a[k++] = bodies[s.body].axles[0]
  a[k++] = bodies[s.body].axles[1]
  a[k++] = q.wheel
  a[k++] = q.track
  for (let j = 0; j < 4; j++) a[k++] = s.travel[j]
  a[k++] = s.blur
  a[k++] = s.traits[1]
  a[k++] = s.traits[0]
  a[k++] = s.traits[2]
  a[k++] = s.marks[0]
  a[k++] = s.marks[1]
  a[k++] = s.marks[2]
  a[k++] = s.marks[3] + 2048 * (s.open ? 3 : s.beacon) + 8192 * (s.dents?.length ?? 0)
  for (const d of s.dents ?? []) for (const x of packed(d)) a[k++] = x
}
// For tests and for the measuring of costs.
export const fleetState = () => ({ corners: batch?._nextVertexStart, faces: batch?._nextIndexStart, stands: all.size, shown: shown.size, shapes: shapes.size, waiting: waiting.length, syncs: marks, spare: spare.length, all })
