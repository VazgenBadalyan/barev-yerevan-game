import * as T from 'three'
import { utilityYard } from './tumanyanShed.js'
import { box, cyl, orb, scene, mesh, flat, label, PI, paint, std, shade } from './engine.js'
import { southFence, colonnade, votiveTables, byWick } from './pushkinPlan.js'
const pair = [-1, 1],
  tau = PI * 2
const coral = 0xb48b79,
  tufa = 0xd3af9d,
  ash = 0x847064,
  edge = 0x927062,
  bronze = 0x5b4336,
  brass = 0xe0b871,
  red = 0x882632,
  oak = 0x744225

// A semicircular reveal, open below the spring line. The soffit and
// exterior moulding share a centre, including on the two small lanterns.
function arc(f, x, y, r, w, z, depth, tint, n = 22, fillY = 0) {
  const pt = (k, rad, d) => [x + rad * Math.cos((k * PI) / n), y + rad * Math.sin((k * PI) / n), d]
  for (let k = 0; k < n; k++) {
    const a = pt(k, r, z),
      b = pt(k + 1, r, z),
      c = pt(k, r + w, z),
      d = pt(k + 1, r + w, z)
    f.quad([a, c, d, b], 21, k % 3 === 0 ? tint : edge, null, 0.84)
    f.quad([a, b, pt(k + 1, r, z - depth), pt(k, r, z - depth)], 1, tint, null, 0.68)
    if (fillY) f.quad([c, d, [d[0], fillY, z], [c[0], fillY, z]], 0, tint)
  }
}
function roof(f, w, d, y, rise, color) {
  for (const s of pair) {
    const g = s > 0 ? f : f.shift(0, -d, PI)
    g.quad(
      [
        [-w / 2, y, 0],
        [w / 2, y, 0],
        [0, y + rise, 0],
        [0, y + rise, 0],
      ],
      0,
      color,
    )
    const slope = Math.atan2(rise, w * 0.5)
    const width = Math.hypot(rise, w * 0.5)
    f.box(color, s * w * 0.25, y + rise * 0.5, -d / 2, width + 0.23, 0.161, d + 0.263, -s * slope)
    for (let i = 0; i <= d / 0.516; i++)
      f.box(
        0x8b5344,
        s * w * 0.25,
        y + rise * 0.5 + 0.087,
        -i * 0.516,
        width + 0.192,
        0.038,
        0.051,
        -s * slope,
        false,
      )
  }
}
function lantern(f, y, r, n, h, rise, sand, copper, cross) {
  const R = r * Math.cos(PI / n),
    span = 2 * r * Math.sin(PI / n),
    hole = span * 0.346
  const spring = y + h - hole - 0.175,
    ring = y + h
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      g = f.shift(R * Math.sin(a), R * Math.cos(a), -a)
    g.pillar(-span * 0.5, 0, y, spring + 0.067, span * 0.116, sand)
    arc(g, 0, spring, hole, 0.096, 0.074, 0.214, sand, 10, ring)
    g.box(sand, 0, ring + 0.017, 0, span + 0.143, 0.181, 0.253)
    g.box(copper, 0, ring + 0.122, 0, span + 0.248, 0.096, 0.451)
    for (let j = 0; j < 4; j++) {
      const b = j * 0.25,
        t = b + 0.25,
        point = (s, q) => [
          s * span * 0.5 * (1 + 0.125 / R) * (1 - q),
          ring + 0.175 + rise * q,
          0.125 - (R + 0.125) * q,
        ]
      g.quad([point(-1, b), point(1, b), point(1, t), point(-1, t)], 21, copper, null, 0.89 + 0.03 * (j % 3))
    }
  }
  const [x, z] = f.point(0, 0)
  cyl(sand, x, y, z, r + 0.13, 0.239)
  cyl(0x3a2e26, x, ring - 0.036, z, r, 0.12)
  cyl(bronze, x, (y + ring) * 0.5 + 0.15, z, 0.033, h - 0.4)
  orb(0x9d7654, x, y + 0.851, z, 0.557, 0.741, 0.557)
  cyl(bronze, x, y + 0.614, z, 0.363, 0.134)
  cross(f, ring + rise + 0.1, 1.013)
}
function chapel(f, { arch, portal, cross }) {
  const g = f.shift(-3.457, 6.738),
    stone = 0x685d56
  g.box(stone, 0, 1.837, -2.375, 5.04, 4.711, 4.731)
  roof(g, 5.46, 4.91, 4.201, 1.458, 0x534942)
  lantern(g.shift(0, -2.41), 5.134, 1.635, 8, 2.33, 2.161, 0x95877c, 0x624e42, cross)
  for (const a of [0, -PI / 2, PI / 2]) {
    const h = a === 0 ? g : g.shift(-Math.sign(a) * 2.53, -2.38, a)
    h.panel(0, -0.15, 4.228, 0.026, a === 0 ? 5.045 : 4.76, stone, 1, 0.71)
    arch(h, 0, 0.11, 2.13, 1.174, 0.091, stone, 0x403531)
    if (!a) portal(h, 0, 0.12, 2.13, 1.117, 0.134, bronze)
    else for (let j = -2; j <= 2; j++) h.box(bronze, j * 0.438, 1.487, 0.182, 0.078, 2.561, 0.088)
    for (const s of pair) {
      h.pillar(s * 2.043, 0.076, 0.15, 4.164, 0.184, stone)
      h.box(0x625955, 1.835 * s, 0.173, 0.167, 1.319, 0.342, 0.35)
    }
  }
  // Keep the gable roundel in the chapel frame as the nave turns.
  const disk = (r, depth, tint) => {
    const point = (a) => [r * Math.cos(a), 4.241 + r * Math.sin(a), depth]
    for (let j = 0; j < 16; j++) {
      const angle = (j * PI) / 16
      diskFace(point(angle), point(angle + PI / 16), point(-angle - PI / 16), point(-angle))
    }
    function diskFace(a, b, c, d) {
      g.quad([a, b, c, d], 21, tint, null, 0.82)
    }
  }
  disk(0.562, 0.055, 0x413833)
  disk(0.488, 0.077, 0xc4b5a2)
  disk(0.414, 0.101, 0x776968)
  disk(0.373, 0.12, 0x514844)
  for (let j = 0; j < 10; j++) {
    const t = (PI * j) / 5
    const q = (r, a) => [r * Math.cos(a), 4.241 + r * Math.sin(a), 0.143]
    g.quad([q(0.071, t), q(0.223, t - 0.23), q(0.341, t), q(0.223, t + 0.23)], 21, 0xc6b89f)
  }
  disk(0.097, 0.147, 0xe2c9a4)
  for (const s of pair) {
    g.box(0x342e2c, 1.818 * s, 4.594, 0.042, 1.92, 0.112, 0.15, -s * 0.489)
    for (let i = 0; i < 3; i++) g.box(0x988477, s * 2.039, 0.58 + i * 1.559, 0.164, 0.474, 0.102, 0.412)
  }
  for (let j = 0; j < 8; j++) g.panel((j - 3.5) * 0.251, 0.15, 2.1, 0.269, 0.042, 0x342d29, 21)
  g.panel(0, 0.96, 1.036, 0.285, 2.051, 0x332b28, 21)
}
function entrance(f, { arch, cross, rosette }) {
  f.box(coral, 0, 5.176, -0.194, 4.72, 2.106, 0.746)
  f.panel(0, 4.02, 6.228, 0.197, 4.72, tufa, 0, 0.82)
  arc(f, 0, 2.863, 1.166, 0.273, 0.244, 0.803, coral, 26, 4.351)
  f.box(edge, 0, 6.187, -0.194, 5.057, 0.193, 0.947)
  f.box(coral, 0, 6.338, -1.69, 4.948, 0.27, 3.68)
  for (const s of pair) {
    f.box(0x8d563f, s * 1.749, 1.992, -0.183, 1.197, 4.537, 0.637)
    f.panel(s * 1.749, -0.28, 4.287, 0.148, 1.205, tufa, 0)
    f.box(edge, s * 1.684, 1.001, 0.157, 1.132, 2.127, 0.235)
    f.box(ash, s * 1.691, 2.13, 0.184, 1.259, 0.166, 0.324)
    const leaf = f.shift(s * 1.248, -0.711, (s * PI) / 2)
    for (const face of [leaf, leaf.shift(0, 0, PI)]) {
      face.box(oak, 0, 1.43, 0.031, 1.423, 2.841, 0.061)
      for (const y of [0.558, 1.871]) {
        face.box(0x56311f, 0, y, 0.08, 1.201, y < 1 ? 0.757 : 1.581, 0.04)
        face.box(0x985734, 0, y, 0.113, 1.076, y < 1 ? 0.634 : 1.441, 0.032)
      }
      face.box(brass, 0, 1.911, 0.133, 0.078, 0.883, 0.028)
      face.box(brass, 0, 2.027, 0.134, 0.496, 0.075, 0.03)
    }
    f.box(coral, 4.122 * s, 2.269, -0.221, 3.568, 5.139, 0.724)
    f.panel(4.108 * s, -0.25, 4.839, 0.159, 3.568, tufa, 0)
    arch(f, 4.053 * s, 0.638, 2.68, 1.193, 0.179, coral, 0x363537)
    for (let j = -1; j <= 1; j++)
      f.box(0x816044, 4.053 * s + j * 0.57, 2.043, 0.321, 0.064, 2.646 - 0.136 * Math.abs(j), 0.084)
    f.box(bronze, 4.056 * s, 1.312, 0.339, 2.36, 0.061, 0.107)
    f.box(edge, 4.101 * s, 4.803, -0.101, 3.707, 0.197, 1.018)
  }
  for (let i = 0; i <= 8; i++) {
    const a = (PI * i) / 8
    f.box(brass, 0.61 * Math.cos(a), 2.857 + 0.61 * Math.sin(a), 0.223, 1.143, 0.047, 0.067, a)
  }
  for (let j = 0; j < 17; j++) {
    const x = (j - 8) * 0.134
    f.box(0x45362d, x, 2.883 + 0.5 * Math.sqrt(1.32 - x * x), -0.057, 0.141, Math.sqrt(1.32 - x * x), 0.085)
  }
  f.box(0x896448, 0, 2.867, 0.213, 2.467, 0.106, 0.095)
  rosette(f, 0, 4.966, 0.213, 0.65)
  f.box(bronze, 0, 5.082, 0.336, 0.111, 1.675, 0.134)
  f.box(bronze, 0, 5.217, 0.34, 1.346, 0.113, 0.138)
  f.sign(label('ԶՈՐԱՎՈՐ Ս. ԱՍՏՎԱԾԱԾԻՆ', '#695340', '#f6d895', 6), 5.048, 1.925, 0.539, 1.51, 0.273)
  lantern(f.shift(0, -2.111), 6.385, 1.978, 6, 2.773, 2.958, 0xbc7253, 0x93604a, cross)
}

