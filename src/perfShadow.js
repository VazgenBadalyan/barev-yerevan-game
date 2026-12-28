import * as T from 'three'

// The sharp shadows around the player. Houses, posts and parked cars throw the
// same shadow in every picture, so they are drawn once into a picture of their
// own, and again only when the player has walked on, the sun has moved or
// something has changed. Each frame then only draws what moves: people, traffic
// and the crowns in the wind. Before that, the places where these stood in the
// last frame are put back from the kept picture.
const pause = 10, // frames between two new pictures, unless the player jumped
  search = 3, // frames between two walks through the city for what throws a shadow
  most = 60, // places put back one by one, with more of them it is the whole picture
  sunStep = 0.0022 // the shadow of a tree of 15 metres moves by one dot, so nobody sees it jump.
  // Low in the evening shadows are long and move faster, so the steps get smaller.

// A place on the shadow picture, from 0 to 1 on both sides, with some room.
export function spotOf(m, x, y, z, r, across, size) {
  const u = m[0] * x + m[4] * y + m[8] * z + m[12],
    v = m[1] * x + m[5] * y + m[9] * z + m[13]
  const w = (r * 1.12 + 0.1) / across + 3 / size
  return [u - w, v - w, u + w, v + w]
}

// What a thing looked like in the last frame, and for how many frames it has
// looked like that. A thing that starts again after a rest gets a longer trial.
class Pose {
  constructor(o) {
    this.e = new Float64Array(16)
    this.frame = -9
    this.trial = lively(o) ? 45 : 6
    this.first = lively(o) ? 0 : 6
    this.quiet = 0
    this.kept = 0
    this.list = [null, 0, 0, 0, 0, 0, 0, null]
  }
  same(o) {
    const e = o.matrixWorld.elements,
      mine = this.e,
      g = o.geometry,
      many = o.isInstancedMesh
    let same = true
    for (let k = 0; k < 16; k++)
      if (mine[k] !== e[k]) {
        mine[k] = e[k]
        same = false
      }
    const now = this.note(g, g.drawRange.start, g.drawRange.count, many ? o.count : 0, many ? o.instanceMatrix.version : 0, g.attributes.position?.version, g.index?.version, o.material)
    return same && now
  }
  note(...now) {
    let same = true
    for (let k = 0; k < now.length; k++)
      if (this.list[k] !== now[k]) {
        this.list[k] = now[k]
        same = false
      }
    return same
  }
  // Called once per walk, which counts for all the frames since the last one. Does it
  // stand still?
  calm(o, frame) {
    if (this.frame === frame) return this.quiet >= this.trial
    const same = this.same(o)
    // Out of sight for a while: it starts as something new.
    if (this.frame !== frame - 1) this.quiet = Math.max(this.first, same ? this.quiet : 0)
    else if (same) this.quiet += search
    else {
      if (this.quiet >= this.trial) this.trial = Math.min(240, this.trial * 2)
      this.quiet = 0
    }
    this.frame = frame
    return this.quiet >= this.trial
  }
}
// People and cars say so on the group they belong to.
function lively(o) {
  for (let q = o; q; q = q.parent) if (q.userData.contactShadow) return true
  return false
}
// Between two walks only these are known, and one of them may have left meanwhile.
export const shown = (o) => {
  for (let q = o; q; q = q.parent) if (!q.visible) return false
  return true
}
// The renderer also draws the children of what it is given. This is the same
// thing without them.
const alone = (o) => (o.children.length ? (o.alone ??= Object.create(o, { children: { value: [] } })) : o)

