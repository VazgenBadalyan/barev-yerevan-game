import { band, ledge, row } from './amiryanStone.js'
import { orb, mat, label, PI } from './engine.js'
import { school, median, inn, galleryHotel, vienna, planters, terraces } from './koghPlan.js'
const dark = 0x2e2a29,
  zinc = 0x444346,
  ash = 0x695b51,
  white = 0xf3e5d1,
  pale = 0xfaddb1,
  peach = 0xdfa885,
  brown = 0x74442f,
  glass = 0x506577
const sides = [-1, 1]
function bead(f, c, x, y, z, w, h = w, d = w) {
  const [a, b] = f.point(x, z)
  orb(c, a, y, b, w, h, d)
}
function stairs(f, i) {
  const { cx, width, count, depth, run, rise } = terraces[i]
  for (let j = 0; j < count; j++) {
    const d = depth - run * j
    f.box(0xa69d93, cx, j * rise + rise * 0.4, d / 2, width, rise * 1.18, d)
    f.box(0xe0d8cb, cx, (j + 1) * rise - 0.019, d / 2, width + 0.03, 0.038, d + 0.032)
  }
}
function door(f, x, y, width, top, tint = dark, tile = 13) {
  const h = top - y,
    n = width > 4 ? 4 : 2
  f.panel(x, y, top, 0.136, width, 0xffd8a4, tile)
  for (let j = 0; j <= n; j++) f.box(tint, x + width * (j / n - 0.5), y + h / 2, 0.173, 0.088, h, 0.114)
  for (let j of [y + 0.06, top - 0.64, top]) f.box(tint, x, j, 0.177, width, 0.092, 0.115)
  for (let s of sides) f.box(pale, x + s * 0.136, y + 1.111, 0.253, 0.035, 0.713, 0.05)
}
function motelWindows(e, w, h) {
  const n = Math.floor(w / 3.15)
  for (let k = 0; k < n; k++) {
    let x = w * ((k + 0.5) / n - 0.5)
    for (let y = 0.97; y < h - 1.9; y += 3.3) e.window(x, y, y + 1.87, 1.81, 0.055, k + Math.floor(y), false)
  }
}
function medianHotel(f, outline) {
  outline(20.3, 0xb29178, (e, w, h) => {
    if (Math.abs(e.dir) < 0.009) return
    motelWindows(e, w, h)
  })
  f.panel(0, -0.3, 3.7, 0.074, 64.27, 0x656159, 1)
  for (let i = 0; i < 5; i++) {
    const y = 3.65 + 3.29 * i
    f.panel(0, y, y + 2.13, 0.07, 64.26, i === 4 ? 0xa49686 : 0xf1e4ce, 1)
    f.box(ash, 0, y + 2.17, 0.174, 64.33, 0.108, 0.382)
    f.box(white, 0, y - 0.078, 0.128, 64.3, 0.107, 0.237)
    for (let j = 0; j < 19; j++) {
      const x = (j - 9) * 3.325,
        l = (j + 6 * i) % 5 === 1 ? 1.31 : 2.23
      f.panel(x, y + 0.16, y + 2.024, 0.099, l + 0.16, white, 21)
      f.panel(x, y + 0.25, y + 1.938, 0.112, l, 0xb3bfc5, 6 + ((i * 3 + j) % 6))
      f.box(white, x, y + 1.095, 0.141, 0.059, 1.79, 0.073)
      f.box(white, x, y + 1.56, 0.142, l, 0.053, 0.078)
      if ((j * 5 + i * 3) % 9 < 4) {
        const u = x + 1.576
        f.box(0xddddd4, u, y + 1.43, 0.329, 0.734, 0.537, 0.401)
        bead(f, 0x655e58, u - 0.099, y + 1.43, 0.54, 0.418, 0.418, 0.044)
        for (let k = -2; k <= 2; k++) f.box(white, u - 0.099, y + 1.43 + k * 0.066, 0.569, 0.343, 0.015, 0.02)
      }
    }
  }
  for (const x of [-31.99, -12.79, 15.1, 31.89]) f.box(ash, x, 10.12, 0.219, 0.098, 20.26, 0.144)
  f.box(zinc, 0, 20.375, 0.15, 64.58, 0.25, 0.64)
  for (let j = -9; j <= 9; j++) {
    if (j === -1 || j === -2 || j === 5) continue
    f.panel(3.32 * j, 0.57, 2.98, 0.122, 2.97, 0xe0c1a5, j < 0 || j > 4 ? 12 + ((j + 10) % 9) : 6 + (j % 3))
    f.box(dark, 3.32 * j, 1.77, 0.186, 0.074, 2.41, 0.126)
  }
  const a = f.shift(-5.12, 0)
  stairs(f, 1)
  // A warm lobby behind the black jambs, with two narrower glass leaves.
  // The inset stays behind the final step, and the terrace path stays clear.
  a.panel(0, 0.433, 3.422, 0.103, 6.242, 0x654335, 21)
  a.panel(0, 0.48, 3.24, 0.119, 6.175, 0xeabc7d, 14)
  for (const s of sides) {
    const u = 2.193 * s
    a.panel(u, 0.485, 3.285, 0.143, 1.754, 0xb97d48, 21, 0.57)
    row(15, 1.716, (x) => band(a, x, 1.849, 0.161, 0.039, 2.718, 0x734735), u)
    band(a, u, 1.264, 0.174, 1.764, 0.649, 0x79523a)
    band(a, u, 1.589, 0.179, 1.772, 0.043, 0xf9d9a8)
    band(a, u, 1.403, 0.195, 1.756, 0.145, 0x403733)
    a.sign(label('MedianHotel', '#3f3631', '#ffe1ba', 5), u, 1.407, 0.209, 0.557, 0.12)
    for (const v of [1.286, 3.061]) band(a, s * v, 1.875, 0.289, 0.09, 2.912, 0x211f1f)
    ledge(a, 0.133 * s, 1.577, 0.429, 0.042, 0.808, 0.108, 0xa68e68)
    for (const z of [0.51, 1.42]) ledge(a, s * 1.31, 1.87, z, 0.081, 2.849, 0.936, 0x322e2a)
    band(a, 1.325 * s, 1.856, 1.505, 0.079, 2.86, 0x17191b)
  }
  for (const h of [0.457, 2.909, 3.188]) band(a, 0, h, 0.306, 6.17, 0.093, 0x232326)
  band(a, 0, 1.87, 0.31, 0.05, 2.867, 0x1c2022)
  row(18, 4.489, (x) => band(a, x, 2.722 + 0.104 * Math.cos(x * 3), 0.216, 0.057, 0.18, 0xffe2a6))
  band(a, 0, 2.807, 0.218, 0.328, 0.162, 0x3e7158)
  for (let s of sides) {
    a.box(0xcac1af, s * 3.58, 1.785, 0.84, 0.92, 3.62, 1.87)
    a.box(0x4d4948, s * 3.58, 0.137, 0.84, 0.99, 0.369, 1.92)
    for (let j = 1; j < 6; j++) a.box(0xaba090, 3.58 * s, j * 0.621, 1.784, 0.909, 0.012, 0.01)
  }
  a.box(0x32363b, 0, 3.62, 1.86, 8.14, 0.49, 3.91)
  for (let u = -3; u <= 3; u++)
    for (let z of [0.6, 1.9, 3.18]) {
      a.box(dark, u, 3.31, z, 0.136, 0.21, 0.136)
      bead(a, mat.bulb, u, 3.198, z, 0.091)
    }
  // Pale pier, bronze lattice and small wordmark on the left.
  for (let j = -2; j <= 2; j++)
    for (let slope of sides) {
      const len = 0.478 - 0.083 * Math.abs(j)
      a.box(
        slope === 1 ? 0xac8451 : 0x8a683f,
        -3.58 + j * 0.076,
        2.229,
        1.812 + slope * 0.012,
        0.042,
        len,
        0.024,
        slope * 0.708,
      )
    }
  a.sign(label('MedianHotel', '#c4beb2', '#242429', 4.6), -3.58, 1.84, 1.817, 0.824, 0.182)
  a.sign(label('C I T Y  C E N T E R', '#c4beb2', '#383633', 9), -3.58, 1.711, 1.818, 0.72, 0.072)
  const c = f.shift(17.6, 0)
  door(c, 0, 0, 5.12, 3.16, dark, 12)
  c.box(0x375143, 0, 2.98, 0.821, 5.7, 0.247, 1.68)
  c.sign(label('ԱՖՖՕԳԱՏՈ    /    AFFOGATO', '#283f33', '#ffe4b9', 9), 0, 2.942, 1.679, 4.87, 0.525)
  f.box(0x9d8264, 6.33, 3.25, 1.72, 14.01, 0.109, 3.57)
  for (const x of planters) {
    f.box(dark, x, 0.455, 3.83, 2.248, 0.831, 0.456)
    f.box(0x9d7856, x, 0.602, 3.83, 2.27, 0.391, 0.489)
    for (let j = -4; j <= 4; j++) {
      bead(f, 0x415833, x + j * 0.239, 0.902, 3.83, 0.33, 0.233 + ((j * j) % 3) * 0.108, 0.35)
      bead(f, j % 2 ? 0xeea875 : 0xf3dfb2, x + j * 0.239, 0.996, 3.885, 0.11, 0.082, 0.124)
    }
    f.box(brown, x, 0.809, 1.86, 0.92, 0.076, 0.76)
    f.box(dark, x, 0.41, 1.86, 0.16, 0.782, 0.16)
    for (const s of sides) {
      f.box(ash, x, 0.242, 1.86 + s * 0.661, 0.516, 0.481, 0.49)
      f.box(brown, x, 0.62, 1.86 + s * 0.856, 0.516, 0.61, 0.078)
      bead(f, white, x + 0.18 * s, 0.923, 1.86 + 0.167 * s, 0.137, 0.173, 0.137)
    }
  }
  // Three sagging strands span each section between the courtyard posts.
  for (let j = 0; j <= 3; j++) {
    const u = -0.69 + 4.66 * j
    f.box(zinc, u, 1.69, 3.83, 0.064, 3.38, 0.068)
    if (j === 3) break
    // Cross-braced rail and the two slim caps below the flower boxes.
    for (const y of [0.112, 0.842]) band(f, u + 2.33, y, 4.116, 4.655, 0.068, 0x363335)
    for (const side of sides)
      for (const n of [1, 3])
        f.box(0x383333, u + 1.165 * n, 0.473, 4.115, 2.426, 0.055, 0.057, side * 0.304, false)
    const height = (t) => 3.286 - 0.98 * t * (1 - t)
    for (let z of [3.87, 4.77, 5.67])
      for (let k = 0; k < 9; k++) {
        const x = u + (k * 4.66) / 9,
          y = height(k / 9),
          dy = height((k + 1) / 9) - y
        f.box(zinc, x + 0.259, y + dy / 2, z, 0.528, 0.018, 0.017, Math.atan2(dy, 0.518))
        bead(f, mat.bulb, x, y - 0.052, z, 0.093, 0.133, 0.093)
      }
  }
  for (const x of [-0.69, 3.97, 8.63, 13.29]) f.box(zinc, x, 3.303, 3.17, 0.047, 0.049, 5.31)
}

