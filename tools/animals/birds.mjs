// The birds of Yerevan. Each one is drawn like in a field guide: lines of the back and of
// the belly from the side, how wide it is in between, the closed wing that lies on it, and
// the open wing seen from above with each of its feathers. From these plans the skin is laid
// directly, once for every view: careful, middle, far. Colours and feathers are painted by
// src/animalFeathers.js; a point only tells it where on the bird it lies.
import { Clay } from './clay.mjs'
import { stuff, twoWings } from '../../src/animalRig.js'
import { kinds, regions } from '../../src/animalFeathers.js'

const { hypot, abs, min, max, sin, cos, PI, acos, sign, floor, pow } = Math
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v))
const mix = (a, b, t) => a + (b - a) * t
const soft = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }

// A smooth line through rows of numbers; t = number of the row, with everything in between.
function line(rows) {
  const n = rows.length, m = rows[0].length
  return (t) => {
    t = clamp(t, 0, n - 1)
    const i = min(n - 2, floor(t)), f = t - i, a = rows[max(0, i - 1)], b = rows[i], c = rows[i + 1], d = rows[min(n - 1, i + 2)]
    const out = new Array(m)
    for (let k = 0; k < m; k++) {
      const p = (c[k] - a[k]) / 2, q = (d[k] - b[k]) / 2, f2 = f * f, f3 = f2 * f
      out[k] = (2 * f3 - 3 * f2 + 1) * b[k] + (f3 - 2 * f2 + f) * p + (3 * f2 - 2 * f3) * c[k] + (f3 - f2) * q
    }
    return out
  }
}
// A round body from rows [top z, top y, bottom z, bottom y, half width, height of the widest place 0..1].
// t goes along the rows, a around: 0 on top, PI below, positive on the left side.
function round(rows) {
  const at = line(rows.map((r) => [r[0], r[1], r[2], r[3], r[4], r[5] ?? 0.5, r[6] ?? 2]))
  const place = (t, a) => {
    const [tz, ty, bz, by, half, wide, square] = at(t), c = cos(a), s = sin(a)
    const u = c > 0 ? c * (1 - wide) : c * wide
    // square 2 = an ellipse, more = fuller corners.
    const full = pow(pow(abs(c), square) + pow(abs(s), square), -1 / square)
    return [half * s * full, by + (ty - by) * (wide + u * full), bz + (tz - bz) * (wide + u * full)]
  }
  const middle = (t) => { const r = at(t); return [0, mix(r[3], r[1], r[5]), mix(r[2], r[0], r[5])] }
  const normal = (t, a) => {
    const e = 0.02, last = rows.length - 1
    const along = sub(place(min(last, t + e), a), place(max(0, t - e), a)), around = sub(place(t, a + e), place(t, a - e))
    const n = unit(cross(along, around)), out = sub(place(t, a), middle(clamp(t, 0.3, last - 0.3)))
    return dot(n, out) < 0 ? n.map((v) => -v) : n
  }
  return { at, place, normal, middle, last: rows.length - 1 }
}
// Steps along t that lie closer where the form is small ("fine" weighs the places).
function steps(f, last, n, fine = () => 1) {
  const m = 400, sum = [0]
  for (let i = 1; i <= m; i++) {
    const a = f(((i - 1) / m) * last), b = f((i / m) * last)
    sum.push(sum[i - 1] + a.reduce((s, v, k) => s + abs(v - b[k]), 0) * fine((i / m) * last) + 1e-7)
  }
  const out = [0]
  for (let i = 1, k = 0; i < n; i++) {
    const want = (sum[m] * i) / n
    while (sum[k] < want) k++
    out.push(((k - (sum[k] - want) / (sum[k] - sum[k - 1])) / m) * last)
  }
  return [...out, last]
}

// ------------------------------------------------------------------ parts by hand

// Points { p, n, held, zone, ... } and faces of one view become a part for clay.mjs.
class Net {
  constructor() {
    this.points = []
    this.faces = []
    this.taken = new Set()
  }
  add(q) {
    // Two points at one place would be mixed up: one of them moves by a hair.
    let key
    const p = q.p.map((v) => Math.fround(v))
    while (this.taken.has((key = p.join()))) p[1] = Math.fround(p[1] + 3e-6)
    this.taken.add(key)
    return this.points.push({ ...q, p }) - 1
  }
  // Turns the face so that it looks where its points look, or to a side that is given.
  face(...list) {
    this.faceTo(null, ...list)
  }
  faceTo(side, ...list) {
    for (let i = 1; i < list.length - 1; i++) {
      const [a, b, c] = [list[0], list[i], list[i + 1]], [p, q, r] = [a, b, c].map((k) => this.points[k])
      if (a === b || b === c || a === c) continue
      const n = cross(sub(q.p, p.p), sub(r.p, p.p)), look = side ?? add(add(p.n, q.n), r.n)
      if (hypot(...n) < 1e-11) continue
      this.faces.push(...(dot(n, look) < 0 ? [a, c, b] : [a, b, c]))
    }
  }
  // Rows of points with a face between each four.
  sheet(rows) {
    const ids = rows.map((row) => row.map((q) => (typeof q === 'number' ? q : this.add(q))))
    for (let i = 0; i < ids.length - 1; i++)
      for (let k = 0; k < ids[i].length - 1; k++) this.face(ids[i][k], ids[i][k + 1], ids[i + 1][k + 1], ids[i + 1][k])
    return ids
  }
  get count() {
    return this.faces.length / 3
  }
  part(level, what, mass) {
    const known = new Map(this.points.map((q) => [q.p.join(), q])), find = (x, y, z) => known.get([x, y, z].join())
    return {
      net: { pos: Float32Array.from(this.points.flatMap((q) => q.p)), index: Uint32Array.from(this.faces) },
      clay: { normal: (...p) => find(...p).n, pull: (...p) => find(...p).held },
      around: { shade: (p, n) => (find(...p).shade ?? 1) * (mass ? 0.35 + 0.65 * mass.shade(p, n) : 1) },
      cell: 0.003,
      faces: [0, 1, 2].map((l) => (l === level ? 1e6 : 0)),
      stuff: what,
      paint: (p) => find(...p),
    }
  }
}
// Shares of joints, the four strongest, together 1.
const hold = (table) => {
  const some = Object.entries(table).filter(([, w]) => w > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 4), all = some.reduce((s, [, w]) => s + w, 0)
  return some.map(([j, w]) => [j, w / all])
}
const flip = (held) => held.map(([j, w]) => [j.replace(/L$/, 'R'), w])
const mirrored = (q) => ({ ...q, p: [-q.p[0], q.p[1], q.p[2]], n: [-q.n[0], q.n[1], q.n[2]], flow: q.flow && [-q.flow[0], q.flow[1], q.flow[2]], held: flip(q.held) })
// Does the same for the right side.
const both = (net, draw) => {
  draw((q) => net.add(q))
  draw((q) => net.add(mirrored(q)))
}
const code = (who, where) => (kinds[who] * 16 + regions[where]) / 255
// The same bird, larger or smaller.
const rowsBy = (rows, k) => rows.map((r) => r.map((v, i) => (i < 5 ? v * k : v)))
const grow = (q, k) => ({
  ...q,
  joints: Object.fromEntries(Object.entries(q.joints).map(([n, p]) => [n, p.map((v) => v * k)])),
  body: rowsBy(q.body, k),
  paint: (t, a, p, n) => q.paint(t, a, p.map((v) => v / k), n),
  beak: { ...q.beak, upper: rowsBy(q.beak.upper, k), lower: rowsBy(q.beak.lower, k), ...(q.beak.bump ? { bump: rowsBy(q.beak.bump, k) } : {}) },
  eye: { ...q.eye, r: q.eye.r * k },
  tail: { ...q.tail, from: q.tail.from.map((v) => v * k), to: q.tail.to.map((v) => v * k), wide: q.tail.wide.map((v) => v * k), thick: (q.tail.thick ?? 0.0022) * k },
  ...(q.leg ? { leg: { ...q.leg, thigh: q.leg.thigh.map((v) => v * k), r: q.leg.r * k, toe: q.leg.toe * k } } : {}),
  ...(q.fold ? { fold: q.fold.map(([from, a, b, thick]) => [typeof from === 'number' ? from : from.map((v, i) => (i < 5 ? v * k : v)), a, b, thick * k]) } : {}),
  wing: { ...q.wing, width: q.wing.width * k, high: q.wing.high * k, ...Object.fromEntries(['roots', 'tips', 'front', 'back'].map((n) => [n, q.wing[n].map((p) => p.map((v) => v * k))])) },
})

// ------------------------------------------------------------------ the bird

