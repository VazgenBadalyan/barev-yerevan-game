// What stands on the shelves, tables and floors of the workshop: her round vases with the
// song, the pomegranate teapot, dented cups, wavy plates, bare white and grey pieces that
// wait for the kiln, moulds, jars, brushes, dried flowers, the orange bags.
//
// Hundreds of small things, but only one mesh for each kind of surface. Each of them asks
// once which windows it sees, and all its corners take their light from that answer.
import * as T from 'three'
import { phone } from './engine.js'
import { dice, painted } from './outingKit.js'
import { cardAt } from './brutentsPictures.js'
import { krunkOutline } from './vaseLetters.js'

const { PI, sin, cos, min, max, abs, round, hypot } = Math
const TAU = PI * 2, few = phone ? 0.55 : 1
const sides = (n) => max(5, round(n * few))

export const clay = { ivory: 0xf3efe6, bisque: 0xefe8df, raw: 0x918e8a, dry: 0xb9b4ab, plaster: 0xf0ede4, orange: 0xc4632b, navy: 0x1d2c5e }

// ---------------------------------------------------------------- shapes, each made once
const made = new Map()
const once = (name, make) => made.get(name) ?? made.set(name, make()).get(name)
export const forgetPieces = () => {
  for (const g of made.values()) g.dispose()
  made.clear()
}
const v2 = ([x, y]) => new T.Vector2(x, y)
const same = (p, a, b) => abs(p.getX(a) - p.getX(b)) + abs(p.getY(a) - p.getY(b)) + abs(p.getZ(a) - p.getZ(b)) < 1e-7
const solid = (p, list) => {
  const out = []
  for (let i = 0; i < list.length; i += 3) if (!same(p, list[i], list[i + 1]) && !same(p, list[i + 1], list[i + 2]) && !same(p, list[i + 2], list[i])) out.push(list[i], list[i + 1], list[i + 2])
  return out
}
// The corners of a shape, without the empty triangles that a lathe leaves in the middle.
const firm = (g) => (g.userData.firm ??= solid(g.attributes.position, g.index ? Array.from(g.index.array) : Array.from({ length: g.attributes.position.count }, (_, i) => i)))
// The same shape from afar: every second side, and only the points of the outline that one
// would miss. It uses the corners of the fine one, so the light on it stays.
const afar = (g) => (g.userData.afar ??= g.userData.thin?.(g) ?? firm(g))
function needed(points, slack = 0.0022) {
  const keep = new Set([0, points.length - 1])
  const look = (a, b) => {
    const [ax, ay] = points[a], [bx, by] = points[b], l = hypot(bx - ax, by - ay) || 1
    let far = slack, at = -1
    for (let i = a + 1; i < b; i++) {
      const [x, y] = points[i], d = l > 1e-6 ? abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / l : hypot(x - ax, y - ay)
      if (d > far) [far, at] = [d, i]
    }
    if (at < 0) return
    keep.add(at)
    look(a, at)
    look(at, b)
  }
  look(0, points.length - 1)
  return [...keep].sort((a, b) => a - b)
}
const lathe = (points, n) => {
  const g = new T.LatheGeometry(points.map(v2), n)
  g.userData.thin = () => {
    const by = n < 14 ? 1 : 2, rows = needed(points), step = Array.from({ length: Math.ceil(n / by) + 1 }, (_, i) => min(n, i * by)), out = []
    for (let i = 0; i < step.length - 1; i++) for (let j = 0; j < rows.length - 1; j++) {
      const a = step[i] * points.length + rows[j], b = step[i + 1] * points.length + rows[j], c = step[i + 1] * points.length + rows[j + 1], d = step[i] * points.length + rows[j + 1]
      out.push(a, b, d, c, d, b)
    }
    return solid(g.attributes.position, out)
  }
  return g
}
// The outline in equal steps along the wall, so that letters keep their height.
const even = (outline, n) => new T.SplineCurve(outline.map(v2)).getSpacedPoints(n).map((p) => [p.x, p.y])
const scaled = (outline, k) => outline.map(([x, y]) => [x * k, y * k])

// A turned shape whose wall is pressed in here and there, like the skin of a pomegranate.
function pressed(outline, around, rows, deep) {
  const n = around * 2, g = lathe(even(outline, rows * 2), n), p = g.attributes.position
  for (let i = 0; i <= n; i++) for (let j = 1; j < rows * 2; j++) {
    const at = i * (rows * 2 + 1) + j, out = (i % n) % 2 === (j >> 1) % 2 ? 1 + deep : 1 - deep, k = j % 2 ? out : 1
    p.setX(at, p.getX(at) * k)
    p.setZ(at, p.getZ(at) * k)
  }
  g.computeVertexNormals()
  return g
}
// Pinched by hand, no two sides alike, with a frilled edge.
function pinched(outline, n, seed, frill) {
  const g = lathe(even(outline, 14), n), p = g.attributes.position, last = 14
  for (let i = 0; i <= n; i++) for (let j = 0; j <= last; j++) {
    const at = i * (last + 1) + j, a = (i % n) / n * TAU
    const bump = 1 + 0.045 * sin(a * 5 + j * 1.7 + seed) + 0.03 * sin(a * 9 - j * 2.3 + seed * 2) + (j === last ? frill * sin(a * 7 + seed) : 0)
    p.setXYZ(at, p.getX(at) * bump, p.getY(at) + (j === last ? frill * 0.12 * sin(a * 4 + seed) : 0), p.getZ(at) * bump)
  }
  g.computeVertexNormals()
  return g
}
const bent = (points, r, n = 10, s = 6) => new T.TubeGeometry(new T.CatmullRomCurve3(points.map((q) => new T.Vector3(...q))), n, r, phone ? 4 : s)

