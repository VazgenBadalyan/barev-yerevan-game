import { collectiveFront } from './pushkinDining.js'
import { sherep } from './amiryanSquare.js'
import { orb, cyl, solid, label, mat, beginProp, endProp } from './engine.js'
import { letters, plate, glass, windows, stoneBox } from './stationBuildings.js'

const ivory = 0xf4dfbf,
  marble = 0xf2e5d5,
  sand = 0xe0b894,
  brick = 0xbb7651,
  basalt = 0x675d58,
  iron = 0x2e2c2b,
  walnut = 0x673f2b,
  blue = 0x36434a,
  brass = 0xd7ab58
const sides = [-1, 1],
  pi = Math.PI
const centre = (i, n, w) => w * ((i + 0.5) / n - 0.5)
const main = (e) => Math.abs(e.z) < 0.17 && Math.cos(e.dir) > 0.99
function ball(f, tint, x, y, z, a, b = a, c = a) {
  const [X, Z] = f.point(x, z)
  orb(tint, X, y, Z, a * 2, b * 2, c * 2, null, 0, f.yaw)
}
function post(f, tint, x, y, z, r, h) {
  const [X, Z] = f.point(x, z)
  cyl(tint, X, y, Z, r, h)
}
function vine(f, x, z, top, n = 26) {
  post(f, walnut, x, top / 2, z, 0.064, top)
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      r = Math.sqrt((i + 1) / n)
    const X = x + 0.68 * r * Math.sin(a),
      Y = top + r * Math.cos(a) * 0.67 - 0.27,
      Z = z + 0.19 * Math.cos(i * 3)
    ball(f, [0x4d6127, 0x68752c, 0x819034, 0x33481c][i % 4], X, Y, Z, 0.247, 0.224, 0.187)
    if (i % 3 === 0) ball(f, i % 2 ? 0xe8a331 : 0xc95738, X, Y - 0.1, Z + 0.164, 0.074)
  }
}
function dvin(f, outline, q, t) {
  for (const side of sides)
    for (let i = 0; i < 4; i++) {
      const x = side * (12.324 + i * 3.16)
      stoneBox(f, x, -0.284, 2.26, 2.821, 0.946, 1.478, 0x797069)
      ball(f, 0x486128, x, 1.055, 2.26, 1.261, 0.627, 0.721)
      const z = i * 2.54 + 2.86
      post(f, iron, side * 8.904, 0.431, z, 0.121, 1.181)
      post(f, brass, side * 8.904, 0.884, z, 0.129, 0.164)
    }
  // Two long glass podium elevations sit below a recessed hotel wing.
  outline(q.height, marble, (e, w, h) => {
    if (w < 2) return
    const bays = Math.max(1, Math.round(w / 4.94)),
      step = w / bays
    e.panel(0, -1, 4.6, 0.059, w, iron, 1)
    for (let j = 0; j < bays; j++) {
      const x = centre(j, bays, w)
      if (main(e) && Math.abs(x) < 9) continue
      glass(e, x, 0.072, step - 0.23, 4.08, 0.097, 9, 3, iron)
      glass(e, x, 6.45, step - 0.375, 6.19, 0.072, 10, 3, 0x765b42)
      e.box(brass, x, 9.38, 0.164, step - 0.27, 0.065, 0.097)
    }
    for (const y of [4.57, 5.175, 13.05, 15.85, 16.69])
      e.box(y === 4.57 ? iron : marble, 0, y, 0.19, w + 0.03, 0.24, 0.639)
  })
  for (const s of sides) {
    stoneBox(f, 9.1 * s, -0.56, 0.64, 4.92, 19.87, 1.54, marble)
    for (let j = -2; j <= 2; j++) f.box(0xd7c5af, s * 9.1 + j * 0.804, 9.93, 1.446, 0.098, 18.17, 0.11)
    stoneBox(f, s * 11.43, -0.26, 0.87, 0.78, 20.864, 1.22, ivory)
    for (let j = 0; j < 3; j++) f.box(marble, 9.12 * s, 18.43 + j * 0.46, 0.788, 5.85, 0.264, 1.782)
  }
  stoneBox(f, 0, 13.16, 0.43, 14.217, 6.11, 1.343, marble)
  t.arch(f, 0, -0.195, 7.98, 6.62, 1.299, ivory, 0x3b302c)
  for (let j = -5; j <= 5; j++) {
    const x = j * 1.108,
      h = 7.98 + Math.sqrt(43.49 - x * x)
    glass(f, x, 0.075, 1.075, h - 0.15, 1.34, 9, 1, 0x96723d)
  }
  t.rosette(f, 0, 11, 1.55, 2.924)
  for (let k = 0; k < 5; k++) {
    const a = (k * pi) / 10
    f.box(0xd3a85a, 0, 11, 1.65, 3.54, 3.54, 0.084, a)
  }
  t.rosette(f, 0, 11, 1.735, 1.83)
  f.box(iron, 0, 5.297, 1.36, 13.67, 1.47, 1.8)
  letters(f, 0, 5.31, 2.29, 10.68, 0.96, 'SEVEN VISIONS    •    DVIN', '#efd599')
  for (let i = -2; i <= 2; i++) glass(f, i * 2.231, 0.046, 2.12, 4.44, 1.427, 11, 2, brass)
  for (let j = 0; j < 4; j++) f.box(ivory, 0, 16.92 + j * 0.692, 1.227, 14.18, 0.162, 0.278)
  stoneBox(f, -4, 16.68, -34, 88, 22.5, 33, 0xe3d1bd)
  const upper = f.shift(-4, -17.48)
  for (const face of [upper, f.shift(-4, -50.53, pi)]) {
    for (let j = 0; j < 20; j++) {
      const x = centre(j, 20, 86.48)
      t.arch(face, x, 17.44, 32.27, 1.69, 0.106, ivory, blue)
      for (let k = 0; k < 4; k++) glass(face, x, 17.48 + 3.72 * k, 3.32, 3.295, 0.154, 8, 3)
      face.box(marble, x + 2.05, 26.06, 0.296, 0.285, 18.964, 0.652)
    }
    for (let k = 0; k < 9; k++) face.box(iron, 0, 35.213 + k * 0.358, 0.136, 87.64, 0.237, 0.41)
    face.box(marble, 0, 39.1, 0.2, 89.01, 0.38, 0.95)
  }
  for (const s of sides) windows(f.shift(s * 40 - 4, -34, (-s * pi) / 2), 32, 39, 10)
  stoneBox(f, 0, 39.1, -34, 58, 3.63, 25, blue)
  letters(f, 0, 40.83, -21.36, 21.48, 2.391, 'D V I N')
}
function mosque(f, outline, q, t) {
  outline(q.height, 0xe2b98d, (e, w, h) => {
    e.panel(0, -1, h, 0.033, w, 0xf6d6ad, 23)
    e.panel(0, -1, 1.134, 0.049, w, 0xccbaa9, 22)
    for (let j = 0; j < Math.floor(w / 0.59); j++)
      e.box(
        0xb18869,
        centre(j, Math.floor(w / 0.59), w),
        h + 0.069 + 0.092 * Math.sin(j * 2.11),
        0.02,
        0.575,
        0.218 + 0.347 * Math.cos(j * 1.149) ** 2,
        0.382,
      )
    if (main(e)) return
    if (w > 5) {
      t.arch(e, 0, 0.32, 2.37, 1.16, 0.104, brick, iron)
      e.window(0, 0.365, 2.12, 1.84, 0.135, 8)
      for (let i = -4; i <= 4; i++) e.box(iron, i * 0.21, 1.24, 0.228, 0.049, 1.798, 0.053)
    }
  })
  // Surviving brick cap, infilled arch and later domestic doorway. Build
  // the springers in courses so that their broken edges catch the sun.
  const clay = [0xab8266, 0xae9079, 0xb39a80, 0x957862, 0x997965, 0xb49071]
  for (let i = 0; i < 13; i++) {
    const r = 3.09 * Math.sqrt(1 - (i / 13) ** 2)
    post(f, clay[i % 6], 0, 5.244 + i * 0.119, -4.12, r, 0.124)
  }
  for (const s of sides) {
    const u = s * 2.953
    f.panel(u, -1, 5.37, 0.279, 1.087, 0xb59778, 23)
    for (let j = 0; j < 31; j++) {
      const x = u + 0.064 * s * Math.sin(j * 2.11)
      f.box(
        clay[(j * 5 + (s + 1)) % 6],
        x,
        0.107 + j * 0.174,
        0.28,
        0.983 - (j % 3) * 0.042,
        0.156,
        0.23 + 0.094 * Math.sin(j * 3.78),
      )
      if (j < 13 || j > 23)
        f.box(clay[(j + 3) % 6], x - s * 0.304, 0.118 + j * 0.174, 0.407, 0.39, 0.137, 0.105)
    }
    for (let j = 0; j < 19; j++) {
      const a = j / 19,
        b = (j + 1) / 19
      const pt = (v, r, z) => [s * (2.286 + r) * (1 - v * v), 2.61 + v * (2.144 + r), z]
      f.quad([pt(a, 0, 0.215), pt(b, 0, 0.215), [0, 2.61, 0.207], [0, 2.61, 0.207]], 23, 0x77543e)
      f.quad([pt(a, 0, 0.269), pt(b, 0, 0.269), pt(b, 0.381, 0.269), pt(a, 0.381, 0.269)], 23, 0x9c7457)
      const k = (j + 0.5) / 19,
        r = 0.369 + 0.026 * Math.sin(j * 1.42)
      const [x1, y1] = pt(k, 0),
        [x2, y2] = pt(k, r)
      const angle = Math.atan2(y2 - y1, x2 - x1)
      f.box(
        clay[(j * 7 + 2) % 6],
        (x1 + x2) * 0.5,
        (y1 + y2) * 0.5,
        0.349,
        Math.hypot(x2 - x1, y2 - y1),
        0.09 + k * 0.13,
        0.162,
        angle,
      )
    }
  }
  // Later ironwork sits forward of the ruined brick. The upper arch stays dark.
  t.arch(f, -0.692, -0.56, 1.946, 1.198, 0.316, 0xb4a18c, 0x281e19)
  f.panel(-0.692, -0.33, 2.049, 0.361, 2.33, 0x73554d, 25)
  for (const x of [-1.825, -0.692, 0.441]) f.box(iron, x, 1, 0.394, 0.055, 2.185, 0.065)
  for (const y of [0.15, 1.81, 2.055]) f.box(iron, -0.692, y, 0.394, 2.338, 0.058, 0.067)
  for (const s of sides) {
    const x = -0.692 + s * 0.571
    for (const y of [0.46, 1.493])
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * pi * 2
        f.box(iron, x + 0.262 * Math.cos(a), y + 0.26 * Math.sin(a), 0.412, 0.123, 0.029, 0.051, a + pi / 2)
      }
    // Two opposing curls and the faded rosette fixing on each iron leaf.
    for (const flip of sides) {
      const y = 1.006 + flip * 0.483
      const point = (a) => {
        const radius = 0.179 - 0.02 * a
        return [x + s * (0.322 - radius * Math.cos(a)), y + flip * radius * Math.sin(a)]
      }
      for (let i = 0; i < 13; i++) {
        const [x0, y0] = point(i * 0.49),
          [x1, y1] = point((i + 1) * 0.49)
        f.box(
          0x392b25,
          (x0 + x1) / 2,
          (y0 + y1) / 2,
          0.437,
          Math.hypot(x1 - x0, y1 - y0) + 0.008,
          0.026,
          0.028,
          Math.atan2(y1 - y0, x1 - x0),
        )
      }
    }
    f.box(iron, x, 1.01, 0.412, 0.029, 0.761, 0.037)
    f.box(0x3d302b, x, 1.01, 0.423, 0.116, 0.116, 0.029, pi / 4)
    f.box(0x937159, x, 1.01, 0.445, 0.053, 0.053, 0.04, pi / 4)
    f.box(brass, -0.692 + s * 0.081, 1.146, 0.438, 0.039, 0.207, 0.051)
  }
  // The rough buttress at the right of the arch has lost its lower plaster.
  f.panel(1.68, -0.77, 2.873, 0.413, 2.24, 0x887866, 22)
  for (let j = 0; j < 7; j++) {
    const x = 0.72 + j * 0.32
    const lo = 0.793 + 0.065 * Math.sin(j * 1.53) + 0.072 * Math.cos(j * 3.25)
    f.panel(x, lo, 2.863, 0.485 + 0.012 * Math.cos(j * 2), 0.322, [0xc3b4a1, 0xbeb19d, 0xc6b6a3][j % 3], 24)
    f.box(0x93816c, x, 2.891 + 0.037 * Math.cos(j * 2), 0.488, 0.32, 0.122, 0.415, 0.089 * Math.sin(j * 3.6))
    for (let i = -2; i < 4; i++) {
      const h = 0.264 + 0.019 * Math.sin(i * 1.66 + j)
      f.box(
        [0x82786c, 0x655c55, 0x504941, 0x8b7968, 0x786353][(j * 3 + i + 2) % 5],
        x + 0.049 * Math.cos(i * 2 + j),
        i * 0.229,
        0.397 + 0.05 * Math.cos(i + j * 1.33),
        0.297 + 0.071 * Math.sin(i * 2.3),
        h,
        0.332,
        0.35 * Math.cos(i * 1.18 + j),
      )
    }
  }
  for (const crack of [
    [
      [2.39, 2.81],
      [2.32, 2.57],
      [2.39, 2.31],
      [2.17, 2.02],
      [2.23, 1.82],
      [2.08, 1.61],
      [2.12, 1.14],
      [2.02, 0.83],
    ],
    [
      [2.23, 1.82],
      [1.89, 1.87],
      [1.81, 1.73],
      [1.57, 1.79],
      [1.42, 1.56],
    ],
    [
      [0.91, 0.81],
      [1.06, 1.21],
      [0.999, 1.4],
      [1.14, 1.63],
      [1.13, 1.94],
    ],
    [
      [2.12, 1.14],
      [2.44, 1.24],
      [2.64, 1.18],
      [2.78, 1.29],
    ],
  ]) {
    for (let j = 1; j < crack.length; j++) {
      const [x0, y0] = crack[j - 1],
        [x1, y1] = crack[j]
      f.box(
        0x7c6a5a,
        (x0 + x1) / 2,
        (y0 + y1) / 2,
        0.504,
        Math.hypot(x1 - x0, y1 - y0) + 0.008,
        0.014,
        0.015,
        Math.atan2(y1 - y0, x1 - x0),
      )
    }
  }
  f.box(0x735644, 1.273, 2.328, 0.523, 0.58, 0.684, 0.031, -0.023)
  plate(f, 1.273, 2.328, 0.549, 0.541, 0.625, '4 / 2', '#c6aa8e', '#693e36')
  for (let j = 0; j < 19; j++) {
    const x = -3.06 + j * 0.332
    if (j > 6 && j < 14) continue
    for (let k = 0; k < 3; k++) {
      const y = 5.324 + 0.29 * Math.cos(j * 1.68) - k * 0.133
      ball(f, [0x47582f, 0x71743d, 0x877c42][(j + k) % 3], x + 0.075 * k, y, 0.34, 0.216, 0.122, 0.197)
    }
  }
  // Low utility cables follow the face instead of floating over the street.
  for (let j = 0; j < 2; j++)
    for (let i = -4; i < 4; i++) {
      const high = (x) => 3.68 + 0.036 * x * x + j * (0.121 + x * 0.024)
      f.box(
        iron,
        (i + 0.5) * 0.91,
        (high(i) + high(i + 1)) / 2,
        0.557,
        0.928,
        0.021,
        0.021,
        Math.atan2(high(i + 1) - high(i), 0.91),
      )
    }
}
function bath(f, outline, q, t) {
  outline(q.height, 0xdeaf8f, (e, w, h) => {
    e.panel(0, -1, h, 0.035, w, 0xdeb598, 23)
    e.panel(0, -1, 0.854, 0.072, w, 0xb9aa9b, 22)
    if (w > 4 && !main(e)) for (let i = 0; i < 3; i++) e.window(centre(i, 3, w), 2.38, 3.36, 0.72, 0.101, i)
  })
  for (let j = -1; j <= 1; j++) {
    const x = j * 3.26
    t.arch(f, x, -0.24, 2.226, 1.284, 0.117, 0xbb7d59, 0x4b3831)
    if (j) t.rail(f, x, 0.22, 0.192, 2.481)
    else t.portal(f, 0, 0.066, 2.24, 1.132, 0.17, walnut, false)
    const r = j ? 1.456 : 2.02
    ball(f, 0xab6a4a, x, 4.03, -2.28, r, r * 0.602, r)
    post(f, 0x7d5240, x, 4.08 + r * 0.601, -2.28, 0.289, 0.33)
  }
}
function para(f, outline, q, t) {
  outline(q.height, sand, (e, w, h) => {
    e.panel(0, -1, h, 0.043, w, 0xc4b4a9, 22)
    e.panel(0, -1, 0.47, 0.061, w, basalt, 1)
    e.box(walnut, 0, h + 0.133, 0.012, w + 0.19, 0.177, 0.728)
    if (w < 3) return
    if (Math.abs(e.x - 5.6) < 1 && Math.sin(e.dir) < -0.89) {
      e.panel(0, -1, h, 0.075, w, 0x837975, 22)
      t.arch(e, 0, 0, 2.394, 1.857, 0.139, basalt, 0x302c29)
      for (const s of sides) stoneBox(e, s * 2.154, -0.19, 0.247, 0.55, 2.88, 0.531, basalt)
      stoneBox(e, 0, 0, 0.516, 3.037, 0.506, 0.912, 0xada295)
      stoneBox(e, 0, 0.45, 0.26, 0.94, 1.466, 0.433, 0x847465)
      t.rosette(e, 0, 1.389, 0.534, 0.332)
      plate(e, 0, 6.442, 0.19, 3.5, 1.014, 'ՓԱՐԱՋԱՆՈՎ', '#653d30')
      return
    }
    e.panel(0, 0.483, h - 0.1, 0.076, w, 0xe6bc95, 1)
    const n = Math.max(1, Math.round(w / 2.34))
    for (let i = 0; i < n; i++) {
      const x = centre(i, n, w)
      t.arch(e, x, 4.788, 6.986, 0.736, 0.152, 0xd09b76, iron)
      glass(e, x, 4.832, 1.322, 2.103, 0.193, 9, 2, walnut)
      if (!main(e) || Math.abs(x) > 1.9) e.window(x, 1.073, 2.512, 1.16, 0.162, i)
    }
    if (main(e)) return
    if (w < 7 || w > 15) return
    e.box(walnut, 0, 4.236, 0.548, w - 0.51, 0.266, 1.381)
    e.box(walnut, 0, h - 0.144, 0.694, w - 0.265, 0.178, 1.654)
    t.rail(e, 0, 4.35, 1.11, w - 0.65, walnut)
    for (let j = 0; j <= n; j++) e.box(walnut, (w - 0.63) * (j / n - 0.5), 6.467, 1.107, 0.152, 4.5, 0.139)
  })
  t.arch(f, 0, 0, 2.37, 1.344, 0.172, brick, iron)
  t.portal(f, 0, 0.11, 2.425, 1.301, 0.23, walnut, false)
  plate(f, 0, 4.053, 0.315, 5.456, 0.521, 'ՍԵՐԳԵՅ ՓԱՐԱՋԱՆՈՎԻ ԹԱՆԳԱՐԱՆ', '#633c30')
  plate(f, 1.951, 1.68, 0.286, 0.756, 0.44, 'MUSEUM')
  vine(f, -2.214, 0.431, 3.39)
  vine(f, -3.347, 0.32, 3.14)
  for (let i = 0; i < 3; i++) f.box(basalt, 0, 0.148 - i * 0.076, 0.331 + i * 0.314, 2.978, 0.14, 0.393)
}
function royal(f, outline, q, t) {
  const tuff = 0xc3865d,
    cap = 0xd9a477
  outline(q.height, tuff, (e, w, h) => {
    if (Math.cos(e.dir) > 0.93 && e.z > -0.62) {
      e.panel(0, -0.42, h, 0.028, w, tuff, 1)
      if (w < 2.14) return
      for (const y of [3.65, 6.22, 10.247, 12.284, 15.1, h - 0.21]) {
        e.box(0xa16b4d, 0, y, 0.157, w + 0.093, 0.115, 0.306)
        e.box(cap, 0, y + 0.122, 0.186, w + 0.136, 0.159, 0.361)
      }
      if (e.z > 1) {
        // The two projecting bays carry uninterrupted strips of smoky glass.
        for (const [y, top] of [
          [0.178, 3.349],
          [3.823, 9.995],
          [10.496, 14.836],
        ])
          glass(e, 0, y, 1.781, top - y, 0.142, 10, 2, 0x644533)
        e.box(0x704531, 0, 15.859, 0.108, 1.417, 0.644, 0.184)
        return
      }
      if (Math.abs(e.x - 1) < 4.1) return
      glass(e, 0, 0.1, w - 0.381, 3.287, 0.146, 14, 3, walnut)
      for (const y of [4, 7.018, 10.621, 13.61]) glass(e, 0, y, w - 0.623, 2.019, 0.164, 10, 3, walnut)
      return
    }
    if (w < 2.171) return
    const n = Math.max(1, Math.floor(w / 3.21))
    for (let j = 0; j < n; j++)
      for (let i = 0; i < 5; i++)
        e.window(
          centre(j, n, w),
          i * 3.222 + 0.692,
          i * 3.222 + 2.865,
          Math.min(w / n - 0.496, 1.65),
          0.061,
          j + i,
        )
  })
  const x = 0.902
  f.panel(x, -0.438, 17.464, 1.014, 7.618, tuff, 1)
  t.arch(f, x, 3.113, 6.962, 3.018, 1.12, cap, 0x343f46)
  glass(f, x, 3.514, 5.88, 3.451, 1.152, 11, 5, 0x543b33)
  glass(f, x, 0.074, 6.07, 3.338, 1.165, 10, 6, brass)
  for (const s of sides) f.pillar(x + s * 3.286, 1.984, 0.048, 3.743, 0.123, brass)
  f.box(0x563331, x, 3.706, 2.389, 7.197, 0.764, 2.515)
  letters(f, x, 3.711, 3.668, 6.892, 0.491, 'ՌՈՅԱԼ ՊԼԱԶԱ   ROYAL PLAZA', '#f4dba3')
  for (const s of [-1, 0, 1]) {
    glass(f, x + s * 2.072, 10.593, 1.892, 1.166, 1.173, 7, 2, walnut)
    t.arch(f, x + s * 2.122, 12.777, 14.498, 0.823, 1.128, cap, 0x523535)
  }
  for (const y of [10.218, 12.316, 16.21]) f.box(cap, x, y, 1.207, 7.849, 0.241, 0.595)
  f.quad(
    [
      [x - 4.104, 16.335, 1.066],
      [x + 4.104, 16.335, 1.066],
      [x, 18.94, 1.066],
      [x, 18.94, 1.066],
    ],
    1,
    tuff,
  )
  for (const s of sides) f.box(cap, x + s * 2.053, 17.638, 1.178, 4.976, 0.291, 0.49, -s * 0.564)
  t.rosette(f, x, 17.2, 1.243, 0.507)
}
// Photo reference in KOND.md. Move the courtyard furniture into the two
// recesses alongside the counter so the coffee climb stays walkable.
function gardenCoffee(f, level) {
  const wood = 0x895030,
    paint = 0x325047
  const table = f.shift(1.79, 1.09, -0.18)
  const y = level(1.79, 1.09)
  table.box(wood, 0, y + 0.757, 0, 1.18, 0.059, 0.655)
  table.box(0x522d1e, 0, y + 0.663, 0, 0.734, 0.148, 0.498)
  table.box(0xba8056, -0.07, y + 0.789, 0, 0.562, 0.007, 0.414)
  for (const s of sides) {
    const u = s * 0.436
    table.box(iron, u, y + 0.091, 0, 0.056, 0.074, 0.547)
    for (const sign of sides) {
      table.box(iron, u + sign * 0.049, y + 0.387, sign * 0.183, 0.034, 0.698, 0.046, sign * 0.178)
      table.box(iron, u, y + 0.422, sign * 0.126, 0.025, 0.024, 0.304, 0)
    }
    // Spoked flywheel and crossed cast iron braces under the tabletop
    const panel = table.shift(u, 0, Math.PI / 2)
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      panel.box(iron, 0.139 * Math.cos(a), y + 0.39 + 0.139 * Math.sin(a), 0, 0.023, 0.061, 0.027, a)
      if (i % 4 === 0) panel.box(iron, 0, y + 0.39, 0, 0.277, 0.018, 0.023, a + 0.39)
    }
  }
  table.box(iron, 0, y + 0.152, 0, 0.87, 0.035, 0.043)
  for (let j = -2; j < 3; j++) table.box(iron, 0, y + 0.118, j * 0.04, 0.346, 0.019, 0.022)
  // Coffee, saucers and a little brass pot
  for (const s of sides) {
    const u = s * 0.307,
      v = 0.106 * s
    post(table, ivory, u, y + 0.8, v, 0.078, 0.014)
    post(table, marble, u, y + 0.847, v, 0.042, 0.088)
    post(table, 0x41241a, u, y + 0.892, v, 0.037, 0.004)
    ball(table, ivory, u + s * 0.042, y + 0.85, v, 0.021, 0.019, 0.008)
  }
  ball(table, 0xad5b2b, 0.06, y + 0.861, -0.085, 0.069, 0.077, 0.069)
  post(table, brass, 0.06, y + 0.921, -0.085, 0.057, 0.038)
  table.box(walnut, 0.163, y + 0.934, -0.085, 0.193, 0.016, 0.024, 0.222)
  const chair = f.shift(2.656, 1.066, -1.43)
  chair.box(wood, 0, y + 0.442, 0, 0.429, 0.044, 0.443)
  for (const s of sides) {
    chair.box(iron, s * 0.188, y + 0.418, -0.194, 0.027, 0.993, 0.027)
    chair.box(iron, s * 0.188, y + 0.18, 0.182, 0.027, 0.504, 0.027)
  }
  chair.box(iron, 0, y + 0.902, -0.194, 0.411, 0.029, 0.03)
  for (let j = -1; j <= 1; j++) chair.box(iron, j * 0.092, y + 0.663, -0.194, 0.019, 0.461, 0.024)
  solid(2.019, 1.089, 1.877, 0.718, y - 0.18, 1.086)
  const base = level(-1.99, 0.822)
  // Grey upholstered bench, faded paint, slatted back and small armrests
  for (const s of sides) {
    const u = -2.005 + s * 0.775
    for (const v of [0.538, 1.074]) f.box(paint, u, base + 0.271, v, 0.041, 0.816, 0.046)
    f.box(paint, u, base + 0.682, 0.822, 0.044, 0.039, 0.622)
  }
  f.box(0x657779, -2.005, base + 0.412, 0.805, 1.692, 0.123, 0.604)
  for (let j = 0; j < 3; j++) f.box(0x708184, -2.005, base + 0.533 + j * 0.147, 0.522, 1.702, 0.128, 0.109)
  solid(-2.005, 0.805, 1.684, 0.611, base - 0.13, 0.987)
  // Pergola and climbing roses
  for (const s of sides) {
    const u = s * 2.984
    post(f, paint, u, 1.324, 1.468, 0.031, 3.12)
    f.box(paint, u, 2.822, 0.849, 0.057, 0.063, 1.66)
    post(f, brick, u, level(u, 1.46) + 0.172, 1.46, 0.172, 0.355)
    post(f, 0xb96549, u, level(u, 1.46) + 0.336, 1.46, 0.196, 0.059)
    for (let i = 0; i < 47; i++) {
      const t = i / 46,
        a = i * 2.41 + s
      const x = u - s * (0.14 + 0.202 * Math.cos(a) + Math.max(0, t - 0.59) * 5.309)
      const yy = Math.min(2.857, 0.404 + 4.08 * t) + 0.154 * Math.sin(a)
      const zz = 1.49 + 0.128 * Math.sin(2 * a)
      const [X, Z] = f.point(x, zz)
      orb(
        [0x426331, 0x385128, 0x738932, 0x5f8028][i % 4],
        X,
        yy,
        Z,
        0.413,
        0.186,
        0.317,
        null,
        a,
        0.23,
        a * 0.33,
        false,
      )
      if (i % 6 === 4 || i % 11 === 0) {
        for (let j = 0; j < 4; j++)
          ball(
            f,
            [0xbe1641, 0xed4861, 0x9f1335, 0xed6a78][j],
            x + 0.051 * Math.cos(j * 2.18),
            yy + 0.045 * Math.sin(j * 2.18),
            zz + 0.142,
            0.054,
            0.05,
            0.038,
          )
      }
    }
  }
  for (let j = 0; j < 4; j++) f.box(paint, 0, 2.862, 0.379 + j * 0.386, 6.08, 0.052, 0.045)
  for (let j = -5; j <= 5; j++) f.box(wood, j * 0.523, 2.907, 0.87, 0.045, 0.066, 1.512)
}
function hundred(f, outline, q, t, level) {
  outline(q.height, 0xe1c0ab, (e, w, h) => {
    e.panel(0, -0.5, h, 0.026, w, 0xf9e3c9, 22)
    if (!main(e) && w > 3) e.window(0, 1, 2.36, 1.147, 0.072, 8)
  })
  westShop(f, { ...q, width: 6.28 })
  gardenCoffee(f, level)
}
const draws = { dvin, mosque, bath, para, royal, hundred }
export const westDraw = (q, t) => (f, outline, level) => draws[q.key](f, outline, q, t, level)

