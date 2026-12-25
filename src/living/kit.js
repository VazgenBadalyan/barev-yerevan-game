// The parts a stretch is made of. Everything is in metres. See README.md.
import { leafRegions } from './leaves.js'
import { Pen, ALWAYS, MIDDLE, NEAR, FAR, CAST, kinds } from './pen.js'
import { roomCode } from './rooms.js'
import { tone } from './tones.js'

const rad = Math.PI / 180
const pair = [-1, 1]
const unit = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
]
export function noise(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}
// The same colour, darker or lighter.
const dim = (colour, k) => {
  const n = tone(colour)
  return [16, 8, 0].reduce((all, bit) => all + (Math.min(255, Math.round(((n >> bit) & 255) * k)) << bit), 0)
}
const seedOf = (x, z) => Math.abs(Math.round(x * 7.3 + z * 13.7)) % 9973
// ashlar and rough carry the height of a course behind the point.
const stoneKind = (kind, course) => {
  if (!(kind in kinds)) throw new Error('Unknown surface "' + kind + '"')
  return kinds[kind] + (kind === 'ashlar' || kind === 'rough' ? Math.min(0.95, Math.max(0.12, course)) : 0)
}
function need(o, names, part) {
  for (const name of names) if (!Number.isFinite(o[name])) throw new Error(part + ' needs a number for "' + name + '"')
}

// A place on the ground and a direction to look in. x goes to the right, y up
// and z towards the person who looks.
export class Spot {
  constructor(kit, x, z, look, base) {
    this.kit = kit
    this.X = x
    this.Z = z
    this.look = look
    this.cos = Math.cos(look * rad)
    this.sin = Math.sin(look * rad)
    this.Y = base ?? kit.elevation(x, z)
    this.seed = seedOf(x, z)
  }
  // Game coordinates of a point.
  at(x, z = 0) {
    return { x: this.X + x * this.cos - z * this.sin, z: this.Z + x * this.sin + z * this.cos }
  }
  // Height of the ground there, measured from y = 0 of this spot.
  grade(x, z = 0) {
    const p = this.at(x, z)
    return this.kit.elevation(p.x, p.z) - this.Y
  }
  // A new spot around a point, turned clockwise seen from above.
  spot(x, z, turn = 0) {
    const p = this.at(x, z)
    return new Spot(this.kit, p.x, p.z, this.look + turn)
  }

