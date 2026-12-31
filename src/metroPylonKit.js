// What the two pylon stations, Yeritasardakan and Republic Square, need besides the shared
// equipment: one bay of the hall that is worked out once and stands there twenty times,
// light along rows of lamps as a formula, polished floors that mirror the hall, and marble
// painted by code.
import * as T from 'three'
import { reflected } from './reflections.js'
import { phone } from './engine.js'
import { dice, painted } from './outingKit.js'

const { PI, abs, max, min, hypot, floor, sin, cos, pow } = Math
export const soft = (a, b, x) => {
  const t = max(0, min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export const mix = (a, b, t) => a + (b - a) * t

// ------------------------------------------------------------------ shapes
// A skin over a rule: at(u, v) → [x, y, z], both from 0 to 1. Its light runs round smoothly
// and goes on without a seam into the next bay, because the rule is asked a little past
// its own edge. uv(u, v) → place in the picture. to: the way its front looks, roughly.
export function skin(at, nu, nv, { uv = (u, v) => [u, v], flip = false, to, us, vs } = {}) {
  const p = [], n = [], t = [], idx = [], e = 1e-3, U = us ?? Array.from({ length: nu + 1 }, (_, i) => i / nu), V = vs ?? Array.from({ length: nv + 1 }, (_, i) => i / nv)
  const normal = (u, v) => {
    const a = at(u + e, v), b = at(u - e, v), c = at(u, v + e), d = at(u, v - e)
    const ax = a[0] - b[0], ay = a[1] - b[1], az = a[2] - b[2], cx = c[0] - d[0], cy = c[1] - d[1], cz = c[2] - d[2]
    const nx = ay * cz - az * cy, ny = az * cx - ax * cz, nz = ax * cy - ay * cx, l = (hypot(nx, ny, nz) || 1) * (flip ? -1 : 1)
    return [nx / l, ny / l, nz / l]
  }
  if (to) {
    const q = normal(U[U.length >> 1], (V[0] + V[1]) / 2)
    if (q[0] * to[0] + q[1] * to[1] + q[2] * to[2] < 0) flip = !flip
  }
  for (const u of U) for (const v of V) {
    p.push(...at(u, v))
    n.push(...normal(u, v))
    t.push(...uv(u, v))
  }
  const w = V.length
  for (let i = 0; i + 1 < U.length; i++) for (let j = 0; j + 1 < w; j++) {
    const a = i * w + j, b = a + w
    flip ? idx.push(a, a + 1, b, b, a + 1, b + 1) : idx.push(a, b, a + 1, b, b + 1, a + 1)
  }
  return shape(p, n, t, idx)
}
export function shape(p, n, t, idx) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(t, 2))
  g.setIndex(idx)
  return g
}
// A flat piece from its corners [[x, y, z] × 4], round the front against the clock, divided
// so that light can change across it. uv: the four corners in the picture.
export function pane([a, b, c, d], { cut = 0.6, uv = [[0, 0], [1, 0], [1, 1], [0, 1]], nu, nv, to } = {}) {
  const far = (p, q) => hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), k = phone ? 2 : 1
  const U = nu ?? max(1, Math.ceil(max(far(a, b), far(d, c)) / cut / k)), V = nv ?? max(1, Math.ceil(max(far(a, d), far(b, c)) / cut / k))
  const at = (list, u, v) => list[0].map((_, i) => mix(mix(list[0][i], list[1][i], u), mix(list[3][i], list[2][i], u), v))
  return skin((u, v) => at([a, b, c, d], u, v), U, V, { to, uv: (u, v) => at(uv, u, v) })
}

// ------------------------------------------------------------------ light
// The kit asks every lamp for every corner. Here the lamps stand in endless rows, so the
// light is a formula: rule(x, y, z, nx, ny, nz, out, material) writes r, g, b.
export function relight(group, rule, but = []) {
  for (const _ of corners(group, rule, but));
  return group
}
// The same for a big piece while the game goes on: some corners for each picture.
export async function relightSlowly(group, rule, pause) {
  let since = performance.now()
  for (const _ of corners(group, rule)) {
    if (performance.now() - since < 12) continue
    await pause()
    since = performance.now()
  }
  return group
}
function* corners(group, rule, but = []) {
  const out = [0, 0, 0]
  for (const o of group.children) {
    if (!o.isMesh || but.includes(o.material)) continue
    const { position: { array: p }, normal: { array: n }, glow: { array: g } } = o.geometry.attributes
    for (let i = 0; i < p.length; i += 3) {
      // What shines by itself keeps its light.
      if (g[i] >= 1 && g[i] === g[i + 1] && g[i] === g[i + 2]) continue
      rule(p[i], p[i + 1], p[i + 2], n[i], n[i + 1], n[i + 2], out, o.material)
      g[i] = out[0]
      g[i + 1] = out[1]
      g[i + 2] = out[2]
      if (i % 96 === 0) yield
    }
    o.geometry.attributes.glow.needsUpdate = true
  }
}
// Light from an endless tube along z through (lx, ly). near: how far away it stops growing.
export function tube(lx, ly, x, y, nx, ny, near = 0.35, wrap = 0.12) {
  const dx = lx - x, dy = ly - y, r = hypot(dx, dy) || 1e-3, face = ((dx * nx + dy * ny) / r + wrap) / (1 + wrap)
  return face > 0 ? face / (r + near) : 0
}