// Dried stems with something at their ends. Colours lie in the shape.
function sprig({ stems, tall, spread, seed = 1, tips = 3, size = 0.01, leaf = false, stem = 0x8a7350, colours = [0xc9a45c], bend = 0.3, thick = 0.0012 }) {
  const r = dice(seed), p = [], n = [], c = [], idx = [], less = [], col = new T.Color(), a = new T.Vector3(), b = new T.Vector3(), side = new T.Vector3(), up = new T.Vector3()
  const corner = (v, q) => (p.push(v.x, v.y, v.z), n.push(q.x, q.y, q.z), c.push(col.r, col.g, col.b), p.length / 3 - 1)
  function twig(from, to, w) {
    up.copy(to).sub(from).normalize()
    side.set(up.z + 0.01, 0, -up.x).normalize()
    const other = new T.Vector3().crossVectors(up, side), base = []
    for (let k = 0; k < 3; k++) {
      const q = side.clone().multiplyScalar(cos((k / 3) * TAU)).addScaledVector(other, sin((k / 3) * TAU))
      base.push([corner(from.clone().addScaledVector(q, w), q), corner(to.clone().addScaledVector(q, w * 0.6), q)])
    }
    for (let k = 0; k < 3; k++) {
      const [q, s] = base[k], [u, v] = base[(k + 1) % 3]
      idx.push(q, u, s, u, v, s)
      if (!k) less.push(q, u, s, u, v, s)
    }
  }
  function dot(at, s) {
    const q = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((w) => corner(at.clone().add(new T.Vector3(...w).multiplyScalar(s)), new T.Vector3(...w)))
    for (const [i, j, k] of [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5]]) idx.push(q[i], q[j], q[k])
    for (const [i, j, k] of [[0, 2, 4], [1, 5, 2], [4, 3, 1], [5, 3, 0]]) less.push(q[i], q[j], q[k])
  }
  function blade(at, way, s) {
    const w = new T.Vector3(way.z, 0.3 * (r() - 0.5), -way.x).normalize(), q = new T.Vector3().crossVectors(w, way).normalize()
    if (q.y < 0) q.negate()
    const i = corner(at, q), j = corner(at.clone().addScaledVector(way, s * 0.5).addScaledVector(w, s * 0.28), q), k = corner(at.clone().addScaledVector(way, s), q), l = corner(at.clone().addScaledVector(way, s * 0.5).addScaledVector(w, -s * 0.28), q)
    idx.push(i, j, k, i, k, l)
    less.push(i, j, k, i, k, l)
  }
  for (let i = 0; i < round(stems * (phone ? 0.5 : 1)); i++) {
    const turn = r() * TAU, lean = r() ** 0.6 * spread, high = tall * (0.65 + r() * 0.35)
    a.set(0, 0, 0)
    b.set(cos(turn) * lean * 0.4, high * 0.55, sin(turn) * lean * 0.4)
    col.set(stem)
    twig(a, b, thick)
    const top = new T.Vector3(cos(turn) * lean * (1 + bend), high, sin(turn) * lean * (1 + bend))
    twig(b, top, thick * 0.8)
    for (let k = 0; k < tips; k++) {
      const along = leaf ? 0.25 + (k / tips) * 0.75 : 0.72 + r() * 0.28, from = b.clone().lerp(top, along), way = new T.Vector3(r() - 0.5, r() * 0.8, r() - 0.5).normalize()
      if (leaf) {
        col.set(colours[(r() * colours.length) | 0]).multiplyScalar(0.8 + r() * 0.4)
        blade(from, way, size * (0.7 + r() * 0.6))
      } else {
        const to = from.clone().addScaledVector(way, size * (2 + r() * 4))
        col.set(stem)
        twig(from, to, thick * 0.5)
        col.set(colours[(r() * colours.length) | 0]).multiplyScalar(0.8 + r() * 0.4)
        dot(to, size * (0.4 + r() * 0.35))
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  g.setIndex(idx)
  g.userData.afar = less
  return g
}

// Contact: where a thing touches a board no light gets in. One mesh for all of them.
function patches(stands) {
  const p = [], uv = [], c = [], idx = []
  for (const { x, y, z, w, d, dark, hangs, low } of stands) {
    if (hangs || low || min(w, d) < 0.012) continue
    const a = w * 1.06 + (w > 0.07 ? 0.01 : 0.02), b = d * 1.06 + (d > 0.07 ? 0.01 : 0.02), i = p.length / 3
    for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      p.push(x + s * a, y + 0.0012, z + t * b)
      uv.push(s * 0.5 + 0.5, t * 0.5 + 0.5)
      c.push(1, 1, 1, dark)
    }
    idx.push(i, i + 2, i + 1, i, i + 3, i + 2)
  }
  const g = new T.BufferGeometry(), map = painted(64, 64, (q) => {
    const soft = q.createRadialGradient(32, 32, 0, 32, 32, 32)
    for (const [at, k] of [[0, 0.62], [0.55, 0.56], [0.72, 0.34], [0.86, 0.12], [1, 0]]) soft.addColorStop(at, `rgba(22,20,24,${k})`)
    q.clearRect(0, 0, 64, 64)
    q.fillStyle = soft
    q.fillRect(0, 0, 64, 64)
  })
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('color', new T.Float32BufferAttribute(c, 4))
  g.setIndex(idx)
  const o = new T.Mesh(g, new T.MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthWrite: false }))
  o.name = 'patches'
  return o
}
// A block with soft edges: profile = [[share of the width, height, how light]].
function brick(w, d, profile, corner = 0.024) {
  const p = [], c = [], idx = [], round = phone ? 2 : 3, around = []
  for (let q = 0; q < 4; q++) for (let i = 0; i < round; i++) {
    const a = ((q + i / (round - 1)) * PI) / 2, sx = q === 0 || q === 3 ? 1 : -1, sz = q < 2 ? 1 : -1
    around.push([sx * (w / 2 - corner) + cos(a) * corner, sz * (d / 2 - corner) + sin(a) * corner])
  }
  const n = around.length, line = ([k, y, light]) => around.forEach(([x, z]) => (p.push(x * k, y, z * k), c.push(light, light, light)))
  profile.forEach(line)
  for (let j = 0; j < profile.length - 1; j++) for (let i = 0; i < n; i++) {
    const a = j * n + i, b = j * n + ((i + 1) % n)
    idx.push(a, a + n, b, b, a + n, b + n)
  }
  // From afar without the seam.
  const plain = [0, 1, profile.length - 2, profile.length - 1], less = []
  for (let q = 0; q < 3 && profile.length > 4; q++) for (let i = 0; i < n; i++) {
    const [a, b] = [plain[q], plain[q + 1]], k = (i + 1) % n
    less.push(a * n + i, b * n + i, a * n + k, a * n + k, b * n + i, b * n + k)
  }
  const top = p.length / 3
  line(profile.at(-1))
  for (let i = 1; i < n - 1; i++) idx.push(top, top + i + 1, top + i), less.push(top, top + i + 1, top + i)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  g.setIndex(idx)
  if (profile.length > 4) g.userData.afar = less
  g.computeVertexNormals()
  return g
}

