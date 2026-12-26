import { Color } from 'three'
import { apron, glazedSide, glazing, laundry, sheetPaint } from './types/sovietParts.js'

// Balconies of the hand made fronts. The drawings ask for a slab and a row of boxes
// as bars, the same bars in the whole city. Here the row becomes the ironwork of
// this house, the slab gets a moulded edge and stone brackets, and the people who
// live there leave their washing, their flowers and their glass on it.
const sides = [-1, 1]
const inks = new Map()
export function ink(hex) {
  let c = inks.get(hex)
  if (!c) inks.set(hex, (c = new Color(hex)))
  return c
}
const stir = (n) => {
  n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d)
  n = Math.imul(n ^ (n >>> 12), 0x297a2d39)
  return (n ^ (n >>> 15)) >>> 0
}

// A bar from one height to another that ends level: panelIndex.js leaves it out in
// the distance.
function lean(pen, x, y, X, Y, z, Z, t, c) {
  const u = t / 2
  pen.quad([[x - u, y, z], [x + u, y, z], [X + u, Y, Z], [X - u, Y, Z]], 21, c)
}
const upright = (pen, x, lo, hi, z, c, t = 0.022) => pen.face(x - t / 2, x + t / 2, lo, hi, z, 21, c)

// Five patterns. The first is what the poorer houses have.
export function railing(pen, l, r, lo, hi, z, c, style, high = 0) {
  const wide = r - l
  // Up on the sixth floor a bar is as wide as a dot of the screen. Half as many, a
  // little wider, look the same.
  if (high > 17) {
    const n = Math.max(3, Math.round(wide / 0.27))
    for (let i = 0; i <= n; i++) upright(pen, l + (wide * i) / n, lo, hi, z, c, 0.036)
    return
  }
  let n = Math.max(3, Math.round(wide / 0.145))
  if (style === 0) {
    for (let i = 0; i <= n; i++) upright(pen, l + (wide * i) / n, lo, hi, z, c)
  } else if (style === 1) {
    // Bowed out at the foot, so that one can stand at the rail with a coat on.
    n = Math.max(3, Math.round(wide / 0.17))
    const mid = lo + (hi - lo) * 0.42
    for (let i = 0; i <= n; i++) {
      const x = l + (wide * i) / n
      lean(pen, x, lo, x, mid, z + 0.03, z + 0.14, 0.022, c)
      lean(pen, x, mid, x, hi, z + 0.14, z, 0.022, c)
    }
  } else if (style === 2) {
    // A band of lozenges under the hand rail.
    const band = hi - 0.24
    n = 2 * Math.max(2, Math.round(wide / 0.29))
    for (let i = 0; i <= n; i++) upright(pen, l + (wide * i) / n, lo, i % 2 ? band : hi, z, c)
    pen.face(l, r, band - 0.014, band + 0.014, z + 0.004, 21, c)
    const s = wide / n
    for (let i = 0; i < n; i += 2) {
      const x = l + s * (i + 1),
        m = (band + hi) / 2
      for (const k of sides) {
        lean(pen, x, band, x + k * s * 0.8, m, z, z, 0.018, c)
        lean(pen, x + k * s * 0.8, m, x, hi, z, z, 0.018, c)
      }
    }
  } else if (style === 3) {
    // Crosses between groups of bars.
    const fields = Math.max(1, Math.round(wide / 0.86)),
      s = wide / fields
    for (let i = 0; i < fields; i++) {
      const a = l + s * i
      for (const t of [0, 0.12, 0.24, 0.76, 0.88]) upright(pen, a + s * t, lo, hi, z, c)
      lean(pen, a + s * 0.24, lo, a + s * 0.76, hi, z, z, 0.024, c)
      lean(pen, a + s * 0.76, lo, a + s * 0.24, hi, z + 0.004, z + 0.004, 0.024, c)
      pen.face(a + s * 0.45, a + s * 0.55, (lo + hi) / 2 - 0.05, (lo + hi) / 2 + 0.05, z + 0.012, 21, c)
    }
    upright(pen, r, lo, hi, z, c)
  } else {
    // Rays of a sun in every field, the favourite of the welders here.
    const fields = Math.max(1, Math.round(wide / 1.15)),
      s = wide / fields
    for (let i = 0; i < fields; i++) {
      const m = l + s * (i + 0.5)
      upright(pen, l + s * i, lo, hi, z, c, 0.03)
      for (const t of [-0.5, -0.32, -0.16, 0, 0.16, 0.32, 0.5]) lean(pen, m + t * s * 0.16, lo, m + t * s * 0.96, hi, z, z, 0.02, c)
      pen.face(m - s * 0.1, m + s * 0.1, lo, lo + 0.1, z + 0.006, 21, c)
    }
    upright(pen, r, lo, hi, z, c, 0.03)
  }
}

