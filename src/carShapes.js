// Bodies of the cars and buses of Yerevan, made by numbers. Forward is +z, the left
// side +x, the ground is 0, all in metres. The forms one meets there every day,
// without badges: old and newer German saloons, Japanese and Korean saloons, small
// hatchbacks, Ladas, jeeps, vans, minibuses, city buses.
//
// A body is a skin around an outline ("u" runs from the middle of the nose along one
// side to the middle of the tail), a cabin on top of it, wheels, and patches for
// lamps, grilles and doors that lie a finger above the skin. Every vertex says what
// it is made of ("kind"), carPaint.js does the rest.
import * as T from 'three'

export const kinds = { plain: 0, paint: 1, glass: 2, metal: 3, head: 4, tail: 5, blink: 6, reverse: 7, plate: 8, wheel: 9, sign: 10, pane: 11, board: 12, beam: 13, lamp: 14 }
const { plain, paint, glass, metal, head, tail, blink, reverse, plate, wheel, sign, pane, board } = kinds
const black = 0x16171a,
  rubber = 0x232427,
  chrome = 0xc9ccd0,
  seam = 0x101113

const { hypot, sin, cos, sqrt, abs, max, min, PI } = Math
const mix = (a, b, t) => a + (b - a) * t
// Straight pieces between points [at, value].
const along = (list, at) => {
  if (at <= list[0][0]) return list[0][1]
  for (let k = 1; k < list.length; k++) if (at <= list[k][0]) return mix(list[k - 1][1], list[k][1], (at - list[k - 1][0]) / (list[k][0] - list[k - 1][0] || 1))
  return list.at(-1)[1]
}
// The same without corners, never swinging over.
const curve = (list, at) => {
  const n = list.length
  if (n < 3 || at <= list[0][0] || at >= list[n - 1][0]) return along(list, at)
  let k = 1
  while (at > list[k][0]) k++
  const slope = (i) => (list[i][1] - list[i - 1][1]) / (list[i][0] - list[i - 1][0] || 1e-6)
  const lean = (i) => {
    if (i === 0) return slope(1)
    if (i === n - 1) return slope(n - 1)
    const a = slope(i),
      b = slope(i + 1)
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  }
  const [x0, y0] = list[k - 1],
    [x1, y1] = list[k],
    l = x1 - x0 || 1e-6,
    t = (at - x0) / l,
    m0 = lean(k - 1) * l,
    m1 = lean(k) * l
  return y0 * (1 + 2 * t) * (1 - t) ** 2 + m0 * t * (1 - t) ** 2 + y1 * t * t * (3 - 2 * t) + m1 * t * t * (t - 1)
}

// ---------------------------------------------------------------- collecting faces

export class Shell {
  constructor() {
    this.faces = []
  }
  // Points in order around the face. "from" is a place inside: the face looks away.
  face(pts, look, from, uv) {
    const [a, b, c] = pts,
      d = pts[3] ?? c
    const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
      v = [d[0] - b[0], d[1] - b[1], d[2] - b[2]]
    const w = pts.length > 3 ? v : [c[0] - b[0], c[1] - b[1], c[2] - b[2]]
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
    if (pts.length === 3) {
      const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
      n = [e[1] * u[2] - e[2] * u[1], e[2] * u[0] - e[0] * u[2], e[0] * u[1] - e[1] * u[0]]
    }
    const size = hypot(...n)
    if (size < 1e-7) return
    const m = pts.reduce((q, p) => [q[0] + p[0] / pts.length, q[1] + p[1] / pts.length, q[2] + p[2] / pts.length], [0, 0, 0])
    if ((m[0] - from[0]) * n[0] + (m[1] - from[1]) * n[1] + (m[2] - from[2]) * n[2] < 0) {
      n = n.map((q) => -q)
      pts = [...pts].reverse()
      uv = uv && [...uv].reverse()
    }
    this.faces.push({ pts, uv, n, ...look })
  }
  grid(point, columns, rows, look, from, uv) {
    for (let i = 0; i < columns; i++)
      for (let j = 0; j < rows; j++) {
        const q = typeof look === 'function' ? look(i, j) : look
        if (!q) continue
        const at = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]
        const pts = at.map(([a, b]) => point(a, b)),
          centre = typeof from === 'function' ? from(i, j) : from
        this.face(pts, q, centre, uv && at.map(([a, b]) => uv(a, b)))
      }
  }
  box(x, y, z, w, h, d, look, { yaw = 0, pitch = 0 } = {}) {
    const c = cos(yaw),
      s = sin(yaw),
      cp = cos(pitch),
      sp = sin(pitch)
    const p = (i, j, k) => {
      const X = (i * w) / 2,
        Y0 = (j * h) / 2,
        Z0 = (k * d) / 2,
        Y = Y0 * cp - Z0 * sp,
        Z = Y0 * sp + Z0 * cp
      return [x + X * c + Z * s, y + Y, z - X * s + Z * c]
    }
    for (const [a, b, e] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]])
      for (const s1 of [-1, 1]) {
        const at = (u, v) => {
          const q = [0, 0, 0]
          q[a] = s1
          q[b] = u
          q[e] = v
          return p(...q)
        }
        this.face([at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], { group: 'box' + this.faces.length, ...look }, [x, y, z])
      }
  }
  done() {
    const pos = [],
      nor = [],
      tint = [],
      part = [],
      index = []
    // Smooth inside a group, unless two faces meet at a sharp edge.
    const corners = new Map()
    const key = (g, p) => g + '/' + p.map((v) => Math.round(v * 2000)).join()
    for (const f of this.faces) {
      f.unit = f.n.map((v) => v / (hypot(...f.n) || 1))
      for (const p of f.pts) {
        const k = key(f.group ?? 0, p)
        if (!corners.has(k)) corners.set(k, [])
        corners.get(k).push(f)
      }
    }
    const found = new Map()
    for (const f of this.faces) {
      const rgb = f.rgb ?? 0xffffff
      const ids = f.pts.map((p, i) => {
        const n = [0, 0, 0]
        for (const o of corners.get(key(f.group ?? 0, p))) {
          if (o.unit[0] * f.unit[0] + o.unit[1] * f.unit[1] + o.unit[2] * f.unit[2] < (f.crease ?? 0.72)) continue
          for (let q = 0; q < 3; q++) n[q] += o.n[q]
        }
        const l = hypot(...n) || 1
        const [u, v] = f.uv?.[i] ?? [0, 0]
        const row = [n[0] / l, n[1] / l, n[2] / l]
        const tag = [...p.map((q) => Math.round(q * 5000)), ...row.map((q) => Math.round(q * 60)), rgb, f.kind, Math.round(u * 255), Math.round(v * 255), f.wheel ?? 0, f.side ?? 0].join()
        if (!found.has(tag)) {
          found.set(tag, pos.length / 3)
          pos.push(...p)
          nor.push(...row.map((q) => Math.round(q * 127)), 0)
          tint.push(rgb >> 16, (rgb >> 8) & 255, rgb & 255, f.kind)
          part.push(Math.round(min(1, max(0, u)) * 255), Math.round(min(1, max(0, v)) * 255), f.wheel ?? 0, f.side ?? 0)
        }
        return found.get(tag)
      })
      index.push(ids[0], ids[1], ids[2])
      if (ids.length > 3) index.push(ids[0], ids[2], ids[3])
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3))
    g.setAttribute('normal', new T.BufferAttribute(new Int8Array(nor), 4, true))
    g.setAttribute('tint', new T.BufferAttribute(new Uint8Array(tint), 4, true))
    g.setAttribute('part', new T.BufferAttribute(new Uint8Array(part), 4, true))
    g.setIndex(new T.BufferAttribute(new Uint16Array(index), 1))
    g.computeBoundingBox()
    g.computeBoundingSphere()
    return g
  }
}

// ---------------------------------------------------------------- the skin

