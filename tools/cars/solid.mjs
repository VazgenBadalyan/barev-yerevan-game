// Draws a car as a solid from numbers. Panels are smooth height functions, joined
// with rounded edges of a chosen radius, so flat stays flat and corners stay crisp.
// Windows, lamps and gaps are then cut out along exact outlines.
import fs from 'node:fs'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'

await MeshoptEncoder.ready
await MeshoptSimplifier.ready
const { abs, min, max, hypot, sign, PI, sin, cos, floor, round } = Math
// ---------------------------------------------------------------- curves and outlines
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
// The same with corners kept, for pressed creases.
export const bent = (points) => (x) => {
  if (x <= points[0][0]) return points[0][1]
  for (let i = 1; i < points.length; i++) if (x <= points[i][0]) { const [a, b] = [points[i - 1], points[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]) }
  return points.at(-1)[1]
}
export const ease = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
export const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0) / 2
export const circle = (x, y, r, n = 28, ry = r) => Array.from({ length: n }, (_, i) => [x + r * cos((i * 2 * PI) / n), y + ry * sin((i * 2 * PI) / n)])
export const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
// Rounds the corners of a convex outline; a third number sets one corner's own radius.
export function rounded(poly, r, n = 5) {
  const out = []
  poly.forEach((b, i) => {
    const a = poly[(i + poly.length - 1) % poly.length], c = poly[(i + 1) % poly.length], rr = b[2] ?? r, la = hypot(a[0] - b[0], a[1] - b[1]), lc = hypot(c[0] - b[0], c[1] - b[1]), ta = min(rr, la / 2) / la, tc = min(rr, lc / 2) / lc
    const p = [b[0] + (a[0] - b[0]) * ta, b[1] + (a[1] - b[1]) * ta], q = [b[0] + (c[0] - b[0]) * tc, b[1] + (c[1] - b[1]) * tc]
    for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t; out.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]]) }
  })
  return out.filter((p, i) => { const q = out[(i + 1) % out.length]; return hypot(p[0] - q[0], p[1] - q[1]) > 1e-5 })
}
export function grown(poly, d) {
  const s = sign(area(poly)), out = poly.map((b, i) => {
    const a = poly[(i + poly.length - 1) % poly.length], c = poly[(i + 1) % poly.length], n = (p, q) => { const l = hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(s * (q[1] - p[1])) / l, (-s * (q[0] - p[0])) / l] }
    const [u, v] = [n(a, b), n(b, c)], k = d / max(0.35, 1 + u[0] * v[0] + u[1] * v[1])
    return [b[0] + (u[0] + v[0]) * k, b[1] + (u[1] + v[1]) * k]
  })
  for (let i = 0; i < out.length; ) {
    const [a, b, c] = [-1, 0, 1].map((k) => out[(i + k + out.length) % out.length])
    if (s * ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) <= 0) out.splice(i, 1), (i = max(0, i - 2))
    else i++
  }
  return out
}
export function flowing(points, n = 8) {
  const x = curve(points.map((p, i) => [i, p[0]])), y = curve(points.map((p, i) => [i, p[1]]))
  return Array.from({ length: (points.length - 1) * n + 1 }, (_, i) => [x(i / n), y(i / n)])
}
// ---------------------------------------------------------------- solids: below 0 is inside
// Both, with a rounded edge between them.
export const both = (a, b, r) => min(max(a, b), -r) + hypot(max(a + r, 0), max(b + r, 0))
// Either, with a hollow of radius r where they meet.
export const either = (a, b, r) => max(min(a, b), r) - hypot(max(r - a, 0), max(r - b, 0))
export const less = (a, b, r) => both(a, -b, r)
export const ball = ([x, y, z], [cx, cy, cz], [rx, ry, rz]) => { const k = hypot((x - cx) / rx, (y - cy) / ry, (z - cz) / rz); return (k - 1) * min(rx, ry, rz) }

