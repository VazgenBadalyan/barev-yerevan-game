// Clay for wall reliefs: a field of heights that is shaped with a few brushes, and then
// photographed once. Everything is placed by hand in the units of a drawing (x to the
// right, y down); heights are in the same units, so a limb is as thick as it is wide.
const { sqrt, max, min, abs, hypot, floor, ceil, exp, sin, cos, PI, round } = Math
const none = -1e6

export const smooth = (a, b, x) => {
  const t = max(0, min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// A soft line through all points; every point may carry more numbers (width, height …).
export function curve(points, step = 5, closed = false) {
  const p = points, n = p.length, out = []
  const at = (i) => (closed ? p[(i + n) % n] : p[max(0, min(n - 1, i))])
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], parts = max(1, ceil(hypot(c[0] - b[0], c[1] - b[1]) / step))
    for (let k = 0; k < parts; k++) {
      const t = k / parts, t2 = t * t, t3 = t2 * t
      out.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)))
    }
  }
  if (!closed) out.push([...p[n - 1]])
  return out
}

export class Clay {
  constructor(x0, y0, w, h, res = 1) {
    Object.assign(this, { x0, y0, res, w: round(w * res), h: round(h * res) })
    this.f = new Float32Array(this.w * this.h)
  }
  // Runs over the dots of a box in drawing units.
  each(x0, y0, x1, y1, visit) {
    const { res, w, h } = this
    for (let j = max(0, floor((y0 - this.y0) * res)); j < min(h, ceil((y1 - this.y0) * res)); j++)
      for (let i = max(0, floor((x0 - this.x0) * res)); i < min(w, ceil((x1 - this.x0) * res)); i++) visit(this.x0 + (i + 0.5) / res, this.y0 + (j + 0.5) / res, j * w + i)
  }
  layer() {
    return new Float32Array(this.w * this.h).fill(none)
  }
  // Lays a layer on the clay. k: how softly it grows out of what is there; over: it covers
  // even what is higher; add: only the relief of the layer is added.
  lay(l, { k = 0, over = false, add = false, mask } = {}) {
    const { f } = this
    for (let i = 0; i < f.length; i++) {
      const v = l[i]
      if (v <= none / 2 || (mask && !mask[i])) continue
      if (add) f[i] += v
      else if (over) f[i] = v
      else if (!k) f[i] = max(f[i], v)
      else {
        const q = max(0, min(1, 0.5 + (0.5 * (v - f[i])) / k))
        f[i] = f[i] * (1 - q) + v * q + k * q * (1 - q)
      }
    }
    return this
  }
  // Points [x, y, radius, height of the axis]: arms, necks, strands, stems.
  limb(points, { flat = 1, step = 5, ...how } = {}) {
    const l = how.into ?? this.layer(), c = curve(points, step)
    for (let n = 0; n + 1 < c.length || n === 0; n++) {
      const a = c[n], b = c[n + 1] ?? a, dx = b[0] - a[0], dy = b[1] - a[1], len = dx * dx + dy * dy || 1e-9, r = max(a[2], b[2])
      this.each(min(a[0], b[0]) - r, min(a[1], b[1]) - r, max(a[0], b[0]) + r, max(a[1], b[1]) + r, (x, y, i) => {
        const t = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / len)), d = hypot(x - a[0] - dx * t, y - a[1] - dy * t), R = a[2] + (b[2] - a[2]) * t
        if (d >= R) return
        l[i] = max(l[i], (a[3] ?? 0) + ((b[3] ?? 0) - (a[3] ?? 0)) * t + flat * sqrt(R * R - d * d))
      })
      if (c.length === 1) break
    }
    return how.into ? this : this.lay(l, how)
  }
  ball(x, y, r, z = 0, how = {}) {
    return this.limb([[x, y, r, z]], how)
  }
  // A closed outline, blown up like a cushion: a skin that is held at the edge and pushed
  // out from behind, so there is no crease along its middle. round: how far from the edge
  // it is still rising; high: how much; z: height of the edge, a number or (x, y) => height.
  form(points, { z = 0, high = 40, round: R = 60, step = 6, sharp = false, power = 2, ...how } = {}) {
    const line = sharp ? points : curve(points, step, true), l = this.layer(), xs = line.map((q) => q[0]), ys = line.map((q) => q[1])
    const x0 = min(...xs) - 6, y0 = min(...ys) - 6, cell = max(2, min(4, R / 12)), W = ceil((max(...xs) + 6 - x0) / cell) + 1, H = ceil((max(...ys) + 6 - y0) / cell) + 1
    const edge = (x, y) => {
      let inside = false, best = Infinity
      for (let a = 0, b = line.length - 1; a < line.length; b = a++) {
        const [ax, ay] = line[a], [bx, by] = line[b]
        if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside
        const dx = bx - ax, dy = by - ay, t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))), px = x - ax - dx * t, py = y - ay - dy * t, d = px * px + py * py
        if (d < best) best = d
      }
      return (inside ? 1 : -1) * sqrt(best)
    }
    const u = new Float32Array(W * H), d = new Float32Array(W * H), k2 = (cell * 2.2 / R) ** 2
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const o = j * W + i
      d[o] = edge(x0 + i * cell, y0 + j * cell)
      u[o] = max(0, min(1, d[o] / R))
    }
    // The neighbour outside counts as far away as the edge really is.
    const way = (o, q) => (d[q] > 0 ? 1 : max(0.12, d[o] / (d[o] - d[q])))
    for (let n = 0; n < 500; n++) for (let j = 1; j < H - 1; j++) for (let i = 1 + ((j + n) & 1); i < W - 1; i += 2) {
      const o = j * W + i
      if (d[o] <= 0) continue
      let sum = 0, all = 0
      for (const q of [o - 1, o + 1, o - W, o + W]) {
        const g = 1 / way(o, q)
        all += g
        if (d[q] > 0) sum += g * u[q]
      }
      u[o] += 1.85 * ((sum + k2) / (all + k2) - u[o])
    }
    this.each(x0, y0, max(...xs), max(...ys), (x, y, i) => {
      const e = edge(x, y)
      if (e <= 0) return
      const a = (x - x0) / cell, b = (y - y0) / cell, p = floor(a), q = floor(b), f = a - p, g = b - q, o = q * W + p
      let v = (u[o] * (1 - f) + u[o + 1] * f) * (1 - g) + (u[o + W] * (1 - f) + u[o + W + 1] * f) * g
      v = max(0, min(1, max(v, min(0.12, (e / R) * 1.4))))
      l[i] = (typeof z === 'function' ? z(x, y) : z) + high * (1 - (1 - v) ** power) ** (1 / power)
    })
    return this.lay(l, how)
  }
  // A furrow (depth > 0) or a soft welt (depth < 0) along a line [x, y, width].
  furrow(points, depth, { step = 4, fade = 0.2, soft = 1 } = {}) {
    const c = curve(points, step), l = new Float32Array(this.f.length)
    c.forEach((a, n) => {
      const b = c[n + 1] ?? a, dx = b[0] - a[0], dy = b[1] - a[1], len = dx * dx + dy * dy || 1e-9, r = max(a[2], b[2]) * 2.4, along = n / max(1, c.length - 1), ends = min(1, along / fade, (1 - along) / fade)
      this.each(min(a[0], b[0]) - r, min(a[1], b[1]) - r, max(a[0], b[0]) + r, max(a[1], b[1]) + r, (x, y, i) => {
        const t = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / len)), d = hypot(x - a[0] - dx * t, y - a[1] - dy * t) / (a[2] + (b[2] - a[2]) * t)
        const v = exp(-d * d * 1.6 * soft) * sqrt(max(0, ends))
        if (v > l[i]) l[i] = v
      })
    })
    for (let i = 0; i < l.length; i++) if (l[i] > 0.01) this.f[i] -= depth * l[i]
    return this
  }
  // The edge of a cloth that waves towards you: a rounded lip along the line. Behind it (to
  // the right of the way you draw) the cloth sinks slowly, before it opens a dark pocket.
  // Points [x, y]; lip: thickness; z: height of the lip; back: how far the cloth reaches.
  hem(points, { lip = 11, z = 62, back = 60, fall = 38, pocket = 30, deep = 6, k = 6, step = 5 } = {}) {
    const c = curve(points, step), n = this.f.length, up = this.layer(), hole = new Float32Array(n).fill(1e6), reach = max(back, pocket) + lip
    const nearest = new Float32Array(n).fill(1e6), sign = new Float32Array(n), along = new Float32Array(n)
    c.forEach((a, m) => {
      const b = c[m + 1]
      if (!b) return
      const dx = b[0] - a[0], dy = b[1] - a[1], len = dx * dx + dy * dy || 1e-9
      this.each(min(a[0], b[0]) - reach, min(a[1], b[1]) - reach, max(a[0], b[0]) + reach, max(a[1], b[1]) + reach, (x, y, i) => {
        const t = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / len)), px = x - a[0] - dx * t, py = y - a[1] - dy * t, d = hypot(px, py)
        if (d >= nearest[i]) return
        nearest[i] = d
        sign[i] = dx * py - dy * px > 0 ? 1 : -1
        along[i] = (m + t) / (c.length - 1)
      })
    })
    for (let i = 0; i < n; i++) {
      const d = nearest[i]
      if (d > reach) continue
      const ends = smooth(0, 0.12, along[i]) * smooth(0, 0.12, 1 - along[i]), top = z * (0.55 + 0.45 * ends)
      // A sheet with a thick rolled edge, not a pipe.
      if (sign[i] < 0 && d < lip) up[i] = top - lip * 1.4 + 1.4 * sqrt(lip * lip - d * d)
      if (sign[i] > 0 && d < back) up[i] = top - fall * smooth(0, 1, d / back) - lip * 0.22 * smooth(lip * 0.6, lip * 1.7, d) - (1 - ends) * d * 0.5
      if (sign[i] < 0 && d >= lip * 0.8 && d < pocket) hole[i] = deep + (top - deep) * smooth(pocket * 0.3, pocket, d) + (1 - ends) * 60
    }
    const { f } = this
    for (let i = 0; i < n; i++) if (hole[i] < f[i]) f[i] += (hole[i] - f[i]) * 0.9
    return this.lay(up, { k })
  }
  // Wrinkles and the marks of the hand.
  grain(size, high, seed = 1, stretch = 1, turn = 0) {
    const s = sin(turn), c = cos(turn), hash = (i, j) => {
      const v = sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453
      return v - floor(v)
    }
    this.each(this.x0, this.y0, 1e6, 1e6, (x, y, i) => {
      const u = (x * c + y * s) / size, v = (-x * s + y * c) / (size * stretch), a = floor(u), b = floor(v), p = smooth(0, 1, u - a), q = smooth(0, 1, v - b)
      this.f[i] += high * ((hash(a, b) * (1 - p) + hash(a + 1, b) * p) * (1 - q) + (hash(a, b + 1) * (1 - p) + hash(a + 1, b + 1) * p) * q - 0.5)
    })
    return this
  }
  soften(times = 1, r = 1) {
    const { w, h } = this
    for (let n = 0; n < times; n++) {
      const g = this.f.slice()
      for (let j = r; j < h - r; j++) for (let i = r; i < w - r; i++) {
        const o = j * w + i
        this.f[o] = (4 * g[o] + 2 * (g[o - r] + g[o + r] + g[o - r * w] + g[o + r * w]) + g[o - r * w - r] + g[o - r * w + r] + g[o + r * w - r] + g[o + r * w + r]) / 16
      }
    }
    return this
  }
  at(x, y) {
    const u = max(0, min(this.w - 1.001, (x - this.x0) * this.res - 0.5)), v = max(0, min(this.h - 1.001, (y - this.y0) * this.res - 0.5)), i = floor(u), j = floor(v), a = u - i, b = v - j, o = j * this.w + i, { f, w } = this
    return (f[o] * (1 - a) + f[o + 1] * a) * (1 - b) + (f[o + w] * (1 - a) + f[o + w + 1] * a) * b
  }
}