// Bars in front of a window on the ground floor.
function grille(pen, l, r, lo, hi, z, c, style) {
  const wide = r - l,
    m = (l + r) / 2
  for (const y of style < 2 ? [lo + (hi - lo) * 0.2, lo + (hi - lo) * 0.8] : [lo, hi]) pen.face(l - 0.02, r + 0.02, y - 0.012, y + 0.012, z + 0.006, 21, c)
  if (style < 2) {
    const n = Math.max(4, Math.round(wide / 0.15))
    for (let i = 0; i <= n; i++) upright(pen, l + (wide * i) / n, lo, hi, z, c, 0.018)
    return
  }
  if (style === 2) {
    for (const t of [0.1, 0.32, 0.54, 0.76, 1]) for (const k of sides) lean(pen, m + k * 0.04 * t, lo, m + (k * wide * t) / 2, hi, z, z, 0.018, c)
    for (const k of sides) lean(pen, m + k * 0.06, lo, m + (k * wide) / 2, lo + (hi - lo) * 0.55, z, z, 0.022, c)
    upright(pen, m, lo, hi, z, c, 0.018)
    for (const k of sides) upright(pen, m + (k * wide) / 2, lo, hi, z, c)
    return
  }
  const n = Math.max(2, Math.round(wide / 0.42)),
    s = wide / n,
    rows = Math.max(2, Math.round((hi - lo) / (s * 1.35))),
    t = (hi - lo) / rows
  for (let i = 0; i < n; i++)
    for (let j = 0; j < rows; j++) {
      const a = l + s * i,
        y = lo + t * j
      lean(pen, a, y, a + s, y + t, z, z, 0.018, c)
      lean(pen, a + s, y, a, y + t, z, z, 0.018, c)
    }
}

// The bars at the end of a balcony stand at 45 degrees: one sees them from the street
// and from below the balcony.
function side(pen, x, lo, hi, z, c, hand, right) {
  const m = Math.max(2, Math.round(z / 0.17)),
    u = right ? -0.012 : 0.012
  for (let i = 1; i < m; i++) {
    const v = (z * i) / m
    pen.quad([[x - 0.012, lo, v - u], [x + 0.012, lo, v + u], [x + 0.012, hi, v + u], [x - 0.012, hi, v - u]], 21, c)
  }
  if (!hand) return
  pen.cheek(x, hi - 0.05, hi, 0, z, 21, c)
  pen.shelf(x - 0.03, x + 0.03, hi, 0, z, 21, c)
  pen.cheek(x, lo, lo + 0.035, 0, z, 21, c)
}
const dim = (hex) => (hex >> 16) + ((hex >> 8) & 255) + (hex & 255) < 270
const key = (o) => Math.round(o.z * 50) * 65536 + Math.round(o.y * 12)
// Finds the rows of bars among the boxes of a wall. Two balconies side by side are two
// rows, even if hardly a hand fits between them.
export function barRows(boxes, slabs = []) {
  const groups = new Map()
  for (const o of boxes) {
    if (o.gone || o.roll || o.z < 0.12 || o.z > 2.4) continue
    if (o.w > 0.13 || o.d > 0.13 || o.h < 0.45 || o.h > 3) continue
    if (o.z < 0.42 && o.w > 0.06) continue
    const k = key(o),
      g = groups.get(k)
    if (g) g.push(o)
    else groups.set(k, [o])
  }
  const out = []
  for (const g of groups.values()) {
    if (g.length < 4) continue
    g.sort((a, b) => a.x - b.x)
    let from = 0
    for (let i = 1; i <= g.length; i++) {
      if (i < g.length && g[i].x - g[i - 1].x < 0.62) {
        const a = g[i - 1].x,
          b = g[i].x,
          foot = g[i].y - g[i].h / 2
        if (!slabs.some((o) => o.x + o.w / 2 > a && o.x + o.w / 2 < b && Math.abs(o.y - foot) < 0.4)) continue
      }
      if (i - from >= 4 && g[i - 1].x - g[from].x > 0.55) out.push(g.slice(from, i))
      from = i
    }
  }
  return out
}
const stone = (hex) => {
  const r = hex >> 16,
    g = (hex >> 8) & 255
  return r > 120 && g > 90
}

