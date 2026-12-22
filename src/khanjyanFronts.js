// Along the west side of the ring park. Heights are relative to the
// highest corner. The lower stone plinth follows each street edge.
import { band, ledge, row, sides, iron, linen, casement, opening } from './amiryanStone.js'
import { ac, dish, cornice } from './amiryanWest.js'
const weathered = 0x976754,
  cream = 0xd7bc9b,
  basalt = 0x63524d,
  red = 0xad725c
const frames = [0xd5d0c2, 0x8e6a46, 0x959492, 0xe2d8c7, 0x725043]
function rock(f, w, h, grade, tint, base = 0.582) {
  const lo = Math.min(grade(-w / 2), grade(0), grade(w / 2)) - 0.23
  f.panel(0, lo, h, 0.046, w + 0.007, tint, 27.36)
  f.panel(0, lo, base, 0.082, w, basalt, 27.17)
  ledge(f, 0, base, 0.172, w + 0.012, 0.1, 0.148, 0x897268, 27.34)
}
function oakDoor(f, x, w, y, top, tint = 0x644337) {
  f.panel(x, y, top, 0.112, w + 0.187, iron, 21)
  row(2, w, (u, i) => {
    const center = x + u
    f.panel(center, y + 0.092, top - 0.083, 0.141, w * 0.489, tint, 21)
    f.panel(center, y + 0.641, top - 0.195, 0.168, w * 0.367, 0x787778, 6 + i, 0.66)
    band(f, center, y + 0.358, 0.173, w * 0.374, 0.347, 0x4c352a)
    band(f, x + (i - 0.5) * 0.176, y + 1.196, 0.219, 0.048, 0.56, 0xceaa6c)
  })
  ledge(f, x, y + 0.065, 0.412, w + 0.253, 0.13, 0.424, basalt, 27.43)
}
function rectorate(b, k, f, w, h, grade) {
  const front = k === 4
  rock(f, w, h, grade, 0xa88660, 1.051)
  for (let j = 0; j < 9; j++) {
    const y = 3.91 + ((h - 4.267) / 9) * j
    const step = (h - 4.267) / 9
    const inset = k === 4 ? 6.492 : 0
    const n = k === 4 ? 8 : Math.round(w / 3.235)
    const span = (w - inset) / n
    f.panel(inset / 2, y + 0.361, y + step - 0.676, 0.111, w - inset, 0x543f36, 21)
    row(n, w - inset, (x, i) => {
      const u = x + inset / 2
      const paint = (i + j * 5) % 4 === 0 ? 0x968c79 : 0xb6996d
      f.panel(
        u,
        y + 0.453,
        y + step - 0.753,
        0.135,
        span - 0.223,
        0x9db0bc,
        29.23,
        0.776 + 0.084 * Math.sin(i * 3 + j),
      )
      for (const p of [-0.494, -0.127, 0.253])
        band(f, u + p * span, y + step * 0.446, 0.167, 0.084, step - 0.97, paint)
      band(f, u, y + step * 0.651, 0.188, span, 0.063, paint)
      if ((i * 11 + j * 3 + k) % 8 === 1) ac(f, u + 0.68, y + 0.214, 0.672)
    })
    ledge(f, inset / 2, y + 0.089, 0.567, w - inset, 0.277, 0.529, 0x998469, 27.32)
    if (inset)
      row(3, inset, (x, i) => casement(f, x + (inset - w) / 2, y + 0.59, 1.263, 1.879, 0.106, i + j, linen))
  }
  f.panel(0, 0.143, 3.808, 0.128, w, 0x3e3530, 21)
  const n = front ? 7 : 6
  row(n, w, (x, i) => {
    if (front && i === 3) oakDoor(f, x, 3.237, grade(x), 3.17, 0xad904d)
    else {
      f.panel(x, 0.187, 3.41, 0.151, w / n - 0.344, 0x8b8176, 6 + (i % 6), 0.642)
      row(3, w / n, (v) => band(f, x + v, 1.792, 0.177, 0.072, 3.222, 0x88704d))
    }
    ledge(f, x - (0.46 * w) / n, 1.883, 0.511, 0.442, 3.801, 0.519, 0xd4bb73, 27.38)
  })
  if (front) {
    ledge(f, 0, 3.426, 2.017, 16.062, 0.565, 2.11, 0xd9b465, 27.43)
    ledge(f, 0, 3.742, 2.113, 16.334, 0.11, 2.158, 0xf2da80)
    for (const s of sides) ledge(f, 5.998 * s, 1.614, 1.828, 0.53, 3.228, 0.587, 0xdcc180)
  }
  ledge(f, 0, h - 0.17, 0.636, w, 0.338, 0.601, 0x866b51, 27.38)
}

