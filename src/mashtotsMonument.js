import * as T from 'three'
import { TAU, mesh, orb, std } from './engine.js'

// Simple clay for the older monuments of the city. The group of Mashtots and Koryun is
// made in matenadaranStatues.js.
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
