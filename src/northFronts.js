// The promenade keeps its own masonry batch and shop lettering. Dimensions
// in local metres. Only the observed sides use these elevation drawings.
import { granite } from './avenueStone.js'
import { band, ledge, row, opening, sides, iron, linen } from './amiryanStone.js'
const cream = 0xe2bf94,
  pumice = 0xc6ae93,
  rose = 0xc38f7d,
  blush = 0xd8ad9c,
  oak = 0x664438
const ash = 0x797471
function pier(f, x, y, z, h, w, col) {
  let a = -Math.PI / 2
  for (let j = 0; j < 8; j++) {
    const b = a + Math.PI / 8
    const at = (u, dy) => [x + Math.sin(u) * w * 0.5, y + dy, z + Math.cos(u) * w * 0.5]
    f.quad([at(a, 0), at(b, 0), at(b, h), at(a, h)], 27.36, col)
    a = b
  }
  for (const end of [0, h]) ledge(f, x, y + end, z + w * 0.56, w * 1.125, 0.164, w * 0.931, col, 27.22)
}
function pane(f, x, y, w, h, seed, z = 0.093, paint = 0xa8b1bc) {
  f.panel(x, y - 0.074, y + h + 0.074, z, w + 0.152, iron, 21)
  f.panel(x, y, y + h, z + 0.022, w, paint, 6 + (Math.abs(seed) % 6), 0.83)
  const n = Math.max(2, Math.round(w / 1.242))
  row(n - 1, (w * (n - 1)) / n, (u) => band(f, x + u, y + h * 0.5, z + 0.059, 0.069, h, iron))
  band(f, x, y + h * 0.749, z + 0.065, w, 0.073, iron)
}
function balcony(f, x, y, w, h, seed, deep = 0.076) {
  f.panel(x, y, y + h, 0.064, w, 0x553d37, 21, 0.47)
  pane(f, x, y + 0.124, w - 0.423, h - 0.284, seed, 0.083, 0x7d8282)
  ledge(f, x, y + 0.131, deep + 0.59, w, 0.234, deep + 0.464, 0xbf997e, 27.38)
  band(f, x, y + 1.087, deep + 0.556, w, 0.088, iron)
  row(Math.round(w / 0.253), w, (u) => band(f, x + u, y + 0.664, deep + 0.543, 0.033, 0.796, iron))
}
function finish(f, w, h, tint) {
  for (const [d, y, c] of [
    [0.273, h - 0.578, oak],
    [0.589, h - 0.296, tint],
    [0.78, h - 0.093, tint],
  ])
    ledge(f, 0, y, d, w, 0.192, d - 0.04, c, 27.24)
}

