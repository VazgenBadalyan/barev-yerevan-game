import { band, ledge, row, sides, iron, linen, casement, balustrade } from './amiryanStone.js'
import { ac, lattice } from './amiryanWest.js'

// Small returns and shared yards. Each entry is a single observed edge.
// The short line at No. 8 is only exposed on the Cascade side of No. 6.
const corners = new Map([
  [49773089, [1, stairEnd]],
  [33075066, [3, terrace]],
  [49773090, [0, byron]],
  [224541704, [3, court]],
  [167997244, [2, court]],
  [532591653, [0, shopEnd]],
])
export function innerCorner(b, k) {
  const q = corners.get(b.id)
  return q && q[0] === k ? q[1] : null
}

const tuff = 0xc18e77,
  pink = 0xc6907d,
  ash = 0x9b938c,
  chalk = 0xe3caae,
  walnut = 0x563831
function bars(f, x, y, w, h, z) {
  row(9, w, (d) => band(f, x + d, y + h * 0.5, z, 0.028, h, iron))
  for (const t of [0.19, 0.79]) band(f, x, y + h * t, z + 0.017, w, 0.046, iron)
}
function stairEnd(b, k, f, w, h, grade, busy) {
  const line = 3.091
  f.panel(0, -3.18, line, 0.062, w, ash, 27, 0.97)
  f.panel(0, line, h, 0.051, w, tuff, 27.34)
  ledge(f, 0, line, 0.196, w, 0.173, 0.135, 0xc1ad9d, 27.3)
  row(4, w - 1.251, (x, i) => {
    const y = grade(x)
    if (!busy(x, 1.12)) {
      if (i < 2) {
        casement(f, x, 1.041, 1.79, 1.416, 0.132, i, ash)
        bars(f, x, 1.014, 1.861, 1.51, 0.28)
        if (!i) bars(f, x, y + 0.276, 1.84, 0.452, 0.232)
      } else {
        const lo = i === 2 ? 0.196 : y + 0.051
        f.panel(x, lo, 2.53, 0.118, 1.635, iron, 21)
        for (const s of sides) {
          band(f, x + s * 0.847, (2.53 + lo) * 0.5, 0.173, 0.094, 2.53 - lo, walnut)
          band(f, x + s * 0.113, lo + 0.966, 0.208, 0.038, 0.562, 0xc7a36b)
        }
        ledge(f, x, 2.589, 0.722, 2.36, 0.124, 0.69, i === 2 ? linen : chalk)
        ledge(f, x, lo, 0.493, 1.814, 0.134, 0.405, ash, 27.34)
      }
    }
    casement(f, x, 4.008, 1.661, 2.134, 0.138, i, linen)
    casement(f, x, 7.582, 2.529, 2.395, 0.139, i + 3, i === 3 ? 0xc9bdb0 : linen)
    for (const d of [-0.368, 0.293]) band(f, x + d, 8.747, 0.207, 0.072, 2.386, linen)
    if (i === 1 || i === 2) ac(f, x - 1.239, 6.343)
    if (i !== 3) ac(f, x + 1.378, 10.249)
    // The fourth tier is set back behind square piers with a dark soffit.
    f.panel(x, 10.784, 13.862, 0.12, 2.775, 0x402d28, 21)
    casement(f, x, 11.506, 2.242, 1.817, 0.127, i + 1, walnut, 0x756763)
    ledge(f, x, 11.074, 0.423, 2.847, 0.714, 0.317, 0xb67d67, 27.34)
    ledge(f, x, 13.731, 0.537, 2.85, 0.182, 0.44, 0x724b40, 27.34)
  })
  row(5, (w - 1.25) * 1.25, (x, i) => {
    ledge(f, x, 12.035, 0.569, i === 0 || i === 4 ? 1.041 : 0.868, 3.772, 0.502, tuff, 27.34)
    ledge(f, x, 13.632, 0.686, 1.112, 0.227, 0.529, pink, 27.34)
  })
  for (const [y, depth, colour] of [
    [7.12, 0.217, pink],
    [10.66, 0.321, pink],
    [13.91, 0.626, walnut],
    [14.436, 0.791, tuff],
    [14.763, 0.646, pink],
  ])
    ledge(f, 0, y, depth, w, 0.205, depth - 0.067, colour, 27.34)
  row(38, w - 0.593, (x) => ledge(f, x, 14.177, 0.712, 0.152, 0.285, 0.559, pink, 27.34))
  for (const s of sides) band(f, s * (w * 0.5 - 0.223), 6.841, 0.237, 0.089, 13.704, 0x7d6a61)
}
function terrace(b, k, f, w, h) {
  f.panel(0, -1.76, 2.671, 0.068, w, 0x6e6263, 27)
  f.panel(0, 2.671, h, 0.061, w, 0xc29a93, 27.3)
  const x = -w * 0.201
  casement(f, x, 2.665, 1.389, 1.623, 0.128, 3, linen, 0x756465)
  bars(f, x, 2.635, 1.426, 1.712, 0.27)
  band(f, 0, 4.326, 0.21, w, 0.037, iron)
  ledge(f, 0, h - 0.186, 0.295, w, 0.278, 0.229, 0x9e766d, 27)
  // The painted low wall beyond the two-tone masonry, reduced to colour bands.
  const length = w * 0.449,
    center = -w * 0.258
  ledge(f, center, 0.839, 0.241, length, 1.24, 0.149, 0x244967)
  row(13, length - 0.14, (d, i) => {
    const color = [0xf2bb46, 0xbf5038, 0x188589, 0xce9256, 0x7e3653][i % 5]
    const x = center + d
    for (let j = 0; j < 3; j++)
      band(f, x + 0.106 * Math.sin(i + j), 0.505 + j * 0.297, 0.267, 0.276 - 0.039 * j, 0.261, color)
  })
  ledge(f, center, 1.493, 0.325, length + 0.07, 0.117, 0.244, walnut)
}

