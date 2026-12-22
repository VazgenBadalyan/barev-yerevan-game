import { row, band, ledge, casement, opening, balustrade, iron, linen, sides } from './amiryanStone.js'
import { ac, dish, cornice, lattice } from './amiryanWest.js'

// Detail on the visible street and courtyard walls only. Mapped footprints
// remain authoritative. Dimensions and blocked bays are reconstructions.
const grey = 0x847773,
  plum = 0x703f33,
  ochre = 0xd1ae8a,
  frost = 0xe4ddcd
export function byronFace(b, k) {
  switch (b.id) {
    case 217850619:
      return k === 3 && b.pts.length === 16 && engineer
    case 217850621:
      return k === 7 && upper
    case 49773092:
      return (k === 0 || k === 1) && byronOne
    case 137193598:
      return (k === 6 || k === 7) && byronSix
    case 820109582:
      return (k === 12 || k === 0) && blueCourt
    case 820109583:
      return k === 3 && grove
    case 820109584:
      return (k === 0 || k === 5) && grove
    case 49170989:
      return [11, 12, 13, 14, 15].includes(k) && college
    case 49734487:
      return k === 2 && portico
    case 119476972:
      return k === 4 && barber
    case 217848035:
      return k === 1 && coffee
    case 223145471:
      return k === 4 && market
    case 473048623:
      return k === 0 && basalt
    case 473048626:
      return k === 0 && oriel
  }
}
function shell(f, w, h, tint, base, cut = 0.63, depth = -0.52) {
  f.panel(0, depth, h, 0.062, w, tint, 1)
  f.panel(0, depth, cut, 0.09, w, base, 22)
  ledge(f, 0, cut, 0.185, w, 0.12, 0.15, base, 1)
  ledge(f, 0, h - 0.123, 0.414, w + 0.04, 0.245, 0.4, 0x634b3f)
}
function pipe(f, x, h, c = grey) {
  ledge(f, x, h * 0.499, 0.342, 0.135, h, 0.156, c)
  for (let y = 0.62; y < h; y += 2.98) band(f, x, y, 0.356, 0.173, 0.06, iron)
}
function entry(f, x, y, cap, w, metal = iron) {
  f.panel(x, y, cap, 0.154, w, metal, 21, 0.61)
  for (const s of sides) {
    const u = x + s * w * 0.237
    f.panel(u, y + 0.102, cap - 0.158, 0.168, 0.443 * w, 0x899cae, 9, 0.53)
    band(f, u, y + 0.57, 0.218, 0.462 * w, 0.045, metal)
    band(f, x + s * 0.102, y + 1.11, 0.211, 0.036, 0.378, linen)
  }
  band(f, x, cap - 0.446, 0.194, w, 0.069, metal)
}
function steps(f, x, y, w, count, tone = grey) {
  for (let i = 0; i < count; i++)
    ledge(
      f,
      x,
      y + 0.076 + 0.152 * i,
      0.63 + 0.258 * (count - i),
      w - 0.042 * i,
      0.156,
      0.57 + 0.258 * (count - i),
      tone,
      1,
    )
}
function bars(f, x, y, w, h, c) {
  row(Math.floor(w / 0.159), w, (u) => band(f, u, y + h * 0.5, 0.284, 0.031, h, c), x)
  for (const a of [0.24, 0.66]) band(f, x, y + h * a, 0.293, w, 0.035, c)
}
function box(f, x, y, w, stone, tone, panes = 3, d = 1.187) {
  ledge(f, x, y + 1.44, d, w, 2.88, d, stone, 22)
  row(
    panes,
    w - 0.146,
    (u, i) => {
      f.panel(u, y + 0.81, y + 2.633, d + 0.023, (w - 0.25) / panes - 0.04, tone, 8 + (i % 3), 0.78)
      band(f, u, y + 2.194, d + 0.04, (w - 0.149) / panes, 0.052, stone)
    },
    x,
  )
  ledge(f, x, y + 2.911, d + 0.09, w + 0.145, 0.135, d, grey)
  ledge(f, x, y - 0.007, d + 0.017, w + 0.058, 0.141, d, iron)
}
function byronOne(b, k, f, w, h, grade, busy) {
  shell(f, w, h, 0x95746a, 0x746053, 0.771)
  const end = k === 0
  ledge(f, 0, 3.46, 0.182, w, 0.111, 0.17, grey)
  row(end ? 4 : 6, w - 0.8, (x, i) => {
    if (!busy(x, 1)) {
      if (end && i === 3) {
        entry(f, x, grade(x), 3.014, 1.44, plum)
        ledge(f, x, 3.06, 0.87, 2.46, 0.221, 0.91, plum)
      } else {
        f.panel(x, 0.51, 3.094, 0.125, 2.051, 0x7c7573, 7, 0.52)
        band(f, x, 2.986, 0.194, 2.134, 0.158, plum)
        band(f, x, 0.582, 0.202, 2.116, 0.125, plum)
      }
    }
    for (const j of [1, 2]) {
      if (end && i < 2) continue
      casement(f, x, j * 3.107 + 0.98, 1.648, 1.959, 0.117, i + j, j === 1 ? frost : 0xad9780)
      if (i === 2 && j === 1) ac(f, x - 1.16, 4.13)
    }
  })
  // The western gable has a large blank rendered patch in the panorama.
  if (end) {
    f.panel(-w * 0.245, 3.588, h - 0.27, 0.295, w * 0.498, 0x97807a, 22)
    ledge(f, -w * 0.242, 3.33, 0.88, w * 0.49, 0.427, 0.86, 0x7a6559)
  }
  pipe(f, end ? w * 0.467 : -w * 0.452, h)
}
function byronSix(b, k, f, w, h, grade, busy) {
  shell(f, w, h, 0xad8b7d, 0x796a64, 1.013)
  const corner = k === 6,
    n = corner ? 4 : 9
  row(n, w - 0.44, (x, i) => {
    if (!busy(x, 1.13)) {
      if (!corner && i === 5) {
        entry(f, x, grade(x), 2.948, 2.855, grey)
        ledge(f, x, 3.037, 1.7, 3.88, 0.432, 1.71, 0xbfb8ab)
      } else {
        casement(f, x, 0.921, 1.87, 1.976, 0.132, i)
        if ((i & 1) === 0) bars(f, x, 0.86, 1.955, 2.189, grey)
      }
    }
    for (let j = 1; j < 5; j++) {
      const y = 0.264 + j * 3.203,
        balcony = i % 3 === 1 || (!corner && i === 7)
      casement(
        f,
        x,
        y + (balcony ? 0.17 : 0.82),
        1.532,
        balcony ? 2.554 : 1.899,
        0.117,
        j + i,
        (i + j) % 4 ? frost : 0x96755c,
      )
      if (balcony) lattice(f, x, y + 0.094, 2.56, 1.066, 0x3a3839)
      if ((i * 5 + j * 7) % 13 === 1) ac(f, x + 1.252, y + 0.658)
    }
  })
  pipe(f, -w * 0.49, h)
  ledge(f, 0, 3.28, 0.328, w, 0.164, 0.173, grey)
}
function blueCourt(b, k, f, w, h, grade, busy) {
  const face = k === 12
  shell(f, w, h, 0xb39788, 0x766764, 1.247, -0.791)
  ledge(f, 0, 4.48, 0.293, w, 0.235, 0.181, grey)
  row(face ? 8 : 13, w - 0.62, (x, i) => {
    if (!busy(x, 0.718)) {
      casement(f, x, 1.922, 1.412, 2.096, 0.148, i)
      bars(f, x, 1.89, 1.461, 2.16, frost)
    }
    for (let j = 1; j < 5; j++) {
      const y = 1.298 + j * 3.045,
        project = face ? [1, 3, 6].includes(i) : i % 3 === 0
      if (j === 3 && face && i < 5) continue
      casement(
        f,
        x,
        y + (project ? 0.24 : 0.711),
        1.306,
        project ? 2.511 : 1.966,
        0.125,
        i,
        j === 1 ? 0x6d4e43 : frost,
      )
      if (project) {
        if (!face && j === 2 && i % 2 === 0) {
          box(f, x, y, 2.187, 0xb69d86, 0xbdb5a8)
          continue
        }
        if (j === 1 || (i === 6 && j === 2)) {
          ledge(f, x, y + 0.45, 1.208, 2.146, 0.996, 1.2, 0xe3c5ae, 22)
          ledge(f, x, y + 0.986, 1.243, 2.177, 0.077, 1.19, plum)
          row(3, 1.97, (u) => ledge(f, u, y + 0.758, 1.483, 0.543, 0.217, 0.262, 0x85533e), x)
        } else lattice(f, x, y, 2.114, 1.08, grey)
      } else if (j === 1) bars(f, x, y + 0.66, 1.39, 2, iron)
    }
  })
  if (face) {
    box(f, -3.254, 10.414, 10.81, 0x64423a, 0x929899, 9, 1.279)
    ledge(f, 5.452, 10.341, 1.376, 2.913, 0.145, 1.279, 0x395577)
    for (const u of [-6.729, -2.591]) {
      f.panel(u, 0.08, 1.677, 0.171, 0.978, 0xd97433, 21)
      band(f, u, 0.941, 0.216, 0.758, 0.113, linen)
    }
    entry(f, 0.873, grade(0.873), 1.64, 1.424)
    ledge(f, 1.136, 1.68, 1.205, 2.94, 0.185, 1.174, 0x908a84)
    for (const s of sides) ledge(f, 1.134 + s * 1.298, 0.777, 1.203, 0.234, 1.57, 1.192, 0xaaa69d)
    band(f, -4.125, 3.356, 0.578, 3.91, 0.032, iron)
    for (const [i, c] of [0xbacae1, 0x484044, 0xc8b8af, 0xf2efe8].entries()) {
      band(f, -5.42 + i * 0.672, 2.951, 0.594, 0.561, 0.857, c)
      if (i % 2 === 0) band(f, -5.42 + i * 0.672, 2.527, 0.594, 0.072, 0.2, grey)
    }
    ac(f, -4.636, 0.522)
  } else {
    dish(f, 4, 9.202, 0.87)
    ac(f, -5.1, 7.165)
  }
  pipe(f, w * 0.487, h)
}
function grove(b, k, f, w, h, grade, busy) {
  const corner = b.id === 820109584,
    n = corner ? (k === 5 ? 2 : 6) : 15
  shell(f, w, h, corner ? 0xa58170 : 0x96796a, 0x594c43, 0.926)
  row(n, w - 0.82, (x, i) => {
    const stack = corner ? i === 0 || i === 4 : i % 5 === 2
    for (let j = 0; j < 5; j++) {
      const y = 0.314 + j * 3.248
      if (!j && busy(x, 1.05)) continue
      if (!j && stack) {
        entry(f, x, grade(x), 2.934, 1.778)
        ledge(f, x, 3.046, 1.54, 2.47, 0.152, 1.527, iron)
        continue
      }
      if (stack && (j + (corner ? i : 0)) % 4 === 0) {
        box(f, x, y, 2.698, 0x997765, 0xb5a99b)
        continue
      }
      casement(
        f,
        x,
        y + (stack ? 0.19 : 0.761),
        1.712,
        stack ? 2.559 : 1.94,
        0.12,
        i + j,
        (i + j) % 6 ? frost : plum,
      )
      if (stack) lattice(f, x, y, 2.22, 1.15, iron)
      if (j === 0 && i % 2 === 0) bars(f, x, y + 0.729, 1.72, 1.981, grey)
      if (j && i % 6 === 1 && j % 2) ac(f, x + 1.211, y + 0.639)
    }
  })
  ledge(f, 0, h - 0.322, 0.632, w, 0.094, 0.632, iron)
  pipe(f, -w * 0.491, h)
}
function roundLight(f, x, y, r, stem, c, frame = frost, z = 0.376) {
  opening(f, x, y, y + stem, r, r * 0.91, z, 0.147, c, 0.169, 0x514c50)
  band(f, x, y + stem * 0.997, z - 0.092, r * 1.94, 0.067, frame)
  band(f, x, y + stem * 0.5 + r * 0.411, z - 0.082, 0.067, stem + r * 0.82, frame)
  for (const s of sides) band(f, x + s * r * 0.975, y + stem * 0.497, z - 0.086, 0.064, stem, frame)
  ledge(f, x, y - 0.06, z + 0.026, 2 * r + 0.379, 0.129, 0.282, c, 1)
}
function college(b, k, f, w, h, grade, busy) {
  const side = k === 11,
    n = side ? 15 : k === 15 ? 21 : 3
  shell(f, w, h, side ? 0xd3b898 : 0xc89c7b, 0x695b55, 0.617, -0.891)
  const pitch = (h - 1.27) / (side ? 3 : 4)
  row(n, w - 0.425, (x, i) => {
    const portal = side ? i === 6 : k === 15 && i >= 17 && i <= 19
    if (!busy(x, 1.029)) {
      if (portal) {
        const s = side ? 0.63 : 0.332
        entry(f, x, s, s + 2.664, side ? 2.085 : 2.593, side ? plum : grey)
        steps(f, x, grade(x), side ? 3.108 : 3.076, side ? 4 : 3)
        ledge(
          f,
          x,
          3.347,
          side ? 1.757 : 0.257,
          side ? 3.714 : 3.193,
          side ? 0.137 : 0.383,
          side ? 1.72 : 0.157,
          side ? plum : 0x354673,
        )
      } else {
        casement(f, x, 0.962, 1.652, pitch - 0.891, 0.127, i, side && i < 6 ? plum : 0x99816c)
        if (side) bars(f, x, 0.914, 1.723, pitch - 0.73, iron)
      }
    }
    if (side || (k === 15 && i >= 14) || k === 14) {
      if (side) {
        if (i < 11) roundLight(f, x, pitch + 0.939, 0.726, 1.448, 0xd7ba98)
        else {
          opening(f, x, pitch + 0.42, pitch + 2.307, 1.004, 0.96, 0.387, 0.237, ochre, 0.202, 0xc5a47e)
          roundLight(f, x, pitch + 0.845, 0.577, 1.583, frost, linen, 0.621)
        }
        casement(f, x, pitch * 2 + 0.932, 1.512, pitch - 1.027, 0.126, i, frost)
      } else {
        for (let j = 1; j < 3; j++)
          casement(f, x, pitch * j + 0.891, 1.767, pitch - 0.955, 0.113, i + j, 0x967458)
        roundLight(f, x, 3 * pitch + 0.78, 0.788, 1.452, 0xb78b68, iron)
      }
    } else {
      for (let j = 1; j <= 3; j++)
        casement(f, x, j * pitch + 0.779, 1.705, pitch - 0.757, 0.12, i + j, 0xad9478)
      if (k === 15 && i % 4 === 1) lattice(f, x, pitch * 3 + 0.593, 2.306, 0.784, iron)
    }
  })
  ledge(f, 0, 2 * pitch + 0.502, 0.254, w, 0.143, 0.246, ochre)
  cornice(f, w, h, 0xbf9978)
  if (side || k === 15) for (const u of [-0.487, 0.443]) pipe(f, w * u, h, 0x827774)
}
function portico(b, k, f, w, h, grade) {
  const c = 0xbe9276
  shell(f, w, h, 0xa87a5f, 0x775341, 0.656)
  steps(f, 0, grade(0), 13.817, 4)
  const r = 1.741
  row(3, 12.318, (x, i) => {
    opening(f, x, 0.567, 5.172, r, r * 1.018, 0.742, 0.314, c, 0.628, 0x493024)
    opening(f, x, 4.885, 5.172, r + 0.304, r * 1.202, 0.785, 0.086, ochre, 0.692, 0x55372e)
    f.panel(x, 6.34, 6.887, 0.76, 0.288, 0xc79874, 1)
    if (i === 1) entry(f, x, 0.608, 3.462, 1.894, plum)
    else casement(f, x, 0.977, 1.693, 2.277, 0.167, i, 0x94684e, 0x907668)
    band(f, x, 4.03, 0.203, 2.054, 0.083, 0x775037)
  })
  row(4, 16.424, (x) => {
    ledge(f, x, 2.899, 0.86, 0.538, 4.658, 0.832, c, 1)
    for (const [y, w] of [
      [0.789, 0.788],
      [4.916, 0.737],
      [5.093, 0.889],
    ])
      ledge(f, x, y, 0.951, w, 0.189, 0.893, ochre, 1)
  })
  f.panel(0, 7.847, 10.327, 0.132, 12.535, 0x44322b, 21, 0.56)
  ledge(f, 0, 7.79, 0.658, 13.037, 0.305, 0.641, c, 1)
  row(4, 16.044, (x) => {
    for (const s of sides) ledge(f, x + s * 0.321, 9.191, 0.584, 0.308, 2.697, 0.524, ochre, 1)
  })
  ledge(f, 0, 10.437, 0.806, 13.697, 0.222, 0.741, c, 1)
  for (const d of sides) {
    for (const y of [1.109, 4.589, 8.049]) casement(f, d * 9.236, y, 1.712, 2.245, 0.158, 2, 0x93765d)
    ledge(f, d * 6.576, 5.42, 0.391, 0.367, 10.828, 0.389, c, 1)
  }
  row(8, w - 0.33, (x, i) => casement(f, x, 10.988, 1.762, 1.935, 0.16, i, 0x846658))
  cornice(f, w, h, c)
}
function coffee(b, k, f, w, h, grade, busy) {
  const pink = 0xce907b,
    ash = 0x827772
  shell(f, w, h, 0xc28c70, 0x75594d, 0.68)
  ledge(f, 0, 3.486, 0.359, w, 0.225, 0.353, pink, 1)
  row(10, w - 0.361, (x, i) => {
    const east = i >= 8,
      center = i >= 3 && i <= 6
    if (!busy(x, 1.53)) {
      if (east) {
        roundLight(f, x, 0.057, 1.283, 1.987, 0xdbc9a9, iron)
      } else {
        entry(f, x, grade(x), 2.878, 3.02, grey)
        ledge(f, x, 2.978, i < 3 ? 1.56 : 1.293, 3.671, 0.244, 1.235, i < 3 ? ash : 0xbc5b2d)
      }
    }
    for (let j = 1; j <= 3; j++) {
      const y = j * 3.172 + 0.559
      if (j === 3 && east)
        for (const d of sides) roundLight(f, x + d * 0.784, y + 0.583, 0.614, 1.331, pink, frost)
      else {
        casement(
          f,
          x,
          y + (center ? 0.329 : 0.821),
          center ? 1.717 : 2.015,
          center ? 2.356 : 1.72,
          0.14,
          i + j,
          i === 7 ? plum : frost,
        )
        if (center) {
          ledge(f, x, y + 0.098, 0.819, 2.893, 0.189, 0.806, pink, 1)
          balustrade(f, x, y + 0.261, 0.725, 2.624, 0xcb967c)
        } else if (j === 1 && east) bars(f, x, y + 0.81, 2.011, 1.732, 0x6e544e)
      }
      if ((i === 7 && j === 1) || (i === 9 && j > 1) || (i === 3 && j === 3)) ac(f, x + 1.367, y + 1.084)
    }
    if (center) ledge(f, x - 1.789, 8.137, 0.498, 0.396, 9.136, 0.479, pink, 1)
  })
  pipe(f, 10.821, h)
  cornice(f, w, h, pink)
}
function basalt(b, k, f, w, h, grade, busy) {
  const offset = grade(0)
  shell(f, w, h, 0xd7be96, 0x736351, 3.175, offset - 0.762)
  for (let y = offset + 0.322; y < 3.13; y += 0.421) band(f, 0, y, 0.111, w, 0.037, 0x4e4439)
  row(8, w - 0.778, (x, i) => {
    if (!busy(x, 1.063)) {
      if ([1, 2, 4, 7].includes(i)) {
        entry(f, x, grade(x), 1.127, i === 7 ? 2.872 : 1.763, iron)
        ledge(f, x, 1.219, 0.763, i === 7 ? 3.268 : 2.248, 0.187, 0.72, i === 7 ? 0x27446d : 0x484238)
      } else casement(f, x, grade(x) + 0.711, 1.453, 1.299, 0.161, i, 0x857361)
      casement(f, x, 1.589, 1.347, 1.453, 0.155, i, 0x8c5e45)
    }
    for (let j = 0; j < 3; j++) {
      const y = 3.726 + j * 3.073
      casement(f, x, y + 0.573, 1.473, 2.08, 0.137, i + j, j === 2 ? 0x85634b : frost)
      if ((i + j * 3) % 7 === 3) ac(f, x + 1.173, y + 0.706)
    }
  })
  for (const [x, y, l] of [
    [-0.986, 3.641, 16.148],
    [-4.65, 6.736, 9.101],
    [-6.93, 9.823, 2.346],
  ]) {
    ledge(f, x, y, 1.241, l + 0.317, 0.231, 1.238, ochre, 1)
    balustrade(f, x, y + 0.09, 1.117, l, 0xdec69a)
  }
  cornice(f, w, h, 0xe3c895)
  pipe(f, 11.539, h)
}
function oriel(b, k, f, w, h, grade, busy) {
  const c = 0xe1cfb0
  shell(f, w, h, 0xc49578, 0x84705f, 3.343, -1.089)
  ledge(f, -0.882, 8.546, 0.192, 6.628, 9.963, 0.164, c, 1)
  ledge(f, 4.048, 8.518, 1.158, 4.08, 9.473, 1.147, c, 1)
  for (const s of sides) ledge(f, 4.048 + s * 2.027, 8.519, 0.761, 0.532, 9.426, 0.566, c, 1)
  row(6, w - 0.323, (x, i) => {
    if (!busy(x, 1.314)) {
      entry(f, x, grade(x), 1.602, 2.138, 0x5f473a)
      casement(f, x, 1.98, 1.727, 1.029, 0.147, i)
    }
    if (i === 4) return
    for (let j = 0; j < 3; j++) {
      const y = j * 3.121 + 4.377
      casement(f, x, y, 1.462, 2.048, 0.245, i + j, frost)
      if (i === 1) {
        ledge(f, x, y - 0.382, 1.083, 2.848, 0.162, 1.065, 0x997055, 1)
        balustrade(f, x, y - 0.265, 0.989, 2.53, ochre)
      }
    }
  })
  for (let j = 0; j < 3; j++) {
    const y = 4.14 + j * 3.139
    row(3, 3.664, (x, i) => casement(f, x, y, 1.027, 2.266, 1.202, j + i, frost), 4.048)
    ledge(f, 4.048, y - 0.246, 1.388, 4.486, 0.186, 1.282, c, 1)
  }
  pipe(f, -4.186, h)
  cornice(f, w, h, 0xd3ab88)
}
function barber(b, k, f, w, h, grade, busy) {
  shell(f, w, h, 0xaa704e, 0x755142, 0.671)
  row(7, w - 0.547, (x, i) => {
    if (!busy(x, 1.171)) {
      if (i === 5 || i === 2) {
        entry(f, x, 0.442, 3.118, 1.683, 0xad9983)
        steps(f, x, grade(x), 2.277, 3)
        ledge(f, x, 3.182, 0.464, 3.013, 0.427, 0.417, i === 5 ? 0x315477 : 0x4b3330)
      } else casement(f, x, 1.034, 1.684, 2.129, 0.127, i, i % 2 ? plum : frost)
    }
    for (let j = 1; j <= 5; j++) {
      const y = j * 3.191 + 0.612,
        stack = [1, 3, 5].includes(i)
      if (stack && ((j === 2 && i !== 3) || (i === 3 && j >= 4)))
        box(f, x, y, 2.536, j === 2 ? 0x928270 : frost, 0x84959c)
      else {
        casement(
          f,
          x,
          y + (stack ? 0.197 : 0.713),
          1.619,
          stack ? 2.548 : 1.98,
          0.132,
          i + j,
          (j + i) % 4 ? frost : plum,
        )
        if (stack) lattice(f, x, y + 0.053, 2.314, 0.992, j === 2 ? 0x98593b : iron)
      }
      if ((i * 5 + j * 3) % 11 === 3) ac(f, x + 1.218, y + 0.673)
    }
  })
  ledge(f, 0, 3.604, 0.316, w, 0.206, 0.286, 0x96614b, 1)
  pipe(f, 3.939, h)
}
function market(b, k, f, w, h, grade, busy) {
  shell(f, w, h, 0xd0aa85, 0x906a54, 0.775, -0.828)
  const left = -5.941
  f.panel(left, 2.014, h - 0.986, 0.174, 1.456, 0x635952, 7, 0.65)
  row(11, h - 2.84, (y) => band(f, left, y, 0.229, 1.513, 0.097, grey), (h + 1.167) / 2)
  row(9, w - 0.693, (x, i) => {
    if (!busy(x, 1.139)) {
      if (i === 4 || i === 6) {
        entry(f, x, grade(x), 2.973, 1.878, i === 4 ? 0x48725d : plum)
      } else {
        f.panel(x, 0.455, 2.898, 0.142, 2.227, i % 2 ? 0x915043 : 0xa2aeb3, 11, 0.62)
        if (i > 3) ledge(f, x, 2.774, 0.431, 2.526, 0.325, 0.397, i % 2 ? 0x914536 : 0x5c513b)
      }
    }
    if (i === 2) return
    for (let j = 1; j <= 3; j++) {
      const y = 3.147 * j + 0.468
      if (i === 3 || i === 6) {
        casement(f, x, y + 0.182, 1.479, 2.568, 0.142, i + j, j % 2 ? 0x856248 : frost)
        ledge(f, x, y, 0.999, 2.077, 0.171, 0.943, ochre)
        balustrade(f, x, y + 0.088, 0.876, 1.868, 0xc99d73)
      } else casement(f, x, y + 0.757, 1.573, 1.981, 0.142, i + j, i % 2 ? frost : plum)
      if (j === 3 && i % 3 === 0) ac(f, x + 1.22, y + 0.832)
    }
  })
  ledge(f, 0, 3.324, 0.232, w, 0.243, 0.204, 0xa77c63)
  pipe(f, 1.457, h)
}
function engineer(b, k, f, w, h, grade, busy) {
  // Only the narrow chamfer between the stacked loggias. The Brioche
  // shop and the archways on the other walls have their own meshes.
  shell(f, w, h, 0xcf9967, 0x85776b, 4.684)
  ledge(f, 0, 4.635, 0.418, w, 0.289, 0.389, 0xb99a74, 1)
  row(2, w, (x, i) => {
    if (!busy(x, 1.169)) {
      roundLight(f, x, 0.041, 1.283, 2.55, 0xaa947c, 0x574233)
      band(f, x, 0.629, 0.329, 2.382, 0.078, frost)
    }
    for (const j of [1, 2, 3, 4]) {
      const y = 4.679 + (j - 1) * 3.718 + 0.762
      if (j === 4) roundLight(f, x, y, 0.827, 1.514, 0xba865c, plum)
      else casement(f, x, y, 1.676, 2.236, 0.118, j + i, (i + j) % 3 ? 0xb89775 : plum)
    }
  })
  ac(f, -0.776, 13.126)
  cornice(f, w, h, 0xb78862)
}
function upper(b, k, f, w, h, grade, busy) {
  shell(f, w, h, 0xc5916a, 0x986b56, 3.487)
  row(17, w - 0.838, (x, i) => {
    if (!busy(x, 0.879)) {
      if (i < 5 || i === 8) entry(f, x, grade(x), 2.942, 1.98, i === 8 ? iron : 0x8e7654)
      else casement(f, x, 0.858, 1.458, 1.893, 0.123, i)
    }
    for (let j = 1; j <= 5; j++) {
      const y = 0.702 + j * 3.619,
        stack = [0, 3, 9, 12, 13, 16].includes(i)
      casement(
        f,
        x,
        y + (stack ? 0.206 : 0.776),
        1.493,
        stack ? 2.698 : 2.017,
        0.134,
        i + j,
        (i + j) % 3 ? 0xab8061 : frost,
      )
      if (stack) {
        if (j === 3 && i === 12) ledge(f, x, y + 0.393, 1.06, 2.552, 0.834, 1.071, 0x697966)
        else lattice(f, x, y + 0.131, 2.074, 0.931, j === 1 ? grey : plum)
      }
      if ((i * 4 + j * 5) % 13 === 4) ac(f, x + 1.103, y + 0.69)
    }
  })
  for (const u of [-0.41, 0.138, 0.378]) pipe(f, w * u, h, 0xb5ada3)
  ledge(f, 0, 3.594, 0.349, w, 0.225, 0.274, 0x9c644b, 1)
  ledge(f, 0, h - 0.943, 0.445, w, 1.04, 0.412, 0x98654b, 1)
  cornice(f, w, h, 0xaa7957)
}
