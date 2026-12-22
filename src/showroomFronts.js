import { row, band, ledge, casement, opening, iron, linen, sides } from './amiryanStone.js'
import { gable, ac } from './amiryanWest.js'

// Nar-Dos, south side. All dimensions follow the local frontage axes in
// narDosPlan. The view through a showroom is suggested behind its glass.
const tobacco = 0x8d663e,
  sand = 0xf6d5a0,
  steel = 0x384453,
  ochre = 0xe18b4c
function door(f, x, base, w, h, z) {
  f.panel(x, base, base + h, z, w, 0x536e81, 29.14)
  for (const i of [-0.495, 0, 0.495]) band(f, x + i * w, base + h * 0.5, z + 0.059, 0.079, h, linen)
  for (const v of [0.043, h * 0.79, h]) band(f, x, base + v, z + 0.064, w, 0.079, linen)
  for (const s of sides) band(f, x + s * 0.137, base + 1.19, z + 0.092, 0.029, 0.623, linen)
}
// Several stacks of sample tiles sit behind one another, with different
// offsets for the mullions and rails. Use small bevels to catch the sun.
function display(f, x, y, z, width, seed) {
  const samples = [0x93867a, 0xdcd4c3, 0xa78e7e, 0x615d5b, 0xc9ae8b, 0x9f9993]
  const size = width / 4
  row(
    4,
    width,
    (u, i) => {
      const height = [0.844, 1.254, 0.99, 1.47][(i + seed) % 4]
      f.panel(u, y, y + height, z, size - 0.038, samples[(seed + i) % samples.length], i % 2 === 1 ? 1 : 27)
      band(f, u, y + height + 0.012, z + 0.033, size - 0.012, 0.044, linen)
    },
    x,
  )
  ledge(f, x, y, z + 0.062, width + 0.116, 0.104, 0.118, iron)
}
function elevation(f, w, h, n, trim = 0x7c8286) {
  const m = Math.max(2, Math.round(w / 1.74))
  for (let j = 0; j < n; j++) {
    const y = (h / n) * j
    row(m, w, (x, i) => {
      f.panel(
        x,
        y + 0.088,
        y + h / n - 0.044,
        0.192,
        w / m - 0.045,
        (i + j) % 5 === 1 ? 0x7b9eb1 : 0x8eacbc,
        29.28,
      )
      if (j > 0) {
        band(f, x, y + 1.878, 0.218, w / m - 0.076, 0.037, 0x716d6a)
        if ((i + j * 13) % 6 === 2) f.panel(x, y + 2.15, y + 2.763, 0.222, w / m - 0.09, 0x7b8589, 21)
      } else if (n === 1 && Math.abs(x) > 1.4 && i % 2 === 1) display(f, x, 0.17, 0.265, w / m - 0.2, i)
    })
    for (let k = 1; k < m; k++) band(f, -w / 2 + (w * k) / m, y + h / (2 * n), 0.26, 0.038, h / n, trim)
    band(f, 0, y + h / n - 0.136, 0.25, w, 0.22, trim)
    band(f, 0, y + h / n - 0.346, 0.254, w, 0.084, 0x838077)
  }
}
function ideal(f, w, h, sign) {
  elevation(f, w, h, 4)
  row(7, w, (x, i) => {
    if (i === 3) door(f, x, 0, 2.85, 3.07, 0.31)
    else {
      band(f, x, 2.51, 0.304, 2.823, 0.055, linen)
      for (const s of sides)
        f.panel(
          x + s * 0.631,
          0.109,
          1.562,
          0.281,
          1.211,
          [0xa89178, 0x978884, 0x8f8174, 0x6b625c][(i + s + 4) % 4],
          1,
        )
    }
  })
  for (const s of sides) ledge(f, s * (w * 0.5 - 0.183), h * 0.5, 0.362, 0.359, h, 0.46, 0x666d74)
  ledge(f, 0, h - 0.195, 0.443, w, 0.391, 0.46, steel)
  sign(f, 'ԻԴԵԱԼ', w * 0.17, h - 1.777, 0.397, 6.42, 1.487, '#526576', '#f5293b')
  ledge(f, 0, 3.15, 1.441, 4.217, 0.164, 1.22, 0x667580)
  band(f, 0, 3.071, 1.446, 4.19, 0.071, linen)
}
function ceramic(f, w, h, sign) {
  const span = w * 0.735
  f.panel(0, 0, h, 0.021, w, ochre, 1)
  for (const s of sides) {
    const x = s * span * 0.25
    for (let j = 0; j < 5; j++) {
      const y = (j * h) / 5
      f.panel(x, y + 0.172, y + h / 5 - 0.36, 0.162, span * 0.444, 0x627ca0, j === 0 ? 29.23 : 29)
      band(f, x, y + 1.616, 0.195, 0.048, h / 5 - 0.431, 0x5a6771)
      ledge(f, x, y + 0.056, 0.252, span * 0.486, 0.282, 0.25, sand)
    }
    ledge(f, s * (w / 2 - 0.736), h * 0.5, 0.439, 1.47, h, 0.489, ochre, 1)
    for (const u of [w * 0.5 - 1.18, w * 0.5 - 0.274]) band(f, s * u, h * 0.5, 0.467, 0.126, h, 0xfad9a9)
  }
  ledge(f, 0, h * 0.5, 0.301, 0.514, h, 0.335, 0xecd1a0)
  ledge(f, 0, h - 0.331, 0.498, w, 0.648, 0.538, ochre)
  ledge(f, 0, h + 0.034, 0.62, w + 0.213, 0.127, 0.673, sand)
  band(f, 0, h - 0.535, 0.513, w - 0.51, 0.118, sand)
  door(f, 0, 0, 1.899, 2.92, 0.415)
  for (const s of sides) display(f, s * w * 0.202, 0.211, 0.257, w * 0.194, s + 2)
  sign(f, '≪ CERAMIC CITY', 0, 3.391, 0.672, w - 0.526, 1.041, '#70332a', '#ffe4c6')
}
function lia(f, w, h, sign) {
  // The third level lies behind the gable. Fit the triangular top inside
  // the mapped height with only a short crown above the existing deck.
  const spring = h - 2.462
  f.panel(0, 0, spring, 0.067, w, sand, 1)
  gable(f, 0, spring, w / 2 + 0.147, 2.941, 0xe1bb8c, 0.448, -10.17)
  f.quad(
    [
      [-w / 2, spring, -10.17],
      [w / 2, spring, -10.17],
      [0, spring + 2.941, -10.17],
      [0, spring + 2.941, -10.17],
    ],
    1,
    sand,
  )
  ledge(f, 0, spring, 0.406, w + 0.184, 0.352, 0.447, 0xb7926c, 1)
  ledge(f, 0, spring + 0.13, 0.489, w + 0.316, 0.117, 0.329, linen)
  for (const s of sides) {
    ledge(f, s * (w / 2 - 0.374), spring / 2, 0.346, 0.72, spring, 0.347, 0xd8b384, 1)
    for (let i = 0; i < 11; i++) band(f, s * (w / 2 - 0.374), 0.62 + i * 0.628, 0.355, 0.714, 0.061, 0xab8969)
  }
  // Central arched fanlight beneath the triangular roof.
  opening(f, 0, spring + 0.132, spring + 0.271, 1.123, 0.862, 0.762, 0.227, 0xc4a37e, 0.27, 0x635f59)
  for (const s of [-1, 0, 1]) band(f, 0.61 * s, spring + 0.564, 0.578, 0.061, 0.676, linen)
  row(3, w - 1.527, (x, i) => {
    if (i === 1) door(f, x, 0.12, 1.997, 2.771, 0.194)
    else {
      display(f, x, 0.263, 0.215, 2.548, i * 2)
      f.panel(x, 0.168, 2.946, 0.148, 2.904, 0x929c9f, 29.29)
      for (const s of sides) band(f, x + 1.434 * s, 1.572, 0.187, 0.077, 2.803, linen)
      band(f, x, 1.57, 0.188, 0.041, 2.781, linen)
    }
    casement(f, x, 4.904, 1.752, 1.979, 0.155, i, linen, 0x7a7a78)
    sign(
      f,
      ['CERAMICA', 'ԼԻԱ', 'ԿԵՐԱՄԻԿԱ'][i],
      x,
      3.838,
      0.267,
      i === 1 ? 2.102 : 3.393,
      0.774,
      '#d7b688',
      i === 1 ? '#a21721' : '#1a3365',
    )
  })
  ledge(f, 0, 0.119, 0.724, w - 0.25, 0.216, 0.783, 0x8c8174)
}
function north(f, w, h, sign) {
  f.panel(0, 0, h, 0.064, w, sand, 1)
  elevation(f, w - 0.3, 3.633, 1, 0xb1a18a)
  door(f, -w * 0.057, 0, 2.12, 2.911, 0.341)
  ledge(f, 0, 3.571, 0.468, w, 0.815, 0.477, 0xaba290)
  sign(f, 'ԿԵՐԱՄԱՐԿԵՏ', -0.9, 3.62, 0.516, 9.46, 0.714, '#c0b8ac', '#b42d21')
  for (const s of sides) band(f, s * w * 0.32, 3.605, 0.504, w * 0.264, 0.118, 0xac2220)
  row(7, w - 1.159, (x, i) => {
    casement(f, x, 4.46, 1.603, 1.91, 0.143, i, tobacco)
    casement(f, x, 7.934, 1.686, 1.677, 0.134, i + 2, tobacco)
    if (i === 1 || i === 6) ac(f, x + 1.097, 7.503)
  })
  for (const x of [-w * 0.141, w * 0.136]) {
    const width = w * 0.192
    ledge(f, x, 4.196, 1.369, width, 0.226, 1.396, 0xe9c98e, 1)
    ledge(f, x, 6.872, 1.398, width, 0.267, 1.357, 0xd7ad77, 1)
    ledge(f, x, 7.327, 1.254, width, 0.823, 1.209, 0xecc996, 1)
    for (const s of sides)
      ledge(f, x + s * (width / 2 - 0.171), 5.546, 1.324, 0.342, 2.756, 1.31, 0xe5bf80, 1)
    ledge(f, x, 9.714, 1.33, width, 0.218, 1.315, sand)
    ledge(f, x, 10.164, 1.318, width, 0.74, 1.297, sand, 1)
  }
  ledge(f, 0, h - 0.135, 0.473, w, 0.281, 0.471, tobacco)
}
function lights(f, w, h, sign) {
  f.panel(0, -0.17, h, 0.052, w, 0xe3c398, 1)
  row(5, w - 0.26, (x, i) => {
    if (i === 2) door(f, x, 0, 1.889, 2.579, 0.173)
    else {
      f.panel(x, 0.24, 2.802, 0.139, 2.759, 0x788494, 29.24)
      for (let j = -1; j <= 1; j++) {
        const u = x + j * 0.664,
          y = 1.831 + 0.332 * Math.sin(i + j * 73)
        band(f, u, (2.814 + y) * 0.5, 0.175, 0.042, 2.82 - y, iron)
        f.panel(u, y - 0.146, y + 0.141, 0.194, 0.37, 0xffd47c, 31)
      }
    }
    casement(f, x, 4.735, 1.413, 1.659, 0.138, i, linen)
  })
  ledge(f, 0, 3.327, 0.448, w, 0.837, 0.47, 0x554c42)
  sign(f, 'MARIA LUCE', 0, 3.333, 0.485, 7.437, 0.581, '#524641', '#ffc962')
  ledge(f, 0, h - 0.166, 0.359, w, 0.334, 0.367, 0xb49a76)
}
const showrooms = { 60: ideal, 66: ceramic, 68: lia, 70: lights, '71Ա': north }
export function showroomFront(f, outline, q, sign) {
  const draw = showrooms[q.no]
  if (!draw) return false
  outline(
    draw === lia ? q.h - 2.462 : q.h,
    draw === ceramic ? ochre : draw === ideal ? steel : sand,
    (edge, w) => {
      if (Math.abs(edge.dir) < 0.012 || w < 4) return
      if (draw === ceramic) {
        edge.panel(0, 0, q.h, 0.04, w, ochre, 1)
        for (let j = 0; j < 5; j++)
          for (const s of sides) {
            edge.panel(s * w * 0.264, j * 3.42 + 0.345, j * 3.42 + 3.065, 0.082, 2.009, 0x576f88, 29.18)
          }
      } else if (draw === ideal) elevation(edge, w, q.h, 4)
      else if (draw === lia) {
        ledge(edge, 0, q.h - 2.462, 0.367, w, 0.389, 0.396, 0xb7926c, 1)
        if (w > 9) row(3, w - 0.51, (x, i) => casement(edge, x, 4.93, 1.398, 1.751, 0.124, i))
      } else if (w > 6) {
        const n = Math.max(2, Math.round(w / 3.88))
        for (let j = 1; j < (q.h > 9 ? 3 : 2); j++)
          row(n, w - 0.35, (x, i) => casement(edge, x, 1.152 + j * 3.26, 1.462, 1.64, 0.12, i, tobacco))
      }
    },
  )
  draw(f, q.w, q.h, sign)
  return true
}
