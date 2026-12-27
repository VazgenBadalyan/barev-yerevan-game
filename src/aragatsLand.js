// The ground of Aragats as pictures: tiles that get finer towards the player,
// stones and grass around the feet, and the country beyond, up to Ararat.
import * as T from 'three'
import { chance, noise, smooth } from './aragatsGround.js'

const { floor, max, min, hypot, PI } = Math
export const haze = new T.Color(0x9fb6cc)

// One small picture of chance for every surface: two heights and the slope of the first.
export function grainTexture() {
  const n = 256, data = new Uint8Array(n * n * 4), h = new Float32Array(n * n), g = new Float32Array(n * n)
  const wrap = (x, z, cells, k) => {
    const i = floor(x), j = floor(z), u = x - i, v = z - j
    const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), right = (i + 1) % cells, below = (j + 1) % cells
    return (chance(i % cells, j % cells, k) * (1 - a) + chance(right, j % cells, k) * a) * (1 - b) +
      (chance(i % cells, below, k) * (1 - a) + chance(right, below, k) * a) * b
  }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      let a = 0, b = 0, w = 0.5
      for (const cells of [8, 16, 32, 64, 128]) {
        a += wrap((i / n) * cells, (j / n) * cells, cells, cells) * w
        b += wrap((i / n) * cells, (j / n) * cells, cells, cells + 1) * w
        w *= 0.58
      }
      h[j * n + i] = a / 1.1
      g[j * n + i] = b / 1.1
    }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = (j * n + i) * 4, at = (x, z) => h[((z + n) % n) * n + ((x + n) % n)]
      data[k] = min(255, h[j * n + i] * 255)
      data[k + 1] = min(255, g[j * n + i] * 255)
      data[k + 2] = 128 + max(-127, min(127, (at(i + 1, j) - at(i - 1, j)) * 520))
      data[k + 3] = 128 + max(-127, min(127, (at(i, j + 1) - at(i, j - 1)) * 520))
    }
  const map = new T.DataTexture(data, n, n)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.anisotropy = 8
  map.needsUpdate = true
  return map
}