export function balconies(f, pen, house, look, boxes, foot) {
  const own = stir((house.id | 0) + 77),
    tall = (house.floors ?? 1) >= 3
  const style = [0, 0, 1, 2, 2, 3, 4][own % 7],
    bars = (own >>> 8) & 3
  const slabs = boxes.filter((o) => !o.gone && !o.roll && o.w > 0.9 && o.h > 0.05 && o.h < 0.32 && o.d > 0.45 && o.d < 2.2 && o.z - o.d / 2 < 0.14 && o.z + o.d / 2 > 0.45)
  const found = []
  for (const h of look.holes) if (h.grille != null) grille(pen, h.l - 0.04, h.r + 0.04, h.lo + 0.02, h.hi + 0.05, h.front + 0.07, ink(h.grille), bars)
  // Sides of a rail made of one iron plate.
  for (const o of boxes) {
    if (o.gone || o.roll || o.w > 0.1 || o.h < 0.6 || o.h > 1.25 || o.d < 0.35 || o.z - o.d / 2 > 0.2 || !dim(o.color)) continue
    o.gone = true
    side(pen, o.x, o.y - o.h / 2, o.y + o.h / 2, o.z + o.d / 2, ink(o.color), true, o.x > (slabs.find((q) => Math.abs(q.x - o.x) < q.w / 2 + 0.1 && Math.abs(q.y - o.y) < 1.2)?.x ?? 0))
  }
  for (const g of barRows(boxes, slabs)) {
    const a = g[0],
      l = a.x,
      r = g.at(-1).x,
      lo = a.y - a.h / 2,
      hi = a.y + a.h / 2,
      z = a.z
    if (a.h > 1.35 && z > 0.42) continue
    for (const o of g) o.gone = true
    const c = ink(a.color)
    if (z < 0.42) {
      grille(pen, l, r, lo, hi, z, c, bars)
      continue
    }
    // Turned balusters: of stone, or of painted wood on the old verandas.
    const heavy = (a.w > 0.07 && stone(a.color)) || (!stone(a.color) && !dim(a.color))
    const deck = slabs.find((o) => Math.abs(o.x - (l + r) / 2) < 0.3 * o.w && Math.abs(o.y + o.h / 2 - lo) < 0.32)
    if (deck) deck.rail = true
    // Ornaments between the bars, thick middles of balusters: the pattern has its own.
    const ends = []
    for (const o of boxes) {
      if (o.gone || o.y < lo - 0.12 || o.y > hi + 0.16) continue
      if (Math.abs(o.z - z) < 0.09 && o.x > l - 0.1 && o.x < r + 0.1 && o.w < 0.3 && o.h < 0.32) o.gone = true
      else if (o.w < 0.15 && o.z < z && o.z > 0.02 && (Math.abs(o.x - l) < 0.28 || Math.abs(o.x - r) < 0.28)) {
        if (o.h > 0.4 && o.d < 0.13) o.gone = true
        ends.push(o)
      }
    }
    const rail = { l, r, lo, hi, z, c, heavy, deck, hex: a.color }
    found.push(rail)
    if (heavy) {
      const n = Math.max(1, Math.round((r - l) / 0.24)),
        k = pen.face(l, r, lo, hi, z, 45, c)
      pen.count(k, n)
      if (ends.length)
        for (const x of [l, r]) {
          const m = pen.cheek(x, lo, hi, 0.02, z, 45, c)
          pen.count(m, Math.max(1, Math.round(z / 0.24)))
        }
    } else rail.open = ends.length > 0
  }
  // Who lives here? Decided for the balcony, not for the drawing.
  const homes = found.filter((q) => q.deck && !q.heavy && q.z > 0.55 && q.r - q.l > 1.4)
  for (const q of found) {
    if (q.heavy) continue
    const n = stir(Math.imul(own, 7) + Math.round(q.l * 20) * 91 + Math.round(q.lo * 8) * 1973)
    if (tall && homes.length > 2 && homes.includes(q) && q.lo - foot > 2.6 && life(f, pen, look, boxes, slabs, q, n)) continue
    // From the fourth floor on nobody can see that the bars are bowed.
    railing(pen, q.l, q.r, q.lo, q.hi, q.z, q.c, style === 1 && q.lo - foot > 11 ? 0 : style, q.lo - foot)
    if (q.open) for (const x of [q.l, q.r]) side(pen, x, q.lo, q.hi, q.z, q.c, false, x === q.r)
  }
  for (const o of slabs) slab(pen, look, boxes, o)
}