// ------------------------------------------------------------------ bays
// One worked-out piece, many times: the same shape on the graphics card. tints: a shade of
// its own for each, slips: its picture starts elsewhere, so no two marbles are the same.
export function slipping(m) {
  if (m.userData.slips) return m
  m.userData.slips = true
  const own = m.onBeforeCompile, key = m.customProgramCacheKey()
  m.onBeforeCompile = (shader, renderer) => {
    own(shader, renderer)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 slip;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_MAP\nvMapUv+=slip;\n#endif')
  }
  m.customProgramCacheKey = () => key + ' slips'
  return m
}
export function bays(parent, group, places, { tints, slips, name = 'bays', mirror = true } = {}) {
  const at = new T.Matrix4(), turn = new T.Quaternion(), up = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1), v = new T.Vector3(), list = []
  for (const o of [...group.children]) {
    const slide = slips && o.material.map
    if (slide) {
      slipping(o.material)
      o.geometry.setAttribute('slip', new T.InstancedBufferAttribute(new Float32Array(places.flatMap((_, i) => slips(i))), 2))
    }
    const m = new T.InstancedMesh(o.geometry, o.material, places.length)
    places.forEach(({ x = 0, z = 0, turn: ry = 0 }, i) => {
      m.setMatrixAt(i, at.compose(v.set(x, 0, z), turn.setFromAxisAngle(up, ry), one))
      if (tints) m.setColorAt(i, tints(i, o.material))
    })
    m.name = name
    m.frustumCulled = false
    m.renderOrder = o.renderOrder
    if (mirror) m.layers.enable(3)
    parent.add(m)
    list.push(m)
  }
  return list
}
// The bays of a hall in two grades: fine ones around you, rough ones further away and for
// the mirror in the floor. What lies behind your back or beside your view is not drawn.
// fine and rough: groups from a heap; without a rough one there is one grade and nothing
// for the floor. near: how far the fine ones reach. middle, round: a circle around a bay, seen
// from above. It is measured, because a bay that is larger than its circle goes missing while a
// corner of it can still be seen.
export function around(...groups) {
  const all = new T.Box3()
  for (const g of groups) for (const o of g?.children ?? []) {
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
    all.union(o.geometry.boundingBox)
  }
  const { min: a, max: b } = all, middle = (a.x + b.x) / 2
  return { middle, round: hypot(b.x - middle, max(-a.z, b.z)) + 0.05 }
}
export function rows(parent, fine, rough, places, { tints, slips, name = 'bays', near = 13, middle = around(fine, rough).middle, round = around(fine, rough).round } = {}) {
  const n = places.length, turn = new T.Quaternion(), up = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1), v = new T.Vector3(), at = new T.Matrix4()
  const places16 = new Float32Array(16 * n), slides = slips && new Float32Array(places.flatMap((_, i) => slips(i))), centres = []
  places.forEach(({ x = 0, z = 0, turn: ry = 0 }, i) => {
    at.compose(v.set(x, 0, z), turn.setFromAxisAngle(up, ry), one).toArray(places16, 16 * i)
    centres.push([x + middle * cos(ry), z - middle * sin(ry)])
  })
  const lists = [], fresh = (size) => new T.InstancedBufferAttribute(new Float32Array(size * n), size).setUsage(T.DynamicDrawUsage)
  // One grade: every stuff of it, all with the same list of places.
  function grade(group, wants, inFloor) {
    const spots = fresh(16), starts = slides && fresh(2), kinds = [[spots, places16]], meshes = []
    if (slides) kinds.push([starts, slides])
    for (const o of group.children) {
      // A shape of its own around the same numbers, so that each grade has its own places.
      const g = new T.BufferGeometry()
      for (const [key, q] of Object.entries(o.geometry.attributes)) g.setAttribute(key, q)
      g.setIndex(o.geometry.index)
      if (slides && o.material.map) {
        slipping(o.material)
        g.setAttribute('slip', starts)
      }
      const m = new T.InstancedMesh(g, o.material, n)
      m.instanceMatrix = spots
      if (tints) {
        const own = new Float32Array(3 * n)
        for (let i = 0; i < n; i++) tints(i, o.material).toArray(own, 3 * i)
        m.instanceColor = fresh(3)
        kinds.push([m.instanceColor, own])
      }
      m.name = name
      m.frustumCulled = false
      m.renderOrder = o.renderOrder
      if (inFloor) m.layers.set(3)
      parent.add(m)
      meshes.push(m)
    }
    lists.push({ wants, kinds, meshes, last: null })
    return meshes
  }
  // A list of its own: every grade counts only its own pieces, see write().
  const all = [...grade(fine, rough ? 2 : 0)]
  if (rough) all.push(...grade(rough, 1), ...grade(rough, 0, true))
  // 0: not seen, 1: far, 2: near. A list is only written again when it has changed.
  const state = new Uint8Array(n), eye = new T.Vector3(), way = new T.Vector3(), back = new T.Matrix4()
  function write(floorToo) {
    for (const list of lists) {
      let key = ''
      for (let i = 0; i < n; i++) if (list.wants ? state[i] === list.wants : state[i]) key += String.fromCharCode(i + 1)
      if (list.wants === 0 && rough && !floorToo) key = ''
      if (key === list.last) continue
      list.last = key
      for (const [to, from] of list.kinds) {
        const size = to.itemSize
        for (let j = 0; j < key.length; j++) for (let i = key.charCodeAt(j) - 1, k = 0; k < size; k++) to.array[j * size + k] = from[i * size + k]
        to.needsUpdate = true
      }
      for (const m of list.meshes) {
        m.count = key.length
        m.visible = key.length > 0
      }
    }
  }
  state.fill(2)
  write(true)
  return {
    meshes: all, eye,
    // Before every picture; afterwards eye is the place of the camera in this hall. reach: how far the fine ones go now, floorToo: also for the floor.
    look(camera, reach = near, floorToo = true) {
      back.copy(parent.matrixWorld).invert()
      eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(back)
      way.set(0, 0, -1).transformDirection(camera.matrixWorld).transformDirection(back)
      const flat = hypot(way.x, way.z) || 1e-6, tall = Math.tan((camera.fov * PI) / 360), low = flat - tall * abs(way.y)
      // Seen from above the view is a wedge. It opens when you look up or down, and a little
      // more is kept for a quick turn, because this is worked out one picture earlier.
      const open = low > 0.05 ? min(PI, Math.atan((tall * camera.aspect) / low) + 0.16) : PI, c = cos(open), s = sin(open), fx = way.x / flat, fz = way.z / flat
      for (let i = 0; i < n; i++) {
        const dx = centres[i][0] - eye.x, dz = centres[i][1] - eye.z, d = hypot(dx, dz), ahead = dx * fx + dz * fz, aside = abs(dx * fz - dz * fx)
        const seen = d < round || open >= PI / 2 || (ahead > -round && aside * c - ahead * s < round)
        state[i] = seen ? (d < reach + 1.5 || abs(dz) < reach ? 2 : 1) : 0
      }
      write(floorToo)
    },
    dispose() {
      for (const m of all) m.dispose()
    },
  }
}

