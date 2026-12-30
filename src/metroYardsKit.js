// One material for everything beside the open line, and a writer that puts any number of
// walls, roofs, rails and leaves into one shape. A stretch of 80 metres is one drawing.
// The sun stands still, so each stretch keeps one picture of its shadows, made once.
import * as T from 'three'
import { layer, layers, metres, names, paintedStack } from './metroYardsPaint.js'

const { abs, cos, hypot, max, min, round, sin } = Math

// What a corner is made of: its layer in the stack, and how it takes light.
// lamp shines by night, signal always.
export const stuff = { wall: 0, glass: 1, leaf: 2, steel: 3, lamp: 4, signal: 5 }

export const skyGLSL = /* glsl */ `
  uniform vec3 sun, sunColour, zenith, horizon, sunHaze; uniform float night;
  vec3 skyAt(vec3 way) {
    float up = max(way.y, 0.), near = max(dot(way, sun), 0.);
    vec3 c = mix(horizon, zenith, 1. - exp(-up * 3.4));
    c = mix(c, sunHaze, pow(near, 5.) * .55 * exp(-up * 2.2) * (1. - night));
    return c;
  }
  // Far things turn into the colour of the air in front of the sky.
  vec3 airy(vec3 c, vec3 way, float d) {
    float f = 1. - exp(-pow(d / 2100., 1.15));
    return mix(c, skyAt(normalize(vec3(way.x, max(way.y, .012), way.z))) * .96, f);
  }`
export const skyLight = () => ({
  sun: { value: new T.Vector3(0.51, 0.62, 0.6).normalize() },
  sunColour: { value: new T.Color() }, zenith: { value: new T.Color() }, horizon: { value: new T.Color() }, sunHaze: { value: new T.Color() },
  skyFill: { value: new T.Color() }, groundFill: { value: new T.Color() }, night: { value: 0 }, winter: { value: 0 },
})

const packed = /* glsl */ `
  vec2 pack2(float d) { float k = clamp(d, 0., 1.) * 255.; return vec2(floor(k) / 255., fract(k)); }`