// Bent railings, mid-century box frames and later glazed balcony infill.
function ironwork(f, x, y, z, w, tint = iron) {
  const step = Math.round(w / 0.147)
  for (const d of [0.117, 0.79, 0.933]) band(f, x, y + d, z, w, 0.063, tint)
  row(step, w - 0.046, (u) => band(f, u, y + 0.499, z - 0.016, 0.032, 0.892, tint), x)
  for (const s of sides) ledge(f, x + s * w * 0.484, y + 0.493, z + 0.043, 0.061, 0.947, 0.65, tint)
}
function bay(f, x, y, w, h, i, kind, paint) {
  const deep = kind === 3
  f.panel(x, y + 0.149, y + h - 0.15, 0.117, w - 0.175, iron, 21, 0.46)
  if (deep) {
    casement(f, x - 0.171, y + 0.219, w * 0.61, h - 0.687, 0.159, i, frames[i % 5])
    ledge(f, x, y + 0.109, 0.808, w, 0.264, 0.753, paint, 27.26)
    ironwork(f, x, y + 0.218, 0.785, w - 0.114, 0x543a34)
  } else {
    const frame = kind === 1 ? 0x8c6142 : kind === 2 ? 0xc9c6b9 : 0x926f63
    ledge(f, x, y + h * 0.497, 0.718, w - 0.071, h * 0.977, 0.626, frame, 27.3)
    row(
      4,
      w - 0.22,
      (u, j) => {
        f.panel(
          u,
          y + 0.911,
          y + h - 0.198,
          0.743,
          (w - 0.22) * 0.25 - 0.064,
          0xa6abb6,
          6 + ((i + j) % 6),
          (i + j) % 3 ? 0.842 : 0.561,
        )
        band(f, u, y + 0.947, 0.77, w * 0.242, 0.084, frame)
        band(f, u, y + h - 0.647, 0.771, w * 0.251, 0.052, frame)
      },
      x,
    )
    ledge(f, x, y + 0.064, 0.849, w + 0.107, 0.213, 0.807, paint, 27.27)
  }
}
function roseSeven(b, k, f, w, h, grade, busy) {
  rock(f, w, h, grade, 0x995d4b)
  const n = 14,
    span = w / n,
    base = 3.499
  const rise = (h - base - 0.582) / 3
  row(n, w, (x, i) => {
    const core = i >= 4 && i <= 9
    for (let j = 0; j < 3; j++) {
      const y = base + j * rise
      const d = j + i * 3
      if ((i === 5 || i === 8) && j !== 2) bay(f, x, y, 2.993, rise, d, (i + j) % 3 ? 3 : 2, weathered)
      else {
        const width = core ? 1.981 : i === 3 || i === 10 ? 1.39 : 1.731
        casement(f, x, y + 0.75, width, rise - 1.39, 0.119, d, frames[d % 5], 0xa7a9aa)
        if ((i * 7 + j * 3) % 13 === 5) ac(f, x + 1.244, y + 0.72)
      }
    }
    if (busy(x, span * 0.436)) return
    if (core) {
      if (i === 6 || i === 7) oakDoor(f, x, 2.057, grade(x) + 0.253, 3.046, 0x332923)
      else f.panel(x, 0.197, 3.124, 0.125, span - 0.334, 0x857e70, 14 + (i % 6), 0.62)
      ledge(f, x, 3.05, 1.481, span, 0.36, 1.533, 0x242328)
    } else {
      casement(f, x, 0.552, 1.761, 2.222, 0.091, 2 * i, 0xb0aca4)
      row(11, 1.813, (u) => band(f, u, 1.653, 0.226, 0.028, 2.411, 0x705850), x)
      if (i === 2 || i === 3) ledge(f, x, 2.849, 1.142, span, 0.165, 1.18, 0xd46631)
    }
  })
  for (const s of sides) {
    const x = s * span * 3
    ledge(f, x, h * 0.494, 0.497, 0.546, h - 0.159, 0.46, 0x825042, 27.21)
    ledge(f, x + s * w * 0.141, h - 0.163, 0.604, w * 0.281, 0.382, 0.557, weathered, 27.28)
    band(f, x + s * w * 0.129, h + 0.143, 0.141, w * 0.262, 0.557, red)
  }
  ledge(f, 0, h - 0.135, 0.574, w * 0.435, 0.297, 0.572, basalt)
}
function classroom(b, k, f, w, h, grade) {
  const school = b.id === 31822891,
    faculty = b.id === 133270759
  const n = school ? 19 : faculty ? 19 : 9
  const rowCount = school ? 3 : 4
  const stone = school ? 0xaa795b : faculty ? 0x9b634e : 0xb47b6a
  const start = school ? 0.614 : 1.023
  const rise = (h - start - 0.721) / rowCount
  const entry = faculty ? 6 : school ? 10 : 4
  const center = ((entry + 0.5) / n - 0.5) * w
  rock(f, w, h, grade, stone, start)
  row(n, w, (x, i) => {
    for (let j = 0; j < rowCount; j++) {
      const y = start + rise * j,
        slot = entry === i && !j
      if (school && slot) {
        oakDoor(f, x, 2.785, 1.943, 4.408, 0x5e4536)
        ledge(f, x, 4.693, 2.334, 4.223, 0.251, 2.368, 0x8a887d)
        for (const side of sides) ledge(f, x + side * 1.703, 3.149, 0.489, 0.382, 2.875, 0.44, cream, 27.43)
      } else if (school && j === 1 && i === entry) {
        casement(f, x, 4.933, 1.658, 1.257, 0.102, i, linen)
      } else if (slot) {
        oakDoor(f, x, 2.555, grade(x) + 0.23, start + rise - 0.577, 0x5c3c30)
        ledge(f, x, start + rise - 0.392, 1.305, 3.872, 0.213, 1.318, 0x584437)
        for (let n = 0; n < 2; n++)
          ledge(
            f,
            x,
            grade(x) + 0.075 + n * 0.103,
            0.716 - 0.243 * n,
            3.525,
            0.147,
            0.719 - 0.243 * n,
            basalt,
          )
      } else {
        const width = faculty ? 1.991 : school ? 1.782 : 1.49
        casement(
          f,
          x,
          y + 0.34,
          width,
          rise - 0.924,
          0.101,
          i + j,
          i % 5 === 1 ? frames[1] : frames[0],
          0x9ca2ae,
        )
        band(f, x - width * 0.184, y + rise * 0.442, 0.158, 0.053, rise - 0.905, frames[0])
        band(f, x, y + rise - 0.992, 0.165, width, 0.067, frames[0])
        if (faculty || (school && i % 6 === 0))
          ledge(f, x, y + 0.258, 0.292, width + 0.213, 0.177, 0.293, cream, 27.38)
        if (!school && (i + j * 3) % 9 === 3) ac(f, x + 1.177, y + 0.359, 0.585)
      }
    }
    if (school && (i === 2 || i === 5 || i === 11 || i === 14)) {
      ledge(f, x - (w / n) * 0.5, h * 0.5, 0.543, 0.532, h - 0.478, 0.51, weathered, 27.29)
    }
  })
  if (faculty)
    for (const sign of sides) {
      ledge(f, center + sign * 2.366, 2.032, 0.363, 0.518, 4.064, 0.358, weathered, 27.36)
      ledge(f, center + sign * 2.36, 4.054, 0.487, 0.765, 0.293, 0.432, cream)
    }
  if (!school) ledge(f, 0, h - rise - 0.605, 0.375, w, 0.154, 0.384, 0x815143, 27.23)
  cornice(f, w, h, stone)
}
function roseBlock(b, k, f, w, h, grade, busy) {
  const third = b.id === 217810455,
    second = b.id === 223131990
  const paint = third ? 0xde9085 : second ? 0xcd7072 : 0xdc8683
  rock(f, w, h, grade, paint, third ? 3.181 : 1.482)
  const n = third ? 12 : second ? 3 : 5
  const floor = third ? 3.343 : 3.578
  const rh = (h - floor - 0.32) / (third ? 2 : 3)
  row(n, w, (x, i) => {
    const shelf = third ? [1, 4, 9].includes(i) : second ? i === 1 : i === 2
    if (!busy(x, (w / n) * 0.39)) {
      if (third) {
        f.panel(x, grade(x) + 0.19, floor - 0.36, 0.136, w / n - 0.47, 0x987f65, i % 3 ? 17 : 16, 0.729)
        ledge(f, x, 1.622, 0.458, w / n, 0.222, 0.351, 0x997563)
        ledge(f, x - (w / n) * 0.445, 1.674, 0.472, 0.512, 3.35, 0.45, cream, 27.38)
      } else {
        f.panel(x, 0.677, 1.378, 0.125, 1.245, iron, 21)
        row(8, 1.25, (u) => band(f, u, 1.025, 0.143, 0.041, 0.655, 0x948580), x)
        if (i === 0) oakDoor(f, x, 1.702, grade(x), 3.02)
      }
    }
    for (let j = 0; j < (third ? 2 : 3); j++) {
      const y = floor + j * rh
      if (shelf) {
        bay(f, x, y, ((third ? 1.03 : 0.814) * w) / n, rh, i + j, third && j === 1 && i === 9 ? 2 : 3, paint)
        if (third || second) {
          for (const p of sides) ledge(f, x + p * 1.603, y + 0.378, 0.818, 0.336, 0.693, 0.644, linen, 27.24)
        }
      } else {
        casement(f, x, y + 0.755, 1.479, rh - 1.263, 0.11, i + j, frames[(i * 7 + j) % 5])
        if ((i + 2 * j) % 7 === 1) ac(f, x + 0.975, y + 1.113)
        if (!third && j === 0) band(f, x, y + 1.799, 0.177, 1.471, 0.242, 0x66372f)
      }
    }
  })
  ledge(f, 0, floor, 0.347, w, 0.198, 0.356, third ? cream : 0xba7974, 27.35)
  if (second) {
    const x = w * 0.156
    ledge(f, x, h + 1.026, 0.477, 6.428, 2.275, 0.482, 0xc17b72, 27.4)
    row(4, 6.025, (u, i) => casement(f, u, h + 0.351, 1.166, 1.451, 0.563, i, frames[2]), x)
    ledge(f, x, h + 2.214, 0.784, 6.867, 0.227, 0.774, 0x6b4942)
  }
  if (third) {
    ledge(f, w * 0.189, 2.983, 1.118, 4.128, 0.201, 1.577, 0xb12725)
    ledge(f, -w * 0.241, 1.559, 0.539, 0.771, 3.107, 0.535, cream, 27.29)
  }
  ledge(f, 0, h - 0.142, 0.431, w, 0.308, 0.448, 0x75473f, 27.42)
}

