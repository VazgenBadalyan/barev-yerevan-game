// Approaching the market along Hanrapetutyan and the two sides of Vardanants.
// Reuse the street atlas for all of the stone, window, shadow and grille work.
import { sides, band, row, ledge, opening, iron, linen } from './amiryanStone.js'
import { ac, lattice } from './amiryanWest.js'
import { ribbon, ground, apron } from './saryanFronts.js'

const stone = 0xe0b67c,
  sand = 0xeacf9b,
  gray = 0x605956,
  umber = 0x553e37,
  red = 0xb02632
const glass = 0x88a7b7,
  silver = 0xb8b1a1
function skin(f, w, h, paint, kind = 1) {
  f.panel(0, -0.399, h, 0.038, w, paint, kind, 0.951)
}
function curtain(f, x, base, top, z, w, col, n, rows, sash = 0x444750) {
  const height = (top - base) / rows
  f.panel(x, base, top, z, w, sash, 21)
  for (let j = 0; j < rows; j++) {
    const y = base + j * height
    f.panel(x, y + 0.031, y + height - 0.031, z + 0.022, w - 0.08, col, 29.18, 0.81)
  }
  row(n - 1, (w * (n - 1)) / n, (t) => f.panel(t, base, top, z + 0.04, 0.048, sash, 21), x)
}
function tower(b, k, f, w, h, grade, busy) {
  skin(f, w, h, stone)
  if (k !== 1) {
    const n = Math.max(1, Math.floor(w / 4.579))
    row(n, w, (x, i) => {
      if (i % 4 === 0) return
      ledge(f, x, h * 0.51, 0.14, (w / n) * 0.85, h * 0.804, 0.135, 0xcba26c, 1)
      curtain(f, x, 3.927, h - 1.872, 0.182, (w / n) * 0.779, glass, 3, 10)
    })
    return
  }
  const span = w * 0.312,
    grey = 0x645f58
  for (const s of sides) {
    const x = s * span
    ledge(f, x, h * 0.571, 0.734, 3.813, h * 0.877, 0.768, stone, 1)
    ledge(f, x, 6.803, 0.886, 3.816, 0.31, 0.881, 0xc49855, 1)
    curtain(f, x, 7.203, h - 0.241, 0.766, 2.838, 0x8699a7, 3, 14)
    f.panel(x, 2.971, 6.648, 0.055, 3.043, grey, 21)
    ribbon(f, x, 3.472, 6.392, 0.1, 2.816, 2, gray)
    ribbon(f, x, grade(x) + 0.409, 2.947, 0.167, 5.042, 3, gray)
    band(f, x, 1.87, 0.227, 4.815, 2.076, red)
    for (const y of [1.04, 2.714]) band(f, x, y, 0.25, 4.783, 0.073, 0xe88568)
    const u = s * 2.123
    curtain(f, u, 7.512, h - 3.525, 0.105, 1.137, 0x70808b, 1, 10)
    ledge(f, u, 12.199, 0.588, 1.213, 0.452, 0.57, stone, 1)
    ledge(f, u, h - 3.057, 0.611, 1.344, 0.454, 0.61, stone, 1)
    for (const x1 of [s * 4.013, s * 8.631])
      ledge(f, x1, h * 0.544, 0.203, 0.242, h * 0.756, 0.198, 0xc69b62, 1)
  }
  ledge(f, 0, h * 0.604, 0.804, 3.104, h * 0.792, 0.85, stone, 1)
  curtain(f, 0, 7.183, h - 0.35, 0.824, 2.647, 0x8399a6, 3, 14)
  ledge(f, 0, (h + 9.887) * 0.5, 0.955, 1.06, h - 9.887, 0.298, stone, 1)
  f.panel(0, 0.08, 6.952, 0.067, 5.873, gray, 21)
  ribbon(f, 0, 3.384, 6.547, 0.123, 5.034, 3, gray, glass)
  for (const s of sides) ribbon(f, 1.631 * s, 0.132, 2.953, 0.133, 1.218, 1, gray)
  ledge(f, -0.336, 3.211, 0.85, 5.327, 0.632, 0.818, grey)
}
function low(b, k, f, w, h, grade) {
  skin(f, w, h, sand)
  if (k === 8 || k === 1) {
    row(6, w * 0.91, (x) => {
      f.panel(x, 1.222, 4.129, 0.072, 2.887, 0xb39c79, 1)
      ribbon(f, x, 5.527, h - 1.175, 0.104, 2.782, 3, gray)
    })
    return
  }
  // From the air the hipped red roof continues behind the dark glass screen.
  const top = h + 4.731
  ledge(f, 0, (8.419 + top) / 2, 0.013, w * 0.983, top - 8.419, 0.864, gray)
  curtain(f, 0, 8.817, top - 0.143, 0.087, w * 0.973, 0x607786, 10, 4)
  const bay = w / 3
  for (const side of sides) {
    const x = side * bay
    ledge(f, x, h * 0.474, 0.169, bay, 0.908 * h, 0.181, stone, 1)
    curtain(f, x, 3.919, h - 0.356, 0.242, bay * 0.449, glass, 1, 3)
    for (const d of sides) {
      for (let j = 0; j < 3; j++) {
        const z = 0.37 + j * 0.171,
          u = x + d * (bay * 0.408 - j * 0.506)
        ledge(f, u, 5.092, z, 0.502, 9.949, z, sand, 1)
        ledge(f, u, h - 0.362, z + 0.104, 0.732, 0.326, z + 0.136, sand, 1)
      }
    }
    ledge(f, x, h + 0.013, 0.869, bay + 0.041, 0.598, 0.96, sand, 1)
    ribbon(f, x, grade(x) + 0.163, 3.479, 0.269, bay * 0.543, 3, gray, 0xb7c1b7, 12)
    band(f, x, 3.31, 0.731, 4.286, 0.611, side < 0 ? 0x436846 : 0xb23f37)
    curtain(f, side * 1.583, 3.917, h + 0.134, 0.49, 2.444, 0x81b0c1, 1, 3)
  }
  for (const x of [-3.248, 0, 3.248]) ledge(f, x, 7.156, 0.772, 0.641, 6.736, 0.741, sand, 1)
  ledge(f, 0, h + 0.489, 0.93, bay + 0.347, 0.767, 1.022, stone, 1)
  ledge(f, 0, 3.616, 1.105, bay + 0.064, 0.864, 1.176, gray)
  f.panel(0, 0.03, 3.198, 0.073, bay - 0.189, 0x261f1c, 21)
  for (const s of sides) ribbon(f, s * 1.57, 0.061, 3.134, 0.142, 2.974, 3, iron, 0xcfc0aa, 14)
}

