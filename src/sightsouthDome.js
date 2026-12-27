import { PI } from './engine.js'

// The outside of Saint Gregory Cathedral, measured from photos: arms as long
// sloping wedges that lean against an octagonal drum, bays with folded roofs
// between them, and two chapels with small lanterns beside the bell tower.
// Local frame of cathedralPlan.js, 0 is the court on the hill.
// Every photo shows a warm sandy stone, never white: in full sun the game makes
// a tone much lighter, so these are darker than they look on the wall. After
// "Saint Gregory the Illuminator Cathedral, Yerevan (2026).jpg" (Petar Milosevic, CC BY-SA 4.0)
// and "2014 Erywan, Katedra sw. Grzegorza Oswieciciela (05).jpg" (Marcin Konsek, CC BY-SA 4.0).
export const tuff = 0xb27752,
  bright = 0xbc8561,
  shaded = 0xa06e4b,
  slab = 0x8c674d,
  pane = 0x2b2a2c
export const crossing = -64
// Heights over the court, for the tests too.
export const dome = { apothem: 11, foot: 36, sill: 42.8, lintel: 49, eave: 49.5, peak: 54.7, apex: 61.4 }
export const chapel = { x: 19.53, z: -22.08, a: 9.26, b: 11.4, cut: 4.9, eave: 17.6, foot: 22.6 }
export const belfry = { apothem: 5.6, foot: 21.6, sill: 25.9, lintel: 28.8, eave: 29.1, peak: 31.7, apex: 36.4 }
const both = [-1, 1]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const times = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const unit = (a) => {
  const l = Math.hypot(...a) || 1
  return a.map((v) => v / l)
}
// A flat piece with three or four corners, seen from outside against the clock.
// The courses of the stone follow the slope.
export function facet(f, pts, tint = tuff, kind = 32, shade = 1) {
  const n = unit(times(sub(pts[1], pts[0]), sub(pts[2], pts[0])))
  const along = Math.abs(n[1]) > 0.999 ? [1, 0, 0] : unit([n[2], 0, -n[0]])
  const up = times(n, along)
  const uv = pts.map((p) => [dot(p, along) / 6.9, dot(p, up) / 6.1])
  if (pts.length === 3) {
    pts = [...pts, pts[2]]
    uv.push(uv[2])
  }
  f.quad(pts, kind, tint, uv, shade)
}
// An upright block without top and back: front and two sides.
function pier(f, x, lo, hi, z, w, d, tint = tuff) {
  f.panel(x, lo, hi, z, w, tint, 32)
  for (const s of both) {
    const u = x + (s * w) / 2,
      a = [u, lo, z],
      b = [u, lo, z - d],
      c = [u, hi, z - d],
      e = [u, hi, z]
    facet(f, s > 0 ? [a, b, c, e] : [b, a, e, c], shaded)
  }
}
// The octagon with its gables and the folded stone roof.
export function octagon(f, q, lights, cross, height) {
  const n = 8,
    r = q.apothem,
    w = 2 * r * Math.tan(PI / n),
    R = r * 1.045,
    W = 2 * R * Math.tan(PI / n)
  for (let k = 0; k < n; k++) {
    const a = (2 * k * PI) / n,
      e = f.shift(-Math.sin(a) * r, Math.cos(a) * r, a)
    e.panel(0, q.foot, q.sill, 0, w, tuff, 32)
    e.box(shaded, 0, q.sill, 0.02, w + 0.1, 0.16, 0.34)
    // Slim lights lie deep between broad piers.
    e.panel(0, q.sill, q.eave, -0.09 * r, w * 0.96, pane, 21)
    const light = lights === 2 ? 0.15 * w : 0.2 * w
    const mid = lights === 2 ? 0.27 * w : 0
    const side = (w - light * lights - mid) / 2
    for (const s of both) {
      pier(e, s * (w / 2 - side / 2), q.sill, q.eave, 0, side, 0.09 * r)
      if (r > 8) for (let j = 1; j < 3; j++) e.box(0x57483a, s * (mid / 2 + light / 2), q.sill + ((q.lintel - q.sill) * j) / 3, -0.08 * r, light, 0.12, 0.1, 0, false)
    }
    if (mid) pier(e, 0, q.sill, q.eave, 0, mid, 0.09 * r)
    // One gable a side, a little in front of the piers.
    const o = R - r
    e.quad([[-W / 2, q.lintel, o], [W / 2, q.lintel, o], [W / 2, q.eave, o], [-W / 2, q.eave, o]], 32, tuff)
    e.quad([[-W / 2, q.lintel, o], [-W / 2, q.lintel, -0.09 * r], [W / 2, q.lintel, -0.09 * r], [W / 2, q.lintel, o]], 21, 0x7d6549)
    facet(e, [[-W / 2, q.eave, o], [W / 2, q.eave, o], [0, q.peak, o]], tuff)
    const rise = q.peak - q.eave,
      slope = Math.atan2(rise, W / 2),
      long = Math.hypot(rise, W / 2)
    for (const s of both)
      for (const [j, tint] of [[0, bright], [1, shaded]])
        e.box(tint, (s * W) / 4 - s * j * 0.02 * r * Math.sin(slope), (q.eave + q.peak) / 2 - j * 0.045 * r, o + (0.03 - j * 0.014) * r, long * (1 - 0.03 * j), 0.042 * r, 0.075 * r, -s * slope)
    const top = [0, q.apex, -r],
      peak = [0, q.peak + 0.03 * r, o + 0.04 * r]
    facet(e, [[-W / 2, q.eave + 0.02 * r, o], peak, top], slab, 32, 0.96)
    facet(e, [peak, [W / 2, q.eave + 0.02 * r, o], top], slab, 32, 0.96)
  }
  f.box(0x57524a, 0, q.apex + 0.02 * r, 0, 0.09 * r, 0.09 * r, 0.09 * r)
  cross(f, q.apex, height)
}
// A wall between two points of the plan with a cornice, for the bays.
function edge(f, p, q, lo, hi, tint = tuff) {
  const e = f.shift((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(q[1] - p[1], q[0] - p[0]))
  const w = Math.hypot(q[0] - p[0], q[1] - p[1])
  e.panel(0, lo, hi, 0, w, tint, 32)
  e.box(shaded, 0, hi - 0.2, 0.06, w + 0.3, 0.42, 0.62)
  return [e, w]
}
const mirror = (sx, sz) => ([x, z]) => [x * sx, crossing + z * sz]
// Corners of a bay, counted from the front round to the side arm.
export const bay = [[9, 27.5], [26.4, 27.5], [31, 18.6], [25.9, 8.9]]
const bayEave = 21
export function vessel(f, { arch, cross }) {
  const c = f.shift(0, crossing)
  octagon(c, dome, 2, cross, 5.6)
  const half = 8.9
  const slope = 0.715,
    line = (d) => Math.min(38.4, 38.4 - (d - 10.4) * slope)
  // North, south and east arm: a wedge with a broad pier at its end.
  for (const [turn, end] of [[-PI / 2, 30.9], [PI / 2, 30.9], [PI, 34.4]]) {
    const e = c.shift(0, 0, turn)
    const roof = (x, d) => [x, line(d), d]
    facet(e, [roof(-half, end), roof(half, end), roof(half, 10.4), roof(-half, 10.4)], slab)
    facet(e, [roof(-half, 10.4), roof(half, 10.4), [half, 38.4, 8], [-half, 38.4, 8]], slab)
    for (const s of both) {
      const side = [[s * half, -2, end], [s * half, -2, 8], [s * half, 38.4, 8], [s * half, 38.4, 10.4], [s * half, line(end), end]]
      const [p, q, r, t, u] = side
      const order = (list) => (s > 0 ? list : [...list].reverse())
      facet(e, order([p, q, r, t]), tuff)
      facet(e, order([p, t, u]), tuff)
      // The rim of the slope catches the light.
      const deep = end - 10.4,
        rim = Math.hypot(deep, deep * slope)
      e.quad([[s * half - 0.28, line(10.4) + 0.3, 10.4], [s * half + 0.28, line(10.4) + 0.3, 10.4], [s * half + 0.28, line(end) + 0.3, end], [s * half - 0.28, line(end) + 0.3, end]], 32, bright, [[0, 0], [0.08, 0], [0.08, rim / 6.1], [0, rim / 6.1]])
      for (const k of both) {
        const x = s * half + k * 0.28
        const strip = [[x, line(end) - 0.2, end], [x, line(10.4) - 0.2, 10.4], [x, line(10.4) + 0.3, 10.4], [x, line(end) + 0.3, end]]
        e.quad(k > 0 ? strip : [strip[1], strip[0], strip[3], strip[2]], 32, tuff)
      }
    }
    const top = line(end)
    pier(e, 0, -2, top + 1.1, end + 0.05, 2 * half + 0.5, 2.6)
    e.panel(0, -2, top + 1.1, end - 2.55, 2 * half + 0.5, tuff, 32)
    e.box(bright, 0, top + 1.2, end - 1.25, 2 * half + 0.9, 0.24, 2.9)
    pier(e, 0, -2, top + 2.9, end + 0.75, 8.2, 3.6)
    facet(e, [[-4.1, top + 2.9, end + 0.75], [4.1, top + 2.9, end + 0.75], [4.1, top + 2.9, end - 2.85], [-4.1, top + 2.9, end - 2.85]], bright)
    // A tall blind niche with the light above the door, a cross cut in the stone.
    arch(e, 0, 0.1, 3.5, 1.5, end + 0.8, bright, 0x4a3222)
    arch(e, 0, 7.4, 14.6, 1.9, end + 0.8, bright, 0x39332e)
    for (const [w, h] of [[0.55, 4.4], [2.6, 0.55]]) e.box(shaded, 0, h > 1 ? top - 2.2 : top - 1.5, end + 0.82, w, h, 0.16)
    for (const s of both) for (const [lo, hi] of [[2.2, 6.4], [9.2, 14.4]]) e.panel(s * 6.6, lo, hi, end + 0.07, 0.9, pane, 21)
  }
  // The bays between the arms.
  for (const sx of both)
    for (const sz of both) {
      const at = mirror(sx, sz)
      const ring = bay.map(at)
      const tip = at([9, 9])
      const p3 = ([x, z], y) => [x, y, z]
      for (let i = 0; i < 3; i++) {
        // Seen from outside the wall has to run to the right.
        const [p, q] = sx * sz > 0 ? [ring[i], ring[i + 1]] : [ring[i + 1], ring[i]]
        const [e, w] = edge(f, p, q, -2, bayEave)
        facet(f, [p3(p, bayEave), p3(q, bayEave), p3(tip, 34)], slab, 32, 0.98)
        if (i === 0 && sz > 0) continue
        arch(e, 0, 1.6, 13.4, Math.min(2.1, w * 0.2), 0.02, shaded, 0x97795a)
        for (const [lo, hi] of [[2.6, 5.6], [9, 13.2]]) for (const s of both) e.panel(s * 0.62, lo, hi, 0.09, 0.72, pane, 21)
        e.box(bright, 0, 14.05, 0.2, 3.1, 0.3, 0.42)
      }
    }
  // The western arm lies lower between two sloping ribs, towards the gallery.
  const front = 27.45
  const rib = (d) => 38.4 - (d - 10.4) * 0.8
  for (const s of both) {
    const [a, b] = s > 0 ? [9.1, 10.6] : [-10.6, -9.1]
    facet(c, [[a, rib(front), front], [b, rib(front), front], [b, rib(10.4), 10.4], [a, rib(10.4), 10.4]], bright)
    for (const x of [a, b]) {
      const strip = [[x, 20, front], [x, 20, 10.4], [x, rib(10.4), 10.4], [x, rib(front), front]]
      facet(c, x === b ? strip : [strip[1], strip[0], strip[3], strip[2]], tuff)
    }
    c.panel((a + b) / 2, 17, rib(front), front, 1.5, tuff, 32)
    const top = [0, 37.2, 10.4],
      foot = [s * 9.1, 23.9, front],
      back = [s * 9.1, 34.4, 10.4]
    facet(c, s > 0 ? [foot, back, top] : [back, foot, top], slab)
  }
  facet(c, [[-9.1, 23.9, front], [9.1, 23.9, front], [0, 37.2, 10.4]], slab)
  c.panel(0, 17, 23.9, front, 18.2, tuff, 32)
  c.panel(0, 19.6, 21.6, front + 0.03, 1.1, pane, 21)
}
// The flat roof over the gallery with its ring of blue glass.
export function gallery(f) {
  const [lo, hi] = [-37.6, -9.2]
  facet(f, [[-10.4, 20.2, hi], [10.4, 20.2, hi], [10.4, 20.2, lo], [-10.4, 20.2, lo]], slab)
  for (const s of both) f.box(bright, s * 10.2, 20.42, (lo + hi) / 2, 0.55, 0.6, hi - lo)
  const n = 8
  for (let k = 0; k < n; k++) {
    const a = (2 * k * PI) / n,
      e = f.shift(-Math.sin(a) * 4.6, -22 + Math.cos(a) * 4.6, a)
    const w = 4.6 * 0.8284,
      v = 2.1 * 0.8284
    e.box(0x8d8474, 0, 20.55, -0.12, w, 0.72, 0.24)
    e.quad([[-w / 2, 20.9, 0], [w / 2, 20.9, 0], [v / 2, 22.5, -2.5], [-v / 2, 22.5, -2.5]], 21, 0x4d7fa6)
    for (const s of both) e.box(0x4a4f52, (s * w) / 2, 20.95, 0, 0.12, 0.2, 0.12, 0, false)
  }
  f.box(0xc9bca8, 0, 22.6, -22, 3.6, 0.5, 3.6)
}
// One of the two chapels beside the tower.
export function sideChapel(f, s, { arch, portal, cross }) {
  const { a, b, cut, eave, foot } = chapel
  const e = f.shift(s * chapel.x, chapel.z)
  const ring = [[-a + cut, b], [a - cut, b], [a, b - cut], [a, -b + cut], [a - cut, -b], [-a + cut, -b], [-a, -b + cut], [-a, b - cut]]
  const r = belfry.apothem,
    w = r * Math.tan(PI / 8)
  const inner = [[-w, r], [w, r], [r, w], [r, -w], [w, -r], [-w, -r], [-r, -w], [-r, w]]
  for (let k = 0; k < 8; k++) {
    const p = ring[k],
      q = ring[(k + 1) % 8],
      u = inner[k],
      v = inner[(k + 1) % 8]
    // The ring runs from left to right on every side when seen from outside.
    const [g, wide] = edge(e, p, q, -1.8, eave)
    facet(e, [[p[0], eave, p[1]], [q[0], eave, q[1]], [v[0], foot, v[1]], [u[0], foot, u[1]]], slab)
    if (k % 2) {
      arch(g, 0, 3.4, 10.4, 1.95, 0.03, tuff, 0x8f7354)
      for (const [lo, hi] of [[4.3, 6.9], [8.6, 11.4]]) for (const t of both) g.panel(t * 0.5, lo, hi, 0.08, 0.62, pane, 21)
      g.box(bright, 0, 12.9, 0.16, wide * 0.8, 0.24, 0.3)
    } else if (k === 2 || k === 6) {
      for (const x of [-3.9, 0, 3.9]) for (const [lo, hi] of [[2.6, 5.2], [8.4, 12.2]]) g.panel(x, lo, hi, 0.04, 0.95, pane, 21)
      g.box(bright, 0, 13.3, 0.12, wide * 0.7, 0.24, 0.24)
    }
  }
  // The front with its door steps out, a carved cross over the slit window.
  const n = e.shift(0, b)
  pier(n, 0, -1.8, eave + 1.1, 1.05, 7.4, 1.6)
  facet(n, [[-3.9, eave + 1.1, 1.3], [3.9, eave + 1.1, 1.3], [w, foot + 0.05, r - b], [-w, foot + 0.05, r - b]], slab)
  for (const t of both) facet(n, t > 0 ? [[3.9, eave + 1.1, 1.3], [3.9, eave, 0], [w, foot, r - b]] : [[-3.9, eave, 0], [-3.9, eave + 1.1, 1.3], [-w, foot, r - b]], slab)
  n.box(shaded, 0, eave + 0.95, 1.12, 7.8, 0.36, 0.5)
  arch(n, 0, 0.22, 2.5, 1.5, 1.12, bright)
  portal(n, 0, 0.17, 2.4, 1.22, 1.19)
  for (let i = 0; i < 3; i++) n.box(shaded, 0, 0.15 - i * 0.055, 1.6 + i * 0.32, 4, 0.14, 0.45)
  n.panel(0, 6.9, 10.2, 1.08, 0.95, pane, 21)
  for (const [wide, y] of [[3.6, 5.3], [2.5, 5.75], [1.2, 6.2]]) n.box(tuff, 0, y, 1.1, wide, 0.42, 0.26)
  for (const [x, y, wide, high] of [[0, 13.2, 1.7, 5.2], [0, 13.4, 4.1, 2.2]]) n.box(tuff, x, y, 1.08 - 0.02 * (wide > 2), wide, high, 0.24)
  octagon(e, belfry, 1, cross, 3)
}
