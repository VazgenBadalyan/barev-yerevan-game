// Shapes for the metro train. Every corner of a shape remembers what it is made of: its
// colour (which the livery may change), how it shines, which picture lies on it and whether
// it moves with a door or a wheel. So a whole car is one mesh, and trains in other colours
// share all of its shapes.
import * as T from 'three'
import { heap } from './outingKit.js'

const { PI, abs, cos, sin, max, min, hypot, round } = Math

// What moves: the leaves of the doors on the right (+x) and on the left, and the wheels.
export const moves = { still: 0, rightBack: 1, rightOn: 2, leftBack: 3, leftOn: 4, wheel: 5, plate: 6 }
// What shines only sometimes. The ones at the rear end of a car count on from here by five.
// crew is no lamp: it is the driver, who only sits in the first cab.
export const lamps = { none: 0, doors: 1, head: 2, tail: 3, sign: 4, cab: 5, crew: 6 }

// The car in metres: the floor is y 0, its middle z 0.
export const size = {
  half: 1.355, inner: 1.25, end: 9.4, pitch: 19.2, leaf: 0.69, top: 1.88, travel: 0.605,
  doors: [-6.9, -2.3, 2.3, 6.9], bays: [-4.6, 0, 4.6],
  // Windows: along the car, up, and how round their corners are.
  window: [-0.8, 1, 0.8, 1.8, 0.12], leafWindow: [0.165, 1, 0.535, 1.82, 0.12], endWindow: [8.3, 1, 8.95, 1.85, 0.14],
  bulkhead: 7.62,
}
// The outline of the body from the lower edge to the middle of the roof.
const outline = [[1.325, -0.22], [1.35, -0.14], [1.355, 0.1], [1.355, 1], [1.346, 1.6], [1.327, 1.97], [1.3, 2.06], [1.25, 2.125], [1.14, 2.2], [0.95, 2.29], [0.68, 2.372], [0.36, 2.43], [0, 2.45]]
const run = [-0.22]
outline.forEach(([x, y], i) => i && run.push(run[i - 1] + hypot(x - outline[i - 1][0], y - outline[i - 1][1])))
export const roofEdge = run[5], roofTop = run.at(-1)
// The place on the body at a length s along that outline, and where it looks to.
export function body(s) {
  let i = run.findIndex((q, k) => k + 1 === run.length || s <= run[k + 1])
  i = min(max(0, i), run.length - 2)
  const t = (s - run[i]) / (run[i + 1] - run[i]), way = (k) => {
    const a = outline[max(0, k - 1)], b = outline[min(outline.length - 1, k + 1)], l = hypot(b[0] - a[0], b[1] - a[1])
    return k === outline.length - 1 ? [0, 1] : [(b[1] - a[1]) / l, (a[0] - b[0]) / l]
  }
  const m = way(i), n = way(i + 1), nx = m[0] + (n[0] - m[0]) * t, ny = m[1] + (n[1] - m[1]) * t, l = hypot(nx, ny)
  return { x: outline[i][0] + (outline[i + 1][0] - outline[i][0]) * t, y: outline[i][1] + (outline[i + 1][1] - outline[i][1]) * t, nx: nx / l, ny: ny / l }
}
export const bodyAt = (y) => body(y)
// The long picture lies along the car: across it the outline, along it 4.6 metres.
export const longAt = (s, z) => [(s + 0.3) / 3.9, z / 4.6]

