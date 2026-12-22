import * as T from 'three'
const smooth = T.MathUtils.smoothstep
const { abs, cos, sin, exp } = Math
const cache = new WeakMap()

// Millimetres from the tip of the nose. Offset, bridge, inner socket, pupil,
// orbital rim and temple. The eye plane is much flatter than the underlying
// simplified heads, especially on the two long-haired scans.
const sections = [
  [-69, -22, -23, -25, -31, -45, -60],
  [-55, -21, -23, -24, -29, -38, -50],
  [-44, -20, -21, -23, -26, -33, -45],
  [-34, -16, -17, -19, -24, -30, -43],
  [-25, -17, -18, -20, -23, -29, -41],
  [-15, -18, -17, -18, -22, -28, -40],
  [-9, -10, -12, -17, -22, -28, -40],
  [0, 0, -9, -17, -22, -28, -41],
  [9, -3, -14, -21, -23, -29, -42],
  [18, -7, -19, -25, -25, -30, -42],
  [27, -12, -23, -29, -28, -33, -44],
  [34, -15, -24, -30, -29, -34, -44],
  [42, -16, -22, -26, -25, -30, -42],
  [50, -16, -19, -20, -20, -26, -41],
  [60, -18, -19, -20, -24, -30, -43],
  [80, -22, -23, -24, -27, -33, -48],
]
function interp(row, x) {
  const stops = [0, 10, 19, 32, 46, 60]
  let i = 0
  while (i < 4 && x > stops[i + 1]) i++
  return T.MathUtils.lerp(row[i + 1], row[i + 2], (x - stops[i]) / (stops[i + 1] - stops[i]))
}
function relief(x, y) {
  let i = 0
  while (i < sections.length - 2 && y > sections[i + 1][0]) i++
  const a = sections[i],
    b = sections[i + 1]
  const d = T.MathUtils.lerp(interp(a, x), interp(b, x), (y - a[0]) / (b[0] - a[0]))
  const bump = (u, v, w, h) => exp(-(((x - u) / w) ** 2 + ((y - v) / h) ** 2))
  return (
    d +
    3.1 * bump(32, 34, 12, 6) +
    1.8 * bump(33, 41, 14, 3) +
    2.5 * bump(15, -5, 5, 5) -
    2.1 * bump(10, -9, 4, 2.8) +
    1.2 * bump(9, -30, 11, 3) +
    1.2 * bump(4, -38, 14, 4) -
    1.2 * bump(5, -34, 17, 2)
  )
}

// Split shared edges once. Neighbours receive the same new vertex even
// where the resolution changes, keeping expression deformations watertight.
function refine(g, ny, nz) {
  const attrs = Object.entries(g.attributes).map(([key, a]) => [key, a, Array.from(a.array)])
  const p = g.attributes.position,
    edges = new Map(),
    triangles = []
  const area = (i) => abs(p.getX(i)) < 0.067 && abs(p.getY(i) - ny) < 0.081 && p.getZ(i) > nz - 0.063
  let count = p.count
  function split(a, b) {
    if (!area(a) || !area(b)) return -1
    const key = Math.min(a, b) * p.count + Math.max(a, b)
    if (edges.has(key)) return edges.get(key)
    edges.set(key, count)
    for (const [name, attr, list] of attrs) {
      const { itemSize: s, array: v } = attr
      for (let k = 0; k < s; k++)
        list.push(name === 'skinIndex' ? v[a * s + k] : (v[a * s + k] + v[b * s + k]) * 0.5)
    }
    return count++
  }
  const index = g.index.array
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i],
      b = index[i + 1],
      c = index[i + 2],
      ab = split(a, b),
      bc = split(b, c),
      ca = split(c, a)
    // An edge is selected only if both ends are inside, so the count is 0, 1 or 3.
    if (ab >= 0 && bc >= 0) triangles.push(a, ab, ca, ab, b, bc, ca, bc, c, ca, ab, bc)
    else if (ab >= 0) triangles.push(a, ab, c, ab, b, c)
    else if (bc >= 0) triangles.push(b, bc, a, bc, c, a)
    else if (ca >= 0) triangles.push(c, ca, b, ca, a, b)
    else triangles.push(a, b, c)
  }
  const out = new T.BufferGeometry()
  out.setIndex(triangles)
  for (const [key, a, v] of attrs)
    out.setAttribute(key, new T.BufferAttribute(new a.array.constructor(v), a.itemSize, a.normalized))
  return out
}

function sculpt(geo, ny, nz, eye, chin) {
  const g = refine(refine(geo, ny, nz), ny, nz)
  const p = g.attributes.position,
    n = g.attributes.normal
  const f = new Float32Array(p.count)
  for (let i = 0; i < p.count; i++) {
    const x = abs(p.getX(i)) * 1000,
      y = p.getY(i) - ny,
      z = p.getZ(i) - nz
    const v = y > 0 ? (34 * y) / eye : (88 * y) / chin
    const amount = (1 - smooth(x, 42, 62)) * (1 - smooth(abs(v), 45, 72)) * smooth(z, -0.062, -0.039)
    if (amount <= 0) continue
    const target = relief(x, v) * 0.001
    p.setZ(i, nz + T.MathUtils.lerp(z, target, amount * 0.84))
    f[i] = amount
  }
  // Preserve normals at UV seams and on the whole rest of the scan.
  const prior = n.clone()
  g.computeVertexNormals()
  const normal = new T.Vector3(),
    from = new T.Vector3()
  for (let i = 0; i < p.count; i++) {
    const a = from.fromBufferAttribute(prior, i)
    normal.fromBufferAttribute(n, i)
    if (normal.z < 0) normal.copy(a)
    a.lerp(normal, f[i] * 0.62).normalize()
    n.setXYZ(i, a.x, a.y, a.z)
  }
  return g
}

