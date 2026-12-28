// Moskovyan Street 35: the rose tuff block with the round corner tower at Spendiaryan
// Street. Four floors of arcades and tall round-headed windows, on them three lighter
// floors with blue bay windows, and at the corner a drum with three curved balconies, a
// fan of green glass and an open round lantern under a glass dome.
//
// Seen in the photo "Building, Moskovyan street.jpg" by Armineaghayan, January 2016, on
// Wikimedia Commons. It shows the corner and the first bays on both streets. Guess: the
// same bays go on to the ends, and what stands in the rooms behind the arches.
const house = 1013678619
export const takes = [[house, 15, 16, 17]]
export const places = [
  { name: 'Moskovyan 35, round corner', wall: [house, 16], part: corner },
  { name: 'Moskovyan 35, Moskovyan Street by the corner', wall: [house, 17], part: wing, side: 1, from: 0, to: 7 },
  { name: 'Moskovyan 35, Moskovyan Street, far half', wall: [house, 17], part: wing, side: 1, from: 7, to: 15 },
  { name: 'Moskovyan 35, Spendiaryan Street by the corner', wall: [house, 15], part: wing, side: -1, from: 0, to: 6 },
  { name: 'Moskovyan 35, Spendiaryan Street, far half', wall: [house, 15], part: wing, side: -1, from: 6, to: 12 },
]
export function build(at, place, kit) {
  place.part(at, kit, place)
}

const rose = 0xd0b1a4
const deep = 0xbd9d90 // mouldings in the shade of the same stone
const wood = 0x3f3735 // dark frames
const blue = 0x6f9db4 // panes that mirror the sky
const teal = 0x86b5b0
const low = 4.5 // string course over the arcade
const cap = 13 // cornice of the four lower floors
const floors = [13.9, 17, 20.1]
const front = 0.3 // so far the lower floors stand in front of the upper ones
const pitch = 2.935
const lap = front * Math.tan((29.5 * Math.PI) / 180)