// size: 2 = [near, middle, far] in how many pieces each part is laid.
const detail = [
  { rings: 30, around: 18, beak: [6, 8], eye: [3, 8], tail: [10, 4], shell: [13, 6], feathers: 1, reach: 5, cover: [8, 4], leg: 6, toes: 2 },
  { rings: 15, around: 10, beak: [3, 6], eye: [1, 6], tail: [5, 2], shell: [6, 3], feathers: 0.42, reach: 3, cover: [4, 2], leg: 4, toes: 1 },
  { rings: 7, around: 6, beak: [1, 3], eye: null, tail: [2, 1], shell: [4, 2], feathers: 0, reach: 1, cover: null, leg: 3, toes: 0 },
]
export function bird(name, plan) {
  return async () => {
    const who = plan.as ?? name
    const parts = [], J = plan.joints
    const joints = twoWings.names.map((n) => {
      if (J[n]) return J[n]
      const [x, y, z] = J[n.slice(0, -1)]
      return [n.endsWith('R') ? -x : x, y, z]
    })
    const body = round(plan.body), mass = new Clay()
    for (let t = 0.6; t < body.last; t += 0.5) {
      const [tz, ty, bz, by, half] = body.at(t), r = hypot(tz - bz, ty - by) / 2
      mass.ball([0, (ty + by) / 2, (tz + bz) / 2], [half, r, min(half, r)], { turn: [(Math.atan2(tz - bz, ty - by) * 180) / PI, 0, 0], k: 0.006 })
    }
    const size = [0, 1, 2].map((level) => ({ ...detail[level], ...plan.detail?.[level] }))
    for (let level = 0; level < 3; level++) {
      const d = size[level]
      trunk(who, plan, body, level, d, parts, mass)
      beak(who, plan, level, d, parts)
      if (d.eye) eyes(plan, body, level, d, parts)
      tail(who, plan, level, d, parts, mass)
      if (plan.leg) legs(who, plan, level, d, parts, mass)
      if (plan.fold) closed(who, plan, body, level, d, parts)
      open(who, plan, level, d, parts)
    }
    const end = plan.beak.upper.at(-1), wing = plan.wing.tips.reduce((a, q) => max(a, q[0]), 0)
    // tip = where the beak ends, span = half of the open wings, reach = from how far it is
    // drawn, against an animal as high as a knee (the height of a bird says little).
    return { wings: true, joints, parts, facts: { kind: name, tip: [0, end[3], end[2]], span: wing, reach: +(0.25 + 1.2 * wing).toFixed(2), ...plan.facts } }
  }
}

// How body, neck and head share the skin: rows of the plan where each takes over.
function trunk(who, plan, body, level, d, parts, mass) {
  const net = new Net(), [n0, n1, h0, h1] = plan.neck
  const ts = level === 2 && plan.far ? plan.far : steps((t) => body.at(t).slice(0, 5), body.last, d.rings, (t) => (t > h0 ? 1.7 : t < 0.5 ? 0.5 : 1))
  const held = (t) => {
    const neck = soft(n0, n1, t), head = soft(h0, h1, t)
    return hold({ body: 1 - neck, neck: neck * (1 - head), head: neck * head })
  }
  const rows = ts.slice(1, -1).map((t) => {
    const row = []
    for (let k = 0; k <= d.around; k++) {
      // The seam lies below.
      const a = -PI + (2 * PI * k) / d.around, p = body.place(t, a), n = body.normal(t, a)
      const back = unit(sub(body.place(max(0, t - 0.1), a), body.place(min(body.last, t + 0.1), a)))
      row.push({ p, n, held: held(t), flow: back, along: code(who, 'body'), long: t / body.last, ...plan.paint(t, abs(a), p, n) })
    }
    return row
  })
  const ids = net.sheet(rows)
  for (const [t, row] of [[0, ids[0]], [body.last, ids.at(-1)]]) {
    const p = body.middle(t), n = unit(sub(p, body.middle(t ? t - 0.6 : 0.6)))
    const pole = net.add({ p, n, held: held(t), flow: n, along: code(who, 'body'), long: t / body.last, ...plan.paint(t, PI / 2, p, n) })
    for (let k = 0; k < row.length - 1; k++) net.face(pole, row[k], row[k + 1])
  }
  parts.push(net.part(level, stuff.feather, mass))
}

// Two halves; the lower one hangs on its own joint. dark(share of the length) = 0 the
// colour of the beak, 1 black.
function beak(who, plan, level, d, parts) {
  const net = new Net()
  for (const [rows, joint] of [[plan.beak.upper, 'head'], [plan.beak.lower, 'beak']]) {
    const f = round(rows), ts = steps((t) => f.at(t).slice(0, 5), f.last, d.beak[0]), seg = d.beak[1]
    const ids = net.sheet(ts.slice(0, -1).map((t) => Array.from({ length: seg + 1 }, (_, k) => {
      const a = -PI + (2 * PI * k) / seg, p = f.place(t, a)
      return { p, n: f.normal(t, a), held: [[joint, 1]], zone: [plan.beak.dark(t / f.last, abs(a)), 0, 0, 0] }
    })))
    const p = f.middle(f.last), tip = net.add({ p, n: unit(sub(p, f.middle(f.last - 1))), held: [[joint, 1]], zone: [plan.beak.dark(1, 0), 0, 0, 0] })
    for (let k = 0; k < seg; k++) net.face(tip, ids.at(-1)[k], ids.at(-1)[k + 1])
  }
  parts.push(net.part(level, stuff.beak))
  // The white swelling above the beak of a pigeon, or the bare face of a rook.
  if (plan.beak.bump && level < 2) {
    const bump = new Net(), f = round(plan.beak.bump), rings = level ? 2 : 5, seg = level ? 5 : 8
    const ids = bump.sheet(Array.from({ length: rings }, (_, i) => Array.from({ length: seg + 1 }, (_, k) => {
      const t = ((i + 0.5) / rings) * f.last, a = -PI + (2 * PI * k) / seg
      return { p: f.place(t, a), n: f.normal(t, a), held: [['head', 1]] }
    })))
    for (const [t, row] of [[0, ids[0]], [f.last, ids.at(-1)]]) {
      const p = f.middle(t), pole = bump.add({ p, n: unit(sub(p, f.middle(f.last / 2))), held: [['head', 1]] })
      for (let k = 0; k < seg; k++) bump.face(pole, row[k], row[k + 1])
    }
    parts.push(bump.part(level, stuff.tooth))
  }
}

// The seen part of the eyeball, and for some a coloured ring around it.
function eyes(plan, body, level, d, parts) {
  const { t, a, r, ring, dark } = plan.eye, [rings, seg] = d.eye
  const p = body.place(t, a), n = unit(add(body.normal(t, a), [0.25, 0.05, 0.12])), at = add(p, n, -r * 0.42)
  const u = unit(cross([0, 1, 0], n)), v = cross(n, u)
  const net = new Net(), edge = new Net()
  both(net, (put) => {
    const point = (far, turn) => {
      const w = add(add(n.map((c) => c * cos(far)), u, sin(far) * cos(turn)), v, sin(far) * sin(turn))
      // Kinds with an all dark eye show no ring of the iris.
      return { p: add(at, w, r), n: w, held: [['head', 1]], zone: [clamp(far / 1.25) * (dark ? 0.28 : 1), 0, 0, 0] }
    }
    const pole = put(point(0, 0)), list = []
    for (let i = 1; i <= rings; i++) list.push(Array.from({ length: seg }, (_, k) => put(point((1.35 * i) / rings, (2 * PI * k) / seg))))
    for (let k = 0; k < seg; k++) net.face(pole, list[0][k], list[0][(k + 1) % seg])
    for (let i = 1; i < rings; i++) for (let k = 0; k < seg; k++) net.face(list[i - 1][k], list[i - 1][(k + 1) % seg], list[i][(k + 1) % seg], list[i][k])
  })
  parts.push(net.part(level, stuff.eye))
  if (!ring || level) return
  both(edge, (put) => {
    const rows = [[1.0, 1.04], [1.3, 1.13], [1.42, 0.98]].map(([far, out]) => Array.from({ length: 11 }, (_, k) => {
      const turn = (2 * PI * k) / 10, w = add(add(n.map((c) => c * cos(far)), u, sin(far) * cos(turn)), v, sin(far) * sin(turn))
      return put({ p: add(at, w, r * out), n: unit(add(w, n, far < 1.2 ? 0.8 : 0)), held: [['head', 1]] })
    }))
    for (let i = 0; i < 2; i++) for (let k = 0; k < 10; k++) edge.face(rows[i][k], rows[i][k + 1], rows[i + 1][k + 1], rows[i + 1][k])
  })
  parts.push(edge.part(level, stuff.beak))
}