const awnings = {
  chinar: [0x7d2526, 0xddbb89, 'ՉԻՆԱՐ   CHINAR'],
  majar: [0x64342a, 0xc69163, 'ՄԱԺԱՐ   44'],
  life: [0x292320, 0xdcc4ab, 'LIFE COFFEE'],
  brioche: [0x762d28, 0xe5d2af, 'BRIOCHE'],
  jazzve: [0x392620, 0xf8d4ad, 'ՋԱԶՎԵ    JAZZVE'],
  beer: [0x544230, 0xbf7754, 'ԳԱՐԵՋՐԻ ԱԿԱԴԵՄԻԱ'],
  gustav: [0x2f4f40, 0xd7ac95, 'GUSTAV'],
  yum: [0xbe5460, 0xe8d4c1, 'YUM-YUM   DONUTS'],
  point: [0x223734, 0xccb191, 'POINT    YVN'],
  asador: [0x552825, 0xba8262, 'ASADOR'],
  reh: [0x24513b, 0xd9b889, 'ՌԵՀԱՆ'],
  eatoria: [0x233636, 0xedd9bf, 'EATORIA'],

  sherep: [0x392927, 0xbd8258, 'ՇԵՐԵՓ    SHEREP'],
  angus: [0x262526, 0xb89976, 'BURGERY'],
  tavern: [0x812f28, 0xe4a281, 'ՊԱՆԴՈԿ ԵՐԵՎԱՆ'],
  captive: [0x722721, 0xddaf87, 'ԿՈՎԿԱՍԻ ԳԵՐՈՒՀԻ'],
  arva: [0x403628, 0xe1b490, 'ԱՐՎԱՍԱՐ'],
  halep: [0x943d28, 0xeed3a4, 'ՀԱԼԵՊ   HALEP'],
  tab: [0x26493a, 0xffd8b1, 'ԹԱԲՈՒԼԵ'],
  ain: [0x663521, 0xedb885, 'ԱՅՆԹԱՓ    AINTAB'],

  syr: [0x334035, 0xccb897, 'СЫРОВАРНЯ'],
  chai: [0x8f5634, 0xfff2da, 'CHAICOFF'],
  street: [0x242427, 0xaca499, 'StrEAT   KITCHEN'],
  ver: [0x552635, 0xcab18a, 'VERMOUTHERIA'],

  kuzh: [0x73442d, 0xc8ae80, 'ԿՈՒԺ   KUZH'],
  kav: [0x812b21, 0xe9c295, 'ԿՈՎԿԱՍ  •  CAUCASUS'],
  imp: [0x542f29, 0xf7e5cd, 'IMPRESSO'],
  may: [0x8c393a, 0xcaad83, 'ՄԱՅՐԻԿ    Mayrig'],
  old: [0x663032, 0xd7a489, 'OLD   FRIENDS'],
  ank: [0x1e453b, 0xddb490, 'ԱՆԿՅՈՒՆ   •   ANKYUN'],
  art: [0xb94924, 0xf8dbab, 'ART  LUNCH'],
  bread: [0x262425, 0xb8886e, 'BREAD  &  MEAT'],
  mar: [0x774144, 0xbc9371, 'OLD MARANI'],
  bul: [0xa4682d, 0xf3e1c7, 'БУЛКИН ДОМ'],
  inn: [0x643926, 0xc78c60, 'Coffee Inn'],
  bali: [0x325e54, 0xe0c59b, 'LITTLE  BALI'],
  spot: [0x202b32, 0x9d8c80, 'KAFFE  SPOT'],
  vino: [0x972a30, 0xf9e3bb, 'in vino'],
  tapas: [0x8b2728, 0xd6a778, 'TAPASTAN'],
  vosk: [0x43282b, 0xe3d4ba, 'VOSKEVAZ'],
  dolma: [0x4c5932, 0xcaae88, 'ԴՈԼՄԱՄԱ   •   DOLMAMA'],
  afro: [0x262523, 0x9d8e7d, 'AFROLAB'],
  angelo: [0x8d5741, 0xc99773, 'Café de Angelo'],
  gussi: [0x385535, 0xd1b290, 'GUSSI   GARDEN'],
  simona: [0x282f33, 0x736559, 'SIMONA'],
  kondHouse: [0x343430, 0xc78869, 'THE  KOND  HOUSE'],
}
function barrel(f, x, z) {
  for (const [lo, r, h] of [
    [0.18, 0.314, 0.366],
    [0.49, 0.342, 0.311],
    [0.781, 0.317, 0.304],
  ])
    post(f, 0x905531, x, lo, z, r, h)
  for (const y of [0.082, 0.331, 0.662, 0.842])
    post(f, iron, x, y, z, y < 0.21 || y > 0.7 ? 0.322 : 0.348, 0.044)
  post(f, walnut, x, 0.95, z, 0.462, 0.063)
}
function seat(f, x, z) {
  post(f, walnut, x, 0.57, z, 0.186, 0.069)
  for (const side of sides)
    for (const end of sides) f.box(iron, x + side * 0.126, 0.27, z + end * 0.126, 0.036, 0.54, 0.036)
}
function bottles(f, x, y, z, n) {
  for (let j = 0; j < n; j++) {
    const u = x + centre(j, n, n * 0.134)
    const color = [0x313626, 0x572a26, 0x304e32, 0x473321, 0x39322d][j % 5]
    post(f, color, u, y + 0.12, z, 0.052, 0.235)
    post(f, j % 3 ? color : 0x9d3734, u, y + 0.268, z, 0.022, 0.088)
    post(f, j % 2 ? 0xe4d3b0 : 0xd1ae75, u, y + 0.117, z, 0.053, 0.099)
  }
}
// Isahakyan 44 and 46. Leave a full two metres down the middle so the
// entrance at the counter still works with the forecourt occupied.
function cafeTable(f, x, z, green) {
  const edge = green ? 0xcd8a36 : 0x775334
  beginProp()
  post(f, iron, x, 0.362, z, 0.041, 0.724)
  post(f, iron, x, 0.033, z, 0.27, 0.067)
  if (green) {
    f.box(edge, x, 0.764, z, 0.842, 0.085, 0.89)
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        f.box((i + j) % 2 ? 0xf4dab1 : 0x466d72, x + i * 0.238, 0.809, z + j * 0.238, 0.226, 0.016, 0.226)
  } else {
    post(f, brass, x, 0.754, z, 0.481, 0.069)
    post(f, 0x98735a, x, 0.798, z, 0.467, 0.037)
  }
  for (let s of sides) {
    const a = x + s * 0.743
    const seat = green ? (s === 1 ? 0x758446 : 0x63574e) : 0x64534c
    f.box(seat, a, 0.457, z, 0.451, 0.064, 0.494)
    f.box(seat, a + 0.191 * s, 0.729, z, 0.073, 0.51, 0.467)
    for (let j of sides) {
      for (let k of sides)
        f.box(green ? iron : brass, a + k * 0.161, 0.219, z + j * 0.194, 0.033, 0.438, 0.035)
      f.box(green ? seat : brass, a + 0.059 * s, 0.643, z + j * 0.229, 0.327, 0.042, 0.037)
    }
    post(f, ivory, x + s * 0.233, 0.825, z, 0.099, 0.022)
    post(f, marble, x + s * 0.233, 0.879, z, 0.048, 0.099)
    post(f, walnut, x + s * 0.233, 0.929, z, 0.042, 0.008)
  }
  post(f, 0x835133, x, 0.924, z - 0.206, 0.069, 0.218)
  for (let k = -1; k < 2; k++)
    ball(f, k ? 0xd84328 : 0xf9d548, x + k * 0.063, 1.063 - 0.033 * Math.abs(k), z - 0.188, 0.062)
  endProp(x, z, 1.99, 1.003, 0, 0.937, 'set')
}
function cascadeDining(f, green) {
  const wall = green ? 0xbc8450 : 0x99674f,
    wood = green ? 0x31523b : 0x532d22
  const txt = green ? 'ՌԵՀԱՆ' : 'ՄԱՃԱՌ   44'
  f.panel(0, -0.33, green ? 6.75 : 9.7, 0.139, 9.53, wall, green ? 23 : 1)
  f.box(basalt, 0, 0.154, 0.259, 9.61, 0.337, 0.459)
  glass(f, 0, 0.04, 1.98, 2.862, 0.516, 13, 2, wood)
  for (const s of sides) {
    glass(f, 2.875 * s, 0.418, 3.297, 2.432, 0.407, green ? 14 : 13, 4, wood)
    f.box(brass, s * 0.127, 1.171, 0.651, 0.044, 0.471, 0.068)
    for (const j of [2.3, 3.62]) {
      post(f, brass, s * j, 2.566, 0.719, 0.018, 0.648)
      ball(f, 0xffdd94, s * j, 2.183, 0.715, 0.157, 0.198, 0.157)
    }
    for (const z of [2.307, 4.483]) cafeTable(f, 2.682 * s, z, green)
  }
  if (green) {
    for (let j = -1; j <= 1; j++) glass(f, j * 3.13, 4.063, 1.832, 1.916, 0.214, 9, 3, wood)
    for (const s of sides) {
      vine(f, s * 4.423, 0.505, 4.151, 25)
      vine(f, s * 4.423, 3.86, 3.178, 27)
      f.box(wood, s * 4.423, 3.372, 2.182, 0.167, 0.182, 4.369)
      for (let i = 0; i < 6; i++) {
        const z = i * 0.757 + 0.461
        f.box(wood, s * 4.061, 3.426, z, 0.873, 0.128, 0.166)
        ball(f, i % 2 ? 0x547334 : 0x668637, s * 4.18, 3.395, z, 0.416, 0.226, 0.532)
      }
    }
    f.box(wood, 0, 3.326, 3.88, 9.12, 0.241, 0.246)
    for (let i = -8; i <= 8; i++) {
      const x = i * 0.514
      ball(f, i % 2 ? 0x416327 : 0x739034, x, 3.495, 3.86, 0.391, 0.273, 0.316)
      if (i % 2 === 0) ball(f, 0xffdea8, x, 3.108, 3.857, 0.073)
    }
    plate(f, 0, 3.413, 0.678, 3.482, 0.79, txt, '#26432e', '#ffedc5')
    f.box(walnut, 0, 6.589, 0.222, 9.744, 0.238, 0.594)
  } else {
    f.box(walnut, 0, 3.171, 0.42, 9.781, 0.25, 0.803)
    f.box(brass, 0, 3.289, 0.783, 9.778, 0.087, 0.133)
    for (let j = -1; j <= 1; j++) {
      const x = 3.166 * j
      glass(f, x, 3.571, 2.634, 2.183, 0.337, 7, 3, wood)
      glass(f, x, 7.258, 2.281, 1.889, 0.312, 10, 3, wood)
      f.box(0x692937, x, 5.674, 0.526, 2.735, 0.437, 0.618)
      letters(f, x, 5.683, 0.853, 1.468, 0.213, 'M A C H A R')
    }
    for (const s of sides)
      for (const x of [1.396, 1.944, 4.498]) {
        post(f, 0x814836, x * s, 3.047, 0.842, 0.264, 5.84)
        for (let [y, r] of [
          [0.19, 0.329],
          [0.369, 0.307],
          [5.751, 0.282],
          [5.899, 0.325],
          [6.034, 0.36],
        ])
          post(f, wall, x * s, y, 0.842, r, 0.169)
        post(f, brass, x * s, 5.833, 0.842, 0.319, 0.057)
        post(f, 0xffbf61, x * s, 0.481, 1.088, 0.071, 0.053)
      }
    f.box(0x80513e, 0, 6.532, 0.563, 9.723, 0.957, 1.236)
    for (const y of [6.133, 6.98, 9.422]) f.box(sand, 0, y, 0.414, 9.818, 0.126, 1.654)
    letters(f, 0, 6.568, 1.213, 3.298, 0.624, txt, '#ffeaae')
  }
  plate(f, 4.097, 3.139, 1.233, 0.504, 0.358, green ? '46' : '44', '#213747', '#ffffff')
}
// Nalbandyan 37. The door is on the left of the sign and the dining window on the right.
function lagonid(f, w) {
  const black = 0x282622
  f.box(0x554d40, 0, 1.62, 0.142, w, 3.31, 0.195)
  f.panel(0, -0.06, 3.24, 0.247, w, 0x847861, 22)
  for (const s of sides) {
    const x = s * 2.6,
      lo = s < 0 ? 0.047 : 0.378
    f.panel(x, lo, 2.741, 0.264, 2.016, 0xffe0a7, 14)
    for (const u of [-1, 0, 1]) f.box(black, x + u * 1.024, (lo + 2.74) / 2, 0.299, 0.084, 2.74 - lo, 0.094)
    for (const y of [lo, 2.74]) f.box(black, x, y, 0.309, 2.16, 0.08, 0.117)
    f.box(black, x, 2.059, 0.307, 2.125, 0.053, 0.091)
    if (s < 0) f.box(brass, x - 0.111, 1.175, 0.381, 0.047, 0.529, 0.076)
    for (const u of [s * 1.219, s * 3.926]) {
      f.box(black, u, 0.296, 0.515, 0.471, 0.591, 0.46)
      for (let i = -2; i <= 2; i++)
        f.box(
          i % 2 ? 0x4c6122 : 0x65723d,
          u + 0.067 * i,
          1.003,
          0.589,
          0.113,
          0.823 + 0.097 * Math.cos(u * i),
          0.124,
          -i * 0.127,
        )
      solid(u, 0.515, 0.455, 0.46, 0, 1.08)
    }
  }
  cafeTable(f, 2.624, 1.31, false)
  solid(2.624, 1.31, 1.984, 0.955, 0, 1.08)
  f.sign(label('ԼԱԳՈՆԻԴ', '#b69568', '#2d241e', 4.38), 0, 2.124, 0.277, 2.516, 0.577)
  f.sign(label('LAGONID', '#b69568', '#2d241e', 5.27), 0, 1.63, 0.28, 1.62, 0.309)
  f.box(0x1e4434, 0, 3.098, 0.787, w + 0.08, 0.158, 1.242)
  f.box(0x234838, 0, 2.967, 1.382, w + 0.08, 0.227, 0.079)
  f.box(0xe1d1a7, 0, 3.045, 1.428, w + 0.08, 0.04, 0.031)
}
export function westShop(f, q) {
  if (q.key === 'afro') return collectiveFront(f)
  if (q.key === 'sherep') return sherep(f)
  if (q.key === 'angus') {
    for (let j = -1; j <= 1; j++) {
      const a = j * 3.5
      f.arch(a, 2.47, 1.36, 0, 4.36, 3.503, 0.526, 'glass', 0.259)
      f.panel(a, 0.116, 2.454, 0.361, 2.571, j ? 0x998273 : 0x766153, j ? 14 : 13)
      for (const k of [-1, 1]) {
        f.box(iron, a + k * 1.264, 1.212, 0.42, 0.097, 2.436, 0.12)
        f.box(iron, a + k * 0.055, 1.212, 0.429, 0.066, 2.436, 0.096)
        if (!j) f.box(brass, a + k * 0.139, 1.26, 0.517, 0.027, 0.612, 0.066)
      }
      f.box(iron, a, 2.413, 0.498, 2.657, 0.148, 0.112)
      if (j) {
        f.box(walnut, a, 0.354, 0.668, 2.32, 0.698, 0.402)
        for (let i = -5; i <= 5; i++)
          ball(f, i % 2 ? 0x5b7031 : 0x36532c, a + 0.204 * i, 0.787, 0.644, 0.168, 0.244, 0.2)
      }
    }
    f.sign(label('B U R G E R Y', '#271e1b', '#f7dec1', 5), 0, 2.878, 0.43, 2.241, 0.4)
    return
  }
  if (q.key === 'lag') return lagonid(f, q.width)
  if (q.key === 'majar' || q.key === 'reh') return cascadeDining(f, q.key === 'reh')
  const w = q.width,
    key = q.key
  if (['253', 'hundred'].includes(key)) {
    const paint = key === '253' ? 0x617763 : 0x8b4c32
    f.panel(0, -0.65, 3.05, 0.233, w, 0xdbc9b8, 22)
    f.panel(0, -0.24, 2.293, 0.31, 2.12, 0x292420, 21)
    for (const s of sides) {
      const d = f.shift(s * 0.546, 0.518, -s * 0.365)
      d.panel(0, -0.12, 2.26, 0.026, 0.973, paint, 25)
      for (const y of [0.25, 1.98]) d.box(iron, 0, y, 0.04, 0.976, 0.062, 0.074)
      d.box(brass, -s * 0.406, 1.078, 0.118, 0.046, 0.189, 0.075)
      if (w > 5) {
        glass(f, s * 2.094, 0.93, 1.641, 1.244, 0.319, 13, 3, walnut)
        if (key === 'hundred') continue
        f.box(walnut, s * 2.094, 0.845, 0.49, 1.854, 0.138, 0.622)
        for (let i = -1; i <= 1; i++) {
          const u = s * 2.094 + i * 0.404
          post(f, brick, u, 1.024, 0.614, 0.103, 0.223)
          ball(f, 0x617331, u, 1.239, 0.614, 0.163)
          ball(f, i % 2 ? 0xcd5345 : 0xffdb54, u, 1.34, 0.655, 0.079)
        }
      }
    }
    f.box(walnut, 0, 2.913, 0.558, w + 0.038, 0.116, 1.184)
    plate(f, 0, 2.584, 0.894, Math.min(w - 0.19, 3.481), 0.559, q.name, '#412a1c')
    if (key === '253') vine(f, -w * 0.447, 0.467, 2.84, 18)
    return
  }
  const [shade, wall, title] = awnings[key]
  if (key === 'chinar') {
    // Russet stone, a deep green door and the timbers above the glazed dining room.
    const green = 0x24554b
    f.panel(0, -0.69, 3.988, 0.292, w, 0xc2835d, 1)
    f.box(green, 2.614, 1.731, 0.387, 2.84, 3.497, 0.17)
    glass(f, 2.61, 0.125, 1.72, 2.789, 0.51, 13, 2, green)
    f.box(green, 2.61, 0.362, 0.574, 1.762, 0.511, 0.069)
    for (const s of sides) {
      f.box(brass, 2.61 + s * 0.166, 1.204, 0.639, 0.037, 0.589, 0.04)
      const x = 2.61 + s * 1.229
      f.box(iron, x, 2.949, 0.676, 0.11, 0.084, 0.624)
      post(f, iron, x, 2.792, 0.943, 0.155, 0.468)
      post(f, 0xffdc8d, x, 2.797, 0.954, 0.17, 0.333)
      post(f, 0xdfba87, x, 0.42, 0.824, 0.283, 0.815)
      ball(f, 0x416028, x, 1.094, 0.827, 0.316, 0.688, 0.35)
    }
    glass(f, -1.688, 0.03, 5.473, 2.947, 0.393, 13, 4, walnut)
    for (const centre of [-4.17, -1.754, 0.764]) {
      for (let i = 0; i < 9; i++) {
        const d = i - 4
        f.box(
          i % 2 ? 0xe7d6b8 : 0xffefd1,
          centre + d * 0.076,
          1.44,
          0.48 + 0.034 * Math.cos(i * 2.89),
          0.087,
          2.833,
          0.063,
        )
      }
    }
    plate(f, -1.706, 3.192, 0.698, 5.623, 0.447, title, '#782526')
    f.box(0xeccfaa, 0, 3.66, 0.525, w + 0.152, 0.259, 0.702)
    for (let i = -6; i <= 6; i++) f.box(walnut, i * 0.757, 3.736, 1.121, 0.137, 0.195, 1.819)
    for (let i of [-4.496, 1.049, 4.36]) vine(f, i, 0.738, 3.827, 22)
    return
  }
  if (key === 'tavern') {
    f.panel(0, -0.71, 4.47, 0.322, w, 0x965f52, 22)
    glass(f, 0, 0.02, 2.05, 2.753, 0.393, 13, 2, walnut)
    for (const s of sides) {
      const x = s * 1.273
      post(f, 0xa76e5c, x, 1.574, 0.619, 0.196, 3.051)
      for (const y of [0.211, 2.914]) f.box(0xd4a486, x, y, 0.62, 0.587, 0.296, 0.697)
      const u = s * 2.45
      plate(f, u, 1.954, 0.57, 1.503, 0.602, s > 0 ? 'YEREVAN' : 'TAVERN', '#fff3dc', '#752f27')
      f.box(walnut, u, 0.358, 0.724, 1.535, 0.576, 0.663)
      for (let j = -3; j <= 3; j++) {
        ball(f, 0x3c5a2d, u + j * 0.203, 0.73, 0.824, 0.195)
        ball(f, j % 2 ? 0xfae77c : 0xca3441, u + j * 0.203, 0.854, 0.891, 0.087)
      }
    }
    f.box(0x743d32, 0, 3.256, 0.528, w - 0.23, 0.485, 0.782)
    letters(f, 0, 3.25, 0.959, 5.47, 0.468, title)
    f.box(0xbb8f70, 0, 3.599, 0.562, w, 0.179, 0.901)
    return
  }
  const wine = ['vino', 'tapas', 'vosk'].includes(key)
  const deep = wine ? 2.673 : 1.807
  if (wine) {
    const wood = key === 'vino' ? 0x613423 : 0x453435
    for (const k of sides) {
      const u = k * (w * 0.5 - 0.18)
      f.box(wood, u, 1.481, deep - 0.17, 0.081, 2.962, 0.081)
      f.box(wood, u, 2.831, deep / 2, 0.123, 0.135, deep)
      for (let j = 0; j < 3; j++) {
        const x = u - k * (0.27 + j * 0.594)
        const drop = 0.27 + 0.113 * Math.cos(j * 2 + k)
        f.box(iron, x, 2.65 - drop / 2, deep - 0.33, 0.022, drop, 0.022)
        ball(f, mat.bulb, x, 2.65 - drop, deep - 0.33, 0.076, 0.115, 0.076)
      }
    }
    const blade = f.shift(-w / 2 + 0.4, 1.579, Math.PI / 2)
    for (const turn of [0, Math.PI])
      plate(blade.shift(0, 0, turn), 0, 3.32, 0.085, 1.236, 0.448, q.name, '#4a1d25')
  }
  const gap = (w - 2.01) / 2
  f.panel(0, -1, 3.762, 0.296, w, wall, key === 'dolma' ? 22 : 24)
  f.panel(0, -1, 0.48, 0.313, w, basalt, 1)
  glass(f, 0, 0.016, 1.841, 2.815, 0.384, 13, 2, walnut)
  for (const s of sides) {
    const u = s * (1 + gap / 2)
    glass(f, u, 0.541, gap - 0.197, 2.196, 0.358, wine ? 15 : 12, 3, iron)
    if (wine)
      for (let i = 0; i < 4; i++) {
        const y = 0.785 + i * 0.452
        f.box(walnut, u, y, 0.46, gap - 0.204, 0.057, 0.266)
        bottles(f, u, y + 0.028, 0.522, Math.floor((gap - 0.4) / 0.134))
      }
    f.box(walnut, s * (w / 2 - 0.033), 1.68, 0.38, 0.139, 3.68, 0.32)
    const x = s * (w * 0.5 - 0.7)
    if (wine) barrel(f, x, 1.569)
    else {
      post(f, walnut, x, 0.758, 1.26, 0.449, 0.073)
      post(f, iron, x, 0.374, 1.26, 0.059, 0.728)
      post(f, brick, x, 0.87, 1.26, 0.083, 0.154)
      ball(f, 0x708335, x, 1.017, 1.26, 0.162)
    }
    seat(f, x - 0.653 * s, wine ? 1.534 : 1.26)
    seat(f, x, wine ? 2.286 : 1.956)
  }
  const n = wine ? 15 : 1
  for (let j = 0; j < n; j++) {
    const a = w * (j / n - 0.5),
      b = a + w / n
    f.quad(
      [
        [a, 2.85, deep],
        [b, 2.85, deep],
        [b, 3.541, 0.176],
        [a, 3.541, 0.176],
      ],
      21,
      wine && j % 2 ? (key === 'vino' ? 0x95343a : key === 'tapas' ? 0xcaae83 : 0x5b4542) : shade,
      null,
      0.78,
    )
    f.box(shade, (a + b) / 2, 2.708, deep, b - a + 0.001, 0.332, 0.085)
  }
  f.box(ivory, 0, 2.591, deep + 0.047, w, 0.027, 0.021)
  f.box(iron, 0, 3.288, 0.447, w, 0.581, 0.296)
  letters(f, 0, 3.267, 0.62, w * 0.74, 0.465, title)
  letters(f, 0, 2.724, deep + 0.061, Math.min(w * 0.645, 3.544), 0.218, title)
  for (let i = 0; i < 15; i++) {
    const x = centre(i, 15, w)
    const y = 2.139 + 0.33 * ((2 * x) / w) ** 2
    f.box(iron, x, y, deep - 0.25, w / 15 + 0.015, 0.019, 0.024, (0.33 * 8 * x) / w ** 2)
    ball(f, 0xffdb88, x, y - 0.058, deep - 0.25, 0.044, 0.066, 0.044)
  }
  if (['vino', 'dolma', 'gussi'].includes(key)) vine(f, -w * 0.47, 0.795, 3.352)
}
