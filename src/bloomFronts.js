import { band, ledge, row, sides, opening, linen, iron } from './amiryanStone.js'
import { wall } from './assemblyFronts.js'
import { hallStairs } from './koghPlan.js'
import { ac } from './amiryanWest.js'

const ash = 0x827d72,
  brass = 0xbe9057,
  dark = 0x342826
function shutter(f, x, y, w, h) {
  band(f, x, y + h / 2, 0.066, w, h, 0x353937)
  row(Math.ceil(w / 0.14), w, (u, i) => band(f, u, y + h / 2, 0.077, 0.089, h, i % 2 ? 0x81827d : 0x616461), x)
  for (const t of [0.08, 0.51, 0.93]) band(f, x, y + t * h, 0.094, w, 0.058, iron)
}

function coffee(b, k, f, w, h, g) {
  wall(f, w, h, g, 0x766f65, 27.21)
  if (k !== 3) {
    if (k === 2) {
      shutter(f, -w * 0.25, g(0), w * 0.416, 2.36)
      band(f, w * 0.215, 1.78, 0.079, 1.66, 0.63, iron)
      for (let j = 0; j < 6; j++) band(f, w * 0.215, 1.53 + j * 0.098, 0.091, 1.63, 0.038, ash)
    }
    return
  }
  const y = g(0)
  band(f, -0.26, y + 1.52, 0.048, 5.08, 3.08, dark)
  shutter(f, 2.53, y, 0.582, 2.91)
  // Timber doors, long low transom, the pale counter behind the display.
  for (const [x, width, lo] of [
    [-1.845, 1.64, 0.63],
    [-0.55, 0.818, 0.21],
    [0.218, 0.54, 0.21],
    [1.378, 1.496, 0.63],
  ]) {
    const display = width > 1
    f.panel(x, y + lo, y + 2.41, 0.077, width, 0xffdfa3, display ? 31 : 19, display ? 0.93 : 0.54)
    if (display) {
      row(
        9,
        width,
        (u, i) => {
          band(f, u, y + 1.88, 0.082, 0.019, 1.043, 0xe9b776)
          if (i % 2) band(f, u, y + 1.412, 0.113, 0.103, 0.194, 0x846247)
        },
        x,
      )
      band(f, x, y + 2.339, 0.086, width, 0.075, 0xf1c58c)
    }
    band(f, x, y + lo + 0.35, 0.09, width, 0.7, 0xc1844b)
    row(Math.ceil(width / 0.087), width, (u) => band(f, u, y + lo + 0.35, 0.095, 0.016, 0.7, 0xe8b479), x)
    band(f, x, y + lo + 0.73, 0.115, width, 0.076, 0xffdd98)
    for (const s of sides) ledge(f, x + (s * width) / 2, y + 1.29, 0.157, 0.101, 2.52, 0.102, dark)
    for (const t of [lo, 2.45]) band(f, x, y + t, 0.144, width, 0.092, dark)
  }
  ledge(f, -0.246, y + 1.233, 0.239, 0.042, 0.53, 0.111, iron)
  ledge(f, -0.24, y + 0.038, 0.42, 1.727, 0.1, 0.416, ash)
  // Single pendant over the door.
  band(f, -0.51, y + 2.21, 0.119, 0.021, 0.412, iron)
  band(f, -0.51, y + 2.004, 0.127, 0.212, 0.13, 0xffe6a5)
  for (const side of [-1, 1]) {
    const x = side < 0 ? -1.849 : 1.411
    band(f, x, y + 0.907, 0.149, 0.282, 0.52, 0x97a191)
    for (let i = 0; i < 7; i++) {
      const u = x + (i - 3) * 0.092,
        top = y + 1.43 + Math.sin(i * 2) * 0.186
      band(f, u, (y + 1 + top) / 2, 0.165, 0.03, top - y - 1, 0x496634)
      const petal = [0xc44447, 0xeeac39, 0xffefd2][i % 3]
      band(f, u, top, 0.18, 0.107, 0.085, petal)
      band(f, u, top, 0.183, 0.071, 0.131, petal)
      band(f, u, top, 0.186, 0.028, 0.035, 0xffd897)
      band(f, u + 0.03, top - 0.12, 0.171, 0.095, 0.042, 0x6e8c4f)
    }
  }
  ledge(f, -0.29, y + 2.702, 0.881, 5.144, 0.274, 0.87, 0x292421)
  band(f, -0.29, y + 2.596, 0.893, 5.103, 0.032, brass)
  // Shallow standing seam canopy.
  const seam = (x, wid, z, col) =>
    f.quad(
      [
        [x - wid / 2, y + 2.84, 0.906],
        [x + wid / 2, y + 2.84, 0.906],
        [x + wid / 2, h, z],
        [x - wid / 2, h, z],
      ],
      21,
      col,
    )
  seam(-0.29, 5.17, 0.05, 0x81898b)
  row(19, 5.154, (x) => seam(x, 0.035, 0.128, 0x555d60), -0.29)
}
function power(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xd88b58, 1)
  band(f, 0, 0.138, 0.055, w, 0.344, 0x795244)
  if (k === 0) {
    const x = -w * 0.27
    ledge(f, x, 1.161, 0.129, 1.724, 2.362, 0.117, 0x76635a)
    for (const s of sides) band(f, x + 0.408 * s, 1.122, 0.138, 0.798, 2.235, 0xb4a696)
    // Old switchgear and conduit run above the tuff wall.
    for (const [u, r, t] of [
      [-5.89, 1.007, 1.59],
      [-1.504, 0.94, 1.443],
      [-0.409, 0.865, 1.341],
      [0.923, 1.41, 1.672],
    ]) {
      ledge(f, u, t / 2, 0.289, r, t, 0.246, 0x8a8d8b)
      band(f, u, t * 0.5, 0.297, r - 0.088, t - 0.115, 0xbabbb1)
      for (let j = 0; j < 4; j++) band(f, u, t * 0.81 - j * 0.068, 0.306, r * 0.62, 0.031, iron)
      band(f, u, t * 0.42, 0.308, 0.169, 0.158, 0xdba32e)
      band(f, u, (t + 3.29) / 2, 0.202, 0.062, 3.29 - t, iron)
    }
    for (let i = 0; i < 3; i++) band(f, -1.19, 3.11 + i * 0.079, 0.213, 10.5, 0.037, iron)
  } else {
    row(Math.max(1, Math.floor(w / 4.7)), w, (x) => {
      band(f, x, 2.76, 0.059, 1.05, 0.487, iron)
      for (let j = 0; j < 5; j++) band(f, x, 2.57 + j * 0.09, 0.073, 1.05, 0.028, ash)
    })
  }
}

