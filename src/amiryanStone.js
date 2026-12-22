// Stonework on the first block off Republic Square. All dimensions are
// local metres. Use the existing masonry atlas and one batch per wall,
// including the reveals, rather than an object per mullion or arch stone.
export const sides = [-1, 1]
export const iron = 0x332f2e,
  gold = 0xd4aa67,
  linen = 0xeee1cb
export function row(n, span, draw, center = 0) {
  for (let j = 0; j < n; j++) draw(center + span * ((j + 0.5) / n - 0.5), j)
}
export function band(f, x, y, z, w, h, tone) {
  f.panel(x, y - h / 2, y + h / 2, z, w, tone, 21)
}
// A projecting course with a visible underside, ends and top. No back face.
export function ledge(f, x, y, z, w, h, depth, tone, kind = 21) {
  const a = x - w / 2,
    b = x + w / 2,
    lo = y - h / 2,
    hi = y + h / 2,
    r = z - depth
  f.panel(x, lo, hi, z, w, tone, kind, 0.92)
  for (const u of [a, b])
    f.quad(
      [
        [u, lo, z],
        [u, hi, z],
        [u, hi, r],
        [u, lo, r],
      ],
      kind,
      tone,
      null,
      0.59,
    )
  for (const v of [hi, lo])
    f.quad(
      [
        [a, v, z],
        [b, v, z],
        [b, v, r],
        [a, v, r],
      ],
      kind,
      tone,
      null,
      v === lo ? 0.43 : 0.86,
    )
}
export function column(f, x, bottom, top, z, r, tint) {
  const v = (j, y, sc) => [
    x + sc * r * Math.cos((j * Math.PI) / 8),
    y,
    z + sc * r * Math.sin((j * Math.PI) / 8),
  ]
  for (const [lo, hi, rl, rh] of [
    [bottom, bottom + 0.291, 1.17, 1.17],
    [bottom + 0.291, bottom + 0.463, 1.19, 1],
    [bottom + 0.463, top - 0.436, 1, 0.872],
    [top - 0.436, top - 0.156, 0.884, 1.293],
    [top - 0.156, top, 1.314, 1.314],
  ]) {
    for (let i = 0; i < 16; i++)
      f.quad(
        [v(i, lo, rl), v(i + 1, lo, rl), v(i + 1, hi, rh), v(i, hi, rh)],
        1,
        tint,
        null,
        0.881 + 0.103 * Math.sin(i * 0.393),
      )
  }
}
export function crown(f, x, top, width, edge, depth = 0.43) {
  band(f, x, top - 0.62, 0.12, width, 0.24, 0x68493c)
  f.panel(x, top - 0.6, top - 0.29, 0.158, width, linen, 3)
  ledge(f, x, top - 0.19, depth, width + 0.07, 0.27, depth, edge)
  ledge(f, x, top - 0.026, depth + 0.049, width + 0.12, 0.089, depth + 0.05, 0x745242)
}
export function casement(f, x, base, w, h, z, seed, paint = linen, glass = 0xaabcce) {
  f.panel(x, base - 0.085, base + h + 0.12, z, w + 0.21, 0x584944, 21, 0.62)
  f.panel(x, base, base + h, z + 0.018, w, glass, 6 + (seed % 6), 0.64)
  for (const u of [-0.49, 0.106, 0.49]) f.panel(x + u * w, base, base + h, z + 0.042, 0.053, paint, 21)
  for (const t of [0, 0.74, 1]) band(f, x, base + h * t, z + 0.042, w, 0.056, paint)
  ledge(f, x, base - 0.055, z + 0.134, w + 0.28, 0.11, 0.16, 0xcbab92)
}
// Draw a round head in three planes. A dark recess at the back, a
// vaulted soffit and the keyed stone surround at the face of the wall.
export function opening(f, x, lo, spring, r, rise, z, thick, tint, depth = 0.15, inside = 0x3c312f) {
  const back = z - depth
  f.panel(x, lo, spring + 0.003, back, r * 2, inside, 21, 0.58)
  for (const s of sides) {
    const u = x + s * r
    f.quad(
      [
        [u, lo, z],
        [u, spring, z],
        [u, spring, back],
        [u, lo, back],
      ],
      1,
      tint,
      null,
      0.34,
    )
    f.panel(u + s * thick * 0.5, lo, spring, z, thick, tint, 1)
    band(f, u + s * thick * 0.5, spring - 0.074, z + 0.028, thick + 0.104, 0.142, linen)
  }
  const pt = (a, rim, d) => [x + (r + rim) * Math.cos(a), spring + (rise + rim) * Math.sin(a), d]
  const n = r > 1.9 ? 21 : 13
  for (let j = 0; j < n; j++) {
    const a = (j * Math.PI) / n,
      b = ((j + 1) * Math.PI) / n,
      p = pt(a, 0, back),
      q = pt(b, 0, back)
    f.quad([p, q, [q[0], spring, back], [p[0], spring, back]], 21, inside, null, 0.65)
    f.quad([pt(a, 0, z), pt(b, 0, z), q, p], 1, tint, null, 0.34)
    const t = thick * (j === (n - 1) / 2 ? 1.24 : 1)
    f.quad([pt(a, 0, z), pt(b, 0, z), pt(b, t, z), pt(a, t, z)], 1, tint, null, j % 2 ? 0.84 : 1)
  }
}
// Cut balusters with a round waist and flared ends. A single strip of
// narrow quads under each rail, with real gaps to the doors behind it.
export function balustrade(f, x, y, z, w, color, h = 0.77) {
  const n = Math.max(4, Math.round(w / 0.24))
  ledge(f, x, y + 0.034, z + 0.04, w + 0.16, 0.137, 0.23, color)
  ledge(f, x, y + h, z + 0.056, w + 0.17, 0.124, 0.216, color)
  row(
    n,
    w,
    (u) => {
      for (const [a, b, p, q] of [
        [0.1, 0.32, 0.066, 0.098],
        [0.32, 0.78, 0.098, 0.041],
        [0.78, 0.96, 0.041, 0.084],
      ])
        f.quad(
          [
            [u - p, y + a * h, z],
            [u + p, y + a * h, z],
            [u + q, y + b * h, z],
            [u - q, y + b * h, z],
          ],
          21,
          color,
          null,
          0.72,
        )
    },
    x,
  )
}
