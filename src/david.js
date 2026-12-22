import { forecourt } from './cathedralPlan.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { PI, TAU, mesh, std, orb, box, cyl, solid } from './engine.js'
import { streets } from './streets.js'
import { frame } from './sites.js'
import { centralPool } from './stationPlan.js'
import { reflectingSurface } from './squareWater.js'

// Sweep tapering sections through the masses of the casting. Radii use the
// same knot parameter as the spline so that knees and fetlocks stay aligned.
export function cast(parts, knots, segments = 12) {
  const curve = new T.CatmullRomCurve3(knots.map(([x, y, z]) => new T.Vector3(x, y, z)))
  const steps = (knots.length - 1) * 5
  const tube = new T.TubeGeometry(curve, steps, 1, segments, false)
  const pos = tube.attributes.position
  for (let i = 0; i <= steps; i++) {
    const v = curve.getUtoTmapping(i / steps) * (knots.length - 1),
      k = Math.min(knots.length - 2, Math.floor(v))
    const radius = T.MathUtils.lerp(knots[k][3], knots[k + 1][3], v - k)
    const mid = curve.getPointAt(i / steps)
    for (let j = 0; j <= segments; j++) {
      const index = i * (segments + 1) + j
      const p = new T.Vector3().fromBufferAttribute(pos, index).sub(mid).multiplyScalar(radius).add(mid)
      pos.setXYZ(index, p.x, p.y, p.z)
    }
  }
  tube.computeVertexNormals()
  parts.push(tube)
}
function horseman(withRider = true) {
  const bronze = std(0x666054, { roughness: 0.534, metalness: 0.31 })
  const edge = std(0x716048, { roughness: 0.39, metalness: 0.57 })
  const dark = std(0x252826, { roughness: 0.645, metalness: 0.329 })
  const parts = []
  const form = (...k) => cast(parts, k)
  // Hindquarters, barrel and chest, with the poll bent towards the fountain.
  form(
    [1.653, 5.422, 0, 0.024],
    [1.42, 5.544, 0, 0.541],
    [0.957, 5.598, 0, 0.788],
    [0.223, 5.944, 0, 0.749],
    [-0.733, 6.375, 0, 0.902],
    [-1.151, 6.566, 0, 0.841],
    [-1.608, 6.869, 0, 0.337],
    [-1.712, 6.96, 0, 0.012],
  )
  form(
    [-0.854, 6.56, 0, 0.72],
    [-1.097, 7.177, 0, 0.703],
    [-1.327, 7.976, 0.064, 0.608],
    [-1.871, 8.514, 0.126, 0.453],
    [-2.247, 8.523, 0.152, 0.173],
  )
  form(
    [-2.052, 8.797, 0.14, 0.023],
    [-2.223, 8.593, 0.17, 0.317],
    [-2.354, 8.193, 0.19, 0.342],
    [-2.419, 7.81, 0.271, 0.232],
    [-2.442, 7.515, 0.294, 0.252],
    [-2.38, 7.356, 0.298, 0.053],
  )
  for (let j = 0; j < 10; j++) {
    const a = j / 9
    form(
      [-2.265 + a * 1.236, 8.641 - a * a * 1.109, 0.097, 0.142],
      [-2.003 + a * 1.345, 8.916 - a * a * 1.131, 0.075, 0.123],
      [-1.628 + a * 1.588, 8.846 - a * a * 1.343, 0.043, 0.085],
      [-1.339 + a * 1.579, 8.891 - a * a * 1.677, -0.061, 0.009],
    )
  }
  for (const s of [-1, 1]) {
    const z = 0.18 + s * 0.253
    form([-2.18, 8.667, z, 0.12], [-2.226, 8.933, z + s * 0.076, 0.073], [-2.198, 9.108, z + s * 0.1, 0.004])
    orb(dark, -2.412, 8.292, z, 0.112, 0.09, 0.075)
    orb(dark, -2.589, 7.584, z - s * 0.073, 0.131, 0.088, 0.059)
    form([-2.563, 8.36, z, 0.014], [-2.363, 8.406, z + s * 0.033, 0.046], [-2.176, 8.339, z, 0.013])
    form([-2.06, 8.735, z, 0.047], [-2.152, 8.226, z + s * 0.159, 0.04], [-2.418, 7.722, z + s * 0.02, 0.052])
    form([-2.414, 7.677, z, 0.038], [-1.261, 7.118, s * 0.933, 0.037], [0.258, 7.733, s * 0.615, 0.031])
    // Raised forelegs end in the same downward curl as the casting.
    const j = s > 0 ? 0.37 : 0,
      l = 0.54 * s
    form(
      [-0.826, 6.546, l * 0.74, 0.426],
      [-1.327, 6.354, l, 0.391],
      [-1.814, 6.665, l * 1.37, 0.239],
      [-2.426 + j * 0.31, 6.96 - j, l * 1.58, 0.155],
      [-2.682 + j * 0.403, 6.926 - j, l * 1.64, 0.188],
      [-2.833 + j * 0.38, 6.49 - j, l * 1.629, 0.132],
      [-2.791 + j * 0.29, 6.269 - j, l * 1.546, 0.141],
      [-2.942 + j * 0.44, 6.061 - j, l * 1.51, 0.055],
    )
    orb(bronze, -2.922 + j * 0.419, 6.067 - j, l * 1.51, 0.477, 0.348, 0.335, null, 0, 0, 0.253)
    // Offset the two planted hind legs to open up the silhouette.
    const u = s > 0 ? 0.314 : -0.437
    form(
      [1.172, 5.697, l * 0.663, 0.528],
      [0.982 + u * 0.345, 5.213, l, 0.441],
      [0.934 + u * 0.986, 4.855, l * 1.012, 0.26],
      [1.42 + u, 4.535, l * 1.127, 0.197],
      [1.251 + u, 4.284, l * 1.177, 0.134],
      [0.952 + u * 1.221, 3.861, l, 0.115],
      [0.681 + u * 1.45, 3.677, l, 0.186],
    )
    orb(bronze, 0.6 + u * 1.475, 3.562, l, 0.571, 0.376, 0.384)
    form(
      [-0.677, 6.991, l, 0.126],
      [-0.338, 6.321, l * 1.529, 0.133],
      [0.331, 5.968, l * 1.415, 0.134],
      [0.98, 6.008, l * 1.114, 0.143],
    )
    if (!withRider) continue
    // Rider, from hip to boot, legs curved around the saddle.
    form(
      [0.381, 6.923, 0.24 * s, 0.364],
      [0.228, 6.785, 0.591 * s, 0.337],
      [-0.046, 6.425, 0.882 * s, 0.283],
      [-0.044, 6.174, 0.923 * s, 0.222],
      [0.258, 5.772, 0.914 * s, 0.202],
      [0.378, 5.237, 0.958 * s, 0.13],
      [0.301, 5.092, 0.966 * s, 0.123],
      [0.044, 5.021, 1.018 * s, 0.124],
      [-0.098, 5.052, 1.01 * s, 0.031],
    )
    orb(edge, 0.244, 5.796, s * 0.917, 0.521, 0.163, 0.506, null, 0, 0, 0.25)
  }
  for (let k = -2; k <= 2; k++) {
    form(
      [1.546, 5.785, k * 0.061, 0.161],
      [2.028, 5.758, k * 0.089, 0.193],
      [2.357 + k * 0.076, 5.069, k * 0.123, 0.151],
      [2.336 + k * 0.114, 4.268, k * 0.099, 0.131],
      [2.93 + k * 0.106, 3.988, k * 0.156, 0.093],
      [3.321 + k * 0.171, 4.183 + k * 0.077, k * 0.146, 0.01],
    )
  }
  if (!withRider) return mesh(mergeGeometries(parts), bronze)
  // David twists across the saddle. His hands meet on the hilt behind the hip.
  form(
    [0.366, 6.553, 0, 0.425],
    [0.482, 7.092, 0.017, 0.497],
    [0.524, 7.44, 0.052, 0.424],
    [0.426, 7.892, 0.077, 0.506],
    [0.37, 8.153, 0.08, 0.478],
    [0.392, 8.483, 0.104, 0.198],
    [0.392, 8.642, 0.139, 0.209],
  )
  orb(edge, 0.492, 7.279, 0.047, 1.041, 0.175, 1.012)
  orb(bronze, 0.366, 8.801, 0.185, 0.642, 0.868, 0.692, null, 0, 0, 0.112)
  orb(bronze, 0.171, 8.737, 0.393, 0.228, 0.235, 0.198)
  orb(dark, 0.307, 8.572, 0.281, 0.467, 0.362, 0.447)
  for (let j = 0; j < 21; j++) {
    const a = j * 2.4,
      r = 0.303 * Math.sqrt(j / 20)
    orb(bronze, 0.395 + Math.cos(a) * r, 9.165 - r * 0.626, 0.164 + Math.sin(a) * r, 0.247)
  }
  form(
    [0.09, 8.15, 0.318, 0.259],
    [0.238, 8.046, 0.533, 0.264],
    [0.627, 7.82, 0.645, 0.223],
    [1.112, 7.561, 0.617, 0.158],
    [1.393, 7.375, 0.536, 0.117],
    [1.509, 7.316, 0.508, 0.163],
    [1.659, 7.297, 0.483, 0.045],
  )
  form(
    [0.412, 8.064, -0.245, 0.275],
    [0.767, 7.882, -0.424, 0.233],
    [1.267, 7.555, -0.299, 0.186],
    [1.299, 7.491, 0.117, 0.141],
    [1.271, 7.486, 0.473, 0.155],
  )
  form(
    [1.011, 7.746, 0.527, 0.064],
    [1.716, 7.144, 0.52, 0.067],
    [2.754, 6.083, 0.456, 0.121],
    [3.324, 5.461, 0.396, 0.113],
    [3.57, 5.36, 0.372, 0.004],
  )
  form([1.383, 6.881, 0.52, 0.031], [1.674, 7.17, 0.52, 0.063], [1.94, 7.482, 0.52, 0.028])
  mesh(mergeGeometries(parts), bronze)
}

