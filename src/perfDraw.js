import * as T from 'three'
import { renderer, scene, camera, sun } from './engine.js'
import { perfShadow } from './perfShadow.js'
import { elevation } from './elevation.js'
import { inCentre } from './streets.js'
import { Welcome } from './perfFirst.js'
import { winter } from './season.js'
import { quarter, rings, skylines, wallOf } from './perfSight.js'
import { sights } from './air.js'

// Decides for every thing in front of the camera whether it is worth drawing:
// not when the houses hide it, and not when it is smaller than a dot of the
// screen. The renderer asks the camera's frustum about each object, and here is
// the place to give a better answer. Mirrors, rooms and shadows ask as before.

// For measuring only: ?perf=0 draws everything as before, ?perf=check draws
// everything and notes on each object what would have been left out.
const wish = import.meta.env.DEV ? new URLSearchParams(location.search).get('perf') : null
export const perfOn = wish !== '0',
  onlyCheck = wish === 'check'

const plain = T.Frustum.prototype.intersectsObject
const sphere = new T.Sphere()
const sky = skylines()
let asked = false, // the frustum of the main camera is being asked
  reflected = false, // or that of a mirror
  water = false, // which lies flat below the eye
  covered = false, // the skylines count
  stamp = 0,
  room = 0,
  lens = 1
const eye = { x: Infinity, y: 0, z: 0 }

// What is known about an object. Most of the city never moves, so this is
// worked out once. A thing that keeps moving only has its sphere.
class Note {
  constructor() {
    this.x = this.y = this.z = this.r = 0
    this.a = this.b = this.c = this.d = this.e = NaN
    this.sr = this.sx = this.sz = NaN
    this.moves = 0
    this.version = -1
    this.box = null
    this.tried = false
    this.long = this.area = Infinity
    this.stamp = -1
    this.hidden = false
    this.met = null // the material it was last drawn with
  }
}
const low = [0, 0, 0],
  high = [0, 0, 0]
function corners(g) {
  if (g.boundingBox) return g.boundingBox
  const q = g.attributes.position
  if (!q || q.isInterleavedBufferAttribute || q.normalized || !(q.array instanceof Float32Array)) {
    g.computeBoundingBox()
    return g.boundingBox
  }
  const v = q.array,
    step = q.itemSize
  low.fill(Infinity)
  high.fill(-Infinity)
  for (let i = 0, end = q.count * step; i < end; i += step)
    for (let k = 0; k < 3; k++) {
      const at = v[i + k]
      if (at < low[k]) low[k] = at
      if (at > high[k]) high[k] = at
    }
  return (g.boundingBox = new T.Box3(new T.Vector3(...low), new T.Vector3(...high)))
}
// Adds a box that was moved by a matrix to what is in low and high. Also notes
// how large the largest piece of a batch is.
function add(note, box, e, o, turns) {
  const x = (box.min.x + box.max.x) / 2,
    y = (box.min.y + box.max.y) / 2,
    z = (box.min.z + box.max.z) / 2,
    h = (box.max.y - box.min.y) / 2
  let w = (box.max.x - box.min.x) / 2,
    d = (box.max.z - box.min.z) / 2
  // A picture of a tree turns towards the eye. Where a place has no third axis,
  // the first number is its size and the rest is for the shader (streetTrees.js).
  if (turns && !e[o + 8] && !e[o + 9] && !e[o + 10]) {
    const wide = Math.abs(e[o])
    for (let k = 0; k < 3; k++) {
      low[k] = Math.min(low[k], e[o + 12 + k] - (k === 1 ? 1 : wide * 0.6))
      high[k] = Math.max(high[k], e[o + 12 + k] + (k === 1 ? wide * 1.1 : wide * 0.6))
    }
    note.long = Math.max(note.long, wide)
    note.area = Math.max(note.area, wide * wide)
    return
  }
  if (turns) w = d = Math.max(w, d)
  for (let k = 0; k < 3; k++) {
    const c = e[o + k] * x + e[o + 4 + k] * y + e[o + 8 + k] * z + e[o + 12 + k],
      r = Math.abs(e[o + k]) * w + Math.abs(e[o + 4 + k]) * h + Math.abs(e[o + 8 + k]) * d
    if (c - r < low[k]) low[k] = c - r
    if (c + r > high[k]) high[k] = c + r
  }
  const a = 2 * w * Math.hypot(e[o], e[o + 1], e[o + 2]),
    b = 2 * h * Math.hypot(e[o + 4], e[o + 5], e[o + 6]),
    c = 2 * d * Math.hypot(e[o + 8], e[o + 9], e[o + 10])
  const long = Math.max(a, b, c),
    short = Math.min(a, b, c),
    middle = a + b + c - long - short
  if (long > note.long) note.long = long
  if (long * middle > note.area) note.area = long * middle
}
const title = document.getElementById('loading')
const program = (m) => renderer.properties.get(m).currentProgram
const front = new Welcome(program),
  // The first picture in a mirror already has the sky and the far trees to do.
  mirror = new Welcome(program, 0)