// The plan of a body: a long oval with soft corners. Gives points by "u", metres
// along the outline from the middle of the nose.
function outline({ long, wide, front = [0.62, 2.5], rear = [0.5, 2.7] }) {
  const w = wide / 2,
    zn = long / 2,
    list = []
  const arc = ([c, n], end) => {
    const pts = []
    for (let k = 0; k <= 40; k++) {
      const a = (k / 40) * (PI / 2)
      pts.push([w * sin(a) ** (2 / n), end * (zn - c + c * cos(a) ** (2 / n))])
    }
    return pts
  }
  list.push(...arc(front, 1), ...arc(rear, -1).reverse())
  let total = 0
  const at = [0]
  for (let k = 1; k < list.length; k++) at.push((total += hypot(list[k][0] - list[k - 1][0], list[k][1] - list[k - 1][1])))
  return {
    total,
    point(u) {
      if (u <= 0) return list[0]
      if (u >= total) return list.at(-1)
      let lo = 0,
        hi = at.length - 1
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1
        if (at[m] <= u) lo = m
        else hi = m
      }
      const t = (u - at[lo]) / (at[hi] - at[lo] || 1)
      return [mix(list[lo][0], list[hi][0], t), mix(list[lo][1], list[hi][1], t)]
    },
    // Where the outline passes a place: across the nose or tail by x, on the side by z.
    front: (x) => search((u) => this_x(u), x, 0, total / 2),
    back: (x) => total - search((u) => this_x(total - u), x, 0, total / 2),
    side: (z) => search((u) => -this_z(u), -z, 0, total),
  }
  function this_x(u) {
    const k = locate(u)
    return k[0]
  }
  function this_z(u) {
    return locate(u)[1]
  }
  function locate(u) {
    let k = 1
    while (k < at.length - 1 && at[k] < u) k++
    const t = min(1, max(0, (u - at[k - 1]) / (at[k] - at[k - 1] || 1)))
    return [mix(list[k - 1][0], list[k][0], t), mix(list[k - 1][1], list[k][1], t)]
  }
  function search(f, want, lo, hi) {
    for (let k = 0; k < 24; k++) {
      const m = (lo + hi) / 2
      if (f(m) < want) lo = m
      else hi = m
    }
    return (lo + hi) / 2
  }
}

// Four wheels. Their middle stays out of the numbers: the shader turns them.
function addWheels(s, b, level) {
  const fine = level === 0,
    far = level === 2,
    w = b.wide / 2,
    r = b.wheel
  for (const [k, z] of b.axles.entries())
    for (const side of [1, -1]) {
      const x = side * (w - (b.inset ?? 0.035)),
        id = 1 + k * 2 + (side > 0 ? 0 : 1),
        N = fine ? 18 : far ? 6 : 10
      const ring = (rad, dx) => (i) => {
        const a = (i / N) * 2 * PI
        return [x - side * dx, r + cos(a) * rad * r, z + sin(a) * rad * r]
      }
      const look = { group: 'wheel' + id, kind: wheel, rgb: ((b.rim ?? 0) << 16) | 0x8080, wheel: id, crease: 0.5 }
      const uv = (rad) => (i) => [0.5 + 0.5 * rad * cos((i / N) * 2 * PI), 0.5 + 0.5 * rad * sin((i / N) * 2 * PI)]
      const rings = fine ? [[1, 0.035], [0.93, 0], [0.68, 0.008], [0.6, 0.035]] : [[1, 0]]
      for (let q = 0; q < rings.length - 1; q++) {
        const a = ring(...rings[q]),
          c = ring(...rings[q + 1]),
          ua = uv(rings[q][0]),
          uc = uv(rings[q + 1][0])
        for (let i = 0; i < N; i++) s.face([a(i), a(i + 1), c(i + 1), c(i)], look, [x - side, r, z], [ua(i), ua(i + 1), uc(i + 1), uc(i)])
      }
      const last = ring(...rings.at(-1)),
        ul = uv(rings.at(-1)[0])
      if (fine) for (let i = 0; i < N; i++) s.face([last(i), last(i + 1), [x - side * 0.022, r, z]], look, [x - side, r, z], [ul(i), ul(i + 1), [0.5, 0.5]])
      else for (let i = 1; i < N - 1; i++) s.face([last(0), last(i), last(i + 1)], look, [x - side, r, z], [ul(0), ul(i), ul(i + 1)])
      if (far) continue
      const a = ring(1, fine ? 0.035 : 0),
        c = ring(1, b.tyre ?? 0.21)
      for (let i = 0; i < N; i++) s.face([a(i), a(i + 1), c(i + 1), c(i)], { group: 'tread' + id, kind: plain, rgb: rubber, wheel: id }, [x, r, z])
    }
}
export function buildWheels(b, level) {
  const s = new Shell()
  addWheels(s, b, level)
  return s.done()
}