function basalt() {
  const rocks = []
  function rock(x, z, h, w, shade, angle) {
    const g = new T.DodecahedronGeometry(1)
    g.scale(w, h * 0.63, w * 0.958)
    g.rotateY(angle)
    g.translate(x, h * 0.403, z)
    const colour = new T.Color(shade)
    const rgb = []
    for (let i = 0; i < g.attributes.position.count; i++) colour.toArray(rgb, i * 3)
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    rocks.push(g)
  }
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      const x = 0.51 + i * 0.743,
        z = j * 0.733
      const h = 3.79 - 0.214 * (i * i + j * j) + 0.183 * Math.cos(i + 4 * j)
      rock(x, z, h, 0.773, [0x554a40, 0x807565, 0x625346, 0x8f7b68][Math.abs(i + 3 * j) % 4], i + j)
      if (i * i + j * j > 4) rock(1.56 * x, 1.432 * z, h * 0.652, 1.078, 0x665848, i - j)
    }
  rock(-0.76, 1.44, 3.709, 0.694, 0x78533a, 1)
  rock(-0.732, 1.734, 3.417, 0.523, 0xa96432, 0.61)
  mesh(mergeGeometries(rocks), std(0xffffff, { vertexColors: true, flatShading: true }))
}

export function stationFountain(build) {
  const clock = { value: 0 }
  const rim = streets.stationPool
  if (!rim?.length) return () => {}
  // Use the mapped ring for both the animated water and the collision rim.
  const pool = reflectingSurface(clock, centralPool, rim, true)
  pool.name = 'Սասունցի Դավիթ'
  pool.position.y = 0.223
  const spray = new T.BufferGeometry()
  const drops = new T.BufferAttribute(new Float32Array(360 * 3), 3)
  drops.setUsage(T.DynamicDrawUsage)
  spray.setAttribute('position', drops)
  const water = new T.Points(
    spray,
    new T.PointsMaterial({
      size: 0.081,
      transparent: true,
      opacity: 0.743,
      depthWrite: false,
      color: 0xc7eff5,
    }),
  )
  water.frustumCulled = false
  const group = build(frame(centralPool.x, centralPool.z, -1.38), pool.name, () => {
    basalt()
    horseman()
  })
  const coping = build(frame(centralPool.x, centralPool.z, 0), pool.name + ' · basin', () => {
    streetFurniture()
    for (const [j, a] of rim.entries()) {
      const b = rim[(j + 1) % rim.length],
        dx = b.x - a.x,
        dz = b.z - a.z
      const len = Math.hypot(dx, dz)
      if (len < 0.05) continue
      for (let i = 0; i < 4; i++) {
        const u = (i + 0.5) / 4
        const x = a.x - centralPool.x + dx * u,
          z = a.z - centralPool.z + dz * u,
          yaw = -Math.atan2(dz, dx)
        box(0x54473b, x, 0.153, z, len / 4 + 0.021, 0.469, 0.516, null, 0, yaw)
        box(i % 2 ? 0xb3a18d : 0xa9907a, x, 0.398, z, len / 4 - 0.016, 0.176, 0.792, null, 0, yaw)
      }
    }
  })
  group.add(water)
  return (p, t) => {
    const d = Math.hypot(p.x - centralPool.x, p.z - centralPool.z)
    group.visible = coping.visible = d < 568
    pool.visible = d < 121
    if (!pool.visible) return
    clock.value = t
    for (let i = 0; i < drops.count; i++) {
      const u = (t * 1.133 + i * 0.618034) % 1
      const x = -0.753 + 0.146 * Math.sin(i * 23) + 0.212 * u * Math.cos(i * 1.44)
      drops.setXYZ(i, x, 3.608 - u * u * 3.409, 1.712 + u * (1.56 + 0.135 * Math.sin(i * 2)))
    }
    drops.needsUpdate = true
  }
}

