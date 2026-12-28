// The dogs of the streets of Yerevan. Each body is drawn like a sculptor's plan: rows of
// numbers give the outline of trunk, neck, head and legs from the side and from the front,
// lofted pieces join them, small balls add muscles, cheeks and toes. Around it come the
// things that are too fine for clay: eyelids, nose, ears, claws and tufts of long hair.
import { MeshoptSimplifier } from 'meshoptimizer'
import { Clay } from './clay.mjs'
import { stuff } from '../../src/animalRig.js'
import { clamp, named } from './kit.mjs'

const { hypot, abs, min, max, exp, sin, cos, PI, sqrt, sign } = Math
const lerp = (a, b, t) => a + (b - a) * t
const step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
const flat = (a, n) => unit(add(a, n, -dot(a, n)))
const flip = (s) => s.replace(/L$/, 'R')
// The same chance every time: a body must not change from one baking to the next.
function dice(seed) {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ------------------------------------------------------------------ lofted pieces

// Smooth lines through rows of numbers that never swing over (first number = the way along).
function lines(rows) {
  const n = rows.length, m = rows[0].length - 1
  const dx = [], sl = [], tan = rows.map(() => [])
  for (let i = 0; i < n - 1; i++) dx.push(rows[i + 1][0] - rows[i][0]), sl.push(rows[i].slice(1).map((v, k) => (rows[i + 1][k + 1] - v) / dx[i]))
  for (let k = 0; k < m; k++)
    for (let i = 0; i < n; i++) {
      const a = sl[max(0, i - 1)][k], b = sl[min(n - 2, i)][k]
      tan[i][k] = i === 0 || i === n - 1 ? (i ? a : b) : a * b <= 0 ? 0 : (2 * a * b) / (a + b)
    }
  return (s, out, slope) => {
    let i = 0
    while (i < n - 2 && s > rows[i + 1][0]) i++
    const h = dx[i], t = (s - rows[i][0]) / h, t2 = t * t, t3 = t2 * t
    for (let k = 0; k < m; k++) {
      const p = rows[i][k + 1], q = rows[i + 1][k + 1], a = tan[i][k] * h, b = tan[i + 1][k] * h
      out[k] = (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * a + (3 * t2 - 2 * t3) * q + (t3 - t2) * b
      slope[k] = ((6 * t2 - 6 * t) * p + (3 * t2 - 4 * t + 1) * a + (6 * t - 6 * t2) * q + (3 * t2 - 2 * t) * b) / h
    }
  }
}
// A piece along a straight axis in the plane of symmetry. from = [y, z], way = [y, z]; "up" of
// the section is forward for a leg (way = down) and upwards for the trunk (way = forward).
// rows: [s, up, down, half width, x of the middle = 0, squareness = 2, height of the widest place 0..1 = 0.5]
export function loft(from, way, rows) {
  const l = hypot(way[0], way[1]), dy = way[0] / l, dz = way[1] / l, uy = dz, uz = -dy
  const full = rows.map((r) => [r[0], r[1], r[2], r[3], r[4] ?? 0, r[5] ?? 2, r[6] ?? 0.5])
  // The smooth lines are worked out once for many places, the rest lies straight between them.
  const line = lines(full), s0 = full[0][0], s1 = full.at(-1)[0], many = 160, known = new Float64Array((many + 1) * 12)
  for (let i = 0; i <= many; i++) line(lerp(s0, s1, i / many), known.subarray(i * 12, i * 12 + 6), known.subarray(i * 12 + 6, i * 12 + 12))
  const lo = [1e3, 1e3, 1e3], hi = [-1e3, -1e3, -1e3]
  for (const [s, up, down, half, x] of full)
    for (const u of [up, down]) {
      const p = [x, from[0] + s * dy + u * uy, from[1] + s * dz + u * uz], r = max(half, (up - down) / 2)
      p.forEach((q, k) => ((lo[k] = min(lo[k], q - r)), (hi[k] = max(hi[k], q + r))))
    }
  return {
    lo, hi,
    far(x, y, z) {
      const bx = max(lo[0] - x, x - hi[0], 0), by = max(lo[1] - y, y - hi[1], 0), bz = max(lo[2] - z, z - hi[2], 0), box = bx * bx + by * by + bz * bz
      if (box > 0.03) return sqrt(box)
      const py = y - from[0], pz = z - from[1], s = py * dy + pz * dz, u = py * uy + pz * uz
      const at = s < s0 ? s0 : s > s1 ? s1 : s, over = abs(s - at)
      const q0 = ((at - s0) / (s1 - s0)) * many, i0 = min(many - 1, q0 | 0), t0 = q0 - i0, k0 = i0 * 12, get = (k) => known[k0 + k] + (known[k0 + k + 12] - known[k0 + k]) * t0
      const up = get(0), down = get(1), half = get(2), mid = get(3), square = get(4), wide = get(5), dUp = get(6), dDown = get(7), dHalf = get(8), dMid = get(9)
      const c = down + (up - down) * wide, dc = dDown + (dUp - dDown) * wide
      const top = u > c, r = max(1e-4, top ? up - c : c - down), dr = top ? dUp - dc : dc - dDown
      const A = abs(x - mid) / half, B = abs(u - c) / r
      const least = min(half, r)
      const F = (A ** square + B ** square) ** (1 / square)
      let q
      if (F < 1e-5) q = -least
      else {
        const a = (A / F) ** (square - 1), b = (B / F) ** (square - 1)
        const fs = over ? 0 : a * (-sign(x - mid) * dMid - A * dHalf) / half + b * (-sign(u - c) * dc - B * dr) / r
        const g = sqrt((a / half) ** 2 + (b / r) ** 2 + min(fs * fs, 6 * ((a / half) ** 2 + (b / r) ** 2)))
        q = (F - 1) / g
        if (q < -least) q = -least
      }
      if (!over) return q
      const e = least * 0.85
      return hypot(max(q + e, 0), over) - e
    },
    flipped: () => loft(from, way, full.map((r) => [r[0], r[1], r[2], r[3], -r[4], r[5], r[6]])),
  }
}

// ------------------------------------------------------------------ the clay of a dog

// Here a piece names its group (trunk, neck, armL, legL, tail) instead of a joint. Inside a
// group the joints share a point by planes across each joint, so elbows and knees keep their
// volume when they bend.
class Body extends Clay {
  constructor(joints, plan) {
    super()
    this.j = joints
    this.plan = plan
  }
  // Melted seams stand out a little beyond their pieces: leave them room.
  bounds() {
    const { lo, hi } = super.bounds()
    return { lo: lo.map((v) => v - 0.014), hi: hi.map((v) => v + 0.014) }
  }
  groups(x, y, z) {
    const far = {}
    let least = 1e3
    for (const p of this.pieces) {
      if (p.cut || !p.joint) continue
      const d = p.far(x, y, z)
      if (!(far[p.joint] <= d)) far[p.joint] = d
      least = min(least, d)
    }
    // The tail hangs close to the hocks but does not grow there: away from its root a point
    // belongs to the tail or to the leg, never to both.
    const S = this.plan.high / 0.6, apart = step(0.05 * S, 0.12 * S, hypot(x - this.j.tail1[0], y - this.j.tail1[1], z - this.j.tail1[2]))
    const leg = min(far.legL ?? 1e3, far.legR ?? 1e3), tail = far.tail ?? 1e3
    const out = {}
    for (const [g, d] of Object.entries(far)) {
      const w = exp(-max(0, d - least) / (0.024 * S)) * ((g === 'tail' && leg < tail) || (g.startsWith('leg') && tail < leg) ? 1 - apart : 1)
      if (w > 0.004) out[g] = w
    }
    return out
  }
  share(group, p) {
    const left = !group.endsWith('R'), g = group.replace(/[LR]$/, ''), side = group === g ? '' : left ? 'L' : 'R'
    return this.plan.share[g](p[1], p[2], p[0]).map(([j, w]) => [j + (['blade', 'arm', 'fore', 'paw', 'thigh', 'shin', 'heel', 'toe'].includes(j) ? side : ''), w])
  }
  pull(x, y, z) {
    const sum = new Map()
    for (const [g, w] of Object.entries(this.groups(x, y, z))) for (const [j, s] of this.share(g, [x, y, z])) sum.set(j, (sum.get(j) ?? 0) + w * s)
    const list = [...sum].filter(([, w]) => w > 0.003).sort((a, b) => b[1] - a[1]).slice(0, 4), all = list.reduce((s, [, w]) => s + w, 0)
    return list.map(([j, w]) => [j, w / all])
  }
}
// How far a point lies beyond a joint: 0 before, 1 after. n = across which way [y, z].
const beyond = (y, z, [, jy, jz], [ny, nz], wide, shift = 0) => {
  const l = hypot(ny, nz)
  return step(-wide, wide, ((y - jy) * ny + (z - jz) * nz) / l - shift)
}
// t = [t1, t2, ...] turned into shares of the joints of a chain.
const chain = (names, t) => {
  let left = 1
  const out = []
  names.forEach((name, i) => {
    const go = t[i] ?? 0
    out.push([name, left * (1 - go)])
    left *= go
  })
  return out
}

// ------------------------------------------------------------------ nets

// Fewer faces, and more of them where "weight" is high (head, paws).
function lighter(net, faces, weight) {
  const n = net.pos.length / 3, warped = new Float32Array(net.pos.length)
  for (let i = 0; i < n; i++) {
    const p = net.pos.subarray(i * 3, i * 3 + 3), w = weight(p)
    for (let k = 0; k < 3; k++) warped[i * 3 + k] = w.from[k] + (p[k] - w.from[k]) * w.much
  }
  if (faces * 3 >= net.index.length) return net
  const [index] = MeshoptSimplifier.simplify(net.index, warped, 3, faces * 3, 1, [])
  return { pos: net.pos, index }
}
// A part made by hand: points with their own normals, hold and paint.
function made(points, faces, level, what) {
  const known = new Map(points.map((q) => [q.p.map((v) => Math.fround(v)).join(), q]))
  const find = (x, y, z) => known.get([x, y, z].join())
  const net = { pos: Float32Array.from(points.flatMap((q) => q.p)), index: Uint32Array.from(faces.flat()) }
  return {
    net,
    clay: { normal: (...p) => find(...p).n, pull: (...p) => find(...p).held },
    around: { shade: (p) => find(...p).shade ?? 1 },
    cell: 0.003,
    faces: [0, 1, 2].map((l) => (l === level ? 1e6 : 0)),
    stuff: what,
    paint: (p) => ({ ...find(...p), normal: find(...p).n }),
  }
}

// ------------------------------------------------------------------ things too fine for clay

// A strip of points: rows of the same length become faces. turn = which side looks out.
const sheetFaces = (rows, columns, from = 0, turn = false) => {
  const f = []
  for (let r = 0; r < rows - 1; r++)
    for (let k = 0; k < columns - 1; k++) {
      const a = from + r * columns + k, b = a + 1, c = a + columns, d = c + 1
      f.push(turn ? [a, c, b] : [a, b, c], turn ? [b, c, d] : [b, d, c])
    }
  return f
}
// The seen part of an eyeball: a cap that knows how far each point is from the pupil, and
// how high it is, for the lid.
export function eyeCap(eye, side, level) {
  const at = [eye.at[0] * side, eye.at[1], eye.at[2]], look = [eye.look[0] * side, eye.look[1], eye.look[2]]
  const a = flat([0, 1, 0], look), b = cross(look, a), seg = [16, 10, 6][level], rings = [[0.3, 0.42, 0.75, 1, 1.35], [0.45, 1, 1.35], [1.2]][level]
  const points = [{ p: add(at, look, eye.r), n: look, held: [['head', 1]], zone: [0, 0.5, 0, 0] }], faces = []
  rings.forEach((t, r) => {
    for (let k = 0; k < seg; k++) {
      const q = (k / seg) * 2 * PI, n = unit(add(add(add([0, 0, 0], look, cos(t)), a, sin(t) * cos(q)), b, sin(t) * sin(q)))
      points.push({ p: add(at, n, eye.r), n, held: [['head', 1]], zone: [clamp(t / 1.2), clamp(0.5 + 0.62 * sin(t) * cos(q)), 0, 0] })
      const i = 1 + r * seg + k, j = 1 + r * seg + ((k + 1) % seg)
      if (!r) faces.push([0, i, j])
      else faces.push([i - seg, i, j - seg], [j - seg, i, j])
    }
  })
  return made(points, faces, level, stuff.eye)
}
// The dark rim of the lids: an almond opening over the ball, thicker above, with a point
// towards the nose.
export function lids(eye, side, level) {
  const r = eye.r, seg = [18, 10][level], at = [eye.at[0] * side, eye.at[1], eye.at[2]], look = [eye.look[0] * side, eye.look[1], eye.look[2]]
  const up0 = flat([0, 1, 0], look), out0 = cross(look, up0), out = out0[0] * side > 0 ? out0 : out0.map((v) => -v), t = eye.slant ?? 0.2
  const along = unit(add(out, up0, t)), up = flat(up0, along)
  const open = eye.open ?? 0.62
  const rings = [[1, 0, 1.03], [1.2, 0.14, 0], [1.55, 0.2, -0.36]], points = [], faces = []
  rings.forEach(([grow, more, deep], i) => {
    for (let k = 0; k < seg; k++) {
      const q = (k / seg) * 2 * PI, c = cos(q), v = sin(q)
      let x = 0.93 * c * (c < 0 ? 1.1 : 1), y = v * (v > 0 ? open : open * 0.86) * (1 - 0.3 * c * c)
      const z0 = sqrt(max(0.02, deep * deep - x * x - y * y))
      x *= grow; y = y * grow + (v > 0 ? more * 1.25 : -more) * abs(v)
      const z = i === 0 ? z0 : i === 1 ? sqrt(max(0.12, 1.24 - x * x - y * y)) : 0.42
      const p = add(add(add(at, along, x * r), up, y * r), look, z * r)
      const n = unit(add(add(add([0, 0, 0], along, c * [-0.3, 0.3, 0.8][i]), up, v * [-0.3, 0.3, 0.8][i]), look, 1))
      points.push({ p, n, held: [['head', 1]] })
      if (i) {
        const a = (i - 1) * seg + k, b = (i - 1) * seg + ((k + 1) % seg), d = i * seg + k, e = i * seg + ((k + 1) % seg)
        faces.push([a, d, b], [b, d, e])
      }
    }
  })
  const test = dot(cross(sub(points[seg].p, points[0].p), sub(points[1].p, points[0].p)), look) > 0
  return made(points, test ? faces : faces.map(([a, b, c]) => [a, c, b]), level, stuff.nose)
}
// An ear is a thin shell with a back of fur and an inside of skin. At rest it stands half up
// with its tip falling forward and outwards. This rest and these directions were searched so
// that a few numbers of a posture bring it near to all that dogs do with ears. The same
// numbers fit every body, and so do those of the tail, which hangs at rest.
export const earsAs = { up: { ear: 0.12, out: -0.4, fold: -1.38 }, tipped: { ear: 0, out: -0.2, fold: 0 }, down: { ear: -0.74, out: 0.75, fold: 0.11 }, cropped: { ear: -0.2, out: -0.1, fold: 2.4 } }
export const tailAs = { bushy: { up: 0.05, curl: 0.03 }, sabre: { up: 0.5, curl: 0.42 }, down: { up: -0.06, curl: -0.05 }, curl: { up: 2, curl: 1.45 } }
const earRest = { along: [0.6, 0.8, 0.04], open: [0.39, -0.33, 0.86], fold: 77 }
export function earLine(s, e) {
  const a0 = unit(e.along), o0 = flat(e.open, a0), across = cross(a0, o0), base = s.H(...e.at), n = 48, from = -0.14
  const mid = [], way = [], front = []
  let p = add(base, a0, from * e.long)
  for (let i = 0; i <= n; i++) {
    const v = lerp(from, 1, i / n), A = ((e.fold ?? 0) * PI / 180) * step(e.foldAt - e.soft, e.foldAt + e.soft, v) + ((e.bow ?? 0) * PI / 180) * v
    way.push(add(add([0, 0, 0], a0, cos(A)), o0, sin(A)))
    front.push(add(add([0, 0, 0], o0, cos(A)), a0, -sin(A)))
    mid.push(p)
    p = add(p, way[i], (e.long * (1 - from)) / n)
  }
  const pick = (list) => (v) => { const q = clamp((v - from) / (1 - from)) * n, i = min(n - 1, Math.floor(q)), t = q - i; return [0, 1, 2].map((k) => lerp(list[i][k], list[i + 1][k], t)) }
  return { mid: pick(mid), way: pick(way), front: pick(front), across }
}
function ear(s, e, side, level) {
  const L = s.ear, nu = [7, 5, 3][level], nv = [11, 7, 3][level], me = side > 0 ? 'L' : 'R'
  const half = (v) => (e.wide / 2) * lerp(0.5, 1, step(-0.13, 0.04, v)) * (v < 0.22 ? lerp(e.root ?? 0.9, 1, step(-0.14, 0.22, v)) : max(0, 1 - ((v - 0.22) / 0.78) ** (e.belly ?? 1.7)) ** (e.point ?? 0.85))
  const skin = (u, v) => {
    const w = half(v), curl = (e.cup ?? 0.5) * lerp(1.25, 0.35, clamp(v)) * w
    let p = add(L.mid(v), L.across, u * w * (1 - 0.15 * (e.cup ?? 0.5) * u * u))
    p = add(p, L.front(v), curl * u * u - curl * 0.3)
    return p
  }
  const points = []
  const hold = (v) => { const a = step(-0.06, 0.13, v), b = step(e.foldAt - max(0.12, e.soft), e.foldAt + max(0.12, e.soft), v); return [['head', 1 - a], ['ear' + me, a * (1 - b)], ['tip' + me, a * b]].filter(([, w]) => w > 0.003) }
  for (const back of [true, false])
    for (let j = 0; j < nv; j++) {
      const v = lerp(-0.12, 0.995, (j / (nv - 1)) ** 0.92)
      for (let i = 0; i < nu; i++) {
        const u = -1 + (2 * i) / (nu - 1), d = 0.02
        const du = sub(skin(u + d, v), skin(u - d, v)), dv = sub(skin(u, min(0.99, v + d)), skin(u, v - d))
        // The hair of the back stands round the rim, so the rim is soft and not a knife.
        let n = unit(cross(dv, du))
        if (dot(n, L.front(v)) < 0) n = n.map((q) => -q)
        const rim = u ** 4, tip = step(0.75, 1, v), p = add(skin(u, v), n, back ? -(e.thick ?? 0.004) * (1 - rim * 0.85) * (1 - tip * 0.6) : 0)
        const out = back ? unit(add(n.map((q) => -q), L.across, u * 0.5)) : n
        const m = (q) => [q[0] * side, q[1], q[2]]
        const o = e.zone ?? {}
        points.push({ p: m(p), n: m(out), held: hold(v), flow: m(L.way(v)), long: 0.2, along: 0.95, shade: back ? lerp(0.72, 1, step(-0.1, 0.2, v)) : lerp(0.3, 0.92, step(0, 0.7, v)) * (1 - 0.15 * (1 - abs(u))), zone: back ? [o.x ?? 0.62, (o.y ?? 0.1) + 0.05 * v, (o.z ?? 0.5) + 0.12 * v, 0.18] : [0.3, 0.3, 0.36 + 0.2 * v, 0.72], stuff: !back && (abs(u) > 0.5 || v > 0.72) ? stuff.fur : undefined })
      }
    }
  // Which way round: the back of the left ear must look away from its opening.
  const test = cross(sub(points[1].p, points[0].p), sub(points[nu].p, points[0].p)), back = dot(test, points[0].n) > 0
  const half1 = sheetFaces(nv, nu, 0, !back), half2 = sheetFaces(nv, nu, nu * nv, back)
  return [made(points, half1, level, stuff.fur), made(points, half2, level, stuff.inner)]
}
// Hair that grows from the front rim of the ear over its opening.
function fringe(s, e, side, count) {
  const L = s.ear, random = dice(31), points = [], rows = [], me = side > 0 ? 'L' : 'R', m = (q) => [q[0] * side, q[1], q[2]]
  for (let i = 0; i < count; i++) {
    const v = lerp(0.02, 0.17, (i + random()) / count), edge = i % 3 ? 1 : -1, a = step(-0.06, 0.13, v), b = step(e.foldAt - max(0.12, e.soft), e.foldAt + max(0.12, e.soft), v)
    const held = [['head', 1 - a], ['ear' + me, a * (1 - b)], ['tip' + me, a * b]].filter(([, w]) => w > 0.003)
    const base = add(add(L.mid(v), L.across, edge * e.wide * 0.36), L.front(v), (e.cup ?? 0.5) * e.wide * 0.1)
    const way = unit(add(add(add([0, 0, 0], L.way(v), 0.9 + 0.3 * random()), L.across, -edge * (0.15 + 0.5 * random())), L.front(v), 0.28)), side2 = unit(cross(way, L.front(v)))
    const long = e.wide * (0.26 + 0.2 * random()), w = e.wide * 0.028, from = points.length, n = unit(add(L.front(v), way, -0.2))
    const what = { held, flow: m(way), long: 0.5, along: 0.9, zone: [0.2, 0.45, 0.3, 0.75] }
    points.push({ p: m(add(base, side2, w)), n: m(n), shade: 0.6, ...what }, { p: m(add(base, side2, -w)), n: m(n), shade: 0.6, ...what }, { p: m(add(base, way, long)), n: m(n), shade: 1, ...what })
    const right = dot(cross(sub(points[from + 1].p, points[from].p), sub(points[from + 2].p, points[from].p)), points[from].n) > 0
    rows.push(right ? [from, from + 1, from + 2] : [from, from + 2, from + 1])
  }
  return made(points, rows, 0, stuff.fur)
}
// A round disc of plastic with a hole, in the right ear, where most dogs of the city have it.
function tag(s, e, level) {
  const L = s.ear, v = e.tag ?? 0.36, seg = [12, 8][level], r = s.plan.tag ?? 0.0125, points = [], faces = []
  const b = step(e.foldAt - max(0.12, e.soft), e.foldAt + max(0.12, e.soft), v), held = [['earR', 1 - b], ['tipR', b]].filter(([, w]) => w > 0.01)
  for (const back of [1, -1]) {
    const n = L.front(v).map((q) => q * -back), at = add(L.mid(v), n, back > 0 ? (e.thick ?? 0.004) + 0.0015 : (e.cup ?? 0.5) * e.wide * 0.1 + 0.001), from = points.length
    points.push({ p: add(at, n, 0.0022), n, held })
    const hole = []
    for (const [grow, deep, tilt] of [[0.82, 0.002, 0.25], [1, 0, 1.5]])
      for (let k = 0; k < seg; k++) {
        const q = (k / seg) * 2 * PI, d = add(add([0, 0, 0], L.across, cos(q)), L.way(v), sin(q) * 1.12)
        points.push({ p: add(add(at, d, r * grow), n, deep - (grow === 1 ? 0.0018 : 0)), n: unit(add(n, d, tilt)), held })
      }
    const right = dot(cross(sub(points[from + 1].p, at), sub(points[from + 2].p, at)), n) > 0
    for (let k = 0; k < seg; k++) {
      const a = from + 1 + k, c = from + 1 + ((k + 1) % seg), d = a + seg, g = c + seg
      for (const f of [[from, a, c], [a, d, c], [c, d, g]]) faces.push(right ? f : [f[0], f[2], f[1]])
    }
    if (level) continue
    for (let k = 0; k < 6; k++) { const q = (k / 6) * 2 * PI; hole.push(points.length); points.push({ p: add(add(add(at, n, 0.0028), L.across, cos(q) * r * 0.17), L.way(v), sin(q) * r * 0.17), n, held, stuff: stuff.claw }) }
    const turn = dot(cross(sub(points[hole[1]].p, at), sub(points[hole[2]].p, at)), n) > 0
    for (let k = 1; k < 5; k++) faces.push(turn ? [hole[0], hole[k], hole[k + 1]] : [hole[0], hole[k + 1], hole[k]])
  }
  // Built on the left like the ear, then moved over.
  return made(points.map((q) => ({ ...q, p: [-q.p[0], q.p[1], q.p[2]], n: [-q.n[0], q.n[1], q.n[2]] })), faces.map(([a, b2, c]) => [a, c, b2]), level, stuff.tag)
}
// Claws and teeth: small bent cones.
export function cones(list, level, what, seg = 5) {
  const points = [], faces = []
  for (const { at, way, long, wide, joint, side = 1 } of list) {
    const from = points.length, a = flat([0.3, 1, 0.2], way), b = cross(way, a), m = (q) => [q[0] * side, q[1], q[2]], held = [[joint, 1]]
    points.push({ p: m(add(at, way, long)), n: m(way), held })
    for (let k = 0; k < seg; k++) {
      const q = (k / seg) * 2 * PI, d = add(add([0, 0, 0], a, cos(q)), b, sin(q))
      points.push({ p: m(add(at, d, wide)), n: m(unit(add(d, way, 0.35))), held })
    }
    for (let k = 0; k < seg; k++) { const f = [from, from + 1 + k, from + 1 + ((k + 1) % seg)]; faces.push(side > 0 ? f : [f[0], f[2], f[1]]) }
  }
  return made(points, faces, level, what)
}
// Long hair that shows at the outline: little three-sided locks, each with the light, the
// colour and the joints of the place it grows from.
function tufts(s, net, c, level, count, seed) {
  const random = dice(seed), { pos, index } = net, faces = index.length / 3
  // Look at one face in so many, with its size.
  const spots = []
  let all = 0
  const tri = (f) => [0, 1, 2].map((k) => { const i = index[f * 3 + k] * 3; return [pos[i], pos[i + 1], pos[i + 2]] })
  const stride = max(1, Math.floor(faces / 9000))
  for (let f = 0; f < faces; f += stride) {
    const [a, b, d] = tri(f), size = hypot(...cross(sub(b, a), sub(d, a))) / 2, p = a.map((v, k) => (v + b[k] + d[k]) / 3)
    const hair = s.plan.hair(s.place(p, c.normal(...p), c.groups(...p)))
    if (!hair || hair[0] <= 0) continue
    all += size * hair[0]
    spots.push([all, f])
  }
  const points = [], rows = []
  if (!spots.length) return null
  for (let i = 0; i < count; i++) {
    const want = ((i + random()) / count) * all
    let lo = 0, hi = spots.length - 1
    while (lo < hi) { const m = (lo + hi) >> 1; spots[m][0] < want ? (lo = m + 1) : (hi = m) }
    const [a, b, d] = tri(spots[lo][1]), r1 = sqrt(random()), r2 = random(), at = a.map((v, k) => v * (1 - r1) + b[k] * r1 * (1 - r2) + d[k] * r1 * r2)
    const n = c.normal(...at, 0.006), g = c.groups(...at), here = s.place(at, n, g)
    let [, long, wide, lift, way] = s.plan.hair(here) ?? [0, 0.01, 0.004, 0.2]
    const look = zones(here), lay = way ? flat(add(flowAt(s, at, n, g), way(here), 1.6), n) : flowAt(s, at, n, g), held = c.pull(...at)
    long *= (0.65 + 0.7 * random()) * [1, 1.12, 1.2][level]; wide *= (0.75 + 0.5 * random()) * [1, 1.75, 2.6][level]
    lift += (random() - 0.5) * 0.2
    const side = cross(n, lay), d1 = unit(add(add(lay, n, lift), side, (random() - 0.5) * 0.55)), sag = [0, -(s.plan.hair.sag ?? 0.25), 0]
    const base = add(at, n, -0.0025), from = points.length
    const nn = unit(add(add(n, side, (random() - 0.5) * 0.25), lay, 0.1)), what = { ...look, flow: d1, held }
    const ring = (o, w, h, shade) => points.push({ p: add(o, side, w), n: unit(add(nn, side, 0.18)), shade, ...what }, { p: add(o, side, -w), n: unit(add(nn, side, -0.18)), shade, ...what }, { p: add(o, n, h), n: nn, shade, ...what })
    ring(base, wide, wide * 0.7 + 0.0025, 0.74)
    if (level === 0 && long > 0.06) {
      const mid = add(base, d1, long * 0.55)
      ring(mid, wide * 0.72, wide * 0.45, 0.9)
      points.push({ p: add(add(mid, unit(add(d1, sag, 1)), long * 0.45), n, -0.001), n: nn, shade: 1, ...what })
      for (const [k, q] of [[0, 2], [2, 1], [1, 0]]) rows.push([from + k, from + q, from + 3 + k], [from + q, from + 3 + q, from + 3 + k], [from + 3 + k, from + 3 + q, from + 6])
    } else {
      points.push({ p: add(base, unit(add(d1, sag, 0.6)), long), n: nn, shade: 1, ...what })
      for (const [k, q] of [[0, 2], [2, 1], [1, 0]]) rows.push([from + k, from + q, from + 3])
    }
  }
  return made(points, rows, level, stuff.fur)
}

// ------------------------------------------------------------------ one dog from its plan

export async function dog(plan) {
  await MeshoptSimplifier.ready
  const J = plan.joints, at = (name) => J[name], S = plan.high / 0.6
  const hd = plan.head, lean = (hd.lean * PI) / 180, dirH = [-sin(lean), cos(lean)], upH = [cos(lean), sin(lean)]
  // A place in the head: u forward from the back of the skull, v up from the line of the mouth, x left.
  const H = (u, v, x = 0) => [x, hd.at[0] + u * dirH[0] + v * upH[0], hd.at[1] + u * dirH[1] + v * upH[1]]
  const inHead = (p) => { const y = p[1] - hd.at[0], z = p[2] - hd.at[1]; return [y * dirH[0] + z * dirH[1], y * upH[0] + z * upH[1], p[0]] }
  const wayH = (u, v, x) => unit([x, u * dirH[0] + v * upH[0], u * dirH[1] + v * upH[1]])
  const wayNeck = unit([0, J.head[1] - J.neck[1], J.head[2] - J.neck[2]])
  const tail = ['tail1', 'tail2', 'tail3', 'tail4'].map(at).concat([plan.tail.end])
  const wayTail = (i) => { const d = sub(tail[min(4, i + 1)], tail[max(0, i)]); return [d[1], d[2]] }

  // The joints of an ear lie on the line of the ear.
  const s = { plan, J, H, inHead, wayH, dirH, upH, wayNeck, tail }
  s.ear = earLine(s, plan.ear)
  J.ear = s.ear.mid(0.02)
  J.tip = s.ear.mid(plan.ear.foldAt)

  // Short legs bend within a short way.
  const low = min(S, J.fore[1] / 0.325)
  plan.share = {
    trunk: (y, z) => { const a = step(J.spine[2] - 0.08 * S, J.spine[2] + 0.08 * S, z), b = step(J.chest[2] - 0.08 * S, J.chest[2] + 0.06 * S, z); return chain(['hips', 'spine', 'chest'], [a, b]) },
    neck: (y, z) => chain(['chest', 'neck', 'head'], [beyond(y, z, J.neck, [wayNeck[1] * 0.75, wayNeck[2] * 0.6 + 0.35], 0.06 * S, 0.025 * S), beyond(y, z, J.head, [wayNeck[1] + dirH[0], wayNeck[2] + dirH[1]], 0.035 * S)]),
    head: () => [['head', 1]],
    jaw: () => [['jaw', 1]],
    arm: (y, z) => chain(['blade', 'arm', 'fore', 'paw'], [beyond(y, z, J.arm, [-1, 0], 0.045 * low), beyond(y, z, J.fore, [-0.93, -0.36], 0.028 * low), beyond(y, z, J.paw, [-1, 0.1], 0.016 * low)]),
    leg: (y, z) => chain(['thigh', 'shin', 'heel', 'toe'], [beyond(y, z, J.shin, [-0.98, -0.2], 0.034 * low), beyond(y, z, J.heel, [-0.72, -0.7], 0.018 * low), beyond(y, z, J.toe, [-0.75, 0.66], 0.013 * low)]),
    tail: (y, z) => chain(['hips', 'tail1', 'tail2', 'tail3', 'tail4'], [0, 1, 2, 3].map((i) => beyond(y, z, tail[i], i ? add([...wayTail(i - 1), 0], [...wayTail(i), 0]).slice(0, 2) : wayTail(0), (i ? 0.03 : 0.022) * S))),
  }

  const c = new Body(J, plan), jaw = new Body(J, plan)
  const soft = S
  const M = { mirror: true }
  // Trunk and neck.
  c.put(loft([0, 0], [0, 1], plan.trunk), { joint: 'trunk', k: 0.05 * soft })
  c.put(loft(plan.neck.from, sub(plan.neck.to, plan.neck.from), plan.neck.rows), { joint: 'neck', k: 0.06 * soft })
  // Head.
  const inch = hd.inch ?? 1
  const egg = (u, v, x, r, o = {}) => c.ball(H(u * inch, v * inch, x * inch), r.map((q) => q * inch), { joint: 'head', k: 0.018 * inch, ...o, turn: [hd.lean + (o.turn?.[0] ?? 0), o.turn?.[1] ?? 0, o.turn?.[2] ?? 0] })
  c.put(loft(hd.at, dirH, hd.rows), { joint: 'head', k: 0.03 * inch })
  for (const [u, v, x, r, o] of hd.eggs ?? []) egg(u, v, x, r, { mirror: x > 0, ...o })
  // The eyes lie as deep as they do in a skull: a little more than half a radius.
  const eye = { ...hd.eye, look: wayH(...hd.eye.look) }
  {
    let p = add(H(...hd.eye.at), eye.look, 0.03)
    for (let i = 0; i < 40; i++) p = add(p, eye.look, -c.distance(...p) * 0.8)
    eye.at = add(p, eye.look, -eye.r * (eye.deep ?? 0.52))
  }
  c.ball(eye.at, eye.r * 1.1, { joint: null, cut: true, k: 0.004 * inch, mirror: true })
  c.ball(H(...hd.nose.at), [0.8, 0.52, 0.7].map((q) => q * hd.nose.r), { joint: null, cut: true, k: 0.002 * inch, turn: [hd.lean, 0, 0] })
  jaw.put(loft(hd.at, dirH, hd.jaw), { joint: 'jaw', k: 0.01 })
  // Legs.
  const L = plan.legs
  c.put(loft([0, 0], [-1, 0], L.shoulder.map(([y, f, b, x, half]) => [-y, f, b, half, x, 2.1])), { joint: 'armL', k: 0.042 * soft, ...M })
  c.put(loft([0, 0], [-1, 0], L.fore.map(([y, f, b, x, half]) => [-y, f, b, half, x, 2.2])), { joint: 'armL', k: 0.016 * soft, ...M })
  c.put(loft([0, 0], [-1, 0], L.thigh.map(([y, f, b, x, half]) => [-y, f, b, half, x, 2.1])), { joint: 'legL', k: 0.04 * soft, ...M })
  c.put(loft([J.shin[1], J.shin[2]], [J.heel[1] - J.shin[1], J.heel[2] - J.shin[2]], L.shank.map(([s, f, b, x, half]) => [s, f, b, half, x, 2.1])), { joint: 'legL', k: 0.022 * soft, ...M })
  c.put(loft([0, 0], [-1, 0], L.hock.map(([y, f, b, x, half]) => [-y, f, b, half, x, 2.2])), { joint: 'legL', k: 0.013 * soft, ...M })
  for (const [group, p, r, o] of plan.muscles ?? []) c.ball(p, r, { joint: group, mirror: p[0] !== 0, ...o, k: (o?.k ?? 0.03) * S })
  const claws = []
  for (const [group, joint, P] of [['armL', 'pawL', L.paw], ['legL', 'toeL', L.foot]]) {
    const { at: [x, z], wide, long, high } = P
    c.ball([x, high * 0.52, z - long * 0.08], [wide * 0.43, high * 0.52, long * 0.36], { joint: group, k: wide * 0.19, ...M })
    // Four toes, the two in the middle further forward; each arched, with a claw.
    ;[[-0.355, 0.10, 0.9], [-0.125, 0.235, 1], [0.125, 0.235, 1], [0.355, 0.10, 0.9]].forEach(([dx, dz, s]) => {
      const toe = [x + dx * wide, high * 0.40 * s, z + dz * long]
      c.ball(toe, [wide * 0.142, high * 0.42 * s, long * 0.235], { joint: group, k: wide * 0.08, turn: [14, dx * 34, 0], ...M })
      claws.push({ joint, at: [x + dx * wide * 1.06, high * 0.30, z + (dz + 0.215) * long], way: unit([dx * 0.5, -0.62, 0.8]), long: long * 0.1, wide: wide * 0.05 })
    })
  }
  // Tail.
  c.rope(tail.map((p, i) => [...p, plan.tail.radii[i]]), { joint: 'tail', k: plan.tail.radii[1] * 0.5 })

  const all = new Clay()
  all.pieces = [...c.pieces, ...jaw.pieces]
  const shade = (p, n) => all.shade(p, n)

  // The head and the paws need finer faces than the back.
  const middleHead = H(hd.size * 0.55, hd.size * 0.12)
  const weight = (p) => {
    const d = hypot(p[0] - middleHead[0], p[1] - middleHead[1], p[2] - middleHead[2])
    const h = 1 - step(hd.size * 0.45, hd.size * 0.95, d), low = 1 - step(0.08 * S, 0.2 * S, p[1])
    return h > 0 ? { from: middleHead, much: 1 + 1.5 * h } : { from: [sign(p[0]) * J.paw[0], 0.02, p[2] > 0 ? L.paw.at[1] : L.foot.at[1]], much: 1 + 0.9 * low }
  }

  s.clay = c
  s.trunk = lines(plan.trunk.map((r) => [r[0], r[1], r[2]]))
  // Along the head the colours count from landmark to landmark: 0.505 is the stop of every dog.
  const mark = between([0, hd.stop, 1], [0, 0.505, 1]), unmark = between([0, 0.505, 1], [0, hd.stop, 1])
  s.place = (p, n, g) => {
    const [u, v, x] = inHead(p), out = [0, 0], none = [0, 0], z = min(plan.trunk.at(-1)[0], max(plan.trunk[0][0], p[2]))
    s.trunk(z, out, none)
    const of = (name) => max(g[name + 'L'] ?? 0, g[name + 'R'] ?? 0, g[name] ?? 0)
    return { s, p, n, g, u: mark(u / hd.size), v: v / hd.size, x: abs(x) / hd.size, h: clamp((p[1] - out[1]) / (out[0] - out[1])), trunk: of('trunk'), neck: of('neck'), head: of('head'), jaw: of('jaw'), arm: of('arm'), leg: of('leg'), tail: of('tail'), J }
  }
  // Inside the mouth it is pink, and the edge of the lips is black skin.
  const across = lines(hd.rows.map((q) => [q[0], q[3]]))
  const lip = (here) => {
    const up = dot(here.n, [0, ...upH]), half = [0]
    if (here.u < 0.56 || (here.jaw ? up < 0.5 : up > -0.6 || here.v > 0.012)) return {}
    across(min(unmark(here.u), 0.99) * hd.size, half, [0])
    if (here.x * hd.size > half[0] * (here.u < 0.64 ? 0.7 : 1)) return {}
    return { stuff: here.x * hd.size > half[0] * 0.6 || here.u > 0.9 ? stuff.nose : stuff.mouth }
  }
  const paint = (p, n) => {
    const g = c.groups(...p), here = s.place(p, n, g)
    return { ...zones(here), flow: flowAt(s, p, n, g), ...lip(here) }
  }
  const paintJaw = (p, n) => {
    const here = s.place(p, n, { jaw: 1 })
    return { ...zones(here), flow: flowAt(s, p, n, { jaw: 1 }), ...lip(here) }
  }
  const parts = [], cell = max(0.0021, 0.0036 * S) * (process.env.DRAFT ? 1.5 : 1)
  const thick = c.skin(cell), chin = jaw.skin(cell * 0.8)
  const budget = { body: [5900, 1860, 610], jaw: [380, 110, 30], nose: [240, 60, 14], tongue: [70, 24, 0], tufts: [900, 170, 0], ...plan.faces }
  // The nose: a wet pad with two nostrils and a furrow.
  const pad = new Clay(), N = hd.nose, nr = N.r, nose = (u, v, x, r, o = {}) => pad.ball(H(N.at[0] + u * nr, N.at[1] + v * nr, x * nr), r.map((q) => q * nr), { joint: 'head', k: 0.18 * nr, ...o, turn: [hd.lean + (o.turn?.[0] ?? 0), o.turn?.[1] ?? 0, 0] })
  nose(0, 0, 0, [1.02, 0.74, 0.72])
  nose(0.12, 0.2, 0.42, [0.52, 0.5, 0.56], { mirror: true })
  nose(0.2, -0.42, 0, [0.42, 0.36, 0.4])
  nose(0.72, 0.02, 0.5, [0.24, 0.2, 0.5], { cut: true, k: 0.08 * nr, mirror: true, turn: [0, 24] })
  nose(0.5, -0.12, 0.92, [0.3, 0.1, 0.42], { cut: true, k: 0.08 * nr, mirror: true, turn: [0, 50] })
  pad.limb(H(N.at[0] + 0.72 * nr, N.at[1] + 0.1 * nr), H(N.at[0] + 0.66 * nr, N.at[1] - 0.9 * nr), 0.07 * nr, 0.09 * nr, { cut: true, k: 0.08 * nr })
  const wet = pad.skin(nr / 9)
  const licks = new Clay().put(loft(hd.at, dirH, hd.tongue ?? hd.jaw.slice(1, -1).map(([u, , , half], i, l) => [u, (i === l.length - 1 ? 0.013 : 0.0165) * inch, 0.004 * inch, half * 0.6])), { joint: 'jaw' })
  const lick = licks.skin(0.003 * inch)
  const flatly = () => ({ from: [0, 0, 0], much: 1 })
  for (let level = 0; level < 3; level++) {
    const only = (n) => [0, 1, 2].map((l) => (l === level ? n : 0)), whole = only(1e6)
    const skin = lighter(thick, budget.body[level], weight)
    parts.push({ net: skin, clay: c, around: { shade }, cell: cell * [1, 1.8, 3.5][level], faces: whole, stuff: stuff.fur, paint })
    parts.push({ net: lighter(chin, budget.jaw[level], weight), clay: jaw, around: { shade }, cell: cell * [1, 1.6, 3][level], faces: whole, stuff: stuff.fur, paint: paintJaw })
    parts.push({ net: lighter(wet, budget.nose[level], flatly), clay: pad, cell: nr / 9, faces: whole, stuff: stuff.nose, joint: 'head', paint: (p, n) => (pad.shade(p, n) < 0.62 ? { normal: [0, -0.96, -0.28] } : {}) })
    if (budget.tongue[level]) parts.push({ net: lighter(lick, budget.tongue[level], flatly), clay: licks, cell: 0.003, faces: whole, stuff: stuff.mouth, joint: 'jaw' })
    for (const side of [1, -1]) {
      parts.push(eyeCap(eye, side, level))
      if (level < 2) parts.push(lids(eye, side, level))
      parts.push(...ear(s, plan.ear, side, level))
      if (!level) parts.push(fringe(s, plan.ear, side, 10))
    }
    if (level < 2) parts.push(tag(s, plan.ear, level))
    if (level === 0) {
      parts.push(cones(claws.flatMap((q) => [q, { ...q, side: -1, joint: flip(q.joint) }]), level, stuff.claw))
      const fang = (u, v, x, up) => [1, -1].map((side) => ({ at: H(u * hd.size, v * hd.size, x * hd.size), way: wayH(0.15 * -up, up, 0.1), long: 0.05 * hd.size, wide: 0.012 * hd.size, joint: up > 0 ? 'jaw' : 'head', side }))
      parts.push(cones([...fang(0.84, 0, 0.075, -1), ...fang(0.875, 0, 0.06, 1)], level, stuff.tooth, 4))
    }
    if (budget.tufts[level]) { const hair = tufts(s, thick, c, level, budget.tufts[level], 7 + level); if (hair) parts.push(hair) }
    if (plan.hair.chin && level < 2) parts.push(tufts(s, chin, jaw, level, plan.hair.chin[level], 77 + level))
  }
  // "back" is what tools/animals/plan.mjs reads to give a dog its real height.
  const facts = { high: plan.high, back: plan.high, long: plan.trunk.at(-1)[0] - plan.trunk[0][0] + 0.03 * S, wide: 2 * max(...plan.trunk.map((q) => q[3])), belly: min(...plan.trunk.map((q) => q[2])), ...plan.facts }
  return { joints: named(J), parts, facts, s }
}

// ------------------------------------------------------------------ how the hair lies

function flowAt(s, p, n, g) {
  const [x, y, z] = p, J = s.J, side = sign(x) || 1
  const f = [0, 0, 0], put = (v, w) => { f[0] += v[0] * w; f[1] += v[1] * w; f[2] += v[2] * w }
  for (const [k, w] of Object.entries(g)) {
    const q = k.replace(/[LR]$/, '')
    if (q === 'trunk') put([0, -0.42 - 0.35 * abs(n[0]), -0.86], w)
    else if (q === 'neck') put(unit([side * 0.1, -s.wayNeck[1] - 0.25 * abs(n[0]), -s.wayNeck[2] + 0.1]), w)
    else if (q === 'head' || q === 'jaw') {
      const [u, v] = s.inHead(p)
      // From the nose backwards, over the forehead to the ears, down the cheeks and on into the neck.
      const a = s.wayH(-1, -0.25 * step(0.2, 0, v / s.plan.head.size), side * 0.2 * step(0.4, 0.2, u / s.plan.head.size)), b = [0, -s.wayNeck[1], -s.wayNeck[2]], t = step(0.34, 0.02, u / s.plan.head.size) * 0.9
      put([0, 1, 2].map((k) => lerp(a[k], b[k], t)), w * 1.2)
    } else if (q === 'arm') put([0, -0.95, y > J.fore[1] ? -0.35 : -0.12], w)
    else if (q === 'leg') put([0, -0.92, y > J.shin[1] ? -0.4 : -0.25], w)
    else if (q === 'tail') {
      let best = 0
      for (let i = 0; i < 4; i++) if (hypot(...sub(p, s.tail[i])) < hypot(...sub(p, s.tail[best]))) best = i
      put(unit(sub(s.tail[best + 1], s.tail[best])), w)
    }
  }
  return flat(f, n)
}

// ------------------------------------------------------------------ where the colours come first

// For every colour a number from 0 (never) to 1 (first of all), see animalFur.js.
const bump = (v, at, wide) => exp(-(((v - at) / wide) ** 2))
export function zones(q) {
  const { p, n, u, v, x, h, J } = q, high = v / q.s.plan.head.lift, under = clamp(-n[1])
  const list = []
  const put = (w, saddle, white, mask, pale, long) => w > 0 && list.push([w, saddle, white, mask, pale, long])
  // How far down a leg: 1 at the elbow or knee, 0 at the ground.
  const inner = clamp(-n[0] * sign(p[0]) * 1.2)
  const chest = step(0.6, 1, (p[2] - J.blade[2]) / (J.arm[2] - J.blade[2] + 0.05)) * step(0.05, 0.6, n[2] + under * 0.5)
  put(q.trunk, lerp(0.26, 0.86, h) - 0.22 * chest - 0.1 * under, max(lerp(0.52, 0.06, step(0.08, 0.95, h)), chest * lerp(0.97, 0.7, step(0, 0.09, abs(p[0])))) + 0.08 * under, 0, max(lerp(0.98, 0.02, step(0, 0.8, h)), 0.9 * under, chest * 0.7), 0.45 + 0.2 * under)
  // On the neck, "above" is the side of the nape.
  const nape = dot(n, [0, q.s.wayNeck[2], -q.s.wayNeck[1]])
  put(q.neck, 0.52 + 0.30 * nape - 0.1 * step(0.2, 1, -nape), 0.42 - 0.3 * nape + 0.42 * step(0.35, 0.95, -nape) * step(0.09, 0.02, abs(p[0])), 0.1, 0.42 - 0.46 * nape, 0.85)
  // The head: u from the back of the skull to the nose, v up from the line of the mouth.
  const muzzle = step(0.5, 0.66, u), brow = bump(u, 0.478, 0.034) * bump(x, 0.112, 0.032) * step(0.275, 0.31, high), roundEye = bump(u, 0.475, 0.09) * bump(high, 0.23, 0.07) * step(0.06, 0.12, x)
  const top = step(0.16, 0.33, v), blaze = bump(x, 0, 0.055) * step(0.12, 0.2, v)
  const headAt = [
    lerp(0.24 + 0.42 * top * lerp(0.35, 1, step(0.52, 0.4, u)), 0.2 + 0.26 * step(0.12, 0.19, v), muzzle) - 0.55 * brow,
    clamp(lerp(0.2 - 0.05 * top + 0.5 * blaze * step(0.05, 0.5, u) - 0.2 * roundEye, 0.66 + 0.26 * step(0.66, 0.95, u) + 0.2 * blaze, muzzle)),
    clamp(lerp(0.28, 0.98, clamp((u - 0.36) / 0.54)) + 0.3 * roundEye - 0.12 * blaze * (1 - muzzle)),
    clamp(lerp(0.62 - 0.5 * top, 0.5, muzzle) + 0.3 * brow + 0.25 * step(0.1, 0, v)),
    lerp(0.4, 0.08, step(0.15, 0.6, u)),
  ]
  put(q.head, ...headAt)
  put(q.jaw, 0.14, 0.88, 0.8, 0.8, 0.12)
  const low = clamp(p[1] / J.fore[1]), lowH = clamp(p[1] / J.shin[1])
  put(q.arm, lerp(0.07, 0.36, step(0.45, 1.25, p[1] / J.fore[1])) + 0.1 * clamp(n[0] * sign(p[0])) * step(0.9, 1.4, p[1] / J.fore[1]), lerp(0.95, 0.5, step(0.08, 0.95, low)) - 0.32 * step(1, 1.5, p[1] / J.fore[1]) * (1 - inner) - (n[2] < 0 ? 0.05 : 0), 0, lerp(0.6, 0.38, step(0.6, 1.4, p[1] / J.fore[1])) + 0.3 * inner + 0.15 * clamp(-n[2]), lerp(0.1, 0.45, step(0.5, 1.3, p[1] / J.fore[1])))
  put(q.leg, lerp(0.07, 0.5, step(0.75, 1.5, p[1] / J.shin[1])) + 0.08 * clamp(-n[2]) * step(0.5, 0.9, lowH) - 0.2 * inner, lerp(0.93, 0.44, step(0.06, 0.95, lowH)) - 0.3 * step(1, 1.45, p[1] / J.shin[1]) * (1 - inner), 0, lerp(0.55, 0.34, step(0.7, 1.4, p[1] / J.shin[1])) + 0.35 * inner + 0.3 * clamp(-n[2]) * step(0.7, 1, lowH), lerp(0.12, 0.5, step(0.6, 1.3, p[1] / J.shin[1])))
  if (q.tail > 0) {
    const T = q.s.tail, e = hypot(...sub(p, T[4])), all = hypot(...sub(T[0], T[4])), tip = 1 - clamp(e / all), d = unit(sub(T[4], T[0])), up = dot(n, flat([0, 0.3, -1], d))
    put(q.tail * step(0.02, 0.2, tip + 0.1), 0.56 + 0.16 * up + 0.2 * step(0.65, 0.95, tip), 0.14 + 0.78 * step(0.62, 0.95, tip), 0, 0.42 - 0.35 * up, 0.95)
  }
  const sum = list.reduce((t, l) => t + l[0], 0) || 1, mean = (k) => clamp(list.reduce((t, l) => t + l[0] * l[k], 0) / sum)
  return { zone: [mean(1), mean(2), mean(3), mean(4)], long: clamp(mean(5) * (q.s.plan.coat ?? 1)), along: clamp((p[2] + 0.5) * 0.9) }
}

// Where hair is long enough to be seen at the outline: how much, how long, how wide, how far
// it stands off, and which way it goes if not with the rest of the fur.
const longHair = (o) => Object.assign((q) => {
  const back = clamp(-q.n[2]), under = clamp(-q.n[1]), front = step(0.1, 0.8, dot(q.n, [0, -q.s.wayNeck[2], q.s.wayNeck[1]]))
  const high = q.J.hips[1], elbow = q.J.fore[1]
  let most = 0, best = null
  const take = (w, hair) => { if (hair && w * hair[0] > most) (most = w * hair[0]), (best = [most, ...hair.slice(1)]) }
  if (q.jaw) { take(step(0.2, 0.7, max(under, abs(q.n[0]))) * step(0.45, 0.6, q.u), o.beard); return best }
  if (q.head > 0.5) {
    take(step(0.62, 0.72, q.u) * step(0.16, 0.08, q.v) * step(0.99, 0.9, q.u), o.lip)
    take(bump(q.u, 0.47, 0.07) * step(0.3, 0.36, q.v), o.brow)
    take(step(0.42, 0.25, q.u) * step(0.32, 0.2, q.v), o.cheek)
    return best
  }
  take(q.tail * (1 - q.trunk * 0.7), o.tail)
  take(q.neck * step(0.35, 0.05, q.head) * (0.25 + 0.75 * max(front, step(0.5, 0.9, abs(q.n[0])))), o.ruff)
  take(q.leg * step(0.6, 0.76, q.p[1] / high) * step(0.35, 0.8, back), o.thigh)
  take(q.arm * step(0.35, 0.5, q.p[1] / high) * step(0.95, 0.7, q.p[1] / q.J.arm[1]) * step(0.45, 0.85, back), o.elbow)
  take(q.trunk * step(0.55, 0.9, under), o.belly)
  take(q.trunk * (1 - under) + 0.6 * q.arm * step(0.8, 1.1, q.p[1] / elbow) + 0.8 * q.leg * step(0.8, 1, q.p[1] / q.J.shin[1]), o.body)
  take((q.arm * step(1, 0.8, q.p[1] / elbow) + q.leg * step(1, 0.8, q.p[1] / q.J.shin[1])) * step(0.1, 0.25, q.p[1] / elbow), o.legs)
  return best
}, o)

// ------------------------------------------------------------------ heads and legs from a few numbers

// Between landmarks: from a row of old places to a row of new ones.
const between = (from, to) => (v) => {
  let i = 0
  while (i < from.length - 2 && v > from[i + 1]) i++
  return lerp(to[i], to[i + 1], (v - from[i]) / (from[i + 1] - from[i]))
}
// The rows of the first head, measured from the dogs with much of a shepherd in them.
const skull = [
  [0.000, 0.066, -0.014, 0.048, 2, 0.5],
  [0.028, 0.087, -0.034, 0.066, 2, 0.55],
  [0.058, 0.096, -0.043, 0.074, 2, 0.5],
  [0.086, 0.095, -0.042, 0.073, 2, 0.46],
  [0.106, 0.086, -0.034, 0.063, 2.1, 0.46],
  [0.123, 0.066, -0.023, 0.050, 2.2, 0.44],
  [0.140, 0.054, -0.017, 0.0425, 2.4, 0.44],
  [0.166, 0.049, -0.015, 0.0385, 2.5, 0.44],
  [0.194, 0.045, -0.014, 0.0350, 2.5, 0.44],
  [0.214, 0.040, -0.010, 0.0305, 2.4, 0.46],
  [0.227, 0.031, 0.001, 0.019, 2, 0.5],
]
const chinRows = [
  [0.045, 0.010, -0.050, 0.044, 2, 0.4],
  [0.088, 0.011, -0.046, 0.045, 2.2, 0.45],
  [0.128, 0.012, -0.037, 0.0370, 2.4, 0.5],
  [0.162, 0.012, -0.030, 0.0325, 2.5, 0.5],
  [0.192, 0.011, -0.0255, 0.0280, 2.5, 0.5],
  [0.212, 0.008, -0.018, 0.018, 2.2, 0.5],
]
// size = back of the skull to the nose. stop = where the muzzle begins (share of the size). The
// others say how much higher or wider than the first head: skull, cheeks, muzzle, lips, chin, step.
export function headOf({ size, at, lean, stop = 0.505, skullHigh = 1, skullWide = 1, cheek = 1, muzzleHigh = 1, muzzleWide = 1, tip = 1, lip = 1, chin = 1, brow = 1, eye = {}, nose = {} }) {
  const k = size / 0.228, along = between([0, 0.505, 1], [0, stop, 1]), U = (u) => along(u / 0.228) * size
  const isSkull = (u) => 1 - step(0.095, 0.135, u), front = (u) => lerp(1, tip, step(0.14, 0.215, u))
  const row = ([u, up, down, half, square, wide]) => {
    const w = isSkull(u)
    return [U(u), up * k * lerp(muzzleHigh, skullHigh, w), down * k * lerp(lip, cheek, w), half * k * lerp(muzzleWide, skullWide, w) * front(u), 0, square, wide]
  }
  return {
    at, lean, size, stop, inch: k, lift: lerp(1, skullHigh, 0.6),
    rows: skull.map(row),
    jaw: chinRows.map(([u, up, down, half, square, wide]) => [U(u), up * k, down * k * chin * lerp(1, cheek, isSkull(u)), half * k * lerp(muzzleWide, skullWide, isSkull(u)) * front(u), 0, square, wide]),
    eggs: [
      [U(0.074) / k, 0.010, 0.046 * skullWide, [0.030 * cheek, 0.040 * cheek, 0.038]],
      ...(!brow ? [] : [
      [U(0.101) / k, 0.0735 * skullHigh, 0.037 * skullWide, [0.018, 0.0062 * brow, 0.014], { k: 0.022 }],
      // The inner end of the brow stands higher than the outer one, or the dog looks angry.
      [U(0.108) / k, 0.0675 * skullHigh, 0.0175 * skullWide, [0.015, 0.0080, 0.0125], { k: 0.02 }],
      ]),
      [U(0.192) / k, 0.004, 0.019 * muzzleWide * tip, [0.017 * muzzleWide * tip, 0.017 * lip, 0.028], { k: 0.010 }],
    ],
    eye: { at: [U(0.114), (eye.high ?? 0.058) * k * lerp(1, skullHigh, 0.6), 0.040 * k * (eye.apart ?? skullWide)], r: 0.0096 * k * (eye.r ?? 1), look: eye.look ?? [0.82, 0.14, 0.56], slant: eye.slant ?? 0.12, open: eye.open ?? 0.68, deep: eye.deep ?? 0.6 },
    nose: { at: [size - 0.001, 0.028 * k * muzzleHigh], r: 0.0165 * k * (nose.r ?? 1) },
  }
}
// The legs of the first dog; other dogs have their own landmarks, and their own width (x) and depth.
const limb = {
  // y, front, back, x, half width
  shoulder: [
    [0.555, 0.175, 0.095, 0.050, 0.030],
    [0.500, 0.215, 0.080, 0.064, 0.036],
    [0.440, 0.255, 0.078, 0.074, 0.040],
    [0.395, 0.252, 0.088, 0.078, 0.040],
    [0.350, 0.225, 0.100, 0.078, 0.036],
    [0.315, 0.200, 0.112, 0.076, 0.029],
  ],
  fore: [
    [0.360, 0.204, 0.106, 0.077, 0.036],
    [0.325, 0.200, 0.108, 0.076, 0.034],
    [0.280, 0.196, 0.124, 0.075, 0.030],
    [0.230, 0.193, 0.134, 0.074, 0.0265],
    [0.170, 0.192, 0.142, 0.073, 0.0235],
    [0.125, 0.193, 0.144, 0.072, 0.0240],
    [0.098, 0.194, 0.146, 0.072, 0.0240],
    [0.070, 0.200, 0.154, 0.072, 0.0220],
    [0.045, 0.210, 0.162, 0.072, 0.0240],
  ],
  thigh: [
    [0.545, -0.200, -0.285, 0.040, 0.026],
    [0.500, -0.165, -0.325, 0.050, 0.044],
    [0.450, -0.140, -0.343, 0.056, 0.052],
    [0.400, -0.128, -0.336, 0.062, 0.051],
    [0.360, -0.126, -0.312, 0.067, 0.045],
    [0.320, -0.133, -0.280, 0.071, 0.037],
    [0.285, -0.155, -0.262, 0.073, 0.027],
  ],
  // along the shin, then front and back of it
  shank: [
    [0.000, 0.034, -0.050, 0.075, 0.034],
    [0.050, 0.028, -0.045, 0.076, 0.031],
    [0.110, 0.020, -0.032, 0.075, 0.024],
    [0.165, 0.016, -0.024, 0.073, 0.0185],
    [0.215, 0.017, -0.024, 0.072, 0.0185],
  ],
  hock: [
    [0.194, -0.318, -0.350, 0.072, 0.0135],
    [0.170, -0.294, -0.349, 0.072, 0.0205],
    [0.140, -0.289, -0.340, 0.071, 0.0210],
    [0.090, -0.284, -0.329, 0.071, 0.0190],
    [0.045, -0.275, -0.326, 0.070, 0.0215],
  ],
}
const firstFront = { withers: [0.594, 0.135], shoulder: [0.415, 0.225], elbow: [0.325, 0.145], wrist: [0.105, 0.168] }
const firstHind = { croup: [0.567, -0.24], hip: [0.470, -0.245], stifle: [0.325, -0.170], hock: [0.168, -0.318], toe: [0.042, -0.302] }
// front, hind: landmarks [y, z]. apart = how far the legs stand from the middle, wide/deep = how thick.
function limbs({ front, hind, apart = [1, 1], wide = 1, deep = 1, ham = 1, low = 1, paw, foot, middle, neck, head, tail, breast }) {
  const f = { ...firstFront, ...front }, h = { ...firstHind, ...hind }
  const fy = [0, 0.105, 0.325, 0.415, 0.594], hy = [0, 0.042, 0.168, 0.325, 0.470, 0.567]
  const FY = between(fy, [0, f.wrist[0], f.elbow[0], f.shoulder[0], f.withers[0]]), FZ = [between(fy, [0.168, 0.168, 0.145, 0.225, 0.135]), between(fy, [f.wrist[1], f.wrist[1], f.elbow[1], f.shoulder[1], f.withers[1]])]
  const HY = between(hy, [0, h.toe[0], h.hock[0], h.stifle[0], h.hip[0], h.croup[0]]), HZ = [between(hy, [-0.302, -0.302, -0.318, -0.170, -0.245, -0.24]), between(hy, [h.toe[1], h.toe[1], h.hock[1], h.stifle[1], h.hip[1], h.croup[1]])]
  // "low" thins or thickens the legs from the elbow and the knee down.
  // What stands off from the line of the joints (point of the hock, back of the thigh) grows with the dog.
  const grow = (f.withers[0] / 0.594 + deep) / 2
  const map = (Y, [Z0, Z1], x1, much, from) => ([y, a, b, x, half]) => { const c = (a + b) / 2, z = Z1(y) + (c - Z0(y)) * grow, t = lerp(low, 1, step(from * 0.5, from * 1.15, y)); return [Y(y), z + (a - c) * deep * much * t, z + (b - c) * deep * much * t, x * x1, half * wide * much * t] }
  const long = hypot(h.stifle[0] - h.hock[0], h.stifle[1] - h.hock[1]) / hypot(0.157, 0.148)
  const [xf, xh] = apart, s = f.withers[0] / 0.594
  const joints = {
    hips: [0, h.hip[0] + 0.035 * s, h.hip[1] + 0.01 * s], spine: [0, h.hip[0] + 0.035 * s, middle[0]], chest: [0, h.hip[0] + 0.035 * s, middle[1]], neck: [0, ...neck], head: [0, ...head], jaw: [0, 0, 0],
    ...Object.fromEntries(tail.slice(0, 4).map((p, i) => ['tail' + (i + 1), [0, ...p]])),
    blade: [0.05 * xf, f.withers[0] - 0.039 * s, f.withers[1]], arm: [0.078 * xf, ...f.shoulder], fore: [0.076 * xf, ...f.elbow], paw: [0.072 * xf, ...f.wrist],
    thigh: [0.055 * xh, ...h.hip], shin: [0.076 * xh, ...h.stifle], heel: [0.072 * xh, ...h.hock], toe: [0.070 * xh, ...h.toe],
  }
  return {
    joints,
    legs: {
      shoulder: limb.shoulder.map(map(FY, FZ, xf, 1, 0.325)), fore: limb.fore.map(map(FY, FZ, xf, 1, 0.325)),
      thigh: limb.thigh.map(map(HY, HZ, xh, ham, 0.2)), hock: limb.hock.map(map(HY, HZ, xh, 1, 0.325)),
      shank: limb.shank.map(([q, a, b, x, half], i) => { const t = lerp(1, low, i / 4); return [q * long, a * deep * t, b * deep * t, x * xh, half * wide * t] }),
      paw: { at: [0.072 * xf, f.wrist[1] + paw[1] * 0.36], wide: paw[0], long: paw[1], high: paw[2] },
      foot: { at: [0.070 * xh, h.toe[1] + foot[1] * 0.25], wide: foot[0], long: foot[1], high: foot[2] },
    },
    muscles: [
      // The front of the chest, the haunch, the muscle behind the upper arm, the point of the elbow.
      ['trunk', [0, ...breast[0]], breast[1], { k: 0.06 }],
      ['legL', [0.055 * xh, h.hip[0] + 0.015 * s, h.hip[1] - 0.017 * s], [0.046 * wide * ham * s, 0.060 * s, 0.062 * deep * ham * s]],
      ['armL', [0.084 * xf, f.elbow[0] + (f.shoulder[0] - f.elbow[0]) * 0.66, f.elbow[1] - 0.007 * s], [0.026 * wide * s, 0.060 * s, 0.044 * deep * s], { k: 0.022 }],
      ['armL', [0.077 * xf, f.elbow[0] + 0.005 * s, f.elbow[1] - 0.033 * deep * s], [0.016 * wide * s, 0.022 * s, 0.016 * s], { k: 0.014 }],
    ],
  }
}
// The hinge of the jaw lies under the ears.
const hinge = (head) => { const a = (head.lean * PI) / 180, u = head.size * 0.36, v = head.size * 0.03; return [0, head.at[0] - u * sin(a) + v * cos(a), head.at[1] + u * cos(a) + v * sin(a)] }
const build = (plan, body) => { const q = { ...plan, ...body }; q.joints.jaw = hinge(q.head); q.tail = { end: [0, ...plan.tail.line[4]], radii: plan.tail.radii }; return q }

// ------------------------------------------------------------------ the plans

// Rows of a trunk: z, back, belly, half width, middle, squareness, height of the widest place.
// Rows of a neck: along the line from -> to, side of the nape, side of the throat, half width.

// The big street mix with much of a shepherd in it. 60 cm at the withers.
function shepherd() {
  const tail = { line: [[0.515, -0.325], [0.440, -0.385], [0.345, -0.410], [0.255, -0.415], [0.185, -0.405]], radii: [0.036, 0.040, 0.044, 0.038, 0.012] }
  return build({
    facts: { ears: earsAs.tipped, tail: tailAs.bushy },
    high: 0.6,
    trunk: [
      [-0.335, 0.485, 0.440, 0.030],
      [-0.310, 0.528, 0.405, 0.054],
      [-0.260, 0.556, 0.390, 0.068],
      [-0.200, 0.567, 0.396, 0.072],
      [-0.130, 0.569, 0.388, 0.078],
      [-0.060, 0.571, 0.358, 0.091, 0, 2.1, 0.52],
      [0.020, 0.577, 0.328, 0.100, 0, 2.1, 0.55],
      [0.090, 0.588, 0.312, 0.098, 0, 2.1, 0.55],
      [0.150, 0.594, 0.316, 0.088, 0, 2, 0.5],
      [0.210, 0.565, 0.336, 0.083, 0, 2, 0.45],
      [0.245, 0.535, 0.356, 0.074, 0, 2, 0.45],
      [0.268, 0.505, 0.385, 0.052],
    ],
    neck: { from: [0.478, 0.142], to: [0.692, 0.306], rows: [[0.00, 0.105, -0.128, 0.086], [0.07, 0.096, -0.125, 0.087], [0.14, 0.086, -0.108, 0.082], [0.20, 0.076, -0.091, 0.075], [0.27, 0.060, -0.068, 0.062]] },
    head: headOf({ size: 0.228, at: [0.662, 0.282], lean: 12 }),
    ear: { ...earRest, at: [0.036, 0.074, 0.046], long: 0.108, wide: 0.068, foldAt: 0.42, soft: 0.13, root: 1.22, belly: 1.35, cup: 0.5, point: 0.72, tag: 0.42 },
    tail,
    hair: longHair({ tail: [3, 0.044, 0.0042, 0.20], ruff: [0.7, 0.040, 0.0042, 0.05], thigh: [2.6, 0.038, 0.0042, 0.18], elbow: [2, 0.024, 0.0035, 0.2], belly: [0.8, 0.022, 0.0045, 0.1] }),
  }, limbs({ paw: [0.063, 0.090, 0.038], foot: [0.057, 0.084, 0.035], middle: [-0.06, 0.11], neck: [0.505, 0.185], head: [0.692, 0.306], tail: tail.line, breast: [[0.440, 0.228], [0.074, 0.078, 0.068]] }))
}

// Lean and smooth, with hanging ears and a thin tail. 55 cm.
function hound() {
  const tail = { line: [[0.478, -0.290], [0.405, -0.345], [0.312, -0.375], [0.225, -0.380], [0.150, -0.350]], radii: [0.021, 0.0175, 0.0145, 0.0115, 0.0055] }
  return build({
    facts: { ears: earsAs.down, tail: tailAs.sabre },
    high: 0.55, coat: 0.42,
    trunk: [
      [-0.298, 0.450, 0.410, 0.026],
      [-0.275, 0.490, 0.378, 0.046],
      [-0.230, 0.516, 0.366, 0.058],
      [-0.180, 0.528, 0.378, 0.060],
      [-0.115, 0.531, 0.366, 0.064],
      [-0.050, 0.530, 0.328, 0.076, 0, 2.1, 0.52],
      [0.020, 0.534, 0.294, 0.086, 0, 2.1, 0.55],
      [0.085, 0.543, 0.279, 0.085, 0, 2.1, 0.55],
      [0.138, 0.548, 0.284, 0.076, 0, 2, 0.5],
      [0.190, 0.520, 0.304, 0.070, 0, 2, 0.45],
      [0.222, 0.490, 0.324, 0.061, 0, 2, 0.45],
      [0.243, 0.462, 0.350, 0.043],
    ],
    neck: { from: [0.440, 0.130], to: [0.658, 0.276], rows: [[0.00, 0.086, -0.108, 0.071], [0.07, 0.074, -0.098, 0.068], [0.14, 0.063, -0.080, 0.061], [0.20, 0.057, -0.067, 0.055], [0.262, 0.049, -0.054, 0.049]] },
    head: headOf({ size: 0.212, at: [0.630, 0.252], lean: 13, stop: 0.505, skullHigh: 0.97, skullWide: 0.92, cheek: 0.92, muzzleHigh: 1.0, muzzleWide: 1.0, lip: 1.25, chin: 0.95, brow: 0.8, eye: { r: 1.08, open: 0.66 } }),
    ear: { ...earRest, at: [0.034, 0.064, 0.044], long: 0.128, wide: 0.076, foldAt: 0.34, soft: 0.13, root: 0.95, belly: 2.6, cup: 0.4, point: 0.55, thick: 0.0032, tag: 0.5 },
    tail,
    hair: longHair({ tail: [1.6, 0.014, 0.0030, 0.08], thigh: [1.2, 0.013, 0.0030, 0.08], belly: [0.35, 0.010, 0.0035, 0.05] }),
    faces: { body: [7300, 2150, 620], tufts: [300, 60, 0] },
  }, limbs({
    front: { withers: [0.548, 0.128], shoulder: [0.382, 0.205], elbow: [0.298, 0.132], wrist: [0.098, 0.152] },
    hind: { croup: [0.522, -0.215], hip: [0.436, -0.220], stifle: [0.302, -0.150], hock: [0.158, -0.292], toe: [0.038, -0.277] },
    apart: [0.86, 0.88], wide: 0.80, deep: 0.84, low: 0.90, paw: [0.053, 0.080, 0.033], foot: [0.049, 0.075, 0.031],
    middle: [-0.055, 0.10], neck: [0.468, 0.170], head: [0.658, 0.276], tail: tail.line, breast: [[0.402, 0.204], [0.060, 0.068, 0.058]],
  }))
}

// The heavy, calm one with the blood of the Armenian gampr. 68 cm.
function gampr() {
  const tail = { line: [[0.590, -0.362], [0.515, -0.430], [0.405, -0.462], [0.300, -0.465], [0.215, -0.448]], radii: [0.046, 0.050, 0.052, 0.045, 0.015] }
  return build({
    facts: { ears: earsAs.down, tail: tailAs.bushy },
    high: 0.68, coat: 1.1,
    trunk: [
      [-0.372, 0.560, 0.500, 0.036],
      [-0.345, 0.608, 0.455, 0.066],
      [-0.290, 0.642, 0.428, 0.088],
      [-0.220, 0.654, 0.428, 0.094],
      [-0.140, 0.655, 0.416, 0.103],
      [-0.060, 0.655, 0.384, 0.117, 0, 2.2, 0.5],
      [0.030, 0.660, 0.350, 0.128, 0, 2.2, 0.52],
      [0.110, 0.672, 0.334, 0.126, 0, 2.2, 0.52],
      [0.172, 0.676, 0.338, 0.114, 0, 2.1, 0.5],
      [0.235, 0.648, 0.358, 0.104, 0, 2.1, 0.45],
      [0.275, 0.615, 0.380, 0.094, 0, 2.1, 0.45],
      [0.302, 0.580, 0.412, 0.066],
    ],
    neck: { from: [0.545, 0.160], to: [0.756, 0.334], rows: [[0.00, 0.128, -0.150, 0.110], [0.07, 0.120, -0.150, 0.112], [0.14, 0.108, -0.132, 0.106], [0.20, 0.096, -0.112, 0.097], [0.274, 0.076, -0.084, 0.080]] },
    head: headOf({ size: 0.272, at: [0.722, 0.304], lean: 13, stop: 0.53, skullHigh: 1.0, skullWide: 1.12, cheek: 1.1, muzzleHigh: 1.10, muzzleWide: 1.16, tip: 1.06, lip: 1.35, chin: 1.02, brow: 1, eye: { r: 0.86, open: 0.55, deep: 0.68, apart: 1.04 }, nose: { r: 1.04 } }),
    ear: { ...earRest, at: [0.034, 0.080, 0.066], long: 0.094, wide: 0.070, foldAt: 0.36, soft: 0.14, root: 1.12, belly: 1.6, cup: 0.4, point: 0.66, thick: 0.006, tag: 0.45 },
    tail,
    hair: longHair({ tail: [3, 0.056, 0.0055, 0.20], ruff: [0.8, 0.052, 0.0055, 0.07], thigh: [2.8, 0.050, 0.0055, 0.2], elbow: [2, 0.032, 0.0045, 0.2], belly: [0.8, 0.026, 0.006, 0.1], cheek: [0.6, 0.034, 0.005, 0.12] }),
    faces: { tufts: [560, 165, 0] },
  }, limbs({
    front: { withers: [0.674, 0.152], shoulder: [0.470, 0.252], elbow: [0.360, 0.165], wrist: [0.118, 0.190] },
    hind: { croup: [0.652, -0.27], hip: [0.538, -0.275], stifle: [0.366, -0.190], hock: [0.186, -0.350], toe: [0.047, -0.335] },
    apart: [1.30, 1.26], wide: 1.34, deep: 1.26, ham: 1.02, low: 1.02, paw: [0.084, 0.112, 0.048], foot: [0.076, 0.104, 0.044],
    middle: [-0.07, 0.12], neck: [0.572, 0.205], head: [0.756, 0.334], tail: tail.line, breast: [[0.498, 0.258], [0.096, 0.094, 0.078]],
  }))
}

// Long, wiry and a little wavy hair, hair before the eyes, a beard. 45 cm.
function shaggy() {
  const tail = { line: [[0.400, -0.248], [0.350, -0.302], [0.280, -0.328], [0.212, -0.332], [0.160, -0.318]], radii: [0.028, 0.030, 0.031, 0.026, 0.010] }
  const down = () => [0, -1, 0]
  return build({
    facts: { ears: earsAs.down, tail: tailAs.bushy },
    high: 0.45, coat: 1.5,
    trunk: [
      [-0.255, 0.375, 0.330, 0.028],
      [-0.235, 0.408, 0.298, 0.048],
      [-0.195, 0.428, 0.282, 0.062],
      [-0.145, 0.434, 0.280, 0.068],
      [-0.090, 0.434, 0.268, 0.074],
      [-0.035, 0.434, 0.246, 0.082, 0, 2.1, 0.5],
      [0.025, 0.438, 0.226, 0.087, 0, 2.1, 0.52],
      [0.075, 0.446, 0.218, 0.085, 0, 2.1, 0.52],
      [0.118, 0.449, 0.222, 0.077, 0, 2, 0.5],
      [0.160, 0.432, 0.236, 0.070, 0, 2, 0.45],
      [0.188, 0.410, 0.252, 0.062, 0, 2, 0.45],
      [0.207, 0.386, 0.278, 0.043],
    ],
    neck: { from: [0.360, 0.108], to: [0.520, 0.226], rows: [[0.00, 0.084, -0.098, 0.074], [0.05, 0.078, -0.096, 0.074], [0.10, 0.070, -0.084, 0.070], [0.145, 0.062, -0.071, 0.064], [0.199, 0.050, -0.054, 0.053]] },
    head: headOf({ size: 0.184, at: [0.499, 0.206], lean: 10, stop: 0.53, skullHigh: 1.04, skullWide: 1.02, cheek: 0.98, muzzleHigh: 1.04, muzzleWide: 1.12, tip: 1.05, lip: 1.15, chin: 1.1, brow: 1.2, eye: { r: 1.06, open: 0.62 }, nose: { r: 1.1 } }),
    ear: { ...earRest, at: [0.028, 0.060, 0.039], long: 0.088, wide: 0.060, foldAt: 0.38, soft: 0.14, root: 1.05, belly: 2, cup: 0.4, point: 0.6, thick: 0.006, tag: 0.46 },
    tail,
    hair: longHair({
      sag: 0.55, chin: [210, 40],
      tail: [2.6, 0.056, 0.0044, 0.25], ruff: [1.1, 0.044, 0.0046, 0.16], thigh: [2, 0.044, 0.0046, 0.2], elbow: [2.2, 0.036, 0.004, 0.25], belly: [2.2, 0.046, 0.0048, 0.12, down],
      body: [0.95, 0.040, 0.0050, 0.13, (q) => [0, -0.6 * abs(q.n[0]), 0]], legs: [1.1, 0.026, 0.0040, 0.16], cheek: [1.8, 0.034, 0.0042, 0.16, down],
      brow: [6, 0.030, 0.0032, 0.42, (q) => q.s.wayH(1.9, 0.2, sign(q.p[0]) * 0.5)], lip: [4, 0.023, 0.0027, 0.2, () => [0, -1.2, 0]], beard: [1, 0.026, 0.0026, 0.18, () => [0, -1.2, 0.2]],
    }),
    faces: { body: [4700, 1440, 600], jaw: [260, 80, 30], tufts: [1130, 282, 0] },
  }, limbs({
    front: { withers: [0.446, 0.102], shoulder: [0.308, 0.166], elbow: [0.236, 0.106], wrist: [0.078, 0.124] },
    hind: { croup: [0.430, -0.182], hip: [0.352, -0.186], stifle: [0.240, -0.126], hock: [0.124, -0.240], toe: [0.032, -0.228] },
    apart: [0.86, 0.84], wide: 0.88, deep: 0.88, low: 1.06, paw: [0.053, 0.074, 0.033], foot: [0.049, 0.070, 0.031],
    middle: [-0.045, 0.082], neck: [0.380, 0.140], head: [0.520, 0.226], tail: tail.line, breast: [[0.322, 0.170], [0.062, 0.062, 0.052]],
  }))
}

// Foxy and quick, with big ears and a tail that likes to curl. 36 cm.
function small() {
  const tail = { line: [[0.318, -0.186], [0.292, -0.236], [0.236, -0.268], [0.172, -0.274], [0.116, -0.256]], radii: [0.020, 0.025, 0.029, 0.026, 0.008] }
  return build({
    facts: { ears: earsAs.up, tail: tailAs.curl },
    high: 0.36, coat: 0.95,
    trunk: [
      [-0.196, 0.298, 0.262, 0.020],
      [-0.180, 0.322, 0.240, 0.036],
      [-0.150, 0.338, 0.230, 0.046],
      [-0.112, 0.343, 0.236, 0.048],
      [-0.070, 0.344, 0.230, 0.051],
      [-0.028, 0.345, 0.210, 0.059, 0, 2.1, 0.52],
      [0.016, 0.349, 0.192, 0.065, 0, 2.1, 0.54],
      [0.056, 0.355, 0.184, 0.064, 0, 2.1, 0.54],
      [0.092, 0.358, 0.188, 0.057, 0, 2, 0.5],
      [0.126, 0.342, 0.202, 0.052, 0, 2, 0.45],
      [0.148, 0.324, 0.216, 0.046, 0, 2, 0.45],
      [0.163, 0.304, 0.236, 0.032],
    ],
    neck: { from: [0.288, 0.084], to: [0.428, 0.174], rows: [[0.00, 0.066, -0.079, 0.056], [0.045, 0.060, -0.077, 0.056], [0.085, 0.053, -0.066, 0.053], [0.120, 0.047, -0.055, 0.048], [0.166, 0.038, -0.042, 0.040]] },
    head: headOf({ size: 0.141, at: [0.411, 0.158], lean: 12, stop: 0.575, skullHigh: 1.13, skullWide: 1.13, cheek: 1.05, muzzleHigh: 0.93, muzzleWide: 0.95, tip: 0.9, lip: 0.95, chin: 0.92, brow: 0, eye: { high: 0.060, r: 1.36, open: 0.72, deep: 0.56 }, nose: { r: 0.94 } }),
    ear: { ...earRest, at: [0.026, 0.052, 0.033], long: 0.074, wide: 0.054, foldAt: 0.46, soft: 0.13, root: 1.25, belly: 1.3, cup: 0.55, point: 0.72, thick: 0.0032, tag: 0.4 },
    tag: 0.0115, tail,
    hair: longHair({ tail: [3, 0.036, 0.0030, 0.24], ruff: [0.9, 0.028, 0.0030, 0.08], thigh: [2.6, 0.028, 0.0030, 0.2], elbow: [2, 0.016, 0.0026, 0.2], belly: [0.9, 0.016, 0.0032, 0.1], cheek: [1.4, 0.022, 0.0028, 0.16] }),
  }, limbs({
    front: { withers: [0.356, 0.080], shoulder: [0.246, 0.132], elbow: [0.194, 0.086], wrist: [0.062, 0.100] },
    hind: { croup: [0.342, -0.140], hip: [0.282, -0.144], stifle: [0.194, -0.098], hock: [0.102, -0.188], toe: [0.025, -0.178] },
    apart: [0.62, 0.62], wide: 0.56, deep: 0.58, low: 0.86, paw: [0.034, 0.050, 0.022], foot: [0.031, 0.047, 0.020],
    middle: [-0.032, 0.064], neck: [0.304, 0.110], head: [0.428, 0.174], tail: tail.line, breast: [[0.262, 0.134], [0.046, 0.050, 0.042]],
  }))
}

// A long low body on short strong legs, with a head as if from a bigger dog. 34 cm.
function short() {
  const tail = { line: [[0.300, -0.294], [0.272, -0.350], [0.212, -0.386], [0.148, -0.396], [0.096, -0.384]], radii: [0.025, 0.028, 0.030, 0.026, 0.009] }
  return build({
    facts: { ears: earsAs.tipped, tail: tailAs.bushy },
    high: 0.34, coat: 0.95,
    trunk: [
      [-0.302, 0.275, 0.232, 0.026],
      [-0.282, 0.304, 0.200, 0.046],
      [-0.240, 0.322, 0.178, 0.060],
      [-0.185, 0.329, 0.168, 0.065],
      [-0.115, 0.329, 0.158, 0.071],
      [-0.040, 0.328, 0.142, 0.080, 0, 2.2, 0.5],
      [0.040, 0.331, 0.128, 0.086, 0, 2.2, 0.5],
      [0.110, 0.338, 0.121, 0.085, 0, 2.2, 0.5],
      [0.165, 0.341, 0.126, 0.078, 0, 2.1, 0.5],
      [0.208, 0.324, 0.140, 0.071, 0, 2, 0.45],
      [0.234, 0.306, 0.156, 0.063, 0, 2, 0.45],
      [0.252, 0.284, 0.180, 0.044],
    ],
    neck: { from: [0.262, 0.160], to: [0.424, 0.268], rows: [[0.00, 0.080, -0.098, 0.074], [0.05, 0.074, -0.094, 0.073], [0.10, 0.066, -0.080, 0.068], [0.145, 0.058, -0.067, 0.061], [0.195, 0.048, -0.052, 0.051]] },
    head: headOf({ size: 0.190, at: [0.402, 0.246], lean: 11, stop: 0.52, skullHigh: 1.02, skullWide: 1.04, cheek: 1.02, muzzleHigh: 0.98, muzzleWide: 0.98, tip: 0.96, lip: 1.05, brow: 0, eye: { r: 1.16, open: 0.66 } }),
    ear: { ...earRest, at: [0.031, 0.063, 0.040], long: 0.090, wide: 0.066, foldAt: 0.42, soft: 0.13, root: 1.18, belly: 1.45, cup: 0.5, point: 0.7, tag: 0.42 },
    tail,
    hair: longHair({ tail: [3, 0.038, 0.0036, 0.22], ruff: [0.8, 0.032, 0.0036, 0.07], thigh: [2.4, 0.028, 0.0036, 0.2], elbow: [2, 0.018, 0.003, 0.2], belly: [1.4, 0.022, 0.004, 0.1] }),
  }, limbs({
    front: { withers: [0.336, 0.150], shoulder: [0.208, 0.226], elbow: [0.146, 0.156], wrist: [0.056, 0.170] },
    hind: { croup: [0.327, -0.225], hip: [0.250, -0.232], stifle: [0.158, -0.168], hock: [0.086, -0.268], toe: [0.030, -0.258] },
    apart: [0.92, 0.88], wide: 0.90, deep: 0.84, ham: 0.92, low: 0.98, paw: [0.054, 0.074, 0.032], foot: [0.048, 0.068, 0.029],
    middle: [-0.055, 0.10], neck: [0.280, 0.196], head: [0.424, 0.268], tail: tail.line, breast: [[0.222, 0.212], [0.064, 0.066, 0.054]],
  }))
}

// About three months old: round head, short muzzle, soft belly, paws that are too big. 26 cm.
function puppy() {
  const tail = { line: [[0.218, -0.142], [0.198, -0.180], [0.160, -0.206], [0.118, -0.214], [0.084, -0.206]], radii: [0.018, 0.0175, 0.016, 0.013, 0.006] }
  return build({
    facts: { ears: earsAs.tipped, tail: tailAs.sabre },
    high: 0.26, coat: 0.9,
    trunk: [
      [-0.150, 0.204, 0.176, 0.018],
      [-0.136, 0.226, 0.150, 0.034],
      [-0.110, 0.240, 0.136, 0.045],
      [-0.078, 0.246, 0.130, 0.050],
      [-0.044, 0.247, 0.124, 0.055],
      [-0.010, 0.247, 0.118, 0.059, 0, 2.1, 0.48],
      [0.022, 0.249, 0.114, 0.060, 0, 2.1, 0.5],
      [0.050, 0.253, 0.114, 0.057, 0, 2.1, 0.5],
      [0.075, 0.254, 0.118, 0.052, 0, 2, 0.5],
      [0.098, 0.244, 0.128, 0.047, 0, 2, 0.45],
      [0.114, 0.232, 0.138, 0.041, 0, 2, 0.45],
      [0.126, 0.218, 0.154, 0.029],
    ],
    neck: { from: [0.202, 0.066], to: [0.306, 0.128], rows: [[0.00, 0.052, -0.064, 0.050], [0.032, 0.050, -0.062, 0.051], [0.062, 0.047, -0.055, 0.050], [0.090, 0.043, -0.047, 0.046], [0.121, 0.036, -0.038, 0.039]] },
    head: headOf({ size: 0.119, at: [0.291, 0.112], lean: 8, stop: 0.70, skullHigh: 1.32, skullWide: 1.33, cheek: 1.27, muzzleHigh: 1.08, muzzleWide: 1.26, tip: 1.04, lip: 1.1, chin: 1.0, brow: 0, eye: { high: 0.062, r: 1.5, open: 0.8, deep: 0.54, look: [0.84, 0.12, 0.52] }, nose: { r: 1.1 } }),
    ear: { ...earRest, at: [0.030, 0.050, 0.036], long: 0.060, wide: 0.046, foldAt: 0.38, soft: 0.14, root: 1.15, belly: 1.6, cup: 0.4, point: 0.66, thick: 0.0036, tag: 0.42 },
    tag: 0.009, tail,
    hair: longHair({ tail: [2, 0.016, 0.0024, 0.2], ruff: [0.8, 0.014, 0.0024, 0.1], thigh: [1.6, 0.013, 0.0024, 0.16], belly: [0.8, 0.010, 0.0024, 0.1], cheek: [1, 0.012, 0.0022, 0.14] }),
    faces: { tufts: [600, 110, 0], body: [6300, 2000, 610] },
  }, limbs({
    front: { withers: [0.252, 0.062], shoulder: [0.170, 0.104], elbow: [0.128, 0.068], wrist: [0.048, 0.078] },
    hind: { croup: [0.245, -0.104], hip: [0.198, -0.108], stifle: [0.132, -0.074], hock: [0.070, -0.136], toe: [0.022, -0.128] },
    apart: [0.60, 0.58], wide: 0.62, deep: 0.58, low: 1.14, paw: [0.044, 0.058, 0.027], foot: [0.040, 0.054, 0.025],
    middle: [-0.022, 0.048], neck: [0.214, 0.086], head: [0.306, 0.128], tail: tail.line, breast: [[0.178, 0.100], [0.042, 0.042, 0.036]],
  }))
}

export const dogs = Object.fromEntries(Object.entries({ shepherd, hound, gampr, shaggy, small, short, puppy }).map(([name, plan]) => [name, () => dog(plan())]))
