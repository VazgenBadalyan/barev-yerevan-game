// Grows the trees and bushes of Yerevan: bent trunks, limbs, and sprays of
// leaves with gaps between them. Pure numbers, no graphics card needed.
// "near" is seen from a few metres, "middle" keeps the same crown with about a
// sixth of the triangles.
import { cells, columns, rows, dice } from './leafPaint.js'

// Trees are lists of [x, z, height, kind] all over the city. 0 to 4 are the
// numbers the older plans use: two planes, poplar, spruce, maple.
export const kinds = {
  oldPlane: 0, plane: 1, poplar: 2, spruce: 3, maple: 4,
  mulberry: 5, elm: 6, ash: 7, thuja: 8, pine: 9, fruit: 10, willow: 11, young: 12,
  bush: 13, roses: 14, hedge: 15, scrub: 16, weeds: 17,
}
const round = (t) => Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2))
// h: height in metres the shape is grown for. r: trunk at the foot. fork: where the
// crown starts. wide: crown radius. crown: its outline from the bottom to the top.
// many: sprays of the crown, per: cards of each. airy: how much of it stays open.
export const species = {
  plane: {
    h: 13, r: 0.27, fork: 0.27, bend: 0.5, wide: 4.2, limbs: 6, many: 60, per: 5, card: [1.9, 1.8],
    leaf: ['plane', 'plane2'], bark: 'barkPlane', variants: 3, airy: 0.24,
    crown: (t) => 0.42 + 0.58 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.16)) - 0.34 * t ** 5,
  },
  maple: {
    h: 9, r: 0.17, fork: 0.24, bend: 0.3, wide: 2.9, limbs: 6, many: 42, per: 5, card: [1.4, 1.35],
    leaf: ['maple'], bark: 'barkElm', variants: 1, airy: 0.08, crown: (t) => 0.2 + 0.8 * round(0.06 + t * 0.9),
  },
  mulberry: {
    h: 7, r: 0.21, fork: 0.25, bend: 0.5, wide: 3, limbs: 6, many: 44, per: 5, card: [1.35, 1.3],
    leaf: ['mulberry'], bark: 'barkElm', variants: 2, airy: 0.08, crown: (t) => 0.34 + 0.66 * round(0.13 + t * 0.85),
  },
  // A vase: the limbs leave low and the crown is widest near the top.
  elm: {
    h: 11, r: 0.22, fork: 0.22, bend: 0.75, wide: 3.7, limbs: 7, many: 56, per: 5, card: [1.7, 1.6],
    leaf: ['elm'], bark: 'barkElm', variants: 2, airy: 0.2, crown: (t) => 0.3 + 0.72 * Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.78)),
  },
  ash: {
    h: 11, r: 0.18, fork: 0.32, bend: 0.4, wide: 3, limbs: 6, many: 40, per: 5, card: [1.6, 1.5],
    leaf: ['ash'], bark: 'barkPale', variants: 2, airy: 0.22, crown: (t) => 0.34 + 0.66 * round(0.08 + t * 0.9),
  },
  poplar: {
    h: 15, r: 0.2, fork: 0.07, bend: 0.25, wide: 1.25, limbs: 9, many: 58, per: 4, card: [1.7, 0.95], up: 2.6, steep: 1,
    leaf: ['poplar'], bark: 'barkPale', variants: 2, airy: 0.05, crown: (t) => Math.min(1, 0.42 + t * 1.9) * (1 - t ** 3.2 * 0.86),
  },
  pine: {
    h: 11, r: 0.19, fork: 0.33, bend: 0.4, wide: 2.8, limbs: 8, many: 46, per: 4, card: [1.25, 1.35], up: 0.5,
    leaf: ['pine'], bark: 'barkPine', evergreen: true, variants: 2, airy: 0.2, crown: (t) => (1 - t * 0.72) * Math.min(1, 0.55 + t * 2.2),
  },
  willow: {
    h: 9, r: 0.25, fork: 0.24, bend: 0.6, wide: 3.9, limbs: 7, many: 44, per: 3, card: [3.1, 1.5], hang: true,
    leaf: ['willow'], bark: 'barkElm', winter: 'strands', variants: 1, airy: 0.05, crown: (t) => 0.55 + 0.45 * round(0.35 + t * 0.62),
  },
  fruit: {
    h: 4.4, r: 0.11, fork: 0.24, bend: 0.4, wide: 2, limbs: 5, many: 28, per: 5, card: [1.05, 1],
    leaf: ['apricot', 'apricot', 'fruit'], bark: 'barkFruit', variants: 2, airy: 0.14, crown: (t) => 0.4 + 0.6 * round(0.15 + t * 0.82),
  },
  // Planted in the last years: a thin stem and a small light crown.
  young: {
    h: 5, r: 0.05, fork: 0.42, bend: 0.12, wide: 1.05, limbs: 4, many: 16, per: 4, card: [1, 0.95],
    leaf: ['ash', 'elm'], bark: 'barkPale', variants: 2, airy: 0.2, crown: (t) => 0.3 + 0.7 * round(0.1 + t * 0.88),
  },
  spruce: { h: 12, r: 0.16, wide: 2.5, bark: 'barkFruit', leaf: ['spruce'], evergreen: true, variants: 2, form: 'tiers' },
  thuja: { h: 5, r: 0.07, wide: 0.82, bark: 'wood', leaf: ['thuja'], evergreen: true, variants: 2, form: 'cone' },
  bush: { h: 1.4, wide: 0.8, leaf: ['bush'], variants: 2, form: 'bush' },
  roses: { h: 1, wide: 0.75, leaf: ['roses'], variants: 1, form: 'bush' },
  hedge: { h: 0.9, wide: 0.42, leaf: ['box'], evergreen: true, variants: 1, form: 'hedge' },
  // What nobody planted: thickets in the gorge and on the slopes, dry stalks on waste land.
  scrub: { h: 2.4, wide: 1.75, leaf: ['bush'], variants: 3, form: 'bush', many: 46 },
  weeds: { h: 0.75, wide: 0.6, leaf: ['straw'], evergreen: true, variants: 2, form: 'bush', many: 12 },
}
export const nameOf = (kind) => (kind === 0 ? 'plane' : Object.keys(kinds)[kind])