function conservatory(f, outline) {
  // Two adjoining survey outlines meet at the edge of the glass stair hall.
  function schoolWing(e, w, h) {
    if (w < 2.26) return
    e.panel(0, -0.6, 1.17, 0.037, w, ash, 1)
    e.box(0xf3c499, 0, 13.88, 0.094, w, 0.19, 0.381)
    const n = Math.max(1, Math.floor(w / 3.08))
    for (let i = 0; i < n; i++) {
      const x = w * ((i + 0.5) / n - 0.5)
      for (let j = 0; j < 4; j++) {
        let y = j * 3.28 + 1.085
        e.window(x, y, y + 2.012, Math.min(w * 0.64, 1.964), 0.061, i * 4 + j, false)
        e.box(pale, x, y - 0.077, 0.105, 2.114, 0.138, 0.302)
      }
    }
  }
  outline(14.35, peach, (e, w, h) => {
    if (Math.abs(e.dir) < 0.018 && Math.abs(e.z) < 0.5) return
    if (Math.abs(e.dir + PI / 2) < 0.05 && e.x > -9) return
    schoolWing(e, w, h)
  })
  outline(14.35, 0xe3ac87, schoolWing, 1011874377)
  stairs(f, 0)
  for (let j = 0; j < 7; j++) {
    const x = (j - 3) * 1.967
    for (let i = 0; i < 5; i++)
      f.panel(x, 1.01 + 2.62 * i, 3.63 + 2.62 * i, 0.117, 1.97, 0x696263, 6 + ((i * 3 + j) % 6), 0.73)
  }
  for (let i = 0; i <= 7; i++) f.box(dark, (i - 3.5) * 1.967, 7.61, 0.19, 0.085, 13.21, 0.148)
  for (let i = 0; i <= 5; i++) f.box(dark, 0, 1.023 + 2.62 * i, 0.19, 13.819, 0.089, 0.147)
  door(f.shift(0, 0.149), 0, 1.04, 6.76, 4.739, 0x392627, 8)
  for (let s of sides) {
    f.box(brown, s * 3.49, 2.942, 2.41, 0.21, 3.86, 0.214)
    f.box(0x4c372f, s * 3.49, 4.804, 1.46, 0.24, 0.303, 3.29)
    f.box(0x705e52, s * 1.82, 5.83, 1.5, 4.179, 0.119, 3.192, -s * 0.531)
    for (let z of [0.34, 1.4, 2.41, 3.085]) {
      f.box(brown, s * 1.82, 5.695, z, 4.258, 0.237, 0.164, -s * 0.531)
      f.box(0x392a23, s * 1.82, 5.95, z, 4.27, 0.076, 0.211, -s * 0.531)
    }
    f.box(0x8d715d, s * 3.49, 1.149, 2.41, 0.344, 0.207, 0.357)
  }
  f.box(dark, 0, 6.878, 1.61, 0.296, 0.139, 3.382)
  bead(f, mat.bulb, 0, 5.904, 2.12, 0.345, 0.58, 0.346)
  const entry = f.shift(0, 0.149)
  // Brass kick plates, side windows etched with the opening piano keys.
  for (let i = -2; i <= 2; i++) {
    entry.box(brown, i * 1.69, 2.81, 0.226, 0.109, 3.53, 0.121)
    entry.box(0xb49468, i * 1.69, 2.83, 0.292, 0.022, 3.54, 0.022)
  }
  for (let s of sides) {
    entry.box(brown, s * 1.68, 1.164, 0.218, 3.31, 0.248, 0.093)
    entry.box(pale, s * 0.136, 2.21, 0.324, 0.047, 0.719, 0.084)
    entry.box(0x6a3425, s * 2.537, 2.809, 0.199, 1.568, 0.753, 0.048)
    for (let i = 0; i < 12; i++) {
      const x = s * 2.537 + (i - 5.5) * 0.109
      entry.box(0xebd3a6, x, 2.808, 0.238, 0.099, 0.49, 0.021)
      if (![2, 6, 9, 11].includes(i)) entry.box(dark, x + 0.051, 2.911, 0.253, 0.056, 0.282, 0.03)
    }
  }
  f.sign(label('Պ. Ի. ՉԱՅԿՈՎՍԿՈՒ ԱՆՎԱՆ ԴՊՐՈՑ', '#392a24', '#ffdf9c', 10), 0, 4.433, 0.367, 5.901, 0.53)
  const wall = f.shift(-6.904, 3.236, -PI / 2)
  wall.box(0xa33922, -3.048, 7.03, 0.215, 0.155, 14.21, 0.144)
  wall.panel(0, 3.4, 7.047, 0.21, 2.11, 0x715d52, 1)
  for (let u of sides) wall.box(white, 1.094 * u, 5.215, 0.269, 0.119, 3.729, 0.284)
  for (let y of [3.39, 7.074]) wall.box(pale, 0, y, 0.265, 2.29, 0.115, 0.29)
  bead(wall, 0xbdac95, 0, 4.111, 0.24, 1.329, 1.045, 0.448)
  bead(wall, 0xe7d7bc, 0.046, 5.349, 0.328, 0.834, 1.18, 0.626)
  bead(wall, 0xbba790, -0.125, 5.844, 0.264, 0.982, 0.55, 0.636)
  bead(wall, 0xa38f7b, 0.114, 4.97, 0.469, 0.749, 0.727, 0.495)
  wall.box(0xb09882, 0, 2.113, 0.218, 3.23, 1.633, 0.349)
  wall.sign(label('ԵՐԱԺՇՏԱԿԱՆ ԴՊՐՈՑ', '#dac4a4', '#544439', 6), 0, 2.226, 0.411, 2.976, 0.546)
  wall.sign(label('№ 36', '#dac4a4', '#544439', 2), 0, 1.704, 0.411, 0.746, 0.384)
}
function gallery(f, outline) {
  outline(7.3, 0xca896e, (e, w, h) => {
    if (Math.abs(e.dir) > 0.024) motelWindows(e, w, h)
  })
  for (const x of [-4.12, 0, 4.12]) {
    if (x) f.window(x, 0.764, 2.87, 1.998, 0.106, 5)
    f.window(x, 3.91, 6.46, 1.696, 0.112, 7)
    f.box(ash, x, 3.71, 0.503, 2.829, 0.161, 1.313)
    f.box(dark, x, 4.783, 1.115, 2.838, 0.062, 0.068)
    for (let j = -7; j <= 7; j++) f.box(dark, x + j * 0.194, 4.257, 1.111, 0.041, 1.021, 0.044)
    for (let k of sides) f.box(dark, x + 1.389 * k, 4.782, 0.55, 0.067, 0.057, 1.141)
  }
  door(f, 0, 0.027, 2.782, 3.184, dark, 8)
  f.box(dark, 0, 3.116, 0.543, 3.71, 0.364, 1.34)
  f.sign(label('Elysium Gallery', '#302627', '#fcebc3', 7), 0, 3.096, 1.224, 3.31, 0.494)
  for (const x of [-2.409, 2.438]) {
    f.box(brown, x, 0.276, 0.48, 0.648, 0.58, 0.649)
    for (let j = 0; j < 6; j++)
      bead(f, 0x455c31, x + 0.228 * Math.sin(j * 3), 0.779 + j * 0.411, 0.396, 0.853, 1.036, 0.718)
  }
}
function annex(cafe) {
  return (f, outline) => {
    const h = cafe ? 7.3 : 10.6
    outline(h, 0xe6cbac, (e, w) => {
      if (w < 2.7) return
      const n = Math.max(1, Math.round(w / 4.18))
      e.panel(0, -0.6, 3.571, 0.037, w, 0x534444, 1)
      for (let j = 0; j < n; j++) {
        const x = w * ((j + 0.5) / n - 0.5)
        e.panel(x, 0.168, 3.297, 0.071, (w / n) * 0.819, 0xc8ad98, cafe ? 12 + (j % 3) : 6 + (j % 6))
        e.box(dark, x, 1.723, 0.138, 0.074, 3.193, 0.117)
        e.box(dark, x, 2.552, 0.139, (w / n) * 0.83, 0.07, 0.127)
        for (let y = 4.214; y < h - 2; y += 3.23) e.window(x, y, y + 2.19, 1.754, 0.084, j)
      }
      e.box(ash, 0, h - 0.331, 0.116, w + 0.061, 0.186, 0.469)
    })
    if (cafe) {
      f.box(0x61372f, 0, 3.026, 0.801, 8.31, 0.19, 1.643)
      f.sign(label('VIENNA', '#532c25', '#ffedbb', 5), 0, 2.996, 1.654, 2.881, 0.546)
    } else f.sign(label('ibis', '#b81823', '#fff7ee', 1), -11, 4.86, 0.438, 1.514, 1.514)
  }
}
export const koghModels = [
  [33292762, school, conservatory],
  [33292768, median, medianHotel],
  [361775257, galleryHotel, gallery],
  [1015155501, inn, annex(false)],
  [1015155502, vienna, annex(true)],
]
