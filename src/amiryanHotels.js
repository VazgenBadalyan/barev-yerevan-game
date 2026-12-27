import { upperNational } from './amiryanPlan.js'
import { type } from './amiryanSquare.js'
import { iron, linen, gold, sides, row, crown, band, ledge, opening, casement } from './amiryanStone.js'
const brass = 0xcead68,
  buff = 0xffdeae,
  honey = 0xdda87d

// A shallow standing-seam roof and hooded dormers above the former
// Hripsime school. The central pavilion rises above the two long wings.
function roof(f, x, y, w, z) {
  const slope = (u, d = 0) => [u, y + d, z]
  const ridge = (u, d = 0) => [u, y + 1.925 + d, z - 3.344]
  const a = x - w / 2,
    b = x + w / 2
  f.quad([slope(a), slope(b), ridge(b), ridge(a)], 21, 0x999e87)
  f.quad([ridge(a), ridge(b), [b, y, z - 7.61], [a, y, z - 7.61]], 21, 0x898c7b)
  for (const u of [a, b]) f.quad([slope(u), ridge(u), [u, y, z - 7.61], slope(u)], 21, 0x8b8b76)
  row(
    Math.round(w / 0.571),
    w,
    (u) =>
      f.quad(
        [slope(u, 0.016), slope(u + 0.032, 0.016), ridge(u + 0.032, 0.016), ridge(u, 0.016)],
        21,
        0x757965,
      ),
    x,
  )
}
export function hrip(f) {
  // Greenish grey plaster, all of it: "Amiryan 28, Hripsime's School for Girls" (Armenian World, 2025, CC BY-SA 4.0).
  const brown = 0x858883,
    russet = 0x8c8f8a,
    stone = 0x9a9d97,
    beam = 0x7f827d
  f.panel(0, -0.7, 8.751, 0.132, 46.26, stone, 36)
  f.panel(0, -0.4, 4.067, 0.159, 46.284, russet, 36)
  for (let i = 0; i < 9; i++) band(f, 0, 0.447 + i * 0.407, 0.19, 46.269, 0.049, 0x6d716b)
  for (const s of sides) {
    const x = s * 14.446
    roof(f, x, 8.721, 17.451, 0.486)
    row(
      3,
      17.071,
      (u, j) => {
        // Three pairs of openings between slender piers on each side.
        for (const k of sides) {
          const v = u + k * 1.233
          casement(f, v, 0.763, 1.313, 2.464, 0.221, 3 + j, 0x5f4039, 0x88756f)
          casement(f, v, 4.74, 1.419, 2.699, 0.232, j, 0x513832, 0x9c8a83)
          ledge(f, v, 7.684, 0.418, 2.025, 0.136, 0.361, brown)
          ledge(f, v, 4.524, 0.45, 1.988, 0.161, 0.386, beam)
        }
        ledge(f, u, 6.016, 0.382, 0.389, 3.885, 0.32, stone, 36)
        opening(f, u, 8.717, 9.431, 0.591, 0.589, 0.489, 0.128, 0x8f938c, 0.233, iron)
        band(f, u, 9.256, 0.347, 0.063, 1.096, 0x8f938c)
        ledge(f, u - 1.878, 9.612, -1.775, 0.713, 0.868, 0.726, brown, 36)
        ledge(f, u - 1.878, 10.076, -1.735, 0.898, 0.175, 0.806, russet)
      },
      x,
    )
    for (let i = -1; i <= 1; i++)
      ledge(
        f,
        x,
        8.339 + i * 0.191,
        0.533 + i * 0.107,
        17.484,
        0.182,
        0.413 + i * 0.091,
        i === 0 ? brown : stone,
      )
  }
  ledge(f, 0, 5.192, 0.612, 11.645, 10.38, 1.386, russet, 36)
  row(3, 10.39, (u, j) => {
    if (j === 1) {
      f.panel(0, 0.099, 3.428, 0.711, 2.36, 0x44302b, 21)
      for (const s of sides) {
        f.panel(s * 0.569, 0.305, 3.218, 0.77, 0.997, 0x754638, 25)
        f.panel(s * 0.569, 1.472, 2.953, 0.803, 0.772, 0x745b51, 10)
        band(f, s * 0.184, 1.184, 0.845, 0.055, 0.313, gold)
      }
    } else casement(f, u, 0.746, 1.35, 2.517, 0.701, 2, 0x54342a)
    opening(f, u, 4.241, 7.368, 1.137, 1.121, 1.061, 0.269, stone, 0.368, 0x453335)
    casement(f, u, 4.257, 1.973, 3.092, 0.749, j + 1, 0x553b32)
    ledge(f, u, 4.124, 1.211, 2.677, 0.223, 0.611, beam)
    row(12, 2.49, (a) => band(f, a, 4.674, 1.162, 0.047, 0.958, iron), u)
    band(f, u, 5.122, 1.17, 2.517, 0.083, iron)
  })
  for (const s of sides) ledge(f, s * 5.333, 6.66, 1.008, 0.697, 5.353, 0.61, stone, 36)
  for (const [y, w, d] of [
    [0.302, 46.296, 0.785],
    [3.788, 46.374, 0.836],
    [4.013, 46.377, 0.968],
    [9.185, 11.685, 0.923],
    [9.644, 11.849, 1.169],
    [10.294, 11.72, 1.079],
  ])
    ledge(f, 0, y, d, w, y === 0.302 ? 0.64 : 0.189, d, y === 0.302 ? 0x6b6c69 : brown, 36)
  roof(f, 0, 10.347, 11.787, 1.034)
  row(3, 10.493, (u) => ledge(f, u, 10.609, 1.057, 0.689, 0.546, 0.651, stone, 36))
}

