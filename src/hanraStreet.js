// Individual street elevations on Hanrapetutyan. The school entrances are
// built in eastBuildings with their own setbacks. Distances are in metres.
import { band, ledge, row, sides, iron, linen, casement, balustrade } from './amiryanStone.js'
import { ac, dish, cornice, gable, lattice } from './amiryanWest.js'
const rust = 0x884839,
  sand = 0xd6bd9b,
  chalk = 0xe5e0d6,
  rose = 0xb27b69,
  ash = 0x97877e,
  brass = 0xa78a5c
function bars(f, x, y, w, h, c = iron) {
  row(Math.ceil(w / 0.178), w, (v) => band(f, v, y + h / 2, 0.217, 0.029, h, c), x)
  for (const j of [0.085, 0.345, 0.902]) band(f, x, y + h * j, 0.22, w, 0.045, c)
}
function shop(f, x, w, h, i, c) {
  ledge(f, x, h / 2, 0.132, w + 0.124, h, 0.136, iron)
  f.panel(x, 0.09, h - 0.138, 0.151, w - 0.149, 0xc2b5a1, 12 + (i % 9), 0.83)
  for (const s of sides) band(f, x + s * w * 0.43, h / 2, 0.187, 0.062, h, c)
  band(f, x, h - 0.465, 0.191, w, 0.047, c)
  ledge(f, x, 0.036, 0.324, w + 0.14, 0.088, 0.327, ash, 27)
}
function twentyTwo(b, k, f, w, h, grade, busy) {
  const returnWing = k === 5
  f.panel(0, -0.43, h, 0.043, w, returnWing ? 0x9b6d63 : 0xcd9d88, 27)
  const start = 4.862,
    rise = (h - start) / 5
  if (returnWing) {
    row(5, w - 0.348, (x, i) => {
      if (!busy(x, 0.827)) shop(f, x, 1.576, start - 0.39, i, 0x624842)
      for (let n = 0; n < 5; n++) {
        const y = start + n * rise
        f.panel(x, y, y + rise - 0.104, 0.118, 1.667, 0x8b9daa, 8 + ((n + i) % 3), 0.671)
        band(f, x, y + rise * 0.72, 0.141, 1.717, 0.054, iron)
        ledge(f, x - 0.847, y + rise / 2, 0.43, 0.132, rise, 0.418, 0xb58173, 27)
      }
    })
    for (let j = 0; j < 5; j++) ledge(f, 0, start + j * rise, 0.25, w, 0.155, 0.239, iron)
  } else {
    row(4, w - 0.43, (x, i) => {
      if (!busy(x, 1.12)) {
        if (i === 3) shop(f, x, 2.473, start - 0.29, 5, iron)
        else casement(f, x, 0.21, 1.672, 4.184, 0.124, i, iron, 0x829198)
      }
      for (let j = 0; j < 5; j++) {
        const y = start + j * rise
        if (i === 3 && j > 0) {
          f.panel(x, y, y + rise, 0.076, 3.097, 0xb6c2c9, 7 + j, 0.71)
          ledge(f, x, y + 0.17, 0.67, 3.123, 0.322, 0.676, 0xb98875, 27)
        } else if (j !== 2 || i === 0) casement(f, x, y + 0.71, 1.27, 1.582, 0.102, i + j, iron, 0x9cb7c7)
      }
    })
    ledge(f, 0, start - 0.09, 0.39, w, 0.263, 0.365, 0x8f5d4c, 27)
  }
  ledge(f, 0, h - 0.118, 0.44, w, 0.24, 0.422, 0x97695c, 27)
}
function income(b, k, f, w, h, grade, busy) {
  const tall = b.id === 476252651,
    upper = tall ? 7.852 : h - 0.927,
    floor = tall ? 4.584 : 3.579,
    paint = tall ? 0xc7aa88 : 0xae9788
  f.panel(0, -0.6, h, 0.032, w, paint, 27)
  f.panel(0, -0.61, 1.025, 0.092, w, tall ? 0x857568 : 0x847564, 27)
  for (const y of [1.086, floor - 0.127, floor + 0.131, upper + 0.114, h - 0.291]) {
    ledge(f, 0, y, 0.213, w, 0.143, 0.205, y > 2 ? rust : sand, 27)
  }
  cornice(f, w, h, rust)
  const cols = tall ? 8 : 9
  row(cols, w - 0.501, (x, i) => {
    const trim = tall && i < 4,
      casing = trim ? rust : 0x9a6654
    if (!busy(x, 0.953)) {
      if ((tall && i === 6) || (!tall && i === 5)) shop(f, x, 1.549, floor - 0.341, i, iron)
      else {
        casement(f, x, 1.218, 1.249, floor - 1.835, 0.121, i, tall ? 0x795c4e : chalk)
        if (tall) bars(f, x, 1.209, 1.339, floor - 1.815)
        else {
          band(f, x, 0.491, 0.156, 1.171, 0.511, iron)
          for (let n = 0; n < 4; n++) band(f, x, 0.32 + n * 0.119, 0.172, 1.184, 0.035, ash)
          ledge(f, x, floor - 0.452, 0.244, 1.54, 0.121, 0.231, rust, 27)
        }
      }
    }
    if (i !== 3 || tall) {
      const xw = tall ? 1.432 : 1.22
      casement(f, x, floor + 0.326, xw, upper - floor - 0.806, 0.13, i + 2, tall ? iron : linen)
      for (const s of sides)
        ledge(
          f,
          x + s * (xw / 2 + 0.098),
          (floor + upper) / 2 - 0.061,
          0.214,
          0.129,
          upper - floor - 0.264,
          0.178,
          trim ? rust : sand,
          27,
        )
      ledge(f, x, upper - 0.341, 0.322, xw + 0.442, 0.216, 0.299, casing, 27)
      if (tall && i < 4) gable(f, x, upper - 0.128, 1.039, 0.375, rust, 0.316, 0.054)
    }
    if (tall) casement(f, x, h - 1.814, 1.015, 0.758, 0.123, i + 2, 0x886954)
    if (i === 3 || i === 7) ledge(f, x + 1.087, h * 0.44, 0.396, 0.108, h * 0.88, 0.137, ash)
  })
}
function littleShop(b, k, f, w, h, grade, busy) {
  f.panel(0, -0.754, h, 0.038, w, 0x8f5b4c, 27)
  for (let i = 0; i < 6; i++)
    ledge(f, 0, h - 0.109 - i * 0.151, 0.226, w, 0.136, 0.221, i % 2 ? 0x893f31 : 0x9e4934)
  if (!busy(-2.91, 0.863)) shop(f, -2.91, 1.586, 2.821, 6, 0x69362e)
  if (!busy(-0.876, 1.06)) shop(f, -0.876, 2, 2.758, 8, iron)
  for (let i = 0; i < 13; i++) band(f, 0.46 + 0.216 * i, 1.596, 0.114, 0.046, 2.81, 0x69372f)
  f.panel(3.634, 0.93, 2.798, 0.176, 0.938, 0xa3a8a4, 16)
  ledge(f, 0, 3.1, 0.762, w, 0.148, 0.733, rust, 27)
  ledge(f, 0, 0.231, 0.119, w, 0.451, 0.118, 0x635954, 27)
}
// Large rectangular entrances are visible from the street but neither the
// rear opening nor a continuous route through these parcels was confirmed.
function recess(f, x, w, h, tint) {
  band(f, x, h * 0.5, 0.079, w, h, 0x261e1c)
  band(f, x, h * 0.447, 0.112, w * 0.814, h * 0.894, 0x170f11)
  for (const s of sides) ledge(f, x + s * (w * 0.5 + 0.131), h * 0.5, 0.389, 0.283, h, 0.383, tint, 27)
  ledge(f, x, h + 0.095, 0.489, w + 0.551, 0.222, 0.47, tint, 27)
  ledge(f, x, 0.056, 0.324, w, 0.109, 0.332, 0x71635b)
}
function courtBlock(b, k, f, w, h, grade, busy) {
  const far = b.id === 31859030,
    split = far ? -7.97 : 2.71,
    left = far ? 0xaf7468 : 0xdbcea9,
    right = far ? 0xd1a05e : 0xaf7967
  const entry = far ? -9.281 : 6.494,
    cols = far ? 12 : 11,
    floors = far ? 5 : 4
  const level = (h - 3.448) / (floors - 1)
  f.panel(0, -0.491, h, 0.037, w, left, 27)
  f.panel((w / 2 + split) * 0.5, -0.491, h, 0.052, w / 2 - split, right, 27)
  f.panel(0, -0.62, 0.638, 0.077, w, 0x836b5d, 27)
  if (!busy(entry, 1.806)) recess(f, entry, 3.117, 3.175, far ? 0xbe9177 : 0x9c624e)
  row(cols, w - 0.71, (x, i) => {
    const pink = far ? x < split : x > split
    if (!busy(x, 0.931) && Math.abs(x - entry) > 2.593) {
      if (far && i === 9) shop(f, x, 1.812, 2.848, 2, 0x622f29)
      else {
        casement(f, x, 0.829, 1.389, 1.917, 0.111, i, pink ? chalk : 0x786043)
        if (!far || i < 6) bars(f, x, 0.79, 1.459, 2.003)
      }
    }
    for (let j = 1; j < floors; j++) {
      const y = 3.448 + level * (j - 1)
      if (far && j === 1 && Math.abs(x - entry) < 2.341) continue
      const balcony = !pink && ((far && i % 4 === 2) || (!far && i === 5))
      if (balcony && j === 2) lattice(f, x, y + 0.011, 2.486, 0.876, 0x674338)
      const wrap = far && j === 3 && i >= 8 && i < 11
      if (wrap) ledge(f, x, y + level * 0.47, 0.87, (w - 0.71) / cols, level, 0.863, 0xc6ada1, 24)
      casement(
        f,
        x,
        y + (balcony && j === 2 ? 0.092 : 0.61),
        wrap ? 2.535 : 1.48,
        balcony && j === 2 ? 2.437 : 1.749,
        wrap ? 0.912 : 0.131,
        j + i,
        pink || wrap ? chalk : 0x695848,
      )
      if ((i * 9 + j * 5) % 13 === 1 && !wrap) ac(f, x + 1.109, y + 1.715, 0.658)
    }
  })
  if (far) {
    ledge(f, entry, 4.88, 0.427, 3.288, 2.941, 0.413, 0xd6b38d, 27)
    casement(f, entry, 4.296, 2.953, 1.781, 0.469, 7, 0xa5957f)
    row(12, 3.065, (x) => band(f, x, 5.174, 0.561, 0.039, 1.986, 0x77645a), entry)
  }
  for (const s of [-0.381, 0.203]) ledge(f, w * s, h * 0.489, 0.317, 0.11, h * 0.981, 0.132, ash)
  ledge(f, 0, h - 0.164, 0.341, w, 0.259, 0.335, 0x7a5346)
}
function corner(b, k, f, w, h, grade, busy) {
  const corn = 0xb78066
  f.panel(0, -0.413, h, 0.043, w, 0xd9c7a9, 27)
  f.panel(0, -0.451, 0.859, 0.082, w, 0x8a7670, 27)
  for (const y of [0.84, 3.748, 7.003]) ledge(f, 0, y, 0.259, w, 0.207, 0.266, corn, 27)
  row(9, w - 0.51, (x, i) => {
    if (!busy(x, 1.03)) {
      if (i > 5) shop(f, x, 2.369, 3.431, i, rust)
      else {
        casement(f, x, 0.958, 1.116, 2.108, 0.123, i, 0x725245)
        bars(f, x, 0.919, 1.199, 2.174)
      }
    }
    const porch = i === 2 || i === 3
    casement(f, x, porch ? 3.931 : 4.333, 1.438, porch ? 2.421 : 2.023, 0.12, i + 2, 0x895948)
    casement(f, x, 7.66, 1.536, 1.87, 0.13, i, linen)
    for (const s of sides) band(f, x + s * 0.882, 5.313, 0.18, 0.111, 3.047, corn)
    ledge(f, x, 6.563, 0.318, 1.94, 0.154, 0.309, corn, 27)
  })
  lattice(f, -5.221, 3.884, 5.106, 1.093, 0x42546b)
  ledge(f, 7.837, 3.548, 0.907, 8.13, 0.236, 0.917, 0x994830)
  cornice(f, w, h, 0xad7551)
}
function coral(b, k, f, w, h, grade, busy) {
  const wall = 0xd96e51
  f.panel(0, -0.53, h, 0.045, w, wall, 27)
  f.panel(0, -0.58, 3.572, 0.064, w, 0x77806f, 27)
  for (let i = 0; i < 4; i++) band(f, 0, 0.754 + i * 0.684, 0.078, w, 0.035, 0x565951)
  row(12, w - 0.51, (x, i) => {
    const walk = [1, 4, 7, 10].includes(i)
    if (!busy(x, 1.176)) shop(f, x, 2.327, 2.916, i, iron)
    if ([2, 3, 8].includes(i))
      ledge(f, x, 3.063, 1.237, 2.78, 0.228, 1.229, i === 8 ? 0xb37740 : 0x445747, 25)
    for (let j = 0; j < 5; j++) {
      const y = 3.693 + j * 3.211
      if (walk) {
        const enclosed = (i === 1 && j === 3) || (i === 10 && j === 1)
        if (enclosed) ledge(f, x, y + 1.532, 1.016, 2.539, 3.137, 1.026, 0xc0a68b, 24)
        casement(
          f,
          x,
          y + (enclosed ? 0.702 : 0.121),
          enclosed ? 2.244 : 1.576,
          enclosed ? 1.991 : 2.406,
          enclosed ? 1.048 : 0.144,
          j + i,
          j % 2 === 0 ? chalk : rust,
        )
        if (!enclosed) lattice(f, x, y + 0.091, 2.563, 1.07, j === 0 ? iron : 0x62473c)
      } else {
        casement(f, x, y + 0.687, 1.377, 1.763, 0.118, i + j, j === 3 ? linen : 0x823e31)
        if ((i + 4 * j) % 7 === 0) ac(f, x - 0.573, y + 0.314, 0.553)
      }
    }
    if (walk) for (const s of sides) ledge(f, x + s * 1.445, 11.656, 0.452, 0.344, 16.22, 0.456, 0xe3c39d, 27)
    if (i === 7 || i === 1) dish(f, x + 0.85, i === 7 ? 14.326 : 10.738, 1.375)
  })
  ledge(f, 0, 3.49, 0.34, w, 0.264, 0.34, 0x827467, 27)
  cornice(f, w, h, 0xbd8874)
}
function junction(b, k, f, w, h, grade, busy) {
  const high = b.id === 662370477
  const step = (h - 3.614) / (high ? 6 : 5),
    paint = high ? 0xb89765 : 0xb49872
  f.panel(0, -0.543, h, 0.04, w, paint, 27)
  f.panel(0, -0.61, 3.3, 0.066, w, 0x695853, 27)
  if (high) {
    row(3, w - 0.39, (x, i) => {
      if (!busy(x, 2.899)) shop(f, x, 5.776, 3.131, i + 3, 0x7e604e)
      for (let n = 0; n < 6; n++) {
        const y = 3.614 + step * n
        const fill = (n === 4 && i === 0) || (n === 1 && i === 1) || (n === 5 && i === 2)
        if (fill) ledge(f, x, y + step * 0.464, 1.853, 6.839, step - 0.148, 1.84, 0xc0b6a3, 24)
        for (const s of sides)
          casement(
            f,
            x + s * 1.562,
            y + (fill ? 0.784 : 0.281),
            2.851,
            fill ? 1.979 : 2.457,
            fill ? 1.892 : 0.104,
            n + i,
            linen,
            0xa5bece,
          )
        ledge(f, x, y, 2.11, 6.985, 0.209, 2.115, 0xbcb5a7)
        if (!fill) {
          ledge(f, x, y + 0.614, 2.103, 6.977, 0.931, 0.143, chalk, 27)
          ledge(f, x, y + 1.106, 2.114, 7.005, 0.059, 0.175, 0x69584b)
          if (n === 1 || n === 4) dish(f, x - 1.799, y + 1.202, 2.327)
          if (n % 2 === 1) ac(f, x + 0.317, y + 1.489, 0.657)
        }
      }
      ledge(f, x - 3.44, (h + 3.534) * 0.5, 1.727, 0.246, h - 3.53, 1.728, sand, 27)
    })
  } else {
    row(7, w - 0.452, (x, i) => {
      const core = i === 2
      if (core) ledge(f, x, h * 0.558, 0.742, 3.277, h * 0.88, 0.739, 0xab946c, 27)
      if (!busy(x, 1.237)) shop(f, x, 2.221, 2.855, i + 2, 0x958260)
      for (let j = 0; j < 5; j++) {
        const y = 3.614 + step * j
        const open = i === 4 || i === 1
        casement(
          f,
          x,
          y + (open ? 0.183 : 0.69),
          core ? 1.131 : 1.564,
          open ? 2.32 : 1.581,
          core ? 0.79 : 0.123,
          i + j,
          core || i === 5 ? iron : chalk,
        )
        if (core) ledge(f, x, y + 0.044, 0.797, 3.249, 0.104, 0.347, brass)
        if (open) lattice(f, x, y + 0.11, 2.48, 1.383, 0x7d5d48)
        if (i === 5 && j % 2 === 0) ac(f, x - 1.227, y + 1.36, 0.685)
      }
    })
    ledge(f, 0, 3.089, 1.533, 5.894, 0.184, 1.517, 0xd2c099, 25)
    for (const s of sides) ledge(f, s * 2.496, 1.524, 0.671, 0.341, 3.138, 0.623, 0xb08b64, 27)
  }
  ledge(f, 0, h - 0.178, high ? 2.317 : 1.475, w, 0.281, high ? 2.314 : 1.464, 0xc4b59b)
}
function flats(b, k, f, w, h, grade, busy) {
  const yellow = b.id === 31663183,
    long = b.id === 217810463
  const count = long ? 14 : yellow ? 12 : 10
  const step = (h - 3.641) / (long ? 3 : 4)
  const tone = yellow ? 0xe5cd94 : long ? 0xc79083 : 0xaf6c56
  const width = (w - 0.37) / count
  f.panel(0, -0.48, h, 0.042, w, tone, 27)
  f.panel(0, -0.53, yellow ? 0.91 : 1.284, 0.075, w, yellow ? 0xbda988 : 0x796661, 27)
  row(count, w - 0.37, (x, i) => {
    const stair = yellow && (i === 2 || i === 9)
    if (!busy(x, 1.214)) {
      if ((long && i < 6) || (!long && i === count - 2)) shop(f, x, 2.563, 2.873, i, iron)
      else {
        casement(f, x, 1.146, 1.782, 1.769, 0.117, i, linen)
        bars(f, x, 1.07, 1.85, 1.847, yellow ? iron : 0x493632)
      }
    }
    const balcony = long
      ? [3, 4, 9, 10].includes(i)
      : yellow
        ? [0, 1, 4, 5, 7, 10, 11].includes(i)
        : [0, 3, 4, 6, 9].includes(i)
    if (stair) {
      for (const s of sides)
        ledge(f, x + s * 0.524, (h + 3.664) / 2, 0.172, 0.159, h - 3.698, 0.157, 0xae7854, 27)
    }
    for (let n = 0; n < (long ? 3 : 4); n++) {
      const y = 3.641 + step * n
      if (stair) {
        casement(f, x, y + 0.115, 0.734, 2.873, 0.124, n, 0x43546a)
      } else if (balcony) {
        const close = (i * 2 + n * 3) % 5 < 2
        const z = 1.061 + 0.129 * ((i + n) % 3)
        const shade = close ? [0xc3a28e, 0xcfc3a6, 0xbababc, 0xd9d0bd][(i + n) % 4] : long ? 0xcb9b4b : tone
        if (close) ledge(f, x, y + step * 0.499, z - 0.08, width, step, z - 0.082, shade, 24)
        casement(
          f,
          x,
          y + (close ? 0.914 : 0.201),
          close ? width - 0.389 : 1.952,
          close ? 1.922 : 2.341,
          close ? z - 0.04 : 0.117,
          n + i,
          close || i % 2 === 1 ? linen : iron,
        )
        ledge(f, x, y, z + 0.013, width, 0.166, z, 0xab8f77, 27)
        if (!close) {
          if (i % 3 === 0) balustrade(f, x, y + 0.104, z, width - 0.044, iron, 0.872)
          else ledge(f, x, y + 0.523, z, width - 0.015, 0.951, 0.147, shade, 27)
        }
        if (n === 2 && i % 3 === 1) dish(f, x - 0.818, y + 1.056, z + 0.42)
      } else {
        casement(f, x, y + 0.679, 1.713, 1.996, 0.128, n + i, (i + n) % 3 ? chalk : 0x845843)
        if ((i + n) % 3 === 1) ac(f, x + 0.753, y + 0.314, 0.547)
      }
    }
  })
  if (long) ledge(f, -w * 0.263, 3.183, 1.614, 9.658, 0.231, 1.523, 0x395a52, 25)
  if (!long)
    for (const x of yellow ? [-10.37, 3.12, 11.61] : [-9.82, 11.06]) {
      ledge(f, x, 2.859, 1.326, 2.591, 0.162, 1.323, yellow ? 0x43628c : 0x714034)
      if (!yellow)
        for (let i = 0; i < 3; i++)
          ledge(f, x, 0.079 + 0.141 * i, 1.107 - 0.28 * i, 2.24, 0.162, 1.131 - 0.28 * i, ash, 27)
    }
  ledge(f, 0, h - 0.125, 0.45, w, 0.231, 0.44, ash)
}
const studies = new Map([
  [220423851, [[4, 5], twentyTwo]],
  [536069917, [[3], income]],
  [476252651, [[1], income]],
  [31663183, [[1], flats]],
  [472289716, [[7], littleShop]],
  [31857058, [[1], flats]],
  [31857029, [[3], coral]],
  [217810462, [[9], corner]],
  [217834462, [[0], junction]],
  [662370477, [[0], junction]],
  [217810463, [[9], flats]],
  [217810464, [[1], courtBlock]],
  [31859030, [[3], courtBlock]],
])
export function hanraStudy(b, k) {
  const choice = studies.get(b.id)
  return choice?.[0].includes(k) ? choice[1] : null
}
