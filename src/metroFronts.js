// Isahakyan by the metro. The street side of the shop polygon turns
// repeatedly. Keep the order hatch off the mapped shop and public door.
import { band, ledge, row, iron, casement, sides } from './amiryanStone.js'
import { ac } from './amiryanWest.js'
const shale = 0x5a6667,
  cream = 0xf0e1ca,
  steel = 0xa19b8d,
  red = 0x912431
function kiosk(b, k, f, w, h, g, busy) {
  const y = g(0),
    lo = Math.min(g(-w / 2), g(w / 2)) - 0.41
  f.panel(0, lo, h, 0.032, w, shale, 27.22)
  ledge(f, 0, h - 0.057, 0.214, w + 0.031, 0.126, 0.206, 0x333a3e)
  f.panel(0, lo, y + 0.205, 0.046, w, iron, 27.17)
  if (k === 22) {
    ledge(f, 0, y + 2.846, 0.842, 3.482, 0.483, 0.819, red)
    f.panel(0, y + 0.041, y + 2.638, 0.067, 3.298, 0x2c2426, 21)
    for (const s of sides) ledge(f, s * 1.493, y + 1.366, 0.483, 0.17, 2.565, 0.475, iron)
    ledge(f, 0, y + 0.497, 0.598, 2.846, 0.955, 0.568, red)
    ledge(f, 0, y + 1.006, 0.736, 3.156, 0.144, 0.728, 0xc18e4e)
    // Espresso machine, portafilter and shelves of paper cups.
    ledge(f, -0.821, y + 1.323, 0.416, 0.921, 0.472, 0.382, 0x9c9e94)
    band(f, -0.821, y + 1.304, 0.438, 0.79, 0.258, 0x292423)
    for (const s of sides) {
      band(f, -0.821 + s * 0.192, y + 1.369, 0.466, 0.124, 0.116, steel)
      band(f, -0.766 + s * 0.192, y + 1.364, 0.478, 0.148, 0.041, iron)
    }
    for (let j = 0; j < 2; j++) {
      const a = y + 1.57 + j * 0.347
      ledge(f, 0.733, a, 0.279, 1.127, 0.055, 0.276, 0xbb8c65)
      row(
        6,
        1.01,
        (x, i) => band(f, x, a + 0.128, 0.251, 0.116, 0.188, [cream, 0xd38c56, red][(i + j) % 3]),
        0.72,
      )
    }
    row(
      5,
      0.71,
      (x, i) => {
        const size = 0.169 + i * 0.059
        ledge(f, x, y + 1.078 + size / 2, 0.585, 0.111, size, 0.108, cream)
        band(f, x, y + 1.063 + size, 0.603, 0.134, 0.039, red)
      },
      0.812,
    )
    for (const x of [-0.849, 0.874]) band(f, x, y + 2.601, 0.635, 0.66, 0.058, 0xffcd71)
    ledge(f, -1.447, y + 0.641, 0.921, 0.51, 1.266, 0.176, iron)
    band(f, -1.447, y + 0.77, 0.934, 0.439, 0.832, cream)
    for (let j = 0; j < 6; j++)
      band(f, -1.448, y + 0.573 + j * 0.091, 0.956, 0.284, 0.029, j % 3 === 1 ? red : iron)
    return
  }
  if (k === 23) {
    ac(f, 0, y + 2.489)
    return
  }
  if (k === 20 || k === 26 || ![18, 19, 24, 28, 30, 33, 35, 36, 38, 40].includes(k) || busy(0, w * 0.42))
    return
  const span = w - 0.566
  f.panel(0, y + 0.194, y + 2.941, 0.087, span + 0.131, iron, 21)
  f.panel(0, y + 0.261, y + 2.844, 0.113, span, 0xaaa8a1, k === 24 ? 16 : 6 + (k % 6), 0.86)
  row(Math.max(2, Math.round(w / 0.924)), span, (x) => band(f, x, y + 1.54, 0.147, 0.076, 2.633, iron))
  band(f, 0, y + 2.239, 0.168, span, 0.069, iron)
  if (k === 28) {
    ledge(f, 0, y + 3.104, 0.24, span, 0.512, 0.24, 0x1e4a71)
    row(9, span * 0.75, (x, i) => band(f, x, y + 3.111, 0.274, 0.153, i % 2 ? 0.197 : 0.243, 0xb4d8e0))
    row(9, span * 0.9, (x, i) =>
      band(f, x, y + 0.791, 0.161, 0.207, 1.076 + (i % 3) * 0.148, [steel, 0xc7d1db, 0x657267][i % 3]),
    )
  }
  if (k === 35) ledge(f, 0, y + 2.893, 0.691, w - 0.154, 0.301, 0.68, 0x894035)
}
function upperPair(b, k, f, w, h, g, busy) {
  const east = b.id === 32850010
  const low = Math.min(g(-w / 2), g(w / 2)) - 0.578
  const stone = east ? 0x85766c : 0x978d79
  f.panel(0, low, h, 0.062, w, stone, 27.277)
  f.panel(0, low, 3.418, 0.102, w, 0x74675b, 27.11)
  for (const y of [3.312, h - 1.019, h - 0.188])
    ledge(f, 0, y, y > h - 1 ? 0.482 : 0.278, w, 0.192, y > h - 1 ? 0.462 : 0.25, stone, 1)
  for (const x of [-w * 0.448, w * 0.176]) {
    const l = g(x)
    band(f, x, (h + l) / 2, 0.352, 0.137, h - l, steel)
    for (let j = 0; j < 5; j++) band(f, x, h - 0.566 - j * 3.285, 0.377, 0.196, 0.079, iron)
  }
  row(8, w, (x, i) => {
    const pale = east ? i === 0 || i === 1 : i === 3 || i === 4 || i === 6
    const porch = east ? i === 1 || i === 6 : i === 2 || i === 5
    if (pale) f.panel(x, 3.616, h - 1.154, 0.095, w / 8, 0xdbd9c9, 27.34)
    const bottom = g(x)
    if (!busy(x, 1.509)) {
      const basement = !east && i === 5
      if (basement) {
        f.panel(x, bottom, 2.792, 0.166, 2.12, 0x292826, 21)
        f.panel(x, bottom, 2.714, 0.202, 1.871, 0x637982, 9)
        for (let t = 0; t < 6; t++)
          ledge(f, x, bottom + 0.079 + t * 0.154, 1.754 - t * 0.257, 2.312, 0.169, 0.302, 0xa1988d, 27.23)
      } else {
        const y = bottom + 0.473
        f.panel(x, y, 2.526, 0.15, 2.032, 0x3f3936, 21)
        f.panel(x, y + 0.079, 2.449, 0.175, 1.837, 0x829498, 7 + (i % 4))
        row(7, 1.761, (u) => band(f, u, (y + 2.426) / 2, 0.202, 0.032, 2.426 - y, iron), x)
      }
    }
    for (let j = 0; j < 4; j++) {
      const y = 3.725 + j * 3.086
      const balcony = porch && (j === 0 || (!east && j === 2))
      const trim = pale ? 0xede7d9 : j % 3 === 1 ? 0x867e74 : 0xb8aa98
      casement(
        f,
        x,
        y + (balcony ? 0.06 : 0.288),
        pale ? 2.41 : 1.573,
        balcony ? 2.473 : 1.99,
        0.177,
        i + 3 * j,
        trim,
      )
      if (balcony) {
        ledge(f, x, y - 0.094, 1.093, 3.06, 0.212, 1.06, 0xcfc2ae, 1)
        ledge(f, x, y + 0.881, 1.091, 3.06, 0.145, 0.172, cream, 1)
        row(12, 2.943, (u) => band(f, u, y + 0.442, 1.055, 0.087, 0.804, 0xe4d9c6), x)
        for (const s of sides) ledge(f, x + s * 1.447, y + 0.407, 1.089, 0.139, 0.918, 0.947, cream, 1)
        if (j === 0) ledge(f, x, y + 2.912, 0.78, 3.08, 0.238, 0.729, cream, 1)
      }
      if ((i * 13 + j * 5 + b.id) % 9 === 0) ac(f, x + 1.127, y + 0.411, 0.613)
    }
  })
}

// The photographs show a taller canopy on the residential side. Keep
// the stair, the kiosk hatch and the two travel viewpoints visible.
export const metroTrees = [
  // Isahakyan shop returns and shaded paths by the small garden kiosk.
  [516, -280, 6.7],
  [511, -270, 6.8],
  [504.2, -253.6, 7.9],
  [499, -247, 7.6],
  [489, -237.2, 7.4],
  [480.5, -231, 6.8],
  [493, -222, 6.2],
  [507, -231, 8.7],
  [504, -240, 6.9],
  [498, -209, 9.7],
  [481, -220, 8.5],
  [517, -229, 8.5],

  [580.28, -260.14, 7.29],
  [587.08, -253.61, 5.62],
  [595.4, -245.61, 5.33],
  [562.29, -277.33, 7.29],
  [569.13, -270.8, 5.62],
  [579.34, -236.67, 6.38],
]
export function metroStudy(b, k) {
  if (b.id === 1077986486 && k >= 17) return kiosk
  if (k === 0 && (b.id === 32850010 || b.id === 217836308)) return upperPair
  return null
}