const all = new T.Matrix4()
function measure(note, object) {
  const g = object.geometry
  if (!g.attributes.position?.count || object.isBatchedMesh || object.isSkinnedMesh || object.isSprite || object.isPoints || object.morphTargetInfluences) return (note.tried = true)
  const many = object.isInstancedMesh ? object.instanceMatrix.count : 0
  // The rest has to wait for the next picture.
  if (room <= 0) return
  room -= many * 2 + (g.boundingBox ? 1 : g.attributes.position.count / 4)
  note.tried = true
  const box = corners(g)
  low.fill(Infinity)
  high.fill(-Infinity)
  note.long = note.area = 0
  if (many) {
    const e = object.instanceMatrix.array
    note.version = object.instanceMatrix.version
    const flat = box.max.z === box.min.z || box.max.x === box.min.x
    for (let i = 0; i < many; i++) add(note, box, e, i * 16, flat)
    // The batch itself may have been moved too.
    all.copy(object.matrixWorld)
    const whole = new T.Box3(new T.Vector3(...low), new T.Vector3(...high)),
      { long, area } = note
    low.fill(Infinity)
    high.fill(-Infinity)
    add(note, whole, all.elements, 0)
    const scale = all.getMaxScaleOnAxis()
    note.long = long * scale
    note.area = area * scale * scale
  } else {
    if (g.isInstancedBufferGeometry) return
    add(note, box, object.matrixWorld.elements, 0)
  }
  // Things that a shader blows up say so with a larger sphere of their own. The
  // sphere of a batch is loose in any case.
  const half = Math.hypot(high[0] - low[0], high[1] - low[1], high[2] - low[2]) / 2
  if (!Number.isFinite(half) || note.r > half * (many ? 2.4 : 1.3) + 0.6) {
    note.long = note.area = Infinity
    return
  }
  note.box = [low[0], low[1], low[2], high[0], high[1], high[2]]
}

// Do the houses hide it completely?
function behind(note) {
  if (note.stamp !== stamp) {
    const { x, y, z, r, box } = note
    note.stamp = stamp
    note.hidden = box ? sky.hides(box[0], box[1], box[2], box[3], box[4], box[5]) : r > 0 && sky.hides(x - r, y - r, z - r, x + r, y + r, z + r)
  }
  return note.hidden
}
// Still water shows the city as an eye sees it that is as far below the water as
// ours is above. What the houses hide from us they hide from that eye all the more.
function sunken(object) {
  const note = object.perf,
    e = object.matrixWorld.elements
  // The picture around this mirror has just asked about everything that stands here.
  if (!note || note.d !== e[12] || note.c !== e[13] || note.e !== e[14]) return false
  const { box } = note
  if (box ? Math.max(box[0] - eye.x, 0, eye.x - box[3]) + Math.max(box[2] - eye.z, 0, eye.z - box[5]) < rings[0] : Math.hypot(note.x - eye.x, note.z - eye.z) - note.r < rings[0]) return false
  return behind(note)
}