class Mesh {
  constructor(evergreen) {
    this.position = []
    this.normal = []
    this.uv = []
    this.foliage = []
    this.index = []
    this.mask = evergreen ? 2 : 1
  }
  // foliage: brightness, colour from cool to warm, 0 wood 1 falling leaf 2 evergreen
  point(p, n, u, v, light, warm, mask) {
    this.position.push(...p)
    this.normal.push(...n)
    this.uv.push(u, v)
    this.foliage.push(light, warm, mask)
    return this.position.length / 3 - 1
  }
  quad(a, b, c, d) {
    this.index.push(a, b, c, a, c, d)
  }
}
const at = (name, u, v) => {
  const n = cells[name],
    edge = 0.012
  return [((n % columns) + edge + u * (1 - 2 * edge)) / columns, (Math.floor(n / columns) + edge + v * (1 - 2 * edge)) / rows]
}
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
const sub = (a, b) => add(a, b, -1)
const len = (a) => Math.hypot(...a) || 1e-6
const unit = (a) => add([0, 0, 0], a, 1 / len(a))
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

// A bent round pole through "points", with a radius for each.
function pole(m, points, radii, sides, bark, light = 1) {
  let last = null,
    side = [1, 0, 0]
  for (let i = 0; i < points.length; i++) {
    const dir = unit(sub(points[Math.min(i + 1, points.length - 1)], points[Math.max(0, i - 1)]))
    side = unit(sub(side, add([0, 0, 0], dir, dot(side, dir))))
    const other = cross(dir, side),
      ring = []
    for (let k = 0; k <= sides; k++) {
      const a = (k / sides) * Math.PI * 2,
        n = add(add([0, 0, 0], side, Math.cos(a)), other, Math.sin(a))
      ring.push(m.point(add(points[i], n, radii[i]), n, ...at(bark, k / sides, i % 2), light, 0.5, 0))
    }
    if (last) for (let k = 0; k < sides; k++) m.quad(last[k], ring[k], ring[k + 1], last[k + 1])
    last = ring
  }
}
// One picture of a spray. It starts at "from" and reaches along "dir".
function card(m, cell, from, dir, across, length, width, light, warm, normal, { hang = false, back = 0 } = {}) {
  const a = add(from, dir, -back * length),
    b = add(a, dir, length)
  const corners = [
    [add(a, across, -width / 2), 0, 1],
    [add(a, across, width / 2), 1, 1],
    [add(b, across, width / 2), 1, 0],
    [add(b, across, -width / 2), 0, 0],
  ]
  m.quad(
    ...corners.map(([p, u, v]) => m.point(p, normal(p), ...at(cell, u, hang ? 1 - v : v), light, warm, m.mask)),
  )
}