  // ---- Plain shapes ----
  quad(points, colour, { kind = 'paint', level = ALWAYS, uv, shade = 1, course = 0.4 } = {}) {
    this.kit.pen.face(
      this.kit.pen.stone,
      this,
      points,
      uv ?? points.map(([x, y, z]) => [x + z, y]),
      colour,
      stoneKind(kind, course),
      level,
      shade,
    )
  }
  // x is the middle, y the underside and z the back. It grows up and forward.
  box({ x = 0, y = 0, z = 0, w, h, d, tone: colour = 'cream', kind = 'paint', level = ALWAYS, course = 0.4, faces }) {
    if (this.kit.pen.dry) return
    const l = x - w / 2,
      r = x + w / 2,
      t = y + h,
      f = z + d
    const o = { kind, level, course }
    const all = faces ?? (y > 1.3 ? 'flrtb' : 'flrt')
    if (all.includes('f')) this.quad([[l, y, f], [r, y, f], [r, t, f], [l, t, f]], colour, o)
    if (all.includes('k')) this.quad([[r, y, z], [l, y, z], [l, t, z], [r, t, z]], colour, o)
    if (all.includes('l')) this.quad([[l, y, z], [l, y, f], [l, t, f], [l, t, z]], colour, o)
    if (all.includes('r')) this.quad([[r, y, f], [r, y, z], [r, t, z], [r, t, f]], colour, o)
    const flat = [[l, z], [r, z], [r, f], [l, f]]
    if (all.includes('t')) this.quad([[l, t, f], [r, t, f], [r, t, z], [l, t, z]], colour, { ...o, uv: flat })
    if (all.includes('b')) this.quad([[l, y, z], [r, y, z], [r, y, f], [l, y, f]], colour, { ...o, uv: flat, shade: 0.8 })
  }
  // A flat upright rectangle, seen from the front.
  sheet(x, y, z, w, h, colour, level = ALWAYS, kind = 'paint') {
    this.quad([[x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z]], colour, { level, kind })
  }
  // A round post. Six sides are enough for a pipe, ten for a column.
  post({ x = 0, y = 0, z = 0, r, top = r, h, tone: colour, sides = 6, level = ALWAYS, kind = 'paint' }) {
    if (this.kit.pen.dry) return
    for (let i = 0; i < sides; i++) {
      const [a, b] = [i, i + 1].map((k) => (k * 2 * Math.PI) / sides)
      const p = (angle, radius, v) => [x + Math.sin(angle) * radius, y + v, z + Math.cos(angle) * radius]
      this.quad([p(a, r, 0), p(b, r, 0), p(b, top, h), p(a, top, h)], colour, { kind, level })
    }
  }
  disc({ x = 0, y = 0, z = 0, r, tone: colour, sides = 8, level = ALWAYS, upright = false, kind = 'paint' }) {
    if (this.kit.pen.dry) return
    const p = (i) => {
      const a = (i * 2 * Math.PI) / sides
      return upright ? [x + Math.cos(a) * r, y + Math.sin(a) * r, z] : [x + Math.cos(a) * r, y, z - Math.sin(a) * r]
    }
    const middle = [x, y, z]
    for (let i = 0; i < sides; i += 2) this.quad([middle, p(i), p(i + 1), p(i + 2)], colour, { level, kind })
  }
  // near: whether goods stand right behind the glass.
  glass(x, y, z, w, h, { goods = 'home', depth = 3, seed = 0, level = ALWAYS, side = 0, near = true } = {}) {
    const { pen } = this.kit
    if (pen.dry) return
    const code = roomCode(goods, noise(this.seed + x * 3.1 + y * 17.3 + seed), near)
    const points = side
      ? [[x, y, z - (side * w) / 2], [x, y, z + (side * w) / 2], [x, y + h, z + (side * w) / 2], [x, y + h, z - (side * w) / 2]]
      : [[x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z]]
    pen.face(pen.glass, this, points, [[0, 0], [w, 0], [w, h], [0, h]], 'white', [w, h, depth, code], level)
  }
  // region: 'dense', 'twigs', 'flowers', 'grass' or 'clump'. The size of dense
  // leaves is in metres, the others show one whole picture.
  leaves(points, colour, region, level = ALWAYS, size, round) {
    const { pen } = this.kit
    if (pen.dry) return
    const place = leafRegions[region] ?? region
    if (!Number.isFinite(place)) throw new Error('Unknown leaves "' + region + '"')
    pen.face(pen.leaf, this, points, size ?? unit, colour, place, level, 1, round)
  }
  // A branch between two points, thicker at its foot.
  limb(from, to, r, top, { sides = 5, tone: colour = 0x40342c, level = ALWAYS, kind = 'bark' } = {}) {
    const d = to.map((v, i) => v - from[i]),
      l = Math.hypot(...d) || 1
    const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x]
    const flat = Math.abs(d[2]) < l * 0.8 ? [0, 0, 1] : [1, 0, 0]
    const side = cross(d, flat),
      m = Math.hypot(...side)
    const u = side.map((v) => v / m),
      v = cross(u, d.map((q) => q / l))
    const p = (i, base, radius) => {
      const a = (i * 2 * Math.PI) / sides
      return base.map((q, j) => q + (u[j] * Math.sin(a) + v[j] * Math.cos(a)) * radius)
    }
    for (let i = 0; i < sides; i++) {
      const [a, b] = [(i / sides) * 6.28 * r, ((i + 1) / sides) * 6.28 * r]
      this.quad([p(i, from, r), p(i + 1, from, r), p(i + 1, to, top), p(i, to, top)], colour, { kind, level, uv: [[a, 0], [b, 0], [b, l], [a, l]] })
    }
  }
  // Something people and cars cannot walk or drive through. x and z are the middle.
  solid({ x = 0, z = 0, w, d, h = 1, turn = 0, name = '' }) {
    const p = this.at(x, z)
    this.kit.solids.push({
      x: p.x,
      z: p.z,
      w: w / 2,
      d: d / 2,
      y: 0,
      top: this.kit.elevation(p.x, p.z) + h,
      angle: (this.look + turn) * rad,
      living: name || 'solid',
    })
  }

  // ---- Lettering ----
  words(points, { text, bg = null, fg = '#f4ecdc', font = 'plain', w, h, lit = false, level = ALWAYS, border = false }) {
    const { pen } = this.kit
    if (!text) throw new Error('A sign needs a text')
    if (pen.dry) return
    const css = (c) => (c == null ? null : typeof c === 'string' && c[0] === '#' ? c : '#' + tone(c).toString(16).padStart(6, '0'))
    const scale = Math.min(128, 1000 / w, 300 / h)
    const i = pen.text({
      text,
      bg: css(bg),
      fg: css(fg),
      font,
      border,
      pw: Math.max(16, Math.round(w * scale)),
      ph: Math.max(12, Math.round(h * scale)),
    })
    pen.face(pen.sign, this, points, unit, 0xffffff, i + (lit ? 0.5 : 0), level)
  }
  sign({ text, x = 0, y, z = 0, w = 3, h = 0.55, style = 'board', bg = 'iron', fg = '#f4ecdc', font, lit }) {
    need({ y }, ['y'], 'A sign')
    const front = (d, e = 0) => [[x - w / 2 + e, y + e, d], [x + w / 2 - e, y + e, d], [x + w / 2 - e, y + h - e, d], [x - w / 2 + e, y + h - e, d]]
    if (style === 'board') {
      this.box({ x, y, z, w, h, d: 0.07, tone: bg })
      this.words(front(z + 0.075), { text, bg, fg, font, w, h, lit: lit ?? false })
    } else if (style === 'letters') {
      // Darker layers behind make the letters stand off the wall.
      const face = { text, font, w, h }
      this.words(front(z + 0.025), { ...face, fg: dim(fg, 0.42), level: NEAR })
      this.words(front(z + 0.045), { ...face, fg: dim(fg, 0.55), level: NEAR })
      this.words(front(z + 0.065), { ...face, fg, lit: lit ?? true })
    } else if (style === 'lightbox') {
      this.box({ x, y, z, w, h, d: 0.17, tone: 'aluminium', kind: 'metal' })
      this.words(front(z + 0.176, 0.03), { text, bg, fg, font, w, h, lit: lit ?? true })
    } else if (style === 'hanging') {
      // Sticks out from the wall, to be read while walking along it.
      const gap = 0.16,
        from = z + gap,
        to = z + gap + w
      this.box({ x, y: y + h + 0.05, z, w: 0.035, h: 0.035, d: gap + w + 0.05, tone: 'iron', level: MIDDLE })
      for (const d of [from + 0.1, to - 0.1]) this.box({ x, y: y + h, z: d, w: 0.02, h: 0.06, d: 0.02, tone: 'iron', level: NEAR })
      this.box({ x, y, z: from, w: 0.055, h, d: w, tone: bg, faces: 'ftb' })
      for (const s of pair) {
        const u = x + s * 0.03
        const [a, b] = s > 0 ? [to, from] : [from, to]
        this.words([[u, y, a], [u, y, b], [u, y + h, b], [u, y + h, a]], { text, bg, fg, font, w, h, lit: lit ?? false, border: true })
      }
    } else if (style === 'plate') {
      this.words(front(z + 0.03), { text, bg: '#173f6b', fg: '#ffffff', w, h, border: true, level: MIDDLE })
    } else throw new Error('Unknown sign style "' + style + '"')
  }

  // ---- On the pavement. x and z are the middle, turn is clockwise. ----
  hedge({ x = 0, z = 0, w, d = 0.6, h = 0.85, turn = 0, tone: colour = 0x5f7f3c, solid = true }) {
    need({ w }, ['w'], 'A hedge')
    const s = this.spot(x, z, turn)
    if (solid) s.solid({ w, d, h, name: 'hedge' })
    if (this.kit.pen.dry) return
    const n = Math.max(1, Math.round(w / 1.1))
    const cut = (i) => {
      const k = noise(s.seed + i * 5.7)
      return { u: (i / n - 0.5) * w, h: h * (0.94 + 0.1 * k), d: (d / 2) * (0.92 + 0.14 * noise(s.seed + i * 3.1)) }
    }
    for (let i = 0; i < n; i++) {
      const a = cut(i),
        b = cut(i + 1)
      const long = (y) => [[a.u, 0], [b.u, 0], [b.u, y], [a.u, y]]
      for (const k of pair) {
        const [p, q] = k > 0 ? [a, b] : [b, a]
        // Clipped sides lean in a little towards the top.
        s.leaves([[p.u, 0, k * p.d], [q.u, 0, k * q.d], [q.u, q.h, k * q.d * 0.88], [p.u, p.h, k * p.d * 0.88]], colour, 'dense', ALWAYS, long(h))
      }
      s.leaves([[a.u, a.h, a.d * 0.88], [b.u, b.h, b.d * 0.88], [b.u, b.h, -b.d * 0.88], [a.u, a.h, -a.d * 0.88]], colour, 'dense', ALWAYS, long(d))
      for (let j = 0; j < 3; j++) {
        const u = a.u + ((j + 0.5) / 3) * (b.u - a.u),
          v = (noise(s.seed + i * 9 + j) - 0.5) * d * 0.7,
          r = 0.17 + 0.08 * noise(s.seed + i + j * 7),
          lean = (noise(s.seed + i * 2 + j * 3) - 0.5) * 0.2
        s.leaves([[u - r, h - 0.07, v], [u + r, h - 0.07, v + lean], [u + r, h + r * 0.8, v + lean], [u - r, h + r * 0.8, v]], colour, 'twigs', NEAR)
      }
    }
    for (const k of pair) {
      const c = cut(k < 0 ? 0 : n)
      s.leaves([[c.u, 0, k * c.d], [c.u, 0, -k * c.d], [c.u, c.h, -k * c.d * 0.88], [c.u, c.h, k * c.d * 0.88]], colour, 'dense', ALWAYS, [[0, 0], [d, 0], [d, h], [0, h]])
    }
  }
  bush({ x = 0, z = 0, r = 0.5, h = r * 1.5, tone: colour = 0x5b7a38, solid = r >= 0.4 } = {}) {
    const s = this.spot(x, z)
    if (solid) s.solid({ w: r * 1.5, d: r * 1.5, h, name: 'bush' })
    if (this.kit.pen.dry) return
    const n = 6
    const ring = [[0.78, 0], [1, 0.42], [0.62, 0.86], [0, 1]]
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < n; i++) {
        const p = (k, [f, y]) => {
          const a = (k * 2 * Math.PI) / n,
            m = r * f * (0.88 + 0.24 * noise(s.seed + (k % n) * 3.3 + j))
          return [Math.sin(a) * m, y * h, Math.cos(a) * m]
        }
        const [lo, hi] = [ring[j], ring[j + 1]]
        s.leaves([p(i, lo), p(i + 1, lo), p(i + 1, hi), p(i, hi)], colour, 'dense', ALWAYS, [[i * 0.6, j * 0.4], [i * 0.6 + 0.6, j * 0.4], [i * 0.6 + 0.6, j * 0.4 + 0.4], [i * 0.6, j * 0.4 + 0.4]])
      }
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + noise(s.seed + i),
        c = Math.cos(a) * r,
        e = Math.sin(a) * r,
        y = h * (0.2 + 0.5 * noise(s.seed + i * 4))
      s.leaves([[c * 0.4 - e * 0.6, y, e * 0.4 + c * 0.6], [c * 0.4 + e * 0.6, y, e * 0.4 - c * 0.6], [c * 1.15 + e * 0.5, y + h * 0.55, e * 1.15 - c * 0.5], [c * 1.15 - e * 0.5, y + h * 0.55, e * 1.15 + c * 0.5]], colour, 'twigs', NEAR)
    }
  }
  // A kerbed bed. plants: 'flowers', 'shrubs' or 'grass'.
  bed({ x = 0, z = 0, w, d = 1.2, turn = 0, plants = 'flowers', kerb = 'basalt', tone: colour = 0x5d7b36, solid = plants === 'shrubs' }) {
    need({ w }, ['w'], 'A bed')
    if (!['flowers', 'shrubs', 'grass'].includes(plants)) throw new Error('Unknown plants "' + plants + '"')
    const s = this.spot(x, z, turn)
    if (solid) s.solid({ w, d, h: 0.7, name: 'bed' })
    if (this.kit.pen.dry) return
    if (kerb) {
      for (const k of pair) {
        s.box({ y: -0.05, z: k * (d / 2) - 0.06, w: w + 0.12, h: 0.2, d: 0.12, tone: kerb, faces: 'fktlr' })
        s.box({ x: k * (w / 2), y: -0.05, z: -d / 2 + 0.06, w: 0.12, h: 0.2, d: d - 0.12, tone: kerb, faces: 'lrt' })
      }
    }
    s.quad([[-w / 2, 0.09, d / 2], [w / 2, 0.09, d / 2], [w / 2, 0.09, -d / 2], [-w / 2, 0.09, -d / 2]], 0x4a3a2a, { kind: 'plaster' })
    const tall = plants === 'shrubs' ? 0.62 : plants === 'grass' ? 0.42 : 0.34
    // A green cushion fills the bed. From far away it stands for the plants.
    const cushion = (y, e, tint, level) => {
      const l = w / 2 - e,
        f = d / 2 - e,
        skirt = 0.08
      s.leaves([[-l, y, f], [l, y, f], [l, y, -f], [-l, y, -f]], tint, 'dense', level, [[0, 0], [w, 0], [w, d], [0, d]])
      for (const [a, b, c, g] of [[-l, f, l, f], [l, -f, -l, -f], [l, f, l, -f], [-l, -f, -l, f]]) {
        const long = Math.hypot(c - a, g - b)
        const [u, v] = [a, b].map((q) => q + Math.sign(q) * skirt)
        const [m, n] = [c, g].map((q) => q + Math.sign(q) * skirt)
        s.leaves([[u, 0.05, v], [m, 0.05, n], [c, y, g], [a, y, b]], tint, 'dense', level, [[0, 0], [long, 0], [long, y], [0, y]])
      }
    }
    cushion(tall * 0.42, 0.24, dim(colour, 0.62), MIDDLE)
    cushion(tall * 0.8, 0.2, colour, FAR)
    const cols = Math.max(1, Math.round(w / 0.5)),
      rows = Math.max(1, Math.round(d / 0.5))
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const q = s.seed + i * 11 + j * 29,
          u = ((i + 0.5) / cols - 0.5) * w * 0.94 + (noise(q) - 0.5) * 0.2,
          v = ((j + 0.5) / rows - 0.5) * d * 0.86 + (noise(q + 1) - 0.5) * 0.16,
          a = noise(q + 2) * Math.PI,
          r = 0.29 + 0.1 * noise(q + 3),
          hi = tall * (0.85 + 0.4 * noise(q + 4))
        for (let k = 0; k < 2; k++) {
          const c = Math.cos(a + k * 1.5) * r,
            e = Math.sin(a + k * 1.5) * r
          s.leaves([[u - c, 0.07, v - e], [u + c, 0.07, v + e], [u + c, 0.07 + hi, v + e], [u - c, 0.07 + hi, v - e]], colour, plants === 'shrubs' ? 'twigs' : plants, k ? NEAR : MIDDLE)
        }
      }
  }
  // kind: 'street' has a dark forked trunk and a dense crown. 'plane', 'poplar',
  // 'spruce' and 'maple' are the tree models the game already has.
  tree({ x = 0, z = 0, h = 8.5, kind = 'street', wide = 0.31, tone: colour = 0x5c7640, grate = true, solid = true } = {}) {
    const type = { street: -1, plane: 0, poplar: 2, spruce: 3, maple: 4 }[kind]
    if (type === undefined) throw new Error('Unknown tree "' + kind + '"')
    const s = this.spot(x, z)
    if (solid) s.solid({ w: 0.36, d: 0.36, h: 2.5, name: 'tree' })
    if (type < 0) s.crown(h, wide, colour)
    else this.kit.trees.push([s.X, s.Z, h, type])
    if (!grate || this.kit.pen.dry) return
    // An open square of soil in the paving.
    s.quad([[-0.62, 0.014, 0.62], [0.62, 0.014, 0.62], [0.62, 0.014, -0.62], [-0.62, 0.014, -0.62]], 0x4d3e2f, { kind: 'plaster', level: MIDDLE })
    for (const k of pair) {
      s.box({ y: -0.04, z: k * 0.62 - 0.05, w: 1.34, h: 0.08, d: 0.1, tone: 'granite', faces: 'fkt', level: NEAR })
      s.box({ x: k * 0.62, y: -0.04, z: -0.57, w: 0.1, h: 0.08, d: 1.14, tone: 'granite', faces: 'lrt', level: NEAR })
    }
  }
  crown(h, wide, colour) {
    if (this.kit.pen.dry) return
    const k = (n) => noise(this.seed + n * 1.7)
    const r = 0.03 + h * 0.016,
      fork = h * (0.23 + 0.06 * k(1)),
      foot = [(k(2) - 0.5) * 0.35, fork, (k(3) - 0.5) * 0.35]
    this.limb([0, -0.1, 0], foot, r * 1.3, r, { sides: 7 })
    for (let i = 0; i < 3; i++) {
      const a = k(4) * 6.3 + i * 2.1 + (k(5 + i) - 0.5) * 0.7,
        out = h * wide * (0.3 + 0.2 * k(8 + i))
      const knee = [foot[0] + Math.cos(a) * out, h * (0.47 + 0.1 * k(11 + i)), foot[2] + Math.sin(a) * out]
      this.limb(foot, knee, r * 0.74, r * 0.46)
      for (const s of pair) {
        const b = a + s * (0.5 + 0.3 * k(14 + i)),
          far = h * wide * 0.42
        this.limb(knee, [knee[0] + Math.cos(b) * far, h * (0.7 + 0.12 * k(17 + i + s)), knee[2] + Math.sin(b) * far], r * 0.42, r * 0.12, { sides: 4, level: CAST })
      }
    }
    const middle = [foot[0], h * 0.655, foot[2]],
      size = [h * wide, h * 0.34, h * wide]
    // Leafy clumps on a ball: many small ones close by, a few large ones far away.
    const clumps = (n, width, level, offset) => {
      for (let i = 0; i < n; i++) {
        const q = offset + i,
          v = 1 - (2 * (i + 0.5)) / n,
          a = i * 2.39996 + k(q) * 0.6,
          deep = level === CAST ? 0.45 + 0.35 * k(q + 0.3) : 0.72 + 0.3 * k(q + 0.3)
        const o = [Math.cos(a) * Math.sqrt(1 - v * v), v, Math.sin(a) * Math.sqrt(1 - v * v)]
        const c = o.map((e, j) => middle[j] + e * size[j] * deep)
        const n1 = o.map((e, j) => e + (k(q + 0.5 + j * 0.13) - 0.5) * 1.3)
        // Any direction across the clump will do, so that no two lie alike.
        const roll = [0.7, 0.75, 0.8].map((j) => k(q + j) - 0.5)
        const t = [n1[1] * roll[2] - n1[2] * roll[1], n1[2] * roll[0] - n1[0] * roll[2], n1[0] * roll[1] - n1[1] * roll[0]],
          m = Math.hypot(...t) || 1,
          e = t.map((w) => w / m)
        const f = [n1[1] * e[2] - n1[2] * e[1], n1[2] * e[0] - n1[0] * e[2], n1[0] * e[1] - n1[1] * e[0]],
          g = Math.hypot(...f) || 1,
          w = width * (0.8 + 0.45 * k(q + 0.9))
        const p = (s, u) => c.map((base, j) => base + (e[j] * s + (f[j] / g) * u) * w)
        this.leaves([p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], dim(colour, (0.62 + 0.24 * (v + 1)) * (0.8 + 0.35 * k(q + 0.2))), 4 + (q % 2), level, undefined, [middle[0], h * 0.5, middle[2]])
      }
    }
    clumps(130, h * 0.074, NEAR, 40)
    clumps(56, h * 0.09, CAST, 200)
    clumps(58, h * 0.125, FAR, 300)
  }
  // The black posts of the old centre, with their light at night. "arms" has three
  // upright lamps. "wheel" has an iron ring with lamps that hang from it, one in each
  // direction of "lamps": 0 to the right, 3 to the street, 6 to the left, 9 to the house.
  lantern({ x = 0, z = 0, turn = 0, style = 'arms', lamps = [0, 3, 6, 9] } = {}) {
    if (!['arms', 'wheel'].includes(style)) throw new Error('Unknown lantern "' + style + '"')
    const s = this.spot(x, z, turn)
    this.kit.lanterns.push([s.X, s.Z, -s.look * rad, style])
    s.solid({ w: 0.42, d: 0.42, h: 4, name: 'lantern' })
    if (style !== 'wheel' || this.kit.pen.dry) return
    s.box({ z: -0.24, w: 0.48, h: 0.66, d: 0.48, tone: 'iron', faces: 'flrkt' })
    // [height, radius below, radius above, length]
    for (const [y, r, top, h] of [[0.66, 0.23, 0.19, 0.5], [1.16, 0.16, 0.12, 0.9], [2.06, 0.15, 0.15, 0.08], [2.14, 0.1, 0.08, 3.8], [5.94, 0.12, 0.12, 0.16], [6.1, 0.07, 0.06, 0.85]]) s.post({ y, r, top, h, tone: 'iron', sides: 8 })
    const iron = { sides: 4, tone: 'iron', kind: 'paint', level: MIDDLE },
      at = (i, r, y) => [Math.cos((i * Math.PI) / 6) * r, y, Math.sin((i * Math.PI) / 6) * r]
    for (let i = 0; i < 12; i++) {
      for (const y of [6.18, 6.38]) s.limb(at(i, 0.56, y), at(i + 1, 0.56, y), 0.045, 0.045, iron)
      if (i % 2) s.limb(at(i, 0.56, 6.18), at(i, 0.56, 6.38), 0.025, 0.025, { ...iron, level: NEAR })
      if (i % 3 === 0) s.limb(at(i, 0.05, 6.28), at(i, 0.56, 6.28), 0.03, 0.03, iron)
    }
    for (const i of lamps) {
      s.limb(at(i, 0.4, 6.4), at(i, 1.02, 6.95), 0.04, 0.03, iron)
      const [x, , z] = at(i, 0.98, 0)
      s.limb([x, 6.5, z], [x, 6.92, z], 0.015, 0.015, iron)
      s.post({ x, z, y: 6.28, r: 0.27, top: 0.05, h: 0.24, tone: 'iron', level: MIDDLE })
      s.post({ x, z, y: 5.68, r: 0.12, top: 0.23, h: 0.6, tone: 0xeedfb8, kind: 'glow', level: MIDDLE })
      s.post({ x, z, y: 5.64, r: 0.13, h: 0.05, tone: 'iron', level: NEAR })
      for (let k = 0; k < 6; k++) {
        const [c, d] = [Math.sin((k * Math.PI) / 3), Math.cos((k * Math.PI) / 3)]
        s.limb([x + c * 0.125, 5.68, z + d * 0.125], [x + c * 0.235, 6.29, z + d * 0.235], 0.014, 0.014, { ...iron, sides: 3, level: NEAR })
      }
    }
  }
  // A lit poster box on a foot, the same on both sides.
  advert({ x = 0, z = 0, turn = 0, text = 'ԵՐԵՎԱՆ', small = '', bg = 'wine', fg = '#f6ead2' } = {}) {
    const s = this.spot(x, z, turn)
    s.solid({ w: 1.3, d: 0.3, h: 2.6, name: 'advert' })
    if (this.kit.pen.dry) return
    s.box({ z: -0.1, w: 0.5, h: 0.62, d: 0.2, tone: 'graphite', kind: 'metal', faces: 'flrk' })
    s.box({ y: 0.6, z: -0.12, w: 1.3, h: 1.92, d: 0.24, tone: 'graphite', kind: 'metal', faces: 'flrtkb' })
    for (const k of pair) {
      const p = (u, y) => [k * u, y, k * 0.126]
      s.words([p(-0.58, 0.7), p(0.58, 0.7), p(0.58, 2.42), p(-0.58, 2.42)], { text: small ? text + '\n' + small : text, bg, fg, font: 'poster', w: 1.16, h: 1.72, lit: true })
    }
  }
  bench({ x = 0, z = 0, turn = 0, tone: colour = 'oak' } = {}) {
    const s = this.spot(x, z, turn)
    s.solid({ w: 1.8, d: 0.6, h: 0.85, name: 'bench' })
    if (this.kit.pen.dry) return
    for (const k of pair) {
      s.box({ x: k * 0.72, z: -0.24, w: 0.07, h: 0.42, d: 0.5, tone: 'iron', faces: 'flrk', level: MIDDLE })
      s.box({ x: k * 0.72, y: 0.42, z: -0.3, w: 0.06, h: 0.45, d: 0.06, tone: 'iron', level: NEAR })
    }
    for (let i = 0; i < 4; i++) s.box({ y: 0.42, z: -0.21 + i * 0.125, w: 1.8, h: 0.05, d: 0.1, tone: colour, kind: 'wood', faces: 'ftlr', level: i % 3 ? NEAR : MIDDLE })
    for (let i = 0; i < 3; i++) s.box({ y: 0.55 + i * 0.12, z: -0.25, w: 1.8, h: 0.09, d: 0.04, tone: colour, kind: 'wood', faces: 'fkt', level: i % 2 ? NEAR : MIDDLE })
    s.box({ y: 0.41, z: -0.22, w: 1.8, h: 0.05, d: 0.48, tone: colour, faces: 'ft', level: FAR })
  }
  umbrella({ x = 0, z = 0, r = 1.45, h = 2.35, tone: colour = 'lime' } = {}) {
    const s = this.spot(x, z)
    if (this.kit.pen.dry) return
    s.post({ r: 0.028, h: h + 0.45, tone: 'graphite', sides: 4, level: MIDDLE })
    s.box({ z: -0.25, w: 0.5, h: 0.09, d: 0.5, tone: 'graphite', level: NEAR })
    const p = (i, m, y) => [Math.sin((i * Math.PI) / 4) * m, y, Math.cos((i * Math.PI) / 4) * m]
    for (let i = 0; i < 8; i++) {
      s.quad([p(i, r, h), p(i + 1, r, h), p(i + 1, 0.05, h + 0.5), p(i, 0.05, h + 0.5)], colour, { kind: 'cloth', shade: 0.92 })
      s.quad([p(i, r, h - 0.17), p(i + 1, r, h - 0.17), p(i + 1, r, h), p(i, r, h)], colour, { kind: 'cloth', level: MIDDLE })
    }
  }
  // Rows of tables, two chairs each. umbrella: a colour or null.
  terrace({ x = 0, z = 0, turn = 0, columns = 2, rows = 1, gap = 2.6, umbrella = 'lime', top = 'oak', chair = 'walnut' } = {}) {
    const s = this.spot(x, z, turn)
    for (let i = 0; i < columns; i++)
      for (let j = 0; j < rows; j++) {
        const t = s.spot((i - (columns - 1) / 2) * gap, (j - (rows - 1) / 2) * gap, (noise(s.seed + i * 3 + j) - 0.5) * 8)
        t.solid({ w: 1.75, d: 0.8, h: 0.95, name: 'table' })
        if (umbrella != null) t.umbrella({ tone: umbrella })
        if (this.kit.pen.dry) continue
        t.disc({ y: 0.74, r: 0.42, tone: top, kind: 'wood', level: MIDDLE })
        t.post({ y: 0.7, r: 0.42, h: 0.04, tone: top, sides: 8, level: NEAR })
        t.post({ r: 0.03, h: 0.72, tone: 'iron', sides: 4, level: NEAR })
        t.box({ z: -0.2, w: 0.4, h: 0.03, d: 0.4, tone: 'iron', level: NEAR })
        for (const k of pair) {
          const c = t.spot(k * 0.72, 0, k * 90)
          c.box({ y: 0.43, z: -0.2, w: 0.42, h: 0.045, d: 0.42, tone: chair, faces: 'flrt', level: MIDDLE })
          c.box({ y: 0.5, z: 0.19, w: 0.4, h: 0.38, d: 0.035, tone: chair, faces: 'fkt', level: MIDDLE })
          for (const a of pair) for (const b of pair) c.box({ x: a * 0.18, z: b * 0.17 - 0.015, w: 0.035, h: 0.44, d: 0.035, tone: chair, faces: 'flrk', level: NEAR })
        }
      }
  }
  // An existing car model, parked with its nose to the right. It is scenery. With
  // drive: true it is a real car to get into, which costs far more to draw.
  car({ x = 0, z = 0, turn = 0, model = 'sedan', tone: colour = 0xd9d7d0, drive = false } = {}) {
    const type = { sedan: 1, hatchback: 2, gt: 3, suv: 4 }[model]
    if (!type) throw new Error('Unknown car "' + model + '"')
    const p = this.at(x, z)
    this.kit.cars.push({ x: p.x, z: p.z, yaw: (90 - this.look - turn) * rad, type, tone: tone(colour), drive })
    if (!drive) this.solid({ x, z, turn, w: [4.7, 4.1, 4.6, 4.6][type - 1], d: 1.82, h: 1.4, name: 'car' })
  }
  bollards({ x = 0, z = 0, count = 5, gap = 1.6, turn = 0, tone: colour = 'iron' } = {}) {
    const s = this.spot(x, z, turn)
    for (let i = 0; i < count; i++) {
      const u = (i - (count - 1) / 2) * gap
      s.solid({ x: u, w: 0.2, d: 0.2, h: 0.85, name: 'bollard' })
      s.post({ x: u, r: 0.075, h: 0.8, tone: colour, kind: 'metal', level: MIDDLE })
      s.post({ x: u, y: 0.8, r: 0.095, top: 0.05, h: 0.08, tone: colour, kind: 'metal', level: NEAR })
    }
  }
  bin({ x = 0, z = 0, tone: colour = 'graphite' } = {}) {
    const s = this.spot(x, z)
    s.solid({ w: 0.46, d: 0.46, h: 0.95, name: 'bin' })
    s.post({ r: 0.21, top: 0.24, h: 0.82, tone: colour, sides: 8, kind: 'metal', level: MIDDLE })
    s.post({ y: 0.82, r: 0.255, h: 0.06, tone: 'steel', sides: 8, kind: 'metal', level: NEAR })
    s.disc({ y: 0.86, r: 0.23, tone: 'darkBasalt', level: MIDDLE })
  }
  // A box of plants, for terraces and shop doors.
  planter({ x = 0, z = 0, w = 1, d = 0.45, h = 0.5, turn = 0, tone: colour = 'graphite', plants = 0x5f7f3c } = {}) {
    const s = this.spot(x, z, turn)
    s.solid({ w, d, h: h + 0.4, name: 'planter' })
    if (this.kit.pen.dry) return
    s.box({ z: -d / 2, w, h, d, tone: colour, faces: 'flrk', kind: 'plaster' })
    s.quad([[-w / 2, h - 0.04, d / 2], [w / 2, h - 0.04, d / 2], [w / 2, h - 0.04, -d / 2], [-w / 2, h - 0.04, -d / 2]], 0x3d3023)
    const n = Math.max(1, Math.round(w / 0.42))
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n - 0.5) * w * 0.9
      for (let k = 0; k < 2; k++) {
        const a = noise(s.seed + i) * 1.5 + k * 1.57,
          c = Math.cos(a) * 0.3,
          e = Math.sin(a) * Math.min(0.3, d * 0.6)
        s.leaves([[u - c, h - 0.08, -e], [u + c, h - 0.08, e], [u + c, h + 0.46, e], [u - c, h + 0.46, -e]], plants, 'twigs', MIDDLE)
      }
    }
  }
}

