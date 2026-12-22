// From the Abovyan 26 passage to the back of Nalbandyan 33.
// Each run follows a mapped edge. ABOVYAN.md identifies the visible sides.
// Decorations use the existing local wall batch, including the corrugations.
import { nurseryYard, garageCourt } from './sayatFittings.js'
import { band, casement, ledge, row, sides, iron } from './amiryanStone.js'
import { wall, topRail, curtain } from './assemblyFronts.js'
import { ac, dish } from './amiryanWest.js'

const chalk = 0xe7e1d1,
  grey = 0x7a756e,
  slate = 0x525252,
  red = 0xaa4430,
  cream = 0xe5ceae,
  walnut = 0x795342,
  brass = 0xab8656,
  umber = 0x5b4540,
  dust = 0xb29b87,
  window = 0x979392,
  blueGrey = 0x888e91

export function pipe(f, x, h, z = 0.225) {
  ledge(f, x, h * 0.5, z, 0.118, h, 0.122, grey)
  band(f, x + 0.019, h * 0.5, z + 0.018, 0.027, h, 0xc0b4a4)
  for (let j = 1; j < h; j += 2.41) band(f, x, j, z + 0.037, 0.148, 0.063, slate)
}
export function rails(f, x, y, w, h, z, paint = iron) {
  for (const p of [0, 0.241, 0.907]) band(f, x, y + h * p, z + 0.016, w, 0.033, paint)
  row(Math.ceil(w / 0.169), w, (u) => band(f, u, y + h * 0.5, z, 0.027, h, paint), x)
}
function angle(f, u, v, x, y, d, color, t = 0.045) {
  const l = Math.hypot(x - u, y - v),
    dx = (t * (v - y)) / l,
    dy = (t * (x - u)) / l
  f.quad(
    [
      [u, v, d],
      [x, y, d],
      [x + dx, y + dy, d],
      [u + dx, v + dy, d],
    ],
    21,
    color,
  )
}
function canopy(f, x, w, y, depth, paint, fall = 0.353) {
  const a = x - w / 2,
    b = x + w / 2
  f.quad(
    [
      [a, y, 0.061],
      [a, y - fall, depth],
      [b, y - fall, depth],
      [b, y, 0.061],
    ],
    21,
    paint,
    null,
    0.877,
  )
  band(f, x, y - fall - 0.028, depth, w, 0.091, paint)
  row(
    Math.ceil(w / 0.158),
    w,
    (u) => {
      f.quad(
        [
          [u - 0.018, y + 0.021, 0.062],
          [u - 0.018, y - fall + 0.024, depth + 0.012],
          [u + 0.018, y - fall + 0.024, depth + 0.012],
          [u + 0.018, y + 0.021, 0.062],
        ],
        21,
        paint,
        null,
        0.645,
      )
      band(f, u, y - fall - 0.061, depth + 0.013, 0.056, 0.072, paint)
    },
    x,
  )
}
export function washing(f, x, y, w, z) {
  const line = (t) => y - 0.193 * (1 - 4 * t * t)
  for (let j = 0; j < 10; j++) {
    const a = (j - 5) * 0.1,
      b = a + 0.1
    angle(f, x + w * a, line(a), x + w * b, line(b), z, iron, 0.022)
  }
  const laundry = [0x363a49, 0xb6bed1, 0x544746, 0xdad1c5, 0x465068, 0x732d30, 0x333639, 0x252838]
  row(
    8,
    w - 0.25,
    (u, i) => {
      const v = line((u - x) / w) + 0.04
      const h = [0.61, 0.849, 0.583, 1.09, 0.557, 0.614, 0.668, 0.538][i],
        c = laundry[i]
      const r = w * 0.049
      const slip = Math.sin(i * 3.74) * 0.088
      f.quad(
        [
          [u - r, v, z],
          [u + r, v, z],
          [u + r + slip, v - h, z + 0.104],
          [u - r + slip, v - h + 0.064, z + 0.069],
        ],
        21,
        c,
        null,
        0.79,
      )
      band(f, u + r * 0.63, v, z + 0.022, 0.031, 0.123, cream)
      if (i % 3 === 0) band(f, u + slip, v - h + 0.161, z + 0.123, 1.84 * r, 0.035, blueGrey)
    },
    x,
  )
  for (const s of sides) ledge(f, x + (s * w) / 2, y, z, 0.048, 0.058, z - 0.06, iron)
}
function pane(f, x, y, w, h, n, paint, z = 0.131) {
  f.panel(x, y - 0.083, y + h + 0.112, z, w + 0.196, 0x5a514d, 21)
  f.panel(x, y, y + h, z + 0.013, w, window, 6 + (n % 6), 0.756)
  for (const s of sides) band(f, x + s * w * 0.484, y + h / 2, z + 0.041, 0.062, h, paint)
  for (const v of [y, y + h]) band(f, x, v, z + 0.049, w, 0.051, paint)
  row(w > 2.47 ? 3 : 1, w * 0.857, (u) => band(f, u, y + h / 2, z + 0.038, 0.054, h, paint), x)
  band(f, x, y - 0.085, z + 0.063, w + 0.254, 0.089, grey)
}

