// Shapes for the New Year decorations. A place is one solid mesh with one picture
// sheet, one cloud of bulbs and the light they throw on the snow, so the busiest
// fair costs three draws. Nothing here needs a browser.
import * as T from 'three'

const { sin, cos, PI, hypot, max, min, ceil, round } = Math
export const TAU = PI * 2
// Where each surface lies on the sheet, in sixteenths: x, y, width, height.
// Rows count from the top, see winterSheet.js.
export const cells = {
  plank: [0, 0, 4, 4],
  needle: [4, 0, 4, 4],
  snow: [8, 0, 2, 2],
  plain: [10, 0, 2, 2],
  dots: [12, 0, 2, 2],
  stripes: [14, 0, 2, 2],
  flakes: [12, 2, 2, 2],
  knit: [14, 2, 2, 2],
  tin: [8, 2, 4, 2],
  goods0: [0, 4, 4, 2],
  goods1: [4, 4, 4, 2],
  goods2: [8, 4, 4, 2],
  goods3: [12, 4, 4, 2],
  goods4: [0, 6, 4, 2],
  goods5: [4, 6, 4, 2],
  // Fir branches with free needle ends. The stem lies at the left.
  spray: [12, 6, 4, 2],
  frosted: [8, 6, 4, 2],
  sign0: [0, 8, 4, 1],
  sign1: [4, 8, 4, 1],
  sign2: [8, 8, 4, 1],
  sign3: [12, 8, 4, 1],
  sign4: [0, 9, 4, 1],
  sign5: [4, 9, 4, 1],
  sign6: [8, 9, 4, 1],
  sign7: [12, 9, 4, 1],
  wide0: [0, 10, 8, 1],
  wide1: [8, 10, 8, 1],
  wide2: [0, 11, 8, 1],
  wide3: [8, 11, 8, 1],
  wide4: [0, 12, 8, 1],
  wide5: [8, 12, 8, 1],
  board0: [0, 13, 4, 1],
  board1: [4, 13, 4, 1],
  board2: [8, 13, 4, 1],
  board3: [12, 13, 4, 1],
  board4: [0, 14, 4, 1],
  board5: [4, 14, 4, 1],
  board6: [8, 14, 4, 1],
  board7: [12, 14, 4, 1],
}
export const honey = [1, 0.59, 0.19],
  ivory = [1, 0.88, 0.61],
  frost = [0.72, 0.86, 1],
  azure = [0.2, 0.45, 1],
  ruby = [1, 0.12, 0.1],
  jade = [0.2, 0.95, 0.35]

const tint = new T.Color()
const linear = (hex) => tint.set(hex).toArray()
// cell: part of the sheet, tint: colour over it, lit: how much it shines at night,
// metres: how much of a wall one repeat covers, 0 stretches it over the face.
export const look = (cell, hex = 0xffffff, lit = 0, metres = 1) => ({ spot: cells[cell], tint: linear(hex), lit, metres })

