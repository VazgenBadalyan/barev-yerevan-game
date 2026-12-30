// The three fronts of the metro train: the straight black one of the orange and dark blue
// trains, the round one with its big bow (lime green and the shuttle), and the original
// of the Soviet years with three windows. Each brings its cab, its lamps and its glass.
//
// Everything is built at +z. A place on the front is given as q, metres from the middle
// round the corner and back along the side, and y.
import * as T from 'three'
import { body, bodyAt, frames, lamps, longAt, net, pile, roofEdge, roofTop, sheetWithHole, size, steps, surface, tube } from './metroTrainShapes.js'
import { beltForm, beltY, coupler, looks as L, rib, ribForm, ribsLow, ribsUp, strip } from './metroTrainOutside.js'

const { PI, abs, cos, sin, sqrt, max, min, hypot } = Math
const { end } = size
// Pictures on the sheet of the livery, in shares of it, v upwards.
export const facePicture = { u0: 0, u1: 0.66, v0: 0.363, v1: 1, q: 3, y0: -0.4, y1: 2.5 }
export const domePicture = { u0: 0.68, u1: 0.88, v0: 0.453, v1: 0.531 }
export const cells = {
  sign: { u0: 0, u1: 0.66, v0: 0.268, v1: 0.351 }, number: { u0: 0.001, u1: 0.196, v0: 0.044, v1: 0.086 }, small: { u0: 0.001, u1: 0.196, v0: 0.001, v1: 0.041 },
  lion: { u0: 0.68, u1: 0.777, v0: 0.258, v1: 0.384 }, logo: { u0: 0.787, u1: 0.908, v0: 0.282, v1: 0.384 }, route: { u0: 0.918, u1: 0.996, v0: 0.316, v1: 0.384 },
  plate: { u0: 0.68, u1: 0.918, v0: 0.188, v1: 0.248 },
}
// The sign has three pages below each other, every car has its own number beside the first.
export const signStep = 0.0898, numberStep = 0.2
const wideEnd = 1.13, cornerEnd = 1.53, backZ = 9.05
const lean = (y) => 0.075 * max(0, y - 0.9) ** 1.2
// q → where, and which way it looks.
export function plan(q, y, bulge = 0.1) {
  const e = q < 0 ? -1 : 1, a = abs(q), dx = bodyAt(min(y, roofEdge)).x - 1.355, z0 = end + 0.02 - bulge, l = max(0, 1 - max(0, a - wideEnd) / 0.4)
  let x, z
  if (a <= wideEnd) [x, z] = [a, end + 0.02 - bulge * (a / wideEnd) ** 2]
  else if (a <= cornerEnd) {
    const k = ((a - wideEnd) / (cornerEnd - wideEnd)) * (PI / 2)
    ;[x, z] = [wideEnd + 0.225 * sin(k), z0 - (z0 - backZ) * (1 - cos(k))]
  } else [x, z] = [1.355, backZ - (a - cornerEnd)]
  return [e * (x + dx * min(1, a / cornerEnd)), y, z - lean(y) * l]
}
// The upper edge of the front is an arch.
const topY = (q) => 1.975 + 0.3 * (1 - min(1, abs(q) / cornerEnd) ** 5)
const uvAt = (q, y) => {
  const f = facePicture
  return [f.u0 + ((f.u1 - f.u0) * abs(q)) / f.q, f.v0 + ((f.v1 - f.v0) * (y - f.y0)) / (f.y1 - f.y0)]
}
const out = (q, y, bulge) => {
  const e = 0.004, a = plan(q + e, y, bulge), b = plan(q - e, y, bulge), c = plan(q, y + e, bulge), d = plan(q, y - e, bulge), u = a.map((v, i) => v - b[i]), w = c.map((v, i) => v - d[i])
  const m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = hypot(...m)
  return m.map((v) => v / l)
}
// A place h metres in front of the front.
const before = (q, y, h, bulge) => {
  const p = plan(q, y, bulge), m = out(q, y, bulge)
  return p.map((v, i) => v + m[i] * h)
}
// A piece of the front between columns qs, from y0 to y1; both may change with q.
function patch(qs, y0, y1, rows, { h = 0, uv = uvAt, bulge } = {}) {
  const s = surface(), f = (y, q) => (typeof y === 'function' ? y(q) : y)
  return s.weave(qs.map((q) => steps(0, 1, rows).map((t) => {
    const y = f(y0, q) + (f(y1, q) - f(y0, q)) * t
    return s.dot(before(q, y, h, bulge), out(q, y, bulge), uv(q, y, t))
  }))).shape
}
// A picture of the sheet, w × h metres, its middle at q, y.
function decal(kit, look, cell, q, y, w, h, off, bulge, cols = 4) {
  kit.add(look, patch(steps(q - w / 2, q + w / 2, cols), y - h / 2, y + h / 2, 1, { h: off, bulge, uv: (a, b) => [cell.u0 + (cell.u1 - cell.u0) * ((a - q) / w + 0.5), cell.v0 + (cell.v1 - cell.v0) * ((b - y) / h + 0.5)] }))
}
// Something flat and small that lies on the front.
function set(kit, q, y, h, draw, bulge) {
  const p = before(q, y, h, bulge), m = out(q, y, bulge)
  kit.into(...p, { ry: Math.atan2(m[0], m[2]), rx: -Math.asin(m[1]) })
  draw()
  kit.out()
}