// 26A. The basement is exposed on the downhill end. Long balconies
// climb up the wall above the garages. Keep the four surveyed doors.
function fourCourt(b, k, f, w, h, g, busy) {
  if (k === 0) garageCourt(f)
  wall(f, w, h, g, 0xb49984, 27.12)
  const rise = (h - 2.249) / 5
  f.panel(0, -0.24, 2.124, 0.047, w, 0x94867c, 27.11)
  ledge(f, 0, 2.105, 0.195, w, 0.145, 0.198, grey)
  ledge(f, 0, h - 0.194, 0.51, w + 0.18, 0.143, 0.51, walnut)
  if (k === 3) return
  if (k === 4) {
    f.panel(0, 2.173, h - 0.281, 0.071, w, 0x9f948d, 27.315)
    f.panel(w * 0.28, 9.171, h - 0.38, 0.082, w * 0.407, 0x9a806c, 27)
    const a = -w * 0.164
    for (let j = 0; j < 5; j++) {
      const y = 2.871 + rise * j
      if (j === 0) {
        pane(f, a, y, 2.31, 1.589, 3, chalk)
        rails(f, a, y, 2.37, 1.598, 0.212, chalk)
        angle(f, a - 1.11, y, a + 0.957, y + 1.575, 0.239, chalk, 0.083)
        continue
      }
      ledge(f, a, y + 0.589, 0.498, 5.812, rise - 0.024, 0.495, j === 1 ? 0xbb9170 : 0xa39789, 21)
      pane(f, a - 1.104, y - 0.025, 2.418, 1.686, j, j % 2 === 0 ? chalk : walnut, 0.508)
      pane(f, a + 1.39, y - 0.025, 1.57, 1.686, j + 2, chalk, 0.508)
      if (j === 1) canopy(f, a, 6.18, y + 1.98, 0.882, slate, 0.164)
    }
    for (const [u, v] of [
      [0.126, 3.981],
      [0.326, 2.52],
      [0.398, 4.771],
    ])
      ac(f, u * w, v)
    dish(f, a + 0.824, h - 2.672, 0.973)
    return
  }
  if (k === 2) {
    const x = -w * 0.31
    f.panel(x, 1.521, h - 0.295, 0.089, w * 0.183, 0xd7c6a6, 21)
    row(17, w - 1.347, (u, i) => {
      for (let j = 0; j < 5; j++) {
        const y = 2.92 + rise * j
        pane(f, u, y, 1.881, 1.697, i + j, (i + j) % 3 ? chalk : walnut)
        if (!j) {
          rails(f, u, y, 1.935, 1.733, 0.226, i < 2 ? chalk : iron)
          if (i < 2) angle(f, u - 0.905, y, u + 0.906, y + 1.671, 0.244, chalk, 0.073)
        }
        if ((3 * i + 2 * j) % 14 === 4) ac(f, u + 1.315, y + 0.418)
      }
    })
    pipe(f, -w * 0.409, h)
    return
  }
  for (const [x, i] of [
    [-w / 2 + 1.69, 0],
    [-w / 2 + 4.813, 1],
    [-w / 2 + 7.89, 2],
  ]) {
    if (!busy(x, 1.389)) {
      ledge(f, x, 1.047, 0.29, 2.974, 2.084, 0.273, i ? 0xc7c5b8 : 0x606768)
      for (let j = 1; j < 7; j++) band(f, x, j * 0.289, 0.312, 2.942, 0.036, i ? blueGrey : slate)
      band(f, x, 1.022, 0.328, 0.05, 1.974, grey)
    }
  }
  canopy(f, -w / 2 + 1.738, 3.472, 2.51, 0.88, red)
  const span = (w - 0.612) / 12
  row(12, w - 0.612, (u, i) => {
    const a = i % 3 === 1
    if (!busy(u, 1.204) && i > 1) {
      pane(f, u, 0.601, 1.396, 0.738, i, slate)
      rails(f, u, 0.601, 1.461, 0.795, 0.237)
    }
    for (let j = 0; j < 5; j++) {
      const y = 2.256 + rise * j
      if (a || (i % 3 === 0 && j && j % 3 === 1)) {
        const open = (i + j) % 4 === 3
        ledge(f, u, y, 0.901, span - 0.032, 0.152, 0.916, dust, 1)
        if (open) {
          curtain(f, u, y + 0.13, span - 0.547, rise - 0.476, 0.148, 4, 0x727887, walnut)
          topRail(f, u, y + 0.056, 0.862, span - 0.185, iron)
        } else {
          const paint = [0xd9c4a9, 0xb29a86, 0xc7b89f, 0xe3daca][(i + 3 * j) % 4]
          ledge(f, u, y + 0.473, 0.789, span - 0.072, 0.886, 0.791, paint, 1)
          curtain(
            f,
            u,
            y + 0.958,
            span - 0.237,
            rise - 1.151,
            0.827,
            5,
            0x9a9a93,
            (i + j) % 3 ? chalk : walnut,
          )
        }
      } else {
        pane(f, u, y + 0.707, 2.36, 1.711, i + j, i % 2 ? walnut : chalk)
        if (!j) rails(f, u, y + 0.65, 2.447, 1.831, 0.21, i === 0 ? chalk : iron)
        if ((i + j * 4) % 7 === 0) ac(f, u + 1.837, y + 0.528)
      }
    }
    if (i % 3 === 2) pipe(f, u + span * 0.445, h - 0.251)
  })
  for (const i of [1, 7]) washing(f, span * (i - 5.5), 4.16, 3.719, 1.108)
  band(f, 0, 4.819, 0.938, w, 0.059, slate)
  ledge(f, 0, h - 0.316, 1.087, w, 0.139, 1.09, grey)
}