// level 0 is for the street in front of you, 1 for the next hundred steps, 2 is a
// car at the end of the avenue.
export function buildBody(b, level = 0, { wheels = true } = {}) {
  const s = new Shell(),
    plan = outline(b),
    fine = level === 0,
    far = level === 2
  const w = b.wide / 2,
    zn = b.long / 2,
    r = b.wheel,
    R = r + (b.gap ?? 0.055)
  const lift = far ? 0.045 : fine ? 0.007 : 0.014
  const section = b.section ?? [[0, 0.94], [0.16, 0.982], [0.48, 1], [0.8, 0.982], [1, 0.945]]
  const topAt = (z) => curve(b.top, z)
  const foot = (z) => along(b.foot ?? [[-zn, b.sill + 0.08], [-zn + 0.5, b.sill], [zn - 0.5, b.sill], [zn, b.sill + 0.04]], z)
  // The skin at u and height y, on the left side (+1) or the right side (-1).
  function skin(u, y, side = 1) {
    let [x, z] = plan.point(u)
    const lo = b.sill,
      hi = topAt(z)
    // Seen from the front the side is round, with a sharp line below the handles.
    const t = (y - lo) / (hi - lo)
    x *= b.bus ? along(section, t) : curve(section, t) + (b.old === 1 ? 0 : 0.011 * max(0, 1 - abs(t - 0.735) / (t < 0.735 ? 0.045 : 0.16)))
    const [cf] = b.front ?? [0.62],
      [cr] = b.rear ?? [0.5]
    const f = max(0, min(1, (z - (zn - cf * 1.25)) / (cf * 1.25))),
      e = max(0, min(1, (-z - (zn - cr * 1.25)) / (cr * 1.25)))
    if (f > 0) z -= curve(b.nose, y) * f * (2 - f)
    if (e > 0) z += curve(b.tail, y) * e * (2 - e)
    return [x * side, y, z]
  }
  const outwards = (u, y, side) => {
    const e = 0.02,
      a = skin(u - e, y, side),
      c = skin(u + e, y, side),
      d = skin(u, y - e, side),
      q = skin(u, y + e, side)
    const m = [a[0] - c[0], a[1] - c[1], a[2] - c[2]],
      n = [q[0] - d[0], q[1] - d[1], q[2] - d[2]]
    let v = [m[1] * n[2] - m[2] * n[1], m[2] * n[0] - m[0] * n[2], m[0] * n[1] - m[1] * n[0]]
    const l = hypot(...v) || 1
    v = v.map((k) => k / l)
    const p = skin(u, y, side)
    return v[0] * p[0] + v[2] * (p[2] - max(-zn + 0.8, min(zn - 0.8, p[2]))) < 0 ? v.map((k) => -k) : v
  }
  const above = (u, y, side, d = lift) => {
    const p = skin(u, y, side),
      n = outwards(u, y, side)
    return [p[0] + n[0] * d, p[1] + n[1] * d, p[2] + n[2] * d]
  }
  const inside = (p) => [p[0] * 0.2, (b.sill + b.belt) / 2, max(-zn + 0.7, min(zn - 0.7, p[2]))]
  // A patch above the skin: four corners [u, y], from the front lower one around.
  function patch(corners, look, { sides = [1, -1], n, m, d, uv } = {}) {
    const [a, c, e, g] = corners
    const long = max(abs(a[0] - c[0]), abs(e[0] - g[0])),
      tall = max(abs(a[1] - g[1]), abs(c[1] - e[1]))
    n ??= far ? 1 : max(1, Math.ceil(long / (fine ? 0.13 : 0.4)))
    m ??= far ? 1 : max(1, Math.ceil(tall / (fine ? 0.17 : 0.5)))
    // Straight along the side of a long car, bent only at its corners.
    if (min(a[0], g[0]) > plan.side(zn - 0.7) && max(c[0], e[0]) < plan.side(-zn + 0.7)) n = min(n, fine ? 12 : 1)
    for (const side of sides) {
      const point = (i, j) => {
        const p = i / n,
          q = j / m
        const u = mix(mix(a[0], c[0], p), mix(g[0], e[0], p), q),
          y = mix(mix(a[1], c[1], p), mix(g[1], e[1], p), q)
        return above(u, y, side, d)
      }
      const middle = point(n / 2, m / 2)
      s.grid(point, n, m, { group: 'patch' + s.faces.length, side: side > 0 ? 1 : 2, ...look }, inside(middle), uv && ((i, j) => uv(side > 0 ? i / n : i / n, j / m, side)))
    }
  }
  // Across the nose or the tail, from side to side in one piece.
  function across(end, x, y0, y1, look, { x1 = x, d, uv } = {}) {
    const f = end > 0 ? plan.front : plan.back
    const n = far ? 1 : max(2, Math.ceil((x * 2) / (fine ? 0.2 : 0.7))),
      m = far ? 1 : max(1, Math.ceil((y1 - y0) / 0.2))
    const point = (i, j) => {
      const h = mix(x, x1, j / m),
        X = mix(-h, h, i / n)
      return above(f(abs(X)), mix(y0, y1, j / m), X < 0 ? -1 : 1, d)
    }
    s.grid(point, n, m, { group: 'patch' + s.faces.length, ...look }, inside([0, 0, end * zn]), uv && ((i, j) => [end > 0 ? i / n : 1 - i / n, j / m]))
  }

  // ---- the lower body. Columns along the outline, closer at the wheels.
  const [zf, zr] = b.axles
  const cols = [] // [u, height where the metal begins]
  const add = (u, y) => cols.push([u, y ?? foot(plan.point(u)[1])])
  const bend = fine ? [0, 0.18, 0.35, 0.5, 0.62, 0.72, 0.8, 0.87, 0.925, 0.965, 0.99] : far ? [0, 0.8] : [0, 0.55, 0.82, 0.96]
  for (const f of bend) add(plan.front(w * f))
  const places = []
  const covered = b.skirts // the rear wheels of a bus stand half hidden
  for (const [k, z] of [zf, zr].entries()) {
    const Rk = covered && k ? R : R
    if (far) {
      places.push([z + Rk * 0.92, 0], [z + Rk * 0.55, 1], [z - Rk * 0.55, 1], [z - Rk * 0.92, 0])
      continue
    }
    const steps = fine ? 18 : 6
    places.push([z + Rk, 0])
    for (let q = 0; q <= steps; q++) {
      const a = (q / steps) * PI
      places.push([z + Rk * cos(a), r + Rk * sin(a) * (b.arch ?? 1)])
    }
    places.push([z - Rk, 0])
  }
  // More columns along the sides, so that light runs along them in a soft line.
  if (fine && !b.bus) for (let z = zn - 0.5; z > -zn + 0.4; z -= 0.2) if (abs(z - zf) > R + 0.05 && abs(z - zr) > R + 0.05) places.push([z, 0])
  for (const z of b.lines ?? []) if (!far || b.bus) places.push([z, 0])
  places.sort((a, c) => c[0] - a[0] || (a[0] > 0 ? a[1] - c[1] : 0))
  // At the edge of an arch the metal first goes down to the sill, then up again.
  for (const [k, z] of [zf, zr].entries()) {
    const at = places.map((p, i) => i).filter((i) => abs(places[i][0] - z) <= R + 1e-6)
    void k
    const part = at.map((i) => places[i]).sort((a, c) => c[0] - a[0])
    const head_ = part.filter((p) => abs(p[0] - z - R) < 1e-6).sort((a, c) => a[1] - c[1]),
      tail_ = part.filter((p) => abs(p[0] - z + R) < 1e-6).sort((a, c) => c[1] - a[1]),
      rest = part.filter((p) => abs(abs(p[0] - z) - R) >= 1e-6)
    ;[...head_, ...rest, ...tail_].forEach((p, i) => (places[at[i]] = p))
  }
  const u0 = plan.front(w * bend.at(-1)),
    u1 = plan.back(w * bend.at(-1))
  for (const [z, y] of places) {
    const u = plan.side(z)
    if (u <= u0 + 0.02 || u >= u1 - 0.02) continue
    if (far && y) add(u, r + R * 0.62)
    else add(u, y || undefined)
  }
  for (const f of [...bend].reverse()) add(plan.back(w * f))
  const rows = b.rows?.[level] ?? (fine ? [0, 0.05, 0.12, 0.22, 0.34, 0.46, 0.57, 0.66, 0.7, 0.735, 0.76, 0.79, 0.85, 0.92, 0.965, 1] : far ? [0, 0.45, 1] : [0, 0.22, 0.5, 0.8, 1])
  const heightAt = (i, j) => {
    const [u, lo] = cols[i]
    return mix(lo, topAt(plan.point(u)[1]), rows[j])
  }
  const two = b.two // buses have another colour below a line
  for (const side of [1, -1])
    s.grid(
      (i, j) => skin(cols[i][0], heightAt(i, j), side),
      cols.length - 1,
      rows.length - 1,
      (i, j) => ({ group: 'skin', kind: two && (rows[j] + rows[j + 1]) / 2 > two[0] && (rows[j] + rows[j + 1]) / 2 < two[1] ? plain : paint, rgb: two && (rows[j] + rows[j + 1]) / 2 > two[0] && (rows[j] + rows[j + 1]) / 2 < two[1] ? two[2] : 0xffffff }),
      (i) => inside(skin(cols[i][0], b.belt, side)),
    )
  // Bonnet, boot and what lies under the cabin.
  const steps = far ? [1, 0] : fine ? [1, 0.97, 0.92, 0.82, 0.62, 0.42, 0.2, 0] : [1, 0.7, 0]
  const crown = b.crown ?? 0.05
  for (const side of [1, -1])
    s.grid(
      (i, j) => {
        const u = cols[i][0],
          y = topAt(plan.point(u)[1]),
          p = skin(u, y, side),
          f = steps[j]
        const ends = max(0, min(1, (zn - abs(p[2])) / 0.5))
        return [p[0] * f, y + (1 - f * f) * crown * ends + (f < 1 ? min(0.012, crown) : 0), p[2]]
      },
      cols.length - 1,
      steps.length - 1,
      { group: 'skin', kind: paint, crease: 0.8 },
      (i) => {
        const p = skin(cols[i][0], b.belt, side)
        return [p[0], topAt(p[2]) - 1, p[2]]
      },
    )
  // Dark hollows behind the wheels, and the floor.
  if (!far)
    for (const side of [1, -1])
      for (const z of [zf, zr]) {
        const N = fine ? 18 : 6,
          deep = 0.3
        const lip = (i, d) => {
          const a = (i / N) * PI,
            Z = z + R * cos(a),
            Y = r + R * sin(a) * (b.arch ?? 1),
            [x, , back] = skin(plan.side(Z), Y, side)
          return [x - side * d, Y, back]
        }
        s.grid((i, j) => lip(i, j * deep), N, 1, { group: 'well', kind: plain, rgb: 0x0b0b0c }, [side * (w - 0.1), r + 5, z])
        for (let i = 0; i < N; i++) s.face([lip(i, deep), lip(i + 1, deep), [side * (w - deep), b.sill, z]], { group: 'well', kind: plain, rgb: 0x070708 }, [0, r, z])
        for (const e of [1, -1]) s.face([lip(e > 0 ? 0 : N, 0), lip(e > 0 ? 0 : N, deep), [side * (w - deep), b.sill, z + e * R], [side * (w - 0.02), b.sill, z + e * R]], { group: 'well', kind: plain, rgb: 0x0b0b0c }, [side * w, r, z + e * R * 2])
      }
  {
    const y = b.sill + 0.02,
      x = w - 0.09,
      l = zn - 0.22
    s.face([[-x, y, -l], [x, y, -l], [x, y, l], [-x, y, l]], { group: 'floor', kind: plain, rgb: 0x060606 }, [0, 1, 0])
  }

  if (wheels) addWheels(s, b, level)
  const kit = { s, b, plan, skin, patch, across, above, fine, far, level, lift, w, zn, topAt }
  if (b.cabin) cabin(kit)
  if (b.bus) busParts(kit)
  else carParts(kit)
  return s.done()
}

// ---------------------------------------------------------------- the cabin

