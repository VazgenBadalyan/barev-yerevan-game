// Parts of small houses, all in the frame of one wall: x along it, y up, z out
// of it. Everything is a flat panel in the mesh of the masonry. A box costs
// twelve triangles even where one sees two of its sides, a panel two.
import { layout, windowCode } from '../wallCode.js'
const paint = 21
// Stone, tin and boards repeat every 6.9 m along the wall and 6.1 m upwards.
export const across = 1 / 6.9,
  upwards = 1 / 6.1
const k = across,
  m = upwards

// A level surface. Two millimetres of slope make it count as a narrow strip,
// which panelIndex.js leaves out from 120 m on. Tower balconies keep theirs.
export function level(f, x0, x1, z0, z1, y, tint, shade = 1, slope = 0.002) {
  f.quad([[x0, y - slope, z0], [x1, y - slope, z0], [x1, y, z1], [x0, y, z1]], paint, tint, null, shade)
}
// A panel that stands at a right angle to the wall.
export function cheek(f, x, z0, z1, lo, hi, tint, kind = paint, shade = 1) {
  const glass = kind >= 48 && kind < 57
  const pts = [[x, lo, z0], [x, lo, z1], [x, hi, z1], [x, hi, z0]]
  if (glass) {
    // The size of the window goes with it, otherwise its sashes are tiny.
    const uv = [[0.004, 0.006], [0.996, 0.006], [0.996, 0.994], [0.004, 0.994]]
    return f.face(pts, windowCode(kind, z1 - z0, hi - lo, 0.7), tint, uv, shade)
  }
  // Balusters are counted, everything else is measured.
  const [u0, u1, v0, v1] = (kind > 43 && kind < 47 && layout(kind, z1 - z0, hi - lo)) || [z0 * k, z1 * k, lo * m, hi * m]
  const uv = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]
  f.quad(pts, kind, tint, uv, shade)
}
// The visible sides of a bar or a slab: f front, t top, b underside, s ends.
export function slab(f, x, lo, hi, z0, z1, w, tint, sides = 'fbs', kind = paint) {
  const l = x - w / 2,
    r = x + w / 2
  if (sides.includes('f')) f.panel(x, lo, hi, z1, w, tint, kind)
  if (sides.includes('t')) level(f, l, r, z0, z1, hi, tint)
  if (sides.includes('b')) level(f, l, r, z0, z1, lo, tint, 0.62)
  if (sides.includes('s')) for (const e of [l, r]) cheek(f, e, z0, z1, lo, hi, tint, kind)
}
// A standing post or pipe, seen from the front and from both sides.
export const post = (f, x, lo, hi, z, t, tint) => {
  f.panel(x, lo, hi, z + t / 2, t, tint, paint)
  for (const s of [-1, 1]) cheek(f, x + (s * t) / 2, z - t / 2, z + t / 2, lo, hi, tint)
}

