import * as T from 'three'
import { TAU, mat, mesh, orb, box, paint, std, solid } from './engine.js'
import { figure, granite } from './sightcentreMonuments.js'
import { lawnGreen } from './cascadeGarden.js'
import { courtLawn, matenadaranFloor } from './sightcentrePlan.js'
import { pavingMesh } from './sightcentrePaving.js'
import { stage, streetLevel, wallLine } from './matenadaranPlan.js'

// Mesrop Mashtots and his pupil Koryun before the wall with the alphabet, by
// Ghukas Chubaryan. Statue, wall and slab are one basalt.
export function sculptures(f) {
  const y = streetLevel,
    z = wallLine,
    x = -0.3
  // The slab with the letters, the seat and the low step under both figures.
  const rough = granite(0x83878a, 4), plain = granite(0x7e8285, 2)
  box(rough, x - 2.32, y + 3.33, z + 0.42, 1.63, 6.66, 0.86)
  box(plain, x - 0.5, y + 0.55, z + 1.36, 3.05, 1.1, 2.72)
  // Four columns of nine letters, cut into the stone: light from the left.
  const alphabet = std(0xffffff, {
    transparent: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    map: paint(460, 1072, (c, w) => {
      c.font = '600 104px "Noto Sans Armenian"'
      c.textAlign = 'center'
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 9; j++) {
          const letter = String.fromCharCode(0x531 + i * 9 + j), at = [w * (0.14 + i * 0.24), j * 117 + 98]
          c.fillStyle = 'rgba(222,222,214,.55)'
          c.fillText(letter, at[0] + 3, at[1] + 3, w * 0.22)
          c.fillStyle = 'rgba(60,61,58,.88)'
          c.fillText(letter, ...at, w * 0.22)
        }
    }),
  })
  f.sign(alphabet, x - 2.32, y + 4.72, z + 0.866, 1.5, 3.72)
  figure('mashtots', x, y + 1.09, z + 1.02, { scale: 3.68, title: 'Mashtots' })
  figure('koryun', x + 1.86, y + stage.rise, z + 2.3, { scale: 2.78, yaw: -1.42, title: 'Koryun' })
  figure('eagle', x + 5.4, y + 5.35, z + 0.07, { title: 'Relief of the shield and the eagle' })
  // The first words written in Armenian letters: "To know wisdom and
  // instruction; to perceive the words of understanding."
  const words = std(0xffffff, {
    transparent: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    map: paint(1400, 270, (c, w) => {
      c.font = '500 92px "Noto Sans Armenian"'
      c.textAlign = 'right'
      ;['ՃԱՆԱՉԵԼ ԶԻՄԱՍՏՈՒԹԻՒՆ ԵՒ', 'ԶԽՐԱՏ ԻՄԱՆԱԼ ԶԲԱՆՍ ՀԱՆՃԱՐՈՅ'].forEach((line, j) => {
        for (const [d, color] of [[2.5, 'rgba(222,222,214,.5)'], [0, 'rgba(60,61,58,.85)']]) {
          c.fillStyle = color
          c.fillText(line, w - 40 - j * 60 + d, 104 + j * 122 + d, w - 90)
        }
      })
    }),
  })
  f.sign(words, -6.86, y + 5.42, z + 0.086, 5.5, 1.06)
  pavingMesh('Court of the Matenadaran', matenadaranFloor(y))
  // Two sloping lawns between the stage, the pale kerbs and the wall.
  const turf = mat.grass.clone()
  turf.color.multiply(lawnGreen)
  turf.onBeforeCompile = mat.grass.onBeforeCompile
  for (const s of [-1, 1]) {
    const pts = courtLawn.map(([a, b]) => new T.Vector2(s * a, b))
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pts.flatMap((p) => [p.x, y + 0.36 + 0.13 * (17.1 - p.y), p.y]), 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(pts.flatMap((p) => [p.x / 3, p.y / 3]), 2))
    if (T.ShapeUtils.isClockWise(pts)) g.setIndex(T.ShapeUtils.triangulateShape([...pts].reverse(), []).flatMap(([a, b, c]) => [a, c, b].map((k) => pts.length - 1 - k)))
    else g.setIndex(T.ShapeUtils.triangulateShape(pts, []).flatMap(([a, b, c]) => [a, c, b]))
    g.computeVertexNormals()
    mesh(g, turf, 0, 0, 0, false).name = 'Lawn beside Mashtots'
    solid(s * 6.95, z + 1.2, 5.3, 2.4, y, 0.6)
    solid(s * 7.75, z + 3.2, 1.9, 1.8, y, 0.5)
    // Lamps that light the group from below at night.
    f.box(0xd9d9d3, s * 5.9, y + stage.rise + 0.2, z + 4.3, 0.3, 0.4, 0.32)
  }
  // The six scholars on the upper terrace each hold a book or scroll.
  const foot = granite(0x85888a, 1)
  for (const side of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const a = (7.15 + j * 3.69) * side,
        v = 1.418
      solid(a, v, 1.99, 1.88, 0.2, 4.791)
      box(foot, a, 0.711, v, 1.977, 0.996, 1.856)
      figure('scholar' + (side > 0 ? j : (j + 1) % 3), a, 1.2, v, { scale: 2.05, yaw: side * -0.12, title: 'Scholar' })
    }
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