// 26B. A deep blind gable facing Nalbandyan, six main storeys and the
// lower band of the attic along the courtyard. The door coordinates
// come from the entrance layer. Trees hide much of the upper wall.
function brownCourt(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, 0xb4957b, 1)
  ledge(f, 0, 0.398, 0.087, w, 0.807, 0.084, 0x756c67, 27.13)
  if (k === 1 || k === 3) {
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * w * 0.334
      f.panel(x, 1.117, h - 0.589, 0.052, w * 0.331, [0xc8a98f, 0xb69781, 0xb89a84][i], 27.06)
    }
    pipe(f, -w * 0.435, h)
    return
  }
  const step = (h - 2.294) / 6
  const count = 20,
    span = (w - 0.543) / count
  row(count, span * count, (x, i) => {
    const loggia = [0, 4, 5, 10, 14, 18, 19].includes(i)
    if (i % 5 === 1) ledge(f, x - span * 0.49, h * 0.441, 0.171, 0.269, h * 0.862, 0.172, 0x997560, 1)
    for (let j = 0; j < 6; j++) {
      if (j === 0 && busy(x, 1.36)) continue
      const y = 0.292 + j * step
      if (j && loggia) {
        const open = (i + j) % 4 === 1
        ledge(f, x, y, 0.791, span - 0.052, 0.169, 0.791, 0x917665, 1)
        if (open) {
          pane(f, x, y + 0.175, 2.334, 2.418, i + j, walnut)
          topRail(f, x, y + 0.06, 0.762, span - 0.167, 0x5a4641)
        } else {
          ledge(f, x, y + 0.469, 0.709, span - 0.051, 0.84, 0.712, (i + j) % 2 ? 0xb1937b : 0xab9483, 1)
          curtain(
            f,
            x,
            y + 0.91,
            span - 0.167,
            step - 1.181,
            0.756,
            4,
            0x888887,
            (i + j) % 3 === 1 ? chalk : walnut,
          )
        }
      } else {
        pane(f, x, y + 0.684, 1.825, 1.892, i + j, (i + j) % 4 ? walnut : chalk)
        if (!j) rails(f, x, y + 0.61, 1.99, 2.014, 0.257, slate)
        if ((i + 4 * j) % 11 === 2) ac(f, x + 1.325, y + 0.453)
      }
    }
  })
  const line = h - 2.047
  ledge(f, 0, line, 0.965, w, 0.214, 0.951, 0x765744)
  f.panel(0, line + 0.116, h - 0.147, 0.052, w, 0x776352, 21)
  row(6, w - 3.2, (x, i) => {
    ledge(f, x, h - 0.953, 0.816, 3.062, 1.724, 0.813, 0xb79479, 1)
    pane(f, x, h - 1.584, 1.887, 1.299, i, chalk, 0.837)
    for (const s of sides)
      f.quad(
        [
          [x, h + 0.342, 0.98],
          [x + 1.764 * s, h - 0.107, 0.98],
          [x + 1.764 * s, h - 0.107, -0.846],
          [x, h + 0.342, -0.846],
        ],
        25,
        0x786353,
      )
  })
}