// Four posts: [z, y] of the foot and of the head of the windscreen and of the rear
// window, the roof line between them, and how much the sides lean in.
function cabin({ s, b, skin, plan, fine, far, w, topAt, lift }) {
  const { screen, back, roof, lean = 0.76, seat = 0.93, posts, upright } = b.cabin
  // The walls of a van stand nearly upright and turn into the roof only at the very top.
  const turnIn = (u) => (!upright ? u : u < 0.86 ? (u / 0.86) * 0.4 : 0.4 + ((u - 0.86) / 0.14) * 0.6)
  const [[za, ya], [zA, yA]] = screen,
    [[zc, yc], [zC, yC]] = back
  const line = [[zC, yC], ...roof, [zA, yA]]
  const wideAt = (z, y) => {
    const base = abs(skin(plan.side(z), b.belt)[0]) * seat
    return mix(base, w * lean, turnIn(max(0, min(1, (y - b.belt) / (yA - b.belt)))))
  }
  // A place on the side: s from the rear post to the front post, h from foot to head.
  const place = (f, h, side) => {
    const z0 = mix(zc, za, f),
      z1 = mix(zC, zA, f)
    const y0 = min(max(topAt(z0) - 0.03, mix(yc, ya, f)), max(yc, ya)),
      y1 = curve(line, z1)
    const z = mix(z0, z1, h),
      y = mix(y0, y1, h)
    return [side * (wideAt(z, y) + sin(PI * h) * 0.018 + (h > 0.999 ? 0 : 0)), y, z]
  }
  const mid = [0, b.belt - 0.6, (za + zc) / 2]
  // posts: what stands along the side, from the rear: [from, to, what].
  const cuts = [0, ...posts.flatMap(([, to]) => [to])]
  const inPost = (f) => posts.find(([from, to]) => f >= from && f <= to)[2]
  const rows = far ? [0, 0.1, 0.9, 1] : fine ? [0, 0.075, 0.115, 0.5, 0.875, 0.915, 1] : [0, 0.09, 0.9, 1]
  const sidePaint = b.cabin.dark ? { kind: plain, rgb: black } : { kind: paint }
  for (const side of [1, -1])
    s.grid(
      (i, j) => place(cuts[i], rows[j], side),
      cuts.length - 1,
      rows.length - 1,
      (i, j) => {
        const what = inPost((cuts[i] + cuts[i + 1]) / 2),
          h = (rows[j] + rows[j + 1]) / 2
        if (what === 'paint') return { group: 'cabin', kind: paint }
        if (h < 0.076 || h > 0.914 || (!fine && (h < 0.09 || h > 0.9))) return h > 0.5 ? { group: 'cabin', kind: paint } : { group: 'cabin', ...sidePaint, kind: paint }
        if (what === 'black') return { group: 'cabin', kind: plain, rgb: black }
        if (fine && (h < 0.12 || h > 0.87)) return b.chrome && h < 0.12 ? { group: 'cabin', kind: metal, rgb: chrome } : { group: 'cabin', kind: plain, rgb: black }
        return { group: 'cabin', kind: glass, rgb: b.cabin.blind && what === 'blind' ? 0xffffff : 0x20262d, ...(what === 'blind' ? { kind: paint } : {}) }
      },
      mid,
    )
  // Windscreen and rear window, from post to post with a soft bend.
  const pane_ = (f, bulge, wiper) => {
    const nx = fine ? [-1, -0.93, -0.88, -0.45, 0, 0.45, 0.88, 0.93, 1] : far ? [-1, -0.9, 0.9, 1] : [-1, -0.91, 0, 0.91, 1],
      ny = fine ? [0, 0.05, 0.5, 0.93, 1] : [0, 0.06, 0.94, 1]
    s.grid(
      (i, j) => {
        const p = place(f, ny[j], 1),
          x = nx[i]
        return [p[0] * x, p[1] + (1 - x * x) * 0.03 * ny[j], p[2] + (1 - x * x) * bulge * mix(1, 0.6, ny[j])]
      },
      nx.length - 1,
      ny.length - 1,
      (i, j) => {
        const x = abs(nx[i] + nx[i + 1]) / 2,
          h = (ny[j] + ny[j + 1]) / 2
        if (x > 0.92 || (!fine && x > 0.9)) return { group: 'glass' + f, kind: paint }
        if (!far && (h < 0.06 || h > 0.93 || (fine && x > 0.87))) return { group: 'glass' + f, kind: plain, rgb: black }
        return { group: 'glass' + f, kind: glass, rgb: f ? 0x232a31 : 0x1b2026 }
      },
      mid,
    )
    void wiper
  }
  pane_(1, 0.11)
  if (b.cabin.shut) {
    // The rear of a van: sheet metal.
    const nx = [-1, 0, 1]
    s.grid((i, j) => { const p = place(0, j / 2, 1); return [p[0] * nx[i], p[1], p[2]] }, 2, 2, { group: 'glass0', kind: paint }, mid)
  } else pane_(0, -0.07)
  // The roof.
  const nx = fine ? [-1, -0.94, -0.6, 0, 0.6, 0.94, 1] : [-1, 0, 1],
    nz = far ? 2 : fine ? 7 : 4
  s.grid(
    (i, j) => {
      const p = place(j / nz, 1, 1),
        x = nx[i]
      const end = j === 0 || j === nz ? 1 : 0
      return [p[0] * x, p[1] + (1 - x * x) * 0.03 + (abs(x) < 1 && !end ? 0.012 : 0), p[2] + (end ? (1 - x * x) * (j ? 0.066 : -0.042) : 0)]
    },
    nx.length - 1,
    nz,
    { group: 'roof', kind: paint, crease: 0.6 },
    [0, 0, (zA + zC) / 2],
  )
  if (fine && b.rails)
    for (const side of [1, -1]) {
      const [a, c] = b.rails,
        x = w * lean * 0.94
      s.box(side * x, curve(line, (a + c) / 2) + 0.055, (a + c) / 2, 0.035, 0.03, abs(a - c), { kind: metal, rgb: 0x6d7175 })
      for (const z of [a + 0.05, c - 0.05]) s.box(side * x, curve(line, z) + 0.02, z, 0.04, 0.07, 0.09, { kind: plain, rgb: black })
    }
  void lift
}

// ---------------------------------------------------------------- lamps, grille, doors

