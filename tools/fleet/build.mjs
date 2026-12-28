// Draws a car on its surface (body.mjs) and collects the triangles. What a point is made
// of is a "look": { kind, rgb } as in src/carShapes.js, a panel number for the paint,
// and how deep the piece lies.
import * as T from 'three'
import { Body, unit, cross, along, dot } from './body.mjs'
import { Sheet, inside } from './sheet.mjs'
import { mix, clamp, soft, curve, round, dense, circle, band, grown, spline } from './lines.mjs'
import { block } from '../../src/panels.js'
import { kinds } from '../../src/carShapes.js'

const { hypot, abs, min, max, sin, cos, PI, ceil, sign } = Math
export const K = { ...kinds, case: 15, drl: 16, strip: 17, net: 18, fixed: 19, hall: 11, board: 12, beacon: 20 }
// Numbers of the painted panels, for other bumpers, dents and the pictures on taxis.
export const panels = { body: 0, bonnet: 1, front: 2, rear: 3, doors: 4, roof: 5, boot: 6, wing: 7, mirror: 8 }
const look = (kind, rgb, more = {}) => ({ kind, rgb, depth: 0, panel: 0, ...more })
export const looks = {
  paint: look(K.paint, 0xffffff), dull: look(K.plain, 0x1b1c1e), black: look(K.plain, 0x0c0d0e), gap: look(K.plain, 0x060607), rubber: look(K.plain, 0x141516),
  gloss: look(K.metal, 0x101113), chrome: look(K.metal, 0xd3d6da), satin: look(K.metal, 0x8d9298), glass: look(K.glass, 0x1b2026), roofglass: look(K.metal, 0x0d0f11),
}
// What lies within a grille: 0 slats, 1 honeycomb, 2 upright bars, 3 points, 4 a net;
// "shine" 0 .. 255 is how bright its bars are.
export const net = (form, shine = 40, depth = -0.03) => look(K.net, (form << 16) | (shine << 8), { depth, wall: looks.black })
export const with_ = (l, more) => ({ ...l, ...more })