export function abovyanBacks({ id }, k) {
  if (id === 32805745 && k !== 1) return fourCourt
  if (id === 49734481) return brownCourt
}

// Sayat-Nova 21 faces a second square tower across the repair yard.
// The return on 21A has a much lighter finish than its inner wall.
function tower(b, k, f, w, h, g, busy) {
  const east = b.id === 217810442,
    pale = east && k === 0
  const face = pale ? 0xd8d1bf : east ? 0xb59383 : 0xad988d
  const base = pale ? 0.941 : 1.284
  const step = (h - base - 0.442) / 10
  wall(f, w, h, g, face, 27.12)
  f.panel(0, -0.254, base, 0.056, w, 0x7f6a61, 27.05)
  const ledges = k === 3
  const sidesOnly = (!east && k === 1) || pale
  const posts = ledges ? [-0.322, -0.169, 0.148, 0.324] : [-0.312, 0.321]
  for (const u of posts)
    ledge(f, u * w, h * 0.51, 0.192, 0.406, h * 0.958, 0.197, pale ? 0xc3b9ab : 0x8d7262, 1)
  for (let j = 0; j < 10; j++) {
    const y = base + step * j
    band(f, 0, y, 0.083, w, 0.073, 0x766f6b)
    const places = ledges ? [-0.412, -0.243, 0, 0.236, 0.417] : [-0.417, -0.225, 0, 0.214, 0.421]
    for (const [i, u] of places.entries()) {
      const x = w * u,
        seed = j * 3 + i
      if (!j && busy(x, 1.54)) continue
      const paint = seed % 7 === 0 ? 0x78503c : seed % 3 === 1 ? 0xb9b2a4 : chalk
      const wide = ledges && i === 2
      const end = (i === 4 || i === 0) && !sidesOnly && j > 0
      if (wide || end) {
        const span = w * (wide ? 0.281 : 0.154),
          z = wide ? 0.453 : 0.767
        ledge(f, x, y + 0.075, z + 0.106, span + 0.094, 0.148, z + 0.106, 0x9d8979, 1)
        if (end && seed % 5 === 1) {
          f.panel(x, y + 0.156, y + step - 0.139, 0.089, span, 0x4a3f37, 21)
          pane(f, x, y + 0.182, 1.952, step - 0.713, seed, walnut, 0.129)
          topRail(f, x, y + 0.13, z + 0.072, span - 0.072, iron)
        } else {
          const trim = [0x907963, 0xb59880, 0xbba898, 0x918072, 0xb3a799][seed % 5]
          ledge(f, x, y + 0.566, z, span, 1.039, z, trim, 1)
          ledge(f, x, y + step - 0.173, z, span, 0.319, z, trim, 1)
          curtain(
            f,
            x,
            y + 1.019,
            span - 0.121,
            step - 1.276,
            z + 0.043,
            wide ? 6 : 4,
            seed % 3 === 0 ? 0x686369 : 0x8c8c90,
            paint,
          )
        }
      } else {
        pane(f, x, y + 0.773, i === 2 ? 2.717 : 1.836, 1.711, seed, paint)
        if (j === 0) rails(f, x, y + 0.7, 2.026, 1.808, 0.217, umber)
        if ((j * 7 + i * 4) % 13 === 2) ac(f, x, y + 0.345)
        if (seed % 13 === 3 && i === 3) dish(f, x + 0.989, y + 1.159, 0.599)
      }
    }
  }
  for (const u of [-0.368, 0.359]) pipe(f, u * w, h - 0.211)
  if (!east && k === 3) washing(f, -4.236, 4.058, 6.041, 1.099)
  if (east && k === 0) {
    washing(f, -4.68, 7.31, 4.84, 0.851)
    ledge(f, 0, 0.749, 0.207, w, 0.084, 0.181, 0x3d7766)
    f.panel(0, h - 1.539, h - 0.201, 0.246, w, 0xcac3b8, 27.12)
    row(4, w - 1.158, (x) => band(f, x, h - 1.029, 0.265, 0.735, 0.41, slate))
  }
  ledge(f, 0, h - 0.224, 0.926, w + 0.117, 0.25, 0.928, grey)
}