function byron(b, k, f, w, h, grade, busy) {
  const plaster = 0xd5b791
  f.panel(0, -0.33, h, 0.033, w, plaster, 24)
  f.panel(0, -0.34, 1.039, 0.068, w, 0x998c81, 27)
  const pitch = (h - 0.76) / 6
  for (const core of [-w * 0.241, w * 0.241]) {
    for (let j = 0; j < 6; j++) {
      const y = j * pitch + 0.101
      if (j) {
        f.panel(core, y, y + pitch - 0.084, 0.077, 4.355, 0x4a413b, 21)
        casement(f, core - 0.313, y + 0.26, 2.697, 2.432, 0.103, j, walnut)
        if (j === 2 || (core < 0 && j === 4)) casement(f, core, y + 1.068, 4.297, 1.968, 0.479, j, linen)
        ledge(f, core, y + 0.518, 0.536, 4.415, 1.045, 0.457, j === 3 ? 0xbab1a9 : 0xe1d5be, 24)
      } else if (!busy(core, 1.394)) {
        f.panel(core, 0.059, 2.782, 0.13, 2.317, iron, 21)
        band(f, core, 1.424, 0.146, 0.078, 2.759, ash)
        ledge(f, core, 2.887, 0.913, 3.143, 0.188, 0.882, ash)
      }
      for (const d of [-5.434, -3.577, 3.577, 5.434]) {
        if (!j && busy(core + d, 0.933)) continue
        casement(f, core + d, y + 0.956, 1.209, 1.777, 0.113, j + (d < 0 ? 2 : 1), linen, 0x9c978e)
      }
    }
  }
  ledge(f, 0, h - 0.463, 0.51, w, 0.26, 0.471, walnut)
  ledge(f, 0, h - 0.172, 0.609, w + 0.095, 0.167, 0.589, 0x886251)
  for (const s of sides) band(f, w * 0.484 * s, h / 2, 0.192, 0.112, h - 0.653, ash)
}

