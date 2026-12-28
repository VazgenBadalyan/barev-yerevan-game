// The neighbours of the Saryan steps, by the photographs of 2024 and 2025:
// the kiosk and the tiled roof beside them, the bar at the top, the long
// retaining wall with its garages, Demirchyan 27/1 with the red attic and the
// House of Composers with its rotunda. x = t, z = 4.8 - s as in the plan.
import * as T from 'three'
import { tree } from './engine.js'
import { kinds } from './treeShapes.js'
import { band, balustrade, casement, ledge, opening, row } from './amiryanStone.js'
import { ac, dish } from './amiryanWest.js'
import { ribbon } from './saryanFronts.js'
import { beam, block, coping, crate, lay, steel } from './saryanKit.js'
import { fromSteps } from './saryanRise.js'
import { gapWalls, longWallParts, sideWalls, start, terraces } from './saryanStairPlan.js'
import { elevation } from './elevation.js'

const Z = (s) => start - s
const level = (s, t) => {
  const p = fromSteps(s, t)
  return elevation(p.x, p.z)
}
const under = (x, z) => level(start - z, x)
// A wall between two corners [x, z]; the street side is on the right of a → b
// seen from above. Its foot follows the ground.
function side(f, a, b) {
  const e = f.b.edge(a, b),
    w = e.width
  e.low = Math.min(under(...a), under(...b), under((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) - 0.7
  e.wall = (top, color, kind, from = e.low) => lay(e, [[-w / 2, from, 0], [w / 2, from, 0], [w / 2, top, 0], [-w / 2, top, 0]], kind, color)
  return e
}
function roof(f, ring, y, color, kind = 21) {
  const shape = ring.map(([x, z]) => new T.Vector2(x, z))
  for (const tri of T.ShapeUtils.triangulateShape(shape, [])) {
    let q = tri.map((i) => ring[i])
    if ((q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]) > 0) q = [q[0], q[2], q[1]]
    const p = q.map(([x, z]) => [x, y, z])
    f.quad([p[0], p[1], p[2], p[2]], kind, color, [p[0], p[1], p[2], p[2]].map((v) => [v[0] / 6.9, v[2] / 6.1]))
  }
}

// ------------------------------------------------------ the kiosk, 12/2 Saryan

const sandstone = 0xc79f78
function kiosk(f) {
  const x0 = -8.75, x1 = -4.42, z1 = Z(4.62), z0 = Z(9.4), h = 4.05
  block(f, x0, x1, 2.75, h, z0, z1, sandstone, 32)
  block(f, x0 - 0.05, x1 + 0.03, h, h + 0.09, z0 - 0.05, z1 + 0.05, 0x3f4a55, 21)
  block(f, x0, x1, 0, 2.75, z0, z1, sandstone, 32, 'rbl')
  const e = f.shift((x0 + x1) / 2, z1),
    w = x1 - x0
  for (const k of [-1, 1]) {
    const u = k * (w / 2 - 0.36)
    lay(e, [[u - 0.36, 0, 0], [u + 0.36, 0, 0], [u + 0.36, 2.75, 0], [u - 0.36, 2.75, 0]], 32, sandstone)
    // a lamp that shines up and down the pillar
    for (const [y, end, r, c, z] of [[1.9, 2.55, 0.27, 0xdc9a55, 0.012], [1.6, 0.95, 0.27, 0xdc9a55, 0.012], [1.9, 2.22, 0.1, 0xffc878, 0.03], [1.6, 1.28, 0.1, 0xffc878, 0.03]]) {
      const [lo, hi, a, b] = end > y ? [y, end, 0.05, r] : [end, y, r, 0.05]
      e.quad([[u - a, lo, z], [u + a, lo, z], [u + b, hi, z], [u - b, hi, z]], 31, c)
    }
    crate(e, 0xb98b45, u, 1.75, 0.07, 0.1, 0.36, 0.1)
  }
  // the open front with the oven room behind it
  const inner = w - 1.44
  block(f, x0 + 0.72, x1 - 0.72, 0.02, 2.75, z1 - 1.5, z1 - 1.48, 0x5a3b28, 21, 'f')
  for (const k of [-1, 1]) lay(e, [[(k * inner) / 2, 0, -1.5], [(k * inner) / 2, 0, 0], [(k * inner) / 2, 2.75, 0], [(k * inner) / 2, 2.75, -1.5]], 21, 0x7a4c2c)
  e.panel(0.55, 1.05, 2.3, -1.46, inner * 0.6, 0xd08a45, 31)
  e.panel(-inner * 0.31, 0.05, 2.15, -1.45, 0.86, 0x2e2320, 21)
  for (let i = 0; i < 11; i++) e.panel(-inner / 2 + 0.16 + i * 0.27, 2.32, 2.7 - (i % 3) * 0.09, -0.9, 0.07, i % 2 ? 0xd9a04f : 0x8e4b26, 21)
  for (const [u, y, a, b, c] of [[0.5, 1.3, 0.55, 0.05, 0xc08a56], [0.5, 1.42, 0.55, 0.05, 0xb67d48], [0.5, 1.54, 0.55, 0.05, 0xc79461], [1.15, 1.28, 0.36, 0.3, 0xa7322b]]) crate(e, c, u, y, -1.1, a, b, 0.4)
  crate(e, 0x4b3425, 0, 0.55, -0.34, inner, 1.08, 0.5)
  crate(e, 0xd7cdbc, 0, 1.11, -0.32, inner + 0.02, 0.05, 0.62)
  // the big white awning
  const a = w / 2 + 0.55,
    out = 1.45
  e.quad([[-a, 2.12, out], [a, 2.12, out], [a, 3.02, 0.02], [-a, 3.02, 0.02]], 21, 0xe6e4df)
  e.panel(0, 1.86, 2.13, out, 2 * a, 0xdcdad5, 21)
  e.quad([[-a, 2.12, out], [a, 2.12, out], [a, 1.88, 0.02], [-a, 1.88, 0.02]], 21, 0x9b8266)
  for (const k of [-1, 1]) e.quad([[k * a, 1.86, out], [k * a, 1.86, 0.02], [k * a, 3.02, 0.02], [k * a, 2.12, out]], 21, 0xcfcdc8)
  block(f, -6.4, -5.5, h, h + 0.5, Z(7.4), Z(6.6), 0x33383c, 42)
}

// ---------------------------------------------------- the house with the tiles

function tiled(f) {
  const x0 = -9.95, x1 = -4.42, a = 16, b = 27.7, low = 4.85, high = 8.3
  const y = (s) => low + ((s - a) / (b - a)) * (high - low)
  block(f, x0, x1, 0, low, Z(b), Z(a), 0xa98a72, 36, 'frl')
  const e = f.shift((x0 + x1) / 2, Z(a))
  for (const u of [-1.5, 1.3]) casement(e, u, 1.1, 1.3, 1.5, 0.02, u > 0 ? 2 : 5)
  f.quad([[x1, low, Z(a)], [x1, low, Z(b)], [x1, high, Z(b)], [x1, low, Z(a)]], 36, 0xa98a72)
  f.quad([[x0, low, Z(b)], [x0, low, Z(a)], [x0, high, Z(b)], [x0, high, Z(b)]], 36, 0xa98a72)
  // rows of grey tiles, every one a finger higher than the last
  const l0 = x0 - 0.25, l1 = x1 + 0.02, n = 24, m = 17, eaves = a - 0.45
  f.quad([[l0, y(eaves), Z(eaves)], [l1, y(eaves), Z(eaves)], [l1, y(b), Z(b)], [l0, y(b), Z(b)]], 21, 0x6b7681)
  for (let i = 0; i < n; i++) {
    const p = eaves + ((b - eaves) * i) / n,
      q = eaves + ((b - eaves) * (i + 1)) / n
    f.quad([[l0, y(p) + 0.02, Z(p)], [l1, y(p) + 0.02, Z(p)], [l1, y(p) + 0.075, Z(p)], [l0, y(p) + 0.075, Z(p)]], 21, 0x59636d)
    for (let k = 0; k < m; k++) {
      const l = l0 + ((l1 - l0) * k) / m,
        r = l + (l1 - l0) / m,
        c = l + (r - l) * 0.55
      f.quad([[l, y(p) + 0.07, Z(p)], [c, y(p) + 0.1, Z(p)], [c, y(q) + 0.05, Z(q)], [l, y(q) + 0.02, Z(q)]], 21, (i * 3 + k * 5) % 4 ? 0x8a959f : 0x828d98)
      f.quad([[c, y(p) + 0.1, Z(p)], [r, y(p) + 0.07, Z(p)], [r, y(q) + 0.02, Z(q)], [c, y(q) + 0.05, Z(q)]], 21, 0x76818b)
    }
  }
}

// ------------------------------------------- the bar and the vines at the top

function bar(f) {
  const x0 = -15.2, x1 = -6.8, a = 31, b = 43.2, y = 9.3, h = 12.1
  const dark = 0x33383d
  block(f, x0, x1, 8.1, 9.7, Z(b), Z(a), 0x77706b, 38, 'fl')
  block(f, x0, x1, 8.1, h - 0.2, Z(b), Z(b) + 0.2, dark, 42, 'b')
  block(f, x1 - 0.2, x1, 8.1, h, Z(b), Z(a) - 2.4, dark, 42, 'rf')
  block(f, x0, x0 + 0.2, 8.1, h, Z(b), Z(a) - 2.4, dark, 42, 'lf')
  block(f, x0 - 0.4, x1 + 0.4, h, h + 0.1, Z(b) - 0.3, Z(a) + 0.45, 0x5a4a3c, 42, 'frbltu')
  // the board behind the name of the bar, on the side of the lane
  block(f, x1 - 0.24, x1 + 0.02, h, h + 0.95, Z(40.7), Z(34.1), dark, 42, 'frblt')
  // the terrace is open to the street: warm wood, tables, bulbs on strings
  block(f, x0 + 0.2, x1 - 0.2, 9.7, h, Z(a) - 3.3, Z(a) - 3.2, 0xa8542b, 43, 'f')
  f.panel((x0 + x1) / 2, 10, 11.7, Z(a) - 3.18, 6.4, 0xd98a45, 31)
  for (let i = 0; i < 5; i++) f.panel(x0 + 1.5 + i * 1.4, 9.75, 11.9, Z(a) - 3.16, 0.12, 0x4a2c1e, 21)
  for (const x of [x0 + 0.15, -11, x1 - 0.15]) beam(f, [x, 9.6, Z(a) - 0.1], [x, h, Z(a) - 0.1], 0.12, 0.12, dark)
  beam(f, [x0, 10.55, Z(a) - 0.1], [x1, 10.55, Z(a) - 0.1], 0.06, 0.06, dark)
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 13; i++) {
      const u = i / 12,
        x = x0 + 0.4 + u * (x1 - x0 - 0.8),
        z = Z(a) - 0.4 - j * 1.1,
        v = h - 0.25 - 0.9 * u * (1 - u) * (1 + 0.3 * j)
      f.quad([[x - 0.045, v - 0.06, z], [x + 0.045, v - 0.06, z], [x + 0.045, v + 0.05, z], [x - 0.045, v + 0.05, z]], 31, 0xffd28a)
    }
  // the dark fence above the tiled roof; further left the vines cover all of it
  block(f, -8.3, -4.42, 7.4, 10.35, Z(29.32), Z(29.16), dark, 42, 'frblt')
  block(f, -14.4, -8.3, 6.4, 10, Z(29.3), Z(29.18), 0x3d4a30, 43, 'frblt')
}
// Everything green around the steps: t, s, height, kind (see treeShapes.js), how
// high it stands over the ground there. The leaves are those of the street trees.
const { ash, elm, scrub, bush } = kinds
export const greens = [
  // the tree of heaven at the foot: its crown hangs over the planters and the
  // edge of the steps
  [5.35, 2.05, 9.3, ash, 1.05, 1.45],
  // behind the kiosk; the landing at the top stays low, so that the rotunda is
  // seen from the street
  [-9.3, 12.7, 6.4, elm],
]
for (let i = 0; i < 15; i++) {
  // vines on the fence, and falling over it to the tiles
  const t = -14.1 + i * 0.72 + (i > 8 ? 0.2 : 0)
  greens.push([t, 29.75 + (i % 3) * 0.2, 1.75 + ((i * 7) % 5) * 0.16, i % 2 ? scrub : bush, 0.1 + (i % 4) * 0.12])
  if (i < 9) greens.push([t + 0.3, 28.75, 2 + ((i * 3) % 4) * 0.2, scrub, 7.1 + ((i * 5) % 4) * 0.35, 1, true])
}
for (const [t, s, h] of [[-3.9, 29.9, 2.1], [-3.4, 28.7, 1.3], [-2.8, 28.2, 0.9], [-2.7, 29.7, 1.1], [-3.9, 27.9, 0.9], [2.8, 28.3, 1.1], [3.6, 28.9, 1.4], [3.9, 27.9, 0.9], [2.7, 29.8, 1], [5.2, 27, 1.1], [5.8, 28.2, 1.3]]) greens.push([t, s, h, bush])
// low plants in the planters and in the two boxes on the left wall
terraces.forEach(([a, b, top], i) => {
  for (const [t, u, h] of [[5, 0.25, 0.62], [5.7, 0.7, 0.8], [6.4, 0.35, 0.66]])
    if (i) greens.push([t + ((i * 3) % 4) * 0.1, a + (b - a) * u, h + ((i * 5) % 3) * 0.08, i % 2 ? bush : scrub, top - 0.12, 1, true])
})
for (const i of [3, 4]) greens.push([-4.16, (sideWalls[i][0] + sideWalls[i][1]) / 2, 0.42, bush, sideWalls[i][2] + 0.2, 1, true])
// Trees and bushes of the yard above: t, s, height, kind.
const yardGreen = [
  [6.6, 45.6, 6.4, elm], [6.2, 53.6, 5.2, ash], [5.4, 65.8, 6.6, elm], [12.4, 66.9, 5.6, ash], [19.6, 64.6, 7, elm], [28.6, 63.4, 6, ash],
]
for (let i = 0; i < 7; i++) greens.push([8.2 - (i % 2) * 0.5, 41 + i * 2.1, 0.9 + (i % 3) * 0.25, i % 3 ? bush : scrub])
for (let i = 0; i < 9; i++) greens.push([3.4 + i * 3.7, 68.2 - i * 0.55, 0.8 + (i % 3) * 0.2, i % 2 ? bush : scrub])
export function plant() {
  for (const [t, s, h, kind] of yardGreen) {
    const { x, z } = fromSteps(s, t)
    tree(x, elevation(x, z) - 0.05, z, h, kind, t, true)
  }
  for (const [t, s, h, kind, y = 0, wide = 1, bare] of greens) {
    const { x, z } = fromSteps(s, t)
    const one = tree(x, Math.max(2.01, (bare ? 0 : elevation(x, z) - 0.05) + y), z, h, kind, t * 1.7, false)
    if (one.position.y === 2.01) one.position.y = elevation(x, z) - 0.05 + y
    if (wide !== 1) one.scale.set(wide, 1, wide)
  }
}
// ------------------------------------------ the long wall and the garages