// The 13 group steps back from the corner. The two food windows are
// separate game counters. Leave the lower frontage free around their signs.
function snackBar(b, k, f, w, h, grade) {
  const small = b.id === 1046200654
  const cap = small ? 0xffdbaa : 0xe2c178
  f.panel(0, grade(0) - 0.131, h, 0.084, w, small ? 0x563228 : 0x563a2f, 27.39)
  if (small) {
    row(3, w - 0.213, (x, i) => {
      if (i === 1) oakDoor(f, x, 1.763, grade(x), 2.591)
      else f.panel(x, grade(x) + 0.336, 2.586, 0.106, (w - 0.603) / 3, 0x968872, 12 + i)
    })
    for (const side of sides) ledge(f, side * w * 0.432, 1.501, 0.553, 0.247, 3.126, 0.539, 0xa46a35)
  }
  const high = small ? 3.808 : 4.988
  const low = small ? 2.849 : 3.861
  f.quad(
    [
      [-w * 0.55, high, 0.085],
      [w * 0.55, high, 0.085],
      [w * 0.55, low, 1.459],
      [-w * 0.55, low, 1.459],
    ],
    21,
    cap,
  )
  for (const side of sides)
    f.quad(
      [
        [side * w * 0.55, high, 0.085],
        [side * w * 0.55, low, 1.459],
        [side * w * 0.55, low, 0.085],
        [side * w * 0.55, high, 0.085],
      ],
      21,
      cap,
    )
  band(f, 0, low - 0.119, 1.466, w * 1.108, 0.256, cap)
  ledge(f, 0, low - 0.253, 1.49, w * 1.119, 0.112, 1.442, 0x734729)
  if (small) band(f, 0, 2.623, 1.517, w * 0.873, 0.137, 0xad3628)
}
function thirteen(b, k, f, w, h, grade, busy) {
  const corner = k === 5
  rock(f, w, h, grade, 0xdd9484, 3.46)
  const n = corner ? 4 : Math.max(2, Math.round(w / 3.021))
  const width = w / n
  row(n, w, (x, i) => {
    if (!busy(x, width * 0.404)) {
      if (i === 1) oakDoor(f, x, 2.168, grade(x), 3.142)
      else f.panel(x, 0.364, 3.085, 0.123, width * 0.61, 0xb0a6a3, 14 + (i % 6), 0.714)
    }
    const high = h - 3.517
    if (corner) {
      opening(f, x, 3.847, 8.44, 0.977, 1.263, 0.377, 0.188, cream, 0.294)
      for (let j = 0; j < 2; j++) casement(f, x, 4.136 + j * 2.497, 1.604, 1.643, 0.136, i + j, linen)
    } else {
      for (let j = 0; j < 2; j++) casement(f, x, 4.125 + j * 3.112, 1.459, 2.074, 0.143, i + j, linen)
    }
    if (!corner && i > 0)
      ledge(f, x - width * 0.5, (3.212 + high) / 2, 0.46, 0.664, high - 3.183, 0.428, linen, 27.32)
    casement(f, x, h - 2.858, 1.542, 1.863, 0.158, i, 0x6f6151)
    f.panel(x, high, h, 0.078, width, 0xc98955, 27.26)
  })
  for (const y of [3.412, h - 3.477, h - 0.247])
    ledge(f, 0, y, 0.493, w + 0.056, 0.201, 0.481, y < 5 ? 0x784739 : 0x9e613f, 27.34)
}
function tenLevels(b, k, f, w, h, grade, busy) {
  rock(f, w, h, grade, 0x846254, 0.915)
  const n = 9
  const span = w / n
  const base = 3.826,
    step = (h - base - 0.548) / 9
  const screen = [
    '143130212',
    '223222132',
    '112010113',
    '324231220',
    '213321023',
    '232312001',
    '102222133',
    '130110222',
    '312311121',
  ]
  row(n, w, (x, i) => {
    if (!busy(x, span * 0.397)) {
      if (i === 3) oakDoor(f, x, 2.448, grade(x), 3.113)
      else {
        f.panel(x, 0.419, 3.337, 0.142, span - 0.334, 0xb9aa9d, 12 + ((i * 7) % 9), 0.721)
        if (i < 5) ledge(f, x, 3.192, 0.849, span, 0.279, 1.119, 0xe2d1b9)
      }
    }
    for (let j = 0; j < 9; j++) {
      const y = base + j * step
      const style = +screen[j][i],
        seed = i * 4 + j
      if (style > 0) bay(f, x, y, span - 0.071, step, seed, style, 0x81675d)
      else casement(f, x, y + 0.539, span * 0.738, step - 1.076, 0.102, seed, frames[seed % 5])
      if ((i * 9 + 3 * j) % 13 === 0) ac(f, x + 0.842, y + 0.474, style ? 1.245 : 0.663)
      if (i === 6 && j === 6) dish(f, x, y + 0.844, 1.21)
    }
  })
  for (let j = 0; j < 10; j++) ledge(f, 0, base + j * step, 0.911, w, 0.188, 0.877, 0x73574c, 27.23)
  ledge(f, 0, h - 0.19, 1.314, w + 0.281, 0.398, 1.328, 0x584738, 27.18)
}
function stoneParapet(b, k, f, w, h, grade, busy) {
  const west = b.id === 678730225

  const body = west ? 0x98755e : 0xab755e
  const bays = 7
  const span = w / bays
  const base = west ? 3.699 : 3.727
  const step = (h - base - 0.619) / 4
  rock(f, w, h, grade, body, base)
  row(bays, w, (x, i) => {
    const main = i >= 2 && i <= 4
    if (!busy(x, span * 0.406)) {
      if (i === 3) {
        oakDoor(f, x, 2.043, grade(x) + 0.12, base - 0.563)
        ledge(f, x, base - 0.565, 1.216, 2.718, 0.275, 1.415, west ? 0x833732 : 0xb91e27)
      } else {
        casement(f, x, 0.576, 1.691, 2.046, 0.105, i, 0x795544)
        if (i === 0 || i === 6) band(f, x, 2.921, 0.271, 1.888, 0.391, 0x76443a)
      }
    }
    for (let j = 0; j < 4; j++) {
      const y = base + j * step
      if (main && j === 3) {
        opening(f, x, y + 0.192, y + step - 1.334, 0.916, 1.047, 0.386, 0.213, cream, 0.293)
        casement(f, x, y + 0.273, 1.569, step - 1.729, 0.139, i + j, frames[2])
      } else {
        casement(f, x, y + 0.521, 1.699, step - 0.983, 0.103, i * 3 + j, frames[(i + j) % 5])
      }
      if (main && (j === 1 || j === 3)) {
        ledge(f, x, y + 0.064, 1.053, span * 0.849, 0.279, 1.024, weathered, 27.23)
        ironwork(f, x, y + 0.189, 1.068, span * 0.797)
        for (const p of sides)
          ledge(f, x + 1.117 * p, y - 0.186, 0.745, 0.257, 0.444, 0.741, weathered, 27.18)
      }
      if (!main && (i + j * 3) % 8 === 1) ac(f, x + 1.12, y + 1.517)
    }
  })
  for (const d of sides) ledge(f, d * 1.529 * span, h * 0.5, 0.481, 0.578, h, 0.456, weathered, 27.26)
  ledge(f, 0, base + 2 * step, 0.427, w, 0.191, 0.424, 0x825442, 27.31)
  ledge(f, 0, h - 0.18, 0.483, w, 0.37, 0.419, 0x745040)
  cornice(f, span * 3.326, h + 0.342, 0xb17762)
  row(16, span * 3.15, (x, i) => band(f, x, h - 0.826, 0.214, 0.344, 0.321, i % 2 ? 0x794e3e : cream))
}