function plates(kit) {
  const { b, across, far, fine } = kit
  if (far) return
  const [f, r] = b.plate
  for (const [end, y] of [[1, f], [-1, r]]) {
    if (y == null) continue
    if (fine) across(end, 0.275, y - 0.066, y + 0.066, { kind: plain, rgb: 0x1b1c1e }, { d: b.bumper ? 0.05 : 0.034 })
    across(end, 0.26, y - 0.056, y + 0.056, { kind: plate }, { d: fine ? (b.bumper ? 0.056 : 0.04) : 0.045, uv: true })
  }
}
function carParts(kit) {
  const { s, b, plan, patch, across, above, fine, far, w, zn, lift } = kit
  const F = plan.front,
    B = plan.back,
    S = plan.side
  const dark = { kind: plain, rgb: seam }
  // Bumpers of black plastic, or a dark lower edge.
  if (b.bumper) {
    const [y0, y1, rgb = 0x2b2c2f, wrap = 0.42] = b.bumper
    for (const [a, c] of [[0, S(zn - wrap)], [S(-zn + wrap), plan.total]])
      patch([[a, y0], [c, y0], [c, y1], [a, y1]], { kind: rgb === chrome ? metal : plain, rgb }, { d: fine ? 0.038 : 0.03, m: fine ? 3 : 1 })
  } else if (!far) {
    const y = b.sill + 0.06
    if (fine && !b.bus) {
      // One dark lip from wheel to wheel, lowest at the wheels.
      const top = b.mouth?.[1] ?? y + 0.13,
        reach = b.wheel + 0.075,
        from = S(b.axles[0] + reach),
        to = S(b.axles[1] - reach),
        bend = F(w * 0.8),
        turn = B(w * 0.72)
      for (const [a, c, h0, h1, rgb, foot] of [[0, bend, top, top - 0.01, 0x141517, y], [bend, from, top - 0.01, y + 0.045, 0x141517, y], [to, turn, y + 0.05, b.sill + 0.19, 0x1d1e20, y], [turn, plan.total, b.sill + 0.19, b.sill + 0.2, 0x1d1e20, y]])
        patch([[a, foot], [c, foot], [c, h1], [a, h0]], { kind: plain, rgb }, { m: 4, d: lift + 0.011 })
    } else {
      patch([[0, y], [F(w * 0.8), y], [F(w * 0.78), b.mouth?.[1] ?? y + 0.13], [0, b.mouth?.[1] ?? y + 0.13]], { kind: plain, rgb: 0x141517 }, { m: fine ? 5 : 1, d: lift + 0.003 })
      patch([[B(w * 0.72), b.sill + 0.09], [plan.total, b.sill + 0.09], [plan.total, b.sill + 0.2], [B(w * 0.7), b.sill + 0.2]], { kind: plain, rgb: 0x1d1e20 }, { m: fine ? 5 : 1, d: lift + 0.004 })
    }
  }
  // Headlamps: [x inside, wrap around the corner to z, y0, y1 inside, y0, y1 outside]
  const [hx, hz, h0, h1, h2, h3] = b.lamp
  const lampEnd = S(zn - hz)
  if (b.round) {
    // Round lamps of the Niva and of the old E class.
    for (const [x, y, rad] of b.round) {
      const N = far ? 6 : fine ? 14 : 8
      for (const side of [1, -1]) {
        const c = above(F(x), y, side, lift + 0.02)
        const rim = (i, d, k) => {
          const a = (i / N) * 2 * PI
          return above(F(max(0.02, x + cos(a) * rad * k)), y + sin(a) * rad * k, side, d)
        }
        for (let i = 0; i < N; i++) {
          s.face([c, rim(i, lift + 0.012, 1), rim(i + 1, lift + 0.012, 1)], { kind: head, rgb: 0xe3e8ec, group: 'round', side: side > 0 ? 1 : 2 }, [0, y, 0], [[0.5, 0.5], [0, 0.5], [0, 0.5]])
          if (fine) s.face([rim(i, lift + 0.013, 1), rim(i + 1, lift + 0.013, 1), rim(i + 1, lift, 1.13), rim(i, lift, 1.13)], { kind: metal, rgb: chrome, group: 'ring' }, [0, y, 0])
        }
      }
    }
  } else {
    if (fine) patch([[F(hx - 0.006), h0 - 0.006], [lampEnd + 0.006, h2 - 0.005], [lampEnd + 0.006, h3 + 0.006], [F(hx - 0.006), h1 + 0.006]], dark, { d: 0.004 })
    patch([[F(hx), h0], [lampEnd, h2], [lampEnd, h3], [F(hx), h1]], { kind: head, rgb: 0xdfe5ea }, { d: lift + 0.006, uv: (i, j) => [i, j] })
  }
  if (b.amber && !far) {
    // Orange glasses beside or below the headlamps.
    const [x0, z1, y0, y1] = b.amber
    patch([[F(x0), y0], [S(zn - z1), y0], [S(zn - z1), y1], [F(x0), y1]], { kind: blink, rgb: 0xe07a1c }, { d: lift + 0.016, m: fine ? 4 : 1 })
  } else if (!far) {
    const u = lampEnd - 0.1
    patch([[u, mix(h0, h2, 0.85) + 0.02], [lampEnd, h2 + 0.01], [lampEnd, h3 - 0.01], [u, mix(h1, h3, 0.85) - 0.01]], { kind: blink, rgb: b.clear ? 0xd9dde0 : 0xd78a3a }, { d: lift + 0.012, m: 1 })
  }
  // Grille: [half width, y0, y1, bars, chrome frame, narrower on top]
  if (b.grille && !far) {
    const [x, y0, y1, bars, frame, top = x] = b.grille
    if (frame) across(1, x + 0.025, y0 - 0.022, y1 + 0.022, { kind: metal, rgb: frame === 1 ? chrome : frame }, { x1: top + 0.025, d: lift })
    across(1, x, y0, y1, { kind: plain, rgb: 0x101113 }, { x1: top, d: lift + 0.006 })
    if (fine) for (let k = 0; k < bars; k++) {
      const y = mix(y0, y1, (k + 0.5) / bars),
        h = min(0.011, (y1 - y0) / bars / 3.2)
      across(1, mix(x, top, (k + 0.5) / bars) - 0.01, y - h, y + h, { kind: frame ? metal : plain, rgb: frame ? 0x8b8f94 : 0x34363a }, { d: lift + 0.014 })
    }
    if (fine && b.post) patch([[0, y0], [0.016, y0], [0.016, y1], [0, y1]], { kind: metal, rgb: chrome }, { d: lift + 0.02 })
  }
  if (fine && b.fog) {
    const [x, y, l] = b.fog
    patch([[F(x), y - 0.045], [F(x + l), y - 0.045], [F(x + l), y + 0.045], [F(x), y + 0.045]], { kind: plain, rgb: 0x111214 }, { d: lift + 0.004 })
    patch([[F(x + l * 0.3), y - 0.028], [F(x + l * 0.72), y - 0.028], [F(x + l * 0.72), y + 0.028], [F(x + l * 0.3), y + 0.028]], { kind: metal, rgb: 0xb9bec2 }, { d: lift + 0.009 })
  }
  // Tail lamps: like the headlamps, red outside, white and orange inside.
  const [tx, tz, t0, t1, t2, t3] = b.rearLamp
  const te = S(-zn + tz)
  if (fine) patch([[B(tx) + 0.006, t0 - 0.006], [te - 0.006, t2 - 0.006], [te - 0.006, t3 + 0.006], [B(tx) + 0.006, t1 + 0.006]], dark, { d: 0.004 })
  patch([[B(tx), t0], [te, t2], [te, t3], [B(tx), t1]], { kind: tail, rgb: 0x96121a }, { d: lift + 0.006, uv: (i, j) => [i, j] })
  if (!far) {
    const u0 = B(tx),
      u1 = B(tx + 0.12),
      lo = t0 + (t1 - t0) * 0.08,
      hi = t0 + (t1 - t0) * 0.42
    patch([[u0 - 0.01, lo], [u1, lo], [u1, hi], [u0 - 0.01, hi]], { kind: reverse, rgb: 0xd9dcdd }, { d: lift + 0.012, m: 1 })
    patch([[u0 - 0.01, hi], [u1, hi], [u1, hi + (t1 - t0) * 0.26], [u0 - 0.01, hi + (t1 - t0) * 0.26]], { kind: blink, rgb: 0xc9641c }, { d: lift + 0.012, m: 1 })
  }
  plates(kit)
  if (!far && b.strip) {
    // A bar of chrome or red above the number plate.
    const [x, y, h, rgb, k = metal] = b.strip
    across(-1, x, y - h, y + h, { kind: k, rgb }, { d: lift + 0.01 })
  }
  if (!fine) {
    if (!far) for (const side of [1, -1]) mirror(kit, side)
    return
  }
  // Gaps of the doors, the boot lid and the bonnet. [z below, z above]
  const gap = 0.0055,
    belt = b.belt - 0.012
  for (const [z0, z1, y0 = b.sill + 0.1, y1 = belt] of b.doors) patch([[S(z0) - gap, y0], [S(z0) + gap, y0], [S(z1) + gap, y1], [S(z1) - gap, y1]], dark, { n: 1, m: 22, d: 0.005 })
  const ends = b.doors.map((d) => d[0])
  patch([[S(max(...ends)), b.sill + 0.1], [S(min(...ends)), b.sill + 0.1], [S(min(...ends)), b.sill + 0.112], [S(max(...ends)), b.sill + 0.112]], dark, { n: 4, m: 1, d: 0.004 })
  for (const [z, y] of b.handles) patch([[S(z + 0.095), y - 0.017], [S(z - 0.095), y - 0.017], [S(z - 0.095), y + 0.017], [S(z + 0.095), y + 0.017]], b.old ? { kind: metal, rgb: b.old === 1 ? 0x9a9da0 : 0x232427 } : { kind: paint, rgb: 0xdadada }, { n: 1, m: 1, d: 0.024 })
  if (b.trim) {
    const [y, h, rgb = 0x26272a] = b.trim
    for (const [a, c] of [[b.axles[0] - b.wheel - 0.1, b.axles[1] + b.wheel + 0.1]]) patch([[S(a), y - h], [S(c), y - h], [S(c), y + h], [S(a), y + h]], { kind: rgb === chrome ? metal : plain, rgb }, { n: 3, m: 1, d: 0.013 })
  }
  if (b.lips) {
    // Arches of black plastic on jeeps.
    for (const z of b.axles)
      for (const side of [1, -1])
        s.grid(
          (i, j) => {
            const a = (i / 10) * PI,
              R = b.wheel + 0.05 + j * 0.055
            const Z = z + R * cos(a),
              Y = b.wheel + R * sin(a)
            return above(S(Z), Y, side, 0.012)
          },
          10,
          1,
          { group: 'lip' + z + side, kind: plain, rgb: 0x2a2b2d },
          [0, b.wheel, z],
        )
    patch([[S(b.axles[0] - b.wheel - 0.06), b.sill + 0.02], [S(b.axles[1] + b.wheel + 0.06), b.sill + 0.02], [S(b.axles[1] + b.wheel + 0.06), b.sill + 0.12], [S(b.axles[0] - b.wheel - 0.06), b.sill + 0.12]], { kind: plain, rgb: 0x2a2b2d }, { n: 3, m: 1, d: 0.012 })
  }
  if (b.lid) {
    const [y0, x = 0.62] = b.lid
    across(-1, w * x, y0 - 0.006, y0 + 0.006, dark, { d: 0.005 })
    patch([[B(w * x) - gap, y0], [B(w * x) + gap, y0], [B(w * x) + gap, b.tail.at(-1)[0] - 0.02], [B(w * x) - gap, b.tail.at(-1)[0] - 0.02]], dark, { n: 1, m: 3, d: 0.005 })
  }
  if (!b.bus) smallParts(kit, { dark, lampEnd, te, S, B, F })
  // The line between bonnet and wing.
  const [za] = b.cabin.screen[0]
  for (const side of [1, -1]) {
    const point = (i, j) => {
      const z = mix(za + 0.05, zn - (b.front?.[0] ?? 0.62) * 0.55, i / 6),
        p = kit.skin(S(z), kit.topAt(z), side),
        f = mix(0.84, 0.76, i / 6)
      const ends_ = max(0, min(1, (zn - abs(p[2])) / 0.5))
      return [p[0] * f + (j - 0.5) * 0.011, kit.topAt(z) + (1 - f * f) * (b.crown ?? 0.05) * ends_ + 0.02, p[2]]
    }
    s.grid(point, 6, 1, { group: 'bonnet', ...dark }, [0, -5, 1])
    mirror(kit, side)
    // Wipers.
    void side
  }
}
// What makes a car look made of many parts when one stands beside it: the joints of
// the bumpers, reflectors, an exhaust, a badge, an aerial and the wipers.
function smallParts({ s, b, plan, patch, above, w, zn, lift }, { dark, lampEnd, te, S, B, F }) {
  const [zf, zr] = b.axles,
    arch = b.wheel + 0.07,
    [, , , , h2] = b.lamp,
    [, , t0, , t2] = b.rearLamp
  if (!b.bumper) {
    // From the lamp to the wheel arch, and behind once around the tail.
    const y = max(b.sill + 0.24, h2 - 0.02),
      yr = max(b.sill + 0.26, min(t0, t2) - 0.03),
      zy = (yy) => Math.sqrt(max(0, arch ** 2 - (yy - b.wheel) ** 2))
    if (zf + zy(y) + 0.05 < zn - 0.2) patch([[min(lampEnd, S(zf + zy(y)) - 0.05), y], [S(zf + zy(y)), y - 0.02], [S(zf + zy(y)), y - 0.013], [min(lampEnd, S(zf + zy(y)) - 0.05), y + 0.007]], dark, { m: 1, d: 0.005 })
    patch([[S(zr - zy(yr)), yr], [te, yr], [te, yr + 0.007], [S(zr - zy(yr)), yr + 0.007]], dark, { m: 1, d: 0.005 })
    patch([[te, yr], [plan.total, yr], [plan.total, yr + 0.007], [te, yr + 0.007]], dark, { m: 1, d: 0.005 })
    // Red reflectors low in the bumper.
    const low = b.sill + 0.235
    if (yr - low > 0.09) patch([[B(w * 0.6), low], [B(w * 0.86), low], [B(w * 0.86), low + 0.032], [B(w * 0.6), low + 0.032]], { kind: tail, rgb: 0x7c1016 }, { m: 1, d: lift + 0.006 })
  }
  // Two rings of steel under the bumper: the exhaust.
  const X = -w * 0.55,
    Y = b.sill + (b.bumper ? 0.02 : 0.045),
    Z = -zn + 0.1
  for (let i = 0; i < 10; i++) {
    const at = (k, r, z) => [X + cos((k / 10) * 2 * PI) * r, Y + sin((k / 10) * 2 * PI) * r, z]
    s.face([at(i, 0.034, Z + 0.2), at(i + 1, 0.034, Z + 0.2), at(i + 1, 0.034, Z - 0.06), at(i, 0.034, Z - 0.06)], { group: 'pipe', kind: metal, rgb: 0x8d9094 }, [X, Y, Z + 0.1])
    s.face([at(i, 0.034, Z - 0.06), at(i + 1, 0.034, Z - 0.06), at(i + 1, 0.026, Z - 0.058), at(i, 0.026, Z - 0.058)], { group: 'pipe1', kind: metal, rgb: chrome }, [X, Y, Z + 0.1])
    s.face([at(i, 0.026, Z - 0.03), at(i + 1, 0.026, Z - 0.03), [X, Y, Z - 0.028]], { group: 'pipe2', kind: plain, rgb: 0x08080a }, [X, Y, Z + 0.1])
  }
  // A plain round badge before and behind. No maker's sign.
  for (const [end, y] of [[1, (b.grille?.[2] ?? b.lamp[3] - 0.04) + 0.055], [-1, (b.plate[1] + 0.056 + b.tail.at(-1)[0]) / 2]]) {
    const r = 0.034,
      at = (i, k, d = 0.012) => {
        const x = cos((i / 12) * 2 * PI) * r * 1.25 * k
        return above((end > 0 ? F : B)(max(0.001, abs(x))), y + sin((i / 12) * 2 * PI) * r * k, x < 0 ? -1 : 1, lift + d)
      }
    const mid = [0, y, end * (zn - 0.6)]
    for (let i = 0; i < 12; i++) {
      s.face([at(i, 1, 0), at(i + 1, 1, 0), at(i + 1, 0.86), at(i, 0.86)], { group: 'badge' + end, kind: metal, rgb: chrome }, mid)
      s.face([at(i, 0.86), at(i + 1, 0.86), at(i + 1, 0.7, 0.006), at(i, 0.7, 0.006)], { group: 'badge' + end, kind: metal, rgb: chrome }, mid)
      s.face([at(i, 0.7, 0.006), at(i + 1, 0.7, 0.006), at(0, 0, 0.006)], { group: 'field' + end, kind: metal, rgb: 0x33373c }, mid)
    }
  }
  // Two wipers at the foot of the windscreen.
  const [[z0, y0], [z1, y1]] = b.cabin.screen,
    slope = hypot(z1 - z0, y1 - y0),
    on = (x, t, d) => {
      const q = 1 - (x / (w * 0.8)) ** 2
      return [x, mix(y0, y1, t) + q * 0.03 * t + ((z0 - z1) / slope) * d, mix(z0, z1, t) + q * 0.11 * mix(1, 0.6, t) + ((y1 - y0) / slope) * d]
    }
  for (const [x0, x1] of [[0.62, 0.02], [0.02, -0.52]])
    for (const [h, d, look] of [[0.018, 0.016, 0x101113], [0.007, 0.022, 0x2c2e31]])
      s.grid((i, j) => on(mix(x0, x1, i / 4) * w, mix(0.055, 0.1, i / 4) + (j - 0.5) * (h / slope), d), 4, 1, { group: 'wiper' + x0 + h, kind: plain, rgb: look }, [0, y0 - 1, z1 - 0.4])
  // The fin of the aerial.
  if (!b.old && !b.cabin.shut) {
    const [z, y] = b.cabin.roof[0]
    s.box(0, y + (b.crown ?? 0.05) * 0.5 + 0.03, z - 0.05, 0.022, 0.045, 0.1, { kind: paint }, { pitch: 0.16 })
  }
}
function mirror({ s, b, fine, w }, side) {
  const [za] = b.cabin.screen[0],
    z = za - (b.mirror?.[0] ?? 0.2),
    y = b.belt + (b.mirror?.[1] ?? 0.09),
    [l, h] = b.mirror?.[2] ?? [0.19, 0.115]
  const look = b.old || b.mirror?.[3] ? { kind: plain, rgb: 0x1c1d1f } : { kind: paint }
  if (!fine) {
    s.box(side * (w + 0.055), y, z, l, h, 0.09, look, { yaw: side * 0.22 })
    return
  }
  // A shell, smaller towards the front, with the glass behind.
  const ring = [[0.5, -0.28], [0.36, -0.5], [-0.36, -0.5], [-0.5, -0.2], [-0.46, 0.34], [-0.3, 0.5], [0.34, 0.5], [0.5, 0.26]]
  const at = (i, d, k) => {
    const [a, c] = ring[i % 8]
    const X = side * a * l * k,
      Z = d - a * l * k * 0.25
    return [side * (w + 0.055) + X, y + c * h * k, z + Z]
  }
  const mid = [side * (w + 0.055), y, z]
  for (let i = 0; i < 8; i++) {
    s.face([at(i, -0.045, 1), at(i + 1, -0.045, 1), at(i + 1, 0.03, 0.94), at(i, 0.03, 0.94)], { group: 'mirror' + side, crease: 0.4, ...look }, mid)
    s.face([at(i, 0.03, 0.94), at(i + 1, 0.03, 0.94), at(i + 1, 0.075, 0.6), at(i, 0.075, 0.6)], { group: 'mirror' + side, crease: 0.4, ...look }, mid)
    s.face([at(i, -0.045, 1), at(i + 1, -0.045, 1), [mid[0], mid[1], mid[2] - 0.042]], { group: 'mirrorglass' + side, kind: glass, rgb: 0x3a434b }, mid)
  }
  for (let i = 1; i < 7; i++) s.face([at(0, 0.075, 0.6), at(i, 0.075, 0.6), at(i + 1, 0.075, 0.6)], { group: 'mirror' + side, crease: 0.4, ...look }, mid)
  s.box(side * (w - 0.06), y - h * 0.42, z + 0.01, 0.12, 0.035, 0.06, { kind: plain, rgb: 0x1c1d1f })
}