// ------------------------------------------------------------------ reflections in stone
// The room as polished stone sees it, from a rule: look(x, y, z) → [r, g, b] for a
// direction. No picture of the hall has to be taken for it.
export function roomShine(renderer, materials, look) {
  const w = 128, h = 64, data = new Uint16Array(w * h * 4), half = T.DataUtils.toHalfFloat
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const v = ((j + 0.5) / h - 0.5) * PI, u = ((i + 0.5) / w - 0.5) * 2 * PI, c = look(cos(u) * cos(v), sin(v), sin(u) * cos(v)), o = (j * w + i) * 4
    for (const k of [0, 1, 2]) data[o + k] = half(min(60, c[k]))
    data[o + 3] = half(1)
  }
  const map = new T.DataTexture(data, w, h, T.RGBAFormat, T.HalfFloatType)
  map.mapping = T.EquirectangularReflectionMapping
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  const env = reflected(renderer, map)
  map.dispose()
  for (const m of materials) {
    m.envMap = env.texture
    m.needsUpdate = true
  }
  return env
}

// A floor that mirrors what stands on it, a little blurred along the way you look, as
// polished granite does: lamps become long streaks. The mirrored picture is taken once for
// each picture of the game, small, and only of what is on layer 3.
export function polished({ power = 1, blur = 1, dark = 0.04, floors }) {
  const wide = phone ? 320 : 720, high = phone ? 200 : 450
  const target = new T.WebGLRenderTarget(wide, high, { type: T.HalfFloatType })
  // The same picture with its lamps held back, and only that one is made smaller and smaller.
  // A lamp of forty times white would otherwise fill whole squares of the small pictures.
  const calm = new T.WebGLRenderTarget(wide, high, { type: T.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter })
  const calming = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: { seen: { value: target.texture } }, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'uniform sampler2D seen;varying vec2 at;void main(){vec3 c=max(texture2D(seen,at).rgb,0.);gl_FragColor=vec4(c/(1.+max(c.r,max(c.g,c.b))),1.);}',
  })), flat = new T.Scene(), front = new T.Camera()
  calming.frustumCulled = false
  flat.add(calming)
  const eye = new T.PerspectiveCamera(), into = new T.Matrix4(), plane = new T.Plane(), cut = new T.Vector4(), q = new T.Vector4(), here = new T.Vector3(), up = new T.Vector3(), from = new T.Vector3(), aim = new T.Vector3(), spin = new T.Matrix4()
  const uniforms = { mirrorAt: { value: into }, mirrorMap: { value: calm.texture }, mirrorPower: { value: power }, mirrorBlur: { value: blur }, mirrorDark: { value: dark } }
  let fresh = true, busy = false, lit = false, on = true, y = 0
  eye.layers.set(3)
  // Adds the reflection to a lit material. Its picture may carry the wear of the stone in
  // tilt: a small map with two directions and the gloss of every slab.
  function finish(m, { tilt, amount = 0.012, strong = 1, tint = [1, 1, 1] } = {}) {
    const own = m.onBeforeCompile, key = m.customProgramCacheKey()
    m.onBeforeCompile = (shader, renderer) => {
      own(shader, renderer)
      Object.assign(shader.uniforms, uniforms, { tiltMap: { value: tilt } })
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform mat4 mirrorAt;varying vec4 vMirror;')
        .replace('#include <project_vertex>', `#include <project_vertex>
vec4 placeOf=vec4(transformed,1.);
#ifdef USE_INSTANCING
placeOf=instanceMatrix*placeOf;
#endif
vMirror=mirrorAt*(modelMatrix*placeOf);`)
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D mirrorMap;uniform sampler2D tiltMap;uniform float mirrorPower,mirrorBlur,mirrorDark;varying vec4 vMirror;')
        .replace('#include <opaque_fragment>', `
vec3 slab=texture2D(tiltMap,vMapUv).rgb;
vec2 lookAt=vMirror.xy/vMirror.w;
lookAt+=(slab.rg-.5)*${amount.toFixed(4)};
float slope=saturate(dot(normalize(vViewPosition),normal));
float shineOf=(mirrorDark+(1.-mirrorDark)*pow(1.-slope,4.5)*.8)*(.55+.9*slab.b);
vec3 sum=vec3(0.);float all=0.;
for(int i=-5;i<=5;i++){float f=float(i)*.2,w=exp(-f*f*2.4);
sum+=min(textureLod(mirrorMap,lookAt+vec2((slab.g-.5)*.006*f,f*.05*mirrorBlur),1.2+1.6*abs(f)).rgb,vec3(1.))*w;all+=w;}
sum/=all;sum/=max(1.-max(sum.r,max(sum.g,sum.b)),.03);
outgoingLight+=sum*shineOf*mirrorPower*vec3(${tint.map((q) => (q * strong).toFixed(3))})*step(0.,vMirror.w);
#include <opaque_fragment>`)
    }
    m.customProgramCacheKey = () => key + ' polished' + amount + ' ' + strong + tint
    return m
  }
  const self = {
    finish, target,
    // Once a picture, before it is drawn.
    ready(level = 0, use = true) {
      fresh = true
      y = level
      on = use
    },
    set power(v) { uniforms.mirrorPower.value = v },
    watch(mesh) {
      mesh.onBeforeRender = (renderer, scene, camera) => {
        if (busy || !fresh || !on) return
        fresh = false
        busy = true
        // Lights belong to a picture as well, or people would need a second kind of skin.
        if (!lit) scene.traverse((o) => o.isLight && o.layers.enable(3))
        lit = true
        here.setFromMatrixPosition(camera.matrixWorld)
        const level = y + mesh.matrixWorld.elements[13]
        from.set(here.x, 2 * level - here.y, here.z)
        spin.extractRotation(camera.matrixWorld)
        aim.set(0, 0, -1).applyMatrix4(spin).add(here)
        aim.y = 2 * level - aim.y
        up.set(0, 1, 0).applyMatrix4(spin)
        up.y *= -1
        // Seen from under the floor, right and left change sides; the matrix below knows.
        eye.position.copy(from)
        eye.up.copy(up).negate()
        eye.lookAt(aim)
        eye.far = camera.far
        eye.updateMatrixWorld()
        eye.projectionMatrix.copy(camera.projectionMatrix)
        into.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse)
        // Nothing from below the floor: the near side of the picture lies in the floor.
        plane.set(up.set(0, 1, 0), -level - 0.004).applyMatrix4(eye.matrixWorldInverse)
        cut.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant)
        const { elements: e } = eye.projectionMatrix
        q.set((Math.sign(cut.x) + e[8]) / e[0], (Math.sign(cut.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14])
        cut.multiplyScalar(2 / cut.dot(q))
        e[2] = cut.x
        e[6] = cut.y
        e[10] = cut.z + 1
        e[14] = cut.w
        const before = renderer.getRenderTarget(), shadows = renderer.shadowMap.autoUpdate, hidden = floors().filter((o) => o.visible)
        for (const o of hidden) o.visible = false
        renderer.shadowMap.autoUpdate = false
        renderer.setRenderTarget(target)
        renderer.state.buffers.depth.setMask(true)
        if (!renderer.autoClear) renderer.clear()
        renderer.render(scene, eye)
        renderer.setRenderTarget(calm)
        renderer.render(flat, front)
        renderer.setRenderTarget(before)
        renderer.shadowMap.autoUpdate = shadows
        for (const o of hidden) o.visible = true
        busy = false
      }
      return mesh
    },
    dispose() {
      target.dispose()
      calm.dispose()
      calming.geometry.dispose()
      calming.material.dispose()
    },
  }
  return self
}