// The closed tail: a flat bundle, a little arched. outline(x) = how long a feather is at x (-1..1).
function tail(who, plan, level, d, parts, mass) {
  const { from, to, wide, arch = 0.12, outline = (x) => 1 - 0.05 * x * x, thick = 0.0022 } = plan.tail
  const [cols, rows] = d.tail, net = new Net(), way = sub([0, ...to], [0, ...from]), up = unit(cross(way, [1, 0, 0]))
  if (up[1] < 0) up.forEach((v, k) => (up[k] = -v))
  for (const side of [1, -1]) {
    const place = (x, s) => {
      const l = outline(x) * s, w = mix(wide[0], wide[1], min(1, l * 1.15))
      return add(add([x * w, from[0] + way[1] * l, from[1] + way[2] * l], up, -arch * x * x * w), up, (side * thick * (1 - 0.75 * l) * (1 - pow(abs(x), 4))) / 2)
    }
    net.sheet(Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: cols + 1 }, (_, i) => {
      const x = (i / cols) * 2 - 1, s = j / rows
      const n = unit(add(up.map((v) => v * side), [1, 0, 0], side * x * arch * 1.6))
      return { p: place(x, s), n, held: hold({ tail: 1, body: 0.35 * (1 - soft(0, 0.3, s)) }), flow: unit(way), long: s, along: code(who, side > 0 ? 'tail' : 'vent'), zone: [i / cols, s, outline(x) * s, 0], shade: side > 0 ? 1 : 0.8 }
    })))
  }
  parts.push(net.part(level, stuff.feather, level ? null : mass))
}

// A tube along points [x, y, z, radius], with the joints of each point.
function pipe(net, put, points, sides, extra, cap = true) {
  const rings = points.map(({ at, r, held, ...more }, i) => {
    const a = points[max(0, i - 1)].at, b = points[min(points.length - 1, i + 1)].at, way = unit(sub(b, a))
    const u = unit(cross(way, abs(way[0]) > 0.9 ? [0, 1, 0] : [1, 0, 0])), v = cross(way, u)
    return Array.from({ length: sides }, (_, k) => {
      const w = (2 * PI * (k + 0.5)) / sides, n = add(u.map((c) => c * cos(w)), v, sin(w))
      return put({ p: add(at, n, r), n, held, flow: way, ...extra, ...more })
    })
  })
  for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < sides; k++) net.face(rings[i][k], rings[i][(k + 1) % sides], rings[i + 1][(k + 1) % sides], rings[i + 1][k])
  if (cap) {
    const last = points.at(-1), way = unit(sub(last.at, points.at(-2).at)), tip = put({ p: add(last.at, way, last.r * 1.6), n: way, held: last.held, flow: way, ...extra, ...last.more })
    for (let k = 0; k < sides; k++) net.face(tip, rings.at(-1)[k], rings.at(-1)[(k + 1) % sides])
  }
}
function legs(who, plan, level, d, parts, mass) {
  const { thigh, r, toe, what = 'leg', spread = 0.42, zone } = plan.leg, J = plan.joints
  const K = J.thigh, H = J.shin, F = J.foot, down = new Net(), bare = new Net()
  // Feathers from the knee to just above the heel.
  both(down, (put) => {
    const q = (s, w, held) => ({ at: add(K, sub(H, K), s), r: w, held: hold(held), zone: zone ?? [0, 0, 0, 0] })
    const list = level === 2 ? [q(-0.1, thigh[0], { thigh: 0, thighL: 1 }), q(0.85, thigh[1], { thighL: 1 })] : [q(-0.15, thigh[0] * 0.8, { thighL: 0.6, body: 0.4 }), q(0.25, thigh[0], { thighL: 0.85, body: 0.15 }), q(0.62, mix(thigh[0], thigh[1], 0.6), { thighL: 1 }), q(0.9, thigh[1], { thighL: 1 })]
    pipe(down, put, list, level === 0 ? 7 : level === 1 ? 5 : 3, { along: code(who, 'body'), long: plan.leg.long ?? 0.4 }, level < 2)
  })
  parts.push(down.part(level, stuff.feather, mass))
  const sides = [5, 3, 3][level]
  both(bare, (put) => {
    const on = (j) => [[j, 1]]
    pipe(bare, put, [
      { at: add(H, sub(K, H), 0.14), r: r * 1.05, held: on('thighL') },
      ...(level < 2 ? [{ at: H, r: r * 1.35, held: hold({ thighL: 0.5, shinL: 0.5 }) }] : []),
      ...(level < 1 ? [{ at: add(H, sub(F, H), 0.35), r: r * 0.92, held: on('shinL') }] : []),
      { at: add(F, [0, r * 0.4, 0]), r: r * 1.05, held: hold({ shinL: 0.5, footL: 0.5 }) },
    ], sides, {}, false)
    // Three toes forward, one back. The far shape has one for all.
    const toes = level === 2 ? [[0.1, 0.9]] : [[0, 1], [spread, 0.86], [-spread, 0.86], [PI, 0.55]]
    for (const [turn, long] of toes) {
      const l = toe * long, way = [sin(turn), 0, cos(turn)], y = r * 0.62
      const p = (s, up, w) => ({ at: [F[0] + way[0] * l * s, up, F[2] + way[2] * l * s], r: w, held: on('footL') })
      pipe(bare, put, level === 0 ? [p(0, max(y, F[1] * 0.8), r * 0.9), p(0.5, y + r * 0.25, r * 0.72), p(0.82, y, r * 0.6), p(1, y * 0.8, r * 0.28)] : [p(0, max(y, F[1] * 0.7), r * 0.9), p(1, y * 0.7, r * 0.4)], level ? 3 : 4, {}, false)
    }
  })
  parts.push(bare.part(level, stuff[what]))
}

// The closed wing: a shell on the body, and behind the body the bundle of long feathers.
// rows of plan.fold: [row of the body, or a whole row of its own; angle of the upper edge,
// of the lower edge (shares of PI from the top); thickness of the shell].
function closed(who, plan, body, level, d, parts) {
  const rows = plan.fold.map(([from, a, b, thick]) => [...(typeof from === 'number' ? body.at(from) : [...from, ...[0.5, 2].slice(from.length - 5)]), a, b, thick * [1, 1.25, 2.1][level]])
  const at = line(rows), form = round(rows.map((r) => r.slice(0, 7))), last = rows.length - 1, net = new Net()
  const [nu, nv] = d.shell, inner = nv + (level === 2 ? 1 : 2), us = steps((t) => at(t).slice(0, 5), last, nu, (t) => (t < 0.6 || t > last - 1 ? 1.5 : 1))
  both(net, (put) => {
    const grid = us.map((t) => {
      const [, , , , , , , a, b, thick] = at(t), row = []
      for (let k = 0; k <= inner; k++) {
        const inside = k > nv, v = inside ? (k === nv + 1 ? 0.93 : 0.2) : k / nv
        const w = PI * mix(a, b, v), n = form.normal(t, w), p = form.place(t, w)
        // Thin at the upper edge, full in the middle, a clear step at the lower edge; the
        // front edge comes out from under the feathers of the breast.
        const out = inside ? -0.9 * thick : thick * (0.35 + 0.65 * soft(0, 0.3, v)) * (1 - 0.25 * soft(0.75, 1, v))
        const q = add(p, n, out * soft(-0.25, 0.7, t) - (1 - soft(0, 0.5, t)) * thick * 0.9)
        q[0] = max(q[0], 0.0006)
        const e = 0.05, fore = form.place(max(0, t - e), w), aft = form.place(min(last, t + e), w)
        const slope = k === nv ? 0.55 : 0
        row.push(put({
          p: q, n: inside ? n.map((c) => -c) : unit([n[0], n[1] - slope, n[2]]), held: [['foldL', 1]], flow: unit(sub(aft, fore)),
          zone: [t / last, v, 0, 0], long: 0.5, along: code(who, 'fold'), shade: inside ? 0.45 : 1,
        }))
      }
      return row
    })
    for (let i = 0; i < grid.length - 1; i++) for (let k = 0; k < inner; k++) {
      // The rim looks down, its points look out on one side and in on the other.
      const down = k === nv ? sub(net.points[grid[i][nv]].p, net.points[grid[i][nv - 1]].p) : null
      net.faceTo(down, grid[i][k], grid[i][k + 1], grid[i + 1][k + 1], grid[i + 1][k])
    }
  })
  parts.push(net.part(level, stuff.feather))
}

