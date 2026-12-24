// Curved sheet metal. A panel is drawn flat, with real openings, cut into small
// triangles and then bent onto a surface, so light runs over it as over a car.
import * as T from 'three'

const { hypot, min, max, abs, sign } = Math
// A smooth line through measured points [t, value] that never overshoots them.
export function curve(points) {
  const p = [...points].sort((a, b) => a[0] - b[0])
  const slope = p.slice(1).map(([t, v], i) => (v - p[i][1]) / (t - p[i][0]))
  const m = p.map((_, i) => {
    const a = slope[i - 1] ?? slope[i],
      b = slope[i] ?? slope[i - 1]
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  })
  return (t) => {
    if (t <= p[0][0]) return p[0][1] + m[0] * (t - p[0][0])
    const n = p.length - 1
    if (t >= p[n][0]) return p[n][1] + m[n] * (t - p[n][0])
    let i = 0
    while (t > p[i + 1][0]) i++
    const h = p[i + 1][0] - p[i][0],
      u = (t - p[i][0]) / h,
      w = 1 - u
    return (
      p[i][1] * (1 + 2 * u) * w * w +
      h * m[i] * u * w * w +
      p[i + 1][1] * u * u * (3 - 2 * u) -
      h * m[i + 1] * u * u * w
    )
  }
}
// The same outline with round corners. r can be one size or one for each corner.
export function rounded(points, r, steps = 5) {
  const out = []
  points.forEach((p, i) => {
    const a = points.at(i - 1),
      b = points[(i + 1) % points.length],
      size = Array.isArray(r) ? r[i] : r
    const cut = (q) => {
      const d = hypot(q[0] - p[0], q[1] - p[1]),
        k = min(size, d * 0.48) / d
      return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]
    }
    const [u, v] = [cut(a), cut(b)]
    for (let k = 0; k <= steps; k++) {
      const t = k / steps
      out.push([0, 1].map((n) => u[n] * (1 - t) ** 2 + 2 * p[n] * t * (1 - t) + v[n] * t * t))
    }
  })
  return out
}
// Triangles no longer than size(a, b) on any side, which share every corner.
function refine(points, faces, size) {
  for (let round = 0; round < 9; round++) {
    const middle = new Map()
    const split = (i, j) => {
      const key = min(i, j) * 1e5 + max(i, j)
      if (middle.has(key)) return middle.get(key)
      const a = points[i],
        b = points[j],
        mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      const at = hypot(a[0] - b[0], a[1] - b[1]) > size(...mid) ? points.push(mid) - 1 : -1
      middle.set(key, at)
      return at
    }
    const next = []
    for (const [a, b, c] of faces) {
      const u = split(a, b),
        v = split(b, c),
        w = split(c, a),
        n = (u >= 0) + (v >= 0) + (w >= 0)
      if (!n) next.push([a, b, c])
      else if (n === 3) next.push([a, u, w], [u, b, v], [w, v, c], [u, v, w])
      else if (n === 1) {
        if (u >= 0) next.push([a, u, c], [u, b, c])
        else if (v >= 0) next.push([b, v, a], [v, c, a])
        else next.push([c, w, b], [w, a, b])
      } else {
        // Turn it so that the whole side runs from q to r.
        const [p, q, r, s, t] = u < 0 ? [c, a, b, w, v] : v < 0 ? [a, b, c, u, w] : [b, c, a, v, u]
        next.push([p, s, t])
        const d = (i, j) => hypot(points[i][0] - points[j][0], points[i][1] - points[j][1])
        if (d(s, r) < d(q, t)) next.push([s, q, r], [s, r, t])
        else next.push([s, q, t], [q, r, t])
      }
    }
    if (next.length === faces.length) break
    faces = relax(points, next)
  }
  return faces
}
// Swap the shared side of two thin triangles when that makes them rounder.
function relax(points, faces) {
  const turn = (a, b, c) => {
    const [p, q, r] = [points[a], points[b], points[c]]
    return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
  }
  const angle = (a, b, c) => {
    const [p, q, r] = [points[a], points[b], points[c]]
    return Math.atan2(abs(turn(a, b, c)), (q[0] - p[0]) * (r[0] - p[0]) + (q[1] - p[1]) * (r[1] - p[1]))
  }
  for (let pass = 0; pass < 3; pass++) {
    const sides = new Map(),
      touched = new Set()
    let swaps = 0
    faces.forEach((f, i) => {
      for (let k = 0; k < 3; k++) {
        const a = f[k],
          b = f[(k + 1) % 3],
          key = min(a, b) * 1e5 + max(a, b),
          other = sides.get(key)
        if (other === undefined) {
          sides.set(key, i)
          continue
        }
        if (touched.has(i) || touched.has(other)) continue
        const c = f[(k + 2) % 3],
          d = faces[other].find((q) => q !== a && q !== b)
        if (angle(c, a, b) + angle(d, a, b) < Math.PI + 1e-6) continue
        if (turn(c, a, d) <= 1e-9 || turn(d, b, c) <= 1e-9) continue
        faces[i] = [c, a, d]
        faces[other] = [d, b, c]
        touched.add(i).add(other)
        swaps++
        break
      }
    })
    if (!swaps) break
  }
  return faces
}
const near = 0.002
// outline and holes in flat coordinates, bend(a, b) gives the place in space.
// The front of the metal is the side that facing [x, y, z] points to. Where it
// hardly bends along a, a small stretch allows long triangles.
export function panel(outline, holes, size, place, facing, stretch = 1) {
  const bend = (a, b) => place(a / stretch, b)
  const wide = (list) => list.map(([a, b]) => [a * stretch, b])
  outline = wide(outline)
  holes = holes.map(wide)
  const flat = [outline, ...holes].map((q) => q.map(([a, b]) => new T.Vector2(a, b)))
  const points = [outline, ...holes].flat().map((p) => [...p])
  let faces = T.ShapeUtils.triangulateShape(flat[0], flat.slice(1)).map(([a, b, c]) => {
    const [p, q, r] = [points[a], points[b], points[c]]
    return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) < 0 ? [a, c, b] : [a, b, c]
  })
  faces = refine(points, faces, typeof size === 'number' ? () => size : size)
  const pos = [],
    normal = [],
    out = new T.Vector3(...facing),
    u = new T.Vector3(),
    v = new T.Vector3()
  let same = 0
  for (const [a, b] of points) {
    pos.push(...bend(a, b))
    u.fromArray(bend(a + near, b)).sub(v.fromArray(bend(a - near, b)))
    v.fromArray(bend(a, b + near)).sub(new T.Vector3(...bend(a, b - near)))
    u.cross(v).normalize()
    const s = u.dot(out) < 0 ? -1 : 1
    same += s
    normal.push(u.x * s, u.y * s, u.z * s)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setIndex((same < 0 ? faces.map(([a, b, c]) => [a, c, b]) : faces).flat())
  return g
}
// A sheet over a grid of points: at(u, v) with both from 0 to 1.
export function sheet(nu, nv, at, facing) {
  const pos = [],
    index = []
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(...at(i / nu, j / nv))
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i
      index.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  const n = g.attributes.normal
  let same = 0
  for (let i = 0; i < n.count; i++)
    same += sign(n.getX(i) * facing[0] + n.getY(i) * facing[1] + n.getZ(i) * facing[2])
  if (same < 0) {
    g.setIndex(index.map((_, i) => index[i - (i % 3) + [0, 2, 1][i % 3]]))
    g.computeVertexNormals()
  }
  return g
}
// A round edge between two sheets. at(t) gives the three points of the bend:
// where it leaves the first, the sharp corner, where it meets the second.
export function fold(steps, at, facing, round = 5) {
  return sheet(
    steps,
    round,
    (t, k) => {
      const [a, b, c] = at(t),
        w = Math.SQRT1_2 * 2 * k * (1 - k),
        sum = (1 - k) ** 2 + w + k * k
      return [0, 1, 2].map((n) => (a[n] * (1 - k) ** 2 + b[n] * w + c[n] * k * k) / sum)
    },
    facing,
  )
}