export class Out {
  constructor() { this.rows = []; this.index = [] }
  point(p, n, l, u = 0, v = 0, wheel = 0) { return this.rows.push({ p, n, kind: l.kind, rgb: l.rgb, u, v, wheel, panel: l.panel ?? 0 }) - 1 }
  // Three corners, turned so that the face looks the way its normals do.
  face(a, b, c) {
    const [p, q, r] = [this.rows[a], this.rows[b], this.rows[c]]
    const n = cross([q.p[0] - p.p[0], q.p[1] - p.p[1], q.p[2] - p.p[2]], [r.p[0] - p.p[0], r.p[1] - p.p[1], r.p[2] - p.p[2]])
    const l = hypot(...n)
    if (l < 1e-9) return
    dot(n, [p.n[0] + q.n[0] + r.n[0], p.n[1] + q.n[1] + r.n[1], p.n[2] + q.n[2] + r.n[2]]) < 0 ? this.index.push(a, c, b) : this.index.push(a, b, c)
  }
  quad(a, b, c, d) { this.face(a, b, c); this.face(a, c, d) }
  // A grid of points at(i, j) with normals made from it, or given by normal(i, j).
  grid(nu, nv, at, l, { out, normal, uv, wheel = 0 } = {}) {
    const P = [], id = (i, j) => j * (nu + 1) + i
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(at(i, j))
    const from = this.rows.length
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      let n = normal?.(i, j)
      if (!n) {
        const a = P[id(max(0, i - 1), j)], b = P[id(min(nu, i + 1), j)], c = P[id(i, max(0, j - 1))], d = P[id(i, min(nv, j + 1))]
        n = unit(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - c[0], d[1] - c[1], d[2] - c[2]]))
        const o = typeof out === 'function' ? out(P[id(i, j)]) : out
        if (dot(n, o) < 0) n = n.map((v) => -v)
      }
      const l_ = typeof l === 'function' ? l(i, j) : l, [u, v] = uv?.(i, j) ?? [0, 0]
      this.point(P[id(i, j)], n, l_, u, v, wheel)
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) this.quad(from + id(i, j), from + id(i + 1, j), from + id(i + 1, j + 1), from + id(i, j + 1))
  }
  // A shape of three.js.
  shape(g, l, m, wheel = 0) {
    const from = this.rows.length, P = g.attributes.position, N = g.attributes.normal, v = new T.Vector3(), nm = m && new T.Matrix3().getNormalMatrix(m)
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); if (m) v.applyMatrix4(m)
      const p = v.toArray()
      v.fromBufferAttribute(N, i); if (m) v.applyMatrix3(nm).normalize()
      this.point(p, v.toArray(), l, 0, 0, wheel)
    }
    const list = g.index ? [...g.index.array] : Array.from({ length: P.count }, (_, i) => i)
    for (let i = 0; i < list.length; i += 3) this.face(from + list[i], from + list[i + 1], from + list[i + 2])
  }
  box(l, [x, y, z], [w, h, d], { r = 0, rx = 0, ry = 0, rz = 0 } = {}) {
    const g = r ? block(w, h, d, r) : new T.BoxGeometry(w, h, d)
    this.shape(g, l, new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)))
  }
  rod(l, a, b, r, r2 = r, n = 6) {
    const p = new T.Vector3(...a), way = new T.Vector3(...b).sub(p)
    this.shape(new T.CylinderGeometry(r2, r, way.length(), n, 1), l, new T.Matrix4().compose(p.addScaledVector(way, 0.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), way.clone().normalize()), new T.Vector3(1, 1, 1)))
  }
  // The bent sheet, with walls where a piece lies deeper than its neighbour.
  sheet(sheet, place, normal) {
    const P = sheet.points, at = new Map(), ids = new Map()
    const base = (i) => { if (!at.has(i)) at.set(i, [place(...P[i]), normal(...P[i])]); return at.get(i) }
    const vertex = (i, l) => {
      let row = ids.get(l); if (!row) ids.set(l, (row = new Map()))
      if (!row.has(i)) {
        const [p, n] = base(i), b = l.box
        row.set(i, this.point(l.depth ? along(p, n, l.depth) : p, n, l, b ? clamp((P[i][0] - b[0]) / (b[2] - b[0])) : 0, b ? clamp((P[i][1] - b[1]) / (b[3] - b[1])) : 0))
      }
      return row.get(i)
    }
    const size = P.length, edges = new Map()
    for (const [a, b, c, l] of sheet.faces) {
      this.face(vertex(a, l), vertex(b, l), vertex(c, l))
      for (const [i, j, o] of [[a, b, c], [b, c, a], [c, a, b]]) {
        const k = i < j ? i * size + j : j * size + i, other = edges.get(k)
        if (!other) { edges.set(k, [i, j, o, l]); continue }
        edges.delete(k)
        if (abs(other[3].depth - l.depth) < 1e-5) continue
        const [deep, high, far] = other[3].depth < l.depth ? [other[3], l, other[2]] : [l, other[3], o]
        const [p, n] = base(i), [q, m] = base(j), [f] = base(far)
        const way = [q[0] - p[0], q[1] - p[1], q[2] - p[2]]
        let s = unit(cross(way, n))
        if (dot(s, [f[0] - p[0], f[1] - p[1], f[2] - p[2]]) < 0) s = s.map((v) => -v)
        const w = deep.wall ?? high.side ?? high
        const four = [[p, n, high.depth], [q, m, high.depth], [q, m, deep.depth], [p, n, deep.depth]].map(([r, k_, d]) => this.point(along(r, k_, d), s, w))
        this.quad(...four)
      }
    }
  }
}