function wild(r) {
  const y = r(-1, 1),
    a = r(0, Math.PI * 2),
    q = Math.sqrt(1 - y * y)
  return [Math.cos(a) * q, y, Math.sin(a) * q]
}
const across = (dir, r) => {
  const w = wild(r)
  return unit(cross(dir, Math.abs(dot(w, dir)) > 0.97 ? [w[1], w[2], w[0]] : w))
}

function broadleaf(s, seed, near) {
  const r = dice(seed),
    m = new Mesh(s.evergreen)
  const base = s.h * s.fork,
    tall = s.h - base
  const drift = r(0, 6.28),
    far = s.bend * r(0.55, 1.15)
  // The trunk leans away and comes back, as trees do between houses and traffic.
  const axis = (y) => {
    const t = Math.max(0, y) / s.h
    return [
      Math.cos(drift) * far * Math.sin(t * 2.6) + Math.cos(drift * 3) * 0.12 * far * Math.sin(t * 9),
      y,
      Math.sin(drift) * far * Math.sin(t * 2.6) + Math.sin(drift * 3) * 0.12 * far * Math.sin(t * 9),
    ]
  }
  const top = s.steep ? 0.9 : 0.62,
    steps = near ? 7 : 3,
    trunk = [],
    thick = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      y = -0.18 + t * (s.h * top + 0.18)
    trunk.push(axis(y))
    thick.push(s.r * (i ? 1 - 0.8 * t ** 1.15 : 1.32))
  }
  pole(m, trunk, thick, near ? 8 : 5, s.bark)
  // Where a crown could be. Lopsided on purpose: no two sides are alike.
  const swell = [r(0.82, 1.14), r(0, 6.28), r(0, 6.28), r(0.05, 0.16)]
  const rim = (t, a) => s.wide * Math.max(0.06, s.crown(t)) * (swell[0] + 0.13 * Math.sin(a + swell[1]) + swell[3] * Math.sin(2 * a + swell[2] + t * 4))
  const middle = axis(base + tall * 0.48)
  const spots = [],
    holes = []
  for (let i = 0; i < Math.round(s.airy * 22); i++) holes.push([r(0.12, 0.92), r(0, 6.28)])
  for (let i = 0; i < s.many; i++) {
    let best = null,
      gap = -1
    for (let k = 0; k < 11; k++) {
      const t = s.hang ? 1 - r() ** 1.5 * 0.62 : r(0.02, 0.97) * 0.97 + 0.01,
        a = r(0, 6.28),
        d = Math.sqrt(r(s.steep ? 0.05 : 0.2, 1)) * 0.86
      if (d > 0.45 && holes.some(([u, b]) => Math.abs(u - t) < 0.12 && Math.cos(a - b) > 0.86)) continue
      const c = axis(base + tall * t),
        w = rim(t, a) * d,
        p = [c[0] + Math.cos(a) * w, c[1], c[2] + Math.sin(a) * w]
      let q = Infinity
      for (const o of spots) q = Math.min(q, len(sub(p, o.p)))
      if (q > gap) {
        gap = q
        best = { p, t, a, d }
      }
    }
    if (best) spots.push(best)
  }
  // Main limbs reach for the crown, thin branches lead to every spray.
  const joints = trunk.slice(near ? 3 : 1).map((p, i, all) => [p, thick[thick.length - all.length + i]])
  for (let i = 0; i < s.limbs; i++) {
    const t = i / s.limbs,
      start = axis(s.h * (s.fork * (0.86 + 0.2 * r()) + (top - s.fork) * 0.86 * t * (s.steep ? 1 : 0.72))),
      a = i * 2.4 + drift + r(-0.4, 0.4),
      goal = s.steep ? Math.min(0.92, t * 0.8 + 0.24) : 0.28 + 0.56 * r(0.2, 1),
      c = axis(base + tall * goal),
      w = rim(goal, a) * (s.steep ? 0.5 : r(0.5, 0.72)),
      end = [c[0] + Math.cos(a) * w, c[1], c[2] + Math.sin(a) * w]
    const sag = s.steep ? 0.62 : r(0.4, 0.62),
      knee = [start[0] + (end[0] - start[0]) * sag, start[1] + (end[1] - start[1]) * (s.steep ? 0.35 : r(0.28, 0.42)), start[2] + (end[2] - start[2]) * sag]
    const wide = s.r * (0.56 - 0.24 * t) * (s.steep ? 0.6 : 1),
      n = near ? 4 : 2,
      path = [],
      radii = []
    for (let k = 0; k <= n; k++) {
      const u = k / n,
        v = 1 - u,
        kink = near && k && k < n ? wide * 0.7 : 0
      path.push([0, 1, 2].map((j) => start[j] * v * v + 2 * knee[j] * u * v + end[j] * u * u + r(-kink, kink)))
      radii.push(wide * (1 - 0.74 * u))
    }
    pole(m, path, radii, near ? 5 : 3, s.bark, 0.86)
    for (let k = 1; k <= n; k++) joints.push([path[k], radii[k]])
  }
  const edge = (p) => {
    const t = Math.max(0, Math.min(1, (p[1] - base) / tall)),
      c = axis(p[1])
    return Math.hypot(p[0] - c[0], p[2] - c[2]) / Math.max(0.2, rim(t, Math.atan2(p[2] - c[2], p[0] - c[0])))
  }
  // Light falls on the crown as on one round thing, and a little on each spray.
  const soft = (own) => (p) => unit(add(add([0, 0.16, 0], unit([p[0] - middle[0], (p[1] - middle[1]) * (s.wide / tall) * 1.7, p[2] - middle[2]])), own, 0.42))
  for (const q of spots) {
    if (near) {
      let from = joints[0],
        less = Infinity
      for (const j of joints) {
        const d = len(sub(q.p, j[0])) + Math.max(0, j[0][1] - q.p[1]) * 1.6
        if (d < less) {
          less = d
          from = j
        }
      }
      const mid = add(add([0, 0, 0], add(from[0], q.p), 0.5), wild(r), less * 0.17),
        w = Math.min(from[1] * 0.6, 0.02 + less * 0.013)
      pole(m, [from[0], mid, q.p], [w, w * 0.72, w * 0.36], 3, s.bark, 0.5)
    }
    const c = axis(q.p[1]),
      out = unit([q.p[0] - c[0], (q.t - 0.42) * s.wide * 0.9, q.p[2] - c[2]])
    const warm = r(0.2, 0.8)
    const light = () => {
      const deep = Math.min(1, edge(q.p) * 0.72 + q.t * 0.42)
      return (0.56 + 0.5 * deep) * r(0.86, 1.12)
    }
    const n = near ? s.per : s.hang ? 2 : 2
    for (let k = 0; k < n; k++) {
      const cell = s.leaf[Math.floor(r(0, s.leaf.length))]
      if (s.hang) {
        const a = q.a + r(-0.9, 0.9) + (near ? 0 : k * 1.57),
          dir = unit([Math.cos(a) * 0.14, -1, Math.sin(a) * 0.14]),
          size = s.card[0] * r(0.72, 1.1),
          side = [-Math.sin(a), 0, Math.cos(a)]
        const from = add(q.p, add([0, 0.12, 0], wild(r), 0.42))
        card(m, cell, from, dir, side, Math.min(size, from[1] - 1.1), s.card[1] * (near ? 1 : 1.45), light(), warm, soft(unit(out)), { hang: true })
      } else if (near) {
        const dir = unit(add(add(add([0, 0, 0], out, 0.75), wild(r), 0.95), [0, 1, 0], s.up ?? 0.2)),
          size = r(0.8, 1.12)
        card(m, cell, add(q.p, wild(r), 0.16), dir, across(dir, r), s.card[0] * size, s.card[1] * size, light(), warm + r(-0.14, 0.14), soft(dir), { back: 0.16 })
      } else {
        const a = k * 1.57 + r(-0.5, 0.5),
          side = [Math.cos(a), r(-0.2, 0.2), Math.sin(a)],
          dir = unit(add(add([0, 1, 0], out, s.steep ? 0.1 : 0.4), wild(r), 0.35))
        card(m, cell, q.p, dir, unit(sub(side, add([0, 0, 0], dir, dot(side, dir)))), s.card[0] * 1.42, s.card[1] * 1.42, light(), warm, soft(out), { back: 0.42 })
      }
    }
  }
  return m
}

