import { lowWing, laneApartments } from './writersCourt.js'
import { buildingEight, ysuFront, annex, serviceWing, clinicYard } from './ysuFront.js'
import { gardenWall, kitchen } from './greenGarden.js'
import { danceFront, medicalEntry, medicalFront, school, tower, towerEnd } from './campusFronts.js'
import { chemist, clinic, pickup, streetPharmacy, glassShop, clinicWall } from './abovyanPark.js'
import { cellarId, cellarWall, officeId, officeWall } from './moskovyanGardens.js'
import { serviceId, serviceWall } from './moskovyanCourts.js'
import { imacOffice, laneHouse } from './tumanyanStudios.js'
// Upper Abovyan, the Koghbatsi junction, and the Moskovyan bend.
// Faces are indices in the map rings, not camera positions. All the
// stonework shares the streamed building mesh and the night shop atlas.
import { eastLane } from './moskovyanBacks.js'
import { abovyanBacks, sayatBacks } from './sayatCourts.js'
import { laneStudy } from './tumanyanLane.js'
import { hospitalStudy } from './abovyanHospitals.js'
import { cornerStudy } from './abovyanCorners.js'
import { gaidz, mandarin, browUp } from './tumanyanCourt.js'
import { hallFront } from './medicalCourt.js'
import { pondCafe, blueKiosk, cornerPavilion } from './moskovyanPark.js'
import { schoolElevation } from './pushkinSchool.js'
import { tumanyanLink, tumanyanEnd } from './brusovWing.js'
import { abovyanEight, courtTowerId } from './abovyanCourt.js'
import { band, casement, crown, ledge, opening, row, sides, iron, linen } from './amiryanStone.js'
import { curtain, wall, doors, topRail } from './assemblyFronts.js'
import { ac } from './amiryanWest.js'
import { vines } from './sarmenFronts.js'
import { awning, yard, highCourt, sheds } from './fourStreets.js'

const grey = 0x574e4d,
  amber = 0xd8a569,
  ochre = 0xd59457,
  wine = 0x933f34,
  cream = 0xf0dfbe,
  timber = 0x644235
