import * as T from 'three'
import { label, paint, flat } from './engine.js'
import { Stone } from './stonework.js'
import { band, casement, ledge, row, sides, iron, linen } from './amiryanStone.js'
import {
  bankPosts,
  bankCourt,
  breweryCourt,
  breweryReturn,
  upperCourt,
  parpetsiCorner,
} from './aramCourts.js'

const basalt = 0x65574f,
  zinc = 0x666c69,
  stoneCap = 0xc9b79d
function planter(f, x, z, w, d) {
  f.box(0x745746, x, 0.152, z, w, 0.304, d)
  f.box(stoneCap, x, 0.306, z, w + 0.04, 0.075, d + 0.04, 0, false)
  f.box(0x42342b, x, 0.352, z, w - 0.28, 0.04, d - 0.28, 0, false)
  for (let i = 0; i < d * 3; i++) {
    const u = x + Math.sin(i * 4.61) * w * 0.33,
      v = z + ((i + 0.5) / (d * 3) - 0.5) * (d - 0.72)
    for (let j = 0; j < 7; j++) {
      const t = 2.4 * j + i,
        a = Math.cos(t),
        b = Math.sin(t)
      const h = 0.44 + 0.23 * Math.cos(t * 1.38)
      f.quad(
        [
          [u - 0.078 * b, 0.34, v + 0.078 * a],
          [u + 0.078 * b, 0.34, v - 0.078 * a],
          [u + 0.44 * a, 0.34 + h, v + 0.44 * b],
          [u + 0.18 * a - 0.056 * b, 0.411 + h * 0.66, v + 0.18 * b + 0.056 * a],
        ],
        21,
        [0x536139, 0x6d753a, 0x708259, 0x4c6d49][(i + j) % 4],
        null,
        1.49,
      )
    }
  }
}
function lamp(f, x, z, y) {
  f.box(iron, x, y, z, 0.63, 0.074, 0.33, 0, false)
  f.panel(x, y - 0.108, y - 0.04, z + 0.173, 0.55, 0xffdd9a, 31)
  f.quad(
    [
      [x - 0.28, y - 0.071, z - 0.14],
      [x + 0.28, y - 0.071, z - 0.14],
      [x + 0.28, y - 0.071, z + 0.14],
      [x - 0.28, y - 0.071, z + 0.14],
    ],
    31,
    0xffe0b7,
  )
}
function railing(f, x, z, w) {
  row(5, w, (u) => f.box(iron, u, 0.662, z, 0.048, 1.29, 0.048, 0, false), x)
  for (let i = 0; i < 8; i++) f.box(iron, x, 0.42 + i * 0.122, z, w, i === 7 ? 0.066 : 0.024, 0.047, 0, false)
}
// This entry sits back from the main drive, looking across the parked cars.
// Riser, tread and rail faces share the existing courtyard mesh.
function wardPorch(frame) {
  const f = frame.shift(-42.22, -24.89, Math.PI + 0.017)
  const ash = 0x837772,
    shell = 0xd3bca9,
    steel = 0x403e39
  ledge(f, 0, 2.294, 2.82, 10.11, 4.792, 2.898, shell, 1)
  ledge(f, 0, 0.596, 2.879, 10.14, 1.248, 0.371, ash, 22)
  for (let j = 0; j <= 6; j++) band(f, 0, 1.241 + 0.538 * j, 2.841, 10.09, 0.013, 0xa38f81)
  f.quad(
    [
      [-5.18, 5.262, 0],
      [5.18, 5.262, 0],
      [5.18, 4.672, 3.027],
      [-5.18, 4.672, 3.027],
    ],
    21,
    zinc,
  )
  ledge(f, 0, 4.603, 3.05, 10.4, 0.159, 0.286, steel)
  ledge(f, 0, 2.834, 2.941, 1.653, 2.594, 0.141, 0x504438)
  for (const s of sides) {
    const x = s * 3.22
    casement(f, x, 2.03, 1.625, 2.201, 2.896, 1, linen, 0x879889)
    band(f, x, 3.461, 2.982, 1.691, 0.069, linen)
    band(f, s * 0.321, 2.846, 2.978, 0.646, 2.319, linen)
    f.panel(s * 0.32, 2.222, 3.912, 3, 0.515, 0x737e78, 8)
    band(f, s * 1.606, 2.99, 2.861, 1.112, 0.617, 0xeee6d9)
    for (let i = 0; i < 3; i++) band(f, s * 1.606, 2.864 + i * 0.071, 2.871, 0.81 - 0.121 * i, 0.018, zinc)
    f.quad(
      [
        [0, 4.591, 2.82],
        [s * 1.143, 4.128, 2.82],
        [s * 1.143, 4.128, 4.073],
        [0, 4.591, 4.073],
      ],
      21,
      steel,
    )
    ledge(f, s * 4.893, 2.212, 2.987, 0.104, 4.444, 0.154, zinc)
  }
  f.sign(label('ԸՆԴՈՒՆԱՐԱՆ', '#e2d5bb', '#81281c', 5.7), 0, 4.098, 3.024, 1.627, 0.287)
  ledge(f, 0, 0.815, 3.712, 1.734, 1.681, 0.964, ash, 22)
  for (let i = 0; i < 9; i++) {
    const hi = 1.66 - 0.166 * (i + 1),
      d = 3.712 + 0.26 * (i + 1)
    ledge(f, 0, hi / 2, d, 1.592, hi, 0.263, 0x9b9693)
    band(f, 0, hi - 0.016, d + 0.009, 1.6, 0.038, 0xb6b1ac)
    for (const s of sides) {
      const x = 0.755 * s
      ledge(f, x, hi + 0.43, d - 0.141, 0.04, 0.954, 0.042, steel)
      const rail = (z, y) => [x, hi + 0.91 - (z * 0.166) / 0.26 + y, d + z - 0.141]
      f.quad([rail(-0.137, 0), rail(0.137, 0), rail(0.137, 0.066), rail(-0.137, 0.066)], 21, steel)
    }
  }
  const kiosk = frame.shift(-47.81, -27.63, Math.PI)
  ledge(kiosk, 0, 1.064, 0.399, 0.793, 2.138, 0.804, 0x396964)
  band(kiosk, 0, 1.065, 0.413, 0.556, 1.831, 0x21322e)
  band(kiosk, 0, 1.478, 0.426, 0.411, 0.312, 0x8daaa2)
  ledge(kiosk, 0, 2.146, 0.607, 0.922, 0.086, 1.052, 0x295d57)
}
function bank(f) {
  wardPorch(f)
  // The low service roof on the far side of the left turn.
  const service = f.shift(-40.56, -51.26)
  ledge(service, 0, 1.348, 2.354, 11.159, 2.801, 4.711, 0x9c8c80, 22)
  ledge(service, 0, 2.768, 2.577, 11.51, 0.229, 5.098, 0x625c56)
  for (const x of [-3.79, 0, 3.79]) {
    band(service, x, 1.233, 2.371, 3.276, 2.511, 0x5b5c58)
    for (let j = 1; j < 15; j++) band(service, x, j * 0.162, 2.397, 3.216, 0.023, iron)
    band(service, x, 0.286, 2.421, 0.44, 0.062, linen)
  }
  // A narrow glazed kiosk fits against the right return. The roof slopes
  // out from the bank wall. Keep the drive clear past the kerbside posts.
  const pink = 0xbc6172,
    frame = 0xe4dacc
  const shop = f.shift(4.178, -8.805)
  shop.box(basalt, 0, 0.098, 0, 2.483, 0.196, 3.311)
  shop.box(pink, 0, 1.39, 0, 2.324, 2.429, 3.014)
  for (const [side, w, d] of [
    [0, 2.29, 1.528],
    [Math.PI / 2, 2.996, 1.182],
    [Math.PI, 2.29, 1.528],
  ]) {
    const g = shop.shift(0, 0, side)
    const n = side === 0 ? 3 : 4
    g.panel(0, 0.587, 2.493, d, w, 0x9fa9a5, 10, 0.68)
    for (let j = 0; j <= n; j++)
      g.box(frame, w * (j / n - 0.5), 1.399, d + 0.031, 0.054, 2.288, 0.071, 0, false)
    for (const h of [0.574, 1.059, 1.546, 2.072, 2.491]) band(g, 0, h, d + 0.07, w, 0.039, frame)
    if (!side) {
      g.panel(0, 0.181, 2.49, d + 0.088, 0.821, frame, 21)
      g.panel(0, 0.297, 2.402, d + 0.103, 0.699, 0x454849, 7)
      g.box(iron, 0.271, 1.22, d + 0.129, 0.028, 0.231, 0.051, 0, false)
      g.sign(label('ԾԱՂԻԿՆԵՐ', '#e6d7c2', '#9a394c', 6.6), 0, 2.647, d + 0.149, 2.186, 0.33)
    } else if (side === Math.PI / 2) {
      g.sign(label('ԾԱՂԻԿՆԵՐ', '#f3dfd1', '#bd3750', 6.5), 0, 2.61, d + 0.135, 2.447, 0.34)
      const palette = [0xe5ac5b, 0xe3d3b4, 0xb73449, 0xc45366]
      for (let j = 0; j < 8; j++) {
        const x = (j - 3.5) * 0.327
        band(g, x, 0.709, d + 0.081, 0.241, 0.238, 0x364838)
        for (let i = 0; i < 5; i++)
          band(
            g,
            x + 0.093 * Math.sin(i * 4),
            0.923 + 0.092 * Math.cos(2 * i) + (j % 3) * 0.051,
            d + 0.096 + 0.002 * i,
            0.108,
            0.119,
            palette[(j + Math.floor(i / 3)) % 4],
          )
      }
    }
    g.box(frame, 0, 2.637, d + 0.03, w + 0.165, 0.319, 0.12)
  }
  shop.box(0x7a4433, 0, 2.836, 0, 2.63, 0.18, 3.493)
  const roof = shop.shift(0, 0, -Math.PI / 2)
  for (let i = 0; i < 24; i++) {
    const x = (i - 12) * 0.148
    roof.quad(
      [
        [x, 2.914, -1.306],
        [x + 0.148, 2.914, -1.306],
        [x + 0.148, 2.764, 1.398],
        [x, 2.764, 1.398],
      ],
      25,
      i % 2 ? 0xa74f32 : 0xba653e,
    )
  }
  lamp(shop, -0.693, 1.626, 2.489)
  // Red plaque on the rough masonry wall to the left of the entrance.
  const north = f.shift(-4.49, -10.46, -Math.PI / 2 + 0.021)
  north.box(0x99334b, 0, 2.874, 0.085, 2.309, 1.791, 0.12)
  north.sign(label('ԲԼԱԴ ՍԵԼՍ', '#99334b', '#ffebe1', 3.7), 0, 2.887, 0.156, 1.969, 0.523)
  for (const [u, v] of bankPosts) {
    f.box(iron, u, 0.407, v, 0.086, 0.814, 0.086)
    f.box(0xae5142, u, 0.615, v, 0.092, 0.071, 0.092, 0, false)
  }
  for (let j = 1; j < 3; j++) {
    const [u, v] = bankPosts[j],
      z0 = bankPosts[j - 1][1]
    const pt = (i, h) => [u, 0.681 - 0.187 * Math.sin((i * Math.PI) / 8) + h, z0 + ((v - z0) * i) / 8]
    for (let i = 0; i < 8; i++) f.quad([pt(i, 0), pt(i + 1, 0), pt(i + 1, 0.021), pt(i, 0.021)], 21, iron)
  }
  // An ATM and a pharmacy marker on the little structure at the turn.
  const cabin = f.shift(-10.7, -31.92, 0.015)
  cabin.box(zinc, 0, 3.34, -1.79, 4.92, 0.25, 4.22)
  cabin.box(0x453833, 0, 3.13, -1.79, 4.71, 0.155, 4.06)
  for (let i = 0; i < 4; i++) {
    const front = cabin.shift(0, -1.8, (i * Math.PI) / 2)
    const d = i % 2 ? 2.27 : 1.83,
      w = i % 2 ? 3.63 : 4.57
    front.panel(0, 0, 3.09, d + 0.014, w, 0xa39078, 27.28)
    front.panel(0, 0, 0.65, d + 0.035, w, basalt, 22)
    casement(front, 0.49, 1.08, 1.94, 1.25, d + 0.055, i, linen)
    if (i === 0) {
      front.panel(-1.381, 0, 2.39, d + 0.05, 1.01, iron, 21)
      front.panel(-1.381, 0.061, 2.32, d + 0.069, 0.931, 0x636e70, 21)
      front.panel(-1.381, 1.07, 2.12, d + 0.085, 0.757, 0xbbdadf, 9)
      lamp(front, -1.381, d + 0.14, 2.671)
    }
  }
  const atm = cabin.shift(0, -1.8)
  atm.panel(-1.386, 0.122, 2.36, 1.951, 1.116, 0x345080, 21)
  atm.panel(-1.386, 0.938, 1.879, 1.97, 0.894, 0x242e43, 21)
  atm.panel(-1.386, 1.255, 1.726, 1.991, 0.642, 0x64a0ac, 31)
  atm.sign(label('ATM', '#2a4c7d', '#fbefe2', 3), -1.386, 2.177, 2.054, 0.953, 0.317)
  const side = atm.shift(0, 0, Math.PI / 2)
  for (const g of [atm, side]) {
    const d = g === atm ? 2.082 : 2.612
    const x = g === atm ? 1.5 : -0.948
    g.box(0x234d39, x, 2.46, d, 0.916, 0.289, 0.126)
    g.box(0x234d39, x, 2.46, d, 0.29, 0.912, 0.126)
    for (const [w, h] of [
      [0.831, 0.201],
      [0.201, 0.832],
    ])
      g.panel(x, 2.46 - h / 2, 2.46 + h / 2, d + 0.068, w, 0x43ef85, 31)
    g.sign(label('24', '#199045', '#c2ffc1', 1.5), x, 2.458, d + 0.084, 0.341, 0.227)
  }
  const under = f.shift(3.797, -60.311, 0.005)
  under.sign(label('ԹԻՎ 2 ԲՈՒԺՄԻԱՎՈՐՈՒՄ', '#244b96', '#eee9d1', 5), 0, 4.204, 0.139, 4.484, 0.888)
  for (const z of [-2.13, -7.419, -12.74]) lamp(under, 0, z, 3.603)
  const mast = f.shift(-1.58, -68.42)
  mast.box(zinc, 0, 21.281, 0, 0.167, 6.07, 0.17)
  for (const a of [0, 2.094, 4.188]) {
    const u = mast.shift(0, 0, a)
    u.box(0xaea99a, 0, 23.98, 0.433, 0.138, 0.127, 0.875)
    u.box(0xdfd9cb, 0, 23.867, 0.816, 0.458, 1.761, 0.157)
  }
  planter(f, -5.34, -48.44, 4.56, 12.69)
}
function brewery(f) {
  // Warm buff plaster and stone piers carry the residential link. They
  // cover the generic shops along the recessed portion of each return.
  for (const s of sides) {
    const g = f.shift(s * 2.46, -13.46, (s * Math.PI) / 2)
    g.box(0xb6987f, 0, 2.447, -0.297, 12.62, 4.894, 0.584)
    g.panel(0, 0.39, 4.88, 0.036, 12.58, s === 1 ? 0xaf8469 : 0xd2b99a, 27.27, 0.81)
    g.panel(0, 0, 0.62, 0.067, 12.59, basalt, 22)
    g.box(0x967c67, 0, 4.767, 0.045, 12.67, 0.185, 0.15)
    for (const x of [-6.13, -2.46, 1.32, 5.98]) g.box(0x9b816d, x, 2.39, 0.084, 0.32, 4.78, 0.194)
    for (const x of [-4.25, -0.58, 3.6]) {
      if (s === 1 && x === -0.58) {
        g.panel(x, 0.13, 2.52, 0.091, 1.58, iron, 21)
        g.panel(x, 0.21, 2.38, 0.112, 1.39, 0x525858, 21)
        for (let j = 0; j < 4; j++) g.panel(x, 0.39 + j * 0.348, 0.68 + j * 0.348, 0.123, 1.08, 0x343d3b, 21)
        lamp(g, x, 0.193, 2.967)
      } else casement(g, x, 1.4, 1.842, 1.31, 0.078, Math.round(8 + x), 0x503e36)
    }
  }
  // The side visible from the lane belongs to the back of the flats.
  // Close the generic shop ribbon behind opaque service bays.
  const { x, z, angle, length } = breweryReturn
  const back = f.shift(x, z, Math.PI / 2 + angle)
  back.box(0xae765e, 0, 1.972, -0.321, length, 3.944, 0.771)
  back.panel(0, 0, 3.91, 0.122, length, 0xb88269, 27.28)
  back.panel(0, 0, 0.656, 0.155, length, basalt, 22)
  back.box(basalt, 0, 3.787, 0.198, length + 0.14, 0.195, 0.31)
  row(9, 37.12, (x, i) => {
    if (i === 1 || i === 4 || i === 7) {
      back.panel(x, 0.01, 2.61, 0.17, 3.16, iron, 21)
      for (let j = 0; j < 22; j++) {
        back.panel(x, 0.064 + j * 0.113, 0.163 + j * 0.113, 0.181, 2.954, i === 1 ? 0x616760 : 0x6e7373, 21)
      }
      lamp(back, x, 0.286, 2.97)
    } else {
      casement(back, x, 1.29, 2.162, 1.166, 0.175, i, 0x483e38)
      row(9, 2.12, (u) => back.box(iron, u, 1.856, 0.303, 0.022, 1.324, 0.036, 0, false), x)
    }
    back.box(0x896851, x + 1.945, 1.891, 0.23, 0.15, 3.77, 0.145, 0, false)
  })
  f.box(0x584c42, 0, 4.96, -9.74, 5.57, 0.36, 5.45)
  f.panel(0, 4.78, 6.61, -6.936, 5.65, 0xc8b095, 27.27)
  for (const x of [-2.511, 2.511]) f.box(0xa98d79, x, 3.241, -7.224, 0.569, 6.482, 0.723)
  f.box(0xa98d79, -2.737, 2.402, -6.512, 0.584, 4.804, 1.438)
  f.box(basalt, -2.737, 0.311, -6.512, 0.602, 0.622, 1.456)
  for (const z of [-8.077, -10.99]) lamp(f, 0, z, 4.725)
  f.sign(label('70', '#234057', '#fff9d8', 1.4), 2.527, 2.067, -6.81, 0.497, 0.358)
  // Dark canopy and stainless rail beside the orange terrace.
  const l = f.shift(-5.78, -5.82, 0.014)
  l.box(basalt, 0, 0.15, 0.968, 5.17, 0.3, 1.914)
  l.box(0x302d2b, 0, 2.94, 1.033, 5.47, 0.17, 2.37, -0.008)
  l.box(0x423837, 0, 2.784, 2.17, 5.45, 0.28, 0.099)
  l.sign(label('L E V E L   3', '#403633', '#ecdfc3', 6.6), 0, 2.786, 2.224, 1.51, 0.242)
  railing(l, 0, 1.87, 5.16)
  for (const x of [-2.435, 2.435]) l.box(iron, x, 1.49, 1.846, 0.048, 2.812, 0.045)
  for (const i of [-1, 1]) {
    const x = 1.31 * i
    l.box(0x463b35, x, 0.69, 0.963, 0.089, 0.8, 0.099)
    l.box(0x604739, x, 1.082, 0.96, 1.14, 0.068, 0.72)
    for (const s of sides) {
      l.box(0x343332, x + s * 0.796, 0.553, 0.98, 0.478, 0.515, 0.553)
      l.box(0x574e42, x + s * 1.003, 0.92, 0.96, 0.11, 0.497, 0.571)
    }
  }
  f.box(0xc46328, -2.28, 0.56, -9.36, 0.391, 1.12, 0.442)
  f.box(iron, -2.28, 1.163, -9.36, 0.403, 0.281, 0.45)
  f.panel(-2.28, 1.086, 1.141, -9.125, 0.254, 0x8ee29b, 31)
  for (const x of [-12.76, -5.33]) f.box(0x5d5953, x, 0.07, -26.72, 1.39, 0.139, 0.213, 0, false)
}
function upper(f) {
  // Keep the existing passage ceiling. Dress the returns, then lead
  // the eye to the trees on either side of the narrow back drive.
  for (const side of sides) {
    const g = f.shift(side * 2.702, -16, (side * Math.PI) / 2)
    g.box(0x545859, 0, 0.263, 0, 14.625, 0.343, 0.184)
    g.box(0xb08b61, 0, 2.93, 0.014, 14.54, 0.084, 0.084, 0, false)
    for (const x of [-6.93, -3.97, -0.74, 2.45, 5.8]) {
      g.box(iron, x, 2.93, 0.014, 0.042, 0.178, 0.162, 0, false)
      g.box(0xceb78d, x, 0.26, 0.099, 0.34, 0.15, 0.032, 0, false)
    }
    g.box(zinc, 6.62, 1.59, 0, 0.095, 2.82, 0.098)
    g.box(iron, -2.87, 1.17, 0.097, 1.26, 2.34, 0.136)
    g.panel(-2.87, 0.09, 2.24, 0.173, 1.12, 0x505756, 21)
    g.panel(-2.87, 1.295, 1.97, 0.182, 0.697, 0x63757b, 8)
    for (const x of [-3.12, -2.881, -2.642]) g.box(iron, x, 1.64, 0.198, 0.022, 0.69, 0.029, 0, false)
  }
  planter(f, 7.53, -32.6, 4.43, 11.63)
  for (const x of [-12.64, 7.91]) f.box(0x786751, x, 0.079, -44.53, 1.76, 0.158, 0.237, 0, false)
}
function parpetsi(f) {
  // Crossing sign and one-way arrow on the side street. A single bitmap
  // keeps the symbols legible at the turn without loading a sign font.
  const pole = -3.732
  f.box(zinc, pole, 1.89, -6.9, 0.071, 3.78, 0.071)
  const sign = paint(128, 392, (c) => {
    c.fillStyle = '#2065b8'
    c.fillRect(0, 0, 128, 392)
    c.fillStyle = '#fff'
    const shape = (pts) => {
      c.beginPath()
      for (const [x, y] of pts) c.lineTo(x, y)
      c.closePath()
      c.fill()
    }
    shape([
      [64, 9],
      [20, 61],
      [51, 61],
      [51, 114],
      [77, 114],
      [77, 61],
      [108, 61],
    ])
    shape([
      [64, 273],
      [8, 382],
      [120, 382],
    ])
    c.strokeStyle = '#d64130'
    c.lineWidth = 11
    c.beginPath()
    c.arc(64, 196, 56, 0, 2 * Math.PI)
    c.stroke()
    for (const s of sides) {
      c.beginPath()
      c.moveTo(64 - 39 * s, 157)
      c.lineTo(64 + 39 * s, 235)
      c.stroke()
    }
    c.fillStyle = '#292925'
    c.beginPath()
    c.arc(65, 314, 7, 0, 2 * Math.PI)
    c.fill()
    c.strokeStyle = '#292925'
    c.lineWidth = 6
    c.beginPath()
    c.moveTo(63, 322)
    c.lineTo(58, 344)
    c.lineTo(43, 362)
    c.moveTo(58, 344)
    c.lineTo(75, 363)
    c.moveTo(49, 341)
    c.lineTo(63, 326)
    c.lineTo(80, 341)
    c.stroke()
    for (let i = 0; i < 5; i++) c.fillRect(32 + i * 14, 367, 9, 6)
  })
  f.sign(flat(0xffffff, { map: sign }), pole, 2.756, -6.84, 0.698, 2.13)
  const g = f.shift(7.73, -11.6, Math.PI / 2)
  planter(f, 7.73, -11.6, 1.73, 6.69)
  for (const x of [-2.94, 2.94]) g.box(iron, x, 0.549, 0.88, 0.075, 1.098, 0.087)
  for (const y of [0.422, 0.641, 0.86]) g.box(0x83553b, 0, y, 0.886, 5.87, 0.204, 0.076)
  g.sign(label('A L A S K A', '#764831', '#e3d9bc', 7), 0, 0.684, 0.937, 2.782, 0.401)
}
export function aramCourtDetails(build, stone) {
  const groups = []
  for (const [q, name, draw] of [
    [bankCourt, 54, bank],
    [upperCourt, 90, upper],
    [breweryCourt, 70, brewery],
    [parpetsiCorner, 'Փարպեցի', parpetsi],
  ]) {
    const group = build(
      q,
      'Արամի ' + name,
      () => {
        const b = new Stone(stone, false, 0, (x, z) => ({ x, z }))
        draw(b.frame(0, 0))
        b.finish('Aram · ' + name)
      },
      0,
    )
    groups.push(group)
  }
  // Raise the arm for arrivals from either direction. Its rotation is
  // sampled from distance, so even a fast car needs no timed interaction.
  const pivot = new T.Group()
  pivot.position.set(-2.28, 1.17, -9.36)
  const arm = new T.Mesh(new T.BoxGeometry(3.52, 0.101, 0.081), flat(0xe3dfcf))
  arm.position.x = 1.76
  pivot.add(arm)
  const strips = new T.InstancedMesh(new T.BoxGeometry(0.349, 0.103, 0.087), flat(0xb93827), 6)
  for (let i = 0; i < 6; i++) strips.setMatrixAt(i, new T.Matrix4().makeTranslation(0.302 + i * 0.574, 0, 0))
  pivot.add(strips)
  groups[2].add(pivot)
  const sensor = breweryCourt.world(-0.08, -9.36)
  return (p) => {
    for (const g of groups) g.visible = (g.position.x - p.x) ** 2 + (g.position.z - p.z) ** 2 < 139 ** 2
    if (!groups[2].visible) return
    const d = Math.hypot(p.x - sensor.x, p.z - sensor.z)
    const t = Math.min(1, Math.max(0, (10.7 - d) / 6.74))
    pivot.rotation.z = 1.47 * t * t * (3 - 2 * t)
  }
}