// Paint that belongs to no panel yet, and the same paint as part of one.
const plain = (l) => l.kind === K.paint && !l.panel
const variants = new Map()
const as = (l, id) => {
  if (!variants.has(l)) variants.set(l, [])
  return (variants.get(l)[id] ??= { ...l, panel: id })
}
const spread = (from, to, step) => { const n = max(1, ceil((to - from) / step - 1e-6)); return Array.from({ length: n + 1 }, (_, i) => mix(from, to, i / n)) }

export class Pen {
  constructor(m, level) {
    this.m = m
    this.level = level
    this.fine = level === 0
    this.body = new Body(m, level)
    this.half = new Out()
    this.one = new Out()
    this.lines = new Out()
    const { body, fine } = this, b = body
    const [d, c, h] = fine ? [0.1, 0.055, 0.062] : [0.24, 0.13, 0.13]
    const us = [...new Set([...spread(0, b.uf, c), ...spread(b.uf, b.ur, d), ...spread(b.ur, b.around, c)])]
    const hi = max(...b.rim.map((q) => q.low[1])) + 0.02
    this.skin_ = new Sheet(us, spread(0.05, hi, h), looks.paint)
    const lower = []
    for (const u of spread(0, b.around, fine ? 0.12 : 0.25)) lower.push([u, b.foot(u)])
    this.lower = lower
    this.#trim(this.skin_, [...lower, ...b.rim.filter((_, i) => fine || i % 3 === 0 || i === b.rim.length - 1).map((q) => q.low).reverse()])
    this.fold_ = new Sheet(spread(0, b.rim.at(-1).a, fine ? 0.06 : 0.18), spread(0, 0.1, fine ? 0.02 : 0.034), looks.paint)
    this.top_ = new Sheet(spread(0, b.w, fine ? 0.1 : 0.2), spread(-0.05, b.length + 0.05, fine ? 0.085 : 0.19), with_(looks.paint, { panel: panels.roof }))
    // A little wider than its edge, so that no light shows between top and fold.
    const edge = b.rim.filter((_, i) => fine || i % 3 === 0 || i === b.rim.length - 1).map((q) => [q.high[0] === 0 ? 0 : q.high[0] + 0.003, q.high[1] + (q === b.rim[0] ? -0.003 : 0)])
    this.#trim(this.top_, [...edge, [0, b.length - 0.0]].filter((p, i, all) => !i || hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 1e-4))
    this.F = (x, y) => b.F(x, y)
    this.S = (z, y) => b.S(z, y)
    this.B = (x, y) => b.B(x, y)
  }
  #trim(sheet, poly) { const keep = { ...looks.paint, keep: true }; sheet.paint(poly, keep); sheet.faces = sheet.faces.filter((f) => f[3] === keep).map((f) => [f[0], f[1], f[2], sheet === this.top_ ? with_(looks.paint, {}) : looks.paint]); const one = looks.paint; sheet.faces.forEach((f) => (f[3] = one)) }