// ---------------------------------------------------------------- buses

function busParts(kit) {
  const { s, b, plan, patch, across, fine, far, w, zn } = kit
  const F = plan.front,
    B = plan.back,
    S = plan.side,
    q = b.bus
  const window_ = { kind: pane, rgb: 0x1b2229 },
    frame = { kind: plain, rgb: 0x17191c }
  const L = far ? 0.05 : 0.012
  // The dark band of the windows runs all around, the panes lie in it.
  const [y0, y1] = q.band
  if (q.dark) patch([[S(q.from), y0], [S(q.to), y0], [S(q.to), y1], [S(q.from), y1]], frame, { d: L, m: far ? 1 : 2, n: far ? 1 : 4 })
  for (const side of [1, -1]) {
    const list = q.panes[side > 0 ? 0 : 1]
    for (const [a, c, lo = y0 + 0.06, hi = y1 - 0.06] of list) {
      if (far && !q.dark) continue
      patch([[S(a), lo], [S(c), lo], [S(c), hi], [S(a), hi]], window_, { sides: [side], d: L + (far ? 0.02 : 0.008), n: 1, m: far ? 1 : 2, uv: (i, j) => [i, j] })
      if (fine && !q.dark) for (const [u0, u1, v0, v1] of [[a + 0.03, c - 0.03, lo - 0.03, lo], [a + 0.03, c - 0.03, hi, hi + 0.03], [a + 0.03, a, lo, hi], [c, c - 0.03, lo, hi]]) patch([[S(u0), v0], [S(u1), v0], [S(u1), v1], [S(u0), v1]], frame, { sides: [side], d: L + 0.004, n: 1, m: 1 })
    }
    if (far && !q.dark) patch([[S(list[0][0]), y0 + 0.06], [S(list.at(-1)[1]), y0 + 0.06], [S(list.at(-1)[1]), y1 - 0.06], [S(list[0][0]), y1 - 0.06]], window_, { sides: [side], d: L, n: 1, m: 1 })
  }
  // Doors are on the right.
  for (const [a, c] of q.doors) {
    const lo = b.sill + 0.06,
      hi = q.doorTop ?? y1 - 0.02
    patch([[S(a), lo], [S(c), lo], [S(c), hi], [S(a), hi]], frame, { sides: [-1], d: L + 0.004, n: 1, m: far ? 1 : 3 })
    if (!far)
      for (const k of [0, 1]) {
        const p = mix(a, c, k * 0.5 + 0.035),
          e = mix(a, c, k * 0.5 + 0.465)
        patch([[S(p), lo + 0.16], [S(e), lo + 0.16], [S(e), hi - 0.08], [S(p), hi - 0.08]], window_, { sides: [-1], d: L + 0.016, n: 1, m: 2, uv: (i, j) => [i, j] })
      }
  }
  // The windscreen reaches around the corners.
  const [sy0, sy1, wrap] = q.screen,
    end = S(zn - wrap)
  for (const [d, e, look, uv] of [[L, 0, frame], [L + 0.012, 0.05, { kind: glass, rgb: 0x1b2026 }, true]]) {
    const n = far ? 2 : fine ? 8 : 4
    patch([[0, sy0 + e], [end - e, sy0 + e * 2.4], [end - e, sy1 - e], [0, sy1 - e]], look, { d, n, m: far ? 1 : 3, uv: uv && ((i, j) => [i, j]) })
  }
  if (q.post && !far) patch([[0, sy0], [0.022, sy0], [0.022, sy1], [0, sy1]], frame, { d: L + 0.02, m: 3 })
  across(1, q.board[0], q.board[1], q.board[2], { kind: board, rgb: 0x0c0d0e }, { d: L + 0.02, uv: true })
  if (!far) across(-1, q.board[0] * 0.5, q.rear[1] - 0.24, q.rear[1] - 0.06, { kind: board, rgb: 0x0c0d0e }, { d: L + 0.02, uv: true })
  across(-1, q.rear[2], q.rear[0], q.rear[1], frame, { d: L })
  across(-1, q.rear[2] - 0.06, q.rear[0] + 0.06, q.rear[1] - (far ? 0.06 : 0.3), window_, { d: L + 0.01, uv: true })
  if (q.livery) for (const [a, c, lo, hi] of q.livery) patch([[S(a), lo], [S(c), lo], [S(c), hi], [S(a), hi]], { kind: paint }, { d: far ? 0.03 : 0.006, n: far ? 1 : 3, m: 1 })
  // Lamps.
  const [hx, hz, h0, h1, h2, h3] = b.lamp
  patch([[F(hx), h0], [S(zn - hz), h2], [S(zn - hz), h3], [F(hx), h1]], { kind: head, rgb: 0xdfe5ea }, { d: L + 0.014, uv: (i, j) => [i, j] })
  const [tx, tz, t0, t1] = b.rearLamp
  patch([[B(tx), t0], [B(tx - tz), t0], [B(tx - tz), t1], [B(tx), t1]], { kind: tail, rgb: 0x96121a }, { d: L + 0.014, uv: (i, j) => [i, j] })
  if (!far) {
    patch([[B(tx), t1 + 0.02], [B(tx - tz), t1 + 0.02], [B(tx - tz), t1 + 0.17], [B(tx), t1 + 0.17]], { kind: blink, rgb: 0xc9641c }, { d: L + 0.014, m: 1 })
    patch([[B(tx), t0 - 0.13], [B(tx - tz), t0 - 0.13], [B(tx - tz), t0 - 0.02], [B(tx), t0 - 0.02]], { kind: reverse, rgb: 0xb9bec2 }, { d: L + 0.014, m: 1 })
    patch([[S(zn - hz) + 0.03, h2 + 0.02], [S(zn - hz) + 0.17, h2 + 0.02], [S(zn - hz) + 0.17, h3 - 0.02], [S(zn - hz) + 0.03, h3 - 0.02]], { kind: blink, rgb: 0xd78a3a }, { d: L + 0.014, m: 1 })
    plates(kit)
    across(-1, w * 0.62, 0.78, q.rear[0] - 0.12, { kind: plain, rgb: 0x2a2c2e }, { d: L })
    if (fine) {
      for (let k = 0; k < 7; k++) {
        const y = mix(0.82, q.rear[0] - 0.16, (k + 0.5) / 7)
        across(-1, w * 0.58, y - 0.012, y + 0.012, { kind: plain, rgb: 0x111213 }, { d: L + 0.012 })
      }
      across(1, w * 0.5, b.sill + 0.12, b.sill + 0.24, { kind: plain, rgb: 0x17181a }, { d: L })
      // Seams of the flaps along the skirt.
      for (let z = zn - 2.6; z > -zn + 0.8; z -= 1.15) if (b.axles.every((a) => abs(a - z) > b.wheel + 0.16)) patch([[S(z) - 0.006, b.sill + 0.08], [S(z) + 0.006, b.sill + 0.08], [S(z) + 0.006, y0 - 0.08], [S(z) - 0.006, y0 - 0.08]], { kind: plain, rgb: 0x3a3d40 }, { n: 1, m: 2, d: 0.005 })
    }
    for (const side of [1, -1]) busMirror(kit, side, sy1)
    // Small orange lamps along the skirt, and two long wipers lying at the foot of the screen.
    for (let z = zn - 1.9; z > -zn + 1; z -= 2.3) {
      if (b.axles.some((a) => abs(a - z) < b.wheel + 0.2)) continue
      const sides = q.doors.some(([a, c]) => z < a + 0.1 && z > c - 0.1) ? [1] : [1, -1]
      patch([[S(z), 0.7], [S(z - 0.11), 0.7], [S(z - 0.11), 0.745], [S(z), 0.745]], { kind: blink, rgb: 0xc9641c }, { sides, d: L + 0.012, n: 1, m: 1 })
    }
    for (const [h, d, rgb] of [[0.026, 0.022, 0x0d0e0f], [0.009, 0.03, 0x34373a]]) {
      const lift = (v) => sy0 + 0.05 + v * 0.11 + (0.026 - h) / 2
      patch([[0.08, lift(0)], [end * 0.8, lift(1)], [end * 0.8, lift(1) + h], [0.08, lift(0) + h]], { kind: plain, rgb }, { d: L + d, n: fine ? 6 : 3, m: 1 })
    }
  }
  for (const [z, l, h, x = 0.8, rgb] of q.pods ?? []) {
    // Boxes on the roof: air conditioning, batteries, the gear of a trolleybus.
    const y = kit.topAt(z) + (b.crown ?? 0.05) - 0.03
    const look = rgb ? { kind: plain, rgb } : { kind: paint }
    const at = (i, j) => [mix(-x, x, i / 3) * mix(1, 0.88, j), y + h * j * (i === 0 || i === 3 ? 0.86 : 1), 0]
    const row = (j) => [0, 1, 2, 3].map((i) => at(i, j))
    const foot_ = row(0),
      head_ = row(1),
      l0 = l / 2,
      l1 = l / 2 - h * 0.9
    const from = [0, y - 0.3, z],
      g = 'pod' + z
    for (let i = 0; i < 3; i++) s.face([[...head_[i].slice(0, 2), z - l1], [...head_[i + 1].slice(0, 2), z - l1], [...head_[i + 1].slice(0, 2), z + l1], [...head_[i].slice(0, 2), z + l1]], { ...look, group: g }, from)
    for (const i of [0, 3]) s.face([[foot_[i][0], y, z - l0], [foot_[i][0], y, z + l0], [head_[i][0], head_[i][1], z + l1], [head_[i][0], head_[i][1], z - l1]], { ...look, group: g }, from)
    for (const e of [1, -1]) for (let i = 0; i < 3; i++) s.face([[foot_[i][0], y, z + e * l0], [foot_[i + 1][0], y, z + e * l0], [head_[i + 1][0], head_[i + 1][1], z + e * l1], [head_[i][0], head_[i][1], z + e * l1]], { ...look, group: g }, from)
  }
  if (q.poles) {
    // Two poles from the roof up to the wires, their feet on a frame.
    const { z, y, reach, x } = q.poles
    for (const side of [1, -1]) {
      const a = [side * 0.28, 3.42, z],
        c = [side * x, y, z - reach],
        t = far ? 0.045 : 0.032
      const N = far ? 3 : 4
      const ring = (p, k) => (i) => {
        const f = (i / N) * 2 * PI
        return [p[0] + cos(f) * t * k, p[1] + sin(f) * t * k * 0.8, p[2]]
      }
      const lo = ring(a, 1.4),
        hi = ring(c, 0.8)
      for (let i = 0; i < N; i++) s.face([lo(i), lo(i + 1), hi(i + 1), hi(i)], { group: 'pole' + side, kind: plain, rgb: 0x3b3e41, wheel: 9 }, [side * mix(0.28, x, 0.5), mix(3.42, y, 0.5), z - reach / 2])
      if (!far) {
        s.box(side * x, y + 0.03, z - reach - 0.05, 0.06, 0.07, 0.24, { kind: plain, rgb: 0x232426, wheel: 9 })
        s.box(side * 0.28, 3.34, z + 0.1, 0.16, 0.3, 0.7, { kind: plain, rgb: 0x4a4d50 })
      }
    }
  }
}

