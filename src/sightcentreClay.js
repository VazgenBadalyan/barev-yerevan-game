// A sculptor's clay for the monuments of the centre. Limbs, cloth and faces are
// pressed into one lump of soft shapes, then the skin of the lump becomes a
// mesh. Numbers only, no graphics card: the tests knead the same clay.
const smooth = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - h * h * k * 0.25
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const add = (a, b, t = 1) => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t]
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
// Rotation about y, then x, then z, as three rows.
export function turned([rx = 0, ry = 0, rz = 0]) {
  const [a, b, c, d, e, f] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)]
  return [
    [c * e + d * b * f, -c * f + d * b * e, d * a],
    [a * f, a * e, -b],
    [-d * e + c * b * f, d * f + c * b * e, c * a],
  ]
}
export const apply = (m, p) => [dot(m[0], p), dot(m[1], p), dot(m[2], p)]
const back = (m, x, y, z) => [m[0][0] * x + m[1][0] * y + m[2][0] * z, m[0][1] * x + m[1][1] * y + m[2][1] * z, m[0][2] * x + m[1][2] * y + m[2][2] * z]

export class Clay {
  constructor(min, max, cell) {
    this.min = min
    this.cell = cell
    // Nothing thinner than this survives, or paper and capes get holes.
    this.least = 0
    this.tints = []
    this.n = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / cell) + 1)
    this.field = new Float32Array(this.n[0] * this.n[1] * this.n[2]).fill(1)
  }
  // Runs f(x, y, z, value) over the part of the lump near a shape.
  over(lo, hi, f) {
    const { min, cell, n, field } = this
    const a = [0, 1, 2].map((i) => Math.max(0, Math.floor((lo[i] - min[i]) / cell)))
    const b = [0, 1, 2].map((i) => Math.min(n[i] - 1, Math.ceil((hi[i] - min[i]) / cell)))
    for (let k = a[2]; k <= b[2]; k++)
      for (let j = a[1]; j <= b[1]; j++) {
        let at = (k * n[1] + j) * n[0] + a[0]
        for (let i = a[0]; i <= b[0]; i++, at++) field[at] = f(min[0] + i * cell, min[1] + j * cell, min[2] + k * cell, field[at])
      }
    return this
  }
  press(lo, hi, shape, { k = 0.04, cut = false } = {}) {
    const m = k + this.cell * 3
    const from = lo.map((v) => v - m), to = hi.map((v) => v + m)
    return cut
      ? this.over(from, to, (x, y, z, v) => -smooth(-v, shape(x, y, z), k))
      : this.over(from, to, (x, y, z, v) => smooth(v, shape(x, y, z), k))
  }
  // An egg: middle, three half axes, turned.
  egg(c, r, { turn, ...rest } = {}) {
    if (typeof r === 'number') r = [r, r, r]
    if (!rest.cut) r = r.map((v) => Math.max(v, this.least))
    const big = Math.max(...r), m = turn && turned(turn)
    return this.press(add(c, [-big, -big, -big]), add(c, [big, big, big]), (x, y, z) => {
      let p = [x - c[0], y - c[1], z - c[2]]
      if (m) p = back(m, ...p)
      const a = Math.hypot(p[0] / r[0], p[1] / r[1], p[2] / r[2]), b = Math.hypot(p[0] / r[0] ** 2, p[1] / r[1] ** 2, p[2] / r[2] ** 2)
      return b < 1e-6 ? -Math.min(...r) : (a * (a - 1)) / b
    }, rest)
  }
  // A limb between two points, thicker at one end; "wide" stretches it sideways.
  limb(a, b, ra, rb = ra, { wide = 1, side = [1, 0, 0], ...rest } = {}) {
    const d = sub(b, a), l2 = dot(d, d) || 1e-9
    if (!rest.cut) [ra, rb] = [Math.max(ra, this.least), Math.max(rb, this.least)]
    let u = add(side, d, -dot(side, d) / l2)
    u = unit(u)
    const m = Math.max(ra, rb) * Math.max(1, wide)
    const lo = [0, 1, 2].map((i) => Math.min(a[i], b[i]) - m), hi = [0, 1, 2].map((i) => Math.max(a[i], b[i]) + m)
    return this.press(lo, hi, (x, y, z) => {
      const p = [x - a[0], y - a[1], z - a[2]]
      const t = Math.min(1, Math.max(0, dot(p, d) / l2))
      let q = add(p, d, -t)
      if (wide !== 1) q = add(q, u, dot(q, u) * (1 / wide - 1))
      return (Math.hypot(...q) - ra - (rb - ra) * t) * (wide < 1 ? wide : 1)
    }, rest)
  }
  chain(points, rest) {
    for (let i = 1; i < points.length; i++) this.limb(points[i - 1].slice(0, 3), points[i].slice(0, 3), points[i - 1][3], points[i][3], rest)
    return this
  }
  // A slab with soft edges.
  slab(c, h, round = 0.01, { turn, ...rest } = {}) {
    if (!rest.cut) h = h.map((v) => Math.max(v, this.least))
    const big = Math.hypot(...h), m = turn && turned(turn)
    return this.press(add(c, [-big, -big, -big]), add(c, [big, big, big]), (x, y, z) => {
      let p = [x - c[0], y - c[1], z - c[2]]
      if (m) p = back(m, ...p)
      const q = [Math.abs(p[0]) - h[0] + round, Math.abs(p[1]) - h[1] + round, Math.abs(p[2]) - h[2] + round]
      return Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(...q), 0) - round
    }, rest)
  }
  // Folds of cloth: f gives metres to add or take away near the skin.
  folds(lo, hi, f) {
    return this.over(lo, hi, (x, y, z, v) => (Math.abs(v) < 0.14 ? v - f(x, y, z) : v))
  }
  // Darker or lighter metal: f(x, y, z) is a factor for the light of the skin.
  tint(f) {
    this.tints.push(f)
    return this
  }
  floor(y) {
    return this.over(this.min, [9, y + this.cell * 2, 9], (x, h, z, v) => Math.max(v, y - h))
  }
  value(x, y, z) {
    const { min, cell, n, field } = this
    const p = [(x - min[0]) / cell, (y - min[1]) / cell, (z - min[2]) / cell].map((v, i) => Math.min(n[i] - 1.001, Math.max(0, v)))
    const i = Math.floor(p[0]), j = Math.floor(p[1]), k = Math.floor(p[2]), a = p[0] - i, b = p[1] - j, c = p[2] - k
    const at = (k * n[1] + j) * n[0] + i, row = n[0], sheet = n[0] * n[1]
    const line = (s) => field[s] * (1 - a) + field[s + 1] * a
    return (line(at) * (1 - b) + line(at + row) * b) * (1 - c) + (line(at + sheet) * (1 - b) + line(at + sheet + row) * b) * c
  }
  // The skin, by the method of surface nets. "light" is darker in hollows.
  skin(hollow = this.cell * 5) {
    const { min, cell, n, field } = this, [nx, ny, nz] = n, row = nx, sheet = nx * ny
    const slot = new Int32Array(field.length).fill(-1), position = [], normal = [], light = [], index = []
    const edges = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]]
    const v = new Float32Array(8), step = [0, 1, row, row + 1, sheet, sheet + 1, sheet + row, sheet + row + 1]
    for (let k = 0; k < nz - 1; k++)
      for (let j = 0; j < ny - 1; j++)
        for (let i = 0; i < nx - 1; i++) {
          const at = (k * ny + j) * nx + i
          let inside = 0
          for (let c = 0; c < 8; c++) if ((v[c] = field[at + step[c]]) < 0) inside++
          if (!inside || inside === 8) continue
          let x = 0, y = 0, z = 0, m = 0
          for (const [a, b] of edges) {
            if (v[a] < 0 === v[b] < 0) continue
            const t = v[a] / (v[a] - v[b])
            x += (a & 1) + ((b & 1) - (a & 1)) * t
            y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t
            z += (a >> 2) + ((b >> 2) - (a >> 2)) * t
            m++
          }
          const p = [min[0] + (i + x / m) * cell, min[1] + (j + y / m) * cell, min[2] + (k + z / m) * cell]
          slot[at] = position.length / 3
          position.push(...p)
          const e = cell * 0.8
          const g = unit([
            this.value(p[0] + e, p[1], p[2]) - this.value(p[0] - e, p[1], p[2]),
            this.value(p[0], p[1] + e, p[2]) - this.value(p[0], p[1] - e, p[2]),
            this.value(p[0], p[1], p[2] + e) - this.value(p[0], p[1], p[2] - e),
          ])
          normal.push(...g)
          const open = this.value(p[0] + g[0] * hollow, p[1] + g[1] * hollow, p[2] + g[2] * hollow) / hollow
          light.push(this.tints.reduce((l, f) => l * f(...p), Math.min(1.06, Math.max(0.28, 0.12 + open * 0.94))))
        }
    // One face for every edge of the grid that passes through the skin.
    for (let k = 1; k < nz - 1; k++)
      for (let j = 1; j < ny - 1; j++)
        for (let i = 1; i < nx - 1; i++) {
          const at = (k * ny + j) * nx + i, s = field[at] < 0
          for (const [d, u, w] of [[1, row, sheet], [row, sheet, 1], [sheet, 1, row]]) {
            if (s === field[at + d] < 0) continue
            const [a, b, c, e] = [slot[at], slot[at - u], slot[at - u - w], slot[at - w]]
            if (a < 0 || b < 0 || c < 0 || e < 0) continue
            if (s) index.push(a, b, c, a, c, e)
            else index.push(a, c, b, a, e, c)
          }
        }
    return { position, normal, light, index }
  }
}
export function joined(skins) {
  const all = { position: [], normal: [], light: [], index: [] }
  for (const s of skins) {
    const first = all.position.length / 3
    for (const key of ['position', 'normal', 'light']) for (const v of s[key]) all[key].push(v)
    for (const i of s.index) all.index.push(first + i)
  }
  return all
}