function tekeyan(b, k, f, w, h, grade) {
  const grey = 0xaaa18e
  rock(f, w, h, grade, grey, 1.023)
  const center = -w * 0.101,
    span = w * 0.738
  f.panel(center, 0.733, 8.522, 0.097, span, 0x332f33, 21)
  row(
    10,
    span,
    (x, i) => {
      const s = span * 0.1
      f.panel(x, 0.994, 4.818, 0.118, s - 0.216, 0x89939c, 29.26, 0.831)
      f.panel(x, 5.583, 8.293, 0.174, s - 0.241, 0x6f8495, 29.21, 0.874)
      for (let j = 0; j < 2; j++) band(f, x + s * 0.472, 2.926 + j * 4.075, 0.25, 0.143, 3.614, 0x635950)
      ledge(f, x, 5.032, 0.499, s, 0.819, 0.406, 0x8c5e54, 27.41)
      if (i === 4 || i === 5) oakDoor(f, x, 2.474, grade(x) + 0.214, 4.379, 0x494640)
    },
    center,
  )
  ledge(f, center, 8.928, 0.868, span + 0.314, 1.106, 0.834, grey, 27.43)
  ledge(f, center, 9.666, 0.953, span + 0.522, 0.349, 0.941, 0x807773)
  for (const x of [center - span * 0.5, center + span * 0.5])
    ledge(f, x, 4.835, 0.736, 0.659, 9.628, 0.707, 0xa49c8e, 27.26)
  const x = w * 0.382
  ledge(f, x, h * 0.5, 0.657, w * 0.217, h, 0.624, grey, 27.56)
  f.panel(x, h - 2.958, h - 1.914, 0.698, 1.182, iron, 21)
  // Pointed southern parapet above the otherwise plain wall.
  f.quad(
    [
      [x - w * 0.108, h, 0.657],
      [x + w * 0.108, h, 0.657],
      [x - w * 0.032, h + 2.461, 0.657],
      [x - w * 0.108, h, 0.657],
    ],
    27.37,
    grey,
  )
  for (const s of sides) {
    const u = center + s * 2.349
    band(f, u, 8.732, 1.273, 0.078, 8.56, 0xb6b1ae)
    for (const [j, tone] of [0xc73537, 0x234889, 0xeb9634].entries())
      band(f, u + 0.943, 12.673 - 0.303 * j, 1.264, 1.852, 0.307, tone)
  }
}

