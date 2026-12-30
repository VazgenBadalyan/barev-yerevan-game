// Small tools that Shengavit and Charbakh share: bent surfaces, walls with holes, and what
// a hall looks like from its middle for everything in it that shines.
import * as T from 'three'
import { reflected } from './reflections.js'
import { dice } from './outingKit.js'

const { hypot, max, ceil, round } = Math

// A surface of nu × nv fields. at(u, v) with u and v from 0 to 1 gives
// [x, y, z, normal x, normal y, normal z, picture u, picture v]. Its corners are put in
// order by their normals, so nobody has to think about which side is the front.
export function sheet(nu, nv, at) {
  const p = [], n = [], uv = [], idx = []
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const q = at(i / nu, j / nv)
      p.push(q[0], q[1], q[2])
      n.push(q[3], q[4], q[5])
      uv.push(q[6], q[7])
      if (i && j) {
        const b = j * (nu + 1) + i, a = b - 1, d = b - nu - 1, c = d - 1
        idx.push(a, b, d, a, d, c)
      }
    }
  return faced(shape(p, n, uv, idx))
}
export function shape(p, n, uv, idx) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  return g
}
// Every triangle looks where its corners say.
function faced(g) {
  const { position, normal } = g.attributes, i = g.index.array, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3()
  for (let k = 0; k < i.length; k += 3) {
    a.fromBufferAttribute(position, i[k])
    b.fromBufferAttribute(position, i[k + 1]).sub(a)
    c.fromBufferAttribute(position, i[k + 2]).sub(a)
    n.fromBufferAttribute(normal, i[k])
    if (b.cross(c).dot(n) < 0) [i[k + 1], i[k + 2]] = [i[k + 2], i[k + 1]]
  }
  return g
}

// A flat drawing [[x, y], …] with holes as a surface that looks to +z, cut into pieces no
// longer than "most", so that light can change across it.
export function plate(outline, holes = [], most = 1.2) {
  const s = new T.Shape(outline.map((q) => new T.Vector2(...q)))
  for (const h of holes) s.holes.push(new T.Path(h.map((q) => new T.Vector2(...q))))
  const flat = new T.ShapeGeometry(s, 1), { position } = flat.attributes, pts = Array.from({ length: position.count }, (_, i) => [position.getX(i), position.getY(i)])
  let list = []
  for (let i = 0; i < flat.index.count; i += 3) list.push([0, 1, 2].map((k) => flat.index.getX(i + k)))
  const middle = new Map(), half = (a, b) => {
    const key = a < b ? a + '|' + b : b + '|' + a
    if (!middle.has(key)) middle.set(key, pts.push([(pts[a][0] + pts[b][0]) / 2, (pts[a][1] + pts[b][1]) / 2]) - 1)
    return middle.get(key)
  }
  const long = (a, b) => hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1])
  // The same edge is cut in both of its triangles, so no gaps open.
  for (let round = 0; round < 7; round++) {
    const next = []
    let cut = false
    for (const [a, b, c] of list) {
      const m = [[a, b], [b, c], [c, a]].map(([i, j]) => (long(i, j) > most ? half(i, j) : null)), n = m.filter((q) => q !== null).length
      if (n) cut = true
      if (n === 3) next.push([a, m[0], m[2]], [m[0], b, m[1]], [m[2], m[1], c], [m[0], m[1], m[2]])
      else if (!n) next.push([a, b, c])
      else if (n === 1) {
        const [i, j, k, x] = m[0] !== null ? [a, b, c, m[0]] : m[1] !== null ? [b, c, a, m[1]] : [c, a, b, m[2]]
        next.push([i, x, k], [x, j, k])
      } else {
        // i–j stays whole, j–k and k–i are cut.
        const [i, j, k, x, y] = m[0] === null ? [a, b, c, m[1], m[2]] : m[1] === null ? [b, c, a, m[2], m[0]] : [c, a, b, m[0], m[1]]
        next.push([i, j, x], [i, x, y], [y, x, k])
      }
    }
    list = next
    if (!cut) break
  }
  flat.dispose()
  return faced(shape(pts.flatMap((q) => [...q, 0]), pts.flatMap(() => [0, 0, 1]), pts.flat(), list.flat()))
}

// What the hall looks like from one point, for polished stone and metal. Only for the
// materials of this hall ("before": those that were there earlier). Returns what to free.
// One small shader paints everything for it: colour and baked light, no pictures. With the
// real materials the browser would have to prepare each of them twice, a third of a second.
let plain
export function gleam({ stage, paint, group, before, at: [x, y, z], size, sky = 0x000000 }) {
  const room = new T.Scene(), hold = new T.Group(), { parent } = group
  room.background = new T.Color(sky)
  hold.matrixAutoUpdate = false
  hold.matrix.copy(group.matrix).invert()
  room.add(hold)
  plain ??= new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader: 'attribute vec3 color,glow;varying vec3 vC;void main(){float lamp=step(1.2,glow.g);vC=color*glow*mix(.6,1.,lamp);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}',
  })
  room.overrideMaterial = plain
  hold.add(group)
  room.updateMatrixWorld(true)
  const target = new T.WebGLCubeRenderTarget(size, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter })
  const eye = new T.CubeCamera(0.1, 200, target)
  eye.position.set(x, y, z)
  room.add(eye)
  eye.updateMatrixWorld()
  eye.update(stage.renderer, room)
  const env = reflected(stage.renderer, target.texture)
  target.dispose()
  group.removeFromParent()
  parent?.add(group)
  for (const m of paint.all) if (!before.has(m)) {
    m.envMap = env.texture
    m.needsUpdate = true
  }
  return () => env.dispose()
}