const F = {
  visor: { map: 1, rough: 0.5, wave: 0.6 }, black: { map: 1, rough: 0.16, wave: 0.25 }, ledge: { slot: 'ledge', rough: 0.55, wave: 0.5 }, post: { slot: 'post', rough: 0.36, wave: 0.5 },
  sign: { map: 1, rough: 0.25, self: 2.2, lamp: lamps.sign }, lens: { colour: 0xffe9c0, rough: 0.1, self: 3.6, lamp: lamps.head }, chrome: { colour: 0xb9bcc0, rough: 0.18, metal: 0.9 }, badge: { colour: 0xc9ccd0, rough: 0.3, metal: 0.15 },
  tail: { colour: 0x8c140a, rough: 0.15, self: 4.2, lamp: lamps.tail }, amber: { colour: 0xff8a1c, rough: 0.2, self: 2.4 }, bezel: { colour: 0x101112, rough: 0.35 },
  route: { map: 3, rough: 0.5, self: 2.4, lamp: lamps.cab }, print: { map: 3, rough: 0.5 }, number: { map: 4, rough: 0.5 }, silver: { map: 3, rough: 0.3, metal: 0.5 }, rod: { colour: 0x0e0f10, rough: 0.5 }, mirror: { colour: 0x1a1b1d, rough: 0.42 }, pane: { colour: 0x9aa6ad, rough: 0.05, metal: 1 },
  plate: { map: 3, rough: 0.5, self: 0.25 },
}
const room = (c, dark = 0.6, more = {}) => ({ colour: c, rough: 0.7, dark, self: 0.05, ...more })
const crew = { lamp: lamps.crew }
const C = {
  wall: room(0x5d6462), wall2: room(0x858a86), desk: room(0xcfc8b4, 0.55), black: room(0x15181a, 0.5), seat: room(0x27343a), shirt: room(0xdfe3e6, 0.5, crew), skin: room(0xa8785c, 0.5, crew), hair: room(0x1b1715, 0.5, crew), red: room(0xb02a1e, 0.5), pale: room(0xc9cbc4, 0.5), green: { colour: 0x58e070, self: 1.4 }, orange: { colour: 0xffa040, self: 1.6 },
}