// The photograph: W × H dots with { nx, ny } (the way the surface looks) and { s } its light,
// where a flat wall is 1. lamps: [x, y, height, strength]; sky: light from everywhere.
export function develop(clay, W, H, { lamps = [], sky = 0.45, front = 0.35, corner = 1, reach = 90, dark = 0.12 } = {}) {
  const w = clay.w / clay.res, h = clay.h / clay.res, z = new Float32Array(W * H), nx = new Float32Array(W * H), ny = new Float32Array(W * H), s = new Float32Array(W * H), px = w / W
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) z[j * W + i] = clay.at(clay.x0 + (i + 0.5) * px, clay.y0 + ((j + 0.5) * h) / H)
  const get = (i, j) => z[max(0, min(H - 1, round(j))) * W + max(0, min(W - 1, round(i)))], rays = 14, ways = [2, 4, 8, 15, 26, 42, 64, 90].filter((q) => q <= reach)
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const o = j * W + i, here = z[o], a = (get(i + 1, j) - get(i - 1, j)) / (2 * px), b = (get(i, j + 1) - get(i, j - 1)) / (2 * px), l = hypot(a, b, 1), n = [-a / l, -b / l, 1 / l]
    nx[o] = n[0]
    ny[o] = -n[1]
    let open = 0
    for (let q = 0; q < rays; q++) {
      const c = cos((q * 2 * PI) / rays), d = sin((q * 2 * PI) / rays)
      let up = 0
      for (const far of ways) up = max(up, (get(i + (c * far) / px, j + (d * far) / px) - here) / far)
      open += 1 - (up / sqrt(1 + up * up)) * corner
    }
    open /= rays
    const x = clay.x0 + (i + 0.5) * px, y = clay.y0 + ((j + 0.5) * h) / H
    let light = sky * open * (0.75 + 0.25 * n[2]) + front * open * n[2], whole = sky + front
    for (const [lx, ly, lz, power, soft = 0.05] of lamps) {
      const dx = lx - x, dy = ly - y, dz = lz - here, d = hypot(dx, dy, dz), face = (n[0] * dx + n[1] * dy + n[2] * dz) / d, plain = lz / hypot(dx, dy, lz)
      whole += power * plain
      if (face <= 0) continue
      // Something between here and the lamp? A soft edge, because the lamp is not a point.
      let free = 1
      for (let t = 4; t < 300; t = t * 1.09 + 0.6) {
        const over = here + (dz / d) * t - get(i + ((dx / d) * t) / px, j + ((dy / d) * t) / px)
        free = min(free, 0.5 + over / (2 * soft * t + 3))
        if (free <= 0) break
      }
      light += power * face * max(0, min(1, free))
    }
    s[o] = max(dark, light / whole)
  }
  return { W, H, nx, ny, s, z }
}
// Red and green: the way the surface looks; blue: its light (root, 1.5 is full).
export function plate({ W, H, nx, ny, s }) {
  const data = Buffer.alloc(W * H * 3)
  for (let i = 0; i < W * H; i++) {
    data[i * 3] = round(127.5 + 127 * nx[i])
    data[i * 3 + 1] = round(127.5 + 127 * ny[i])
    data[i * 3 + 2] = round(255 * sqrt(min(1, s[i] / 1.5)))
  }
  return data
}
// Heights for the shape itself, one letter's worth for each corner of a net.
export function net(clay, cols, rows, top) {
  const w = clay.w / clay.res, h = clay.h / clay.res, bytes = Buffer.alloc((cols + 1) * (rows + 1))
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) bytes[j * (cols + 1) + i] = max(0, min(255, round((255 * clay.at(clay.x0 + (i / cols) * w, clay.y0 + (j / rows) * h)) / top)))
  return { cols, rows, top, data: bytes.toString('base64') }
}
