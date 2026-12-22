import { type } from './amiryanSquare.js'
import { band, ledge, row, sides, linen } from './amiryanStone.js'
import { flowerStalls } from './amiryanPlan.js'

// This frame is centred at the street end of the path to the school.
// Keep the flowers in the same stone batch as the cabinets and fence.
const graphite = 0x35393c
function pail(f, x, y, z, i) {
  const pal = [0xf7d5a9, 0xee5953, 0xffca46, 0xe288a6, 0xfffbdd, 0xaf274d]
  const pt = (j, r, v) => [x + r * Math.cos((j * Math.PI) / 4), y + v, z + r * Math.sin((j * Math.PI) / 4)]
  for (let j = 0; j < 8; j++) {
    f.quad(
      [pt(j, 0.11, 0), pt(j + 1, 0.11, 0), pt(j + 1, 0.169, 0.436), pt(j, 0.169, 0.436)],
      21,
      i % 4 ? linen : 0x98887c,
      null,
      0.61,
    )
    f.quad(
      [pt(j, 0.104, 0.407), pt(j + 1, 0.104, 0.407), pt(j + 1, 0.198, 0.675), pt(j, 0.198, 0.675)],
      21,
      j % 2 ? 0x416234 : 0x678044,
    )
    const [a, b, c] = pt(j, 0.132, 0.697 + 0.073 * Math.sin(i + j * 1.147))
    const color = pal[(i + (j === 2 ? 1 : 0)) % pal.length]
    for (const s of sides)
      f.quad(
        [
          [a - 0.055, b - 0.049, c - 0.043 * s],
          [a + 0.057, b - 0.069, c + 0.043 * s],
          [a + 0.082, b + 0.046, c + 0.071 * s],
          [a - 0.083, b + 0.064, c - 0.081 * s],
        ],
        21,
        color,
        null,
        0.56,
      )
  }
}
export function flowerCourt(f) {
  // Paving continues through the opening in the railings to the doors.
  for (let j = 0; j < 13; j++)
    ledge(f, 0, 0.057, -0.52 - 0.951 * j, 3.24, 0.062, 0.94, j % 2 ? 0xb7a293 : 0xbca79b, 1)
  for (const [x, z, w, d] of flowerStalls) {
    const front = z + d / 2
    ledge(f, x, 1.309, front - 0.411, w, 2.637, d - 0.411, graphite)
    ledge(f, x, 2.694, front + 0.167, w + 0.12, 0.221, d + 0.267, 0x373c47)
    ledge(f, x, 0.146, front + 0.043, w, 0.297, d + 0.038, 0x5f5757)
    for (const s of sides)
      ledge(f, x + s * (w / 2 - 0.056), 1.446, front + 0.045, 0.118, 2.419, 0.512, graphite)
    if (w < 2) {
      f.panel(x, 0.09, 2.496, front - 0.08, w - 0.156, 0xc4bdc3, 29.2)
      band(f, x + 0.417, 1.14, front - 0.018, 0.046, 0.612, linen)
    } else {
      f.panel(x, 0.279, 2.532, front - 0.377, w - 0.17, 0x9d98a0, 29.2)
      band(f, x, 2.454, front - 0.277, w - 0.121, 0.046, 0xf5cf9d)
      ledge(f, x, 1.353, front - 0.072, w - 0.15, 0.084, 0.345, graphite)
      for (let j = 0; j < 2; j++)
        row(
          9,
          w - 0.183,
          (u, i) => pail(f, u, j ? 1.389 : 0.318, front - 0.209, i + j * 3 + (x < -10 ? 2 : 0)),
          x,
        )
      row(2, w - 0.103, (u) => f.panel(u, 0.294, 2.645, front, 0.044, 0x514d48, 21), x)
    }
  }
  for (const s of sides) {
    const x = s * 9.754
    ledge(f, x, 0.374, -5, 15.82, 0.791, 0.422, 0xa27660, 1)
    row(
      6,
      18.53,
      (u) => {
        ledge(f, u, 1.005, -4.885, 0.361, 2.014, 0.598, 0xb38060, 1)
        ledge(f, u, 2.044, -4.815, 0.457, 0.14, 0.723, 0xd3af86)
      },
      x,
    )
    row(70, 15.782, (u) => f.panel(u, 0.784, 1.851, -5.121, 0.047, graphite, 21), x)
    for (const y of [0.932, 1.709]) band(f, x, y, -5.098, 15.75, 0.067, graphite)
  }
  ledge(f, 3.446, 1.329, -4.809, 2.546, 0.889, 0.116, 0x544036)
  type(f, 3.446, 1.331, -4.714, 2.432, 0.714, 'Ե. ՉԱՐԵՆՑԻ ԱՆՎԱՆ', '#ffe3a6', 'Դ Պ Ր Ո Ց   №  6 7')
  for (const x of [-16.29, -6.48, 5.464, 13.718]) {
    for (const s of sides) ledge(f, x + s * 0.592, 0.498, -7.134, 1.202, 0.962, 1.723, 0x546338)
  }
}
export function shopLetters(f) {
  type(f, 5.85, 3.133, 1.126, 2.683, 0.711, 'SAS', '#f84034')
  type(f, 0, 15.336, 0.121, 9.687, 1.494, 'A M I O   B A N K', '#afe3cc')
}

// Distinctive signs seen on the July street photographs. These remain
// outside the retail lookup so no mapped restaurant or shop is replaced.
export function bankMark(f) {
  type(f, 0, 16.291, 0.604, 4.631, 1.79, 'AEB', '#eff0ec')
}
export function byblosMark(f) {
  type(f, -3.583, 3.345, 0.818, 6.744, 0.591, 'ԲՅԲԼՈՍ ԲԱՆԿ', '#f2eee1')
  type(f, 3.676, 3.345, 0.818, 6.926, 0.584, 'BYBLOS BANK', '#f2eee1')
}
export function instituteStores(f) {
  for (const x of [-4.212, 3.024]) type(f, x, 2.949, 0.381, 4.295, 0.489, 'ARMENIA WINE', '#f2e6bf')
}
export function chess(f) {
  for (const x of [-4.832, 4.854])
    type(f, x, 3.156, 0.403, 7.964, 0.525, x < 0 ? 'ՇԱԽՄԱՏԻ ՏՈՒՆ' : 'CHESS STORE', '#efe3c7')
}
