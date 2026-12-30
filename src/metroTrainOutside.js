// The metro train from outside: ribbed sides with their windows and doors, the roof with its
// air scoops, bogies and boxes below, and the plain end between two cars. The fronts with
// a cab are in metroTrainFace.js. Painted by metroLiveries.js.
import * as T from 'three'
import { body, bodyAt, frames, lamps, longAt, moves, net, pane, pile, roofEdge, roofTop, sheetWithHole, size, steps, surface, tube } from './metroTrainShapes.js'

const { PI, cos, sin, sqrt, max, min, hypot } = Math
const { leaf, top, doors, bays, window: win, leafWindow, endWindow, end } = size

export const looks = {
  skin: { map: 2, rough: 0.36, wave: 1 }, picture: { map: 1, rough: 0.34, wave: 0.7 }, leaf: { map: 1, rough: 0.34, wave: 0.55 },
  frame: { slot: 'frame', rough: 0.35, metal: 0.25, wave: 0.4 }, rubber: { colour: 0x141414, rough: 0.7 }, jamb: { colour: 0x2a2420, rough: 0.7 },
  door: { slot: 'door', rough: 0.45, wave: 1 }, strip: { slot: 'strip', rough: 0.4, wave: 0.5 }, sill: { colour: 0x3a302a, rough: 0.6, metal: 0.3 }, hollow: { colour: 0x050505, rough: 1 },
  roof: { slot: 'roof', rough: 0.72, wave: 0.5 }, cap: { slot: 'cap', rough: 0.55, wave: 0.6 }, mouth: { colour: 0x1d1814, rough: 1 },
  under: { colour: 0x2b2622, rough: 0.85 }, frame2: { colour: 0x35302b, rough: 0.8 }, rust: { colour: 0x5a4636, rough: 0.9 }, wheel: { colour: 0x4a4541, rough: 0.6, metal: 0.4 }, tread: { colour: 0xa8a29a, rough: 0.25, metal: 0.9 },
  wood: { colour: 0x6a4f34, rough: 0.9 }, spring: { colour: 0x3c352f, rough: 0.7 }, coupler: { colour: 0x655c52, rough: 0.55, metal: 0.3 }, cable: { colour: 0x151515, rough: 0.75 },
  grip: { colour: 0x2a2320, rough: 0.7 }, red: { colour: 0xb3241c, rough: 0.5 }, blue: { colour: 0x1f63a8, rough: 0.5 },
  open: { colour: 0xff2412, rough: 0.3, self: 3, lamp: lamps.doors }, number: { map: 4, rough: 0.5 },
}
const L = looks
// On the side of the car: u along it, v up, h how far out of the sheet.
const side = (u, v, h = 0) => {
  const q = bodyAt(v)
  return [q.x + h, q.y, u]
}
const sideTurn = (nu, nv, up) => [up, nv, nu]
const skinAt = (u, v) => {
  const q = bodyAt(v)
  return { p: [q.x, q.y, u], n: [q.nx, q.ny, 0], uv: longAt(v, u) }
}
// A strip of the body between two lengths of its outline.
export const strip = (s0, s1, z0, z1, n, m = 1) => net(steps(s0, s1, n), steps(z0, z1, m), (s, z) => {
  const q = body(s)
  return { p: [q.x, q.y, z], n: [q.nx, q.ny, 0], uv: longAt(s, z) }
})
// Half-round mouldings pressed into the sheet: outline [height, out] …, thinner at the ends.
export function rib(y, z0, z1, form, { taper = 0.035 } = {}) {
  const s = surface(), ends = taper ? [[z0, 0], [z0 + taper, 1], [z1 - taper, 1], [z1, 0]] : [[z0, 1], [z1, 1]]
  const rows = ends.map(([z, k]) => form.map(([h, d], i) => {
    const a = form[max(0, i - 1)], b = form[min(form.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]), q = bodyAt(y + h)
    return s.dot([q.x + d * k + 0.0005, q.y, z], [(b[0] - a[0]) / l, (a[1] - b[1]) / l, 0], longAt(y + h, z))
  }))
  return s.weave(rows).shape
}
export const ribForm = [[-0.013, 0], [-0.008, 0.009], [0, 0.013], [0.008, 0.009], [0.013, 0]]
export const beltForm = [[-0.055, 0], [-0.05, 0.018], [-0.03, 0.024], [-0.022, 0.012], [-0.014, 0.026], [0.014, 0.026], [0.022, 0.012], [0.03, 0.024], [0.05, 0.018], [0.055, 0]]
export const ribsUp = [1.2, 1.43, 1.66], ribsLow = [0.18, 0.42, 0.66], beltY = 0.945

