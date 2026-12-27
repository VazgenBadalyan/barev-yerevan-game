// Eaves, gables and tin roofs of small houses. A wall draws the part of the
// roof above it. Real roofs here reach half a metre over the wall and throw a
// line of shade on it, which is most of what one sees of them from the street.
import { across, cheek, level, pane, slab, upwards } from './lowParts.js'
import { dice } from './lowPlan.js'
import { mended } from './lowQuarter.js'
const paint = 21,
  tin = 42
const under = 0x6d5b4b

// Point of the map in the frame of the wall.
const local = (f, { x, z }) => [
  (x - f.X) * f.cos - (z - f.Z) * f.sin,
  (x - f.X) * f.sin + (z - f.Z) * f.cos,
]
// Does the outline turn outwards at this end of the wall?
function outward(building, f, at) {
  const { pts } = building,
    n = pts.length,
    [X, Z] = f.point(at, 0)
  let i = 0,
    best = Infinity
  for (let j = 0; j < n; j++) {
    const d = (pts[j].x - X) ** 2 + (pts[j].z - Z) ** 2
    if (d < best) [best, i] = [d, j]
  }
  // The next corner along the outline lies behind this wall, or in front of it.
  return [pts[(i + 1) % n], pts[(i + n - 1) % n]].every((p) => local(f, p)[1] < 0.3)
}

