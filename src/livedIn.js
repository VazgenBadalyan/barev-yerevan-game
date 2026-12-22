// Small alterations made by individual households. All dimensions are
// facade-local. Nothing here creates new meshes or changes the walking path.
const sides = [-1, 1]
export function condenser(f, add, x, y, z) {
  add(x, y, z + 0.181, 0.768, 0.536, 0.368, 0xe6e0d2)
  for (let i = -4; i <= 4; i++) {
    const half = Math.sqrt(0.209 ** 2 - (i * 0.044) ** 2)
    f.panel(x - 0.086, y + i * 0.044 - 0.018, y + i * 0.044 + 0.018, z + 0.369, half * 2, 0x545957, 21)
  }
  f.panel(x + 0.261, y + 0.063, y + 0.122, z + 0.37, 0.151, 0x53777d, 21)
  for (const k of sides) add(x + k * 0.263, y - 0.288, z + 0.208, 0.051, 0.053, 0.416, 0x584f43)
}
export function enclosed(f, add, x, y, w, d, high, seed) {
  const joinery = [0x755448, 0xebe2d4, 0x786752, 0xe3d9c8, 0x53716b][seed % 5]
  const skirt = [0xd0b69e, 0xb07055, 0xe0ccac, 0x7c5c49, 0xb5aca0, 0x8f9999][seed % 6]
  const sill = y + 0.89,
    mid = (sill + high) * 0.5,
    h = high - sill
  add(x, y + 0.49, d / 2, w, 0.821, d, skirt)
  add(x, high + 0.061, d / 2, w + 0.07, 0.123, d + 0.136, 0x766e64)
  add(x, sill, d, w + 0.054, 0.097, 0.137, joinery)
  f.panel(x, sill, high, d, w, 0xb7c8d2, 6 + (seed % 6), 0.79)
  // The returns are glazed too, visible lengthwise from a moving car.
  for (const k of sides) {
    const a = x + (k * w) / 2
    f.quad(
      [
        [a, sill, 0],
        [a, sill, d],
        [a, high, d],
        [a, high, 0],
      ],
      6 + ((seed + 1) % 6),
      0xa2aeb6,
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
      0.75,
    )
    add(a, mid, d * 0.46, 0.072, h, 0.075, joinery)
  }
  const n = Math.min(6, Math.max(3, Math.round(w / 0.81)))
  for (let j = 0; j <= n; j++) add(x + w * (j / n - 0.5), mid, d + 0.023, 0.07, h, 0.083, joinery)
  add(x, high - 0.34, d + 0.051, w, 0.058, 0.051, joinery)
  if (seed % 4 === 2 && w > 2.2) condenser(f, add, x - w * 0.27, y + 0.51, d)
}
export function balconyLife(f, add, x, y, w, d, seed) {
  if (w < 1.55) return
  const role = seed % 11
  if (role <= 2) {
    const span = Math.min(w * 0.77, 1.72)
    add(x, y + 0.925, d + 0.139, span, 0.228, 0.299, [0x964832, 0x815337, 0x435a50][role])
    for (let i = 0; i < 5; i++) {
      const u = x + (i - 2) * span * 0.194
      const fall = (i * 19 + seed) % 7
      add(
        u,
        y + 1.075 - fall * 0.017,
        d + 0.239,
        span * 0.24,
        0.177 + 0.042 * fall,
        0.28,
        fall % 2 ? 0x425932 : 0x556f31,
        0.15 * (i - 2),
      )
      add(u + 0.038, y + 1.137, d + 0.382, 0.137, 0.107, 0.128, fall % 2 ? 0xc2322b : 0xdf8780, 0.75 * i)
      if (fall === 5) add(u, y + 0.767, d + 0.333, 0.123, 0.52, 0.111, 0x4e6337, -0.15)
    }
  } else if (role === 3 || role === 4) {
    // A suspended steel line with a shallow sag. Clothes have folds,
    // individual hems and clips, visible on both sides.
    const span = Math.min(w * 0.9, 3.41),
      count = Math.floor(span / 0.53)
    const line = (u) => y + 1.732 + 0.092 * ((2 * u) / span) ** 2
    for (const k of sides) add(x + k * span * 0.5, y + 1.399, d + 0.107, 0.03, 0.94, 0.032, 0x454641)
    const colors = [0xe8e2d6, 0x93b1bf, 0xb87561, 0xe8dbbb, 0x394355, 0xcbc8bd]
    for (let i = 0; i < count; i++) {
      const left = span * (i / count - 0.5),
        width = span / count,
        center = left + width / 2
      const drop = 0.55 + 0.074 * ((i * 5 + seed) % 6)
      add(
        x + center,
        line(center),
        d + 0.107,
        width + 0.025,
        0.018,
        0.024,
        0x393734,
        Math.atan2(line(left + width) - line(left), width),
      )
      const end = (j, top) => {
        const u = left + width * (0.052 + j * 0.221)
        return [
          x + u,
          line(u) - (top ? 0 : drop - 0.017 * (j % 2)),
          d + 0.129 + (top ? 0 : 0.077) + 0.039 * (j % 2),
        ]
      }
      for (let j = 0; j < 4; j++)
        f.quad([end(j, 0), end(j + 1, 0), end(j + 1, 1), end(j, 1)], 21, colors[(seed + i) % 6], null, 0.88)
      add(x + center - 0.11, line(center), d + 0.171, 0.033, 0.088, 0.042, 0xb88a56)
    }
  } else if (role === 5 && w > 2.05) condenser(f, add, x + w * 0.25, y + 0.507, d + 0.046)
  else if (role === 6) {
    const cloth = [0xb98566, 0x987454, 0x507062][seed % 3]
    f.quad(
      [
        [x - w / 2, y + 2.01, d + 0.22],
        [x + w / 2, y + 2.01, d + 0.22],
        [x + w / 2, y + 2.434, 0],
        [x - w / 2, y + 2.434, 0],
      ],
      21,
      cloth,
    )
    add(x, y + 1.93, d + 0.22, w, 0.172, 0.056, cloth)
    add(x, y + 1.876, d + 0.249, w, 0.019, 0.021, 0xf7deb1)
  }
}
