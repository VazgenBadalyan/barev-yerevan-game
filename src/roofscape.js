// Pick the largest inscribed circle of the triangulated footprint. The
// average of the vertices often falls outside L-shaped apartment blocks.
export function roofSpace(pts, triangles) {
  let best = null
  const len = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
  for (const face of triangles) {
    const [a, b, c] = face.map((i) => pts[i])
    const A = len(b, c),
      B = len(c, a),
      C = len(a, b),
      p = A + B + C
    const r = Math.abs((b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z)) / p
    if (r < 1.15 || !Number.isFinite(r) || (best && best.r >= r)) continue
    best = {
      x: (a.x * A + b.x * B + c.x * C) / p,
      z: (a.z * A + b.z * B + c.z * C) / p,
      r,
      angle: Math.atan2(a.z - b.z, b.x - a.x),
    }
  }
  return best
}
// h is the height of the house: below five floors nobody built a lift.
export function rooftop(pts, triangles, id, top, add, f, h = 30) {
  const site = roofSpace(pts, triangles)
  if (!site) return
  const { x, z, r, angle } = site
  const dark = 0x4a4843,
    trim = 0xb6a89c
  const unit = (y, w, h, d, col) => add(x, top + y, z, w, h, d, angle, col)
  if (id % 4 === 1 && r > 2.43) {
    // Tilted solar collectors and their silver header tank.
    for (let j = -2; j <= 2; j++) {
      const u = x + j * 0.64
      f.quad(
        [
          [u - 0.31, top + 0.19, z + 0.86],
          [u + 0.31, top + 0.19, z + 0.86],
          [u + 0.31, top + 1.13, z - 0.86],
          [u - 0.31, top + 1.13, z - 0.86],
        ],
        21,
        0x304b5f,
      )
      add(u, top + 0.53, z - 0.78, 0.052, 1.066, 0.05, 0, trim)
    }
    add(x, top + 1.27, z - 0.85, 3.36, 0.33, 0.37, 0, 0xc9c9bd)
    add(x, top + 0.19, z + 0.855, 3.33, 0.083, 0.093, 0, dark)
  } else if (r > 2.73 && id % 3 === 0 && h > 13.5) {
    unit(1.03, 3.48, 2.08, 3.12, 0x968474)
    unit(2.11, 3.68, 0.148, 3.29, dark)
    unit(2.42, 0.69, 0.51, 0.64, trim)
    unit(2.711, 0.83, 0.11, 0.79, dark)
  } else {
    const h = 0.76 + (id % 6) * 0.138
    unit(h / 2, 1.16, h, 0.726, id % 2 ? 0x936757 : 0x95897d)
    unit(h + 0.084, 1.245, 0.243, 0.767, 0x504d45)
    unit(h + 0.228, 1.39, 0.084, 0.912, trim)
    if (id % 5 === 2) {
      unit(h + 1.75, 0.057, 3.19, 0.057, dark)
      for (let i = 0; i < 3; i++) unit(h + 2.52 + i * 0.356, 1.65 - 0.31 * i, 0.042, 0.049, dark)
    }
  }
}