export function roofEdge(q) {
  const { f, w, top, building, plan, k: side } = q,
    { roof } = plan
  const half = w / 2
  if (roof.shape === 'hip' || roof.shape === 'gable') {
    const i = (side - roof.first + 4) % 4,
      hip = roof.shape === 'hip',
      y = top + 0.075,
      high = y + roof.pitch
    const [a, b] = roof.ends.map((p) => local(f, p)).sort((u, v) => u[0] - v[0])
    const o = 0.46,
      g = 0.3
    if (i % 2 === 0) {
      const run = -(a[1] + b[1]) / 2
      // All four sides end at one height: the gutter runs around the house.
      const low = y - (o * roof.pitch) / Math.max(run, hip ? half + a[0] : 0),
        e = hip ? o : g,
        r = hip ? 0 : g
      const slope = [[-half - e, low, o], [half + e, low, o], [b[0] + r, high, b[1]], [a[0] - r, high, a[1]]]
      cover(f, slope, plan.tin)
      if (plan.quarter) mended(f, slope, plan.tin, (n) => dice(plan.id + side, n))
      edge(f, -half - e, half + e, low, o, half, plan)
      return
    }
    // The end of a hip, or a gable of the same stone as the wall.
    const run = -a[1]
    const low = y - (o * roof.pitch) / Math.max(half, hip ? run : 0)
    if (hip) {
      const p = i === 1 ? local(f, roof.ends[1]) : local(f, roof.ends[0])
      cover(f, [[-half - o, low, o], [half + o, low, o], [p[0], high, p[1]], [p[0], high, p[1]]], plan.tin)
      edge(f, -half - o, half + o, low, o, half, plan)
      return
    }
    const mid = (i === 1 ? local(f, roof.ends[1]) : local(f, roof.ends[0]))[0]
    gable(f, [[-half, top], [half, top], [mid, high - 0.04], [mid, high - 0.04]], q)
    for (const s of [-1, 1]) verge(f, [s * (half + o), low], [mid, high], g, plan.tin)
    attic(f, mid, top, high - top, q)
    return
  }
  if (roof.shape === 'sheet') {
    const v = (x, z) => roof.across(...f.point(x, z))
    const a = v(-half, 0),
      b = v(half, 0)
    const cuts = [-half, half]
    if ((a - roof.ridge) * (b - roof.ridge) < 0) cuts.splice(1, 0, -half + (w * (roof.ridge - a)) / (b - a))
    const flat = Math.abs(a - b) < 0.35 * w,
      o = flat ? 0.42 : 0.26
    const ends = [outward(building, f, -half) ? o : 0, outward(building, f, half) ? o : 0]
    const y = (x, z) => top + 0.03 + roof.height(v(x, z))
    for (let i = 1; i < cuts.length; i++) {
      const l = cuts[i - 1],
        r = cuts[i],
        L = i === 1 ? l - ends[0] : l,
        R = i === cuts.length - 1 ? r + ends[1] : r
      if (y(l, 0) > top + 0.12 || y(r, 0) > top + 0.12)
        gable(f, [[l, top], [r, top], [r, y(r, 0) - 0.03], [l, y(l, 0) - 0.03]], q)
      const yl = y(L, o),
        yr = y(R, o)
      cover(f, [[L, yl, o], [R, yr, o], [r, y(r, -0.1), -0.1], [l, y(l, -0.1), -0.1]], roof.tint)
      f.quad([[L, yl - 0.13, o], [R, yr - 0.13, o], [R, yr, o], [L, yl, o]], paint, roof.tint, null, 0.8)
      if (i === 1 && cuts.length > 2) attic(f, r, top, y(r, 0) - top, q)
      if (flat) f.quad([[L, yl - 0.11, o], [R, yr - 0.11, o], [r, yr - 0.11, 0], [l, yl - 0.11, 0]], paint, under, null, 0.7)
    }
    return
  }
  if (roof.shape === 'other' && plan.quarter && !/[FX]/.test((building.roofSurvey ?? building.earlierRoof)?.[0] ?? 'F')) {
    // Tin over boards that nobody cut to one length.
    const o = 0.34 + 0.22 * dice(plan.id + side, 62),
      l = -half - (outward(building, f, -half) ? o : 0),
      r = half + (outward(building, f, half) ? o : 0),
      y = top - 0.05 - 0.1 * dice(plan.id + side, 63)
    cover(f, [[l, y, o], [r, y, o], [half, top + 0.1, -0.04], [-half, top + 0.1, -0.04]], plan.tin)
    f.panel((l + r) / 2, y - 0.09, y, o, r - l, plan.tin, paint, 0.7)
    f.quad([[l, y - 0.08, o], [r, y - 0.08, o], [half, top - 0.1, 0], [-half, top - 0.1, 0]], paint, under, null, 0.7)
    return
  }
  if (roof.shape === 'other') return slab(f, 0, top - 0.02, top + 0.1, 0, 0.2, w + 0.1, plan.trim, 'fb')
  // A flat roof: the edge of the concrete slab, or a low parapet with a coping.
  if (plan.design === 'raw' || plan.design === 'old' || plan.design === 'lane') {
    slab(f, 0, top - 0.1, top + 0.09, -0.3, 0.3, w + 0.5, 0xa29d94, 'ftb', 37)
    for (const e of [-1, 1]) cheek(f, e * (half + 0.25), 0, 0.3, top - 0.1, top + 0.09, 0xa29d94)
  } else {
    f.panel(0, top, top + 0.42, 0, w, plan.wall, Math.floor(q.kind))
    slab(f, 0, top + 0.42, top + 0.52, -0.22, 0.13, w + 0.26, plan.trim, 'ftb')
    level(f, -half, half, -0.02, -0.2, top + 0.41, plan.trim)
  }
}
function cover(f, pts, tint) {
  const run = Math.hypot(pts[0][1] - pts[3][1], pts[0][2] - pts[3][2]) * upwards
  f.quad(pts, tin, tint, pts.map(([x], i) => [x * across, i < 2 ? 0 : run]))
}
// Gutter board and the boards below the eaves.
function edge(f, l, r, y, o, half, plan) {
  f.panel((l + r) / 2, y - 0.13, y, o, r - l, plan.tin, paint, 0.8)
  f.quad([[l, y - 0.12, o], [r, y - 0.12, o], [half, y - 0.115, 0], [-half, y - 0.115, 0]], paint, under, null, 0.7)
}
function gable(f, pts, { plan, side }) {
  f.quad(
    pts.map(([x, y]) => [x, y, 0.025]),
    side ? plan.kind : plan.backKind,
    side ? plan.wall : plan.back,
    pts.map(([x, y]) => [x * across, y * upwards]),
  )
}
// A small window or a hatch of boards under the ridge.
function attic(f, x, top, high, { plan }) {
  const n = dice(plan.id, 60)
  if (high < 1.15 || n < 0.25) return
  const h = Math.min(0.8, high * 0.46)
  if (n < 0.6) f.panel(x, top + 0.16, top + 0.16 + h, 0.05, 0.7, plan.wood, 43)
  else pane(f, x, top + 0.16, top + 0.16 + h, 0.74, plan.glass, plan.frame)
}
function verge(f, [x0, y0], [x1, y1], z, tint) {
  f.quad([[x0, y0 - 0.15, z], [x1, y1 - 0.15, z], [x1, y1, z], [x0, y0, z]], paint, tint, null, 0.85)
}
