// Durable courtyard details. Work in metres above the local edge of a
// sloping street so the base of each door follows the pavement.
import { band, casement, crown, ledge, opening, iron, linen, row, sides, balustrade } from './amiryanStone.js'
import { writersFront, writersId } from './writersCourt.js'
import { bloomStudy } from './bloomFronts.js'
import { lettersHouse, gardenFront } from './lettersGarden.js'
import { takeaway, parkGrill } from './abovyanPark.js'
import { gardenWall, dining, kitchen } from './greenGarden.js'
import { danceFront, school } from './campusFronts.js'
import { returnStudy } from './centralReturns.js'
import { centralExtension } from './centralFronts.js'
import { koghLane } from './koghLane.js'
import { verneuilStudy } from './verneuilFronts.js'
import { bankStudy } from './bankWalls.js'
import { centralFront } from './fourStreets.js'
import { simeon } from './simeon.js'
import { israyelyan } from './israyelyan.js'
import { paronyanClub } from './paronyanClub.js'
import { paronyanBend } from './paronyanBend.js'
import { paronyanRow } from './paronyanRow.js'
import { assemblyStudy } from './assemblyFronts.js'
import { proshyanStudy } from './proshyanFronts.js'
import { upperLaneStudy } from './upperLaneFronts.js'
import { approachFront } from './stationFronts.js'
import { metroStudy } from './metroFronts.js'
import { windowStudy } from './windowFronts.js'
import { leoStudy } from './leoFronts.js'
import { khanjyanStudy } from './khanjyanFronts.js'
import { avenueYardWall } from './avenueYards.js'
import { innerCorner } from './innerCorners.js'
import { tumanyanStudy } from './tumanyanWalk.js'
import { hanraStudy } from './hanraStreet.js'
import { sarmenStudy } from './sarmenFronts.js'
import { sayatStudy } from './sayatFronts.js'
import { sportsWall } from './pyunikFronts.js'
import { abovyanStudy } from './abovyanFronts.js'
import { mashtotsStudy } from './prospectFronts.js'
import { byronFace } from './byronFronts.js'
import { zavaryanFace } from './zavaryanFronts.js'
import { charentsFace } from './charentsFronts.js'
import { academyFace } from './academyFronts.js'
import { vardanantsFace } from './vardanantsFronts.js'
import { deghatanFace } from './deghatanFronts.js'
import { paronyanStudy } from './paronyanStudies.js'
import { teryanFace } from './teryanFronts.js'
import { buzandFace } from './buzandFronts.js'
import { pushkinFace } from './pushkinFronts.js'
import { stepsWall, stepsFront } from './kondStepsFronts.js'
import { wineKiosk } from './sarianCourts.js'
import { wineWall, wineFront } from './saryanFronts.js'
import { streetWall, nalbandyanWall } from './nalbandyanCourt.js'
import { ac } from './amiryanWest.js'
import { dress } from './frontDress.js'
import { fillPlain, plainWall } from './plainWalls.js'
const grey = 0x817a6c,
  bone = 0xead8bc,
  bronze = 0x624839,
  dark = 0x252429