// The cab: a wall full of fuses, the desk, the driver on the own left side.
function cab(kit, phone, low = 0.86) {
  const back = 7.86, w = 1.26
  kit.box(C.wall, 0, 1.0, back, 2 * w, 2.05, 0.02)
  kit.box(C.wall, 0, 2.15, 8.4, 2.2, 0.02, 1.2)
  kit.box(C.black, 0, -0.02, 8.5, 2 * w, 0.02, 1.35)
  for (const e of [-1, 1]) {
    kit.box(C.wall, e * w, 0.5, 8.55, 0.02, 1, 1.4)
    kit.box(C.wall, e * 1.23, 1.93, 8.55, 0.02, 0.22, 1.4)
  }
  kit.box(C.wall2, -0.72, 1.05, back + 0.02, 0.62, 1.9, 0.03)
  kit.box(C.black, -0.72, 1.45, back + 0.04, 0.34, 0.62, 0.01)
  for (let i = 0; i < (phone ? 2 : 4); i++) {
    kit.box(C.pale, 0.34, 1.86 - i * 0.2, back + 0.03, 0.8, 0.075, 0.03)
    if (!phone) for (let j = 0; j < 9; j++) kit.box(C.black, 0.02 + j * 0.08, 1.8 - i * 0.2, back + 0.035, 0.035, 0.045, 0.04)
  }
  // Desk with a slanted panel, a dark screen and small lamps on it.
  kit.box(C.desk, 0.42, low - 0.06, 9.0, 1.45, 0.05, 0.36)
  kit.box(C.wall, 0.42, low - 0.42, 8.9, 1.4, 0.7, 0.2)
  kit.box(C.desk, 0.42, low + 0.05, 9.12, 1.45, 0.22, 0.05, { rx: -0.35 })
  kit.box(C.black, 0.45, low + 0.1, 9.08, 0.5, 0.13, 0.05, { rx: -0.35 })
  kit.box(C.green, 0.32, low + 0.1, 9.05, 0.02, 0.015, 0.02)
  kit.box(C.orange, 0.5, low + 0.12, 9.05, 0.02, 0.015, 0.02)
  kit.rod(C.red, -1.05, 0.72, 8.75, -1.05, 1.12, 8.75, 0.075, { sides: 8 })
  kit.rod(C.black, -1.05, 1.12, 8.75, -1.05, 1.2, 8.75, 0.03, { sides: 6 })
  // The driver, seen through dark glass: a white shirt with short sleeves, hands on the desk.
  const x = 0.55, z = 8.46, n = phone ? 8 : 12, ball = (look, a, b, c, r, s) => kit.add(look, new T.SphereGeometry(r, n, n * 0.7 | 0), a, b, c, { s })
  kit.box(C.seat, x, 0.95, z - 0.24, 0.46, 0.75, 0.1, { soft: 0.05 })
  kit.box(C.seat, x, 0.5, z, 0.46, 0.1, 0.44)
  ball(C.shirt, x, 0.86, z, 0.2, [1.02, 1.55, 0.72])
  ball(C.shirt, x, 1.09, z - 0.01, 0.16, [1.32, 0.62, 0.72])
  ball(C.skin, x, 1.37, z + 0.02, 0.098, [0.92, 1.18, 1])
  ball(C.hair, x, 1.415, z - 0.012, 0.104, [0.96, 0.98, 1])
  kit.rod(C.skin, x, 1.17, z, x, 1.3, z + 0.01, 0.05, { sides: 7 })
  for (const e of [-1, 1]) {
    kit.rod(C.shirt, x + e * 0.2, 1.12, z, x + e * 0.27, 0.9, z + 0.12, 0.058, { sides: 7 })
    kit.rod(C.skin, x + e * 0.27, 0.9, z + 0.12, x + e * 0.16, 0.9, z + 0.42, 0.036, { sides: 6 })
    ball(C.skin, x + e * 0.15, 0.905, z + 0.46, 0.046, [1, 0.8, 1.2])
  }
}
// The side behind the front. The driver has a narrow door there; on the other side the ribs
// and the belt run on under a tall window.
const cabWindow = [8.34, 0.98, 8.79, 1.85, 0.11], postZ = 8.93
function flank(kit, phone, n, door) {
  const z = (u) => cornerEnd + backZ - u, at = (u, v, h) => [bodyAt(v).x + h, v, u], turn = (nu, nv, h) => [h, nv, nu]
  const wall = (u, v, uv) => {
    const a = bodyAt(v)
    return { p: [a.x, a.y, u], n: [a.nx, a.ny, 0], uv }
  }
  const painted = (u, v) => wall(u, v, uvAt(z(u), v))
  frames(kit, cabWindow, at, turn, [[-0.028, 0.002, L.rubber], [-0.022, 0.01, L.rubber], [0.006, 0.01, L.rubber], [0.006, -0.03, L.rubber]], n)
  if (!door) {
    kit.add(L.skin, sheetWithHole([7.59, -0.05, postZ, roofEdge], cabWindow, (u, v) => wall(u, v, longAt(v, u)), { n }))
    kit.add(L.picture, net(steps(-0.05, roofEdge, 6), [postZ, backZ], (v, u) => painted(u, v)))
    for (const y of ribsUp) kit.add(L.skin, rib(y, 7.64, 8.25, ribForm))
    for (const y of ribsLow) kit.add(L.skin, rib(y, 7.64, postZ - 0.04, ribForm))
    return kit.add(L.skin, rib(beltY, 7.59, postZ, beltForm))
  }
  kit.add(L.picture, sheetWithHole([7.59, -0.05, backZ, roofEdge], cabWindow, painted, { n }))
  frames(kit, [8.24, 0.0, 8.89, 1.92, 0.09], at, turn, [[-0.028, 0.001, F.post], [-0.022, 0.014, F.post], [-0.004, 0.014, F.post], [0.002, 0.001, L.rubber], [0.012, 0.001, L.rubber]], n)
  kit.rod(L.rubber, 1.375, 0.86, 8.31, 1.375, 0.86, 8.42, 0.011, { sides: 5 })
  kit.box(L.sill, 1.355, -0.06, 8.565, 0.07, 0.04, 0.68)
  for (const [y, form] of [...[...ribsUp, ...ribsLow].map((q) => [q, ribForm]), [beltY, beltForm]]) {
    const g = rib(y, 7.64, 8.17, form), { position, uv } = g.attributes
    for (let i = 0; i < uv.count; i++) uv.setXY(i, ...uvAt(z(position.getZ(i)), position.getY(i)))
    kit.add(L.picture, g)
  }
}
// From the roof down to the arch over the front.
function dome(kit, phone) {
  const s = surface(), P = domePicture, z0 = 8.55
  const point = (t, d) => {
    const r = body(roofEdge + (roofTop - roofEdge) * t), k = r.x / 1.327, q = k * cornerEnd, e = plan(q, topY(q)), a = [r.x, r.y, z0], c = [a[0] * 0.5 + e[0] * 0.5, max(e[1], r.y - 0.012), e[2] - 0.02 - 0.05 * (1 - k)]
    return [0, 1, 2].map((i) => a[i] * (1 - d) ** 2 + 2 * c[i] * d * (1 - d) + e[i] * d * d)
  }
  const ts = steps(0, 1, phone ? 6 : 12), ds = steps(0, 1, phone ? 4 : 8), e = 0.012
  s.weave(ts.map((t) => ds.map((d) => {
    const T0 = min(1 - e, max(e, t)), D0 = min(1 - e, max(e, d)), a = point(T0 + e, d), b = point(T0 - e, d), c = point(t, D0 + e), f = point(t, D0 - e), u = a.map((v, i) => v - b[i]), w = c.map((v, i) => v - f[i])
    let m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
    const l = (hypot(...m) || 1) * (m[1] * 2 + m[2] + m[0] * 0.5 < 0 ? -1 : 1)
    if (t === 1) m[0] = 0
    return s.dot(point(t, d), m.map((v) => v / l), [P.u0 + (P.u1 - P.u0) * min(1, body(roofEdge + (roofTop - roofEdge) * t).x / 1.327), P.v0 + (P.v1 - P.v0) * d])
  })))
  kit.add(F.visor, s.shape)
  kit.add(L.skin, strip(roofEdge, roofTop, 7.59, z0, phone ? 5 : 9))
  // Beside the dome the roof edge goes on to the corner.
  kit.add(L.skin, strip(-0.22, -0.05, 7.59, backZ, 1))
}
// The apron with the opening for the coupler. cut: how wide it is on each side.
function apron(kit, y1, phone, { cut = 0.62, low = -0.36, high = -0.07, bulge } = {}) {
  const bottom = (q) => {
    const a = abs(q)
    if (a < cut) return high
    const k = min(1, (a - cut) / 0.07), r = max(0, (a - 1.35) / 0.18)
    return high + (low - high) * sqrt(1 - (1 - k) ** 2) + 0.14 * min(1, r) ** 2
  }
  const half = [cut - 0.001, cut + 0.012, cut + 0.035, cut + 0.07, 0.85, 1, 1.13, 1.23, 1.33, 1.43, cornerEnd], qs = [...half.map((q) => -q).reverse(), ...steps(-cut + 0.05, cut - 0.05, phone ? 4 : 8), ...half]
  kit.add(L.picture, patch(qs, bottom, y1, 5, { bulge }))
  // The edge has a thickness, and behind it is the dark.
  const s = surface()
  s.weave(qs.map((q) => [0, 1].map((k) => {
    const p = before(q, bottom(q) + k * 0.012, -k * 0.09, bulge)
    return s.dot(p, [0, -1, 0], uvAt(q, bottom(q)))
  })))
  kit.add(L.picture, s.shape, 0, 0, 0, { shade: 0.55 })
  kit.box(L.hollow, 0, -0.1, end - 0.42, 2.3, 0.3, 0.04)
}
function wiper(kit, q0, y0, q1, y1, bulge) {
  const a = before(q0, y0, 0.03, bulge), b = before(q1, y1, 0.025, bulge), m = a.map((v, i) => v + (b[i] - v) * 0.55)
  kit.rod(F.rod, ...a, ...b, 0.0085, { sides: 5 })
  kit.rod(F.rod, ...before(q0 + 0.05, y0, 0.03, bulge), ...m, 0.006, { sides: 5 })
  const k = before(q1 + (q0 - q1) * -0.28, y1 + (y0 - y1) * -0.28, 0.018, bulge), l = before(q1 + (q0 - q1) * 0.42, y1 + (y0 - y1) * 0.42, 0.018, bulge)
  kit.rod(F.rod, ...k, ...l, 0.011, { sides: 4 })
  kit.add(F.rod, new T.SphereGeometry(0.026, 8, 6), ...a)
}
function mirrors(kit, phone, { arm = F.mirror, y = 2.02 } = {}) {
  const sides = phone ? 5 : 8
  kit.both(() => {
    kit.add(arm, tube([[1.24, y, 9.12], [1.3, y + 0.03, 9.4], [1.4, y - 0.02, 9.52], [1.41, y - 0.16, 9.53]], 0.021, { sides, bend: 0.1 }))
    kit.box(F.mirror, 1.26, y, 9.12, 0.07, 0.1, 0.12, { soft: 0.02 })
    kit.box(F.mirror, 1.41, y - 0.42, 9.52, 0.17, 0.54, 0.1, { soft: 0.05 })
    kit.box(F.pane, 1.41, y - 0.42, 9.467, 0.135, 0.46, 0.006)
  })
}
const square = (kit) => {
  kit.box(F.bezel, 0, 0, -0.004, 0.155, 0.155, 0.03, { soft: 0.012 })
  kit.box(F.chrome, 0, 0, 0.006, 0.13, 0.13, 0.02)
  kit.box(F.lens, 0, 0, 0.013, 0.112, 0.112, 0.014)
}
const roundLamp = (kit, r, look, n) => {
  kit.add(F.chrome, new T.TorusGeometry(r, r * 0.16, 5, n), 0, 0, 0.012)
  kit.add(look, new T.SphereGeometry(r, n, 4, 0, 2 * PI, 0, PI / 2), 0, 0, 0, { rx: PI / 2, s: [1, 0.42, 1] })
}