function nord(f, h, w) {
  // Long polished horizontal ribbons terminate at the solid square bays.
  const rh = (h - 6.18) / 7
  const cut = w * 0.104,
    left = -w * 0.5,
    right = w * 0.5
  const a = cut - left,
    b = right - cut
  f.panel(0, 6.18, h, 0.052, w, granite, 27.33)
  for (let j = 0; j < 7; j++) {
    const y = 6.18 + rh * j
    f.panel(left + a / 2, y, y + rh, 0.094, a, 0x37302f, 21)
    row(15, a - 0.236, (x, i) => {
      const u = x + left + a * 0.5
      f.panel(
        u,
        y + 0.115,
        y + rh - 0.1,
        0.141,
        (a - 0.236) / 15 - 0.052,
        0x465057,
        29.18,
        0.79 + 0.11 * Math.cos(i + j),
      )
      band(f, u, y + rh * 0.427, 0.192, a / 15, 0.068, 0x282521)
    })
    ledge(f, left + a * 0.5, y + 0.183, 0.319, a, 0.476, 0.229, granite, 27.42)
    const side = cut + b * 0.5
    for (const d of sides) {
      const x = side + d * b * 0.397
      pane(f, x, y + 0.594, 2.374, rh - 1.014, j + 2, 0.144)
    }
    if (j === 0 || j === 6) {
      row(4, b * 0.571, (x, i) => pane(f, x + side, y + 0.632, 2.551, rh - 1.213, i + j, 0.171))
    }
  }
  for (const d of sides) {
    const x = cut + b * (0.5 + d * 0.143)
    const span = b * 0.244
    for (let k = 0; k < 2; k++) {
      const y = 6.18 + (1 + 2.5 * k) * rh + 0.29
      const height = rh * 2.5 - 0.746
      f.panel(x, y, y + height, 0.159, span, 0x392424, 21)
      for (let i = 0; i < 2; i++)
        pane(f, x, y + height * 0.5 * i + 0.477, span - 0.697, height * 0.5 - 0.846, k + i, 0.194, 0x646463)
      for (const s of sides)
        ledge(f, x + s * span * 0.5, y + height / 2, 0.914, 0.404, height, 0.843, granite, 27.32)
      ledge(f, x, y + 0.136, 0.949, span, 0.395, 0.829, granite, 27.32)
      ledge(f, x, y + height, 0.953, span, 0.349, 0.847, granite, 27.23)
      band(f, x, y + 1.133, 0.844, span, 0.088, iron)
    }
  }
  ledge(f, cut + b * 0.5, h + 0.286, 0.482, b, 0.686, 0.59, granite, 27.3)
  finish(f, w, h, granite)
}
function arches(f, h, w) {
  const n = 12
  const step = w / n
  const start = 8.023
  f.panel(0, start, h, 0.043, w, cream, 27.43)
  row(n, w, (x, i) => {
    const windows = i % 3 === 1 || i === 0 || i === 11
    if (windows) {
      for (const d of sides) {
        const u = x + d * step * 0.222
        for (let j = 0; j < 4; j++) pane(f, u, 8.71 + j * 3.708, 1.444, 2.243, i + j)
      }
    } else {
      const v = step * 0.783
      f.panel(x, 8.437, 10.194, 0.119, v, 0x544435, 21)
      for (let j = 0; j < 3; j++) balcony(f, x, 11 + j * 3.693, v, 3.667, i + j, 0.044)
      ledge(f, x, 10.717, 0.314, v + 0.076, 0.65, 0.293, cream, 27.46)
    }
    f.panel(x, h - 3.84, h - 0.478, 0.123, step + 0.024, 0x584536, 21)
    row(2, step, (u) => pane(f, x + u, h - 3.479, step * 0.429, 2.784, i, 0.14))
    for (const u of [-0.431, 0.069]) pier(f, x + step * u, h - 3.843, 0.326, 3.453, 0.4, linen)
  })
  ledge(f, 0, h - 3.921, 0.831, w, 0.255, 0.762, cream, 27.4)
  finish(f, w, h, cream)
}

// Narrow return beside the older round corner facing the lake.
function lake(f, h, w, base) {
  const floor = (h - base - 0.6) / 6
  f.panel(0, base, h, 0.04, w, 0xc1895d, 27.32)
  for (let j = 0; j < 6; j++) {
    const y = base + j * floor
    for (const side of sides) {
      const u = side * w * 0.219
      pane(f, u, y + 0.46, w * 0.352, floor - 0.81, j, 0.121, 0x7d8287)
      band(f, u, y + 0.068, 0.191, 0.372 * w, 0.52, 0x574536)
    }
    ledge(f, 0, y + 0.24, 0.329, w, 0.21, 0.296, 0xcf9b5d, 27.47)
  }
  for (const side of sides)
    ledge(f, side * w * 0.45, base + (h - base) * 0.5, 0.465, 0.421, h - base, 0.45, cream, 27.34)
  ledge(f, 0, 3.21, 1.07, w * 0.947, 0.196, 1.387, 0xa52d29)
  band(f, 0, 3.012, 1.085, w * 0.945, 0.249, 0x872324)
  ledge(f, 0, base + 0.26, 0.46, w, 0.61, 0.395, 0x704937)
  finish(f, w, h, cream)
}