function repairShop(b, k, f, w, h, g) {
  wall(f, w, h, g, 0x92806c, 27.09)
  ledge(f, 0, h - 0.29, 0.639, w + 0.057, 0.258, 0.64, grey)
  if (k !== 0) {
    if (w > 4.08)
      row(Math.max(1, Math.floor(w / 4.1)), w - 0.945, (x, i) => {
        pane(f, x, 4.138, 2.189, 1.495, i, chalk)
        rails(f, x, 4.038, 2.267, 1.654, 0.232, grey)
      })
    return
  }
  // Red awning on the left, the metalwork stalls have shallow sheet roofs.
  row(10, w - 0.881, (x, i) => {
    pane(f, x, h - 2.574, 2.179, 1.674, i, dust)
    rails(f, x, h - 2.632, 2.252, 1.736, 0.257, dust)
    const cell = w / 10
    if (i < 4) {
      ledge(f, x, 1.395, 0.485, cell + 0.018, 2.79, 0.485, 0x332a25)
      for (const s of sides) {
        const u = x + s * cell * 0.244
        f.panel(u, 0.198, 2.733, 0.537, cell * 0.448, 0xbaa693, 6 + i, 0.56)
        for (const t of [0.855, 1.618, 2.249]) band(f, u, t, 0.568, cell * 0.462, 0.061, iron)
      }
      if (i === 1) {
        ledge(f, x, 1.259, 0.599, 1.264, 2.517, 0.106, 0x3f332d)
        f.panel(x, 0.183, 2.392, 0.617, 1.076, 0x90796a, 10)
        band(f, x + 0.433, 1.101, 0.648, 0.055, 0.369, brass)
      }
    } else {
      const paint = [0xb99265, 0x928573, 0x9e7957, 0x7d857d, 0xb9b2a3, 0xcecab9][i - 4]
      ledge(f, x, 1.374, 0.411, cell - 0.079, 2.721, 0.411, paint)
      if (i === 4 || i === 7) {
        pane(f, x, 1.006, 1.923, 1.211, i, walnut, 0.451)
        ledge(f, x, 0.981, 0.786, 2.112, 0.119, 0.435, slate)
      } else {
        for (let j = 0; j < 11; j++) band(f, x, 0.168 + j * 0.232, 0.424, cell - 0.152, 0.017, 0x6f675e)
        band(f, x, 1.367, 0.438, 0.041, 2.638, slate)
        for (const s of sides) band(f, x + s * 0.11, 1.119, 0.468, 0.045, 0.202, iron)
      }
    }
  })
  canopy(f, -w * 0.3, w * 0.4, 3.651, 1.127, red, 0.696)
  for (let i = 0; i < 3; i++)
    canopy(f, w * (0.2 * i), w * 0.2, 2.993 - i * 0.038, 0.988, i === 1 ? 0xadaba4 : 0xcecab7, 0.213)
  for (const x of [-w * 0.48, -w * 0.136, w * 0.282]) ac(f, x, 3.797)
  for (const x of [-0.441, 0.31]) pipe(f, x * w, h - 0.31)
  for (const i of [0, 1]) ledge(f, 0, h - 0.749 - 0.149 * i, 0.42, w, 0.048, 0.05, slate)
}

