import { Color } from 'three'
import { wallCode } from '../wallCode.js'

// Stonework of the tuff houses, in metres. x runs along the wall, y is height
// above the sea, z is the distance from the mapped wall line.
//
// Pieces of plain paint (kind 21) that are thinner than 16.5 cm and level at
// both ends are left out of the far version, see panelIndex.js. That is why the
// undersides and tops here lean by a few millimetres.
export const paint = 21
// How far the stone face stands in front of the glass.
export const face = 0.18
const glass = 0.03
const lean = 0.004
const sides = [-1, 1]

const mixed = new Map()
// A colour made darker (below 1) or lighter.
export function tone(colour, k) {
  const key = colour * 64 + Math.round(k * 32)
  let c = mixed.get(key)
  if (c === undefined) {
    const part = (s) => Math.min(255, Math.round(((colour >> s) & 255) * k)) << s
    mixed.set(key, (c = part(16) | part(8) | part(0)))
  }
  return c
}

// A house has a handful of colours and thousands of stones: convert each once.
// Outside the tile buffer (tests, landmarks) colours stay plain numbers.
const inks = new Map()
function ink(f, colour) {
  if (!f.b?.writer) return colour
  let c = inks.get(colour)
  if (!c) inks.set(colour, (c = new Color(colour)))
  return c
}
// Four corners of plain paint. The same as f.quad, without the lists, because
// most of the drawing time of a front goes into its small sides.
function plain(f, colour, x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3) {
  const writer = f.b?.writer
  if (!writer) {
    f.quad(
      [
        [x0, y0, z0],
        [x1, y1, z1],
        [x2, y2, z2],
        [x3, y3, z3],
      ],
      paint,
      colour,
    )
    return
  }
  const c = ink(f, colour)
  writer.vertex(f, x0, y0, z0, paint, c, 1)
  writer.vertex(f, x1, y1, z1, paint, c, 1)
  writer.vertex(f, x2, y2, z2, paint, c, 1)
  writer.vertex(f, x3, y3, z3, paint, c, 1)
}

// The ends of a wall as a function of depth: at a corner between two fronts
// every course runs on until it meets the same course of the next wall.
export const from = (w, z) => -w.w / 2 - z * w.left
export const to = (w, z) => w.w / 2 + z * w.right

// A flat strip across the whole wall.
export function strip(w, lo, hi, z, colour, kind = paint) {
  const a = from(w, z),
    b = to(w, z)
  w.f.panel((a + b) / 2, lo, hi, z, b - a, colour, kind)
}
// The side of a projecting piece.
export function cheek(f, x, lo, hi, z, back, colour) {
  plain(f, colour, x, lo, back, x, lo, z, x, hi, z, x, hi, back)
}
// A projecting course: front, underside and top. Where the wall ends freely, it
// reaches 2 cm further, so that its end is not in one plane with the wall's.
export function course(w, lo, hi, z, back, colour, kind = paint) {
  const { f } = w,
    left = w.meetsLeft ? 0 : 0.02,
    right = w.meetsRight ? 0 : 0.02,
    a = from(w, z) - left,
    b = to(w, z) + right,
    c = from(w, back) - left,
    d = to(w, back) + right
  f.panel((a + b) / 2, lo, hi, z, b - a, colour, kind)
  level(f, c, d, a, b, lo, back, z, tone(colour, 0.72))
  level(f, c, d, a, b, hi, back, z, colour)
  if (!w.meetsLeft) cheek(f, a, lo, hi, z, 0, tone(colour, 0.9))
  if (!w.meetsRight) cheek(f, b, lo, hi, z, 0, tone(colour, 0.9))
}
function level(f, c, d, a, b, y, back, z, colour) {
  plain(f, colour, c, y, back, d, y, back, b, y + lean, z, a, y + lean, z)
}
// The same as a free piece: sills, hoods, slabs, caps.
export function shelf(f, x, w, lo, hi, z, back, colour, ends = true) {
  const a = x - w / 2,
    b = x + w / 2
  f.panel(x, lo, hi, z, w, ink(f, colour), paint)
  level(f, a, b, a, b, lo, back, z, tone(colour, 0.72))
  level(f, a, b, a, b, hi, back, z, colour)
  if (!ends) return
  cheek(f, a, lo, hi, z, back, tone(colour, 0.9))
  cheek(f, b, lo, hi, z, back, tone(colour, 0.9))
}
// Wedge shaped brackets below a cornice, 0.16 m wide.
export function brackets(w, lo, hi, z, back, pitch, colour) {
  const { f } = w,
    a = from(w, back) + 0.12,
    b = to(w, back) - 0.12,
    n = Math.max(1, Math.round((b - a) / pitch)),
    under = tone(colour, 0.8)
  for (let i = 0; i <= n; i++) bracket(f, a + ((b - a) * i) / n, 0.08, lo, hi, z, back, colour, under)
}
export function bracket(f, x, r, lo, hi, z, back, colour, under = tone(colour, 0.8)) {
  const near = back + 0.05
  plain(f, colour, x - r, lo, near, x + r, lo, near, x + r, hi, z, x - r, hi, z)
  for (const s of sides) {
    const u = x + s * r
    plain(f, under, u, lo, back, u, lo, near, u, hi, z, u, hi, back)
  }
}