// Changes the light of one finished mesh, corner by corner: change(x, y, z) is a factor.
export function shaded(group, material, change) {
  for (const o of group.children) {
    if (o.material !== material) continue
    const { position, glow } = o.geometry.attributes
    for (let i = 0; i < position.count; i++) {
      const k = change(position.getX(i), position.getY(i), position.getZ(i))
      glow.setXYZ(i, glow.getX(i) * k, glow.getY(i) * k, glow.getZ(i) * k)
    }
  }
}
// Soft, slow change from place to place, 0 to 1.
export function drift(seed = 1) {
  const roll = dice(seed), grid = Array.from({ length: 4096 }, roll), soft = (t) => t * t * (3 - 2 * t)
  const get = (i, j) => grid[((i & 63) << 6) | (j & 63)]
  return (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), u = soft(x - i), v = soft(y - j)
    return (get(i, j) * (1 - u) + get(i + 1, j) * u) * (1 - v) + (get(i, j + 1) * (1 - u) + get(i + 1, j + 1) * u) * v
  }
}

// Speckled stone, the ground of most painted floors here.
export function speckle(g, W, H, count, tones, roll, most = 2.4) {
  for (let i = 0; i < count; i++) {
    g.fillStyle = tones[(roll() * tones.length) | 0]
    const s = 0.5 + roll() * most
    g.fillRect(roll() * W, roll() * H, s, max(0.6, s * (0.5 + roll() * 0.6)))
  }
}
// Fine grain over a finished picture. rough: how many shades up or down.
export function grain(g, rough, roll) {
  const { width, height } = g.canvas, d = g.getImageData(0, 0, width, height), a = d.data
  for (let i = 0; i < a.length; i += 4) {
    const v = (roll() - 0.5) * 2 * rough
    a[i] += v
    a[i + 1] += v
    a[i + 2] += v
  }
  g.putImageData(d, 0, 0)
}
export const rows = (long, each) => max(1, ceil(long / each))

// Polished stone that mirrors its hall without a second picture: the hall is written down
// as a formula. see: GLSL `vec3 seen(vec3 p, vec3 r, float soft)`: what a ray r from the
// point p of the hall meets, soft: how blurred the stone is. slabs: [across, along] in
// metres; every slab lies a little askew and is polished a little differently.
// face: what it mirrors when you look straight at it, uniforms: numbers for the formula.
export function polished(m, { see, uniforms = {}, slabs = [0.3, 0.6], tilt = 0.012, soft = 0.07, face = 0.032, most = 0.7, name }) {
  const before = m.onBeforeCompile, f = (v) => Number(v).toFixed(4)
  m.onBeforeCompile = (shader) => {
    before(shader)
    for (const [k, v] of Object.entries(uniforms)) shader.uniforms[k] = { value: v }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAt;varying vec3 vFace;varying vec3 vEye;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt=position;vFace=normal;vEye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vAt;varying vec3 vFace;varying vec3 vEye;
float dots(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
${see}`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
{
  vec3 n=normalize(vFace),v=normalize(vAt-vEye);
  vec2 id=vec2(floor(vAt.x/${f(slabs[0])}),0.);id.y=floor(vAt.z/${f(slabs[1])}+mod(id.x,2.)*.5);
  float d0=dots(id),d1=dots(id+7.7);
  n=normalize(n+vec3(d0-.5,0.,d1-.5)*${f(tilt)});
  if(dot(n,v)<0.){
    float c=-dot(n,v),shines=${f(face)}+${f(most - face)}*pow(1.-c,4.);
    totalEmissiveRadiance+=seen(vAt,reflect(v,n),${f(soft)}*(.75+.6*d1))*shines*(.72+.5*d0)*bright;
  }
}
material.specularColor=vec3(0.);`)
  }
  m.envMapIntensity = 0
  m.customProgramCacheKey = () => 'west-' + name
  return m
}