// Whoever stands before the mirror, on its other side: the same body, turned over.
export function lookingGlass(parent, z) {
  const seen = new Map(), over = new T.Matrix4().set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 2 * z, 0, 0, 0, 1), group = new T.Group()
  group.name = 'you in the mirror'
  parent.add(group)
  function twin(o) {
    let t
    if (o.isSkinnedMesh) {
      t = new T.SkinnedMesh(o.geometry, o.material)
      t.bindMode = T.DetachedBindMode
      t.bind(o.skeleton, o.bindMatrix)
    } else t = new T.Mesh(o.geometry, o.material)
    t.frustumCulled = false
    t.matrixAutoUpdate = false
    t.userData.shared = true
    group.add(t)
    return t
  }
  return {
    // bodies: groups of the scene that stand near the mirror.
    show(bodies) {
      for (const t of seen.values()) t.visible = false
      for (const body of bodies) body.traverseVisible((o) => {
        if (!o.isMesh) return
        const t = seen.get(o) ?? seen.set(o, twin(o)).get(o)
        t.visible = true
        t.material = o.material
        // Bones already put a body into the numbers of the scene, other things stand in their own.
        t.matrix.multiplyMatrices(over, o.isSkinnedMesh ? o.bindMatrix : o.matrixWorld)
        t.matrixWorldNeedsUpdate = true
      })
    },
    dispose() {
      group.removeFromParent()
      seen.clear()
    },
  }
}