// A box with soft edges: the light turns the corner although the edge is flat.
export function block(w, h, d, r) {
  const half = [w / 2, h / 2, d / 2],
    e = min(r, half[0] * 0.95, half[1] * 0.95, half[2] * 0.95)
  const pos = [],
    normal = [],
    index = []
  const at = (axis, x, y, z) => ((x > 0 ? 4 : 0) + (y > 0 ? 2 : 0) + (z > 0 ? 1 : 0)) * 3 + axis
  for (let c = 0; c < 8; c++)
    for (let axis = 0; axis < 3; axis++) {
      const s = [c & 4 ? 1 : -1, c & 2 ? 1 : -1, c & 1 ? 1 : -1]
      pos.push(...s.map((k, i) => k * (half[i] - (i === axis ? 0 : e))))
      normal.push(...s.map((k, i) => (i === axis ? k : 0)))
    }
  const tri = (a, b, c) => {
    const [p, q, r2] = [a, b, c].map((i) => new T.Vector3().fromArray(pos, i * 3))
    const out = p.clone().add(q).add(r2)
    index.push(...(q.sub(p).cross(r2.sub(p)).dot(out) < 0 ? [a, c, b] : [a, b, c]))
  }
  const quad = (a, b, c, d2) => (tri(a, b, c), tri(b, d2, c))
  for (let axis = 0; axis < 3; axis++) {
    const put = (n, u, v) => {
      const p = [0, 0, 0]
      p[axis] = n
      p[(axis + 1) % 3] = u
      p[(axis + 2) % 3] = v
      return p
    }
    for (const s of [-1, 1]) {
      quad(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([u, v]) => at(axis, ...put(s, u, v))))
      // The edge between this side and the next, along the third axis.
      for (const u of [-1, 1])
        quad(at(axis, ...put(s, u, -1)), at((axis + 1) % 3, ...put(s, u, -1)), at(axis, ...put(s, u, 1)), at((axis + 1) % 3, ...put(s, u, 1)))
    }
  }
  for (let c = 0; c < 8; c++) tri(c * 3, c * 3 + 1, c * 3 + 2)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setIndex(index)
  return g
}
// A flat line painted along a path, for gaps and thin trim.
export function stripe(path, out, w) {
  const o = new T.Vector3(...out).normalize(),
    pos = [],
    normal = [],
    index = []
  path.forEach((p, i) => {
    const a = path[max(0, i - 1)],
      b = path[min(path.length - 1, i + 1)]
    const side = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(o).normalize().multiplyScalar(w / 2)
    for (const s of [-1, 1]) {
      pos.push(p[0] + side.x * s, p[1] + side.y * s, p[2] + side.z * s)
      normal.push(o.x, o.y, o.z)
    }
    if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2 + 1, i * 2 - 2, i * 2 + 1, i * 2)
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setIndex(index)
  return g
}
