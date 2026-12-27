// The surface of a car body from a few measured lines, forward is +z, left is +x, the
// ground is 0, all in metres. Three pieces, each a flat sheet that is bent:
//   skin: once around the car from the middle of the nose (u = 0) to the middle of the
//         tail, up to the edge of bonnet, roof and boot. Drawn in [u, y].
//   fold: the round edge above it, in [way along the edge, way over it].
//   top:  bonnet, windscreen, roof, rear window and boot, in [x, way along the middle].
// Only the left half is made, the other one is its mirror image.
import { curve, clamp, mix, soft, dense } from './lines.mjs'
import { Sheet } from './sheet.mjs'

const { hypot, abs, min, max, sin, cos, PI, ceil, sign } = Math
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const unit = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const along = (p, n, d) => [p[0] + n[0] * d, p[1] + n[1] * d, p[2] + n[2] * d]

export class Body {
  constructor(m, level = 0) {
    this.m = m
    this.level = level
    this.fine = level === 0
    this.w = m.wide / 2
    this.zn = m.long / 2
    this.nose = curve(m.nose)
    this.tail = curve(m.tail)
    this.belt = curve(m.belt)
    this.section = curve(m.section ?? [[0, 0.075], [0.12, 0.035], [0.3, 0.014], [0.55, 0.004], [0.75, 0.004], [0.92, 0.022], [1, 0.045]])
    this.waist = curve(m.waist ?? [[-1.9, 0.03], [-1.2, 0.005], [0, 0.0], [1.2, 0.005], [1.9, 0.03]])
    this.creases = (m.creases ?? []).map((c) => ({ up: 0.12, down: 0.12, ends: 0.25, ...c, y: curve(c.line), from: min(...c.line.map((p) => p[0])), to: max(...c.line.map((p) => p[0])) }))
    this.#outline()
    this.#middle()
    this.#edge()
  }