// Five vertical strips above the dark plinth. The middle three share
// a shallow projecting frame, with round-headed openings at the top.
function bowl(f, h, w, base) {
  const step = (h - base - 0.776) / 9
  f.panel(0, base, h, 0.058, w, 0xd3b596, 27.37)
  row(7, w, (x, i) => {
    const s = w / 7
    if (i === 1 || i === 5) {
      for (let j = 0; j < 9; j++) {
        const y = base + step * j
        if (j === 6) {
          opening(f, x, y + 0.13, y + 2.27, s * 0.413, 1.14, 0.373, 0.226, cream, 0.242)
          band(f, x, y + 0.855, 0.5, s * 0.872, 0.136, iron)
        } else balcony(f, x, y + 0.16, s * 0.884, step - 0.16, i + j)
      }
    } else if (i === 0 || i === 6) {
      for (let j = 0; j < 9; j++) pane(f, x, base + 0.679 + j * step, 2.02, step - 1.252, i + j)
    } else {
      for (let j = 0; j < 7; j++) {
        const y = base + step * j
        if (j === 6) opening(f, x, y + 0.507, y + 1.978, s * 0.392, 1.083, 0.46, 0.187, cream, 0.32)
        else pane(f, x, y + 0.596, s * 0.766, step - 1.08, i + j, 0.107, 0xb8c3d2)
      }
      for (let j = 7; j < 9; j++) balcony(f, x, base + j * step, s * 0.915, step - 0.14, i + j)
    }
  })
  for (const sign of sides)
    ledge(f, sign * w * 0.361, (base + h) * 0.5, 0.78, 0.68, h - base, 0.759, linen, 27.29)
  for (const y of [base, base + 7 * step, base + 8 * step])
    ledge(f, 0, y, 0.814, 0.731 * w, 0.485, 0.805, cream, 27.49)
  finish(f, w, h, cream)
}

function curve(f, h, w, base) {
  f.panel(0, base, h, 0.042, w, 0x342f30, 21)
  const step = (h - base) / 10
  for (let i = 0; i < 10; i++) {
    f.panel(
      0,
      base + step * i + 0.278,
      base + step * (i + 1) - 0.219,
      0.098,
      w - 0.122,
      0x777a7a,
      6 + (i % 6),
      0.55,
    )
    ledge(f, 0, base + step * i + 0.11, 0.625, w + 0.177, 0.442, 0.564, linen, 27.24)
    band(f, 0, base + step * i + 0.685, 0.576, w, 0.753, 0x937967)
    band(f, 0, base + step * i + 1.198, 0.621, w, 0.066, iron)
  }
  finish(f, w, h, linen)
}

// Europe Square. The deeper pair of columns rest on a high dark base.
function europe(f, h, w, base) {
  const full = w > 16
  const start = base + 3.636,
    end = h - 6.91
  const n = full ? 4 : 2
  const step = (end - start) / 6
  f.panel(0, base, h, 0.046, w, pumice, 27.37)
  row(n, w, (x, i) => {
    const s = w / n
    pane(f, x, base + 0.41, s * 0.719, 2.736, i)
    for (let j = 0; j < 6; j++) {
      const y = start + j * step
      if (i === 0 || i === 3) pane(f, x, y + 0.49, 2.659, step - 0.91, j + i)
      else balcony(f, x, y, s * 0.904, step - 0.025, i + j, 0.334)
    }
    for (let j = 0; j < 2; j++) balcony(f, x, end + 3.04 * j, s * 0.866, 2.953, i + j)
  })
  ledge(f, 0, base + 0.05, 0.403, w, 0.349, 0.742, 0x6e655b, 27.22)
  for (const s of sides) {
    const x = s * w * 0.374
    for (const p of sides) pier(f, x + p * 0.591, start, 0.704, end - start, 0.784, linen)
    ledge(f, x, start - 0.311, 1.272, 2.176, 0.591, 1.183, cream, 27.24)
  }
  ledge(f, 0, end, 1.337, w, 0.425, 1.31, linen, 27.31)
  finish(f, w, h, linen)
}

