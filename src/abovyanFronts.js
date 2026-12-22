import { hospitalSquareStudy } from './abovyanHospitals.js'
import { squareHospital } from './centralHeights.js'
import { row, band, ledge, balustrade, casement, opening, linen, iron, sides } from './amiryanStone.js'
import { lattice, ac, cornice } from './amiryanWest.js'

// Abovyan runs uphill. Each row belongs to one footprint edge. The columns
// describe the number of window axes, wall and plinth, balcony stacks,
// bays with a double-height arch, stair window and storefront accent.
const brick = 0x98634e,
  basalt = 0x66514a,
  earth = 0x865f52,
  pink = 0xb07767,
  brown = 0x704933,
  ivory = 0xe5d7b3,
  grey = 0x887d74
const elevations = new Map([
  [217836309, [0, 11, 0xc16f68, grey, [2, 4, 6, 8], [4, 6], -1, 0x21598c]],
  [223127181, [1, 9, 0x966957, basalt, [3, 5], [], 1, 0xa3441d]],
  [173938869, [1, 13, 0xb97859, 0x945944, [1, 4, 7, 10], [], 8, 0x91b731]],
  [217836311, [6, 7, 0xaf6b59, earth, [1, 3, 6], [], 2, 0x8d2d2d]],
  [1381118273, [3, 6, 0x91604f, earth, [2, 3], [], 4, 0x19365b]],
  [217836312, [1, 10, 0xb87b5c, brick, [1, 4, 6, 7, 8, 9], [6, 7, 8, 9], -1, 0x603525]],
  [133000060, [5, 13, 0xb77e62, brick, [0, 1, 2, 3, 5, 9, 11], [0, 1, 2, 3], -1, 0x4167ab]],
  // Much of 42 and 44 is obscured by the tree canopy.
  [217836313, [5, 8, 0x92624b, basalt, [1, 4, 5], [], 5, 0x824333]],
  [995267341, [3, 7, 0x976a55, earth, [2, 4], [], 2, 0x28577c]],
  [995267342, [3, 9, 0x815f53, basalt, [0, 1, 2, 6, 7], [], 5, 0x4c6452]],
  [217836315, [9, 8, 0x98584c, earth, [0, 2, 4, 7], [7], 1, 0x50902a]],
])
export function abovyanStudy(b, k) {
  const id = b.id
  if (elevations.get(id)?.[0] === k) return upper
  if ((id === 133369748 && k === 3) || (id === 217810468 && k === 3)) return court
  if (id === 217811696 && k === 5) return garden
  if (id === 476292790 && k === 23) return ochre
  if (id === 133000071 && k === 7) return buses
  if (id === squareHospital) return hospitalSquareStudy(b, k)
}
function wall(f, w, h, tone, plinth, top) {
  f.panel(0, -0.45, h, 0.041, w, tone, 1, 1.34)
  f.panel(0, -3.21, top, 0.064, w, plinth, 1, 1.18)
  ledge(f, 0, top, 0.217, w, 0.172, 0.181, plinth, 1)
  cornice(f, w, h, tone)
}
function display(f, x, lo, hi, w, tint) {
  f.panel(x, lo, hi, 0.103, w, iron, 21)
  f.panel(x, lo + 0.099, hi - 0.079, 0.128, w - 0.139, 0xaca59d, 29.25, 0.54)
  for (let d of [-0.24, 0.24]) band(f, x + d * w, (lo + hi) / 2, 0.157, 0.063, hi - lo, iron)
  band(f, x, hi - 0.623, 0.16, w, 0.061, iron)
  ledge(f, x, hi + 0.084, 0.264, w + 0.13, 0.253, 0.232, tint)
}
function closed(f, x, y, w, h, tone, seed, z = 1.24) {
  ledge(f, x, y + h / 2, z, w, h, z - 0.044, tone, 22)
  f.panel(x, y + 0.724, y + h - 0.332, z + 0.032, w - 0.149, 0x95a3ad, 6 + (seed % 6), 0.71)
  for (let d of [-0.47, -0.19, 0.12, 0.47])
    band(f, x + w * d, y + h * 0.54, z + 0.067, 0.054, h - 0.74, seed % 3 ? linen : brown)
  for (let yy of [y + 0.726, y + h - 0.34]) band(f, x, yy, z + 0.091, w, 0.078, linen)
  ledge(f, x, y - 0.062, z + 0.109, w + 0.052, 0.153, z + 0.073, grey)
}
function upper(b, k, f, w, h, grade, busy) {
  let { id } = b
  const [, n, tone, plinth, balconies, vaults, stair, accent] = elevations.get(id)
  const floors = b.profile.floors || Math.round(h / 3.35),
    pitch = (h - 3.642) / (floors - 1),
    span = w - 0.46,
    bay = span / n
  const red = id === 217836309,
    low = id === 995267342
  wall(f, w, h, tone, plinth, 3.391)
  row(n, span, (x, i) => {
    const lo = grade(x)
    const deck = balconies.includes(i),
      arch = vaults.includes(i)
    const stripe =
      (red && [2, 8].includes(i)) || (id === 217836315 && i === 1) || (id === 995267341 && i === 2)
    if (stripe) ledge(f, x, (h + 3.223) * 0.5, 0.137, bay * 0.91, h - 3.57, 0.1, red ? 0xcca58c : 0xc9a37d, 1)
    // Shop doors step up with the pavement. The building is based on
    // the highest corner of the plot, several metres up the hill at No. 41.
    const pharmacy = (red && i >= 3 && i <= 6) || (id === 133000060 && i >= 2 && i <= 5)
    const sill = pharmacy
      ? Math.min(grade((red ? -0.5 : -2.5) * bay) + 3.46, 3.12)
      : Math.min(3.081, lo + 3.147)
    if (lo < -2.862) f.panel(x, lo - 0.431, -2.822, 0.064, bay + 0.002, plinth, 1)
    if (!busy(x, bay * 0.399)) {
      if ((id === 217836312 && i >= 5) || (red && (i === 2 || i === 8))) {
        opening(f, x, lo + 0.087, sill - 0.988, bay * 0.373, 0.947, 0.353, 0.157, tone, 0.266)
        display(f, x, lo + 0.127, sill - 1.137, bay * 0.711, basalt)
      } else display(f, x, lo + 0.08, sill, bay * 0.781, pharmacy || i === n - 2 ? accent : plinth)
      if ((id === 217836315 && i === 6) || (id === 995267342 && i === 1)) {
        band(f, x, sill - 0.486, 0.321, 0.748, 0.265, 0x75df38)
        band(f, x, sill - 0.486, 0.322, 0.263, 0.748, 0x75df38)
      }
    }
    if (sill < 1.722) {
      const bar = Math.min(1.933, 2.424 - sill)
      casement(f, x, 2.97 - bar, 1.528, bar, 0.119, i, brown)
      if (sill < -0.835) casement(f, x, sill + 0.694, 1.567, -sill + 0.083, 0.113, i + 3, iron)
      if (sill < -0.33) ledge(f, x, 0.37, 0.217, bay, 0.151, 0.18, tone, 1)
    }
    if (stair === i && !stripe) {
      const tw = bay * 0.556
      ledge(f, x, (h + 3.291) * 0.5, 0.155, tw + 0.34, h - 3.814, 0.13, plinth, 1)
      f.panel(x, 3.583, h - 0.947, 0.176, tw, 0x586473, 29.27)
      for (let j = 0; j < (floors - 1) * 3; j++)
        band(f, x, 3.676 + (j * (h - 4.536)) / ((floors - 1) * 3), 0.213, tw, 0.069, brown)
      for (let s of sides) band(f, x + s * tw * 0.175, (h + 2.612) * 0.5, 0.212, 0.047, h - 4.612, brown)
      return
    }
    if (arch)
      opening(
        f,
        x,
        3.673,
        3.52 + pitch * 2.49,
        bay * 0.438,
        pitch * 0.352,
        0.382,
        0.133,
        tone,
        0.274,
        0x694838,
      )
    for (let j = 1; j < floors; j++) {
      const y = 3.779 + (j - 1) * pitch,
        top = j === floors - 1
      const round =
        top && (red || id === 217836312 || (id === 133000060 && i < 6) || (id === 173938869 && i < 4))
      const depth = arch || stripe ? 0.183 : 0.112
      const boxed =
        (low && deck && (j === 2 || i === 6)) ||
        (id === 173938869 && i === 1 && j === 2) ||
        (id === 217836311 && i === 1 && j === 3)
      if (boxed) {
        closed(f, x, y, bay * 0.981, pitch - 0.059, i % 2 ? basalt : 0x9d8973, i + j)
        continue
      }
      const balcony = deck && !(arch && top) && !(red && top)
      if (round) opening(f, x, y + 0.342, y + pitch * 0.605, 0.734, 0.548, 0.366, 0.093, plinth, 0.213)
      casement(
        f,
        x,
        y + (balcony ? 0.058 : 0.411),
        round ? 1.312 : balcony ? 1.74 : 1.437,
        pitch * (balcony ? 0.721 : round ? 0.456 : 0.539),
        depth,
        i + j,
        (j + i) % 4 === 2 ? linen : brown,
      )
      if (balcony) {
        if ((j === 1 && !red) || id === 223127181 || arch) {
          ledge(f, x, y - 0.043, 1.18, bay * 0.865, 0.209, 1.14, tone, 1)
          balustrade(f, x, y + 0.047, 1.129, bay * 0.775, tone, 0.767)
        } else lattice(f, x, y, bay * 0.752, 0.847, j === 2 ? brown : iron)
      } else if ((i * 3 + j) % 9 === 1 && !arch) ac(f, x + 1.069, y + 0.156)
    }
  })
  if (red) {
    for (const dx of [-0.229, 0.229]) ledge(f, dx * w, h * 0.59, 0.339, 0.324, h * 0.73, 0.288, 0x7c4d41, 1)
    ledge(
      f,
      -bay * 0.5,
      Math.min(grade(-bay * 0.5) + 3.46, 3.12) + 0.165,
      0.361,
      bay * 3.91,
      0.49,
      0.286,
      accent,
    )
  }
  if (low)
    for (let i = 0; i < 4; i++)
      ledge(f, w * (-0.342 + i * 0.207), h + 0.348, 0.306, 0.971, 0.821, 0.379, grey)
}

