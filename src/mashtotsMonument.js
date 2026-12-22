import * as T from 'three'
import { TAU, mesh, orb, box, paint, std, solid } from './engine.js'
import { streetLevel, wallLine } from './matenadaranPlan.js'

// All stone contours, sleeves, hands and faces share one local coordinate system.
// The kneeling student turns into the composition, towards the raised hand.
export function sculptures(f) {
  const stone = 0x929492,
    shade = 0x7a7d79,
    light = 0xa6a8a2
  const { loft, limb, face, finish } = sculptor(stone, shade, light)
  const y = streetLevel,
    z = wallLine
  // Basalt seat, mantle and long hem gathering around the bent legs.
  f.box(0x878784, -0.34, y + 0.59, z + 1.22, 2.84, 1.34, 2.289)
  f.panel(-0.34, y - 0.02, y + 1.25, z + 2.388, 2.824, 0x8090a2, 1)
  loft(
    [
      [-0.25, y + 1.21, z + 1.17, 1.04, 0.788],
      [-0.25, y + 1.46, z + 1.31, 1.083, 0.782],
      [-0.25, y + 2.17, z + 1.361, 1.029, 0.787],
      [-0.25, y + 2.88, z + 1.423, 1.125, 0.887],
      [-0.25, y + 3.27, z + 1.44, 1.092, 0.847],
      [-0.255, y + 3.443, z + 1.251, 0.976, 0.905, -0.223],
      [-0.28, y + 3.62, z + 0.912, 0.909, 0.612, -0.111],
      [-0.29, y + 4.16, z + 0.817, 1.068, 0.601],
      [-0.301, y + 4.468, z + 0.787, 1.13, 0.599],
      [-0.303, y + 4.74, z + 0.809, 0.79, 0.526],
      [-0.301, y + 4.948, z + 0.797, 0.411, 0.336],
      [-0.296, y + 5.233, z + 0.795, 0.288, 0.256],
    ],
    0.047,
  )
  // The nearer knee projects beyond the hem. Long diagonal folds sweep across the lap.
  for (const [u, h, v] of [
    [-0.804, 3.46, 1.984],
    [0.354, 3.116, 1.881],
  ]) {
    loft(
      [
        [u, y + 1.247, z + v, 0.296, 0.339],
        [u - 0.088, y + 1.754, z + v, 0.362, 0.346],
        [u - 0.038, y + 2.76, z + v - 0.091, 0.435, 0.421],
        [u, y + h - 0.239, z + v - 0.067, 0.479, 0.409],
        [u, y + h, z + v - 0.255, 0.413, 0.364],
        [u, y + h + 0.124, z + v - 0.355, 0.226, 0.188],
      ],
      0.072,
    )
    orb(stone, u, y + 1.319, z + v + 0.182, 0.504, 0.356, 0.817)
  }
  for (let k = 0; k < 3; k++)
    limb(
      stone,
      [-0.941, y + 3.48 - k * 0.133, z + 1.904],
      [0.464, y + 2.988 - k * 0.139, z + 2.101],
      0.137,
      0.108,
    )
  // Shallow stone pleats follow the shape of the chest instead of
  // extending past the shoulder silhouette.
  for (let k = 0; k < 3; k++) {
    const y0 = y + 4.54 - k * 0.209
    const row = (t) => [
      -0.291 + Math.sin(t) * 1.079,
      y0 - 0.326 * Math.cos(t),
      z + 0.803 + 0.618 * Math.cos(t),
    ]
    for (let i = -6; i < 6; i++) limb(stone, row(i * 0.146), row((i + 1) * 0.146), 0.093)
  }
  face(-0.298, y + 5.358, z + 0.886, 1.035, 0.041, true, -0.097)

  for (const s of [-1, 1]) {
    const x = -0.297 + s * 1.153
    loft(
      [
        [x + s * 0.16, y + 2.917, z + 0.987, 0.48, 0.36, 0.075],
        [x + s * 0.15, y + 3.39, z + 0.972, 0.455, 0.356],
        [x + s * 0.135, y + 3.954, z + 0.903, 0.411, 0.404],
        [x + s * 0.12, y + 4.172, z + 0.937, 0.458, 0.434],
        [x, y + 4.468, z + 0.808, 0.365, 0.318],
        [x - s * 0.43, y + 4.634, z + 0.836, 0.282, 0.239],
      ],
      0.137,
    )
  }
  limb(stone, [-1.744, y + 3.762, z + 1.071], [-1.986, y + 4.932, z + 1.322], 0.365)
  limb(stone, [1.021, y + 3.946, z + 0.889], [2.12, y + 4.424, z + 1.295], 0.347)
  orb(light, -2.036, y + 5.067, z + 1.315, 0.392, 0.441, 0.212)
  orb(light, 2.214, y + 4.484, z + 1.302, 0.51, 0.198, 0.369)
  for (let i = -2; i < 2; i++) {
    const length = 0.24 - 0.031 * Math.abs(i)
    limb(
      light,
      [-1.995 + 0.086 * i, y + 5.181, z + 1.315],
      [-2.052 + 0.091 * i, y + 5.181 + length, z + 1.297],
      0.088,
    )
    limb(
      light,
      [2.356, y + 4.478, z + 1.351 + 0.074 * i],
      [2.361 + length, y + 4.576, z + 1.379 + 0.081 * i],
      0.085,
    )
  }
  limb(light, [-1.902, y + 4.969, z + 1.374], [-1.766, y + 5.142, z + 1.4], 0.103)
  limb(light, [2.141, y + 4.507, z + 1.421], [2.269, y + 4.667, z + 1.488], 0.114)
  // Koryun kneels in profile with his feet tucked behind him.
  const x = 1.354
  loft(
    [
      [x + 0.222, y, z + 2.22, 0.761, 0.47],
      [x + 0.21, y + 0.305, z + 2.221, 0.714, 0.436],
      [x + 0.01, y + 0.623, z + 2.156, 0.453, 0.429],
      [x, y + 1.273, z + 2.191, 0.443, 0.427],
      [x - 0.019, y + 1.936, z + 2.194, 0.412, 0.452],
      [x - 0.061, y + 2.251, z + 2.212, 0.476, 0.505],
      [x - 0.128, y + 2.496, z + 2.212, 0.312, 0.309],
      [x - 0.16, y + 2.719, z + 2.221, 0.225, 0.161],
    ],
    0.064,
  )
  face(x - 0.241, y + 2.901, z + 2.204, 0.746, -1.329, false, -0.484)
  for (const s of [-1, 1]) {
    const v = z + 2.193 + s * 0.327
    limb(stone, [x - 0.066, y + 2.273, v], [x + 0.096, y + 1.583, v + 0.088 * s], 0.371)
    limb(stone, [x + 0.109, y + 1.638, v + 0.097 * s], [x - 0.604, y + 1.96, v], 0.213)
    orb(light, x - 0.67, y + 2.004, v, 0.387, 0.173, 0.197, null, 0, 0, -0.33)
    orb(stone, x + 0.783, y + 0.239, v, 0.757, 0.421, 0.354)
  }
  const alphabet = std(0xffffff, {
    map: paint(460, 1072, (c, w, h) => {
      c.fillStyle = '#a9a79d'
      c.fillRect(0, 0, w, h)
      c.font = '700 126px "Noto Sans Armenian"'
      c.textAlign = 'center'
      for (let j = 0; j < 9; j++) {
        const row = String.fromCharCode(...[0, 1, 2, 3].map((k) => 0x531 + j * 4 + k))
        c.fillStyle = '#c9c5b9'
        c.fillText(row, w / 2, j * 117 + 107, w - 24)
        c.fillStyle = '#79796f'
        c.fillText(row, w / 2, j * 117 + 103, w - 24)
      }
    }),
  })
  // Relief bird and small banks of planting on either side of the group.
  orb(0x888983, 6.821, y + 5.044, z + 0.164, 0.98, 1.608, 0.402, null, 0, 0, 0.397)
  orb(shade, 6.607, y + 5.773, z + 0.199, 0.523, 0.478, 0.438)
  limb(stone, [6.625, y + 5.761, z + 0.291], [6.247, y + 5.652, z + 0.217], 0.157)
  for (let j = 0; j < 5; j++)
    limb(
      light,
      [6.731 + j * 0.084, y + 5.324, z + 0.363],
      [7.243 + j * 0.166, y + 4.169 + j * 0.07, z + 0.343],
      0.112,
    )
  for (const side of [-1, 1]) {
    f.box(0x7c766d, side * 7.013, y + 0.153, z + 0.818, 4.689, 0.293, 1.414)
    f.box(0x42372f, side * 7.013, y + 0.283, z + 0.818, 4.536, 0.109, 1.274)
    solid(side * 7.013, z + 0.818, 4.689, 1.414, y, 0.489)
    for (let j = 0; j < 21; j++) {
      const x = side * (4.991 + j * 0.202)
      const v = z + 0.866 + Math.sin(j * 2.134) * 0.337
      const t = 0.509 + Math.cos(2.584 * j) * 0.176
      orb([0x495830, 0x6b762b, 0x303c25][j % 3], x, y + 0.369, v, 0.61, t, 0.621)
      for (let k = -1; k <= 1; k++)
        orb(
          j % 2 ? 0xc37263 : 0xd7c7be,
          x + k * 0.171,
          y + 0.34 + t * 0.375,
          v + k * 0.064 + 0.12,
          0.104,
          0.134,
          0.123,
        )
    }
  }
  f.box(0xaaa699, -2.372, y + 3.355, z + 0.204, 1.586, 6.773, 0.431)
  f.sign(alphabet, -2.372, y + 4.813, z + 0.436, 1.571, 3.847)
  // The six scholars on the upper terrace each hold a book or scroll.
  for (const side of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const a = (7.15 + j * 3.69) * side,
        v = 1.418,
        h = 1.163
      solid(a, v, 1.99, 1.88, 0.2, 4.791)
      f.box(0x8f8b83, a, 0.711, v, 1.977, 0.996, 1.856)
      f.box(0xa9a498, a, 1.159, v, 2.096, 0.188, 1.994)
      loft(
        [
          [a, h, v, 0.613, 0.495],
          [a, h + 1.322, v, 0.552, 0.451],
          [a - 0.084 * side, h + 2.186, v, 0.517, 0.393],
          [a, h + 2.883, v, 0.637, 0.434],
          [a, h + 3.213, v, 0.672, 0.433],
          [a, h + 3.451, v, 0.284, 0.209],
          [a, h + 3.657, v, 0.213, 0.196],
        ],
        0.074,
      )
      face(a, h + 3.779, v, 0.677, -side * 0.23, j !== 1, 0.086 * j)
      for (const s of [-1, 1]) {
        const y0 = h + 2.366 + s * (j - 1) * 0.312
        limb(stone, [a + s * 0.483, h + 3.196, v], [a + s * 0.536, h + 2.343, v + 0.077], 0.352)
        limb(light, [a + s * 0.519, h + 2.347, v + 0.113], [a + 0.152 * s, y0, v + 0.527], 0.245)
      }
      box(shade, a, h + 2.487, v + 0.468, 0.65, 0.811, 0.173, null, -0.173, 0, (j - 1) * 0.226)
    }
  finish('Mashtots, Koryun and the scholars')
}