// The open wing from above: x outwards, z forward, both measured from the joints. Long
// feathers in one row from the body to the tip, above their roots the coverts.
function open(who, plan, level, d, parts) {
  const { roots, tips, front, back, count, width, point = 0.3, high = 0.004, bend = 0.05, slot = 0 } = plan.wing, J = plan.joints
  const root = line(roots), tip = line(tips), lead = line(front), rear = line(back)
  const y0 = J.wing[1], xE = J.wrist[0], xW = J.hand[0]
  // The share of each joint at a place x along the bones.
  const carry = (x) => {
    const e = soft(xE - 0.35 * (xE - J.wing[0]), xE + 0.35 * (xW - xE), x), w = soft(xW - 0.3 * (xW - xE), xW + 0.2 * (xW - xE), x)
    return { wingL: 1 - e, wristL: e * (1 - w), handL: e * w }
  }
  // Tips of the long feathers are bent up by the air.
  const lift = (x) => bend * pow(max(0, x - xE) / (tips.at(-1)[0] - xE), 2) * (tips.at(-1)[0] - xE)
  const net = new Net(), n = max(1, Math.round(count * d.feathers))
  const feather = (put, side) => {
    const under = side < 0 ? 'under' : 'flight'
    if (!d.feathers) {
      // From far away: one sheet with the outline.
      const cols = 5, grid = Array.from({ length: cols + 1 }, (_, i) => {
        const t = i / cols, a = lead(t * (front.length - 1)), b = tip(t * (tips.length - 1))
        return [a, b].map(([x, z], k) => put({ p: [x, y0 + lift(x) + (side * high * (1 - k)) / 2, z], n: [0, side, 0], held: hold(carry(x)), flow: [0, 0, -1], long: 0.5, along: code(who, under), zone: [t, k ? 1 : -0, 0, 0] }))
      })
      for (let i = 0; i < cols; i++) net.face(grid[i][0], grid[i + 1][0], grid[i + 1][1], grid[i][1])
      return
    }
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, A = root(t * (roots.length - 1)), B = tip(t * (tips.length - 1)), l = hypot(B[0] - A[0], B[1] - A[1])
      const dir = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], side1 = [-dir[1], dir[0]]
      // Half as wide as the way to the next one, and a little more so that they overlap.
      const next = tip(clamp(t + 1 / n) * (tips.length - 1)), prev = tip(clamp(t - 1 / n) * (tips.length - 1)), n0 = root(clamp(t + 1 / n) * (roots.length - 1)), p0 = root(clamp(t - 1 / n) * (roots.length - 1))
      const apart = (a, b) => abs((a[0] - b[0]) * side1[0] + (a[1] - b[1]) * side1[1]) / (t + 1 / n > 1 || t - 1 / n < 0 ? 1 : 2)
      const wTip = max(width * 0.6 * (n < count ? count / n : 1), apart(next, prev) * 0.86), wRoot = max(width * 0.4, apart(n0, p0) * 0.62)
      const out = soft(0.5, 0.95, t), hand = soft(xW - 0.02, xW + 0.4 * (roots.at(-1)[0] - xW), A[0])
      const rows = [], k = d.reach
      for (let j = 0; j <= k; j++) {
        const s = k === 5 ? [0, 0.42, 0.74, 0.9, 0.97, 1][j] : k === 3 ? [0, 0.55, 0.92, 1][j] : j
        // Emarginated: the outer feathers of a crow get narrow and stand apart like fingers.
        let w = mix(wRoot, wTip, soft(0, 0.7, s)) * (1 - slot * out * soft(0.4, 0.66, s) * (n < count ? 0.3 : 1))
        const fine = mix(0.06, point, soft(0.45, 0.8, t)), end = clamp((s - 1 + fine) / fine), sharp = (plan.wing.sharp ?? 0.35) * soft(0.4, 0.8, t)
        w *= mix(1, sqrtSafe(1 - end * end), 1 - sharp) * mix(1, 1 - end, sharp)
        const sag = (plan.wing.curve ?? 0.05) * l * out * sin(PI * s)
        const x = A[0] + dir[0] * l * s + side1[0] * sag, z = A[1] + dir[1] * l * s + side1[1] * sag
        const held = { ...carry(A[0]) }
        // A feather hangs on one place, but the ones at the wrist open like a fan.
        if (A[0] > xW - 0.001) { held.wristL = (1 - hand) * 0.6; held.handL = 1 - held.wristL; held.wingL = 0 }
        const row = (s >= 1 ? [0] : [-1, 1]).map((e) => ({
          // Each one lies a little tilted, so its edge covers the next.
          p: [x + side1[0] * w * e, y0 + lift(x) + e * 0.0011 - 0.0005 + side * 0.00035, z + side1[1] * w * e],
          n: unit([-e * 0.12 * side1[0], side, -e * 0.12 * side1[1]]), held: hold(held), flow: [dir[0], 0, dir[1]], long: s,
          along: code(who, under), zone: [(i + 0.5 + e * 0.47) / n, s, 0, 0], shade: side > 0 ? 1 : 0.92,
        }))
        rows.push(row.map(put))
      }
      for (let j = 0; j < k; j++) rows[j + 1].length === 2 ? net.face(rows[j][0], rows[j][1], rows[j + 1][1], rows[j + 1][0]) : net.face(rows[j][0], rows[j][1], rows[j + 1][0])
    }
  }
  for (const side of [1, -1]) both(net, (put) => feather(put, side))
  if (d.cover) {
    const [cols, chord] = d.cover
    for (const side of [1, -1])
      both(net, (put) => {
        const grid = Array.from({ length: cols + 1 }, (_, i) => {
          const s = i / cols, [ax, az] = lead(s * (front.length - 1)), [bx, bz] = rear(s * (back.length - 1))
          return Array.from({ length: chord + 1 }, (_, j) => {
            const c = j / chord, bow = side > 0 ? high * 2.2 * (1 - 0.72 * s) * sin(PI * pow(clamp(c + 0.02), 0.55)) + 0.0016 : -high * 0.7 * (1 - 0.6 * s) * sin(PI * pow(c, 0.7)) - 0.0012
            const x = mix(ax, bx, c), z = mix(az, bz, c)
            return put({ p: [x, y0 + lift(x) + (c === 0 ? 0 : bow), z], n: unit([0, side, side * mix(0.9, -0.12, soft(0, 0.45, c))]), held: hold(carry(mix(x, ax, 0.4))), flow: unit([bx - ax, 0, bz - az]), long: c, along: code(who, side > 0 ? 'covert' : 'lining'), zone: [s, c, 0, 0], shade: side > 0 ? 1 : 0.92 })
          })
        })
        for (let i = 0; i < cols; i++) for (let j = 0; j < chord; j++) net.face(grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j])
      })
  }
  parts.push(net.part(level, stuff.feather))
}
const sqrtSafe = (v) => Math.sqrt(max(0, v))
void acos, sign

// ------------------------------------------------------------------ the kinds

const none = [0, 0, 0, 0]
void none
// A signed distance as a colour of a point: 0.5 at the border, "reach" metres to 0 or 1.
const edge = (d, reach) => clamp(0.5 + (d / reach) * 0.5)