// Two buildings share Pushkin 21/3. The short side has twin balconies
// and a solid raised centre, the long side has a tall blind section.
function court(b, k, f, w, h, grade, busy) {
  const tall = b.id === 167997244
  const count = tall ? 8 : 6
  const plaster = tall ? 0xb5836a : 0xac7e65
  f.panel(0, -0.51, h, 0.034, w, plaster, 24)
  f.panel(0, -0.27, 1.036, 0.084, w, 0x81675b, 27)
  const pitch = (h - 0.401) / count
  const decks = tall ? [-0.269, -0.073, 0.29] : [-0.219, 0.217]
  for (let j = 0; j < count; j++) {
    const y = j * pitch + 0.019
    const bays = tall ? 13 : 9
    row(bays, w - 1.084, (x, i) => {
      if (decks.some((d) => Math.abs(w * d - x) < 3.303)) return
      if (tall && (i === 6 || i === 7)) return
      if (!j && busy(x, 1.35)) return
      const edge = tall && (i === 12 || i === 0)
      const narrow = !tall && i === 4
      if (!j && narrow) {
        f.panel(x, y, 2.565, 0.118, 1.694, walnut, 21)
        ledge(f, x, 2.733, 0.953, 2.672, 0.194, 0.884, iron)
      } else {
        casement(
          f,
          x,
          y + 1.084,
          narrow ? 0.97 : edge ? 1.362 : 1.785,
          1.618,
          0.128,
          i + j,
          (i + j) % 4 ? linen : 0x937565,
        )
        if ((i * 13 + j * 7) % 11 === 5) ac(f, x + 1.174, y + 0.733)
        if (!j) bars(f, x, y + 1.05, 1.788, 1.736, 0.283)
      }
    })
    decks.forEach((d, i) => {
      const x = w * d
      if (!j && busy(x, 2.473)) return
      f.panel(x, y + 0.189, y + pitch - 0.139, 0.086, 4.383, 0x644737, 21)
      casement(f, x, y + 0.312, 3.39, 2.579, 0.112, j + 2, linen)
      const closed = tall ? (j + i * 3) % 5 === 2 : j === 4 && i === 0
      if (!j) bars(f, x, y + 0.32, 3.463, 2.567, 0.339)
      else {
        ledge(f, x, y + 0.086, 0.894, 4.824, 0.207, 0.812, plaster, 27)
        if (closed) {
          ledge(f, x, y + 0.592, 0.822, 4.633, 1.017, 0.732, 0x9a8070)
          casement(f, x, y + 1.182, 4.514, 1.769, 0.817, 2 + j, 0xb89173)
        } else if (tall && j !== 3) ledge(f, x, y + 0.541, 0.865, 4.771, 0.923, 0.237, 0xb69381, 24)
        else lattice(f, x, y + 0.204, 4.641, 0.87, j === 5 ? linen : iron)
        if ((i + j) % 3 === 2 && !closed) ac(f, x - 1.207, y + 2.24)
      }
    })
  }
  if (!tall) {
    for (const [x, z, width, y] of [
      [0, 0.167, 3.828, 0.645],
      [0, 0.247, 2.224, 0.924],
    ])
      ledge(f, x, h + y * 0.5 - 0.039, z, width, y, z, plaster, 24)
    for (const s of sides) {
      band(f, s * w * 0.174, h * 0.5, 0.272, 0.146, h - 0.553, ash)
      ledge(f, s * w * 0.217, 3.117, 1.173, 5.572, 0.162, 1.097, 0x63504a)
    }
  }
  ledge(f, 0, h - 0.215, 0.402, w, 0.233, 0.35, 0x966557, 27)
}
function shopEnd(b, k, f, w, h, grade, busy) {
  const butter = 0xe1c484,
    porch = 0xb99561
  f.panel(0, -0.505, h, 0.062, w, butter, 24)
  f.panel(0, -0.417, 4.227, 0.087, w, 0xab825e, 27)
  row(6, w - 1.037, (x, i) => {
    if (!busy(x, 1.941)) {
      f.panel(x, 0.137, 3.686, 0.111, 3.604, iron, 21)
      f.panel(x, 0.272, 3.511, 0.138, 3.425, 0xd7c098, 13 + i)
      for (const r of [-0.904, 0.904]) band(f, x + r, 1.846, 0.19, 0.084, 3.274, walnut)
      band(f, x, 2.794, 0.18, 3.516, 0.091, walnut)
    }
  })
  ledge(f, 0, 4.199, 0.788, w, 0.292, 0.741, porch, 27)
  const pitch = (h - 4.74) / 6
  for (let j = 0; j < 6; j++) {
    const y = 4.363 + j * pitch
    row(8, w - 1.314, (x, i) => {
      if (i === 0 || i === 5) {
        casement(f, x, y + 0.137, 2.232, 2.444, 0.086, i + j, iron)
        ledge(f, x, y + 0.028, 0.941, 3.298, 0.195, 0.894, porch, 27)
        if (j === 2 && i === 5) casement(f, x, y + 1.082, 3.125, 1.68, 0.767, j, walnut)
        balustrade(f, x, y + 0.154, 0.897, 3.138, iron, 0.906)
      } else {
        casement(f, x, y + 0.796, 1.475, 1.839, 0.139, j + i, linen)
        if ((i * 5 + j) % 7 === 4) ac(f, x + 0.968, y + 0.675)
      }
    })
  }
  ledge(f, 0, h - 0.342, 0.441, w, 0.377, 0.379, porch, 27)
  ledge(f, 0, h - 0.122, 0.55, w, 0.132, 0.478, iron)
}
