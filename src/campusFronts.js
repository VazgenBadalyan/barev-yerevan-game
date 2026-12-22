import { band, ledge, row, casement, sides } from './amiryanStone.js'

export const school = 612348940,
  medicalEntry = 173938866,
  tower = 424304088
const chalk = 0xe8e2d6,
  iron = 0x454246,
  red = 0xa54332,
  grey = 0x736d68
// SalsaViva. Offset a run of connected edges, so the broad sweep of the
// roof continues around the fan of five short facets with no corner gaps.
function corner(pts, i) {
  const n = pts.length,
    a = pts[(i + n - 1) % n],
    b = pts[i % n],
    c = pts[(i + 1) % n]
  const dx = b.x - a.x,
    dz = b.z - a.z,
    X = c.x - b.x,
    Z = c.z - b.z
  return (dz * X - dx * Z) / (Math.hypot(dx, dz) * Math.hypot(X, Z) + dx * X + dz * Z)
}
function wrap(b, k, f, w, ground) {
  const left = corner(b.pts, k),
    right = corner(b.pts, k + 1)
  const rim = (t, y, d) => [t * (w / 2 + d * (t < 0 ? left : right)), ground + y, d]
  return (h, d, H, D, color, n = 1) => {
    const pt = (s, t) => rim(s, h + (H - h) * t, d + (D - d) * t)
    for (let j = 0; j < n; j++) {
      const u = j / n,
        v = (j + 1) / n
      f.quad([pt(-1, u), pt(1, u), pt(1, v), pt(-1, v)], 21, color)
    }
  }
}
export function schoolRoof(b, k, f, w, h, ground) {
  if (k < 3 || k > 8) return
  const outer = wrap(b, k, f, w, ground)
  for (let j = 0; j < 3; j++) {
    const d = 1.54 - j * 0.391,
      y = 0.243 - (2 - j) * 0.175
    outer(j === 0 ? -0.778 : y - 0.175, d, y, d, grey)
    outer(y, d, y, d - 0.392, 0xafa9a0)
  }
  outer(0.243, 0.367, 0.243, 0.028, 0xaaa7a0)
  outer(2.943, 0, 2.943, 1.648, 0xe5e0d6)
  outer(2.943, 1.648, 3.032, 1.648, 0x752d24)
  outer(3.032, 1.648, h + 0.257, 0.238, red)
  for (let j = 0; j < 5; j++) {
    const t = j / 5
    outer(3.045 + 0.908 * t, 1.67 - 1.41 * t, 3.101 + 0.908 * t, 1.611 - 1.41 * t, 0xd36b4b)
  }
  outer(h + 0.257, 0.238, h + 0.257, -0.011, 0x7a3f35)
  // Raised terracotta ribs fan out with the roof and meet the drip edge.
  const ribs = Math.ceil(w / 0.24),
    left = corner(b.pts, k),
    right = corner(b.pts, k + 1)
  for (let i = 0; i < ribs; i++) {
    const u = (i + 0.5) / ribs
    const tile = (t, x) => {
      const d = 1.669 - 1.41 * t
      return [(u - 0.5) * w + (right * u - left * (1 - u)) * d + x, ground + 3.048 + (h - 2.791) * t, d]
    }
    f.quad([tile(0, -0.024), tile(0, 0.024), tile(1, 0.019), tile(1, -0.019)], 21, i % 3 ? 0xb44a38 : 0x8d382b)
  }
}
export function danceFront(b, k, f, w, h, g) {
  const base = Math.min(g(-w / 2), g(w / 2)) - 0.234
  const shade = k >= 3 && k <= 8
  f.panel(0, base, h, 0.045, w, 0xf3b185, 21)
  f.panel(0, base, 0.328, 0.059, w, 0x686061, 27.16)
  if (k === 1 || k === 10) {
    row(4, w - 0.63, (u, i) => casement(f, u, 0.54, 1.47, 1.955, 0.084, i, chalk, 0xaaa79a))
  }
  if (shade) {
    const door = k === 5
    // Ground and the underside of the overhang are level across the door.
    if (k >= 4 && k <= 7) {
      const a = door ? w - 0.256 : w - 0.095
      f.panel(0, 0.206, 2.976, 0.087, a, chalk, 21)
      f.panel(0, door ? 0.747 : 0.427, 2.147, 0.098, a - 0.128, door ? 0xa7a89c : 0x8c8886, door ? 21 : 9)
      f.panel(0, 2.207, 2.916, 0.107, a - 0.116, 0x999795, door ? 21 : 8)
      if (door) {
        band(f, -a * 0.42, 1.31, 0.145, 0.053, 0.408, iron)
        band(f, 0, 1.52, 0.133, 0.351, 0.057, red)
      }
    }
    ledge(f, 0, 2.842, 0.941, 0.098, 0.21, 0.097, iron)
    ledge(f, 0, 2.705, 1.018, 0.198, 0.187, 0.209, 0xfff4d5, 31)
  } else {
    ledge(f, 0, h - 0.138, 0.214, w, 0.269, 0.215, red)
    band(f, 0, h - 0.23, 0.236, w, 0.052, 0xe69361)
  }
  // Lower metal canopy along the rail leading down to the side entrance.
  if (k === 3) {
    ledge(f, 0, 2.117, 1.675, w, 0.068, 1.614, 0x73342b)
    const n = Math.ceil(w / 0.251)
    row(n, w, (x, i) => {
      const a = x - w / (2 * n),
        b = x + w / (2 * n)
      f.quad(
        [
          [a, 2.145, 1.695],
          [b, 2.145, 1.695],
          [b, 2.48, 0.064],
          [a, 2.48, 0.064],
        ],
        21,
        i % 2 ? 0xb9563d : 0x983c2f,
      )
    })
    for (const s of sides) ledge(f, s * (w / 2 - 0.145), 0.934, 1.586, 0.072, 2.382, 0.075, iron)
    for (const y of [0.62, 0.728, 1.135]) band(f, 0, y, 1.631, w, 0.067, iron)
    band(f, 0, 1.156, 1.639, w, 0.044, 0xba8a56)
  }
}
// The projecting front of 50/5 has a single dark glazed strip, a stone
// surround and two pairs of illuminated notice boards by the lobby.
export function medicalFront(b, k, f, w, h, g) {
  const low = Math.min(g(-w / 2), g(w / 2)) - 0.183
  const greyStone = 0x8e8075
  f.panel(0, low, h, 0.058, w, greyStone, 27.19)
  if (k !== 2) {
    const n = k === 0 ? 4 : 9
    row(n, w - 0.5, (x, i) => {
      const ls = g(x)
      for (let j = 0; j < 4; j++)
        casement(f, x, ls + 0.591 + (j * (h - ls - 0.45)) / 4, 1.63, 2.21, 0.099, i + j, 0xccb9a6)
    })
    ledge(f, 0, h - 0.245, 0.196, w, 0.187, 0.182, chalk)
    return
  }
  f.panel(0, low, 3.74, 0.068, w - 0.222, 0x383330, 21)
  row(10, w - 0.672, (u, i) => {
    f.panel(u, 0.384, 3.586, 0.092, (w - 0.672) / 10 - 0.061, 0x77827c, 8)
    if ([1, 2, 7, 8].includes(i)) {
      f.panel(u, 1.131, 2.573, 0.124, 0.886, 0xadd0db, 31)
      band(f, u, 1.24, 0.138, 0.888, 0.217, 0x326448)
      band(f, u, 2.204, 0.138, 0.576, 0.098, 0x7498a0)
    }
  })
  for (const t of sides) {
    ledge(f, t * 3.99, 3.986, 0.786, w / 2 - 1.97, 0.538, 0.741, greyStone, 27.19)
    band(f, t * 3.99, 3.702, 0.648, 0.934, 0.046, 0xffebb2)
    ledge(f, t * 4.032, 0.102, 0.782, 3.869, 0.503, 0.741, 0x565057)
    row(
      7,
      3.768,
      (u, i) =>
        ledge(f, u, 0.49, 0.627, 0.528, 0.42 + 0.122 * Math.cos(i * 3), 0.4, i % 2 ? 0x506636 : 0x4c5b2f),
      t * 4.032,
    )
  }
  for (let j = 0; j < 5; j++)
    ledge(f, 0, 0.341 - j * 0.167, 1.622 + j * 0.318, 3.657, 0.17, 1.623 + j * 0.318 - 0.063, grey)
  const z = 0.795
  ledge(f, 0, (h + 4.194) / 2, z, w, h - 4.194, 0.756, greyStone, 27.155)
  f.panel(0, 3.829, h - 0.34, z + 0.014, 4.913, 0x365064, 29.26)
  row(5, 4.913, (u) => band(f, u, (h + 3.51) / 2, z + 0.042, 0.048, h - 4.176, iron))
  for (let i = 1; i <= 3; i++) band(f, 0, 3.82 + ((h - 4.2) * i) / 3, z + 0.047, 4.914, 0.079, iron)
  ledge(f, 0, h - 0.131, 0.843, w, 0.223, 0.858, 0x716459)
}
// Only the short end and the skyline of the pale block at 54/3
// can be picked out through the hospital gate.
export function towerEnd(b, k, f, w, h, g) {
  const x = -0.438
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.16, h, 0.039, w, 0xe4c791, 27.24)
  ledge(f, x, h * 0.5, 0.167, 1.625, h, 0.152, 0xbfa886)
  for (let j = 0; j < 6; j++) {
    const start = (j * h) / 6 + 0.475
    f.panel(x, start, start + 2.332, 0.184, 1.249, 0x8b9fae, 6 + (j % 5))
    band(f, x, start + 1.161, 0.213, 0.045, 2.339, iron)
    band(f, x, start + 1.863, 0.218, 1.248, 0.052, iron)
    if (j > 0) band(f, x + 3.35, start + 0.81, 0.062, 0.139, 0.133, 0x7b725c)
  }
  ledge(f, 0, h - 0.128, 0.171, w, 0.239, 0.158, 0xd9c298)
}
export function headHouse(f, top) {
  ledge(f, 2.243, top + 0.906, -0.427, 4.562, 2.134, 5.412, 0xdcc092, 27.24)
  ledge(f, 2.243, top + 1.967, -0.394, 4.635, 0.128, 5.479, 0x907e68)
  for (const x of [0.78, 2.165, 3.872]) ledge(f, x, top + 2.258, -1.371, 0.473, 0.576, 0.533, 0x64584d)
}
export function facultySign(id, k, base, put) {
  if (id === school && k === 5) put('salsaViva', 0, base + 2.564, 1.269, 0.289, 0.149)
  if (id === medicalEntry && k === 2) {
    put('medUni', 3.97, base + 5.348, 3.46, 0.418, 0.821)
    put('heratsi', 3.97, base + 4.939, 3.406, 0.393, 0.821)
  }
}