export class Kit {
  constructor(seed = 1) {
    this.seed = seed
    this.fine = 1
    this.position = []
    this.normal = []
    this.color = []
    this.uv = []
    this.spot = []
    this.lit = []
    this.points = []
    this.bulbs = []
    this.glows = []
    this.m = new T.Matrix4()
    this.p = new T.Vector3()
    this.k = new T.Vector3()
  }
  chance(lo = 0, hi = 1) {
    this.seed = (Math.imul(1664525, this.seed) + 1013904223) >>> 0
    return lo + ((hi - lo) * this.seed) / 4294967296
  }
  pick(list) {
    return list[Math.floor(this.chance() * list.length)]
  }
  // Draw something in its own frame: +z looks at the visitor, y is up.
  at(x, y, z, yaw, draw, size = 1) {
    const outer = this.m
    this.m = outer.clone().multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), yaw), new T.Vector3(size, size, size)))
    draw(this)
    this.m = outer
  }
  corner(v, n, uv, skin, shade) {
    this.p.set(...v).applyMatrix4(this.m)
    this.k.set(...n).transformDirection(this.m)
    this.position.push(this.p.x, this.p.y, this.p.z)
    this.normal.push(this.k.x, this.k.y, this.k.z)
    this.color.push(skin.tint[0] * shade, skin.tint[1] * shade, skin.tint[2] * shade)
    this.uv.push(uv[0], uv[1])
    this.spot.push(...skin.spot)
    this.lit.push(skin.lit)
  }
  tri(a, b, c, skin, { n, uv, shade = [1, 1, 1] } = {}) {
    if (!n) {
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
        v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
      const q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
        l = hypot(...q) || 1
      const flat = q.map((k) => k / l)
      n = [flat, flat, flat]
    }
    uv ??= [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ]
    this.corner(a, n[0], uv[0], skin, shade[0])
    this.corner(b, n[1], uv[1], skin, shade[1])
    this.corner(c, n[2], uv[2], skin, shade[2])
  }
  // Four corners against the clock, seen from the front.
  quad(a, b, c, d, skin, { n, shade = [1, 1, 1, 1], turn = false } = {}) {
    const w = skin.metres ? hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / skin.metres : 1,
      h = skin.metres ? hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]) / skin.metres : 1
    const uv = turn
      ? [
          [0, 0],
          [0, w],
          [h, w],
          [h, 0],
        ]
      : [
          [0, 0],
          [w, 0],
          [w, h],
          [0, h],
        ]
    this.tri(a, b, c, skin, { n: n && [n[0], n[1], n[2]], uv: [uv[0], uv[1], uv[2]], shade: [shade[0], shade[1], shade[2]] })
    this.tri(a, c, d, skin, { n: n && [n[0], n[2], n[3]], uv: [uv[0], uv[2], uv[3]], shade: [shade[0], shade[2], shade[3]] })
  }
  // Middle of the foot, size. front, top: another surface for that side.
  box(skin, x, y, z, w, h, d, { front, top = skin, turn = false, bottom = false } = {}) {
    const l = x - w / 2,
      r = x + w / 2,
      u = y + h,
      b = z - d / 2,
      f = z + d / 2
    this.quad([l, y, f], [r, y, f], [r, u, f], [l, u, f], front ?? skin, { turn: turn && !front })
    this.quad([r, y, b], [l, y, b], [l, u, b], [r, u, b], skin, { turn })
    this.quad([r, y, f], [r, y, b], [r, u, b], [r, u, f], skin, { turn })
    this.quad([l, y, b], [l, y, f], [l, u, f], [l, u, b], skin, { turn })
    this.quad([l, u, f], [r, u, f], [r, u, b], [l, u, b], top, { turn })
    if (bottom) this.quad([l, y, b], [r, y, b], [r, y, f], [l, y, f], skin, { turn })
  }
  // A fir branch from its stem `a` to its tip `b`, bent down by `droop`, `side` wide.
  branch(skin, a, b, side, droop, n, shade = [0.5, 1]) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      l = hypot(...d) || 1,
      w = [(n[1] * d[2] - n[2] * d[1]) / l, (n[2] * d[0] - n[0] * d[2]) / l, (n[0] * d[1] - n[1] * d[0]) / l],
      k = side / 2 / (hypot(...w) || 1)
    const at = (t, s) => [a[0] + d[0] * t + w[0] * k * s, a[1] + d[1] * t + w[1] * k * s + droop * 4 * t * (1 - t), a[2] + d[2] * t + w[2] * k * s]
    const parts = droop ? 2 : 1
    for (let i = 0; i < parts; i++) {
      const s = i / parts,
        e = (i + 1) / parts,
        p = shade[0] + (shade[1] - shade[0]) * s,
        q = shade[0] + (shade[1] - shade[0]) * e
      this.tri(at(s, -1), at(e, -1), at(e, 1), skin, { n: [n, n, n], uv: [[s, 0], [e, 0], [e, 1]], shade: [p, q, q] })
      this.tri(at(s, -1), at(e, 1), at(s, 1), skin, { n: [n, n, n], uv: [[s, 0], [e, 1], [s, 1]], shade: [p, q, p] })
    }
  }
  // Round body from rings [y, radius].
  turned(skin, x, z, rings, n = 10, paint) {
    for (let i = 1; i < rings.length; i++) {
      const [y0, r0] = rings[i - 1],
        [y1, r1] = rings[i]
      const rise = hypot(r0 - r1, y1 - y0) || 1,
        up = (r0 - r1) / rise,
        out = (y1 - y0) / rise
      for (let j = 0; j < n; j++) {
        const a = (TAU * j) / n,
          b = (TAU * (j + 1)) / n
        const q = (r, y, t) => [x + r * sin(t), y, z + r * cos(t)],
          k = (t) => [out * sin(t), up, out * cos(t)]
        this.quad(q(r0, y0, a), q(r0, y0, b), q(r1, y1, b), q(r1, y1, a), paint?.(j, i) ?? skin, { n: [k(a), k(b), k(b), k(a)] })
      }
    }
  }
  ball(skin, x, y, z, r, n = 8, m = 6, paint) {
    const q = (i, j) => {
      const e = PI * (i / m - 0.5),
        a = (TAU * j) / n
      return [cos(e) * sin(a), sin(e), cos(e) * cos(a)]
    }
    const at = (v) => [x + v[0] * r, y + v[1] * r, z + v[2] * r]
    for (let i = 0; i < m; i++)
      for (let j = 0; j < n; j++) {
        const a = q(i, j),
          b = q(i, j + 1),
          c = q(i + 1, j + 1),
          d = q(i + 1, j),
          s = paint?.(j, i) ?? skin
        if (i) this.tri(at(a), at(b), at(c), s, { n: [a, b, c] })
        if (i < m - 1) this.tri(at(a), at(c), at(d), s, { n: [a, c, d] })
      }
  }
  // A thin rod, a wire or the leg of a figure.
  rod(skin, a, b, r, n = 4) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      l = hypot(...d) || 1,
      e = d.map((v) => v / l)
    const s = Math.abs(e[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]
    let u = [e[1] * s[2] - e[2] * s[1], e[2] * s[0] - e[0] * s[2], e[0] * s[1] - e[1] * s[0]]
    const ul = hypot(...u)
    u = u.map((v) => v / ul)
    const v = [e[1] * u[2] - e[2] * u[1], e[2] * u[0] - e[0] * u[2], e[0] * u[1] - e[1] * u[0]]
    for (let j = 0; j < n; j++) {
      const k = (t) => [0, 1, 2].map((i) => u[i] * cos(t) + v[i] * sin(t)),
        p = k((TAU * j) / n),
        q = k((TAU * (j + 1)) / n)
      const m = (o, w) => [o[0] + w[0] * r, o[1] + w[1] * r, o[2] + w[2] * r]
      this.quad(m(a, p), m(a, q), m(b, q), m(b, p), skin, { n: [p, q, q, p] })
    }
  }
  bulb(x, y, z, colour, size) {
    this.p.set(x, y, z).applyMatrix4(this.m)
    this.points.push(this.p.x, this.p.y, this.p.z)
    this.bulbs.push(...colour, size * this.m.getMaxScaleOnAxis())
  }
  // Bulbs on a wire that hangs through by `sag` metres.
  string(a, b, { sag = 0.5, step = 0.4, colour = honey, size = 0.4, wire = 0.012, skin = dark } = {}) {
    const l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
      n = max(1, round(l / step))
    const q = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]
    for (let i = 0; i <= n; i++) this.bulb(...q(i / n), typeof colour === 'function' ? colour(i) : colour, size)
    if (!wire) return
    const parts = sag ? max(2, min(9, ceil(l / 2.4))) : 1
    for (let i = 0; i < parts; i++) this.rod(skin, q(i / parts), q((i + 1) / parts), wire, 3)
  }
  // The light of a lamp or a window on the snow, in world metres.
  glow(x, y, z, r, colour = honey, strength = 1) {
    this.p.set(x, y, z).applyMatrix4(this.m)
    this.glows.push([this.p.x, this.p.y, this.p.z, r, colour.map((v) => v * strength)])
  }
  get triangles() {
    return this.position.length / 9
  }
  geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.position, 3))
    g.setAttribute('normal', new T.BufferAttribute(Int8Array.from(this.normal, (v) => round(v * 127)), 3, true))
    g.setAttribute('color', new T.BufferAttribute(Uint16Array.from(this.color, (v) => round(min(1, max(0, v)) * 65535)), 3, true))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setAttribute('spot', new T.BufferAttribute(Uint8Array.from(this.spot), 4))
    g.setAttribute('lit', new T.BufferAttribute(Uint8Array.from(this.lit, (v) => round(v * 100)), 1))
    return g
  }
  glowGeometry() {
    const place = [],
      tone = [],
      at = []
    for (const [x, y, z, r, colour] of this.glows)
      for (const [a, b] of [
        [-1, -1],
        [-1, 1],
        [1, 1],
        [-1, -1],
        [1, 1],
        [1, -1],
      ]) {
        place.push(x + a * r, y, z + b * r)
        at.push(a, b)
        tone.push(...colour)
      }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(place, 3))
    g.setAttribute('at', new T.Float32BufferAttribute(at, 2))
    g.setAttribute('tone', new T.Float32BufferAttribute(tone, 3))
    return g
  }
}
export const dark = look('plain', 0x20261f)
