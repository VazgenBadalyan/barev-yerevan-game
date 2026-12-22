import { label } from './engine.js'
import { row, band, casement, ledge, sides } from './amiryanStone.js'

// These views look north across the football ground and clay courts.
// No. 16 has two offset steep roofs. The two high strips of windows
// are dormers. Draw them on the slopes instead of on a vertical wall.
const rust = 0xb05442,
  brick = 0x885045,
  glass = 0x415968,
  milk = 0xe3dfd2,
  iron = 0x34353a
function dormer(e, u, y, d) {
  const f = e.shift(u, d)
  f.panel(0, y, y + 1.434, 0.036, 2.81, iron, 21)
  for (const s of sides) {
    casement(f, s * 0.64, y + 0.103, 1.083, 1.142, 0.084, 3, 0x9b6147)
    const x = s * 1.384
    f.quad(
      [
        [x, y, 0.068],
        [x, y + 1.46, 0.068],
        [x, y + 1.46, -2.34],
        [x, y, -0.177],
      ],
      21,
      brick,
    )
  }
  f.quad(
    [
      [-1.508, y + 1.517, 0.322],
      [1.508, y + 1.517, 0.322],
      [1.508, y + 1.673, -2.458],
      [-1.508, y + 1.673, -2.458],
    ],
    21,
    0x793c32,
  )
  band(f, 0, y + 1.464, 0.345, 3.034, 0.158, 0xa05545)
}
function steep(e, w) {
  const foot = 3.32,
    tip = 10.598,
    half = 10.318
  for (const side of sides) {
    const a = side === 1 ? e : e.shift(0, -half * 2, Math.PI)
    a.quad(
      [
        [-w / 2, foot, 0.374],
        [w / 2, foot, 0.374],
        [w / 2, tip, -half],
        [-w / 2, tip, -half],
      ],
      21,
      side === 1 ? rust : brick,
    )
    for (let i = 0; i < 25; i++) {
      const x = w * (i / 25 - 0.5)
      a.quad(
        [
          [x, foot, 0.395],
          [x + 0.048, foot, 0.395],
          [x + 0.048, tip + 0.019, -half],
          [x, tip + 0.019, -half],
        ],
        21,
        0x8b4943,
      )
    }
    a.box(0x683b31, 0, 3.288, 0.286, w, 0.178, 0.265)
    const t = side * w * 0.5
    e.quad(
      [
        [t, foot - 0.195, 0.367],
        [t, tip, -half],
        [t, foot - 0.195, -half * 2 - 0.31],
        [t, foot - 0.195, 0.367],
      ],
      1,
      0xb18a75,
    )
    if (side === 1) {
      for (let j of [-1, 0, 1]) dormer(a, j * w * 0.274, 3.923, -0.369)
      for (let j of [-1, 0, 1]) dormer(a, j * w * 0.274, 6.958, -4.794)
    }
  }
  e.box(0x894038, 0, tip, -half, w + 0.22, 0.158, 0.24)
}
function rehab(f, outline) {
  outline(3.226, 0xa98167, (e, w) => {
    if (w < 2.4) return
    const front = Math.abs(e.dir) < 0.077 && w > 19
    row(Math.max(1, Math.round(w / 3.253)), w - 0.238, (x, i) => {
      if (front && i === 3) casement(e, x, 0.064, 1.928, 2.399, 0.135, i, iron)
      else casement(e, x, 0.756, 1.701, 1.531, 0.116, i, 0xb6a28e)
    })
    if (front) {
      e.box(0x6f4741, 0, 2.851, 0.772, w, 0.237, 1.608)
      row(6, w, (x) => e.box(0x534842, x, 1.362, 1.384, 0.161, 2.72, 0.161))
    }
  })
  steep(f.shift(-0.691, 0), 22.74)
  steep(f.shift(21.632, 7.66), 21.253)
  f.sign(label('ՓՅՈՒՆԻԿ', '#5b3332', '#f0d8ae'), 0.97, 2.614, 1.581, 4.183, 0.617)
}
function hotel(f, outline) {
  // The view across the tennis courts shows a low light strip under
  // a dark overhang. The pavement side has a taller stepped entrance.
  outline(7.08, 0xd7cbb9, (e, w) => {
    if (w < 1.58) return
    const courts = w > 62
    if (courts) {
      e.panel(0, 0.059, 6.983, 0.053, w, 0xf0ece7, 24, 1.18)
      row(19, w - 0.817, (x, i) => {
        const service = i === 8 || i === 18
        casement(e, x, service ? 0.085 : 1.225, 2.913, service ? 2.62 : 1.428, 0.107, i, 0xd4cec0)
        e.panel(x, 3.59, 4.857, 0.137, 2.983, 0x4c5052, 29.25, 0.47)
        for (let s of [-1, 0, 1]) band(e, x + s * 0.809, 4.226, 0.167, 0.052, 1.32, 0xc9bdb6)
        band(e, x - 1.707, 2.681, 0.167, 0.098, 4.753, 0xa69985)
      })
      e.box(0x4c4d4b, 0, 5.219, 0.961, w + 0.652, 0.252, 2.447)
      for (let y of [3.039, 4.92]) ledge(e, 0, y, 0.276, w, 0.243, 0.224, 0xad9f89)
      e.panel(0, 5.369, 7.12, 0.084, w, 0x687d85, 21)
      row(28, w, (x) => band(e, x, 6.243, 0.119, 0.068, 1.783, 0xbdc0bc))
      return
    }
    row(Math.max(1, Math.round(w / 3.223)), w - 0.352, (x, i) => {
      const enter = w > 31 && i === 5
      const size = Math.min(w * 0.709, 2.397)
      casement(e, x, enter ? 0.052 : 0.659, size, enter ? 2.763 : 1.975, 0.148, i, iron)
      casement(e, x, 4.019, size, 1.733, 0.145, i + 1, 0xd3c5b1)
    })
  })
  f.box(iron, 0, 3.973, 1.124, 14.783, 0.291, 2.318)
  f.sign(label('ORANGE HOTEL', '#ad522f', '#fbe5c6'), 0, 3.869, 2.314, 9.26, 0.944)
}
function fitness(f, outline) {
  outline(7.19, milk, (e, w) => {
    if (w < 1.385) return
    const n = Math.max(1, Math.round(w / 3.605)),
      main = w > 55
    e.panel(0, -0.133, 7.288, 0.072, w, 0xcbd1cb, 21)
    row(n, w, (x, i) => {
      e.panel(x, 0.048, 5.66, 0.136, w / n - 0.339, glass, 29.27, 0.636)
      band(e, x, 3.213, 0.219, w / n - 0.315, 0.083, iron)
      band(e, x, 2.834, 0.216, 0.067, 5.632, iron)
      ledge(e, x - (w / n) * 0.5, 3.484, 0.467, 0.407, 7.059, 0.412, milk)
      e.panel(x, 5.931, 6.973, 0.142, w / n - 0.887, 0x4a5153, 21)
    })
    if (!main) return
    for (let s of sides) e.box(milk, s * 4.249, 3.49, 0.492, 0.89, 7.13, 0.968)
    e.panel(0, 0.063, 7.472, 0.719, 7.629, 0x385467, 29.25, 0.498)
    for (let i = -3; i <= 3; i++) band(e, i * 1.072, 3.819, 0.789, 0.077, 7.387, iron)
    for (let i = 1; i <= 6; i++) band(e, 0, 1.194 * i, 0.794, 7.721, 0.051, iron)
    e.quad(
      [
        [-4.133, 7.189, 0.813],
        [4.133, 7.189, 0.813],
        [0, 9.054, 0.813],
        [0, 9.054, 0.813],
      ],
      21,
      glass,
    )
    for (let s of sides) e.box(0x53565e, 2.103 * s, 8.137, 0.867, 4.752, 0.205, 0.246, -0.414 * s)
  })
  f.box(iron, 0, 3.426, 1.142, 8.416, 0.263, 2.037)
  f.sign(label('ORANGE FITNESS', '#24303c', '#f4e3d7', 7), 0, 3.399, 2.193, 6.844, 0.772)
}
function club(f, outline) {
  outline(4.168, 0xd4cdc5, (e, w) => {
    if (w < 2.084) return
    e.panel(0, -0.132, 4.141, 0.054, w, 0xe3e2de, 24)
    row(Math.max(1, Math.round(w / 2.549)), w - 0.343, (x, i) => {
      if (Math.hypot(e.x, e.z) < 0.495 && i === 2) casement(e, x, 0.097, 1.874, 2.38, 0.147, i, iron)
      else casement(e, x, 1.648, Math.min(1.848, w * 0.64), 1.057, 0.116, i, 0xbfc9ca)
    })
    e.quad(
      [
        [-w * 0.5, 2.856, 0.219],
        [w * 0.5, 2.856, 0.219],
        [w * 0.5, 4.317, 0.775],
        [-w * 0.5, 4.317, 0.775],
      ],
      24,
      0xeae9eb,
    )
    e.box(0x777772, 0, 4.319, 0.318, w, 0.162, 0.966)
    for (let x of [-w * 0.439, w * 0.38]) e.box(0x898c88, x, 1.424, 0.181, 0.142, 2.812, 0.246)
  })
  f.sign(label('ՖԱ ՓՅՈՒՆԻԿ    •    4/7', '#274381', '#faf5df', 8), 0, 3.462, 0.847, 7.453, 0.778)
}
export function sportsBuilding(id) {
  switch (id) {
    case 379074873:
      return rehab
    case 189789206:
      return hotel
    case 376714337:
      return fitness
    case 1005877372:
      return club
  }
}