function longWall(f) {
  // the wall between the street level and the yards behind Saryan 16 and 18
  const thick = 0.28
  const part = ([a, b], color, kind) => {
    const e = f.b.edge([a[0], Z(a[1]) + 0.12], [b[0], Z(b[1]) + 0.12]),
      w = e.width / 2,
      [p, q] = [a[2], b[2]]
    const face = (l, r, z, lo, hi) => lay(e, [[l, lo[0], z], [r, lo[1], z], [r, hi[1], z], [l, hi[0], z]], kind, color)
    face(-w, w, 0, [-0.3, -0.3], [p, q])
    lay(e, [[w, q - 1.7, -thick], [-w, p - 1.7, -thick], [-w, p, -thick], [w, q, -thick]], kind, color)
    for (const [k, y] of [[-1, p], [1, q]]) {
      const [z0, z1] = k < 0 ? [-thick, 0] : [0, -thick]
      lay(e, [[k * w, -0.3, z0], [k * w, -0.3, z1], [k * w, y, z1], [k * w, y, z0]], kind, color)
    }
    lay(e, [[-w - 0.03, p + 0.06, 0.04], [w + 0.03, q + 0.06, 0.04], [w + 0.03, q + 0.06, -thick - 0.04], [-w - 0.03, p + 0.06, -thick - 0.04]], 37, coping)
    e.quad([[-w - 0.03, p - 0.02, 0.04], [w + 0.03, q - 0.02, 0.04], [w + 0.03, q + 0.06, 0.04], [-w - 0.03, p + 0.06, 0.04]], 21, coping)
    e.quad([[w + 0.03, q - 0.02, -thick - 0.04], [-w - 0.03, p - 0.02, -thick - 0.04], [-w - 0.03, p + 0.06, -thick - 0.04], [w + 0.03, q + 0.06, -thick - 0.04]], 21, coping)
  }
  longWallParts.forEach((q, i) => part(q, i > longWallParts.length - 3 ? 0x74716f : 0x96918a, i > longWallParts.length - 3 ? 38 : 37))
  for (const q of gapWalls) part(q, 0x7b7672, 38)
}
// A row of garages between two lines of (t, s), stepping down with the lane.
function garages(f, count, from, to, front, back, roofAt, colors, doors) {
  for (let i = 0; i < count; i++) {
    const p = from + ((to - from) * i) / count,
      q = from + ((to - from) * (i + 1)) / count,
      top = roofAt((p + q) / 2),
      ring = [[p, Z(front(p))], [q, Z(front(q))], [q, Z(back(q))], [p, Z(back(p))]]
    for (let k = 0; k < 4; k++) {
      const e = side(f, ring[k], ring[(k + 1) % 4]),
        c = colors[(i + k) % colors.length]
      e.wall(top, c, k % 2 ? 36 : 39)
      e.panel(0, top - 0.16, top + 0.05, 0.05, e.width + 0.1, 0x6d6862, 37)
      if ((k === 0) !== doors) continue
      const g = Math.max(1, Math.round(e.width / 3.1))
      row(g, e.width, (x, j) => {
        const at = e.point(x, 0),
          y = under(at[0], at[1]) - 0.02
        if (top - y < 2.2) return
        const c = [0x6a4433, 0x4b5a55, 0x7a7368, 0x57606b, 0x7b4f38][(i * 3 + j * 2) % 5]
        e.panel(x, y, y + 2.1, 0.03, 2.4, c, 42)
        band(e, x, y + 1.05, 0.045, 0.04, 2.1, 0x2f2b2a)
        ledge(e, x, y + 2.16, 0.1, 2.62, 0.1, 0.1, 0x8a847b)
      })
    }
    roof(f, ring, top + 0.04, i % 2 ? 0x5d5a57 : 0x68635d, 37)
  }
}
function garageRows(f) {
  garages(f, 9, -178.7, -15.9, (t) => 34.42 + (-15.9 - t) * 0.0355, (t) => 45.7 + (-15.3 - t) * 0.0104, (t) => Math.max(level(46, t), level(37, t)) + 2.55, [0x9d8f80, 0xa59a8c, 0x94857a], false)
  garages(f, 8, -170.8, -21.3, (t) => 29 + (-21.3 - t) * 0.0227, (t) => 33.3 + (-21.2 - t) * 0.0291, () => 2.95, [0x9b9186, 0x8d8379], true)
  // Demirchyan's garages carry the court of the composers on their roofs.
  const ring = [[-12, 81.2], [-1.3, 75.3], [44.8, 70], [45, 64.6], [53.2, 63.6], [68.2, 64.2], [89, 68.3], [86, 74.6], [54.2, 80.2], [54, 78], [46.8, 79.7], [45.9, 82.8], [20.4, 87.1], [16.6, 82.7], [7.7, 83.6], [5.1, 80.2], [1.3, 79.7], [-12.7, 84.3]].map(([t, s]) => [t, Z(s)])
  const top = 17.55
  ring.forEach((a, k) => {
    const b = ring[(k + 1) % ring.length]
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.3) return
    const e = side(f, a, b)
    e.wall(top, 0xb39480, 32)
    ledge(e, 0, top - 0.05, 0.1, e.width + 0.12, 0.26, 0.12, 0x9a8272, 37)
    if (k < 6) {
      row(Math.max(1, Math.round(e.width / 3.3)), e.width, (x, j) => {
        const at = e.point(x, 0),
          y = under(at[0], at[1])
        if (e.width < 3) return
        e.panel(x, y, y + 2.15, 0.03, 2.5, [0x55483e, 0x6d5a4a, 0x47525a][(j + k) % 3], 42)
        ledge(e, x, y + 2.24, 0.12, 2.8, 0.15, 0.12, 0x8d7a6b, 37)
      })
      balustrade(e, 0, top + 0.06, -0.1, e.width, 0xc7a98d, 0.8)
    } else if (e.width > 3) for (const y of [0.35, 0.8]) band(e, 0, top + y, -0.05, e.width, 0.05, steel)
  })
  roof(f, ring, top + 0.02, 0x7b7771, 37)
}