// ------------------------------------------------------------------ marble by code
// Soft noise that goes on over its edges: numbers from 0 to 1, w × h of them.
export function noise(w, h, { seed = 1, cells = [4, 4], octaves = 4, fall = 0.5 } = {}) {
  const out = new Float32Array(w * h), roll = dice(seed)
  let size = 1, sum = 0
  for (let o = 0; o < octaves; o++) {
    const nx = cells[0] << o, ny = cells[1] << o, grid = Float32Array.from({ length: nx * ny }, () => roll())
    for (let j = 0; j < h; j++) {
      const v = (j / h) * ny, y0 = floor(v), fy = v - y0, sy = fy * fy * (3 - 2 * fy), a = (y0 % ny) * nx, b = ((y0 + 1) % ny) * nx
      for (let i = 0; i < w; i++) {
        const u = (i / w) * nx, x0 = floor(u), fx = u - x0, sx = fx * fx * (3 - 2 * fx), c = x0 % nx, d = (x0 + 1) % nx
        out[j * w + i] += size * mix(mix(grid[a + c], grid[a + d], sx), mix(grid[b + c], grid[b + d], sx), sy)
      }
    }
    sum += size
    size *= fall
  }
  for (let i = 0; i < out.length; i++) out[i] /= sum
  return out
}
// A see-through sheet of one colour whose density is a rule of the noise.
export function haze(w, h, colour, dense, options) {
  const field = noise(w, h, options), c = document.createElement('canvas'), g = c.getContext('2d')
  c.width = w
  c.height = h
  const image = g.createImageData(w, h), { data } = image, [r, gr, b] = colour
  for (let i = 0; i < field.length; i++) {
    data[i * 4] = r
    data[i * 4 + 1] = gr
    data[i * 4 + 2] = b
    data[i * 4 + 3] = max(0, min(255, 255 * dense(field[i])))
  }
  g.putImageData(image, 0, 0)
  return c
}
// Slabs of marble in courses. rows: slabs over the height, across: over the width.
// Every slab is cut from another place of the block: its clouds, veins and stains end at
// the joint, as they do on a real wall.
export function marble({ w = 1024, h = 1024, rows = 4, across = 4, bond = 0, base = [200, 196, 184], spread = 10, veins = [120, 112, 100], vein = 0.35, stain = [140, 108, 64], stains = 0.4, cloud = [150, 146, 134], joint = 'rgba(70,64,54,.75)', light = 'rgba(255,253,246,.35)', gap = 2, seed = 3, drips = 0, bright = 0.42 } = {}) {
  const roll = dice(seed), N = 256
  const clouds = haze(N, N, cloud, (v) => 0.75 * soft(0.42, 0.8, v), { seed, cells: [3, 3], octaves: 5 })
  const lines = haze(N, N, veins, (v) => vein * pow(max(0, 1 - abs(v - 0.5) * 14), 2), { seed: seed + 7, cells: [2, 3], octaves: 5, fall: 0.55 })
  const fine = haze(N, N, veins, (v) => 0.5 * vein * soft(0.52, 0.74, v), { seed: seed + 17, cells: [14, 14], octaves: 4, fall: 0.62 }), pale = haze(N, N, [255, 253, 248], (v) => bright * soft(0.5, 0.78, v), { seed: seed + 19, cells: [6, 9], octaves: 5, fall: 0.62 })
  const rust = haze(N, N, stain, (v) => stains * soft(0.55, 0.78, v), { seed: seed + 13, cells: [3, 4], octaves: 4 })
  return painted(w, h, (g, W, H) => {
    const sh = H / rows, sw = W / across
    for (let r = 0; r < rows; r++) for (let i = -1; i < across; i++) {
      const x = (i + (r % 2) * bond) * sw, y = r * sh, tone = (roll() - 0.5) * 2 * spread, warm = (roll() - 0.5) * spread * 0.7
      if (x + sw <= 0) continue
      g.save()
      g.beginPath()
      g.rect(x, y, sw, sh)
      g.clip()
      g.fillStyle = `rgb(${base[0] + tone + warm},${base[1] + tone},${base[2] + tone - warm})`
      g.fillRect(x, y, sw, sh)
      for (const [sheet, share] of [[clouds, 1], [pale, 0.4 + 0.6 * roll()], [fine, 0.5 + 0.5 * roll()], [lines, 1], [rust, roll() < 0.45 ? 1 : 0.25]]) {
        const big = (1.2 + roll() * 0.9) * max(sw, sh) * 1.4
        g.save()
        g.globalAlpha = share
        g.translate(x + sw / 2, y + sh / 2)
        g.rotate(roll() * 2 * PI)
        g.scale(1, 0.55 + roll() * 0.45)
        g.drawImage(sheet, -big, -big, 2 * big, 2 * big)
        g.restore()
      }
      if (drips && roll() < drips) {
        const dx = x + sw * roll(), long = sh * (0.4 + 0.6 * roll()), run = g.createLinearGradient(0, y, 0, y + long)
        run.addColorStop(0, `rgba(${stain},.5)`)
        run.addColorStop(1, `rgba(${stain},0)`)
        g.fillStyle = run
        g.fillRect(dx, y, 5 + 16 * roll(), long)
      }
      g.restore()
      g.fillStyle = joint
      g.fillRect(x, y, sw, gap)
      g.fillRect(x, y, gap, sh)
      g.fillStyle = light
      g.fillRect(x + gap, y + gap, sw - gap, 1.5)
      g.fillRect(x + gap, y + gap, 1.5, sh - gap)
    }
  })
}
// Plaster: nearly one colour, a brush here, an old water stain there. Goes on over its edges.
export function plaster({ size = 512, base = '#f6f6f4', shade = [206, 203, 196], old = [204, 188, 160], stains = 0.3, seed = 31 } = {}) {
  const N = 256, soften = haze(N, N, shade, (v) => 0.55 * soft(0.4, 0.75, v), { seed, cells: [3, 3], octaves: 5 }), water = haze(N, N, old, (v) => stains * soft(0.6, 0.72, v), { seed: seed + 5, cells: [2, 2], octaves: 5, fall: 0.6 })
  return painted(size, size, (g, W, H) => {
    g.fillStyle = base
    g.fillRect(0, 0, W, H)
    g.drawImage(soften, 0, 0, W, H)
    g.drawImage(water, 0, 0, W, H)
  })
}
// A granite floor for metres × metres: lanes of slabs, each slab as long as it happened to
// be cut. u runs along the lanes. → the picture and the small map of how every slab lies
// and shines.
export function granite({ dots = 1024, metres = 4.8, lane = 0.6, lengths = [0.4, 0.6, 0.8], tones, grain = 1, gap = 2, seed = 5, joint = 'rgba(12,10,9,.7)', wear = 0.25, dust = [230, 222, 210], spread = 0.28 }) {
  const roll = dice(seed), lanes = Math.round(metres / lane), slabs = []
  for (let r = 0; r < lanes; r++) {
    const list = []
    let sum = 0
    while (sum < metres) {
      const l = lengths[floor(roll() * lengths.length)]
      list.push(l)
      sum += l
    }
    let x = roll() * lengths[0]
    for (const l of list) {
      const long = (l * metres) / sum, own = { r, l: long / metres, c: tones[floor(roll() * tones.length)], k: 1 - spread / 2 + spread * roll(), a: roll(), b: roll(), s: roll() }
      slabs.push({ ...own, x: x / metres })
      // What hangs over the edge comes in again on the other side.
      if (x + long > metres) slabs.push({ ...own, x: x / metres - 1 })
      x += long
    }
  }
  const film = haze(256, 256, dust, (v) => wear * soft(0.5, 0.85, v), { seed: seed + 3, cells: [4, 4], octaves: 5 })
  const map = painted(dots, dots, (g, W, H) => {
    const h = H / lanes
    for (const { r, x, l, c, k } of slabs) {
      g.fillStyle = `rgb(${c[0] * k},${c[1] * k},${c[2] * k})`
      g.fillRect(x * W, r * h, l * W + 1, h + 1)
    }
    // The grain of the stone, light and dark crystals.
    for (let i = 0; i < 38000 * grain; i++) {
      const v = roll(), s = 0.8 + roll() * 1.3
      g.fillStyle = v < 0.52 ? `rgba(10,8,8,${0.12 + 0.3 * roll()})` : `rgba(226,204,190,${0.04 + 0.13 * roll()})`
      g.fillRect(roll() * W, roll() * H, s, s)
    }
    g.drawImage(film, 0, 0, W, H)
    g.fillStyle = joint
    for (const { r, x, l } of slabs) {
      g.fillRect(x * W, r * h, l * W, gap)
      g.fillRect(x * W, r * h, gap, h)
    }
  })
  const n = 256, data = new Uint8Array(n * n * 4), dull = noise(n, n, { seed: seed + 9, cells: [5, 5], octaves: 4 })
  for (const { r, x, l, a, b, s } of slabs) for (let j = floor((r * n) / lanes); j < floor(((r + 1) * n) / lanes); j++) for (let i = max(0, floor(x * n)); i < min(n, Math.ceil((x + l) * n)); i++) {
    // Pictures are painted from the top, numbers are laid from the bottom.
    const o = ((n - 1 - j) * n + i) * 4
    data[o] = 255 * a
    data[o + 1] = 255 * b
    data[o + 2] = max(0, min(255, 255 * (0.3 + 0.4 * s + 0.9 * (dull[j * n + i] - 0.5))))
    data[o + 3] = 255
  }
  const tilt = new T.DataTexture(data, n, n, T.RGBAFormat)
  tilt.wrapS = tilt.wrapT = T.RepeatWrapping
  tilt.magFilter = T.LinearFilter
  tilt.minFilter = T.LinearMipmapLinearFilter
  tilt.generateMipmaps = true
  tilt.needsUpdate = true
  return { map, tilt, metres }
}