// A piece of the stone face. Small pieces have to tell the shader themselves
// where the pavement and the roof are: street lamps light the lower floors and
// rain marks the wall below the roof edge.
function stone(w, points, colour, kind) {
  const { f, grade } = w,
    code = wallCode(kind, w.top),
    from = (f.x * 0.74 + f.z * 0.34) % 69
  f.face(
    points,
    code,
    ink(f, colour),
    points.map(([x, y]) => [(x + from) / 6.9, (y - grade(x)) / 6.1]),
  )
}
const block = (w, l, r, lo, hi, z, colour, kind) =>
  r - l > 0.001 &&
  hi > lo &&
  stone(
    w,
    [
      [l, lo, z],
      [r, lo, z],
      [r, hi, z],
      [l, hi, z],
    ],
    colour,
    kind,
  )

// One storey of the stone face between two heights, with its openings cut out.
// hole: {x, w, lo, hi, arch}. An arch is a half circle that ends at hi.
export function storey(w, lo, hi, holes, z, colour, kind) {
  const { f } = w
  let left = from(w, z)
  const end = to(w, z)
  if (!holes.length) {
    block(w, left, end, lo, hi, z, colour, kind)
    return
  }
  let base = Infinity,
    head = -Infinity
  for (const q of holes) {
    base = Math.min(base, q.lo)
    head = Math.max(head, q.hi)
  }
  if (base > lo) block(w, left, end, lo, base, z, colour, kind)
  else base = lo
  if (head < hi) block(w, left, end, head, hi, z, colour, kind)
  else head = hi
  for (const q of holes) {
    const a = q.x - q.w / 2,
      b = q.x + q.w / 2
    block(w, left, a, base, head, z, colour, kind)
    if (q.lo > base) block(w, a, b, base, q.lo, z, colour, kind)
    if (q.arch) vault(w, q.x, q.w / 2, q.hi - q.w / 2, head, z, colour, kind)
    else if (q.hi < head) block(w, a, b, q.hi, head, z, colour, kind)
    left = b
    reveal(f, q, z, colour)
  }
  block(w, left, end, base, head, z, colour, kind)
}
// The thickness of the stone around an opening.
function reveal(f, { x, w, lo, hi, arch }, z, colour) {
  const side = tone(colour, 0.86),
    top = arch ? hi - w / 2 : hi
  cheek(f, x - w / 2, lo, top, z, glass, side)
  cheek(f, x + w / 2, lo, top, z, glass, side)
  if (!arch) level(f, x - w / 2, x + w / 2, x - w / 2, x + w / 2, hi, glass, z, tone(colour, 0.66))
}
// Stone above a round head and the vault under it.
function vault(w, x, r, spring, top, z, colour, kind) {
  const { f } = w,
    n = r > 0.9 ? 10 : 8,
    side = tone(colour, 0.7)
  let u = x + r,
    v = spring
  for (let i = 1; i <= n; i++) {
    const a = (Math.PI * i) / n,
      p = x + r * Math.cos(a),
      q = spring + r * Math.sin(a)
    stone(
      w,
      [
        [p, q, z],
        [u, v, z],
        [u, top, z],
        [p, top, z],
      ],
      colour,
      kind,
    )
    // Level at both ends, the lower one first.
    const rising = q > v
    const [x0, y0, x1, y1] = rising ? [u, v, p, q] : [p, q, u, v]
    plain(f, side, x0, y0, z, x0, y0, glass, x1, y1 + 1e-4, glass, x1, y1 + 1e-4, z)
    u = p
    v = q
  }
}
// A raised ring over an arch, with a keystone.
export function archivolt(f, x, r, width, spring, z, back, colour, key = true) {
  const n = r > 0.9 ? 10 : 8,
    out = r + width,
    under = tone(colour, 0.78)
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n,
      p = (t, q, d) => [x + q * Math.cos(t), spring + q * Math.sin(t), d]
    f.quad([p(a, r, z), p(b, r, z), p(b, out, z), p(a, out, z)], paint, colour, null, 0.95)
    // Level at both ends, the lower one first: the far version drops these.
    const [l, h] = Math.sin(b) > Math.sin(a) ? [a, b] : [b, a]
    if (Math.abs(Math.sin(b) - Math.sin(a)) < 1e-6) {
      f.quad([p(a, r, back), p(b, r, back), p(b, r, z), p(a, r, z)], paint, under)
      f.quad([p(a, out, back), p(b, out, back), p(b, out, z), p(a, out, z)], paint, colour)
      continue
    }
    f.quad([p(l, r, z), p(l, r, back), p(h, r, back), p(h, r, z)], paint, under)
    f.quad([p(l, out, z), p(l, out, back), p(h, out, back), p(h, out, z)], paint, colour)
  }
  if (key) shelf(f, x, 0.15, spring + r - 0.06, spring + out + 0.1, z + 0.06, back, colour)
}
// One window or balcony door behind the face.
export function sash(f, q, colour, kind) {
  f.panel(q.x, q.lo, q.hi, glass, q.w, ink(f, colour), kind)
}
export function sill(f, x, w, y, z, colour) {
  shelf(f, x, w + 0.24, y - 0.1, y, z + 0.1, z, colour)
}
// Flat stone frame, 3 cm proud, 15 cm wide.
export function surround(f, q, z, colour, wide = 0.15) {
  const top = q.arch ? q.hi - q.w / 2 : q.hi
  for (const s of sides) f.panel(q.x + s * (q.w / 2 + wide / 2), q.lo, top, z + 0.03, wide, colour, paint)
  if (q.arch) return archivolt(f, q.x, q.w / 2, wide, top, z + 0.05, z, colour, false)
  shelf(f, q.x, q.w + wide * 2, q.hi, q.hi + 0.16, z + 0.05, z, colour)
}
// A straight or pointed hood on two small brackets.
export function hood(f, q, z, colour, pointed) {
  const y = q.hi + 0.34,
    w = q.w + 0.66
  shelf(f, q.x, w, y, y + 0.12, z + 0.26, z, colour)
  for (const s of sides) bracket(f, q.x + s * (q.w / 2 + 0.14), 0.07, y - 0.32, y, z + 0.2, z, colour)
  if (!pointed) return
  const a = q.x - w / 2,
    b = q.x + w / 2,
    top = y + 0.12 + w * 0.2
  f.quad(
    [
      [a, y + 0.12, z + 0.1],
      [b, y + 0.12, z + 0.1],
      [q.x, top, z + 0.1],
      [q.x, top, z + 0.1],
    ],
    paint,
    tone(colour, 0.93),
  )
  for (const e of [a, b])
    f.quad(
      [
        [e, y + 0.12, z],
        [e, y + 0.12, z + 0.26],
        [q.x, top + 0.1, z + 0.26],
        [q.x, top + 0.1, z],
      ],
      paint,
      colour,
    )
}

