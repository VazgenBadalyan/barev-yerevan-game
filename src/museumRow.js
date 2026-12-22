import { glass, letters, plate, stoneBox, windows } from './stationBuildings.js'
const pink = 0xc68b67,
  cream = 0xecd3b1,
  slate = 0x3c4140,
  black = 0x262328,
  grey = 0x716960,
  sides = [-1, 1]
const row = (n, width, draw) => {
  for (let i = 0; i < n; i++) draw(width * ((i + 0.5) / n - 0.5), i)
}
function door(f, x, z, w, h, trim = black) {
  f.box(trim, x, h * 0.5, z, w + 0.29, h + 0.3, 0.18)
  glass(f, x, 0, w, h, z + 0.127, 13, 2, trim)
  for (const s of sides) f.box(0xd5ab67, x + s * 0.11, 1.23, z + 0.217, 0.043, 0.524, 0.075)
}
// Project the ivory colonnade in front of the pink tuff. The rear openings
// stay visible through the tall arches when walking towards the corner.
function archScreen(f, t, x, r, spring, base, depth, thickness, color) {
  const front = depth,
    back = depth - 0.59
  const pt = (a, rad, z) => [x + rad * Math.cos(a), spring + rad * Math.sin(a), z]
  for (let i = 0; i < 24; i++) {
    const a = (Math.PI * i) / 24,
      b = (Math.PI * (i + 1)) / 24,
      R = r + thickness
    f.quad([pt(a, r, front), pt(a, R, front), pt(b, R, front), pt(b, r, front)], 1, color)
    f.quad([pt(a, r, back), pt(a, r, front), pt(b, r, front), pt(b, r, back)], 1, color)
    f.quad([pt(a, R, front), pt(a, R, back), pt(b, R, back), pt(b, R, front)], 1, color)
    f.quad([pt(b, r, back), pt(b, R, back), pt(a, R, back), pt(a, r, back)], 1, color)
  }
  for (const s of sides)
    stoneBox(f, x + s * (r + thickness / 2), base, depth - 0.285, thickness, spring - base, 0.566, color)
}
function khach(f, t, level) {
  const w = 35.34,
    count = 6,
    bay = w / count
  f.panel(0, -1, 14.7, 0.024, w, 0xc38a68, 0)
  row(count, w, (x, i) => {
    const base = level(x, 0.6)
    t.arch(f, x, base + 0.435, 3.2, 1.429, 0.11, 0xa66b4e, 0x3c4448)
    glass(f, x, base + 0.51, 2.639, 2.65 - base, 0.212, 8 + (i % 3), 3, slate)
    if (i === 1 || i === 4) {
      t.arch(f, x, 5.497, 9.424, 1.779, 0.129, pink)
      glass(f, x, 5.613, 3.511, 3.812, 0.264, 9, 4, 0x694336)
      t.rail(f, x, 5.33, 0.861, 3.84)
    } else {
      // Round windows between the outer vaults.
      for (let j = 0; j < 24; j++) {
        const a = (j * Math.PI) / 12,
          b = a + Math.PI / 12
        const point = (d, r) => [x + Math.cos(d) * r, 8.743 + Math.sin(d) * r, 0.168]
        f.quad([point(a, 0), point(a, 1.11), point(b, 1.11), point(b, 0)], 21, 0x473b35)
        f.quad([point(a, 1.11), point(a, 1.253), point(b, 1.253), point(b, 1.11)], 1, pink)
      }
      for (let j = -1; j <= 1; j++)
        f.box(0x815c3e, x + j * 0.534, 8.74, 0.197, 0.083, j ? 1.91 : 2.218, 0.087)
    }
    archScreen(f, t, x, bay * 0.5 - 0.451, 12.65, base - 0.541, 1.421, 0.45, cream)
    for (const s of sides) {
      f.box(0xb88a65, x + s * 2.294, 3.681, 1.119, 0.155, 0.435, 0.276)
      f.box(0xffe6a9, x + s * 2.294, 3.623, 1.292, 0.157, 0.197, 0.041)
    }
  })
  door(f, bay * 0.5, 0.467, 2.348, 2.961, 0x7c482e)
  plate(f, bay * 0.5, 3.651, 0.753, 4.67, 0.54, 'ԱՐԱՄ ԽԱՉԱՏՐՅԱՆ', '#512d23')
  letters(f, 0, 11.801, 0.22, 20.62, 0.656, 'ԱՐԱՄ ԽԱՉԱՏՐՅԱՆԻ ՏՈՒՆ-ԹԱՆԳԱՐԱՆ')
  const g = f.shift(16.627, 1.402)
  plate(g, 0, 1.896, 0.181, 0.718, 0.933, '3', '#233957')
}
function poet(f, t) {
  const wine = 0x8b3d2a,
    stone = 0x65584e
  f.panel(0, -1, 6.72, 0.026, 16.45, stone, 22)
  f.box(stone, 0, 6.866, 0.162, 16.57, 0.333, 0.39)
  stoneBox(f, 0, 0.01, 0.268, 5.113, 7.872, 0.582, wine)
  t.arch(f, 0, 3.09, 5.27, 2.213, 0.617, stone, 0x47281c)
  t.arch(f, 0, 3.15, 4.885, 0.832, 0.748, cream)
  glass(f, 0, 3.271, 1.548, 1.623, 0.798, 9, 2, cream)
  t.pediment(f.shift(0, 0.765), 5.97, 7.956, 1.308, stone)
  door(f, 0, 0.728, 1.846, 2.644, cream)
  f.box(0x8c7363, 0, 3.029, 0.788, 3.41, 0.253, 1.39)
  t.rail(f, 0, 3.134, 1.362, 3.225, 0x34231b)
  for (const s of sides) {
    const x = s * 5.159
    t.arch(f, x, 0.913, 3.902, 1.426, 0.204, grey)
    glass(f, x, 1.094, 2.735, 2.769, 0.295, 8, 4, cream)
    for (let i = -3; i <= 3; i++)
      f.box(cream, x + i * 0.352, 4.2, 0.302, 0.059, Math.sqrt(1.8 - (i * 0.352) ** 2), 0.086)
    f.box(cream, x, 0.912, 0.292, 3.291, 0.199, 0.561)
    stoneBox(f, s * 3.357, 0.003, 0.476, 0.809, 1.842, 0.809, grey)
    for (let j = 0; j < 15; j++) {
      const u = s * (3.797 + 0.292 * j)
      f.box(black, u, 0.933, 0.658, 0.039, 1.873, 0.046)
      f.box(black, u, 1.925, 0.656, 0.101, 0.118, 0.095, Math.PI / 4)
    }
    for (const y of [0.216, 1.595]) f.box(black, s * 5.876, y, 0.667, 4.168, 0.067, 0.072)
  }
  plate(f, -1.854, 1.729, 0.711, 1.005, 0.648, 'ԻՍԱՀԱԿՅԱՆ', '#3b2e27')
  t.tricolor(f, -3.2, 6.945, 0.139, 1.764)
}
function suite(f, t) {
  const wall = 0xe7c9a4,
    w = 17.67
  f.panel(0, -0.572, 39.69, 0.077, w, wall, 1)
  for (let i = 0; i < 12; i++) {
    const y = 0.084 + i * 3.265
    glass(f, 2.288, y, 6.312, 3.223, 0.222, 10, 4, 0x445162)
    f.box(0x405872, 2.294, y + 0.122, 0.311, 6.337, 0.156, 0.117)
    if (i > 1) {
      f.panel(-2.328, y, y + 3.29, 0.196, 2.814, 0x322a2a, 21)
      glass(f, -2.337, y + 0.783, 2.639, 1.923, 0.223, 8, 3, slate)
      f.box(wall, -2.301, y + 0.152, 0.664, 3.108, 0.294, 1.357)
      t.rail(f, -2.301, y + 0.221, 1.255, 2.867)
      if (i > 7) glass(f, 7.072, y + 0.611, 1.55, 1.941, 0.211)
    } else glass(f, -4.77, y, 7.617, 3.186, 0.233, 10, 5)
  }
  f.box(black, 0, 3.723, 0.949, 17.728, 0.341, 1.931)
  for (const x of [-7.21, 0, 6.932]) stoneBox(f, x, -0.28, 1.046, 0.582, 3.96, 0.63, cream)
  door(f, 2.726, 0.433, 3.38, 3.239)
  letters(f, 2.711, 4.184, 1.951, 8.255, 0.756, 'OPERA   SUITE   HOTEL')
  letters(f, -6.284, 22.835, 0.419, 4.788, 1.24, 'Opera', '#332724')
  letters(f, -6.284, 21.69, 0.418, 4.683, 0.818, 'SUITE  HOTEL', '#332724')
}
function academy(f, t) {
  row(11, 33.22, (x, i) => {
    if (i === 5) return
    glass(f, x, 1.051, 1.593, 2.328, 0.152, 9, 2, 0xf2dab8)
    for (let k = 1; k <= 2; k++) {
      const y = 0.932 + k * 4.117
      t.arch(f, x, y, y + 1.958, 1.011, 0.167, 0xd49369)
      glass(f, x, y, 1.831, 1.972, 0.224, 9, 2, cream)
      f.box(cream, x, y - 0.148, 0.22, 2.119, 0.128, 0.397)
    }
  })
  t.arch(f, 0, 0.04, 3.611, 1.596, 0.264, 0xb67758)
  door(f, 0, 0.475, 2.669, 3.165, 0x304639)
  for (let i = 0; i < 10; i++) {
    const a = i * 0.349
    f.box(
      [0x8d4825, 0xdd843e, 0x39746c, 0x2d5458][i % 4],
      1.317 * Math.cos(a),
      3.525 + 1.322 * Math.sin(a),
      0.656,
      0.369,
      0.354,
      0.089,
      a,
    )
  }
  for (const y of [4.523, 8.763, 13.415]) f.box(0xe2b18b, 0, y, 0.28, 34.279, 0.207, 0.627)
  glass(f, 0, 6.022, 2.241, 6.312, 0.23, 8, 3, cream)
  plate(f, 0, 5.443, 0.537, 11.449, 0.612, 'ԳԵՂԱՐՎԵՍՏԻ ՊԵՏԱԿԱՆ ԱԿԱԴԵՄԻԱ', '#4c3026')
}
export function kocharDoor(f) {
  f.panel(0, -1, 5.276, 0.489, 6.56, 0x9a8776, 22)
  for (const s of sides) {
    stoneBox(f, s * 1.611, 0, 0.541, 0.74, 4.272, 0.363, 0xf2dfc4)
    glass(f, 1.197 * s, 0.161, 0.47, 2.939, 0.746, 10, 2, 0x824f38)
    f.box(0xaa9c87, s * 2.427, 4.283, 0.774, 0.813, 0.612, 0.613)
    for (let i = 0; i < 6; i++) f.box(0x796655, s * 2.427, 4.069 + i * 0.073, 1.089, 0.632, 0.024, 0.03)
  }
  glass(f, 0, 4.273, 3.738, 0.862, 0.72, 10, 4, slate)
  stoneBox(f, 0, 2.893, 0.587, 3.953, 1.513, 0.33, 0xf2dfc4)
  door(f, 0, 0.721, 1.665, 2.746, 0xe8d8b8)
  letters(f, 0, 3.913, 0.782, 3.48, 0.294, 'ԵՐՎԱՆԴ ՔՈՉԱՐԻ ԹԱՆԳԱՐԱՆ', '#483a33')
  letters(f, 0, 3.517, 0.782, 3.497, 0.293, 'ERVAND KOCHAR MUSEUM', '#483a33')
}
const draw = { khach, poet, suite, academy }
export const museumDraw = (q, t) => (f, outline, level) => {
  const tint = { poet: grey, khach: pink, suite: cream, academy: 0xce8968 }[q.key]
  outline(q.height, tint, (e, w, h) => {
    if (Math.abs(e.z) < 0.19 && Math.cos(e.dir) > 0.998) return
    if (q.key === 'suite' && w > 28) {
      row(9, w - 0.266, (x, i) => {
        if (i >= 4 && i <= 6) glass(e, x, 0.21, w / 9, 39.388, 0.151, 10, 3, slate)
        else
          for (let k = 0; k < 12; k++)
            glass(e, x, 0.798 + k * 3.234, 2.183, 2.134, 0.149, 8 + (i % 3), 2, grey)
      })
      return
    }
    windows(e, w, h, Math.round(h / 3.98), tint)
  })
  draw[q.key](f, t, level)
}