// 47A. Preserve all four mapped doors. The yard façade has continuous
// pale spandrels and different frames across the glazed-in balconies.
function tower(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, 0xd1c8bc, 27.24)
  const step = h / 12,
    paint = [linen, 0xe4d7c0, 0x887469, 0xb7aa99, 0xf5eadc]
  for (let level = 0; level < 12; level++) {
    const y = level * step
    band(f, 0, y + 0.106, 0.058, w, 0.138, 0x786e63)
    row(20, w, (x, j) => {
      const key = level * 13 + j * 7 + j * level
      if (!level && busy(x, 1.398)) return
      const end = j % 5 === 2,
        lo = y + (level === 0 ? 0.97 : 0.8 + (key % 3) * 0.099),
        wide = end ? 1.95 : 2.824,
        mid = (lo + y + 2.87) / 2
      const frame = paint[key % paint.length]
      f.panel(x, lo, y + 2.87, 0.083, wide, key % 6 === 1 ? 0x717579 : 0xa4acb0, 6 + (key % 6), 0.71)
      for (let i = -1; i <= 1; i++)
        band(f, x + i * (wide - 0.051) * 0.5, mid, 0.105, 0.054, y + 2.88 - lo, frame)
      if (key % 3) band(f, x, y + 2.413, 0.11, wide, 0.049, frame)
      if (!level) row(12, wide, (u) => band(f, u, mid, 0.174, 0.036, 1.936, 0x746253), x)
      if (level > 0 && key % 8 === 2) ac(f, x + 0.676, y + 0.56)
    })
    if (level > 0)
      row(4, w, (x) => {
        ledge(f, x, y + 0.426, 0.267, w / 4 - 0.05, 0.811, 0.237, level % 3 ? 0xd0c8b9 : 0xc9beaa, 27.23)
      })
  }
  for (const door of b.profile.entrances || []) {
    if (door.edge !== k) continue
    ledge(f, door.offset, 2.873, 0.721, 2.56, 0.133, 0.72, 0x49423c)
    band(f, door.offset + 1.175, 1.722, 0.22, 0.397, 0.31, 0xa77045)
  }
}

