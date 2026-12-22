// Open structures built into the same vertex buffers as the surrounding
// houses. The plan also supplies the exact solid parts to the physics grid.
const iron = 0x34403e,
  brass = 0xb87c49,
  light = 0xffecc7
export function pavilion(f, plan) {
  const { id, bus, gazebo, site, points, items, eave, top } = plan
  const wood = [0xad6c40, 0x975033, 0x96633b, 0x92563c][id % 4]
  const trim = bus ? 0x274257 : gazebo ? 0x413b34 : iron
  const tin = bus ? 0x76969e : gazebo ? 0x3c7169 : [0x8e493a, 0x52675d, 0x7a5c53][id % 3]
  const at = (x, y, z) => {
    const p = site.world(x, z)
    return [p.x, y, p.z]
  }
  const quad = (v, color, shade = 0.88, kind = 21) => f.quad(v, kind, color, null, shade)
  function block(x, lo, z, w, h, d, c, turn = 0, kind = 21) {
    const a = Math.cos(turn),
      b = Math.sin(turn)
    const ring = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => [x + (a * w * i - b * d * j) / 2, z + (b * w * i + a * d * j) / 2])
    const base = ring.map(([x, z]) => at(x, lo, z)),
      lid = ring.map(([x, z]) => at(x, lo + h, z))
    quad(lid, c, 1, kind)
    quad(base, c, 0.56, kind)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      quad([base[i], base[j], lid[j], lid[i]], c, 0.78, kind)
    }
  }
  // The hips follow the original roof polygon, including the eight-sided
  // shelter in the Vernissage area. Thin standing seams cast real shadows.
  const pt = (v, y, t = 1) => at(v.x * t, y, v.z * t)
  const peak = at(0, top, 0)
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length]
    const end = (v) => pt(v, eave, 1.062)
    const p = end(a),
      q = end(b)
    quad([p, q, peak, peak], tin, i % 2 ? 0.84 : 0.67)
    quad([p, q, pt(b, eave - 0.166, 1.062), pt(a, eave - 0.166, 1.062)], trim)
    quad(
      [
        pt(a, eave - 0.166, 1.062),
        pt(b, eave - 0.166, 1.062),
        at(0, eave - 0.166, 0),
        at(0, eave - 0.166, 0),
      ],
      bus ? 0xdccaaa : wood,
      0.53,
    )
    const dx = b.x - a.x,
      dz = b.z - a.z,
      n = Math.ceil(Math.hypot(dx, dz) / (gazebo ? 0.706 : 1.25))
    for (let j = 0; j < n; j++) {
      const u = { x: a.x + (dx * j) / n, z: a.z + (dz * j) / n }
      const v = { x: u.x + (dx * 0.041) / n, z: u.z + (dz * 0.041) / n }
      quad(
        [
          pt(u, eave + 0.018, 1.061),
          pt(v, eave + 0.018, 1.061),
          at(0, top + 0.017, 0),
          at(0, top + 0.017, 0),
        ],
        trim,
      )
    }
    block(
      (a.x + b.x) * 0.507,
      eave - 0.228,
      (a.z + b.z) * 0.507,
      Math.hypot(dx, dz) * 1.034,
      0.091,
      0.144,
      trim,
      Math.atan2(dz, dx),
    )
  }
  if (gazebo) {
    block(0, top, 0, 0.104, 0.29, 0.104, brass)
    block(0, top + 0.24, 0, 0.19, 0.08, 0.19, trim)
  }
  for (const item of items) {
    const { x, z, y, top: hi, kind, angle: a } = item,
      w = item.w * 2,
      d = item.d * 2
    const part = (u, dy, v, width, height, depth, col, material = 21) =>
      block(
        x + u * Math.cos(a) - v * Math.sin(a),
        y + dy,
        z + u * Math.sin(a) + v * Math.cos(a),
        width,
        height,
        depth,
        col,
        a,
        material,
      )
    if (kind === 'post') {
      part(0, -0.156, 0, w, hi - y - 0.016, d, trim)
      part(0, -0.089, 0, w + 0.083, 0.334, d + 0.083, 0xbcb2a7, 27)
      for (const dy of [0.267, hi - y - 0.361])
        part(0, dy, 0, w + 0.055, 0.097, d + 0.055, bus ? 0xe9c278 : wood)
    } else if (kind === 'table' || kind === 'bench') {
      const table = kind === 'table'
      const n = table ? 6 : 4,
        height = table ? 0.757 : 0.437
      for (let j = 0; j < n; j++)
        part(
          0,
          height - 0.051,
          d * ((j + 0.5) / n - 0.5),
          w,
          0.051,
          d / n - 0.012,
          j % 3 === 2 ? brass : wood,
        )
      for (const side of [-1, 1]) {
        const u = side * w * 0.374
        part(u, -0.268, 0, 0.109, height + 0.251, 0.109, trim)
        part(u, height - 0.126, 0, 0.116, 0.078, d - 0.017, trim)
        if (!table) part(u, 0.29, -0.178, 0.052, 0.564, 0.069, trim)
      }
      if (!table)
        for (let j = 0; j < 3; j++) part(0, 0.529 + j * 0.116, -0.137, w, 0.094, 0.049, j % 2 ? brass : wood)
    } else if (kind === 'shelterBack') {
      part(0, 0.194, 0, w, hi - y - 0.451, 0.07, 0x657f89, 29)
      for (const s of [-2, -1, 0, 1, 2]) part((w * s) / 5, 0, 0.026, 0.06, hi - y - 0.178, 0.093, iron)
      for (const dy of [0.187, 0.864, 1.092, hi - y - 0.412]) part(0, dy, 0.048, w, 0.063, 0.08, iron)
      part(1.881, 1.197, 0.105, 0.869, 1.058, 0.055, 0xe9e4d8)
      part(1.881, 2.101, 0.153, 0.88, 0.155, 0.039, 0x3279a9)
      for (let i = 0; i < 10; i++)
        part(1.877, 1.278 + 0.075 * i, 0.154, 0.702, 0.021, 0.03, i % 2 ? trim : 0x9f6961)
      part(0, hi - y - 0.189, 0.802, 3.941, 0.076, 0.149, light, 31)
      part(0, hi - y - 0.602, 1.539, 5.994, 0.399, 0.125, trim)
      for (const s of [-1, 1]) part(s * 2.466, hi - y - 0.541, 1.612, 0.62, 0.298, 0.024, 0x257bc1)
    } else if (kind === 'bin') {
      part(0, -0.134, 0, w, 0.732, d, iron)
      part(0, 0.588, 0, w + 0.035, 0.079, d + 0.041, brass)
      part(0, 0.659, 0, w - 0.062, 0.02, d - 0.053, 0x191e1e)
    }
  }
}