const houses = {
  98621069: [6, 0x95624e, 0x817762, 'wbbeww', 0],
  217810457: [6, 0x8c5444, 0xe5c7ac, 'wwbwew', 1],
  217810458: [12, 0x704c41, 0xd0b79a, 'wbwwewewwbww', 2],
  217810459: [12, 0x735146, 0x805044, 'wwbewewwbwew', 3],
}
function oldRow(b, k, f, w, h, grade, busy) {
  const [n, tuff, top, pattern, version] = houses[b.id]
  const course = version === 3 ? 3 : 2
  const rise = (h - 1.032) / (course + 1)
  const span = w / n
  rock(f, w, h, grade, tuff, 0.711)
  row(n, w, (x, i) => {
    for (let j = 0; j <= course; j++) {
      const attic = j === course && version !== 3
      const y = 0.753 + j * rise
      const d = i + 3 * j + version
      if (!j && busy(x, span * 0.39)) continue
      if (!j && i === Math.floor(n / 2)) {
        oakDoor(f, x, 1.838, grade(x) + 0.198, 3.008)
        ledge(f, x, 3.158, 1.032, 2.225, 0.214, 1.069, basalt)
      } else if (attic) {
        ledge(f, x, y + rise * 0.5, 0.381, span, rise, 0.329, top, 27.44)
        casement(f, x, y + 0.527, 1.96, rise - 1.103, 0.471, d, frames[i % 5])
        if (version === 1) band(f, x, y + 0.146, 0.544, span, 0.329, 0xd48b33)
      } else if (j > 0 && pattern[i] !== 'w') {
        bay(f, x, y, span * 0.841, rise, d, pattern[i] === 'b' ? 3 : (d % 2) + 1, weathered)
      } else {
        casement(f, x, y + 0.462, 1.604, rise - 1.033, 0.113, d, frames[d % 5])
        if (j > 0 && d % 5 === 1) ac(f, x + 0.89, y + 0.33)
      }
    }
  })
  if (version === 3)
    for (let j = 0; j < 4; j++) {
      const x = w * 0.176 + j * 1.576
      ledge(f, x, h + 0.42, 0.163, 1.434, 0.842, 0.925, 0x834738, 27.38)
      f.panel(x, h + 0.243, h + 0.718, 0.183, 0.968, 0x737579, 9)
    }
  ledge(f, 0, h - 0.149, 0.763, w + 0.082, 0.308, 0.79, version === 3 ? 0xa63326 : 0x6e5143)
  if (version === 0) {
    ledge(f, 0, h + 0.435, 0.399, 4.783, 1.046, 1.261, 0x895441, 27.37)
    for (const x of [-1.348, 0, 1.348]) f.panel(x, h + 0.172, h + 0.855, 0.437, 0.991, 0x8c847c, 10)
  }
}

