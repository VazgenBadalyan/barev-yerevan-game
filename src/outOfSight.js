import { Box3, BoxGeometry, DoubleSide, Group, Matrix4, Mesh, MeshBasicMaterial, Vector3 } from 'three'

// In a street most of the city stands behind the first row of houses. A person is
// some 20,000 triangles and a house 30,000, and all of them were drawn. The
// graphics chip knows what shows: after the city is drawn, it is asked whether a
// box around each big thing can be seen anywhere. Whatever is out of sight is left
// out until its box comes into view. The box is wider than the thing, so the thing
// is back before it can be seen. Shadows and reflections stay as they are.
//
// The answer comes a picture or two later and nobody waits for it. Without an
// answer everything is drawn.
export const close = 14 // metres around the camera in which everything is drawn
export const rest = 8 // whatever is in sight is asked about once in so many pictures
export const patience = 20 // pictures without an answer, and the thing is back
export const jump = 1.4 // metres in one picture, and everything is drawn again
export const big = 1500 // triangles. Drawing less costs no more than asking.

// A corner nearby uncovers the more of what is far behind it, the faster one goes.
export const widening = (moved) => Math.min(0.2, 0.02 + moved * 0.6)

const box3 = new Box3(), size = new Vector3(), middle = new Vector3(), place = new Matrix4()

// Something solid that keeps its shape, with enough triangles.
export function worthAsking(o) {
  if (!o.isMesh || o.isSkinnedMesh || o.isBatchedMesh || !o.frustumCulled || o.morphTargetInfluences) return false
  if (o.isInstancedMesh && o.instanceMatrix.usage !== 35044) return false
  if (Object.hasOwn(o, 'onBeforeRender') || Object.hasOwn(o, 'onAfterRender')) return false
  const { index, attributes } = o.geometry
  const corners = index?.count ?? attributes.position?.count ?? 0
  if ((corners / 3) * (o.isInstancedMesh ? o.count : 1) < big || !attributes.position.array?.length) return false
  return ![].concat(o.material).some((m) => m.transparent || m.transmission > 0 || !m.depthTest)
}

class Thing {
  constructor(mesh, turn) {
    this.mesh = mesh
    this.turn = turn
    this.unseen = false
    this.last = -1 // the picture in which the thing or its box was last drawn
    this.heard = 0
    this.asked = [] // questions on their way, oldest first
    this.shape = null
    this.version = -1
    this.half = new Vector3()
    this.middle = new Vector3()
  }
  // Its box, in its own measure.
  measure() {
    const { mesh } = this, { geometry } = mesh, version = mesh.isInstancedMesh ? mesh.instanceMatrix.version + mesh.count * 1e6 : 0
    if (this.shape === geometry && this.version === version) return
    this.shape = geometry
    this.version = version
    if (mesh.isSkinnedMesh) {
      const { center, radius } = mesh.boundingSphere
      this.middle.copy(center)
      this.half.setScalar(radius)
      return
    }
    if (mesh.isInstancedMesh) {
      mesh.computeBoundingBox()
      box3.copy(mesh.boundingBox)
    } else {
      if (!geometry.boundingBox) geometry.computeBoundingBox()
      box3.copy(geometry.boundingBox)
    }
    box3.getCenter(this.middle)
    box3.getSize(this.half).multiplyScalar(0.5)
  }
}