// ---------------------------------------------------------------- daylight
// The light of the open sky, corner by corner. From every corner a handful of looks go out
// into the half room before it: they meet the sky, the sunny or shady ground, or a block
// that throws back a little of its colour. Shade under a roof, the dark at the foot of a
// wall and the brightness beside a window come out of it by themselves.
// blocks: [x0, y0, z0, x1, y1, z1, [r, g, b] what it throws back]. sun: { way: [x, y, z],
// colour }, sky, ground: [r, g, b], level(x, z): how high the ground lies.
export async function daylight(group, { blocks, sun, sky, ground, level, looks = 30, pause }) {
  const [sx, sy, sz] = sun.way, ways = Array.from({ length: looks }, (_, i) => {
    const y = 1 - (2 * i + 1) / looks, r = Math.sqrt(1 - y * y), a = i * 2.399963
    return [r * Math.cos(a), y, r * Math.sin(a)]
  })
  // The nearest block on the way, and how far it is.
  let met = 0
  const meet = (x, y, z, dx, dy, dz, any = false) => {
    let near = null
    met = 1e9
    const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9)
    for (const b of blocks) {
      let a = (b[0] - x) * ix, c = (b[3] - x) * ix, lo = a < c ? a : c, hi = a < c ? c : a
      a = (b[1] - y) * iy
      c = (b[4] - y) * iy
      if (a > c) [a, c] = [c, a]
      if (a > lo) lo = a
      if (c < hi) hi = c
      a = (b[2] - z) * iz
      c = (b[5] - z) * iz
      if (a > c) [a, c] = [c, a]
      if (a > lo) lo = a
      if (c < hi) hi = c
      // Whoever stands inside of a block does not see it.
      if (lo > 0.01 && lo < hi && lo < met) {
        near = b
        met = lo
        if (any) return near
      }
    }
    return near
  }
  let since = performance.now()
  // Large surfaces are looked at closely; for pipes, letters and frames a rough answer will do.
  const half = ways.filter((_, i) => i % 2 === 0)
  for (const { geometry, material } of group.children) {
    // Leaves let light through, so all of a crown is asked as if it looked up a little.
    const loose = material.alphaTest > 0, close = !!material.map && !loose, fine = close ? 16 : loose ? 1.6 : 2.4, turns = close ? 6 : 1.6, list = close ? ways : half
    const { position, normal, glow } = geometry.attributes, p = position.array, n = normal.array, g = glow.array, known = new Map()
    for (let i = 0; i < p.length; i += 3) {
      if (i % 900 === 0 && performance.now() - since > 24) {
        await pause()
        since = performance.now()
      }
      let nx = n[i], ny = n[i + 1], nz = n[i + 2]
      if (loose) {
        ny += 0.7
        const l = hypot(nx, ny, nz) || 1
        nx /= l
        ny /= l
        nz /= l
      }
      const x = p[i] + nx * 0.05, y = p[i + 1] + ny * 0.05, z = p[i + 2] + nz * 0.05
      const place = ((round(x * fine) + 2048) * 4096 + round(z * fine) + 2048) * 1024 + round(y * fine) + 100, key = place * 2200 + (round(nx * turns) + 6) * 169 + (round(ny * turns) + 6) * 13 + round(nz * turns) + 6
      let light = known.get(key)
      if (!light) {
        let r = 0, q = 0, b = 0, all = 0
        for (const [dx, dy, dz] of list) {
          const face = dx * nx + dy * ny + dz * nz
          if (face <= 0.02) continue
          all += face
          let back = meet(x, y, z, dx, dy, dz)?.[6]
          if (!back && dy < 0) {
            // Down to the ground: does the sun reach it there?
            const t = (y - level(x + dx * 3, z + dz * 3)) / -dy
            back = sun.colour && t > 0 && !meet(x + dx * t, y + dy * t + 0.05, z + dz * t, sx, sy, sz, true) ? ground : ground.shade
          }
          back ??= sky
          r += back[0] * face
          q += back[1] * face
          b += back[2] * face
        }
        all ||= 1
        light = [r / all, q / all, b / all]
        const turned = nx * sx + ny * sy + nz * sz, face = loose ? 0.3 + 0.6 * max(0, turned) : turned
        if (sun.colour && face > 0 && !meet(x, y, z, sx, sy, sz, true)) for (let k = 0; k < 3; k++) light[k] += sun.colour[k] * face
        known.set(key, light)
      }
      g[i] += light[0]
      g[i + 1] += light[1]
      g[i + 2] += light[2]
    }
    glow.needsUpdate = true
  }
}
// A flat field from a: b lies along it, d above it. It looks to b × d. fine: metres between
// two corners, size: metres of one picture (or [along, up]).
export function flat(a, b, d, { fine = 1.2, size = 1, from = [0, 0] } = {}) {
  const u = b.map((v, i) => v - a[i]), w = d.map((v, i) => v - a[i]), lu = hypot(...u), lw = hypot(...w), [su, sw] = [size].flat().length > 1 ? size : [size, size]
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]].map((v) => v / (lu * lw))
  return sheet(rows(lu, fine), rows(lw, fine), (i, j) => [...a.map((v, k) => v + u[k] * i + w[k] * j), ...n, (from[0] + lu * i) / su, (from[1] + lw * j) / sw])
}