const pigeon = {
  joints: {
    body: [0, 0.108, 0], neck: [0, 0.142, 0.045], head: [0, 0.197, 0.083], beak: [0, 0.1935, 0.108], tail: [0, 0.112, -0.105],
    fold: [0.03, 0.138, 0.03], wing: [0.036, 0.146, 0.03], wrist: [0.088, 0.146, 0.004], hand: [0.142, 0.146, 0.045],
    thigh: [0.024, 0.084, 0.012], shin: [0.024, 0.039, -0.013], foot: [0.024, 0.008, 0.004],
  },
  // From the end of the back to the beak, measured on a photo of a bird on a lawn.
  body: [
    [-0.128, 0.112, -0.124, 0.1, 0.012],
    [-0.102, 0.1215, -0.09, 0.082, 0.028],
    [-0.066, 0.1315, -0.054, 0.066, 0.042, 0.52],
    [-0.028, 0.1445, -0.014, 0.056, 0.051, 0.52],
    [0.006, 0.158, 0.022, 0.057, 0.0535, 0.5],
    [0.03, 0.1685, 0.053, 0.072, 0.05, 0.48],
    [0.045, 0.1785, 0.074, 0.094, 0.0415, 0.46],
    [0.0535, 0.189, 0.0855, 0.119, 0.0325, 0.46],
    [0.0595, 0.1995, 0.09, 0.141, 0.0255, 0.48],
    [0.065, 0.2095, 0.0945, 0.16, 0.0205, 0.5],
    [0.074, 0.219, 0.1, 0.1735, 0.0182, 0.52],
    [0.088, 0.2245, 0.107, 0.1805, 0.0176, 0.54],
    [0.102, 0.2212, 0.1115, 0.186, 0.0146, 0.54],
    [0.1115, 0.2118, 0.1145, 0.1895, 0.0099, 0.52],
    [0.1165, 0.203, 0.1165, 0.193, 0.0048, 0.5],
  ],
  neck: [4.6, 8, 8.6, 10.6],
  paint: (t, a, p) => ({
    zone: [edge(t - 8.1, 3), edge(-p[2] - 0.062 - 0.02 * abs(a - 1.2), 0.05), soft(5, 6.4, t) * (1 - soft(8.6, 10, t)), a / PI],
  }),
  beak: {
    upper: [[0.111, 0.2025, 0.111, 0.194, 0.0048], [0.119, 0.2, 0.119, 0.1935, 0.0038], [0.1265, 0.1975, 0.126, 0.1925, 0.003], [0.1325, 0.1943, 0.131, 0.19, 0.0022], [0.1345, 0.1885, 0.1338, 0.1875, 0.0007]],
    lower: [[0.11, 0.195, 0.11, 0.189, 0.0042], [0.119, 0.194, 0.119, 0.189, 0.0032], [0.127, 0.1925, 0.1265, 0.1893, 0.0022], [0.1315, 0.1908, 0.1315, 0.1898, 0.0007]],
    bump: [[0.1125, 0.204, 0.113, 0.2005, 0.002], [0.116, 0.2053, 0.116, 0.199, 0.0042], [0.121, 0.2033, 0.121, 0.198, 0.0035], [0.1242, 0.2007, 0.1242, 0.1985, 0.0014]],
    dark: () => 0,
  },
  eye: { t: 11.75, a: 1.32, r: 0.0042 },
  tail: { from: [0.112, -0.1], to: [0.0835, -0.214], wide: [0.018, 0.029], arch: 0.18, outline: (x) => 1 - 0.06 * abs(x) ** 2.5 },
  leg: { thigh: [0.0165, 0.0055], r: 0.0022, toe: 0.028, what: 'mouth' },
  far: [0, 1.6, 3.6, 5.3, 7.2, 9.2, 11.2, 13, 14],
  fold: [
    [5.45, 0.36, 0.55, 0.003],
    [4.7, 0.27, 0.66, 0.0045],
    [4, 0.2, 0.68, 0.005],
    [3, 0.15, 0.66, 0.0055],
    [2, 0.11, 0.62, 0.006],
    [[-0.1, 0.1235, -0.088, 0.081, 0.031], 0.08, 0.64, 0.005],
    [[-0.132, 0.1145, -0.124, 0.0835, 0.0215], 0.05, 0.7, 0.003],
    [[-0.158, 0.1075, -0.153, 0.088, 0.013], 0.03, 0.75, 0.0016],
    [[-0.178, 0.1005, -0.176, 0.0925, 0.0045], 0.02, 0.85, 0.0004],
  ],
  wing: {
    count: 19,
    width: 0.0105,
    // Roots along the bones, from the body to the end of the hand.
    roots: [[0.03, 0.022], [0.06, 0.012], [0.088, 0.008], [0.115, 0.022], [0.142, 0.036], [0.162, 0.036], [0.182, 0.031]],
    // Tips, in the same order: tertials, secondaries, primaries.
    tips: [[0.036, -0.078], [0.062, -0.087], [0.096, -0.086], [0.13, -0.079], [0.165, -0.077], [0.203, -0.078], [0.243, -0.077], [0.281, -0.069], [0.313, -0.052], [0.329, -0.032]],
    front: [[0.014, 0.044], [0.05, 0.049], [0.09, 0.054], [0.128, 0.057], [0.152, 0.053], [0.184, 0.04], [0.236, 0.016]],
    back: [[0.022, -0.026], [0.056, -0.034], [0.092, -0.035], [0.128, -0.027], [0.16, -0.018], [0.194, -0.006], [0.234, 0.012]],
    high: 0.0042,
    point: 0.16,
    sharp: 0.25,
    slot: 0.2,
  },
}

// Hooded crow, from a photo of one that walks over a wall: 0.6 mm for each of its pixels.
const crow = {
  joints: {
    body: [0, 0.14, -0.008], neck: [0, 0.226, 0.044], head: [0, 0.285, 0.068], beak: [0, 0.2925, 0.104], tail: [0, 0.112, -0.112],
    fold: [0.034, 0.2, 0.03], wing: [0.044, 0.212, 0.024], wrist: [0.118, 0.212, -0.016], hand: [0.2, 0.212, 0.046],
    thigh: [0.029, 0.118, 0.012], shin: [0.029, 0.066, -0.026], foot: [0.029, 0.01, 0],
  },
  body: [
    [-0.138, 0.106, -0.13, 0.088, 0.013],
    [-0.108, 0.135, -0.092, 0.084, 0.034],
    [-0.07, 0.168, -0.045, 0.087, 0.049],
    [-0.035, 0.2, 0, 0.093, 0.0565],
    [-0.005, 0.229, 0.042, 0.114, 0.058],
    [0.016, 0.25, 0.071, 0.149, 0.053],
    [0.027, 0.267, 0.087, 0.184, 0.0445],
    [0.034, 0.282, 0.0925, 0.214, 0.036],
    [0.0395, 0.296, 0.0945, 0.238, 0.0295],
    [0.0475, 0.3085, 0.0965, 0.256, 0.0262],
    [0.06, 0.318, 0.0995, 0.268, 0.025],
    [0.078, 0.3225, 0.1045, 0.2745, 0.0246],
    [0.096, 0.3195, 0.109, 0.2785, 0.0218],
    [0.1075, 0.312, 0.1115, 0.282, 0.0162],
    [0.1135, 0.3045, 0.1135, 0.286, 0.009],
  ],
  neck: [4.8, 8, 8.4, 10.4],
  // The black hood: all of the head, and a bib that hangs down on the breast.
  paint: (t, a, p) => ({ zone: [edge(t - mix(7.25, 5.15, soft(1.75, 2.75, a)), 2.2), 0, 0, a / PI] }),
  beak: {
    upper: [[0.1065, 0.309, 0.107, 0.292, 0.0086], [0.12, 0.3078, 0.12, 0.2932, 0.0076], [0.136, 0.305, 0.136, 0.2925, 0.0058], [0.149, 0.3, 0.148, 0.2905, 0.0038], [0.1565, 0.292, 0.1555, 0.2895, 0.0011]],
    lower: [[0.105, 0.2945, 0.105, 0.281, 0.0078], [0.12, 0.2938, 0.12, 0.2832, 0.0064], [0.136, 0.293, 0.136, 0.286, 0.0045], [0.149, 0.2912, 0.149, 0.288, 0.0018]],
    dark: () => 0,
  },
  eye: { t: 11.9, a: 1.3, r: 0.0052, dark: true },
  tail: { from: [0.112, -0.108], to: [0.03, -0.234], wide: [0.024, 0.036], arch: 0.16, thick: 0.003, outline: (x) => 1 - 0.09 * abs(x) ** 2.2 },
  leg: { thigh: [0.0205, 0.0076], r: 0.0034, toe: 0.042, what: 'claw', zone: [0.9, 0, 0, 0.4] },
  far: [0, 1.6, 3.6, 5.4, 7.2, 9.2, 11.4, 13.1, 14],
  fold: [
    [6.45, 0.4, 0.58, 0.004],
    [5.6, 0.33, 0.655, 0.0065],
    [4.6, 0.285, 0.665, 0.0075],
    [3.5, 0.235, 0.645, 0.008],
    [2.4, 0.175, 0.625, 0.008],
    [1.35, 0.12, 0.64, 0.0075],
    [[-0.137, 0.12, -0.123, 0.083, 0.029], 0.08, 0.68, 0.0055],
    [[-0.169, 0.0985, -0.159, 0.0725, 0.0185], 0.05, 0.75, 0.003],
    [[-0.196, 0.079, -0.19, 0.063, 0.0105], 0.04, 0.8, 0.0016],
    [[-0.217, 0.062, -0.215, 0.0545, 0.0035], 0.03, 0.88, 0.0004],
  ],
  wing: {
    count: 19,
    width: 0.0165,
    roots: [[0.036, 0.012], [0.08, -0.004], [0.118, -0.01], [0.16, 0.012], [0.2, 0.034], [0.23, 0.038], [0.258, 0.034]],
    tips: [[0.046, -0.128], [0.088, -0.146], [0.138, -0.15], [0.19, -0.143], [0.243, -0.14], [0.302, -0.144], [0.362, -0.14], [0.42, -0.113], [0.462, -0.068], [0.484, -0.016], [0.476, 0.03]],
    front: [[0.014, 0.034], [0.07, 0.05], [0.13, 0.062], [0.185, 0.069], [0.214, 0.066], [0.264, 0.055], [0.345, 0.042]],
    back: [[0.028, -0.052], [0.075, -0.066], [0.13, -0.068], [0.185, -0.054], [0.23, -0.038], [0.28, -0.012], [0.342, 0.032]],
    high: 0.0065,
    point: 0.2,
    sharp: 0.3,
    slot: 0.7,
  },
}
// Rook: a steep forehead with the highest point in front, a longer and thinner beak, and
// grey bare skin around its root. Loose feathers on the thighs.
const rook = grow({
  ...crow,
  as: 'crow',
  body: crow.body.map((r, i) => ({ 10: [0.058, 0.319, 0.0995, 0.268, 0.0245], 11: [0.0765, 0.3275, 0.1045, 0.274, 0.0236], 12: [0.0965, 0.325, 0.109, 0.2775, 0.0205], 13: [0.109, 0.3125, 0.112, 0.281, 0.015], 14: [0.114, 0.303, 0.114, 0.285, 0.009] })[i] ?? r),
  // Black all over, but bare pale skin from the beak nearly to the eyes and on the chin.
  paint: (t, a) => ({ zone: [1, edge(t - mix(12.75, 11.9, soft(1.6, 2.5, a)), 1.8), 0, 0.4] }),
  beak: {
    upper: [[0.0985, 0.3205, 0.1015, 0.291, 0.0206], [0.1085, 0.315, 0.109, 0.291, 0.0148], [0.12, 0.3075, 0.12, 0.2925, 0.0078], [0.14, 0.304, 0.14, 0.2925, 0.005], [0.157, 0.2985, 0.156, 0.291, 0.003], [0.169, 0.2905, 0.168, 0.289, 0.0009]],
    lower: [[0.099, 0.2935, 0.101, 0.2775, 0.0135], [0.107, 0.2935, 0.108, 0.2795, 0.0105], [0.12, 0.293, 0.12, 0.2835, 0.0062], [0.142, 0.2925, 0.142, 0.2865, 0.0038], [0.162, 0.29, 0.162, 0.288, 0.0014]],
    dark: (s) => 0.06 + 0.3 * soft(0.35, 0.8, s),
  },
  leg: { ...crow.leg, thigh: [0.027, 0.0105] },
}, 0.95)