function shifted(w, kit, z, from, to, height) {
  const [a, b] = [from, to].map((x) => w.at(x, z)).map((p) => [p.x, p.z])
  const l = kit.line(a, b, height)
  l.Y = w.Y
  return l
}
// The mouldings that run round the house.
function courses(w, kit, l, r) {
  const { MIDDLE, NEAR } = kit.levels,
    x = (l + r) / 2,
    n = Math.round((r - l) / 0.42)
  w.box({ x, y: low, z: front, w: r - l, h: 0.24, d: 0.16, tone: deep, faces: 'ftblr' })
  w.quad([[l, low - 0.32, front + 0.03], [r, low - 0.32, front + 0.03], [r, low, front + 0.03], [l, low, front + 0.03]], rose, { kind: 'carved', uv: [[0, 0], [(r - l) / 1.2, 0], [(r - l) / 1.2, 0.999], [0, 0.999]], level: MIDDLE })
  w.box({ x, y: cap - 0.05, z: front, w: r - l, h: 0.2, d: 0.1, tone: deep, faces: 'fb', level: MIDDLE })
  for (let i = 0; i < n; i++) w.box({ x: l + ((i + 0.5) * (r - l)) / n, y: cap + 0.12, z: front, w: 0.2, h: 0.2, d: 0.28, tone: deep, faces: 'flrb', level: NEAR })
  w.box({ x, y: cap + 0.32, z: 0, w: r - l, h: 0.26, d: front + 0.42, tone: rose, faces: 'flrtb' })
}
// One bay of the arcade with everything over it up to the cornice.
function arcade(w, kit, x, i) {
  const { MIDDLE, NEAR } = kit.levels
  w.window({ x, y: 0.12, w: 2.14, h: 3.7, arch: true, depth: 0.42, panes: 'three', frame: wood, sill: null, goods: ['lobby', 'office', 'restaurant', 'lobby', 'gallery'][i % 5], seed: i })
  w.ring({ x, y: 2.75, r: 1.07, t: 0.24, out: front + 0.05, tone: deep })
}
function column(w, kit, x) {
  const { MIDDLE } = kit.levels,
    z = front + 0.06
  w.box({ x, y: -0.3, z: front, w: 0.78, h: 0.72, d: 0.34, tone: deep, faces: 'flrt' })
  w.post({ x, y: 0.42, z, r: 0.27, top: 0.23, h: 1.86, sides: 8, tone: rose, level: MIDDLE })
  w.box({ x, y: 2.28, z: front, w: 0.6, h: 0.2, d: 0.32, tone: deep, faces: 'flrb', level: MIDDLE })
  w.box({ x, y: 2.48, z: front, w: 0.8, h: 0.28, d: 0.38, tone: rose, faces: 'flrtb', level: MIDDLE })
}
function tall(w, kit, x, wide, i) {
  const { MIDDLE, NEAR } = kit.levels
  w.window({ x, y: 8, w: wide, h: 4.4, arch: true, depth: 0.22, panes: 'two', frame: wood, sill: null, goods: i % 3 ? 'office' : 'home', seed: i })
  w.box({ x, y: 9.35, z: -0.2, w: wide, h: 0.5, d: 0.16, tone: 0x5a433d, faces: 'ftb' })
  w.box({ x, y: 7.84, z: front, w: wide + 0.3, h: 0.16, d: 0.12, tone: deep, faces: 'flrtb', level: MIDDLE })
  for (const s of [-1, 1]) w.box({ x: x + s * (wide / 2 + 0.12), y: 8, z: front, w: 0.09, h: 3.7, d: 0.06, tone: deep, faces: 'flr', level: NEAR })
}
// An open room behind the wall.
function loggia(w, kit, l, r, y, seed) {
  const h = 1.85,
    x = (l + r) / 2,
    back = shifted(w, kit, -1.3, l - 0.05, r + 0.05, y + 3)
  w.hole({ x, y: y + 0.95, w: r - l, h, depth: 1.3, tone: rose })
  back.stone({ tone: deep, kind: 'plaster', bottom: y + 0.6, top: y + 3 })
  back.window({ x: back.length / 2, y: y + 1, w: Math.min(1.7, back.length - 0.3), h: 1.6, panes: 'two', frame: wood, sill: null, depth: 0.08, seed })
}
// A blue bay window over two floors on a stone foot.
function oriel(w, kit, x, seed) {
  const { MIDDLE } = kit.levels,
    lo = floors[0] + 0.55,
    hi = floors[1] + 2.35,
    corners = [[-0.86, 0], [-0.5, 0.62], [0.5, 0.62], [0.86, 0]]
  for (let i = 0; i < 3; i++) {
    const [a, b] = [corners[i], corners[i + 1]],
      at = (u, y, k = 1) => [x + u[0] * k, y, u[1] * k],
      face = (y, v, colour, o) => w.quad([at(a, y), at(b, y), at(b, v), at(a, v)], colour, o)
    face(lo, lo + 0.42, rose, { kind: 'plaster' })
    face(floors[1] - 0.35, floors[1] + 0.4, deep, { kind: 'plaster' })
    face(hi, hi + 0.2, rose)
    const f = shifted(w, kit, 0, 0, 1, hi)
    f.X = w.at(x + a[0], a[1]).x
    f.Z = w.at(x + a[0], a[1]).z
    const turn = Math.atan2(b[1] - a[1], b[0] - a[0]),
      l = Math.hypot(b[0] - a[0], b[1] - a[1])
    f.look = w.look + (turn * 180) / Math.PI
    f.cos = Math.cos((f.look * Math.PI) / 180)
    f.sin = Math.sin((f.look * Math.PI) / 180)
    for (const [y, v] of [[lo + 0.42, floors[1] - 0.35], [floors[1] + 0.4, hi]]) {
      if (i === 1) f.glass(l / 2, y, 0, l, v - y, { goods: 'home', depth: 13.4, seed: seed + y })
      else f.sheet(l / 2, y, 0, l, v - y, blue, 0, 'metal')
      f.sheet(l / 2, y, 0.02, l, 0.06, wood, MIDDLE)
      f.sheet(l / 2, v - 0.06, 0.02, l, 0.06, wood, MIDDLE)
      f.sheet(0.03, y, 0.02, 0.06, v - y, wood, MIDDLE)
      f.sheet(l - 0.03, y, 0.02, 0.06, v - y, wood, MIDDLE)
    }
    // Pointed foot and flat lid.
    w.quad([at(a, lo - 0.75, 0.25), at(b, lo - 0.75, 0.25), at(b, lo), at(a, lo)], deep, { kind: 'plaster', shade: 0.85 })
    w.quad([at(a, hi + 0.2), at(b, hi + 0.2), [x, hi + 0.42, 0], [x, hi + 0.42, 0]], deep)
  }
}