// A single indexed mesh per haircut. Follow the tangent of the scanned
// scalp, then taper the ends back in. The tips break up the silhouette.
function locks(geo, style, ny, nz) {
  const long = style === 0 || style === 5
  const { position, normal } = geo.attributes
  const vertices = [],
    colors = [],
    indices = [],
    normals = []
  const rand = (k) => {
    const a = sin(k * 321.654 + style * 42.7) * 12731.23
    return a - Math.floor(a)
  }
  const roots = []
  for (let i = 0; i < position.count; i++) {
    const x = abs(position.getX(i)),
      h = position.getY(i) - ny,
      z = position.getZ(i) - nz
    if (h > 0.115 || (h > 0.059 && z < -0.089) || (long && x > 0.091 && h > -0.125)) roots.push(i)
  }
  if (!roots.length) return
  const tone = new T.Color(style === 4 ? 0x94877e : style === 5 ? 0x452b22 : 0x2f201a)
  for (let k = 0; k < (long ? 680 : 490); k++) {
    const i = roots[Math.floor(rand(k * 33 + 9) * roots.length)]
    const o = new T.Vector3().fromBufferAttribute(position, i)
    const n = new T.Vector3().fromBufferAttribute(normal, i).normalize()
    const s = o.x > 0 ? 1 : -1
    const sweep = long
      ? new T.Vector3(s * 0.29, -0.85, -0.18 + 0.32 * sin(o.y * 40))
      : new T.Vector3(-0.78, 0.04, -0.82)
    sweep.projectOnPlane(n).normalize()
    const across = n.clone().cross(sweep).normalize()
    const l = (0.015 + rand(k + 33) * 0.022) * (long ? 1.18 : 0.77)
    const lift = 0.003 + rand(k + 15) * 0.004
    const w = 0.00016 + rand(k + 73) * 0.00052
    const mix = 0.52 + rand(k + 9) * 0.74
    for (let strand = 0; strand < 3; strand++) {
      const at = vertices.length / 3
      for (let j = 0; j <= 6; j++) {
        const t = j / 6,
          arc = sin(Math.PI * t)
        const p = o
          .clone()
          .addScaledVector(sweep, t * l)
          .addScaledVector(n, lift * arc - 0.0014 - 0.007 * t * t)
          .addScaledVector(across, 0.0021 * (strand - 1) + 0.0027 * sin(k + t * 5) * t)
        const radius = w * (1 - 0.981 * t * t) * (strand === 0 ? 0.24 : 1)
        for (const sign of [-1, 1]) {
          vertices.push(
            ...p
              .clone()
              .addScaledVector(across, radius * sign)
              .toArray(),
          )
          colors.push(
            ...tone
              .clone()
              .multiplyScalar(mix * (0.62 + 0.35 * arc + 0.08 * strand))
              .toArray(),
          )
          normals.push(
            ...n
              .clone()
              .addScaledVector(across, sign * 0.29)
              .addScaledVector(sweep, 0.41 * (t - 0.5))
              .normalize()
              .toArray(),
          )
        }
        const a = at + j * 2
        if (j) indices.push(a - 2, a, a - 1, a, a + 1, a - 1)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setIndex(indices)
  for (const [name, v] of [
    ['position', vertices],
    ['color', colors],
    ['normal', normals],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(v, 3))
  g.translate(0, -0.632, 0.01)
  return g
}

const hairMaterial = new T.MeshStandardMaterial({ vertexColors: true, side: T.FrontSide, roughness: 0.89 })
export function portraitDetail(body, head, n, nose, shape) {
  const original = body.geometry
  let strands, chain
  return (on) => {
    if (!on) {
      body.geometry = original
      if (strands) strands.visible = false
      if (chain) chain.visible = false
      return
    }
    if (!cache.has(original))
      cache.set(original, {
        face: sculpt(original, ...nose, shape[0], shape[1]),
        hair: locks(original, n, ...nose),
      })
    const { face, hair } = cache.get(original)
    body.geometry = face
    if (hair && !strands) {
      strands = new T.Mesh(hair, hairMaterial)
      head.add(strands)
    }
    if (strands) strands.visible = true
    if (n === 0) {
      if (!chain) {
        chain = new T.Group()
        const chest = head.parent
        const points = [
          [0, 0.554, 0.066],
          [0.014, 0.564, 0.059],
          [0.023, 0.574, 0.054],
          [0.034, 0.593, 0.054],
          [0.048, 0.611, 0.042],
          [0.051, 0.62, 0.01],
        ]
        const line = points
          .slice(1)
          .reverse()
          .map(([x, y, z]) => [-x, y, z])
          .concat(points)
        const gold = new T.MeshStandardMaterial({ color: 0xeac687, metalness: 0.55, roughness: 0.28 })
        const pendant = new T.Mesh(new T.SphereGeometry(0.007, 12, 8), gold)
        pendant.scale.set(0.85, 1.27, 0.67)
        pendant.position.set(0, 0.549, 0.069)
        const path = new T.CatmullRomCurve3(line.map((v) => new T.Vector3(...v)))
        chain.add(new T.Mesh(new T.TubeGeometry(path, 36, 0.00124, 6, false), gold), pendant)
        chain.position.set(0, -0.35, 0.024)
        chest.add(chain)
      }
      chain.visible = true
    }
  }
}