// Which things throw a shadow: what stands on the tables and by the wheel, and what is tall
// near the windows. The sun never comes as far as the racks and the kilns.
const throws = (x, y, z, high) => y > 0.4 && (z > -3.3 ? z < 0.2 && x > -2.6 && x < 2.8 : z > -5.62 && high >= 0.16)

// The parts of the room.
const part = (x, z) => (z > 0.7 ? (x < -2.5 ? 'racks' : 'door') : x > 2.9 ? (z < -2.95 ? 'near shelves' : 'wide shelves') : z < -5.1 && x > -2.6 ? 'counter' : x < -2.7 ? 'left' : x < -0.8 ? 'long' : 'work')
const far = phone ? 3.4 : 4.8, eye = new T.Vector3()

// ---------------------------------------------------------------- the heap they end up in
// on: the surfaces { matte, gloss, letters, sheet, pine, steel }, light: from roomLight().
export function pieces({ on, light, seed = 7 }) {
  const heaps = new Map(), roll = dice(seed), frame = new T.Matrix4(), one = new T.Matrix4(), all = new T.Matrix4(), nm = new T.Matrix3(), v = new T.Vector3(), n = new T.Vector3(), tint = new T.Color(), day = [0, 0, 0], eve = [0, 0, 0]
  const q = new T.Quaternion(), e = new T.Euler(), at = new T.Vector3(), size = new T.Vector3()
  let ask = null, foot = 0, high = 1, scale = 1, stand = null
  // Where things stand, and how wide: the soft dark patch below them is painted at the end.
  const stands = []
  // Clay and glaze lie in a heap for each part of the room, so that only what one looks at is
  // drawn, and from afar in its simpler shape.
  const list = (m) => {
    const key = m === on.matte || m === on.gloss || m === on.letters ? stand.part + m.uuid : m
    return heaps.get(key) ?? heaps.set(key, { m, p: [], n: [], uv: [], c: [], g: [], l: [], i: [], thinSun: [], thin: [] }).get(key)
  }
  const place = (to, x, y, z, rx, ry, rz, s) => to.compose(at.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), Array.isArray(s) ? size.set(...s) : size.set(s, s, s))
  // uv: a rectangle of the sheet, or metres for a picture that goes on (grain).
  function add(m, g, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, colour = 0xffffff, uv } = {}) {
    const h = list(m), { position: P, normal: N, uv: U, color: C } = g.attributes, base = h.p.length / 3
    all.multiplyMatrices(frame, place(one, x, y, z, rx, ry, rz, s))
    nm.getNormalMatrix(all)
    tint.set(colour)
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(all)
      n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize()
      h.p.push(v.x, v.y, v.z)
      if (v.y < foot + 0.025) {
        stand.w = max(stand.w, Math.abs(v.x - stand.x))
        stand.d = max(stand.d, Math.abs(v.z - stand.z))
        if (v.y < foot - 0.02) stand.hangs = true
      }
      h.n.push(n.x, n.y, n.z)
      const a = U ? U.getX(i) : 0, b = U ? U.getY(i) : 0
      uv ? h.uv.push(uv[0] + a * uv[2], uv[1] + b * uv[3]) : h.uv.push(a, b)
      C ? h.c.push(tint.r * C.getX(i), tint.g * C.getY(i), tint.b * C.getZ(i)) : h.c.push(tint.r, tint.g, tint.b)
      ask(n.x, n.y, n.z, day, eve)
      // Darker at the foot, where it stands among others.
      const k = min(1, max(0, (v.y - foot) / (high * 0.45))), near = 0.52 + 0.48 * k * (2 - k) - (n.y < -0.2 ? 0.15 : 0)
      h.g.push(day[0] * near, day[1] * near, day[2] * near)
      h.l.push(eve[0] * near, eve[1] * near, eve[2] * near)
    }
    const flip = all.determinant() < 0
    for (const [corners, into] of [[firm(g), h.i], [afar(g), stand.sunny ? h.thinSun : h.thin]]) for (let i = 0; i < corners.length; i += 3) {
      const a = base + corners[i], b = base + corners[i + 1], c = base + corners[i + 2]
      flip ? into.push(a, c, b) : into.push(a, b, c)
    }
    return self
  }
  const { matte, gloss, letters, sheet, pine, steel } = on
  const tube = (r0, r1, tall, n = 14, open = false) => once(`tube${[r0, r1, tall, n, open]}`, () => new T.CylinderGeometry(r1, r0, tall, sides(n), 1, open))
  const block = (w, h, d) => once(`block${[w, h, d]}`, () => new T.BoxGeometry(w, h, d))
  const flat = (w, h) => once(`flat${[w, h]}`, () => new T.PlaneGeometry(w, h))
  const ring = (r, t, arc = TAU) => once(`ring${[r, t, arc]}`, () => new T.TorusGeometry(r, t, phone ? 4 : 6, sides(14), arc))
  const plain = (name) => {
    const [u, w, a, b] = cardAt(name)
    return [u + a * 0.06, w + b * 0.05, a * 0.04, b * 0.03]
  }

  // The round shape itself. kind: how big, wear: glazed, bare or grey.
  const profile = { big: () => [...scaled(krunkOutline, 4 / 3).slice(0, -2), [0.046, 0.195]], middle: () => krunkOutline, small: () => scaled(krunkOutline, 0.4), racked: () => scaled(krunkOutline, 0.76) }
  // plain: without letters, for clay that stands in rows.
  const globe = (kind, plain = false) => once('globe' + kind + plain, () => lathe(even(profile[kind](), kind === 'small' ? 8 : phone ? 9 : plain ? (kind === 'racked' ? 9 : 11) : 14), sides({ big: plain ? 24 : 30, middle: plain ? 20 : 24, racked: 16, small: 14 }[kind])))
  function mouth(r, y, colour) {
    const n = r > 0.02 ? 16 : 9
    add(matte, once(`lip${[r, y]}`, () => lathe([[r, y], [r * 0.9, y - 0.001], [r * 0.9, y - r * 0.5]], sides(n))), { colour })
    add(matte, once(`dark${[r, y]}`, () => lathe([[r * 0.92, y - r * 0.42], [0, y - r * 0.6]], sides(n))), { colour: new T.Color(colour).multiplyScalar(0.16) })
  }
  const open = { big: [0.046, 0.195], middle: [krunkOutline.at(-1)[0], krunkOutline.at(-1)[1]], small: [krunkOutline.at(-1)[0] * 0.4, krunkOutline.at(-1)[1] * 0.4], racked: [krunkOutline.at(-1)[0] * 0.76, krunkOutline.at(-1)[1] * 0.76] }

  const self = {
    roll, add, on, card: cardAt,
    // The next piece stands here. tall: about how high it is.
    at(x, y, z, tall = 0.15, { ry = roll() * TAU, rx = 0, rz = 0, s = 1 } = {}) {
      place(frame, x, y, z, rx, ry, rz, s)
      scale = Array.isArray(s) ? s[1] : s
      foot = y
      high = tall * scale
      stands.push((stand = { x, y, z, w: 0, d: 0, dark: 1, low: tall < 0.03, sunny: throws(x, y, z, high), part: part(x, z) }))
      ask = light.around3(x, y + high * 0.6, z)
      return self
    },
    // A big vase has more rows, not much bigger letters. The seam belongs to the wall.
    krunk(kind = 'middle') {
      const k = { big: 0.72, middle: 0.54, small: 0.28 }[kind]
      add(letters, globe(kind), { uv: [0.1, 1 - k, k, k], colour: clay.ivory })
      mouth(...open[kind], clay.ivory)
    },
    bare(kind = 'middle', colour = clay.bisque, hole = true) {
      add(matte, globe(kind, true), { colour })
      if (hole) mouth(...open[kind], colour)
      else add(matte, once('cap' + kind, () => lathe([[open[kind][0], open[kind][1]], [0, open[kind][1] + 0.004]], sides(14))), { colour })
    },
    bowl(r = 0.06, colour = clay.bisque, m = matte) {
      const h = r * 1.05
      add(m, once('bowl' + r, () => lathe([[r * 0.45, 0], [r * 0.5, 0.003], [r * 0.78, h * 0.32], [r * 0.95, h * 0.7], [r, h], [r * 0.95, h], [r * 0.72, h * 0.34], [0, h * 0.18]], sides(16))), { colour })
    },
    cup(colour = clay.ivory, m = gloss, handle = true) {
      add(m, once('cup', () => lathe([[0.026, 0], [0.03, 0.003], [0.036, 0.03], [0.037, 0.062], [0.034, 0.062], [0.032, 0.028], [0, 0.012]], sides(18))), { colour })
      if (handle) add(m, once('ear', () => bent([[0.034, 0.052, 0], [0.056, 0.05, 0], [0.056, 0.024, 0], [0.034, 0.016, 0]], 0.0042)), { colour })
    },
    // Dented by a thumb, with a line of a poem inside the rim.
    dented(colour = clay.ivory, m = gloss) {
      add(m, once('dented', () => pressed([[0.024, 0], [0.036, 0.012], [0.043, 0.034], [0.044, 0.056], [0.043, 0.066]], 13, 4, 0.045)), { colour })
      add(m, once('dentedIn', () => lathe([[0.043, 0.066], [0.039, 0.066], [0.036, 0.03], [0, 0.014]], sides(18))), { colour })
      add(m, once('dentedEar', () => bent([[0.04, 0.054, 0], [0.066, 0.054, 0], [0.066, 0.022, 0], [0.038, 0.016, 0]], 0.0045)), { colour })
    },
    // The Sayat-Nova teapot, a pomegranate with its crown.
    teapot(colour = clay.ivory, m = gloss) {
      add(m, once('potBody', () => pressed([[0.04, 0], [0.066, 0.016], [0.085, 0.055], [0.083, 0.09], [0.064, 0.118], [0.04, 0.128]], phone ? 14 : 22, 7, 0.022)), { colour })
      add(m, once('potLid', () => lathe([[0.044, 0.126], [0.036, 0.135], [0.018, 0.14], [0.011, 0.147], [0.013, 0.158], [0.02, 0.168], [0.014, 0.164], [0, 0.156]], sides(14))), { colour })
      add(m, once('potEar', () => bent([[-0.058, 0.112, 0], [-0.1, 0.125, 0], [-0.128, 0.085, 0], [-0.108, 0.045, 0], [-0.08, 0.036, 0]], 0.0075, 12)), { colour })
      add(m, once('potNose', () => bent([[0.07, 0.05, 0], [0.1, 0.066, 0], [0.112, 0.098, 0], [0.126, 0.112, 0]], 0.0105, 8)), { colour })
    },
    bottle(colour = clay.raw, s = 1) {
      add(matte, once('bottle', () => lathe([[0.042, 0], [0.046, 0.006], [0.0455, 0.106], [0.035, 0.127], [0.0165, 0.136], [0.015, 0.154], [0.021, 0.164], [0.012, 0.162]], sides(16))), { colour, s })
      add(matte, once('bottleIn', () => lathe([[0.016, 0.158], [0, 0.15]], 8)), { colour: new T.Color(colour).multiplyScalar(0.2), s })
    },
    // Tall cylinder with a narrow top, unglazed.
    pipe(colour = clay.bisque, tall = 0.16, r = 0.045) {
      add(matte, once('pipe' + tall + r, () => lathe([[r * 0.96, 0], [r, 0.004], [r, tall], [r * 0.9, tall], [r * 0.88, tall * 0.5], [0, tall * 0.4]], sides(14))), { colour })
    },
    // under: others lie on it, one sees only its edge.
    plate(r = 0.13, colour = clay.bisque, m = matte, picture, under = false) {
      const wavy = once('plate' + r + under, () => {
        const g = lathe([[r * 0.62, 0.003], [r * 0.9, r * 0.13], [r, r * 0.17], [r * 0.985, r * 0.2], ...(under ? [[r * 0.86, r * 0.16]] : [[r * 0.6, r * 0.075], [0, r * 0.06]])], sides(under ? 20 : 24)), p = g.attributes.position
        for (let i = 0; i < p.count; i++) {
          const a = Math.atan2(p.getX(i), p.getZ(i)), d = hypot(p.getX(i), p.getZ(i)) / r, k = 1 + d ** 3 * (0.035 * sin(a * 6 + 1) + 0.022 * sin(a * 11))
          p.setX(i, p.getX(i) * k)
          p.setZ(i, p.getZ(i) * k)
        }
        g.computeVertexNormals()
        return g
      })
      add(m, wavy, { colour })
      if (picture) add(sheet, once('dish' + r + picture, () => {
        const g = new T.CircleGeometry(r * 0.82, sides(26)), p = g.attributes.position
        for (let i = 0; i < p.count; i++) p.setZ(i, (hypot(p.getX(i), p.getY(i)) / r) ** 2 * r * 0.14)
        g.computeVertexNormals()
        return g
      }), { y: r * 0.072, rx: -PI / 2, uv: cardAt(picture) })
    },
    looys(s = 1, colour = clay.ivory, seed = 1) {
      add(matte, once('looys' + seed, () => pinched([[0.03, 0], [0.034, 0.014], [0.04, 0.04], [0.086, 0.1], [0.1, 0.15], [0.09, 0.19], [0.05, 0.222], [0.052, 0.245]], sides(28), seed, 0.09)), { colour, s })
      add(matte, once('looysIn' + seed, () => lathe([[0.046, 0.238], [0.04, 0.2], [0, 0.18]], 12)), { colour: new T.Color(colour).multiplyScalar(0.25), s })
    },
    // Two halves of plaster, held by a rubber band.
    // Two halves of plaster with a seam, held together by a strip of rubber.
    mould(w = 0.2, h = 0.17, d = 0.2, band = true) {
      const colour = new T.Color(0xf0e7d2).lerp(new T.Color(clay.plaster), roll()).multiplyScalar(0.9 + roll() * 0.1)
      add(matte, once(`mould${[w, h, d]}`, () => brick(w, d, [[0.94, 0, 0.78], [1, 0.018, 1], [1, h * 0.46, 1], [0.984, h * 0.495, 0.66], [1, h * 0.53, 1], [1, h - 0.018, 1], [0.94, h, 1]], 0.034)), { colour })
      if (band && roll() < 0.4) add(matte, once(`strip${[w, d]}`, () => brick(w * 1.008, d * 1.008, [[1, 0, 1], [1.003, 0.003, 1], [1, 0.006, 1]], 0.034)), { y: h * (0.62 + roll() * 0.2), colour: roll() < 0.6 ? 0xa39c90 : 0x59636d })
    },
    // Moulds for bowls are round drums.
    drumMould(r = 0.09, h = 0.09, under = false) {
      add(matte, once(`drum${[r, h, under]}`, () => lathe([[r * 0.93, 0], [r, 0.012], [r, h * 0.46], [r * 0.98, h * 0.5], [r, h * 0.54], [r, h - 0.012], [r * 0.93, h], ...(under ? [] : [[r * 0.7, h], [r * 0.62, h - 0.012], [0, h - 0.02]])], sides(20))), { colour: new T.Color(0xeee3cb).multiplyScalar(0.92 + roll() * 0.08) })
    },
    // Ten kilos of clay in a grey bag.
    sack(colour = 0xa5a3a0) {
      add(gloss, once('sack', () => brick(0.29, 0.21, [[0.94, 0, 0.8], [1, 0.02, 1], [1.02, 0.07, 1], [1, 0.125, 1], [0.93, 0.142, 1]], 0.045)), { colour })
      add(sheet, flat(0.12, 0.05), { y: 0.075, z: 0.1085, uv: cardAt('label3') })
    },
    jar(lid = 0xb5342c, label = 'label', s = 1) {
      add(gloss, tube(0.021, 0.021, 0.044, 12, true), { y: 0.022 * s, colour: 0xe9e4da, s })
      add(sheet, once('band', () => new T.CylinderGeometry(0.0213, 0.0213, 0.028, sides(10), 1, true, -1.2, 2.4)), { y: 0.022 * s, s, uv: cardAt(label) })
      add(gloss, tube(0.0225, 0.022, 0.014, 12), { y: 0.051 * s, colour: lid, s })
    },
    // Paint in a small clear cup with its lid thrown back.
    paint(colour = 0x7d6191) {
      add(gloss, once('paintCup', () => lathe([[0.02, 0], [0.026, 0.028], [0.0285, 0.0285], [0.0245, 0.027], [0.0225, 0.018]], sides(16))), { colour: new T.Color(colour).lerp(new T.Color(0xffffff), 0.35) })
      add(gloss, once('paintIn', () => lathe([[0.0235, 0.0205], [0, 0.0205]], sides(12))), { colour })
      add(gloss, tube(0.028, 0.028, 0.0025), { x: -0.031, y: 0.055, rz: 1.35, colour: new T.Color(colour).lerp(new T.Color(0xffffff), 0.55) })
    },
    // A pot full of brushes and wooden tools.
    brushes(count = 9, pot = clay.ivory, spread = 0.3) {
      if (pot !== null) {
        add(gloss, once('brushPot', () => lathe([[0.034, 0], [0.042, 0.02], [0.043, 0.07], [0.038, 0.085], [0.034, 0.083], [0.036, 0.05], [0, 0.02]], sides(18))), { colour: pot })
        add(letters, once('brushBand', () => new T.CylinderGeometry(0.0408, 0.0434, 0.012, sides(18), 1, true)), { y: 0.0745, uv: [0, 0.42, 0.5, 0.08] })
      }
      for (let i = 0; i < count; i++) {
        const a = (i / count) * TAU + roll() * 0.6, lean = 0.1 + roll() * spread, tall = 0.15 + roll() * 0.07, x = cos(a) * 0.015, z = sin(a) * 0.015
        const turn = { rx: sin(a) * lean, rz: -cos(a) * lean }, tip = (d) => ({ x: x + sin(-turn.rz) * d, y: 0.02 + cos(lean) * d, z: z + sin(turn.rx) * d, ...turn })
        add(gloss, tube(0.0026, 0.0018, tall, 5), { ...tip(tall / 2), colour: [0x2c3148, 0x9c7a4c, 0x24211f, 0x8d2f26, 0xb58e5a][i % 5] })
        add(steel, tube(0.0028, 0.003, 0.02, 5), { ...tip(tall + 0.008), colour: 0xc9b896 })
        add(matte, tube(0.0034, 0.0012, 0.026, 5), { ...tip(tall + 0.03), colour: i % 3 ? 0x5a4130 : 0x6d5a86 })
      }
    },
    // Flowers of last summer. Stand them in something.
    dried(kind = 'gold', y = 0.12, s = 1) {
      const how = {
        gold: { stems: 36, tall: 0.34, spread: 0.17, tips: 8, size: 0.0078, colours: [0xb98f4a, 0xcaa660, 0x9f7a3c], stem: 0x86663a },
        red: { stems: 13, tall: 0.36, spread: 0.2, tips: 8, size: 0.05, leaf: true, colours: [0x6d2a24, 0x8a3a2c, 0x54211f, 0x7a4a34], stem: 0x4c3426 },
        cream: { stems: 16, tall: 0.24, spread: 0.13, tips: 6, size: 0.016, colours: [0xd9c49c, 0xc8ac7c, 0xe4d6b8], stem: 0x9c8154 },
        willow: { stems: 11, tall: 0.72, spread: 0.2, tips: 11, size: 0.0125, colours: [0xb9b6ae, 0xd0cdc4], stem: 0x5a4436, bend: 0.5, thick: 0.002 },
        yellow: { stems: 5, tall: 0.1, spread: 0.06, tips: 5, size: 0.017, colours: [0xe2bd22, 0xf0d04a], stem: 0x6d8a3c },
        green: { stems: 9, tall: 0.42, spread: 0.18, tips: 9, size: 0.05, leaf: true, colours: [0x7d8f6a, 0x94a07c], stem: 0x6f6a48, bend: 0.8 },
      }[kind]
      add(matte, once('dried' + kind, () => sprig(how)), { y, s, ry: roll() * TAU })
    },
    // The bottle vase that the dry flowers stand in.
    flask(colour = 0xe9e2d6, m = matte) {
      add(m, once('flask', () => lathe(even([[0.036, 0], [0.062, 0.014], [0.082, 0.056], [0.072, 0.098], [0.038, 0.124], [0.029, 0.145], [0.028, 0.2], [0.031, 0.206], [0.026, 0.205], [0.022, 0.16]], 16), sides(22))), { colour })
    },
    bucket(r = 0.15, h = 0.3, colour = 0xe8e6e0, full = 0xb7b0a4, lid = false) {
      add(gloss, once(`bucket${[r, h]}`, () => lathe([[r * 0.84, 0], [r * 0.86, 0.004], [r * 0.985, h * 0.9], [r * 1.03, h * 0.9], [r * 1.03, h * 0.94], [r, h * 0.94], [r, h], [r * 0.96, h], [r * 0.9, h * 0.5]], sides(22))), { colour })
      if (lid) add(gloss, tube(r * 1.04, r * 1.04, 0.018, 22), { y: h + 0.006, colour: lid })
      else add(gloss, once(`slip${[r, h]}`, () => lathe([[r * 0.95, h * 0.72], [0, h * 0.72]], sides(20))), { colour: full })
      add(steel, once(`bail${[r, h]}`, () => bent([[-r * 1.02, h * 0.9, 0], [-r * 0.9, h * 0.62, r * 0.62], [0, h * 0.5, r * 1.06], [r * 0.9, h * 0.62, r * 0.62], [r * 1.02, h * 0.9, 0]], 0.0025, 14, 4)), { colour: 0xc8c8c8 })
    },
    // A bag of thick orange paper, flat against the wall. x is along the wall, z out of it.
    bag(w = 0.34, h = 0.29) {
      const g = block(w, h, 0.035), uv = plain('bag')
      add(sheet, g, { uv })
      add(sheet, flat(w, h), { z: 0.0185, uv: cardAt('bag') })
      add(sheet, flat(w * 0.985, 0.012), { z: 0.0195, y: h * 0.5 - 0.02, uv, colour: 0xd9b8a4 })
      for (const z of [0.012, -0.008]) add(sheet, once('strap' + w, () => bent([[-w * 0.17, h * 0.5 - 0.02, 0], [-w * 0.16, h * 0.5 + 0.06, 0.004], [-w * 0.05, h * 0.5 + 0.11, 0.006], [w * 0.05, h * 0.5 + 0.11, 0.006], [w * 0.16, h * 0.5 + 0.06, 0.004], [w * 0.17, h * 0.5 - 0.02, 0]], 0.006, 16)), { z, uv })
    },
    // The box a vase travels in. Open ones show the dark blue inside.
    box(w = 0.26, h = 0.2, d = 0.26, lid = true) {
      const uv = plain('box')
      if (lid) {
        add(sheet, block(w, h, d), { y: h / 2, uv })
        add(sheet, block(w * 1.015, h * 0.34, d * 1.015), { y: h * 0.835, uv })
        add(sheet, flat(w * 0.98, d * 0.98), { y: h * 1.0055, rx: -PI / 2, uv: cardAt('box') })
        return
      }
      for (const [x, z, a, b] of [[0, d / 2, w, 0.006], [0, -d / 2, w, 0.006], [w / 2, 0, 0.006, d], [-w / 2, 0, 0.006, d]]) {
        add(sheet, block(a, h, b), { x, y: h / 2, z, uv })
        add(matte, block(max(a - 0.012, 0.004), h * 0.96, max(b - 0.012, 0.004)), { x: x * 0.965, y: h / 2 + 0.002, z: z * 0.965, colour: clay.navy })
      }
      add(matte, block(w * 0.96, 0.02, d * 0.96), { y: 0.05, colour: clay.navy })
      add(sheet, block(w * 1.015, 0.05, d * 1.015), { x: w * 0.95, y: 0.02 + w * 0.42, rz: -1.2, uv })
      add(matte, block(w * 0.97, 0.004, d * 0.97), { x: w * 0.95 - 0.028, y: 0.03 + w * 0.42, rz: -1.2, colour: clay.navy })
    },
    // A card or print, lying (rx -PI/2) or against a wall.
    print(name, w, h, o = {}) {
      return add(sheet, flat(w, h), { uv: cardAt(name), ...o })
    },
    // Pencil rings, the lines for the letters.
    rings() {
      for (let i = 0; i < 6; i++) {
        const y = 0.03 + i * 0.018, [r] = even(krunkOutline, 40).reduce((a, b) => (Math.abs(b[1] - y) < Math.abs(a[1] - y) ? b : a))
        add(matte, once('line' + i, () => new T.TorusGeometry(r + 0.0002, 0.0005, 3, 30)), { y, rx: PI / 2 + 0.03 * sin(i), colour: 0x8b8890 })
      }
    },
    egg(i) {
      add(gloss, once('egg', () => new T.SphereGeometry(0.026, 12, 9)), { x: 0.05 * cos(i * 1.7), y: 0.06 + (i > 2 ? 0.03 : 0), z: 0.045 * sin(i * 1.7), s: [1, 1.25, 1], colour: [0xe8d8cc, 0xc9d3e6, 0xf0e4d2, 0xe6c7c4][i % 4] })
    },
    // A pink bowl with white dots.
    dotted() {
      self.bowl(0.1, 0xb84f68, gloss)
      for (let i = 0; i < 20; i++) {
        const a = (i / 10) * TAU + (i > 9 ? 0.3 : 0), y = i > 9 ? 0.038 : 0.075, r = i > 9 ? 0.083 : 0.0985
        add(gloss, once('dot', () => new T.SphereGeometry(0.006, 6, 4)), { x: cos(a) * r, y, z: sin(a) * r, s: [0.4, 1, 0.4], colour: 0xf4ece8 })
      }
    },
    drum(colour = 0x2f5f9e) {
      add(gloss, once('drum', () => lathe([[0.2, 0], [0.23, 0.02], [0.24, 0.12], [0.245, 0.16], [0.24, 0.2], [0.245, 0.4], [0.25, 0.42], [0.242, 0.45], [0.225, 0.54], [0.2, 0.57]], sides(26))), { colour })
      add(gloss, tube(0.212, 0.212, 0.05, 24), { y: 0.585, colour: 0x24282d })
    },
    // The bucket for the glaze: r inside at the rim, h its height, full how high the glaze stands.
    vat(r, h, full) {
      add(gloss, once('vat', () => lathe([[r * 0.86, 0], [r * 0.9, 0.004], [r * 1.02, h * 0.88], [r * 1.07, h * 0.89], [r * 1.07, h * 0.93], [r * 1.03, h * 0.94], [r * 1.03, h], [r, h], [r * 0.99, full]], sides(36))), { colour: 0xeeede8 })
      add(gloss, once('milk', () => lathe([[r * 0.995, full], [0, full]], sides(30))), { colour: 0xe9e4da })
      add(steel, once('bailed', () => bent([[-r * 1.07, h * 0.9, 0], [-r * 0.94, h * 0.6, -r * 0.64], [0, h * 0.5, -r * 1.1], [r * 0.94, h * 0.6, -r * 0.64], [r * 1.07, h * 0.9, 0]], 0.0028, 18, 4)), { colour: 0xc8c8c8 })
    },
    sponge(colour = 0xd9b843) {
      add(matte, once('sponge', () => new T.BoxGeometry(0.085, 0.032, 0.055, 1, 1, 1)), { y: 0.016, colour })
    },
    // A turntable of grey iron that one turns by hand.
    turntable(r = 0.13, h = 0.14) {
      add(steel, once('turner' + r, () => lathe([[r * 0.62, 0], [r * 0.62, 0.012], [0.03, 0.03], [0.026, h - 0.03], [r * 0.4, h - 0.022], [r, h - 0.014], [r, h], [0, h]], sides(28))), { colour: 0x8f979c })
    },
    pin(long = 0.3) {
      add(pine, tube(0.024, 0.024, long * 0.66, 12), { y: 0.024, rz: PI / 2, colour: 0xd8ae74 })
      for (const s of [-1, 1]) add(pine, tube(0.01, 0.012, long * 0.16, 8), { x: s * long * 0.41, y: 0.024, rz: PI / 2, colour: 0xcaa066 })
    },
    // Wire between two pieces of wood, for cutting clay.
    wire() {
      add(pine, tube(0.007, 0.007, 0.1, 6), { x: -0.05, y: 0.007, rz: PI / 2, ry: 0.7, colour: 0xc9b090 })
      add(pine, tube(0.007, 0.007, 0.1, 6), { x: 0.04, y: 0.007, z: 0.02, rz: PI / 2, ry: -0.5, colour: 0xc9b090 })
      add(steel, once('wire', () => bent([[-0.08, 0.008, 0.03], [-0.02, 0.05, 0.12], [0.06, 0.07, 0.08], [0.1, 0.03, 0], [0.02, 0.006, -0.06], [0.05, 0.008, 0.01]], 0.0009, 26, 3)), { colour: 0xa9a9a4 })
    },
    // A pink cup with tools for turning.
    toolCup() {
      add(gloss, once('pinkCup', () => lathe([[0.024, 0], [0.026, 0.003], [0.032, 0.085], [0.029, 0.085], [0.023, 0.01], [0, 0.008]], sides(14))), { colour: 0xe9a9b8 })
      for (let i = 0; i < 6; i++) add(i % 2 ? pine : steel, tube(0.0035, 0.003, 0.14, 6), { x: 0.012 * cos(i), y: 0.085, z: 0.012 * sin(i), rx: 0.16 * sin(i * 2.1), rz: 0.16 * cos(i * 2.1), colour: i % 2 ? 0xc79a5e : 0xc4c6c6 })
    },
    tool(kind = 0) {
      add(pine, tube(0.004, 0.0035, 0.13, 6), { y: 0.005, rz: PI / 2, colour: [0xc79a5e, 0x8a5a34, 0xd8bd92][kind % 3] })
      if (kind % 2) add(steel, ring(0.011, 0.0011), { x: 0.077, y: 0.005, rx: PI / 2, colour: 0xc8c8c4 })
      else add(pine, tube(0.007, 0.001, 0.04, 6), { x: 0.083, y: 0.005, rz: -PI / 2, colour: 0xc79a5e, s: [1, 1, 0.4] })
    },
    lump(r = 0.07, colour = clay.raw) {
      add(matte, once('lump' + r, () => {
        const g = new T.IcosahedronGeometry(r, 2), p = g.attributes.position
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i)
          const k = 1 + 0.07 * sin(v.x * 60 + 1) * cos(v.z * 52) + 0.05 * sin(v.y * 71)
          p.setXYZ(i, v.x * k * 1.15, max(0, v.y * k * 0.82 + r * 0.7), v.z * k)
        }
        g.computeVertexNormals()
        return g
      }), { colour })
    },
    // The same patch for something that does not come from here, a table leg or a kiln.
    shade: (x, y, z, w, d = w, dark = 1) => stands.push({ x, y, z, w, d, dark }),
    // Everything as one mesh for each surface.
    done(parent, name = 'pieces') {
      const group = new T.Group()
      group.name = name
      for (const h of heaps.values()) {
        const g = new T.BufferGeometry(), put = (key, a, k) => g.setAttribute(key, new T.Float32BufferAttribute(a, k)), fine = h.i.length, thrown = h.thinSun.length, plain = thrown + h.thin.length
        put('position', h.p, 3)
        put('normal', h.n, 3)
        put('uv', h.uv, 2)
        put('color', h.c, 3)
        put('glow', h.g, 3)
        put('lampGlow', h.l, 3)
        const all = h.i.concat(h.thinSun, h.thin)
        g.setIndex(h.p.length / 3 > 65535 ? new T.Uint32BufferAttribute(all, 1) : new T.Uint16BufferAttribute(all, 1))
        const o = new T.Mesh(g, h.m)
        o.receiveShadow = true
        o.castShadow = thrown > 0
        g.computeBoundingBox()
        g.computeBoundingSphere()
        o.onBeforeRender = (gl, scene, camera) => (g.boundingBox.distanceToPoint(eye.setFromMatrixPosition(camera.matrixWorld)) > far ? g.setDrawRange(fine, plain) : g.setDrawRange(0, fine))
        o.onBeforeShadow = () => g.setDrawRange(fine, thrown)
        group.add(o)
      }
      heaps.clear()
      group.add(patches(stands.splice(0)))
      parent.add(group)
      return group
    },
  }
  return self
}