// One wall of a building. x = 0 is its left end seen from the street, y = 0 the
// highest ground around the building, z = 0 the wall itself.
export class Wall extends Spot {
  constructor(kit, from, to, { base, height, ends = [0, 0], holes = [] }) {
    super(kit, from.x, from.z, Math.atan2(to.z - from.z, to.x - from.x) / rad, base)
    this.length = Math.hypot(to.x - from.x, to.z - from.z)
    this.height = height
    // How far cornices may run past the corners without entering a neighbour.
    this.ends = ends
    this.panels = []
    this.holes = holes
  }
  // Leaves an opening. Windows, doors and displays do this themselves.
  hole({ x, y, w, h, depth = 0.2, arch = 0, tone: colour = null }) {
    this.holes.push({ l: x - w / 2, r: x + w / 2, lo: y, hi: y + h, depth, arch: Math.min(arch, w / 2), tone: colour })
  }
  stone({ tone: colour = 'cream', kind = 'ashlar', course = 0.42, from = 0, to = this.length, bottom, top = this.height, out = 0 } = {}) {
    const low = Math.min(this.grade(from), this.grade(to), 0) - 0.3
    this.panels.push({ l: from, r: to, lo: bottom ?? low, hi: top, out, tone: colour, kind, course })
  }
  plinth({ tone: colour = 'basalt', kind = 'rough', course = 0.5, out = 0.07, top = 0.9, from = 0, to = this.length } = {}) {
    this.stone({ tone: colour, kind, course, out, top, from, to })
  }
  // Lays the stone around the openings. The kit calls this when a place is ready.
  finish() {
    if (this.kit.pen.dry) return
    const e = 0.0015
    for (const p of this.panels) {
      const o = { kind: p.kind, course: p.course }
      const inside = this.holes.filter((q) => q.l < p.r && q.r > p.l && q.lo < p.hi && q.hi > p.lo)
      for (const { l, r, lo, hi } of around(p, inside)) this.quad([[l - e, lo - e, p.out], [r + e, lo - e, p.out], [r + e, hi + e, p.out], [l - e, hi + e, p.out]], p.tone, o)
      if (p.out > 0) {
        const cap = inside.filter((q) => q.hi > p.hi).map((q) => ({ ...q, lo: 0, hi: 1 }))
        for (const { l, r } of around({ l: p.l, r: p.r, lo: 0, hi: 1 }, cap)) this.quad([[l, p.hi, p.out], [r, p.hi, p.out], [r, p.hi, 0], [l, p.hi, 0]], p.tone, { level: MIDDLE })
        for (const [x, s] of [[p.l, -1], [p.r, 1]]) this.side(x, p.lo, p.hi, 0, p.out, s, p.tone, o)
      }
      for (const q of inside) {
        const lo = Math.max(q.lo, p.lo),
          hi = Math.min(q.hi, p.hi)
        if (p.out > 0) {
          this.side(q.l, lo, hi, 0, p.out, 1, p.tone, o)
          this.side(q.r, lo, hi, 0, p.out, -1, p.tone, o)
          // Above and below as well, or one looks through behind the panel.
          const deep = { kind: 'plaster', level: MIDDLE }
          if (q.lo > p.lo) this.quad([[q.l, q.lo, p.out], [q.r, q.lo, p.out], [q.r, q.lo, 0], [q.l, q.lo, 0]], p.tone, deep)
          if (!q.arch && q.hi < p.hi) this.quad([[q.l, q.hi, 0], [q.r, q.hi, 0], [q.r, q.hi, p.out], [q.l, q.hi, p.out]], p.tone, { ...deep, shade: 0.7 })
        }
        if (q.arch && q.hi <= p.hi + 0.01) this.arch(q, p)
      }
    }
    for (const q of this.holes) {
      if (!q.depth) continue
      const p = this.panels.find((p) => q.l < p.r && q.r > p.l && q.hi <= p.hi + 0.01 && q.hi > p.lo) ?? this.panels[0]
      if (!p && q.tone == null) continue
      const colour = q.tone ?? p.tone,
        d = -q.depth,
        o = { kind: 'plaster', level: MIDDLE },
        spring = q.hi - q.arch
      this.side(q.l, q.lo, spring, d, 0, 1, colour, o)
      this.side(q.r, q.lo, spring, d, 0, -1, colour, o)
      this.quad([[q.l, q.lo, 0], [q.r, q.lo, 0], [q.r, q.lo, d], [q.l, q.lo, d]], colour, o)
      if (!q.arch) this.quad([[q.l, q.hi, d], [q.r, q.hi, d], [q.r, q.hi, 0], [q.l, q.hi, 0]], colour, { ...o, shade: 0.7 })
    }
  }
  side(x, lo, hi, back, front, s, colour, o) {
    if (hi <= lo) return
    const [a, b] = s > 0 ? [front, back] : [back, front]
    this.quad([[x, lo, a], [x, lo, b], [x, hi, b], [x, hi, a]], colour, o)
  }
  // The stone between a round head and the square opening, and its underside.
  arch(q, p) {
    const n = 12,
      r = (q.r - q.l) / 2,
      x = (q.l + q.r) / 2,
      spring = q.hi - q.arch
    const at = (i) => {
      const a = Math.PI * (1 - i / n)
      return [x + Math.cos(a) * r, spring + Math.sin(a) * q.arch]
    }
    for (let i = 0; i < n; i++) {
      const [a, y] = at(i),
        [b, v] = at(i + 1)
      this.quad([[a, y, p.out], [b, v, p.out], [b, q.hi, p.out], [a, q.hi, p.out]], p.tone, { kind: p.kind, course: p.course })
      this.quad([[a, y, -q.depth], [b, v, -q.depth], [b, v, p.out], [a, y, p.out]], q.tone ?? p.tone, { kind: 'plaster', level: MIDDLE, shade: 0.8 })
    }
  }

