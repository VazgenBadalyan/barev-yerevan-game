// Curves and outlines for the designs in tools/street-car-designs.mjs.
// ---------------------------------------------------------------- curves
// A smooth line through points that never overshoots them.
export function curve(points) {
  const p = [...points].sort((a, b) => a[0] - b[0]), n = p.length, d = [], m = []
  for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]))
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]))
  return (x) => {
    if (x <= p[0][0]) return p[0][1]
    if (x >= p[n - 1][0]) return p[n - 1][1]
    let i = 0
    while (x > p[i + 1][0]) i++
    const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, s = t * t * (3 - 2 * t)
    return p[i][1] * (1 - s) + p[i + 1][1] * s + h * (m[i] * t * (1 - t) ** 2 - m[i + 1] * t * t * (1 - t))
  }
}
// ---------------------------------------------------------------- shapes to cut with
export const circle = (x, y, r, n = 24) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i * 2 * Math.PI) / n), y + r * Math.sin((i * 2 * Math.PI) / n)])
// Rounds the corners of a convex outline.
export function rounded(poly, r, n = 4) {
  const out = []
  poly.forEach((b, i) => {
    const a = poly[(i + poly.length - 1) % poly.length], c = poly[(i + 1) % poly.length], rr = b[2] ?? r
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), ta = Math.min(rr, la / 2) / la, tc = Math.min(rr, lc / 2) / lc
    const p = [b[0] + (a[0] - b[0]) * ta, b[1] + (a[1] - b[1]) * ta], q = [b[0] + (c[0] - b[0]) * tc, b[1] + (c[1] - b[1]) * tc]
    for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t; out.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]]) }
  })
  // Corners that meet leave the same point twice.
  return out.filter((p, i) => { const q = out[(i + 1) % out.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-5 })
}
export const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
export function grown(poly, d) {
  const s = Math.sign(area(poly)), out = poly.map((b, i) => {
    const a = poly[(i + poly.length - 1) % poly.length], c = poly[(i + 1) % poly.length]
    const n = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(s * (q[1] - p[1])) / l, (-s * (q[0] - p[0])) / l] }
    const [u, v] = [n(a, b), n(b, c)], k = d / Math.max(0.35, 1 + u[0] * v[0] + u[1] * v[1])
    return [b[0] + (u[0] + v[0]) * k, b[1] + (u[1] + v[1]) * k]
  })
  // Tight corners can fold over when an outline shrinks. Leave those points out.
  for (let i = 0; i < out.length; ) {
    const [a, b, c] = [-1, 0, 1].map((k) => out[(i + k + out.length) % out.length])
    if (s * ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) <= 0) out.splice(i, 1), (i = Math.max(0, i - 2))
    else i++
  }
  return out
}
export const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0) / 2

// A line drawn smoothly through a few points, so a panel gap bends without corners.
export function flowing(points, n = 6) {
  const at = points.map((_, i) => i), x = curve(points.map((p, i) => [at[i], p[0]])), y = curve(points.map((p, i) => [at[i], p[1]]))
  return Array.from({ length: (points.length - 1) * n + 1 }, (_, i) => [x(i / n), y(i / n)])
}
