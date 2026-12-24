// Small tools for building cars out of single batches. Every vertex carries its
// colour and its finish (metal, roughness, 1 for body paint), so a whole car can
// be drawn at once and still have chrome, rubber, leather and lacquer.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const at = new T.Vector3(),
  up = new T.Vector3(),
  turn = new T.Matrix3(),
  rgb = new T.Color(),
  still = new T.Matrix4()
export class Batch {
  constructor(alpha = false) {
    this.alpha = alpha
    this.pos = []
    this.normal = []
    this.rgb = []
    this.finish = []
    this.idx = []
  }
  // look: color, metal, rough, kind (1 paint), alpha, inside: the back of a
  // panel, seen from the seats. keep(a, b, c) can leave triangles out.
  add(g, look, matrix = still, keep) {
    const { position, normal } = g.attributes,
      start = this.pos.length / 3
    turn.getNormalMatrix(matrix)
    const given = look.color === null ? g.attributes.color : null,
      done = look.finish === null ? g.attributes.finish : null
    if (!given) rgb.set(look.color)
    const s = look.inside ? -1 : 1
    for (let i = 0; i < position.count; i++) {
      at.fromBufferAttribute(position, i).applyMatrix4(matrix)
      up.fromBufferAttribute(normal, i).applyNormalMatrix(turn)
      if (look.inside) at.addScaledVector(up, -0.014)
      this.pos.push(at.x, at.y, at.z)
      this.normal.push(up.x * s, up.y * s, up.z * s)
      if (given) rgb.fromBufferAttribute(given, i)
      this.rgb.push(rgb.r, rgb.g, rgb.b)
      if (this.alpha) this.rgb.push(look.alpha ?? 1)
      else if (done) this.finish.push(done.getX(i), done.getY(i), done.getZ(i))
      else this.finish.push(look.metal ?? 0, look.rough ?? 0.6, look.kind ?? 0)
    }
    const flip = matrix.determinant() < 0 !== !!look.inside,
      n = g.index?.count ?? position.count
    for (let i = 0; i < n; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => start + (g.index ? g.index.getX(i + k) : i + k))
      if (keep && !keep(this.pos, a * 3, b * 3, c * 3)) continue
      this.idx.push(a, flip ? c : b, flip ? b : c)
    }
    return this
  }
  // Flat faces from corner points, each with its own normal.
  face(points, look) {
    const g = new T.BufferGeometry(),
      list = []
    for (let i = 1; i + 1 < points.length; i++) list.push(...points[0], ...points[i], ...points[i + 1])
    g.setAttribute('position', new T.Float32BufferAttribute(list, 3))
    g.computeVertexNormals()
    return this.add(g, look)
  }
  box(look, x, y, z, w, h, d, { rx = 0, ry = 0, rz = 0, r = 0 } = {}) {
    const g = r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new T.BoxGeometry(w, h, d)
    return this.add(g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z), look)
  }
  // A moulding along a line, w wide and h proud of the panel. out: away from it.
  ribbon(look, path, out, w, h = 0.006) {
    const o = new T.Vector3(...out).normalize(),
      rows = path.map((p, i) => {
        const a = path[Math.max(0, i - 1)],
          b = path[Math.min(path.length - 1, i + 1)]
        const side = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(o).normalize().multiplyScalar(w / 2)
        const lip = Math.min(h, w * 0.3) / (w / 2)
        return [
          [-1, -0.004],
          [-1 + lip, h],
          [1 - lip, h],
          [1, -0.004],
        ].map(([k, d]) => [p[0] + side.x * k + o.x * d, p[1] + side.y * k + o.y * d, p[2] + side.z * k + o.z * d])
      })
    for (let i = 1; i < rows.length; i++)
      for (let k = 0; k < 3; k++) this.face([rows[i - 1][k], rows[i - 1][k + 1], rows[i][k + 1], rows[i][k]], look)
    for (const [row, order] of [
      [rows[0], [0, 3, 2, 1]],
      [rows.at(-1), [0, 1, 2, 3]],
    ])
      this.face(order.map((k) => row[k]), look)
    return this
  }
  // A tube between two points with round ends.
  limb(look, a, b, r, r2 = r) {
    const from = new T.Vector3(...a),
      to = new T.Vector3(...b),
      way = to.clone().sub(from),
      long = way.length()
    const m = new T.Matrix4().compose(
      from.clone().add(to).multiplyScalar(0.5),
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), way.normalize()),
      new T.Vector3(1, 1, 1),
    )
    this.add(new T.CylinderGeometry(r2, r, long, 10, 1, true), look, m)
    this.ball(look, ...a, r)
    return this.ball(look, ...b, r2)
  }
  ball(look, x, y, z, rx, ry = rx, rz = rx, detail = 12) {
    return this.add(new T.SphereGeometry(1, detail, Math.ceil(detail * 0.7)).scale(rx, ry, rz).translate(x, y, z), look)
  }
  // A ring or a lens looking along z.
  ring(look, x, y, z, r, tube, s = 1) {
    return this.add(new T.TorusGeometry(r, tube, 6, 28).scale(1, 1, s).translate(x, y, z), look)
  }
  geometry() {
    const g = new T.BufferGeometry()
    g.setIndex(this.idx)
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.normal, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.rgb, this.alpha ? 4 : 3))
    if (!this.alpha) g.setAttribute('finish', new T.Float32BufferAttribute(this.finish, 3))
    g.computeBoundingSphere()
    return g
  }
}
export const looks = {
  paint: { color: 0xffffff, metal: 0.34, rough: 0.24, kind: 1 },
  chrome: { color: 0xdfe3e6, metal: 0.96, rough: 0.14 },
  satin: { color: 0x9ba1a7, metal: 0.86, rough: 0.34 },
  black: { color: 0x101215, metal: 0.1, rough: 0.3 },
  rubber: { color: 0x17181a, metal: 0, rough: 0.82 },
  gap: { color: 0x08090a, metal: 0, rough: 0.9 },
  dark: { color: 0x1c1f23, metal: 0, rough: 0.78 },
  cloth: { color: 0x34383e, metal: 0, rough: 0.94 },
  lining: { color: 0x8d8a84, metal: 0, rough: 0.96, inside: true },
  mirror: { color: 0xc7d4dd, metal: 1, rough: 0.05 },
  amber: { color: 0xf08a1c, metal: 0, rough: 0.22 },
  ruby: { color: 0xa3131b, metal: 0.05, rough: 0.2 },
  clear: { color: 0xe9eef0, metal: 0, rough: 0.12 },
}
const seatLooks = [
  { color: 0x24272b, metal: 0, rough: 0.72 },
  { color: 0x8a7358, metal: 0, rough: 0.7 },
  { color: 0x4a4e54, metal: 0, rough: 0.92 },
]
// Seats, dashboard and wheel, laid out around the steering wheel.
export function cabin(batch, [x, y, z], { rear = true, wide = 1.36, tone = 0, long = 1.62, old = false, low = false } = {}) {
  const seat = seatLooks[tone],
    { dark, cloth, satin, black } = looks
  for (const s of [-1, 1]) {
    batch.box(seat, s * x, y - 0.42, z - 0.46, 0.48, 0.15, 0.52, { r: 0.05, rx: -0.09 })
    batch.box(seat, s * x, y - 0.1, z - 0.79, 0.46, 0.62, 0.13, { r: 0.05, rx: -0.2 })
    if (old) continue
    batch.box(seat, s * x, y + 0.29, z - 0.87, 0.25, 0.15, 0.08, { r: 0.035, rx: -0.12 })
    for (const k of [-1, 1]) batch.box(satin, s * x + k * 0.06, y + 0.2, z - 0.86, 0.012, 0.08, 0.012)
  }
  if (rear) {
    batch.box(seat, 0, y - 0.4, z - 1.34, wide - 0.14, 0.15, 0.48, { r: 0.05 })
    batch.box(seat, 0, y - (old ? 0.17 : 0.1), z - long, wide - 0.14, old ? 0.46 : 0.58, 0.13, { r: 0.05, rx: -0.2 })
    if (!old && !low) for (const s of [-1, 1]) batch.box(seat, s * x, y + 0.24, z - long - 0.05, 0.25, 0.12, 0.07, { r: 0.03 })
  }
  batch.box(cloth, 0, y - 0.56, z - 0.65, wide, 0.05, 2.3)
  batch.box(dark, 0, y - 0.05, z + 0.36, wide, 0.2, 0.4, { r: 0.06 })
  batch.box(black, x, y + 0.055, z + 0.27, 0.34, 0.09, 0.2, { r: 0.03 })
  if (old) {
    for (const k of [-0.09, 0.02, 0.11]) batch.ring(looks.chrome, x + k, y + 0.055, z + 0.168, 0.036, 0.005)
    batch.box(looks.chrome, 0, y - 0.03, z + 0.155, wide - 0.1, 0.012, 0.01)
  } else {
    batch.box({ color: 0x16324b, metal: 0.2, rough: 0.12 }, 0, y + 0.04, z + 0.2, 0.27, 0.15, 0.02, { r: 0.01, rx: -0.2 })
    batch.box(dark, 0, y - 0.32, z - 0.35, 0.2, 0.2, 0.9, { r: 0.04 })
  }
  // The wheel leans towards the driver.
  const tilt = new T.Matrix4().makeRotationX(0.42).setPosition(x, y, z)
  batch.add(new T.TorusGeometry(old ? 0.195 : 0.18, old ? 0.011 : 0.016, 8, 26), old ? looks.dark : black, tilt)
  batch.add(new T.CylinderGeometry(0.052, 0.06, 0.05, 14).rotateX(Math.PI / 2), black, tilt)
  for (const a of old ? [0.2, 2.94] : [0, Math.PI, -Math.PI / 2])
    batch.add(new T.BoxGeometry(0.15, 0.026, 0.014).translate(0.09, 0, 0).rotateZ(a), old ? looks.satin : black, tilt)
  batch.limb(dark, [x, y - 0.03, z + 0.05], [x, y - 0.14, z + 0.27], 0.03)
}
const skins = [0xd6a47e, 0xc58f69, 0xe0b594, 0xb98260],
  hairs = [0x17130f, 0x241a13, 0x3b2a1d, 0x8b8883, 0x120f0e, 0x50341f],
  shirts = [0x2b3546, 0xe4e1d8, 0x7c2329, 0x40565a, 0x1c1d20, 0xb08a4f, 0x5b6f8f, 0x6a7350]