const kinds = {
  // Straight: one pane from post to post, the sign above it, a beam below, two square lamps.
  straight(kit, glass, phone, framed) {
    const n = phone ? 8 : 14, wide = 1.1, qs = steps(-wide, wide, n)
    kit.add(F.black, patch(qs, 1.9, topY, 2))
    kit.add(F.black, patch(qs, 0.86, 0.9, 1))
    for (const e of [-1, 1]) {
      kit.add(F.black, patch([e * 1.045, e * wide], 0.9, 1.9, 2))
      kit.add(L.picture, patch(steps(e * wide, e * cornerEnd, phone ? 4 : 7), 0.62, topY, phone ? 4 : 7))
    }
    glass.add({ colour: 0x20262a }, patch(steps(-1.045, 1.045, n), 0.9, 1.9, 4, { h: -0.008 }))
    apron(kit, 0.62, phone)
    kit.add(L.picture, patch(qs, 0.62, 0.7, 1))
    // The beam under the glass.
    const s = surface(), form = [[0.665, 0], [0.67, 0.065], [0.69, 0.082], [0.85, 0.082], [0.872, 0.064], [0.876, 0]], cols = [-1.165, -1.15, ...steps(-1.1, 1.1, n), 1.15, 1.165]
    s.weave(cols.map((q) => form.map(([y, h], i) => {
      const a = form[max(0, i - 1)], b = form[min(form.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]), m = out(q, y), up = (a[1] - b[1]) / l, on = (b[0] - a[0]) / l
      return s.dot(before(q, y, abs(q) > 1.16 ? 0 : h), [m[0] * on, up, m[2] * on])
    })))
    kit.add(F.ledge, s.shape)
    if (framed) {
      for (const e of [-1, 1]) set(kit, e * 0.82, 0.53, 0, () => grid(kit, phone))
      decal(kit, F.number, cells.number, 0.1, 0.77, 0.52, 0.115, 0.086)
      decal(kit, F.print, cells.logo, 0, 0.33, 0.42, 0.36, 0.006)
    } else {
      for (const q of [0.79, 0.965]) for (const e of [-1, 1]) set(kit, e * q, 0.535, 0, () => square(kit))
      decal(kit, F.number, cells.number, 0, 0.5, 0.62, 0.135, 0.004)
    }
    decal(kit, F.sign, cells.sign, 0, 2.085, 1.9, 0.236, 0.003, undefined, 8)
    for (const e of [-1, 1]) set(kit, e * 0.74, 2.085, 0.004, () => roundTail(kit, phone))
    wiper(kit, -0.06, 0.92, -0.5, 1.5)
    mirrors(kit, phone)
    decal(kit, F.print, cells.lion, -0.08, 1.7, 0.31, 0.4, 0.004)
    decal(kit, F.route, cells.route, 0.8, 1.05, 0.32, 0.25, -0.03, undefined, 1)
    kit.move = 6
    decal(kit, F.plate, cells.plate, -0.14, 1.03, 0.98, 0.245, -0.022)
    kit.move = 0
    cab(kit, phone)
    return [...(framed ? [[0.82, 0.53, 2]] : [[0.79, 0.535, 2], [0.965, 0.535, 2]]), [0.74, 2.085, 3]]
  },
  // The bow: the pane ends lower, below it a black chin with the sign of the metro.
  bow(kit, glass, phone) {
    const n = phone ? 8 : 14, wide = 1.1, qs = steps(-wide, wide, n), low = 0.93
    kit.add(F.black, patch(qs, 1.9, topY, 2))
    for (const e of [-1, 1]) {
      kit.add(F.black, patch([e * 1.05, e * wide], low, 1.9, 2))
      kit.add(L.picture, patch(steps(e * wide, e * cornerEnd, phone ? 4 : 7), low, topY, phone ? 4 : 7))
      // Two rows of small white lamps on a slanting strip.
      for (let i = 0; i < 7; i++) for (const j of [-1, 1]) {
        const k = i / 6, q = e * (1.075 - 0.2 * k), y = 0.6 - 0.3 * k
        if (j < 0 && i % 2 === 0) set(kit, q, y, 0.004, () => kit.box(F.bezel, 0, 0, 0, 0.105, 0.115, 0.018, { rz: e * -0.59 }))
        set(kit, q + e * j * 0.022, y - j * 0.014, 0.014, () => kit.add(F.lens, new T.CircleGeometry(0.0155, 6)))
      }
    }
    glass.add({ colour: 0x20262a }, patch(steps(-1.05, 1.05, n), low, 1.9, 4, { h: -0.008 }))
    apron(kit, low, phone, { low: -0.34, high: -0.1 })
    decal(kit, F.sign, cells.sign, 0, 2.085, 1.9, 0.236, 0.003, undefined, 8)
    for (const e of [-1, 1]) set(kit, e * 0.66, 2.085, 0.004, () => kit.add(F.tail, new T.PlaneGeometry(0.14, 0.13)))
    decal(kit, F.silver, cells.logo, 0, 0.36, 0.36, 0.3, 0.012)
    decal(kit, F.print, cells.lion, 0.12, 1.66, 0.31, 0.4, 0.004)
    wiper(kit, -0.1, 0.96, -0.62, 1.42)
    mirrors(kit, phone)
    kit.move = 6
    decal(kit, F.plate, cells.plate, 0.05, 1.1, 0.8, 0.2, -0.022)
    kit.move = 0
    cab(kit, phone, 0.9)
    return [[0.98, 0.45, 2], [0.66, 2.085, 3]]
  },
  // The original: three black fields with round corners, pairs of round lamps, blue below.
  classic(kit, glass, phone) {
    const bulge = 0.055, n = phone ? 2 : 4, m = phone ? 4 : 8, L1 = 0.47, a = 0.66, b = 1.08, y0 = 1, y1 = 1.93, o = { bulge }
    for (const [q0, q1, k] of [[-L1, L1, m], [a, b, 3], [-b, -a, 3]]) {
      kit.add(F.black, patch(steps(q0, q1, k), y1, topY, 2, o))
      kit.add(F.black, patch(steps(q0, q1, k), 0.34, y0, 3, o))
      glass.add({ colour: 0x20262a }, patch(steps(q0, q1, k), y0, y1, 4, { h: -0.016, bulge }))
    }
    for (const e of [-1, 1]) {
      kit.add(F.black, patch([e * L1, e * a], 0.34, topY, 5, o))
      kit.add(L.picture, patch(steps(e * b, e * cornerEnd, phone ? 4 : 8), 0.34, topY, 7, o))
    }
    apron(kit, 0.34, phone, { cut: 0.6, low: -0.36, high: -0.06, bulge })
    const at = (u, v, h) => before(u, v, h, bulge), turn = (nu, nv, h) => [nu, nv, h]
    const seal = [[-0.022, 0.001, F.bezel], [-0.016, 0.012, F.bezel], [0.012, 0.012, F.bezel], [0.012, -0.018, F.bezel]], ridge = [[-0.02, 0.001, F.bezel], [-0.012, 0.022, F.bezel], [0.012, 0.022, F.bezel], [0.02, 0.001, F.bezel]]
    const field = (hole, list) => frames(kit, hole, at, turn, list, n)
    field([-L1, y0, L1, y1, 0.07], seal)
    field([-0.56, 0.36, 0.56, 2.0, 0.1], ridge)
    field([-0.56, 0.93, 0.56, 0.97, 0.012], ridge)
    for (const e of [-1, 1]) {
      const box = (q0, v0, q1, v1, r) => (e > 0 ? [q0, v0, q1, v1, r] : [-q1, v0, -q0, v1, r])
      field(box(a, y0, b, y1, 0.07), seal)
      field(box(0.605, 0.36, 1.17, 2.0, 0.14), ridge)
      field(box(0.655, 0.44, 1.115, 0.78, 0.12), ridge)
      field(box(0.66, 2.045, 1.08, 2.2, 0.06), ridge)
      for (const q of [0.79, 0.975]) set(kit, e * q, 0.61, 0.012, () => roundLamp(kit, 0.077, F.lens, phone ? 8 : 14), bulge)
      set(kit, e * 0.075, 2.12, 0.012, () => roundLamp(kit, 0.058, F.lens, phone ? 8 : 12), bulge)
      set(kit, e * 0.87, 2.12, 0.012, () => {
        kit.add(F.amber, new T.CircleGeometry(0.052, 12))
        kit.add(F.tail, new T.CircleGeometry(0.05, 12), 0, 0, 0.004, { shade: 0.9 })
      }, bulge)
      // A strip of steel holds the lower corner of the front.
      kit.add(L.cable, tube([[e * 1.22, 2.02, 9.1], [e * 1.26, 2.05, 9.4], [e * 1.39, 1.98, 9.56], [e * 1.4, 1.86, 9.57]], 0.018, { sides: 6, bend: 0.12 }))
      kit.box(F.mirror, e * 1.41, 1.66, 9.55, 0.12, 0.4, 0.08, { soft: 0.035 })
    }
    // The winged M.
    const w = new T.Shape([[-0.33, 0.045], [-0.13, 0.045], [-0.075, 0.115], [-0.045, 0.115], [0, 0.03], [0.045, 0.115], [0.075, 0.115], [0.13, 0.045], [0.33, 0.045], [0.21, -0.025], [0.17, -0.025], [0.15, -0.06], [0.08, -0.06], [0.055, 0.015], [0.05, 0.015], [0, -0.085], [-0.05, 0.015], [-0.055, 0.015], [-0.08, -0.06], [-0.15, -0.06], [-0.17, -0.025], [-0.21, -0.025]].map((q) => new T.Vector2(...q)))
    set(kit, 0, 0.64, 0.004, () => kit.add(F.badge, new T.ExtrudeGeometry(w, { depth: 0.012, bevelEnabled: false }), 0, 0, 0, { s: [1.2, 1.35, 1] }), bulge)
    // The beam that takes the pushes: five pieces, the number on the middle one.
    for (const [q, d] of [[0, 0.46], [0.51, 0.5], [-0.51, 0.5], [1.0, 0.42], [-1.0, 0.42]]) set(kit, q, 0.17, 0.05, () => kit.box(F.post, 0, 0, 0, d - 0.03, 0.235, 0.13, { soft: 0.022 }), bulge)
    set(kit, 0, 0.17, 0.05, () => {
      const c = cells.number, s = surface()
      kit.add(F.number, s.quad(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => s.dot([i * 0.23, j * 0.07, 0.069], [0, 0, 1], [i < 0 ? c.u0 : c.u1, j < 0 ? c.v0 : c.v1]))).shape)
    }, bulge)
    wiper(kit, 0.12, 1.98, -0.12, 1.5, bulge)
    cab(kit, phone, 0.95)
    return [[0.79, 0.61, 2], [0.975, 0.61, 2], [0.075, 2.12, 2], [0.87, 2.12, 3]]
  },
}
const roundTail = (kit, phone) => kit.add(F.tail, new T.CircleGeometry(0.066, phone ? 10 : 18), 0, 0, 0.003)
// Three rows of eight small lamps behind one glass.
const grid = (kit, phone) => {
  kit.box(F.bezel, 0, 0, -0.004, 0.36, 0.17, 0.03, { soft: 0.01 })
  for (let i = 0; i < 8; i++) for (const j of [-1, 0, 1]) kit.add(F.lens, new T.CircleGeometry(0.0145, phone ? 5 : 8), (i - 3.5) * 0.041, j * 0.047, 0.013)
}