// Ground detail lives in the street tile texture, below crossings and lanes.
export function stationPaving(c) {
  c.save()
  c.translate(centralPool.x, centralPool.z)
  c.rotate(0.031)
  c.fillStyle = '#b3aaa1'
  c.fillRect(-77, -64, 54, 125)
  c.fillStyle = '#c5b8ac'
  c.fillRect(-76, -64, 17, 125)
  c.fillRect(-26, -37, 83, 78)
  c.fillStyle = '#a09287'
  for (let k = -12; k <= 10; k++) {
    c.fillRect(-76, 5.47 * k, 16, 0.17)
    c.fillRect(-62, 5.47 * k, 0.151, 5.47)
  }
  for (let k = -6; k <= 6; k++) {
    c.fillStyle = '#706860'
    c.fillRect(-59, 5.87 * k, 33, 0.091)
    c.fillStyle = '#eee2cc'
    for (let x = -59; x <= -32; x += 9) c.fillRect(x, 5.87 * k, 4.9, 0.151)
  }
  for (let i = -8; i < 10; i++) {
    c.fillStyle = '#b1a395'
    c.fillRect(-26, i * 4.3, 78, 0.129)
    c.fillRect(i * 4.3, -36, 0.128, 72)
  }
  for (const [r, colour] of [
    [23.58, '#90837a'],
    [23.04, '#e7d7bb'],
    [22.82, '#978373'],
    [21.66, '#c2b5a4'],
    [18.01, '#ac917a'],
    [17.63, '#746558'],
    [17.36, '#cfc1ac'],
    [14.57, '#938272'],
    [13.93, '#b9aba1'],
  ]) {
    c.beginPath()
    c.arc(0, 0, r, 0, TAU)
    c.fillStyle = colour
    c.fill()
  }
  for (let j = 0; j < 64; j++) {
    c.fillStyle = '#a28e7b'
    c.fillRect(14, -0.052, 7.66, 0.105)
    if (j % 2 === 0) {
      c.save()
      c.translate(19.872, 0)
      c.rotate(PI / 4)
      c.fillStyle = '#aa8570'
      c.fillRect(-0.81, -0.81, 1.62, 1.62)
      c.fillStyle = '#d2c3af'
      c.fillRect(-0.53, -0.53, 1.06, 1.06)
      c.restore()
    }
    c.rotate(TAU / 64)
  }
  c.restore()
}