// ---------------------------------------------------------------- vertices: x y z and a normal
const cross = (a, b, c) => { const u = [0, 1, 2].map((k) => b[k] - a[k]), w = [0, 1, 2].map((k) => c[k] - a[k]); return [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]] }
const unit = (n) => { const l = hypot(...n) || 1; return n.map((v) => v / l) }
const key = (v) => round(v[0] * 2e4) + ',' + round(v[1] * 2e4) + ',' + round(v[2] * 2e4)
// The skin of half a solid (x from 0 up), with its true normals.
function skin(f, lo, hi, h) {
  const [ny, nz] = [1, 2].map((k) => Math.ceil((hi[k] - lo[k]) / h) + 2), nx = Math.ceil(hi[0] / h) + 2, at = (i, j, k) => (i * ny + j) * nz + k
  const X = (i) => (i - 0.5) * h, Y = (j) => lo[1] + (j - 0.5) * h, Z = (k) => lo[2] + (k - 0.5) * h, D = new Float32Array(nx * ny * nz)
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) D[at(i, j, k)] = f(abs(X(i)), Y(j), Z(k))
  const id = new Int32Array(nx * ny * nz).fill(-1), V = [], e = 4e-4, g = (p) => [f(abs(p[0] + e), p[1], p[2]) - f(abs(p[0] - e), p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)].map((v) => v / (2 * e))
  const corners = [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [c & 1, (c >> 1) & 1, c >> 2]), edges = []
  for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) edges.push([a, a | b])
  for (let i = 0; i + 1 < nx; i++) for (let j = 0; j + 1 < ny; j++) for (let k = 0; k + 1 < nz; k++) {
    const d = corners.map(([a, b, c]) => D[at(i + a, j + b, k + c)]), inside = d.filter((v) => v < 0).length
    if (!inside || inside === 8) continue
    let n = 0, p = [0, 0, 0]
    for (const [a, b] of edges) if (d[a] < 0 !== d[b] < 0) { const t = d[a] / (d[a] - d[b]), A = corners[a], B = corners[b]; for (let q = 0; q < 3; q++) p[q] += A[q] + (B[q] - A[q]) * t; n++ }
    p = [X(i + p[0] / n), Y(j + p[1] / n), Z(k + p[2] / n)]
    const c = [...p]
    if (!i) p[0] = 0
    for (let s = 0; s < 6; s++) { const v = f(p[0], p[1], p[2]), q = g(p), l = q[0] ** 2 + q[1] ** 2 + q[2] ** 2; if (l < 0.01) break; for (let m = i ? 0 : 1; m < 3; m++) p[m] -= (v * q[m]) / l * 0.9 }
    if (hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) > h * 1.6) p = c
    if (p[0] < 0) p[0] = 0
    const N = unit(g(p))
    if (!i) N[0] = 0
    id[at(i, j, k)] = V.push([...p, ...unit(N)]) - 1
  }
  const tris = [], quad = (a, b, c, d, turn) => {
    if (min(a, b, c, d) < 0) return
    const q = (turn ? [a, d, c, b] : [a, b, c, d]).map((i) => V[i]), l = (p, r) => hypot(p[0] - r[0], p[1] - r[1], p[2] - r[2])
    for (const t of l(q[0], q[2]) < l(q[1], q[3]) ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]) { const T = t.map((i) => q[i]); if (hypot(...cross(...T)) > 1e-9) tris.push(T) }
  }
  for (let i = 0; i + 1 < nx; i++) for (let j = 1; j + 1 < ny; j++) for (let k = 1; k + 1 < nz; k++) {
    const a = D[at(i, j, k)] < 0
    if (a !== D[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !a)
    if (i && a !== D[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !a)
    if (i && a !== D[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !a)
  }
  return tris
}
const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t)
// Splits triangles by a convex outline seen through `view`.
function cut(tris, view, poly) {
  const ring = area(poly) > 0 ? poly : [...poly].reverse(), inside = [], outside = [], lo = [0, 1].map((k) => min(...ring.map((p) => p[k]))), hi = [0, 1].map((k) => max(...ring.map((p) => p[k])))
  const fan = (p, to) => { for (let i = 1; i + 1 < p.length; i++) to.push([p[0], p[i], p[i + 1]].map((q) => q.v)) }
  for (const t of tris) {
    let p = t.map((v) => ({ v, q: view(v) }))
    if ([0, 1].some((k) => p.every((c) => c.q[k] <= lo[k]) || p.every((c) => c.q[k] >= hi[k]))) { outside.push(t); continue }
    const rest = []
    for (let i = 0; i < ring.length && p.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length], side = (c) => (b[0] - a[0]) * (c.q[1] - a[1]) - (b[1] - a[1]) * (c.q[0] - a[0]), keep = [], away = []
      p.forEach((c, j) => {
        const n = p[(j + 1) % p.length], s = side(c), e = side(n)
        if (s >= 0) keep.push(c)
        if (s <= 0) away.push(c)
        // The same corner first on both sides of an edge, so neighbours meet.
        if (s * e < 0) { const f = s < e, u = f ? s / (s - e) : e / (e - s), o = f ? { v: mix(c.v, n.v, u), q: mix(c.q, n.q, u) } : { v: mix(n.v, c.v, u), q: mix(n.q, c.q, u) }; keep.push(o), away.push(o) }
      })
      if (away.length > 2) rest.push(away)
      p = keep.length > 2 ? keep : []
    }
    if (!p.length) { outside.push(t); continue }
    fan(p, inside)
    for (const r of rest) fan(r, outside)
  }
  return [inside, outside]
}
export function shade(tris, limit = -2) {
  const at = new Map(), full = tris.map((t) => t.map((v) => [v[0], v[1], v[2], 0, 0, 0]))
  for (const t of full) { const n = cross(...t); for (const v of t) { const k = key(v); if (!at.has(k)) at.set(k, []); at.get(k).push(n) } }
  return full.map((t) => { const f = unit(cross(...t)); return t.map((v) => { const s = [0, 0, 0]; for (const n of at.get(key(v))) { const u = unit(n); if (u[0] * f[0] + u[1] * f[1] + u[2] * f[2] > limit) for (let k = 0; k < 3; k++) s[k] += n[k] } const n = unit(s); return [v[0], v[1], v[2], ...n] }) })
}
const walls = (tris, moved) => {
  const edges = new Map(), out = []
  tris.forEach((t, i) => t.forEach((v, j) => { const w = t[(j + 1) % 3], a = key(v), b = key(w), k = a < b ? a + b : b + a; edges.set(k, edges.has(k) ? null : [v, w, moved[i][j], moved[i][(j + 1) % 3]]) }))
  for (const e of edges.values()) if (e && !(abs(e[0][0]) < 1e-4 && abs(e[1][0]) < 1e-4)) { const [a, b, c, d] = e; out.push([a, b, d], [a, d, c]) }
  return out.filter((t) => hypot(...cross(...t)) > 1e-9).map((t) => { const n = unit(cross(...t)); return t.map((v) => [v[0], v[1], v[2], ...n]) })
}
// ---------------------------------------------------------------- loose parts
// A block with soft edges. turn: angles about x, y and z.
export function block([x, y, z], [w, h, l], e = 0.25, n = 8, turn = [0, 0, 0]) {
  const p = (c) => sign(c) * abs(c) ** e, [ax, ay, az] = turn, spin = ([a, b, c]) => { [b, c] = [b * cos(ax) - c * sin(ax), b * sin(ax) + c * cos(ax)]; [a, c] = [a * cos(ay) + c * sin(ay), -a * sin(ay) + c * cos(ay)]; [a, b] = [a * cos(az) - b * sin(az), a * sin(az) + b * cos(az)]; return [a, b, c] }
  // More corners go where the edges are.
  const ring = Array.from({ length: 4 * n }, (_, i) => { const q = floor(i / n), t = (i % n) / n; return (q + (t < 0.5 ? 0.5 * (2 * t) ** 0.6 : 1 - 0.5 * (2 - 2 * t) ** 0.6)) * (PI / 2) }), up = Array.from({ length: 2 * n + 1 }, (_, i) => -PI / 2 + (i * PI) / (2 * n))
  const at = (i, j) => { const t = up[i], u = ring[j % (4 * n)], q = spin([(w / 2) * p(cos(t)) * p(cos(u)), (h / 2) * p(sin(t)), (l / 2) * p(cos(t)) * p(sin(u))]); return [x + q[0], y + q[1], z + q[2]] }
  const out = []
  for (let i = 0; i < 2 * n; i++) for (let j = 0; j < 4 * n; j++) for (const t of [[at(i, j), at(i + 1, j), at(i + 1, j + 1)], [at(i, j), at(i + 1, j + 1), at(i, j + 1)]]) if (hypot(...cross(...t)) > 1e-10) out.push(t)
  return shade(out, 0.55)
}
// A profile [across, up] drawn along a path of [x, y, z]; ends are closed.
export function drawn(profile, path, upright = [0, 1, 0]) {
  const rings = path.map((p, i) => {
    const a = path[max(0, i - 1)], b = path[min(path.length - 1, i + 1)], d = unit([0, 1, 2].map((k) => b[k] - a[k])), s = unit([upright[1] * d[2] - upright[2] * d[1], upright[2] * d[0] - upright[0] * d[2], upright[0] * d[1] - upright[1] * d[0]]), u = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]]
    return profile.map(([m, n]) => [0, 1, 2].map((k) => p[k] + s[k] * m + u[k] * n))
  }), out = [], n = profile.length, flip = area(profile) < 0
  const push = (a, b, c) => { if (hypot(...cross(a, b, c)) > 1e-11) out.push(flip ? [a, c, b] : [a, b, c]) }
  for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n, [a, b, c, d] = [rings[i][j], rings[i][k], rings[i + 1][k], rings[i + 1][j]]; push(a, b, c), push(a, c, d) }
  for (let j = 1; j + 1 < n; j++) push(rings[0][0], rings[0][j + 1], rings[0][j]), push(rings.at(-1)[0], rings.at(-1)[j], rings.at(-1)[j + 1])
  return shade(out, 0.6)
}
// Turns an outline of [radius, x] around the axle.
export function turned(outline, n, limit = 0.6) {
  const at = ([r, x], j) => [x, r * cos((j * 2 * PI) / n), r * sin((j * 2 * PI) / n)], out = []
  for (let i = 0; i + 1 < outline.length; i++) for (let j = 0; j < n; j++) for (const t of [[at(outline[i], j), at(outline[i + 1], j), at(outline[i + 1], j + 1)], [at(outline[i], j), at(outline[i + 1], j + 1), at(outline[i], j + 1)]]) if (hypot(...cross(...t)) > 1e-10) out.push(t)
  return shade(out, limit)
}
// Flat pieces facing +x on a wheel: an outline of [angle-less y, z] repeated n times.
export const discs = (x, polys) => polys.flatMap((p) => { const q = area(p) > 0 ? p : [...p].reverse(); return Array.from({ length: q.length - 2 }, (_, i) => [q[0], q[i + 1], q[i + 2]].map(([y, z]) => [x, y, z, 1, 0, 0])) })
// ---------------------------------------------------------------- a whole car
export function build(d, fine) {
  const pools = new Map(), add = (k, t) => pools.set(k, (pools.get(k) || []).concat(t)), views = { front: (v) => [v[0], v[1]], side: (v) => [v[2], v[1]], top: (v) => [v[0], v[2]] }
  add('paint', skin(d.solid, [0, 0.1, -d.half - 0.06], [d.wide + 0.03, d.roof + 0.03, d.half + 0.06], fine ? d.grain ?? 0.017 : 0.05))
  const facing = { front: [2, 1], rear: [2, -1], side: [0, 1], top: [1, 1], bottom: [1, -1] }
  for (const c of d.cuts) {
    if (!fine && c.fine) continue
    const view = typeof c.view === 'function' ? c.view : views[c.view === 'rear' ? 'front' : c.view], [axis, way] = facing[c.face ?? c.view], least = c.least ?? 0.2
    for (const poly of c.line ? strip(c.line, c.wide ?? 0.006) : [c.shape].flatMap((s) => (typeof s[0][0] === 'number' ? [s] : s))) {
      const from = pools.get(c.from ?? 'paint')
      if (!from) continue
      const may = [], not = []
      for (const t of from) (((t[0][3 + axis] + t[1][3 + axis] + t[2][3 + axis]) * way) / 3 > least && (!c.within || c.within((t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3, (t[0][2] + t[1][2] + t[2][2]) / 3)) ? may : not).push(t)
      const [inside, outside] = cut(may, view, poly)
      if (!inside.length) continue
      if (!fine && c.from && abs(area(poly)) < 0.004 && c.to !== 'gone') { continue }
      pools.set(c.from ?? 'paint', not.concat(outside))
      if (c.to === 'gone') continue
      const deep = fine ? c.deep ?? 0 : 0, [cx, cy] = [0, 1].map((k) => poly.reduce((s, p) => s + p[k], 0) / poly.length), big = max(...poly.map((p) => hypot(p[0] - cx, p[1] - cy)))
      const moved = inside.map((t) => t.map((v) => {
        let q = deep
        if (c.bowl && fine) { const [x, y] = view(v); q += c.bowl * (1 - min(1, hypot(x - cx, y - cy) / big) ** 2) }
        const n = c.along ?? [v[3], v[4], v[5]], o = [...v]
        for (let k = 0; k < 3; k++) o[k] -= n[k] * q
        return o
      }))
      if (deep) add(c.wall ?? c.to, walls(inside, moved))
      add(c.to, c.bowl && fine ? shade(moved) : moved)
    }
  }
  for (const [k, t] of d.parts(fine)) add(k, t)
  const mats = new Map()
  const add2 = (m, t) => mats.set(m, (mats.get(m) || []).concat(t))
  // Everything has a mirror image, but for what is marked whole.
  for (const [k, t] of pools) { const [m] = k.split(' '); add2(m, t); if (!/ whole/.test(k)) add2(m, t.map((c) => [c[0], c[2], c[1]].map((v) => [-v[0], v[1], v[2], -v[3], v[4], v[5]]))) }
  return { body: [...mats].filter(([, t]) => t.length), wheel: d.wheel(fine) }
}
function strip(line, w) {
  const out = []
  for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]), u = [((b[0] - a[0]) / l) * w * 0.5, ((b[1] - a[1]) / l) * w * 0.5]; out.push([[a[0] - u[0] + u[1], a[1] - u[1] - u[0]], [b[0] + u[0] + u[1], b[1] + u[1] - u[0]], [b[0] + u[0] - u[1], b[1] + u[1] + u[0]], [a[0] - u[0] - u[1], a[1] - u[1] + u[0]]]) }
  return out
}
// ---------------------------------------------------------------- writing
export const looks = {
  paint: [0xb8babb, 0.28, 0.3], glass: [0x3a4148, 0.2, 0.15], trim_matte: [0x1a1b1d, 0, 0.72], trim_gloss: [0x111214, 0.1, 0.35], bumper: [0x37393c, 0, 0.7],
  chrome: [0xd4d8da, 0.85, 0.22], light_front: [0xdfe4e6, 0.2, 0.22], lamp_red: [0x86101a, 0.1, 0.28], amber: [0xd07010, 0, 0.35],
  tire: [0x1b1b1c, 0, 0.88], rim_machined: [0xaeb3b6, 0.6, 0.36], brake_disc: [0x6d7073, 0.5, 0.5], mirror_glass: [0x9aa5ad, 0.6, 0.12],
}
function indexed(tris, share, loss) {
  const map = new Map(), pos = [], nor = [], idx = []
  for (const t of tris) {
    const at = t.map((v) => { const n = unit(v.slice(3, 6)), k = key(v) + '|' + n.map((c) => round(c * 40)).join(); if (!map.has(k)) map.set(k, map.size), pos.push(v[0], v[1], v[2]), nor.push(...n); return map.get(k) })
    if (at[0] !== at[1] && at[1] !== at[2] && at[2] !== at[0]) idx.push(...at)
  }
  return { pos, nor, idx: MeshoptSimplifier.simplifyWithAttributes(Uint32Array.from(idx), Float32Array.from(pos), 3, Float32Array.from(nor), 3, [0.6, 0.6, 0.6], null, min(idx.length, floor(share) * 3), loss, ['ErrorAbsolute', ...(loss > 0.005 ? ['Prune'] : [])])[0] }
}
export function save(file, d, fine) {
  const car = build(d, fine), chunks = [], g = { asset: { version: '2.0', generator: 'tools/cars' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name: d.key, children: [] }], meshes: [], materials: [], accessors: [], bufferViews: [], extensionsUsed: ['KHR_mesh_quantization', 'EXT_meshopt_compression'], extensionsRequired: ['KHR_mesh_quantization', 'EXT_meshopt_compression'] }
  let at = 0, plain = 0, tris = 0
  const packed = (array, stride, mode) => {
    const count = array.byteLength / stride, small = Buffer.from(MeshoptEncoder.encodeGltfBuffer(new Uint8Array(array.buffer), count, stride, mode)), view = { buffer: 1, byteOffset: plain, byteLength: array.byteLength, extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: at, byteLength: small.length, byteStride: stride, count, mode } } }, pad = (4 - (small.length % 4)) % 4
    if (mode === 'ATTRIBUTES') view.byteStride = stride
    chunks.push(small, Buffer.alloc(pad)), (at += small.length + pad), (plain += array.byteLength + ((4 - (array.byteLength % 4)) % 4))
    return g.bufferViews.push(view) - 1
  }
  const linear = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  const material = (kind) => {
    const name = kind === 'paint' ? 'paint_body' : kind, i = g.materials.findIndex((m) => m.name === name)
    if (i >= 0) return i
    const [hex, metallicFactor, roughnessFactor] = looks[kind], m = { name, pbrMetallicRoughness: { baseColorFactor: [...[16, 8, 0].map((s) => linear((hex >> s) & 255)), 1], metallicFactor, roughnessFactor } }
    if (kind !== 'paint') m.doubleSided = true
    return g.materials.push(m) - 1
  }
  const acc = (a) => g.accessors.push(a) - 1
  const mesh = (name, list, share, loss) => {
    const by = new Map()
    for (const [k, t] of list) by.set(k, [...(by.get(k) || []), ...t])
    // Triangles are shared out by how many a material starts with, but paint gets the most.
    const weight = ([k, t]) => Math.sqrt(t.length) * (k === 'paint' ? 2.2 : 1), all = [...by].reduce((n, e) => n + weight(e), 0)
    const parts = [...by].map(([k, t]) => [k, indexed(t, max(40, (share * weight([k, t])) / all), loss)]).filter(([, q]) => q.idx.length), big = max(...parts.map(([, q]) => q.pos.reduce((m, v) => max(m, abs(v)), 0)))
    const primitives = parts.map(([k, q]) => {
      const [remap, n] = MeshoptEncoder.reorderMesh(q.idx, true, true), P = new Int16Array(n * 4), N = new Int8Array(n * 4), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]
      remap.forEach((to, from) => { if (to !== 0xffffffff) for (let c = 0; c < 3; c++) { const v = round((q.pos[from * 3 + c] / big) * 32767); P[to * 4 + c] = v, (lo[c] = min(lo[c], v)), (hi[c] = max(hi[c], v)), (N[to * 4 + c] = round(q.nor[from * 3 + c] * 127)) } })
      const I = n < 65536 ? Uint16Array.from(q.idx) : q.idx
      tris += I.length / 3
      if (process.env.WHERE) console.log('  ', name, k, I.length / 3)
      return { attributes: { POSITION: acc({ bufferView: packed(P, 8, 'ATTRIBUTES'), componentType: 5122, normalized: true, count: n, type: 'VEC3', min: lo, max: hi }), NORMAL: acc({ bufferView: packed(N, 4, 'ATTRIBUTES'), componentType: 5120, normalized: true, count: n, type: 'VEC3' }) }, material: material(k), indices: acc({ bufferView: packed(I, I.BYTES_PER_ELEMENT, 'TRIANGLES'), componentType: n < 65536 ? 5123 : 5125, count: I.length, type: 'SCALAR' }) }
    })
    return g.nodes.push({ name, mesh: g.meshes.push({ name, primitives }) - 1, scale: [big, big, big] }) - 1
  }
  g.nodes[0].children.push(mesh('body', car.body, fine ? 27000 : 3600, fine ? 0.0025 : 0.035))
  const [side, rest, front, rear] = d.stance, other = car.wheel.map(([k, t]) => [k, t.map((c) => [c[0], c[2], c[1]].map((v) => [-v[0], v[1], v[2], -v[3], v[4], v[5]]))])
  for (const [id, sx, z] of [['FL', 1, front], ['FR', -1, front], ['RL', 1, rear], ['RR', -1, rear]]) {
    const m = mesh('wheel_' + id + '_mesh', sx > 0 ? car.wheel : other, fine ? 2000 : 240, fine ? 0.004 : 0.03), place = { translation: [sx * side, rest, z] }, spin = g.nodes.push({ name: 'wheel_' + id, children: [m], ...(z > 0 ? {} : place) }) - 1
    g.nodes[0].children.push(z > 0 ? g.nodes.push({ name: 'steer_' + id, ...place, children: [spin] }) - 1 : spin)
  }
  const bin = Buffer.concat(chunks)
  g.buffers = [{ byteLength: bin.length }, { byteLength: plain, extensions: { EXT_meshopt_compression: { fallback: true } } }]
  let json = Buffer.from(JSON.stringify(g))
  json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 32)])
  const head = Buffer.alloc(20), mid = Buffer.alloc(8)
  head.write('glTF'), head.writeUInt32LE(2, 4), head.writeUInt32LE(28 + json.length + bin.length, 8), head.writeUInt32LE(json.length, 12), head.writeUInt32LE(0x4e4f534a, 16)
  mid.writeUInt32LE(bin.length, 0), mid.writeUInt32LE(0x004e4942, 4)
  fs.writeFileSync(file, Buffer.concat([head, json, mid, bin]))
  return { bytes: 28 + json.length + bin.length, tris, car }
}