export function yardMaterial(light, { phone, slots }) {
  const stack = paintedStack(phone), shade = phone ? 512 : 1024
  const shades = new T.WebGLArrayRenderTarget(shade, shade, slots, { format: T.RGFormat, type: T.UnsignedByteType, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: true, generateMipmaps: false })
  const uniforms = { ...light, paint: { value: stack.map }, shades: { value: shades.texture }, shadeFrom: { value: new T.Matrix4() }, slot: { value: -1 },
    // 1 while you ride: then the train stands at the zero of the scene, along its z.
    riding: { value: 0 }, halfTrain: { value: 28.8 } }
  const material = new T.ShaderMaterial({
    uniforms, side: T.DoubleSide, alphaToCoverage: !phone,
    vertexShader: /* glsl */ `
      attribute vec4 tint, kind; uniform mat4 shadeFrom; uniform vec3 sun;
      varying vec3 vN, vWay, vShade, vBy; varying vec2 vUv; varying vec4 vTint; flat varying vec4 vKind; varying float vHigh;
      void main() {
        vec4 at = modelMatrix * vec4(position, 1.);
        vBy = at.xyz;
        // The world is turned round you, but light and sky stay where they are in the city.
        vWay = transpose(mat3(modelMatrix)) * (at.xyz - cameraPosition);
        vN = normal; vUv = uv; vKind = kind; vTint = vec4(pow(tint.rgb, vec3(2.2)), tint.a); vHigh = position.y;
        // A little towards the sun, or a wall would shade itself in stripes.
        float lit = dot(normal, sun);
        vShade = (shadeFrom * vec4(position + normal * sign(lit) * mix(.34, .12, abs(lit)), 1.)).xyz;
        gl_Position = projectionMatrix * viewMatrix * at;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2DArray paint, shades; uniform float slot, winter, riding, halfTrain; uniform vec3 skyFill, groundFill;
      varying vec3 vN, vWay, vShade, vBy; varying vec2 vUv; varying vec4 vTint; flat varying vec4 vKind; varying float vHigh;
      ${skyGLSL}
      float roll(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float cloudy(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(roll(i), roll(i + vec2(1, 0)), f.x), mix(roll(i + vec2(0, 1)), roll(i + vec2(1)), f.x), f.y); }
      float open(ivec2 at, float d) { vec2 v = texelFetch(shades, ivec3(clamp(at, ivec2(0), ivec2(${shade - 1})), int(slot)), 0).rg; return step(d, (v.x * 255. + v.y) / 255.); }
      float soft(vec2 by) {
        vec2 t = vShade.xy * ${shade}. - .5 + by, f = fract(t); ivec2 i = ivec2(floor(t)); float d = vShade.z - .0011;
        return mix(mix(open(i, d), open(i + ivec2(1, 0), d), f.x), mix(open(i + ivec2(0, 1), d), open(i + ivec2(1), d), f.x), f.y);
      }
      // Three looks beside each other, or the edge of a shadow would have teeth.
      float sunny() {
        if (slot < 0. || vShade.x < .002 || vShade.x > .998 || vShade.y < .002 || vShade.y > .998) return 1.;
        return ${phone ? 'soft(vec2(0.))' : '(soft(vec2(.85, .3)) + soft(vec2(-.7, .6)) + soft(vec2(-.15, -.9))) / 3.'};
      }
      void main() {
        vec4 p = texture(paint, vec3(vUv, vKind.x));
        int sort = int(vKind.w + .5); float alpha = 1., far = length(vWay); vec3 way = vWay / far, n = normalize(vN);
        if (dot(n, way) > 0.) n = -n;
        if (sort == 2) {
          // Small pictures of leaves get thinner. What is left is made fuller again.
          vec2 dx = dFdx(vUv) * 512., dy = dFdy(vUv) * 512.; float lod = max(0., .5 * log2(max(dot(dx, dx), dot(dy, dy))));
          alpha = p.a * (1. + lod * .2);
          alpha = clamp((alpha - .5) / max(fwidth(alpha), .0001) + .5, 0., 1.);
          // Bare twigs stay a thin haze.
          if (int(vKind.x) == ${layer('twigs')} || int(vKind.x) == ${layer('bareTree')}) alpha = ${phone ? 'step(.3, p.a)' : 'clamp(p.a * (1.05 + lod * .06), 0., 1.)'};
          if (alpha < .06) discard;
        }
        vec3 base = p.rgb * vTint.rgb; float ao = vTint.a;
        // Rain and dust are not the same twice, though the picture is.
        if (sort != 2) base *= .84 + .2 * cloudy(vUv * vec2(.37, .61) + vKind.z * 3.7) + .12 * cloudy(vUv * vec2(1.7, .9) + vKind.z);
        // Open ground is never of one colour: here grass, there bare earth and ash.
        if (int(vKind.x) == ${layer('earth')}) {
          float wild = cloudy(vUv * .19 + 7.) * .55 + cloudy(vUv * .61) * .3 + cloudy(vUv * 1.9) * .15, ash = cloudy(vUv * .13 + 40.) * .6 + cloudy(vUv * .7 + 9.) * .4;
          base = mix(base, base * mix(vec3(.77, .79, .68), vec3(.95, .84, .70), winter), smoothstep(.46, .68, wild));
          base = mix(base, vec3(dot(base, vec3(.33))) * vec3(.80, .77, .74), smoothstep(.52, .74, ash) * .8);
        }
        // Snow lies on what looks up, thin where the wind takes it.
        float patchy = cloudy(vUv * 3.1) * .5 + cloudy(vUv * 9.7) * .3 + cloudy(vUv * 31.) * .2;
        float snow = winter * smoothstep(.45, .8, n.y) * smoothstep(1. - vKind.y / 255. - .08, 1.12 - vKind.y / 255., patchy + .1) * step(.5, vKind.y);
        base = mix(base, vec3(.60, .63, .69), snow);
        float s = sunny(), facing = max(dot(n, sun), 0.);
        // What looks away from the sun has no other shadow on it.
        s *= smoothstep(.0, .12, dot(n, sun));
        if (sort == 2) s = mix(int(vKind.x) == ${layer('grass')} ? .1 : .3, 1., sunny());
        // Leaves let light through from behind.
        if (sort == 2) { n = normalize(vN); facing = .30 + .55 * max(dot(n, sun) * .65 + .35, 0.); }
        vec3 light = sunColour * facing * s + mix(groundFill, skyFill, n.y * .5 + .5) * ao * (.72 + .28 * s);
        // By night the windows of your own train throw a band of light on walls and ground.
        if (riding * night > .01) {
          float off = max(abs(vBy.x) - 1.4, .25), high = 1.6 - vBy.y;
          vec3 to = normalize(vec3(-sign(vBy.x) * off, high, 0.)), level = normalize(cross(dFdx(vBy), dFdy(vBy)));
          light += vec3(1., .86, .64) * riding * night * .85 * (.25 + .75 * abs(dot(level, to))) / (1. + (off * off + high * high) * .22) * smoothstep(halfTrain + 2.2, halfTrain - 1.8, abs(vBy.z)) * smoothstep(-2.2, -.9, 3.4 - vBy.y);
        }
        vec3 c = base * light;
        if (sort == 1 && p.a > .02) {
          // Glass: the sky in it by day. By night somebody is at home behind every third window.
          vec3 back = reflect(way, n); float edge = .10 + .75 * pow(1. - abs(dot(way, n)), 4.);
          vec3 g = c * .55 + skyAt(vec3(back.x, abs(back.y) + .06, back.z)) * edge * (.4 + .6 * ao);
          vec2 cell = floor(vUv * (int(vKind.x) == ${layer('flats')} ? 4. : 1.) + .001); float who = roll(cell + vKind.z * 1.7);
          // No pane of a factory is like the next: some are blind, some are of tin. At home there are curtains.
          bool works = int(vKind.x) == ${layer('works')};
          vec2 one = works ? floor(vec2((fract(vUv.x) - .09) * 10.97, (fract(vUv.y) - .305) * 8.68)) + floor(vUv) * vec2(9., 4.) : cell;
          float own = roll(one + vKind.z * 1.7 + 5.), near = 1. - smoothstep(.12, .45, max(fwidth(vUv.x), fwidth(vUv.y)) * (works ? 9. : 2.));
          if (works) g = mix(g, light * vec3(.2, .2, .19) * (.6 + 5. * own), step(own, .09) * near) * mix(1., .7 + .6 * own, near);
          else if (int(vKind.x) != ${layer('glass')}) g += light * vec3(.13, .125, .11) * step(.5, own) * near;
          g += night * step(.62, who) * mix(vec3(1.1, .62, .26), vec3(.8, .86, .9), step(.93, who)) * (.35 + .4 * roll(cell.yx + 3.));
          c = mix(c, g, p.a);
        } else if (sort == 3) {
          vec3 back = reflect(way, n);
          c = c * .5 + skyAt(vec3(back.x, abs(back.y), back.z)) * vTint.rgb * .55 * (.3 + .7 * s);
        } else if (sort == 4) c = base * mix(.75, 4.5, night);
        else if (sort == 5) c = base * 3.2;
        gl_FragColor = vec4(airy(c, way, far), alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  // How far from the sun everything is, for the shadows.
  const depth = new T.ShaderMaterial({
    uniforms: { paint: uniforms.paint }, side: T.DoubleSide, toneMapped: false,
    vertexShader: 'attribute vec4 kind; varying vec2 vUv; flat varying vec4 vKind; void main() { vUv = uv; vKind = kind; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2DArray paint; varying vec2 vUv; flat varying vec4 vKind; ${packed}
      void main() { if (vKind.w > 1.5 && vKind.w < 2.5 && texture(paint, vec3(vUv, vKind.x)).a < .45) discard; gl_FragColor = vec4(pack2(gl_FragCoord.z), 0., 1.); }`,
  })
  const scene = new T.Scene(), eye = new T.OrthographicCamera(), clear = new T.Color(), half = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
  scene.overrideMaterial = depth
  scene.matrixAutoUpdate = false
  // One picture of the shadows for the place round "box" (city numbers). shapes: what throws them.
  function shadow(renderer, slot, box, shapes) {
    const c = box.getCenter(new T.Vector3()), r = box.getSize(new T.Vector3()).length() / 2
    eye.position.copy(c).addScaledVector(light.sun.value, r + 60)
    eye.up.set(0, 1, 0)
    eye.lookAt(c)
    eye.updateMatrixWorld()
    // As narrow as the box allows, seen from the sun.
    const inside = new T.Box3(), v = new T.Vector3()
    for (let i = 0; i < 8; i++) inside.expandByPoint(v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(eye.matrixWorldInverse))
    Object.assign(eye, { left: inside.min.x, right: inside.max.x, bottom: inside.min.y, top: inside.max.y, near: 1, far: -inside.min.z + 1 })
    eye.updateProjectionMatrix()
    const before = renderer.getRenderTarget(), face = renderer.getActiveCubeFace(), mip = renderer.getActiveMipmapLevel(), alpha = renderer.getClearAlpha(), auto = renderer.autoClear, moving = renderer.shadowMap.autoUpdate
    renderer.getClearColor(clear)
    for (const q of shapes) {
      const m = new T.Mesh(q.geometry)
      m.position.copy(q.position)
      m.updateMatrixWorld()
      m.frustumCulled = false
      scene.add(m)
    }
    renderer.shadowMap.autoUpdate = false
    renderer.autoClear = true
    renderer.setClearColor(0xffffff, 1)
    renderer.setRenderTarget(shades, slot)
    renderer.clear()
    renderer.render(scene, eye)
    renderer.setRenderTarget(before, face, mip)
    renderer.setClearColor(clear, alpha)
    renderer.autoClear = auto
    renderer.shadowMap.autoUpdate = moving
    scene.clear()
    return new T.Matrix4().multiplyMatrices(half, eye.projectionMatrix).multiply(eye.matrixWorldInverse)
  }
  // Gets the programs of the graphics chip ready while nobody waits for them. target: what
  // the game draws into, for each kind of target needs a program of its own.
  function warm(renderer, target, camera, thing) {
    const before = renderer.getRenderTarget(), one = new T.Mesh(new T.BufferGeometry(), depth), all = new T.Group()
    renderer.setRenderTarget(target)
    renderer.compile(thing, camera)
    renderer.setRenderTarget(shades, 0)
    all.add(one)
    renderer.compile(all, eye)
    renderer.setRenderTarget(before)
  }
  return {
    material, uniforms, stack, shadow, warm,
    // A drawing of its own: where its shadows are is told right before it is drawn.
    mesh(geometry, origin) {
      const m = new T.Mesh(geometry, material)
      m.position.copy(origin)
      m.updateMatrix()
      m.matrixAutoUpdate = false
      m.userData = { slot: -1, from: new T.Matrix4(), shared: true }
      m.onBeforeRender = () => {
        uniforms.slot.value = m.userData.slot
        uniforms.shadeFrom.value.copy(m.userData.from)
        material.uniformsNeedUpdate = true
      }
      return m
    },
    dispose() {
      stack.map.dispose()
      shades.dispose()
      material.dispose()
      depth.dispose()
    },
  }
}