// Abstract relief in three levels of copper. Recreates the scale and
// curved highlights of the entrance panel without tracing the artwork.
function relief(f, x, y) {
  ledge(f, x, y, 0.746, 5.019, 4.483, 0.764, 0x843e22, 27.33)
  for (let j = 0; j < 6; j++) {
    const cx = x + [-1.103, 0.39, 0.957, -0.467, 1.324, -0.873][j]
    const cy = y + [1.327, 1.126, 0.286, -0.546, -1.036, 0.102][j]
    const z = 0.822 + j * 0.071
    for (let i = 0; i < 13; i++) {
      const point = (r, t, alt = 0) => [
        cx + 1.182 * r * Math.cos(t * 0.34 + 1.19 * j),
        cy + 0.851 * r * Math.sin(t * 0.34 + 1.19 * j),
        z + alt,
      ]
      f.quad(
        [point(0.893, i), point(0.893, i + 1), point(0.521, i + 1, 0.039), point(0.521, i, 0.039)],
        21,
        i < 6 ? 0xc27a42 : 0xa2542d,
      )
      f.quad(
        [
          point(0.521, i, 0.039),
          point(0.521, i + 1, 0.039),
          point(0.521, i + 1, -0.059),
          point(0.521, i, -0.059),
        ],
        21,
        0x602919,
      )
    }
  }
}

