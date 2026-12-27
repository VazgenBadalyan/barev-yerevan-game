// The covered market of Komitas Avenue and the four glass towers of the institute
// beside it.
//
// Seen in photos of Armineaghayan on Wikimedia Commons (February 2019): Komitas Market,
// Buildings on Komitas avenue (1) and (2). In the first one a metre is 26.7 pixels: the
// front is 34.4 m wide as on the map, the porches are 7.9 m high, the hall is 24 m wide,
// 12.25 m high at the eaves and 14.9 m in the middle. The towers are not on the map,
// only the low hall of 170 by 39 m below them. Seen from Komitas Avenue they stand one
// beside the other at even steps over the whole hall; 13 storeys are counted. How far
// back they stand on the roof is a guess. The market stands on a terrace of dark basalt with a
// wide flight of steps, and the ground of the game leaves the right height for both.
import { noise } from '../kit.js'

const market = 57872903

export const takes = [[market, 0]]
export const places = [
  { name: 'market, porches', wall: [market, 0], part: porches },
  { name: 'market, hall', wall: [market, 0], part: hall },
  { name: 'market, terrace and steps', wall: [market, 0], part: terrace },
  { name: 'market, stand', spot: [-5651.5, 588.5], look: 4, part: stand },
  { name: 'institute, tower 1', spot: [-5892.5, 470.1], look: 3, part: tower, seed: 1 },
  { name: 'institute, tower 2', spot: [-5843.5, 472.9], look: 3, part: tower, seed: 2 },
  { name: 'institute, tower 3', spot: [-5794.5, 475.7], look: 3, part: tower, seed: 3 },
  { name: 'institute, tower 4', spot: [-5745.5, 478.4], look: 3, part: tower, seed: 4 },
]
export function build(at, place, kit) {
  place.part(at, kit, place)
}

// ---- The market ----
const tuff = 0xac8a7a // rose and brown blocks mixed
const dark = 0x8d6a5a // cornices, weathered
const paint = 0xd8d9d4
const mid = 17.34
const low = 7.94
const eave = 12.25
const top = 14.9
// x of the hall, both sides
const from = 5.4
const to = 2 * mid - from
const side = [-1, 1]

