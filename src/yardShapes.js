// The things in the yards as triangles. A Shape is built once and stamped into the
// mesh of a tile as often as the plan asks for it. No browser code here.
import { elevation } from './elevation.js'
import { buildCar } from './yardCars.js'
import { dice } from './yardPlan.js'

// Numbers of the sheets in yardPaint.js.
const PLAIN = 0, RIBS = 1, DOOR = 2, RUBBLE = 3, BLOCKS = 4, PLANKS = 5, LEAVES = 6, NET = 7, SOIL = 8, CLOTH = 9, LOGS = 10, PLASTER = 11, CARS = 12
// How the shader treats a face: dull, lacquer, cut out, cloth in the wind.
const LACQUER = 1, CUT = 2, WIND = 3
// Who draws when: everything far, things near that throw a shadow, near ones that
// do not, and small parts for the last metres.
export const FAR = 0, NEAR = 1, THIN = 2, TINY = 3
// The parked cars, plain ones for the distance. Close by the fleet draws them.
const CAR = 4
const classes = [FAR, NEAR, THIN, TINY, CAR]

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a) => {
  const l = Math.hypot(...a) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}

export class Shape {
  constructor() {
    this.faces = []
  }
  // Three or four corners. slot 1 and 2 take the colours given when stamping.
  face(pts, uv = null, o = {}) {
    const n = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])))
    this.faces.push({ pts, uv, n: Number.isFinite(n[0]) ? n : [0, 1, 0], o })
    return this
  }
  quad(a, b, c, d, o = {}) {
    // Corners from the upper left, clockwise as seen: the sheet lies upright.
    const [u0, v0, u1, v1] = o.uv ?? [0, 0, 1, 1]
    return this.face([a, d, c, b], [[u0, v0], [u0, v1], [u1, v1], [u1, v0]], o)
  }
  // A box around (x, y, z). turn: around Y, tilt: around its own x, roll: around z.
  box(x, y, z, w, h, d, rgb, o = {}) {
    const { turn = 0, tilt = 0, roll = 0, scale = 0.5, skip = '' } = o
    const [cy, sy, cx, sx, cz, sz] = [Math.cos(turn), Math.sin(turn), Math.cos(tilt), Math.sin(tilt), Math.cos(roll), Math.sin(roll)]
    const at = (u, v, q) => {
      let X = (u * w) / 2,
        Y = (v * h) / 2,
        Z = (q * d) / 2
      ;[X, Y] = [X * cz - Y * sz, X * sz + Y * cz]
      ;[Y, Z] = [Y * cx - Z * sx, Y * sx + Z * cx]
      ;[X, Z] = [X * cy + Z * sy, -X * sy + Z * cy]
      return [x + X, y + Y, z + Z]
    }
    const opt = { rgb, ...o }
    const put = (name, a, b, c, e, l, m) => {
      if (skip.includes(name)) return
      this.quad(a, b, c, e, { ...opt, uv: o.whole ? [0, 0, 1, 1] : [0, 0, l * scale, m * scale] })
    }
    put('f', at(-1, 1, 1), at(1, 1, 1), at(1, -1, 1), at(-1, -1, 1), w, h)
    put('b', at(1, 1, -1), at(-1, 1, -1), at(-1, -1, -1), at(1, -1, -1), w, h)
    put('r', at(1, 1, 1), at(1, 1, -1), at(1, -1, -1), at(1, -1, 1), d, h)
    put('l', at(-1, 1, -1), at(-1, 1, 1), at(-1, -1, 1), at(-1, -1, -1), d, h)
    put('t', at(-1, 1, -1), at(1, 1, -1), at(1, 1, 1), at(-1, 1, 1), w, d)
    if (h > 0.02 && !skip.includes('u') && y - h / 2 > 0.3) put('u', at(-1, -1, 1), at(1, -1, 1), at(1, -1, -1), at(-1, -1, -1), w, d)
    return this
  }
  // A round bar from a to b, open at its ends.
  bar(a, b, r, rgb, o = {}) {
    const n = o.sides ?? 5,
      dir = unit(sub(b, a)),
      u = unit(cross(dir, Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
      v = cross(dir, u)
    const l = Math.hypot(...sub(b, a))
    const p = (q, base, R) => {
      const t = (q / n) * 2 * Math.PI
      return base.map((k, i) => k + (u[i] * Math.cos(t) + v[i] * Math.sin(t)) * R)
    }
    const r2 = o.end ?? r
    for (let q = 0; q < n; q++)
      this.face([p(q, a, r), p(q, b, r2), p(q + 1, b, r2), p(q + 1, a, r)], [[q / n, 0], [q / n, l / 2], [(q + 1) / n, l / 2], [(q + 1) / n, 0]], { rgb, smooth: 0.2, ...o })
    if (o.cap)
      for (let q = 1; q < n - 1; q++) this.face([p(0, b, r2), p(q, b, r2), p(q + 1, b, r2)], null, { rgb, ...o })
    return this
  }
  freeze() {
    const meet = new Map(),
      key = (p) => `${Math.round(p[0] * 500)},${Math.round(p[1] * 500)},${Math.round(p[2] * 500)}`
    for (const f of this.faces)
      if (f.o.smooth !== undefined)
        for (const p of f.pts) {
          const k = key(p)
          if (!meet.has(k)) meet.set(k, [])
          meet.get(k).push(f)
        }
    const verts = [],
      known = new Map(),
      index = classes.map(() => [])
    for (const f of this.faces) {
      const { o } = f,
        // Without a picture of its own a face shows one dot of the plain sheet.
        lay = o.layer ?? PLAIN,
        rgb = o.rgb ?? 0xffffff
      const ids = f.pts.map((p, k) => {
        let n = f.n
        if (o.smooth !== undefined) {
          const sum = [0, 0, 0]
          for (const g of meet.get(key(p)))
            if (g.n[0] * f.n[0] + g.n[1] * f.n[1] + g.n[2] * f.n[2] > o.smooth) for (let q = 0; q < 3; q++) sum[q] += g.n[q]
          n = unit(sum)
        }
        const uv = f.uv?.[k] ?? [p[0] * 0.5 + p[2] * 0.37, p[1] * 0.5 + p[2] * 0.21]
        const sway = o.sway?.[k] ?? 0
        const row = [...p, ...n.map((q) => Math.round(q * 127)), (rgb >> 16) & 255, (rgb >> 8) & 255, rgb & 255, Math.round(sway * 255), ...uv, lay, o.mode ?? 0, o.slot ?? 0]
        const id = row.map((q) => Math.round(q * 1000)).join()
        if (!known.has(id)) {
          known.set(id, verts.length)
          verts.push(row)
        }
        return known.get(id)
      })
      const list = index[o.cls ?? (o.small ? TINY : 0)]
      for (let k = 2; k < ids.length; k++) list.push(ids[0], ids[k - 1], ids[k])
    }
    const n = verts.length
    const out = {
      n,
      pos: new Float32Array(n * 3), nor: new Int8Array(n * 3), tone: new Uint8Array(n * 4), uv: new Float32Array(n * 2),
      lay: new Uint8Array(n), mode: new Uint8Array(n), slot: new Uint8Array(n), index: index.map((l) => Uint16Array.from(l)),
      triangles: index.reduce((s, l) => s + l.length / 3, 0),
    }
    verts.forEach((v, k) => {
      out.pos.set(v.slice(0, 3), k * 3)
      out.nor.set(v.slice(3, 6), k * 3)
      out.tone.set(v.slice(6, 10), k * 4)
      out.uv.set(v.slice(10, 12), k * 2)
      out.lay[k] = v[12]
      out.mode[k] = v[13]
      out.slot[k] = v[14]
    })
    return out
  }
}

// The mesh of one tile while it grows.
export class Heap {
  constructor(x, z) {
    this.x = x
    this.z = z
    this.n = 0
    this.room(4096)
    this.items = []
    this.index = classes.map(() => ({ n: 0, list: new Uint32Array(4096) }))
  }
  room(size) {
    if (size <= this.size) return
    const next = Math.max(size, 2 * (this.size ?? 0))
    const grow = (Type, name, k) => {
      const list = new Type(next * k)
      if (this[name]) list.set(this[name].subarray(0, this.n * k))
      this[name] = list
    }
    grow(Float32Array, 'pos', 3)
    grow(Int8Array, 'nor', 4)
    grow(Uint8Array, 'tone', 4)
    grow(Float32Array, 'uv', 2)
    grow(Uint8Array, 'sheet', 4)
    this.size = next
  }
  // All that follows belongs to one thing at this place.
  item(x, z) {
    const at = this.index.map((l) => l.n)
    this.close()
    this.items.push({ x, z, from: at, to: at, corner: this.n })
  }
  close() {
    if (this.items.length) this.items.at(-1).to = this.index.map((l) => l.n)
  }
  push(cls, a, b, c) {
    const q = this.index[cls]
    if (q.n + 3 > q.list.length) {
      const list = new Uint32Array(q.list.length * 2)
      list.set(q.list)
      q.list = list
    }
    q.list[q.n++] = a
    q.list[q.n++] = b
    q.list[q.n++] = c
  }
  // pitch and roll lean the thing with the ground, sy stretches it upwards.
  stamp(s, x, y, z, yaw, { a = 0xffffff, b = 0xffffff, pitch = 0, roll = 0, cls = 0, sx = 1, sy = 1, sz = 1 } = {}) {
    this.room(this.n + s.n)
    const { pos, nor, tone, uv, sheet } = this
    const cy = Math.cos(yaw), ny = Math.sin(yaw), cx = Math.cos(pitch), nx = Math.sin(pitch), cz = Math.cos(roll), nz = Math.sin(roll)
    // R = Ry * Rx * Rz, as three.js turns with the order YXZ.
    const m0 = cy * cz + ny * nx * nz, m1 = ny * nx * cz - cy * nz, m2 = ny * cx
    const m3 = cx * nz, m4 = cx * cz, m5 = -nx
    const m6 = cy * nx * nz - ny * cz, m7 = ny * nz + cy * nx * cz, m8 = cy * cx
    const X = x - this.x, Z = z - this.z
    const tint = [null, [(a >> 16) & 255, (a >> 8) & 255, a & 255], [(b >> 16) & 255, (b >> 8) & 255, b & 255]]
    for (let k = 0, v = this.n; k < s.n; k++, v++) {
      const px = s.pos[k * 3] * sx, py = s.pos[k * 3 + 1] * sy, pz = s.pos[k * 3 + 2] * sz
      pos[v * 3] = m0 * px + m1 * py + m2 * pz + X
      pos[v * 3 + 1] = m3 * px + m4 * py + m5 * pz + y
      pos[v * 3 + 2] = m6 * px + m7 * py + m8 * pz + Z
      const qx = s.nor[k * 3], qy = s.nor[k * 3 + 1], qz = s.nor[k * 3 + 2]
      nor[v * 4] = m0 * qx + m1 * qy + m2 * qz
      nor[v * 4 + 1] = m3 * qx + m4 * qy + m5 * qz
      nor[v * 4 + 2] = m6 * qx + m7 * qy + m8 * qz
      const t = tint[s.slot[k]]
      if (t) {
        tone[v * 4] = (s.tone[k * 4] * t[0]) / 255
        tone[v * 4 + 1] = (s.tone[k * 4 + 1] * t[1]) / 255
        tone[v * 4 + 2] = (s.tone[k * 4 + 2] * t[2]) / 255
      } else {
        tone[v * 4] = s.tone[k * 4]
        tone[v * 4 + 1] = s.tone[k * 4 + 1]
        tone[v * 4 + 2] = s.tone[k * 4 + 2]
      }
      tone[v * 4 + 3] = s.tone[k * 4 + 3]
      uv[v * 2] = s.uv[k * 2]
      uv[v * 2 + 1] = s.uv[k * 2 + 1]
      sheet[v * 4] = s.lay[k]
      sheet[v * 4 + 1] = s.mode[k]
      sheet[v * 4 + 2] = cls < CAR ? cls : 0
    }
    for (const c of classes) {
      const l = s.index[c]
      for (let k = 0; k < l.length; k += 3) this.push(cls === CAR ? cls : c || cls, this.n + l[k], this.n + l[k + 1], this.n + l[k + 2])
    }
    this.n += s.n
    return this
  }
  // Four corners straight into the mesh, for things that follow the ground.
  quad(p, uv, rgb, layer, mode = 0, cls = 0, sway = 0) {
    this.room(this.n + 4)
    const [a, b, c] = p
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
    const l = 127 / (Math.hypot(nx, ny, nz) || 1)
    nx *= l
    ny *= l
    nz *= l
    for (let k = 0; k < 4; k++) {
      const v = this.n + k
      this.pos[v * 3] = p[k][0] - this.x
      this.pos[v * 3 + 1] = p[k][1]
      this.pos[v * 3 + 2] = p[k][2] - this.z
      this.nor[v * 4] = nx
      this.nor[v * 4 + 1] = ny
      this.nor[v * 4 + 2] = nz
      this.tone[v * 4] = (rgb >> 16) & 255
      this.tone[v * 4 + 1] = (rgb >> 8) & 255
      this.tone[v * 4 + 2] = rgb & 255
      this.tone[v * 4 + 3] = k > 1 ? sway : 0
      this.uv[v * 2] = uv[k][0]
      this.uv[v * 2 + 1] = uv[k][1]
      this.sheet[v * 4] = layer
      this.sheet[v * 4 + 1] = mode
      this.sheet[v * 4 + 2] = cls
    }
    this.push(cls, this.n, this.n + 1, this.n + 2)
    this.push(cls, this.n, this.n + 2, this.n + 3)
    this.n += 4
  }
}

// ---------------------------------------------------------------- the shapes
const RUST = 0x6d4a35, IRON = 0x5c5f5e, WOOD = 0x8a6a49
const made = new Map()
const shape = (name, build) => {
  if (!made.has(name)) made.set(name, build(new Shape()).freeze())
  return made.get(name)
}
export const carShape = (n) => shape('car' + n, (s) => buildCar(s, n, CARS))
// A carpet on a bar: a long half before it, a short one behind.
function carpet(s, weave, stripes) {
  for (const [z, y0, y1, side] of [[0.05, 0.72, 1.9, 1], [-0.05, 1.02, 1.9, -1]]) {
    s.box(-0.1, (y0 + y1) / 2, z, stripes ? 1.2 : 1.5, y1 - y0, 0.02, 0xffffff, { layer: CLOTH, slot: 1 })
    if (!stripes) s.box(-0.1, (y0 + y1) / 2, z + side * 0.014, 1.24, (y1 - y0) * 0.78, 0.012, 0xa08a66, { layer: CLOTH })
    weave(y0, y1, z, side)
  }
  return s
}
const parts = {
  garage: (s) => {
    const o = { layer: RIBS, slot: 1 }
    s.box(0, 1.05, -0.02, 3.0, 2.5, 5.6, 0xffffff, { ...o, skip: 'tfu' })
    // Front: a frame, and one sheet that is the whole door.
    s.quad([-1.5, 2.3, 2.78], [1.5, 2.3, 2.78], [1.5, -0.2, 2.78], [-1.5, -0.2, 2.78], { slot: 1, rgb: 0xd0d0d0, layer: PLASTER })
    s.quad([-1.27, 2.08, 2.815], [1.27, 2.08, 2.815], [1.27, 0.02, 2.815], [-1.27, 0.02, 2.815], { slot: 2, layer: DOOR })
    // A low roof that sticks out a little.
    for (const k of [-1, 1])
      s.quad([k < 0 ? -1.62 : 0, k < 0 ? 2.24 : 2.5, -2.95], [k < 0 ? 0 : 1.62, k < 0 ? 2.5 : 2.24, -2.95], [k < 0 ? 0 : 1.62, k < 0 ? 2.5 : 2.24, 3.0], [k < 0 ? -1.62 : 0, k < 0 ? 2.24 : 2.5, 3.0], { layer: RIBS, rgb: 0x9a8f86, uv: [0, 0, 0.8, 2.6] })
    s.face([[-1.55, 2.24, 2.96], [1.55, 2.24, 2.96], [0, 2.49, 2.96]], null, { rgb: 0x7a7069 })
    s.face([[1.55, 2.24, -2.85], [-1.55, 2.24, -2.85], [0, 2.49, -2.85]], null, { rgb: 0x7a7069 })
    return s
  },
  // Blocks under the lower side of a garage on a slope, one metre high.
  plinth: (s) => s.box(0, -0.65, -0.03, 2.94, 1, 5.5, 0xb4aea4, { layer: BLOCKS, skip: 'tu' }),
  table: (s) => {
    s.box(0, 0.74, 0, 1.7, 0.05, 0.72, WOOD, { layer: PLANKS })
    for (const k of [-0.62, 0.62]) {
      s.box(k, 0.36, 0, 0.06, 0.72, 0.5, IRON, { skip: 'tu' })
      s.box(k, 0.37, 0, 0.05, 0.08, 1.8, IRON, { skip: 'tufb' })
      for (const q of [-0.8, 0.8]) s.quad([k, 0.36, q + 0.04], [k, 0.36, q - 0.04], [k, -0.05, q * 1.1 - 0.04], [k, -0.05, q * 1.1 + 0.04], { rgb: IRON })
    }
    for (const q of [-0.8, 0.8]) s.box(0, 0.43, q, 1.86, 0.045, 0.3, 0xffffff, { layer: PLANKS, slot: 1 })
    return s
  },
  // An open backgammon board, the stones left from the last game, two tea glasses.
  nardi: (s) => {
    s.box(0, 0.785, 0, 0.62, 0.035, 0.5, 0x5a3218, { cls: TINY })
    for (const k of [-1, 1]) {
      s.box(k * 0.152, 0.806, 0, 0.27, 0.008, 0.44, 0xc79a5e, { cls: TINY })
      for (let q = 0; q < 6; q++)
        for (const e of [-1, 1])
          s.face([[k * 0.152 - 0.12 + q * 0.043, 0.812, e * 0.21], [k * 0.152 - 0.085 + q * 0.043, 0.812, e * 0.21], [k * 0.152 - 0.102 + q * 0.043, 0.812, e * 0.05]], null, { rgb: q % 2 ? 0x2c1a10 : 0xe9dcc0, cls: TINY })
      for (const [x, z, t] of [[-0.09, 0.17, 0], [-0.09, 0.13, 0], [0.05, -0.17, 1], [0.05, -0.13, 1], [0.1, 0.16, 1]])
        s.box(k * 0.152 + x * k, 0.82, z, 0.034, 0.014, 0.034, t ? 0x1f1712 : 0xf1ead8, { cls: TINY })
    }
    for (const x of [-0.52, 0.5]) s.bar([x, 0.765, 0.12], [x, 0.85, 0.12], 0.03, 0x8c3b14, { cls: TINY, sides: 6, cap: true, end: 0.036 })
    return s
  },
  bench: (s) => {
    for (const z of [-0.09, 0.15]) s.box(0, 0.44, z, 1.9, 0.045, 0.21, 0xffffff, { layer: PLANKS, slot: 1, skip: 'u' })
    for (const y of [0.66, 0.84]) s.box(0, y, -0.25, 1.9, 0.12, 0.035, 0xffffff, { layer: PLANKS, slot: 1, tilt: -0.16, skip: 'urlt' })
    for (const x of [-0.72, 0.72]) {
      s.box(x, 0.2, 0, 0.06, 0.44, 0.4, IRON, { skip: 'tu' })
      s.box(x, 0.66, -0.27, 0.05, 0.5, 0.04, IRON, { skip: 'tuf', tilt: -0.16 })
    }
    return s
  },
  pavilion: (s) => {
    for (const x of [-1.9, 1.9]) for (const z of [-1.5, 1.5]) s.box(x, 1.1, z, 0.1, 2.6, 0.1, 0xffffff, { slot: 2, skip: 'tu' })
    for (const z of [-1.5, 1.5]) s.box(0, 2.34, z, 3.9, 0.1, 0.08, 0xffffff, { slot: 2 })
    for (const x of [-1.9, 1.9]) s.box(x, 2.34, 0, 0.08, 0.1, 3.0, 0xffffff, { slot: 2 })
    // A hipped roof of painted sheet.
    const e = [[-2.3, 2.36, -1.9], [2.3, 2.36, -1.9], [2.3, 2.36, 1.9], [-2.3, 2.36, 1.9]],
      p = [-0.7, 3.1, 0],
      q = [0.7, 3.1, 0]
    const o = { slot: 1, layer: RIBS }
    s.face([e[3], e[2], q, p], [[0, 1], [2.3, 1], [1.5, 0], [0.8, 0]], o)
    s.face([e[1], e[0], p, q], [[0, 1], [2.3, 1], [1.5, 0], [0.8, 0]], o)
    s.face([e[2], e[1], q], [[0, 1], [1.9, 1], [0.95, 0]], o)
    s.face([e[0], e[3], p], [[0, 1], [1.9, 1], [0.95, 0]], o)
    // Rails on three sides.
    for (const y of [0.5, 0.86]) {
      s.box(0, y, -1.5, 3.7, 0.05, 0.05, 0xffffff, { slot: 2 })
      for (const x of [-1.9, 1.9]) s.box(x, y, -0.4, 0.05, 0.05, 2.1, 0xffffff, { slot: 2 })
    }
    s.box(0, 0.74, 0, 1.9, 0.05, 0.78, WOOD, { layer: PLANKS })
    for (const x of [-0.7, 0.7]) s.box(x, 0.36, 0, 0.08, 0.74, 0.6, IRON, { skip: 'tu' })
    for (const z of [-1.15, 1.15]) {
      s.box(0, 0.44, z, 2.2, 0.05, 0.32, WOOD, { layer: PLANKS })
      for (const x of [-0.8, 0.8]) s.box(x, 0.2, z, 0.06, 0.44, 0.26, IRON, { skip: 'tu' })
    }
    return s
  },
  playground: (s) => {
    const red = 0xc8372d, blue = 0x2d62a8, yellow = 0xe2b02c, green = 0x3f8a4a
    // The slide with its ladder and a small roof.
    for (const x of [-3.6, -2.8]) for (const z of [-1.7, -0.8]) s.box(x, 1.15, z, 0.07, 2.5, 0.07, z < -1 ? red : blue, { skip: 'tu' })
    s.box(-3.2, 1.18, -1.25, 0.86, 0.05, 0.96, yellow)
    s.quad([-3.85, 2.42, -1.25], [-3.85, 2.42, -1.25], [-2.55, 2.42, -1.25], [-2.55, 2.42, -1.25], { rgb: green })
    s.face([[-3.8, 2.3, -2.0], [-2.6, 2.3, -2.0], [-3.2, 2.85, -1.25]], null, { rgb: green })
    s.face([[-2.6, 2.3, -2.0], [-2.6, 2.3, -0.5], [-3.2, 2.85, -1.25]], null, { rgb: green })
    s.face([[-2.6, 2.3, -0.5], [-3.8, 2.3, -0.5], [-3.2, 2.85, -1.25]], null, { rgb: green })
    s.face([[-3.8, 2.3, -0.5], [-3.8, 2.3, -2.0], [-3.2, 2.85, -1.25]], null, { rgb: green })
    for (const [a, b] of [[[1.18, -0.78], [0.36, 1.0]], [[0.36, 1.0], [0.18, 1.7]], [[0.18, 1.7], [0.16, 2.25]]]) {
      s.face([[-3.5, a[0], a[1]], [-2.9, a[0], a[1]], [-2.9, b[0], b[1]], [-3.5, b[0], b[1]]], null, { rgb: 0xc9ccce, mode: LACQUER })
      for (const x of [-3.53, -2.87]) s.face([[x, a[0] + 0.16, a[1]], [x, a[0] - 0.05, a[1]], [x, b[0] - 0.05, b[1]], [x, b[0] + 0.16, b[1]]], null, { rgb: red })
    }
    for (let k = 0; k < 4; k++) s.box(-3.2, 0.25 + k * 0.27, -1.78, 0.74, 0.045, 0.05, yellow)
    // A double swing, one seat still moving in the mind.
    for (const x of [0.6, 4.0]) for (const q of [-1, 1]) s.bar([x, -0.1, q * 0.85], [x, 2.25, 0], 0.045, q < 0 ? red : yellow)
    s.bar([0.5, 2.25, 0], [4.1, 2.25, 0], 0.045, blue)
    for (const [x, t] of [[1.55, 0.16], [3.05, -0.08]]) {
      for (const k of [-0.2, 0.2]) s.bar([x + k, 2.25, 0], [x + k, 0.5, Math.sin(t) * 1.75], 0.012, 0x77797a, { sides: 3 })
      s.box(x, 0.48, Math.sin(t) * 1.75, 0.48, 0.045, 0.2, t > 0 ? red : green)
    }
    // The sand box with a painted border, and a see-saw.
    for (const [x, z, w, d] of [[1.9, 1.95, 2.6, 0.14], [1.9, 3.35, 2.6, 0.14], [0.67, 2.65, 0.14, 1.3], [3.13, 2.65, 0.14, 1.3]]) s.box(x, 0.12, z, w, 0.26, d, z < 2 || w < 1 ? yellow : blue, { layer: PLANKS })
    s.quad([0.7, 0.14, 2.0], [3.1, 0.14, 2.0], [3.1, 0.14, 3.3], [0.7, 0.14, 3.3], { rgb: 0xcbb48a, layer: SOIL })
    s.box(-1.0, 0.5, 2.5, 2.7, 0.06, 0.2, red, { roll: 0.16, layer: PLANKS })
    s.box(-1.0, 0.22, 2.5, 0.12, 0.5, 0.26, blue)
    return s
  },
  line: (s) => {
    for (const x of [-1, 1]) {
      s.box(x, 1.05, 0, 0.035, 2.3, 0.07, IRON, { skip: 'tu' })
      s.box(x, 2.16, 0, 0.03, 0.05, 1.1, IRON)
    }
    return s
  },
  beater: (s) => {
    for (const x of [-1.1, 1.1]) s.box(x, 0.9, 0, 0.07, 2.0, 0.07, IRON, { skip: 'tu' })
    for (const y of [1.86, 1.2]) s.box(0, y, 0, 2.2, 0.06, 0.06, IRON)
    return s
  },
  // Somebody's carpet over the bar: with diamonds, in stripes like a kilim, or with one field.
  rug: (s) => carpet(s, (y0, y1, z, side) => {
    s.box(-0.1, (y0 + y1) / 2, z + side * 0.028, 1.08, (y1 - y0) * 0.64, 0.012, 0xffffff, { layer: CLOTH, slot: 2 })
    for (const [x, w] of [[-0.46, 0.12], [-0.1, 0.27], [0.26, 0.12]]) s.box(x, (y0 + y1) / 2, z + side * 0.042, w, w, 0.012, 0x8f5a45, { layer: CLOTH, roll: 0.785, cls: TINY })
  }),
  kilim: (s) => carpet(s, (y0, y1, z, side) => {
    // It lies over the bar with its long side, so the bands run level.
    for (const [k, f] of [0.1, 0.28, 0.46, 0.68, 0.88].entries()) s.box(-0.1, y0 + (y1 - y0) * f, z + side * 0.022, 1.19, k % 2 ? 0.045 : 0.12, 0.012, k % 2 ? 0xa08a66 : 0xffffff, { layer: CLOTH, slot: k % 2 ? 0 : 2 })
  }, true),
  runner: (s) => carpet(s, (y0, y1, z, side) => {
    s.box(-0.1, (y0 + y1) / 2, z + side * 0.028, 0.86, (y1 - y0) * 0.5, 0.012, 0xffffff, { layer: CLOTH, slot: 2 })
  }),
  bins: (s) => {
    for (const [x, z, w, d] of [[0, -0.86, 4.0, 0.14], [-1.94, 0, 0.14, 1.7], [1.94, 0, 0.14, 1.7]]) s.box(x, 0.5, z, w, 1.35, d, 0xffffff, { layer: BLOCKS, slot: 2 })
    for (const [k, x] of [-1.18, 0, 1.18].entries()) {
      s.box(x, 0.68, -0.02 + k * 0.05, 1.04, 1.0, 0.9, 0xffffff, { slot: 1, layer: RIBS, scale: 0.25, turn: (k - 1) * 0.05 })
      s.box(x, 1.22, -0.05 + k * 0.05, 1.12, 0.08, 0.98, 0x33383a, { tilt: k === 1 ? 0.12 : 0, turn: (k - 1) * 0.05 })
      for (const q of [-0.4, 0.4]) s.box(x + q, 0.09, 0.34, 0.07, 0.18, 0.14, 0x18191a, { cls: TINY })
    }
    return s
  },
  flowers: (s) => {
    for (const [x, z, w, d] of [[0, -0.55, 2.0, 0.1], [0, 0.55, 2.0, 0.1], [-0.95, 0, 0.1, 1.1], [0.95, 0, 0.1, 1.1]]) s.box(x, 0.1, z, w, 0.24, d, 0xffffff, { layer: PLASTER, slot: 2 })
    s.quad([-0.92, 0.16, -0.52], [0.92, 0.16, -0.52], [0.92, 0.16, 0.52], [-0.92, 0.16, 0.52], { rgb: 0x5b4632, layer: SOIL })
    for (const [x, z, t, h] of [[-0.6, 0.1, 0.4, 0.62], [-0.1, -0.15, 1.9, 0.8], [0.45, 0.12, 2.7, 0.66], [0.15, 0.2, 1.1, 0.5]]) bush(s, x, 0.12, z, 0.44, h, t)
    for (const [x, y, z] of [[-0.6, 0.62, 0.2], [-0.42, 0.5, 0.3], [0.05, 0.8, 0], [0.5, 0.64, 0.25], [0.62, 0.5, 0], [0.2, 0.56, 0.34]]) s.box(x, y, z, 0.09, 0.08, 0.09, 0xffffff, { slot: 1, cls: TINY, turn: x * 9 })
    return s
  },
  vine: (s) => {
    for (const x of [-1.85, 1.85]) for (const z of [-1.3, 1.3]) s.box(x, 1.05, z, 0.06, 2.4, 0.06, 0xffffff, { slot: 1, skip: 'tu' })
    for (const z of [-1.3, 0, 1.3]) s.box(0, 2.22, z, 3.8, 0.05, 0.05, 0xffffff, { slot: 1 })
    for (const x of [-1.85, 0, 1.85]) s.box(x, 2.24, 0, 0.05, 0.05, 2.7, 0xffffff, { slot: 1 })
    // The stem climbs one corner, the leaves lie on top and hang over the edge.
    s.bar([-1.72, 0, -1.2], [-1.6, 1.3, -1.12], 0.045, 0x5a4634)
    s.bar([-1.6, 1.3, -1.12], [-1.2, 2.25, -0.6], 0.035, 0x5a4634)
    const o = { layer: LEAVES, mode: CUT }
    const h = (x, z) => 2.34 + 0.13 * Math.sin(x * 2.3 + z) + 0.1 * Math.cos(z * 3.1 - x)
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++)
        for (const lift of [0, 0.16]) {
          const x0 = -2.1 + i * 1.4, x1 = x0 + 1.4, z0 = -1.55 + j * 1.55, z1 = z0 + 1.55
          s.face([[x0, h(x0, z0) + lift, z0], [x0, h(x0, z1) + lift, z1], [x1, h(x1, z1) + lift, z1], [x1, h(x1, z0) + lift, z0]], [[i * 1.2 + lift * 3, j * 1.4], [i * 1.2 + lift * 3, j * 1.4 + 1.4], [i * 1.2 + 1.2 + lift * 3, j * 1.4 + 1.4], [i * 1.2 + 1.2 + lift * 3, j * 1.4]], { ...o, rgb: lift ? 0xf4ffe0 : 0xc4cfae })
        }
    for (const [z, d, a] of [[1.52, 0.75, 0], [-1.52, 0.5, 0.4]])
      for (let i = 0; i < 3; i++) {
        const x0 = -2.05 + i * 1.38, x1 = x0 + 1.38
        s.face([[x0, h(x0, z) + 0.12, z], [x0, 2.32 - d + 0.12 * i, z * 1.05], [x1, 2.32 - d - 0.1 * i + a * 0.2, z * 1.05], [x1, h(x1, z) + 0.12, z]], [[i + a, 0], [i + a, d], [i + 1 + a, d], [i + 1 + a, 0]], { ...o, rgb: 0xdfe9c6 })
      }
    return s
  },
  bed: (s) => {
    s.box(0, 0.0, 0, 2, 0.2, 2, 0x6e6053, { layer: SOIL })
    for (let k = 0; k < 4; k++) {
      const z = -0.78 + k * 0.52
      s.box(0, 0.12, z, 1.9, 0.12, 0.26, 0x5f5247, { layer: SOIL, cls: NEAR })
      const o = { layer: LEAVES, mode: CUT, cls: THIN, rgb: [0xd9f0b8, 0xb9d494, 0xeef7c8, 0xc8dba0][k] }
      const high = [0.34, 0.62, 0.26, 0.5][k]
      for (const t of [-0.13, 0.13]) s.face([[-0.95, 0.12 + high, z + t], [-0.95, 0.12, z - t * 0.4], [0.95, 0.12, z - t * 0.4], [0.95, 0.12 + high, z + t]], [[k * 0.3, 0], [k * 0.3, high * 2.1], [k * 0.3 + 8, high * 2.1], [k * 0.3 + 8, 0]], o) // the bed is stretched to 5 m, a leaf is as long as a hand
    }
    return s
  },
  shed: (s) => {
    const o = { layer: PLANKS, slot: 1 }
    s.box(0, 0.83, 0, 2.2, 2.54, 1.9, 0xffffff, { ...o, skip: 'tu' })
    s.quad([-0.42, 1.78, 0.965], [0.42, 1.78, 0.965], [0.42, 0.02, 0.965], [-0.42, 0.02, 0.965], { slot: 2, layer: PLANKS, uv: [0, 0, 0.42, 0.9] })
    s.box(0, 2.2, 0, 2.6, 0.05, 2.4, 0x8d8178, { layer: RIBS, tilt: 0.12 })
    s.box(0.32, 0.95, 0.985, 0.05, 0.12, 0.04, 0x2a2826, { cls: TINY })
    return s
  },
  wood: (s) => {
    s.box(0, 0.56, 0, 2.15, 1.12, 0.52, 0xffffff, { layer: LOGS, scale: 1 })
    s.box(0, 1.2, 0, 2.4, 0.04, 0.8, 0x8b8078, { layer: RIBS, tilt: 0.08 })
    for (const x of [-1.12, 1.12]) s.box(x, 0.6, 0, 0.07, 1.25, 0.07, WOOD, { skip: 'tu' })
    return s
  },
  tank: (s) => {
    for (const x of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) s.box(x, 0.8, z, 0.06, 1.9, 0.06, RUST, { skip: 'tu' })
    s.box(0, 1.76, 0, 1.2, 0.06, 1.2, RUST)
    s.bar([0, 1.79, 0], [0, 2.75, 0], 0.52, 0xffffff, { sides: 10, cap: true, slot: 1, layer: RIBS, end: 0.5 })
    s.bar([0.45, 1.85, 0.3], [0.55, 0.0, 0.55], 0.025, 0x7d8082, { sides: 4, cls: NEAR })
    return s
  },
  sand: (s) => {
    const N = 11, R = (q, k) => k * (1 + 0.17 * Math.sin(q * 2.2 + 1) + 0.09 * Math.cos(q * 5.1))
    const levels = [[1, -0.08], [0.72, 0.26], [0.4, 0.62], [0.12, 0.8]]
    const p = (q, l) => {
      const t = ((q % N) / N) * 2 * Math.PI, r = R(q % N, levels[l][0])
      return [Math.cos(t) * r, levels[l][1], Math.sin(t) * r]
    }
    for (let q = 0; q < N; q++) {
      for (let l = 0; l < 3; l++) s.face([p(q, l), p(q, l + 1), p(q + 1, l + 1), p(q + 1, l)], null, { slot: 1, layer: SOIL, smooth: 0.2 })
      s.face([p(q, 3), [0.02, 0.83, 0], p(q + 1, 3)], null, { slot: 1, layer: SOIL, smooth: 0.2 })
    }
    return s
  },
  // Building blocks left on a pallet, a few beside it.
  blocks: (s) => {
    s.box(0, 0.07, 0, 1.3, 0.12, 1.0, WOOD, { layer: PLANKS })
    s.box(-0.06, 0.45, 0, 1.12, 0.62, 0.92, 0xffffff, { layer: BLOCKS })
    s.box(0.1, 0.86, 0.02, 0.8, 0.2, 0.9, 0xf2f0ec, { layer: BLOCKS })
    s.box(0.72, 0.1, 0.62, 0.4, 0.2, 0.2, 0xa9a59d, { turn: 0.5, cls: NEAR })
    s.box(0.9, 0.1, 0.28, 0.4, 0.2, 0.2, 0xb4b0a7, { turn: 1.2, cls: NEAR })
    return s
  },
  // Concrete rings for a well, waiting for years.
  rings: (s) => {
    for (const [x, y, z, r, h] of [[-0.75, 0, -0.35, 0.72, 0.75], [-0.7, 0.75, -0.32, 0.72, 0.75], [0.85, 0, 0.45, 0.72, 0.75]]) {
      const o = { layer: PLASTER, sides: 14, smooth: 0.3 }
      s.bar([x, y - 0.1, z], [x, y + h, z], r, 0xc4c0b7, o)
      s.bar([x, y, z], [x, y + h, z], r - 0.09, 0x6c6962, o)
      for (let q = 0; q < 14; q++) {
        const a = (q / 14) * 6.2832, b = ((q + 1) / 14) * 6.2832, c = r - 0.09
        s.face([[x + Math.cos(a) * r, y + h, z + Math.sin(a) * r], [x + Math.cos(a) * c, y + h, z + Math.sin(a) * c], [x + Math.cos(b) * c, y + h, z + Math.sin(b) * c], [x + Math.cos(b) * r, y + h, z + Math.sin(b) * r]], null, { rgb: 0xd2cec5, layer: PLASTER })
      }
    }
    return s
  },
  // The mangal, ready for khorovats.
  grill: (s) => {
    s.box(0, 0.72, 0, 0.86, 0.18, 0.32, 0x2b2927)
    for (const x of [-0.38, 0.38]) for (const z of [-0.12, 0.12]) s.box(x, 0.32, z, 0.03, 0.66, 0.03, 0x2b2927, { skip: 'tu' })
    for (let k = 0; k < 5; k++) s.box(-0.3 + k * 0.15, 0.825, 0.02, 0.012, 0.012, 0.52, 0xa9adaf, { cls: TINY })
    return s
  },
  post: (s) => s.box(0, 0.95, 0, 0.2, 2.35, 0.2, 0xffffff, { slot: 1, layer: PLASTER }),
}
function bush(s, x, y, z, r, h, t) {
  for (let k = 0; k < 2; k++) {
    const c = Math.cos(t + k * 1.6) * r, n = Math.sin(t + k * 1.6) * r
    s.face([[x - c, y + h, z - n], [x - c, y, z - n], [x + c, y, z + n], [x + c, y + h, z + n]], [[0, 0.1 * k], [0, h + 0.1 * k], [2 * r, h + 0.1 * k], [2 * r, 0.1 * k]], { layer: LEAVES, mode: CUT, cls: THIN, rgb: 0xdcebc0 })
  }
}
export const thing = (name) => shape(name, parts[name])
export const things = Object.keys(parts)