// For birds of the size of a hand: fewer pieces, nobody sees more.
const small = [
  { rings: 24, around: 14, beak: [4, 6], eye: [2, 7], tail: [8, 3], shell: [10, 5], reach: 3, cover: [6, 3], leg: 5, toes: 1 },
  { rings: 12, around: 8, beak: [2, 5], eye: [1, 5], tail: [4, 2], shell: [5, 3], feathers: 0.32, reach: 3, cover: [3, 2] },
  { rings: 6, around: 5, beak: [1, 3], tail: [2, 1], shell: [4, 2] },
]
const round0 = (t, a) => ({ zone: [0, 0, 0, a / PI] })

// Common blackbird: the black bird under the bushes.
const blackbird = {
  joints: {
    body: [0, 0.076, 0], neck: [0, 0.111, 0.033], head: [0, 0.131, 0.054], beak: [0, 0.1312, 0.073], tail: [0, 0.068, -0.05],
    fold: [0.018, 0.098, 0.018], wing: [0.021, 0.103, 0.016], wrist: [0.05, 0.103, 0.002], hand: [0.078, 0.103, 0.026],
    thigh: [0.0145, 0.058, 0.008], shin: [0.0145, 0.0335, -0.011], foot: [0.0145, 0.0045, 0.002],
  },
  body: [
    [-0.06, 0.0715, -0.057, 0.062, 0.007],
    [-0.047, 0.0825, -0.039, 0.0545, 0.017],
    [-0.028, 0.0945, -0.019, 0.046, 0.026],
    [-0.008, 0.1045, 0.003, 0.0425, 0.0305],
    [0.012, 0.1135, 0.024, 0.046, 0.0315],
    [0.0265, 0.121, 0.0415, 0.057, 0.0295],
    [0.036, 0.1275, 0.052, 0.073, 0.0255],
    [0.0415, 0.1335, 0.0575, 0.089, 0.0212],
    [0.0455, 0.1395, 0.0605, 0.1015, 0.0182],
    [0.0515, 0.1452, 0.064, 0.1098, 0.0165],
    [0.0605, 0.1485, 0.0685, 0.115, 0.0156],
    [0.0695, 0.147, 0.0725, 0.1187, 0.0137],
    [0.0755, 0.1418, 0.0757, 0.122, 0.0101],
    [0.0783, 0.1365, 0.0783, 0.1268, 0.0055],
  ],
  neck: [4.8, 7.6, 7.8, 9.4],
  paint: round0,
  beak: {
    upper: [[0.0755, 0.137, 0.0755, 0.1308, 0.0039], [0.084, 0.136, 0.084, 0.1312, 0.0031], [0.0925, 0.1338, 0.0925, 0.1307, 0.0021], [0.099, 0.1305, 0.0985, 0.1295, 0.0006]],
    lower: [[0.075, 0.1313, 0.075, 0.1265, 0.0036], [0.084, 0.1313, 0.084, 0.1278, 0.0027], [0.0935, 0.1307, 0.0935, 0.1292, 0.0012]],
    dark: () => 0,
  },
  eye: { t: 10.35, a: 1.28, r: 0.0032, dark: true, ring: true },
  tail: { from: [0.0685, -0.049], to: [0.044, -0.145], wide: [0.0095, 0.0162], arch: 0.14, thick: 0.0016, outline: (x) => 1 - 0.07 * abs(x) ** 2.2 },
  leg: { thigh: [0.0095, 0.0033], r: 0.00135, toe: 0.02, what: 'claw', zone: [0, 0, 0, 0.5] },
  far: [0, 1.6, 3.6, 5.4, 7.4, 9.2, 11, 12.2, 13],
  fold: [
    [5.95, 0.38, 0.58, 0.002],
    [5.2, 0.31, 0.66, 0.003],
    [4.2, 0.25, 0.67, 0.0036],
    [3.2, 0.2, 0.65, 0.0038],
    [2.2, 0.15, 0.63, 0.0038],
    [1.25, 0.11, 0.66, 0.0035],
    [[-0.0585, 0.0775, -0.0525, 0.0565, 0.0148], 0.08, 0.7, 0.0025],
    [[-0.0735, 0.071, -0.069, 0.0545, 0.0092], 0.05, 0.78, 0.0014],
    [[-0.087, 0.0635, -0.085, 0.0565, 0.0036], 0.04, 0.85, 0.0004],
  ],
  wing: {
    count: 18, width: 0.0058, high: 0.0024, point: 0.2, sharp: 0.25, slot: 0.35,
    roots: [[0.018, 0.01], [0.036, 0.003], [0.05, 0], [0.066, 0.012], [0.078, 0.021], [0.09, 0.022], [0.1, 0.02]],
    tips: [[0.022, -0.05], [0.04, -0.056], [0.06, -0.055], [0.08, -0.052], [0.1, -0.053], [0.122, -0.052], [0.145, -0.044], [0.164, -0.027], [0.177, -0.006], [0.173, 0.01]],
    front: [[0.008, 0.02], [0.03, 0.026], [0.055, 0.029], [0.074, 0.031], [0.085, 0.029], [0.102, 0.024], [0.132, 0.018]],
    back: [[0.013, -0.016], [0.032, -0.021], [0.052, -0.021], [0.074, -0.015], [0.09, -0.008], [0.108, 0.002], [0.13, 0.014]],
  },
}