function streetFurniture() {
  const iron = 0x33312d,
    bronze = 0xae8548
  for (const x of [-21.7, 24.91])
    for (const z of [-23.6, 25.8]) {
      cyl(iron, x, 2.614, z, 0.077, 5.229)
      cyl(iron, x, 0.473, z, 0.187, 0.946)
      for (const y of [0.943, 1.069, 4.518, 4.843]) cyl(bronze, x, y, z, 0.137, 0.094)
      for (let j = -1; j <= 1; j++) {
        if (j) box(iron, x + 0.38 * j, 4.553, z, 0.973, 0.068, 0.067, null, 0, 0, 0.48 * j)
        const h = j ? 4.901 : 5.295
        cyl(iron, x + j * 0.781, h, z, 0.163, 0.176)
        orb(0xffebc5, x + j * 0.781, h + 0.244, z, 0.476, 0.576, 0.476)
        cyl(bronze, x + j * 0.781, h + 0.546, z, 0.135, 0.077)
      }
      solid(x, z, 0.356, 0.356, 0, 5.31)
    }
  for (const x of [-10, 10])
    for (const k of [-1, 1]) {
      const z = k * 23.62
      for (const i of [-1, 1]) {
        box(iron, x + i * 0.756, 0.229, z, 0.088, 0.465, 0.51)
        box(iron, x + i * 0.756, 0.675, z + 0.216 * k, 0.068, 0.711, 0.081)
      }
      for (let j = -2; j <= 2; j++) box(0x804527, x, 0.473, z + 0.104 * j, 2.031, 0.074, 0.093)
      for (let j = 0; j < 3; j++) box(0x915033, x, 0.69 + 0.136 * j, z + 0.231 * k, 2.036, 0.12, 0.076)
      solid(x, z, 2.018, 0.559, 0, 1.061)
    }
}