const faded = [0x7c8b8e, 0x8a7f6d, 0x6f8073, 0x8d6f5d, 0x9b9a92, 0x5f7486, 0x7d5a4c, 0x8f8a6c, 0x66706c, 0xa28e78]
const gates = [0x4f6b5b, 0x3f5e78, 0x6f4a3c, 0x7f8c92, 0x8a9aa0, 0x55534f, 0x39544a, 0x9aa7ab, 0x5b2f2a]
const benchTones = [0x9a6b3f, 0x3f7350, 0x3c6594, 0xa8442f, 0xb08d57, 0x7c5b41]
const roofs = [0x7e3b2c, 0x3f6650, 0x42607c, 0x8b8f90, 0x6a4a35]
const laundry = [0xe9e6de, 0x3a4048, 0x6c3a3d, 0x466a96, 0x66804f, 0x8b8f96, 0xcfc6b6, 0x23272d, 0xa06b58, 0x4c404f, 0xdadfe6, 0xc0b26a, 0x7f9db8, 0x4a5058, 0xf0eee8]
const of = (list, k) => list[Math.abs(k) % list.length]

// The list of triangles of a tile. It starts with what one sees from afar. Behind that
// is room for two lists that dress() fills when the camera has moved: what to draw
// close by, thing by thing, and what throws a shadow.
export function order(heap) {
  const [far, near, thin, tiny, cars] = heap.index
  const start = cars.n + far.n,
    most = far.n + near.n + thin.n + tiny.n + cars.n,
    size = start + most + cars.n + far.n + near.n
  const Index = heap.n > 65535 ? Uint32Array : Uint16Array
  const list = new Index(size)
  list.set(cars.list.subarray(0, cars.n))
  list.set(far.list.subarray(0, far.n), cars.n)
  // Camera updates need only these item ranges and their finished indices.
  // Capturing the whole heap here would keep every staging array alive.
  const items = heap.items
  const lists = heap.index.map((l) => new Index(l.list.subarray(0, l.n)))
  const out = { list, far: start, close: [start, 0], shadow: [start + most, 0] }
  // Cars are stamped first, in plan order. Hide a vacant bay in the far
  // mesh too. Keep the original indices so the car can return without a rebuild.
  out.setVacant = (k, vacant) => {
    const q = items[k], a = q.from[CAR], b = q.to[CAR]
    q.vacant = vacant
    if (vacant) list.fill(0, a, b)
    else list.set(lists[CAR].subarray(a, b), a)
    out.farDirty = true
  }
  let end = 0
  const add = (item, cls) => {
    const a = item.from[cls],
      b = item.to[cls]
    if (a === b) return
    list.set(lists[cls].subarray(a, b), end)
    end += b - a
  }
  // small: how far small things are drawn, shade: how far things throw a shadow, real: how
  // far the fleet draws the cars.
  out.dress = (x, z, small, shade, real = 0) => {
    end = start
    const away = items.map((q) => Math.hypot(q.x - x, q.z - z))
    items.forEach((q, k) => {
      const d = away[k]
      add(q, FAR)
      if (d >= real && !q.vacant) add(q, CAR)
      if (d < small) {
        add(q, NEAR)
        add(q, THIN)
        if (d < small * 0.42) add(q, TINY)
      }
    })
    out.close[1] = end - start
    end = out.shadow[0]
    items.forEach((q, k) => {
      if (away[k] > shade) return
      if (away[k] >= real && !q.vacant) add(q, CAR)
      add(q, FAR)
      add(q, NEAR)
    })
    out.shadow[1] = end - out.shadow[0]
  }
  return out
}