// ------------------------------------------------------------------ the writer
// Numbers go into long lists that are used again for the next shape.
let room = 0, P, N, U, C, K, I
function more() {
  room = room ? room * 2 : 32768
  const wider = (old, type, n) => { const next = new type(room * n); if (old) next.set(old); return next }
  P = wider(P, Float32Array, 3), N = wider(N, Int8Array, 4), U = wider(U, Float32Array, 2), C = wider(C, Uint8Array, 4), K = wider(K, Uint8Array, 4), I = wider(I, Uint32Array, 4)
}
const rgb = new Map()
const split = (c) => rgb.get(c) ?? rgb.set(c, [(c >> 16) & 255, (c >> 8) & 255, c & 255]).get(c)
// Darker or lighter, and a little warmer or colder.
export const toned = (c, k, warm = 0) => {
  const [r, g, b] = split(c), f = (v) => max(0, min(255, round(v)))
  return (f(r * k * (1 + warm)) << 16) | (f(g * k) << 8) | f(b * k * (1 - warm))
}
export const mixed = (a, b, t) => {
  const p = split(a), q = split(b)
  return (round(p[0] + (q[0] - p[0]) * t) << 16) | (round(p[1] + (q[1] - p[1]) * t) << 8) | round(p[2] + (q[2] - p[2]) * t)
}
const id = Object.fromEntries(names.map((name) => [name, layer(name)]))
const sorts = Object.fromEntries(Object.keys(id).map((name) => [name, ['works', 'flats', 'homes', 'shed', 'glass', 'coach', 'oldCoach'].includes(name) ? stuff.glass : ['leaves', 'twigs', 'grass', 'tree', 'bareTree', 'mesh', 'lattice'].includes(name) ? stuff.leaf : stuff.wall]))

