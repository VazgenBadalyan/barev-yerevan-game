// Local metres above each frontage. Keep the mapped doors and shop signs
// in their existing slots, including where a single wall changes material.
import { band, ledge, row, opening, balustrade, sides, linen, iron, casement } from './amiryanStone.js'
import { ac, cornice, lattice, dish } from './amiryanWest.js'

const walls = new Map([
  [473409341, [1]],
  [473409342, [0, 1, 2, 3, 4, 5, 6]],
  [217834439, [0, 1]],
  [473403654, [0]],
  [473403655, [1]],
  [473403656, [1]],
  [137377158, [1]],
  [31662732, [0, 1, 2]],
  [217834452, [3, 4]],
])
export const streetWall = (b, k) => walls.get(b.id)?.includes(k) && (b.id !== 473409342 || b.pts.length === 8)
const sash = 0x683e2d,
  caramel = 0xe7ba79,
  green = 0x658278,
  rock = 0x7a7262
function round(f, x, y, w, h, seed, c = 0xb58060, z = 0.23, paint = linen) {
  const r = w * 0.5,
    s = y + h - r * 0.72
  opening(f, x, y, s, r, r * 0.72, z, 0.127, c, 0.127, 0x3c3538)
  casement(f, x, y, w - 0.076, s - y, z - 0.092, seed, paint, 0x889098)
  band(f, x, s + r * 0.268, z - 0.051, 0.054, r * 0.556, paint)
}
function balcony(f, x, y, w, d = 0.86, paint = iron) {
  lattice(f, x, y, w, d, paint)
}
function doors(f, x, y, w, h, tone) {
  f.panel(x, y, y + h, 0.127, w, 0x302726, 21)
  for (const s of sides) {
    const u = x + s * w * 0.243
    f.panel(u, y + 0.042, y + h - 0.04, 0.14, w * 0.465, tone, 21)
    f.panel(u, y + h * 0.411, y + h - 0.21, 0.153, w * 0.367, 0x828b8d, 7)
    band(f, u - s * w * 0.131, y + 0.949, 0.17, 0.07, 0.232, 0xd9b579)
  }
}
// The three-storey engine bays face the forecourt. The strong piers
// between sets of three lights continue to the roof.
function engineBays(f, w, h, grade) {
  const count = 7,
    span = w / count,
    stone = 0xcaba91
  f.panel(0, -0.201, h, 0.035, w, 0xc5af85, 1)
  row(count, w, (x, i) => {
    const lo = grade(x)
    const gate = i < 3
    const width = span - 0.98
    f.panel(x, lo - 0.125, 3.36, 0.066, width, gate ? 0x231e1b : 0x403c3b, 21)
    if (gate) {
      for (let j = 0; j < 6; j++) band(f, x, 2.923 + j * 0.067, 0.114, width, 0.045, 0x524e48)
      for (const s of sides)
        ledge(f, x + s * (width * 0.5 - 0.043), 1.633, 0.234, 0.129, 3.479, 0.181, 0x938678)
      f.panel(x, lo, lo + 0.183, 0.111, width, 0x776e63, 21)
    } else {
      row(8, width, (u, j) => {
        f.panel(
          x + u,
          lo + 0.101,
          3.231,
          0.096,
          width / 8 - 0.025,
          j < 2 ? 0xa3a18f : 0x79796a,
          6 + (j % 6),
          0.58,
        )
        f.panel(x + u + width / 16, lo, 3.34, 0.133, 0.065, 0x9e937f, 21)
      })
      band(f, x, 1.026, 0.144, width, 0.075, stone)
    }
    for (let j = 0; j < 2; j++) {
      const y = 4.259 + j * 3.087
      row(3, width * 0.842, (u, k) => {
        f.panel(x + u, y, y + 1.935, 0.084, width * 0.253, 0x302b2a, 21)
        f.panel(x + u, y + 0.041, y + 1.885, 0.096, width * 0.222, 0x766867, 6 + ((i + j + k) % 6), 0.49)
        band(f, x + u, y + 1.373, 0.126, width * 0.241, 0.073, 0x897360)
      })
      ledge(f, x, y - 0.057, 0.285, width * 0.903, 0.151, 0.244, stone, 1)
      if (!j) {
        f.panel(x, y - 0.536, y - 0.151, 0.137, width * 0.819, 0xab9879, 1)
        row(12, width * 0.818, (u) => band(f, x + u, y - 0.331, 0.169, 0.045, 0.351, stone))
      }
    }
  })
  for (let i = 0; i <= count; i++) {
    const x = (w - 0.552) * (i / count - 0.5)
    ledge(f, x, h / 2 - 0.13, 0.264, 0.598, h - 0.31, 0.247, stone, 1)
    for (const y of [3.474, h - 0.688]) ledge(f, x, y, 0.396, 0.91, 0.252, 0.307, 0xc9b596, 1)
  }
  ledge(f, 0, 3.481, 0.345, w, 0.217, 0.317, 0xb99e72)
  cornice(f, w, h, 0xb29c79)
}
// Nalbandyan 13. The oculus and paired windows sit inside one tall
// blind arch. The smaller heads on the top row follow the corner.
function medallion(f, x, y, r) {
  for (let i = 0; i < 20; i++) {
    const pt = (j, w, z) => [x + w * Math.cos((j * Math.PI) / 10), y + w * Math.sin((j * Math.PI) / 10), z]
    f.quad(
      [pt(i, r, 0.169), pt(i + 1, r, 0.169), pt(i + 1, r + 0.134, 0.181), pt(i, r + 0.134, 0.181)],
      1,
      0xb18c78,
    )
    f.quad([[x, y, 0.124], pt(i, r, 0.126), pt(i + 1, r, 0.126), [x, y, 0.124]], 21, 0x45352c)
  }
  for (const s of [-1, 1]) band(f, x + s * 0.121, y, 0.151, 0.043, 1.754 * r, 0x946046)
}
function thirteen(f, k, w, h, grade, busy) {
  const tint = 0xaa705d
  f.panel(0, -0.29, h, 0.03, w, 0xa36f60, 1)
  f.panel(0, -0.29, 0.44, 0.07, w, 0x695652, 1)
  cornice(f, w, h, 0xbb8971)
  ledge(f, 0, h - 3.611, 0.265, w, 0.183, 0.21, 0x8d624d, 1)
  row(5, w - 0.795, (x, i) => round(f, x, h - 3.207, 1.235, 2.056, i, 0xb48169, 0.245, sash))
  if (k === 0) {
    const wide = 2.639
    opening(f, 0, 0.236, 7.732, wide, 1.922, 0.266, 0.281, 0xa67459, 0.204, 0x985d4a)
    f.panel(0, 0.319, 7.735, 0.091, wide * 2 - 0.02, 0xa77a66, 1)
    medallion(f, 0, 8.445, 0.589)
    for (const s of sides) {
      const x = s * w * 0.34
      for (let j = 0; j < 2; j++) {
        const y = 4.002 + 3.019 * j
        if (!j) casement(f, x, y, 1.133, 1.699, 0.146, j + 4, sash)
        else round(f, x, y, 1.144, 1.977, j, 0xaa6c52, 0.214, sash)
        ac(f, s * (j ? 3.611 : 6.551), y + 0.977, 0.544)
      }
      if (!busy(x, 0.68)) casement(f, x, 0.892, 1.154, 1.78, 0.139, 1, sash)
      round(f, s * 0.837, 4.791, 1.194, 2.192, 3, 0xaf7963, 0.275, sash)
      ac(f, s * 3.767, 2.543, 0.532)
    }
    if (!busy(0, 1.465)) {
      doors(f, 0, grade(0), 2.388, 2.695, 0x754124)
      ledge(f, 0, 2.779, 0.488, 2.984, 0.14, 0.427, 0x906f59)
      band(f, 0, 3.24, 0.153, 1.433, 0.312, 0x725a3f)
    }
    ledge(f, 0, h + 0.609, 0.077, 0.05, 1.451, 0.06, 0x534a46)
    for (const [j, c] of [0xcd302d, 0x325997, 0xf19d27].entries()) {
      const y = h + 1.302 - j * 0.164
      f.quad(
        [
          [0, y, 0.062],
          [-0.411, y - 0.076, 0.154],
          [-0.411, y - 0.248, 0.154],
          [0, y - 0.174, 0.061],
        ],
        21,
        c,
      )
      f.quad(
        [
          [-0.411, y - 0.076, 0.154],
          [-0.737, y - 0.253, 0.116],
          [-0.737, y - 0.421, 0.116],
          [-0.411, y - 0.248, 0.154],
        ],
        21,
        c,
      )
    }
  } else {
    row(5, w - 0.746, (x, i) => {
      if (!busy(x, 0.805)) casement(f, x, 0.872, 1.242, 1.932, 0.119, i, sash)
      casement(f, x, 4.018, 1.26, 1.937, 0.116, i + 2, sash)
      round(f, x, 6.989, 1.198, 1.987, i, tint, 0.229, sash)
      if (i % 2 === 0) ac(f, x + 0.99, 2.491, 0.589)
    })
  }
}
// Ochre corner and the longer section facing the opposite pavement.
export function ochre(f, w, h, grade, busy, corner = false, short = false) {
  const n = short ? 2 : Math.round(w / 3.379),
    step = w / n
  const stone = 0xe0a156,
    rim = 0xd58d46
  f.panel(0, -0.275, h, 0.029, w, stone, 1)
  f.panel(0, -0.275, 3.003, 0.051, w, 0x7b7165, 22)
  ledge(f, 0, 3.071, 0.227, w, 0.148, 0.214, 0x726250)
  ledge(f, 0, h - 6.969, 0.281, w, 0.139, 0.264, 0x92613a)
  cornice(f, w, h, 0xe2a85e)
  row(n, w, (x, i) => {
    const trim = i % 3 ? 0xcebba5 : 0x78594d
    const gate = corner || (short ? false : i >= n - 2 && n <= 10)
    const y = grade(x)
    if (!busy(x, Math.min(1.419, step * 0.38))) {
      if (gate) {
        const r = Math.min(1.253, step * 0.383)
        opening(f, x, y, 1.974, r, 0.894, 0.224, 0.195, 0x6f6b5b, 0.155, 0x325348)
        if (i % 2 === 0) doors(f, x, y, r * 1.914, 2.069, 0x58765e)
        else {
          for (let j = -3; j <= 3; j++) band(f, x + j * 0.265, 1.188, 0.16, 0.041, 2.467, 0x313b33)
          band(f, x, 1.667, 0.19, r * 2, 0.063, 0x262d24)
        }
      } else {
        casement(f, x, 0.751, 1.345, 1.71, 0.115, i, trim)
        for (let j = -3; j <= 3; j++) band(f, x + j * 0.193, 1.585, 0.181, 0.038, 1.743, 0x524e45)
      }
    }
    const upper = h - 6.769
    for (let j = 0; j < (upper > 9 ? 2 : 1); j++) {
      const y = 3.616 + j * 3.427
      const deck = (i + 2 * j) % 6 === 1 || i === n - 4
      casement(f, x, deck ? y - 0.39 : y, 1.298, deck ? 2.276 : 1.853, 0.127, j + i, trim)
      if (deck) balcony(f, x, y - 0.4, 1.933, 0.751, sash)
      if (i % 4 === j) ac(f, x - 0.988, y + 1.527)
    }
    const pair = short || corner || (n <= 10 ? i >= n - 2 : i % 5 === 2 || i % 5 === 3)
    if (pair) {
      const r = Math.min(1.337, step * 0.397)
      opening(f, x, upper + 0.034, h - 2.272, r, 1.185, 0.267, 0.178, rim, 0.177, 0xad6f3f)
      round(f, x, h - 3.323, 1.317, 1.936, i, caramel, 0.309, sash)
      casement(f, x, upper + 0.286, 1.451, 2.105, 0.204, i + 1, sash)
      balcony(f, x, upper + 0.123, 2.127, 0.798, iron)
      for (const s of sides)
        ledge(f, x + s * (r + 0.046), upper + 1.636, 0.318, 0.156, 3.329, 0.227, 0xe1b36f, 1)
    } else {
      round(f, x, h - 3.137, 1.248, 1.875, i, caramel, 0.223, trim)
      casement(f, x, upper + 0.407, 1.238, 1.85, 0.109, i, trim)
      if (i % 3 === 1) ac(f, x + 0.996, upper + 1.473)
    }
  })
}
function fifteen(f, w, h, grade, busy) {
  const split = w * 0.444
  const a = (split - w) * 0.5
  f.panel(a, -0.29, h, 0.034, split, 0xa3765d, 1)
  ledge(f, a, h - 0.203, 0.406, split, 0.25, 0.384, 0xac7960)
  const red = w * 0.309,
    light = w - split - red
  const offset = split - w * 0.5
  f.panel(offset + red * 0.5, -0.29, h, 0.034, red, 0xd17c5c, 1)
  f.panel((w - light) / 2, -0.29, h, 0.034, light, 0xeee6d5, 1)
  ledge(f, a, h - 3.245, 0.224, split, 0.128, 0.204, 0x976549)
  row(5, split - 0.167, (x, i) => {
    const u = a + x,
      arch = i % 2 === 0
    if (!busy(u, arch ? 1.467 : 0.588)) {
      if (arch) {
        opening(
          f,
          u,
          grade(u),
          2.098,
          1.296,
          1.12,
          0.243,
          0.134,
          0xa17253,
          0.143,
          i === 2 ? 0x9aa887 : 0x486557,
        )
        f.panel(u, 0.022, 2.106, 0.129, 2.52, i ? green : 0xb6a391, i === 0 ? 13 : 21)
      } else doors(f, u, grade(u), 1.081, 2.825, 0x684f42)
    }
    for (let j = 0; j < 2; j++) {
      const deck = !arch && (j || i === 3),
        y = 3.71 + j * 3.344
      if (j) round(f, u, y + 0.111, 1.142, 2.239, i, 0xaf866c, 0.207, linen)
      else casement(f, u, y + (deck ? 0.095 : 0.41), 1.044, deck ? 2.212 : 1.849, 0.109, i, linen)
      if (deck) balcony(f, u, y + 0.019, 1.557, 0.646, 0xbeb8a3)
      if ((j && i === 3) || (!j && i === 1)) ac(f, u + 0.964, y + 1.938)
    }
    casement(f, u, 10.994, 1.141, 1.811, 0.124, i + 4, linen)
  })
  for (const [n, span, start, white] of [
    [3, red, offset, false],
    [3, light, offset + red, true],
  ]) {
    const u = start + span * 0.5
    ledge(f, u, h - 0.206, 0.403, span, 0.256, 0.396, white ? rock : 0x7a5944)
    f.panel(u, -0.23, white ? 3.165 : 0.466, 0.048, span, 0x776755, 22)
    row(n, span, (x, i) => {
      const t = u + x
      if (!busy(t, 1.26))
        casement(f, t, white ? 0.896 : 0.332, white ? 1.207 : 1.704, white ? 1.658 : 2.244, 0.154, i, sash)
      for (let j = 0; j < 3; j++) {
        const y = 3.446 + j * 3.24
        const deck = white ? i === 1 : i === 0 || i === 2
        casement(
          f,
          t,
          y + (deck ? 0.172 : 0.63),
          1.417,
          deck ? 2.432 : 1.774,
          0.152,
          i + j,
          white ? 0x65524c : 0x54362c,
        )
        if (deck) balcony(f, t, y + 0.138, 2.462, 0.824, iron)
      }
      if (i === 2) ac(f, t - 0.998, 9.165)
    })
  }
}
function seventeen(f, w, h, grade, busy) {
  f.panel(0, -0.236, h, 0.033, w, 0xeee3cd, 1)
  f.panel(0, -0.236, 3.475, 0.048, w, 0x827057, 22)
  ledge(f, 0, h - 3.318, 0.459, w, 0.173, 0.423, 0x916954)
  cornice(f, w, h, 0xcdc3ab)
  row(12, w, (x, i) => {
    const lo = grade(x)
    if (!busy(x, 1.445)) {
      if (i === 4 || i === 7) {
        doors(f, x, lo, 1.798, 2.78, 0x816647)
        ledge(f, x, 2.867, 0.745, 2.447, 0.176, 0.71, 0x9a4734)
      } else casement(f, x, 0.814, 1.16, 1.86, 0.132, i, iron)
    }
    if (i === 2 || i === 8) f.panel(x, 3.274, h - 2.789, 0.078, 1.886, 0xbf6f4c, 1)
    for (let j = 0; j < 4; j++) {
      const y = 3.463 + j * 3.169
      const deck = j !== 3 && (((i === 3 || i === 4) && j === 1) || i === 1 || i === 6 || i === 9 || i === 11)
      casement(
        f,
        x,
        deck ? y + 0.143 : y + 0.604,
        1.366,
        deck ? 2.391 : 1.76,
        0.143,
        i + 3 * j,
        j === 1 ? 0x806150 : 0x665346,
      )
      if (deck) balcony(f, x, y + 0.093, 2.745, 0.869, 0x5e5442)
      if (i === 4 && j === 0) ac(f, x + 0.974, y + 1.977)
    }
  })
}
function bays(f, w, h, floors, curved, grade, busy) {
  const paint = curved ? 0xd67b5d : 0x94645c
  f.panel(0, -0.35, h, 0.032, w, paint, 1)
  ledge(f, 0, h - 0.154, 0.401, w, 0.199, 0.354, 0x62443d)
  ledge(f, 0, 3.429, 0.319, w, 0.198, 0.305, 0x644c40)
  const d = (h - 3.57) / (floors - 1),
    n = curved ? 9 : Math.round(w / 4.411)
  row(n, w, (x, i) => {
    const width = w / n
    if (!busy(x, width * 0.44)) {
      if (curved) {
        f.panel(x, grade(x), 3.207, 0.132, width - 0.267, 0x847c74, 6 + (i % 6))
        band(f, x, 2.998, 0.183, width - 0.125, 0.573, 0x352e29)
        for (const s of [-1, 0, 1])
          band(f, x + s * (width - 0.319) * 0.5, 1.426, 0.173, 0.052, 2.776, 0x2f3132)
      } else casement(f, x, 0.732, 1.672, 1.821, 0.109, i, sash)
    }
    for (let j = 0; j < floors - 1; j++) {
      const y = 3.464 + j * d
      const wide = curved ? i % 3 !== 2 : i === 0 || i === 1 || i % 3 === 2
      if (wide) {
        const box = curved ? (i * 5 + j) % 7 !== 1 : i !== 0 && (j + i) % 4 === 1
        if (box) {
          const depth = 0.553 + 0.037 * ((i + 2 * j) % 5)
          ledge(f, x, y + d / 2, depth, width - 0.018, d - 0.045, depth - 0.02, paint, 1)
          row(4, width - 0.158, (a, k) => {
            f.panel(
              x + a,
              y + 0.75,
              y + d - 0.204,
              depth + 0.038,
              (width - 0.297) / 4 - 0.025,
              0x9d978c,
              6 + ((k + i + j) % 6),
              0.673,
            )
            band(f, x + a, y + d - 0.602, depth + 0.081, width * 0.24, 0.059, 0x685346)
          })
          if (i % 4 === j) ac(f, x + width * 0.398, y + 0.453, depth + 0.432)
        } else {
          f.panel(x, y + 0.127, y + d - 0.182, 0.064, width - 0.16, 0x41352e, 21)
          casement(f, x, y + 0.151, 1.804, d - 0.401, 0.095, i + j, linen)
          ledge(f, x, y + 0.037, 1.124, width, 0.144, 1.1, 0xc7a28a)
          if (curved) ledge(f, x, y + 0.456, 1.129, width, 0.806, 0.171, paint, 1)
          else balustrade(f, x, y + 0.15, 1.077, width - 0.23, 0xb6927a, 0.682)
        }
      } else casement(f, x, y + 0.725, 1.632, d - 1.069, 0.119, j, linen)
    }
    if (i % 4 === 2) dish(f, x + 0.766, h - 1.299, 0.813)
  })
}
// The towers in the map share one ID with two shorter wings. Preserve
// the height tag and distinguish the top storeys with a darker step.
function tower(f, k, w, h, grade, busy) {
  f.panel(0, -0.276, h, 0.034, w, 0xc9b081, 1)
  f.panel(0, -0.294, 3.291, 0.059, w, rock, 22)
  ledge(f, 0, h - 0.115, 0.213, w, 0.219, 0.135, 0x775f48)
  ledge(f, 0, 10.351, 0.533, w, 0.328, 0.495, 0x9e8868)
  if (w < 2.312) return
  const n = Math.max(1, Math.round(w / 3.581))
  row(n, w, (x, i) => {
    if (!busy(x, 0.86)) {
      if (i === 0 && k === 3) doors(f, x, grade(x), 1.623, 2.871, 0x554539)
      else casement(f, x, 0.952, 1.317, 1.75, 0.13, i, iron)
    }
    for (let j = 0; j < 2; j++) casement(f, x, 4.331 + j * 3.078, 1.642, 1.824, 0.118, i, iron)
  })
}
export function nalbandyanWall(b, k, f, w, h, grade, busy) {
  if (b.id === 473409341) engineBays(f, w, h, grade)
  else if (b.id === 473409342) tower(f, k, w, h, grade, busy)
  else if (b.id === 217834439) thirteen(f, k, w, h, grade, busy)
  else if (b.id === 473403654) fifteen(f, w, h, grade, busy)
  else if (b.id === 473403655) seventeen(f, w, h, grade, busy)
  else if (b.id === 473403656 || b.id === 217834452)
    bays(f, w, h, b.id === 473403656 ? 6 : 7, b.id === 473403656, grade, busy)
  else ochre(f, w, h, grade, busy, k === 1 && b.id === 31662732, k === 2)
}

export function watchStoreys(batch, pts, base) {
  for (const [i, a] of pts.entries()) {
    const d = pts[(i + 1) % pts.length],
      f = batch.edge([a.x, a.z], [d.x, d.z])
    f.panel(0, base - 0.08, base + 6.49, 0.005, f.width, 0xbca179, 1)
    for (const [y, z] of [
      [0.121, 0.317],
      [3.278, 0.193],
      [6.443, 0.338],
    ])
      ledge(f, 0, base + y, z, f.width + 0.06, 0.133, z - 0.005, 0x8e7557)
    row(i % 2 ? 1 : 2, f.width * 0.691, (x, j) => {
      casement(f, x, base + 0.728, 1.212, 1.385, 0.086, j, sash)
      if (i !== 0 || j === 0) casement(f, i === 0 ? 0 : x, base + 3.938, 0.916, 1.012, 0.095, j, iron)
    })
  }
  batch.frame(0, 0).quad(
    pts.map((p) => [p.x, base + 6.5, p.z]),
    21,
    0x84715a,
  )
}