// The two rearing horses at the foot of the cathedral hill share the
// station casting's equine anatomy. The rider and pedestal are separate.
export function andranik(build) {
  const monument = build(forecourt, 'Զորավար Անդրանիկ', () => {
    const stone = std(0xb5a999, { roughness: 0.96 })
    const metal = std(0x575342, { roughness: 0.54, metalness: 0.42 })
    const parts = []
    const form = (...k) => cast(parts, k)
    box(0x928878, 0, -0.46, 0, 7.52, 1.29, 9.99)
    // Battered granite courses, with the high end towards Tigran Mets.
    for (let i = 0; i < 6; i++) {
      const h = 0.573,
        a = i / 6,
        b = (i + 1) / 6
      const g = new T.CylinderGeometry(1, 1, h - 0.011, 4, 1, false, Math.PI / 4)
      const p = g.attributes.position
      for (let j = 0; j < p.count; j++) {
        const t = p.getY(j) > 0 ? b : a
        p.setX(j, p.getX(j) * Math.SQRT2 * (3.64 - 1.87 * t))
        p.setZ(j, p.getZ(j) * Math.SQRT2 * (4.83 - 2.79 * t) + t * 0.43)
      }
      g.computeVertexNormals()
      mesh(g, stone, 0, 0.181 + h * (i + 0.5), 0)
    }
    box(0x786c57, 0, 3.628, 0.43, 3.69, 0.12, 4.22)
    for (const side of [-1, 1]) {
      const a = 0.43 * side
      form(
        [a, 4.82, 0.54, 0.027],
        [a, 4.99, 0.43, 0.177],
        [a, 5.71, 0.24, 0.221],
        [a, 6.35, 0.46, 0.328],
        [0, 6.78, 0.02, 0.396],
      )
      form(
        [a, 6.86, -0.18, 0.229],
        [a * 1.25, 6.28, -0.41, 0.24],
        [a * 1.32, 5.81, -1.03, 0.163],
        [a * 1.11, 5.57, -1.46, 0.019],
      )
      orb(metal, a * 0.3, 7.91, 0.289, 0.171, 0.072, 0.085, null, 0, 0, -side * 0.12)
    }
    form(
      [0, 6.29, 0.07, 0.36],
      [0, 6.8, 0.03, 0.467],
      [0, 7.06, 0.04, 0.397],
      [0, 7.43, 0, 0.532],
      [0, 7.68, 0, 0.222],
      [0, 7.87, 0, 0.195],
    )
    orb(metal, 0, 8.032, 0.041, 0.307, 0.394, 0.31)
    orb(metal, 0, 8.306, 0.013, 0.379, 0.244, 0.364)
    orb(metal, 0, 8.015, 0.327, 0.068, 0.124, 0.079)
    form(
      [0.38, 7.46, 0, 0.249],
      [0.81, 7.175, 0.2, 0.178],
      [1.21, 6.932, 0.51, 0.129],
      [1.39, 6.852, 0.643, 0.149],
    )
    form(
      [-0.35, 7.438, 0, 0.237],
      [-0.719, 7.728, 0.07, 0.17],
      [-0.82, 8.357, 0.174, 0.14],
      [-0.851, 8.563, 0.175, 0.13],
    )
    form(
      [-0.871, 8.317, 0.171, 0.058],
      [-0.841, 8.955, 0.185, 0.069],
      [-0.802, 9.984, 0.179, 0.115],
      [-0.725, 10.725, 0.122, 0.003],
    )
    form([-1.173, 8.776, 0.173, 0.029], [-0.84, 8.795, 0.173, 0.061], [-0.56, 8.783, 0.173, 0.039])
    for (const side of [-1, 1])
      form(
        [1.38, 6.853, 0.652, 0.025],
        [0.27 + side * 0.86, 6.29, 1.57, 0.023],
        [side * 1.5, 6.547, 2.34, 0.025],
      )
    mesh(mergeGeometries(parts), metal)
  })
  for (const side of [-1, 1]) {
    const h = build(frame(0, 0, 0), 'Նժույգ', () => horseman(false), 0)
    h.rotation.y = PI / 2 + side * 0.317
    h.scale.setScalar(0.704)
    h.position.set(side * 0.842, 1.278, 0.546 + side * 0.147)
    monument.add(h)
  }
  return monument
}