// ----------------------------------------------- Demirchyan 27/1, the red attic

const mauve = [0xb29aa0, 0xb5948a, 0xbda49f, 0xa98d8c]
function redAttic(f) {
  const A = [-89.9, Z(55.9)], B = [-18.2, Z(54.8)], C = [-18, Z(70.8)], D = [-89.8, Z(71.7)]
  const base = 10.9, storey = 2.8, eave = base + 5 * storey, ridge = eave + 2.85
  const e = side(f, A, B),
    w = e.width,
    bays = 16,
    bay = w / bays
  e.wall(eave, 0xb0938b, 32.12)
  // under the first floor the yard falls away to the south-west
  row(bays, w, (x, i) => {
    if (i % 3 === 1) {
      const at = e.point(x, 0),
        y = under(at[0], at[1])
      if (base - y > 2.6) casement(e, x, Math.max(y + 0.9, base - 2.6), 1.3, 1.3, 0.02, i)
    }
  })
  for (let j = 0; j < 5; j++) {
    const y = base + j * storey
    row(bays, w, (x, i) => {
      const n = (i * 7 + j * 5 + ((i * j) % 3)) % 6,
        tone = mauve[(i + j * 2) % 4],
        in_ = bay - 0.42
      if (n < 2) {
        // a balcony closed with a long band of windows
        e.panel(x, y + 0.05, y + storey - 0.12, 0.06, in_, tone, n ? 36 : 32)
        ribbon(e, x, y + 1.02, y + 2.52, 0.075, in_ - 0.4, n ? 5 : 6, n ? 0x4d4a4a : 0xd9d5cc, 0x8c99a0, n ? 50 : 48)
      } else if (n === 2) {
        // one that is still open, with a dark room behind it
        e.panel(x, y + 0.05, y + storey - 0.12, 0.05, in_, tone, 36)
        e.panel(x, y + 1, y + 2.62, 0.07, in_ - 0.4, 0x4a4442, 21, 0.7)
        e.panel(x + 0.5, y + 1, y + 2.4, 0.082, 1.1, 0xcfd3cf, 48)
        for (const k of [-1, 1]) e.panel(x + (k * (in_ - 1.2)) / 2, y + 1, y + 2.62, 0.095, 0.78, 0xb9c6cc, 48)
        ledge(e, x, y + 0.96, 0.17, in_ - 0.3, 0.09, 0.15, 0x9b8a80)
      } else if (n === 3) {
        e.panel(x, y + 0.7, y + 2.6, 0.05, in_ - 0.3, 0xb5664a, 41)
        for (const k of [-1, 1]) casement(e, x + k * 0.95, y + 0.85, 1.05, 1.5, 0.062, i + j + k + 3, 0xe5e1d8)
      } else {
        for (const k of [-1, 1]) casement(e, x + k * 1.02, y + 0.85, n === 4 ? 1.2 : 1.05, 1.52, 0.03, i * 2 + j + k + 3, n === 4 ? 0x6b4a3a : 0xdcd8ce)
        if (n === 4) e.quad([[x - 1.9, y + 2.62, 0.55], [x - 0.1, y + 2.62, 0.55], [x - 0.1, y + 2.86, 0.02], [x - 1.9, y + 2.86, 0.02]], 42, 0x5b4c46)
        else ac(e, x, y + 1.1)
      }
    })
    ledge(e, 0, y + storey - 0.03, 0.12, w, 0.13, 0.12, 0xa79184)
  }
  for (let i = 0; i <= bays; i++) if (i % 2 === 0) e.panel(-w / 2 + i * bay + (i ? (i === bays ? -0.18 : 0) : 0.18), base, eave, 0.09, 0.36, 0xc2a894, 37)
  // the red floor under the roof
  ledge(e, 0, eave + 0.02, 0.42, w + 0.2, 0.2, 0.42, 0xb9a693, 37)
  const red = 0x9a4250,
    lean = 0.55
  lay(e, [[-w / 2, eave + 0.1, 0.24], [w / 2, eave + 0.1, 0.24], [w / 2, ridge, 0.24 - lean], [-w / 2, ridge, 0.24 - lean]], 42, red)
  row(bays * 2, w, (x, i) => {
    e.panel(x, eave + 0.14, ridge - 0.38, 0.27, 1.2, 0x58313a, 21)
    e.panel(x, eave + 0.2, ridge - 0.5, 0.285, 1, i % 3 ? 0xd9d4ca : 0x8a5b3c, i % 3 ? 48 : 49)
    for (const k of [-1, 1]) crate(e, red, x + k * 0.62, (eave + ridge) / 2 - 0.1, 0.02, 0.07, ridge - eave - 0.35, 0.6)
    if (i % 5 !== 3) {
      for (const y of [0.24, 1]) band(e, x, eave + y, 0.6, 1.3, 0.05, 0x3b3a3c)
      for (let q = 0; q < 7; q++) band(e, x - 0.6 + q * 0.2, eave + 0.62, 0.6, 0.025, 0.76, 0x3b3a3c)
      crate(e, 0xaaa198, x, eave + 0.16, 0.42, 1.36, 0.1, 0.4)
    }
  })
  // the end wall towards the steps, with its pipes and coolers
  const g = side(f, B, C)
  g.wall(eave, 0xb79f98, 32.12)
  const v = g.width
  const peak = ridge + 2.2
  g.quad([[-v / 2, eave, 0], [v / 2, eave, 0], [v / 2, ridge, 0], [-v / 2, ridge, 0]], 32, 0xb79f98, [[0, eave / 6.1], [v / 6.9, eave / 6.1], [v / 6.9, ridge / 6.1], [0, ridge / 6.1]])
  g.quad([[-v / 2, ridge, 0], [v / 2, ridge, 0], [v * 0.2, peak, 0], [-v * 0.2, peak, 0]], 32, 0xb79f98, [[0, ridge / 6.1], [v / 6.9, ridge / 6.1], [v / 8.6, peak / 6.1], [v / 34, peak / 6.1]])
  for (let j = 0; j < 6; j++) {
    const y = base + j * storey
    for (const [u, k] of [[-v * 0.36, 1], [v * 0.05, 4], [v * 0.33, 2]]) {
      if (j === 5 && k === 4) continue
      casement(g, u, y + 0.85, k === 4 ? 0.8 : 1.05, 1.5, 0.02, j * 3 + k, 0x8a6a52)
      if ((j + k) % 3 === 0) ac(g, u + 1.15, y + 1)
    }
  }
  for (const [u, c] of [[-v / 2 + 0.3, 0xc9c5bd], [-v / 2 + 0.62, 0x8d3a3f], [-v * 0.14, 0x6a5148]]) crate(g, c, u, (eave + g.low) / 2 + 0.4, 0.1, 0.1, eave - g.low - 0.6, 0.1)
  // the back, towards the lane, and the far end
  for (const [p, q] of [[C, D], [D, A]]) {
    const r = side(f, p, q)
    r.wall(eave, 0xb79c90, 32.12)
    r.wall(ridge, 0x9a4250, 42, eave)
    const n = Math.round(r.width / 2.9)
    for (let j = 0; j < 6; j++)
      row(n, r.width, (x, i) => {
        const at = r.point(x, 0),
          y = base + j * storey
        if (y + 0.6 < under(at[0], at[1])) return
        if (n > 9 && j < 5 && i % 8 === 3) return j ? r.panel(x, y - 0.4, y + 2, 0.03, 1.1, 0xc8d0d2, 52) : null
        if (n > 9 && j > 0 && j < 5 && i % 4 === 1) {
          ledge(r, x, y + 0.05, 0.95, 2.6, 0.14, 0.95, 0xa89a8e, 37)
          ledge(r, x, y + 0.55, 0.95, 2.6, 0.9, 0.05, mauve[(i + j) % 4], 36)
        }
        casement(r, x, y + 0.8, 1.15, 1.5, 0.02, i + j * 3, (i + j) % 3 ? 0xe2ddd2 : 0x6f4c39)
      })
    ledge(r, 0, eave + 0.02, 0.3, r.width, 0.18, 0.3, 0xb09c8c, 37)
  }
  // the roof
  const mid = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
  const E1 = mid(B, C, 0.5), E0 = mid(A, D, 0.5)
  f.quad([[A[0], ridge, A[1] - 0.3], [B[0], ridge, B[1] - 0.3], [E1[0], peak, E1[1]], [E0[0], peak, E0[1]]], 42, 0x8e4a48, [[0, 0], [10.4, 0], [10.4, 1.4], [0, 1.4]])
  f.quad([[C[0], ridge, C[1]], [D[0], ridge, D[1]], [E0[0], peak, E0[1]], [E1[0], peak, E1[1]]], 42, 0x8e4a48, [[0, 0], [10.4, 0], [10.4, 1.4], [0, 1.4]])
  f.quad([[D[0], ridge, D[1]], [A[0], ridge, A[1]], [E0[0], peak, E0[1]], [E0[0], peak, E0[1]]], 36, 0xa98f86)
}