// Low return of the kindergarten under the apartment windows.
function nursery(b, k, f, w, h, g) {
  if (k === 1) nurseryYard(f)
  wall(f, w, h, g, 0xc3b290, 27.12)
  ledge(f, 0, 0.375, 0.119, w, 0.779, 0.117, 0x968879, 27.05)
  if (k === 1 || k === 2) {
    row(k === 1 ? 6 : 3, w - 0.868, (u, i) => {
      if (i === 4) {
        curtain(f, u, 0.082, 1.872, 2.561, 0.136, 2, 0x728688, 0x477165)
        canopy(f, u, 2.712, 2.885, 0.753, 0x679287, 0.165)
      } else {
        pane(f, u, 0.985, 1.874, 1.56, i, chalk)
        rails(f, u, 0.916, 2.065, 1.759, 0.236, chalk)
      }
    })
    ledge(f, 0, h - 0.266, 0.869, w + 0.221, 0.356, 0.879, 0x8e8672, 27.13)
    ledge(f, 0, h - 0.102, 0.947, w + 0.324, 0.089, 0.957, slate)
  }
}

// The side door off the lane and the continuous balconies over the yard.
function shopHouse(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xb89a80, 1)
  if (k === 3) {
    row(8, w - 1.471, (x, i) => {
      for (let j = 1; j < 5; j++) pane(f, x, j * 3.326 + 0.986, 1.968, 1.862, i + j, chalk)
    })
    return
  }
  const front = w / 2
  f.panel(0, -0.25, 3.593, 0.078, w, 0x887d70, 27.08)
  const x = -front + 3.194
  ledge(f, x, 1.41, 0.238, 2.437, 2.803, 0.24, 0x3c8966)
  f.panel(x, 0.28, 2.579, 0.26, 2.03, 0xcaa177, 15)
  band(f, x - 0.057, 1.388, 0.286, 0.078, 2.495, 0x486b53)
  for (let i = 0; i < 2; i++)
    ledge(f, x, 0.079 + 0.148 * i, 0.662 - i * 0.215, 2.629, 0.158, 0.681 - i * 0.215, grey)
  for (const u of [-front + 6.267, -front + 10.697, front - 4.641, front - 1.564]) {
    pane(f, u, 1.049, 1.996, 1.798, 4, cream)
    rails(f, u, 0.965, 2.107, 1.912, 0.265, chalk)
  }
  for (const y of [1.552, 2.368]) ac(f, front - 7.383, y, 0.654)
  canopy(f, 0, w, 3.63, 0.999, blueGrey, 0.252)
  for (let j = 1; j <= 4; j++) {
    const y = 3.75 + (j - 1) * 3.219
    ledge(f, 0, y, 1.11, w, 0.181, 1.11, grey)
    row(4, w, (u, i) => {
      const span = w / 4
      if ((i === 0 && j < 3) || (j === 2 && i < 3)) {
        ledge(f, u, y + 1.674, 0.959, span, 3.159, 0.964, j === 1 ? 0xd4c4aa : 0xb38268, 1)
        curtain(f, u, y + 1.042, span - 0.981, 1.769, 1.001, 4, 0x907f78, walnut)
      } else {
        ledge(f, u - span * 0.47, y + 1.597, 0.944, 0.109, 3.147, 0.932, cream)
        pane(f, u, y + 0.713, 2.48, 1.889, i + j, walnut)
        if (i === 1 && j === 1) ac(f, u + 0.875, y + 2.585)
        if (j === 1 && i === 2) {
          ledge(f, u, y + 0.714, 1.117, span - 0.42, 0.33, 0.433, 0x567c73)
          row(
            14,
            span - 0.584,
            (v, l) =>
              band(f, v, y + 1.022, 1.071, 0.268, 0.456 - (l % 3) * 0.08, l % 2 ? 0x60723f : 0x587239),
            u,
          )
        }
        rails(f, u, y + 0.096, span, 0.948, 1.105, j === 1 ? 0x818481 : iron)
      }
    })
  }
  washing(f, 1.598, 13.764, 4.111, 1.205)
  ledge(f, 0, h - 0.196, 1.178, w + 0.069, 0.29, 1.179, slate)
  for (let i = 0; i < 3; i++) {
    const u = x + 2.091 + i * 0.876
    ledge(f, u, 0.201, 0.592, 0.738, 0.398, 0.516, i === 0 ? 0x876444 : 0x5e5639)
    for (const y of [0.144, 0.269]) band(f, u, y, 0.61, 0.682, 0.031, iron)
  }
}