function wing(w, kit, { side, from, to }) {
  const { MIDDLE, NEAR } = kit.levels,
    H = w.height,
    L = w.length,
    c = (u) => (side > 0 ? u : L - u),
    last = to === (side > 0 ? 15 : 12),
    [a, b] = [from ? from * pitch : -lap, last ? L : to * pitch],
    [l, r] = [c(a), c(b)].sort((p, q) => p - q)
  w.stone({ tone: rose, course: 0.5, from: l, to: r, top: cap + 0.35, out: front })
  w.stone({ tone: rose, course: 0.5, from: Math.max(0, l), to: Math.min(L, r), bottom: cap + 0.3 })
  courses(w, kit, l, r)
  w.box({ x: (l + r) / 2, y: H - 0.42, z: 0, w: r - l, h: 0.46, d: 0.2, tone: deep, faces: 'flrtb' })
  const gate = w.passages[0]
  for (let i = from; i < to; i++) {
    const x = c((i + 0.5) * pitch)
    if (gate && Math.abs((gate.from + gate.to) / 2 - x) < 1) {
      // The way out of the covered passage.
      w.box({ x, y: 3.3, z: front, w: 3, h: 0.3, d: 0.14, tone: deep, faces: 'flrtb' })
    } else arcade(w, kit, x, i)
    for (const s of [-0.68, 0.68]) w.window({ x: x + s, y: 5.45, w: 0.42, h: 1.45, panes: 'one', frame: wood, sill: null, depth: 0.25, goods: 'office', seed: i + s })
    tall(w, kit, x, 1.25, i)
    if (i && !(gate && Math.abs((gate.from + gate.to) / 2 - c(i * pitch)) < 1.6)) column(w, kit, c(i * pitch))
    for (const [j, y] of floors.entries()) {
      if (i < 1) continue
      if (i < 4 || j === 2) {
        const small = i >= 4
        w.window({ x, y: y + (small ? 0.75 : 0.3), w: small ? 1.35 : 1.05, h: small ? 1.6 : 2.15, panes: 'two', frame: 'white', sill: small ? deep : null, seed: i * 3 + j })
        if (!small) {
          w.box({ x, y: y + 1.12, z: 0.1, w: 1.25, h: 0.05, d: 0.05, tone: 'iron', faces: 'ftb', level: MIDDLE })
          for (let k = 0; k < 9; k++) w.box({ x: x - 0.56 + k * 0.14, y: y + 0.3, z: 0.11, w: 0.02, h: 0.82, d: 0.02, tone: 'iron', faces: 'flr', level: NEAR })
        }
      }
    }
    if (i >= 4) oriel(w, kit, x, i)
  }
  if (!from) {
    for (const [j, y] of floors.entries()) {
      const [p, q] = [c(0.5), c(3)].sort((m, n) => m - n)
      if (j < 3) loggia(w, kit, p, q, y, j)
    }
    column(w, kit, c(0.32))
  }
  w.pipe({ x: c(b) - side * 0.35, from: cap + 0.7, tone: 0xb29d92 })
}