const wicks = []
export function zoravorCandle(p) {
  const q = wicks[byWick(p)]
  return q && !q.visible ? q : null
}
export function flicker(t) {
  for (const wick of wicks)
    if (wick.visible && wick.scale.x === 1)
      wick.scale.y = 1 + 0.084 * Math.sin(t * 11) + 0.033 * Math.sin(t * 27)
}
function candles() {
  wicks.length = 0
  const light = flat(0xffedab),
    ember = flat(0xffa225)
  for (const [x, z] of votiveTables) {
    box(bronze, x, 0.924, z, 1.855, 0.116, 0.794)
    box(0xe1bc83, x, 0.992, z, 1.761, 0.03, 0.73)
    for (let s of pair) {
      cyl(0x886348, x + s * 0.641, 0.443, z, 0.067, 0.904)
      box(brass, x + s * 0.642, 0.081, z, 0.235, 0.143, 0.61)
    }
    for (let i = 0; i < 21; i++) {
      const X = x + ((i % 7) - 3) * 0.212,
        Z = z + (Math.floor(i / 7) - 1) * 0.216,
        h = 0.171 + 0.308 * (0.51 + 0.48 * Math.sin(i * 6.72 + x))
      if (i === 17) continue
      cyl(0xffb042, X, 1.003 + h * 0.5, Z, 0.023, h)
      orb(ember, X, 1.047 + h, Z, 0.069, 0.134, 0.06, null, 0, 0, 0.084, false)
      orb(light, X, 1.031 + h, Z, 0.052, 0.089, 0.049, null, 0, 0, 0.022, false)
    }
    cyl(0xffb042, x, 1.297, z + 0.214, 0.035, 0.58)
    const wick = new T.Group()
    scene.add(wick)
    wick.position.set(x, 1.625, z + 0.214)
    const g = new T.SphereGeometry(1, 10, 7)
    mesh(g, light, 0, 0, 0, false, wick).scale.set(0.041, 0.096, 0.041)
    mesh(
      g,
      flat(0xffab22, { transparent: true, opacity: 0.26, depthWrite: false, blending: T.AdditiveBlending }),
      0,
      0.025,
      0,
      false,
      wick,
    ).scale.set(0.093, 0.184, 0.093)
    wick.visible = false
    wicks.push(wick)
  }
  return light
}
function lamps(glow) {
  for (const z of [-5.735, -11.056, -16.374]) {
    const y = z === -11.056 ? 4.457 : 4.95
    cyl(0x704531, 0, (y + 7.863) * 0.5, z, 0.029, 7.863 - y)
    for (let j = 0; j < 10; j++) {
      const a = (j * tau) / 10,
        x = Math.sin(a) * 1.063,
        v = z + Math.cos(a) * 1.063
      box(brass, x, y, v, 0.717, 0.141, 0.117, null, 0, a)
      cyl(0xffd68c, x, y + 0.173, v, 0.037, 0.298)
      orb(glow, x, y + 0.37, v, 0.092, 0.173, 0.09)
      box(0xad8041, x * 0.5, y + 0.038, (v + z) / 2, 0.065, 0.086, 1.085, null, 0, a)
      if (!(j % 2)) box(0x896031, x * 0.5, y + 0.81, (v + z) / 2, 0.032, 1.914, 0.038, null, 0.586, a)
    }
    orb(brass, 0, y - 0.031, z, 0.497, 0.435, 0.497)
  }
}
function carpet() {
  const map = paint(384, 768, (g, w, h) => {
    g.fillStyle = '#6f1221'
    g.fillRect(0, 0, w, h)
    for (const x of [12, 24, 57, 66, w - 12, w - 24, w - 57, w - 66]) {
      g.fillStyle = '#e5b563'
      g.fillRect(x - 2, 0, 4, h)
    }
    for (const x of [41, w - 41, w / 2]) {
      const step = x === w / 2 ? 192 : 48
      for (let i = 0; i < h / step; i++) {
        g.save()
        g.translate(x, (i + 0.5) * step)
        g.scale(step / 192, step / 192)
        g.rotate(PI * 0.25)
        for (const [r, c] of [
          [64, '#c79250'],
          [59, '#333644'],
          [47, '#e7ae63'],
          [39, '#7e2622'],
          [12, '#e3b25d'],
        ]) {
          g.fillStyle = c
          g.fillRect(-r, -r, r * 2, r * 2)
        }
        g.restore()
      }
    }
  })
  map.wrapT = T.RepeatWrapping
  map.repeat.y = 4.5
  box(std(0xe3bf9b, { map }), 0, 0.045, -8.98, 1.932, 0.016, 17.5, null, 0, 0, 0, false)
}
function worship(f, { arch, rosette }) {
  const glow = candles()
  carpet()
  lamps(glow)
  for (let j = 0; j < 18; j++)
    for (let i = 0; i < 10; i++) {
      f.box(
        (i + j) % 3 ? 0xb7a190 : 0xbba291,
        (i - 4.5) * 1.09,
        -0.062,
        -0.529 - j * 0.987,
        1.077,
        0.175,
        0.975,
        0,
        false,
      )
    }
  for (const side of pair) {
    const g = f.shift(side * 2.525, -10.94, (-side * PI) / 2)
    for (const z of colonnade) {
      const x = side * 2.525
      box(ash, x, 2.17, z, 0.741, 4.34, 0.741)
      for (let k = 0; k < 4; k++)
        f.shift(x, z, (k * PI) / 2).panel(0, 0.314, 3.801, 0.373, 0.746, 0xbd9c85, 0, 0.76)
      shade(x, 0.033, z, 2.496, 2.16)
      for (const h of [0.334, 3.81, 4.09]) box(edge, x, h, z, 0.935, 0.225, 0.935)
    }
    for (const u of [-5.36, 0, 5.36]) {
      arc(g, u, 4.078, 2.315, 0.34, 0.336, 0.693, ash, 24, 6.83)
      arc(g, u, 4.078, 2.315, 0.34, -0.357, -0.693, ash, 24, 6.83)
    }
    for (const z of [-6.42, -11.3, -15.31]) {
      const x = side * 4.296
      box(oak, x, 0.491, z, 1.6, 0.123, 0.478)
      for (let s of pair) box(bronze, x + s * 0.581, 0.224, z, 0.152, 0.449, 0.416)
    }
    for (let j = 0; j < 13; j++) {
      const x = side * (2.46 + j * 0.193),
        d = -17.986 + 0.13 * Math.cos(j * 2.52)
      cyl(j % 2 ? red : 0x681321, x, 3.426, d, 0.134, 5.825)
      cyl(brass, x, 0.65, d, 0.138, 0.078)
    }
    box(brass, side * 3.576, 3.274, -17.662, 0.086, 1.643, 0.073)
    box(brass, side * 3.576, 3.491, -17.653, 0.971, 0.092, 0.082)
  }
  const apse = f.shift(0, -20.793)
  apse.panel(0, 0.438, 7.21, 0.06, 10.783, 0xad886a, 0)
  arch(apse, 0, 1.067, 4.223, 2.014, 0.182, 0xe7c192, 0x503129)
  apse.panel(0, 1.74, 4.818, 0.287, 2.695, 0x911b1a, 21)
  rosette(apse, 0, 3.337, 0.359, 0.992)
  for (let i = 0; i < 18; i++) {
    const a = (tau * i) / 18
    apse.box(
      0xcc9843,
      0.942 * Math.sin(a),
      3.352 + 0.942 * Math.cos(a),
      0.427,
      0.046,
      0.897,
      0.051,
      -a,
      false,
    )
  }
  apse.box(brass, 0, 3.166, 0.501, 0.122, 2.26, 0.074)
  apse.box(brass, 0, 3.492, 0.511, 1.393, 0.125, 0.079)
  for (let k = 0; k < 3; k++) box(edge, 0, 0.117 + k * 0.209, -19.818, 10.766, 0.219, 4.18 - k * 0.569)
  box(red, 0, 1.21, -19.267, 3.647, 1.23, 1.295)
  box(brass, 0, 1.814, -19.27, 3.793, 0.075, 1.394)
  for (const s of [-1, 0, 1]) {
    box(brass, s * 1.234, 1.235, -18.598, 0.062, 0.76, 0.036)
    box(brass, s * 1.234, 1.356, -18.594, 0.486, 0.064, 0.037)
  }
  for (let k = -4; k <= 4; k++) {
    const y = 2.056 + 0.114 * Math.abs(k)
    cyl(brass, k * 0.385, (1.84 + y) * 0.5, -19.126, 0.041, y - 1.84)
    orb(glow, k * 0.385, y + 0.079, -19.126, 0.093, 0.172, 0.094)
  }
}
export function zoravorChurch(f, tools) {
  utilityYard(f)
  const wall = 0xb68872
  // West vestibule, lower roof, and the taller nave behind it.
  for (const s of pair) {
    const g = f.shift(5.853 * s, -11.164, (-s * PI) / 2)
    g.box(wall, 0, 2.99, -0.235, 21.964, 6.517, 0.513)
    g.panel(0, -0.4, 6.282, 0.033, 21.936, wall, 0)
    g.panel(0, 0.039, 6.282, -0.497, 21.936, 0xaa8e7e, 1)
    g.box(ash, 0, 0.34, 0.082, 21.94, 0.709, 0.174)
    g.box(edge, 0, 6.353, 0.046, 22.511, 0.217, 0.428)
    for (let k = 0; k < 4; k++) {
      const u = (k - 1.5) * 4.873
      tools.arch(g, u, 1.722, 4.057, 0.577, 0.138, wall, 0x604940)
      const ray = g.shift(u, -0.557, PI)
      tools.arch(ray, 0, 1.727, 4.07, 0.582, 0.056, ash, 0xffd691)
      ray.box(0x523521, 0, 3.425, 0.153, 1.198, 0.066, 0.136)
    }
  }
  f.box(wall, 0, 3.166, -21.779, 11.681, 6.434, 0.49)
  f.box(wall, 0, 5.571, -0.591, 11.634, 1.705, 0.15)
  roof(f.shift(0, -3.42), 12.156, 18.71, 6.347, 2.653, 0xb7654c)
  f.box(0x9c4933, 0, 4.973, -1.593, 11.986, 0.239, 3.868)
  f.box(0xbb785e, 0, 6.11, -2.955, 11.64, 2.102, 1.125)
  f.panel(0, 4.951, 6.429, -2.364, 11.65, 0xb49786, 0)
  for (let s of pair) {
    f.box(0x966756, s * 4.221, 4.87, -1.47, 3.741, 0.137, 3.355, 0.091 * s)
    f.box(0xc3917d, s * 4.219, 4.742, 0.344, 3.847, 0.122, 0.282)
    f.box(0x8f6049, s * 4.215, 4.829, 0.351, 3.845, 0.046, 0.308)
    const g = f.shift(7.4 * s, 11, (-s * PI) / 2)
    for (let i = 0; i < 4; i++) g.box(0x835337, 0, 0.524, i * 0.115, 2.398, 0.062, 0.101)
    for (let j = 0; j < 3; j++) g.box(0x77452b, 0, 0.736 + j * 0.181, 0, 2.41, 0.16, 0.07)
    for (let k of pair) g.box(bronze, k * 0.865, 0.511, 0.07, 0.076, 1.032, 0.182)
  }
  for (const [middle, span] of southFence) {
    const fence = f.shift(14.83, middle, PI / 2)
    // Both sides of the ironwork are visible from the adjoining courts.
    fence.box(0x807264, 0, 0.173, 0, span, 0.348, 0.352)
    for (const y of [0.448, 1.228]) fence.panel(0, y - 0.031, y + 0.031, 0, span, 0x305845, 21)
    const count = Math.floor(span / 0.167)
    for (let i = 0; i < count; i++) {
      const x = span * ((i + 0.5) / count - 0.5)
      fence.panel(x, 0.338, 1.363, 0.003, 0.026, 0x28523f, 21)
      if (i % 3 === 1) fence.panel(x - 0.025, 1.363, 1.408, 0.003, 0.089, 0x45624e, 21)
    }
    for (let i = -2; i <= 2; i++) {
      const x = ((span - 0.391) * i) / 4
      fence.box(0x897464, x, 0.724, 0, 0.343, 1.448, 0.349)
      fence.box(0xa29386, x, 1.48, 0, 0.414, 0.092, 0.416)
    }
  }
  const sign = f.shift(65.67, 54.61, -0.633)
  sign.box(bronze, 0, 1.208, 0, 0.089, 2.41, 0.095)
  sign.sign(label('ԶՈՐԱՎՈՐ  ↑', '#53392c', '#ffefd0', 5), 0, 2.312, 0.082, 1.622, 0.335)
  sign.sign(label('ZORAVOR', '#53392c', '#ffefd0', 6), 0, 2.025, 0.082, 1.622, 0.251)
  // Barrel-vaulted ceiling over the aisle.
  for (let j = 0; j < 24; j++) {
    const pt = (i, z) => [2.81 * Math.cos((PI * i) / 24), 6.21 + 1.448 * Math.sin((PI * i) / 24), z]
    f.quad([pt(j, -3.5), pt(j + 1, -3.5), pt(j + 1, -21.65), pt(j, -21.65)], 1, 0x9d8273)
  }
  entrance(f, tools)
  chapel(f, tools)
  worship(f, tools)
  shade(0, 0.019, 1.163, 7.7, 2.587)
}
