// A flat sheet of triangles that can be cut along any line. Lamps, windows and grilles
// are drawn on the unrolled skin of a car as outlines; the cuts give them edges as sharp
// as the drawing, and every triangle knows what it became. Then the sheet is bent into
// the shape of the car.
const { hypot, abs, min, max } = Math
const near = 4e-4 // half a millimetre: closer than that is the same place

export const inside = (poly, x, y) => {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i],
      [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

export class Sheet {
  // Lines of a grid to begin with, and what the whole of it is made of.
  constructor(xs, ys, look) {
    this.points = []
    this.faces = [] // [a, b, c, look]
    const n = xs.length
    for (const y of ys) for (const x of xs) this.points.push([x, y])
    for (let j = 0; j < ys.length - 1; j++)
      for (let i = 0; i < n - 1; i++) {
        const a = j * n + i
        if ((i + j) % 2) this.faces.push([a, a + 1, a + n + 1, look], [a, a + n + 1, a + n, look])
        else this.faces.push([a, a + 1, a + n, look], [a + 1, a + n + 1, a + n, look])
      }
  }
  cut(p, q, only) {
    const P = this.points,
      l = hypot(q[0] - p[0], q[1] - p[1])
    if (l < 1e-6) return
    const ux = (q[0] - p[0]) / l,
      uy = (q[1] - p[1]) / l
    const off = (i) => {
      const d = (P[i][1] - p[1]) * ux - (P[i][0] - p[0]) * uy
      return abs(d) < near ? 0 : d
    }
    const way = (i) => (P[i][0] - p[0]) * ux + (P[i][1] - p[1]) * uy
    const x0 = min(p[0], q[0]) - near, x1 = max(p[0], q[0]) + near, y0 = min(p[1], q[1]) - near, y1 = max(p[1], q[1]) + near
    const split = new Map(),
      size = P.length + 1e6,
      key = (a, b) => (a < b ? a * size + b : b * size + a)
    for (const f of this.faces) {
      const [a, b, c, look] = f
      if (only && !only(look)) continue
      const A = P[a], B = P[b], C = P[c]
      if (max(A[0], B[0], C[0]) < x0 || min(A[0], B[0], C[0]) > x1 || max(A[1], B[1], C[1]) < y0 || min(A[1], B[1], C[1]) > y1) continue
      const d = [off(a), off(b), off(c)]
      if ((d[0] >= 0 && d[1] >= 0 && d[2] >= 0) || (d[0] <= 0 && d[1] <= 0 && d[2] <= 0)) continue
      const at = [],
        edges = []
      for (let k = 0; k < 3; k++) {
        const i = f[k], j = f[(k + 1) % 3], di = d[k], dj = d[(k + 1) % 3]
        if (di === 0) at.push(way(i))
        if (di * dj < 0) {
          const t = di / (di - dj)
          at.push(way(i) + (way(j) - way(i)) * t)
          edges.push([i, j, t])
        }
      }
      if (max(0, min(...at)) >= min(l, max(...at)) - near) continue
      for (const [i, j, t] of edges) {
        const k = key(i, j)
        if (!split.has(k)) split.set(k, P.push([P[i][0] + (P[j][0] - P[i][0]) * t, P[i][1] + (P[j][1] - P[i][1]) * t]) - 1)
      }
    }
    if (!split.size) return
    const out = []
    const apart = (i, j) => hypot(P[i][0] - P[j][0], P[i][1] - P[j][1])
    for (const f of this.faces) {
      const [a, b, c, look] = f
      const m = [split.get(key(a, b)) ?? -1, split.get(key(b, c)) ?? -1, split.get(key(c, a)) ?? -1],
        n = (m[0] >= 0) + (m[1] >= 0) + (m[2] >= 0)
      if (!n) out.push(f)
      else if (n === 1) {
        const k = m.findIndex((v) => v >= 0), i = f[k], j = f[(k + 1) % 3], o = f[(k + 2) % 3]
        out.push([i, m[k], o, look], [m[k], j, o, look])
      } else if (n === 2) {
        // i-j is the whole side, o the corner between the two cut ones.
        const k = m.findIndex((v) => v < 0), i = f[k], j = f[(k + 1) % 3], o = f[(k + 2) % 3], mj = m[(k + 1) % 3], mi = m[(k + 2) % 3]
        out.push([o, mi, mj, look])
        if (apart(i, mj) < apart(j, mi)) out.push([i, j, mj, look], [i, mj, mi, look])
        else out.push([i, j, mi, look], [j, mj, mi, look])
      } else out.push([a, m[0], m[2], look], [m[0], b, m[1], look], [m[2], m[1], c, look], [m[0], m[1], m[2], look])
    }
    this.faces = out
  }
  // Everything within the outline becomes "look" (null: it is taken away). "only" asks
  // the old look whether it may change.
  paint(poly, look, only) {
    for (let i = 0; i < poly.length; i++) this.cut(poly[i], poly[(i + 1) % poly.length], only)
    const P = this.points
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
    for (const [x, y] of poly) (x0 = min(x0, x)), (x1 = max(x1, x)), (y0 = min(y0, y)), (y1 = max(y1, y))
    let hits = 0
    const out = []
    for (const f of this.faces) {
      const x = (P[f[0]][0] + P[f[1]][0] + P[f[2]][0]) / 3,
        y = (P[f[0]][1] + P[f[1]][1] + P[f[2]][1]) / 3
      if (x > x0 && x < x1 && y > y0 && y < y1 && (!only || only(f[3])) && inside(poly, x, y)) {
        hits++
        if (look) out.push([f[0], f[1], f[2], look])
      } else out.push(f)
    }
    this.faces = out
    return hits
  }
}