  // ---- drawing on the skin, seen from the front, the side or behind
  draw(poly, l, { only, uv = false, fold = true } = {}) {
    if (uv) { const x = poly.map((p) => p[0]), y = poly.map((p) => p[1]); l = { ...l, box: [min(...x), min(...y), max(...x), max(...y)] } }
    this.skin_.paint(poly, l, only)
    if (!fold) return l
    const b = this.body, long = dense(poly, 0.05).map(([u, y]) => b.onFold(u, y))
    if (long.some((p) => p[1] > 0.004)) this.fold_.paint(long, l && uv ? { ...l, box: undefined } : l, only)
    return l
  }
  // Seen from several sides in one outline: points made with F(x, y), S(z, y), B(x, y).
  wrap(points, l, o) { return this.draw(dense(points, this.fine ? 0.07 : 0.2), l, o) }
  front(points, l, o) { return this.draw(dense(points, this.fine ? 0.07 : 0.16).map(([x, y]) => this.F(x, y)), l, o) }
  side(points, l, o) { return this.draw(dense(points, this.fine ? 0.12 : 0.3).map(([z, y]) => this.S(z, y)), l, o) }
  back(points, l, o) { return this.draw(dense(points, this.fine ? 0.07 : 0.16).map(([x, y]) => this.B(x, y)), l, o) }
  // Painted metal within an outline becomes a panel of its own: a bumper from another car,
  // a bonnet in the yellow of a taxi. Nothing changes until the game asks for it.
  area(points, id) {
    const s = this.skin_, poly = dense(points, this.fine ? 0.1 : 0.25)
    for (let i = 0; i < poly.length; i++) s.cut(poly[i], poly[(i + 1) % poly.length], plain)
    this.#relabel(s, id, (x, y) => inside(poly, x, y))
  }
  #relabel(sheet, id, where) {
    const P = sheet.points
    for (const f of sheet.faces) if (plain(f[3]) && where(...[0, 1].map((k) => (P[f[0]][k] + P[f[1]][k] + P[f[2]][k]) / 3))) f[3] = as(f[3], id)
  }
  bonnetAndBoot() {
    const foot = this.mark('screen')?.from, boot = this.mark('boot')?.from
    if (!foot) return
    this.#relabel(this.top_, panels.bonnet, (x, s) => s < foot)
    if (boot) this.#relabel(this.top_, panels.boot, (x, s) => s > boot)
    const z = this.body.top(0, foot)[2]
    this.#relabel(this.fold_, panels.bonnet, (a, v) => this.body.fold(a, 0)[2] > z)
  }
  // On bonnet, glass, roof and boot: [x, z], or [x, way] when it is on the glass.
  top(points, l, { only, way = false } = {}) { this.top_.paint(way ? points : dense(points, 0.1).map(([x, z]) => this.body.T(x, z)), l, only) }
  mark(name) { return this.body.marks.find((q) => q.name === name) }

  // ---- lines and small things lying on the surface
  ribbon(path, w, l, lift, on) {
    const row = path.map(([a, b]) => on(a, b, lift)), pts = []
    row.forEach(({ p, n }, i) => {
      const a = row[max(0, i - 1)].p, b = row[min(row.length - 1, i + 1)].p, s = unit(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], n)), h = (path[i][2] ?? w) / 2
      pts.push([along(p, s, h), along(p, s, -h), n])
    })
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b, n] = pts[i], [c, d, m] = pts[i + 1], o = this.lines
      o.quad(o.point(a, n, l), o.point(b, n, l), o.point(d, m, l), o.point(c, m, l))
    }
  }
  seam(path, { w = 0.0075, look: l = looks.gap, lift = 0.0034, from = 'side' } = {}) {
    if (!this.fine) { w = max(w * 1.5, 0.012); lift = lift + 0.004 }
    const step = this.fine ? 0.045 : 0.25, b = this.body
    // Gaps in sheet metal turn in small curves.
    if (this.fine && path.length > 2) path = path.flatMap((q, i) => {
      if (!i || i === path.length - 1) return [q]
      const to = (o) => { const dx = o[0] - q[0], dy = o[1] - q[1], l = hypot(dx, dy) || 1, r = min(0.045, l * 0.4); return [q[0] + (dx / l) * r, q[1] + (dy / l) * r] }, a = to(path[i - 1]), c = to(path[i + 1])
      return [a, [(a[0] + 2 * q[0] + c[0]) / 4, (a[1] + 2 * q[1] + c[1]) / 4], c]
    })
    if (from === 'top') this.ribbon(dense(path, step, false).map(([x, z]) => b.T(x, z)), w, l, lift, (x, s, d) => b.onTop(x, s, d))
    else this.ribbon(dense(path, step, false).map(([p, y]) => (from === 'wrap' ? [p, y] : from === 'side' ? this.S(p, y) : from === 'front' ? this.F(p, y) : this.B(p, y))), w, l, lift, (u, y, d) => b.on(u, y, d))
  }
  // A gap along the upper edge of the sides, between two places given as z.
  edge(z0, z1, { w = 0.0075, v = 0.004, look: l = looks.gap, lift = 0.0045, x0 = 0 } = {}) {
    const b = this.body, list = b.rim.filter((q) => { const p = q.P; return p[2] <= z0 && p[2] >= z1 && p[0] >= x0 }), k = this.fine ? 1 : 4
    const path = list.filter((_, i) => i % k === 0 || i === list.length - 1).map((q) => [q.a, v])
    this.ribbon(path, this.fine ? w : w * 1.6, l, lift, (a, t, d) => { const p = b.fold(a, t), n = b.foldNormal(a, t); return { p: along(p, n, d), n } })
  }
  // A smooth lump on the skin: a handle, a strip, a badge. Centre [u, y], size, height.
  bump(u, y, w, h, high, l, { soft: e = 0.5, turn = 0, nu = this.fine ? 8 : 3, nv = this.fine ? 4 : 2, on, out = this.half, lift = 0 } = {}) {
    const at = on ?? ((a, b, d) => this.body.on(a, b, d)), c = at(u, y), p = at(u + 0.004, y).p
    const along_ = unit([p[0] - c.p[0], p[1] - c.p[1], p[2] - c.p[2]]), up = unit(cross(c.n, along_))
    const ct = cos(turn), st = sin(turn)
    const round_ = (v) => sign(v) * abs(sin((v * PI) / 2)) ** e
    out.grid(nu, nv, (i, j) => {
      const a = (i / nu) * 2 - 1, b = (j / nv) * 2 - 1, X = (round_(a) * w) / 2, Y = (round_(b) * h) / 2
      const k = max(0, (1 - abs(a) ** 6) * (1 - abs(b) ** 4)) ** 0.5 * high + lift
      const x = X * ct - Y * st, z = X * st + Y * ct
      return [0, 1, 2].map((q) => c.p[q] + along_[q] * x + up[q] * z + c.n[q] * k)
    }, l, { out: c.n })
  }
}