  // panes: 'one', 'two', 'three', 'cross' or 'vent' (a small opening pane on top)
  window({ x, y, w = 1.3, h = 1.9, depth = 0.2, panes = 'two', frame = 'white', sill = 'lime', surround = null, hood = null, arch = 0, grille = false, goods = 'home', seed = 0 }) {
    need({ x, y }, ['x', 'y'], 'A window')
    const verticals = { one: [], two: [0], three: [-1 / 6, 1 / 6], cross: [0], vent: [0.12] }[panes]
    if (!verticals) throw new Error('Unknown panes "' + panes + '"')
    const rise = arch === true ? w / 2 : arch || 0
    this.hole({ x, y, w, h, depth, arch: rise })
    if (this.kit.pen.dry) return
    const z = -depth
    // Ten metres more tell the shader that the frame is dark, see materials.js.
    const n = tone(frame),
      dark = (n >> 16) + ((n >> 8) & 255) + (n & 255) < 330
    this.glass(x, y, z, w, h, { goods, seed, depth: dark ? 13.4 : 3.4 })
    const strip = (u, v, sw, sh, level) => this.sheet(u, v, z + 0.03, sw, sh, frame, level)
    for (const s of pair) strip(x + s * (w / 2 - 0.035), y, 0.07, h, MIDDLE)
    strip(x, y, w, 0.08, MIDDLE)
    strip(x, y + h - 0.07 - rise, w, 0.07, MIDDLE)
    for (const u of verticals) strip(x + u * 2 * (w / 2), y, 0.065, h - rise * 0.2, NEAR)
    if (panes === 'cross') strip(x, y + h * 0.68, w, 0.06, NEAR)
    if (panes === 'vent') strip(x + w * 0.31, y + h * 0.7, w * 0.38, 0.05, NEAR)
    if (sill != null) this.box({ x, y: y - 0.09, z: -0.02, w: w + 0.22, h: 0.09, d: 0.15, tone: sill, level: MIDDLE })
    if (surround != null) {
      const t = 0.15
      for (const s of pair) this.box({ x: x + s * (w / 2 + t / 2 - 0.005), y, w: t + 0.01, h: h - rise, d: 0.05, tone: surround, faces: 'flr', level: MIDDLE })
      if (rise) this.ring({ x, y: y + h - rise, r: w / 2, rise, t, tone: surround })
      else this.box({ x, y: y + h, w: w + 2 * t, h: t, d: 0.06, tone: surround, level: MIDDLE })
    }
    if (hood) this.box({ x, y: y + h + (surround != null ? 0.15 : 0.1), w: w + 0.5, h: 0.1, d: 0.2, tone: hood, level: MIDDLE })
    if (grille) {
      const n = Math.round(w / 0.14)
      for (let i = 1; i < n; i++) {
        const u = (i / n) * 2 - 1
        this.box({ x: x + (u * w) / 2, y, z: 0.02, w: 0.018, h: h - rise + rise * Math.sqrt(1 - u * u), d: 0.018, tone: 'iron', faces: 'flr', level: NEAR })
      }
      for (const v of [0.1, h * 0.5, h - rise - (rise ? 0 : 0.1)]) this.box({ x, y: y + v, z: 0.03, w, h: 0.03, d: 0.02, tone: 'iron', faces: 'ftb', level: MIDDLE })
    }
  }
  ring({ x, y, r, rise = r, t = 0.15, out = 0.05, tone: colour }) {
    const n = 12
    const p = (i, k) => {
      const a = Math.PI * (1 - i / n)
      return [x + Math.cos(a) * (r + k), y + Math.sin(a) * (rise + k), out]
    }
    for (let i = 0; i < n; i++) this.quad([p(i, 0), p(i + 1, 0), p(i + 1, t), p(i, t)], colour, { level: MIDDLE })
  }
  // The same window many times. y: one height or a list, one for each floor.
  // Gives back the x of every column.
  windows({ y, count, from = 0, to = this.length, at, skip = () => false, ...rest }) {
    const xs = at ?? Array.from({ length: count }, (_, i) => from + ((i + 0.5) * (to - from)) / count)
    for (const [floor, v] of [y].flat().entries())
      for (const [i, x] of xs.entries()) if (!skip(i, floor)) this.window({ ...rest, x, y: v, seed: i * 7 + floor * 31 })
    return xs
  }