// Whether the bed of a track can be seen over the edge of its platform. eye: the camera in
// the hall, side: 1 for the track at +x, edge: how far out the platform ends.
export function overEdge(eye, side, edge) {
  const x = eye.x * side
  // The highest and furthest thing down there is the third rail, 0.9 below the platform.
  return x > edge - 0.3 || (2.95 * eye.y) / (edge - x) > 0.85
}

// An escalator that stands in a wider tunnel: closes the gap between its outer balustrades
// and the vault. Where that board would rise over the upper floor it lies level with it, and
// the outer side of the balustrade is dressed. ride: what parts.escalator gave back; place:
// what it was given. mouth: { from, to, r }: from … to the tunnel opens to the radius r, and
// at "to" the floor of the upper hall begins.
export function sills(k, stuff, ride, { x, y, z, yaw }, { reach = 3.5, high = 0.86, colour, rim = 0xefece4, panel = 0x4a231b, mouth = { from: ride.run, to: ride.run, r: reach } } = {}) {
  const { run } = ride, level = ride.height(run) - y, h = (u) => ride.height(u) - y, sill = (u) => min(h(u) + high, level - 0.012), side = ride.width / 2
  const wide = (u) => mix(reach, mouth.r, u > mouth.from ? min(1, (u - mouth.from) / max(0.01, mouth.to - mouth.from)) : 0) + 0.02
  // Few steps along the slope, many where it bends into the floor.
  const last = mouth.to, bend = run - 6, us = [...Array.from({ length: phone ? 8 : 18 }, (_, i, n = phone ? 8 : 18) => (bend * i) / n), ...Array.from({ length: 15 }, (_, i) => mix(bend, last, i / 14))]
  // The balustrade ends in a half circle, so its dress does as well.
  const deep = 0.42, half = 0.47, ends = [...Array.from({ length: 10 }, (_, i) => mix(bend + 1, run - deep, i / 9)), ...Array.from({ length: phone ? 4 : 7 }, (_, i, n = phone ? 4 : 7) => run - deep + deep * sin(((i + 1) * PI) / 2 / n))]
  k.into(x, y, z, -yaw)
  for (const s of [-1, 1]) {
    k.add(stuff, skin((q, v) => [s * mix(side - 0.05, wide(q * last), v), sill(q * last), -q * last], 0, 1, { us: us.map((u) => u / last), to: [0, 1, 0.4] }), 0, 0, 0, { colour })
    // The mouth of the tunnel is round, the walls before it are upright: a pale rim between.
    if (ride.radius) k.add(stuff, skin((q, v) => {
      const a = mix(Math.asin((high - ride.axis) / ride.radius), 1.3, q), r = ride.radius - 0.01 + 0.24 * v
      return [s * r * cos(a), ride.axis + r * sin(a), -0.02]
    }, phone ? 6 : 12, 1, { to: [0, 0, 1] }), 0, 0, 0, { colour: rim })
    // At the foot a face from the floor up to the board.
    k.add(stuff, pane([[s * (side - 0.05), 0, -0.04], [s * (reach + 0.02), 0, -0.04], [s * (reach + 0.02), sill(0) + 0.01, -0.04], [s * (side - 0.05), sill(0) + 0.01, -0.04]], { nu: 1, nv: 2, to: [0, 0, 1] }), 0, 0, 0, { colour })
    k.add(stuff, skin((q, v) => {
      const u = q * run, e = run - u, round = e < deep ? Math.sqrt(max(0, 1 - ((deep - e) / deep) ** 2)) : 1, base = h(min(u, run - deep)) + half, top = base + (half - 0.07) * round
      return [s * side, mix(min(top, max(sill(u) - 0.05, base - half * round)), top, v), -u]
    }, 0, 1, { us: ends.map((u) => u / run), to: [s, 0, 0] }), 0, 0, 0, { colour: panel })
  }
  k.out()
}

// Round light around bare lamps, as eyes and cameras see it. spots: [[x, y, z, size], …].
export function halos(spots, { colour = 0xffd9a8, power = 0.5 } = {}) {
  const p = [], c = [], idx = []
  spots.forEach(([x, y, z, s], i) => {
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) (p.push(x, y, z), c.push(a, b, s))
    idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('corner', new T.Float32BufferAttribute(c, 3))
  g.setIndex(idx)
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { colour: { value: new T.Color(colour) }, power: { value: power } },
    vertexShader: `attribute vec3 corner;varying vec2 q;void main(){q=corner.xy;vec4 at=modelViewMatrix*vec4(position,1.);
float far=-at.z;at.z+=min(corner.z*.3,far*.3);at.xy+=q*corner.z*(1.+far*.012);gl_Position=projectionMatrix*at;}`,
    fragmentShader: `uniform vec3 colour;uniform float power;varying vec2 q;void main(){float d=length(q);if(d>1.)discard;
float a=pow(1.-d,3.)*.4+1.5*exp(-d*d*30.);gl_FragColor=vec4(colour*a*power,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  })
  const o = new T.Mesh(g, m)
  o.frustumCulled = false
  o.renderOrder = 4
  o.name = 'halos'
  return o
}