// The middle of the car, the same in every train: |z| < 7.59.
export function core(phone) {
  const kit = pile(), n = phone ? 2 : 4
  kit.both((mirror) => {
    const right = mirror > 0
    for (const c of bays) {
      const hole = [c + win[0], win[1], c + win[2], win[3], win[4]], a = c - 2.3 + leaf, b = c + 2.3 - leaf
      kit.add(L.skin, sheetWithHole([a, -0.05, b, roofEdge], hole, skinAt, { n }))
      // Rubber, a frame of aluminium, the bar under the flap, and the depth behind it.
      frames(kit, hole, (u, v, h) => side(u, v, h), sideTurn, [[-0.012, 0.004, L.rubber], [0, 0.004, L.rubber], [0, -0.012, L.frame], [0.038, -0.012, L.frame], [0.038, -0.045, L.rubber], [0.045, -0.045, L.rubber]], n)
      kit.box(L.frame, 1.333, 1.535, c, 0.03, 0.036, 1.53)
      kit.box(L.frame, 1.328, 1.66, c, 0.012, 0.22, 0.02)
      for (const y of ribsUp) for (const s of [-1, 1]) kit.add(L.skin, rib(y, s < 0 ? a + 0.05 : c + 0.89, s < 0 ? c - 0.89 : b - 0.05, ribForm))
      for (const y of ribsLow) kit.add(L.skin, rib(y, a + 0.05, b - 0.05, ribForm))
      kit.add(L.skin, rib(beltY, a, b, beltForm, { taper: 0 }))
    }
    for (const c of doors) {
      kit.add(L.skin, strip(top, roofEdge, c - leaf, c + leaf, 1))
      // The door slides into the wall: a dark pocket shows its edges.
      const x0 = 1.352, x1 = 1.24, s = surface(), jamb = [[c - leaf, -0.03, 1], [c - leaf, top - 0.1, 1], [c - leaf + 0.1, top, 1], [c + leaf - 0.1, top, 1], [c + leaf, top - 0.1, 1], [c + leaf, -0.03, 1]]
      for (let i = 0; i + 1 < jamb.length; i++) {
        const [u0, v0] = jamb[i], [u1, v1] = jamb[i + 1], l = hypot(u1 - u0, v1 - v0), m = [0, -(u1 - u0) / l * 1, (v1 - v0) / l]
        s.quad(...[[x0, v0, u0], [x0, v1, u1], [x1, v1, u1], [x1, v0, u0]].map((p) => s.dot(p, m)))
      }
      kit.add(L.jamb, s.shape)
      // The upper corners of the opening are cut.
      for (const e of [-1, 1]) {
        const t = surface(), q = [[top - 0.1, c + e * leaf], [top, c + e * leaf], [top, c + e * (leaf - 0.1)]].map(([v, u]) => t.dot([1.346, v, u], [1, 0, 0], longAt(v, u)))
        kit.add(L.skin, t.face(...q).shape)
      }
      kit.box(L.sill, 1.35, -0.06, c, 0.1, 0.05, 2 * leaf + 0.06)
      for (const e of [-1, 1]) kit.box(L.strip, 1.357, 0.47, c + e * (leaf + 0.016), 0.012, 0.96, 0.028)
      leaves(kit, c, right, n)
    }
    // The lower edge, the roof, and its seams.
    kit.add(L.skin, strip(-0.22, -0.05, -7.59, 7.59, 2, 6))
    kit.add(L.skin, strip(roofEdge, roofTop, -7.59, 7.59, phone ? 5 : 9, 10))
    for (let i = 0; i < 13; i++) kit.add(L.skin, scoop(-8.35 + i * 1.33))
    kit.add(L.open, new T.SphereGeometry(0.035, 8, 5), 1.34, 1.86, -0.95)
    kit.box(L.rubber, 1.34, 1.86, -0.95, 0.02, 0.1, 0.1)
    below(kit, phone)
  })
  if (!phone) for (let i = 0; i < 14; i++) kit.both(() => kit.add(L.skin, seam(-8.35 + 0.35 + i * 1.33 - 0.6)))
  between(kit, phone)
  // The number of the car, high beside the first door.
  for (const e of [-1, 1]) {
    const s = surface(), c = numberCell
    kit.add(L.number, s.quad(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => {
      const q = bodyAt(1.775 + j * 0.055)
      return s.dot([e * (q.x + 0.004), q.y, -5.86 - e * i * 0.245], [e, 0, 0], [i < 0 ? c.u0 : c.u1, j < 0 ? c.v0 : c.v1])
    })).shape)
  }
  return kit.done()
}
const numberCell = { u0: 0.001, u1: 0.196, v0: 0.001, v1: 0.041 }
// Two leaves with a rubber edge each. The picture of the livery lies over both.
export const doorPicture = { u0: 0.68, u1: 0.995, v0: 0.545, v1: 0.985, w: 1.44, y0: -0.03, y1: 1.92 }
function leaves(kit, c, right, n) {
  const x = 1.313, d = doorPicture
  for (const e of [-1, 1]) {
    kit.move = e < 0 ? (right ? moves.rightBack : moves.leftBack) : right ? moves.rightOn : moves.leftOn
    const [a, y0, b, y1, r] = leafWindow, hole = e > 0 ? [c + a, y0, c + b, y1, r] : [c - b, y0, c - a, y1, r]
    kit.add(L.leaf, sheetWithHole(e > 0 ? [c + 0.012, d.y0, c + 0.72, 1.91] : [c - 0.72, d.y0, c - 0.012, 1.91], hole, (u, v) => ({
      p: [x, v, u], n: [1, 0, 0], uv: [d.u0 + (d.u1 - d.u0) * (0.5 + (u - c) / d.w), d.v0 + ((d.v1 - d.v0) * (v - d.y0)) / (d.y1 - d.y0)],
    }), { n }))
    frames(kit, hole, (u, v, h) => [x + h, v, u], sideTurn, [[-0.022, 0.001, L.rubber], [-0.018, 0.008, L.rubber], [0.004, 0.008, L.rubber], [0.004, -0.014, L.rubber]], n)
    kit.box(L.rubber, x - 0.012, 0.93, c + e * 0.007, 0.034, 1.9, 0.014)
    kit.move = 0
  }
}
// An air scoop: a flat hood on the shoulder of the roof, its mouth looks forwards.
function scoop(z) {
  const s = surface(), long = 0.66, over = steps(roofEdge + 0.2, roofEdge + 0.66, 3)
  // Lower towards the edge of the roof than towards its middle.
  const high = (r) => 0.06 + 0.035 * Math.min(1, (r - over[0]) / 0.3)
  const at = (r, t) => {
    const q = body(r), h = 0.008 + high(r) * (1 - t) ** 0.8
    return { p: [q.x + q.nx * h, q.y + q.ny * h, z + t * long], n: [q.nx, q.ny, 0.12 + 0.25 * t], uv: longAt(r, z + t * long) }
  }
  s.weave([0, 0.35, 1].map((t) => over.map((r) => s.dot(at(r, t).p, at(r, t).n, at(r, t).uv))))
  for (const r of [over[0], over.at(-1)]) {
    const q = body(r), e = r === over[0] ? 1 : -1, m = [q.ny * e, -q.nx * e, 0], g = (t, h) => s.dot([q.x + q.nx * h, q.y + q.ny * h, z + t * long], m, longAt(r, z + t * long))
    s.quad(g(0, 0), g(0, 0.008 + high(r)), g(0.35, 0.008 + high(r) * 0.7085), g(0.35, 0))
    s.face(g(0.35, 0), g(0.35, 0.008 + high(r) * 0.7085), g(1, 0.008))
  }
  return s.shape
}
function mouth(z) {
  const s = surface()
  s.weave([0, 1].map((k) => steps(roofEdge + 0.215, roofEdge + 0.645, 3).map((r) => {
    const q = body(r), h = 0.004 + k * (0.05 + 0.032 * min(1, (r - roofEdge - 0.215) / 0.3))
    return s.dot([q.x + q.nx * h, q.y + q.ny * h, z + 0.012], [0, 0, -1])
  })))
  return s.shape
}
const seam = (z) => net(steps(roofEdge + 0.1, roofTop, 6), [z - 0.014, z + 0.014], (r, w) => {
  const q = body(r)
  return { p: [q.x + q.nx * 0.007, q.y + q.ny * 0.007, w], n: [q.nx, q.ny, 0], uv: longAt(r, w) }
})
// What hangs under the floor on one side.
function below(kit, phone) {
  for (let i = 0; i < 13; i++) kit.add(L.mouth, mouth(-8.35 + i * 1.33))
  kit.box(L.under, 1.02, -0.29, 0, 0.12, 0.16, 18.2)
  // Boxes of the drive, tanks, pipes: never two alike.
  for (const [z, d, h, w, look] of [[-4.1, 0.62, 0.42, 0.5, 'under'], [-3.3, 0.8, 0.5, 0.42, 'rust'], [-2.25, 1.05, 0.46, 0.5, 'frame2'], [-0.95, 1.3, 0.52, 0.46, 'under'], [0.45, 0.9, 0.4, 0.5, 'rust'], [1.55, 1.1, 0.5, 0.42, 'frame2'], [2.7, 0.8, 0.44, 0.5, 'under'], [3.85, 1.1, 0.36, 0.4, 'frame2']]) {
    kit.box(L[look], 1.24 - w / 2, -0.24 - h / 2, z, w, h, d)
    if (phone) continue
    kit.box(L.grip, 1.245, -0.24 - h / 2, z, 0.012, h * 0.82, d * 0.42)
    kit.box(L.under, 1.25, -0.3, z - d * 0.3, 0.02, 0.05, 0.05)
    kit.box(L.under, 1.25, -0.3, z + d * 0.3, 0.02, 0.05, 0.05)
  }
  kit.rod(L.cable, 1.12, -0.24, -5, 1.12, -0.24, 5, 0.022, { sides: 5 })
  kit.rod(L.rust, 0.5, -0.62, -1.6, 0.5, -0.62, 0.4, 0.19, { sides: 9 })
  for (const b of [-6.3, 6.3]) {
    // The beam of the bogie with its springs, axle boxes and wheels, and the shoe for the third rail.
    kit.box(L.frame2, 0.98, -0.58, b, 0.13, 0.2, 2.75, { soft: 0.03 })
    kit.box(L.under, 0.98, -0.44, b, 0.2, 0.14, 0.7)
    kit.box(L.under, 0.5, -0.55, b, 1, 0.22, 0.42)
    for (const s of [-0.22, 0.22]) for (let i = 0; i < (phone ? 1 : 4); i++) kit.add(L.spring, new T.CylinderGeometry(0.088, 0.088, phone ? 0.2 : 0.032, 8), 1.1, -0.36 - (phone ? 0.08 : i * 0.052), b + s)
    for (const a of [-1.05, 1.05]) {
      kit.move = moves.wheel
      kit.add(L.wheel, new T.CylinderGeometry(0.39, 0.4, 0.1, phone ? 12 : 20), 0.76, -0.73, b + a, { rz: PI / 2 })
      if (!phone) {
        kit.add(L.tread, new T.CylinderGeometry(0.392, 0.392, 0.02, 20, 1, true), 0.818, -0.73, b + a, { rz: PI / 2 })
        kit.add(L.under, new T.CylinderGeometry(0.29, 0.31, 0.02, 14), 0.822, -0.73, b + a, { rz: PI / 2 })
        for (let i = 0; i < 4; i++) kit.box(L.wheel, 0.834, -0.73 + 0.17 * cos((i * PI) / 2), b + a + 0.17 * sin((i * PI) / 2), 0.012, 0.07, 0.07)
      }
      kit.move = 0
      kit.box(L.rust, 0.98, -0.73, b + a, 0.24, 0.24, 0.3, { soft: 0.04 })
      kit.rod(L.under, 1.09, -0.73, b + a, 1.13, -0.73, b + a, 0.085, { sides: 8 })
    }
    kit.box(L.wood, 1.2, -0.77, b, 0.05, 0.13, 1.7)
    kit.box(L.under, 1.26, -0.83, b, 0.12, 0.035, 0.3)
    for (const s of [-0.6, 0.6]) kit.rod(L.under, 1.0, -0.7, b + s, 1.2, -0.77, b + s, 0.025, { sides: 5 })
  }
}
function between(kit, phone) {
  kit.box(L.under, 0, -0.27, 0, 2.5, 0.06, 18.4)
  for (const z of [-6.3, 6.3]) for (const a of [-1.05, 1.05]) kit.rod(L.under, -0.76, -0.73, z + a, 0.76, -0.73, z + a, 0.07, { sides: 6 })
  if (!phone) for (const z of [-4.9, -1.6, 1.0, 4.9]) kit.box(L.frame2, 0, -0.42, z, 2.2, 0.24, 0.12)
}