// No. 2. Set the preserved ashlar wall in front of the glass, including
// the passage at its Republic Square end. Only span it above head height.
function bookshop(f) {
  const dark = 0x695c57,
    edge = 0x908078
  ledge(f, 5.91, 4.166, 0.657, 31.9, 8.58, 0.563, dark, 27)
  ledge(f, 24.946, 6.436, 0.657, 6.189, 4.046, 1.564, dark, 27)
  for (let i = 0; i < 16; i++) {
    const y = 0.62 + i * 0.461
    band(f, y < 4.35 ? 5.931 : 9.013, y, 0.682, y < 4.35 ? 31.88 : 38.045, 0.035, 0x433a33)
  }
  for (const [x, w] of [
    [-4.91, 10.17],
    [6.04, 11.16],
    [17.519, 8.514],
  ]) {
    ledge(f, x, 0.322, 0.787, w, 0.548, 0.236, 0x555151, 1)
    for (const s of sides) {
      const a = x + s * (w / 2 - 0.183)
      ledge(f, a, 4.271, 0.796, 0.398, 7.943, 0.192, edge, 27)
      for (let k = 0; k < 8; k++) band(f, a, 0.54 + k * 0.461, 0.808, 0.425, 0.05, iron)
    }
  }
  const slots = [
    [-7.44, 2.16],
    [-2.188, 1.89],
    [1.98, 1.479],
    [5.048, 1.527],
    [8.419, 1.587],
    [14.079, 1.546],
    [16.99, 1.466],
    [19.933, 1.446],
  ]
  for (let [i, [x, w]] of slots.entries()) {
    const entry = i === 0 || i === 3
    casement(
      f,
      x,
      entry ? 0.121 : 1.102,
      w,
      entry ? 3.057 : 2.051,
      0.812,
      i,
      0xd9d6c6,
      entry ? 0xe2d9c2 : 0xb4c6cc,
    )
    if (entry) f.panel(x, 0.117, 2.191, 0.845, w - 0.12, 0xe1dbcd, 18, 0.73)
    casement(f, x, 4.975, w, 2.203, 0.785, i + 1, 0xc6c6bf)
    ledge(f, x, 7.477, 0.918, w + 0.57, 0.191, 0.326, edge)
    for (const s of sides) ledge(f, x + s * (w * 0.5 + 0.17), 6.079, 0.873, 0.173, 2.602, 0.261, edge, 27)
  }
  casement(f, 24.816, 4.949, 2.702, 2.28, 0.815, 1)
  for (const [y, d, h] of [
    [4.226, 0.945, 0.222],
    [7.834, 0.92, 0.12],
    [8.074, 1.072, 0.242],
    [8.479, 0.858, 0.074],
  ])
    ledge(f, 9.009, y, d, 38.135, h, d - 0.4, edge, 27)
  for (const x of [-5.157, 9.09, 23.06]) {
    ledge(f, x, 8.431, 0.793, 5.362, 0.57, 0.387, dark, 27)
    for (const s of sides) ledge(f, x + s * 2.321, 8.572, 0.897, 0.63, 0.763, 0.54, edge, 27)
    ledge(f, x, 8.738, 0.905, 5.462, 0.119, 0.62, edge)
  }
  type(f, -7.46, 3.706, 0.857, 4.325, 0.418, 'ԲՈՒԿԻՆԻՍՏ', '#fff0d7')
  type(f, 1.972, 3.706, 0.857, 9.517, 0.411, 'B O O K I N I S T      •      B O O K S T O R E', '#fff0d7')
  // Downlights over the open court passage, leaving the mapped gap clear.
  for (let i = 0; i < 7; i++)
    band(f, 23.53 + i * 0.405, 4.231 - Math.sin((Math.PI * i) / 6) * 0.189, 0.512, 0.152, 0.14, gold)
}
export function holiday(f) {
  const stone = 0xfff3d6,
    frame = 0x70808a
  f.panel(0, -0.57, 23.46, 0.122, 43.819, stone, 1)
  ledge(f, 24.873, 13.68, 0.1, 6.214, 19.552, 2.151, stone, 1)
  // Continuous curtain wall laid out in narrow panes with a few lit rooms.
  const grid = (x, w, lo, hi, n, m) => {
    f.panel(x, lo - 0.12, hi + 0.12, 0.181, w + 0.215, 0x394552, 21)
    row(
      n,
      w,
      (a, j) => {
        for (let i = 0; i < m; i++) {
          const b = lo + ((hi - lo) * i) / m
          const tone = [0x5984ac, 0x5682a8, 0x597ca3, 0x6285a6][(7 * j + i) % 4]
          f.panel(
            a,
            b,
            b + (hi - lo) / m - 0.048,
            0.206,
            w / n - 0.037,
            tone,
            (i * 11 + j * 7) % 17 < 3 ? 29.2 : 29,
          )
          band(f, a, b, 0.239, w / n, 0.035, frame)
        }
        f.panel(a - w / (n * 2), lo, hi, 0.24, 0.043, frame, 21)
      },
      x,
    )
  }
  grid(6.291, 42.272, 4.125, 15.737, 34, 4)
  for (const [a, w, n] of [
    [-20.37, 1.326, 1],
    [-17.83, 0.866, 1],
    [-15.529, 0.697, 1],
  ])
    grid(a, w, 4.273, 15.67, n, 4)
  const slits = [
    1.65, 0.78, 0.79, 1.64, 1.47, 0.85, 0.82, 1.4, 1.4, 0.73, 1.159, 1.35, 0.826, 0.88, 1.6, 0.9, 1.7, 1.34,
    0.8, 1.5, 0.713,
  ]
  row(
    slits.length,
    48.873,
    (x, j) => {
      const w = slits[j]
      grid(x, w, 16.241, 22.421, w > 1.33 ? 2 : 1, 2)
      f.panel(x - w * 0.5 - 0.102, 16.175, 22.498, 0.26, 0.134, 0xb3a084, 1)
      ledge(f, x, 16.128, 0.331, w + 0.32, 0.12, 0.255, stone)
    },
    3.094,
  )
  f.panel(-16.166, -0.12, 3.982, 0.184, 10.971, 0x2e302f, 21)
  row(4, 10.312, (x, i) => casement(f, x, 0.146, 2.101, 3.133, 0.257, i, iron), -16.21)
  ledge(f, -13.105, 3.526, 1.498, 5.644, 0.227, 1.451, iron)
  type(f, -13.105, 3.849, 1.538, 4.982, 0.625, 'Holiday Inn', '#91bd55')
  ledge(f, 3.091, 23.469, 0.449, 49.931, 0.217, 0.431, stone)
  type(f, 5.327, 24.183, 0.241, 8.16, 1.491, 'Holiday Inn', '#529c46')
  bookshop(f)
}
const nationalEaves = upperNational.base
function redCanopy(f, x, w, colour) {
  const a = x - w / 2,
    b = x + w / 2
  f.quad(
    [
      [a, 3.123, 1.864],
      [b, 3.123, 1.864],
      [b, 3.783, 0.24],
      [a, 3.783, 0.24],
    ],
    21,
    colour,
    null,
    0.71,
  )
  ledge(f, x, 3.017, 1.884, w, 0.213, 0.098, colour)
  band(f, x, 2.952, 1.896, w, 0.038, linen)
  for (const s of sides) f.box(iron, x + s * (w * 0.5 - 0.132), 2.98, 1.046, 0.046, 0.043, 1.712)
}
function canopy(f, x) {
  // Half of a brass barrel vault coming out over the hotel door.
  const point = (a) => [x + 2.812 * Math.cos(a), 4.11 + 2.031 * Math.sin(a)]
  for (let j = 0; j < 20; j++) {
    const a = point((Math.PI * j) / 20),
      b = point((Math.PI * (j + 1)) / 20)
    f.quad(
      [
        [...a, 3.36],
        [...b, 3.36],
        [...b, 0.21],
        [...a, 0.21],
      ],
      21,
      j % 3 ? brass : gold,
      null,
      0.59,
    )
    f.quad(
      [
        [...a, 3.36],
        [...b, 3.36],
        [b[0], b[1] - 0.12, 3.36],
        [a[0], a[1] - 0.12, 3.36],
      ],
      21,
      0x654324,
    )
  }
  for (const s of sides) f.pillar(x + s * 2.77, 3.129, 0.08, 4.179, 0.098, brass)
  type(f, x, 3.61, 0.66, 4.49, 0.523, 'N A T I O N A L', '#e4b66f')
}
function narrowBalcony(f, x, y) {
  ledge(f, x, y, 0.692, 2.768, 0.133, 0.647, honey)
  row(15, 2.628, (a) => f.panel(a, y, y + 0.798, 0.67, 0.04, iron, 21), x)
  for (const h of [0.121, 0.667, 0.785]) band(f, x, y + h, 0.679, 2.682, 0.061, iron)
}
// National's five rows of pairs sit above a double height shop level.
// Its upper volume is drawn separately, behind the pavement cornice.
export function nationalWall(f, w, corner = false) {
  const h = nationalEaves
  f.panel(0, -0.2, 7.264, 0.101, w, 0xfac188, 1)
  f.panel(0, 7.264, h, 0.099, w, 0xffe1bf, 1)
  f.panel(0, -0.44, 0.549, 0.127, w, 0x72625a, 1)
  const n = corner ? 1 : Math.round(w / 6.46)
  row(n, w, (x, j) => {
    const stairs = !corner && (j === 1 || j === n - 2)
    const arch = !corner && j > 0 && j < n - 2
    if (stairs) {
      ledge(f, x, (7.318 + h) / 2, 0.33, 4.46, h - 7.318, 0.316, buff, 1)
      ledge(f, x, h + 0.161, 0.479, 4.387, 0.509, 0.46, buff, 1)
    }
    for (let k = 0; k < 5; k++) {
      const y = 7.926 + k * 3.478
      if (stairs) {
        casement(f, x, y, 2.37, 2.516, 0.417, k, 0x594845, 0xb7d0e3)
        narrowBalcony(f, x, y)
      } else {
        for (const s of sides) {
          const u = x + s * 1.247
          if (k === 3 && j % 3 === 0) opening(f, u, y, y + 1.78, 0.749, 0.486, 0.365, 0.157, buff, 0.195)
          casement(f, u, y, 1.217, 1.797, 0.203, k + j, 0x634539, 0xb9cee7)
        }
      }
    }
    if (arch) {
      opening(f, x, 0.12, 4.613, 2.198, 2.037, 0.409, 0.303, buff, 0.242, 0x889699)
      f.panel(x, 3.782, 4.62, 0.196, 4.205, 0xa1b4b4, 21)
    } else casement(f, x, 4.055, 4.072, 2.058, 0.212, j, 0x846b57)
    f.panel(x, 0.099, 3.401, 0.256, 4.641, 0x756657, 21)
    f.panel(
      x,
      0.164,
      3.229,
      0.304,
      4.329,
      j === 2 ? 0x52483b : 0xd4b597,
      [14, 14, 10, 19, 12, 19, 14, 12, 13][j] ?? 14,
      0.649,
    )
    for (let t = -2; t <= 2; t++) f.panel(x + 1.061 * t, 0.123, 3.248, 0.338, 0.06, iron, 21)
    if (!corner && j === 2) canopy(f, x)
    if (!corner && (j === 0 || j === 1 || j >= n - 3))
      redCanopy(f, x, w / n - 0.15, j < 2 ? 0x594130 : 0xae2522)
  })
  for (const y of [3.64, 7.195, h - 0.106]) ledge(f, 0, y, 0.477, w, 0.174, 0.422, honey, 1)
}
export function national(f) {
  nationalWall(f, 57.941)
  // The recessed bay here is part of the map polygon. Keep the
  // indentation and continue the awning on its far side.
  nationalWall(f.shift(38.246, 0.063), 7.184, true)
  redCanopy(f, 38.23, 6.827, 0xad2019)
  type(f, 11.067, 3.571, 0.604, 4.643, 0.368, 'Coffeeshop Company', '#52342a')
  type(f, -12.444, 3.571, 0.587, 1.729, 0.439, '1st', '#2a221e')
}
