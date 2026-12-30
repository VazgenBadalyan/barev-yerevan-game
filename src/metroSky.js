// The sky over the open metro line and all that stands on the horizon in its true direction:
// Ararat over the plain in the south, Aragats and Ara in the north-west, Hatis and the
// Geghama mountains in the east, the blocks of flats on the hills of the city in the north.
import * as T from 'three'
import ridge from './ridge.json' with { type: 'json' }
import { dice } from './metroYardsPaint.js'
import { skyGLSL } from './metroYardsKit.js'

const { abs, exp, floor, max, min, PI, sin } = Math
const wide = 4096, rows = 6
// Direction in degrees (0 north, 90 east), height over the horizon in degrees, half width of
// the foot, worked out from the real places and heights of the mountains.
const peaks = [
  [-31.9, 3.45, 27, 0.55], [-36.5, 3.1, 24, 0.5], [-7.5, 3.3, 8, 1], [48.6, 3.6, 11, 0.8], [79, 3.55, 22, 0.35], [66, 3.0, 18, 0.35], [94, 3.2, 20, 0.35], [108, 2.7, 20, 0.35], [124, 2.1, 22, 0.3], [140, 1.3, 20, 0.3], [-62, 1.0, 26, 0.3], [-92, 0.9, 24, 0.3], [236, 1.1, 18, 0.3], [252, 0.9, 14, 0.4],
]
// Hills of the city: the plateau in the north, Nork, Erebuni.
const hills = [[-28, 0.9, 30], [0, 1.75, 34], [22, 2.0, 24], [44, 2.2, 22], [66, 1.7, 22], [90, 1.15, 24], [118, 0.8, 24]]
const turnOf = (a, b) => { const d = abs(a - b) % 360; return min(d, 360 - d) }
function heights() {
  const data = new Float32Array(wide * rows), roll = dice(5), wave = (a, f, k) => sin(a * f + k) * 0.5 + sin(a * f * 2.7 + k * 2) * 0.27 + sin(a * f * 6.1 + k * 3) * 0.14 + sin(a * f * 14.3 + k) * 0.07
  const hill = new Float32Array(wide)
  for (let i = 0; i < wide; i++) {
    const a = (i / wide) * 360
    let far = 0.25, near = 0.12
    for (const [at, high, half, sharp] of peaks) { const t = turnOf(a, at) / half; if (t < 1) far = max(far, high * (1 - t) ** (1.05 + sharp) * (1 + 0.1 * wave(a, 0.9, at))) }
    for (const [at, high, half] of hills) { const t = turnOf(a, at) / half; if (t < 1) near = max(near, high * (0.5 + 0.5 * Math.cos(PI * t)) * (1 + 0.07 * wave(a, 0.5, at))) }
    data[i] = far
    hill[i] = near
    data[wide + i] = near
  }
  // Three rows of houses, the first one closest. Mostly in the north, where the city is.
  for (let row = 0; row < 3; row++) for (let i = 0; i < wide; ) {
    const a = (i / wide) * 360, north = exp(-((turnOf(a, 8) / (58 - row * 4)) ** 2)), w = 3 + floor(roll() * (row ? 8 : 15)), stands = roll() < 0.2 + 0.72 * north, tall = [0.5, 0.42, 0.34][row] * (0.35 + roll() ** 2 * 1.5) * (0.35 + 0.75 * north), foot = [0, 0.38, 0.8][row] * hill[i] - 0.1
    for (let k = 0; k < w && i < wide; k++, i++) data[(2 + row) * wide + i] = foot + (stands ? tall * (k === 0 || k === w - 1 ? 0.96 : 1) + 0.12 : 0.06)
    if (roll() < 0.6) { const gap = 1 + floor(roll() * 6); for (let k = 0; k < gap && i < wide; k++, i++) data[(2 + row) * wide + i] = foot + 0.05 }
  }
  // Which house it is, for its colour.
  for (let i = 1, n = 0; i < wide; i++) { if (abs(data[2 * wide + i] - data[2 * wide + i - 1]) > 0.02) n++; data[5 * wide + i] = (n * 37) % 101 }
  const map = new T.DataTexture(data, wide, rows, T.RedFormat, T.FloatType)
  map.needsUpdate = true
  return map
}
// Only the mountain from the picture that the city already has. Its outline was traced by
// tools/ridge.mjs; the houses below it are left out.
function mountain(image, phone) {
  const c = document.createElement('canvas'), from = 0.33, to = 1, low = 0.53, high = 0.69
  c.width = phone ? 768 : 1536
  c.height = phone ? 128 : 256
  const g = c.getContext('2d')
  if (image) {
    const { width, height } = image
    g.drawImage(image, from * width, (1 - high) * height, (to - from) * width, (high - low) * height, 0, 0, c.width, c.height)
    const { heights: h, from: a, to: b } = ridge
    g.globalCompositeOperation = 'destination-in'
    g.beginPath()
    g.moveTo(0, c.height)
    for (let i = 0; i <= 300; i++) { const x = from + ((to - from) * i) / 300, k = max(0, min(h.length - 1.001, ((x - a) / (b - a)) * (h.length - 1))), top = h[floor(k)] + (h[floor(k) + 1] - h[floor(k)]) * (k % 1); g.lineTo((i / 300) * c.width, ((high - top + 0.0008) / (high - low)) * c.height) }
    g.lineTo(c.width, c.height)
    g.fill()
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

export function metroSky(light, { phone, image }) {
  const heightMap = heights(), peak = mountain(image, phone)
  const material = new T.ShaderMaterial({
    uniforms: { ...light, line: { value: heightMap }, peak: { value: peak }, time: { value: 0 } },
    side: T.BackSide, depthWrite: false, depthTest: true,
    vertexShader: 'varying vec3 vWay; void main() { vWay = position; gl_Position = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position.z = gl_Position.w * .99999; }',
    fragmentShader: /* glsl */ `
      uniform highp sampler2D line; uniform sampler2D peak; uniform float winter, time; varying vec3 vWay;
      ${skyGLSL}
      float roll(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float cloudy(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(roll(i), roll(i + vec2(1, 0)), f.x), mix(roll(i + vec2(0, 1)), roll(i + vec2(1)), f.x), f.y); }
      float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < ${phone ? 4 : 5}; i++) { s += a * cloudy(p); p = p * 2.03 + 17.; a *= .5; } return s; }
      float high(float x, int row) { float f = fract(x); int i = int(floor(x)); return mix(texelFetch(line, ivec2(i & ${wide - 1}, row), 0).r, texelFetch(line, ivec2((i + 1) & ${wide - 1}, row), 0).r, f); }
      float block(float x, int row) { return texelFetch(line, ivec2(int(floor(x)) & ${wide - 1}, row), 0).r; }
      void main() {
        vec3 way = normalize(vWay); float up = degrees(asin(way.y)), turn = degrees(atan(way.x, -way.z)), x = mod(turn + 360., 360.) / 360. * ${wide}.;
        float px = max(fwidth(up), .004);
        vec3 c = skyAt(way), air = skyAt(normalize(vec3(way.x, .02, way.z)));
        // Thin high clouds, and a few soft ones near the hills.
        vec2 at = way.xz / (max(way.y, 0.) + .16);
        float thin = smoothstep(.5, .95, fbm(at * vec2(.8, 1.2) + 3.) ) * smoothstep(.05, .45, way.y), heap = smoothstep(.56, .80, mix(fbm(vec2(turn * .10, up * .34) + 40.), fbm(vec2((turn - 360.) * .10, up * .34) + 40.), smoothstep(130., 180., turn))) * smoothstep(1.5, 5., up) * smoothstep(16., 8., up);
        vec3 lit = mix(vec3(1.0, .985, .96) * dot(sunColour + zenith, vec3(.16)), horizon * .9, night);
        c = mix(c, lit, clamp(thin * .42 + heap * .6, 0., .8) * (1. - night * .75));
        c += vec3(1., .93, .8) * pow(max(dot(way, sun), 0.), 900.) * 6. * (1. - night);
        if (night > .4 && up > 4.) { vec2 q = vec2(turn * 3.1 * cos(radians(up)), up * 3.1); float s = roll(floor(q)); c += step(.996, s) * (.4 + 150. * (s - .996)) * smoothstep(.35, .0, length(fract(q) - .5)) * (night - .4) * .5; }
        if (up < 9.) {
          // The mountains, far first.
          float h = high(x, 0), m = smoothstep(h + px, h - px, up);
          if (m > 0.) {
            float relief = fbm(vec2(x * .035, up * 1.3 + x * .004)), side = clamp(.55 + (relief - .5) * 2.2, 0., 1.);
            float snow = smoothstep(mix(2.1, .5, winter), mix(3.2, 1.6, winter), up + (relief - .5) * 1.8);
            vec3 rock = mix(vec3(.30, .28, .25), vec3(.88, .92, .98), snow) * mix(.42, 1.0, side) * dot(sunColour + zenith, vec3(.17));
            c = mix(c, mix(rock, air, .72), m);
          }
          float u = (turn < 0. ? turn + 360. : turn), px2 = .3 + (.4985 + (u - 188.5) / 44.7 - .3), py = .533 + up / 29.8;
          vec2 q = vec2((px2 - .33) / .67, (py - .53) / .16);
          if (q.x > .0 && q.x < 1. && q.y < 1.) {
            vec4 p = texture2D(peak, vec2(q.x, max(q.y, .08)));
            float a = p.a * smoothstep(.0, .12, q.x) * smoothstep(1., .93, q.x) * smoothstep(-.35, .1, up);
            // In summer only the heads are white. Below them the rock is blue with distance.
            float grey = dot(p.rgb, vec3(.33)), top = mix(smoothstep(2.0, 3.5, up + (grey - .5) * 2.6 + (turn > -166. ? 0. : .75)), 1., winter * .8);
            vec3 ice = mix(vec3(.20, .23, .27) * (.55 + grey), p.rgb, top) * dot(sunColour, vec3(.30)) + zenith * .06;
            c = mix(c, mix(ice, air, .46 + .28 * smoothstep(3., .3, up)), a * (1. - night * .8));
          }
          // The hills with the houses on them.
          float g = high(x, 1), f = smoothstep(g + px, g - px, up);
          vec3 earth = mix(mix(vec3(.36, .31, .24), vec3(.27, .27, .19), cloudy(vec2(x * .06, up * 4.))), vec3(.62, .65, .70), winter * .55);
          float dots = roll(floor(vec2(x * 1.6, up * 17.))); earth = mix(earth, vec3(.62, .54, .47), step(.52, dots) * .6);
          c = mix(c, mix(earth * dot(sunColour + zenith, vec3(.14)), air, .66), f);
          c += f * night * step(.93, dots) * vec3(.6, .38, .16) * .5;
          for (int k = 2; k >= 0; k--) {
            float b = block(x, 2 + k), t = smoothstep(b + px * .7, b - px * .7, up); if (t <= 0.) continue;
            float who = roll(vec2(b * 91.7, float(k))), cell = roll(floor(vec2(x * .9, up * 21.)));
            vec3 wall = mix(vec3(.62, .50, .43), vec3(.66, .63, .58), who) * (.72 + .5 * fract(who * 7.)) * mix(.8, 1.05, step(.5, cell));
            c = mix(c, mix(wall * dot(sunColour + zenith, vec3(.15)), air, .40 + .13 * float(k)), t);
            c += t * night * step(.8, cell) * vec3(.9, .58, .26) * .45;
          }
          c = mix(c, air * .97, smoothstep(.12, -.5, up));
        }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new T.Mesh(new T.SphereGeometry(100, 24, 16), material)
  mesh.frustumCulled = false
  mesh.renderOrder = -10
  mesh.userData.shared = true
  return { mesh, material, dispose: () => [heightMap, peak, material, mesh.geometry].forEach((q) => q.dispose()) }
}