// Low triangular street corner. The upper ribbon curves along the
// edges of two adjoining footprints. The narrow drum belongs to 18/1.
function medical(b, k, f, w, h, grade, busy) {
  const entrance = b.id === 17854705
  const round = entrance && k >= 2 && k <= 8
  const buff = 0xd0b17c
  skin(f, w, h, buff)
  const angle = entrance ? 0.07 : 0.106
  if (round) {
    band(f, 0, 3, 0.089, w + 0.025, 0.055, 0xa87556)
    if (k === 6) curtain(f, 0, 0.279, h - 0.115, 0.114, 0.643, 0x435460, 1, 6)
    ledge(f, 0, h - 0.17, 0.156, w + 0.165, 0.267, 0.178, buff)
    return
  }
  const n = Math.max(1, Math.round(w / 1.489))
  if (!entrance || k === 9) {
    row(n, w, (x, i) => {
      if (!busy(x, (w / n) * 0.405)) {
        f.panel(x, 0.096, 3.8, angle, w / n - 0.05, i > 3 ? 0x54727a : 0x94a8a5, 21, 0.65)
        f.panel(x, 2.587, 3.786, angle + 0.013, w / n - 0.048, 0x67868c, 29.18)
        band(f, x, 2.588, angle + 0.027, w / n, 0.062, gray)
        if (!entrance && k === 6) band(f, x, 0.812, 0.184, w / n, 0.913, 0xc7872f)
      } else f.panel(x, 2.766, 3.777, angle, w / n - 0.052, 0x8caaaa, 10)
      f.panel(x, 4.78, 8.198, angle, w / n - 0.028, 0x8eaaaa, i === 3 ? 29 : 29.18, 0.894)
    })
    for (const [height, thick] of [
      [4.27, 0.91],
      [8.811, 0.96],
    ]) {
      ledge(f, 0, height, 0.63, w + 0.171, thick, 0.695, buff, 1)
      band(f, 0, height + thick * 0.52, 0.641, w + 0.178, 0.056, gray)
    }
    for (const y of [4.934, 5.517]) band(f, 0, y, 0.564, w + 0.063, 0.053, gray)
    band(f, 0, h - 0.433, 0.098, w, 0.567, 0x80aab0)
  }
}
function highrise(b, k, f, w, h, grade, busy) {
  const lamps = b.id === 472676588
  const ivory = 0xe1c092
  skin(f, w, h, ivory)
  const count = lamps ? 23 : 15,
    base = lamps ? 9.362 : 7.947
  const n = lamps ? count - 3 : count - 2,
    step = (h - base) / n
  if (lamps && k === 7) {
    ribbon(f, 0, 0.092, 3.223, 0.085, w * 0.596, 9, 0x564937, 0x806a5e, 29.18)
    ribbon(f, 0, 4.024, 6.89, 0.134, w * 0.601, 8, 0x635548, 0x60493f, 29.18)
    ledge(f, 0, 3.571, 0.441, w * 0.613, 0.731, 0.497, 0xe3cdab, 1)
    row(10, w * 0.55, (x, i) => {
      const y = 1.474 + (i % 4) * 0.319,
        size = i % 2 ? 0.359 : 0.524
      band(f, x, y * 0.5 + 1.57, 0.166, 0.026, 3.14 - y, 0x59483a)
      f.quad(
        [
          [x - size, y, 0.192],
          [x + size, y, 0.192],
          [x + 0.192, y + 0.356, 0.192],
          [x - 0.192, y + 0.356, 0.192],
        ],
        31,
        0xd19a58,
      )
      band(f, x, y + 0.008, 0.205, 2 * size, 0.046, 0xffecc8)
    })
    // Warm brass hoops behind the upper windows.
    row(7, w * 0.55, (x, i) => {
      const y = 5.353 + (i % 3) * 0.376,
        r = i % 2 ? 0.345 : 0.527
      const point = (k, r) => [
        x + Math.cos((k * Math.PI) / 6) * r,
        y + Math.sin((k * Math.PI) / 6) * r,
        0.221,
      ]
      band(f, x, (y + 6.86) * 0.5, 0.221, 0.032, 6.86 - y, 0xf6cf85)
      for (let j = 0; j < 12; j++) {
        f.quad([point(j, r), point(j + 1, r), point(j + 1, r - 0.05), point(j, r - 0.05)], 31, 0xffca73)
      }
    })
    ledge(f, -0.761, 4.756, 0.517, 0.662, 9.864, 0.58, sand, 1)
    ribbon(f, 0, 7.285, base - 0.045, 0.147, w * 0.603, 8, gray)
  } else {
    ground(f, w, 3.228, grade, busy, 'work')
    ribbon(f, 0, 4.053, 6.392, 0.106, w * 0.569, Math.max(2, Math.round(w / 2.906)), silver, 0xa3afb7, 29.18)
  }

  const front = lamps ? k === 7 : k === 6 || k === 4
  for (let j = 0; j < n; j++) {
    const y = base + j * step
    if (front) {
      const span = w * 0.612
      ribbon(f, 0, y + 0.33, y + step - 0.185, 0.176, span, 6, umber)
      if (lamps) {
        ledge(f, 0, y + 0.037, 1.878, span + 0.371, 0.273, 1.922, 0xaf886b)
        band(f, 0, y + 0.679, 1.661, span + 0.286, 1.055, 0x9a836c)
        band(f, 0, y + 1.225, 1.721, span + 0.317, 0.089, umber)
        ledge(f, -0.76, y + step * 0.5, 1.838, 0.29, step, 0.186, ivory)
      } else {
        for (let i = 0; i < 3; i++) {
          const x = ((i - 1) * span) / 3
          for (const s of sides) {
            const a = x + (s * span) / 6
            f.quad(
              [
                [x, y, 1.175],
                [a, y, 0.387],
                [a, y + 0.994, 0.387],
                [x, y + 0.994, 1.175],
              ],
              1,
              sand,
            )
            f.quad(
              [
                [x, y + 0.994, 1.175],
                [a, y + 0.994, 0.387],
                [a, y + 1.119, 0.387],
                [x, y + 1.119, 1.175],
              ],
              21,
              gray,
            )
          }
        }
      }
      for (const s of sides) f.panel(s * w * 0.392, y + 0.537, y + step - 0.471, 0.078, 1.641, glass, 8)
    } else if (w > 6.11)
      row(Math.round(w / 3.72), w * 0.938, (x, i) =>
        f.panel(x, y + 0.49, y + step - 0.497, 0.098, 1.637, glass, 7 + ((i + j) % 4)),
      )
  }
}