function fiftyOne(b, k, f, w, h, grade) {
  const base = 9.318
  const rise = (h - base - 1.016) / 8
  rock(f, w, h, grade, 0x986858, base)
  oakDoor(f, 0, 3.114, grade(0) + 0.23, 3.172, 0x894531)
  ledge(f, 0, 3.683, 0.697, 5.398, 0.625, 0.667, 0x754832, 27.23)
  relief(f, 0, 6.719)
  for (const d of sides) {
    row(
      7,
      12.818,
      (x, i) => {
        f.panel(x, 1.292, 3.541, 0.123, 0.791, 0x6a6161, 7, 0.63)
        band(f, x, 2.307, 0.209, 0.067, 2.298, iron)
        f.panel(x, 4.638, 8.355, 0.138, 1.804, 0x554647, 29.14, 0.693)
        ledge(f, x, 8.154, 0.916, 1.791, 1.512, 0.813, 0x984329)
        if (i === 4) ac(f, x, 4.407)
      },
      9.49 * d,
    )
    ledge(f, d * 2.913, 5.467, 0.399, 0.681, 10.834, 0.37, weathered, 27.22)
    band(f, d * 2.638, 5.036, 1.039, 0.112, 3.466, 0xc8995f)
    for (const [j, color] of [0xd63925, 0x234384, 0xeb9934].entries()) {
      const x = d * (2.684 + j * 0.167)
      f.quad(
        [
          [x, 4.23, 1.069],
          [x + d * 0.176, 4.23, 1.069],
          [x + d * 0.371, 6.411, 1.085],
          [x + d * 0.196, 6.411, 1.085],
        ],
        21,
        color,
      )
    }
  }
  const span = (w - 1.324) / 22
  row(22, w - 1.324, (x, i) => {
    for (let j = 0; j < 8; j++) {
      const y = base + rise * j
      f.panel(x, y + 0.339, y + rise - 0.644, 0.133, span - 0.121, 0x9fa7b0, 6 + ((i + 3 * j) % 6), 0.829)
      f.panel(x, y + rise - 0.632, y + rise + 0.301, 0.216, span - 0.104, 0xb79171, 27.26)
      if ((i * 13 + j * 11) % 19 === 1) ac(f, x, y + 0.163, 0.682)
    }
    ledge(f, x - span * 0.5, base + (h - base - 1.016) / 2, 0.391, 0.129, h - base - 1.016, 0.376, 0xd5c8ae)
  })
  ledge(f, 0, 9.635, 1.113, 6.249, 1.555, 1.076, 0x974026)
  ledge(f, 0, h - 0.511, 0.677, w, 1.014, 0.731, 0x80513c, 27.34)
  row(21, w - 1.278, (x) => band(f, x, h - 0.746, 0.71, 0.843, 0.528, 0x54362a))
}
const detail = new Map([
  [1015255219, [[4, 0], rectorate]],
  [133270759, [[0], classroom]],
  [475922702, [[11], roseSeven]],
  [31822891, [[3], classroom]],
  [49449979, [[1], classroom]],
  [31667012, [[5, 7, 8], thirteen]],
  [1046200654, [[1, 2], snackBar]],
  [1005602959, [[0, 4], snackBar]],
  [472698230, [[1], tenLevels]],
  [678730225, [[2], stoneParapet]],
  [822275853, [[3], stoneParapet]],
  [217810453, [[2], roseBlock]],
  [223131990, [[1], roseBlock]],
  [217810455, [[2], roseBlock]],
  [32849387, [[5], tekeyan]],
  [98621069, [[4], oldRow]],
  [217810457, [[1], oldRow]],
  [217810458, [[1], oldRow]],
  [217810459, [[2], oldRow]],
  [98621073, [[2], fiftyOne]],
])
export function khanjyanStudy(b, k) {
  const item = detail.get(b.id)
  return item?.[0].includes(k) ? item[1] : null
}