// "season" is one of the things a shader knows and an object does not: bare trees
// throw another shadow.
export function perfShadow({ renderer, scene, camera, sun, season, paint }) {
  const shadow = sun.shadow,
    lens = shadow.camera
  const plain = shadow.updateMatrices
  let kept = null, // the picture of what stands still
    map = null,
    number = 0, // of that picture
    members = 0, // how many things are in it
    since = 0,
    frame = 0,
    walk = 0,
    whole = true, // everything has to be put back
    spots = [], // where something moving was drawn last
    own = false // the steps below are at work
  const at = { x: Infinity, y: 0, z: 0, across: 0, season: 0, dir: new T.Vector3() }
  const hold = { matrix: new T.Matrix4(), projection: new T.Matrix4(), inverse: new T.Matrix4(), world: new T.Matrix4(), back: new T.Matrix4(), frustum: new T.Frustum() }
  const dir = new T.Vector3(),
    ball = new T.Sphere(),
    place = new T.Matrix4(),
    root = { visible: true, layers: { test: () => false }, children: [] }
  // The camera of the shadow stays where it was when the picture was made.
  shadow.updateMatrices = function (light, ...how) {
    if (!own) return plain.call(this, light, ...how)
    this.matrix.copy(hold.matrix)
    lens.projectionMatrix.copy(hold.projection)
    lens.projectionMatrixInverse.copy(hold.inverse)
    lens.matrixWorld.copy(hold.world)
    lens.matrixWorldInverse.copy(hold.back)
    this._frustum.copy(hold.frustum)
  }
  function remember() {
    lens.updateProjectionMatrix()
    plain.call(shadow, sun)
    hold.matrix.copy(shadow.matrix)
    hold.projection.copy(lens.projectionMatrix)
    hold.inverse.copy(lens.projectionMatrixInverse)
    hold.world.copy(lens.matrixWorld)
    hold.back.copy(lens.matrixWorldInverse)
    hold.frustum.copy(shadow._frustum)
    at.across = lens.right - lens.left
    at.season = season.value
    at.x = sun.target.position.x
    at.y = sun.target.position.y
    at.z = sun.target.position.z
    at.dir.copy(sun.position).sub(sun.target.position).normalize()
  }

  const rects = Array.from({ length: most }, () => new T.Vector4())
  const quads = new T.BufferGeometry()
  quads.setAttribute('position', new T.Float32BufferAttribute(rects.flatMap((_, i) => [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].flatMap(([x, y]) => [x, y, i])), 3))
  const copier = new T.Mesh(
    quads,
    new T.ShaderMaterial({
      uniforms: { kept: { value: null }, spots: { value: rects } },
      vertexShader: `uniform vec4 spots[${most}];
        void main(){ vec4 s=spots[int(position.z+.5)]; gl_Position=vec4(mix(s.xy,s.zw,position.xy)*2.-1.,0.,1.); }`,
      fragmentShader: `#include <packing>
        uniform sampler2D kept;
        void main(){ gl_FragColor=texelFetch(kept,ivec2(gl_FragCoord.xy),0); gl_FragDepth=min(1.,unpackRGBAToDepth(gl_FragColor)); }`,
      depthFunc: T.AlwaysDepth,
      blending: T.NoBlending,
      toneMapped: false,
      side: T.DoubleSide,
    }),
  )
  copier.frustumCulled = false
  const table = new T.Scene(),
    glass = new T.Camera()
  table.matrixWorldAutoUpdate = false
  table.add(copier)
  function restore() {
    let list = spots
    if (whole || list.length > most || list.reduce((sum, s) => sum + (Math.min(1, s[2]) - Math.max(0, s[0])) * (Math.min(1, s[3]) - Math.max(0, s[1])), 0) > 0.7) list = [[0, 0, 1, 1]]
    if (!list.length) return
    list.forEach((s, i) => rects[i].set(...s))
    quads.setDrawRange(0, list.length * 6)
    copier.material.uniforms.kept.value = kept.texture
    const auto = renderer.autoClear
    renderer.autoClear = false
    renderer.render(table, glass)
    renderer.autoClear = auto
  }

  // All things that throw a shadow into this picture.
  let still = [],
    moving = [],
    found = 0,
    wrong = false
  function look(o) {
    if (!o.visible) return
    if (o.castShadow && (o.isMesh || o.isLine || o.isPoints) && o.layers.test(camera.layers) && (!o.frustumCulled || hold.frustum.intersectsObject(o))) {
      if (o.isSkinnedMesh || o.isBatchedMesh || o.morphTargetInfluences) moving.push(o)
      else {
        const pose = (o.pose ??= new Pose(o)),
          calm = pose.calm(o, walk),
          drawn = pose.kept === number
        if (calm) still.push(o)
        if (calm && drawn) found++
        else moving.push(o)
        // It is missing in the picture, or its old shadow is still there.
        if (calm !== drawn) wrong = true
      }
    }
    for (const child of o.children) look(child)
  }
  function gather() {
    still = []
    moving = []
    found = 0
    wrong = false
    walk++
    look(scene)
  }
  function mark(o, list) {
    const m = hold.matrix.elements,
      size = shadow.mapSize.x
    const add = (r) => {
      const s = spotOf(m, ball.center.x, ball.center.y, ball.center.z, r, at.across, size)
      if (s[2] > 0 && s[3] > 0 && s[0] < 1 && s[1] < 1) list.push(s)
    }
    if (o.isBatchedMesh) {
      o._instanceInfo.forEach((q, i) => {
        if (!q.visible || !q.active) return
        o.getBoundingSphereAt(q.geometryIndex, ball).applyMatrix4(o.getMatrixAt(i, place)).applyMatrix4(o.matrixWorld)
        add(ball.radius)
      })
      return
    }
    if (o.boundingSphere === null) o.computeBoundingSphere()
    else if (!o.boundingSphere && !o.geometry.boundingSphere) o.geometry.computeBoundingSphere()
    ball.copy(o.boundingSphere ?? o.geometry.boundingSphere).applyMatrix4(o.matrixWorld)
    add(ball.radius)
  }

  return function (lights, world, view) {
    if (view !== camera || world !== scene || !lights.includes(sun) || !this.enabled || !this.autoUpdate || !shadow.autoUpdate) {
      // A mirror asks too, but with the shadows held back nothing is drawn.
      if (this.autoUpdate || this.needsUpdate) whole = true
      return paint.call(this, lights, world, view)
    }
    const others = lights.filter((q) => q !== sun && (q.shadow.autoUpdate || q.shadow.needsUpdate))
    if (others.length) paint.call(this, others, world, view)
    const size = shadow.mapSize.x,
      p = sun.target.position
    const fresh = kept?.width !== size
    if (fresh) {
      kept?.dispose()
      kept = new T.WebGLRenderTarget(size, size, { minFilter: T.NearestFilter, magFilter: T.NearestFilter })
    }
    if (shadow.map !== map) whole = true
    frame++
    since++
    dir.copy(sun.position).sub(p).normalize()
    const far = Math.max(Math.abs(p.x - at.x), Math.abs(p.z - at.z)),
      wide = lens.right - lens.left !== at.across || season.value !== at.season
    const jumped = fresh || wide || far > 14,
      moved = far > 0.01 || Math.abs(p.y - at.y) > 3 || dir.distanceToSquared(at.dir) > (sunStep * Math.min(1, dir.y * 2.4)) ** 2
    let again = jumped || (moved && since >= pause)
    if (again) remember()
    if (again || frame % search === 0) {
      gather()
      again ||= (wrong || found < members) && since >= pause
    } else moving = moving.filter(shown)
    own = true
    if (again) {
      root.children = still.map(alone)
      shadow.map = kept
      paint.call(this, [sun], root, camera)
      shadow.map = map
      number++
      for (const o of still) o.pose.kept = number
      members = still.length
      moving = moving.filter((o) => o.pose?.kept !== number)
      since = 0
      whole = true
    }
    const clear = renderer.clear
    renderer.clear = restore
    root.children = moving.map(alone)
    paint.call(this, [sun], root, camera)
    renderer.clear = clear
    own = false
    root.children = []
    map = shadow.map
    whole = false
    spots = []
    for (const o of moving) mark(o, spots)
  }
}
