// Small helpers for drawing: curves through measured points, round corners, long edges
// cut into short ones.
const { hypot, abs, min, max, ceil } = Math
export const mix = (a, b, t) => a + (b - a) * t
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v))
export const soft = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
// A line through [at, value] that never swings over its points.
export function curve(points) {
  const p = [...points].sort((a, b) => a[0] - b[0]),
    n = p.length
  if (n === 1) return () => p[0][1]
  const slope = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0] || 1e-9))
  const m = p.map((_, i) => { const a = slope[i - 1] ?? slope[i], b = slope[i] ?? slope[i - 1]; return a * b <= 0 ? 0 : (2 * a * b) / (a + b) })
  return (t) => {
    if (t <= p[0][0]) return p[0][1]
    if (t >= p[n - 1][0]) return p[n - 1][1]
    let i = 0
    while (t > p[i + 1][0]) i++
    const h = p[i + 1][0] - p[i][0], u = (t - p[i][0]) / h, w = 1 - u
    return p[i][1] * (1 + 2 * u) * w * w + h * m[i] * u * w * w + p[i + 1][1] * u * u * (3 - 2 * u) - h * m[i + 1] * u * u * w
  }
}
// A smooth line through points in the plane (centripetal, no loops), cut into n pieces each.
export function spline(pts, n = 6, closed = false) {
  const at = (i) => closed ? pts[(i + pts.length) % pts.length] : pts[max(0, min(pts.length - 1, i))]
  const out = [],
    last = closed ? pts.length : pts.length - 1
  for (let i = 0; i < last; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    for (let k = 0; k < n; k++) {
      const t = k / n
      out.push([0, 1].map((q) => {
        const a = p0[q], b = p1[q], c = p2[q], d = p3[q]
        return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
      }))
    }
  }
  if (!closed) out.push([...pts.at(-1)])
  return out
}
// The outline with round corners. A point may bring its own radius: [x, y, r].
export function round(points, r = 0, steps = 3) {
  const out = []
  points.forEach((p, i) => {
    const a = points.at(i - 1), b = points[(i + 1) % points.length], size = p[2] ?? r
    if (size < 1e-4) return out.push([p[0], p[1]])
    const cut = (q) => { const d = hypot(q[0] - p[0], q[1] - p[1]) || 1e-9, k = min(size, d * 0.48) / d; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k] }
    const u = cut(a), v = cut(b)
    for (let k = 0; k <= steps; k++) { const t = k / steps; out.push([0, 1].map((n) => u[n] * (1 - t) ** 2 + 2 * p[n] * t * (1 - t) + v[n] * t * t)) }
  })
  return out
}
export function dense(points, step, closed = true) {
  const out = []
  points.forEach((p, i) => {
    out.push([p[0], p[1]])
    if (!closed && i === points.length - 1) return
    const q = points[(i + 1) % points.length], n = ceil(hypot(q[0] - p[0], q[1] - p[1]) / step)
    for (let k = 1; k < n; k++) out.push([mix(p[0], q[0], k / n), mix(p[1], q[1], k / n)])
  })
  return out
}
export const circle = (x, y, r, n = 14, ry = r, turn = 0) => Array.from({ length: n }, (_, k) => { const a = (k / n) * 2 * Math.PI + turn; return [x + Math.cos(a) * r, y + Math.sin(a) * ry] })
// A band of the width w along a line.
export function band(line, w) {
  const up = [], down = []
  line.forEach((p, i) => {
    const a = line[max(0, i - 1)], b = line[min(line.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1
    const nx = (-(b[1] - a[1]) / l) * (p[2] ?? w) / 2, ny = ((b[0] - a[0]) / l) * (p[2] ?? w) / 2
    up.push([p[0] + nx, p[1] + ny]); down.unshift([p[0] - nx, p[1] - ny])
  })
  return [...up, ...down]
}
// The outline moved outwards (d > 0) or inwards.
export function grown(poly, d) {
  let area = 0
  poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; area += p[0] * q[1] - q[0] * p[1] })
  const s = area > 0 ? 1 : -1
  return poly.map((p, i) => {
    const a = poly.at(i - 1), b = poly[(i + 1) % poly.length]
    const n1 = [p[1] - a[1], a[0] - p[0]], n2 = [b[1] - p[1], p[0] - b[0]], l1 = hypot(...n1) || 1, l2 = hypot(...n2) || 1
    const n = [n1[0] / l1 + n2[0] / l2, n1[1] / l1 + n2[1] / l2], l = hypot(...n) || 1, k = min(2, 1 / max(0.3, l / 2))
    return [p[0] + (n[0] / l) * d * s * k, p[1] + (n[1] / l) * d * s * k]
  })
}
export { abs }