// One panel is a whole window, the colour is that of its frame.
export function pane(f, x, lo, hi, w, kind, frame, sill = 0, lintel = 0) {
  if (hi - lo < 0.4 || w < 0.35) return
  if (lintel) f.panel(x, hi, hi + 0.22, 0.02, w + 0.44, lintel, 37)
  f.panel(x, lo, hi, 0.045, w, frame, kind)
  if (!sill) return
  // One sloping strip, as sills of tin are. Being low, it is left out from afar.
  const r = w / 2 + 0.12
  f.quad([[x - r, lo - 0.1, 0.16], [x + r, lo - 0.1, 0.16], [x + r, lo + 0.01, 0.02], [x - r, lo + 0.01, 0.02]], paint, sill)
}
// A stone frame that stands out from the wall around a window.
export function surround(f, x, lo, hi, w, tint, t = 0.13) {
  const out = w + 2 * t
  f.panel(x, hi, hi + t * 1.3, 0.09, out + 0.1, tint, paint)
  level(f, x - out / 2 - 0.05, x + out / 2 + 0.05, 0, 0.09, hi, tint, 0.6)
  for (const s of [-1, 1]) {
    f.panel(x + s * (w / 2 + t / 2), lo, hi, 0.07, t, tint, paint)
    cheek(f, x + (s * w) / 2, 0.02, 0.07, lo, hi, tint, paint, 0.75)
  }
}
export function door(f, x, y, w, tint, plan, canopy = true) {
  const top = y + 2.14
  f.panel(x, y - 0.35, top + 0.09, 0.045, w + 0.18, 0x3a3631, paint)
  if (plan.leaf === 'wood') {
    // Two leaves of boards under a hundred coats of paint.
    f.panel(x, y + 0.03, top, 0.07, w, plan.wood, 43)
    f.panel(x, y + 0.03, top, 0.11, 0.035, 0x2f2a26, paint)
    for (const t of [0.5, 1.6]) f.panel(x, y + t, y + t + 0.09, 0.09, w - 0.06, plan.wood, paint, 0.8)
  } else if (plan.leaf === 'glass') {
    f.panel(x, y + 0.03, top, 0.07, w, plan.frame, plan.glass)
    f.panel(x, y + 0.03, y + 0.62, 0.09, w, plan.frame, paint)
  } else {
    // Two pressed fields and a long handle, as on most steel doors.
    f.panel(x, y + 0.03, top, 0.07, w, tint, paint)
    for (const [lo, hi] of [[0.24, 0.98], [1.18, 1.94]]) f.panel(x, y + lo, y + hi, 0.09, w - 0.34, tint, paint, 0.7)
  }
  f.panel(x + plan.flip * (w / 2 - 0.1), y + 0.94, y + 1.24, 0.11, 0.035, 0xcfcac0, paint)
  slab(f, x, y - 0.35, y + 0.03, 0, 0.42, w + 0.4, 0x8d8880, 'ft')
  if (!canopy) return
  // Steep enough to show its tin to somebody who stands in front of it.
  const h = y + 2.7,
    e = y + 2.36,
    r = w / 2 + 0.25
  f.quad(
    [[x - r, h, 0.02], [x + r, h, 0.02], [x + r, e, 0.78], [x - r, e, 0.78]],
    42, plan.tin, [[(x - r) * k, 0], [(x + r) * k, 0], [(x + r) * k, 0.13], [(x - r) * k, 0.13]],
  )
  f.panel(x, e - 0.07, e + 0.01, 0.78, 2 * r, plan.tin, paint, 0.8)
  for (const s of [-1, 1]) f.quad([[x + s * r, e - 0.05, 0], [x + s * r, e - 0.05, 0.78], [x + s * r, e, 0.78], [x + s * r, h, 0]], paint, plan.tin, null, 0.75)
}
// Two leaves of sheet steel in an angle iron frame. One of them has the small
// door that the family uses every day.
export function gate(f, x, y, w, h, tint, flip = 1) {
  const top = y + h
  f.panel(x, y - 0.35, top + 0.08, 0.045, w + 0.2, 0x34322f, paint)
  f.panel(x, y + 0.05, top, 0.07, w - 0.02, tint, 42)
  for (const t of [0, h * 0.52, h - 0.09]) f.panel(x, y + 0.05 + t, y + 0.13 + t, 0.09, w - 0.02, tint, paint, 0.8)
  f.panel(x, y + 0.05, top, 0.115, 0.05, 0x2a2826, paint)
  const u = x + (flip * w) / 4
  for (const s of [-1, 1]) f.panel(u + s * 0.4, y + 0.1, y + 1.95, 0.09, 0.028, 0x2a2826, paint)
  f.panel(u, y + 1.93, y + 1.96, 0.09, 0.8, 0x2a2826, paint)
  f.panel(u + flip * 0.32, y + 0.95, y + 1.1, 0.112, 0.08, 0xc9c4b8, paint)
}
// Rolled or swinging garage door in one colour.
export function garage(f, x, y, w, h, tint) {
  f.panel(x, y - 0.35, y + h + 0.1, 0.045, w + 0.2, 0x45423e, paint)
  f.panel(x, y + 0.03, y + h, 0.07, w, tint, 42)
  f.panel(x, y + h * 0.5, y + h * 0.5 + 0.06, 0.09, w, tint, paint, 0.8)
}
// Rails: 'sheet' and 'boards' are closed, 'stone' has balusters, 'iron' is open.
export function rail(f, x0, x1, y, z, kind, tint, back = 0) {
  const w = x1 - x0,
    x = (x0 + x1) / 2,
    h = 0.95
  if (kind === 'iron') {
    for (const t of [0.06, h]) {
      f.panel(x, y + t - 0.02, y + t + 0.03, z, w, tint, paint)
      for (const e of [x0, x1]) cheek(f, e, back, z, y + t - 0.02, y + t + 0.03, tint)
    }
    const n = Math.min(22, Math.round(w / 0.24))
    for (let i = 0; i <= n; i++) f.panel(x0 + (i * w) / n, y + 0.08, y + h, z, 0.03, tint, paint)
    for (const e of [x0, x1])
      for (const t of [0.36, 0.7]) cheek(f, e, z * t - 0.015, z * t + 0.015, y + 0.08, y + h, tint)
    return
  }
  const mat = kind === 'stone' ? 45 : kind === 'boards' ? 43 : 42
  f.panel(x, y, y + h - 0.1, z, w, tint, mat)
  for (const e of [x0, x1]) cheek(f, e, back, z, y, y + h - 0.1, tint, mat, 0.9)
  slab(f, x, y + h - 0.1, y + h, z - 0.12, z + 0.05, w + 0.08, tint, 'ft')
}
// A balcony that the family has closed: apron, glass on three sides and a lid
// of tin that falls to the street.
export function veranda(f, x0, x1, lo, hi, z, plan, apron) {
  const w = x1 - x0,
    x = (x0 + x1) / 2,
    sill = lo + 0.92,
    [kind, tint] = apron
  const white = plan.glass === 48 || plan.glass === 50
  const mat = white ? 53 : 54,
    frame = white ? 0xefefeb : plan.wood
  level(f, x0, x1, 0, z, lo, 0x8c877e, 0.55)
  f.panel(x, lo, lo + 0.16, z + 0.03, w + 0.06, plan.trim, paint)
  f.panel(x, lo + 0.16, sill, z, w, tint, kind)
  f.panel(x, sill, hi, z, w, frame, mat)
  for (const e of [x0, x1]) {
    cheek(f, e, 0, z, lo, sill, tint, kind, 0.92)
    cheek(f, e, 0, z, sill, hi, frame, mat, 0.9)
  }
  slab(f, x, sill - 0.04, sill + 0.03, z, z + 0.08, w + 0.1, frame, 'ft')
  lid(f, x0 - 0.14, x1 + 0.14, hi + 0.26, hi, z + 0.2, plan.tin)
}
// A strip of roofing tin that leans against the wall.
export function lid(f, x0, x1, high, low, z, tint) {
  f.quad([[x0, high, 0], [x1, high, 0], [x1, low, z], [x0, low, z]], 42, tint, [
    [x0 * k, 0], [x1 * k, 0], [x1 * k, z * m], [x0 * k, z * m],
  ])
  f.panel((x0 + x1) / 2, low - 0.09, low + 0.01, z, x1 - x0, tint, paint, 0.85)
}
// Things that households screw to a wall.
export function aircon(f, x, y) {
  slab(f, x, y, y + 0.54, 0.08, 0.36, 0.78, 0xe4e1d8, 'ftbs')
  const c = x - 0.12,
    u = y + 0.27,
    r = 0.2
  // The fan is an octagon: a square with a strip above and below it.
  const e = r * 0.42
  f.panel(c, u - e, u + e, 0.38, 2 * r, 0x55595a, paint)
  for (const s of [-1, 1])
    f.quad([[c - r, u + s * e, 0.38], [c + r, u + s * e, 0.38], [c + e, u + s * r, 0.38], [c - e, u + s * r, 0.38]], paint, 0x55595a)
  f.panel(c, u - 0.02, u + 0.02, 0.4, 2 * r, 0xc9c6bd, paint)
}
// The gas comes along the wall above the doors and goes down once. Real pipes
// are round: two faces, a light one and a dark one, look like that.
export function gas(f, x0, x1, y, down, foot, tint) {
  const bar = (x, w, lo, hi) => {
    f.panel(x, lo, hi, 0.17, w, tint, paint)
  }
  bar((x0 + x1) / 2, x1 - x0, y - 0.03, y + 0.03)
  level(f, x0, x1, 0.11, 0.17, y - 0.03, tint, 0.55)
  bar(down, 0.06, foot, y)
  cheek(f, down + 0.03, 0.11, 0.17, foot, y, tint, paint, 0.7)
  slab(f, down, foot + 0.95, foot + 1.3, 0, 0.225, 0.32, 0x9da09b, 'fts')
}
export function gutter(f, x, lo, hi) {
  f.panel(x, lo, hi, 0.15, 0.09, 0x9fa19f, paint)
  for (const s of [-1, 1]) cheek(f, x + s * 0.045, 0.06, 0.15, lo, hi, 0x7f8280)
}
// Satellite dishes look south. Their mouth is below the plate, so the plate itself
// stands nearly upright, with an arm that holds the receiver before it.
export function dish(f, x, y, z, arm) {
  const south = f.cos
  if (south < 0.25) return
  const r = 0.42
  // Axes of the plate: across, and up along the plate.
  const nx = -f.sin * 0.95,
    nz = south * 0.95,
    ny = 0.31
  const l = Math.hypot(nx, nz)
  const across = [nz / l, 0, -nx / l],
    up = [(-nx * ny) / l, l, (-nz * ny) / l]
  const at = (a, d = 0) => {
    const c = Math.cos(a) * r,
      s = Math.sin(a) * r
    return [x + across[0] * c + up[0] * s + nx * d, y + up[1] * s + ny * d, z + across[2] * c + up[2] * s + nz * d]
  }
  const ring = (i) => at((i * Math.PI) / 4 + 0.39)
  // The upper half of the bowl lies in its own shade.
  f.quad([ring(0), ring(1), ring(2), ring(3)], paint, 0xb4b3ae)
  f.quad([ring(0), ring(3), ring(4), ring(7)], paint, 0xc6c5bf)
  f.quad([ring(4), ring(5), ring(6), ring(7)], paint, 0xd2d1ca)
  const low = -Math.PI / 2
  f.quad([at(low - 0.05, 0.02), at(low + 0.05, 0.02), at(low * 0.98 + 0.05, 0.5), at(low * 0.98 - 0.05, 0.5)], paint, 0x5f6160)
  if (arm) cheek(f, x, 0, z, y - 0.09, y - 0.04, 0x7b7d7b)
}
// Washing over a rail or on a line below it.
const cloths = [0xe9e7e0, 0xd8dde2, 0x8fa5bd, 0xb9524a, 0xe9e7e0, 0x4f5b70, 0xd9c18a, 0x7d8f78, 0xc99aa0]
export function washing(f, x0, x1, y, z, seed) {
  const n = Math.min(6, Math.round((x1 - x0) / 0.62))
  for (let i = 0; i < n; i++) {
    const r = (seed * (i + 3) * 7.31) % 1
    if (r < 0.2) continue
    f.panel(x0 + ((i + 0.5) * (x1 - x0)) / n, y - 0.42 - r * 0.42, y, z, 0.3 + r * 0.24, cloths[Math.floor(seed * 97 + i * 5) % 9], paint, 0.9)
  }
}
