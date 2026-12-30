// Sasuntsi David from outside: the platform between its two tracks, one row of columns that
// widen upwards, the heavy roof of raw concrete with a long band of red tuff on both sides,
// and the two red houses at its ends. The hall one walks through is in metroDavid.js, with
// the same sizes. In here x points east, z south, y 0 is the floor of the platform.
import * as T from 'three'
import { phone } from './engine.js'
import { platform, rail, station } from './metroRailsPlan.js'
import { made, Pile } from './metroRailsKit.js'

const { hypot, cos, sin, PI, abs } = Math
const { plain, concrete, tuff, dark, lit, lamp, granite, marble, lattice, glass } = made
const red = { c: 0x84583f, k: tuff, s: 0.1 }, band = { c: 0x98694f, k: tuff, s: 0.05 }, cap = { c: 0x8d8d88, k: concrete, s: 0.95 }, roof = { c: 0x8a8a85, k: concrete, s: 0.96 }
const raw = { c: 0x77705f, k: concrete, g: 0.34 }, cells = { c: 0x8c8674, k: lattice, g: 0.3 }, stone = { c: 0xaaa79c, k: marble, g: 0.36 }, foot = { c: 0x6b3a30, k: granite, g: 0.3 }
const floor = { c: 0x74777a, k: granite, g: 0.32 }, meander = { c: 0x8a4a3c, k: granite, g: 0.32 }, edge = { c: 0xb7b7b2, k: granite, g: 0.26, s: 0.35 }, line = { c: 0xc0202a, k: plain, g: 0.26, s: 0.2 }
const side = { c: 0x7d776a, k: concrete }, white = { c: 0xe2e2dd, k: plain, g: 0.3 }, dim = { c: 0x20262a, k: glass }, grey = { c: 0x8a8a86, k: concrete, s: 0.9 }, iron = { c: 0x4a4038, k: plain, s: 0.2 }
const tube = { c: 0xeef4ff, k: lamp }, wood = { c: 0xb9803f, k: plain, g: 0.3 }, cream = { c: 0xcdbd96, k: plain, g: 0.3 }

export const size = { half: platform.half, long: 131, columns: Array.from({ length: 8 }, (_, i) => -42 + i * 12), north: [-65, -50], south: [52, 65], edge: 5.7, low: 3.55, top: 5.5, ceiling: 4.05 }
const { half, columns, north, south, low, top, ceiling } = size
const H = size.long / 2