  // y is the top edge of a cornice and the lower edge of a band.
  cornice({ y = this.height, h = 0.5, out = 0.55, tone: colour = 'lime', teeth = false, from = 0, to = this.length } = {}) {
    const run = (k) => {
      const l = from - (from <= 0.01 ? Math.min(this.ends[0], k) : 0),
        r = to + (to >= this.length - 0.01 ? Math.min(this.ends[1], k) : 0)
      return { x: (l + r) / 2, w: r - l }
    }
    this.box({ ...run(out * 0.35), y: y - h, h: h * 0.42, d: out * 0.35, tone: colour, faces: 'flrb', level: MIDDLE })
    this.box({ ...run(out * 0.8), y: y - h * 0.58, h: h * 0.34, d: out * 0.8, tone: colour, faces: 'flrb' })
    this.box({ ...run(out), y: y - h * 0.24, h: h * 0.24, d: out, tone: colour, faces: 'flrtb' })
    if (!teeth) return
    const n = Math.round((to - from) / 0.55)
    for (let i = 0; i < n; i++) this.box({ x: from + ((i + 0.5) * (to - from)) / n, y: y - h * 0.8, z: out * 0.35, w: 0.22, h: h * 0.22, d: out * 0.3, tone: colour, faces: 'flrb', level: NEAR })
  }
  // carved: null, 'braid', 'flower', 'vine' or 'fan'
  band({ y, h = 0.22, out = 0.08, tone: colour = 'lime', carved = null, from = 0, to = this.length }) {
    need({ y }, ['y'], 'A band')
    const w = to - from,
      x = (from + to) / 2
    if (!carved) return this.box({ x, y, w, h, d: out, tone: colour, faces: 'flrtb' })
    const row = ['braid', 'flower', 'vine', 'fan'].indexOf(carved)
    if (row < 0) throw new Error('Unknown carving "' + carved + '"')
    this.box({ x, y, w, h, d: out, tone: colour, faces: 'lrtb', level: MIDDLE })
    const n = Math.max(1, Math.round(w / (h * 4)))
    this.quad([[from, y, out], [to, y, out], [to, y + h, out], [from, y + h, out]], colour, { kind: 'carved', uv: [[0, row], [n, row], [n, row + 0.999], [0, row + 0.999]] })
  }
  pier({ x, w = 0.6, bottom = 0, top = this.height, out = 0.12, tone: colour = 'cream', kind = 'ashlar', course = 0.42, cap = true }) {
    need({ x }, ['x'], 'A pier')
    this.box({ x, y: bottom, w, h: top - bottom, d: out, tone: colour, kind, course, faces: 'flr' })
    if (!cap) return
    this.box({ x, y: bottom, w: w + 0.12, h: 0.24, d: out + 0.06, tone: colour, level: MIDDLE })
    this.box({ x, y: top - 0.24, w: w + 0.14, h: 0.24, d: out + 0.08, tone: colour, level: MIDDLE })
  }