// ------------------------------------------------------------------ the end between two cars
// Built at +z. In plan the side turns into the end round a corner of 25 cm.
const corner = 0.25, flat = 1.355 - corner
const cornerAt = (k) => [flat + corner * cos((k * PI) / 2), end - corner + corner * sin((k * PI) / 2), cos((k * PI) / 2), sin((k * PI) / 2)]
export function plainEnd(phone) {
  const kit = pile(), n = phone ? 2 : 4, z0 = 7.59, z1 = end - corner
  kit.both(() => {
    const [a, y0, b, y1, r] = endWindow, hole = [a, y0, b, y1, r]
    kit.add(L.skin, sheetWithHole([z0, -0.05, z1, roofEdge], hole, skinAt, { n }))
    const seal = [[-0.03, 0.002, L.rubber], [-0.024, 0.01, L.rubber], [0.006, 0.01, L.rubber], [0.006, -0.03, L.rubber]]
    frames(kit, hole, (u, v, h) => side(u, v, h), sideTurn, seal, n)
    kit.add(L.skin, strip(-0.22, -0.05, z0, z1, 2))
    // Round the corner and to the middle.
    kit.add(L.skin, net(steps(0, 1, phone ? 4 : 7), [-0.22, -0.14, 0.1, 1, 1.6, roofEdge], (k, v) => {
      const q = bodyAt(v), [x, z, nx, nz] = cornerAt(k)
      return { p: [x + q.x - 1.355, q.y, z], n: [nx, 0, nz], uv: longAt(v, z1 + k * 0.39) }
    }))
    const back = [0.42, 1, 1.03, 1.85, 0.16], face = (u, v) => ({ p: [u, v, end], n: [0, 0, 1], uv: longAt(v, u + 0.4) }), up = (u, v, h) => [u, v, end + h], look = (nu, nv, h) => [nu, nv, h]
    kit.add(L.skin, sheetWithHole([0.33, -0.22, flat, roofEdge], back, face, { n }))
    frames(kit, back, up, look, seal, n)
    // The door in the middle, a little deeper, with half of its window.
    kit.box(L.rubber, 0.315, 0.9, end - 0.002, 0.03, 1.94, 0.02)
    kit.box(L.rubber, 0.165, 1.88, end - 0.002, 0.33, 0.03, 0.02)
    kit.add(L.skin, net([-0.22, -0.05], [0, 0.33], (v, u) => ({ p: [u, v, end], n: [0, 0, 1], uv: longAt(v, u) })))
    kit.add(L.skin, net([1.88, roofEdge], [0, 0.33], (v, u) => ({ p: [u, v, end], n: [0, 0, 1], uv: longAt(v, u) })))
    // Mouldings go all the way round.
    for (const [y, form, x0] of [[beltY, beltForm, 0.33], ...ribsLow.map((y) => [y, ribForm, 0.36])]) kit.add(L.skin, roundRib(y, form, x0, form === ribForm))
    kit.add(L.skin, rib(beltY, z0, z1, beltForm, { taper: 0 }))
    for (const y of ribsLow) kit.add(L.skin, rib(y, z0 + 0.05, z1 - 0.07, ribForm))
    for (const y of ribsUp) kit.add(L.skin, rib(y, z0 + 0.05, a - 0.09, ribForm))
    // The roof bows down to the end.
    kit.add(L.skin, strip(roofEdge, roofTop, z0, 9, phone ? 5 : 9))
    kit.add(L.cap, dome(0.28, 1, phone), 0, 0, 0)
    kit.add(L.skin, dome(0, 0.28, phone))
    // Folding steps for whoever has to climb between the cars.
    for (const [x, y] of [[0.62, 0.62], [0.62, 0.02]]) {
      for (const q of [[[x, y + 0.12, end + 0.02], [x, y - 0.1, end + 0.02]], [[x, y + 0.1, end + 0.02], [x + 0.13, y + 0.02, end + 0.13]], [[x, y - 0.1, end + 0.02], [x + 0.13, y + 0.02, end + 0.13]], [[x - 0.02, y + 0.1, end + 0.02], [x + 0.16, y + 0.1, end + 0.12]]]) kit.rod(L.grip, ...q[0], ...q[1], 0.013, { sides: 5 })
    }
    kit.add(L.cable, tube([[0.28, -0.3, end - 0.1], [0.3, -0.42, end + 0.1], [0.31, -0.62, end + 0.2]], 0.022, { sides: 5, bend: 0.1 }))
    kit.add(L.cable, tube([[0.85, -0.3, end - 0.1], [0.84, -0.4, end + 0.1], [0.8, -0.5, end + 0.2]], 0.016, { sides: 5, bend: 0.1 }))
  })
  const through = [-0.17, 1.02, 0.17, 1.72, 0.1]
  kit.add(L.door, sheetWithHole([-0.33, -0.05, 0.33, 1.88], through, (u, v) => ({ p: [u, v, end - 0.012], n: [0, 0, 1] }), { n }))
  frames(kit, through, (u, v, h) => [u, v, end - 0.012 + h], (nu, nv, h) => [nu, nv, h], [[-0.03, 0.002, L.rubber], [-0.024, 0.01, L.rubber], [0.006, 0.01, L.rubber], [0.006, -0.03, L.rubber]], n)
  coupler(kit, phone)
  return kit.done()
}
function roundRib(y, form, x0, taper) {
  const s = surface(), q = bodyAt(y), path = [...steps(0, 1, 5).map((k) => cornerAt(k)), [(x0 + flat) / 2, end, 0, 1], [x0, end, 0, 1]].map(([x, z, nx, nz]) => [x + (q.x - 1.355) * nx, z, nx, nz])
  const rows = path.map(([x, z, nx, nz], j) => form.map(([h, d], i) => {
    const a = form[max(0, i - 1)], b = form[min(form.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]), out = (b[0] - a[0]) / l, k = taper && (j === 0 || j === path.length - 1) ? 0 : 1
    return s.dot([x + nx * d * k, y + h, z + nz * d * k], [nx * out, (a[1] - b[1]) / l, nz * out], longAt(y + h, z + j * 0.1))
  }))
  return s.weave(rows).shape
}
// From the outline of the roof at z 9 down to the upper edge of the end. Part 0 is the
// shoulder, 1 the middle.
function dome(from, to, phone) {
  const low = body(roofEdge).y
  const point = (t, d) => {
    const s = roofEdge + (roofTop - roofEdge) * t, q = body(s), k = min(1, max(0, d)), z = 9 + 0.4 * sin((k * PI) / 2), in_ = max(0, z - (end - corner)), wide = (flat + sqrt(max(0, corner * corner - in_ * in_))) / 1.355
    return { p: [q.x * wide, low + (q.y - low) * cos((k * PI) / 2) ** 0.8, z], uv: longAt(s, z), s }
  }
  const s = surface(), ts = steps(from, to, phone ? 3 : from ? 7 : 4), ds = steps(0, 1, phone ? 3 : 6)
  const rows = ts.map((t) => ds.map((d) => {
    const e = 0.01, a = point(min(1, t + e), d).p, b = point(max(0, t - e), d).p, c = point(t, min(0.97, d + e)).p, f = point(t, min(0.97, d + e) - 2 * e).p
    const u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], w = [c[0] - f[0], c[1] - f[1], c[2] - f[2]]
    let m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
    const l = hypot(...m) || 1, turn = m[1] + m[2] * 0.5 + m[0] * 0.3 < 0 ? -1 : 1
    m = m.map((q) => (q * turn) / l)
    const q = point(t, d)
    return s.dot(q.p, m, q.uv)
  }))
  return s.weave(rows).shape
}
export function coupler(kit, phone, front = false) {
  const y = -0.36, z = end + (front ? 0.17 : 0.19), n = phone ? 8 : 16
  kit.rod(L.under, 0, y, end - 0.9, 0, y, z - 0.12, 0.09, { sides: 8 })
  kit.box(L.under, 0, y - 0.05, end - 0.7, 0.55, 0.12, 0.3)
  if (!front) return kit.add(L.coupler, new T.CylinderGeometry(0.2, 0.17, 0.12, n), 0, y, z - 0.055, { rx: PI / 2 })
  // The round plate with its cone and its funnel.
  kit.box(L.coupler, 0, y, z - 0.03, 0.46, 0.33, 0.07, { soft: 0.03 })
  kit.add(L.coupler, new T.CylinderGeometry(0.2, 0.21, 0.09, n), 0, y, z, { rx: PI / 2 })
  kit.add(L.coupler, new T.CylinderGeometry(0.03, 0.075, 0.11, 10), -0.09, y, z + 0.09, { rx: PI / 2 })
  kit.add(L.hollow, new T.CylinderGeometry(0.066, 0.066, 0.01, 12), 0.09, y, z + 0.048, { rx: PI / 2 })
  kit.add(L.coupler, new T.TorusGeometry(0.075, 0.014, 5, 12), 0.09, y, z + 0.045)
  kit.box(L.coupler, 0, y + 0.19, z - 0.02, 0.16, 0.07, 0.09)
  if (phone) return kit
  for (const e of [-1, 1]) {
    kit.box(L.coupler, e * 0.3, y - 0.1, z - 0.04, 0.05, 0.36, 0.06)
    kit.box(L.coupler, e * 0.33, y - 0.27, z - 0.04, 0.15, 0.03, 0.09)
    kit.rod(L.under, e * 0.42, -0.2, end - 0.2, e * 0.42, -0.62, end - 0.1, 0.028, { sides: 7 })
    kit.rod(L.coupler, e * 0.42, -0.42, end - 0.13, e * 0.42, -0.55, end - 0.11, 0.05, { sides: 8 })
  }
  kit.add(L.cable, tube([[0.24, -0.16, end - 0.2], [0.3, -0.3, end + 0.12], [0.33, -0.6, end + 0.06], [0.18, -0.7, end - 0.1]], 0.014, { sides: 5, bend: 0.16 }))
  kit.add(L.cable, tube([[-0.24, -0.16, end - 0.2], [-0.33, -0.34, end + 0.1], [-0.22, -0.66, end + 0.08], [-0.05, -0.62, end - 0.1]], 0.012, { sides: 5, bend: 0.16 }))
  kit.add(L.cable, tube([[0.12, -0.14, end - 0.3], [0.17, -0.22, end + 0.14], [0.2, -0.36, end + 0.16]], 0.01, { sides: 5, bend: 0.1 }))
  // Two cocks of the air pipes.
  kit.rod(L.red, -0.36, -0.12, end - 0.03, -0.24, -0.05, end + 0.05, 0.011, { sides: 5 })
  kit.rod(L.blue, 0.36, -0.12, end - 0.03, 0.27, -0.05, end + 0.05, 0.011, { sides: 5 })
  return kit
}