export function sculptor(stone, shade, light) {
  const pos = [],
    indices = []
  function loft(rows, folds = 0) {
    const base = pos.length / 3,
      n = 24
    for (let i = 0; i < rows.length; i++) {
      const [x, y, z, rx, rz = rx, skew = 0] = rows[i]
      for (let j = 0; j < n; j++) {
        const a = (j * TAU) / n,
          r = 1 + folds * Math.cos(7 * a + 0.6 * y)
        pos.push(x + Math.cos(a) * rx * r, y + skew * Math.sin(a), z + Math.sin(a) * rz * r)
        if (i) {
          const l = base + (i - 1) * n + j,
            k = base + (i - 1) * n + ((j + 1) % n)
          indices.push(l, l + n, k, k, l + n, k + n)
        }
      }
    }
    const top = base + (rows.length - 1) * n
    for (let i = 1; i < n - 1; i++) indices.push(base, base + i, base + i + 1, top, top + i + 1, top + i)
  }
  function limb(color, a, b, r, t = r) {
    const [x, y, z] = a,
      [u, v, w] = b
    orb(
      color,
      (x + u) / 2,
      (y + v) / 2,
      (z + w) / 2,
      r,
      Math.hypot(u - x, v - y, w - z) + r * 0.49,
      t,
      null,
      Math.atan2(w - z, Math.hypot(v - y, u - x)),
      0,
      -Math.atan2(u - x, v - y),
    )
  }
  function face(x, y, z, k, turn, beard, tilt = 0) {
    const rot = new T.Euler(tilt, turn, 0, 'YXZ')
    function shape(u, v, w, a, b, c, material = stone, roll = 0) {
      const p = new T.Vector3(u, v, w).multiplyScalar(k).applyEuler(rot)
      orb(material, x + p.x, y + p.y, z + p.z, a * k, b * k, c * k, null, tilt, turn, roll)
    }
    shape(0, 0, 0, 0.846, 1.06, 0.856)
    shape(0, 0.175, -0.045, 0.894, 0.81, 0.89, shade)
    shape(0, -0.075, 0.211, 0.724, 0.851, 0.466, light)
    shape(0, -0.101, 0.427, 0.133, 0.308, 0.179)
    shape(0, -0.231, 0.409, 0.284, 0.064, 0.081, shade)
    if (beard) shape(0, -0.365, 0.233, 0.638, 0.525, 0.529, shade)
    for (const s of [-1, 1]) {
      shape(0.405 * s, -0.056, 0.009, 0.119, 0.258, 0.149)
      shape(0.147 * s, 0.042, 0.405, 0.273, 0.091, 0.074, light, s * 0.196)
      shape(0.141 * s, -0.019, 0.417, 0.148, 0.045, 0.041, 0x686661)
      shape(0.222 * s, -0.089, 0.353, 0.201, 0.154, 0.103)
      if (beard) shape(0.097 * s, -0.2, 0.466, 0.247, 0.092, 0.105, stone, -s * 0.31)
    }
  }
  function finish(name) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    mesh(geo, std(stone, { side: T.DoubleSide, roughness: 0.941 })).name = name
  }
  return { loft, limb, face, finish }
}