// ------------------------------------------------- the House of Composers, 25

const ani = 0xcb9b7b,
  pale = 0xd8ae90,
  yellow = 0xdfc793
// Heights and sizes were checked with the camera of a photograph from the street:
// seen from the lowest step the cornice stands 5 degrees above the landing.
const floors = [18.35, 21.4, 24.5, 27.7, 30.8]
const cornice = 35.9
// A square pillar and a round one in the raw colour of the tuff.
function post(e, x, lo, hi, z, w, d, color, kind = 36) {
  const l = x - w / 2, r = x + w / 2, n = z - d / 2, s = z + d / 2
  lay(e, [[l, lo, s], [r, lo, s], [r, hi, s], [l, hi, s]], kind, color)
  lay(e, [[r, lo, s], [r, lo, n], [r, hi, n], [r, hi, s]], kind, color)
  lay(e, [[l, lo, n], [l, lo, s], [l, hi, s], [l, hi, n]], kind, color)
  if (hi - lo < 1) for (const [y, a, b] of [[hi, s, n], [lo, n, s]]) lay(e, [[l, y, a], [r, y, a], [r, y, b], [l, y, b]], kind, color)
}
function shaft(e, x, z, lo, hi, r, color) {
  const at = (i, y, q) => [x + q * Math.sin((i * Math.PI) / 6), y, z + q * Math.cos((i * Math.PI) / 6)]
  for (const [a, b, p, q] of [[lo, lo + 0.22, 1.24, 1.24], [lo + 0.22, lo + 0.4, 1.2, 1], [lo + 0.4, (lo + hi) / 2, 1, 0.97], [(lo + hi) / 2, hi, 0.97, 0.84]])
    for (let i = 0; i < 12; i++) f12(e, [at(i, a, p * r), at(i + 1, a, p * r), at(i + 1, b, q * r), at(i, b, q * r)], color)
}
const f12 = (e, q, color) => e.quad(q, 36, color, [[0, q[0][1] / 6.1], [0.04, q[0][1] / 6.1], [0.04, q[2][1] / 6.1], [0, q[2][1] / 6.1]])
function volutes(e, x, y, z, r, tint) {
  post(e, x, y - 0.18, y, z, r * 2.7, r * 2.7, tint)
  for (const k of [-1, 1]) {
    // a scroll: eight sides and a face, inside the mesh of the house
    const at = (i, d) => [x + k * r * 1.18 + 0.21 * Math.sin((i * Math.PI) / 4), y - 0.42 + 0.26 * Math.cos((i * Math.PI) / 4), z + d * r * 1.25]
    for (let i = 0; i < 8; i++) e.quad([at(i, 1), at(i + 1, 1), at(i + 1, -1), at(i, -1)], 21, tint)
    for (const i of [0, 2, 4]) e.quad([at(i + 2, 1), at(i + 1, 1), at(i, 1), at(0, 1)], 21, tint)
    e.quad([at(1, 1.02), at(3, 1.02), at(5, 1.02), at(7, 1.02)].reverse(), 21, 0xb48a6c)
  }
}
function tall(e, x, z, lo, hi, r = 0.42) {
  shaft(e, x, z, lo, hi - 0.17, r, ani)
  volutes(e, x, hi, z, r, pale)
}
function dentils(e, w, y, z = 0.2) {
  ledge(e, 0, y + 0.42, z + 0.06, w + 0.1, 0.84, z + 0.06, ani, 32)
  row(Math.round(w / 0.42), w, (x) => e.panel(x, y + 0.98, y + 1.16, z + 0.2, 0.2, pale, 21))
  ledge(e, 0, y + 1.02, z + 0.12, w + 0.16, 0.36, 0.3, 0xb98f6d)
  ledge(e, 0, y + 1.38, z + 0.72, w + 0.5, 0.36, z + 0.72, pale, 34)
  ledge(e, 0, y + 1.62, z + 0.86, w + 0.7, 0.14, z + 0.86, 0x9f8069)
}
const top = cornice - 1.66