function shop(f, x, y, w, h, kind, paint = iron) {
  f.panel(x, y, h, 0.083, w, paint, 21)
  f.panel(x, y + 0.14, h - 0.13, 0.105, w - 0.196, 0xf1dcc3, kind, 0.82)
  for (const s of [-0.48, 0, 0.48]) band(f, x + s * w, (h + y) / 2, 0.139, 0.071, h - y, paint)
  band(f, x, h - 0.61, 0.146, w, 0.068, paint)
  ledge(f, x, y + 0.043, 0.254, w + 0.04, 0.086, 0.246, grey)
}
function flank(f, x, h, paint) {
  ledge(f, x, h * 0.5, 0.217, 0.263, h, 0.18, paint, 1)
  for (let j = 0; j < Math.floor(h / 0.49); j++) band(f, x, 0.17 + j * 0.49, 0.236, 0.267, 0.035, grey)
}
// Northern pavement at the end of the Cascade approach. A dark podium
// continues under the raised loggias, with four different balcony stacks.
function mos18(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xd99a5f, 1)
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.23, 4.78, 0.052, w, 0x615a5a, 27.2)
  const n = 11,
    span = w / n,
    base = 4.86,
    step = (h - base - 0.42) / 4
  row(n, w, (x, i) => {
    if (i === 7) doors(f, x, g(x), 3.52, 2.28, iron, 10)
    else if (i === 3 || i === 4 || i === 6 || i === 10)
      curtain(f, x, g(x) + 0.21, span - 0.49, 3.29, 0.132, 2, 0xa5baa9)
    else shop(f, x, g(x), span - 0.47, 3.49, 12 + ((i + 2) % 9), 0x443d36)
    if (i === 1 || i === 5) awning(f, x, 2.989, span - 0.125, 0.974, i === 1 ? 0x9d3e43 : 0x2b6259)
    if (i < 10) ledge(f, x + span / 2, 2.22, 0.229, 0.34, 4.93, 0.182, 0x64594d, 27.24)
    band(f, x, 4.18, 0.102, span * 0.64, 0.38, 0xa1876b)
    const arch = i === 2 || i === 6
    if (arch) {
      opening(f, x, base + step - 0.12, h - 1.86, 1.168, 1.22, 0.548, 0.284, 0xbf834e, 0.476, 0x583f37)
      for (const s of sides) ledge(f, x + 1.361 * s, h - 1.95, 0.673, 0.514, 0.239, 0.394, amber)
    }
    for (let j = 0; j < 4; j++) {
      const y = base + j * step
      const balcony = (arch && j > 0) || ([0, 4, 5, 9].includes(i) && j > 0 && !(i === 9 && j === 3))
      const d = arch && j > 0 ? 0.174 : 0.113
      casement(
        f,
        x,
        y + (balcony ? 0.12 : 0.67),
        balcony ? 1.59 : 1.27,
        balcony ? step - 1 : step - 1.37,
        d,
        i + j,
        j % 3 ? timber : linen,
      )
      if (balcony) {
        ledge(f, x, y, 0.92, 2.39, 0.17, 0.9, 0xb6896e, 1)
        topRail(f, x, y + 0.065, 0.898, 2.21, 0x533c30)
        if (j === 1 && i !== 2) vines(f, x, y + 0.946, 1.94, 0.941, i)
      } else if ((i + 3 * j) % 7 === 1) ac(f, x + 0.811, y + 0.384)
    }
  })
  for (const y of [3.61, 4.8]) ledge(f, 0, y, 0.377, w, 0.187, 0.35, 0x736356, 1)
  crown(f, 0, h, w, 0xd2a370)
}
// Moskovyan 35. The long arcade faces the Saryan park side. The
// entrance sits around the corner on the diagonal, not in this arcade.
function redArcade(b, k, f, w, h, g) {
  const long = k === 17 || k === 15
  const n = long ? Math.round(w / 3.89) : 3,
    span = w / n
  wall(f, w, h, g, 0xd49073, 1)
  row(n, w, (x, i) => {
    let bottom = g(x)
    if (long) {
      const r = Math.min(1.43, span * 0.36)
      opening(f, x, bottom, 3.34, r, 1.42, 0.483, 0.215, 0xb66754, 0.412, 0x553736)
      doors(f, x, bottom, 3.25, r * 1.5, 0x502e2a, i % 3 ? 7 + (i % 5) : 15)
      for (const sign of sides) {
        ledge(f, x + sign * (r + 0.081), 1.637, 0.579, 0.214, 3.56, 0.518, 0xb86f59, 0)
        ledge(f, x + sign * 0.56, 6.54, 0.13, 0.284, 1.71, 0.061, 0x693e36)
      }
    } else if (i !== 1) shop(f, x, bottom, span - 0.43, 3.59, 14 + i)
    for (let j = 0; j < 4; j++) {
      const y = 8.15 + j * 3.286
      if (j === 3) opening(f, x, y, y + 1.74, 0.814, 0.797, 0.253, 0.151, 0xb16a56, 0.182, 0x76514b)
      casement(f, x, y + 0.083, 1.434, 1.941, 0.129, i + j, 0x543935, 0x8798a5)
    }
  })
  for (const y of [5.14, 7.89, h - 1.72, h - 0.38]) ledge(f, 0, y, 0.309, w, 0.19, 0.294, 0xb06754, 0)
}
function mustard(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xe2a84f, 1)
  const n = k === 1 ? 8 : 10,
    span = (w - 1.2) / n
  f.panel(0, -0.64, 0.74, 0.069, w, 0x5b5252, 27.16)
  for (const y of [3.91, 4.08, h - 0.42]) ledge(f, 0, y, 0.296, w + 0.1, 0.151, 0.267, 0xb66443)
  row(n, w - 1.2, (x, i) => {
    const door = k === 0 ? i === 1 || i === 6 : i === 3
    if (door) doors(f, x, g(x), 3.07, 1.74, timber, 8)
    else casement(f, x, 0.81, 1.53, 2.24, 0.115, i, cream)
    const balcony = i === 6
    casement(f, x, balcony ? 4.23 : 4.79, 1.503, balcony ? 2.52 : 2.02, 0.127, i + 1, cream)
    if (balcony) {
      ledge(f, x, 4.097, 1.02, 3.27, 0.16, 1, 0x944535)
      topRail(f, x, 4.189, 0.993, 3.16, timber)
      awning(f, x, h - 0.54, 3.419, 1.185, 0x92462b)
      for (const s of sides) ledge(f, x + 1.49 * s, 5.637, 0.955, 0.094, 3.033, 0.104, timber)
    }
    if (i % 2 === 1 && i < n - 1) flank(f, x + span * 0.5, h - 0.25, 0xbe7242)
    for (const y of [3.185, 6.974]) band(f, x, y, 0.208, 2.06, 0.118, 0xbc783e)
  })
  for (const s of sides) flank(f, s * (w * 0.5 - 0.29), h - 0.07, 0xbf7348)
  crown(f, 0, h, w, 0xcf8048)
}
// Tumanyan 23. The round, windowed crown is built once over both
// returns. Keep the existing restaurant entrances and their interaction.
function plum(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, 0x765149, 0)
  for (const y of [0.51, 3.61, 7.09, h - 0.53, h - 0.27]) ledge(f, 0, y, 0.231, w, 0.172, 0.219, 0x61423b, 1)
  const n = Math.max(1, Math.round(w / 3.24)),
    span = w / n
  row(n, w, (x, i) => {
    if (!busy(x, span * 0.29)) shop(f, x, g(x), span - 0.477, 3.238, 12 + (i % 9), timber)
    if (k === 9 && i % 3 === 1 && !busy(x, 1.7)) {
      awning(f, x, 3.047, span - 0.091, 1.06, 0x295652)
      ledge(f, x, 0.408, 0.68, span - 0.16, 0.622, 0.597, 0x603c2d, 25)
      vines(f, x, 0.799, span - 0.081, 0.67, i)
    }
    for (const y of [4.04, 7.516]) {
      casement(f, x, y, Math.min(1.619, span - 0.49), 2.319, 0.131, i, timber, 0xc8b6ad)
      if ((i + 2 * k) % 5 === 1) ac(f, x + 0.63, y - 0.119)
    }
    if (k === 9 && i % 4 === 1) vines(f, x, 3.66, span, 0.304, i)
  })
}
function glassBank(b, k, f, w, h, g) {
  wall(f, w, h, g, 0x9b998f)
  const front = k === 1
  // Frosted privacy film over the lower panes and dark transoms above.
  const count = Math.round(w / 1.47),
    span = w / count
  row(count, w, (x, i) => {
    f.panel(x, 0.31, h - 0.784, 0.071, span - 0.043, 0x73928e, 28)
    band(f, x, 1.23, 0.088, span - 0.063, 1.72, i % 3 === 0 ? 0x92b7ac : 0x9fbbb1)
    band(f, x, 2.21, 0.096, span, 0.038, 0x213437)
    band(f, x + span * 0.5 - 0.021, 1.61, 0.097, 0.052, 3.17, iron)
  })
  if (front) doors(f, -w * 0.35, g(-w * 0.35), 2.82, 2.124, 0x4d5558, 28)
  ledge(f, 0, h - 0.396, 0.293, w + 0.07, 0.776, 0.28, 0xbbbbb0)
  if (front)
    for (const x of [-w * 0.293, w * 0.293]) {
      band(f, x, h - 0.408, 0.302, w * 0.256, 0.747, 0x283f84)
    }
  ledge(f, 0, 0.22, 0.227, w, 0.43, 0.176, 0x9e9c93, 27.36)
}
function parkKitchen(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, grey)
  if (k === 1) {
    row(38, w, (x) => band(f, x, 1.964, 0.095, w / 38 - 0.021, 3.953, 0x965e36))
    ledge(f, 0, 2.019, 0.197, 1.173, 2.009, 0.164, 0x655e57)
    ledge(f, 0, h - 0.179, 0.316, w + 0.1, 0.36, 0.31, 0x55565a)
    return
  }
  const n = k === 0 ? 8 : 2
  row(n, w, (x, i) => {
    const stage = g(x)
    if (!busy(x, 1.19)) {
      if (i % 3 === 0) shop(f, x, stage, w / n - 0.217, 3.168, 17, 0x363639)
      else curtain(f, x, stage + 0.093, w / n - 0.19, 3.09, 0.113, 3, 0x6a716c)
    }
    if (i === 2 || i === 5) ledge(f, x, 1.33, 0.169, w / n - 0.18, 3.627, 0.111, wine)
  })
  ledge(f, 0, 3.628, 0.656, w + 0.218, 0.943, 0.621, 0xb32124)
  ledge(f, 0, 4.164, 0.289, w, 0.169, 0.249, 0x752623)
}
// The corner shop at 30 and the upper windows over the supermarket
// at 26 have different floor counts, bay widths and sun shades.
function shops(b, k, f, w, h, g, busy) {
  const no30 = b.id === 821217182,
    no11 = b.id === 217834430
  const no26 = b.id === 821217190 // a low glass shop, see living/streets/abovyansayatnova.js
  const floors = no30 ? 3 : no11 ? 6 : no26 ? 2 : 4
  const n = Math.max(2, Math.round(w / (no11 ? 3.69 : 3.26))),
    span = w / n
  const level = 3.84,
    step = (h - level - 0.44) / (floors - 1)
  wall(f, w, h, g, no30 ? 0xe1c9a7 : no11 ? 0xdccb9f : no26 ? 0x6b655f : 0xb98870, 1)
  row(n, w, (x, i) => {
    if (!busy(x, span * 0.34)) {
      if (i % 4 === 1)
        curtain(f, x, g(x) + 0.14, span - 0.19, level - 0.79, 0.133, 2, 0x838b92)
      else shop(f, x, g(x), span - 0.239, level - 0.57, 12 + ((i + 2) % 8))
    }
    if (no11 && i > 1 && i < 7 && !busy(x, span * 0.38)) awning(f, x, 3.12, span - 0.016, 0.822, 0x9c3b32)
    for (let j = 1; j < floors; j++) {
      const y = level + (j - 1) * step
      if (no11 && i >= 4 && i <= 6 && j > 1) {
        curtain(f, x, y + 0.26, span - 0.16, step - 0.55, 0.594, 3, 0x958c7a, 0x5c483a)
        ledge(f, x, y + 0.26, 0.78, span, 0.249, 0.72, 0xcdbd93)
      } else {
        casement(
          f,
          x,
          y + 0.58,
          Math.min(1.638, span - 0.312),
          step - 1.011,
          0.122,
          i + j,
          no30 ? cream : 0x553b33,
        )
        if ((i + j * 3) % 7 === 4) ac(f, x - 0.55, y + 0.32)
      }
    }
  })
  if (no30 && k === 8) {
    awning(f, 0, 2.873, w - 0.12, 1.24, 0xe79e5a)
    ledge(f, 0, 3.574, 0.356, w - 0.23, 0.556, 0.341, wine)
    ledge(f, 0, 3.991, 0.86, w, 0.156, 0.84, cream)
    topRail(f, 0, 4.055, 0.81, w - 0.113, iron)
  } else ledge(f, 0, level - 0.094, 0.332, w, 0.297, 0.311, no11 ? 0xc2b28b : grey)
  crown(f, 0, h, w, no30 ? amber : no11 ? 0xcaba8f : no26 ? 0x4a4644 : 0x967669)
}

