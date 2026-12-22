import { PI, box, cyl, orb, solid, shade } from './engine.js'
import { laundry } from './gardenCorners.js'
import { laneTrees } from './isahakyanPlan.js'
import { bench, lamp } from './cascade.js'

const iron = 0x46423a,
  wood = 0x966142,
  paint = 0x356862,
  sides = [-1, 1]
function vineShade(x, z) {
  for (const s of sides) {
    for (let j = -1; j <= 1; j++) {
      const u = x + 2.973 * s,
        v = z + j * 2.17
      cyl(paint, u, 1.427, v, 0.069, 2.876)
      cyl(0xab8d71, u, 0.194, v, 0.16, 0.419)
      solid(u, v, 0.273, 0.273, 0, 2.94)
    }
    box(iron, x, 2.756, z + s * 2.17, 6.15, 0.169, 0.134)
    box(iron, x + s * 2.973, 2.736, z, 0.138, 0.138, 4.613)
    bench(x + s * 1.09, 0, z, s)
  }
  for (let j = -5; j <= 5; j++) {
    const X = x + j * 0.584
    box(wood, X, 2.862, z, 0.108, 0.126, 4.91)
    for (let k = -3; k <= 3; k++) {
      const i = (j + 5) * 7 + 3 + k
      if (i % 7 === i % 4) continue
      let h = 2.937 + 0.118 * Math.sin(i * 1.73),
        d = z + k * 0.702
      orb(
        [0x51712b, 0x436631, 0x647839, 0x3b5b2d][i % 4],
        X,
        h,
        d,
        0.966,
        0.44,
        0.925,
        null,
        0,
        i * 0.93,
        i * 0.17,
      )
      if (i % 4 === 0) {
        for (let m = 0; m < 3; m++)
          orb(0x553b54, X + 0.043 * m, h - 0.245 - m * 0.068, d, 0.167 - 0.024 * m, 0.151, 0.138)
      }
    }
  }
  shade(x, 0, z, 7.745, 5.782)
  // Tea and a partly played game of nardi on the neighbours' table.
  box(wood, x, 0.791, z, 1.273, 0.126, 2.048)
  for (const s of sides)
    for (let k of sides) box(iron, x + s * 0.49, 0.393, z + k * 0.816, 0.092, 0.791, 0.085)
  solid(x, z, 1.293, 2.078, 0, 0.865)
  box(0x512b1c, x, 0.881, z, 0.937, 0.069, 1.121)
  box(0xe0b77a, x, 0.92, z, 0.877, 0.037, 1.072)
  for (let s of sides) {
    for (let i = 0; i < 12; i++) {
      const u = x + s * 0.261,
        v = z + (i - 5.5) * 0.086
      box(i % 2 ? 0x954635 : 0x3d372d, u, 0.942, v, 0.299, 0.011, 0.044, null, 0, 0, 0, false)
      if ((i + 2 * s) % 3 === 0)
        for (let a = 0; a <= i % 4; a++)
          cyl(i % 2 ? 0x242327 : 0xfcdfb6, u + s * (0.127 - a * 0.073), 0.956, v, 0.032, 0.029)
    }
    cyl(0xf3ebe0, x + s * 0.219, 0.865, z + s * 0.772, 0.119, 0.019)
    cyl(0xe7d6bf, x + s * 0.219, 0.927, z + s * 0.772, 0.062, 0.111)
    cyl(0x51270c, x + s * 0.219, 0.984, z + s * 0.772, 0.053, 0.013)
  }
}
export function playCorner(x, z) {
  const yellow = 0xdba944,
    red = 0xc44c30
  for (let s of sides) {
    for (let j of sides) cyl(paint, x + s * 2.413, 1.303, z + j * 0.596, 0.064, 2.852, -j * 0.448)
    box(yellow, x + s * 2.413, 0.838, z, 0.069, 0.099, 1.758)
    const u = x + s * 1.098
    for (let j of sides) cyl(iron, u + j * 0.293, 1.499, z, 0.017, 2.092)
    box(s > 0 ? yellow : red, u, 0.464, z, 0.732, 0.093, 0.362)
    shade(u, 0, z, 1.146, 0.741)
  }
  box(red, x, 2.581, z, 5.126, 0.15, 0.15)
  for (let u of [-2.413, 2.413]) solid(x + u, z, 0.241, 2.533, 0, 2.626)
  for (let s of sides) solid(x + s * 1.098, z, 0.733, 0.39, 0, 0.543)
}
export function border(x, z, n) {
  box(0x877669, x, 0.129, z, n * 0.624, 0.288, 0.84)
  for (let j = 0; j < n; j++) {
    let u = x + (j - (n - 1) * 0.5) * 0.624
    orb(j % 2 ? 0x4f7429 : 0x41602a, u, 0.415, z, 0.919, 0.567, 0.783)
    for (let i = -1; i < 2; i++)
      orb(
        [0xe46756, 0xf6dc98, 0xc5242c][(j + i + 1) % 3],
        u + i * 0.157,
        0.687 + 0.052 * Math.sin(j * 3 + i),
        z + 0.13 * Math.cos(j + i),
        0.143,
        0.137,
        0.173,
      )
  }
  solid(x, z, n * 0.624, 0.842, 0, 0.499)
}
export function backOfEighteen() {
  for (const [x, z] of laneTrees) solid(x, z, 0.429, 0.43, 0, 3.6)
  vineShade(-2, 23.67)
  playCorner(12.21, 29.81)
  laundry(-25.1, 13.294)
  laundry(8.685, 13.687)
  laundry(21.642, 32.39)
  for (const x of [-22, 10, 19]) border(x, 1.532, 11)
  border(20.43, 17.753, 15)
  border(-25.18, 22.118, 12)
  bench(-18.4, 0, 26.7, -1)
  bench(24.3, 0, 22.73, 1)
  lamp(-18.6, 0, 24.23)
  lamp(24.47, 0, 24.88, -1)
  for (let j = -2; j <= 2; j++) {
    const X = -24 + j * 2
    box(iron, X, 0.66, 30.161, 0.07, 1.321, 0.074)
    for (let y of [0.41, 1.15]) box(paint, X, y, 30.161, 2.02, 0.077, 0.066)
    box(paint, X, 0.772, 30.161, 2.072, 0.038, 0.048, null, 0, 0, j % 2 ? -0.344 : 0.344)
  }
  solid(-24, 30.161, 10.1, 0.091, 0, 1.322)
  // Shared gas supply follows the back wall, rising over the alley.
  for (const x of [-28, -12, 4, 20, 34]) {
    cyl(iron, x, 1.782, 1.21, 0.055, 3.56)
    box(iron, x, 3.41, 1.08, 0.116, 0.067, 0.616)
  }
  cyl(0xcba13a, 3, 3.51, 1.13, 0.064, 62, 0, 0, PI / 2)
  for (const x of [-12, 4, 20]) {
    cyl(0xc4993f, x, 2.388, 1.012, 0.04, 2.211)
    box(0x6d7672, x, 1.199, 1.012, 0.354, 0.302, 0.218)
  }
}
