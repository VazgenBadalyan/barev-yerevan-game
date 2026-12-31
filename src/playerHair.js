import * as T from 'three'

// Grow groups of tapered ribbons directly from the scanned hair surface.
// The shared roots keep flyaways attached through turns of the head.
export const strands = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.69, side: T.DoubleSide })
export function playerHair(head, geometry, rnd) {
  const { position, normal } = geometry.attributes
  const candidates = []
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i),
      z = position.getZ(i)
    if (y > 0.863 - 0.033 * T.MathUtils.smoothstep(-z, 0.025, 0.105) && normal.getY(i) > -0.48)
      candidates.push(i)
  }
  const vertices = [],
    colors = [],
    indices = [],
    normals = []
  const { sin, cos, PI } = Math
  const V = (...args) => new T.Vector3(...args)
  const tone = new T.Color(0x261a17)
  // Five samples per tuft, preserving the subsequent seeded city layout.
  for (let i = 0; i < 104; i++) {
    const id = candidates[Math.floor(rnd() * candidates.length)]
    const root = V()
      .fromBufferAttribute(position, id)
      .sub(V(0, 0.657, -0.013))
    const n = V().fromBufferAttribute(normal, id).normalize()
    const sweep = V(-0.63 + 1.9 * root.x, 0.37, -1)
      .projectOnPlane(n)
      .normalize()
    const across = n.clone().cross(sweep).normalize()
    const length = rnd(0.022, 0.044),
      lift = rnd(0.004, 0.011),
      width = rnd(0.0015, 0.0041),
      tint = rnd(0.36, 1.15)
    for (let k = 0; k < 5; k++) {
      let offset = vertices.length / 3
      const seed = i * 95.175 + k * 2.92
      for (let j = 0; j <= 7; j++) {
        const t = j / 7,
          arc = sin(PI * t)
        const a = seed + 6 * t
        const h = (lift + 0.003 * cos(seed)) * (0.67 * arc + 0.47 * t) - 0.0018 - 0.01 * t * t
        const mid = root
          .clone()
          .addScaledVector(sweep, t * length * (1 + 0.2 * sin(seed)))
          .addScaledVector(across, 0.004 * (k - 2) + 0.003 * sin(a) + 0.003 * t * cos(seed))
          .addScaledVector(n, h)
        const axis = across.clone().addScaledVector(n, 0.32 * cos(a))
        const dir = n
          .clone()
          .addScaledVector(sweep, -0.45 * cos(t * PI))
          .addScaledVector(across, -0.32 * cos(a))
          .normalize()
        const radius = width * (k === 4 ? 0.17 : 1) * (0.7 + 0.3 * arc) * (1 - 0.98 * t ** 3)
        for (const side of [-1, 1]) {
          vertices.push(
            ...mid
              .clone()
              .addScaledVector(axis, radius * side)
              .toArray(),
          )
          colors.push(
            ...tone
              .clone()
              .multiplyScalar(tint * (0.69 + 0.41 * arc + 0.13 * cos(seed)))
              .toArray(),
          )
          normals.push(
            ...dir
              .clone()
              .addScaledVector(across, 0.16 * side)
              .normalize()
              .toArray(),
          )
        }
        if (j) {
          const p = offset + 2 * j
          indices.push(p - 2, p, p + 1, p - 2, p + 1, p - 1)
        }
      }
    }
  }
  const geo = new T.BufferGeometry()
  for (const [key, values] of [
    ['position', vertices],
    ['normal', normals],
    ['color', colors],
  ])
    geo.setAttribute(key, new T.Float32BufferAttribute(values, 3))
  geo.setIndex(indices)
  const hair = new T.Mesh(
    geo,
    strands(),
  )
  hair.name = 'Swept hair'
  head.add(hair)
  return hair
}
