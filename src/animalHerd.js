// Draws all dogs, cats and birds of the city in one draw call, and the soft shade below
// them in a second one, as carFleet.js does for the cars. A Beast says where an animal is
// and how it holds itself (the numbers of animalPose.js or birdPose.js); here its body is
// chosen by distance and its joints go into the table for the shader.
import * as T from 'three'
import { scene, phone, paint, renderer, warmUp } from './engine.js'
import { animals } from './animalFacts.js'
import { beastGeometry } from './animalBodies.js'
import { handOver } from './smallNumbers.js'
import { firstCounts, lastFirst } from './firstCorner.js'
import { beastTable, beastSurface, beastDepth, lids, lineLength } from './animalPaint.js'
import { joints } from './animalRig.js'
import * as walkers from './animalPose.js'
import * as flyers from './birdPose.js'
import { winter } from './season.js'
import { evening } from './squareShow.js'

export const most = phone ? 80 : 150
// Up to where the careful and the middle body are drawn, and any at all, for the usual
// view, in metres for an animal as high as a knee.
const reach = { near: 7, mid: 22, far: 95, shade: 45 }

let model = false, // are the bodies here?
  batch, table, shade, conductor,
  whole = true // does the graphics card still need every line of the table?
const all = new Set(),
  shown = new Set(),
  spare = [],
  shapes = new Map(),
  skeletons = new Map()
const eye = new T.Vector3(),
  m = new T.Matrix4(),
  turn = new T.Quaternion(),
  up = new T.Vector3(0, 1, 0),
  size = new T.Vector3(),
  sphere = new T.Sphere(),
  tint = new T.Color()

// The skeleton of a body, ready for the numbers of a posture. All animals of one kind
// use the same one, one after the other.
export function skeletonOf(name) {
  let s = skeletons.get(name)
  if (!s) skeletons.set(name, (s = (animals[name].wings ? flyers : walkers).skeleton(animals[name].joints)))
  return s
}