// House sparrow: big head, short neck, stout beak.
const sparrow = {
  detail: small,
  joints: {
    body: [0, 0.045, -0.001], neck: [0, 0.061, 0.022], head: [0, 0.0745, 0.037], beak: [0, 0.0737, 0.05], tail: [0, 0.0415, -0.034],
    fold: [0.012, 0.058, 0.012], wing: [0.0145, 0.06, 0.012], wrist: [0.0315, 0.06, 0.003], hand: [0.049, 0.06, 0.017],
    thigh: [0.0095, 0.032, 0.005], shin: [0.0095, 0.0175, -0.0065], foot: [0.0095, 0.0026, 0.001],
  },
  body: [
    [-0.04, 0.0455, -0.0375, 0.037, 0.005],
    [-0.031, 0.0535, -0.025, 0.031, 0.0125],
    [-0.018, 0.0605, -0.011, 0.0245, 0.0185],
    [-0.004, 0.066, 0.004, 0.0215, 0.0215],
    [0.009, 0.07, 0.018, 0.0235, 0.0222],
    [0.0185, 0.0735, 0.0295, 0.031, 0.0208],
    [0.0245, 0.0775, 0.036, 0.0415, 0.0183],
    [0.0285, 0.0815, 0.0388, 0.051, 0.0162],
    [0.033, 0.0855, 0.0412, 0.0575, 0.015],
    [0.0395, 0.0885, 0.0445, 0.0615, 0.0141],
    [0.0465, 0.0885, 0.0483, 0.0645, 0.0125],
    [0.0525, 0.0845, 0.0515, 0.067, 0.0095],
    [0.0555, 0.0795, 0.0545, 0.0695, 0.0055],
  ],
  neck: [4.6, 7, 7, 8.6],
  paint: round0,
  beak: {
    upper: [[0.0525, 0.0795, 0.0525, 0.0735, 0.0041], [0.0575, 0.0778, 0.0575, 0.0735, 0.0031], [0.0622, 0.0752, 0.0618, 0.0728, 0.0018], [0.0648, 0.0725, 0.0645, 0.072, 0.0005]],
    lower: [[0.052, 0.074, 0.052, 0.0688, 0.0037], [0.0575, 0.0738, 0.0575, 0.0702, 0.0026], [0.0625, 0.0729, 0.0625, 0.0716, 0.001]],
    dark: () => 0.86,
  },
  eye: { t: 9.6, a: 1.27, r: 0.0024, dark: true },
  tail: { from: [0.0415, -0.033], to: [0.032, -0.0915], wide: [0.0055, 0.0098], arch: 0.12, thick: 0.0011, outline: (x) => 0.965 + 0.035 * abs(x) },
  leg: { thigh: [0.0058, 0.0022], r: 0.00085, toe: 0.0118, zone: [0, 0, 0, 0.7], long: 0.25 },
  far: [0, 1.6, 3.8, 6, 8, 10, 11.4, 12],
  fold: [
    [5.6, 0.36, 0.58, 0.0014],
    [4.9, 0.3, 0.67, 0.0021],
    [4, 0.22, 0.68, 0.0026],
    [3, 0.17, 0.66, 0.0028],
    [2, 0.12, 0.65, 0.0027],
    [1, 0.1, 0.68, 0.0024],
    [[-0.039, 0.051, -0.034, 0.036, 0.0098], 0.07, 0.72, 0.0016],
    [[-0.048, 0.0465, -0.045, 0.0375, 0.0058], 0.05, 0.8, 0.0009],
    [[-0.0555, 0.0428, -0.0545, 0.039, 0.0022], 0.04, 0.86, 0.0003],
  ],
  wing: {
    count: 16, width: 0.0039, high: 0.0016, point: 0.2, sharp: 0.25, slot: 0.2,
    roots: [[0.0125, 0.008], [0.022, 0.003], [0.0315, 0.001], [0.041, 0.008], [0.049, 0.0135], [0.056, 0.0145], [0.0625, 0.0135]],
    tips: [[0.0145, -0.033], [0.026, -0.0375], [0.039, -0.037], [0.051, -0.035], [0.063, -0.0345], [0.076, -0.0325], [0.09, -0.0265], [0.1015, -0.015], [0.1085, -0.0015], [0.106, 0.008]],
    front: [[0.005, 0.0145], [0.019, 0.018], [0.0345, 0.0205], [0.0465, 0.022], [0.053, 0.0205], [0.0635, 0.017], [0.082, 0.012]],
    back: [[0.0085, -0.0105], [0.02, -0.0145], [0.0325, -0.0145], [0.046, -0.0105], [0.056, -0.0055], [0.067, 0.0015], [0.081, 0.0095]],
  },
}

// Laughing dove: small and slim, long tail; from a photo of one that walks with its head up.
const dove = {
  joints: {
    body: [0, 0.06, -0.008], neck: [0, 0.1, 0.014], head: [0, 0.144, 0.0215], beak: [0, 0.1468, 0.04], tail: [0, 0.049, -0.066],
    fold: [0.017, 0.083, 0.008], wing: [0.02, 0.087, 0.006], wrist: [0.052, 0.087, -0.009], hand: [0.086, 0.087, 0.016],
    thigh: [0.0145, 0.049, 0.003], shin: [0.0145, 0.0245, -0.0105], foot: [0.0145, 0.0045, 0],
  },
  body: [
    [-0.078, 0.05, -0.0745, 0.041, 0.0065],
    [-0.062, 0.062, -0.054, 0.0335, 0.0165],
    [-0.04, 0.0745, -0.029, 0.0285, 0.0245],
    [-0.019, 0.0865, -0.002, 0.0325, 0.0285],
    [-0.006, 0.0975, 0.019, 0.0435, 0.0295],
    [0.001, 0.107, 0.0335, 0.0555, 0.0275],
    [0.0045, 0.1155, 0.0422, 0.0715, 0.0228],
    [0.0065, 0.1235, 0.0422, 0.092, 0.0178],
    [0.0085, 0.132, 0.0385, 0.11, 0.0142],
    [0.0105, 0.1405, 0.0362, 0.1235, 0.0123],
    [0.013, 0.151, 0.0365, 0.1325, 0.0119],
    [0.0195, 0.16, 0.0385, 0.138, 0.0122],
    [0.0295, 0.1648, 0.0415, 0.1415, 0.0118],
    [0.039, 0.1605, 0.044, 0.1445, 0.0092],
    [0.0445, 0.1525, 0.0455, 0.1475, 0.0042],
  ],
  neck: [4.6, 7.6, 8.8, 10.6],
  paint: round0,
  beak: {
    upper: [[0.0425, 0.1517, 0.0425, 0.1465, 0.0026], [0.0485, 0.1497, 0.0485, 0.1458, 0.002], [0.054, 0.147, 0.0538, 0.1443, 0.0014], [0.0575, 0.142, 0.057, 0.1412, 0.0004]],
    lower: [[0.042, 0.1472, 0.042, 0.1435, 0.0023], [0.0485, 0.1462, 0.0485, 0.1432, 0.0016], [0.055, 0.1438, 0.055, 0.1425, 0.0006]],
    dark: () => 0.8,
  },
  eye: { t: 12.1, a: 1.3, r: 0.0027, dark: true },
  tail: { from: [0.0495, -0.064], to: [0.0145, -0.174], wide: [0.0105, 0.0155], arch: 0.16, thick: 0.0015, outline: (x) => 1 - 0.2 * abs(x) ** 1.6 },
  leg: { thigh: [0.0098, 0.0035], r: 0.00145, toe: 0.0178, what: 'mouth', zone: [0, 0, 0, 0.8], long: 0.15 },
  far: [0, 1.6, 3.6, 5.3, 7.2, 9.2, 11.2, 13, 14],
  fold: [
    [5.9, 0.38, 0.58, 0.0016],
    [5.1, 0.32, 0.66, 0.0025],
    [4.1, 0.24, 0.67, 0.003],
    [3.1, 0.19, 0.65, 0.0033],
    [2.1, 0.14, 0.63, 0.0033],
    [1.1, 0.11, 0.66, 0.003],
    [[-0.078, 0.0555, -0.072, 0.0365, 0.0128], 0.08, 0.7, 0.002],
    [[-0.095, 0.0465, -0.0905, 0.0345, 0.0072], 0.05, 0.78, 0.0012],
    [[-0.1095, 0.039, -0.108, 0.0345, 0.0025], 0.04, 0.85, 0.0003],
  ],
  wing: {
    count: 19, width: 0.0068, high: 0.0026, point: 0.2, sharp: 0.3, slot: 0.35,
    roots: [[0.017, 0.003], [0.036, -0.005], [0.052, -0.007], [0.07, 0.003], [0.086, 0.012], [0.099, 0.013], [0.11, 0.0115]],
    tips: [[0.02, -0.056], [0.038, -0.062], [0.06, -0.061], [0.082, -0.0565], [0.105, -0.0565], [0.13, -0.056], [0.156, -0.0525], [0.181, -0.0425], [0.201, -0.025], [0.209, -0.0065], [0.203, 0.0035]],
    front: [[0.007, 0.014], [0.029, 0.0175], [0.055, 0.0205], [0.078, 0.0225], [0.0925, 0.0195], [0.112, 0.0125], [0.145, 0.003]],
    back: [[0.012, -0.0235], [0.034, -0.0285], [0.056, -0.029], [0.078, -0.0235], [0.097, -0.017], [0.118, -0.0085], [0.1435, 0.0005]],
  },
}