// How a parked car lies on the ground: the height of its middle and how it leans.
export function groundOf(c) {
  const l = 1.3, w = 0.75, sin = Math.sin(c.yaw), cos = Math.cos(c.yaw)
  const nose = elevation(c.x + sin * l, c.z + cos * l), tail = elevation(c.x - sin * l, c.z - cos * l)
  const right = elevation(c.x + cos * w, c.z - sin * w), left = elevation(c.x - cos * w, c.z + sin * w)
  return { y: (nose + tail + right + left) / 4, pitch: Math.atan2(tail - nose, 2 * l), roll: Math.atan2(right - left, 2 * w) }
}

// Puts the whole plan of a tile into one mesh.
export function build(plan, heap) {
  for (const c of plan.cars) {
    heap.item(c.x, c.z)
    const { y, pitch, roll } = groundOf(c)
    heap.stamp(carShape(c.type), c.x, y + 0.012, c.z, c.yaw, { a: c.tone, pitch, roll, cls: CAR })
  }
  for (const t of plan.things) {
    heap.item(t.x, t.z)
    put(heap, t)
    // Where its corners are, for a car that knocks it over.
    t.corners = [heap.items.at(-1).corner, heap.n]
  }
  for (const f of plan.fences) {
    heap.item(f.ax ?? f.x, f.az ?? f.z)
    fence(heap, f)
  }
  for (const p of plan.pipes) {
    const [x, z] = p.at[p.at.length >> 1]
    heap.item(x, z)
    pipe(heap, p)
  }
  heap.close()
  return heap
}
function lean(t, hx = t.hw, hz = t.hd) {
  const s = Math.sin(t.yaw), c = Math.cos(t.yaw)
  const nose = elevation(t.x + s * hz, t.z + c * hz), tail = elevation(t.x - s * hz, t.z - c * hz)
  const right = elevation(t.x + c * hx, t.z - s * hx), left = elevation(t.x - c * hx, t.z + s * hx)
  return { y: (nose + tail + right + left) / 4, pitch: Math.atan2(tail - nose, 2 * hz), roll: Math.atan2(right - left, 2 * hx) }
}
// The top of the plinth stays hidden in the wall above it.
const y0 = (t) => t.high - 0.13 + 0.15 * (t.high - t.low + 0.1)
function put(heap, t) {
  const { kind, x, z, yaw, look } = t
  const at = (name, y, o = {}) => heap.stamp(thing(name), x, y, z, yaw, o)
  const slope = () => lean(t)
  switch (kind) {
    case 'garage':
      if (t.high - t.low > 0.2) heap.stamp(thing('plinth'), x, y0(t), z, yaw, { sy: t.high - t.low + 0.1 })
      return at('garage', t.high, { a: of(faded, look), b: of(look % 3 ? faded : gates, look >> 3) })
    case 'table': {
      const { y, pitch, roll } = slope()
      at('table', y, { a: of(benchTones, look), pitch, roll, cls: NEAR })
      if (look % 3 !== 1) at('nardi', y, { pitch, roll, cls: TINY })
      return
    }
    case 'bench': {
      const { y, pitch, roll } = slope()
      return at('bench', y, { a: of(benchTones, look), pitch, roll, cls: NEAR })
    }
    case 'pavilion':
      return at('pavilion', t.low + (t.high - t.low) * 0.6, { a: of(roofs, look), b: of([0x3f5c4a, 0x5d4a3a, 0x47494a, 0x35506b], look >> 2) })
    case 'playground': {
      const { y, pitch, roll } = slope()
      return at('playground', y, { pitch, roll })
    }
    case 'cage':
      return cage(heap, t)
    case 'line':
      return washing(heap, t)
    case 'beater':
      at('beater', slope().y, { cls: NEAR })
      if (look % 5 < 2) {
        const [a, b] = of([[0x6b3733, 0x3a3d4a], [0x5c4034, 0x9a8566], [0x4a3a3c, 0x7a4238], [0x7d6247, 0x4f332c], [0x59332f, 0xa08a66]], look >> 1)
        at(['rug', 'kilim', 'runner', 'kilim'][look % 4], slope().y, { cls: THIN, a, b })
      }
      return
    case 'bins':
      return at('bins', t.low + 0.02, { a: of([0x3d6b45, 0x35603f, 0x4a5c66, 0x2f5a78], look), b: of([0xffffff, 0xe0d5c6, 0xc9c5bd], look >> 2) })
    case 'flowers': {
      const { y, pitch, roll } = slope()
      return at('flowers', y, { a: of([0xd9453a, 0xe9a8c0, 0xf0ead8, 0xe6b530, 0xb23a6a], look), b: of([0xf4f1ea, 0xb9b2a6, 0xd8d2c6], look >> 3), pitch, roll, sx: t.hw / 1.0, cls: NEAR })
    }
    case 'vine': {
      const { y } = slope()
      return at('vine', y, { a: of([0x5f6463, 0x6d4a35, 0x4f6b5b, 0x6f8b94], look) })
    }
    case 'bed': {
      const { y, pitch, roll } = slope()
      return at('bed', y, { pitch, roll, sx: t.hw, sz: t.hd, cls: NEAR })
    }
    case 'shed':
      return at('shed', t.high, { a: of([0xa98d6d, 0x8a8178, 0x6d7f79, 0x9c7a5a, 0xb3a893], look), b: of(gates, look >> 3) })
    case 'wood': {
      const { y, roll } = slope()
      return at('wood', y - 0.03, { roll, cls: NEAR })
    }
    case 'tank':
      return at('tank', t.low + 0.03, { a: of([0xb9bdbd, 0x8b9da3, 0x3d5e86, 0xc9c4b6], look) })
    case 'sand': {
      const { y, pitch, roll } = slope()
      return at('sand', y, { a: of([0xc9b182, 0x9b958b, 0xb39a76], look), pitch, roll, sx: t.hw, sz: t.hd })
    }
    default: {
      const { y, pitch, roll } = slope()
      return at(kind, y, { pitch, roll, cls: kind === 'rings' ? FAR : NEAR })
    }
  }
}
// A line with the week's washing. Shirts by their sleeves, trousers by the legs.
function washing(heap, t) {
  const { x, z, yaw, hw } = t, c = Math.cos(yaw), s = Math.sin(yaw)
  const at = (u, v) => [x + u * c + v * s, z - u * s + v * c]
  const [lx, lz] = at(-hw, 0), [rx, rz] = at(hw, 0)
  const l = elevation(lx, lz), r = elevation(rx, rz)
  // The posts stand on their own ground, the lines run between their tops.
  for (const [px, pz, y] of [[lx, lz, l], [rx, rz, r]]) {
    box(heap, px, y + 1.0, pz, 0.07, 2.4, 0.07, yaw, IRON, NEAR)
    box(heap, px, y + 2.17, pz, 0.05, 0.05, 1.1, yaw, IRON, NEAR)
  }
  const roll = dice(t.look, 41)
  for (const v of [-0.45, 0.45]) {
    const line = (u) => l + ((r - l) * (u + hw)) / (2 * hw) + 2.17 - 0.12 * (1 - (u / hw) ** 2)
    const n = 2
    for (let k = 0; k < n; k++) {
      const u0 = -hw + (2 * hw * k) / n, u1 = -hw + (2 * hw * (k + 1)) / n
      const [ax, az] = at(u0, v), [bx, bz] = at(u1, v)
      heap.quad([[ax, line(u0) + 0.008, az], [ax, line(u0) - 0.008, az], [bx, line(u1) - 0.008, bz], [bx, line(u1) + 0.008, bz]], [[0, 0], [0, 0.01], [0.1, 0.01], [0.1, 0]], 0xb9b9b2, PLAIN, 0, THIN)
    }
    if (roll() < 0.18) continue
    for (let u = -hw + 0.25 + roll() * 0.5; u < hw - 0.75; ) {
      const pick = roll(), tone = laundry[Math.floor(roll() * laundry.length)]
      const hang = (u0, w, y0, h, colour = tone) => {
        const [ax, az] = at(u + u0, v), [bx, bz] = at(u + u0 + w, v)
        const top = line(u + u0 + w / 2) - y0
        heap.quad([[bx, top, bz], [ax, top, az], [ax, top - h, az], [bx, top - h, bz]], [[u0 + w, 0], [u0, 0], [u0, 1], [u0 + w, 1]], colour, CLOTH, WIND, THIN, Math.min(255, h * 150))
      }
      let w
      if (pick < 0.34) {
        // Towels and sheets.
        w = pick < 0.1 ? 1.25 : 0.62
        const h = pick < 0.1 ? 1.15 : 0.95
        hang(0, w, 0, h)
        if (pick > 0.2) hang(0.001, w - 0.002, h * 0.8, 0.05, 0xd9d6cd)
      } else if (pick < 0.7) {
        w = 0.78
        hang(0.17, 0.44, 0, 0.62)
        hang(0, 0.17, 0.02, 0.26)
        hang(0.61, 0.17, 0.02, 0.26)
      } else if (pick < 0.9) {
        w = 0.44
        hang(0, 0.44, 0, 0.2)
        hang(0, 0.205, 0.2, 0.72)
        hang(0.235, 0.205, 0.2, 0.72)
      } else {
        w = 0.36
        hang(0, 0.12, 0, 0.28)
        hang(0.2, 0.12, 0, 0.28)
      }
      u += w + 0.07 + roll() * 0.22
    }
  }
}
function box(heap, x, y, z, w, h, d, yaw, rgb, cls = 0, layer = PLAIN, pitch = 0) {
  const unitBox = shape('cube' + layer, (s) => s.box(0, 0, 0, 1, 1, 1, 0xffffff, { layer, slot: 1, scale: 1, skip: 'u' }))
  heap.stamp(unitBox, x, y, z, yaw, { a: rgb, sx: w, sy: h, sz: d, cls, pitch })
}
// Football behind wire: a green floor with lines, posts, two goals.
function cage(heap, t) {
  const { x, z, yaw, hw, hd, look } = t, c = Math.cos(yaw), s = Math.sin(yaw)
  const at = (u, v, y) => {
    const X = x + u * c + v * s, Z = z - u * s + v * c
    return [X, elevation(X, Z) + y, Z]
  }
  const floor = of([0x4f7a3f, 0x5c7f45, 0x8a4b38], look), post = of([0x3f6a4d, 0x37598a, 0x6b6f70], look >> 2)
  const nx = 4, nz = 7
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const a = -hw + (2 * hw * i) / nx, b = -hw + (2 * hw * (i + 1)) / nx, d = -hd + (2 * hd * j) / nz, e = -hd + (2 * hd * (j + 1)) / nz
      heap.quad([at(a, d, 0.05), at(a, e, 0.05), at(b, e, 0.05), at(b, d, 0.05)], [[a, d], [a, e], [b, e], [b, d]], floor, SOIL)
    }
  const stripe = (u0, v0, u1, v1) => {
    const n = Math.ceil(Math.max(Math.abs(u1 - u0), Math.abs(v1 - v0)) / 2.4), along = Math.abs(u1 - u0) > Math.abs(v1 - v0)
    for (let k = 0; k < n; k++) {
      const a = u0 + ((u1 - u0) * k) / n, b = u0 + ((u1 - u0) * (k + 1)) / n, d = v0 + ((v1 - v0) * k) / n, e = v0 + ((v1 - v0) * (k + 1)) / n
      const [p, q] = along ? [0, 0.05] : [0.05, 0]
      heap.quad([at(a - p, d - q, 0.08), at(a - p, d + q, 0.08), at(b + p, e + q, 0.08), at(b + p, e - q, 0.08)], [[0, 0], [0, 1], [1, 1], [1, 0]], 0xe9e8e0, PLAIN, 0, NEAR)
    }
  }
  const L = hw - 0.5, M = hd - 0.7
  for (const k of [-1, 1]) {
    stripe(-L, k * M, L, k * M)
    stripe(k * L, -M, k * L, M)
    stripe(-2.4, k * (M - 2.8), 2.4, k * (M - 2.8))
  }
  stripe(-L, 0, L, 0)
  const run = (u0, v0, u1, v1, n) => {
    for (let k = 0; k <= n; k++) {
      const [X, y, Z] = at(u0 + ((u1 - u0) * k) / n, v0 + ((v1 - v0) * k) / n, 0)
      box(heap, X, y + 1.5, Z, 0.07, 3.1, 0.07, yaw, post)
    }
    for (let k = 0; k < n; k++) {
      const f = k / n, g = (k + 1) / n
      const a = at(u0 + (u1 - u0) * f, v0 + (v1 - v0) * f, 0), b = at(u0 + (u1 - u0) * g, v0 + (v1 - v0) * g, 0), w = Math.hypot(b[0] - a[0], b[2] - a[2])
      heap.quad([[a[0], a[1] + 3, a[2]], a, b, [b[0], b[1] + 3, b[2]]], [[0, 0], [0, 3], [w, 3], [w, 0]], 0xffffff, NET, CUT, THIN)
      for (const y of [1.1, 3]) heap.quad([[a[0], a[1] + y + 0.03, a[2]], [a[0], a[1] + y - 0.03, a[2]], [b[0], b[1] + y - 0.03, b[2]], [b[0], b[1] + y + 0.03, b[2]]], [[0, 0], [0, 0.1], [1, 0.1], [1, 0]], post, PLAIN)
    }
  }
  run(-hw, hd, hw, hd, 5)
  run(-hw, -hd, hw, -hd, 5)
  run(hw, -hd, hw, hd, 8)
  run(-hw, -hd, -hw, -1.4, 4)
  run(-hw, 1.4, -hw, hd, 4)
  for (const k of [-1, 1]) {
    for (const u of [-1.5, 1.5]) {
      const [X, y, Z] = at(u, k * M, 0)
      box(heap, X, y + 1.0, Z, 0.09, 2.1, 0.09, yaw, 0xe8e6df)
    }
    const [X, y, Z] = at(0, k * M, 0)
    box(heap, X, y + 2.05, Z, 3.1, 0.09, 0.09, yaw, 0xe8e6df)
  }
}
const wallTones = {
  stone: [0xffffff, 0xf1e2d4, 0xd9d3cc, 0xe8cdb8],
  block: [0xffffff, 0xe6e2da],
  plaster: [0xe8dcc6, 0xd6d0c6, 0xcbb9a2, 0xb9bcb6, 0xe3c9ac],
  sheet: [0x4c6a58, 0x4a6479, 0x7b5342, 0x8d9698, 0x9c8c74, 0x5d6b52, 0x6e6a66, 0x93a7ad],
  mesh: [0x6c7270, 0x4f6b5b],
}
const wallSheets = { stone: RUBBLE, block: BLOCKS, plaster: PLASTER, sheet: RIBS }
function fence(heap, f) {
  if (f.kind === 'post') {
    const y = elevation(f.x, f.z)
    heap.stamp(thing('post'), f.x, y, f.z, f.yaw, { a: 0xcfcac0 })
    // One leaf stands open, folded back against the wall.
    const g = of(gates, f.look), w = 1.15
    const x = f.x + f.ox * (w / 2 + 0.1), z = f.z + f.oz * (w / 2 + 0.1)
    const a = [f.x + f.ox * 0.1, y, f.z + f.oz * 0.1], b = [f.x + f.ox * (w + 0.1), elevation(x, z), f.z + f.oz * (w + 0.1)]
    heap.quad([[a[0], a[1] + 1.95, a[2]], [a[0], a[1] + 0.06, a[2]], [b[0], b[1] + 0.06, b[2]], [b[0], b[1] + 1.95, b[2]]], [[0, 0], [0, 1], [0.5, 1], [0.5, 0]], g, DOOR)
    return
  }
  const { ax, az, bx, bz, ox, oz, look, kind } = f
  const y0 = elevation(ax, az), y1 = elevation(bx, bz), l = Math.hypot(bx - ax, bz - az)
  const dx = (bx - ax) / l, dz = (bz - az) / l
  // The cut at both ends, turned halfway to the next piece where the lane bends.
  const [ex, ez] = f.from ?? [ox, oz], [gx, gz] = f.to ?? [ox, oz]
  // A slab that follows the ground: two faces, a top, and its ends at a gate.
  const slab = (h, t, rgb, layer, o = {}) => {
    const low = o.low ?? -0.25, r = t / 2
    const u0 = (o.shift ?? 0) + ((ax * dx + az * dz) / 2) % 1, u1 = u0 + l / 2
    const A = (s, y) => [ax + ex * r * s, y0 + y, az + ez * r * s], B = (s, y) => [bx + gx * r * s, y1 + y, bz + gz * r * s]
    const v = o.whole ? 1 : (h - low) / 2, uv = o.whole ? [[0, 0], [0, 1], [1, 1], [1, 0]] : [[u0, 1 - v], [u0, 1], [u1, 1], [u1, 1 - v]]
    heap.quad([A(-1, h), A(-1, low), B(-1, low), B(-1, h)], uv, rgb, layer)
    heap.quad([B(1, h), B(1, low), A(1, low), A(1, h)], uv, rgb, layer)
    // The cut faces where a wall ends.
    if (f.ends & 1) heap.quad([A(1, h), A(1, low), A(-1, low), A(-1, h)], [[0, 0], [0, 1], [t / 2, 1], [t / 2, 0]], rgb, layer)
    if (f.ends & 2) heap.quad([B(-1, h), B(-1, low), B(1, low), B(1, h)], [[0, 0], [0, 1], [t / 2, 1], [t / 2, 0]], rgb, layer)
    if (t > 0.05 && !o.open) heap.quad([A(1, h), A(-1, h), B(-1, h), B(1, h)], [[u0, 0], [u0, t / 2], [u1, t / 2], [u1, 0]], rgb, layer)
  }
  const tone = of(wallTones[kind], look)
  const post = (x, z, y, h, w, rgb, layer = PLAIN) => box(heap, x, y + h / 2 - 0.12, z, w, h + 0.24, w, Math.atan2(dx, dz), rgb, 0, layer)
  if (f.gate) {
    slab(2.05, 0.05, of(gates, look >> 1), DOOR, { low: 0.05, whole: true })
    for (const [x, z, y] of [[ax, az, y0], [bx, bz, y1]]) post(x, z, y, 2.25, 0.24, 0xcac5bb, PLASTER)
    return
  }
  if (kind === 'mesh') {
    post(ax, az, y0, 1.7, 0.06, tone)
    slab(0.3, 0.16, 0xd6d1c6, PLASTER)
    heap.quad([[ax, y0 + 1.62, az], [ax, y0 + 0.3, az], [bx, y1 + 0.3, bz], [bx, y1 + 1.62, bz]], [[0, 0], [0, 1.3], [l, 1.3], [l, 0]], 0xffffff, NET, CUT, THIN)
    heap.quad([[ax, y0 + 1.65, az], [ax, y0 + 1.6, az], [bx, y1 + 1.6, bz], [bx, y1 + 1.65, bz]], [[0, 0], [0, 0.1], [1, 0.1], [1, 0]], tone, PLAIN)
  } else if (kind === 'sheet') {
    slab(1.95, 0.04, tone, RIBS)
    if (look % 2) slab(0.32, 0.22, 0xc9c4ba, PLASTER)
  } else {
    const h = 1.75 + (look % 5) * 0.06
    slab(h, 0.24, tone, wallSheets[kind], { open: look % 3 })
    // Coping stones.
    if (look % 3) heap.quad([[ax - ex * 0.19, y0 + h + 0.05, az - ez * 0.19], [bx - gx * 0.19, y1 + h + 0.05, bz - gz * 0.19], [bx + gx * 0.19, y1 + h + 0.05, bz + gz * 0.19], [ax + ex * 0.19, y0 + h + 0.05, az + ez * 0.19]], [[0, 0], [1, 0], [1, 0.2], [0, 0.2]], 0xb9b3a8, PLASTER)
  }
  // Green that grows over the wall from the garden behind it. How far it hangs down
  // follows the place, so that one panel goes on where the last one ended.
  const g = dice(look, Math.round(ax * 3 + az))
  if (f.home && look % 7 < 3 && g() < 0.75) {
    const h = kind === 'mesh' ? 1.6 : 1.9, from = ax * dx + az * dz, n = 4, whole = Math.floor(from * 0.9)
    const rgb = of([0xffffff, 0xe6f0cf, 0xf6f2c4], look >> 3)
    const rows = Array.from({ length: n + 1 }, (_, k) => {
      const t = k / n, s = from + l * t, wave = Math.sin(s * 1.9 + look) + 0.8 * Math.sin(s * 4.3 + look * 2) + 0.5 * Math.sin(s * 0.7)
      const down = 0.4 + 0.12 * wave, up = 0.3 + 0.07 * Math.sin(s * 2.7 + look), y = y0 + (y1 - y0) * t
      const p = (o, v) => [ax + (bx - ax) * t + ox * o, y + v, az + (bz - az) * t + oz * o]
      return { u: s * 0.9 - whole, down, up, top: p(0.12, h + up), tip: p(-0.24, h - down), crest: p(-0.05, h + up), back: p(0.5, h - 0.3) }
    })
    for (let k = 0; k < n; k++) {
      const a = rows[k], b = rows[k + 1]
      heap.quad([a.top, a.tip, b.tip, b.top], [[a.u, 0], [a.u, a.down + a.up], [b.u, b.down + b.up], [b.u, 0]], rgb, LEAVES, CUT, NEAR)
      heap.quad([b.back, b.crest, a.crest, a.back], [[b.u, 1], [b.u, 0.1], [a.u, 0.1], [a.u, 1]], rgb, LEAVES, CUT, NEAR)
    }
  }
}
// Gas for the houses: a pipe on thin posts that climbs over every gate. Its joints, as
// x, height, z and how high that is above the ground.
function joints(p) {
  const all = p.at.map(([x, z, h]) => [x, elevation(x, z) + h, z, h])
  // Straight stretches in one piece, but no longer than five metres.
  return all.filter((b, k) => {
    const a = all[k - 1], c = all[k + 1]
    if (!a || !c || b[3] !== a[3] || b[3] !== c[3]) return true
    if (Math.hypot(b[0] - a[0], b[2] - a[2]) < 0.02) return k % 4 === 0
    return Math.hypot(b[0] - c[0], b[2] - c[2]) > 0.02
  })
}
// Where it changes its height two joints stand above each other, on one post.
const footed = (joint, k) => !k || k === joint.length - 1 || Math.hypot(joint[k][0] - joint[k - 1][0], joint[k][2] - joint[k - 1][2]) > 0.02
// The posts, as things a car can hit, see carWalls.js. The pipe itself hangs higher than a car.
export const pipePosts = (plan) => plan.pipes.flatMap((p) => joints(p).flatMap(([x, y, z, h], k, all) =>
  footed(all, k) ? [{ x, z, w: 0.04, d: 0.04, c: 1, s: 0, low: y - h - 0.2, top: y }] : []))