// ---------------------------------------------------------------- what every car has

export function common(pen) {
  const { m, body: b, fine, half, one, S, F, B } = pen, w = b.w, zn = b.zn
  const step = fine ? 22 : 10
  // Openings for the wheels.
  for (const k of [0, 1]) {
    const R = b.arch(k), z = m.axles[k], y0 = m.wheel + (m.archUp ?? 0)
    const ring = (r, n = step, a0 = -0.42, a1 = PI + 0.42) => Array.from({ length: n + 1 }, (_, i) => { const a = mix(a0, a1, i / n); return [z + cos(a) * r, max(0.06, y0 + sin(a) * r)] })
    if (m.cladding) pen.draw([...ring(R + m.cladding[0]).map(([p, y]) => S(p, y))], m.cladding[2] ?? with_(looks.dull, { depth: 0.006 }), { fold: false })
    pen.draw(ring(R).map(([p, y]) => S(p, y)), null, { fold: false })
    // The rolled edge of the metal, the dark house behind it, a round plate inside.
    const edge = (i, n) => { const a = mix(-0.35, PI + 0.35, i / n), p = z + cos(a) * R, y = y0 + sin(a) * R; return [S(p, y), a] }
    const n = fine ? 20 : 9, lip = m.cladding ? looks.dull : looks.paint
    if (fine) half.grid(n, 1, (i, j) => { const [[u, y], a] = edge(i, n), p = b.skin(u, y); return [p[0] - j * 0.022, p[1] - j * sin(a) * 0.002, p[2]] }, lip, { normal: (i) => { const a = edge(i, n)[1]; return unit([0.25, -sin(a), -cos(a)]) } })
    half.grid(n, 1, (i, j) => { const [[u, y]] = edge(i, n), p = b.skin(u, y), Y = max(p[1] + 0.004, b.foot(u) + 0.004); return [mix(p[0] - (fine ? 0.02 : 0.002), w - 0.36, j), Y, p[2]] }, looks.black, { normal: (i) => { const a = edge(i, n)[1]; return [0, -sin(a), -cos(a)] } })
    const low = b.foot(S(z - R - 0.03, 0.3)[0]) + 0.02, plate = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * PI; return [cos(a) * (R + 0.02), sin(a) * (R + 0.02)] })
    half.grid(n, 1, (i, j) => [w - 0.34, j ? y0 + plate[i][1] : low, z + plate[i][0]], looks.gap, { normal: () => [1, 0, 0] })
  }
  // The floor: from the lower edge inwards, dark.
  const low = pen.lower.map(([u, y]) => b.skin(u, y))
  half.grid(low.length - 1, 2, (i, j) => { const p = low[i]; return j === 0 ? p : j === 1 ? [max(0, p[0] - 0.05), p[1] + 0.025, p[2] - sign(p[2]) * (abs(p[2]) > zn - 0.4 ? 0.05 : 0)] : [0, p[1] + 0.03, p[2] - sign(p[2]) * (abs(p[2]) > zn - 0.4 ? 0.05 : 0)] }, looks.gap, { normal: () => [0, -1, 0] })
  glasses(pen)
}