// Magpie: half of it is the tail.
const magpie = {
  joints: {
    body: [0, 0.112, -0.004], neck: [0, 0.176, 0.034], head: [0, 0.2215, 0.0545], beak: [0, 0.2185, 0.089], tail: [0, 0.108, -0.086],
    fold: [0.027, 0.158, 0.02], wing: [0.034, 0.17, 0.016], wrist: [0.081, 0.17, -0.004], hand: [0.124, 0.17, 0.03],
    thigh: [0.023, 0.093, 0.01], shin: [0.023, 0.0515, -0.018], foot: [0.023, 0.0075, 0],
  },
  body: [
    [-0.1, 0.1145, -0.096, 0.1, 0.0095],
    [-0.08, 0.137, -0.068, 0.0855, 0.0255],
    [-0.053, 0.1605, -0.036, 0.07, 0.0385],
    [-0.026, 0.183, 0.001, 0.0635, 0.0445],
    [-0.004, 0.202, 0.036, 0.0715, 0.0455],
    [0.0125, 0.2165, 0.062, 0.0935, 0.042],
    [0.0235, 0.2275, 0.0765, 0.12, 0.036],
    [0.031, 0.2365, 0.082, 0.1465, 0.0295],
    [0.038, 0.244, 0.083, 0.1695, 0.0248],
    [0.0475, 0.25, 0.085, 0.186, 0.0222],
    [0.0605, 0.2525, 0.088, 0.197, 0.0208],
    [0.075, 0.249, 0.0915, 0.203, 0.0184],
    [0.0865, 0.2405, 0.0948, 0.2085, 0.0143],
    [0.0935, 0.2315, 0.0963, 0.2145, 0.008],
  ],
  neck: [4.8, 7.6, 7.8, 9.6],
  paint: round0,
  beak: {
    upper: [[0.092, 0.233, 0.092, 0.2195, 0.0064], [0.104, 0.2305, 0.104, 0.2185, 0.0054], [0.1175, 0.226, 0.1175, 0.217, 0.0039], [0.1285, 0.2195, 0.128, 0.2135, 0.0022], [0.1345, 0.212, 0.134, 0.2105, 0.0007]],
    lower: [[0.0915, 0.2205, 0.0915, 0.209, 0.0058], [0.104, 0.2195, 0.104, 0.211, 0.0045], [0.118, 0.2175, 0.118, 0.2125, 0.0028], [0.128, 0.214, 0.128, 0.212, 0.001]],
    dark: () => 0,
  },
  eye: { t: 10.6, a: 1.28, r: 0.0042, dark: true },
  tail: { from: [0.108, -0.084], to: [0.0385, -0.3], wide: [0.0155, 0.0215], arch: 0.16, thick: 0.0026, outline: (x) => 1 - 0.46 * abs(x) ** 1.5 },
  leg: { thigh: [0.0165, 0.0058], r: 0.0026, toe: 0.032, what: 'claw' },
  far: [0, 1.6, 3.6, 5.4, 7.4, 9.2, 11, 12.2, 13],
  detail: [{ tail: [12, 5] }, { tail: [6, 3] }, { tail: [4, 2] }],
  fold: [
    [5.8, 0.37, 0.57, 0.003],
    [5.1, 0.3, 0.6, 0.0045],
    [4.1, 0.23, 0.6, 0.0055],
    [3.1, 0.18, 0.59, 0.006],
    [2.1, 0.13, 0.59, 0.006],
    [1.1, 0.1, 0.64, 0.0055],
    [[-0.1, 0.1205, -0.093, 0.0955, 0.0188], 0.08, 0.7, 0.0035],
    [[-0.121, 0.109, -0.117, 0.0935, 0.0102], 0.05, 0.78, 0.0018],
    [[-0.139, 0.0995, -0.1375, 0.0935, 0.0035], 0.04, 0.85, 0.0004],
  ],
  wing: {
    count: 18, width: 0.0128, high: 0.0046, point: 0.18, sharp: 0.25, slot: 0.45,
    roots: [[0.03, 0.01], [0.057, 0], [0.081, -0.002], [0.104, 0.014], [0.124, 0.026], [0.142, 0.029], [0.157, 0.027]],
    tips: [[0.034, -0.09], [0.06, -0.102], [0.09, -0.104], [0.12, -0.1], [0.15, -0.1], [0.182, -0.1], [0.216, -0.091], [0.247, -0.066], [0.269, -0.03], [0.275, 0.006], [0.257, 0.03]],
    front: [[0.011, 0.027], [0.044, 0.037], [0.085, 0.044], [0.117, 0.049], [0.134, 0.046], [0.162, 0.038], [0.205, 0.03]],
    back: [[0.019, -0.034], [0.049, -0.044], [0.084, -0.045], [0.117, -0.036], [0.141, -0.024], [0.17, -0.006], [0.203, 0.022]],
  },
}

// Common swift: never on the ground, so it lies in the air already at rest. No legs, no
// closed wings.
const swift = {
  // It races high over the roofs.
  facts: { reach: 1.3 },
  detail: [
    { ...small[0], rings: 16, around: 12, beak: [2, 5], reach: 5, tail: [8, 3], cover: [7, 3] },
    { ...small[1], rings: 9, around: 8, eye: null, feathers: 0.5, cover: [4, 2] },
    { ...small[2], rings: 5, around: 5 },
  ],
  joints: {
    body: [0, 0.028, 0], neck: [0, 0.03, 0.034], head: [0, 0.031, 0.046], beak: [0, 0.0265, 0.064], tail: [0, 0.029, -0.046],
    fold: [0.01, 0.034, 0.02], wing: [0.013, 0.036, 0.02], wrist: [0.024, 0.036, 0.014], hand: [0.038, 0.036, 0.024],
    thigh: [0.006, 0.02, -0.018], shin: [0.006, 0.013, -0.025], foot: [0.006, 0.006, -0.019],
  },
  body: [
    [-0.052, 0.0315, -0.052, 0.0255, 0.004],
    [-0.04, 0.0355, -0.04, 0.0205, 0.0105],
    [-0.022, 0.0395, -0.022, 0.0145, 0.0165],
    [-0.002, 0.042, -0.002, 0.0115, 0.0195],
    [0.018, 0.043, 0.018, 0.0115, 0.0198],
    [0.034, 0.0425, 0.034, 0.0145, 0.0178],
    [0.046, 0.041, 0.046, 0.018, 0.0152],
    [0.056, 0.0385, 0.056, 0.0205, 0.0122],
    [0.0635, 0.034, 0.0635, 0.023, 0.0078],
    [0.067, 0.03, 0.067, 0.0255, 0.0035],
  ],
  neck: [4.4, 6, 6, 7.2],
  paint: round0,
  beak: {
    upper: [[0.066, 0.0295, 0.066, 0.0265, 0.003], [0.0705, 0.028, 0.0705, 0.0263, 0.0016], [0.0725, 0.0265, 0.0725, 0.026, 0.0004]],
    lower: [[0.0655, 0.0268, 0.0655, 0.0245, 0.0028], [0.0705, 0.0262, 0.0705, 0.0252, 0.0012]],
    dark: () => 0,
  },
  eye: { t: 7.2, a: 1.4, r: 0.0026, dark: true },
  tail: { from: [0.0295, -0.046], to: [0.028, -0.093], wide: [0.0085, 0.0145], arch: 0.1, thick: 0.001, outline: (x) => 0.72 + 0.28 * abs(x) ** 1.3 },
  wing: {
    count: 16, width: 0.0088, high: 0.0024, point: 0.22, sharp: 0.45, slot: 0, curve: 0.12, bend: 0.03,
    roots: [[0.013, 0.012], [0.022, 0.008], [0.03, 0.01], [0.038, 0.016], [0.046, 0.0205], [0.056, 0.0215], [0.069, 0.0205]],
    tips: [[0.016, -0.024], [0.026, -0.027], [0.038, -0.026], [0.052, -0.024], [0.07, -0.0225], [0.095, -0.022], [0.125, -0.0235], [0.158, -0.029], [0.19, -0.039], [0.214, -0.0515], [0.2245, -0.0605]],
    front: [[0.006, 0.028], [0.02, 0.0295], [0.034, 0.03], [0.044, 0.0295], [0.056, 0.0285], [0.076, 0.0245], [0.11, 0.0125]],
    back: [[0.009, -0.004], [0.021, -0.0065], [0.034, -0.005], [0.047, -0.001], [0.062, 0.0025], [0.082, 0.0035], [0.11, 0.0015]],
  },
}

const list = { pigeon, crow, blackbird, sparrow, swift, dove, magpie, rook }
export const birds = Object.fromEntries(Object.entries(list).map(([name, plan]) => [name, bird(name, plan)]))