function gallery(f, h, w, base) {
  const tall = w > 30
  const n = Math.max(1, Math.round(w / (tall ? 5.39 : 4.614)))
  const openingHeight = (h - base - 0.638) / 9
  f.panel(0, base, h, 0.059, w, pumice, 27.41)
  row(n, w, (x, i) => {
    const span = w / n
    for (let j = 0; j < 9; j++) {
      const y = base + openingHeight * j
      if ((i * 2 + j) % 9 === 3 && j < 2) pane(f, x, y + 0.393, 2.178, openingHeight - 0.747, j + i)
      else {
        f.panel(x, y + 0.161, y + openingHeight - 0.172, 0.114, span * 0.841, 0x493d36, 21)
        f.panel(
          x,
          y + 0.32,
          y + openingHeight - 0.291,
          0.153,
          span * 0.757,
          0x8b8081,
          6 + ((i + j) % 6),
          0.639,
        )
        band(f, x, y + 1.052, 0.416, span * 0.875, 0.1, iron)
        band(f, x, y + 0.211, 0.417, span * 0.907, 0.198, pumice)
      }
    }
    if (i) ledge(f, x - span * 0.5, (h + base) / 2, 0.618, 0.449, h - base, 0.584, cream, 27.35)
    if (tall) pier(f, x - span * 0.472, 0.18, 0.277, base - 0.18, 0.619, pumice)
  })
  ledge(f, 0, base, 0.693, w, 0.377, 0.683, pumice, 27.26)
  ledge(f, 0, h - 6.93, 0.794, w, 0.282, 0.776, cream, 27.35)
  finish(f, w, h, linen)
}

function doubleWindows(f, h, w, base) {
  const n = 14,
    s = w / n
  const step = (h - base - 4.334) / 5
  f.panel(0, base, h, 0.038, w, 0xb9a08f, 27.4)
  row(n, w, (x, i) => {
    for (let j = 0; j < 5; j++) {
      const y = base + j * step
      if ([2, 3, 7, 8, 12, 13].includes(i)) balcony(f, x, y, s * 0.946, step - 0.063, j + i)
      else {
        pane(f, x, y + 0.692, s * 0.639, step - 1.188, j + i)
        ledge(f, x, y + 0.512, 0.237, s * 0.688, 0.197, 0.187, pumice, 27.28)
      }
    }
    f.panel(x, h - 4.292, h - 0.465, 0.123, s + 0.021, oak, 21, 0.53)
    pane(f, x, h - 4.013, s * 0.793, 3.07, i, 0.143, 0x8b8282)
    pier(f, x - s * 0.436, h - 4.182, 0.305, 3.587, 0.391, cream)
  })
  ledge(f, 0, base, 0.637, w, 0.433, 0.68, pumice, 27.28)
  ledge(f, 0, h - 4.407, 0.787, w, 0.246, 0.773, pumice, 27.34)
  finish(f, w, h, linen)
}

function squareBays(f, h, w, base) {
  const n = 9,
    step = w / n,
    rise = (h - base - 0.813) / 8
  f.panel(0, base, h, 0.046, w, 0xd7a391, 27.36)
  row(n, w, (x, i) => {
    const large = i > 0 && i < n - 1
    if (large) {
      const len = 4 * rise
      const y = base + rise * 2
      ledge(f, x, y + len * 0.5, 0.734, step * 0.775, len, 0.708, 0x815545, 27.39)
      for (const sign of sides)
        ledge(f, x + sign * step * 0.398, y + len * 0.5, 0.897, 0.21, len, 0.851, blush, 27.48)
      ledge(f, x, y + len, 1.153, step * 0.886, 0.288, 1.104, blush, 27.28)
      ledge(f, x, y, 0.941, step * 0.827, 0.354, 0.899, rose, 27.21)
    }
    for (let j = 0; j < 8; j++) {
      const y = base + j * rise
      if (large && j >= 2 && j <= 5) {
        pane(f, x, y + 0.495, step * 0.694, rise - 0.788, i + j, 0.784, 0x79869b)
        band(f, x, y + rise * 0.129, 0.957, step * 0.744, 0.144, 0x613e37)
        band(f, x, y + rise * 0.337, 0.958, step * 0.744, 0.08, iron)
      } else {
        for (const s of sides)
          pane(f, x + s * step * 0.174, y + 0.753, step * 0.247, rise - 1.31, i + j + s, 0.087)
      }
    }
  })
  for (const y of [base, h - rise * 1.922, h - rise * 0.978])
    ledge(f, 0, y, 0.442, w, 0.31, 0.451, blush, 27.43)
  finish(f, w, h, cream)
}