function wing(f, a, b, open) {
  const e = side(f, a, b),
    w = e.width
  e.wall(top, ani, 32.14)
  ledge(e, 0, floors[0] - 0.12, 0.16, w, 0.24, 0.16, pale, 34)
  // Columns stand in the middle part, at three metres from each other.
  const n = open ? 5 : 0,
    pitch = 2.9,
    c = open ? w / 2 - 2.5 - (pitch * (n - 1)) / 2 : 0,
    span = pitch * (n - 1) + 0.9
  if (open) {
    e.panel(c, floors[2], top, 0.03, span, yellow, 36, 0.5)
    e.panel(c, floors[1], floors[2] - 0.3, 0.035, span, 0xb7a68a, 36, 0.6)
  }
  for (let j = 0; j < 5; j++)
    row(Math.round(w / pitch), w, (x, i) => {
      const y = floors[j]
      if (open && Math.abs(x - c) < span / 2) return
      casement(e, x, y + 0.8, 1.1, 1.72, 0.02, i + j * 4, 0x7b5138)
      if (j === 2) ledge(e, x, y + 2.68, 0.16, 1.5, 0.16, 0.16, pale)
      if (!open && (i * 2 + j) % 5 === 0) ac(e, x + 1.05, y + 0.6)
    })
  if (open) {
    const deep = 1.35
    for (let j = 1; j < 5; j++) {
      const y = floors[j]
      for (let i = 0; i < n - 1; i++) {
        const x = c + (i - (n - 2) / 2) * pitch
        e.panel(x, y + 0.02, y + 2.35, 0.05, 1.15, 0x6e4632, 49)
        band(e, x, y + 2.42, 0.06, 1.35, 0.12, 0xb79573)
      }
      ledge(e, c, y - 0.1, deep + 0.12, span + 0.2, 0.24, deep + 0.1, pale, 34)
      if (j === 3) balustrade(e, c, y + 0.04, deep, span, pale, 0.86)
      else {
        band(e, c, y + 0.95, deep, span, 0.05, 0x40393a)
        row(Math.round(span / 0.16), span, (x) => band(e, x, y + 0.5, deep, 0.022, 0.86, 0x40393a))
      }
    }
    for (let i = 0; i < n; i++) {
      const x = c + (i - (n - 1) / 2) * pitch
      tall(e, x, deep - 0.3, floors[3], top, 0.36)
      post(e, x, floors[1], floors[3] - 0.2, deep - 0.25, 0.62, 0.62, ani)
      post(e, x, floors[3] - 0.42, floors[3] - 0.22, deep - 0.25, 0.8, 0.8, pale)
      post(e, x, e.low, floors[1], deep - 0.25, 0.8, 0.8, ani, 32)
    }
    post(e, c, top, top + 0.84, deep / 2, span + 0.3, deep + 0.1, ani, 32)
    // white rooms that were built onto the roof later
    for (const [x, l] of [[c - 2.4, 6.6], [c + 4.2, 6.2]]) {
      crate(e, 0xd3d0c6, x, cornice + 1.95, -2.2, l, 0.22, 4.6)
      crate(e, 0xc2b8a4, x, cornice + 0.9, -3.1, l - 0.3, 1.9, 2.4)
      ribbon(e, x, cornice + 0.7, cornice + 1.65, -1.88, l - 0.9, 6, 0xe8e6e0, 0x8c99a0, 48)
      for (const k of [-1, 1]) crate(e, 0xdedbd2, x + k * (l / 2 - 0.12), cornice + 0.95, -1.2, 0.2, 1.9, 2.6)
    }
    dish(e, c + 0.9, cornice + 2.6, 0.62, -1.9)
  }
  dentils(e, w, top)
}