const enamel = [0x854b3a, 0x476463, 0x6a6c71, 0x754a39, 0x4e6551, 0x455663, 0xa8836b, 0x62423b]
const ironwork = [0x626762, 0x584942, 0x6e7769, 0x647478, 0x665b4b]
const oldStone = [0xb08e72, 0xb4927c, 0xa89788, 0xc28f75, 0xc5a996]
const shiftY = (f, y) => ({
  panel: (x, lo, hi, ...rest) => f.panel(x, y + lo, y + hi, ...rest),
  quad: (pts, ...rest) =>
    f.quad(
      pts.map(([x, h, z]) => [x, y + h, z]),
      ...rest,
    ),
})
function grille(f, x, y, w, h, paint) {
  f.panel(x, y, y + h, 0.064, w, dark, 21)
  const n = Math.max(4, Math.round(h / 0.103))
  row(n, h - 0.033, (u) => band(f, x, y + h / 2 + u, 0.104, w - 0.056, (h / n) * 0.55, paint))
  for (const s of sides) f.panel(x + (s * w) / 2, y - 0.036, y + h + 0.036, 0.115, 0.056, paint, 21)
}
function metal(f, x, y, w, h, paint, seed, tech) {
  const z = 0.133
  f.panel(x, y - 0.04, y + h + 0.09, z, w + 0.197, 0x302c28, 21)
  for (const s of sides) {
    const u = x + s * w * 0.25
    f.panel(u, y, y + h, z + 0.024, w * 0.49, paint, 21, 0.67)
    band(f, u, y + h - 0.126, z + 0.036, w * 0.414, 0.067, 0x988b7b)
    if (!tech && seed % 3 === 0) {
      f.quad(
        [
          [u - w * 0.216, y + 0.142, z + 0.05],
          [u - w * 0.192, y + 0.133, z + 0.05],
          [u + w * 0.216, y + h - 0.218, z + 0.05],
          [u + w * 0.194, y + h - 0.218, z + 0.05],
        ],
        21,
        0x453c33,
      )
    }
    for (const t of [0.19, 0.81]) band(f, x + s * (w * 0.5 - 0.088), y + h * t, z + 0.053, 0.216, 0.069, iron)
  }
  if (tech) {
    for (const s of sides) {
      for (let j = 0; j < 5; j++)
        band(f, x + s * w * 0.246, y + 0.18 + 0.066 * j, 0.201, w * 0.349, 0.03, dark)
    }
    const at = (dx, dy) => [x + dx, y + h * 0.623 + dy, 0.219]
    f.quad([at(-0.204, -0.135), at(0.204, -0.135), at(0, 0.22), at(0, 0.22)], 21, 0xf8bc44)
    band(f, x, y + h * 0.623, 0.229, 0.033, 0.14, iron)
  } else if (seed % 2 === 0) {
    row(8, w - 0.187, (u) => band(f, u, y + h * 0.49, 0.179, 0.016, h * 0.797, dark), x)
  }
  band(f, x + 0.071, y + 0.985, 0.224, 0.132, 0.056, linen)
  ledge(f, x, y + h + 0.112, 0.315, w + 0.26, 0.127, 0.296, grey)
}
function washDoor(f, x, y, w, h, i) {
  f.panel(x, y - 0.068, y + h + 0.13, 0.059, w + 0.227, iron, 21)
  f.panel(x, y + 0.065, y + h - 0.056, 0.081, w - 0.129, 0x416172, 21)
  for (let j = 1; j < 10; j++) band(f, x, y + (h * j) / 10, 0.11, w - 0.09, 0.031, 0x242c36)
  row(
    4,
    w - 0.263,
    (u, j) => f.panel(u, y + h * 0.461, y + h * 0.665, 0.139, (w - 0.43) / 4, 0x89b9bd, 6 + ((i + j) % 6)),
    x,
  )
  for (const s of sides) ledge(f, x + s * w * 0.498, y + h / 2, 0.181, 0.118, h + 0.054, 0.163, 0x72929e)
  ledge(f, x, y + h + 0.185, 0.609, w + 0.387, 0.251, 0.613, 0x30576d)
  band(f, x, y + h + 0.169, 0.618, w - 0.2, 0.056, 0x98d5d5)
}
function service(q, k, f, w, h, grade, seed, busy) {
  const tech = q.use === 'utility',
    wash = q.use === 'wash',
    hero = k === q.front
  const layout = q.faces[k],
    long = layout.open && w > 8.5
  // Do not turn every wall along one garage row into a second entrance.
  const canOpen = hero && w > 1.82
  const details = canOpen
    ? Math.max(
        1,
        Math.min(
          q.capacity || Math.round(w / (tech ? 11 : wash ? 4.21 : 3.33)),
          Math.max(1, Math.floor(w / (tech ? 3.1 : wash ? 2.81 : 2.202))),
        ),
      )
    : 0
  const colour = tech ? ironwork[seed % ironwork.length] : enamel[seed % enamel.length]
  const height = tech ? 2.336 : wash ? 3.115 : 2.36
  f.panel(
    0,
    -0.36,
    h,
    0.024,
    w,
    tech ? 0xb5ada4 : wash ? 0xb9c3c2 : oldStone[seed % 5],
    tech ? 27 : wash ? 1 : seed % 3 === 0 ? 23 : 22,
  )
  const top = Math.min(h - 0.211, tech ? 3.19 : wash ? 3.772 : 2.998)
  if (w > 2) ledge(f, 0, h - 0.093, 0.23, w + 0.06, 0.196, 0.228, tech ? grey : colour)
  if (layout.open) band(f, 0, 0.306, 0.056, w, 0.451, 0x6d6258)
  if (!layout.open && !hero) return
  if (details) {
    const pitch = w / details
    row(details, w, (x, i) => {
      const d = grade(x),
        n = i + seed
      const width = Math.min(pitch - 0.366, tech ? 2.604 : wash ? 3.673 : 3.124)
      if (busy(x, width / 2)) return
      const rise = Math.min(height, h - 0.424 - d)
      if (wash) washDoor(f, x, d, width, rise, i)
      else
        metal(f, x, d, width, rise, tech ? colour : enamel[(seed + i * 5 + Math.floor(i / 3)) % 8], n, tech)
      if (pitch > 4.71) {
        const side = (pitch - width) / 2
        for (const s of sides)
          grille(
            f,
            x + (s * (width + side)) / 2,
            d + rise * 0.647,
            Math.min(side - 0.234, 1.347),
            0.52,
            colour,
          )
      }
    })
  } else if (long || (tech && w > 2.51)) {
    const n = Math.max(1, Math.round(w / (tech ? 3.517 : 6.88)))
    row(n, w, (x) =>
      grille(
        f,
        x,
        Math.min(top - 0.795, 1.827),
        Math.min(w / n - 0.482, tech ? 1.783 : 1.13),
        tech ? 0.719 : 0.414,
        colour,
      ),
    )
  }
  if (h > 5.367) {
    const levels = Math.max(1, Math.round(h / 3.36) - 1)
    for (let j = 0; j < levels; j++)
      row(Math.max(1, Math.floor(w / 3.12)), w, (x, i) => {
        const y = top + 0.929 + (j * (h - top)) / levels
        if (tech) grille(f, x, y, Math.min(w * 0.521, 1.749), 1.144, colour)
        else casement(f, x, y, Math.min(w * 0.494, 1.746), 1.464, 0.082, i, iron)
      })
  }
}
// The windows of a house nobody uses: old wooden frames gone grey, dusty panes.
// Now and then boards or blocks instead of the glass.
function shut(f, x, y, w, h, seed) {
  const n = Math.imul((seed ^ (seed >>> 7)) + 13, 0x2c1b3c6d) >>> 8,
    kind = n % 11
  if (kind < 2) {
    f.panel(x, y - 0.061, y + h + 0.076, 0.03, w + 0.12, 0x5e5143, 21)
    f.panel(x, y, y + h, 0.052, w, [0x7d6c5b, 0x8c8073, 0x6f6257][(n >>> 5) % 3], 43)
    for (const t of [0.2, 0.78]) band(f, x, y + h * t, 0.075, w - 0.028, 0.1, 0x5c5148)
  } else if (kind === 2) f.panel(x, y, y + h, 0.052, w, 0x9c958b, 39)
  else f.panel(x, y, y + h, 0.057, w, [0x8d8172, 0x6f5a49, 0xa79f90, 0x7f8582][(n >>> 5) & 3], kind < 5 ? 52 : 49)
  ledge(f, x, y - 0.069, 0.165, w + 0.245, 0.093, 0.164, grey)
}
function vacant(q, k, f, w, h, seed, grade) {
  const ruin = q.use === 'ruin',
    hero = k === q.front
  f.panel(0, -0.56, h, 0.023, w, oldStone[seed % 5], ruin ? 22 : seed % 4 === 2 ? 23 : 1, 0.691)
  if (!q.faces[k].open && !hero) return
  if (ruin) {
    const bays = Math.max(1, Math.round(w / 2.454))
    row(bays, w, (x, i) => {
      const y = h * (0.446 + 0.119 * ((seed + i) % 4))
      f.panel(x, -0.45, y, 0.062, w / bays - 0.019, 0x8a7869, 22)
      if (i % 2) grille(f, x, y - 0.633, (w / bays) * 0.59, 0.465, grey)
    })
    return
  }
  const floors = Math.max(1, Math.round(h / 3.449))
  const step = h / floors
  const n = Math.max(1, Math.floor(w / (h > 9 ? 3.215 : 3.658)))
  row(n, w, (x, i) => {
    for (let j = 0; j < floors; j++) {
      const g = j === 0 ? grade(x) : 0,
        y = j * step + g
      const door = hero && i === Math.floor(n * 0.44) && j === 0
      const l = Math.min((w / n) * 0.647, door ? 2.112 : 1.713)
      if (door) metal(f, x, g, l, Math.min(step - g - 0.52, 2.361), ironwork[seed % 5], seed, false)
      else shut(f, x, y + 0.726, l, Math.min(step - 0.991, 2.04), i * 97 + seed * 31 + 389 * j)
    }
  })
  ledge(f, 0, h - 0.233, 0.263, w, 0.22, 0.256, 0x8d715d, 22)
}
// The unfinished Khanjyan building has two different wings with a
// narrow, faceted connection between them. Glazing is deliberately sparse.
function khanjyan(f, k, w, h) {
  const ochre = 0xe5b4a4
  f.panel(0, -0.37, h, 0.033, w, ochre, 1)
  if (k >= 1 && k <= 4) {
    for (let j = 0; j < 14; j++) {
      const y = (j * h) / 14
      f.panel(0, y + 0.33, y + h / 14 - 0.31, 0.067, w - 0.356, dark, 21)
    }
    return
  }
  const front = k === 5,
    left = k === 0,
    n = front ? 6 : left ? 4 : Math.max(2, Math.round(w / 4.61))
  const span = w / n
  row(n, w, (x, i) => {
    const outward = front && (i === 0 || i === 1 || i === 3 || i === 4)
    const strip = front && (i === 2 || i === 5)
    const r = span * (strip ? 0.291 : 0.41)
    if (front) {
      f.panel(x, 0.05, 2.94, 0.072, r * 1.91, dark, 21)
      opening(f, x, 3.234, 5.118, r, 1.213, 0.318, 0.217, ochre, 0.208, 0x6e5a50)
      f.panel(x - 0.064, 3.232, 5.118, 0.123, 1.85 * r, 0x5a4a40, 50)
      if (i !== 0) band(f, x, 4.334, 0.13, r * 1.77, 0.119, 0x645245)
      if (i === 0 || i === 3)
        for (const s of sides) {
          f.panel(x + s * 0.79 * r, 3.228, 5.307, 0.142, 0.151, 0x796357, 21)
          f.panel(x + s * 0.638 * r, 3.248, 5.151, 0.151, 0.201, 0x849393, 21)
        }
      if (i === 2 || i === 4) f.panel(x, 3.279, 5.18, 0.158, 0.111, 0x988b7c, 21)
    }
    for (let j = front ? 2 : 0; j < 14; j++) {
      const y = (j * h) / 14
      // The narrow strips are stairs behind glass, and below the roof nothing stands open.
      if (strip) f.panel(x, y + 0.126, y + 3.04, 0.071, 0.822, 0x4d4f50, 50)
      else if (j === 13) f.panel(x, y + 0.126, h - 0.42, 0.071, 2 * r, 0xdcd9d0, 53)
      else f.panel(x, y + 0.126, y + 3.04, 0.071, 2 * r, 0x211f21, 21, 0.57)
      f.panel(x, y + 0.158, y + 0.462, 0.082, strip ? 0.837 : 2 * r, 0x4e3b35, 21)
      if (j < 13 && !strip && ((i === 1 && j === 2) || (3 * j + i * 7 + k) % 23 === 0)) {
        f.panel(x, y + 0.522, y + 2.986, 0.107, 1.86 * r, 0x849794, 21)
        band(f, x, y + 2.392, 0.113, 1.91 * r, 0.072, bronze)
      }
      if (outward) {
        const d = 1.082
        ledge(f, x, y - 0.127, d + 0.104, span - 0.338, 0.268, d + 0.094, 0xe3b6a2, 1)
        if (j < 6) balustrade(f, x, y + 0.015, d, span - 0.508, bone, 0.811)
        else {
          band(f, x, y + 0.78, d, span - 0.392, 0.074, bone)
          row(12, span - 0.416, (u) => f.panel(u, y, y + 0.759, d, 0.105, bone, 21), x)
        }
        for (const s of sides)
          ledge(f, x + s * 1.078, y - 0.266, d - 0.055, 0.248, 0.276, d - 0.072, 0xc78c75, 1)
      } else if (!strip) {
        ledge(f, x, y + 0.012, 0.354, span, 0.263, 0.328, 0xd0a890, 1)
        if (left && j % 3 === 2) band(f, x, y + 0.81, 0.359, span - 0.212, 0.057, 0x726057)
      }
    }
    for (const s of sides) ledge(f, x + s * span * 0.466, h * 0.5, 0.304, span * 0.078, h, 0.295, ochre, 1)
  })
  crown(f, 0, h, w, ochre)
}
function marketBlock(f, w, h, busy) {
  const stone = 0xe1afa3
  f.panel(0, -0.22, h, 0.034, w, stone, 1)
  f.panel(0, -0.18, 3.438, 0.056, w, 0xcc9e8c, 27)
  const n = 14
  row(n, w - 0.951, (x, i) => {
    for (let j = 0; j < 5; j++) {
      if (j === 0 && busy(x, 1.085)) continue
      const y = j * 3.28 + 0.876
      if (j >= 2) {
        opening(f, x, y - 0.061, y + 1.716, 0.859, 0.592, 0.281, 0.194, 0xc49283, 0.218)
        if (j === 2) opening(f, x, y - 0.131, y + 1.731, 1.127, 0.918, 0.248, 0.164, stone, 0.208)
      }
      casement(f, x, y, 1.521, 1.78, 0.091, i + j, linen, 0x9ba3a9)
      if (j === 0) row(9, 1.46, (u) => band(f, u, y + 0.91, 0.258, 0.035, 1.826, iron), x)
      if ((j === 1 || j === 3) && i % 4 === 1) ac(f, x + 1.135, y + 0.188)
    }
  })
  for (const y of [3.45, 6.643, 10.103, 13.162]) ledge(f, 0, y, 0.264, w, 0.156, 0.262, 0xbd8276, 1)
  crown(f, 0, h, w, 0xc78979)
}
function retiredHall(f, w, h, grade) {
  f.panel(0, -2, h, 0.041, w, 0xe3bb97, 1)
  row(9, w, (x, i) => {
    const y = grade(x)
    if (i === 4) metal(f, x, y, 1.971, 3.36, 0x5d493d, 1, false)
    else shut(f, x, y + 1.027, 1.376, 2.199, i + 1)
    opening(f, x, 5.16, 7.326, 0.783, 0.647, 0.227, 0.205, bone, 0.148)
    f.panel(x, 5.182, 7.41, 0.092, 1.539, 0x42352e, 21)
    band(f, x, 6.453, 0.131, 0.066, 2.504, linen)
    band(f, x, 7.123, 0.135, 1.561, 0.066, linen)
  })
  ledge(f, 0, 4.388, 0.351, w, 0.289, 0.345, bone)
  for (const s of sides) ledge(f, s * (w / 2 - 0.29), h * 0.481, 0.32, 0.555, h * 0.985, 0.304, 0xb79a76, 1)
  crown(f, 0, h, w, 0xe7c598)
}
function drum(f, k, w, h) {
  f.panel(0, -0.62, h, 0.054, w, 0x88725d, 22)
  if (k >= 11 && k <= 16) {
    if (w > 2.9) row(Math.floor(w / 2.6), w, (x, i) => shut(f, x, 1.1, 1.38, 1.741, i))
    return
  }
  const n = Math.max(1, Math.round(w / 1.59))
  row(n, w, (x, i) => {
    const span = w / n
    f.panel(x, 0.558, 4.189, 0.071, span - 0.096, 0x4f5959, 29)
    f.panel(x, 4.466, h - 0.632, 0.079, span - 0.096, 0x66726c, 29)
    ledge(f, x + span * 0.44, h * 0.5, 0.163, 0.09, h - 0.349, 0.143, iron)
  })
  for (const y of [0.35, 4.328, h - 0.408]) ledge(f, 0, y, 0.267, w + 0.085, 0.416, 0.249, 0x4c453a, 22)
  if (k === 2) {
    for (let j = 0; j < 3; j++)
      ledge(f, 0, 0.081 + j * 0.148, 1.334 - j * 0.339, w + 0.119, 0.151, 1.338 - j * 0.339, grey, 27)
    for (const s of sides) ledge(f, w * 0.441 * s, 2.234, 1.338, 0.171, 4.293, 0.191, iron)
    ledge(f, 0, 4.327, 1.411, w + 0.078, 0.27, 1.411, iron)
  }
}
function fire(f, k, w, h) {
  f.panel(0, -0.12, h, 0.026, w, 0xd5a090, 1)
  const count = Math.max(2, Math.round(w / 3.3))
  row(count, w, (x, i) => {
    shut(f, x, 0.827, 1.689, 1.86, i)
    for (const y of [4.579, 7.832]) casement(f, x, y, 1.728, 1.849, 0.113, i, 0xc3b9ad, 0x8e8577)
  })
  ledge(f, 0, 3.953, 0.339, w, 0.226, 0.33, bone, 1)
  crown(f, 0, h, w, 0xc49a89)
}
export function studyFace(b, k) {
  if (b.id === writersId && k < 7) return writersFront
  if (b.id === school && [2, 4, 9].includes(k)) return danceFront
  if (b.id === dining || (b.id === kitchen && k === 3)) return gardenWall
  if (b.id === takeaway) return parkGrill
  if (b.id === lettersHouse && (k === 5 || k === 6)) return gardenFront
  if (b.id === 1050741366) return wineKiosk
  return (
    bloomStudy(b, k) ||
    koghLane(b, k) ||
    verneuilStudy(b, k) ||
    bankStudy(b, k) ||
    centralFront(b, k) ||
    centralExtension(b, k) ||
    simeon(b, k) ||
    israyelyan(b, k) ||
    paronyanClub(b, k) ||
    paronyanBend(b, k) ||
    paronyanRow(b, k) ||
    assemblyStudy(b, k) ||
    proshyanStudy(b, k) ||
    upperLaneStudy(b, k) ||
    approachFront(b, k) ||
    metroStudy(b, k) ||
    windowStudy(b, k) ||
    leoStudy(b, k) ||
    khanjyanStudy(b, k) ||
    avenueYardWall(b, k) ||
    innerCorner(b, k) ||
    tumanyanStudy(b, k) ||
    hanraStudy(b, k) ||
    sarmenStudy(b, k) ||
    sayatStudy(b, k) ||
    sportsWall(b) ||
    abovyanStudy(b, k) ||
    mashtotsStudy(b, k) ||
    byronFace(b, k) ||
    zavaryanFace(b, k) ||
    charentsFace(b, k) ||
    academyFace(b) ||
    vardanantsFace(b, k) ||
    deghatanFace(b, k) ||
    paronyanStudy(b, k) ||
    teryanFace(b, k) ||
    buzandFace(b, k) ||
    pushkinFace(b, k) ||
    (stepsWall(b, k) && stepsFront) ||
    (wineWall(b, k) && wineFront) ||
    (streetWall(b, k) && nalbandyanWall) ||
    returnStudy(b, k)
  )
}
export function yardFacade(b, k, wall, w, base, h, grade, busy) {
  const { front, floors } = b.profile
  const house = { id: b.id, front: k === front, floors, grade }
  if (studyFace(b, k)?.whole) return drawYard(b, k, wall, w, base, h, grade, busy)
  return dress(wall, null, house, () => {
    const drawn = drawYard(b, k, wall, w, base, h, grade, busy)
    if (drawn && wall.b?.notes?.base?.f === wall && plainWall(b, k)) fillPlain(wall, b.id, k, floors || Math.max(1, Math.round(h / 3.4)), base, base + h, grade, busy)
    return drawn
  })
}
function drawYard(b, k, wall, w, base, h, grade, busy) {
  const { id, yardUse: q } = b
  // Keep the existing study of the scientists' house.
  const court = studyFace(b, k)
  if (!court && (id === 49770046 || (!q && !(id === 472698228 && k === 0)) || q?.pavilion)) return false
  const local = shiftY(wall, base)
  const street = (x) => grade(x) - base
  if (court) court(b, k, local, w, h, street, busy)
  else if (id === 472698228) marketBlock(local, w, h, busy)
  else if (id === 473400403) khanjyan(local, k, w, h)
  else if (id === 424419109) drum(local, k, w, h)
  else if (id === 82683527 && k === 2) retiredHall(local, w, h, street)
  else if (id === 473409341) fire(local, k, w, h)
  else if (q.use === 'vacant' || q.use === 'ruin') vacant(q, k, local, w, h, id + k, street)
  else service(q, k, local, w, h, street, id + k, busy)
  return true
}