function twelve(f, h, w, base) {
  const n = Math.max(3, Math.round(w / 4.571))
  const step = w / n
  const start = base + 3.523,
    roof = h - 4.132
  const rise = (roof - start) / 5
  f.panel(0, base, h, 0.058, w, 0xc39881, 27.37)
  row(n, w, (x, i) => {
    pane(f, x, base + 0.59, step * 0.63, 2.328, i)
    if (i > 0)
      ledge(f, x - step * 0.5, start + (roof - start) * 0.5, 0.357, 0.551, roof - start, 0.32, blush, 27.33)
    for (let j = 0; j < 4; j++) pane(f, x, start + rise * j + 0.363, step * 0.724, rise - 0.825, i + j, 0.109)
    const y = start + 4 * rise
    opening(f, x, y + 0.25, y + 1.819, step * 0.366, 1.202, 0.496, 0.191, blush, 0.328)
    pane(f, x, y + 0.317, step * 0.691, 1.431, i, 0.192, 0x8a91a1)
    balcony(f, x, roof, step * 0.864, 3.504, i)
  })
  ledge(f, 0, base, 0.61, w, 0.278, 0.59, rose, 27.37)
  ledge(f, 0, roof, 0.826, w, 0.403, 0.813, cream, 27.23)
  finish(f, w, h, blush)
}

function portico(f, h, w, base) {
  const n = 9,
    s = w / n
  const rise = (h - base - 4.194) / 7
  f.panel(0, base, h, 0.052, w, 0xb99c88, 27.41)
  row(n, w, (x, i) => {
    const center = i >= 3 && i <= 5
    if (center) {
      pier(f, x, 0.179, 0.738, base - 0.211, 0.665, 0xd69c42)
      band(f, x, base * 0.682, 1.087, 0.186, base * 0.324, 0xffdc8e)
    } else {
      ledge(f, x, 5.367, 0.417, s, 0.412, 0.85, 0x403234)
      ledge(f, x - s * 0.489, base * 0.5, 0.371, 0.729, base, 0.689, pumice, 27.21)
    }
    for (let j = 0; j < 7; j++) {
      const y = base + j * rise
      pane(f, x, y + 0.437, s * 0.818, rise - 0.817, i + j, 0.13, 0x999b98)
      ledge(f, x, y + 0.312, 0.397, s * 0.904, 0.141, 0.382, cream, 27.24)
    }
    balcony(f, x, h - 4.184, s * 0.894, 3.597, i)
  })
  ledge(f, 0, base, 0.744, w, 0.487, 0.863, pumice, 27.34)
  ledge(f, 0, 4.497, 1.926, s * 3 + 0.72, 0.983, 2.126, 0x26292b)
  ledge(f, 0, 5.041, 1.973, s * 3 + 0.85, 0.096, 2.123, 0xb18d57)
  finish(f, w, h, pumice)
}

