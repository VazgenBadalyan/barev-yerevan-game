// Moskovyan 17. Edge 8 is the recessed entrance. The mapped side
// entrance on edge 5 remains accessible from the adjoining lane.
import { band, ledge, row, sides, iron } from './amiryanStone.js'
import { wall } from './assemblyFronts.js'

const ash = 0x78736e,
  lime = 0xf0eee7,
  rust = 0x97543e,
  shadow = 0x512e26
const windows = [4, 8, 8, 8, 4, 14, 4, 0, 9, 0, 4, 6, 2, 8]
const sill = [1.93, 6.02, 10.05, 14.03]
function doubleLeaf(f, x) {
  ledge(f, x, 2.87, 0.23, 2.43, 3.51, 0.206, 0xa85438, 1)
  band(f, x, 2.42, 0.24, 2.02, 2.69, shadow)
  for (const s of sides) {
    const u = x + s * 0.482
    band(f, u, 2.408, 0.265, 0.938, 2.528, lime)
    band(f, u, 2.46, 0.28, 0.456, 1.89, iron)
    band(f, u, 2.46, 0.29, 0.37, 1.79, 0x343538)
    for (const side of sides) {
      band(f, u + 0.253 * side, 2.46, 0.311, 0.038, 1.57, iron)
      for (const y of [1.594, 3.33]) band(f, u + side * 0.215, y, 0.321, 0.061, 0.074, 0x3b332e)
    }
    band(f, x + s * 0.096, 2.28, 0.315, 0.044, 0.376, 0x76583d)
    band(f, x + s * 0.502, 4.112, 0.254, 0.025, 0.614, shadow)
  }
  ledge(f, x, 4.136, 0.347, 0.42, 0.797, 0.125, rust, 1)
}

function pane(f, x, j, i, front) {
  const lo = sill[j],
    high = lo + [2.14, 2.25, 1.97, 1.49][j],
    d = front && (j === 1 || j === 2) ? 0.178 : 0.079
  const barred = j === 0 || (j === 3 && front && i > 5)
  f.panel(x, lo - 0.07, high + 0.14, d, 1.627, 0x3a241e, 21)
  f.panel(x, lo, high, d + 0.016, 1.464, 0xc3ced5, 6 + ((i + j) % 6), 0.76)
  for (const v of [-0.717, 0, 0.717])
    f.panel(x + v, lo, high - (v === 0 && j !== 3 ? 0.407 : 0), d + 0.043, 0.062, lime, 21)
  for (const y of j === 3 ? [lo, high] : [lo, high - 0.443, high]) band(f, x, y, d + 0.045, 1.5, 0.064, lime)
  if (barred) {
    row(11, 1.5, (u) => band(f, u, (lo + high) / 2, d + 0.095, 0.024, high - lo + 0.171, iron), x)
    for (const y of [lo + 0.32, high - 0.426]) band(f, x, y, d + 0.106, 1.52, 0.035, iron)
  }
  if (j === 3 && i % 3 === 1) {
    // One tilted pane catching the sky.
    f.quad(
      [
        [x - 0.68, lo, d + 0.08],
        [x - 0.04, lo, d + 0.25],
        [x - 0.04, high, d + 0.25],
        [x - 0.68, high, d + 0.08],
      ],
      10,
      0x849fb8,
      null,
      0.77,
    )
    band(f, x - 0.04, (lo + high) / 2, d + 0.26, 0.05, high - lo, lime)
  }
  if (!front && j !== 3) ledge(f, x, lo - 0.096, 0.231, 1.81, 0.157, 0.22, 0x87503b)
}

function pilasters(f, w) {
  for (let i = 1; i < 9; i++) {
    const u = w * (i / 9 - 0.5)
    ledge(f, u, 8.557, 0.244, 1.007, 7.268, 0.192, 0xae6848, 1)
    ledge(f, u, 12.084, 0.375, 1.154, 0.235, 0.212, 0x926449, 1)
    ledge(f, u, 12.305, 0.41, 1.234, 0.117, 0.316, 0x784838)
    for (const s of sides) {
      const x = u + s * 0.42
      for (let j = 0; j < 10; j++) {
        const a = (j * Math.PI) / 5,
          b = a + Math.PI / 5
        const p = (ang, r) => [x + r * Math.cos(ang), 12.025 + r * Math.sin(ang), 0.402]
        f.quad([p(a, 0.118), p(a, 0.207), p(b, 0.207), p(b, 0.118)], 21, j < 5 ? 0xb68c6b : 0x684331)
      }
    }
  }
  const balcony = w / 3 + 0.236
  for (const [y, h] of [
    [4.904, 0.172],
    [5.839, 0.123],
  ])
    ledge(f, 0, y, 0.829, balcony, h, 0.8, 0xd6ab8c)
  row(46, balcony, (u) => band(f, u, 5.398, 0.785, 0.073, 0.857, 0xe0b498))
  for (const s of sides) ledge(f, s * (balcony / 2 - 0.06), 5.38, 0.794, 0.125, 0.921, 0.698, 0xcaa384)
}

export function schoolElevation(b, k, f, w, h, g, busy) {
  const front = k === 8,
    show = k >= 6 && k <= 10,
    count = windows[k]
  wall(f, w, h, g, 0xbc6845)
  // Dark, scattered blocks mark the stonework around the blank returns.
  if (show) {
    for (let j = 0; j < 31; j++) {
      for (let i = 0; i + 1 < w / 0.8; i++) {
        const t = (i * 31 + j * 17 + k * 19 + i * j * 7) % 43
        if (t > 8) continue
        f.panel(
          -w / 2 + 0.804 * (i + 0.5) + (j % 2) * 0.25,
          0.51 * j + 0.02,
          0.51 * (j + 1),
          0.048,
          0.785,
          [0x743f34, 0x653b33, 0x8a4837, 0xa7593c, 0x995545, 0xae5b39, 0xcc7b54, 0xcc794e, 0xd8895e][t],
          1,
        )
      }
    }
  }
  f.panel(0, -0.11, 1.027, 0.059, w, ash, 22)
  ledge(f, 0, 4.86, 0.214, w, 0.15, 0.202, 0x77432e)
  ledge(f, 0, 13.24, 0.287, w, 0.346, 0.26, shadow)
  ledge(f, 0, 13.534, 0.488, w + 0.061, 0.26, 0.47, 0x9d7962)
  ledge(f, 0, h - 0.131, 0.257, w, 0.15, 0.254, shadow)
  if (show) row(Math.round(w / 0.344), w, (u) => ledge(f, u, 13.254, 0.389, 0.163, 0.205, 0.172, 0xb2886b))
  if (front) pilasters(f, w)
  // The inner ends of the wings have memorial plaques but no windows.
  if (!count) return
  row(count, w, (x, i) => {
    if (front) f.panel(x, 4.938, 12.348, 0.126, w / count - 0.67, 0xffc9be, 27.32)
    for (let j = 0; j < 4; j++) {
      if (front && j === 0 && i >= 3 && i <= 5) doubleLeaf(f, x)
      else if (j > 0 || !busy(x, 0.89)) pane(f, x, j, i, front)
    }
  })
  if (k === 6 || k === 10) {
    const u = k === 6 ? w * 0.141 : -w * 0.141
    for (const x of [u, ...sides.map((s) => u + s * 0.372)]) band(f, x, 8.03, 0.271, 0.068, 16.08, 0x593b31)
  }
}