// The mirror of a bus hangs from an arm in front of the corner of its roof.
function busMirror({ s, w, zn, fine }, side, top) {
  const look = { kind: plain, rgb: 0x1b1c1e, crease: 0.4 },
    N = fine ? 10 : 6
  const x = side * (w + 0.1),
    z = zn + 0.13,
    y = top - 0.52,
    mid = [x, y, z]
  // The arm: up from the roof, forward and down into the housing.
  const way = [[w - 0.2, top + 0.06, zn - 0.2], [w - 0.02, top + 0.1, zn + 0.02], [w + 0.08, top + 0.02, zn + 0.12], [w + 0.1, top - 0.3, zn + 0.13]]
  const ring = (j, i) => {
    const [px, py, pz] = way[j],
      f = (i / 4) * 2 * PI,
      k = j === 0 ? 0 : j === 3 ? 1 : 0.6
    return [side * (px + cos(f) * 0.022), py + sin(f) * 0.022 * (1 - k), pz + sin(f) * 0.022 * k]
  }
  for (let j = 0; j < 3; j++) {
    const at = [0, 1, 2].map((e) => (way[j][e] + way[j + 1][e]) / 2)
    s.grid((i, k) => ring(j + k, i), 4, 1, { ...look, group: 'arm' + side }, [side * at[0], at[1], at[2]])
  }
  // The housing is round at its corners and thinner towards the front.
  const at = (i, k) => {
    const f = (i / N) * 2 * PI,
      e = (v) => Math.sign(v) * abs(v) ** 0.45,
      [size, d] = [[1, -0.05], [1.04, 0], [0.9, 0.055], [0.5, 0.085]][k]
    return [x + e(cos(f)) * 0.115 * size, y + e(sin(f)) * 0.225 * (1 - (1 - size) * 0.5), z + d]
  }
  s.grid(at, N, 3, { ...look, group: 'mirror' + side }, mid)
  for (let i = 1; i < N - 1; i++) {
    s.face([at(0, 3), at(i, 3), at(i + 1, 3)], { ...look, group: 'mirror' + side }, mid)
    s.face([at(0, 0), at(i, 0), at(i + 1, 0)], { group: 'mirrorglass' + side, kind: glass, rgb: 0x3a434b }, mid)
  }
}

