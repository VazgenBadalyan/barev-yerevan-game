import { letters, plate, glass, windows, stoneBox } from './stationBuildings.js'
import { stadium } from './stadium.js'
import { PI } from './engine.js'
const sides = [-1, 1],
  cream = 0xeed4ad,
  rose = 0xbb755d,
  slate = 0x373941,
  peach = 0xd99f77,
  dark = 0x473837,
  brass = 0xe0bc80
// Government House 3 is grey-brown, not peach: "Nalbandyan street, Yerevan 46" and "48",
// 23artashes, 2019, CC BY-SA 4.0.
const umber = 0xaaa59f,
  umberDark = 0x8c857e,
  umberPale = 0xc0bab2
const span = (i, n, width) => width * ((i + 0.5) / n - 0.5)

function entrance(f, width, height, z, base = 0) {
  glass(f, 0, base, width, height, z, 13, Math.round(width / 1.25), slate)
  for (const k of sides) {
    f.box(brass, k * 0.149, base + 1.114, z + 0.134, 0.054, 1.32, 0.094)
    f.box(dark, k * width * 0.51, base + height / 2, z + 0.174, 0.17, height, 0.326)
  }
  f.box(cream, 0, base + height + 0.14, z + 0.096, width + 0.37, 0.281, 0.41)
}
function ministry(f, t) {
  const w = 74.79
  f.panel(0, -0.5, 1.155, 0.043, w, 0x725e54, 22)
  for (let j = 0; j < 13; j++) {
    const x = span(j, 13, w)
    t.arch(f, x, 0.67, 23.46, 1.584, 0.159, umberPale, 0x524947)
    for (let k = 0; k < 6; k++) {
      const y = 1.32 + k * 3.74
      glass(f, x, y, 2.96, 2.988, 0.213, 7 + (k % 3), 3)
      f.box(dark, x, y - 0.421, 0.237, 3.062, 0.717, 0.21)
    }
    for (const d of sides) {
      stoneBox(f, x + d * 2.248, 0.233, 0.588, 1.073, 25.496, 1.28, umber)
      f.box(umberDark, x + d * 1.649, 12.26, 0.904, 0.092, 24.56, 0.731)
    }
    if (j === 0 || j === 12 || j === 6) {
      const e = f.shift(x, 1.04)
      entrance(e, 3.645, 3.734, 0.158, 0.59)
      e.box(umberDark, 0, 4.769, 0.621, 5.919, 1.388, 2.62)
      e.box(umberPale, 0, 5.517, 0.637, 6, 0.165, 2.771)
      t.flight(e, 5.37, 0.12, 0, 0.59, 4)
    }
  }
  f.panel(0, 25.31, 28.5, 1.261, w, umber)
  f.box(umberPale, 0, 28.31, 0.717, w + 0.34, 0.423, 1.695)
  letters(f, 0, 26.864, 1.322, 29.77, 1.143, 'ՀԱՅԱՍՏԱՆԻ ՀԱՆՐԱՊԵՏՈՒԹՅՈՒՆ')
  t.tricolor(f, 0, 33.7, -0.54, 4.05)
}
function university(f, t) {
  const w = 43.21
  f.panel(0, -1, 1.34, 0.022, w, 0x746355, 22)
  f.panel(0, 0.942, 11.53, 0.084, 28.33, 0x442e28, 21)
  for (let j = -2; j <= 2; j++) {
    const x = j * 5.76
    for (let k = 0; k < 2; k++) glass(f, x, 1.29 + k * 5.55, 4.547, 4.15, 0.156, k ? 7 : 10, 4, dark)
    if (Math.abs(j) < 2) entrance(f.shift(x, 0), 3.746, 3.449, 0.376, 1.32)
  }
  for (let j = 0; j < 6; j++) {
    const x = span(j, 6, 34.56)
    stoneBox(f, x, 0, 1.3, 1.381, 11.618, 2.51, rose)
    f.box(0x8b6251, x, 0.638, 1.38, 1.549, 1.317, 2.525)
  }
  for (const k of sides) {
    stoneBox(f, k * 18.28, 0.58, 1.194, 6.642, 10.855, 2.3, 0xc57f60)
    glass(f, k * 18.28, 7.946, 1.73, 2.286, 2.383, 9, 2, cream)
    f.box(0x4c3c34, k * 18.28, 4.92, 2.381, 1.317, 2.125, 0.141)
    t.rosette(f, k * 18.28, 5.21, 2.521, 0.394)
  }
  t.flight(f, 29.77, 2.29, 0, 1.28, 8, 0.456)
  f.box(0x99624f, 0, 1.23, 1.146, 29.788, 0.172, 2.321)
  stoneBox(f, 0, 11.423, 1.334, w, 1.83, 2.728, rose)
  letters(f, 0, 12.258, 2.748, 29.48, 0.986, 'ԵՐԵՎԱՆԻ  ՊԵՏԱԿԱՆ  ՀԱՄԱԼՍԱՐԱՆ', '#efd593')
  for (let j = 0; j < 14; j++) {
    const x = span(j, 14, w)
    f.panel(x, 13.22, 20.529, 0.074, 2.744, 0x50342a, 21)
    for (let k = 0; k < 2; k++)
      glass(f, x, 13.356 + 3.81 * k, 2.122, 3.077, 0.194, 7 + ((k + j) % 4), 2, cream)
    stoneBox(f, x - w / 28, 13.124, 0.873, 0.62, 7.384, 1.554, 0xc87b55)
    f.box(cream, x, 16.521, 0.552, 2.391, 0.222, 0.907)
  }
  stoneBox(f, 0, 20.446, 0.899, 43.68, 1.23, 1.942, rose)
  f.box(cream, 0, 21.677, 1.109, 44.116, 0.212, 2.311)
  stoneBox(f, 0, 21.64, -3.55, 28.9, 3.279, 6.81, 0xc77c56)
  for (let j = -2; j <= 2; j++) glass(f, j * 4.964, 21.917, 4.428, 1.885, -0.065, 10, 4, cream)
  t.pediment(f, 29, 24.91, 2.771, rose)
  t.tricolor(f, 0, 31.3, -1.34, 3.362)
}
function ani(f, t) {
  f.panel(0, -0.38, 1.526, 0.051, 86.39, 0x64514b, 22)
  for (const s of sides) {
    for (let j = 0; j < 8; j++) {
      const x = s * (10.82 + j * 4.192)
      f.panel(x, 0.12, 29.8, 0.079, 3.42, 0x38363a, 21)
      for (let k = 0; k < 8; k++)
        glass(f, x, 0.51 + k * 3.674, 3.1, 3.121, 0.119, k ? 8 + ((k + j) % 4) : 14, 2)
      stoneBox(f, x + s * 1.934, 1.331, 0.406, 0.718, 29.091, 0.853, peach)
      if (j % 3 === 1) {
        stoneBox(f, x, 5.75, 0.812, 1.118, 18.61, 0.921, cream)
        t.rosette(f, x, 23.404, 1.314, 0.487)
      }
    }
    stoneBox(f, s * 7.363, 0.39, 1.43, 2.114, 32.892, 2.631, 0xce8e64)
    stoneBox(f, s * 6.154, 1.147, 1.671, 0.39, 29.851, 2.601, peach)
    const g = f.shift(s * 2.881, 1.591, s * -0.242)
    for (let j = 0; j < 6; j++) glass(g, 0, 8.399 + j * 3.619, 5.776, 3.605, 0, 8 + (j % 3), 4)
    g.box(cream, 0, 29.783, 0.183, 6.17, 0.386, 0.374)
  }
  // Projecting rectangular crown and inset stone frame above the main bay.
  for (let k = 0; k < 3; k++) {
    const half = 8.58 - k * 0.57,
      y = 35.66 - k * 0.51
    const tint = [rose, cream, 0xa2684c][k]
    for (let s of sides) stoneBox(f, s * half, 8.439, 2.981 - k * 0.169, 0.59, y - 8.4, 0.818, tint)
    f.box(tint, 0, y, 2.981 - k * 0.169, half * 2 + 0.593, 0.596, 0.882)
  }
  stoneBox(f, 0, 9.04, 2.562, 1.82, 18.713, 1.19, cream)
  t.rosette(f, 0, 26.565, 3.221, 0.575)
  stoneBox(f, 0, 0.31, 1.23, 12.588, 8.047, 2.583, peach)
  for (let j = -1; j <= 1; j++) glass(f, j * 3.751, 5.639, 2.34, 2.174, 2.604, 8, 2)
  t.rail(f, 0, 8.39, 2.71, 12.661, cream)
  stoneBox(f, 0, 0.276, 2.744, 9.739, 4.97, 0.531, 0x8a7662)
  entrance(f, 7.069, 3.659, 3.096, 0.31)
  letters(f, 0, 4.798, 3.114, 8.784, 0.738, 'ANI  GRAND  HOTEL', '#ffe2ae')
  t.flight(f, 9.72, 3.19, 0, 0.311, 2)
  f.box(cream, 0, 30.411, 0.502, 86.682, 0.317, 0.978)
  f.box(rose, 0, 33.121, 0.518, 86.761, 0.502, 1.272)
  letters(f, 0, 31.66, 1.252, 26.1, 1.489, 'Ա Ն Ի    Գ Ր Ա Ն Դ', '#f9e5bc')
}
function europe(f, t) {
  const w = 39.27,
    trim = 0xffedda,
    charcoal = 0x473c3c
  f.panel(0, -0.33, 3.625, 0.145, w, charcoal, 22)
  f.panel(0, 3.625, 12.431, 0.124, w, 0xf6b3b1, 24)
  f.panel(0, 12.43, 14.114, 0.167, w, 0x373538, 21)
  f.quad(
    [
      [-w / 2, 12.57, 0.686],
      [w / 2, 12.57, 0.686],
      [w / 2, 14.283, 0.138],
      [-w / 2, 14.283, 0.138],
    ],
    21,
    0x494649,
  )
  for (let i = 0; i < 11; i++) {
    const x = span(i, 11, w)
    if (i === 1) {
      entrance(f.shift(x, 0), 2.382, 2.583, 0.286, 0.484)
      for (let k = 0; k < 4; k++) f.box(0x85776e, x, 0.063 + k * 0.122, 1.281 - k * 0.293, 2.859, 0.13, 0.367)
      for (const s of sides) {
        f.box(slate, x + s * 1.348, 0.567, 1.252, 0.052, 0.86, 0.069)
        f.box(slate, x + s * 1.348, 1.1, 0.925, 0.061, 0.054, 0.886)
      }
      letters(f, x, 3.283, 0.523, 2.063, 0.288, 'Europe Hotel', '#ffe197')
    } else {
      glass(f, x, 0.443, 2.684, 2.411, 0.206, 7 + (i % 4), 3, trim)
      for (const s of sides)
        for (let j = 0; j < 6; j++)
          f.box(j % 2 ? 0xcec0b5 : 0xead9cd, x + s * (1.251 - 0.115 * j), 1.654, 0.266, 0.114, 2.34, 0.069)
    }
    f.box(charcoal, x - 1.618, 1.703, 0.304, 0.429, 3.64, 0.402)
    if (i % 2 === 0) {
      f.box(slate, x - 1.598, 2.446, 0.622, 0.172, 0.484, 0.358)
      f.box(0xffdc97, x - 1.597, 2.386, 0.81, 0.14, 0.298, 0.137)
    }
    for (let j = 0; j < 3; j++) {
      const y = 3.979 + 2.857 * j,
        l = i === 2 || i === 9 ? 2.754 : 1.496
      f.box(trim, x, y + 1.02, 0.145, l + 0.281, 2.343, 0.184)
      glass(f, x, y, l, 2.071, 0.27, 7 + ((i + j) % 4), l > 2 ? 4 : 2, trim)
      t.rail(f, x, y, 0.507, l + 0.142)
      for (let k = 0; k < 5; k++)
        for (const s of sides)
          f.box(0x382b29, x + ((k - 2) * l) / 5, y + 0.517, 0.513, 0.029, 0.686, 0.033, s * 0.33)
      f.box(trim, x, y - 0.064, 0.319, l + 0.469, 0.128, 0.61)
    }
    if (i % 2 === 1) {
      f.box(slate, x, 13.381, 0.503, 1.66, 1.456, 0.869)
      glass(f, x, 12.79, 1.302, 1.131, 0.965, 8, 2, trim)
      f.box(0x514c4d, x, 14.116, 0.473, 1.88, 0.161, 1.16)
    }
  }
  f.box(charcoal, 0, 3.654, 0.415, w + 0.13, 0.234, 0.739)
  f.box(trim, 0, 12.381, 0.323, w + 0.371, 0.261, 0.767)
  f.box(slate, 0, 12.566, 0.378, w + 0.487, 0.129, 0.819)
  const sign = f.shift(-18.938, 0.947, PI / 2)
  for (const a of [0, PI])
    for (const [i, k] of [...'EUROPE'].entries())
      plate(sign.shift(0, 0, a), 0, 10.862 - i * 0.975, 0.091, 0.912, 0.973, k, '#103e37', '#fff4c5')
}
function messier(f) {
  const w = 53.87
  for (let j = 0; j < 3; j++) {
    const y = 0.18 + j * 3.923,
      z = 0.185 + 0.816 * j
    for (let k = 0; k < 13; k++)
      glass(
        f,
        span(k, 13, w),
        y,
        w / 13,
        3.272,
        z,
        j ? 8 + ((j + k) % 3) : [9, 8, 6, 10, 9, 8, 7, 11, 9, 8, 6, 9, 10][k],
        3,
        slate,
      )
    f.box(slate, 0, y + 3.463, z / 2, w, 0.778, z + 1.28)
    f.box(0xb2aa99, 0, y + 3.501, z + 0.624, w + 0.296, 0.397, 0.521)
    f.box(brass, 0, y + 3.278, z + 0.706, w, 0.048, 0.433)
  }
  // An offset folded ribbon runs across the three separate glazing planes.
  f.box(slate, 2.61, 12.37, 0.81, 42.34, 1.614, 1.94)
  for (let i = 0; i < 6; i++) f.box(0x554f4c, 2.61, 11.841 + i * 0.207, 1.82, 42.31, 0.041, 0.117)
  const fold = (x, y, length, z, slant) => {
    const tilt = Math.atan2(slant, length)
    const size = Math.hypot(slant, length)
    f.box(0x443c37, x, y, z - 0.476, 0.957, size, 1.139, tilt)
    f.box(0xb08964, x, y, z + 0.117, 0.781, size, 0.114, tilt)
    f.box(0xd8b88a, x - 0.32, y - 0.132, z + 0.199, 0.066, size, 0.097, tilt)
  }
  fold(-5.61, 5.937, 11.768, 2.92, 8.144)
  fold(4.779, 6.013, 4.41, 2.973, 3.091)
  fold(-10.886, 9.836, 4.19, 3.005, 2.97)
  for (const [x, y, width] of [
    [-7.765, 7.837, 6.41],
    [11.781, 4.074, 11.42],
    [-11.217, 4.074, 14.018],
  ]) {
    f.box(0x453d37, x, y, 2.457, width, 0.823, 1.295)
    f.box(0xbc9c79, x, y, 3.123, width, 0.599, 0.154)
  }
  f.box(slate, 3, 12.417, 2.33, 16.47, 1.62, 1.49)
  for (let i = 0; i < 3; i++) f.box(0x303133, 15, 3.614 + i * 3.931, 1.924, 23.71, 0.07, 1.751)
  glass(f, 0, 0, 5.114, 3.248, 0.381, 9, 5, slate)
  for (const s of sides) {
    f.box(brass, s * 0.121, 1.023, 0.485, 0.042, 1.346, 0.092)
    f.box(slate, s * 2.59, 1.614, 1.017, 0.184, 3.31, 2.061)
    f.box(brass, s * 2.57, 1.671, 2.067, 0.094, 3.31, 0.082)
  }
  letters(f, 0, 3.673, 4.738, 3.52, 0.391, 'MESSIER    53', '#fcdd9a')
  f.box(slate, 0, 3.634, 2.348, 10.588, 0.468, 4.712)
  letters(f, 3, 12.521, 3.11, 10.57, 1.03, 'MESSIER   53', '#fff7ea')
  letters(f, 3, 11.923, 3.11, 7.14, 0.341, 'H O T E L   Y E R E V A N', '#e3c992')
}

