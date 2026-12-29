import * as T from 'three'

// The basalt of the Matenadaran: walls, steps, floors, roof, metal and the carved parts
// are one mesh with one material (see matenadaranStone.js). No browser code here: the
// tests build the same stones.
export const kinds = { ashlar: 0, slab: 1, carved: 2, picture: 3, plaster: 4, roof: 5, metal: 6, tread: 7, terrace: 8, strips: 9, court: 10, plain: 11, soil: 12, stand: 13 }

const colour = new T.Color()
// Collects faces. Places are [u, height, v] in the frame of the court.
export class Mason {
  constructor() {
    this.position = []
    this.normal = []
    this.color = []
    this.cut = []
    this.lamp = []
    this.index = []
    this.kind = kinds.ashlar
    this.tint = 0xb9b7b0
    this.seed = 0
    this.glow = () => 0
    this.place = null
    this.flip = false
  }
  // Everything drawn in "work" is turned and moved: x to the right and z out of a wall
  // that faces "turn" (0 the avenue, a quarter to the right).
  at(u, v, turn, work, mirrored = false) {
    const [place, flip] = [this.place, this.flip], c = Math.cos(turn), s = Math.sin(turn), k = mirrored ? -1 : 1
    const own = ([x, y, z]) => [u + k * x * c + z * s, y, v - k * x * s + z * c]
    this.place = place ? (p) => place(own(p)) : own
    this.flip = flip !== mirrored
    work(this)
    this.place = place
    this.flip = flip
    return this
  }
  // The same work left and right of the axis.
  both(work) {
    work(this, 1)
    return this.at(0, 0, 0, () => work(this, -1), true)
  }
  set(kind, tint = this.tint, seed = 0) {
    this.kind = kinds[kind]
    this.tint = tint
    this.seed = seed
    return this
  }
  vertex(p, n, uv, shade = 1) {
    const q = p
    this.position.push(...q)
    this.normal.push(...n)
    colour.set(this.tint)
    this.color.push(colour.r * shade, colour.g * shade, colour.b * shade)
    this.cut.push(uv[0], uv[1], this.kind, this.seed)
    this.lamp.push(this.glow(q, n))
    return this.position.length / 3 - 1
  }
  // A flat piece. The corners run against the clock when one looks at it.
  face(corners, { uv, holes = [], shade } = {}) {
    let rings = [corners, ...holes]
    if (this.place) rings = rings.map((ring) => ring.map(this.place))
    if (this.flip) rings = rings.map((ring) => [...ring].reverse())
    const n = newell(rings[0]), flat = Math.abs(n[1]) > 0.7
    const h = Math.hypot(n[0], n[2]) || 1, t = flat ? [1, 0, 0] : [n[2] / h, 0, -n[0] / h]
    const b = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]]
    const plane = rings.map((ring) => ring.map((p) => new T.Vector2(p[0] * t[0] + p[1] * t[1] + p[2] * t[2], p[0] * b[0] + p[1] * b[1] + p[2] * b[2])))
    const own = uv && (this.flip ? [...uv].reverse() : uv)
    const first = this.position.length / 3
    rings.forEach((ring, i) => ring.forEach((p, k) => this.vertex(p, n, own && !i ? own[k] : flat ? [p[0], p[2]] : [p[0] * t[0] + p[2] * t[2], p[1]], Array.isArray(shade) ? shade[this.flip ? ring.length - 1 - k : k] : shade)))
    if (corners.length === 4 && !holes.length) {
      this.index.push(first, first + 1, first + 2, first, first + 2, first + 3)
      return this
    }
    // The outline runs against the clock, holes with it.
    if (T.ShapeUtils.isClockWise(plane[0])) throw new Error('turned face')
    for (const [a, c, d] of T.ShapeUtils.triangulateShape(plane[0], plane.slice(1))) this.index.push(first + a, first + c, first + d)
    return this
  }
  // An upright rectangle that faces the avenue: from x0 to x1, y0 to y1 at depth z.
  wall(x0, x1, y0, y1, z, rest) {
    return x1 - x0 > 1e-4 && y1 - y0 > 1e-4 ? this.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], rest) : this
  }
  // The side of a step in the wall: a strip that faces right (way 1) or left (-1).
  side(x, y0, y1, z0, z1, way, rest) {
    return this.face(way > 0 ? [[x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1]] : [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], rest)
  }
  floor(x0, x1, y, z0, z1, rest) {
    return this.face([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], rest)
  }
  under(x0, x1, y, z0, z1, rest) {
    return this.face([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], rest)
  }
  box(x0, x1, y0, y1, z0, z1, { skip = '', top } = {}) {
    if (!skip.includes('f')) this.wall(x0, x1, y0, y1, z1)
    if (!skip.includes('b')) this.face([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]])
    if (!skip.includes('r')) this.side(x1, y0, y1, z0, z1, 1)
    if (!skip.includes('l')) this.side(x0, y0, y1, z0, z1, -1)
    const old = this.kind
    if (top) this.kind = kinds[top]
    if (!skip.includes('t')) this.floor(x0, x1, y1, z0, z1)
    this.kind = old
    if (skip.includes('u')) this.under(x0, x1, y0, z0, z1)
    return this
  }
  // A curved piece between two rows of points with their own directions.
  strip(a, b, na, nb, ua, ub, shade) {
    const turn = (n) => {
      if (!this.place) return n
      const o = this.place([0, 0, 0]), p = this.place(n)
      return [p[0] - o[0], p[1] - o[1], p[2] - o[2]]
    }
    const row = (list, dirs, uv, k) => list.map((p, i) => this.vertex(this.place ? this.place(p) : p, turn(dirs[i]), uv[i], Array.isArray(shade) ? shade[k] : shade))
    const A = row(a, na, ua, 0), B = row(b, nb, ub, 1)
    for (let i = 1; i < a.length; i++) {
      const q = [A[i - 1], A[i], B[i], B[i - 1]]
      if (this.flip) q.reverse()
      this.index.push(q[0], q[1], q[2], q[0], q[2], q[3])
    }
    return this
  }
  // Round things: [radius, height] from below, round an upright axis.
  lathe(x, z, profile, sides = 16, { from = 0, turn = Math.PI * 2 } = {}) {
    const dirs = Array.from({ length: sides + 1 }, (_, i) => { const a = from - (turn * i) / sides; return [Math.sin(a), Math.cos(a)] }).reverse()
    for (let k = 1; k < profile.length; k++) {
      const [r0, y0, soft] = profile[k - 1], [r1, y1] = profile[k], l = Math.hypot(r1 - r0, y1 - y0) || 1
      const n = [(y1 - y0) / l, -(r1 - r0) / l]
      const row = (r, y) => dirs.map(([a, b]) => [x + a * r, y, z + b * r])
      const nn = dirs.map(([a, b]) => [a * n[0], n[1], b * n[0]]), wide = Math.max(r0, r1)
      const uv = (y) => dirs.map((_, i) => [(i / sides) * turn * wide, y])
      this.strip(row(r0, y0), row(r1, y1), nn, nn, uv(y0), uv(y0 + l), soft)
    }
    return this
  }
  // A moulding drawn along a line on the ground plan. The profile is [out, height], out to
  // the right of a viewer who stands inside; the line runs left to right for him outside.
  sweep(line, profile, { closed = false, high = () => 0, ends = true } = {}) {
    const n = line.length, count = closed ? n : n - 1
    const way = Array.from({ length: count }, (_, i) => {
      const a = line[i], b = line[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l, l]
    })
    const corner = (i) => {
      const a = way[closed ? (i + count - 1) % count : Math.max(0, i - 1)], b = way[closed ? i % count : Math.min(count - 1, i)]
      const k = Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1])
      return [(a[0] + b[0]) / k, (a[1] + b[1]) / k]
    }
    const spot = (i, [out, y]) => { const p = line[i % n], m = corner(i); return [p[0] + m[0] * out, y + high(p), p[1] + m[1] * out] }
    let run = 0
    for (let i = 0; i < count; i++) {
      let across = 0
      for (let k = 1; k < profile.length; k++) {
        const span = Math.hypot(profile[k][0] - profile[k - 1][0], profile[k][1] - profile[k - 1][1])
        if (span < 1e-5) continue
        this.face([spot(i, profile[k - 1]), spot(i + 1, profile[k - 1]), spot(i + 1, profile[k]), spot(i, profile[k])], this.kind === kinds.ashlar ? {} : { uv: [[run, across], [run + way[i][2], across], [run + way[i][2], across + span], [run, across + span]] })
        across += span
      }
      run += way[i][2]
    }
    if (!closed && ends) {
      const shape = profile.map((q) => spot(0, q)), last = profile.map((q) => spot(n - 1, q))
      this.face(shape)
      this.face([...last].reverse())
    }
    return this
  }
  // Pipes of the rails.
  pipe(points, r, sides = 8) {
    const V = (p) => new T.Vector3(...p)
    const rows = points.map((p, i) => {
      const a = V(points[Math.max(0, i - 1)]), b = V(points[Math.min(points.length - 1, i + 1)]), d = b.sub(a).normalize()
      const s = Math.abs(d.y) > 0.9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0).cross(d).normalize(), t = d.clone().cross(s).normalize(), s2 = t.clone().cross(d)
      return Array.from({ length: sides + 1 }, (_, k) => { const w = (k / sides) * Math.PI * 2; return s2.clone().multiplyScalar(Math.cos(w)).addScaledVector(t, Math.sin(w)).toArray() })
    })
    for (let i = 1; i < points.length; i++) {
      const at = (j) => rows[j].map((n) => points[j].map((c, k) => c + n[k] * r)), uv = rows[i].map((_, k) => [k / sides, i])
      this.strip(at(i - 1), at(i), rows[i - 1], rows[i], uv, uv)
    }
    return this
  }
}
function newell(ring) {
  let x = 0, y = 0, z = 0
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    x += (a[1] - b[1]) * (a[2] + b[2])
    y += (a[2] - b[2]) * (a[0] + b[0])
    z += (a[0] - b[0]) * (a[1] + b[1])
  })
  const l = Math.hypot(x, y, z) || 1
  return [x / l, y / l, z / l]
}
