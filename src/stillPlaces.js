import { Frustum, Matrix4, Object3D, Sphere } from 'three'

// For every picture the library works out again where each part of the city stands,
// and asks each part whether it is in view. That is thousands of walls, lamps and
// trees that never move. On a phone it took a quarter of the drawing time.
//
// Around the player nothing changes. Farther away, whatever stands still is looked
// at in turns, and a whole building outside the view is left out in one step. The
// picture stays the same. Whatever moves is noticed and followed all the time.
export const around = 45 // metres from the player in which everything is exact
export const turns = 16 // a far place is looked at once in so many pictures
const spare = 2

// A new part has no place yet, so everybody is placed again in that picture.
let additions = 0
const { add } = Object3D.prototype
Object3D.prototype.add = function (...parts) {
  additions++
  return add.apply(this, parts)
}

const number = new Float32Array(1), bits = new Int32Array(number.buffer), ball = new Sphere()

// What is known about one thing that stands directly in the city.
class Place {
  constructor(turn) {
    this.turn = turn
    this.moves = false
    this.changes = 0
    this.seen = -1
    this.parts = -1
    this.sign = 0
    this.whole = false
    this.sphere = new Sphere()
    this.x = this.y = this.z = this.a = this.b = this.c = this.d = NaN
  }
  // Goes through all its parts. Says whether something in it moves by itself.
  look(root, met) {
    const { sphere, parts, sign } = this
    let count = 0, drawn = 0, whole = !root.isLOD, h = 0
    sphere.makeEmpty()
    root.traverse((o) => {
      count++
      met?.(o)
      const e = o.matrixWorld.elements
      for (let i = 0; i < 16; i++) {
        number[0] = e[i]
        h = Math.imul(h ^ bits[0], 16777619)
      }
      if (o.isLight || o.isSprite || o.isBone || o.isLOD) whole = false
      if (!o.isMesh && !o.isLine && !o.isPoints) return
      drawn++
      // The library never leaves these out, or they change their shape on the way.
      if (!o.frustumCulled || o.isSkinnedMesh || o.isBatchedMesh || o.morphTargetInfluences) return void (whole = false)
      if (o.isInstancedMesh && o.instanceMatrix.usage !== 35044) return void (whole = false)
      const own = o.boundingSphere !== undefined ? o : o.geometry
      if (own.boundingSphere === null) own.computeBoundingSphere()
      sphere.union(ball.copy(own.boundingSphere).applyMatrix4(o.matrixWorld))
    })
    this.parts = count
    this.sign = h
    // One mesh alone is asked by the library just as quickly.
    this.whole = whole && drawn > 1 && sphere.radius >= 0
    // New parts are no movement. Twice is, and then it is followed for good.
    if (parts === count && sign !== h && ++this.changes > 1) this.moves = true
  }
  shifted({ position: p, quaternion: q }) {
    if (this.x === p.x && this.y === p.y && this.z === p.z &&
        this.a === q._x && this.b === q._y && this.c === q._z && this.d === q._w) return false
    const first = this.x !== this.x
    this.x = p.x
    this.y = p.y
    this.z = p.z
    this.a = q._x
    this.b = q._y
    this.c = q._z
    this.d = q._w
    return !first
  }
}

export class StillPlaces {
  constructor(eye) {
    this.eye = eye
    this.picture = 0
    this.known = -1
    this.places = 0
    this.met = null // hears of every part that is looked at
    this.far = []
    this.hidden = []
    this.maps = new WeakSet()
    this.mapping = false
    this.view = new Frustum()
    this.matrix = new Matrix4()
  }
  place(children) {
    this.show()
    const { eye, far } = this, now = ++this.picture, all = this.known !== additions
    this.known = additions
    far.length = 0
    for (let i = 0; i < children.length; i++) {
      const root = children[i]
      if (!root.visible) continue
      const p = (root.stands ??= new Place(this.places++))
      const back = p.seen !== now - 1
      p.seen = now
      if (!p.moves && p.shifted(root)) p.moves = true
      if (p.moves) {
        root.updateMatrixWorld()
        continue
      }
      const look = p.parts < 0 || (now + p.turn) % turns === 0
      const { center, radius } = p.sphere, reach = around + radius
      const dx = center.x - eye.x, dy = center.y - eye.y, dz = center.z - eye.z
      const near = !(dx * dx + dy * dy + dz * dz > reach * reach)
      if (look || back || all || near) root.updateMatrixWorld()
      if (look) p.look(root, this.met)
      if (p.whole && !near) far.push(root)
    }
  }
  // Leaves out whole groups that this camera cannot see. Shadows have a view of
  // their own: each map asks for its frustum right before it goes through the city.
  hide(renderer, camera) {
    const { shadowMap } = renderer
    if (shadowMap.render !== this.shadows) {
      const { render } = shadowMap
      this.shadows = shadowMap.render = (lights, ...all) => {
        this.show()
        for (const { shadow } of lights) this.follow(shadow)
        this.mapping = true
        try {
          return render.call(shadowMap, lights, ...all)
        } finally {
          this.mapping = false
          this.show()
        }
      }
    }
    this.matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    this.leaveOut(this.view.setFromProjectionMatrix(this.matrix, camera.coordinateSystem, camera.reversedDepth))
  }
  follow(shadow) {
    // A lamp that shines to all sides has six views and no frustum to ask for.
    if (shadow.isPointLightShadow || this.maps.has(shadow)) return
    this.maps.add(shadow)
    const { getFrustum } = shadow
    shadow.getFrustum = () => {
      const view = getFrustum.call(shadow)
      // The opening asks as well, to find out what it has to prepare.
      if (this.mapping) this.leaveOut(view)
      return view
    }
  }
  leaveOut({ planes }) {
    this.show()
    for (const root of this.far) {
      if (!root.visible) continue
      const { center, radius } = root.stands.sphere, room = -radius - spare
      for (let i = 0; i < 6; i++)
        if (planes[i].distanceToPoint(center) < room) {
          this.leave(root)
          break
        }
    }
  }
  // Leaves one more thing out of the picture that comes now, and only out of that.
  leave(thing) {
    thing.visible = false
    this.hidden.push(thing)
  }
  show() {
    for (const root of this.hidden) root.visible = true
    this.hidden.length = 0
  }
}
