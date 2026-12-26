import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import {
  mat,
  box,
  mesh,
  shade,
  solid,
  orb,
  cyl,
  decal,
  label,
  std,
  V,
  PI,
  TAU,
  withSeed,
  tree,
  rnd,
} from './engine.js'

// Original studies of the garden sculptures. Loft a variable section along
// the centre line of each body or limb, then batch the whole casting.
function studio() {
  const pieces = []
  function sweep(nodes, squash = 1, rings = nodes.length * 3, n = 10) {
    const path = new T.CatmullRomCurve3(nodes.map(([x, y, z]) => V(x, y, z)))
    const { normals, binormals } = path.computeFrenetFrames(rings, false)
    const vertices = [],
      faces = []
    for (let i = 0; i <= rings; i++) {
      const u = i / rings,
        t = path.getUtoTmapping(u) * (nodes.length - 1),
        j = Math.min(nodes.length - 2, Math.floor(t))
      const radius = nodes[j][3] + (nodes[j + 1][3] - nodes[j][3]) * (t - j)
      const p = path.getPointAt(u)
      for (let k = 0; k < n; k++) {
        const a = (TAU * k) / n
        const v = p
          .clone()
          .addScaledVector(normals[i], radius * Math.cos(a))
          .addScaledVector(binormals[i], radius * squash * Math.sin(a))
        vertices.push(v.x, v.y, v.z)
        if (i) {
          const a = (i - 1) * n + k,
            b = (i - 1) * n + ((k + 1) % n)
          faces.push(a, b, a + n, b, b + n, a + n)
        }
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    g.setIndex(faces)
    g.computeVertexNormals()
    pieces.push(g)
  }
  function oval(x, y, z, w, h, d, r = 0) {
    const g = new T.SphereGeometry(1, 24, 16).scale(w, h, d).rotateZ(r).translate(x, y, z)
    g.deleteAttribute('uv')
    pieces.push(g)
  }
  function cast(m, x, y, z, angle) {
    const object = mesh(mergeGeometries(pieces), m, x, y, z)
    object.rotation.y = angle
    return object
  }
  return { sweep, oval, cast }
}
// Watered grass and clipped box are a fresher green than the olive of the picture.
export const lawnGreen = new T.Color(0.8, 1.42, 1.2)
const boxwood = (tint) => new T.Color(tint).multiply(new T.Color(1.15, 1.75, 1.7))
function lawn(x, z, width, depth) {
  box(mat.grass, x, 0.043, z, width, 0.089, depth, lawnGreen)
  for (let k of [-1, 1]) {
    box(mat.wall, x + width * 0.5 * k, 0.067, z, 0.122, 0.146, depth)
    box(mat.wall, x, 0.067, z + k * depth * 0.5, width, 0.146, 0.119)
  }
}
function kiwi(x, z) {
  const { sweep, oval, cast } = studio()
  const blue = std(0x137eda, { metalness: 0.23, roughness: 0.27, envMapIntensity: 1.8, side: T.DoubleSide })
  // Pearl-shaped body, swept bill and two splayed, upturned feet.
  sweep(
    [
      [0, 0.32, 0, 0.02],
      [0, 0.5, 0, 0.62],
      [0, 0.89, 0, 1.031],
      [0, 1.37, 0, 1.169],
      [0, 1.92, 0, 1.031],
      [0, 2.51, 0.036, 0.76],
      [0, 2.882, 0.044, 0.48],
      [0, 3.03, 0.068, 0.22],
      [0, 3.06, 0.072, 0.01],
    ],
    0.92,
    47,
    48,
  )
  sweep(
    [
      [0, 2.711, 0.132, 0.256],
      [0, 3.104, 0.23, 0.311],
      [0.058, 3.331, 0.312, 0.217],
      [0.16, 3.688, 0.416, 0.087],
      [0.203, 3.946, 0.458, 0.054],
    ],
    1,
    23,
    24,
  )
  for (let s of [-1, 1]) {
    sweep(
      [
        [s * 0.574, 1.355, 0.521, 0.242],
        [s * 0.786, 1.688, 0.742, 0.417],
        [s * 1.072, 1.949, 0.889, 0.264],
        [s * 1.324, 2.261, 1.024, 0.132],
        [s * 1.395, 2.428, 1.033, 0.072],
      ],
      1,
      22,
      18,
    )
    oval(s * 1.39, 2.42, 1.043, 0.196, 0.14, 0.148)
    for (let i = -1; i < 2; i++)
      sweep(
        [
          [s * 1.36, 2.38, 1.064, 0.081],
          [s * (1.43 + i * 0.162), 2.533, 1.061 + i * 0.126, 0.086],
          [s * (1.52 + i * 0.404), 2.995 - 0.176 * i * i, 1.073 + i * 0.337, 0.009],
        ],
        1,
        10,
        12,
      )
  }
  const o = cast(blue, x, 0, z, 0.48)
  const chrome = std(0xc3c6c9, { metalness: 0.93, roughness: 0.136, envMapIntensity: 2.7 })
  mesh(new T.SphereGeometry(0.185, 24, 16), chrome, 0.203, 4.021, 0.458, true, o)
  cyl(mat.bronze, x, 0.096, z, 1.197, 0.199)
  cyl(mat.dark, x, 0.232, z, 0.725, 0.266)
  shade(x, 0.03, z, 3.51, 3.286)
  solid(x, z, 2.54, 2.25, 0, 3.43)
}

function leap() {
  const { sweep, oval, cast } = studio()
  // Four poses describe a single arc, with the leading forefeet and
  // trailing hooves carrying the weight into two small stone pads.
  for (let j = 0; j < 4; j++) {
    const pitch = [0.77, 0.296, -0.293, -0.85][j],
      cx = [-2.19, -0.869, 0.762, 2.13][j],
      cy = [1.153, 2.23, 2.236, 1.178][j]
    const x = (u, v) => cx + u * Math.cos(pitch) - v * Math.sin(pitch),
      y = (u, v) => cy + u * Math.sin(pitch) + v * Math.cos(pitch)
    const form = (path, scale = 1) =>
      sweep(
        path.map(([u, v, d, r]) => [
          x(u, v),
          y(u, v),
          d + (j % 2 ? 0.14 : -0.14) * Math.min(1, Math.max(0, u + 0.22)),
          r,
        ]),
        scale,
      )
    form([
      [-0.868, 0.09, 0, 0.021],
      [-0.681, 0.074, 0, 0.204],
      [-0.464, 0.062, 0, 0.257],
      [-0.15, 0.048, 0, 0.189],
      [0.277, 0.013, 0, 0.227],
      [0.492, 0.076, 0, 0.213],
      [0.677, 0.262, 0, 0.112],
      [0.812, 0.449, 0, 0.093],
      [0.972, 0.47, 0, 0.055],
    ])
    form(
      [
        [0.727, 0.45, 0, 0.031],
        [0.852, 0.496, 0, 0.122],
        [0.967, 0.511, 0, 0.118],
        [1.17, 0.431, 0, 0.072],
        [1.268, 0.415, 0, 0.017],
      ],
      0.83,
    )
    form([
      [-0.656, 0.159, 0, 0.036],
      [-0.858, 0.29, 0, 0.055],
      [-0.974, 0.33, 0, 0.009],
    ])
    for (const s of [-1, 1]) {
      if (j === 2)
        sweep([
          [x(-0.57, 0.04), y(-0.57, 0.04), s * 0.106, 0.094],
          [0.11, 2.304, s * 0.089, 0.043],
          [-0.42, 2.123, s * 0.09, 0.033],
          [-0.52, 2.142, s * 0.09, 0.029],
        ])
      form(
        [
          [0.853, 0.509, s * 0.053, 0.033],
          [0.741, 0.66, s * 0.143, 0.045],
          [0.632, 0.748, s * 0.175, 0.002],
        ],
        0.57,
      )
      form([
        [0.949, 0.582, s * 0.057, 0.032],
        [0.826, 0.752, s * 0.078, 0.038],
        [0.567, 0.873, s * 0.146, 0.027],
        [0.485, 1.061, s * 0.154, 0.018],
        [0.531, 1.193, s * 0.161, 0.002],
      ])
      const t = s * 0.071,
        d = s * 0.107
      if (j === 0)
        sweep([
          [x(-0.57, 0), y(-0.57, 0), d, 0.123],
          [-2.39, 0.57, d, 0.054],
          [-2.596, 0.353, d, 0.043],
          [-2.668 + t, 0.048, d, 0.024],
          [-2.661 + t, -0.024, d, 0.036],
        ])
      else
        form([
          [-0.536, 0.08, d, 0.133],
          [-0.537, -0.154, d, 0.094],
          [-0.883, -0.343 + t, d, 0.037],
          [-1.147, -0.452 + t, d, 0.02],
          [-1.304, -0.478 + t, d, 0.03],
        ])
      if (j === 3)
        sweep([
          [x(0.41, 0.03), y(0.41, 0.03), d, 0.111],
          [2.236, 0.538, d, 0.055],
          [2.411, 0.216, d, 0.026],
          [2.418 + t, -0.028, d, 0.034],
        ])
      else
        form([
          [0.392, 0.042, d, 0.099],
          [0.379, -0.177, d, 0.055],
          [0.688, -0.511 + t, d, 0.031],
          [0.963, -0.658 + t, d, 0.024],
          [1.055, -0.695 + t, d, 0.039],
        ])
    }
  }
  const bronze = std(0x624639, {
    roughness: 0.337,
    metalness: 0.74,
    envMapIntensity: 1.9,
    side: T.DoubleSide,
  })
  const x = 2.06,
    z = 40.04
  cast(bronze, x, 0.244, z, -PI / 2)
  for (const dz of [-2.635, 2.438]) box(mat.wall, x, 0.162, z + dz, 1.37, 0.184, 0.706)
  shade(x, 0.087, z, 2.3, 6.939)
  solid(x, z, 1.05, 5.863, 0, 3.076)
}

// A long-limbed boxing hare, counterbalanced on one foot above an anvil.
// One merged bronze casting, with the stone and iron base in the garden batch.
function boxingHare(x, z) {
  const { sweep, oval, cast } = studio()
  const bronze = std(0x4e3f32, { roughness: 0.44, metalness: 0.63, envMapIntensity: 1.75 })
  const iron = 0x35312d
  box(mat.wall, x, 0.22, z, 1.68, 0.44, 1.35)
  box(iron, x, 0.471, z, 1.51, 0.069, 1.21)
  box(iron, x, 0.57, z, 0.69, 0.16, 0.63)
  box(iron, x, 0.72, z, 0.45, 0.34, 0.41)
  box(iron, x + 0.14, 0.916, z, 0.94, 0.206, 0.47)
  sweep([[-0.96, -0.06, 0, 0.002], [-0.6, -0.107, 0, 0.095], [-0.265, -0.105, 0, 0.166]], 0.91)
  oval(0.05, 0.048, 0, 0.27, 0.06, 0.096)
  sweep([[-0.1, 0.048, 0, 0.084], [-0.21, 0.45, 0, 0.075], [0.04, 0.897, 0, 0.092],
    [-0.074, 1.291, 0.031, 0.194], [-0.108, 1.524, 0.053, 0.232],
    [0.026, 1.832, 0.041, 0.134], [0.179, 2.19, 0, 0.192], [0.151, 2.42, 0, 0.157],
    [0.185, 2.68, 0, 0.116]])
  sweep([[-0.1, 1.42, 0.108, 0.195], [0.31, 1.14, 0.202, 0.113], [0.59, 1.03, 0.22, 0.079],
    [0.994, 1.28, 0.221, 0.056], [1.23, 1.304, 0.237, 0.084], [1.36, 1.31, 0.251, 0.002]])
  oval(-0.354, 1.517, 0.048, 0.134, 0.111, 0.095, -0.3)
  oval(0.234, 2.71, 0, 0.222, 0.204, 0.136)
  oval(0.395, 2.737, 0, 0.188, 0.111, 0.119, 0.165)
  for (const s of [-1, 1]) {
    oval(0.309, 2.801, s * 0.115, 0.039, 0.031, 0.021)
    sweep([[0.135, 2.83, s * 0.051, 0.05], [-0.012, 3.008, s * 0.093, 0.082],
      [-0.248 + s * 0.108, 3.265 - s * 0.069, s * 0.152, 0.084],
      [-0.456 + s * 0.098, 3.392 - s * 0.079, s * 0.167, 0.002]], 0.52)
    const reach = s < 0 ? 0.944 : 0.539
    sweep([[0.127, 2.347, s * 0.104, 0.093], [0.208, 2.133, s * 0.211, 0.081],
      [reach - 0.201, 2.12, s * 0.328, 0.062], [reach, 2.407 + s * 0.093, s * 0.313, 0.05]])
    oval(reach, 2.44 + s * 0.09, s * 0.312, 0.103, 0.092, 0.082)
  }
  cast(bronze, x, 1.017, z, -0.17)
  shade(x, 0, z, 2.9, 2)
  solid(x, z, 1.68, 1.35, 0, 4.4)
}
export function lowerGarden(cat, pool) {
  lawn(-0.59, 109.84, 3.02, 4.26)
  boxingHare(-0.59, 109.84)
  for (const k of [-1, 1]) {
    for (const z of [115.8, 129.6, 149.4]) {
      tree(15.31 * k, 0, z + 3.38, 12.9 + Math.sin(z + k), 2, z * k)
    }
  }
  lawn(-13.83, 22.34, 3.56, 6.98)
  lawn(13.81, 22.34, 4.18, 6.98)
  kiwi(-13.58, 22.21)
  box(mat.wall, 13.6, 0.271, 22.19, 3.82, 0.541, 3.19)
  box(mat.bronze, 13.6, 0.578, 22.19, 3.667, 0.086, 3.015)
  cat(13.6, 0.622, 22.19)
  solid(13.6, 22.19, 3.82, 3.19, 0, 3.5)
  shade(13.6, 0, 22.19, 5.02, 4.62)
  for (const [x, z, title] of [
    [-12.04, 23.57, 'ԿԻՎԻ  /  KIWI'],
    [11.51, 23.89, 'ԿԱՏՈՒ  /  CAT'],
    [5.83, 42.53, 'ԻՄՊԱԼԱՆԵՐ  /  IMPALAS'],
  ]) {
    box(mat.dark, x, 0.293, z, 0.038, 0.526, 0.038)
    box(mat.bronze, x, 0.55, z, 0.698, 0.198, 0.044, null, -0.43)
    decal(label(title, '#e6e0d5', '#382822', 4), x, 0.562, z + 0.027, 0.676, 0.169, 0, -0.43)
  }
  leap()
  // Flowering scrolls and narrow boxwood arabesques between the footpaths.
  box(mat.grass, 0, 0.029, 47.76, 13, 0.091, 6.491, lawnGreen)
  for (let side of [-1, 1]) box(mat.wall, 6.44 * side, 0.046, 47.76, 0.15, 0.13, 6.491)
  withSeed(416, () => {
    function hedge(x, z, rx, rz, colour, flowers) {
      const count = Math.ceil(23 * Math.max(rx, rz)), green = boxwood(colour)
      for (let i = 0; i < count; i++) {
        const a = (i / count) * TAU
        const u = x + Math.cos(a) * rx,
          v = z + Math.sin(a) * rz
        orb(mat.grass, u, 0.224, v, 0.417, 0.317, 0.441, green, 0, 0, 0, false)
        if (flowers) {
          for (let j = 0; j < 3; j++)
            orb(
              mat.flowerBed,
              u * 0.76 + x * 0.24 + rnd(-0.132, 0.132),
              rnd(0.323, 0.439),
              v * 0.76 + z * 0.24 + rnd(-0.156, 0.156),
              0.147,
              0.117,
              0.157,
              j === 1 ? 0xe32735 : 0xff5341,
              0,
              0,
              0,
              false,
            )
        }
      }
    }
    for (let s of [-1, 1]) {
      hedge(s * 1.46, 22.78, 1.19, 2.46, 0x8ab16d, false)
      hedge(s * 1.351, 29.81, 1.12, 2.59, 0x6c933a, true)
      hedge(s * 2.78, 47.537, 2.47, 1.885, 0x8ca571, false)
      hedge(s * 2.78, 47.537, 1.777, 1.288, 0x6d993c, true)
      hedge(s * 3.9, 78.37, 1.87, 2.44, 0x6a9534, true)
    }
    hedge(-1.579, 38.66, 1.068, 3.417, 0x78963a, true)
  })
  pool(0, 0.07, 61.79, 5.69, 5.69, 5, 1.07)
}