  // ---- the plan of the body: a long oval with soft corners, by the way around it
  #outline() {
    const { w, zn, m } = this,
      [cf, nf] = m.front, [cr, nr] = m.rear, list = []
    const arc = (c, n, end) => Array.from({ length: 91 }, (_, k) => {
      const a = (k / 90) * (PI / 2)
      return [w * sin(a) ** (2 / n), end * (zn - c + c * cos(a) ** (2 / n))]
    })
    list.push(...arc(cf, nf, 1), ...arc(cr, nr, -1).reverse())
    const way = [0]
    for (let k = 1; k < list.length; k++) way.push(way[k - 1] + hypot(list[k][0] - list[k - 1][0], list[k][1] - list[k - 1][1]))
    Object.assign(this, { list, way, around: way.at(-1) })
    this.uf = way[90]
    this.ur = way[91]
    const most = (f, ys) => max(...ys.map(([, v]) => v))
    this.rampF = max(cf * 1.25, 2.3 * most(0, m.nose))
    this.rampR = max(cr * 1.25, 2.3 * most(0, m.tail))
    // How far the nose or the tail steps back at x, seen from above.
    this.bowF = (x) => { x = min(abs(x), w * 0.965); return cf - cf * (1 - (x / w) ** nf) ** (1 / nf) }
    this.bowR = (x) => { x = min(abs(x), w * 0.965); return cr - cr * (1 - (x / w) ** nr) ** (1 / nr) }
  }
  plan(u) {
    const { way, list, around } = this
    if (u < 0) { const [x, z] = this.plan(-u); return [-x, z] }
    if (u > around) { const [x, z] = this.plan(2 * around - u); return [-x, z] }
    let lo = 0, hi = way.length - 1
    while (hi - lo > 1) { const k = (lo + hi) >> 1; way[k] <= u ? (lo = k) : (hi = k) }
    const t = (u - way[lo]) / (way[hi] - way[lo] || 1)
    return [mix(list[lo][0], list[hi][0], t), mix(list[lo][1], list[hi][1], t)]
  }
  // How far the side lies inside the widest line of the car.
  inset(z, y) {
    const { m } = this,
      yb = this.belt(z), lo = m.sill ?? 0.2, t = (y - lo) / (yb - lo)
    const cab = m.cab // [rear end of the side windows, front end, how deep they lie]
    let v = this.section(clamp(t))
    if (t > 1) {
      const d = y - yb, ledge = cab ? cab[2] * soft(cab[0] - 0.28, cab[0] - 0.02, z) * soft(cab[1] + 0.25, cab[1] - 0.05, z) : 0
      v += ledge * soft(0, 0.028, d) + (m.lean ?? 0.42) * d + (m.arc ?? 0.12) * d * d
    }
    v += this.waist(z)
    for (const [k, zw] of m.axles.entries()) {
      const out = (m.flare ?? [0.012, 0.014])[k]
      if (!out) continue
      const R = this.arch(k), r = hypot(z - zw, y - m.wheel)
      v -= out * soft(R + (m.flareWide ?? 0.32), R + 0.015, r) * soft(1.15, 0.8, t)
    }
    for (const c of this.creases) {
      if (z < c.from - c.ends || z > c.to + c.ends) continue
      const d = y - c.y(z), k = 1 - abs(d) / (d > 0 ? c.up : c.down)
      if (k > 0) v -= c.h * k ** (c.sharp ?? 1.6) * soft(c.from - c.ends, c.from + 0.001, z) * soft(c.to + c.ends, c.to - 0.001, z)
    }
    return v
  }
  arch(k) { const a = this.m.arch ?? this.m.wheel + 0.05; return Array.isArray(a) ? a[k] : a }
  skin(u, y) {
    const [x0, z0] = this.plan(u), { zn, w, rampF, rampR } = this
    const f = clamp((z0 - (zn - rampF)) / rampF), e = clamp((-z0 - (zn - rampR)) / rampR)
    let z = z0
    if (f > 0) z -= this.nose(y) * f * (2 - f)
    if (e > 0) z += this.tail(y) * e * (2 - e)
    return [x0 * (1 - this.inset(z, y) / w), y, z]
  }
  // Where a place seen from the side, from the front or from behind lies on the skin.
  #find(f, lo, hi) { for (let k = 0; k < 30; k++) { const q = (lo + hi) / 2; f(q) ? (lo = q) : (hi = q) } return (lo + hi) / 2 }
  S(z, y) { return [this.#find((u) => this.skin(u, y)[2] > z, 0, this.around), y] }
  F(x, y) { return [x <= 0 ? 0 : this.#find((u) => this.skin(u, y)[0] < x, 0, this.uf), y] }
  B(x, y) { return [this.around - (x <= 0 ? 0 : this.#find((u) => this.skin(this.around - u, y)[0] < x, 0, this.around - this.ur)), y] }

  // ---- the line along the middle of the car, over bonnet, glass, roof and boot
  #middle() {
    const { m, zn } = this, parts = m.line, pts = []
    // The first and the last point lie on nose and tail.
    const first = parts[0].at[0], last = parts.at(-1).at.at(-1)
    first[0] = zn - this.nose(first[1])
    const end = -zn + this.tail(last[1]), row = parts.at(-1).at, a = row[0][0], was = last[0]
    // What lies between follows, else the line would turn back on itself.
    if (parts.at(-1).name === 'boot') for (const q of row.slice(1)) q[0] = a + ((q[0] - a) / (was - a)) * (end - a)
    last[0] = end
    const marks = []
    let total = 0
    for (const part of parts) {
      // By the length of the chord, smooth inside a part, free to turn between parts.
      const way = [0]
      for (let k = 1; k < part.at.length; k++) way.push(way[k - 1] + hypot(part.at[k][0] - part.at[k - 1][0], part.at[k][1] - part.at[k - 1][1]))
      const Z = natural(way, part.at.map((p) => p[0])), Y = natural(way, part.at.map((p) => p[1])), l = way.at(-1), n = ceil(l / 0.01)
      marks.push([total, total + l, part])
      for (let k = pts.length ? 1 : 0; k <= n; k++) pts.push([Z((k / n) * l), Y((k / n) * l), total + (k / n) * l, part])
      total += l
    }
    // Real sheet metal has no sharp corners: two centimetres of softness.
    let line = pts.map((p) => p.slice())
    for (let pass = 0; pass < 3; pass++) line = line.map((p, i) => (i === 0 || i === line.length - 1 ? p : [(line[i - 1][0] + 2 * p[0] + line[i + 1][0]) / 4, (line[i - 1][1] + 2 * p[1] + line[i + 1][1]) / 4, p[2], p[3]]))
    const s = [0]
    for (let k = 1; k < line.length; k++) s.push(s[k - 1] + hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]))
    this.marks = marks.map(([a, b, part]) => { const near = (t) => s[pts.reduce((best, p, i) => (abs(p[2] - t) < abs(pts[best][2] - t) ? i : best), 0)]; return { name: part.name, from: near(a), to: near(b) } })
    this.length = s.at(-1)
    const step = 0.01, n = ceil(this.length / step), table = []
    let k = 0
    for (let i = 0; i <= n; i++) {
      const at = min(this.length, i * step)
      while (k < s.length - 2 && s[k + 1] < at) k++
      const t = clamp((at - s[k]) / (s[k + 1] - s[k] || 1))
      table.push({ z: mix(line[k][0], line[k + 1][0], t), y: mix(line[k][1], line[k + 1][1], t), part: this.marks.find((q) => at <= q.to + 1e-6) ?? this.marks.at(-1) })
    }
    // What changes from part to part goes over softly: how much lower the edge is than
    // the middle, how far the edge stands back, the radius of the fold.
    const blur = (f, wide) => {
      const raw = table.map((q, i) => f(q, i))
      return raw.map((_, i) => { let a = 0, b = 0; for (let j = -wide; j <= wide; j++) { const v = raw[max(0, min(n, i + j))], g = cos((j / (wide + 1)) * (PI / 2)) ** 2; a += v * g; b += g } return a / b })
    }
    const share = (q, i) => clamp((i * step - q.part.from) / (q.part.to - q.part.from || 1))
    const value = (key, plain) => (q, i) => { const v = m.line.find((p) => p.name === q.part.name)[key] ?? plain; return Array.isArray(v) ? mix(v[0], v[1], share(q, i)) : v }
    const drop = blur(value('drop', 0.04), 9), back = blur(value('bow', 0), 6), fold = blur(value('fold', 0.05), 7)
    const slope = blur((_, i) => Math.atan2(table[min(n, i + 2)].y - table[max(0, i - 2)].y, table[min(n, i + 2)].z - table[max(0, i - 2)].z), 4)
    // atan2 jumps where the line falls straight back, so its two parts are kept.
    const dz = blur((_, i) => table[min(n, i + 1)].z - table[max(0, i - 1)].z, 5), dy = blur((_, i) => table[min(n, i + 1)].y - table[max(0, i - 1)].y, 5)
    void slope
    table.forEach((q, i) => { const l = hypot(dz[i], dy[i]) || 1; q.nz = dy[i] / l; q.ny = -dz[i] / l; q.drop = drop[i]; q.back = back[i]; q.fold = fold[i]; q.half = this.w * 0.8 })
    this.table = table
    this.step = step
    const p0 = table[0], p1 = table[3], e0 = table[n], e1 = table[n - 3]
    this.before = unit([0, p0.y - p1.y, p0.z - p1.z])
    this.after = unit([0, e0.y - e1.y, e0.z - e1.z])
    // The edge of the top is where it meets the side: found in a few rounds.
    for (let round = 0; round < 5; round++) {
      table.forEach((q, i) => (q.next = i % 6 && i !== n ? null : this.#meet(i * step)))
      let a = 0
      table.forEach((q, i) => { if (q.next == null) return; for (let j = a + 1; j < i; j++) table[j].next = mix(table[a].next, q.next, (j - a) / (i - a)); a = i })
      // A roof that ends at a steep tail keeps its width up to the corner.
      if (m.line.at(-1).name === 'roof') { const hold = Math.max(0, n - ceil((m.hold ?? 0.38) / step)); for (let i = hold + 1; i <= n; i++) table[i].next = table[hold].next }
      if (m.line[0].name === 'roof') { const hold = ceil((m.holdFront ?? 0.38) / step); for (let i = 0; i < hold; i++) table[i].next = table[hold].next }
      const w = blur((q) => q.next, 5)
      table.forEach((q, i) => (q.half = w[i]))
    }
  }
  at(s, key) { const f = clamp(s / this.step, 0, this.table.length - 1), i = min(this.table.length - 2, f | 0); return mix(this.table[i][key], this.table[i + 1][key], f - i) }
  // A place on bonnet, glass, roof or boot.
  top(x, s) {
    const z = this.at(s, 'z'), y = this.at(s, 'y'), q = abs(x) / this.at(s, 'half'), k = this.at(s, 'drop') * q ** 2.15
    const out = [x, y - this.at(s, 'ny') * k, z - this.at(s, 'nz') * k + this.at(s, 'back') * q * q]
    // Near the nose and the tail the lines across follow the plan of the car.
    const { nearF = 0.75, nearR = 0.4 } = this.m, f = clamp(1 - s / nearF), e = clamp(1 - (this.length - s) / nearR)
    if (f > 0) out[2] -= this.bowF(x) * f * f
    if (e > 0) out[2] += this.bowR(x) * e * e
    const over = s < 0 ? s : s > this.length ? s - this.length : 0
    if (over) { const d = over < 0 ? this.before : this.after; out[1] += d[1] * abs(over); out[2] += d[2] * abs(over) }
    return out
  }
  #meet(s) {
    let lo = 0.2, hi = this.w + 0.06
    for (let k = 0; k < 22; k++) {
      const x = (lo + hi) / 2, [, y, z] = this.top(x, s)
      x < this.skin(this.S(z, y)[0], y)[0] ? (lo = x) : (hi = x)
    }
    return (lo + hi) / 2
  }
  // From x and z, or x and y on the glass, to the drawing of the top.
  T(x, z) { let lo = -0.1, hi = this.length + 0.1; for (let k = 0; k < 30; k++) { const s = (lo + hi) / 2; this.top(x, s)[2] > z ? (lo = s) : (hi = s) } return [x, (lo + hi) / 2] }

  // ---- the edge between skin and top, and the round fold laid over it
  #edge() {
    const { w, m } = this, list = []
    // Across the nose as far as it looks forward, along the side, across the tail.
    const turn = (bow) => { let x = 0.1; while (x < w * 0.93 && (bow(x + 0.01) - bow(x)) / 0.01 < 0.8) x += 0.01; return x }
    let xf = min(turn(this.bowF), (this.at(0.08, 'half') ?? w) - 0.03)
    let xr = min(turn(this.bowR), this.at(this.length - 0.05, 'half') - 0.03)
    const ahead = (x) => { let lo = -0.2, hi = 0.6; for (let k = 0; k < 26; k++) { const s = (lo + hi) / 2, [, y, z] = this.top(x, s); z > this.skin(this.F(x, y)[0], y)[2] ? (lo = s) : (hi = s) } return (lo + hi) / 2 }
    const behind = (x) => { let lo = this.length - 0.5, hi = this.length + 0.2; for (let k = 0; k < 26; k++) { const s = (lo + hi) / 2, [, y, z] = this.top(x, s); z > this.skin(this.B(x, y)[0], y)[2] ? (lo = s) : (hi = s) } return (lo + hi) / 2 }
    const nf = 26, nr = 22
    if (m.line[0].name === 'roof') { xf = 0.1; while (xf < w && ahead(xf + 0.01) - ahead(xf) < 0.009 && ahead(xf) > -0.15) xf += 0.01 }
    if (m.line.at(-1).name === 'roof') { xr = 0.1; while (xr < w && behind(xr) - behind(xr + 0.01) < 0.009 && behind(xr) < this.length + 0.15) xr += 0.01 }
    for (let i = 0; i <= nf; i++) { const x = (i / nf) * xf, s = ahead(x), [, y] = this.top(x, s); list.push({ x, s, u: this.F(x, y)[0], y }) }
    const s0 = list.at(-1).s, back = []
    for (let i = nr; i >= 0; i--) { const x = (i / nr) * xr, s = behind(x), [, y] = this.top(x, s); back.push({ x, s, u: this.B(x, y)[0], y }) }
    const s1 = back[0].s, n = ceil((s1 - s0) / 0.03)
    for (let i = 1; i < n; i++) { const s = mix(s0, s1, i / n), x = this.#meet(s), [, y, z] = this.top(x, s); list.push({ x, s, u: this.S(z, y)[0], y }) }
    list.push(...back)
    for (const key of ['x', 's', 'u', 'y']) for (let pass = 0; pass < 2; pass++) { const v = list.map((q) => q[key]); list.forEach((q, i) => { if (i && i < list.length - 1) q[key] = (v[i - 1] + 2 * v[i] + v[i + 1]) / 4 }) }
    const count = list.length
    const normal = (a, b, sgn) => list.map((_, i) => {
      let p = 0, q = 0
      for (let j = -3; j < 3; j++) { const e = list[max(0, min(count - 1, i + j))], f = list[max(0, min(count - 1, i + j + 1))]; p += f[a] - e[a]; q += f[b] - e[b] }
      const l = hypot(p, q) || 1
      return [(-q / l) * sgn, (p / l) * sgn]
    })
    const down = normal('u', 'y', -1), inn = normal('x', 's', 1)
    down[0] = down[count - 1] = [0, -1]
    inn[0] = [0, 1]
    inn[count - 1] = [0, -1]
    let a = 0
    const rf = m.frontFold ?? 0.045, rr = m.rearFold ?? 0.035
    list.forEach((q, i) => {
      const body = this.at(q.s, 'fold'), f = soft(s0 + 0.45, s0, q.s), e = soft(s1 - 0.3, s1, q.s)
      const r = mix(mix(body, rf, f), rr, e)
      q.r = r
      q.low = [q.u + down[i][0] * r, q.y + down[i][1] * r]
      q.high = [max(0, q.x + inn[i][0] * r), q.s + inn[i][1] * r]
      q.E = this.top(q.x, q.s)
      q.P = this.skin(...q.low)
      q.Q = this.top(...q.high)
      q.nP = this.skinNormal(...q.low)
      q.nQ = this.topNormal(...q.high)
      q.long = (hypot(...sub(q.E, q.P)) + hypot(...sub(q.Q, q.E))) * 0.85
      if (i) a += hypot(...sub(q.E, list[i - 1].E))
      q.a = a
    })
    this.rim = list
  }
  #pick(a) {
    const { rim } = this
    let lo = 0, hi = rim.length - 1
    if (a <= 0) return [rim[0], rim[1], a / (rim[1].a || 1)]
    if (a >= rim[hi].a) return [rim[hi - 1], rim[hi], 1]
    while (hi - lo > 1) { const k = (lo + hi) >> 1; rim[k].a <= a ? (lo = k) : (hi = k) }
    return [rim[lo], rim[hi], (a - rim[lo].a) / (rim[hi].a - rim[lo].a || 1)]
  }
  // v runs from 0 on the skin to 0.1 on the top.
  fold(a, v) {
    const [e, f, t] = this.#pick(a), k = clamp(v / 0.1), bend = (q) => {
      const w = Math.SQRT1_2 * 2 * k * (1 - k), sum = (1 - k) ** 2 + w + k * k
      return [0, 1, 2].map((n) => (q.P[n] * (1 - k) ** 2 + q.E[n] * w + q.Q[n] * k * k) / sum)
    }
    const p = bend(e), q = bend(f)
    return [0, 1, 2].map((n) => mix(p[n], q[n], t))
  }
  foldNormal(a, v) {
    const [e, f, t] = this.#pick(a), k = clamp(v / 0.1)
    return unit([0, 1, 2].map((n) => mix(mix(e.nP[n], e.nQ[n], k), mix(f.nP[n], f.nQ[n], k), t)))
  }
  #normal(place, a, b, out) {
    const d = 0.003, p = sub(place(a + d, b), place(a - d, b)), q = sub(place(a, b + d), place(a, b - d)), n = unit(cross(p, q))
    return dot(n, out) < 0 ? n.map((v) => -v) : n
  }
  skinNormal(u, y) {
    const e = 0.02, [x0, z0] = this.plan(u - e), [x1, z1] = this.plan(u + e)
    return this.#normal((a, b) => this.skin(a, b), u, y, [-(z1 - z0), 0.0, x1 - x0])
  }
  topNormal(x, s) { return this.#normal((a, b) => this.top(a, b), x, s, [0, this.at(s, 'ny'), this.at(s, 'nz')]) }
  // From the drawing of the skin to the drawing of the fold.
  onFold(u, y) {
    const { rim } = this
    let best = Infinity, at = [0, 0]
    for (let i = 0; i < rim.length - 1; i++) {
      const p = rim[i].low, q = rim[i + 1].low, dx = q[0] - p[0], dy = q[1] - p[1], l2 = dx * dx + dy * dy || 1
      const t = clamp(((u - p[0]) * dx + (y - p[1]) * dy) / l2), d = hypot(u - p[0] - dx * t, y - p[1] - dy * t)
      if (d < best) { best = d; const s = sign((y - p[1]) * dx - (u - p[0]) * dy) || 1; at = [mix(rim[i].a, rim[i + 1].a, t), (s * d * 0.1) / mix(rim[i].long, rim[i + 1].long, t)] }
    }
    return at
  }
  // The place and the direction outwards for a point of the skin drawing, fold included.
  on(u, y, d = 0) {
    const f = this.onFold(u, y)
    const [p, n] = f[1] > 0 ? [this.fold(...f), this.foldNormal(...f)] : [this.skin(u, y), this.skinNormal(u, y)]
    return { p: d ? along(p, n, d) : p, n }
  }
  onTop(x, s, d = 0) { const p = this.top(x, s), n = this.topNormal(x, s); return { p: d ? along(p, n, d) : p, n } }
  foot(u) { const z = this.plan(u)[1]; return this.bottom ? this.bottom(z) : (this.bottom = curve(this.m.foot ?? [[-this.zn, 0.3], [-this.zn + 0.5, 0.2], [this.zn - 0.5, 0.18], [this.zn, 0.24]]))(z) }
}
// A natural cubic through values at places. With two points a straight line.
function natural(x, y) {
  const n = x.length
  if (n < 3) return (t) => mix(y[0], y[n - 1], t / (x[n - 1] || 1))
  const h = x.slice(1).map((v, i) => v - x[i]), a = Array(n).fill(0), b = Array(n).fill(1), c = Array(n).fill(0), d = Array(n).fill(0)
  for (let i = 1; i < n - 1; i++) { a[i] = h[i - 1]; b[i] = 2 * (h[i - 1] + h[i]); c[i] = h[i]; d[i] = 6 * ((y[i + 1] - y[i]) / h[i] - (y[i] - y[i - 1]) / h[i - 1]) }
  for (let i = 1; i < n; i++) { const m = a[i] / b[i - 1]; b[i] -= m * c[i - 1]; d[i] -= m * d[i - 1] }
  const M = Array(n).fill(0)
  for (let i = n - 1; i >= 0; i--) M[i] = (d[i] - c[i] * (M[i + 1] ?? 0)) / b[i]
  return (t) => {
    let i = 0
    while (i < n - 2 && t > x[i + 1]) i++
    const u = (x[i + 1] - t) / h[i], v = (t - x[i]) / h[i]
    return u * y[i] + v * y[i + 1] + ((u ** 3 - u) * M[i] + (v ** 3 - v) * M[i + 1]) * (h[i] ** 2) / 6
  }
}
export { Sheet, dense }