function rotunda(f) {
  // twelve metres across; the ring is a polygon with a column at every corner
  const g = f.shift(-1.2, Z(104.3), Math.atan2(4.2, 18.6)),
    step = Math.PI / 5,
    at = (r, a) => [r * Math.sin(a), r * Math.cos(a)]
  const facet = (r, a, b) => {
    const [x, z] = at(r, a),
      [u, v] = at(r, b),
      m = g.shift((x + u) / 2, (z + v) / 2, Math.atan2(v - z, u - x))
    m.w = Math.hypot(u - x, v - z)
    return m
  }
  const low = 16.6,
    deep_ = 3.7
  // where the ring meets the house: the dark ends of the open rooms
  for (const k of [-1, 1]) {
    const end = g.shift(k * 4.9, -1.25)
    end.panel(0, floors[0], floors[3] - 0.3, 0, 3.4, 0x6b6054, 36, 0.35)
    end.panel(0, floors[3], top, 0, 3.4, 0x5d554c, 36, 0.3)
  }
  // floors one and two: heavy wall with deep rooms behind square pillars
  for (let k = -3; k < 3; k++) {
    const a = k * step,
      b = a + step
    const base = facet(5.75, a, b)
    base.panel(0, low, floors[0], 0, base.w + 0.02, 0xa88468, 40)
    ledge(base, 0, floors[0], 0.14, base.w + 0.16, 0.26, 0.3, pale, 34)
    const wall = facet(deep_, a, b)
    wall.panel(0, floors[0], floors[3] - 0.3, 0, wall.w + 0.02, 0x7d7060, 36, 0.35)
    wall.panel(0, floors[3], top, 0, wall.w + 0.02, 0x6c655c, 36, 0.3)
    for (const y of floors.slice(0, 3)) {
      wall.panel(0, y + 0.55, y + 2.4, 0.03, 1.2, 0x9a9790, 48, 0.6)
      if (y > 21) {
        const slab = facet(5.55, a, b)
        ledge(slab, 0, y - 0.1, 0.1, slab.w + 0.1, 0.26, 2.2, pale, 34)
        band(slab, 0, y + 0.94, 0, slab.w - 0.6, 0.05, 0x40393a)
        row(Math.round(slab.w / 0.17), slab.w - 0.6, (x) => band(slab, x, y + 0.5, 0, 0.022, 0.86, 0x40393a))
      }
    }
    // the great balcony, and the grey drum with its two rows of windows
    const slab = facet(6.05, a, b)
    ledge(slab, 0, floors[3] - 0.16, 0.12, slab.w + 0.12, 0.42, 2.7, pale, 34)
    ledge(slab, 0, floors[3] - 0.46, 0, slab.w + 0.05, 0.2, 2.5, 0x9c7558)
    balustrade(slab, 0, floors[3] + 0.04, -0.06, slab.w - 0.5, pale, 0.86)
    wall.panel(0, floors[3] + 0.1, floors[3] + 2.45, 0.03, 1.3, 0xb9b6ae, 48, 0.75)
    ledge(wall, 0, floors[3] + 2.74, 0.24, 1.8, 0.16, 0.24, 0x5f564d)
    wall.panel(0, floors[4] + 0.75, floors[4] + 2.4, 0.03, 1.2, 0x4a3a32, 49, 0.6)
    band(wall, 0, floors[4] + 0.98, 0.09, 1.45, 0.04, 0x40393a)
    // what the columns carry
    const beam_ = facet(5.95, a, b)
    dentils(beam_, beam_.w - 0.1, top, 0.12)
    const soffit = [at(deep_ - 0.4, a), at(deep_ - 0.4, b), at(6, b), at(6, a)]
    g.quad(soffit.map(([x, z]) => [x, top, z]), 21, 0x43372e)
    const hat = facet(5.9, a, b)
    hat.panel(0, cornice, cornice + 0.55, 0, hat.w + 0.02, ani, 32)
  }
  for (let k = -2; k <= 2; k++) {
    const [x, z] = at(5.7, k * step),
      m = g.shift(x, z, -k * step)
    tall(m, 0, 0, floors[3], top, 0.36)
    for (const [lo, hi] of [[floors[0], floors[1]], [floors[1], floors[2]], [floors[2], floors[3]]]) {
      post(m, 0, lo, hi - 0.1, -0.15, 0.74, 0.74, ani)
      post(m, 0, hi - 0.45, hi - 0.27, -0.15, 0.92, 0.92, pale)
    }
  }
  // the lantern: twelve sides, arched windows, its own cornice and a low wall
  const y = cornice + 0.1
  for (let k = 0; k < 12; k++) {
    const a = ((k - 0.5) * Math.PI) / 6,
      m = facet(4.5, a, a + Math.PI / 6)
    m.panel(0, y, y + 2.9, 0, m.w + 0.02, ani, 32)
    if (k < 4 || k > 8) {
      opening(m, 0, y + 0.42, y + 1.45, 0.66, 0.66, 0.1, 0.2, 0xe6c2a2, 0.08, 0x2c2a2b)
      band(m, 0, y + 0.95, 0.04, 0.05, 1.06, 0xcfc9bd)
      band(m, 0, y + 1.45, 0.045, 1.3, 0.06, 0xcfc9bd)
    }
    ledge(m, 0, y + 2.95, 0.3, m.w + 0.18, 0.34, 0.34, pale, 34)
    row(6, m.w, (x) => m.panel(x, y + 2.6, y + 2.77, 0.14, 0.17, pale, 21))
    ledge(m, 0, y + 3.2, 0.42, m.w + 0.26, 0.14, 0.46, 0x9f8069)
    const h = facet(4.35, a, a + Math.PI / 6)
    h.panel(0, y + 3.2, y + 4.7, 0, h.w + 0.02, 0xc79a76, 36)
    ledge(h, 0, y + 4.66, 0.06, h.w + 0.06, 0.14, 0.2, 0xb08a6c)
  }
  const disc = (r, h, n, color) => {
    for (let k = 0; k < n; k++) {
      const [p, q] = [at(r, (k * 2 * Math.PI) / n), at(r, ((k + 1) * 2 * Math.PI) / n)]
      g.quad([[p[0], h, p[1]], [q[0], h, q[1]], [0, h + 0.25, 0], [0, h + 0.25, 0]], 21, color)
    }
  }
  disc(4.35, y + 4.6, 12, 0x77706a)
  disc(6.2, cornice + 0.02, 10, 0x8b7c6e)
}