// The small box with letters on the roof of a taxi, and nothing else.
export function taxiSign(level = 0) {
  const s = new Shell()
  if (level < 2) s.box(0, 0.02, 0, 0.62, 0.04, 0.2, { kind: plain, rgb: 0x1a1b1d })
  for (const e of [1, -1]) {
    const p = (i, j) => [(i - 0.5) * mix(0.58, 0.5, j) * e, 0.04 + j * 0.14, e * mix(0.085, 0.045, j)]
    s.face([p(0, 0), p(1, 0), p(1, 1), p(0, 1)], { kind: sign, rgb: 0xf3c11d }, [0, 0.1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]])
    s.face([[0.29 * e, 0.04, 0.085], [0.29 * e, 0.04, -0.085], [0.25 * e, 0.18, -0.045], [0.25 * e, 0.18, 0.045]], { kind: sign, rgb: 0xf3c11d }, [0, 0.1, 0], [[0, 0], [0, 0], [0, 0], [0, 0]])
  }
  s.face([[-0.25, 0.18, -0.045], [0.25, 0.18, -0.045], [0.25, 0.18, 0.045], [-0.25, 0.18, 0.045]], { kind: sign, rgb: 0xf3c11d }, [0, 0, 0], [[0, 0], [0, 0], [0, 0], [0, 0]])
  return s.done()
}