// Somebody at the wheel, or beside it. seed picks who.
export function sitter(batch, seed, [x, y, z], { driving = true, hero = false } = {}) {
  const pick = (list, k) => list[Math.floor(Math.abs(Math.sin(seed * 12.9 + k * 78.2) * 43758.5)) % list.length]
  const skin = { color: hero ? 0xd9a682 : pick(skins, 1), rough: 0.62 },
    hair = { color: hero ? 0x1b1410 : pick(hairs, 2), rough: 0.85 },
    shirt = { color: hero ? 0xe8e4dc : pick(shirts, 3), rough: 0.9 }
  const long = !hero && pick([0, 0, 1], 4),
    cap = !hero && !long && pick([0, 0, 0, 1], 5)
  const h = y + 0.3,
    back = z - 0.6
  batch.ball(shirt, x, y - 0.1, back - 0.03, 0.185, 0.3, 0.125)
  batch.ball(shirt, x, y + 0.09, back - 0.02, 0.222, 0.1, 0.105)
  batch.limb(skin, [x, y + 0.15, back], [x, h - 0.05, back + 0.02], 0.048)
  batch.ball(skin, x, h, back + 0.035, 0.074, 0.103, 0.088, 14)
  batch.ball(skin, x, h - 0.012, back + 0.125, 0.014, 0.022, 0.016, 6)
  for (const s of [-1, 1]) {
    batch.ball(skin, x + s * 0.076, h - 0.005, back + 0.025, 0.012, 0.026, 0.018, 6)
    batch.ball({ color: 0x0c0c0d, rough: 0.2 }, x + s * 0.03, h + 0.012, back + 0.112, 0.012, 0.009, 0.01, 6)
    batch.box(hair, x + s * 0.031, h + 0.036, back + 0.113, 0.034, 0.008, 0.012)
  }
  batch.box({ color: 0x9d5a4c, rough: 0.6 }, x, h - 0.047, back + 0.112, 0.042, 0.008, 0.012)
  batch.ball(hair, x, h + 0.034, back + 0.012, 0.083, 0.088, 0.092, 14)
  if (long) {
    batch.ball(hair, x, h - 0.05, back - 0.035, 0.086, 0.135, 0.062)
  } else if (cap) {
    batch.ball(shirt, x, h + 0.052, back + 0.018, 0.088, 0.074, 0.098, 14)
    batch.box(shirt, x, h + 0.052, back + 0.135, 0.13, 0.012, 0.1, { r: 0.006 })
  } else if (hero) batch.ball({ color: 0xb8213a, rough: 0.8 }, x, h + 0.05, back + 0.014, 0.088, 0.078, 0.097, 14)
  if (hero) for (const k of [0.02, -0.06]) batch.ball({ color: 0xb8213a, rough: 0.9 }, x, y + k, back - 0.02, 0.2 + k * 0.2, 0.012, 0.118)
  for (const s of [-1, 1]) {
    const elbow = driving ? [x + s * 0.265, y - 0.14, z - 0.33] : [x + s * 0.24, y - 0.2, z - 0.48],
      hand = driving ? [x + s * 0.165, y + 0.045, z - 0.03] : [x + s * 0.09, y - 0.27, z - 0.24]
    batch.limb(shirt, [x + s * 0.2, y + 0.09, back], elbow, 0.052, 0.042)
    batch.limb(shirt, elbow, hand.map((v, i) => elbow[i] + (v - elbow[i]) * 0.6), 0.042, 0.036)
    batch.limb(skin, hand.map((v, i) => elbow[i] + (v - elbow[i]) * 0.6), hand, 0.031, 0.027)
    batch.ball(skin, ...hand, 0.036, 0.042, 0.034, 8)
    batch.limb({ color: 0x262a33, rough: 0.9 }, [x + s * 0.09, y - 0.3, z - 0.58], [x + s * 0.13, y - 0.27, z - 0.14], 0.074, 0.06)
  }
}