// Moskovyan 3Ա. Use the mapped main door and split the raised ground
// floor either side of it. The basement lights sit below a basalt string.
function businessCentre(b, k, f, w, h, g) {
  const q = { bays: 15, floors: 7, trim: 0xd9c0a3 }
  wall(f, w, h, g, 0xdbc6b1, 1)
  const block = (c, x, y, z, breadth, height, depth) =>
    ledge(f, x, y, z + depth / 2, breadth, height, depth, c)
  const strip = (c, y, height, depth) => ledge(f, 0, y, depth + 0.053, w, height, depth, c)
  const panel = (c, x, y, Y, z, width, type) => f.panel(x, y, Y, z + 0.075, width, c, type)
  const stone = 0xe1c8ad,
    oak = 0xa0673d,
    granite = 0x554e49
  strip(granite, 0.604, 1.23, 0.06)
  strip(0x766964, 1.217, 0.104, 0.185)
  strip(stone, 5.04, 0.215, 0.27)
  strip(q.trim, h - 0.14, 0.26, 0.42)
  for (const side of sides) {
    const count = side < 0 ? 6 : 7
    const span = (w / 2 + 2.752 * side - 1.99) / count
    for (let j = 0; j < count; j++) {
      const x = -2.752 + side * (1.99 + span * (j + 0.5)),
        r = span * 0.395
      panel(0x736767, x, 0.11, 0.971, 0.069, span * 0.552, 8)
      for (const s of [-1, 0, 1]) block(oak, x + s * span * 0.27, 0.539, 0.106, 0.071, 0.868, 0.073)
      opening(f, x, 1.856, 3.489, r, 1.054, 0.188, 0.117, stone, 0.119)
      panel(0x99a8b3, x, 1.856, 3.489, 0.021, r * 2 - 0.02, 7 + (j % 4))
      for (const s of [-1, 1]) {
        block(oak, x + s * r, 2.673, 0.14, 0.106, 1.636, 0.097)
        block(oak, x + s * r * 0.43, 3.139, 0.126, 0.085, 2.578, 0.098)
      }
      block(oak, x, 1.873, 0.131, 2 * r + 0.08, 0.096, 0.14)
      block(oak, x, 3.503, 0.108, 2 * r, 0.075, 0.112)
    }
  }
  const bay = w / q.bays,
    step = (h - 5.08) / (q.floors - 1)
  for (let i = 0; i < q.bays; i++) {
    const x = bay * (i + 0.5) - w / 2
    for (let j = 1; j < q.floors; j++) {
      const y = 5.08 + step * (j - 0.5)
      panel(0x878b90, x, y - 0.85, y + 0.91, 0.049, 2.25, 6 + ((i + j) % 6))
      block(iron, x, y, 0.095, 0.077, 1.8, 0.09)
      block(0x998875, x, y - 0.882, 0.096, 2.51, 0.092, 0.19)
      if ((i * 5 + 3 * j) % 13 === 1) {
        block(0xbab7a9, x + 1.51, y - 0.67, 0.237, 0.76, 0.497, 0.479)
        block(0x736e67, x + 1.46, y - 0.669, 0.484, 0.401, 0.355, 0.042)
      }
    }
    if (i % 5 === 2) block(0x8e8778, x - 1.984, h / 2, 0.183, 0.074, h, 0.086)
  }
}
// Long academic wings north of the centre. Windows are paired on
// the clinic, grouped in threes on the teaching blocks.
function faculty(b, k, f, w, h, g) {
  if (b.id === tower && k === 3) return towerEnd(b, k, f, w, h, g)
  const [, , tone, levels, group] = plans.get(b.id)
  const pitch = (h - 0.38) / levels,
    n = Math.max(1, Math.round(w / (group * 2.53))),
    span = (w - 0.44) / n
  wall(f, w, h, g, tone, 1)
  ledge(f, 0, 0.413, 0.155, w, 0.955, 0.129, grey, 27.19)
  const entrance = k === b.profile.front || (b.id === 32805747 && k === 2)
  // Recessed commercial entrance on the second line at Abovyan 54/3.
  // Preserve the upper structural rhythm and keep the business unnamed.
  const commercial = b.id === 424304088 && entrance
  row(n, w - 0.44, (x, i) => {
    const door = entrance && i === Math.floor(n / 2)
    if (i) ledge(f, x - span * 0.5, h * 0.506, 0.197, 0.391, h - 0.77, 0.173, tone, 1)
    for (let j = 0; j < levels; j++) {
      const lo = j * pitch
      if (!j && door) {
        const width = Math.min(span - 0.417, 2.67)
        if (commercial) {
          const side = (span - width - 0.534) / 2
          for (const s of sides) {
            const u = x + s * (side + width) / 2
            curtain(f, u, g(u), side, 2.711 - g(u), 0.167, 2, 0x9cabb0, grey)
          }
          doors(f, x, g(x), 2.473, width - 0.114, grey, 9)
          ledge(f, x, 2.806, 0.908, span - 0.329, 0.132, 0.88, grey)
        } else {
          opening(f, x, g(x), 2.47, width * 0.47, 0.76, 0.284, 0.189, cream, 0.211)
          doors(f, x, g(x), 2.436, width - 0.114, timber, 9)
        }
      } else
        row(
          group,
          span - 0.58,
          (u, m) => {
            const width = Math.min(1.567, (span - 0.58) / group - 0.259)
            casement(f, u, lo + 0.797, width, pitch - 1.263, 0.103, m + j, 0x594945)
          },
          x,
        )
    }
  })
  ledge(f, 0, pitch, 0.266, w, 0.174, 0.244, cream, 1)
  crown(f, 0, h, w, cream)
}
function stall(b, k, f, w, h, g, busy) {
  const [, , paint] = plans.get(b.id)
  wall(f, w, h, g, paint, 25)
  const n = Math.max(1, Math.round(w / 3.6))
  row(n, w, (x, i) => {
    if (!busy(x, 1.04)) shop(f, x, g(x), w / n - 0.215, 3.07, 12 + ((i + k) % 7), timber)
    if (h > 5) curtain(f, x, 3.96, w / n - 0.135, h - 4.51, 0.114, 3, 0xa19886, timber)
  })
  awning(f, 0, 3.076, w + 0.086, 0.917, paint)
  ledge(f, 0, h - 0.227, 0.322, w + 0.084, 0.284, 0.296, paint)
}
// Broken up by address so a wall never spills onto a service lane.
// Shared apartment and yard renderers take a floor count and a sequence
// of glazed, open, window, stair or doorway bays. All rear wings that
// could not be seen from the street are interpretations. See CENTRAL.md.
const plans = new Map([
  [32853598, [yard, [0, 2], 0xad7562, 'wowdw', 5, 0x754936]], // A 4
  [475880209, [highCourt, [7, 9, 11, 13], 0xd9ad87, 9, 'wsbww', 0xefe1cb]], // A 4
  [32804198, [highCourt, [0, 1, 3], 0xdfc4a3, 8, 'wswwbb', 0xf4e3c8]], // A 5
  [1015155504, [yard, [2], 0x946546, 'wgdwwgww', 2, 0x784035]], // A 7/3
  [courtTowerId, [abovyanEight, [0, 1, 2, 3, 4, 5, 6, 7, 13]]], // A 8/1
  [532973770, [highCourt, [10], 0xaa7958, 14, 'sbbwsbb', 0xf8e1c1]], // A 9
  [217834430, [shops, [1]]], // A 11
  [217834442, [yard, [0, 3], 0xd1b699, 'wdogwogwwdwwowowwgwo', 5, 0x73534b]], // A 20
  [375365229, [glassBank, [0, 1, 2, 3]]], // A 23/2
  [821217190, [shops, [0, 6, 7]]], // A 26
  [827832146, [lowWing, [1, 5]]], // A 29/1
  [995267350, [laneApartments, [0, 1, 2]]], // A 29/4
  [821217182, [shops, [0, 5, 8]]], // A 30
  [894380656, [lowWing, [0, 1, 3]]], // A 33/2
  [clinic, [clinicWall, [0, 1, 3]]], // A 35/1
  [chemist, [streetPharmacy, [1, 3]]], // A 36/2
  [pickup, [glassShop, [0, 3]]], // A 36/2
  [1381118271, [laneApartments, [0, 2, 3]]], // A 38/6
  [217836316, [laneApartments, [0, 1, 2]]], // A 40
  [kitchen, [gardenWall, [0, 1, 7, 8, 9]]], // A 41/2
  [school, [danceFront, [0, 1, 10]]], // A 41/4
  [827842618, [laneApartments, [0, 1, 2]]], // A 42Ա
  [187141017, [hallFront, Array.from({ length: 21 }, (_, i) => i)]], // A 50
  [medicalEntry, [medicalFront, [0, 1, 2, 3]]], // A 50/5
  [buildingEight, [ysuFront, [0, 1, 3, 15]]], // A 52Ա
  [424304088, [faculty, [2, 3], 0xd9bc89, 6, 2]], // A 54/3
  [annex, [clinicYard, [0, 1, 3, 4, 5, 7]]], // A 54/5
  [serviceWing, [clinicYard, [0, 1, 2]]], // A 58/2
  [1075119337, [stall, [0, 2, 3], 0x586347]], // A 58/3
  [49734480, [faculty, [0, 2, 4, 9], 0xbc9275, 7, 3]], // M 3Ա
  [1077986484, [blueKiosk, [0, 1, 2, 3]]], // M 6/3
  [1430212881, [pondCafe, [0, 1, 2, 3]]], // M 6/10
  [32805747, [faculty, [1, 2, 3], 0xe1d0b3, 3, 2]], // M 13
  [32861125, [schoolElevation, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]]], // M 17
  [375365230, [parkKitchen, [0, 1, 3]]], // M 17/3
  [1077986485, [cornerPavilion, [0, 1, 2, 3]]], // M 17/4
  [33169074, [mos18, [1]]], // M 18
  [officeId, [officeWall, [1, 2]]], // M 24
  [serviceId, [serviceWall, [0, 2, 5]]], // M 28/4
  [1327962641, [faculty, [0, 3], 0x96725b, 4, 2]], // M 33Ա
  [1013678619, [redArcade, [15, 16, 17]]], // M 35
  [cellarId, [cellarWall, [0, 4, 5, 6]]], // M 38
  [463790169, [yard, [0, 3], 0xab6959, 'wwdwo', 5, 0x735444]], // T adjacent frontage
  [463790172, [yard, [0, 1], 0xb98459, 'wdww', 3, 0x82493b]], // T adjacent frontage
  [379811843, [yard, [1, 3], 0xa88263, 'ggdwow', 2, 0x644f49]], // T 9/6
  [1015155509, [stall, [1, 3], 0xb2693e]], // T 9/9
  [1015155514, [sheds, [0, 1, 3, 8]]], // T 9/10
  [217810465, [highCourt, [0, 1, 3], 0xd4b196, 13, 'wwbbsbbw', 0xf4e3d5]], // T 9Ա
  [303598038, [stall, [0, 1, 2], 0xf4ecdf]], // T 11/4
  [217810438, [highCourt, [0, 3], 0xcc9e80, 10, 'bbwsw', 0xe9c8a7]], // T 11Ա
  [614287923, [plum, [0, 1, 3, 5, 6, 9]]], // T 23
  [133142441, [mustard, [0, 1]]], // T 25
  [167997249, [yard, [1, 4], 0xbaa289, 'wdgowwo', 5, 0x6e5755]], // T 27Ա
  [32804178, [highCourt, [0, 1, 3], 0xbf906f, 6, 'wwbsbww', 0xe2bc8b]], // T 32/1
  [82681458, [yard, [0, 6, 7], 0x955f4e, 'goowdwwwg', 4, 0x635650]], // T 33Ա
  [173656560, [yard, [0, 2], 0xb18567, 'ggwwdwoo', 3, 0x844537]], // T 34/1
  [412858071, [imacOffice, [0, 1, 2]]], // T 35/11
  [217630848, [highCourt, [1], 0xc29376, 10, 'wwsbbsww', 0xdfc4a9]], // T 35Ա
  [412858069, [yard, [2], 0xa57965, 'wogdwg', 5, 0x854d3b]], // T 35Բ
  [492137874, [laneHouse, [0, 1, 3]]], // T 35Գ
  [1271641554, [tumanyanLink, [0]]], // T 40
  [1278603831, [tumanyanEnd, [0]]], // T 42
])
export function centralExtension(b, k) {
  const corner = cornerStudy(b, k) || hospitalStudy(b, k) || laneStudy(b, k) || abovyanBacks(b, k) ||
    sayatBacks(b, k) || eastLane(b, k)
  if (corner) return corner
  if (k === 1) {
    if (b.id === 1015155509) return gaidz
    if (b.id === 217810465) return mandarin
    if (b.id === 303598038) return browUp
  }
  if (b.id === 49734480 && k === 0) return businessCentre
  const plan = plans.get(b.id)
  if (!plan || !plan[1].includes(k)) return
  const face = plan[0]
  if (face === yard || face === highCourt) return shared
  return face
}
function shared(b, k, f, w, h, g) {
  const [draw, ...pattern] = plans.get(b.id)
  draw(b, k, f, w, h, g, pattern)
}
