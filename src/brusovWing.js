import { band, ledge, row, sides, linen, casement, crown, opening } from './amiryanStone.js'
import { ac } from './amiryanWest.js'

// The eastern 10.53 metres of Brusov are also mapped separately. The
// street tile owns that end section, the civic model owns the long wing.
export const endWidth = Math.hypot(7.6, 7.3)
export const wingHeight = 18.13
const tuff = 0xd09b91,
  coping = 0xd2a294,
  trim = 0xae7469
export function campusWindows(f, w, h, groups) {
  const span = w / groups
  f.panel(0, -0.28, h, 0.059, w, 0xd09786, 1)
  f.panel(0, -0.22, 1.68, 0.107, w, 0x867574, 27.16)
  ledge(f, 0, 1.68, 0.23, w, 0.21, 0.197, 0x9b7870)
  ledge(f, 0, 5.59, 0.249, w, 0.26, 0.209, trim)
  crown(f, 0, h, w, coping, 0.63)
  row(groups, w, (centre, index) => {
    row(
      3,
      span * 0.82,
      (x, i) => {
        for (let j = 0; j < 4; j++) {
          const y = 2.19 + j * 3.794
          casement(f, x, y, 1.78, 2.37, 0.136, i + 2 * j + index, linen, 0xa1b6c3)
          if (!j) {
            row(9, 1.89, (u) => band(f, u, 3.37, 0.246, 0.039, 2.44, 0x52494a), x)
            for (const dy of [2.44, 4.32]) band(f, x, dy, 0.247, 1.94, 0.039, 0x5d504d)
          }
          if ((i === 2 && j > 0) || (i === 0 && j === 1 && index % 2 === 0)) ac(f, x + 1.333, y + 0.041)
        }
      },
      centre,
    )
    const x = centre + span / 2 - 0.245
    ledge(f, x, 8.62, 0.29, 0.102, 16.987, 0.117, 0x9d8e86)
    for (let j = 0; j < 6; j++) band(f, x, 1.57 + j * 2.53, 0.31, 0.16, 0.093, 0x554848)
  })
}

export function tumanyanEnd(b, k, f, w, h) {
  campusWindows(f, w, h, 1)
  // Low basement entrance set into the stone plinth.
  for (let i = 0; i < 6; i++)
    band(f, 0.45 + i * 0.48, 0.83, 0.174, 0.447, 1.293, [0x90342c, 0xb09145, 0x44576a][i % 3])
  ledge(f, 1.71, 1.59, 0.759, 3.85, 0.133, 0.731, 0xc5bab1)
}
export function tumanyanLink(b, k, f, w, h, g) {
  // Four floors from the low glazed lobby to the pair of high arches.
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.27, h, 0.063, w, 0xe4ae9d, 1)
  f.panel(0, 0, 3.59, 0.081, w, 0x8c6258, 27.16)
  for (const s of sides) {
    const x = 1.992 * s
    casement(f, x, 0.68, 1.64, 2.03, 0.127, 1 + s, 0xe9cbbb)
    casement(f, x, 4.81, 1.82, 2.17, 0.141, 3 + s)
    casement(f, x, 8.41, 1.82, 2.14, 0.141, 2 + s)
    ledge(f, x, 7.375, 0.226, 2.092, 0.509, 0.189, 0xf4d5b6)
    ledge(f, x, 10.987, 0.226, 2.092, 0.534, 0.189, 0xf4d5b6)
    opening(f, x, 11.28, 12.86, 0.943, 0.913, 0.314, 0.228, tuff, 0.192, 0x514249)
    f.panel(x, 11.29, 12.857, 0.141, 1.84, 0xb4becd, 8)
    for (const p of [-0.84, 0, 0.84]) band(f, x + p, 12.091, 0.187, 0.056, 1.654, linen)
    band(f, x, 12.83, 0.201, 1.872, 0.072, linen)
    ledge(f, 3.831 * s, 7.428, 0.288, 0.19, 14.54, 0.21, trim)
  }
  casement(f, 0, 4.67, 0.85, 2.42, 0.128, 2)
  ledge(f, 0, 3.744, 1.02, w - 0.04, 0.312, 1, 0x8f5a52)
  for (const x of [-3.18, -0.79, 0.79, 3.18]) ledge(f, x, 1.813, 0.28, 0.148, 3.62, 0.187, 0x957160)
  for (const x of [-3.3, 0.52]) ac(f, x, 8.669)
  crown(f, 0, h, w, coping)
}