// A heap of shapes in looks: { slot or colour, rough, metal, map (1 a picture of the sheet,
// 2 the long picture), wave, self (shines by itself), lamp, dark }.
export function pile(options) {
  const k = heap(options), one = {}, looks = [], known = new Map()
  const index = (look) => known.get(look) ?? (known.set(look, looks.length), looks.push(look) - 1)
  const self = {
    k, looks, move: 0,
    dye: (look, shade = 1) => new T.Color().setRGB(index(look), shade, self.move, T.LinearSRGBColorSpace),
    into: (...q) => (k.into(...q), self),
    out: () => (k.out(), self),
    box: (look, x, y, z, w, h, d, { shade, ...more } = {}) => (k.box(one, x, y, z, w, h, d, { ...more, colour: self.dye(look, shade) }), self),
    rod: (look, x0, y0, z0, x1, y1, z1, r, { shade, ...more } = {}) => (k.rod(one, x0, y0, z0, x1, y1, z1, r, { ...more, colour: self.dye(look, shade) }), self),
    add: (look, g, x = 0, y = 0, z = 0, { shade, ...more } = {}) => (k.add(one, g, x, y, z, { ...more, colour: self.dye(look, shade) }), self),
    // Both sides of the car: the same shapes again as in a mirror.
    both(draw) {
      draw(1)
      k.into(0, 0, 0, { s: [-1, 1, 1] })
      draw(-1)
      k.out()
      return self
    },
    // The four numbers for each corner are packed as small as they can be.
    done(light) {
      const group = k.done(null, light), g = group.children[0]?.geometry
      if (!g) return null
      const mark = g.attributes.color.array, n = mark.length / 3, finish = new Uint8Array(n * 4), kind = new Uint8Array(n * 4), slot = new Uint16Array(n), shade = new Float32Array(n)
      for (let i = 0; i < n; i++) {
        const q = looks[(slot[i] = round(mark[i * 3]))]
        shade[i] = mark[i * 3 + 1]
        finish.set([255 * (q.rough ?? 0.5), 255 * (q.metal ?? 0), 255 * (q.wave ?? 0), min(255, 60 * (q.self ?? 0))], i * 4)
        kind.set([q.map ?? 0, mark[i * 3 + 2], q.lamp ?? 0, 255 * (q.dark ?? 0)], i * 4)
      }
      g.deleteAttribute('color')
      g.setAttribute('finish', new T.BufferAttribute(finish, 4, true))
      g.setAttribute('kind', new T.BufferAttribute(kind, 4))
      return { g, slot, shade, looks }
    },
  }
  return self
}
// Paints finished shapes: names of slots become colours. Everything else is shared.
const ink = new T.Color()
export function dyed(parts, colours) {
  parts = parts.filter(Boolean)
  const count = parts.reduce((n, q) => n + q.slot.length, 0), tone = new Uint8Array(count * 4), names = ['position', 'normal', 'uv', 'glow', 'finish', 'kind']
  let at = 0
  for (const { slot, shade, looks } of parts) {
    const table = looks.map((q) => {
      ink.set(q.slot ? colours[q.slot] ?? 0xff00ff : q.colour ?? 0xffffff)
      return [ink.r, ink.g, ink.b]
    })
    for (let i = 0; i < slot.length; i++, at += 4) {
      const c = table[slot[i]]
      // Kept as square roots: dark colours need the finer steps.
      for (let j = 0; j < 3; j++) tone[at + j] = min(255, 255 * Math.sqrt(max(0, c[j] * shade[i])) + 0.5)
      tone[at + 3] = 255
    }
  }
  const g = joinedShapes(parts.map((q) => q.g), names)
  g.setAttribute('tone', new T.BufferAttribute(tone, 4, true))
  return g
}
function joinedShapes(list, names) {
  const g = new T.BufferGeometry()
  if (list.length === 1) {
    for (const name of names) if (list[0].attributes[name]) g.setAttribute(name, list[0].attributes[name])
    return g.setIndex(list[0].index)
  }
  for (const name of names) {
    const all = list.map((q) => q.attributes[name])
    if (!all[0]) continue
    const out = new all[0].array.constructor(all.reduce((n, a) => n + a.array.length, 0))
    let at = 0
    for (const a of all) {
      out.set(a.array, at)
      at += a.array.length
    }
    g.setAttribute(name, new T.BufferAttribute(out, all[0].itemSize, all[0].normalized))
  }
  const count = list.reduce((n, q) => n + q.attributes.position.count, 0), index = new (count > 65535 ? Uint32Array : Uint16Array)(list.reduce((n, q) => n + q.index.count, 0))
  let at = 0, base = 0
  for (const q of list) {
    const { array } = q.index
    for (let i = 0; i < array.length; i++) index[at++] = array[i] + base
    base += q.attributes.position.count
  }
  return g.setIndex(new T.BufferAttribute(index, 1))
}
// The same shape turned by half a round, or moved.
// rear: its lamps are the ones at the end of the train.
export function placed(part, { x = 0, y = 0, z = 0, turn = 0, rear = false } = {}) {
  const g = part.g.clone().applyMatrix4(new T.Matrix4().makeRotationY(turn).setPosition(x, y, z))
  if (abs(turn - PI) < 0.01) {
    // What was the right side is the left one now, and doors slide the other way.
    const { array } = g.attributes.kind
    for (let i = 1; i < array.length; i += 4) if (array[i] > 0 && array[i] < 5) array[i] = 5 - array[i]
  }
  if (rear) {
    const { array } = g.attributes.kind
    for (let i = 2; i < array.length; i += 4) if (array[i] > 1) array[i] += 5
  }
  return { ...part, g }
}