function school(f, t, q) {
  const nelson = q.key === '71',
    w = nelson ? 51.44 : 51.75
  const stone = nelson ? 0xc18369 : 0xdac6a4,
    sash = nelson ? 0xdeccb7 : 0xf2e9d9
  const n = nelson ? 18 : 21
  // The street trees hide much of 71. Keep the two long side sections
  // and the warmer end bays visible through the gap in the canopy.
  f.panel(0, -0.45, 13.67, 0.03, w, stone, 27)
  f.panel(0, -0.52, 0.729, 0.07, w, nelson ? 0x815849 : 0x797264, 22)
  for (let j = 0; j < n; j++) {
    const x = span(j, n, w)
    const end = nelson && (j < 3 || j >= n - 3)
    if (end) f.panel(x, 0.727, 13.552, 0.077, w / n, 0xae6f5d, 27)
    for (let k = 0; k < 4; k++) {
      if (k === 0 && Math.abs(x) < 4.2) continue
      const y = 1.024 + k * 3.157
      const count = nelson && !end ? 3 : 2
      const width = nelson ? (end ? 1.61 : 2.083) : 1.59
      glass(f, x, y, width, 2.12, 0.149, 6 + ((2 * k + j) % 6), count, sash)
      f.box(sash, x, y - 0.048, 0.175, width + 0.24, 0.098, 0.269)
      if (!nelson && k === 3) f.box(0xb4a189, x, y + 2.163, 0.18, width + 0.281, 0.153, 0.19)
      if (k === 0 && end)
        for (let l = 0; l < 8; l++) f.box(slate, x - 0.705 + l * 0.203, y + 0.963, 0.258, 0.027, 2.071, 0.04)
    }
  }
  for (const y of [3.49, 9.82, 12.971, 13.472])
    f.box(nelson ? 0x945c4e : 0xb09d84, 0, y, 0.119, w, 0.123, 0.357)
  f.box(sash, 0, 13.663, 0.156, w + 0.21, 0.211, 0.713)
  // Keep the original four physical treads and the landing depth.
  if (nelson) {
    for (const s of sides) {
      stoneBox(f, 3.471 * s, 0.18, 0.471, 0.665, 3.872, 0.957, 0xc88e6c)
      f.box(0xa2614e, 3.471 * s, 4.089, 0.54, 0.772, 0.231, 1.071)
    }
    entrance(f, 5.381, 2.525, 0.283, 0.632)
    f.box(0x965147, 0, 3.701, 1.337, 7.945, 0.297, 2.705)
    plate(f, 0, 3.744, 2.712, 6.746, 0.552, 'ՆԵԼՍՈՆ ՍՏԵՓԱՆՅԱՆ  •  71', '#814634')
    t.tricolor(f, -3.2, 16.85, -0.754, 2.381)
  } else {
    f.panel(0, 0.573, 3.636, 0.184, 8.174, 0x50443f, 21)
    entrance(f, 4.617, 2.397, 0.213, 0.632)
    for (const s of sides) {
      glass(f, s * 3.297, 0.71, 1.215, 2.297, 0.289, 7, 2, sash)
      f.box(slate, s * 3.879, 2.022, 1.787, 0.108, 3.419, 0.119)
    }
    f.box(0x945f55, 0, 3.381, 0.974, 9.537, 0.313, 2.327)
    plate(f, 0, 3.389, 2.163, 7.844, 0.472, 'ԽԱՉԻԿ ԴԱՇՏԵՆՑ  •  114', '#774b41')
  }
  t.flight(f, 7.56, 1.45, 0, 0.632, 4)
}
function federation(f, t) {
  // The street view at No. 27 shows a projecting central bay above
  // the trees, warm rust panels and dark vertical mullions.
  const rust = 0xad5029,
    bronze = 0x5d3f30
  f.panel(0, -0.55, 12.515, 0.043, 21.354, rust, 27.36)
  f.panel(0, -0.43, 1.336, 0.091, 21.361, 0x71442b, 22)
  for (const side of sides) {
    for (let j = 0; j < 4; j++) {
      const x = side * (3.847 + j * 1.864)
      for (let r = 0; r < 3; r++) {
        const y = 0.766 + 3.886 * r
        glass(f, x, y, 1.352, 2.692, 0.134, 7 + ((j + r) % 5), 2, bronze)
      }
      f.box(0x994526, x + 0.852, 6.321, 0.185, 0.194, 12.61, 0.317)
    }
    f.box(0x873823, side * 2.93, 6.82, 0.443, 0.413, 13.653, 0.837)
  }
  for (const y of [4.017, 7.918, 11.822]) f.box(0x894024, 0, y, 0.239, 21.365, 0.273, 0.461)
  f.box(0xcf6b36, 0, 12.737, 0.124, 21.371, 1.64, 0.278)
  f.box(0x803721, 0, 13.571, 0.404, 21.373, 0.224, 0.829)
  f.box(0xbd5b2b, 0, 9.156, 0.514, 5.736, 9.939, 1.076)
  for (const x of [-1.625, 0, 1.625]) glass(f, x, 8.638, 1.192, 3.163, 1.08, 9, 2, bronze)
  f.box(0x763e2f, 0, 13.962, 0.561, 6.274, 0.323, 1.325)
  entrance(f, 3.294, 3.312, 0.283)
  f.box(bronze, 0, 3.682, 1.071, 6.26, 0.449, 2.471)
  plate(f, 0, 3.665, 2.324, 5.784, 0.424, 'ՀԱՅԱՍՏԱՆԻ ՖՈՒՏԲՈԼԻ ՖԵԴԵՐԱՑԻԱ', '#624029')
  t.rosette(f, 0, 6.326, 1.091, 1.174)
  t.tricolor(f, 3.84, 16.86, -0.821, 2.326)
}
const custom = { ani, europe, messier, gov: ministry, university, school, 71: school, fa: federation }
export const eastDraw = (q, t) => (f, outline) => {
  if (q.key === 'stadium') return stadium(f, t)
  const trim =
    {
      university: rose,
      ani: peach,
      messier: slate,
      gov: umber,
      europe: 0xe9aaa2,
      school: 0xdac6a4,
      71: 0xc18369,
    }[q.key] ?? 0xd6a384
  outline(q.height, trim, (e, w, h) => {
    if (Math.abs(e.z) < 0.17 && Math.cos(e.dir) > 0.99) return
    // The two park-facing wings of Government House 3 meet at an
    // oblique joint. Carry the tall arcade around onto both elevations.
    if (q.key === 'gov' && e.z > 38 && w > 40) {
      const n = Math.round(w / 5.69),
        pitch = w / n
      for (let j = 0; j < n; j++) {
        const x = span(j, n, w)
        t.arch(e, x, 0.74, 23.69, pitch * 0.33, 0.095, umberPale, 0x453c39)
        for (let k = 0; k < 6; k++)
          glass(e, x, 1.23 + k * 3.736, pitch * 0.597, 2.884, 0.146, 7 + ((j + k) % 3), 3)
        for (let s of sides) {
          stoneBox(e, x + s * pitch * 0.436, 0.18, 0.358, pitch * 0.148, 25.402, 0.831, umber)
          e.box(umberDark, x + s * pitch * 0.349, 12.132, 0.46, 0.098, 23.842, 0.657)
        }
      }
      e.panel(0, 25.411, h, 0.841, w, umber)
      e.box(umberPale, 0, h - 0.18, 0.561, w, 0.377, 1.38)
      return
    }
    windows(e, w, h, Math.round(h / 3.878), trim)
  })
  custom[q.key](f, t, q)
}