// One front: { body, glass, glare }.
kinds.framed = (kit, glass, phone) => kinds.straight(kit, glass, phone, true)
export function front(type, phone) {
  const kit = pile(), glass = pile(), n = phone ? 2 : 4, bulge = type === 'classic' ? 0.055 : 0.1
  const lights = kinds[type](kit, glass, phone)
  // The driver sits on the left, and that is where the door is.
  kit.both((side) => flank(kit, phone, n, side > 0))
  kit.both(() => dome(kit, phone))
  coupler(kit, phone, true)
  for (const e of [-1, 1]) {
    const s = surface(), w = cabWindow
    s.quad(...[[w[0], w[1]], [w[2], w[1]], [w[2], w[3]], [w[0], w[3]]].map(([u, v]) => s.dot([e * 1.325, v, u], [e, 0, 0])))
    glass.add({ colour: 0x20262a }, s.shape)
  }
  return { body: kit.done(), glass: glass.done(), glare: glareOf(lights, bulge, phone) }
}
// Halos before the lamps, and the light on the wall of the tunnel ahead.
function glareOf(lights, bulge, phone) {
  const p = [], n = [], uv = [], look = [], idx = []
  for (const [q, y, code] of lights) for (const e of [-1, 1]) {
    const at = before(e * q, y, 0.03, bulge), base = p.length / 3, r = code === 3 ? 0.4 : 0.36
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      p.push(...at)
      n.push(...out(e * q, y, bulge))
      uv.push(i, j)
      look.push(r, r, code, 0)
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }
  // A round wall of light. u says how much light a side gets, v how far ahead it is.
  const ring = phone ? 12 : 20, rows = [0.4, 2, 4, 7, 11, 16, 23, 32]
  const start = p.length / 3
  for (const d of rows) for (let j = 0; j <= ring; j++) {
    const a = (2 * PI * j) / ring
    p.push(2.36 * sin(a), max(-1.11, 0.53 - 2.36 * cos(a)), end + d)
    n.push(0, 0, 1)
    uv.push(-cos(a), d)
    look.push(0, 0, 2, 1)
  }
  for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j < ring; j++) {
    const a = start + i * (ring + 1) + j
    idx.push(a, a + 1, a + ring + 2, a, a + ring + 2, a + ring + 1)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('look', new T.Float32BufferAttribute(look, 4))
  return g.setIndex(idx)
}