function landMaterial(grain) {
  const material = new T.MeshLambertMaterial()
  material.userData.grain = grain
  material.onBeforeCompile = (shader) => {
    shader.uniforms.grain = { value: grain }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 land; attribute vec2 edge;
        varying vec4 vLand; varying vec2 vEdge; varying vec3 vPlace; varying vec3 vUp;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vLand = land; vEdge = edge; vPlace = (modelMatrix * vec4(position, 1.)).xyz; vUp = normal;`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D grain;
        varying vec4 vLand; varying vec2 vEdge; varying vec3 vPlace; varying vec3 vUp;
        vec3 dent;
        // Cliffs take the pattern from the side, so it does not stretch.
        vec2 spun(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
        vec4 grit(float size, float a_) {
          vec3 w = pow(abs(normalize(vUp)), vec3(5.));
          vec4 a = texture2D(grain, spun(vPlace.xz, a_) / size);
          if (w.y > .93 * (w.x + w.y + w.z)) return a;
          w /= w.x + w.y + w.z;
          return a * w.y + texture2D(grain, spun(vPlace.zy, a_) / size) * w.x + texture2D(grain, spun(vPlace.xy, a_) / size) * w.z;
        }`)
      .replace('#include <color_fragment>', `
        float altitude = vPlace.y, steep = 1. - normalize(vUp).y;
        // Each size is turned a different way and the small ones fade out with
        // distance, so no pattern repeats across a whole hillside.
        float away_ = length(vPlace - cameraPosition);
        vec4 wide = grit(173., .4), mid = grit(37., 1.3), broad = grit(9.7, 2.2);
        // Across the crater even those would tile, so two much larger ones take over.
        vec4 vast = grit(907., 2.6) * .5 + grit(311., 1.8) * .5;
        mid = mix(mid, vast, .85 * smoothstep(350., 1300., away_));
        wide = mix(wide, vast, .7 * smoothstep(700., 2000., away_));
        vec4 small = mix(grit(5.3, .7), broad, smoothstep(40., 130., away_));
        small = mix(small, mid, smoothstep(220., 700., away_));
        vec4 tiny = mix(grit(1.13, 2.9), vec4(.5), smoothstep(12., 60., away_));
        float mottle = wide.r * .5 + mid.g * .5;
        // Early summer turf by the lake, thin and yellow higher up.
        vec3 turf = mix(vec3(.128, .142, .048), vec3(.232, .196, .088), smoothstep(.34, .68, mottle));
        turf = mix(turf, vec3(.245, .205, .115), smoothstep(60., 430., altitude));
        turf *= .42 + 1.05 * small.g * (.35 + 1.25 * tiny.r);
        // Volcanic stone: brown grey, with rust and ochre around the crater.
        vec4 crumb = mix(grit(.37, 1.9), vec4(.5), smoothstep(5., 22., away_));
        float scree = smoothstep(.38, .62, small.r * .38 + tiny.r * .34 + crumb.g * .28);
        vec3 stone = mix(vec3(.092, .079, .073), vec3(.315, .278, .245), scree);
        // Dark joints between the pieces.
        stone *= mix(mix(.62, 1., smoothstep(.0, .055, abs(tiny.g - .5)) * smoothstep(0., .07, abs(small.g - .47))), .9, smoothstep(12., 45., away_));
        stone = mix(stone, stone * vec3(1.42, .93, .72), smoothstep(.45, .72, wide.g) * (.35 + .65 * smoothstep(350., 640., altitude)));
        float bands = sin(altitude * .21 + wide.r * 17. + mid.r * 4.);
        stone *= 1. + .16 * bands * smoothstep(.12, .42, steep);
        float bare = smoothstep(.42, .62, vLand.y + (mid.g - .5) * .75 + (small.r - .5) * .55);
        bare = max(bare, smoothstep(.14, .29, steep + (small.g - .5) * .16));
        vec3 ground = mix(turf, stone, bare);
        // The shore: pebbles, darker where waves reach them.
        float shore = smoothstep(-7., -1., vEdge.y + (small.g - .5) * 5.);
        ground = mix(ground, stone * vec3(1.02, .98, .9), shore);
        ground *= 1. - .5 * smoothstep(-.9, .3, vEdge.y);
        // The track: pale dust in two ruts, a crown with some grass between them.
        float away = abs(vLand.z), half_ = mix(1.9, 2.7, vEdge.x);
        float lane = vLand.w * (1. - smoothstep(half_ - .4, half_ + 1., away + (small.r - .5) * 1.9));
        vec3 dust = mix(vec3(.235, .19, .148), vec3(.37, .315, .255), small.g * .6 + tiny.g * .5);
        float worn = 1. - smoothstep(.2, .62, abs(away - .75) + (small.g - .5) * .25);
        dust = mix(mix(dust * .82, ground, .38), dust, worn);
        vec3 asphalt = vec3(.098, .1, .105) * (.72 + .6 * tiny.r) * mix(1., .7, smoothstep(.56, .6, mid.r));
        ground = mix(ground, mix(dust, asphalt, vEdge.x), lane);
        float white = smoothstep(.485, .53, vLand.x + (mid.r - .5) * .16 + (small.r - .5) * .12 + (tiny.g - .5) * .05);
        vec3 snow = vec3(.80, .845, .90) * (.9 + .14 * small.g);
        // Old snow gets dusty towards its edge.
        snow *= mix(vec3(.72, .66, .6), vec3(1.), smoothstep(.5, .66, vLand.x + (mid.r - .5) * .16));
        ground = mix(ground, snow, white);
        diffuseColor.rgb = ground;
        float relief = mix(mix(.7, 1.9, bare), .2, max(white, lane * vEdge.x));
        vec2 push = (small.ba - .5) * relief + (tiny.ba - .5) * relief * .8 + (mid.ba - .5) * relief * .6;
        dent = vec3(-push.x, 0., -push.y);`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        normal = normalize(normal + (viewMatrix * vec4(dent, 0.)).xyz);`)
  }
  return material
}

const cuts = 48, side = cuts + 3, leaf = 128, levels = 5
const indices = (() => {
  // The outermost ring hangs down like a skirt and hides the seams between sizes.
  const list = []
  for (let j = 0; j < side - 1; j++)
    for (let i = 0; i < side - 1; i++) {
      const a = j * side + i
      list.push(a, a + side, a + 1, a + 1, a + side, a + side + 1)
    }
  return new T.BufferAttribute(new Uint16Array(list), 1)
})()

// A phone keeps fewer tiles, and the fine ones closer around the player. Under
// your feet the ground is the same everywhere.
export function tiles(ground, parent, material, phone = false) {
  const reach = phone ? 0.6 : 0.95, kept = phone ? 90 : 420
  const nodes = new Map()
  let shown = new Set(), eye = { x: Infinity, z: Infinity }, queue = [], work = null, clock = 0
  const root = leaf * 2 ** levels
  function* build(node) {
    const { x, z, size } = node, step = size / cuts
    const fine = step < 4 ? 1 : 0
    const w = side + 2, heights = new Float32Array(w * w)
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) heights[j * w + i] = ground.height(x + (i - 2) * step, z + (j - 2) * step, fine)
      if (j % 6 === 5) yield
    }
    const n = side * side, position = new Float32Array(n * 3), normal = new Int16Array(n * 4)
    const land = new Uint16Array(n * 4), edge = new Uint16Array(n * 2), half = T.DataUtils.toHalfFloat
    const lake = ground.lakeBox
    const shore = x + size > lake[0] - 30 && x < lake[1] + 30 && z + size > lake[2] - 30 && z < lake[3] + 30
    let low = Infinity, high = -Infinity
    for (let j = 0; j < side; j++) {
      for (let i = 0; i < side; i++) {
        const k = j * side + i, rim = !i || !j || i === side - 1 || j === side - 1
        const a = max(1, min(side - 2, i)), b = max(1, min(side - 2, j))
        const px = x + (a - 1) * step, pz = z + (b - 1) * step, c = (b + 1) * w + a + 1, y = heights[c]
        position[k * 3] = px - x
        position[k * 3 + 1] = y - (rim ? step * 1.6 : 0)
        position[k * 3 + 2] = pz - z
        const dx = (heights[c + 1] - heights[c - 1]) / (2 * step), dz = (heights[c + w] - heights[c - w]) / (2 * step)
        const l = hypot(dx, 1, dz)
        normal[k * 4] = (-dx / l) * 32767
        normal[k * 4 + 1] = 32767 / l
        normal[k * 4 + 2] = (-dz / l) * 32767
        const way = step < 12 ? ground.wayAt(px, pz) : null
        // Side and closeness travel separately: the side may jump between two
        // bends of the track, but there the closeness is zero.
        land[k * 4] = half(ground.snow(px, pz, way))
        land[k * 4 + 1] = half(ground.stony(px, pz, y))
        land[k * 4 + 2] = half(way ? max(-12, min(12, way.d * way.side)) : 12)
        land[k * 4 + 3] = half(way ? 1 - smooth(4, 8, way.d) : 0)
        edge[k * 2] = half(way?.way.paved ? 1 : 0)
        edge[k * 2 + 1] = half(shore ? max(-30, ground.offshore(px, pz)) : -30)
        low = min(low, y)
        high = max(high, y)
      }
      if (j % 6 === 5) yield
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(position, 3))
    g.setAttribute('normal', new T.BufferAttribute(normal, 4, true))
    g.setAttribute('land', new T.Float16BufferAttribute(land, 4))
    g.setAttribute('edge', new T.Float16BufferAttribute(edge, 2))
    // The graphics card has its own copy, so ours can go. When the browser takes the
    // graphics away, both are lost: again() below makes the land anew.
    for (const q of Object.values(g.attributes)) q.onUpload(() => (q.array = null))
    g.setIndex(indices)
    g.boundingSphere = new T.Sphere(new T.Vector3(size / 2, (low + high) / 2, size / 2), hypot(size * 0.71, (high - low) / 2 + step * 2))
    const mesh = new T.Mesh(g, material)
    mesh.position.set(x, 0, z)
    mesh.receiveShadow = size <= leaf * 2
    mesh.visible = false
    parent.add(mesh)
    node.mesh = mesh
  }
  function get(level, i, j) {
    const id = level + '/' + i + '/' + j
    if (!nodes.has(id)) {
      const size = leaf * 2 ** level
      nodes.set(id, { id, level, i, j, size, x: i * size, z: j * size, mesh: null, used: 0 })
    }
    const node = nodes.get(id)
    node.used = clock
    return node
  }
  const distance = (q) => hypot(max(q.x - eye.x, 0, eye.x - q.x - q.size), max(q.z - eye.z, 0, eye.z - q.z - q.size))
  function want(q, list) {
    if (!q.mesh) list.push(q)
    if (q.level && distance(q) < q.size * reach) for (const c of kids(q)) want(c, list)
  }
  const kids = (q) => [0, 1, 2, 3].map((k) => get(q.level - 1, q.i * 2 + (k & 1), q.j * 2 + (k >> 1)))
  function pick(q, next) {
    if (q.level && distance(q) < q.size * reach) {
      const c = kids(q)
      if (c.every((k) => k.mesh)) return c.forEach((k) => pick(k, next))
    }
    if (q.mesh) next.add(q)
  }
  const roots = []
  for (let i = floor(ground.middle.x0 / root) + 1; (i + 1) * root <= ground.middle.x1 + 200; i++)
    for (let j = floor(ground.middle.z0 / root); (j + 1) * root <= ground.middle.z1 + 200; j++) roots.push([i, j])
  function choose() {
    clock++
    const list = [], next = new Set(), tops = roots.map(([i, j]) => get(levels, i, j))
    for (const q of tops) want(q, list)
    // Big tiles first, then whatever is closest.
    queue = list.sort((a, b) => b.level - a.level || distance(a) - distance(b))
    for (const q of tops) pick(q, next)
    for (const q of shown) if (!next.has(q)) q.mesh.visible = false
    for (const q of next) q.mesh.visible = true
    shown = next
    if (nodes.size > kept)
      for (const [id, q] of nodes)
        if (clock - q.used > (phone ? 2 : 12) && !shown.has(q) && q.level < levels) {
          q.mesh?.geometry.dispose()
          q.mesh?.removeFromParent()
          nodes.delete(id)
        }
  }
  return {
    get left() {
      return queue.length + (work ? 1 : 0)
    },
    get count() {
      return shown.size
    },
    update(p, budget = 3) {
      if (hypot(p.x - eye.x, p.z - eye.z) > 12) {
        eye = { x: p.x, z: p.z }
        choose()
      }
      if (!work && !queue.length) return
      const end = performance.now() + budget
      let built = false
      while (performance.now() < end) {
        if (!work) {
          const q = queue.shift()
          if (!q) break
          if (q.mesh) continue
          work = build(q)
        }
        if (work.next().done) {
          work = null
          built = true
        }
      }
      if (built) choose()
    },
    // The next update starts from nothing.
    again() {
      for (const { mesh } of nodes.values()) {
        mesh?.geometry.dispose()
        mesh?.removeFromParent()
      }
      nodes.clear()
      shown = new Set()
      queue = []
      work = null
      eye = { x: Infinity, z: Infinity }
    },
  }
}

function stoneShape(k, flat) {
  const g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position, v = new T.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const r = 1 + noise(v.x * 1.3 + k * 9, v.y * 1.3 + v.z * 1.7, k) * 0.34 + noise(v.x * 3.1 + v.y * 2, v.z * 3.1 + k, k + 5) * 0.12
    v.multiplyScalar(r)
    // Broken faces instead of a potato.
    for (const [x, y, z, d] of [[0.8, 0.5, 0.33, 0.74], [-0.6, 0.62, 0.5, 0.78], [0.1, 0.72, -0.69, 0.71], [-0.7, 0.1, -0.7, 0.8]]) {
      const over = v.x * x + v.y * y + v.z * z - d
      if (over > 0) v.addScaledVector(new T.Vector3(x, y, z), -over * 0.93)
    }
    p.setXYZ(i, v.x, v.y * flat, v.z)
  }
  g.computeVertexNormals()
  return g
}

// How high a stone of one metre is at every place, seen from above. Tyres roll over this.
const span = 1.35, rows = 41, step = (span * 2) / (rows - 1)
function relief(g) {
  const high = new Float32Array(rows * rows).fill(-0.4), p = g.attributes.position
  for (let i = 0; i < p.count; i += 3) {
    const [a, b, c] = [i, i + 1, i + 2].map((k) => [p.getX(k), p.getY(k), p.getZ(k)])
    const area = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2])
    if (Math.abs(area) < 1e-9) continue
    const from = (k) => Math.max(0, Math.ceil((Math.min(a[k], b[k], c[k]) + span) / step)), to = (k) => Math.min(rows - 1, floor((Math.max(a[k], b[k], c[k]) + span) / step))
    for (let v = from(2); v <= to(2); v++)
      for (let u = from(0); u <= to(0); u++) {
        const x = u * step - span, z = v * step - span
        const f = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / area, h = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / area
        if (f < -1e-6 || h < -1e-6 || f + h > 1 + 1e-6) continue
        high[v * rows + u] = Math.max(high[v * rows + u], a[1] + f * (b[1] - a[1]) + h * (c[1] - a[1]))
      }
  }
  return high
}
function reliefAt(high, x, z) {
  const u = (x + span) / step, v = (z + span) / step, i = floor(u), j = floor(v)
  if (i < 0 || j < 0 || i >= rows - 1 || j >= rows - 1) return -0.4
  const k = j * rows + i, f = u - i, h = v - j
  return (high[k] * (1 - f) + high[k + 1] * f) * (1 - h) + (high[k + rows] * (1 - f) + high[k + rows + 1] * f) * h
}

// Stones and grass come in squares of 16 m and are remembered while they are near.
export function litter(ground, parent, phone, taken = () => false) {
  const size = 16, cells = new Map()
  const stoneLook = new T.MeshLambertMaterial({ flatShading: true })
  const shapes = [stoneShape(1, 0.8), stoneShape(4, 0.62), stoneShape(8, 0.42)]
  const reliefs = shapes.map(relief), tops = reliefs.map((high) => high.reduce((a, b) => Math.max(a, b)))
  const limit = phone ? 500 : 1700
  const stones = shapes.map((g) => {
    const m = new T.InstancedMesh(g, stoneLook, limit)
    m.castShadow = m.receiveShadow = true
    m.frustumCulled = false
    m.count = 0
    parent.add(m)
    return m
  })
  const blades = []
  for (let i = 0; i < 9; i++) {
    const a = chance(i, 1) * PI * 2, r = 0.02 + chance(i, 2) * 0.13, h = 0.1 + chance(i, 3) * 0.16, w = 0.012
    const x = Math.cos(a) * r, z = Math.sin(a) * r, lean = 0.4 + chance(i, 4) * 0.6
    blades.push(x - w * Math.sin(a), 0, z + w * Math.cos(a), x + w * Math.sin(a), 0, z - w * Math.cos(a), x + Math.cos(a) * h * lean, h, z + Math.sin(a) * h * lean)
  }
  const tuft = new T.BufferGeometry()
  tuft.setAttribute('position', new T.Float32BufferAttribute(blades, 3))
  tuft.setAttribute('normal', new T.Float32BufferAttribute(blades.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3))
  const grassMax = phone ? 700 : 3200
  // Both sides of a blade are lit like the ground it grows from.
  const blade = new T.MeshLambertMaterial({ side: T.DoubleSide })
  blade.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;')
  }
  const grass = new T.InstancedMesh(tuft, blade, grassMax)
  grass.receiveShadow = true
  grass.frustumCulled = false
  parent.add(grass)
  function cell(u, v) {
    const key = u * 8192 + v
    let c = cells.get(key)
    if (c) return c
    c = { stones: [], grass: null, u, v }
    cells.set(key, c)
    for (let k = 0; k < 44; k++) {
      const x = (u + chance(u, v, k * 7)) * size, z = (v + chance(u, v, k * 7 + 1)) * size
      // A few boulders, and many pieces the size of a fist.
      const r = k < 14 ? 0.1 + chance(u, v, k * 7 + 2) ** 7 * 1.5 + chance(u, v, k * 7 + 3) * 0.14 : 0.035 + chance(u, v, k * 7 + 2) ** 2 * 0.09
      const y = ground.height(x, z), rough = ground.stony(x, z, y)
      if (chance(u, v, k * 7 + 4) > rough * 1.25) continue
      const way = ground.wayAt(x, z)
      if (way && way.d < way.way.half + r + 0.5) continue
      if (hypot(x, z) < 27 || hypot(x - ground.top.x, z - ground.top.z) < 5) continue
      if (taken(x, z, r + 0.3)) continue
      const wet = ground.offshore(x, z)
      if (wet > 3 || ground.snow(x, z, way) > 0.55) continue
      c.stones.push({ x, y: y - r * 0.22, z, r, turn: chance(u, v, k * 7 + 5) * PI * 2, kind: floor(chance(u, v, k * 7 + 6) * 3), tint: chance(u, v, k + 400) })
    }
    return c
  }
  function lawn(c) {
    c.grass = []
    for (let k = 0; k < (phone ? 34 : 90); k++) {
      const x = (c.u + chance(c.u, c.v, k + 300)) * size, z = (c.v + chance(c.u, c.v, k + 500)) * size
      const y = ground.height(x, z)
      if (y > 420 || y < 0.35 || chance(c.u, c.v, k + 700) < ground.stony(x, z, y) * 1.15) continue
      const way = ground.wayAt(x, z)
      if ((way && way.d < way.way.half + 0.3) || ground.snow(x, z, way) > 0.44 || hypot(x, z) < 25 || taken(x, z, 0.2)) continue
      c.grass.push([x, y - 0.02, z, 0.7 + chance(c.u, c.v, k + 900) * 1.1, chance(c.u, c.v, k + 1100)])
    }
    return c.grass
  }
  const at = new T.Object3D(), tint = new T.Color()
  let last = { x: Infinity, z: Infinity }
  // Stones wide enough to stop a wheel or a knee.
  function solid(x, z, r, visit) {
    const u = floor(x / size), v = floor(z / size)
    for (let i = u - 1; i <= u + 1; i++)
      for (let j = v - 1; j <= v + 1; j++)
        for (const s of cell(i, j).stones) if (s.r > 0.5) {
          const dx = x - s.x, dz = z - s.z, gap = s.r * 0.86 + r, d = hypot(dx, dz)
          if (d < gap) visit(dx / (d || 1), dz / (d || 1), gap - d, s)
        }
  }
  // Stones that a tyre can feel around one place.
  function near(x, z, reach, list = []) {
    const u = floor(x / size), v = floor(z / size)
    list.length = 0
    for (let i = u - 1; i <= u + 1; i++)
      for (let j = v - 1; j <= v + 1; j++)
        for (const s of cell(i, j).stones) if (s.r > 0.16 && hypot(x - s.x, z - s.z) < reach + s.r * span) list.push(s)
    return list
  }
  // The height of a stone's own surface, turned and tilted the way it is drawn.
  function rise(s, x, z) {
    const X = (x - s.x) / s.r, Z = (z - s.z) / s.r
    if (X * X + Z * Z > span * span) return -Infinity
    const tip = s.tint * 0.5 - 0.25, a = Math.cos(tip), b = Math.sin(tip), c = Math.cos(s.turn), d = Math.sin(s.turn)
    let y = 0, w = Z
    for (let n = 0; n < 3; n++) {
      w = (Z - y * b) / a
      y = reliefAt(reliefs[s.kind], X * c - w * d, X * d + w * c)
    }
    return s.y + (y * a - w * b) * s.r
  }
  return {
    solid, near, rise,
    top: (s) => s.y + tops[s.kind] * s.r,
    update(p) {
      if (hypot(p.x - last.x, p.z - last.z) < 7) return
      last = { x: p.x, z: p.z }
      const range = phone ? 60 : 120, u = floor(p.x / size), v = floor(p.z / size), n = Math.ceil(range / size)
      const used = [0, 0, 0]
      let tufts = 0
      const near = []
      for (let i = u - n; i <= u + n; i++) for (let j = v - n; j <= v + n; j++) near.push([hypot(i - u, j - v), i, j])
      near.sort((a, b) => a[0] - b[0])
      for (const [far, i, j] of near) {
        const c = cell(i, j)
        for (const s of c.stones) {
          const d = hypot(s.x - p.x, s.z - p.z)
          if (d > range || (d > 14 && s.r * 210 < d) || used[s.kind] >= limit) continue
          at.position.set(s.x, s.y, s.z)
          at.rotation.set(s.tint * 0.5 - 0.25, s.turn, 0)
          at.scale.setScalar(s.r)
          at.updateMatrix()
          const m = stones[s.kind], k = used[s.kind]++
          m.setMatrixAt(k, at.matrix)
          const l = 0.55 + s.tint * 0.6
          m.setColorAt(k, tint.setRGB(0.21 * l, 0.182 * l * (0.94 + s.tint * 0.1), 0.163 * l))
        }
        if (far > (phone ? 1.6 : 3)) continue
        for (const [x, y, z, h, shade] of c.grass ?? lawn(c)) {
          if (tufts >= grassMax) break
          at.position.set(x, y, z)
          at.rotation.set(0, shade * 40, 0)
          at.scale.setScalar(h)
          at.updateMatrix()
          grass.setMatrixAt(tufts, at.matrix)
          grass.setColorAt(tufts++, tint.setRGB(0.16 + shade * 0.12, 0.19 + shade * 0.045, 0.055 + shade * 0.02))
        }
      }
      for (const [k, m] of [...stones.entries()]) {
        m.count = used[k]
        m.instanceMatrix.needsUpdate = true
        if (m.instanceColor) m.instanceColor.needsUpdate = true
      }
      grass.count = tufts
      grass.instanceMatrix.needsUpdate = true
      if (grass.instanceColor) grass.instanceColor.needsUpdate = true
      if (cells.size > 1600) for (const [key, c] of cells) if (hypot(c.u - u, c.v - v) > n + 4) cells.delete(key)
    },
  }
}

// Sky first, then the far country, then everything near with a fresh depth. That
// way Ararat, 85 km off, needs no share of the depth the shoes and tyres use.
export function horizon(ground, scene, grain, sunward) {
  const share = { sunward: { value: sunward }, haze: { value: new T.Color(haze) }, grain: { value: grain }, time: { value: 0 }, storm: { value: 0 }, flash: { value: 0 } }
  const sky = new T.Mesh(
    new T.SphereGeometry(1, 48, 24),
    new T.ShaderMaterial({
      side: T.BackSide, depthTest: false, depthWrite: false, uniforms: share,
      vertexShader: `varying vec3 way;
        void main(){ way=position; vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=vec4(q.xy,q.w*.9999,q.w); }`,
      fragmentShader: `uniform vec3 sunward,haze; uniform sampler2D grain; uniform float time,storm,flash; varying vec3 way;
        void main(){
          vec3 d=normalize(way); float up=max(d.y,0.), s=max(dot(d,sunward),0.);
          vec3 c=mix(haze*1.22,vec3(.15,.33,.66),pow(smoothstep(0.,.62,up),.62));
          c=mix(c,haze*.92,smoothstep(0.,-.12,d.y));
          c+=vec3(1.,.86,.62)*(pow(s,9.)*.13+pow(s,240.)*.5+smoothstep(.99955,.9998,s)*12.);
          // Fair weather clouds on a flat layer above the peaks.
          vec2 q=d.xz/(up+.09)*.115+time*vec2(.00042,.00018);
          float f=texture2D(grain,q).r*.62+texture2D(grain,q*2.7+.3).g*.27+texture2D(grain,q*7.1).r*.11;
          float body=smoothstep(.535,.68,f)*smoothstep(.015,.13,up);
          float lit=texture2D(grain,q+sunward.xz*.013).r;
          c=mix(c,mix(vec3(.63,.69,.77),vec3(1.12,1.1,1.06),smoothstep(.72,.42,lit)),body*.86);
          // A thundercloud: one low, dark ceiling that rolls, paler over the horizon.
          if(storm>0.){
            float roll=texture2D(grain,q*.62+time*vec2(.0013,.0006)).r*.6+texture2D(grain,q*1.9+.4+time*.0009).g*.4;
            vec3 dark=mix(vec3(.075,.088,.11),vec3(.33,.36,.4),smoothstep(.3,.78,roll));
            dark=mix(haze*1.15,dark,smoothstep(.0,.2,up));
            c=mix(c,dark,smoothstep(0.,1.,storm))+flash*vec3(.5,.56,.72)*(.35+roll);
          }
          gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  )
  sky.renderOrder = -30
  const { w, h, x0, z0, cell, at } = ground.far, middle = ground.middle
  const position = [], normal = [], index = []
  // The earth is round: 85 km away its surface is half a kilometre lower.
  const y = (i, j) => at(i, j) - ((x0 + i * cell) ** 2 + (z0 + j * cell) ** 2) / 14.6e6
  const hidden = (i, j) => {
    const x = x0 + i * cell, z = z0 + j * cell
    return x > middle.x0 + 400 && x + cell < middle.x1 - 400 && z > middle.z0 + 400 && z + cell < middle.z1 - 400
  }
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      position.push(x0 + i * cell, y(i, j), z0 + j * cell)
      const dx = (at(i + 1, j) - at(i - 1, j)) / (2 * cell), dz = (at(i, j + 1) - at(i, j - 1)) / (2 * cell), l = hypot(dx, 1, dz)
      normal.push(-dx / l, 1 / l, -dz / l)
      if (i < w - 1 && j < h - 1 && !hidden(i, j)) {
        const a = j * w + i
        index.push(a, a + w, a + 1, a + 1, a + w, a + w + 1)
      }
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setIndex(index)
  const country = new T.Mesh(
    g,
    new T.ShaderMaterial({
      uniforms: share,
      vertexShader: `varying vec3 n,place; varying float far;
        void main(){ n=normal; place=position; vec4 v=viewMatrix*vec4(position,1.); far=length(v.xyz);
          gl_Position=projectionMatrix*v; gl_Position.z=gl_Position.w-900.; }`,
      fragmentShader: `uniform vec3 sunward,haze; uniform sampler2D grain; uniform float storm,flash; varying vec3 n,place; varying float far;
        void main(){
          vec4 a=texture2D(grain,place.xz/21000.), b=texture2D(grain,place.xz/4300.);
          float high=place.y+dot(place.xz,place.xz)/14.6e6+3190.;
          vec3 c=mix(vec3(.21,.2,.115),vec3(.3,.26,.17),a.g*.6+b.r*.5);
          c=mix(c,vec3(.27,.24,.2),smoothstep(2000.,3200.,high));
          float slope=1.-normalize(n).y;
          c=mix(c,vec3(.86,.9,.96),smoothstep(-160.,240.,high-3950.+(b.r-.5)*900.-slope*900.));
          c*=.5+1.25*max(dot(normalize(n+vec3(b.b-.5,0.,b.a-.5)*.5),sunward),0.);
          c*=1.-.62*storm+flash;
          // Dusty air lies low, over the plain. Peaks stand clear of it.
          float air=1.-exp(-far*(1.+7.*storm)/mix(30000.,118000.,smoothstep(1300.,4300.,high)));
          gl_FragColor=vec4(mix(c,haze,min(air,.9)),1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  )
  country.renderOrder = -20
  const fresh = new T.Mesh(new T.PlaneGeometry(1e-6, 1e-6), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false }))
  fresh.renderOrder = -10
  fresh.onAfterRender = (renderer) => {
    // Depth is only cleared while it may be written.
    renderer.state.buffers.depth.setMask(true)
    renderer.clearDepth()
  }
  for (const m of [sky, country, fresh]) {
    m.frustumCulled = false
    scene.add(m)
  }
  return Object.assign((t) => (share.time.value = t), { share })
}

export { landMaterial }
