import { khachkarPark } from './khachkarPark.js'
import * as T from 'three'
import { box, orb, mesh, cyl, cone, shade, decal, paint, std, flat, label, mat, PI, TAU, beginProp, endThing } from './engine.js'
import { market } from './vernissagePlan.js'
import { pitch, netting, neighbourBalcony } from './marketQuarter.js'
import { gameOfThree } from './yardShot.js'
import { evening } from './squareShow.js'
const iron = 0x34403d,
  oak = 0x925337,
  honey = 0xd89849,
  blue = 0x247989,
  red = 0xb8442b,
  cream = 0xffe5b3,
  both = [-1, 1]
function bench(x, z, dir = 0) {
  const across = dir === 0
  const slat = (m, u, y, v, w, h, d) =>
    across ? box(m, x + u, y, z + v, w, h, d) : box(m, x - v * dir, y, z + u, d, h, w)
  beginProp()
  for (const s of both) {
    slat(iron, s * 0.73, 0.24, 0, 0.089, 0.46, 0.43)
    slat(iron, s * 0.73, 0.68, -0.244, 0.07, 0.57, 0.06)
    slat(iron, s * 0.73, 0.64, 0, 0.069, 0.051, 0.55)
  }
  for (let j = 0; j < 4; j++) slat(oak, 0, 0.466, j * 0.123 - 0.18, 2, 0.066, 0.11)
  for (let j = 0; j < 3; j++) slat(0x9d603e, 0, 0.6 + 0.138 * j, -0.214, 2, 0.12, 0.046)
  shade(x, 0.016, z, across ? 2.74 : 1.1, across ? 1.18 : 2.78)
  endThing(x, z, across ? 2 : 0.56, across ? 0.56 : 2, 0, 0.94, 'bench')
}
function cup(x, y, z) {
  cyl(cream, x, y + 0.013, z, 0.083, 0.017)
  cyl(0xfff3de, x, y + 0.062, z, 0.048, 0.09)
  cyl(0x3f2416, x, y + 0.108, z, 0.042, 0.007)
  box(cream, x + 0.054, y + 0.067, z, 0.036, 0.041, 0.018)
}
function nardi(x, z, chess) {
  for (const s of both) {
    const u = x + s * 0.8
    for (const k of both) box(iron, u, 0.238, z + k * 0.167, 0.298, 0.477, 0.054)
    box(0x703a23, u, 0.455, z, 0.434, 0.062, 0.44)
    shade(u, 0, z, 0.97, 0.89)
  }
  box(oak, x, 0.702, z, 0.886, 0.075, 0.76)
  cyl(iron, x, 0.334, z, 0.07, 0.67)
  cyl(iron, x, 0.048, z, 0.28, 0.066)
  if (chess) {
    box(0x572e1e, x, 0.764, z, 0.622, 0.056, 0.622)
    decal(chess, x, 0.797, z, 0.608, 0.608, 0, -PI / 2)
    for (const s of both)
      for (let i = 0; i < 8; i++) {
        const c = s === 1 ? cream : 0x41261a,
          v = z + (i - 3.5) * 0.071
        for (let j = 0; j < 2; j++) {
          const u = x + s * (0.248 - 0.071 * j)
          cyl(c, u, 0.819, v, 0.019, 0.052)
          orb(c, u, j ? 0.848 : 0.872, v, 0.042, j ? 0.046 : 0.072, 0.042)
        }
      }
    return
  }
  box(0x572e1e, x, 0.764, z, 0.525, 0.056, 0.658)
  box(0xecbd7f, x, 0.797, z, 0.492, 0.01, 0.61)
  for (const s of both) {
    cup(x + s * 0.34, 0.747, z + s * 0.21)
    for (let j = 0; j < 12; j++) {
      const v = z + (j - 5.5) * 0.049
      for (let k = 0; k < 4; k++)
        box(
          j % 2 ? 0x984932 : 0x4a291b,
          x + s * (0.215 - 0.045 * k),
          0.804,
          v,
          0.046,
          0.005,
          0.044 - k * 0.011,
        )
      for (let k = 0; k < (j * 7 + s * 2 + 3) % 4; k++)
        cyl((j + (s > 0)) % 2 ? cream : 0x382522, x + s * (0.22 - 0.043 * k), 0.815, v, 0.021, 0.018)
    }
    box(0xfef0c8, x + s * 0.028, 0.82, z + 0.052 * s, 0.029, 0.029, 0.029, null, 0, s * 0.53)
  }
}
function spring(x, z) {
  cyl(0x574b46, x, 0.058, z, 0.49, 0.09)
  cyl(0x885445, x, 0.47, z, 0.189, 0.89)
  cyl(0xc98c6b, x, 0.886, z, 0.309, 0.146)
  cyl(0x61443b, x, 0.966, z, 0.275, 0.017)
  cyl(0xb8e6f2, x, 1.047, z, 0.016, 0.157)
  orb(0x9bd1dc, x, 1.13, z, 0.055, 0.082, 0.062)
}
function parasol(x, z, col, offset = 0) {
  // The two staffed stands use a side mast, leaving a serving window.
  cyl(iron, x + offset, offset ? 1.24 : 1.37, z, 0.038, offset ? 2.48 : 2.74)
  if (offset) box(iron, x + offset / 2, 2.463, z, offset + .07, .047, .051)
  for (let j = 0; j < 12; j++) {
    const a = (TAU * j) / 12,
      color = j % 2 ? 0xfce6bb : col
    // Narrowing rings form a striped, pitched fabric canopy.
    for (let k = 0; k < 7; k++) {
      const r = 0.12 + 0.24 * k
      box(
        color,
        x + r * Math.sin(a),
        2.907 - 0.326 * r,
        z + r * Math.cos(a),
        0.536 * (r + 0.098),
        0.038,
        0.259,
        null,
        0.316,
        a,
      )
    }
    box(color, x + 1.648 * Math.sin(a), 2.282, z + 1.648 * Math.cos(a), 0.885, 0.18, 0.044, null, 0, a)
  }
  orb(honey, x, 2.925, z, 0.136, 0.18, 0.136)
}
function antiquities(x, z, m, col) {
  box(oak, x, 0.42, z, 2.79, 0.81, 0.78)
  box(red, x, 0.852, z, 2.9, 0.07, 0.9)
  for (const s of both) {
    decal(m.stripe, x, 0.488, z + 0.399 * s, 2.72, 0.618, s > 0 ? 0 : PI)
    box(iron, x + 1.18 * s, 1.27, z + 0.254, 0.045, 0.88, 0.048)
    box(oak, x + .952 * s, 1.533, z + 0.245, .915, 0.067, 0.318)
  }
  for (let j = -4; j <= 4; j++) {
    const u = x + j * 0.297,
      c = [0xc38755, 0x9e6240, 0xb39d75, honey][(j + 4) % 4]
    cyl(c, u, 0.921, z - 0.143, 0.109, 0.064)
    orb(c, u, 1.09, z - 0.143, 0.258, 0.29, 0.241)
    cyl(c, u, 1.263, z - 0.143, 0.071, 0.151)
    cyl(honey, u, 1.344, z - 0.143, 0.115, 0.029)
    if (Math.abs(j) < 2) continue
    cyl(c, u, 1.708, z + 0.244, 0.108, 0.255)
    cone(c, u, 1.887, z + 0.244, 0.132, 0.121)
    box(oak, u - 0.094, 1.71, z + 0.18, 0.214, 0.038, 0.041, null, 0, 0, 0.33)
  }
  parasol(x, z + 0.14, col, 1.35)
}
function apron(m) {
  nardi(-10.6, 30)
  nardi(-10.6, 22.92, m.board)
  for (const z of [19.2, 23.32, 27.3]) bench(10.6, z, 1)
  for (const x of [-18, -14, 15, 21]) bench(x, 336)
  for (const [x, z] of [
    [-6.35, 31.5],
    [3.85, 32.1],
    [5.9, 328.6],
    [-3.9, 328.2],
    [1.67, 203.7],
  ])
    spring(x, z)
  antiquities(-11.7, 38, m, red)
  antiquities(-15.2, 38, m, blue)
  for (const [x, z, c] of [
    [-14.7, 76, blue],
    [14, 84, red],
    [14.1, 154, honey],
    [-14.7, 220, red],
    [14.8, 324, blue],
    [-14, 298, honey],
  ])
    parasol(x, z, c)
}
function swings(x, z) {
  for (const s of both)
    for (const d of both) {
      box(blue, x + 1.736 * s, 1.16, z + d * 0.443, 0.088, 2.55, 0.088, null, -d * 0.368)
    }
  cyl(red, x, 2.32, z, 0.084, 3.85, 0, 0, PI / 2)
  for (const s of both) {
    box(honey, x + s * 0.79, 0.522, z, 0.675, 0.081, 0.323)
    for (const k of both) cyl(iron, x + s * 0.79 + 0.283 * k, 1.428, z, 0.014, 1.794)
  }
}
function slide(x, z) {
  for (const k of both) {
    for (const d of both) cyl(blue, x + k * 0.598, 1.238, z + d * 0.54, 0.054, 2.5)
    box(red, x + 0.453 * k, 0.84, z + 1.723, 0.086, 0.21, 2.86, null, 0.516)
    box(honey, x + 0.435 * k, 0.843, z - 1.126, 0.064, 0.086, 1.934, null, -0.924)
    box(blue, x + k * 0.337, 2.542, z, 0.815, 0.082, 1.725, null, 0, 0, -k * 0.501)
    for (let i = 0; i < 5; i++) cyl(red, x + k * 0.592, 1.87, z - 0.43 + i * 0.212, 0.032, 0.78)
  }
  box(honey, x, 1.471, z, 1.33, 0.132, 1.165)
  box(0xcfd7cf, x, 0.76, z + 1.709, 0.844, 0.095, 2.813, null, 0.516)
  for (let j = 0; j < 6; j++)
    cyl(honey, x, 0.194 + j * 0.239, z - 1.622 + 0.18 * j, 0.036, 0.87, 0, 0, PI / 2)
}
// Wood trellis, patchy summer cover, late-afternoon tea and a line of washing.
export function vineLeaves() {
  const map = paint(256, 256, (c) => {
    for (let i = 0; i < 72; i++) {
      const x = 128 + Math.cos(i * 3.97) * Math.sqrt(i) * 12.8,
        y = 128 + Math.sin(i * 3.97) * Math.sqrt(i) * 12.8
      c.save()
      c.translate(x, y)
      c.rotate(i * 2.1)
      c.fillStyle = ['#406627', '#748627', '#507a27', '#657e31', '#79993e'][i % 5]
      c.beginPath()
      for (let j = 0; j < 30; j++) {
        const a = (j * TAU) / 30,
          r = 17 + 4 * Math.sin(a * 5) + 1.9 * (j % 2)
        c.lineTo(Math.sin(a) * r, Math.cos(a) * r)
      }
      c.closePath()
      c.fill()
      c.strokeStyle = '#a6ad5866'
      c.beginPath()
      c.moveTo(0, 17)
      c.lineTo(0, -14)
      c.stroke()
      c.restore()
    }
  })
  return std(0xffffff, { map, side: T.DoubleSide, alphaTest: 0.52 })
}
function trellis() {
  const vine = vineLeaves()
  for (const s of both) {
    for (const k of both) box(oak, 75.6 + s * 2.11, 1.3, 89.9 + k * 1.191, 0.113, 2.61, 0.113)
    box(oak, 75.6, 2.65, 89.9 + s * 1.191, 4.81, 0.153, 0.138)
  }
  for (let j = -6; j <= 6; j++) box(oak, 75.6 + j * 0.369, 2.756, 89.9, 0.083, 0.134, 3.34)
  for (let i = 0; i < 42; i++) {
    const x = 75.6 + 2.13 * Math.cos(i * 2.7),
      z = 89.9 + 1.35 * Math.sin(i * 2.28)
    decal(vine, x, 2.84 + 0.13 * Math.sin(i), z, 1.47, 1.26, i, -PI / 2 + 0.473 * Math.sin(i * 7))
    if (i % 3 === 0) decal(vine, x, 2.68, z, 1.12, 0.633, i * 0.36, -0.08)
    if (i % 5 === 0)
      for (let j = 0; j < 7; j++)
        orb(
          0x524057,
          x + 0.049 * Math.cos(j * 2.34),
          2.628 - 0.029 * j,
          z + 0.04 * Math.sin(j * 2.34),
          0.069,
          0.077,
          0.067,
        )
  }
  nardi(75.6, 89.9)
  for (let j = 0; j < 2; j++) {
    const z = 94.41 + j * 8.53
    cyl(iron, 66.1, 1.45, z, 0.034, 2.94)
    box(0x48423b, 60.83, 3.51, z, 10.66, 0.018, 0.018, null, 0, 0, -0.11)
    for (let i = 0; i < 8; i++) {
      const u = 57.03 + 1.107 * i,
        h = 0.682 + Math.cos(3 * i + j) * 0.17,
        y = 3.512 - (u - 60.83) * 0.11
      const c = [0xf5e7d7, 0x80a5b5, 0xb55b42, 0xe5d8cb, 0x556683][(j + i) % 5]
      box(c, u, y - h * 0.5, z, 0.861, h, 0.021, null, 0, 0, -0.11)
      for (const s of both) box(oak, u + s * 0.32, y - s * 0.037, z, 0.025, 0.096, 0.049)
    }
  }
}
function garage(x, z, n, step, side = false) {
  for (let i = 0; i < n; i++) {
    const c = [0x56686c, 0x783f33, 0x9b8974, 0x4e6063, 0x475044][i % 5]
    function slab(color, u, y, offset, w, h, d) {
      const a = (i + 0.5) * step + u
      if (side) box(color, x - offset, y, z + a, d, h, w)
      else box(color, x + a, y, z + offset, w, h, d)
    }
    slab(iron, 0, 1.35, 0.017, step - 0.076, 2.68, 0.137)
    for (const k of both) {
      slab(c, k * step * 0.239, 1.294, 0.106, step * 0.468, 2.596, 0.085)
      for (let j = 0; j < 3; j++)
        slab(iron, k * step * 0.239, 0.304 + j * 0.972, 0.166, step * 0.46, 0.038, 0.02)
      slab(honey, k * 0.116, 1.193, 0.17, 0.044, 0.19, 0.081)
    }
    slab(iron, 0, 2.72, 0.236, step, 0.087, 0.523)
  }
}
function loggias() {
  // A stack of open loggias on the long inner face of 14/2. The fifth
  // floor and the Vardavar bucket use the same facade coordinates.
  const { x, y: deck, z } = neighbourBalcony
  // Utility risers, grilles and a recessed residential entry break up
  // the storefront glazing on the back of the Vardanants block.
  for (let j = -2; j <= 2; j++) {
    const a = z + 5.47 * j
    box(0xb98770, 55.967, 1.823, a, 0.228, 3.648, 5.5)
    box(0x735042, 56.104, 0.324, a, 0.137, 0.649, 5.51)
    box(0xe1b395, 56.112, 3.604, a, 0.256, 0.173, 5.517)
    if (!j) {
      box(0x533932, 56.151, 1.44, a, 0.16, 2.885, 2.374)
      for (const k of both) {
        box(0x2f4649, 56.234, 1.42, a + k * 0.513, 0.104, 2.682, 0.979)
        box(0x496160, 56.302, 0.544, a + k * 0.513, 0.035, 0.83, 0.832)
        box(0x162936, 56.302, 1.887, a + k * 0.513, 0.038, 1.396, 0.823)
        for (let t = -1; t <= 1; t++) box(iron, 56.336, 1.887, a + k * 0.513 + t * 0.222, 0.047, 1.406, 0.03)
        box(0xd5b782, 56.338, 1.214, a + k * 0.14, 0.061, 0.386, 0.055)
      }
      box(iron, 56.773, 2.962, a, 1.46, 0.111, 2.987, null, 0, 0, -0.076)
      box(mat.bulb, 56.422, 2.851, a, 0.196, 0.114, 0.536)
      decal(label('14 / 2', '#1b354b', '#ffefca', 1.812), 56.199, 2.11, a + 1.91, 0.93, 0.511, PI / 2)
      for (let t = 0; t < 3; t++)
        box(0x967f71, 56.667 - 0.142 * t, 0.055 + 0.112 * t, a, 1.321 - 0.29 * t, 0.129, 2.625)
      continue
    }
    for (const k of both) {
      const u = a + 1.117 * k
      box(0xe6bd9a, 56.143, 1.942, u, 0.196, 1.856, 1.719)
      box(0x26353a, 56.258, 1.942, u, 0.096, 1.638, 1.518)
      for (let t = -3; t <= 3; t++) box(iron, 56.371, 1.942, u + t * 0.218, 0.043, 1.69, 0.031)
      box(0xab8d77, 56.329, 1.061, u, 0.489, 0.125, 1.918)
      box(iron, 56.376, 2.216, u, 0.04, 0.035, 1.581)
    }
  }
  cyl(0xcf9a44, 56.429, 3.43, z, 0.058, 27.591, PI / 2)
  for (const k of both) {
    cyl(0xd6a04c, 56.416, 8.738, z + k * 6.58, 0.059, 17.41)
    for (let j = 0; j < 6; j++) box(iron, 56.24, 1.98 + j * 2.933, z + k * 6.58, 0.491, 0.053, 0.051)
  }
  for (let f = 1; f <= 5; f++) {
    const y = deck + (f - 4) * 3.28
    box(0xccaa91, x - 0.7, y - 0.13, z, 2.3, 0.26, 4.26)
    box(0x876451, x + 0.43, y - 0.15, z, 0.07, 0.17, 4.31)
    for (const s of both) {
      box(iron, x - 0.6, y + 0.96, z + s * 2, 2.04, 0.068, 0.066)
      box(iron, x + 0.39, y + 0.48, z + s * 2, 0.07, 0.97, 0.07)
      box(0x963c26, x + 0.44, y + 0.82, z + s * 1.43, 0.32, 0.35, 0.94)
      for (let i = -3; i <= 3; i++) {
        const a = z + s * 1.44 + i * 0.126
        orb(i % 2 ? 0x53652a : 0x6c7937, x + 0.52, y + 1.04, a, 0.354, 0.31, 0.31)
        orb(
          f % 2 ? 0xe74a42 : 0xffb47d,
          x + 0.64,
          y + 1.17 + 0.067 * Math.sin(i * 4 + f),
          a,
          0.14,
          0.15,
          0.154,
        )
      }
    }
    for (const h of [0.14, 0.96]) box(iron, x + 0.39, y + h, z, 0.067, 0.06, 4.1)
    for (let k = -10; k <= 10; k++) box(iron, x + 0.39, y + 0.53, z + k * 0.19, 0.027, 0.81, 0.029)
    if (f === 5 || f === 2) {
      const awning = f === 5 ? 0x396761 : 0xb4643b
      for (let j = -7; j <= 7; j++) {
        box(
          j % 2 ? awning : 0xe1ceac,
          x - 0.65,
          y + 2.73,
          z + j * 0.29,
          2.59,
          0.075,
          0.29,
          null,
          0,
          0,
          -0.163,
        )
        box(j % 2 ? awning : 0xe1ceac, x + 0.62, y + 2.46, z + j * 0.29, 0.049, 0.174, 0.29)
      }
    }
  }
}
function yard() {
  loggias()
  garage(66, 81.91, 3, 3.17)
  garage(76.08, 85.12, 9, 3.14)
  garage(69.41, 119.77, 6, 3.1, true)
  box(0x8f5947, 75.93, 0.024, 98.61, 18.15, 0.046, 21.79)
  box(0xd0b184, 75.93, 0.054, 98.61, 17.71, 0.029, 21.39)
  for (const [x, z, r, c] of [
    [72, 100.2, 3.44, 0x9c5845],
    [80, 93.64, 3.09, 0x568179],
    [78, 104, 2.36, 0x969743],
  ])
    cyl(c, x, 0.078, z, r, 0.017)
  slide(72, 99.4)
  swings(80, 93)
  bench(78, 106)
  bench(68.2, 92.6, -1)
  bench(83.5, 105, 1)
  spring(68.45, 106.3)
  trellis()
  for (const s of both) {
    const z = s > 0 ? 83 : 90.4
    decal(label(s > 0 ? '14 / 1' : '14 / 2', '#274862', '#fff7eb', 1.75), 38.3, 2.98, z, 1.21, 0.664, -PI / 2)
    decal(label(s > 0 ? '14 / 1' : '14 / 2', '#274862', '#fff7eb', 1.75), 55.94, 2.98, z, 1.21, 0.664, PI / 2)
  }
  // Shop entrance and lit windows face the north lane beside the garages.
  const x = 83.4,
    z = 118.98
  box(0x293f39, x, 1.57, z, 12.11, 3.14, 0.352)
  for (let i = -3; i <= 3; i++) {
    const u = x + i * 1.65
    box(i ? 0x355456 : 0x64807e, u, 1.36, z - 0.2, 1.49, 2.61, 0.074)
    for (let j = 0; j < 3; j++) {
      box(0xe6d1ac, u, 0.52 + j * 0.59, z - 0.274, 1.39, 0.049, 0.053)
      if (i)
        for (let k = -3; k <= 3; k++)
          box(
            [red, honey, cream, blue][(i + j + k + 8) % 4],
            u + 0.187 * k,
            0.682 + j * 0.59,
            z - 0.25,
            0.118,
            0.242,
            0.048,
          )
    }
  }
  box(0x943a32, x, 3.158, z - 0.178, 12.11, 0.891, 0.382)
  decal(label('88  ·  ՍՈՒՊԵՐՄԱՐԿԵՏ', '#a22d24', '#fff3d3', 7), x, 3.164, z - 0.388, 5.86, 0.76, PI)
}