  // y is the floor of the balcony. style: 'stone', 'iron' or 'glazed'
  balcony({ x, y, w = 2.6, out = 1.1, h = 1, style = 'iron', tone: colour = 'lime', rail = 'iron' }) {
    need({ x, y }, ['x', 'y'], 'A balcony')
    if (!['stone', 'iron', 'glazed'].includes(style)) throw new Error('Unknown balcony "' + style + '"')
    if (this.kit.pen.dry) return
    this.box({ x, y: y - 0.18, w, h: 0.18, d: out, tone: colour, faces: 'flrtb' })
    for (const s of pair) {
      const u = x + s * (w / 2 - 0.3)
      this.box({ x: u, y: y - 0.42, w: 0.2, h: 0.24, d: out * 0.75, tone: colour, faces: 'flrb', level: MIDDLE })
      this.box({ x: u, y: y - 0.68, w: 0.2, h: 0.26, d: out * 0.38, tone: colour, faces: 'flrb', level: MIDDLE })
    }
    // The three open sides as [centre x, centre z, length, along the wall?]
    const sides = [[x, out - 0.07, w, true], [x - w / 2 + 0.07, out / 2, out, false], [x + w / 2 - 0.07, out / 2, out, false]]
    const beam = (v, t, thick, c, level, kind) => {
      for (const [u, z, l, front] of sides)
        this.box(front ? { x: u, y: y + v, z: z - thick / 2, w: l, h: t, d: thick, tone: c, faces: 'fktb', level, kind } : { x: u, y: y + v, z: z - l / 2, w: thick, h: t, d: l - 0.02, tone: c, faces: 'lrtb', level, kind })
    }
    if (style === 'stone') {
      beam(0, 0.12, 0.2, colour, MIDDLE)
      beam(h - 0.13, 0.13, 0.24, colour, ALWAYS)
      const lathe = [[0.12, 0.05], [0.2, 0.075], [0.38, 0.085], [0.62, 0.038], [0.8, 0.06], [h - 0.13, 0.06]]
      for (const [u, z, l, front] of sides) {
        const n = Math.max(2, Math.round((l - 0.3) / 0.24))
        for (let i = 0; i < n; i++) {
          const s = ((i + 0.5) / n - 0.5) * (l - 0.3)
          for (let j = 1; j < lathe.length; j++) {
            const [a, r] = lathe[j - 1],
              [b, t] = lathe[j]
            this.post({ x: front ? u + s : u, z: front ? z : z + s, y: y + a, r, top: t, h: b - a, tone: colour, sides: 4, level: NEAR })
          }
        }
        // From far away a darker sheet reads as the shaded gaps.
        if (front) this.sheet(u, y + 0.1, z, l, h - 0.2, colour, FAR)
      }
      for (const s of pair) this.box({ x: x + s * (w / 2 - 0.12), y, z: out - 0.24, w: 0.24, h: h + 0.05, d: 0.24, tone: colour, faces: 'flrkt', level: MIDDLE })
    } else if (style === 'iron') {
      beam(h - 0.05, 0.05, 0.05, rail, ALWAYS, 'metal')
      beam(0.08, 0.035, 0.03, rail, MIDDLE, 'metal')
      beam(h * 0.78, 0.025, 0.025, rail, NEAR, 'metal')
      for (const [u, z, l, front] of sides) {
        const n = Math.max(2, Math.round(l / 0.13))
        for (let i = 0; i <= n; i++) {
          const s = (i / n - 0.5) * (l - 0.05)
          this.box({ x: front ? u + s : u, y, z: (front ? z : z + s) - 0.009, w: 0.018, h: h - 0.04, d: 0.018, tone: rail, faces: 'flrk', level: NEAR })
        }
      }
    } else {
      const tall = Math.max(h, 2.55),
        belly = 0.9
      this.box({ x, y, w, h: belly, d: out, tone: rail === 'iron' ? 'lime' : rail, faces: 'flr', kind: 'plaster' })
      this.box({ x, y: y + tall, w: w + 0.08, h: 0.12, d: out + 0.05, tone: colour, faces: 'flrtb' })
      const n = Math.max(2, Math.round(w / 0.8))
      const span = tall - belly
      this.glass(x, y + belly, out, w, span, { goods: 'home', depth: out + 2 })
      for (const s of pair) this.glass(x + (s * w) / 2, y + belly, out / 2, out, span, { goods: 'home', depth: w, side: -s })
      for (let i = 0; i <= n; i++) this.box({ x: x - w / 2 + 0.03 + (i / n) * (w - 0.06), y: y + belly, z: out - 0.03, w: 0.055, h: span, d: 0.05, tone: 'white', faces: 'flr', level: i % n ? NEAR : MIDDLE })
      for (const v of [belly, belly + span * 0.66]) this.box({ x, y: y + v, z: out - 0.02, w, h: 0.05, d: 0.045, tone: 'white', faces: 'ftb', level: MIDDLE })
    }
  }