// ------------------------------------------------------------------ surfaces
// Collects corners and turns every face to the side its corners look to.
export function surface() {
  const p = [], n = [], uv = [], idx = [], self = {
    at: (i) => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]],
    dot(q, m, u = [0, 0]) {
      p.push(...q)
      n.push(...m)
      uv.push(...u)
      return p.length / 3 - 1
    },
    face(a, b, c) {
      const v = (i, j) => p[i * 3 + j], ux = v(b, 0) - v(a, 0), uy = v(b, 1) - v(a, 1), uz = v(b, 2) - v(a, 2), wx = v(c, 0) - v(a, 0), wy = v(c, 1) - v(a, 1), wz = v(c, 2) - v(a, 2)
      const x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx
      if (hypot(x, y, z) < 1e-9) return self
      let s = 0
      for (const i of [a, b, c]) s += n[i * 3] * x + n[i * 3 + 1] * y + n[i * 3 + 2] * z
      s >= 0 ? idx.push(a, b, c) : idx.push(a, c, b)
      return self
    },
    quad: (a, b, c, d) => self.face(a, b, c).face(a, c, d),
    // Rows of corners that belong together.
    weave(rows, round_ = false) {
      for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < rows[i].length + (round_ ? 1 : 0); j++) {
        const k = (j + 1) % rows[i].length
        self.quad(rows[i][j], rows[i][k], rows[i + 1][k], rows[i + 1][j])
      }
      return self
    },
    get shape() {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      return g.setIndex(idx)
    },
  }
  return self
}
// A net over f(u, v) → { p, uv }, normals from its neighbours. us and vs: where the lines run.
export function net(us, vs, f, { flip = false } = {}) {
  const s = surface(), e = 1e-3, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
  const rows = us.map((u) => vs.map((v) => {
    const q = f(u, v), a = sub(f(u + e, v).p, f(u - e, v).p), b = sub(f(u, v + e).p, f(u, v - e).p)
    let m = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
    const l = hypot(...m) * (flip ? -1 : 1) || 1
    return s.dot(q.p, q.n ?? m.map((c) => c / l), q.uv)
  }))
  return s.weave(rows).shape
}
export const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)