// ---- The corner ----
const middle = 6.45
const deepIn = -0.45
const drum = [-90, -64, -42, -17, 17, 42, 64, 90]
function corner(w, kit) {
  const { ALWAYS, MIDDLE, NEAR } = kit.levels,
    H = w.height,
    L = w.length
  const p = (a, r) => {
    const t = (a * Math.PI) / 180
    return [middle + Math.sin(t) * r, deepIn + Math.cos(t) * r]
  }
  const facet = (a, b, r) => {
    const f = kit.line(...[p(a, r), p(b, r)].map(([x, z]) => w.at(x, z)).map((q) => [q.x, q.z]), H)
    f.Y = w.Y
    return f
  }
  // Flat pieces on both sides of the drum.
  for (const s of [-1, 1]) {
    const x = (u) => (s < 0 ? u : L - u), // u from the outer corner
      [l, r] = [x(-lap), x(3.72)].sort((a, b) => a - b),
      m = x(1.72)
    w.stone({ tone: rose, course: 0.5, from: l, to: r, top: cap + 0.35, out: front })
    courses(w, kit, l, r)
    w.window({ x: m, y: 0.12, w: 2.2, h: 3.75, arch: true, depth: 0.42, panes: 'three', frame: wood, sill: null, goods: 'lobby', seed: s })
    w.ring({ x: m, y: 2.77, r: 1.1, t: 0.24, out: front + 0.05, tone: deep })
    for (const u of [0.42, 3.05]) column(w, kit, x(u))
    w.box({ x: m, y: 5.25, z: front, w: 2, h: 1.9, d: 0.05, tone: deep, faces: 'flrtb', level: MIDDLE })
    w.box({ x: m, y: 5.4, z: front + 0.05, w: 1.7, h: 1.6, d: 0.03, tone: rose, kind: 'ashlar', course: 0.53, faces: 'flrtb', level: MIDDLE })
    for (const u of [-0.62, 0.62]) tall(w, kit, m + u, 0.92, 3 + u)
    const [a, b] = [x(0), x(3.4)].sort((q, v) => q - v)
    w.stone({ tone: rose, course: 0.5, from: a, to: b, bottom: cap + 0.3 })
    for (const [j, y] of floors.entries()) loggia(w, kit, ...[x(0.5), x(3.1)].sort((q, v) => q - v), y, j + 5)
    w.box({ x: (a + b) / 2, y: H - 0.42, z: 0, w: b - a, h: 0.46, d: 0.2, tone: deep, faces: 'flrtb' })
  }
  // The wall behind the entrance, with the covered way through the house.
  w.stone({ tone: deep, course: 0.5, from: 3.4, to: L - 3.4 })
  for (const x of [4.35, L - 4.35]) w.window({ x, y: 0.1, w: 0.95, h: 3.1, panes: 'one', frame: wood, sill: null, goods: 'lobby', seed: x })
  // Four columns carry the first balcony. The way between them stays open.
  for (const [i, a] of [-56, -30, 30, 56].entries()) {
    const [x, z] = p(a, 3.45)
    w.box({ x, y: -0.3, z: z - 0.36, w: 0.72, h: 0.66, d: 0.72, tone: deep })
    w.post({ x, y: 0.36, z, r: 0.29, top: 0.25, h: 3.3, sides: 10, tone: rose })
    w.box({ x, y: 3.6, z: z - 0.33, w: 0.66, h: 0.2, d: 0.66, tone: deep, faces: 'flrkb', level: MIDDLE })
    w.box({ x, y: 3.78, z: z - 0.42, w: 0.84, h: 0.36, d: 0.84, tone: rose, faces: 'flrkb' })
    w.solid({ x, z, w: 0.7, d: 0.7, h: 3, name: 'column ' + i })
  }
  // Three curved balconies with iron rails and red flowers.
  const step = 15,
    ring = Array.from({ length: 13 }, (_, i) => i * step - 90)
  const strip = (r, y, h, colour, o) => {
    for (let i = 1; i < ring.length; i++) {
      const [a, b] = [p(ring[i - 1], r), p(ring[i], r)]
      w.quad([[a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]]], colour, o)
    }
  }
  const plate = (r, s, y, colour, o, up = true, v = y) => {
    for (let i = 1; i < ring.length; i++) {
      const q = [p(ring[i - 1], r), p(ring[i], r), p(ring[i], s), p(ring[i - 1], s)].map(([x, z], n) => [x, n < 2 ? y : v, z])
      w.quad(up ? q : q.reverse(), colour, o)
    }
  }
  const out = 3.95
  for (const [n, y] of [low + 0.1, 7.75, 10.85].entries()) {
    plate(out, 2.4, y - 0.42, 0xb3988c, { shade: 0.8 }, false)
    strip(out, y - 0.42, 0.42, rose, { kind: 'plaster' })
    strip(out + 0.06, y - 0.14, 0.14, deep)
    plate(out + 0.06, 2.4, y, 0xb89a8c)
    const r = out - 0.08
    for (const [v, t, level] of [[0.06, 0.05, MIDDLE], [0.98, 0.07, ALWAYS], [0.5, 0.03, NEAR]]) strip(r, y + v, t, 0x26211f, { level, kind: 'metal' })
    for (let a = -88; a <= 88; a += 2.6) {
      const [x, z] = p(a, r)
      w.box({ x, y: y + 0.05, z, w: 0.022, h: 0.95, d: 0.02, tone: 0x26211f, faces: 'f', level: NEAR })
    }
    // Boxes of green with red flowers on the rail.
    for (let i = 1; i < ring.length; i++) {
      const [a, b] = [p(ring[i - 1], r + 0.05), p(ring[i], r + 0.05)],
        e = i % 3 ? 1 : 0.8
      w.leaves([[a[0], y + 0.86, a[1]], [b[0], y + 0.86, b[1]], [b[0], y + 0.86 + 0.4 * e, b[1]], [a[0], y + 0.86 + 0.4 * e, a[1]]], 0xc23a32, 'flowers', MIDDLE)
    }
  }
  // Windows between half columns behind the balconies.
  for (let i = 1; i < drum.length; i++) {
    const [a, b] = [drum[i - 1], drum[i]],
      f = facet(a, b, 2.72),
      W = f.length
    f.stone({ tone: rose, kind: 'plaster', bottom: low + 0.1, top: 13.75 })
    for (const [n, y] of [low + 0.1, 7.75, 10.85].entries())
      if (i > 1 && i < 7) f.window({ x: W / 2, y: y + 0.12, w: W - 0.34, h: 2.2, panes: i === 4 ? 'three' : 'one', frame: wood, sill: null, depth: 0.1, goods: n ? 'office' : 'restaurant', seed: i + n })
    if (i > 1) {
      const [x, z] = p(a, 2.74)
      w.post({ x, y: low + 0.1, z, r: 0.17, h: 8.6, sides: 6, tone: rose, level: MIDDLE })
    }
  }
  // Fan of green glass on iron ribs.
  plate(4.55, 2.6, 13.62, teal, { kind: 'metal' }, true, 13.3)
  plate(4.55, 2.6, 13.6, 0x9cc4bd, { shade: 0.9 }, false, 13.28)
  strip(4.57, 13.5, 0.13, 0x5d8f8b, { kind: 'metal' })
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [p(ring[i], 2.7), p(ring[i], 4.5)]
    w.limb([a[0], 12.75, a[1]], [b[0], 13.52, b[1]], 0.035, 0.025, { sides: 3, tone: 0x4d6e6b, kind: 'metal', level: MIDDLE })
  }
  // The drum of the three upper floors.
  const top = 23.3
  for (let i = 1; i < drum.length; i++) {
    const f = facet(drum[i - 1], drum[i], 3.3),
      W = f.length
    f.stone({ tone: rose, course: 0.5, bottom: 13.6, top })
    if (i === 1 || i === 7) continue
    const wide = i === 4 ? 1.62 : i === 2 || i === 6 ? 0 : 0.92
    if (wide) for (const [j, y] of floors.entries()) {
      f.window({ x: W / 2, y: y + 0.8, w: wide, h: 1.55, panes: i === 4 ? 'three' : 'two', frame: wood, sill: null, depth: 0.16, seed: i * 3 + j })
      f.box({ x: W / 2, y: y + 0.62, z: 0, w: W, h: 0.14, d: 0.07, tone: deep, faces: 'ftb', level: MIDDLE })
    }
    if (i === 3 || i === 5) for (const y of floors) f.box({ x: i === 3 ? W - 0.05 : 0.05, y: y + 0.76, z: 0, w: 0.24, h: 1.63, d: 0.1, tone: deep, faces: 'flr', level: MIDDLE })
  }
  strip(3.42, top - 0.3, 0.4, deep)
  plate(3.42, 3.2, top - 0.3, deep, { shade: 0.8 }, false)
  // The lantern: a full circle.
  const round = Array.from({ length: 13 }, (_, i) => i * 30)
  const hoop = (r, y, h, colour, o, s = r) => {
    for (let i = 1; i < round.length; i++) {
      const [a, b, d, e] = [p(round[i - 1], r), p(round[i], r), p(round[i], s), p(round[i - 1], s)]
      w.quad([[a[0], y, a[1]], [b[0], y, b[1]], [d[0], y + h, d[1]], [e[0], y + h, e[1]]], colour, o)
    }
  }
  hoop(3.42, top + 0.1, 0.02, 0xb89f94, {}, 0.05)
  hoop(3.05, top + 0.1, 0.32, rose)
  hoop(3.05, top + 0.42, 0.01, deep, {}, 2.4)
  for (const a of round.slice(1)) {
    const [x, z] = p(a + 15, 2.72)
    w.post({ x, y: top + 0.42, z, r: 0.21, top: 0.18, h: 1.75, sides: 6, tone: rose })
    w.box({ x, y: top + 1.98, z: z - 0.25, w: 0.5, h: 0.2, d: 0.5, tone: deep, faces: 'flrk', level: MIDDLE })
  }
  const beam = top + 2.17
  hoop(3.0, beam, 0.8, rose, { kind: 'plaster' })
  hoop(2.4, beam, 0.01, 0xaa9186, {}, 3.0)
  hoop(3.12, beam + 0.66, 0.2, deep)
  hoop(3.12, beam + 0.86, 0.01, deep, {}, 2.6)
  hoop(2.7, beam + 0.86, 0.75, 0xb7d8d2, { kind: 'metal' }, 1.75)
  hoop(1.75, beam + 1.61, 0.4, 0xc9e4de, { kind: 'metal' }, 0.04)
  for (const a of round.slice(1)) {
    const [q, m] = [p(a, 2.73), p(a, 1.76)]
    w.limb([q[0], beam + 0.88, q[1]], [m[0], beam + 1.64, m[1]], 0.03, 0.03, { sides: 3, tone: 0x7fa8a4, kind: 'metal', level: MIDDLE })
  }
  // Steps before the entrance, and the plate with the number.
  w.sign({ x: 0.75, y: 4, z: front, w: 0.5, h: 0.32, text: '35', style: 'plate' })
}