// Market side. Tinted tuff, security grilles over the two lowest rows,
// late balcony infills and stone bands stop at the chamfer of the corner.
function rails(f, x, y, w, h, z) {
  row(Math.max(5, Math.round(w / 0.171)), w, (p) => f.panel(p, y, y + h, z, 0.031, iron, 21), x)
  for (const d of [0.124, h * 0.443, h - 0.114]) band(f, x, y + d, z + 0.008, w, 0.041, iron)
}
function old(b, k, f, w, h, grade, busy) {
  const end = b.id === 98621068,
    back = b.id === 217841329
  const warm = end ? 0xc08b68 : back ? 0xb27959 : 0xc28c68
  const market = b.id === 217841330 || b.id === 218703429
  const arched = b.id === 217841330 && k === 0
  const stalls = b.id === 218703429 && k === 3
  const n = arched ? 16 : Math.max(2, Math.round(w / (market ? 3.97 : 4.6)))
  skin(f, w, h, warm)
  f.panel(0, -0.17, 1.317, 0.057, w, 0x836953, 1)
  const floors = b.profile.floors,
    step = (h - 0.679) / floors
  const pane = Math.min(1.863, (w / n) * 0.536)
  for (const j of [1, 2, floors - 1]) {
    const y = j * step
    ledge(f, 0, y, 0.231, w + 0.08, 0.143, 0.249, warm, 1)
    band(f, 0, y - 0.168, 0.152, w, 0.105, 0x765249)
  }
  row(n, w * 0.962, (x, i) => {
    const narrow = back && i % 3 === 2
    let shop = (stalls && i === 3) || (back && i === 2)
    const free = !busy(x, pane * 0.53)
    if (free) {
      const low = grade(x)
      if (arched && i % 4 === 2) {
        opening(f, x, low + 0.062, 1.985, 1.433, 1.199, 0.315, 0.265, warm, 0.205)
        ribbon(f, x, 0.157, 2.128, 0.124, 2.335, 3, umber)
        rails(f, x, 0.257, 2.212, 1.79, 0.218)
      } else if (shop) {
        ribbon(f, x, low + 0.083, 2.859, 0.197, 2.493, 2, linen, 0xcdddd7, 14)
        band(f, x, 3.044, 0.262, 2.574, 0.447, linen)
      } else {
        ribbon(f, x, low + 0.745, 2.614, 0.144, pane, 3, back ? linen : gray)
        if (market || i % 4 === 1) rails(f, x, 0.788, pane, 1.844, 0.234)
      }
    }
    for (let j = 1; j < floors; j++) {
      const y = j * step
      const balcony =
        j > 1 && j < floors - 1 && ((i % 4 === 2 && j % 2 === 0) || (i + 2 * j) % 5 === 1) && !narrow
      const top = j === floors - 1
      const a = narrow ? 1.346 : pane
      if (top) opening(f, x, y + 0.619, y + 1.889, a * 0.58, 0.695, 0.274, 0.237, warm, 0.174)
      const bottom = balcony ? y + 0.162 : y + 0.569
      ribbon(f, x, bottom, y + (top ? 2.041 : 2.427), 0.135, a, 3, i % 3 === 1 ? gray : linen)
      if (j === 1 && market) rails(f, x, bottom, a, 1.859, 0.238)
      if (balcony) {
        const tint = [0x333639, 0x685447, 0x847775, 0x313a47][(i + j) % 4]
        if ((i + j) % 6 === 3) {
          ledge(f, x, y + 0.681, 1.06, 2.771, 0.988, 1.085, 0xb39278, 1)
          ribbon(f, x, y + 1.158, y + step - 0.044, 1.066, 2.612, 4, tint)
          ledge(f, x, y + step - 0.104, 1.087, 2.867, 0.162, 1.114, 0x9b8167)
        } else lattice(f, x, y + 0.199, 2.608, 0.932, tint)
        if (i % 4 === 2) apron(f, x, y + step - 0.031, 2.818, i % 3 === 0 ? 0x87674e : 0x6a5759, 1.23)
      } else if ((i * 17 + j * 11 + k) % 13 === 0) ac(f, x + 1.37, y + 2.06, 0.568)
    }
  })
  if (arched) {
    band(f, 0, 2.895, 0.609, w, 0.124, 0x57483f)
    for (const x of [-16.208, 10.205]) band(f, x, h * 0.522, 0.311, 0.136, h * 0.955, 0x51403b)
    apron(f, 16.394, 3.135, 10.671, 0x8c4234, 1.806)
  }
  ledge(f, 0, h - 0.435, 0.379, w, 0.412, 0.436, 0xcda17d, 1)
  band(f, 0, h - 0.146, 0.423, w, 0.145, umber)
}