  // A shop window with a room behind the glass. goods: see README.md
  display({ x, w = 3, y = 0.45, h = 2.4, depth = 0.24, goods = 'clothes', frame = 'iron', bays = 1, transom = 0, room = 3.2, sill = 'basalt', arch = 0 }) {
    need({ x }, ['x'], 'A display window')
    const lo = y + this.grade(x),
      rise = arch === true ? w / 2 : arch || 0
    this.hole({ x, y: lo, w, h, depth, arch: rise, tone: frame })
    if (this.kit.pen.dry) return
    const z = -depth,
      bay = w / bays
    // One room for the whole window, so that the shelves run on behind the bars.
    this.glass(x, lo, z, w, h, { goods, depth: room })
    const bar = (u, v, sw, sh, level) => this.box({ x: u, y: v, z, w: sw, h: sh, d: 0.06, tone: frame, kind: 'metal', faces: 'flrtb', level })
    for (const s of pair) bar(x + s * (w / 2 - 0.035), lo, 0.07, h - rise, MIDDLE)
    for (const v of [lo, lo + h - 0.07 - rise]) bar(x, v, w, 0.07, MIDDLE)
    for (let i = 1; i < bays; i++) bar(x - w / 2 + i * bay, lo, 0.06, h - rise * 0.3, MIDDLE)
    if (transom) bar(x, lo + h - transom, w, 0.05, MIDDLE)
    if (sill != null) this.box({ x, y: lo - 0.08, z: -0.05, w: w + 0.1, h: 0.08, d: 0.17, tone: sill, level: MIDDLE })
  }
  // style: 'glass', 'wood' or 'iron'. y is the threshold above the pavement;
  // steps appear by themselves when it is higher than a kerb.
  door({ x, w = 1.1, h = 2.35, y = 0.02, depth = 0.3, style = 'glass', leaves = w > 1.35 ? 2 : 1, frame, goods = 'lobby', steps = 'basalt', fanlight = 0, arch = 0, surround = null }) {
    need({ x }, ['x'], 'A door')
    if (!['glass', 'wood', 'iron'].includes(style)) throw new Error('Unknown door "' + style + '"')
    const ground = this.grade(x, 0.6),
      lo = ground + y,
      colour = frame ?? { glass: 'iron', wood: 'walnut', iron: 'graphite' }[style],
      rise = arch === true ? w / 2 : arch || 0,
      full = h + fanlight + rise
    this.hole({ x, y: lo, w, h: full, depth, arch: rise })
    const count = y > 0.1 ? Math.ceil(y / 0.17) : 0
    this.kit.doors.push({ ...this.at(x, 1 + count * 0.3), name: 'door at x ' + x.toFixed(1) })
    if (y > 0.3) this.solid({ x, z: (count * 0.3) / 2, w: w + 0.5, d: count * 0.3, h: y, name: 'steps' })
    if (this.kit.pen.dry) return
    for (let i = 0; i < count; i++) this.box({ x, y: ground - 0.1, w: w + 0.5 + i * 0.12, h: 0.1 + (y * (count - i)) / count, d: 0.3 * (i + 1) + 0.05, tone: steps, kind: 'plaster', level: i ? MIDDLE : ALWAYS })
    const z = -depth
    if (fanlight || rise) this.glass(x, lo + h, z, w, full - h, { goods: 'lobby', depth: 2.5 })
    this.box({ x, y: lo + h - 0.03, z, w, h: 0.08, d: 0.09, tone: colour, faces: 'ftb', level: MIDDLE })
    for (const s of pair) this.box({ x: x + s * (w / 2 - 0.04), y: lo, z, w: 0.08, h: full - rise, d: 0.09, tone: colour, faces: 'flr', level: MIDDLE })
    if (surround != null) {
      for (const s of pair) this.box({ x: x + s * (w / 2 + 0.105), y: lo, w: 0.23, h: full - rise, d: 0.09, tone: surround, faces: 'flr' })
      if (rise) this.ring({ x, y: lo + full - rise, r: w / 2, t: 0.22, out: 0.09, tone: surround })
      else this.box({ x, y: lo + full, w: w + 0.6, h: 0.24, d: 0.13, tone: surround })
    }
    const leaf = w / leaves
    if (style === 'glass') this.glass(x, lo, z, w, h, { goods, depth: 3.2, near: false })
    else this.sheet(x, lo, z, w, h, colour, ALWAYS, style === 'wood' ? 'wood' : 'metal')
    for (let i = 0; i < leaves; i++) {
      const u = x - w / 2 + (i + 0.5) * leaf,
        hand = u + (leaves > 1 ? (i ? -1 : 1) : 1) * (leaf / 2 - 0.13)
      if (style === 'glass') {
        for (const s of pair) this.sheet(u + s * (leaf / 2 - 0.03), lo, z + 0.03, 0.06, h, colour, MIDDLE, 'metal')
        this.sheet(u, lo, z + 0.035, leaf, 0.2, colour, MIDDLE, 'metal')
      } else {
        const rows = style === 'wood' ? [[0.12, 0.62], [0.86, 0.5], [1.48, h - 1.62]] : [[0.12, h - 0.24]]
        for (const [v, t] of rows) {
          this.box({ x: u, y: lo + v, z, w: leaf - 0.22, h: t, d: 0.035, tone: colour, faces: 'flrt', kind: style === 'wood' ? 'wood' : 'metal', level: NEAR })
          this.sheet(u, lo + v + 0.05, z + 0.037, leaf - 0.34, t - 0.1, style === 'wood' ? 'bronze' : colour, NEAR, style === 'wood' ? 'wood' : 'metal')
        }
        if (leaves > 1 && i) this.sheet(u - leaf / 2, lo, z + 0.02, 0.025, h, 'darkBasalt', MIDDLE)
      }
      this.box({ x: hand, y: lo + 0.85, z: z + 0.04, w: 0.03, h: 0.45, d: 0.05, tone: 'brass', kind: 'metal', level: NEAR })
    }
  }