// Front, a smaller step below it, underside and top. Two carved stones carry it.
function slab(pen, look, boxes, o) {
  const l = o.x - o.w / 2,
    r = o.x + o.w / 2,
    lo = o.y - o.h / 2,
    hi = o.y + o.h / 2,
    z = o.z + o.d / 2
  const c = look.fit(o.color, 0.5)
  o.gone = true
  const old = boxes.filter((q) => !q.gone && !q.roll && q.w < 0.3 && q.h > 0.12 && q.h < 0.7 && q.d > 0.25 && q.y < lo && q.y > lo - 0.7 && q.x > l - 0.05 && q.x < r + 0.05 && q.z < z)
  pen.face(l, r, lo, hi, z, 21, c)
  pen.shelf(l, r, hi, 0, z, 21, c)
  for (const x of [l, r]) pen.cheek(x, lo, hi, 0, z, 21, c, 0.85)
  if (!o.rail || !look.natural) {
    pen.shelf(l, r, lo, 0, z, 21, c, 0.55)
    // Black blocks under a slab look like holes in the wall. They are cast with it.
    for (const q of old) if (q.w > 0.1 && q.h < 0.4 && dim(q.color)) q.color = o.color
    return
  }
  const step = 0.11
  pen.shelf(l, r, lo, 0, z, 21, c, 0.6)
  pen.face(l + 0.07, r - 0.07, lo - step, lo, z - 0.1, 21, c, 0.82)
  pen.shelf(l + 0.07, r - 0.07, lo - step, 0, z - 0.1, 21, c, 0.5)
  for (const x of [l + 0.07, r - 0.07]) pen.cheek(x, lo - step, lo, 0, z - 0.1, 21, c, 0.7)
  for (const q of old) q.gone = true
  const at = old.length ? [...new Set(old.map((q) => q.x))] : [l + o.w * 0.17, r - o.w * 0.17]
  for (const x of at) bracket(pen, x, 0.085, lo - step - 0.42, lo - step, Math.max(0.24, z - 0.24), c)
}
function bracket(pen, x, r, lo, hi, z, c) {
  const foot = 0.07,
    mid = lo + (hi - lo) * 0.55
  pen.quad([[x - r, lo, foot], [x + r, lo, foot], [x + r, mid, z * 0.52], [x - r, mid, z * 0.52]], 21, c, 0.62)
  pen.quad([[x - r, mid, z * 0.52], [x + r, mid, z * 0.52], [x + r, hi - 0.06, z], [x - r, hi - 0.06, z]], 21, c, 0.8)
  pen.face(x - r, x + r, hi - 0.06, hi, z, 21, c, 0.95)
  for (const s of sides) {
    const u = x + s * r
    pen.quad([[u, lo, 0], [u, lo, foot], [u, mid, z * 0.52], [u, mid, 0]], 21, c, s < 0 ? 0.86 : 0.7)
    pen.quad([[u, mid, 0], [u, mid, z * 0.52], [u, hi, z], [u, hi, 0]], 21, c, s < 0 ? 0.86 : 0.7)
  }
}