export class OutOfSight {
  constructor(scene, camera) {
    this.scene = scene
    this.camera = camera
    this.picture = 0
    this.nested = 0
    this.collecting = false
    this.turn = 0
    this.things = new Map()
    this.free = [] // questions that can be used again
    this.gl = null
    this.eye = new Vector3(Infinity, 0, 0)
    this.moved = 0
    this.cube = new BoxGeometry(2, 2, 2)
    // Changes neither the picture nor the depth. It only asks.
    this.ghost = new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide, forceSinglePass: true, fog: false, toneMapped: false })
    this.boxes = new Group()
    this.boxes.name = 'what is out of sight'
    this.boxes.visible = false
    scene.add(this.boxes)
    this.pool = []
    this.trusted = false
    this.ready = null // the program of the boxes, once it is there
  }
  // Asks for the program of the boxes, and gives it back. A box that is not drawn would
  // say that a house in plain sight does not show.
  prepare(renderer, camera = this.camera) {
    const before = renderer.info.programs.length
    renderer.compile(new Mesh(this.cube, this.ghost), camera, this.scene)
    return renderer.info.programs.slice(before)
  }
  // Nobody can tell when a program is ready, so there is no point in waiting.
  trust() {
    this.trusted = true
  }
  prepared(renderer) {
    if (this.trusted || !renderer.properties) return true
    const program = renderer.properties.get(this.ghost).currentProgram
    if (!program) this.prepare(renderer)
    else if (program === this.ready || program.isReady()) this.ready = program
    return !!program && program === this.ready
  }
  watch(mesh) {
    // Figures choose how detailed they are right before they are drawn.
    const own = mesh.onBeforeRender
    mesh.onBeforeRender = (renderer, scene, camera, ...rest) => {
      own.call(mesh, renderer, scene, camera, ...rest)
      // A render target can use the city camera for every frame. Its
      // passes never advance the query clock or retire the previous set.
      if (!this.collecting || scene !== this.scene || camera !== this.camera) return
      let it = this.things.get(mesh)
      if (!it) {
        this.things.set(mesh, (it = new Thing(mesh, this.turn++)))
        it.heard = this.picture
      }
      it.last = this.picture
    }
  }
  // Right before a picture. leave(mesh) keeps something out of it. Mirrors and
  // portraits show everything.
  begin(renderer, camera, target, leave) {
    // A reflector can render this scene again while the outer render list
    // still has our boxes queued. Hide them for the inner pass and resume
    // the original frame after it returns. Only its own end releases them.
    if (camera !== this.camera || target) {
      if (this.nested) this.nested++
      else if (this.collecting) {
        this.nested = 1
        this.resumeBoxes = this.boxes.visible
        this.boxes.visible = this.collecting = false
      }
      return
    }
    // The next main pass also recovers from an interrupted mirror (for
    // example, if a lost context prevented the matching scene callback).
    if (this.nested) {
      this.nested = 0
      this.boxes.visible = this.resumeBoxes
    }
    this.end()
    const gl = renderer.getContext()
    if (!gl.createQuery || gl.isContextLost()) return
    if (!this.gl) renderer.domElement.addEventListener('webglcontextrestored', () => this.forget())
    this.gl = gl
    if (!this.prepared(renderer)) return
    this.collecting = true
    const now = ++this.picture, e = camera.matrixWorld.elements
    const step = Math.hypot(this.eye.x - e[12], this.eye.y - e[13], this.eye.z - e[14])
    this.eye.set(e[12], e[13], e[14])
    // Another place, so nothing that was heard before is true.
    if (!(step < jump)) return this.forget(true)
    this.moved = Math.max(step, this.moved * 0.9)
    const wider = widening(this.moved)
    let n = 0
    for (const [mesh, it] of this.things) {
      this.listen(it)
      // Out of the picture, or gone. Whatever comes back is drawn at first.
      if (it.last < now - 1) {
        this.drop(it)
        continue
      }
      if (!mesh.visible) continue
      if (!it.unseen && (now + it.turn) % rest) continue
      it.measure()
      const m = mesh.matrixWorld, away = this.away(it, m)
      if (away < close || (it.unseen && now - it.heard > patience)) {
        it.unseen = false
        it.heard = now
        continue
      }
      if (it.unseen) leave(mesh)
      const box = (this.pool[n++] ??= this.box()), room = 0.5 + away * wider
      box.it = it
      box.visible = true
      const { half, middle: c } = it, { elements: q } = m
      size.set(
        half.x + room / Math.hypot(q[0], q[1], q[2]),
        half.y + room / Math.hypot(q[4], q[5], q[6]),
        half.z + room / Math.hypot(q[8], q[9], q[10]),
      )
      box.matrixWorld.multiplyMatrices(m, place.makeScale(size.x, size.y, size.z).setPosition(c.x, c.y, c.z))
    }
    for (; n < this.pool.length && this.pool[n].visible; n++) this.pool[n].visible = false
    this.boxes.visible = true
  }
  // Metres from the camera to the box.
  away({ half, middle: c }, m) {
    const e = m.elements
    middle.copy(c).applyMatrix4(m)
    let sum = 0
    const dx = this.eye.x - middle.x, dy = this.eye.y - middle.y, dz = this.eye.z - middle.z
    for (let i = 0; i < 3; i++) {
      const x = e[i * 4], y = e[i * 4 + 1], z = e[i * 4 + 2], long = Math.hypot(x, y, z) || 1
      const off = Math.max(0, Math.abs(dx * x + dy * y + dz * z) / long - half.getComponent(i) * long)
      sum += off * off
    }
    return Math.sqrt(sum)
  }
  end() {
    if (this.nested) {
      if (--this.nested === 0) {
        this.collecting = true
        this.boxes.visible = this.resumeBoxes
      }
      return
    }
    this.collecting = false
    // Pooled boxes outlive individual streets. The active queries already
    // live on Thing and need no reference from an idle box.
    if (this.boxes.visible) {
      for (const box of this.pool) {
        if (!box.visible) break
        box.it = null
      }
    }
    this.boxes.visible = false
  }
  box() {
    const box = new Mesh(this.cube, this.ghost)
    box.asks = true // see opening.js
    box.matrixAutoUpdate = box.matrixWorldAutoUpdate = false
    // After everything solid.
    box.renderOrder = 1000
    let asking = null
    box.onBeforeRender = () => {
      const { gl } = this, { it } = box
      if (!this.collecting || !it) return
      it.last = this.picture
      if (it.asked.length > 3) return
      asking = this.free.pop() ?? gl.createQuery()
      if (asking) gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE, asking)
    }
    box.onAfterRender = () => {
      if (!asking) return
      this.gl.endQuery(this.gl.ANY_SAMPLES_PASSED_CONSERVATIVE)
      box.it.asked.push(asking)
      asking = null
    }
    this.boxes.add(box)
    return box
  }
  listen(it) {
    const { gl } = this
    while (it.asked.length && gl.getQueryParameter(it.asked[0], gl.QUERY_RESULT_AVAILABLE)) {
      const q = it.asked.shift()
      it.unseen = !gl.getQueryParameter(q, gl.QUERY_RESULT)
      it.heard = this.picture
      this.free.push(q)
    }
  }
  drop(it) {
    for (const q of it.asked) this.gl.deleteQuery(q)
    this.things.delete(it.mesh)
  }
  // The questions themselves are only good as long as the chip remembers them.
  forget(keep = false) {
    if (keep) for (const it of this.things.values()) this.drop(it)
    this.things.clear()
    if (!keep) this.free.length = 0
  }
}