function west(f, h, w, base) {
  const n = w > 35 ? 13 : 4,
    s = w / n
  const rise = (h - base - 4.121) / 5
  f.panel(0, base, h, 0.052, w, blush, 27.39)
  row(n, w, (x, i) => {
    const outer = i === 0 || i === n - 1
    if (!outer)
      ledge(f, x - s * 0.5, (base + h - 4.123) * 0.5, 0.593, 0.448, h - base - 4.123, 0.582, blush, 27.23)
    for (let j = 0; j < 4; j++) {
      const y = base + j * rise
      if (outer) pane(f, x, y + 0.343, s * 0.636, rise - 0.697, i + j)
      else balcony(f, x, y + 0.116, s * 0.726, rise - 0.153, i + j)
    }
    const y = base + 4 * rise
    opening(f, x, y + 0.018, y + 1.876, s * 0.36, 1.259, 0.499, 0.255, cream, 0.389)
    band(f, x, y + 1.023, 0.556, s * 0.745, 0.12, iron)
    pane(f, x, h - 3.842, s * 0.538, 2.395, i)
    if (!outer && w > 35) {
      ledge(f, x, 3.844, 1.437, s * 0.763, 0.132, 2.03, 0x13274e)
      band(f, x, 3.667, 1.451, s * 0.769, 0.297, 0x162749)
      band(f, x, 3.508, 1.46, s * 0.777, 0.036, 0xdab37c)
    }
  })
  for (const y of [base, h - 4.121]) ledge(f, 0, y, 0.728, w, 0.399, 0.699, blush, 27.36)
  finish(f, w, h, cream)
}

function hotel(f, h, w, base) {
  const n = 10,
    s = w / n
  const step = (h - base - 0.847) / 8
  f.panel(0, base, h, 0.043, w, 0xe1c5ac, 27.44)
  row(n, w, (x, i) => {
    for (let j = 0; j < 8; j++) {
      const y = base + j * step
      if (i > 0 && i < 6) {
        if (j === 7) opening(f, x, y + 0.248, y + 1.793, s * 0.395, 1.093, 0.571, 0.224, cream, 0.383)
        else balcony(f, x, y, s * 0.924, step - 0.033, i + j, 0.126)
      } else pane(f, x, y + 0.481, s * 0.668, step - 0.996, j + i)
    }
    if (i > 0 && i <= 6) ledge(f, x - s * 0.5, (base + h) / 2, 0.863, 0.427, h - base, 0.82, linen, 27.32)
    if (i > 0 && i < 6) ledge(f, x - s * 0.5, base * 0.5, 0.632, 0.664, base, 0.931, pumice, 27.29)
  })
  ledge(f, 0, base, 0.753, w, 0.476, 0.788, cream, 27.31)
  ledge(f, 0, h - step - 0.721, 0.863, w, 0.216, 0.815, linen, 27.36)
  finish(f, w, h, linen)
}

const profiles = new Map()
function register(id, edges, draw, base, count, shop = 'corner') {
  profiles.set(id, { edges: new Set(edges), draw, base, count, shop })
}
register(614287924, [5], lake, 4.992, 2)
register(168367697, [7], arches, 8.023, 12, 'arches')
register(49771700, [7], nord, 6.18, 15, 'nord')
register(625886134, [1], bowl, 7.295, 6, 'nord')
register(133144305, [33], europe, 8.021, 4, 'nord')
register(167997236, [1], doubleWindows, 7.935, 14, 'nord')
register(133144312, [4], squareBays, 8.384, 12, 'nord')
register(167997256, [3, 4, 5], twelve, 7.289)
register(475896783, [8], portico, 8.856, 9, 'nord')
register(167997257, [10, 11], west, 8.116, undefined, 'arches')
register(475896784, [4], hotel, 7.755, 10)
const curved = { draw: curve, base: 7.295, shop: 'nord' }
const peristyle = { draw: gallery, base: 8.021, shop: 'nord' }
const arc = new Set([36, 37, 38, 39, 40, 42, 44, 45, 46, 47, 54])
export function avenueFace(id, edge) {
  const profile = profiles.get(id)
  if (profile?.edges.has(edge)) return profile
  if (id === 625886134 && (edge >= 40 || edge === 0)) return curved
  if (id === 133144305 && arc.has(edge)) return peristyle
  return null
}