function serviceHouse(b, k, f, w, h, g) {
  wall(f, w, h, g, 0x9c8d81, 27.14)
  f.panel(0, -0.277, 3.281, 0.061, w, 0xd2c8b8, 21)
  curtain(f, 0, 3.877, w - 1.711, 2.384, 0.155, Math.round(w / 1.873), 0x71808a, grey)
  ledge(f, 0, 3.311, 0.222, w, 0.13, 0.162, 0x635d57)
  for (const y of [2.741, 2.991]) ledge(f, 0, y, 0.313, w, 0.134, 0.141, slate)
  const x = w / 2 - 1.149
  ledge(f, x, 4.129, 0.522, 0.486, 6.133, 0.522, blueGrey)
  ledge(f, x - 1.23, 1.049, 0.513, 2.916, 0.471, 0.515, blueGrey)
  pipe(f, -w / 2 + 0.471, h)
}

export function sayatBacks({ id }, k) {
  if (id === 217810441 && (k === 0 || k === 1 || k === 3)) return tower
  if (id === 217810442 && (k === 0 || k === 3)) return tower
  if (id === 821231707) return repairShop
  if (id === 1106849083) return nursery
  if (id === 49734483 && (k === 3 || k === 5)) return shopHouse
  if (id === 476146147 && (k === 6 || k === 4)) return serviceHouse
}
