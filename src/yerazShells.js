import { deck } from './yerazGround.js'
import { level } from './yerazPlan.js'
import { base, storey, storeys, block, blockwork, cast, cover, flat, groundFloor, passages, ringSides, upperFloors } from './yerazHouses.js'

// 2/7 has its roof and part of its stone. 2/3 is still a concrete frame with
// block walls downstairs and orange formwork on its last wing.
const concrete = 0xb4b0a8,
  blocks = 0xaaa59c,
  shadow = 0x2b2826,
  timber = 0xb98a52,
  orange = 0xd9762a
export function scaffold(s, q, from, to, up) {
  const { f } = s,
    n = Math.round((to - from) / 2.5)
  for (let i = 0; i <= n; i++) {
    const x = from + ((to - from) * i) / n,
      g = s.grade(x)
    for (const z of [0.75, 1.75]) f.panel(x, g, up, z, 0.07, 0x9a9da0, 21)
    if (i === n) continue
    const m = x + (to - from) / n / 2,
      w = (to - from) / n
    for (let y = Math.ceil(g + 2.6); y < up; y += 2.1) {
      cover(f, [[m - w / 2, y, 0.7], [m + w / 2, y, 0.7], [m + w / 2, y, 1.8], [m - w / 2, y, 1.8]], timber)
      f.panel(m, y - 0.06, y + 0.02, 1.8, w, 0x8b6a41, 21)
      f.panel(m, y + 0.95, y + 1, 1.8, w, 0x9a9da0, 21)
    }
    // Green netting over most of the bays.
    if ((i * 5) % 7 < 5) f.panel(m, g + 4.6 + ((i * 3) % 4) * 2.1, up, 1.86, w, i % 2 ? 0x3f7d5b : 0x468864, 21)
  }
}
function pillar(b, x, z, lo, hi, w, tint, d = w) {
  const f = b.frame(x, z)
  for (const k of [-1, 1]) {
    f.panel(0, lo, hi, (k * d) / 2, w, tint, cast)
    f.quad([[(k * w) / 2, lo, -d / 2], [(k * w) / 2, lo, d / 2], [(k * w) / 2, hi, d / 2], [(k * w) / 2, hi, -d / 2]], cast, tint, [[0, lo / 6.1], [d / 6.9, lo / 6.1], [d / 6.9, hi / 6.1], [0, hi / 6.1]], 0.9)
  }
}
function rebar(b, x, z, y) {
  const f = b.frame(x, z)
  for (const [u, v] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]]) f.panel(u, y, y + 1.15, v, 0.035, 0x7a4630, 21)
}
// Bare block walls with open window holes and the edge of every slab.
function raw(s, q, from, to) {
  const { f, w, kinds } = s,
    B = q.base - deck + base
  if (from >= to) return
  f.panel(0, B + from * storey, B + to * storey, 0, w, blocks, blockwork)
  for (let j = from; j <= to; j++) f.panel(0, B + j * storey - 0.26, B + j * storey, 0.03, w, concrete, 21)
  if (w < 2.6) return
  for (const [i, x] of s.at.entries())
    for (let j = from; j < to; j++) {
      const y = B + j * storey,
        wide = kinds[i] === 'l' ? 2.5 : kinds[i] === 'f' ? 1.9 : 1.5
      f.panel(x, y + (kinds[i] === 'w' ? 0.84 : 0.06), y + 2.62, 0.02, wide, (i * 3 + j) % 7 === 0 ? 0x7d8d96 : shadow, 21)
      if ((i + j) % 5 === 1) f.panel(x, y + 1.02, y + 1.09, 0.05, wide, orange, 21)
    }
}
function rawGround(s, q) {
  const { f, w } = s,
    top = q.base - deck + base,
    low = q.low - deck - 0.6
  let from = -w / 2
  const span = (l, r, lo) => r - l > 0.02 && f.panel((l + r) / 2, lo, top, 0, r - l, blocks, blockwork)
  for (const g of s.gaps) {
    span(from, g.x - g.r, low)
    span(g.x - g.r, g.x + g.r, g.top)
    from = g.x + g.r
  }
  span(from, w / 2, low)
  f.panel(0, top - 0.3, top, 0.04, w, concrete, 21)
  if (w < 2.6) return
  for (const [i, x] of s.at.entries()) {
    if (s.gaps.some((g) => Math.abs(g.x - x) < g.r + 1.4) || i % 4 === 3) continue
    const y = q.base - deck
    f.panel(x, y + 0.9, y + 3.2, 0.02, 2.1, shadow, 21)
    f.panel(x - s.pitch / 2, y - 0.4, top, 0.05, 0.45, concrete, cast)
  }
}
export function topped(b, q) {
  const { outer, inner, all } = ringSides(b, q),
    y = q.base - deck + base + storey * storeys
  // Stone climbs the fronts from the south-west corner.
  const clad = [3, 6, 5, 1]
  outer.forEach((s, i) => {
    if (clad[i] > 2) groundFloor(s, { ...q, stage: 'new' })
    else rawGround(s, q)
    upperFloors(s, q, 0, clad[i])
    raw(s, q, clad[i], storeys)
  })
  for (const s of inner) {
    rawGround(s, q)
    raw(s, q, 0, storeys)
  }
  flat(b, q.outer, q.garden, y + 0.02, 0xa39f97, cast)
  for (const { f, w } of all) block(f, 0, y - 0.05, y + 0.95, 0.02, w, concrete, cast, -0.2)
  for (const s of outer)
    for (let k = 0; k < 5; k++) {
      const [x, z] = s.f.point((k / 4 - 0.5) * (s.w - 10), -7.5)
      if (k % 2) pillar(b, x, z, y, y + 2.9, 4.6, blocks, 3.4)
      else rebar(b, x, z, y)
    }
  passages(b, q, true)
  scaffold(outer[2], q, -36, -8, y - 4)
  scaffold(outer[3], q, -18, 20, y + 1)
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
export function frame(b, q) {
  const { outer, inner, all } = ringSides(b, q),
    B = q.base - deck + base
  for (const s of all) rawGround(s, q)
  passages(b, q, true)
  // The north-east wing stops two floors short of the others.
  const [ne, nw, sw, se] = q.outer,
    [gse, gsw, gnw, gne] = q.garden
  const north = 0.42,
    east = 0.55
  const part = [mix(ne, nw, north), nw, sw, se, mix(se, ne, east), mix(gse, gne, 0.42), gse, gsw, gnw, mix(gnw, gne, 0.6)]
  const short = ([x, z]) => {
    const u = (ne[0] - x) / (ne[0] - nw[0]),
      v = (se[1] - z) / (se[1] - ne[1])
    return u < north && v > east
  }
  const low = storeys - 2
  for (let j = 0; j <= storeys; j++) {
    const y = B + j * storey
    if (j <= low) {
      flat(b, q.outer, q.garden, y, 0xa8a49c, cast)
      flat(b, q.outer, q.garden, y - 0.26, 0xa09c95, cast)
    } else {
      flat(b, part, null, y, 0xa8a49c, cast)
      flat(b, part, null, y - 0.26, 0xa09c95, cast)
    }
  }
  for (const s of all) {
    const { f, w } = s,
      n = Math.max(1, Math.round(w / 5.6))
    for (let i = 0; i < n; i++) {
      const [m, k] = [((i + 0.5) / n - 0.5) * w, w / n]
      const here = short(f.point(m, -1)),
        top = here ? low : storeys
      const [x, z] = f.point((i / n - 0.5) * w + 0.4, -0.45)
      pillar(b, x, z, B - 0.3, B + (short([x, z]) ? low : storeys) * storey, 0.56, concrete)
      if ((i + n) % 2) rebar(b, x, z, B + (short([x, z]) ? low : storeys) * storey)
      if (!s.inner) {
        const [u, v] = f.point((i / n - 0.5) * w + 2.6, -7.6)
        pillar(b, u, v, B - 0.3, B + (short([u, v]) ? low : storeys) * storey, 0.5, 0xa5a199)
      }
      for (let j = 0; j <= top; j++) {
        const y = B + j * storey
        f.panel(m, y - 0.27, y, 0.015, k + 0.02, 0xc3bfb6, cast)
        if (j === top) continue
        // Block walls follow the frame upwards, floor by floor.
        if (j < 3 && (i * 5 + j * 3) % 7 < 5 - j) {
          f.panel(m, y, y + storey - 0.27, -0.3, k - 0.5, blocks, blockwork)
          f.panel(m, y + 0.85, y + 2.5, -0.27, 1.7, shadow, 21)
        } else for (const h of [0.55, 1.05]) f.panel(m, y + h, y + h + 0.045, -0.12, k, orange, 21)
      }
      if (here) {
        // Formwork boards and props for the next lift of concrete.
        const y = B + low * storey
        if (i % 3 !== 2) f.panel(m, y - 0.1, y + 3, -0.2, k - 0.35, i % 2 ? orange : 0xe08a35, 21)
        for (let r = -2; r <= 2; r++) f.panel(m + (r * k) / 5, y - 0.1, y + 3.05, -0.14, 0.07, 0x5f4a36, 21)
        f.panel(m, y + 1.35, y + 1.47, -0.13, k, 0x5f4a36, 21)
      }
    }
  }
  // Stair and lift cores stand a floor above the slabs.
  for (const [s, x] of [[outer[1], 0], [outer[2], -18], [outer[2], 20], [outer[0], 14]]) {
    const [u, v] = s.f.point(x, -8.2)
    pillar(b, u, v, level(u, v) - deck, B + storeys * storey + 3.1, 5.2, 0xaaa69e, 5.6)
  }
}