  // y is where the cloth meets the wall. style: 'straight' or 'round'
  awning({ x, y, w = 3, out = 1.2, drop = 0.55, tone: colour = 'wine', stripe = null, valance = 0.22, style = 'straight' }) {
    need({ x, y }, ['x', 'y'], 'An awning')
    if (this.kit.pen.dry) return
    const curve = style === 'round' ? [0, 1, 2, 3, 4].map((i) => [Math.sin((i * Math.PI) / 8) * out, (Math.cos((i * Math.PI) / 8) - 1) * drop]) : [[0.03, 0], [out, -drop]]
    const n = stripe == null ? 1 : Math.max(2, Math.round(w / 0.26))
    const o = { kind: 'cloth' }
    for (let i = 0; i < n; i++) {
      const l = x - w / 2 + (i * w) / n,
        r = l + w / n,
        c = i % 2 ? stripe : colour
      for (let j = 1; j < curve.length; j++) {
        const [a, v] = curve[j - 1],
          [b, t] = curve[j]
        this.quad([[l, y + t, b], [r, y + t, b], [r, y + v, a], [l, y + v, a]], c, { ...o, shade: 0.93 })
      }
      const low = y - drop
      this.quad([[l, low - valance, out], [r, low - valance, out], [r, low, out], [l, low, out]], c, o)
    }
    for (const s of pair) {
      const u = x + (s * w) / 2
      for (let j = 1; j < curve.length; j++) {
        const [a, v] = curve[j - 1],
          [b, t] = curve[j]
        this.quad([[u, y - drop, a], [u, y - drop, b], [u, y + t, b], [u, y + v, a]], colour, { ...o, level: MIDDLE })
      }
      this.box({ x: u - s * 0.02, y: y - drop - 0.02, w: 0.025, h: 0.025, d: out, tone: 'iron', level: NEAR })
    }
  }
  // style: 'lantern', 'globe' or 'spot'
  lamp({ x, y, style = 'lantern', tone: colour = 'iron' }) {
    need({ x, y }, ['x', 'y'], 'A lamp')
    if (!['lantern', 'globe', 'spot'].includes(style)) throw new Error('Unknown lamp "' + style + '"')
    if (this.kit.pen.dry) return
    if (style === 'spot') {
      this.box({ x, y, w: 0.05, h: 0.05, d: 0.42, tone: colour, level: MIDDLE })
      this.box({ x, y: y - 0.1, z: 0.36, w: 0.2, h: 0.12, d: 0.16, tone: colour, level: MIDDLE })
      this.quad([[x - 0.08, y - 0.105, 0.38], [x + 0.08, y - 0.105, 0.38], [x + 0.08, y - 0.105, 0.5], [x - 0.08, y - 0.105, 0.5]], 0xffe2ad, { kind: 'glow', level: MIDDLE })
      return
    }
    this.box({ x, y: y + 0.05, w: 0.12, h: 0.3, d: 0.03, tone: colour, level: NEAR })
    this.box({ x, y: y + 0.36, w: 0.035, h: 0.035, d: 0.3, tone: colour, level: MIDDLE })
    if (style === 'globe') {
      const s = this.spot(x, 0.3)
      s.Y = this.Y
      for (const [v, a, b, t] of [[y - 0.02, 0.05, 0.13, 0.08], [y + 0.06, 0.13, 0.13, 0.1], [y + 0.16, 0.13, 0.05, 0.08]]) s.post({ y: v, r: a, top: b, h: t, sides: 8, tone: 0xfff0cf, kind: 'glow', level: MIDDLE })
      return
    }
    this.box({ x, y, z: 0.21, w: 0.18, h: 0.28, d: 0.18, tone: 0xffe2ad, kind: 'glow', faces: 'flr', level: MIDDLE })
    this.box({ x, y: y + 0.28, z: 0.17, w: 0.26, h: 0.05, d: 0.26, tone: colour, level: MIDDLE })
    this.box({ x, y: y - 0.04, z: 0.19, w: 0.22, h: 0.04, d: 0.22, tone: colour, faces: 'flrb', level: MIDDLE })
    for (const s of pair) this.box({ x: x + s * 0.09, y, z: 0.37, w: 0.02, h: 0.28, d: 0.025, tone: colour, faces: 'flr', level: NEAR })
  }
  aircon({ x, y, tone: colour = 0xe6e3da }) {
    need({ x, y }, ['x', 'y'], 'An air conditioner')
    if (this.kit.pen.dry) return
    this.box({ x, y, z: 0.1, w: 0.82, h: 0.56, d: 0.3, tone: colour, level: MIDDLE, faces: 'flrtb' })
    this.disc({ x: x - 0.12, y: y + 0.28, z: 0.405, r: 0.22, tone: 0x5b5e5f, upright: true, level: NEAR })
    this.disc({ x: x - 0.12, y: y + 0.28, z: 0.41, r: 0.06, tone: colour, upright: true, level: NEAR })
    for (let i = 0; i < 4; i++) this.sheet(x + 0.27, y + 0.12 + i * 0.09, 0.405, 0.16, 0.03, 0x8d8f8c, NEAR)
    for (const s of pair) this.box({ x: x + s * 0.3, y: y - 0.05, w: 0.04, h: 0.05, d: 0.42, tone: 'steel', level: NEAR })
  }
  // A rain pipe down the wall.
  pipe({ x, from = 0.15, to = this.height - 0.3, tone: colour = 'steel' }) {
    need({ x }, ['x'], 'A pipe')
    this.box({ x, y: from, z: 0.04, w: 0.11, h: to - from, d: 0.1, tone: colour, kind: 'metal', faces: 'flr', level: MIDDLE })
    this.box({ x, y: from - 0.1, z: 0.04, w: 0.12, h: 0.12, d: 0.22, tone: colour, kind: 'metal', level: NEAR })
  }
}

// The parts of a rectangle that no opening covers.
export function around({ l, r, lo, hi }, holes) {
  const ys = [...new Set([lo, hi, ...holes.flatMap((q) => [q.lo, q.hi])])].filter((y) => y >= lo && y <= hi).sort((a, b) => a - b)
  const done = []
  let open = []
  for (let i = 1; i < ys.length; i++) {
    const [a, b] = [ys[i - 1], ys[i]]
    if (b - a < 1e-6) continue
    const free = []
    let x = l
    for (const q of holes.filter((q) => q.lo < b - 1e-6 && q.hi > a + 1e-6).sort((p, q) => p.l - q.l)) {
      if (q.l > x + 1e-6) free.push([x, Math.min(q.l, r)])
      x = Math.max(x, q.r)
    }
    if (r > x + 1e-6) free.push([x, r])
    // Carry a piece on upwards while it keeps its width.
    const next = []
    for (const [u, v] of free) {
      const same = open.find((p) => p.l === u && p.r === v)
      if (same) {
        same.hi = b
        next.push(same)
      } else next.push({ l: u, r: v, lo: a, hi: b })
    }
    done.push(...open.filter((p) => !next.includes(p)))
    open = next
  }
  return done.concat(open)
}

// What build() receives.
export class Kit {
  constructor({ net, elevation, pen = new Pen(), find }) {
    Object.assign(this, { net, elevation, pen, find })
    this.levels = { ALWAYS, MIDDLE, NEAR, FAR, CAST }
    this.solids = []
    this.trees = []
    this.lanterns = []
    this.cars = []
    this.doors = []
    this.walls = []
  }
  // The wall of a mapped building: its id (or "id,x,z") and the wall number.
  wall(id, k) {
    const w = this.find(this, id, k)
    this.walls.push(w)
    return w
  }
  // A wall of your own between two points, left to right seen from its front.
  line(from, to, height) {
    const [a, b] = [from, to].map(([x, z]) => ({ x, z }))
    const w = new Wall(this, a, b, { base: Math.max(this.elevation(a.x, a.z), this.elevation(b.x, b.z)), height })
    this.walls.push(w)
    return w
  }
  // A place on the pavement. look: the compass direction you face, 0 north, 90 east.
  ground(x, z, look = 0) {
    return new Spot(this, x, z, look)
  }
  finish() {
    for (const w of this.walls) w.finish()
    this.walls = []
  }
}