// The two courtyard views have very different scales and few active shops.
function court(b, k, f, w, h, grade, busy) {
  const tower = b.id === 217810468,
    n = tower ? 9 : 15,
    pitch = (h - 0.36) / (tower ? 12 : 5),
    bay = (w - 0.457) / n
  wall(f, w, h, tower ? 0xb9ab99 : 0xac9082, grey, 0.531)
  row(n, w - 0.457, (x, i) => {
    const deep = (tower ? [1, 2, 6, 7] : [0, 1, 2, 3, 5, 6, 9, 10, 12, 13]).includes(i)
    for (let j = 0; j < (tower ? 12 : 5); j++) {
      const y = 0.086 + j * pitch
      if (j === 0 && busy(x, bay * 0.43)) continue
      if (deep && j > 0) {
        const shut = tower ? (i * 3 + j) % 6 < 3 : (j > 1 || i === 5) && !(j === 3 && i === 3)
        if (shut) {
          const tint = [0xa29d95, 0xb39985, 0xa19080, 0x898477, 0xc2b6a2][(i + j * 2) % 5]
          closed(f, x, y, bay - 0.028, pitch - 0.06, tint, i + j, tower ? 1.253 : 1.014 + (i % 3) * 0.099)
          if (!tower && (i + j) % 4 === 2) ac(f, x + 0.519, y + 0.493, 1.638)
        } else {
          casement(f, x, y + 0.114, bay * 0.648, 2.229, 0.127, i + j, linen)
          ledge(f, x, y + 0.431, 1.23, bay - 0.031, 0.875, 1.16, 0x968881, 1)
          band(f, x, y + 0.967, 1.246, bay, 0.079, iron)
        }
      } else {
        const door = !j && (i === 4 || i === 11)
        casement(
          f,
          x,
          door ? grade(x) + 0.017 : y + 0.885,
          door ? 1.721 : 1.413,
          door ? 2.487 : 1.647,
          0.124,
          i + j,
          door ? iron : linen,
        )
        if (door) ledge(f, x, 2.673, 0.723, 2.536, 0.19, 0.706, basalt)
        else if ((i + j) % 6 === 2) ac(f, x + 0.58, y + 0.468)
      }
    }
  })
  for (const p of tower ? [-0.15, 0.172] : [-0.213, 0.308]) band(f, w * p, h / 2, 1.282, 0.116, h, grey)
}
function garden(b, k, f, w, h, grade, busy) {
  wall(f, w, h, 0xe4d7b7, 0x6f4943, 3.52)
  row(13, w - 0.793, (x, i) => {
    if (!busy(x, 1))
      casement(
        f,
        x,
        [2, 5, 9].includes(i) ? grade(x) + 0.184 : 1.206,
        1.593,
        [2, 5, 9].includes(i) ? 2.588 : 1.389,
        0.114,
        i,
        brown,
      )
    for (let j of [0, 1]) {
      const y = 4.057 + j * 3.175
      casement(f, x, y, 1.298, 1.974, 0.138, i + j, brown)
      if ((j === 0 && [1, 2, 5, 8, 9, 11].includes(i)) || (j === 1 && i === 5))
        lattice(f, x, y, 2.224, 0.591, brown)
    }
  })
  for (let s of sides) ledge(f, w * 0.446 * s, 6.855, 0.328, 0.429, 6.531, 0.302, ivory, 1)
  row(34, w - 0.412, (x) => ledge(f, x, h - 0.648, 0.347, 0.284, 0.329, 0.319, 0xcdc0a1))
}
function ochre(b, k, f, w, h, grade, busy) {
  const tint = 0xd7964a
  wall(f, w, h, tint, grey, 3.785)
  row(13, w - 0.4, (x, i) => {
    if (!busy(x, 1.282)) {
      if (i < 8) {
        opening(f, x, grade(x) + 0.112, 2.09, 1.19, 1.094, 0.417, 0.239, 0xb7a292, 0.305)
        display(f, x, grade(x) + 0.111, 1.951, 2.289, 0x822629)
      } else casement(f, x, 1.189, 1.402, 1.721, 0.129, i, iron)
    }
    if (i === 9 || i === 10) {
      ledge(f, x, 8.823, 1.246, 3.021, 9.83, 1.213, 0xc58841, 1)
      for (let j = 0; j < 3; j++) {
        const y = 4.479 + 3.172 * j
        for (let s of sides) casement(f, x + 0.636 * s, y, 1.006, 2.014, 1.32, i + j, brown)
        band(f, x, y - 0.298, 1.386, 3.077, 0.189, 0x894c21)
      }
    }
    for (let j = i === 9 || i === 10 ? 3 : 0; j < 4; j++) {
      const y = 4.453 + j * 3.126
      casement(f, x, y, j === 3 ? 1.118 : 1.393, 1.74, 0.129, i + j, brown)
      if (j === 3) opening(f, x, y, y + 1.711, 0.663, 0.447, 0.342, 0.122, 0xae7535, 0.248)
      if ((i + j) % 5 === 1) ac(f, x - 0.911, y - 0.202)
    }
  })
  ledge(f, 0, 13.475, 0.287, w, 0.228, 0.263, 0xc28546, 1)
}
function buses(b, k, f, w, h, grade, busy) {
  wall(f, w, h, 0xe1c394, 0x794f4c, 1.907)
  row(11, w - 0.471, (x, i) => {
    if (!busy(x, 1.136)) casement(f, x, 0.387, 1.691, 0.939, 0.121, i, brown)
    for (let j = 0; j < 3; j++) {
      casement(f, x, 2.821 + j * 3.357, 1.484, 1.975, 0.129, i + j, 0x986347)
      if (!j && (i === 3 || i === 6 || i === 8))
        ledge(f, x - 1.454, h * 0.53, 0.296, 0.362, 10.651, 0.28, 0xe9d9b6)
    }
  })
}