// What people walk through or around in a yard and a car does not: the frame of the swings
// and the see-saw, the bars for the carpets. Middle, half width, half depth and height.
const frames = {
  playground: [[2.3, 0, 1.75, 0.85, 2.25], [-1, 2.5, 1.35, 0.1, 0.75]],
  beater: [[0, 0, 1.13, 0.04, 1.88]],
}
// All that stops only cars in the yards of a tile: these, the pipe posts, and the gate posts
// with the leaf that stands open beside each.
export const yardWalls = (plan) => [
  ...pipePosts(plan),
  ...plan.things.flatMap(({ kind, x, z, yaw, low, high }) => (frames[kind] ?? []).map(([u, v, w, d, h]) => {
    const c = Math.cos(yaw), s = Math.sin(yaw)
    return { x: x + u * c + v * s, z: z - u * s + v * c, w, d, c, s: -s, low: low - 0.2, top: high + h }
  })),
  ...plan.fences.flatMap(({ kind, x, z, ox, oz }) => {
    if (kind !== 'post') return []
    const y = elevation(x, z)
    return [{ x: x + ox * 0.575, z: z + oz * 0.575, w: 0.675, d: 0.1, c: ox, s: oz, low: y - 0.2, top: y + 1.9 }]
  }),
]
function pipe(heap, p) {
  const r = 0.045, joint = joints(p)
  const tube = (a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz)
    if (l < 0.02) return
    const flat = Math.hypot(dx, dz)
    // Two directions across the pipe.
    const ux = flat > 0.01 ? -dz / flat : 1, uz = flat > 0.01 ? dx / flat : 0
    const vx = flat > 0.01 ? (-dx * dy) / (flat * l) : 0, vy = flat / l, vz = flat > 0.01 ? (-dz * dy) / (flat * l) : 1
    const c = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([m, n]) => [(ux * m + vx * n) * r * 0.8, vy * n * r * 0.8, (uz * m + vz * n) * r * 0.8])
    for (let k = 0; k < 4; k++) {
      const q = c[k], e = c[(k + 1) % 4]
      heap.quad([[a[0] + q[0], a[1] + q[1], a[2] + q[2]], [a[0] + e[0], a[1] + e[1], a[2] + e[2]], [b[0] + e[0], b[1] + e[1], b[2] + e[2]], [b[0] + q[0], b[1] + q[1], b[2] + q[2]]], [[0, 0], [0.1, 0], [0.1, 1], [0, 1]], p.tone, PLAIN)
    }
  }
  const foot = (j) => {
    const [x, y, z] = joint[j]
    tube([x, y - joint[j][3] - 0.2, z], [x, y - 0.03, z])
  }
  for (let k = 1; k < joint.length; k++) tube(joint[k - 1], joint[k])
  for (let k = 0; k < joint.length; k++) if (footed(joint, k)) foot(k)
}