function composers(f) {
  const ring = [[-21.6, 127], [-25.7, 108.2], [-7.8, 104.2], [4.6, 101.7], [23.8, 97.4], [25.3, 104.3], [28, 103.7], [30.6, 115.3]].map(([t, s]) => [t, Z(s)])
  const [n, w0, w1, e0, e1, c0, c1, r] = ring
  wing(f, w0, w1, true)
  wing(f, e0, e1, false)
  // both ends
  for (const [a, b] of [[n, w0], [e1, c0], [c0, c1], [c1, r]]) {
    const e = side(f, a, b),
      w = e.width
    e.wall(top, ani, 32.14)
    if (w > 5)
      for (let j = 0; j < 5; j++) row(Math.round(w / 3.1), w, (x, i) => casement(e, x, floors[j] + 0.8, 1.1, 1.72, 0.02, i + j * 3 + 1, 0x7b5138))
    dentils(e, w, top)
  }
  // the front to Demirchyan Street, two floors lower because the street is up there
  const e = side(f, r, n),
    w = e.width,
    bays = 15
  e.wall(top, ani, 32.14)
  e.panel(0, e.low, floors[1] - 0.2, 0.05, w, 0xbd9474, 40)
  ledge(e, 0, floors[1] - 0.12, 0.2, w + 0.2, 0.26, 0.2, pale, 34)
  for (let j = 0; j < 5; j++)
    row(bays, w, (x, i) => {
      const mid = i === 7,
        y = floors[j]
      if (!j) {
        if (mid) {
          opening(e, x, e.low, y + 2, 1.05, 0.7, 0.08, 0.3, pale, 0.3)
          e.panel(x, e.low, y + 2, -0.18, 2, 0x5d3d2b, 43)
        } else casement(e, x, y + 1.45, 1.15, 1, 0.06, i, 0x7b5138)
        return
      }
      casement(e, x, y + 0.75, 1.15, 1.75, 0.02, i + j * 2, 0x7b5138)
      if (j === 1) ledge(e, x, y + 2.74, 0.2, 1.7, 0.18, 0.2, pale)
      if ((j === 2 || j === 3) && (i % 7 === 2 || i % 7 === 5)) {
        ledge(e, x, y - 0.08, 1.05, 2.3, 0.2, 1.05, pale, 34)
        balustrade(e, x, y + 0.02, 1, 2.1, pale, 0.86)
      }
    })
  for (let i = 0; i <= bays; i += 5) e.panel(-w / 2 + (w * i) / bays + (i ? (i === bays ? -0.4 : 0) : 0.4), floors[1], top, 0.1, 0.75, pale, 34)
  dentils(e, w, top)
  roof(f, ring, cornice - 0.35, 0x7d736b)
  rotunda(f)
}

export function drawHouses(f) {
  kiosk(f)
  tiled(f)
  bar(f)
  longWall(f)
  garageRows(f)
}
export { composers, redAttic }