// Basalt terrace in front of the porches. The steps end below the ground, which is
// higher on the right, so none of them ends in the air.
function terrace(w, kit) {
  const L = w.length,
    out = 2.6,
    deep = 2.3,
    [a, b] = [6.4, 28.3],
    count = 9,
    rise = 0.17,
    tread = 0.31
  w.solid({ x: L / 2, z: out / 2, w: L + 0.8, d: out, h: 1.6, name: 'terrace' })
  w.solid({ x: (a + b) / 2, z: out + (count * tread) / 2, w: b - a, d: count * tread, h: 0.8, name: 'steps' })
  w.box({ x: L / 2, y: -deep, z: 0, w: L + 0.8, h: deep - 0.18, d: out, tone: 0x67615a, kind: 'rough', course: 0.42, faces: 'flr' })
  w.box({ x: L / 2, y: -0.18, z: 0, w: L + 0.9, h: 0.18, d: out + 0.06, tone: 0x857e74, kind: 'plaster', faces: 'flrt' })
  for (let i = 1; i <= count; i++) w.box({ x: (a + b) / 2, y: -deep, z: out + (i - 1) * tread, w: b - a, h: deep - i * rise, d: tread, tone: noise(i * 3.7) > 0.5 ? 0x7c766d : 0x847d73, kind: 'plaster', faces: 'flrt' })
}
function shaft(w, kit, x, z, high, r = 0.42) {
  const { MIDDLE } = kit.levels
  w.post({ x, z, r, h: high, tone: tuff, sides: 8, kind: 'ashlar' })
  w.box({ x, z: z - r - 0.05, y: 0, w: 2 * r + 0.1, h: 0.3, d: 2 * r + 0.1, tone: dark, level: MIDDLE })
}
// The band of small leaves above a column or a pair of them.
function capital(w, x, z, y, wide) {
  w.box({ x, y, z: z - 0.5, w: wide, h: 0.52, d: 1, tone: dark, faces: 'lrb' })
  const [l, r, f] = [x - wide / 2, x + wide / 2, z + 0.5]
  const n = Math.max(1, Math.round(wide / 1.1))
  if (!w.kit.pen.dry) w.quad([[l, y, f], [r, y, f], [r, y + 0.52, f], [l, y + 0.52, f]], tuff, { kind: 'carved', uv: [[0, 3], [n, 3], [n, 3.999], [0, 3.999]] })
}
function shelf(w, kit, l, r, y, z, out) {
  const { NEAR } = kit.levels,
    x = (l + r) / 2,
    wide = r - l
  w.box({ x, y: y - 0.95, z, w: wide + 0.1, h: 0.2, d: 0.1, tone: dark, faces: 'flrb' })
  w.box({ x, y: y - 0.5, z, w: wide + out, h: 0.22, d: out * 0.6, tone: dark, faces: 'flrb' })
  w.box({ x, y: y - 0.28, z, w: wide + 2 * out, h: 0.28, d: out, tone: dark, faces: 'flrtb' })
  const n = Math.round(wide / 0.36)
  for (let i = 0; i < n; i++) w.box({ x: l + ((i + 0.5) * wide) / n, y: y - 0.72, z, w: 0.19, h: 0.2, d: 0.24, tone: tuff, faces: 'flrb', level: NEAR })
}
function porches(w, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    L = w.length,
    out = 1.7
  w.stone({ tone: tuff, from: 0, to: from, top: low, course: 0.5 })
  w.stone({ tone: tuff, from: to, to: L, top: low, course: 0.5 })
  for (const s of side) {
    const X = (u) => mid + s * (mid - u), // measured from the outer end
      span = (a, b) => [Math.min(X(a), X(b)), Math.max(X(a), X(b))],
      block = (a, b, y, h, d, z = 0, more = {}) => {
        const [l, r] = span(a, b)
        w.box({ x: (l + r) / 2, y, z, w: r - l, h, d, tone: tuff, kind: 'ashlar', course: 0.5, ...more })
      }
    // The outer block: a plain wall, then an open porch with three columns.
    block(0, 4.2, 0, 7, out, 0, { faces: 'flr' })
    block(4.2, 10.3, 5.98, 1.02, out, 0, { faces: 'flrb' })
    for (const u of [5.05, 8.05, 9.35]) shaft(w, kit, X(u), out - 0.55, 5.5)
    capital(w, X(4.85), out - 0.5, 5.46, 1.7)
    capital(w, X(8.7), out - 0.5, 5.46, 2.4)
    const [l, r] = span(0, 10.3)
    shelf(w, kit, l, r, low, out, 0.55)
    w.box({ x: (l + r) / 2, y: low - 0.95, z: 0, w: r - l, h: 0.95, d: out, tone: dark, faces: 'lrt' })
    // The inner part stands back and is a little lower.
    block(10.3, 14.55, 5.55, 0.95, 0.75, 0, { faces: 'flrb' })
    for (const u of [12.75, 13.85]) shaft(w, kit, X(u), 0.42, 5.1, 0.38)
    capital(w, X(13.3), 0.4, 5.05, 2.1)
    const [a, b] = span(10.3, 14.5)
    shelf(w, kit, a, b, 7.42, 0.75, 0.5)
    w.box({ x: (a + b) / 2, y: 6.5, z: 0, w: b - a, h: 0.92, d: 0.75, tone: dark, faces: 'lrt' })
    // Frames that carried lights once.
    for (const u of [1.4, 3.6, 6.2, 8.4]) {
      for (const v of [-0.55, 0.55]) w.box({ x: X(u) + v, y: low, z: 0.9, w: 0.05, h: 1, d: 0.05, tone: 0x5a4440, faces: 'flr', level: NEAR })
      w.box({ x: X(u), y: low + 0.95, z: 0.9, w: 1.15, h: 0.05, d: 0.05, tone: 0x5a4440, faces: 'ftb', level: NEAR })
    }
    w.solid({ x: X(2.1), z: out / 2, w: 4.2, d: out, h: 7, name: 'market' })
    w.solid({ x: X(9.05), z: out - 0.55, w: 2.2, d: 0.9, h: 5, name: 'market column' })
  }
  // An old streak of whitewash on the left wall, a cable below it.
  for (const [x, y, a, b] of [[1.9, 5.75, 1.9, 0.7], [2.3, 5.2, 1.1, 0.6], [1.5, 6.4, 1.5, 0.4]]) w.sheet(x, y, out + 0.012, a, b, 0xcbbfb2, NEAR)
  w.box({ x: 2.3, y: 3.75, z: out, w: 3.6, h: 0.04, d: 0.04, tone: 0x3a3532, faces: 'ftb', level: NEAR })
  w.box({ x: mid + 5.2, y: 4.55, z: 0.95, w: 2, h: 0.75, d: 0.05, tone: 0x5aa7a0, level: MIDDLE })
}
function hall(w, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    r = 2.68,
    spring = 7.4,
    back = -62.6
  w.stone({ tone: tuff, from, to, top: eave, course: 0.5 })
  w.hole({ x: mid, y: 0.02, w: 2 * r, h: spring + r - 0.02, depth: 0.55, arch: r })
  // Behind the porches and beside the gate.
  for (const s of side) {
    const near = s < 0
    w.window({ x: mid + s * (mid - 11.35), y: 0.35, w: 1.85, h: 4.4, arch: true, panes: 'three', frame: paint, sill: null, goods: 'papered', seed: s, grille: near })
    if (near) w.window({ x: 6.75, y: 0.35, w: 1.7, h: 4.2, arch: true, panes: 'three', frame: paint, sill: null, goods: 'papered', seed: 3 })
    else {
      w.sheet(mid + 10.6, 0.1, 0.03, 2, 2.4, 0x86b9b6, MIDDLE)
      w.sheet(mid + 10.6, 2.5, 0.03, 1.5, 1.7, 0xc9c6bd, MIDDLE)
    }
  }
  if (kit.pen.dry) return
  // White boards and windows close the arch, the word MARKET stands on them.
  const z = -0.5
  w.sheet(mid, 0, z, 2 * r, spring, paint, 0, 'plaster')
  const n = 12,
    p = (i, k = 0) => [mid - Math.cos((i * Math.PI) / n) * (r + k), spring + Math.sin((i * Math.PI) / n) * (r + k)]
  for (let i = 0; i < n; i += 2) w.quad([[mid, spring, z], [...p(i + 2), z], [...p(i + 1), z], [...p(i), z]], 0x4a6170, { kind: 'metal' })
  for (const y of [0.45, 1.4]) w.box({ x: mid, y: spring + y, z, w: 2 * Math.sqrt(r * r - y * y), h: 0.09, d: 0.05, tone: paint, faces: 'f', level: MIDDLE })
  for (let i = -2; i <= 2; i++) w.box({ x: mid + i * 0.76, y: spring, z, w: 0.09, h: Math.sqrt(r * r - (i * 0.76) ** 2), d: 0.05, tone: paint, faces: 'f', level: MIDDLE })
  w.glass(mid, 4.35, z + 0.03, 5.1, 1.75, { goods: 'lobby', depth: 4 })
  for (let i = 0; i <= 8; i++) w.sheet(mid - 2.55 + (i * 5.1) / 8, 4.35, z + 0.05, i % 2 ? 0.06 : 0.12, 1.75, paint, MIDDLE)
  w.sheet(mid, 5.5, z + 0.05, 5.1, 0.08, paint, MIDDLE)
  for (const s of side) {
    w.box({ x: mid + s * 2.35, y: 4.05, z, w: 0.7, h: 0.5, d: 0.5, tone: 0xc9c7bf, level: MIDDLE })
    // Bars on both sides of the door.
    w.sheet(mid + s * 1.95, 0.25, z + 0.02, 1.15, 2.3, 0x3f4545, 0)
    for (let i = 0; i < 6; i++) w.sheet(mid + s * 1.95 + (i - 2.5) * 0.21, 0.25, z + 0.05, 0.035, 2.3, paint, NEAR)
    for (const y of [0.25, 1, 1.75, 2.5]) w.sheet(mid + s * 1.95, y, z + 0.05, 1.15, 0.05, paint, MIDDLE)
    w.box({ x: mid + s * 1.1, y: 0, z, w: 0.3, h: 2.9, d: 0.18, tone: 0xe3e3de })
  }
  w.box({ x: mid, y: 2.62, z, w: 2.5, h: 0.32, d: 0.2, tone: 0xe3e3de })
  w.glass(mid, 0.02, z + 0.04, 1.9, 2.6, { goods: 'grocery', depth: 7 })
  w.sign({ x: mid, y: 6.38, z: z + 0.02, w: 4.7, h: 0.86, text: 'ՇՈՒԿԱ', style: 'letters', font: 'serif', fg: '#2f9a78' })
  // The carved arch: a smooth ring, a row of leaves and flowers, a thin edge.
  w.ring({ x: mid, y: spring, r, t: 0.3, out: 0.07, tone: dark })
  w.ring({ x: mid, y: spring, r: r + 1.2, t: 0.18, out: 0.2, tone: dark })
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [p(i, 0.3), p(i + 1, 0.3), p(i + 1, 1.22), p(i, 1.22)]
    w.quad([[...a, 0.11], [...b, 0.11], [...c, 0.15], [...d, 0.15]], 0x9c7563, { kind: 'carved', uv: [[i, 2], [i + 1, 2], [i + 1, 2.999], [i, 2.999]] })
  }
  // Gable, its sloping cornice and the short level pieces at both ends.
  w.quad([[from, eave, 0], [mid, eave, 0], [mid, top, 0], [from, eave, 0]], tuff, { kind: 'ashlar', course: 0.5 })
  w.quad([[mid, eave, 0], [to, eave, 0], [to, eave, 0], [mid, top, 0]], tuff, { kind: 'ashlar', course: 0.5 })
  for (const s of side) {
    const x = (u) => mid + s * u,
      E = mid - from + 0.35
    const strip = (lo, hi, out, tone, level) => {
      const q = [[x(E), eave + lo, out], [x(0), top + lo, out], [x(0), top + hi, out], [x(E), eave + hi, out]]
      const under = [[x(E), eave + lo, 0], [x(0), top + lo, 0], [x(0), top + lo, out], [x(E), eave + lo, out]]
      w.quad(s < 0 ? q : [q[1], q[0], q[3], q[2]], tone, { level })
      w.quad(s < 0 ? under : [under[1], under[0], under[3], under[2]], tone, { level: MIDDLE, shade: 0.7 })
    }
    strip(-0.42, -0.12, 0.2, dark, MIDDLE)
    strip(-0.12, 0.12, 0.45, dark, 0)
    w.box({ x: x(E - 2.9), y: eave - 0.62, z: 0, w: 5.8, h: 0.34, d: 0.32, tone: dark, faces: 'flrtb' })
    w.box({ x: x(E - 2.9), y: eave - 0.8, z: 0, w: 5.6, h: 0.18, d: 0.16, tone: dark, faces: 'flrb', level: MIDDLE })
    // The roof and the long side above the flat wings.
    const slope = [[x(E), eave + 0.12, 0.45], [mid, top + 0.12, 0.45], [mid, top + 0.12, back], [x(E), eave + 0.12, back]]
    w.quad(s < 0 ? slope : [slope[1], slope[0], slope[3], slope[2]], 0x8f8a83, { kind: 'metal' })
    const u = x(mid - from),
      long = [[u, low - 0.1, back], [u, low - 0.1, 0], [u, eave + 0.1, 0], [u, eave + 0.1, back]]
    w.quad(s < 0 ? long : [long[1], long[0], long[3], long[2]], tuff, { kind: 'ashlar', course: 0.5 })
    for (let i = 0; i < 9; i++) {
      const v = -5 - i * 6.6,
        g = u + s * 0.03,
        pane = [[g, 9.2, v - 1.7], [g, 9.2, v + 1.7], [g, 11.3, v + 1.7], [g, 11.3, v - 1.7]]
      w.quad(s < 0 ? pane : [pane[1], pane[0], pane[3], pane[2]], 0x53656d, { kind: 'metal' })
    }
    // The fence of thin bars on the gable, once with lights in the shape of fruit.
    for (let i = 0; i <= 7; i++) {
      const d = (E - 1) * (i / 7),
        y = top + 0.12 - ((top - eave) * d) / E
      w.box({ x: x(d), y, z: 0.1, w: 0.05, h: 1.15, d: 0.05, tone: 0x3d4657, faces: 'flr', level: MIDDLE })
      if (i === 7) continue
      const e = (E - 1) * ((i + 1) / 7),
        v = top + 0.12 - ((top - eave) * e) / E
      for (const h of [0.15, 0.42, 0.7, 0.98, 1.12]) {
        const q = [[x(d), y + h, 0.12], [x(e), v + h, 0.12], [x(e), v + h + 0.035, 0.12], [x(d), y + h + 0.035, 0.12]]
        w.quad(s > 0 ? q : [q[1], q[0], q[3], q[2]], 0x3d4657, { level: h > 1 || h < 0.2 ? MIDDLE : NEAR })
        w.quad(s < 0 ? q : [q[1], q[0], q[3], q[2]], 0x3d4657, { level: NEAR })
      }
    }
    w.pipe({ x: x(mid - from) - s * 0.12, from: 7.9, to: eave - 0.6, tone: 0xb9b3a8 })
  }
  w.quad([[to, low - 0.1, back], [from, low - 0.1, back], [from, eave, back], [to, eave, back]], tuff, { kind: 'ashlar' })
  w.quad([[mid, eave, back], [from, eave, back], [from, eave, back], [mid, top, back]], tuff, { kind: 'ashlar' })
  w.quad([[to, eave, back], [mid, eave, back], [mid, top, back], [to, eave, back]], tuff, { kind: 'ashlar' })
  // The mast with its white antennas.
  w.post({ x: mid + 0.7, z: -0.6, y: top - 0.3, r: 0.09, h: 5.4, tone: 0xb4b6b4, kind: 'metal' })
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    w.box({ x: mid + 0.7 + Math.sin(a) * 0.6, z: -0.65 + Math.cos(a) * 0.6, y: top + 2.6 + (i % 2) * 0.9, w: 0.24, h: 1.5, d: 0.14, tone: 0xd4d5d2, faces: 'flrk', level: i % 2 ? MIDDLE : 0 })
  }
}
// The small rose stand with a green striped roof in front of the left porch.
function stand(at, kit) {
  const { MIDDLE } = kit.levels
  at.solid({ x: 0, z: 0, w: 2.7, d: 2.3, h: 2.5, name: 'market stand' })
  if (kit.pen.dry) return
  at.box({ x: 0, z: -1.1, y: -0.1, w: 2.6, h: 1.05, d: 2.2, tone: 0xcfa79b, kind: 'plaster', faces: 'flrk' })
  for (const [x, z] of [[-1.22, 0.98], [1.1, 0.98], [-1.22, -1.1], [1.1, -1.1]]) at.box({ x: x + 0.06, z, y: 0.9, w: 0.12, h: 1.4, d: 0.12, tone: 0xd9cfc4, faces: 'flrk' })
  at.box({ x: 0, z: -0.95, y: 0.95, w: 2.35, h: 1.35, d: 0.1, tone: 0x6c625c, faces: 'f' })
  at.box({ x: 0, z: -1.15, y: 0.92, w: 2.75, h: 0.08, d: 2.4, tone: 0xb9b0a4 })
  const e = 1.65,
    ring = [[-e, e], [e, e], [e, -e], [-e, -e]]
  for (let i = 0; i < 4; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % 4]]
    for (let k = 0; k < 6; k++) {
      const q = (t) => [a[0] + (b[0] - a[0]) * t, 2.3, a[1] + (b[1] - a[1]) * t]
      at.quad([q(k / 6), q((k + 1) / 6), [0, 2.95, 0], [0, 2.95, 0]], k % 2 ? 0xd9dccf : 0x6f9a78, { kind: 'metal' })
    }
    const under = [[b[0], 2.3, b[1]], [a[0], 2.3, a[1]], [0, 2.4, 0], [0, 2.4, 0]]
    at.quad(under, 0x8b8f86, { level: MIDDLE })
  }
}