// origin: city numbers of the middle. Everything is written in city numbers too.
export function writer(ox, oy, oz) {
  if (!room) more()
  let n = 0, m = 0
  const corner = (x, y, z, nx, ny, nz, u, v, c, ao, l, snow, seed, sort) => {
    if (n + 1 > room) more()
    const a = n * 3, b = n * 4
    P[a] = x - ox, P[a + 1] = y - oy, P[a + 2] = z - oz
    N[b] = nx * 127, N[b + 1] = ny * 127, N[b + 2] = nz * 127
    U[n * 2] = u, U[n * 2 + 1] = v
    C[b] = c[0], C[b + 1] = c[1], C[b + 2] = c[2], C[b + 3] = ao * 255
    K[b] = l, K[b + 1] = snow, K[b + 2] = seed, K[b + 3] = sort
    return n++
  }
  const face = (a, b, c) => {
    if (m + 3 > I.length) more()
    I[m++] = a, I[m++] = b, I[m++] = c
  }
  const self = {
    get count() { return m / 3 },
    // Four corners, against the clock seen from the front: [x, y, z] each. uv in metres of
    // the picture: from u0, v0 (first corner) to u1 along the first side and v1 up.
    quad(name, a, b, c, d, { u0 = 0, v0 = 0, u1, v1, colour = 0xffffff, ao = 1, low = ao, snow = 0, seed = 0, sort = sorts[name], normal, whole = false } = {}) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
      const l = hypot(nx, ny, nz) || 1
      normal ? ([nx, ny, nz] = normal) : ((nx /= l), (ny /= l), (nz /= l))
      const [w, h] = whole ? [1, 1] : metres[id[name]], k = split(colour), at = id[name]
      const ua = u0 / w, ub = (u1 ?? (whole ? 1 : u0 + hypot(ux, uy, uz))) / w, va = v0 / h, vb = (v1 ?? (whole ? 1 : v0 + hypot(vx, vy, vz))) / h
      const p = corner(...a, nx, ny, nz, ua, va, k, low, at, snow, seed, sort), q = corner(...b, nx, ny, nz, ub, va, k, low, at, snow, seed, sort)
      const r = corner(...c, nx, ny, nz, ub, vb, k, ao, at, snow, seed, sort), s = corner(...d, nx, ny, nz, ua, vb, k, ao, at, snow, seed, sort)
      face(p, q, r), face(p, r, s)
      return self
    },
    tri(name, a, b, c, { colour = 0xffffff, ao = 1, snow = 0, seed = 0, sort = sorts[name] } = {}) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = hypot(nx, ny, nz) || 1, k = split(colour), [w, h] = metres[id[name]], flat = abs(ny / l) > 0.7
      const run = hypot(ux, uz) || 1, put = (p) => (flat ? [p[0] / w, p[2] / h] : [((p[0] - a[0]) * ux + (p[2] - a[2]) * uz) / run / w, (p[1] - a[1]) / h])
      face(...[a, b, c].map((p) => corner(...p, nx / l, ny / l, nz / l, ...put(p), k, ao, id[name], snow, seed, sort)))
      return self
    },
    // Flat ground or a roof from any outline (x, z pairs), already cut into triangles.
    flat(name, points, faces, y, { colour = 0xffffff, ao = 1, snow = 0, seed = 0, sort = sorts[name], turn = 0 } = {}) {
      const k = split(colour), [w, h] = metres[id[name]], base = n, c = cos(turn), s = sin(turn)
      for (const [x, z] of points) corner(x, y, z, 0, 1, 0, (x * c + z * s) / w, (z * c - x * s) / h, k, ao, id[name], snow, seed, sort)
      for (const [a, b, d] of faces) face(base + a, base + b, base + d)
      return self
    },
    // A strip of ground through rows of points: rows[i][j] = [x, y, z], with one colour and
    // one shade for each column.
    sheet(name, rows, { colours, ao = [], snow = 0, seed = 0, smooth = true, across = 0, sort = sorts[name] } = {}) {
      const w = rows[0].length, [mu, mv] = metres[id[name]], base = n
      for (let i = 0; i < rows.length; i++) for (let j = 0; j < w; j++) {
        const p = rows[i][j], a = rows[max(0, i - 1)][j], b = rows[min(rows.length - 1, i + 1)][j], c = rows[i][max(0, j - 1)], d = rows[i][min(w - 1, j + 1)]
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2]
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
        const l = (hypot(nx, ny, nz) || 1) * (ny < 0 ? -1 : 1), k = split(typeof colours === 'function' ? colours(i, j) : colours?.[j] ?? 0xffffff)
        corner(...p, nx / l, ny / l, nz / l, p[0] / mu, p[2] / mv, k, typeof ao === 'function' ? ao(i, j) : ao[j] ?? 1, id[name], typeof snow === 'function' ? snow(i, j) : snow, seed, sort)
      }
      for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < w; j++) {
        const a = base + i * w + j
        face(a, a + w, a + 1), face(a + 1, a + w, a + w + 1)
      }
      return self
    },
    // A box that stands on y, turned by yaw. sides: a layer for the walls, top for the lid.
    box(name, x, y, z, w, h, d, { yaw = 0, top = name, colour = 0xffffff, lid = colour, ao = 1, low = ao, snow = 0, seed = 0, sort, u0 = 0, v0 = 0, under = false, tip = 0 } = {}) {
      const c = cos(yaw), s = sin(yaw), at = (u, v, k) => [x + u * c - k * s, y + v, z + u * s + k * c], [a, b, e] = [w / 2, h, d / 2]
      const o = { colour, ao, low, seed, u0, v0, ...(sort === undefined ? {} : { sort }) }
      self.quad(name, at(-a, 0, e), at(a, 0, e), at(a, b, e), at(-a, b, e), o)
      self.quad(name, at(a, 0, -e), at(-a, 0, -e), at(-a, b, -e), at(a, b, -e), o)
      self.quad(name, at(a, 0, e), at(a, 0, -e), at(a, b, -e), at(a, b, e), o)
      self.quad(name, at(-a, 0, -e), at(-a, 0, e), at(-a, b, e), at(-a, b, -e), o)
      const t = { colour: lid, ao, snow, seed, ...(sort === undefined ? {} : { sort }) }
      self.quad(top, at(-a, b, e), at(a, b, e), at(a, b, -e), at(-a, b, -e), t)
      if (under) self.quad(top, at(-a, 0, -e), at(a, 0, -e), at(a, 0, e), at(-a, 0, e), { ...t, ao: ao * 0.5, snow: 0 })
      return self
    },
    // A pole or a pipe between two points.
    rod(name, a, b, r, { r1 = r, sides = 5, colour = 0xffffff, ao = 1, low = ao, seed = 0, sort = sorts[name], cap = false, snow = 0 } = {}) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = hypot(dx, dy, dz) || 1, t = [dx / l, dy / l, dz / l]
      const e = abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]
      let u = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]]
      const ul = hypot(...u)
      u = u.map((q) => q / ul)
      const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]], k = split(colour), [mu, mv] = metres[id[name]], base = n
      for (let i = 0; i <= sides; i++) {
        const q = (i / sides) * 6.28319, c = cos(q), s = sin(q), nx = u[0] * c + v[0] * s, ny = u[1] * c + v[1] * s, nz = u[2] * c + v[2] * s, w = (i / sides) * 6.283 * r
        corner(a[0] + nx * r, a[1] + ny * r, a[2] + nz * r, nx, ny, nz, w / mu, 0, k, low, id[name], snow, seed, sort)
        corner(b[0] + nx * r1, b[1] + ny * r1, b[2] + nz * r1, nx, ny, nz, w / mu, l / mv, k, ao, id[name], snow, seed, sort)
      }
      for (let i = 0; i < sides; i++) face(base + i * 2, base + i * 2 + 2, base + i * 2 + 1), face(base + i * 2 + 1, base + i * 2 + 2, base + i * 2 + 3)
      if (cap) for (let i = 1; i + 1 < sides; i++) face(base + 1, base + i * 2 + 1, base + i * 2 + 3)
      return self
    },
    // An outline [[across, up], …] pulled along rows of frames { x, y, z, cos, sin } (cos and
    // sin of the way across). Rails, contact rails, pipes, car bodies.
    pull(name, outline, frames, { colour = 0xffffff, colours, ao = 1, closed = false, seed = 0, sort = sorts[name], sorts: each, snow = 0, along = 0, uv, layers: names } = {}) {
      const pts = closed ? [...outline, outline[0]] : outline
      for (let j = 0; j + 1 < pts.length; j++) {
        const [ax, ay] = pts[j], [bx, by] = pts[j + 1], l = hypot(bx - ax, by - ay) || 1, nx = (by - ay) / l, ny = -(bx - ax) / l
        const nm = names?.[j] ?? name, [mu, mv] = uv ? [1, 1] : metres[id[nm]], k = split(colours?.[j] ?? colour), base = n, q = each?.[j] ?? (names ? sorts[nm] : sort)
        let run = along
        for (let i = 0; i < frames.length; i++) {
          const f = frames[i], g = frames[i - 1]
          if (g) run += hypot(f.x - g.x, f.y - g.y, f.z - g.z)
          const u = uv ? i / (frames.length - 1) : run / mu, [v0, v1] = uv ? [uv[j], uv[j + 1]] : [0, l / mv]
          corner(f.x + ax * f.cos, f.y + ay, f.z + ax * f.sin, nx * f.cos, ny, nx * f.sin, u, v0, k, ao, id[nm], snow, seed, q)
          corner(f.x + bx * f.cos, f.y + by, f.z + bx * f.sin, nx * f.cos, ny, nx * f.sin, u, v1, k, ao, id[nm], snow, seed, q)
        }
        for (let i = 0; i + 1 < frames.length; i++) {
          const a = base + i * 2
          face(a, a + 1, a + 2), face(a + 1, a + 3, a + 2)
        }
      }
      return self
    },
    // A flat picture of a plant: its foot, how wide and high, and the way it faces.
    // from: the middle of the crown, so that light goes round the whole tree.
    card(name, x, y, z, w, h, yaw, { colour = 0xffffff, ao = 1, low = ao, lean = 0, roll = 0, seed = 0, from } = {}) {
      const c = cos(yaw), s = sin(yaw), cr = cos(roll), sr = sin(roll), at = (u, v) => { const a = u * cr - v * sr, b = u * sr + v * cr; return [x + a * c - lean * b * s, y + b * hypot(1, 0), z + a * s + lean * b * c] }
      const p = [at(-w / 2, 0), at(w / 2, 0), at(w / 2, h), at(-w / 2, h)], first = n
      self.quad(name, ...p, { whole: true, colour, ao, low, normal: [-s * 0.5, 0.75, c * 0.5], seed })
      if (from) for (let i = 0; i < 4; i++) {
        const a = p[i][0] - from[0], b = p[i][1] - from[1], e = p[i][2] - from[2], l = hypot(a, b, e) || 1, k = (first + i) * 4
        N[k] = (a / l) * 127, N[k + 1] = (b / l) * 127, N[k + 2] = (e / l) * 127
      }
      return self
    },
    done() {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.BufferAttribute(P.slice(0, n * 3), 3))
      g.setAttribute('normal', new T.BufferAttribute(N.slice(0, n * 4), 4, true))
      g.setAttribute('uv', new T.BufferAttribute(U.slice(0, n * 2), 2))
      g.setAttribute('tint', new T.BufferAttribute(C.slice(0, n * 4), 4, true))
      g.setAttribute('kind', new T.BufferAttribute(K.slice(0, n * 4), 4))
      g.setIndex(new T.BufferAttribute(n > 65535 ? I.slice(0, m) : Uint16Array.from(I.subarray(0, m)), 1))
      g.computeBoundingSphere()
      g.computeBoundingBox()
      return g
    },
  }
  return self
}
// The long lists go when nobody writes any more.
export const letGo = () => ((room = 0), (P = N = U = C = K = I = null))