// The edge of a hole with round corners, anticlockwise from below on the right.
export function edge([u0, v0, u1, v1, r = 0], n = 4) {
  const out = [], corners = [[u1 - r, v0 + r, -PI / 2], [u1 - r, v1 - r, 0], [u0 + r, v1 - r, PI / 2], [u0 + r, v0 + r, PI]]
  for (const [x, y, from] of corners) for (let i = 0; i <= n; i++) {
    const a = from + (PI / 2) * (i / n)
    out.push([x + r * cos(a), y + r * sin(a), cos(a), sin(a)])
  }
  return out
}
// A sheet around a hole. at(u, v) → { p, n, uv }.
export function sheetWithHole([u0, v0, u1, v1], hole, at, { n = 4 } = {}) {
  const s = surface(), rim = edge(hole, n), put = (u, v) => {
    const q = at(u, v)
    return s.dot(q.p, q.n, q.uv)
  }
  const corner = [[u1, v0], [u1, v1], [u0, v1], [u0, v0]], outer = rim.map(([u, v], i) => {
    // One of the corners of the rim always looks at the corner of the sheet, or it would be cut.
    const c = Math.floor(i / (n + 1)), j = i % (n + 1), h = n >> 1, k = j <= h ? (0.5 * j) / h : 0.5 + (0.5 * (j - h)) / (n - h), [cu, cv] = corner[c], first = rim[c * (n + 1)], last = rim[c * (n + 1) + n]
    // Along the outer edge to its corner and on along the next one.
    const from = c % 2 ? [cu, first[1]] : [first[0], cv], to = c % 2 ? [last[0], cv] : [cu, last[1]]
    return k <= 0.5 ? [from[0] + (cu - from[0]) * k * 2, from[1] + (cv - from[1]) * k * 2] : [cu + (to[0] - cu) * (k * 2 - 1), cv + (to[1] - cv) * (k * 2 - 1)]
  })
  return s.weave([outer.map((q) => put(...q)), rim.map(([u, v]) => put(u, v))], true).shape
}
// The band between two edges with the same number of corners: a reveal, a rubber, a frame.
// at(u, v, k, nu, nv) with k 0 at the first and 1 at the last edge.
export function band(edges, at) {
  const s = surface()
  return s.weave(edges.map((q, k) => q.map(([u, v, nu, nv]) => {
    const o = at(u, v, k, nu, nv)
    return s.dot(o.p, o.n, o.uv)
  })), true).shape
}
// Frames, rubbers and reveals round a hole, one step after the other: [how far into the
// hole, how high above the sheet, look]. place(u, v, height) → point, turn(nu, nv, up) → normal.
export function frames(kit, hole, place, turn, list, n = 4) {
  const rim = ([i]) => edge([hole[0] + i, hole[1] + i, hole[2] - i, hole[3] - i, max(0.015, hole[4] - i)], n)
  for (let k = 0; k + 1 < list.length; k++) {
    const a = list[k], b = list[k + 1], din = b[0] - a[0], up = b[1] - a[1], l = hypot(din, up)
    kit.add(b[2], band([rim(a), rim(b)], (u, v, j, nu, nv) => ({ p: place(u, v, (j ? b : a)[1]), n: turn((nu * up) / l, (nv * up) / l, din / l) })))
  }
  return kit
}
// A flat pane with round corners.
export function pane(hole, at, { n = 4 } = {}) {
  const s = surface(), rim = edge(hole, n), put = (u, v) => {
    const q = at(u, v)
    return s.dot(q.p, q.n, q.uv)
  }
  const mid = put((hole[0] + hole[2]) / 2, (hole[1] + hole[3]) / 2), ring = rim.map(([u, v]) => put(u, v))
  ring.forEach((a, i) => s.face(mid, a, ring[(i + 1) % ring.length]))
  return s.shape
}

// A tube along points. Corners are bent with radius bend.
export function tube(points, r, { sides = 8, bend = 0, n = 4, caps = true } = {}) {
  let path = points.map((q) => new T.Vector3(...q))
  if (bend) path = path.flatMap((q, i) => {
    if (!i || i === path.length - 1) return [q]
    const a = path[i - 1].clone().sub(q), b = path[i + 1].clone().sub(q), d = min(bend, a.length() * 0.49, b.length() * 0.49)
    a.setLength(d).add(q)
    b.setLength(d).add(q)
    return steps(0, 1, n).map((t) => a.clone().multiplyScalar((1 - t) ** 2).addScaledVector(q, 2 * t * (1 - t)).addScaledVector(b, t * t))
  })
  const s = surface(), along = path.map((q, i) => path[min(i + 1, path.length - 1)].clone().sub(path[max(0, i - 1)]).normalize()), side = new T.Vector3(), up = new T.Vector3()
  side.set(abs(along[0].y) > 0.9 ? 1 : 0, abs(along[0].y) > 0.9 ? 0 : 1, 0).cross(along[0]).normalize()
  const rows = path.map((q, i) => {
    side.addScaledVector(along[i], -side.dot(along[i])).normalize()
    up.crossVectors(along[i], side)
    return Array.from({ length: sides }, (_, j) => {
      const a = (2 * PI * j) / sides, m = [side.x * cos(a) + up.x * sin(a), side.y * cos(a) + up.y * sin(a), side.z * cos(a) + up.z * sin(a)]
      return s.dot([q.x + m[0] * r, q.y + m[1] * r, q.z + m[2] * r], m)
    })
  })
  s.weave(rows, true)
  if (caps) for (const [i, t] of [[0, -1], [path.length - 1, 1]]) {
    const m = along[i].clone().multiplyScalar(t).toArray(), c = s.dot(path[i].toArray(), m), ring = rows[i].map((j) => s.dot(s.at(j), m))
    ring.forEach((a, j) => s.face(c, a, ring[(j + 1) % sides]))
  }
  return s.shape
}