// Windscreen, rear window and the windows of the doors.
function glasses(pen) {
  const { m, body: b, fine } = pen
  for (const name of ['screen', 'back']) {
    const q = pen.mark(name), spec = m[name]
    if (!q || !spec) continue
    const { post = [0.05, 0.05], ends = [0.03, 0.02], corner = 0.05, frame = 0.035, black = true } = spec
    // "from" is the foot of the windscreen and the head of the rear window.
    const s0 = q.from + ends[0], s1 = q.to - ends[1], n = fine ? 8 : 4
    const line = Array.from({ length: n + 1 }, (_, i) => { const s = mix(s0, s1, i / n); return [b.at(s, 'half') - mix(post[0], post[1], i / n), s] })
    const outline = (d) => { const l = line.map(([x, s], i) => [x - d, i === 0 ? s + d : i === n ? s - d : s]); return round([[0, l[0][1]], ...l.map((p, i) => (i === 0 || i === n ? [p[0], p[1], corner] : p)), [0, l[n][1]]], 0, fine ? 4 : 2) }
    if (name === 'screen') {
      // The dark tray with the wipers between bonnet and glass.
      const c = spec.cowl ?? 0.05, x = b.at(q.from, 'half') - 0.02
      pen.top([[0, q.from - c], [x * 0.6, q.from - c], [x, q.from - c * 0.5], [x, s0 + 0.03], [0, s0 + 0.03]], with_(looks.dull, { depth: -0.004 }), { way: true })
    }
    if (black && fine) pen.top(outline(0), with_(looks.gloss, { depth: -0.003, wall: looks.gap }), { way: true })
    pen.top(outline(fine ? frame : 0.008), with_(looks.glass, { depth: -0.003, wall: looks.gap }), { way: true })
  }
  const q = m.windows
  if (!q) return
  const shape = round(q.shape, q.round ?? 0.02, fine ? 4 : 1), trim = q.trim === 'chrome' ? looks.chrome : q.trim === 'gloss' ? looks.gloss : looks.rubber
  if (fine || q.trim === 'chrome') pen.side(grown(shape, q.edge ?? 0.014), with_(trim, { depth: 0.002 }))
  const frame = pen.side(shape, with_(looks.gloss, { depth: -0.004, wall: looks.gap, name: 'frame' }))
  // The panes between the posts.
  for (const pane of q.panes) pen.side(round(pane, 0.018, fine ? 3 : 1), with_(looks.glass, { depth: -0.009, wall: looks.gap }), { only: (l) => l === frame })
}

export { looks as L, mix, clamp, soft, curve, round, dense, circle, band, grown, spline, T, K as kinds, along, unit }