// Something of the family. True when the rail is not needed any more.
function life(f, pen, look, boxes, slabs, q, n) {
  const roll = n % 100,
    { l, r, lo, hi, z } = q,
    x = (l + r) / 2,
    w = r - l + 0.04
  if (roll > 47) return false
  // The drawing has put something there already.
  if (boxes.some((o) => !o.gone && o !== q.deck && o.x > l && o.x < r && o.y > hi + 0.1 && o.y < hi + 1.4 && o.z > 0.3 && o.z < z + 0.5)) return false
  if (look.cloth.some((o) => o.r > l && o.l < r && o.lo < hi && o.hi > lo && o.z > z - 0.1 && o.z < z + 0.3)) return false
  const seed = n >>> 7
  if (roll < 13) {
    // Closed in, every household in its own way.
    const above = slabs.filter((o) => Math.abs(o.x - x) < 0.6 && o.y > hi + 0.9 && o.y < hi + 2.6).sort((a, b) => a.y - b.y)[0]
    const top = above ? above.y - above.h / 2 - (above.rail ? 0.11 : 0) : lo + 2.3
    if (top - hi < 1) return false
    apron(f, x, lo, hi, z, w, seed, { colour: look.stone.getHex(), kind: 21 })
    glazing(f, x, hi, top, z, w, seed)
    const c = ink(sheetPaint(seed))
    for (const a of [x - w / 2, x + w / 2]) {
      pen.cheek(a, lo, hi, 0, z, 21, c, 0.92)
      glazedSide(f, a, z, hi, top, seed)
    }
    if (!above) {
      const cap = ink(0x8b8f8d)
      pen.shelf(x - w / 2 - 0.08, x + w / 2 + 0.08, top + 0.02, 0, z + 0.12, 21, cap)
      pen.face(x - w / 2 - 0.08, x + w / 2 + 0.08, top - 0.03, top + 0.02, z + 0.12, 21, cap)
    }
    return true
  }
  if (roll < 23) {
    // A sheet of iron or cloth behind the bars.
    const c = ink(sheetPaint(seed)),
      kind = seed % 3 ? 42 : 21
    pen.face(l, r, lo + 0.05, hi - 0.06, z - 0.03, kind, c, 1, 0.95)
    for (const a of [l, r]) pen.cheek(a, lo + 0.05, hi - 0.06, 0, z - 0.03, 21, c, 0.88)
  } else if (roll < 34) laundry(f, x, hi + 0.03, z, w * 0.94, seed)
  else if (roll < 43) flowers(pen, x, hi, z, Math.min(w * 0.8, 1.7), seed)
  else if (w > 1.9) airUnit(pen, x + (seed & 1 ? 0.3 : -0.3) * w, lo + 0.42, z + 0.03, seed)
  return false
}
// The outdoor half of an air conditioner on two irons.
export function airUnit(pen, x, y, z, seed) {
  const c = ink([0xe4e2da, 0xd9d6cb, 0xe9e8e2, 0xcfccc0][(seed >>> 3) & 3]),
    a = z + 0.1,
    b = z + 0.4,
    l = x - 0.4,
    r = x + 0.4,
    lo = y - 0.27,
    hi = y + 0.27
  pen.face(l, r, lo, hi, b, 21, c)
  pen.shelf(l, r, hi, a, b, 21, c)
  pen.shelf(l, r, lo, a, b, 21, c, 0.5)
  for (const u of [l, r]) pen.cheek(u, lo, hi, a, b, 21, c, 0.82)
  // The round grille of the fan, eight sided.
  const p = (i, k) => [x - 0.09 + k * 0.23 * Math.cos((i * Math.PI) / 4 + 0.39), y + k * 0.23 * Math.sin((i * Math.PI) / 4 + 0.39), b + 0.021]
  const dark = ink(0x55595a)
  for (const i of [0, 3, 6]) pen.quad([p(i, 0.02), p(i, 1), p(i + 1, 1), p(i + 2, 1)], 21, dark)
  pen.quad([p(0, 0.02), p(2, 1), p(3, 1), p(3, 0.02)], 21, dark)
  pen.quad([p(0, 0.02), p(5, 1), p(6, 1), p(6, 0.02)], 21, dark)
  for (const s of sides) pen.cheek(x + s * 0.26, lo - 0.05, lo, z, b, 21, ink(0x5a564e))
}
const pots = [0x964832, 0x815337, 0x8d8a82, 0xb98a6f],
  leaves = [0x4c6231, 0x5f7a38, 0x3f5530],
  petals = [0xc2322b, 0xdf8780, 0xe8d6da, 0xd9a13a]
function flowers(pen, x, y, z, w, seed) {
  const c = ink(pots[seed & 3]),
    a = z + 0.03,
    b = z + 0.25,
    l = x - w / 2,
    r = x + w / 2
  pen.face(l, r, y - 0.18, y + 0.02, b, 21, c, 1)
  pen.shelf(l, r, y + 0.02, a, b, 21, ink(0x4a3b2e))
  for (const e of [l, r]) pen.cheek(e, y - 0.18, y + 0.02, a, b, 21, c, 0.8)
  const n = Math.round(w / 0.2)
  for (let i = 0; i < n; i++) {
    const s = stir(seed + i * 57),
      u = l + (w * (i + 0.5)) / n,
      h = 0.16 + (s % 5) * 0.045,
      t = 0.1 + ((s >>> 4) & 3) * 0.02,
      g = ink(leaves[(s >>> 6) % 3])
    lean(pen, u - 0.05, y, u - 0.05 + (((s >>> 9) & 3) - 1.5) * 0.06, y + h, a + 0.08, b - 0.02, t, g)
    if (s % 3 === 0) lean(pen, u, y + 0.02, u + 0.03, y - 0.24, b + 0.02, b + 0.08, 0.13, g)
    if (s % 3 === 1) pen.face(u - 0.05, u + 0.05, y + h - 0.03, y + h + 0.05, b, 21, ink(petals[(seed >>> 5) & 3]))
  }
}