// ---- The four towers ----
// A steel skeleton in front of dark glass: on every floor a light row of windows and
// white panels, below it a dark one, and thin bright bars from bottom to top.
function tower(at, kit, { seed }) {
  if (kit.pen.dry) return
  const { MIDDLE } = kit.levels,
    f = 3.45,
    floors = 13,
    W = 17.6,
    D = 34,
    base = 7.2, // it stands on the roof of the low hall
    high = f * floors + 0.4
  // Each face in a frame of its own: [left end, right end] in x and z of the spot.
  const faces = [[[-W / 2, 0], [W / 2, 0]], [[W / 2, 0], [W / 2, -D]], [[W / 2, -D], [-W / 2, -D]], [[-W / 2, -D], [-W / 2, 0]]]
  for (const [n, [a, b]] of faces.entries()) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
    // u along the face, v up, k metres in front of it
    const put = (u, v, w, h, k, colour, o) => {
      const q = (s, y) => [a[0] + ux * s - uz * k, y, a[1] + uz * s + ux * k]
      at.quad([q(u, v), q(u + w, v), q(u + w, v + h), q(u, v + h)], colour, o)
    }
    put(0, base, l, high - base, 0, 0x272b33, { kind: 'metal' })
    const bays = Math.round(l / 3.84),
      bay = l / bays
    for (let j = 2; j < floors - 1; j++) {
      const y = j * f + 1.45
      put(0.1, y, l - 0.2, 2.05, 0.04, 0xb4b5b2, { kind: 'paint' })
      for (let i = 0; i < bays; i++) {
        const q = noise(seed * 97 + n * 31 + j * 7.7 + i * 3.1)
        // A wide pane, now and then with a pale curtain, and a narrow one.
        // Behind some of the curtains a lamp burns in the evening.
        const lamp = q > 0.86
        put(i * bay + bay * 0.3, y + 0.22, bay * 0.42, 1.6, 0.07, lamp ? 0x736a5e : q > 0.74 ? 0xcfcdc4 : q > 0.45 ? 0x5e6972 : 0x7d8a93, { kind: lamp ? 'glow' : 'metal' })
        put(i * bay + bay * 0.04, y + 0.1, bay * 0.2, 1.85, 0.07, q > 0.3 ? 0xd2d2cd : 0x8b949b, { level: MIDDLE })
      }
      put(0, y + 2.05, l, 0.1, 0.1, 0xc4c5c1, { level: MIDDLE })
      put(0, y - 0.1, l, 0.1, 0.1, 0xc4c5c1, { level: MIDDLE })
    }
    const bars = Math.round(l / 1.28)
    for (let i = 0; i <= bars; i++) {
      const u = (i * (l - 0.12)) / bars
      put(u, base, 0.12, high - base, 0.18, 0xc9cac6)
    }
    put(0, high - 0.35, l, 0.35, 0.2, 0xbfc0bc)
  }
  at.quad([[-W / 2, high, 0], [W / 2, high, 0], [W / 2, high, -D], [-W / 2, high, -D]], 0x77746e)
  at.quad([[-W / 2, base, -D], [W / 2, base, -D], [W / 2, base, 0], [-W / 2, base, 0]], 0x8d8a83, { shade: 0.7 })
  at.box({ x: 1.5, y: high, z: -D * 0.62, w: 7, h: 2.6, d: 8, tone: 0xa9a59c, faces: 'flrtk' })
  for (const [x, z, h] of [[-6, -4, 4.2], [6.5, -7, 3.2], [-4, -26, 5]]) {
    at.post({ x, z, y: high, r: 0.07, h, tone: 0xb9bab7, sides: 4, kind: 'metal' })
    for (const s of side) at.box({ x: x + s * 0.32, z, y: high + h - 1.7, w: 0.22, h: 1.4, d: 0.14, tone: 0xd4d5d2, faces: 'flrk', level: MIDDLE })
  }
}