function worth(frustum, object) {
  const own = object.boundingSphere
  let ball = own
  if (own === undefined) {
    ball = object.geometry.boundingSphere
    if (ball === null) {
      object.geometry.computeBoundingSphere()
      ball = object.geometry.boundingSphere
    }
  } else if (own === null) {
    object.computeBoundingSphere()
    ball = object.boundingSphere
  }
  const e = object.matrixWorld.elements,
    note = (object.perf ??= new Note())
  if (
    note.d !== e[12] || note.e !== e[14] || note.c !== e[13] || note.a !== e[0] || note.b !== e[2] ||
    note.sr !== ball.radius || note.sx !== ball.center.x || note.sz !== ball.center.z ||
    (object.isInstancedMesh && note.version >= 0 && note.version !== object.instanceMatrix.version)
  ) {
    note.a = e[0]
    note.b = e[2]
    note.c = e[13]
    note.d = e[12]
    note.e = e[14]
    note.sr = ball.radius
    note.sx = ball.center.x
    note.sz = ball.center.z
    note.version = -1
    sphere.copy(ball).applyMatrix4(object.matrixWorld)
    note.x = sphere.center.x
    note.y = sphere.center.y
    note.z = sphere.center.z
    note.r = sphere.radius
    note.box = null
    note.long = note.area = Infinity
    // A batch that changes again and again is not worth measuring.
    note.tried = ++note.moves > 4 && !!object.isInstancedMesh
    note.stamp = -1
  }
  const { x, y, z, r } = note
  const planes = frustum.planes
  for (let i = 0; i < 6; i++) {
    const { normal: n, constant } = planes[i]
    if (n.x * x + n.y * y + n.z * z + constant < -r) return false
  }
  if (!note.tried) measure(note, object)
  const box = note.box
  let gap
  if (box) {
    for (let i = 0; i < 6; i++) {
      const { normal: n, constant } = planes[i]
      if (n.x * (n.x > 0 ? box[3] : box[0]) + n.y * (n.y > 0 ? box[4] : box[1]) + n.z * (n.z > 0 ? box[5] : box[2]) + constant < 0) return false
    }
    const dx = Math.max(box[0] - eye.x, 0, eye.x - box[3]),
      dy = Math.max(box[1] - eye.y, 0, eye.y - box[4]),
      dz = Math.max(box[2] - eye.z, 0, eye.z - box[5])
    gap = Math.sqrt(dx * dx + dy * dy + dz * dz)
  } else gap = Math.hypot(x - eye.x, y - eye.y, z - eye.z) - r
  if (gap > sights.reach && !object.userData.distant) return false
  if (gap > 20) {
    // Less than a dot wide, or a hair that covers less than one dot in all.
    const dots = lens / gap
    if (2 * r * dots < 1.6 || note.long * dots < 1.3 || note.area * dots * dots < 0.8) return front.ask(object.material, false, true)
  }
  if (covered && gap >= rings[0]) {
    if (behind(note)) return front.ask(object.material, false, true)
  }
  if (note.met === object.material) return true
  // No blinking: cars change to their detailed parts up to this distance.
  const must = gap < 32 || note.met !== null || object.userData.atOnce
  if (!front.ask(object.material, must, false)) return false
  note.met = object.material
  return true
}

// How far the picture reaches to the left and right of its middle, as an angle
// on the map. Looking steeply up or down it reaches all around.
function sideways(view) {
  const e = view.matrixWorld.elements,
    p = view.projectionMatrix.elements,
    up = 1 / p[5],
    side = 1 / p[0]
  const pitch = Math.asin(Math.min(1, Math.abs(e[9]))) + Math.atan(up)
  if (pitch > 1.3) return Math.PI
  let widest = 0
  const fx = -e[8],
    fz = -e[10]
  for (const h of [-up, up])
    for (const w of [-side, side]) {
      const x = fx + w * e[0] + h * e[4],
        z = fz + w * e[2] + h * e[6]
      widest = Math.max(widest, Math.abs(Math.atan2(fx * z - fz * x, fx * x + fz * z)))
    }
  return widest + 0.02
}

