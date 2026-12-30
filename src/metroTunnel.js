// The round tunnels of the metro: rings of cast concrete, cables on iron arms, lamps and
// numbers that rush by, signals, niches, wet stains. A piece of twelve metres is drawn again
// and again and bent along the real line, so a whole tunnel is one drawing.
//
// The train is fast: at 19 metres a second everything moves 32 centimetres from one picture
// to the next. Joints and lamps are therefore smeared along the way as in a film, or they
// would flicker.
import * as T from 'three'
import { railAt, sideAt } from './metroCourse.js'

const { PI, abs, asin, cos, floor, hypot, max, min, sin, sqrt } = Math
export const radius = 2.55, axis = 1.65, cell = 12
const rows = 40, bedY = -0.27
const kinds = { wall: 0, plain: 1, rail: 2, lamp: 3, plate: 4, signal: 5, cover: 6, floor: 7 }

// One piece of twelve metres: across, up, along.
export function piece(phone) {
  const P = [], N = [], A = [], C = [], I = []
  // a: kind, every, turn, half length along (what is smeared), and its middle along.
  let kind = 0, every = 1, turn = 0, colour = [0.3, 0.3, 0.3], half = 0, mid = 0
  const put = (p, n) => (P.push(...p), N.push(...n), A.push(kind, every, turn, half), C.push(...colour, mid), P.length / 3 - 1)
  const quad = (a, b, c, d, n, m = n) => { const [i, j, k, l] = [put(a, n), put(b, m), put(c, m), put(d, n)]; I.push(i, j, k, i, k, l) }
  const rgb = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b] }
  const look = (k, c, { each = 1, at = 0 } = {}) => ((kind = kinds[k]), (colour = rgb(c)), (every = each), (turn = at))
  const box = (x, y, z, w, h, d, smear = true) => {
    half = smear ? d / 2 : 0
    mid = z
    const [a, b, e, f, g, i] = [x - w / 2, x + w / 2, y - h / 2, y + h / 2, z - d / 2, z + d / 2]
    quad([a, e, i], [b, e, i], [b, f, i], [a, f, i], [0, 0, 1]), quad([b, e, g], [a, e, g], [a, f, g], [b, f, g], [0, 0, -1])
    quad([b, e, i], [b, e, g], [b, f, g], [b, f, i], [1, 0, 0]), quad([a, e, g], [a, e, i], [a, f, i], [a, f, g], [-1, 0, 0])
    quad([a, f, i], [b, f, i], [b, f, g], [a, f, g], [0, 1, 0]), quad([a, e, g], [b, e, g], [b, e, i], [a, e, i], [0, -1, 0])
    half = 0
  }
  const strip = (outline, z0, z1, n = 3) => {
    for (let i = 0; i + 1 < outline.length; i++) {
      const [a, b] = [outline[i], outline[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]), nn = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0]
      for (let k = 0; k < n; k++) { const u = z0 + ((z1 - z0) * k) / n, v = z0 + ((z1 - z0) * (k + 1)) / n; quad([...a, u], [...b, u], [...b, v], [...a, v], nn) }
    }
  }
  // The round wall, down to the floor.
  look('wall', 0xffffff)
  const low = asin((axis - bedY) / radius), n = phone ? 20 : 30, t0 = -low, t1 = PI + low
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
    const [a, b] = [i, i + 1].map((q) => t0 + ((t1 - t0) * q) / n), at = (t, z) => [cos(t) * radius, axis + sin(t) * radius, z], m = (t) => [-cos(t), -sin(t), 0]
    quad(at(a, k * 4), at(b, k * 4), at(b, k * 4 + 4), at(a, k * 4 + 4), m(a), m(b))
  }
  // The floor with its drain, sleepers of concrete set into it, rails.
  const wide = sqrt(radius ** 2 - (axis - bedY) ** 2)
  look('floor', 0x6d675e)
  strip([[wide, bedY], [0.42, bedY + 0.03], [0.36, bedY - 0.16], [-0.36, bedY - 0.16], [-0.42, bedY + 0.03], [-wide, bedY]], 0, cell)
  look('plain', 0x7d776c)
  for (let z = 0.3; z < cell; z += 0.6) for (const s of phone ? [0] : [-1, 1]) box(s * 0.86, bedY + 0.05, z, phone ? 2.5 : 0.78, 0.09, 0.27)
  look('rail', 0x5a4030)
  for (const g of [-0.76, 0.76]) strip([[g + 0.066, -0.17], [g + 0.036, -0.03], [g + 0.036, 0], [g - 0.036, 0], [g - 0.036, -0.03], [g - 0.066, -0.17]], 0, cell)
  // The contact rail under its cover, on the right.
  look('cover', 0x8f897c)
  strip([[1.6, -0.05], [1.57, 0.16], [1.45, 0.22], [1.32, 0.16], [1.3, -0.05]], 0, cell)
  look('plain', 0x24211f)
  for (let z = 1.25; z < cell; z += 2.5) box(1.47, 0.02, z, 0.36, 0.5, 0.07)
  // Cables hang through between iron arms, on both walls.
  const bend = phone ? 1 : 2, each = 1.5
  const onWall = (t, d = 0) => [cos(t) * (radius - d), axis + sin(t) * (radius - d)]
  for (const [side, count, base] of [[1, phone ? 4 : 7, -0.18], [-1, phone ? 3 : 5, -0.12]]) {
    for (let c = 0; c < count; c++) {
      const t = base + c * 0.075, r = 0.021 + (c % 3) * 0.008, tone = [0x1d1b1a, 0x2a2725, 0x38332f, 0x17181c][(c + (side > 0 ? 0 : 1)) % 4], d = 0.12 + (c % 2) * 0.035
      look('plain', tone)
      const [x, y] = onWall(t, d), X = side * x
      for (let z = 0; z < cell - 0.01; z += each / bend) {
        const sag = (q) => (bend === 1 ? 0 : (Math.round(q / (each / bend)) % 2 ? 0.035 + ((c * 7 + Math.round(q) * 3) % 5) * 0.012 : 0)), u = z + each / bend
        for (let i = 0; i < 3; i++) {
          const [a, b] = [i, i + 1].map((k) => (k / 3) * 2 * PI + 0.5), p = (q, w) => [X + cos(q) * r, y - sag(w) + sin(q) * r, w], m = (q) => [cos(q), sin(q), 0]
          quad(p(a, z), p(b, z), p(b, u % cell === 0 ? cell : u), p(a, u % cell === 0 ? cell : u), m(a), m(b))
        }
      }
    }
    look('plain', 0x453a33)
    for (let z = 0; z < cell - 0.01; z += each) {
      const a = onWall(base - 0.05, 0.08), b = onWall(base + count * 0.075, 0.08)
      box(side * (a[0] + b[0]) * 0.5, (a[1] + b[1]) / 2, z + 0.02, 0.07 + abs(a[0] - b[0]), b[1] - a[1], 0.045)
    }
  }
  // A pipe for water at the foot of the left wall.
  look('plain', 0x5b4a40)
  strip([[-1.86, 0.02], [-1.96, 0.1], [-1.9, 0.2], [-1.78, 0.18], [-1.75, 0.08], [-1.86, 0.02]].reverse(), 0, cell, 3)
  // The lamp, with a small shade over it.
  const [lx, ly] = onWall(0.62, 0.1)
  look('plain', 0x2c2a28), box(lx + 0.02, ly + 0.1, 6, 0.16, 0.05, 0.5)
  look('lamp', 0xfff0d2), box(lx - 0.02, ly, 6, 0.1, 0.12, 0.42)
  // Numbers, switch boxes, niches, signals: not in every piece.
  const [px, py] = onWall(0.32, 0.06)
  look('plate', 0xffffff, { each: 2, at: 1 })
  half = 0
  { const z = 9.2, h = 0.13, w = 0.3; mid = z; quad([px, py - h, z - w], [px, py - h, z + w], [px, py + h, z + w], [px, py + h, z - w], [-1, 0, 0]); quad([-px, py - h, z + w], [-px, py - h, z - w], [-px, py + h, z - w], [-px, py + h, z + w], [1, 0, 0]) }
  look('plain', 0x5d6a72, { each: 3, at: 1 }), box(-onWall(0.3, 0.12)[0], onWall(0.3)[1], 3.2, 0.2, 0.62, 0.5)
  look('plain', 0x0c0b0a, { each: 5, at: 2 })
  { const [x] = onWall(0.1, 0.1); quad([-x, 0.2, 8.9], [-x, 0.2, 8.0], [-x + 0.02, 2.2, 8.0], [-x + 0.02, 2.2, 8.9], [1, 0, 0]) }
  look('plain', 0x7d776c, { each: 5, at: 2 })
  { const x = -onWall(0.1, 0.09)[0]; box(x, 1.2, 7.94, 0.06, 2.1, 0.12), box(x, 1.2, 8.96, 0.06, 2.1, 0.12), box(x, 2.28, 8.45, 0.06, 0.12, 1.14) }
  look('plain', 0x171514, { each: 31, at: 7 }), box(1.62, 2.5, 4.4, 0.34, 0.72, 0.1)
  look('signal', 0x18e070, { each: 31, at: 7 })
  { mid = 4.32; const c = [1.62, 2.66, 4.32]; for (let i = 0; i < 10; i++) { const [a, b] = [i, i + 1].map((k) => (k / 10) * 2 * PI); const [u, v, w] = [put(c, [0, 0, -1]), put([c[0] + cos(b) * 0.1, c[1] + sin(b) * 0.1, c[2]], [0, 0, -1]), put([c[0] + cos(a) * 0.1, c[1] + sin(a) * 0.1, c[2]], [0, 0, -1])]; I.push(u, v, w) } }
  const g = new T.InstancedBufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3))
  g.setAttribute('about', new T.Float32BufferAttribute(A, 4))
  g.setAttribute('dye', new T.Float32BufferAttribute(C, 4))
  g.setIndex(I)
  return g
}
// Black figures on white: 0 to 9 and a plus.
function figures() {
  const c = document.createElement('canvas')
  c.width = 352
  c.height = 48
  const g = c.getContext('2d')
  g.fillStyle = '#e9e6dc'
  g.fillRect(0, 0, 352, 48)
  g.fillStyle = '#1b1918'
  g.font = 'bold 42px Arial, sans-serif'
  g.textAlign = 'center'
  ;[...'0123456789+'].forEach((q, i) => g.fillText(q, i * 32 + 16, 39))
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  return map
}

