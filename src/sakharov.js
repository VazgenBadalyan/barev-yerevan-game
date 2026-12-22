import * as T from 'three'
import { box, cyl, mat, mesh, orb, rnd, std, TAU, V } from './engine.js'
import { planterRadius } from './sakharovPlan.js'

// Static copper casting. Cross sections are [height, half-width, front,
// back, centre X]. The cut across the jacket rises to meet the lifted hand.
function cast(m, sections, n = 22) {
  const points = [],
    indices = []
  for (const [j, [y, w, front, back, offset = 0]] of sections.entries()) {
    for (let i = 0; i < n; i++) {
      const t = (i * TAU) / n
      points.push(offset + w * Math.sin(t), y, back + (front - back) * (0.5 + 0.5 * Math.cos(t)))
      if (j) {
        const a = (j - 1) * n + i,
          b = (j - 1) * n + ((i + 1) % n)
        indices.push(a, b, a + n, a + n, b, b + n)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  mesh(geo, m)
}
function copper() {
  const m = std(0x595b54, { metalness: 0.54, roughness: 0.66, flatShading: true })
  const shade = 0x858378
  const ridge = (a, b, r, tint = 0xffffff) => {
    const v = V(...b).sub(V(...a)),
      p = V(...a).lerp(V(...b), 0.5)
    const e = new T.Euler().setFromQuaternion(
      new T.Quaternion().setFromUnitVectors(V(0, 1, 0), v.clone().normalize()),
      'YXZ',
    )
    orb(m, p.x, p.y, p.z, r, v.length() + r * 0.55, r, tint, e.x, e.y, e.z)
  }
  cast(m, [
    [3.01, 0.28, 0.232, -0.24],
    [3.075, 0.43, 0.261, -0.225, -0.112],
    [3.15, 0.69, 0.274, -0.259, -0.143],
    [3.3, 0.822, 0.293, -0.276, -0.096],
    [3.43, 0.824, 0.271, -0.253, -0.09],
    [3.52, 0.588, 0.225, -0.245, -0.051],
    [3.6, 0.34, 0.17, -0.219],
    [3.64, 0.24, 0.168, -0.213],
    [3.824, 0.224, 0.206, -0.174],
  ])
  cast(m, [
    [3.738, 0.01, 0.254, 0.244],
    [3.748, 0.131, 0.309, 0.102],
    [3.807, 0.209, 0.345, -0.095],
    [3.905, 0.289, 0.319, -0.18],
    [3.994, 0.302, 0.314, -0.231],
    [4.059, 0.33, 0.305, -0.267],
    [4.113, 0.33, 0.26, -0.292],
    [4.169, 0.318, 0.309, -0.315],
    [4.26, 0.315, 0.288, -0.31],
    [4.346, 0.282, 0.242, -0.288],
    [4.417, 0.227, 0.177, -0.25],
    [4.475, 0.133, 0.092, -0.166],
    [4.5, 0, -0.03, -0.03],
  ])
  cast(
    m,
    [
      [3.985, 0.017, 0.356, 0.25],
      [4.013, 0.064, 0.404, 0.222],
      [4.048, 0.048, 0.421, 0.24],
      [4.147, 0.033, 0.322, 0.247],
      [4.2, 0.038, 0.287, 0.216],
    ],
    12,
  )
  for (const s of [-1, 1]) {
    const a = (x, y, z) => [x * s, y, z]
    orb(m, ...a(0.321, 4.022, -0.005), 0.124, 0.21, 0.106)
    orb(m, ...a(0.112, 4.101, 0.253), 0.112, 0.042, 0.039, shade)
    ridge(a(0.045, 4.155, 0.299), a(0.23, 4.15, 0.209), 0.054)
    ridge(a(0.062, 4.063, 0.275), a(0.21, 4.048, 0.221), 0.043)
    ridge(a(0.061, 4.008, 0.313), a(0.155, 3.9, 0.249), 0.034)
    ridge(a(0, 3.913, 0.328), a(0.136, 3.902, 0.282), 0.022, shade)
    ridge(a(0.26, 3.525, 0.17), a(0.58, 3.367, 0.223), 0.071)
    for (let j = 0; j < 7; j++) {
      const t = 0.9 + j * 0.275
      orb(
        m,
        ...a(0.307 * Math.sin(t), 4.17 + Math.sin(2 * t) * 0.038, 0.306 * Math.cos(t)),
        0.093,
        0.212,
        0.139,
        shade,
        -0.31,
      )
    }
  }
  ridge([-0.815, 3.415, 0.125], [-0.24, 3.233, 0.284], 0.093)
  ridge([-0.42, 3.232, 0.246], [0.313, 3.158, 0.234], 0.061, shade)
  cast(
    m,
    [
      [3.102, 0.086, 0.338, 0.21, 0.677],
      [3.161, 0.184, 0.432, 0.1, 0.607],
      [3.338, 0.163, 0.443, 0.162, 0.529],
      [3.529, 0.128, 0.381, 0.193, 0.454],
      [3.68, 0.094, 0.352, 0.185, 0.374],
      [3.739, 0.03, 0.265, 0.24, 0.367],
    ],
    13,
  )
  for (let j = 0; j < 4; j++) {
    const y = 3.754 - j * 0.082,
      x = 0.135 + j * 0.042
    ridge([0.447 + j * 0.018, y - 0.165, 0.318], [x + 0.114, y - 0.04, 0.383], 0.079)
    ridge([x + 0.114, y - 0.04, 0.383], [x, y, 0.329], 0.068)
  }
}

export function sakharov() {
  const disk = (bottom, top, y, h, color) => {
    const geometry = new T.CylinderGeometry(top, bottom, h, 64)
    const { position, uv } = geometry.attributes
    for (let i = 0; i < uv.count; i++) uv.setXY(i, position.getX(i) / 4, position.getZ(i) / 4)
    const material = color === 0x40362a ? std(color) : mat.floor.clone()
    material.color.set(color)
    mesh(geometry, material, 0, y + h / 2, 0)
  }
  disk(7.19, 7.19, -0.05, 0.112, 0xd6d1cb)
  disk(5.38, 5.38, 0.063, 0.12, 0xf1ece4)
  disk(5.095, 5.095, 0.182, 0.115, 0xe2dfdb)
  disk(planterRadius, 4.04, 0.297, 0.621, 0x736e69)
  disk(3.92, 3.92, 0.898, 0.027, 0x40362a)
  for (let i = 0; i < 48; i++) {
    const a = (i * TAU) / 48
    box(
      0x796f65,
      6.295 * Math.sin(a),
      0.064,
      6.295 * Math.cos(a),
      0.016,
      0.006,
      1.79,
      undefined,
      0,
      a,
      0,
      false,
    )
    box(
      mat.floor,
      4.339 * Math.sin(a),
      0.611,
      4.339 * Math.cos(a),
      0.573,
      0.89,
      0.095,
      i % 4 === 0 ? 0xe1dace : 0xf7f4ee,
      -0.768,
      a,
    )
  }
  cyl(mat.floor, 0, 1.966, 0, 0.364, 2.108, 0, 0, 0, 0xd6c9bb)
  copper()
  for (let i = 0; i < 235; i++) {
    const a = (i * TAU) / 235,
      r = rnd(1.06, 3.79),
      x = r * Math.sin(a),
      z = r * Math.cos(a),
      h = rnd(0.22, 0.63)
    orb(
      [0x344924, 0x4c6128, 0x475a23, 0x2d451d][i % 4],
      x,
      0.97 + h * 0.28,
      z,
      0.51,
      h,
      0.56,
      undefined,
      0,
      a,
      0.22,
      true,
    )
    if (i % 2 === 0)
      for (let j = 0; j < 3; j++) {
        orb(
          [0xc54328, 0xf4cf8a, 0xe9a076][i % 3],
          x + rnd(-0.12, 0.12),
          0.94 + h * 0.78 + rnd(-0.03, 0.12),
          z + rnd(-0.13, 0.13),
          0.083,
          0.09,
          0.081,
          undefined,
          0,
          a,
          0,
          false,
        )
      }
  }
}