// "solid" says which houses of the map one cannot see through, "tiles" which
// blocks of the city stand in full detail.
export function perfDraw(solid, tiles) {
  if (!perfOn) return { changed() {}, sky }
  // Only a tile that stands can hide the scene. Its occluders are made
  // once with its walls, and vanish with the tile after a jump or eviction.
  function outlines(blocks, tile) {
    const walls = []
    for (const b of blocks) {
      if (!(b.h > 2.6) || !solid(b)) continue
      const h = b.upperWing?.base ?? (b.watch ? 10.6 : b.h)
      const wall = wallOf(b.pts, Math.max(...b.pts.map(p => elevation(p.x, p.z))) + h - .35)
      wall.tile = tile
      walls.push(wall)
    }
    return walls
  }
  let nearby
  const was = new Float64Array(16)
  let list = null,
    standing = [],
    open = true // new materials may all come at once
  const before = scene.onBeforeRender,
    after = scene.onAfterRender
  scene.onBeforeRender = function (r, world, view, target) {
    before.call(this, r, world, view, target)
    sights.inCity = true
    asked = view === camera
    reflected = !asked && !!target
    if (reflected) mirror.begin(open)
    const e = view.matrixWorld.elements,
      x = e[12],
      y = e[13],
      z = e[14]
    water = reflected && covered && y < eye.y && Math.abs(x - eye.x) + Math.abs(z - eye.z) < 0.05
    if (!asked) return
    // After a jump there is no smooth motion to protect, but a whole new view.
    open = (title && !title.hidden) || Math.hypot(x - was[12], y - was[13], z - was[14]) > 8 || e[8] * was[8] + e[9] * was[9] + e[10] * was[10] < 0.94
    was.set(e)
    room = 24000
    front.begin(open)
    lens = (renderer.domElement.height / 2) * view.projectionMatrix.elements[5]
    covered = inCentre(x, z) && y > elevation(x, z) - 0.2
    if (!covered) {
      list = null
      Object.assign(eye, { x, y, z })
      return
    }
    nearby ??= quarter([...tiles.values()].flatMap(slot => slot.occluders ?? []))
    const around = nearby(x, z)
    if (around !== list) {
      list = around
      standing = around.filter((w) => tiles.has(w.tile))
      eye.x = Infinity
    }
    stamp++
    sky.look(Math.atan2(-e[10], -e[8]), sideways(view))
    if (Math.abs(x - eye.x) + Math.abs(y - eye.y) + Math.abs(z - eye.z) < 0.02) return
    eye.x = x
    eye.y = y
    eye.z = z
    sky.draw(x, y, z, standing)
  }
  scene.onAfterRender = function (r, world, view, ...how) {
    asked = reflected = sights.inCity = false
    if (view === camera) front.end()
    else mirror.end()
    after.call(this, r, world, view, ...how)
  }
  const paint = renderer.shadowMap.render,
    shadows = wish === 'noshadow' ? paint : perfShadow({ renderer, scene, camera, sun, season: winter, paint })
  renderer.shadowMap.render = function (...how) {
    asked = reflected = false
    return shadows.apply(this, how)
  }
  T.Frustum.prototype.intersectsObject = function (object) {
    if (!asked) return plain.call(this, object) && (!reflected || mirror.ask(object.material, false, water && sunken(object)))
    if (!onlyCheck) return worth(this, object)
    if (!plain.call(this, object)) return false
    object.wouldSkip = !worth(this, object)
    return true
  }
  return {
    // A block has been built or taken away.
    outlines,
    changed: () => { nearby = list = null },
    sky,
  }
}