export function metroTunnel({ phone }) {
  const shape = piece(phone), signs = figures(), group = new T.Group()
  const shared = { signs: { value: signs }, blur: { value: 0 }, dayColour: { value: new T.Color(1, 1.15, 1.35) }, hallColour: { value: new T.Color(0.95, 0.9, 0.8) }, time: { value: 0 } }
  const own = () => ({
    base: { value: 0 }, mirror: { value: 1 }, shift: { value: 0 }, from: { value: 0 }, step: { value: 1 }, frames: { value: Array.from({ length: rows }, () => new T.Vector4()) },
    span: { value: new T.Vector2() }, ends: { value: new T.Vector4() }, train: { value: new T.Vector4(0, 0, 0, 0) },
  })
  const material = new T.ShaderMaterial({
    uniforms: { ...shared, ...own() },
    side: T.DoubleSide,
    // What is smeared lets the wall behind it through. It is still drawn with the solid things,
    // before the glass of the train.
    blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
    vertexShader: /* glsl */ `
      attribute vec4 about, dye; uniform float base, shift, from, step, blur, mirror; uniform vec4 frames[${rows}];
      varying vec3 vN, vC, vIn; varying float vP, vS, vFar, vThin, vMid; flat varying float vKind, vCell;
      void main() {
        float cell = base + float(gl_InstanceID); vKind = about.x; vCell = cell; vN = normal; vC = dye.rgb; vThin = 1.;
        float along = position.z;
        if (about.w > 0.) { along = dye.w + (position.z - dye.w) * (1. + blur * .5 / about.w); vThin = about.w * 2. / (about.w * 2. + blur); }
        vP = cell * ${cell}. + along; vMid = position.z - dye.w; vS = vP - shift; vIn = vec3(position.xy, along);
        float f = clamp((vS - from) / step, 0., ${rows - 1}.001), i = min(floor(f), ${rows - 2}.); vec4 q = mix(frames[int(i)], frames[int(i) + 1], f - i);
        // Cables, lamps and the contact rail lie on the outer side of both tubes.
        float u = position.x * mirror; vec4 at = modelMatrix * vec4(q.x + cos(q.w) * u, q.y + position.y, q.z + sin(q.w) * u, 1.);
        vFar = length(at.xyz - cameraPosition);
        gl_Position = projectionMatrix * viewMatrix * at;
        if (about.y > 1.5 && abs(mod(cell, about.y) - about.z) > .5) gl_Position = vec4(3., 3., 3., 1.);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D signs; uniform float blur, shift, mirror; uniform vec2 span; uniform vec4 ends, train; uniform vec3 dayColour, hallColour;
      varying vec3 vN, vC, vIn; varying float vP, vS, vFar, vThin, vMid; flat varying float vKind, vCell;
      float roll(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5453); }
      float cloudy(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(roll(i), roll(i + vec2(1, 0)), f.x), mix(roll(i + vec2(0, 1)), roll(i + vec2(1)), f.x), f.y); }
      // How much of the stretch w round x is covered by lines of the width d, one in each unit.
      float inked(float x, float d) { return floor(x) * d + min(fract(x), d); }
      float lines(float x, float d, float w) { w = max(w, .0005); return clamp((inked(x + w * .5, d) - inked(x - w * .5, d)) / w, 0., 1.); }
      // The windows of a car: three wide ones and the narrow ones in the doors.
      float panes(float z) {
        float b = abs(mod(z + 2.3, 4.6) - 2.3), d = abs(abs(mod(z, 4.6) - 2.3) - .35), in_ = smoothstep(8.6, 8.2, abs(z));
        return (.16 + .84 * max(smoothstep(1.3, .4, b) * smoothstep(7.2, 6.6, abs(z)), smoothstep(.55, .04, d) * .75)) * in_;
      }
      void main() {
        if (vS < span.x || vS > span.y) discard;
        int kind = int(vKind + .5); vec3 n = normalize(vN); float w = max(fwidth(vP), blur), up = vIn.y, across = vIn.x, side = sign(across), a = atan(up - ${axis}, across);
        vec3 c = vC;
        vec3 stone = vec3(.36, .345, .315);
        if (kind == 0) {
          float ring = floor(vP), round_ = a * ${radius} / 1.75 + mod(ring, 2.) * .5;
          float stain = cloudy(vec2(a * 3., vP * .6)) * .55 + cloudy(vec2(a * 9., vP * 1.4)) * .3 + cloudy(vec2(a * 2., vP * .11)) * .45;
          c = stone * (.48 + .78 * stain);
          // Water has come through here and there and left white and brown lines.
          float drip = cloudy(vec2(vP * 2.7, up * .35 + 11.)) * .6 + cloudy(vec2(vP * 6.3, up * .5)) * .4;
          c *= 1. - .42 * smoothstep(.5, .85, drip) * smoothstep(-.2, .8, sin(a)) * clamp(1. - w * 1.5, .4, 1.);
          float wet = smoothstep(.70, .86, cloudy(vec2(vP * .5, 3.)) * .7 + cloudy(vec2(vP * .09, 9.)) * .45) * (.5 + .5 * cloudy(vec2(vP * 3.1, a * 1.5)));
          c = mix(c, vec3(.13, .115, .10), wet * .75);
          c = mix(c, vec3(.50, .47, .42), smoothstep(.72, .9, cloudy(vec2(vP * .8 + 30., a * .8))) * .5);
          // Soot lies on the lower half, the ring joints are dark with a pale edge.
          c *= mix(.62, 1., smoothstep(-.4, 1.1, up - .7));
          c *= mix(roll(vec2(ring, 3.)) * .22 + .89, 1., clamp(w * 1.4, 0., 1.));
          c *= 1. - .82 * lines(vP, .055, w);
          c *= 1. + .35 * lines(vP - .06, .03, w);
          float r = max(fwidth(round_), .001); if (r < .5) c *= 1. - .6 * lines(round_, .02, r);
          // Pockets of the bolts.
          vec2 b = vec2(abs(fract(vP) - .5) - .36, fract(a * ${radius} / .875) - .5);
          c *= 1. - .6 * smoothstep(.085, .06, max(abs(b.x), abs(b.y) * .9)) * smoothstep(.12, .03, w);
        } else if (kind == 7) c *= .55 + .6 * cloudy(vec2(across * 3., vP * 1.7)) * (abs(across) < .37 ? .5 : 1.);
        // ------------------------------------------------ light
        vec3 L = vec3(.006, .0055, .005);
        // The lamps on the right wall. One in nine is out of order.
        float dl = mod(vP, ${cell}.) - 6., on = step(.11, roll(vec2(vCell, 5.)));
        vec3 to = vec3(${(cos(0.62) * (radius - 0.16)).toFixed(3)} - across, ${(axis + sin(0.62) * (radius - 0.1)).toFixed(3)} - up, -dl); float d2 = dot(to, to) + blur * blur * .3;
        L += vec3(1., .80, .52) * on * (max(dot(n, to) / sqrt(d2), 0.) * .8 + .10) * 1.5 / (d2 + .12);
        // Light that falls out of the train on the wall beside it.
        float z = vS - train.x, reach_ = train.z, own_ = step(.5, train.z);
        if (own_ > .5 && abs(z) < reach_ + 1.) {
          float car = mod(z + reach_, 19.2) - 9.6, tall = exp(-pow((up - 2.45) / .72, 2.)), foot = exp(-pow((up - .9) / 1.1, 2.)) * .16;
          L += vec3(1., .93, .80) * panes(car) * (tall * .92 + foot * .6) * step(.9, abs(across));
        }
        // The head lamps of a train that comes, and the red ones of one that goes.
        float ahead = (vS - train.x) * train.y - reach_;
        if (own_ > .5 && ahead > -1.) L += vec3(1., .95, .84) * train.w * 3.6 * smoothstep(-1., 2., ahead) / (1. + ahead * ahead * .018) * (kind == 0 ? .16 + .1 * smoothstep(60., 0., ahead) : .4);
        float behind = -(vS - train.x) * train.y - reach_;
        if (own_ > .5 && behind > -.5) L += vec3(.8, .06, .03) * .5 / (1. + behind * behind * .3);
        // Light of a hall or of the day at the end of the tunnel.
        vec2 e = vec2(vS - span.x, span.y - vS); vec4 k = ends;
        L += (hallColour * k.x + dayColour * k.z * 2.2) * exp(-e.x / 5.) * .55 + (hallColour * k.y + dayColour * k.w * 2.2) * exp(-e.y / 5.) * .55;
        L += (hallColour * k.x * .12 + dayColour * k.z * .5) * exp(-e.x / 22.) + (hallColour * k.y * .12 + dayColour * k.w * .5) * exp(-e.y / 22.);
        vec3 o = c * L;
        if (kind == 2) {
          // The worn top of a rail shows every light there is, far away.
          float top = smoothstep(.7, .95, n.y);
          vec3 shine = vec3(1., .85, .6) * on * .5 / (1. + dl * dl * .5) + (hallColour * k.x + dayColour * k.z * 2.) * exp(-e.x / 38.) * .5 + (hallColour * k.y + dayColour * k.w * 2.) * exp(-e.y / 38.) * .5;
          if (own_ > .5 && ahead > -1.) shine += vec3(1., .95, .84) * train.w * 1.5 * exp(-ahead / 55.);
          o = mix(o, vec3(.62) * shine + o, top);
        } else if (kind == 3) o = on > .5 ? vec3(4.6, 3.6, 2.3) : c * L;
        else if (kind == 5) o = vec3(.05, 2.8, 1.2);
        else if (kind == 4) {
          vec2 q = vec2(.5 - vMid / .6 * side * mirror, (up - ${(axis + sin(0.32) * (radius - 0.06)).toFixed(3)}) / .26 + .5);
          float at = floor(vS), five = floor(q.x * 5.); float digit = five < .5 ? mod(floor(at / 1000.), 10.) : five < 1.5 ? mod(floor(at / 100.), 10.) : five < 2.5 ? 10. : five < 3.5 ? mod(floor(at / 10.), 10.) : 0.;
          vec3 ink = textureLod(signs, vec2((digit + clamp(fract(q.x * 5.), .06, .94)) / 11., q.y), 0.).rgb;
          o = mix(ink, vec3(.55), clamp(blur * 2.6, 0., .8)) * (L + .03);
        }
        // Dust: far away everything goes into the dark.
        o *= 1. - smoothstep(70., 235., vFar);
        gl_FragColor = vec4(o, kind == 1 || kind == 3 || kind == 5 ? vThin : 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  // ---------------------------------------------------------------- one tube
  const point = (route, s, dir, at) => {
    const { way } = route, t = max(0, min(way.length, s)), q = way.at(t), more = s - t, off = dir * sideAt(route, t), c = cos(q.yaw), n = sin(q.yaw)
    // Before the first and behind the last point the tunnel goes on straight.
    return at.set(q.x + n * more + c * off, railAt(route, t), q.z - c * more + n * off, q.yaw)
  }
  // Into what and through which camera the game draws at the moment.
  const all = [], seen = { target: undefined, camera: null }
  function tube() {
    const g = new T.InstancedBufferGeometry()
    for (const [k, v] of Object.entries(shape.attributes)) g.setAttribute(k, v)
    g.setIndex(shape.index)
    g.instanceCount = 14
    const mesh = new T.Mesh(g, material), u = own()
    mesh.frustumCulled = false
    mesh.matrixAutoUpdate = false
    mesh.visible = false
    mesh.userData.shared = true
    mesh.onBeforeRender = (renderer, scene, camera) => {
      seen.target = renderer.getRenderTarget()
      seen.camera = camera
      for (const k in u) material.uniforms[k].value = u[k].value
      material.uniformsNeedUpdate = true
    }
    group.add(mesh)
    let key = ''
    const self = {
      mesh, u, dir: 1,
      hide: () => ((mesh.visible = false), (key = '')),
      // Shows the tunnel from s0 on over so many pieces. shift: the pattern may stand
      // shifted against the numbers of the line (see below).
      lay(route, dir, s0, cells, shift, part) {
        const base = floor((s0 + shift) / cell), id = [route.way.length, dir, base, cells, shift.toFixed(2), part.from, part.to].join()
        mesh.visible = true
        self.dir = dir
        if (id === key) return
        key = id
        g.instanceCount = cells
        const from = base * cell - shift, step = (cells * cell) / (rows - 1), f = u.frames.value
        for (let i = 0; i < rows; i++) point(route, from + i * step, dir, f[i])
        const { x, y, z } = f[0]
        for (const q of f) (q.x -= x), (q.y -= y), (q.z -= z)
        mesh.matrix.makeTranslation(x, y, z)
        mesh.matrixWorldNeedsUpdate = true
        for (const [k, value] of Object.entries({ base, shift, from, step, mirror: dir })) u[k].value = value
        u.span.value.set(part.from, part.to)
        u.ends.value.set(+(part.first === 'hall'), +(part.last === 'hall'), +(part.first === 'sky'), +(part.last === 'sky'))
      },
      // Where the train on this track is: its middle, the way it goes, half its length (0: no
      // train) and if its lamps burn.
      train(s, dir, half, lamps = 1) { u.train.value.set(s, dir, half, lamps) },
    }
    all.push(self)
    return self
  }
  return {
    group, shared, tube, seen,
    dispose() {
      for (const q of all) q.mesh.geometry.dispose()
      shape.dispose()
      signs.dispose()
      material.dispose()
    },
  }
}