// Spruce: whorls of flat branches that hang a little.
function tiers(s, seed, near) {
  const r = dice(seed),
    m = new Mesh(true)
  pole(m, [[0, -0.15, 0], [0, s.h * 0.45, 0], [0, s.h * 0.97, 0]], [s.r * 1.2, s.r * 0.7, 0.02], near ? 6 : 4, s.bark)
  const n = near ? 26 : 16
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1),
      reach = s.wide * (1 - t) ** 0.86 * r(0.8, 1.12) + 0.24,
      turn = r(0, 6.28),
      arms = t > 0.8 ? 3 : near ? 5 : 4
    for (let k = 0; k < arms; k++) {
      const a = turn + (k / arms) * Math.PI * 2 + r(-0.35, 0.35),
        y = s.h * (0.07 + 0.88 * t ** 0.92 + r(-0.022, 0.022)),
        slope = -0.42 + 0.8 * t + r(-0.16, 0.16),
        dir = unit([Math.cos(a), slope, Math.sin(a)]),
        lean = near ? r(-0.5, 0.5) : r(0.4, 0.9) * (k % 2 ? 1 : -1),
        side = unit([-Math.sin(a), lean, Math.cos(a)])
      const n0 = unit([Math.cos(a) * 0.8, 0.6, Math.sin(a) * 0.8])
      const l = reach * r(0.82, 1.12)
      card(m, 'spruce', [0, y, 0], dir, side, l, l * (near ? 0.8 : 1.05) + (near ? 0.2 : 0.45), (0.62 + 0.36 * t) * r(0.86, 1.12), r(0.2, 0.8), () => n0)
      if (near && l > 0.9) card(m, 'spruce', add([0, y - 0.05, 0], dir, l * 0.4), unit(add(dir, [0, -0.5, 0])), side, l * 0.6, l * 0.66, 0.8 * r(0.85, 1.1), r(0.2, 0.8), () => n0)
    }
  }
  const tip = s.h * 0.86
  for (let k = 0; k < 2; k++) card(m, 'spruce', [0, tip, 0], [0, 1, 0], [Math.cos(k * 1.57), 0, Math.sin(k * 1.57)], s.h * 0.15, 0.66, 1, 0.5, () => [0, 1, 0])
  return m
}
// Thuja and cypress: a dense green flame down to the ground.
function flame(s, seed, near) {
  const r = dice(seed),
    m = new Mesh(true)
  const width = (t) => s.wide * (0.62 + 0.38 * Math.min(1, t * 4)) * (1 - t ** 1.7) ** 0.8
  const sides = near ? 7 : 5
  let last = null
  for (const t of near ? [0.02, 0.2, 0.5, 0.78, 0.97] : [0.02, 0.3, 0.95]) {
    const ring = []
    for (let k = 0; k <= sides; k++) {
      const a = (k / sides) * Math.PI * 2,
        w = width(t) * 0.74
      ring.push(m.point([Math.cos(a) * w, t * s.h, Math.sin(a) * w], unit([Math.cos(a), 0.2, Math.sin(a)]), ...at('box', k / sides, 1 - t), 0.62, 0.4, 2))
    }
    if (last) for (let k = 0; k < sides; k++) m.quad(last[k], ring[k], ring[k + 1], last[k + 1])
    last = ring
  }
  const n = near ? 92 : 26
  for (let i = 0; i < n; i++) {
    const t = ((i + r()) / n) ** 1.1 * 0.9,
      a = i * 2.399 + r(-0.2, 0.2),
      w = width(t) * 0.76,
      dir = unit([Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3]),
      side = unit([-Math.sin(a), r(-0.2, 0.2), Math.cos(a)]),
      n0 = unit([Math.cos(a), 0.35, Math.sin(a)]),
      size = (near ? 0.86 : 1.5) * (1 - 0.35 * t)
    card(m, 'thuja', [Math.cos(a) * w, t * s.h - 0.05, Math.sin(a) * w], dir, side, Math.min(size, (1.03 - t) * s.h), size * 0.78, (0.74 + 0.3 * t) * r(0.86, 1.12), r(0.2, 0.8), () => n0)
  }
  return m
}
// A round heap of sprays. They start inside it and look outwards, so no two bushes
// open like a fan from one foot.
function shrub(s, seed, near) {
  const r = dice(seed),
    m = new Mesh(s.evergreen)
  const n = near ? (s.many ?? 30) : s.many < 20 ? 4 : 10,
    long = near ? (s.many > 40 ? 0.52 : 0.62) : 0.78,
    lump = [r(0, 6.28), r(0, 6.28)]
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      a = i * 2.399 + r(-0.35, 0.35),
      up = near ? 1 - t * 0.98 : 1 - t * 0.8,
      flat = Math.sqrt(1 - up * up),
      swell = 1 + 0.16 * Math.sin(a + lump[0]) + 0.1 * Math.sin(2 * a + lump[1]),
      l = s.h * long * r(0.8, 1.12)
    // Where the spray ends, on the skin of the heap.
    const tip = [Math.cos(a) * flat * s.wide * swell, s.h * (0.24 + 0.76 * up) * r(0.86, 1.04), Math.sin(a) * flat * s.wide * swell],
      dir = unit([tip[0] / s.wide + r(-0.3, 0.3), 0.55 + 0.7 * up, tip[2] / s.wide + r(-0.3, 0.3)]),
      from = add(tip, dir, -l)
    if (from[1] < -0.12) from[1] = -0.12
    const side = unit([-Math.sin(a) + r(-0.5, 0.5), r(-0.25, 0.25), Math.cos(a) + r(-0.5, 0.5)])
    card(m, s.leaf[0], from, dir, unit(sub(side, add([0, 0, 0], dir, dot(side, dir)))), l, l * (near ? 1 : 1.2), (0.7 + 0.34 * up) * r(0.88, 1.1), r(0.2, 0.8), (p) =>
      unit([p[0] / s.wide, 0.35 + p[1] / s.h, p[2] / s.wide]),
    )
  }
  return m
}
// Two metres of a cut hedge. Loose shoots along the edges hide that it is a box.
function hedge(s, seed, near) {
  const r = dice(seed),
    m = new Mesh(true)
  const w = 1.02,
    h = s.h * 0.94,
    d = s.wide
  const face = (points, n, u, v, light) => m.quad(...points.map((p, i) => m.point(p, n, ...at('box', i === 1 || i === 2 ? u : 0, i > 1 ? 0 : v), light(p), 0.5, 2)))
  const shade = (p) => (p[1] < 0.1 ? 0.6 : 1)
  // The picture covers one metre, the leaves are as long as a thumb.
  for (const [a, b] of [[-w, 0], [0, w]]) {
    for (const k of [-1, 1]) face([[a, -0.05, k * d], [b, -0.05, k * d], [b, h, k * d * 0.94], [a, h, k * d * 0.94]], [0, 0.25, k * 0.97], 1, 0.9, shade)
    face([[a, h, d * 0.94], [b, h, d * 0.94], [b, h, -d * 0.94], [a, h, -d * 0.94]], [0, 1, 0], 1, 0.84, () => 1.1)
  }
  for (const k of [-1, 1]) face([[k * w, -0.05, -d], [k * w, -0.05, d], [k * w, h, d * 0.94], [k * w, h, -d * 0.94]], [k * 0.97, 0.25, 0], 0.84, 0.9, shade)
  if (near)
    for (let i = 0; i < 22; i++) {
      const k = i % 2 ? 1 : -1,
        x = -w + ((i + r()) / 22) * 2 * w,
        high = i % 3,
        z = high ? k * d * r(0.3, 0.94) : k * d * 0.97,
        y = high ? h - 0.05 : r(0.25, 0.7) * h
      const dir = unit(high ? [r(-0.4, 0.4), 1, k * r(0, 0.5)] : [r(-0.4, 0.4), 0.7, k])
      card(m, 'bush', [x, y, z], dir, unit(cross(dir, [r(-0.4, 0.4), 0, 1])), 0.24, 0.3, r(0.85, 1.1), r(0.3, 0.7), () => unit([0, 1, k * 0.6]))
    }
  return m
}
const forms = { tiers, cone: flame, bush: shrub, hedge }

export function grow(name, variant = 0, near = true) {
  const s = species[name],
    m = (forms[s.form] ?? broadleaf)(s, variant * 97 + 1009 * (Object.keys(species).indexOf(name) + 1), near)
  return {
    position: new Float32Array(m.position),
    normal: new Float32Array(m.normal),
    uv: new Float32Array(m.uv),
    foliage: new Float32Array(m.foliage),
    index: new Uint16Array(m.index),
    triangles: m.index.length / 3,
  }
}
// Three crossed pictures of grass, about as high as a shoe.
export function tuft() {
  const m = new Mesh()
  for (let k = 0; k < 3; k++) {
    const a = (k * Math.PI) / 3
    card(m, 'grass', [0, -0.03, 0], [0, 1, 0], [Math.cos(a), 0, Math.sin(a)], 0.21, 0.66, 1, 0.5, () => [0, 1, 0])
  }
  return { position: new Float32Array(m.position), normal: new Float32Array(m.normal), uv: new Float32Array(m.uv), foliage: new Float32Array(m.foliage), index: new Uint16Array(m.index), triangles: m.index.length / 3 }
}