// ------------------------------------------------------------------ glass
// Every pane of one end or of the middle. words: the stickers that lie on it.
export function coreGlass(phone, stickers) {
  const kit = pile(), n = phone ? 2 : 4, look = { colour: 0x20262a, rough: 0.05 }, print = { map: 1 }
  const plate = (cell, u, v, w, h, x, right) => {
    // To be read from inside: the letters run the way you see them there.
    const s = surface(), e = right ? 1 : -1
    s.quad(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => s.dot([x * e, v + (j * h) / 2, u + e * i * (w / 2)], [-e, 0, 0], [i < 0 ? cell.u0 : cell.u1, j < 0 ? cell.v0 : cell.v1])))
    kit.add(print, s.shape)
  }
  for (const e of [-1, 1]) {
    const flatPane = (h, x) => kit.add(look, panePlain(h, x * e, e, n))
    for (const c of bays) flatPane([c - 0.765, 1.035, c + 0.765, 1.765, 0.085], 1.312)
    for (const c of doors) for (const d of [-1, 1]) {
      kit.move = d < 0 ? (e > 0 ? moves.rightBack : moves.leftBack) : e > 0 ? moves.rightOn : moves.leftOn
      const [a, y0, b, y1, r] = leafWindow
      flatPane(d > 0 ? [c + a, y0, c + b, y1, r] : [c - b, y0, c - a, y1, r], 1.302)
      plate(stickers.lean, c + d * 0.35, 1.27, 0.3, 0.052, 1.296, e > 0)
      kit.move = 0
    }
    // Who the seats at the first and the last window are for.
    plate(stickers.seats, e * 4.6 - 0.28, 1.4, 0.5, 0.13, 1.303, e > 0)
    plate(stickers.kindly, e * 0.12, 1.3, 0.62, 0.3, 1.303, e > 0)
  }
  return kit.done()
}
const panePlain = (hole, x, e, n) => pane(hole, (u, v) => ({ p: [x, v, u], n: [e, 0, 0] }), { n })
export function endGlass(phone) {
  const kit = pile(), n = phone ? 2 : 4, film = { slot: 'film', rough: 0.1, self: 0.62 }, clear = { colour: 0x20262a }
  const [a, y0, b, y1, r] = endWindow
  for (const e of [-1, 1]) {
    kit.add(clear, panePlain([a, y0, b, y1, r], 1.325 * e, e, n))
    kit.add(film, endPane([0.42, 1, 1.03, 1.85, 0.16], n), 0, 0, 0, { s: [e, 1, 1] })
  }
  kit.add(film, endPane([-0.17, 1.02, 0.17, 1.72, 0.1], n))
  return kit.done()
}
const endPane = (hole, n) => pane(hole, (u, v) => ({ p: [u, v, end - 0.03], n: [0, 0, 1] }), { n })