// Called once the files are here, long after the city has opened: the plain bodies, and the
// careful ones, or nothing on a phone.
export function herdArrives([plain, careful] = []) {
  // A phone that has no room for them.
  if (!plain) return herdStaysAway()
  if (model) return
  model = true
  let corners = 0, entries = 0
  const made = []
  for (const name of Object.keys(animals))
    for (const level of careful ? [0, 1, 2] : [1, 2]) {
      const g = beastGeometry(level ? plain : careful, name, level)
      if (!g) continue
      if (firstCounts) lastFirst(g.index.array)
      corners += g.attributes.position.count
      entries += g.index.count
      made.push([name + level, g])
    }
  table = beastTable(most)
  table.onUpdate = () => (whole = false)
  renderer.domElement.addEventListener('webglcontextrestored', () => (whole = table.needsUpdate = true))
  batch = new T.BatchedMesh(most, corners, entries, beastSurface(table, { winter, night: evening }))
  batch.name = 'animals'
  batch.customDepthMaterial = beastDepth(table)
  batch.sortObjects = false
  batch.frustumCulled = false
  batch.castShadow = batch.receiveShadow = true
  for (const [key, g] of made) {
    const id = batch.addGeometry(g)
    // A body lies, stretches or opens its wings: more room than at rest.
    batch.getBoundingSphereAt(id, sphere)
    batch._geometryInfo[id].boundingSphere.radius *= 1.7
    shapes.set(key, id)
    g.dispose()
  }
  // A computer keeps them, to draw the animals again when its graphics card starts anew.
  if (phone) handOver(batch.geometry)
  const cast = batch.onBeforeShadow
  batch.onBeforeShadow = function (...rest) {
    // The plain body throws the same shadow.
    const kept = []
    for (const b of shown) {
      const plain = shapes.get(b.body + 2)
      if (plain == null || b.level === 2) continue
      const info = batch._instanceInfo[b.id]
      kept.push([info, info.geometryIndex])
      info.geometryIndex = plain
    }
    cast.apply(this, rest)
    for (const [info, id] of kept) info.geometryIndex = id
  }
  shade = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), softShade(), most)
  shade.name = 'animals · contact'
  shade.frustumCulled = false
  shade.count = 0
  shade.renderOrder = 1
  conductor = new T.Object3D()
  conductor.isLOD = conductor.autoUpdate = true
  conductor.update = sync
  // The first animal must not make the picture stop.
  return Promise.resolve(warmUp(batch)).catch(() => {}).then(() => model && scene.add(conductor, batch, shade))
}
// Dark in the middle, nothing at the edge.
function softShade() {
  const map = paint(64, 64, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
    for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(10, 8, 7, ${0.78 * (1 - i / 8) ** 1.6})`)
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  })
  return new T.MeshBasicMaterial({ map, transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
}
export const herdHere = () => !!model
// Are they here, or still on their way? Without them nobody can help a dog.
let coming = true
export const herdComes = () => coming
export const herdStaysAway = () => (coming = false)
// A phone on Mount Aragats has let the city go, see cityGone.js.
export function herdLeaves() {
  all.clear()
  shown.clear()
  model = false
}

export class Beast {
  // look: the coat, see dress() below. size: against the body as it was made.
  constructor(body, look = {}, scale = 1) {
    this.body = body
    this.look = look
    this.size = scale
    this.high = animals[body].joints[animals[body].wings ? 0 : 2][1] * scale
    this.position = new T.Vector3()
    this.yaw = 0
    // For birds in the air: nose down and leaning.
    this.pitch = this.roll = 0
    // The numbers of its posture; "fresh" says they changed.
    this.numbers = new Float32Array((animals[body].wings ? flyers : walkers).numbers)
    this.fresh = true
    this.dressed = false
    this.lid = 0 // 1: eyes shut
    this.lidIs = 0
    this.id = this.level = -1
    // Half length, half width and strength of the shade on the ground, how far it lies
    // in front of the body, and its height.
    this.shade = [0.75, 0.34, 1, 0]
    this.floor = null
    this.away = Infinity
    this.wanted = false
  }
  show(on) {
    if (on === this.wanted) return
    this.wanted = on
    if (on) all.add(this)
    else {
      all.delete(this)
      hide(this)
    }
  }
  get seen() {
    return this.id >= 0
  }
}

function hide(b) {
  if (b.id < 0) return
  batch.setVisibleAt(b.id, false)
  spare.push(b.id)
  shown.delete(b)
  b.id = b.level = -1
}
function dress(a, from, b) {
  const q = b.look, put = (k, hex, w) => {
    tint.set(hex ?? 0x808080).toArray(a, from + k * 4)
    a[from + k * 4 + 3] = w ?? 0
  }
  put(0, q.base, q.saddle)
  put(1, q.dark, q.mask)
  put(2, q.white, q.whites)
  put(3, q.patch, q.patches)
  a[from + 16] = q.stripes ?? 0
  a[from + 17] = q.pale ?? 0
  a[from + 18] = q.fur ?? 0.4
  a[from + 19] = q.plump ?? 0
  a[from + 20] = q.seed ?? 0.5
  a[from + 21] = q.tag ?? 0
  a[from + 22] = q.dirt ?? 0.3
  a[from + 23] = q.pink ?? 0
  put(6, q.eye ?? 0x4a2c14, animals[b.body].joints[animals[b.body].wings ? 0 : 2][1])
}

const flat = new T.Matrix4(), wide = new T.Matrix4()
function sync(camera) {
  if (!model) return
  eye.setFromMatrixPosition(camera.matrixWorld)
  const zoom = camera.isPerspectiveCamera ? Math.max(0.6, Math.min(4, camera.projectionMatrix.elements[5] / 1.6)) : 1
  const weak = phone ? 0.7 : 1
  let count = 0
  for (const b of all) {
    const d = b.position.distanceTo(eye), tall = animals[b.body].reach ?? Math.max(0.35, Math.min(1.25, b.high / 0.5))
    b.away = d
    if (d > reach.far * zoom * weak * tall + (b.id < 0 ? 0 : 4)) {
      hide(b)
      continue
    }
    const near = reach.near * zoom * tall, mid = reach.mid * zoom * weak * tall
    const level = !phone && d < near + (b.level === 0 ? 0.6 : 0) ? 0 : d < mid + (b.level === 1 ? 1.5 : 0) ? 1 : 2
    if (b.id < 0) {
      let id = spare.pop()
      if (id == null) {
        if (batch.instanceCount >= most) continue
        id = batch.addInstance(shapes.get(b.body + level))
      } else batch.setVisibleAt(id, true)
      b.id = id
      b.level = -1
      b.dressed = false
      b.fresh = true
      shown.add(b)
    }
    if (level !== b.level) {
      batch.setGeometryIdAt(b.id, shapes.get(b.body + level))
      b.level = level
    }
    const from = b.id * lineLength * 4, a = table.image.data
    if (!b.dressed) {
      dress(a, from + joints * 12, b)
      table.addUpdateRange(from + joints * 12, 28)
      b.dressed = table.needsUpdate = true
      b.lidIs = 0
    }
    const lid = Math.round(b.lid * lids)
    if (lid !== b.lidIs) {
      const eyes = from + (joints * 3 + 6) * 4
      a[eyes] += (lid - b.lidIs) * 2
      table.addUpdateRange(eyes, 4)
      table.needsUpdate = true
      b.lidIs = lid
    }
    if (b.fresh) {
      const s = skeletonOf(b.body), way = animals[b.body].wings ? flyers : walkers
      way.write(a, from, way.bones(s, b.numbers))
      table.addUpdateRange(from, s.rest.length * 12)
      table.needsUpdate = true
      turn.setFromAxisAngle(up, b.yaw)
      if (b.pitch || b.roll) turn.multiply(lean.setFromEuler(angles.set(b.pitch, 0, b.roll)))
      batch.setMatrixAt(b.id, m.compose(b.position, turn, size.setScalar(b.size)))
      b.fresh = false
    }
    const floor = b.floor ?? b.position.y
    if (d < reach.shade * weak && b.shade[2] > 0.02 && b.position.y - floor < 0.6) {
      const high = 1 - (b.position.y - floor) / 0.6
      flat.makeRotationY(b.yaw)
      const on = b.shade[3] * b.high
      flat.setPosition(b.position.x + Math.sin(b.yaw) * on, floor + 0.018, b.position.z + Math.cos(b.yaw) * on)
      wide.makeScale(b.shade[1] * b.high * 4 * high, 1, b.shade[0] * b.high * 4 * high)
      shade.setMatrixAt(count++, flat.multiply(wide))
    }
  }
  // A card that starts anew has forgotten the lines that did not change.
  if (whole) table.clearUpdateRanges()
  batch.visible = shown.size > 0
  shade.visible = count > 0
  if (count || shade.count) {
    shade.count = count
    shade.instanceMatrix.clearUpdateRanges()
    shade.instanceMatrix.addUpdateRange(0, count * 16)
    shade.instanceMatrix.needsUpdate = true
  }
}
const lean = new T.Quaternion(), angles = new T.Euler()
// For tests and for the measuring of costs.
export const herdState = () => ({ here: !!model, beasts: all.size, shown: shown.size, shapes: shapes.size, corners: batch?._nextVertexStart ?? 0, faces: (batch?._nextIndexStart ?? 0) / 3, table })