// Koghbatsi 69. The street photograph shows three large fanlights,
// two vertical window strips and a stepped panel high over the stairs.
function hall(b, k, f, w, h, g) {
  const red = 0xee995b
  wall(f, w, h, g, red, 1)
  band(f, 0, 0.327, 0.062, w, 0.69, 0x705349)
  if (k === 1) {
    const span = w * 0.184,
      r = span * 0.448
    for (const s of [-1, 0, 1]) {
      const x = s * span
      opening(f, x, 0.626, 3.821, r, 2.507, 0.35, 0.196, red, 0.259, 0x6995ab)
      if (s === 0) {
        band(f, 0, 2.017, 0.126, r * 2, 2.79, 0x241a18)
        for (const side of sides) {
          band(f, side * 1.41, 2.05, 0.145, 1.56, 2.78, 0x3b4249)
          band(f, side * 0.596, 2, 0.163, 0.072, 2.62, 0xb69571)
          ledge(f, side * (r + 0.245), 0.458, 2.104, 0.478, 0.922, 2.06, ash)
          band(f, side * (r + 0.245), 0.703, 2.121, 0.396, 0.38, 0x345a7c)
        }
        const { count, depth, run, rise, width } = hallStairs
        for (let j = 0; j < count; j++)
          ledge(f, 0, (j + 0.5) * rise, depth - j * run, width, rise, depth - j * run - 0.04, ash)
      } else {
        f.panel(x, 0.681, 3.182, 0.109, r * 2 - 0.045, 0xc4e4df, 28, 0.95)
        for (const j of [-1, 0, 1]) {
          band(f, x + j * 1.607, 1.877, 0.123, 1.504, 2.245, 0xe3dec6)
          band(f, x + j * 1.607, 2.399, 0.135, 1.504, 0.297, 0x547692)
          for (let i = 0; i < 4; i++) band(f, x + j * 1.607, 2.052 - i * 0.233, 0.132, 1.082, 0.089, 0x93a9b7)
        }
        band(f, x, 3.075, 0.167, r * 2 - 0.04, 0.235, 0xe5dbbd)
      }
      for (const j of [-1, 0, 1]) band(f, x + j * r * 0.5, 4.65, 0.172, 0.072, j ? 2.521 : 3.285, iron)
      band(f, x, 3.409, 0.173, 2 * r, 0.317, 0x99572b)
    }
    for (const side of sides) {
      const x = w * 0.337 * side
      band(f, x, 8.34, 0.079, 1.51, 10.63, 0x643625)
      for (let i = 0; i < 4; i++) {
        f.panel(x, 3.146 + i * 2.622, 5.263 + i * 2.622, 0.107, 1.184, 0x94a4ae, 6 + i, 0.81)
        band(f, x, 4.234 + i * 2.622, 0.115, 1.18, 0.051, iron)
      }
      for (const u of [-0.72, 0.72]) band(f, x + u, 8.34, 0.14, 0.086, 10.63, brass)
      band(f, side * 0.473 * w, 8.18, 0.152, 0.114, 10.72, brass)
      band(f, side * 0.336 * w, 13.511, 0.152, 0.27 * w, 0.12, brass)
      ledge(f, side * 9.536, 2.24, 0.152, 0.758, 0.923, 0.118, brass)
    }
    ledge(f, 0, 9.191, 0.146, w * 0.236, 4.663, 0.124, 0xbb724a, 1)
    ledge(f, 0, 11.976, 0.153, w * 0.334, 2.37, 0.141, 0xc58557, 1)
    for (const s of [-1, 0, 1])
      opening(f, s * w * 0.122, 11.365, 12.684, 0.573, 0.55, 0.32, 0.13, red, 0.115, 0x3f4b51)
    for (const s of sides) {
      for (const y of [7.771, 10.023]) band(f, s * 2.211, y, 0.186, 1.042, y < 8 ? 0.974 : 2.188, 0x423435)
      opening(f, s * 0.737, 8.465, 9.155, 0.637, 0.513, 0.31, 0.115, brass, 0.102, red)
      for (let j = 0; j < 5; j++) {
        const x = s * (0.321 + j * 0.602)
        band(f, x, 10.08, 0.214, 0.294, 0.493, 0x905236)
        band(f, x, 10.138, 0.236, 0.475, 0.12, 0xd89456)
      }
    }
  } else {
    for (const s of sides) band(f, s * w * 0.414, 5.14, 0.065, 0.096, 10.028, 0x95603e)
    if (k === 3) {
      row(9, w * 0.964, (x) => {
        band(f, x, 1.351, 0.086, w * 0.106, 2.722, 0x423331)
        row(8, w * 0.104, (u) => band(f, u, 1.35, 0.115, 0.028, 2.691, 0x74544a), x)
      })
      ledge(f, 0, 2.788, 0.728, w * 0.977, 0.097, 0.706, 0x524337)
    }
    row(k === 3 ? 6 : 4, w * 0.814, (x, i) => {
      f.panel(x, 5.1, 7.113, 0.067, 0.756, 0x666e73, 6 + (i % 4), 0.53)
      band(f, x, 6.55, 0.089, 0.76, 0.069, iron)
    })
  }
}
export function bloomStudy(b, k) {
  switch (b.id) {
    case 1561760939:
      return coffee
    case 1462174583:
      return power
    case 49770043:
      return k === 0 ? tower : null
    case 33292769:
      return hall
  }
}