function floors(p) {
  // Strips along the platform, from the west edge to the middle and back.
  const strips = [[half, half - 0.66, edge], [half - 0.66, half - 0.95, meander], [half - 0.95, half - 1.05, line]]
  for (const s of [-1, 1]) {
    for (const [a, b, look] of strips) {
      const w = Math.min(s * a, s * b), e = Math.max(s * a, s * b)
      p.quad([w, 0, H], [e, 0, H], [e, 0, -H], [w, 0, -H], look)
    }
    // The edge stands out over a wall in shadow.
    const q = [[s * half, -0.2, -H], [s * half, -0.2, H], [s * half, 0, H], [s * half, 0, -H]]
    p.quad(...(s < 0 ? q : q.reverse()), edge)
    const w = [[s * (half - 0.34), -1.7, -H], [s * (half - 0.34), -1.7, H], [s * (half - 0.34), -0.2, H], [s * (half - 0.34), -0.2, -H]]
    p.quad(...(s < 0 ? w : w.reverse()), side)
    const u = [[s * half, -0.2, H], [s * half, -0.2, -H], [s * (half - 0.34), -0.2, -H], [s * (half - 0.34), -0.2, H]]
    p.quad(...(s < 0 ? u : u.reverse()), side)
  }
  const m = half - 1.05
  let from = -H
  for (const z of [...columns, null]) {
    const a = z === null ? H : z - 1.9
    p.quad([-m, 0, a], [m, 0, a], [m, 0, from], [-m, 0, from], floor)
    if (z === null) break
    // Red and grey rectangles round every column.
    for (const [x0, x1, look] of [[-m, -2.2, floor], [-2.2, 2.2, meander], [2.2, m, floor]]) p.quad([x0, 0, z + 1.9], [x1, 0, z + 1.9], [x1, 0, a], [x0, 0, a], look)
    from = z + 1.9
  }
  for (const s of [-1, 1]) {
    const q = [[-half, -1.7, s * H], [half, -1.7, s * H], [half, 0, s * H], [-half, 0, s * H]]
    p.quad(...(s > 0 ? q : q.reverse()), side)
  }
}
function column(p, z) {
  const ring = (r, y) => Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * 2 * PI + PI / 6; return [r * cos(a), y, z + r * sin(a)] })
  const rings = [ring(0.6, 0), ring(0.6, 0.15), ring(0.52, 0.151), ring(0.95, 3), ring(1.35, ceiling)]
  for (let k = 0; k < rings.length - 1; k++)
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6
      p.quad(rings[k][j], rings[k][i], rings[k + 1][i], rings[k + 1][j], k < 2 ? foot : k === 2 ? stone : raw)
    }
  // Two arms carry the roof out to both edges, thinner towards the end.
  for (const s of [-1, 1]) {
    const w = 0.42, y0 = 3.05, y1 = 3.55, x0 = s * 0.7, x1 = s * 5.4
    const a = [[x0, y0, z + w], [x1, y1, z + w], [x1, ceiling, z + w], [x0, ceiling, z + w]], b = a.map(([x, y]) => [x, y, z - w])
    p.quad(...(s > 0 ? a : [a[1], a[0], a[3], a[2]]), raw)
    p.quad(...(s > 0 ? [b[1], b[0], b[3], b[2]] : b), raw)
    const u = [[x0, y0, z - w], [x1, y1, z - w], [x1, y1, z + w], [x0, y0, z + w]]
    p.quad(...(s > 0 ? u : u.reverse()), raw)
  }
}
function lights(p, z) {
  // A sunken rhombus between two columns with a tube along each of its sides.
  const a = 4.4, b = 2.7, y = ceiling - 0.02, q = [[0, y, z - a], [b, y, z], [0, y, z + a], [-b, y, z]]
  p.quad(...q, { c: 0x5a564c, k: concrete, g: 0.5 })
  q.forEach((from, i) => {
    const to = q[(i + 1) % 4], at = (t) => [from[0] + (to[0] - from[0]) * t, y - 0.1, from[2] + (to[2] - from[2]) * t]
    const m = at(0.5), l = hypot(to[0] - from[0], to[2] - from[2]) * 0.7, yaw = Math.atan2(-(to[0] - from[0]), to[2] - from[2])
    p.box(m[0], m[1], m[2], 0.09, 0.07, l, tube, { yaw, skip: 't' })
    p.box(m[0], m[1] + 0.07, m[2], 0.3, 0.1, l + 0.3, raw, { yaw, skip: 't' })
  })
}
function canopy(p, fine) {
  const a = north[1], b = H + 0.4
  for (const s of [-1, 1]) {
    const face = (x0, y0, x1, y1, z0, z1, look) => {
      // From outside: on the east side z runs to the left.
      const w = [[s * x0, y0, z1], [s * x0, y0, z0], [s * x1, y1, z0], [s * x1, y1, z1]]
      p.quad(...(s > 0 ? w : [w[1], w[0], w[3], w[2]]), look)
    }
    face(5.3, low, 5.86, top - 0.12, a, b, band)
    face(5.92, top - 0.12, 5.92, top + 0.04, a, b, cap)
    // Its lower side and the step up to the ceiling.
    const u = [[s * 4.9, low, a], [s * 5.3, low, a], [s * 5.3, low, b], [s * 4.9, low, b]]
    p.quad(...(s > 0 ? u : u.reverse()), raw)
    const v = [[s * 4.9, low, a], [s * 4.9, low, b], [s * 4.9, ceiling, b], [s * 4.9, ceiling, a]]
    p.quad(...(s < 0 ? v.reverse() : v), raw)
  }
  p.quad([-5.92, top + 0.04, b], [5.92, top + 0.04, b], [5.92, top + 0.04, a], [-5.92, top + 0.04, a], roof)
  p.quad([-4.9, ceiling, a], [4.9, ceiling, a], [4.9, ceiling, b], [-4.9, ceiling, b], fine ? cells : raw)
  // The southern end sticks out in steps, like a beak.
  p.box(0, (low + top) / 2, b + 0.05, 10.9, top - low, 0.3, band, { skip: 'n' })
  p.box(0, 4.75, b + 1.3, 9.2, 1.4, 2.4, band, { top: roof, skip: 'n' })
  p.box(0, 4.95, b + 3.1, 6.4, 0.95, 1.5, band, { top: roof, skip: 'n' })
}
function houses(p, fine) {
  for (const [z0, z1, high] of [[...north, 7.5], [...south, 6.9]]) {
    const z = (z0 + z1) / 2, d = z1 - z0
    // Narrow beside the trains, wider above them.
    p.box(0, 0.8, z, 2 * half - 0.12, 5, d, red, { skip: 'bt' })
    p.box(0, (3.3 + high) / 2, z, 11.9, high - 3.3, d, red, { skip: '', top: roof })
    p.box(0, high + 0.08, z, 12.1, 0.2, d + 0.2, cap)
  }
  const z = (north[0] + north[1]) / 2
  p.box(1.4, 8.35, z + 1, 4.6, 1.5, 7, grey)
  if (!fine) return
  for (const x of [0.2, 1.4, 2.6]) {
    p.rod([x, 9, z - 0.6], [x, 9.75, z - 0.6], 0.34, iron, 8)
    p.box(x, 9.8, z - 0.6, 0.9, 0.06, 0.9, iron, { skip: '' })
  }
  // The wheel of rays on the west side, dark metal on the red wall.
  const x = -6.02, y = 5.35
  for (const [r, q] of [[1.65, 1.53], [1.16, 1.08], [0.42, 0]]) p.disc(x - (r < 0.5 ? 0.08 : 0.05), y, z, r, iron, { axis: 'x', way: -1, n: 24, inner: q })
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * 2 * PI, from = i % 2 ? 0.4 : 0.42, to = i % 2 ? 1.1 : 1.56
    p.rod([x - 0.05, y + from * sin(a), z + from * cos(a)], [x - 0.05, y + to * sin(a), z + to * cos(a)], i % 2 ? 0.022 : 0.034, iron, 4)
  }
  // Small windows of the railway people in the southern house.
  for (const s of [-1, 1]) for (const o of [-3.4, 0, 3.4]) p.box(s * 5.96, 5.2, (south[0] + south[1]) / 2 + o, 0.05, 0.8, 1.1, dim, { skip: '' })
}
// The wall of glass before the escalators and the white one at the closed southern end.
function ends(p) {
  const a = north[1] + 0.02, b = south[0] - 0.02
  p.quad([-4.6, 0, a], [4.6, 0, a], [4.6, 3.5, a], [-4.6, 3.5, a], { c: 0x2a2420, k: lit })
  for (let i = 0; i <= 8; i++) p.box(-4.6 + i * 1.15, 1.75, a + 0.03, 0.08, 3.5, 0.1, white, { skip: 'bt' })
  for (const y of [0.1, 2.35, 3.46]) p.box(0, y, a + 0.03, 9.2, 0.09, 0.1, white, { skip: '' })
  for (const [x, c] of [[-1.7, 0x2f8f4e], [1.7, 0xc23a30]]) p.box(x, 2.12, a + 0.1, 0.62, 0.2, 0.03, { c, k: lamp }, { skip: '' })
  p.box(0, 1.7, b - 0.05, 9.4, 3.4, 0.1, white, { skip: 'bt' })
  for (const x of [-3, -1, 1.4, 3.2]) p.box(x, 2, b - 0.12, 1.3, 1.1, 0.06, dim, { skip: '' })
  p.box(-2, 1, b - 0.11, 0.9, 2, 0.06, dim, { skip: '' })
}
function things(p) {
  for (const [i, z] of columns.entries()) {
    if (i % 2) continue
    // Slats of yellow wood on two curled feet.
    const x = i % 4 ? 1.6 : -1.6
    for (let k = 0; k < 4; k++) p.box(x - 0.2 + k * 0.135, 0.46, z + 3.4, 0.115, 0.05, 1.8, wood, { skip: '' })
    for (const o of [-0.62, 0.62]) p.box(x, 0.22, z + 3.4 + o, 0.42, 0.44, 0.16, cream)
  }
  p.box(0.95, 0.95, 7.3, 0.75, 1.9, 0.8, { c: 0x1d1e21, k: plain, g: 0.3 })
  p.box(1.34, 1.1, 7.3, 0.02, 1.2, 0.56, { c: 0x9fb6c4, k: lamp }, { skip: '' })
  p.box(-1.2, 0.95, 19.4, 0.7, 1.9, 0.72, { c: 0xc8261c, k: plain, g: 0.3 })
  p.box(0, 0.5, 29.2, 0.2, 1, 0.2, { c: 0x4a3128, k: plain, g: 0.3 })
  for (const z of [-24, 0, 24]) {
    // Hanging boards of the station, plain white from this side of the fence.
    p.box(2.7, 2.95, z + 4, 0.14, 0.5, 1.6, { c: 0xeceae2, k: lamp }, { skip: '' })
    for (const o of [-0.6, 0.6]) p.rod([2.7, 3.2, z + 4 + o], [2.7, ceiling, z + 4 + o], 0.012, iron, 3)
  }
  p.box(-3.2, 2.7, south[0] - 0.4, 1.1, 0.34, 0.12, { c: 0x10141c, k: plain }, { skip: '' })
  for (const o of [-0.36, -0.2, 0, 0.16, 0.36]) p.box(-3.2 + o, 2.7, south[0] - 0.47, 0.09, 0.18, 0.01, { c: 0x7fb4ff, k: lamp, g: 1 }, { skip: '' })
}

export function stationShell(group, material) {
  const { x, z } = station.origin, y = rail(z) + platform.high
  let coarse = null, fine = null
  const build = (detail) => {
    const p = new Pile(x, z)
    p.into(x, y, z, station.angle)
    canopy(p, detail)
    houses(p, detail)
    if (detail) {
      floors(p)
      for (const c of columns) column(p, c)
      for (const c of columns.slice(1)) lights(p, c - 6)
      ends(p)
      things(p)
    } else p.box(0, -0.75, 0, 2 * half, 1.9, size.long, side, { top: floor })
    const o = new T.Mesh(p.done(), material)
    o.position.set(x, 0, z)
    o.receiveShadow = true
    o.castShadow = detail && !phone
    group.add(o)
    return o
  }
  return {
    get parts() { return [coarse, fine] },
    update(p) {
      const d = hypot(p.x - x, Math.max(0, abs(p.z - z) - H)), close = d < (phone ? 120 : 220)
      coarse ??= build(false)
      if (close) fine ??= build(true)
      if (fine) fine.visible = close
      coarse.visible = !close
    },
  }
}