function dragon() {
  const pattern = paint(384, 1024, (c, w, h) => {
    c.fillStyle = '#ac3723'
    c.fillRect(0, 0, w, h)
    c.lineJoin = 'miter'
    for (let y = -128; y <= h + 128; y += 256) {
      for (const [size, color] of [
        [180, '#f8eee2'],
        [154, '#185247'],
        [129, '#f8eee2'],
        [108, '#c9482a'],
        [66, '#f8eee2'],
        [43, '#352e34'],
      ]) {
        c.beginPath()
        for (const s of both) {
          const u = w / 2
          c.lineTo(u + size * s, y)
          c.lineTo(u + size * s * 0.5, y - size * s * 0.5)
          c.lineTo(u + size * s * 0.5, y - size * s * 0.72)
          c.lineTo(u + size * s * 0.25, y - size * s * 0.72)
          c.lineTo(u, y - size * s * 0.96)
        }
        c.closePath()
        c.fillStyle = color
        c.fill()
      }
    }
  })
  const rug = std(0xffffff, { map: pattern })
  for (let j = 0; j < 3; j++) decal(rug, 27.6, 0.076, -22.4 - j * 17.1, 8.52, 17.1, 0, -PI / 2)
  // The raised fold and timber climbing frame follow the carpet stripes.
  for (let i = -8; i <= 8; i++) {
    const x = 28 + i * 0.21
    for (const k of both)
      box(Math.abs(i) % 3 ? red : 0xd87932, x, 0.82, -46 + k * 1.234, 0.207, 0.13, 2.91, null, k * 0.55)
  }
  for (const s of both) {
    for (let k = -1; k <= 1; k++) box(oak, 28 + 1.7 * s, 0.985, -46 + k * 1.3, 0.118, 2, 0.139)
    box(honey, 28 + s * 1.72, 2.2, -46, 0.177, 0.155, 3.1)
  }
  for (let i = -5; i <= 5; i++) cyl(honey, 28, 2.2, -46 + i * 0.286, 0.056, 3.56, 0, 0, PI / 2)
  swings(27.2, -25)
  for (const z of [-31, -39, -56, -63]) bench(23.67, z, -1)
  for (let j = 0; j < 4; j++) {
    for (const s of both) cyl(blue, 27.6 + s * 0.66, 0.41, -57 + j * 1.25, 0.041, 0.82)
    cyl(blue, 27.6, 0.818, -57 + j * 1.25, 0.041, 1.32, 0, 0, PI / 2)
  }
}
function lineCourt() {
  const map = paint(768, 1152, (c, w, h) => {
    c.translate(w / 2, h / 2)
    c.scale(53, 53)
    c.fillStyle = '#426c62'
    c.fillRect(-8, -12, 16, 24)
    c.fillStyle = '#943f32'
    for (const s of both) c.fillRect(-2.26, s * 4.46, 4.52, s * 5.68)
    c.lineWidth = 0.068
    c.strokeStyle = '#fff2cf'
    c.strokeRect(-6.66, -10.14, 13.32, 20.28)
    for (const s of both) {
      c.strokeRect(-2.26, s * 4.46, 4.52, s * 5.68)
      c.beginPath()
      c.arc(0, s * 4.46, 1.76, 0, TAU)
      c.stroke()
      c.beginPath()
      c.arc(0, s * 9.36, 6.05, s > 0 ? PI : 0, s > 0 ? TAU : PI)
      c.stroke()
    }
    c.beginPath()
    c.arc(0, 0, 1.53, 0, TAU)
    c.stroke()
    c.fillStyle = '#fff8e0'
    c.fillRect(-6.66, -0.037, 13.32, 0.074)
    c.beginPath()
    c.arc(0, -4.46, 0.29, 0, TAU)
    c.fill()
    for (let i = 0; i < 23000; i++) {
      c.fillStyle = i % 2 ? '#fff2' : '#0002'
      c.fillRect(7.28 * Math.sin(i * 5.702), 10.9 * Math.cos(i * 2.357), 0.017, 0.018)
    }
  })
  box(0x344840, 0, 0.021, 0, 14.39, 0.043, 21.68)
  decal(std(0xffffff, { map }), 0, 0.055, 0, 14.27, 21.6, 0, -PI / 2)
}
function sports() {
  lineCourt()
  for (const s of both)
    for (const k of both) {
      const x = s * 7.1,
        z = k * 7.6
      cyl(iron, x, 2.87, z, 0.063, 5.74)
      box(iron, x, 5.735, z, 0.367, 0.31, 0.88)
      box(mat.bulb, x - s * 0.126, 5.65, z, 0.184, 0.237, 0.827, null, 0, 0, s * 0.45)
    }
  const wire = paint(64, 64, (c, w, h) => {
    c.strokeStyle = '#b1bcb4'
    c.lineWidth = 4
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(w, h)
    c.moveTo(0, h)
    c.lineTo(w, 0)
    c.stroke()
  })
  wire.wrapS = wire.wrapT = T.RepeatWrapping
  wire.repeat.set(48, 15)
  const meshFence = std(0x607572, { map: wire, alphaTest: 0.35, side: T.DoubleSide })
  for (const q of netting.slice(0, 6)) {
    const across = q.w > q.d,
      w = 2 * Math.max(q.w, q.d)
    decal(meshFence, q.x, q.top / 2, q.z, w, q.top, across ? 0 : PI / 2)
    for (const y of [0.18, q.top / 2, q.top]) box(iron, q.x, y, q.z, q.w * 2, 0.057, q.d * 2)
    for (let j = -2; j <= 2; j++)
      cyl(
        iron,
        q.x + (across ? j * w * 0.25 : 0),
        q.top / 2,
        q.z + (!across ? j * w * 0.25 : 0),
        0.054,
        q.top,
      )
  }
  for (const s of both) {
    const z = s * 9.87
    cyl(iron, 0, 1.9, s * 10.22, 0.083, 3.8)
    box(iron, 0, 3.312, s * 10.08, 0.125, 0.153, 0.44)
    box(cream, 0, 3.398, z, 1.78, 1.063, 0.087)
    for (const k of both) {
      box(red, k * 0.298, 3.286, z - s * 0.054, 0.047, 0.476, 0.024)
      box(red, 0, 3.286 + k * 0.22, z - s * 0.054, 0.616, 0.039, 0.024)
      for (let j = 0; j < 5; j++)
        box(j % 2 ? red : cream, k * 1.47, 0.213 + 0.4 * j, s * 9.95, 0.095, 0.4, 0.105)
    }
    for (let j = -3; j < 4; j++) box(j % 2 ? cream : red, j * 0.426, 2.063, s * 9.95, 0.431, 0.093, 0.107)
    box(red, 0, 3.05, s * 9.676, 0.153, 0.057, 0.39)
    for (let j = 0; j < 16; j++) {
      const a = (TAU * j) / 16
      box(
        0xd34822,
        0.235 * Math.sin(a),
        3.05,
        9.36 * s + 0.235 * Math.cos(a),
        0.101,
        0.028,
        0.026,
        null,
        0,
        a,
      )
      for (const k of both)
        box(
          cream,
          0.181 * Math.sin(a),
          2.862,
          9.36 * s + 0.181 * Math.cos(a),
          0.009,
          0.428,
          0.009,
          null,
          0.29,
          a,
          0.366 * k,
          false,
        )
    }
  }
}
export function quarter(build, m, jet) {
  const stoneGarden = build(market, 'Խաչքարերի պուրակ', () => khachkarPark(bench, jet))
  const gate = build(market, 'Վերնիսաժ · Սուրճ', () => apron(m))
  const court = build(pitch, 'Վարդանանց · խաղադաշտ', sports)
  const garden = build(market, 'Վարդանանց · բակ', yard)
  const carpet = build(market, 'Վիշապագորգ', dragon)
  const ball = mesh(new T.SphereGeometry(0.123, 16, 12), std(0xd06b2b), 0, 0, 0, true, court)
  const seam = new T.TorusGeometry(0.123, 0.0037, 4, 24),
    dark = std(0x321e18)
  for (const a of [0, PI / 2]) mesh(seam, dark, 0, 0, 0, false, ball).rotation.y = a
  mesh(seam, dark, 0, 0, 0, false, ball).rotation.x = PI / 2
  // Warm pools of light share a single additive falloff across the stalls.
  const glow = flat(0xffad5c, {
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    map: paint(96, 96, (c) => {
      const g = c.createRadialGradient(48, 48, 0, 48, 48, 47)
      g.addColorStop(0, '#ffcc82')
      g.addColorStop(0.35, '#ffc97377')
      g.addColorStop(1, '#ffa53100')
      c.fillStyle = g
      c.fillRect(0, 0, 96, 96)
    }),
  })
  const lights = build(market, 'Լույսեր', () => {
    for (const z of [
      34, 45, 54, 63, 72, 85, 94, 103, 112, 126, 135, 144, 159, 171, 182, 205, 226, 237, 255, 274, 287, 304,
      317, 329,
    ])
      for (const x of [-9.8, 0, 9.8]) decal(glow, x, 0.09, z, 8.2, 12, 0, -PI / 2)
    for (const k of both) for (const s of both) decal(glow, 94 + s * 4, 0.085, 98 + k * 6, 12, 15, 0, -PI / 2)
  })
  return (x, z, t) => {
    stoneGarden.visible = Math.abs(x) < 144 && Math.abs(z + 81) < 188
    gate.visible = Math.abs(x) < 92 && z > -110 && z < 451
    garden.visible = court.visible = Math.abs(x - 78) < 95 && Math.abs(z - 98) < 99
    carpet.visible = Math.abs(x - 27) < 106 && Math.abs(z + 42) < 126
    lights.visible = evening.value > 0.01 && gate.visible
    glow.opacity = 0.48 * evening.value
    const p = gameOfThree.court === pitch && gameOfThree.ball(t)
    ball.visible = !!p
    if (p) {
      ball.position.set(...p)
      ball.rotation.x = -10 * t
    }
  }
}