// High arched stair windows, grey basal panels, then the paired openings.
// Continue the ground and top courses across the narrow chamfer.
function tallArch(b, k, f, w, h, grade, busy) {
  const tint = 0xd39a5d,
    dark = 0x484a51
  skin(f, w, h, tint)
  f.panel(0, -0.413, 3.926, 0.073, w, 0x76675c, 22)
  ledge(f, 0, 4.012, 0.286, w + 0.081, 0.172, 0.323, 0xa4937f)
  const narrow = k === 6
  const front = k === 4 || k === 5 || k === 7
  if (!narrow) {
    const count = k === 5 ? 1 : Math.max(1, Math.round(w / 4.566)),
      step = w / count
    row(count, w, (x, i) => {
      const cut = step * 0.323
      if (!busy(x, cut)) {
        if (front) {
          opening(f, x, grade(x) + 0.03, 2.164, cut, 1.433, 0.356, 0.257, gray, 0.204)
          ribbon(f, x, grade(x) + 0.043, 2.293, 0.212, cut * 1.68, 3, iron, glass, 13)
        } else ribbon(f, x, 0.817, 3.311, 0.136, cut * 1.409, 3, gray)
      }
      if (front) {
        opening(f, x, 4.5, 9.013, cut, 1.446, 0.271, 0.244, tint, 0.151)
        ribbon(f, x, 4.546, 9.228, 0.161, cut * 1.776, 3, dark, 0x97bdd9, 29.18)
        band(f, x, 6.981, 0.226, cut * 1.882, 0.108, dark)
      } else {
        ribbon(f, x, 4.633, 6.508, 0.121, cut * 1.379, 3, dark)
        opening(f, x, 7.548, 8.668, cut * 0.849, 1.114, 0.343, 0.347, stone, 0.238)
        ribbon(f, x, 7.631, 9.015, 0.156, cut * 1.483, 3, dark)
      }
      const n = k === 5 ? 3 : 2
      row(
        n,
        Math.min(step * 0.74, 3.642),
        (u) => {
          opening(f, u, 10.917, 12.106, 0.486, 0.515, 0.204, 0.169, tint, 0.097)
          f.panel(u, 10.974, 12.11, 0.147, 0.799, 0x8aaab4, 8)
        },
        x,
      )
    })
  }
  ledge(f, 0, h - 0.184, 0.422, w + 0.141, 0.349, 0.428, 0xb58152, 1)
  band(f, 0, h - 0.445, 0.279, w + 0.087, 0.087, 0x825543)
}
function flats(b, k, f, w, h, grade, busy) {
  const pale = 0xaa7d61
  skin(f, w, h, pale)
  ground(f, w, 3.768, grade, busy, 0x503d34)
  const step = (h - 4.394) / 5
  row(13, w * 0.957, (x, i) => {
    for (let j = 0; j < 5; j++) {
      const y = 3.981 + j * step
      const top = j === 4,
        round = top || j === 2
      const balcony = (j === 1 && i % 3 === 1) || (j === 3 && i % 4 === 1)
      if (round) opening(f, x, y + 0.463, y + 1.77, 1.082, 0.9, 0.31, 0.314, j === 2 ? 0x96664f : pale, 0.192)
      ribbon(f, x, y + (balcony ? 0.228 : 0.529), y + (round ? 1.944 : 2.37), 0.144, 1.669, 3, linen)
      if (balcony) lattice(f, x, y + 0.26, 2.64, 1.002, 0x5a534a)
      else if ((j + 5 * i) % 9 === 1) ac(f, x + 1.39, y + 1.832, 0.713)
    }
  })
  for (const y of [3.924, h - 3.839, h - 0.394]) {
    ledge(f, 0, y, 0.537, w + 0.155, 0.27, 0.572, 0xbb8e6d, 1)
    band(f, 0, y - 0.278, 0.242, w, 0.091, umber)
  }
  for (const x of [-20.3, 16.1]) ledge(f, x, 11.6, 0.244, 0.437, 15.352, 0.204, 0xba8865, 1)
}
function corner(b, k, f, w, h, grade, busy) {
  const plaster = 0xf1d49d
  skin(f, w, h, plaster)
  ground(f, w, 3.946, grade, busy, 0x373531)
  ledge(f, 0, 3.905, 0.514, w + 0.29, 0.261, 0.517, 0xb4a48b)
  const n = Math.max(1, Math.round(w / 4.86))
  const cut = k === 1 || k === 2 || k === 3
  for (let j = 0; j < 4; j++) {
    const y = 4.016 + j * 3.048
    row(n, w * 0.955, (x, i) => {
      ribbon(f, x, y + 0.638, y + 2.436, 0.121, Math.min(1.722, w * 0.541), 3, 0xeee0c8)
      if ((cut || (k === 5 && i < 2) || (k === 0 && (i >= n - 2 || i % 5 === 2))) && j !== 3) {
        const depth = k === 2 ? 0.78 : 1.026
        ledge(f, x, y + 0.222, depth, w / n + 0.243, 0.215, depth + 0.07, plaster, 1)
        ledge(f, x, y + 0.608, depth, w / n + 0.241, 0.723, 0.156, plaster, 1)
        band(f, x, y + 1.006, depth + 0.03, w / n + 0.229, 0.069, 0x86765e)
        row(8, w / n, (t) => band(f, t, y + 1.18, depth - 0.043, 0.033, 0.369, umber), x)
        band(f, x, y + 1.357, depth - 0.031, w / n, 0.054, umber)
      }
    })
  }
  if (k === 4) curtain(f, 0, 4.097, h - 0.39, 0.209, w * 0.652, 0x9daaaa, 3, 6)
  ledge(f, 0, h - 0.289, 0.534, w + 0.25, 0.362, 0.542, 0xdfc299, 1)
}

export function vardanantsFace(b, k) {
  switch (b.id) {
    case 216061424:
      if (k === 0 || k === 1 || k === 2 || k === 10) return tower
      break
    case 218754250:
      if (k === 0 || k === 8 || k === 1) return low
      break
    case 218703428:
      if (k === 4) return old
      break
    case 218703429:
      if (k === 3) return old
      break
    case 217841329:
      if (k === 1 || k === 2) return old
      break
    case 217841330:
      if (k === 0 || k === 1) return old
      break
    case 98621068:
      if (k <= 2) return old
      break
    case 472676589:
      if (k === 4 || k === 5 || k === 6 || k === 7 || k === 8) return medical
      break
    case 17854705:
      if (k >= 2 && k <= 9) return medical
      break
    case 472676587:
      if (k === 4 || k === 6 || k === 0 || k === 2) return highrise
      break
    case 472676588:
      if (k === 6 || k === 7 || k === 5 || k === 9) return highrise
      break
    case 82683581:
      if (k >= 4 && k <= 8) return tallArch
      break
    case 472698226:
      if (k === 0) return flats
      break
    case 31856603:
      if (b.pts.length > 10 && k <= 5) return corner
      break
  }
}