// Flat pillar with base and capital.
export function pilaster(f, x, w, lo, hi, z, back, colour, kind, trim) {
  f.panel(x, lo, hi, z, w, colour, kind)
  cheek(f, x - w / 2, lo, hi, z, back, tone(colour, 0.86))
  cheek(f, x + w / 2, lo, hi, z, back, tone(colour, 0.86))
  shelf(f, x, w + 0.12, lo, lo + 0.3, z + 0.05, back, trim)
  capital(f, x, w, hi, z, back, trim)
}
export function capital(f, x, w, top, z, back, trim) {
  const a = w / 2 + 0.01,
    b = w / 2 + 0.13,
    lo = top - 0.42,
    hi = top - 0.12
  f.quad(
    [
      [x - a, lo, z + 0.02],
      [x + a, lo, z + 0.02],
      [x + b, hi, z + 0.13],
      [x - b, hi, z + 0.13],
    ],
    paint,
    trim,
  )
  for (const s of sides)
    f.quad(
      [
        [x + s * a, lo, back],
        [x + s * a, lo, z + 0.02],
        [x + s * b, hi, z + 0.13],
        [x + s * b, hi, back],
      ],
      paint,
      tone(trim, 0.86),
    )
  shelf(f, x, w + 0.34, hi, top, z + 0.17, back, trim)
}
// Half round column in front of a loggia. Five flat facets.
export function column(f, x, r, lo, hi, z, colour) {
  const n = 5
  for (let i = 0; i < n; i++) {
    const a = Math.PI - (Math.PI * i) / n,
      b = Math.PI - (Math.PI * (i + 1)) / n
    f.quad(
      [
        [x + r * Math.cos(a), lo, z + r * Math.sin(a)],
        [x + r * Math.cos(b), lo, z + r * Math.sin(b)],
        [x + r * 0.88 * Math.cos(b), hi - 0.3, z + r * 0.88 * Math.sin(b)],
        [x + r * 0.88 * Math.cos(a), hi - 0.3, z + r * 0.88 * Math.sin(a)],
      ],
      paint,
      colour,
    )
  }
  shelf(f, x, r * 2.5, lo, lo + 0.22, z + r * 1.25, 0.05, colour)
  capital(f, x, r * 1.8, hi, z + r * 0.8, 0.05, colour)
}

// Wrought iron: bars every 15 cm, a hand rail and a lower rail. style 1 swells
// out at the foot, style 2 has a row of crosses between the bars.
export function ironRail(f, x, y, w, d, back, colour, style, lengthwise = true, pitch = 0.155) {
  const n = Math.max(3, Math.round(w / pitch)),
    top = y + 1.02,
    belly = style === 1 ? 0.15 : 0
  const bar = (u, v) => {
    if (belly) {
      stake(f, u, y + 0.08, y + 0.42, v + belly * 0.55, v + belly, colour)
      stake(f, u, y + 0.42, top, v + belly, v, colour)
    } else stake(f, u, y + 0.08, top, v, v, colour)
  }
  for (let i = 0; i <= n; i++) {
    if (style === 2 && i % 4 === 2) continue
    bar(x + w * (i / n - 0.5), d)
  }
  if (style === 2) {
    const step = (w * 4) / n
    for (let u = x - w / 2 + step / 2; u < x + w / 2 - step / 3; u += step)
      for (const s of sides)
        f.quad(
          [
            [u - s * step * 0.24 - 0.012, y + 0.12, d + 0.01],
            [u - s * step * 0.24 + 0.012, y + 0.12, d + 0.01],
            [u + s * step * 0.24 + 0.012, top - 0.06, d + 0.01],
            [u + s * step * 0.24 - 0.012, top - 0.06, d + 0.01],
          ],
          paint,
          colour,
        )
  }
  f.panel(x, top, top + 0.05, d + 0.012, w + 0.04, colour, paint)
  f.panel(x, y + 0.08, y + 0.115, d + belly * 0.55 + 0.012, w, colour, paint)
  if (!lengthwise) return
  for (const s of sides) {
    const u = x + (s * w) / 2,
      m = Math.max(2, Math.round((d - back) / 0.17))
    for (let i = 0; i < m; i++) sideStake(f, u, y + 0.08, top, back + ((d - back) * (i + 0.5)) / m, colour)
    rail(f, u, top, top + 0.05, back, d, colour)
  }
}
function stake(f, u, lo, hi, z0, z1, colour) {
  plain(f, colour, u - 0.011, lo, z0, u + 0.011, lo, z0, u + 0.011, hi, z1, u - 0.011, hi, z1)
}
function sideStake(f, u, lo, hi, z, colour) {
  plain(f, colour, u, lo, z - 0.011, u, lo, z + 0.011, u, hi, z + 0.011, u, hi, z - 0.011)
}
function rail(f, u, lo, hi, back, z, colour) {
  plain(f, colour, u, lo, back, u, lo, z, u, hi, z, u, hi, back)
}
// Turned stone balusters between two posts, drawn by the wall material.
export function stoneRail(f, x, y, w, d, back, colour, lengthwise = true) {
  f.panel(x, y, y + 0.78, d - 0.05, w, colour, 45)
  shelf(f, x, w + 0.1, y + 0.78, y + 0.92, d + 0.03, d - 0.16, colour, false)
  if (!lengthwise) return
  for (const s of sides) {
    const u = x + (s * (w - 0.04)) / 2
    f.quad(
      [
        [u, y, back],
        [u, y, d],
        [u, y + 0.92, d],
        [u, y + 0.92, back],
      ],
      paint,
      tone(colour, 0.92),
    )
    f.panel(x + s * (w / 2 - 0.08), y, y + 0.8, d, 0.2, colour, paint)
  }
}
// A slab on two scrolls.
export function slab(f, x, y, w, d, back, colour, scrolls = true) {
  const a = x - w / 2,
    b = x + w / 2
  shelf(f, x, w, y - 0.17, y, d, back, colour)
  shelf(f, x, w - 0.14, y - 0.27, y - 0.17, d - 0.12, back, tone(colour, 0.94), false)
  if (scrolls) for (const u of [a + w * 0.16, b - w * 0.16]) bracket(f, u, 0.08, y - 0.72, y - 0.26, d - 0.22, back, colour)
}
