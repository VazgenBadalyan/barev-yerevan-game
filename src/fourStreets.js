import { yardStoreId, storeWall, garageDoors } from './saryanStores.js'
// Wall indices belong to the mapped rings, not a repeated neighbourhood
// prefab. See CENTRAL.md for visible details vs inferred courtyard work.
import { band, casement, ledge, opening, crown, iron, linen, row, sides } from './amiryanStone.js'
import { curtain, wall, topRail, doors } from './assemblyFronts.js'
import { ac } from './amiryanWest.js'
import { vines } from './sarmenFronts.js'
import { yardHouse } from './koghLane.js'
import { rearStudy } from './bankWalls.js'
import { pushkinTower, courtOffice } from './pushkin38.js'
import { ringoWall, laneFlats } from './ringo.js'
import { studioHouse, foldedHouse, highYard } from './sarianCourts.js'
import { washId, washFace } from './saryanWash.js'
import { saryanSide } from './saryanSide.js'
import { isCovered } from './living/plan.js'

const granite = 0x715e56,
  red = 0x9c4531,
  zinc = 0x887d70,
  chalk = 0xdacbb8,
  soot = 0x3a3230,
  sky = 0x869299
function guard(f, x, y, w, h, d = 0.24) {
  row(Math.ceil(w / 0.183), w, (u) => band(f, u, y + h / 2, d, 0.032, h, iron), x)
  for (const s of [0.17, 0.84]) band(f, x, y + h * s, d + 0.008, w, 0.038, iron)
}
export function awning(f, x, y, w, d, color) {
  const a = x - w / 2,
    b = x + w / 2
  f.quad(
    [
      [a, y, d],
      [b, y, d],
      [b, y + 0.37, 0.032],
      [a, y + 0.37, 0.032],
    ],
    25,
    color,
  )
  ledge(f, x, y - 0.08, d, w, 0.166, 0.104, color)
  row(
    Math.ceil(w / 0.213),
    w,
    (u) => {
      f.quad(
        [
          [u - 0.034, y + 0.016, d],
          [u + 0.034, y + 0.016, d],
          [u + 0.034, y + 0.389, 0.034],
          [u - 0.034, y + 0.389, 0.034],
        ],
        21,
        color,
        null,
        0.72,
      )
      band(f, u, y - 0.076, d + 0.012, 0.073, 0.137, granite)
    },
    x,
  )
}
function aram60(b, k, f, w, h, g) {
  // The rails sit above a darker, partly exposed basement storey.
  wall(f, w, h, g, 0x876355, 0)
  const n = k === 0 ? 4 : 5,
    span = w / n
  ledge(f, 0, 0.57, 0.106, w, 1.22, 0.08, 0x584b48, 1)
  for (let j = 0; j < 3; j++) ledge(f, 0, 4.2 + j * 3.13, 0.164, w, 0.125, 0.159, 0xa58974)
  row(n, w, (x, i) => {
    if (i === n - 2) {
      doors(f, x, g(x), 1.927, 1.74, iron, 8)
      ledge(f, x, 2.079, 0.472, 2.093, 0.108, 0.45, soot)
      band(f, x, 2.29, 0.123, 1.44, 0.283, soot)
    } else {
      casement(f, x, 0.17, 1.17, 0.803, 0.129, i, linen)
      guard(f, x, 0.14, 1.18, 0.9)
    }
    for (let j = 0; j < 4; j++) {
      const rail = j > 0 && (i === n - 2 || (i === 1 && j === 2))
      const y = 1.66 + 3.1 * j
      casement(
        f,
        x,
        y - (rail ? 0.524 : 0),
        rail ? 1.93 : 1.538,
        rail ? 2.43 : 1.94,
        0.143,
        i + j,
        j % 2 ? 0x96664a : chalk,
      )
      if (j === 0) guard(f, x, y - 0.06, 1.696, 2.084)
      if (rail) {
        ledge(f, x, y - 0.52, 0.957, span + 0.05, 0.163, 0.931, zinc)
        topRail(f, x, y - 0.437, 0.912, span - 0.12, soot)
        if (j === 2) vines(f, x, y + 0.46, span * 0.74, 0.99, 2)
      }
    }
  })
  for (const u of [-0.246, 0.338]) ledge(f, w * u, h / 2, 0.223, 0.117, h, 0.146, zinc)
  crown(f, 0, h, w, 0x8b6754)
}
function paperShop(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xeee4cf, 21)
  ledge(f, 0, 0.314, 0.11, w, 0.71, 0.077, 0x836256)
  if (k === 1) {
    doors(f, -w * 0.29, g(-w * 0.29), 2.41, 1.47, soot, 9)
    curtain(f, w * 0.13, 0.71, w * 0.434, 1.74, 0.126, 3, sky, iron)
  } else if (k === 3) {
    doors(f, 0.16, g(0.16), 2.45, 1.76, iron, 9)
    ledge(f, -1.05, 1.57, 0.214, 0.094, 3.3, 0.141, zinc)
  } else {
    row(
      3,
      3.98,
      (x, i) => {
        band(f, x, 1.777, 0.125, 0.729, 1.34, 0x301d26)
        if (!i) return
        band(f, x, 1.96, 0.139, 0.612, 0.67, i === 1 ? 0x873539 : 0x493037)
        for (const y of [1.308, 1.389]) band(f, x, y, 0.145, 0.481, 0.031, 0xe7cd9c)
      },
      -0.596,
    )
    for (const x of [-1.96, 1.44]) ac(f, x, 2.71, 0.519)
  }
  awning(f, 0, h - 1.01, w + 0.24, 0.816, 0x5a6067)
  ledge(f, 0, h - 0.36, 0.179, w + 0.1, 0.734, 0.14, 0x4b5056, 25)
  row(Math.ceil(w / 0.22), w, (x) => band(f, x, h - 0.36, 0.193, 0.066, 0.733, 0x777d82))
}
function oldWing(b, k, f, w, h, g) {
  const warm = b.id === 566063300
  wall(f, w, h, g, warm ? 0xb57355 : 0x968371, 0)
  const floors = warm ? 2 : 4,
    n = Math.round(w / 3.35),
    s = (h - 0.3) / floors
  ledge(f, 0, 0.34, 0.168, w, 0.79, 0.153, granite)
  row(n, w, (x, i) => {
    for (let j = 0; j < floors; j++) {
      if (!j && i === 1) doors(f, x, g(x), 2.34, 1.329, soot, 7)
      else {
        const full = warm && j === 1,
          width = full ? 2.49 : 1.58
        if (full) curtain(f, x, s + 0.62, width, 1.993, 0.127, i % 2 ? 4 : 3, sky, i % 3 ? chalk : 0x795335)
        else casement(f, x, s * j + 1.122, width, 1.48, 0.13, i + j, linen)
        if (!j && !warm) guard(f, x, 1.047, width, 1.649)
      }
      if ((i + j * 3) % 4 === 2) ac(f, x - 0.917, j * s + 0.575)
    }
  })
  ledge(f, w * 0.361, (h + g(w * 0.361)) / 2, 0.242, 0.105, h - g(w * 0.361) + 0.13, 0.133, zinc)
  if (warm) band(f, 0, h - 0.082, 0.318, w, 0.103, iron)
  else crown(f, 0, h, w, 0xb5977a)
}
function marketGate(b, k, f, w, h, g) {
  const end = k === 0
  wall(f, w, h, g, 0xaf8973)
  if (end) {
    // The opening is a recessed shutter, not a driveable passage.
    const x = w * 0.04,
      span = w * 0.46
    ledge(f, x, 1.414, 0.165, span + 0.16, 3.08, 0.134, soot)
    row(14, 2.9, (v, i) => band(f, x, 1.45 + v, 0.19, span, 0.197, i % 2 ? 0x302f30 : 0x373536))
    for (const sign of sides) {
      const u = x + sign * (span * 0.5 + 0.488)
      ledge(f, u, 1.42, 0.282, 0.894, 3.08, 0.185, sign > 0 ? red : 0x477783)
      row(5, 0.793, (a) => band(f, a, 1.42, 0.309, 0.042, 2.98, soot), u)
    }
  } else curtain(f, 0, 0.82, w - 0.35, 1.743, 0.191, Math.ceil(w / 1.03), 0x79887a, 0x6c4131)
  awning(f, 0, 3.136, w + 0.21, 0.83, 0xaf5c3c)
  for (let i = 0; i < 3; i++) ledge(f, 0, 3.55 + i * 0.12, 0.193, w, 0.12, 0.171, i % 2 ? 0xab6244 : 0x98543c)
  vines(f, -w * 0.314, 3.673, w * 0.27, 0.911, 4)
}
function courtRetail(b, k, f, w, h, g) {
  wall(f, w, h, g, 0x9c8164, 1)
  curtain(f, 0, 0.223, w - 0.43, 2.588, 0.139, Math.ceil(w / 1.17), 0x79665b, soot)
  doors(f, 0, g(0), 2.732, 1.53, soot, 7)
  ledge(f, 0, 3.08, 0.282, w, 0.472, 0.221, 0x926645)
  awning(f, 0, h - 0.578, w, 0.5, 0x78645a)
}
function pushkinEnd(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xc48d64)
  ledge(f, 0, 0.59, 0.104, w, 1.31, 0.068, granite)
  row(k === 0 ? 6 : 3, w - 0.9, (x, i) => {
    for (let j = 0; j < 3; j++) {
      const u = 1.13 + j * 3.063
      if (!i && !j) doors(f, x, g(x), 2.63, 1.37, iron, 9)
      else if (k === 0 || i === 1) {
        casement(f, x, u, 1.422, 1.693, 0.14, j + i, 0xb28f6f)
        if (!j) guard(f, x, u, 1.491, 1.78)
      }
    }
  })
  ledge(f, 0, h - 0.411, 0.314, w + 0.24, 0.244, 0.277, 0x996444)
  awning(f, 0, h - 0.217, w + 0.337, 0.589, red)
}
// The upper wings and private yards beyond the public cameras are
// estimates. Rhythm strings mark plain, open and glazed bays, and doors.
export function yard(b, k, f, w, h, g, pattern) {
  const [, tone, rhythm, floors, roof] = pattern
  wall(f, w, h, g, tone)
  const s = (h - 0.256) / floors,
    count = Math.min(rhythm.length, Math.floor(w / 2)),
    span = w / count
  row(count, w, (x, i) => {
    for (let j = 0; j < floors; j++) {
      const type = rhythm[i],
        base = j * s
      if (!j && isCovered(b, k, x + w / 2)) continue
      if (!j && type === 'd') {
        doors(f, x, g(x), 2.4, 1.385, 0x493e36, 8)
        awning(f, x, 2.55, 1.97, 0.53, roof)
      } else if (j && (type === 'o' || type === 'g')) {
        ledge(f, x, base, 0.722, span - 0.091, 0.151, 0.709, granite)
        if (type === 'g') {
          curtain(f, x, base + 0.664, span - 0.117, s - 1.013, 0.687, 4, sky, (k + j) % 2 ? chalk : 0x62483b)
          ledge(f, x, base + 0.35, 0.7, span - 0.12, 0.59, 0.611, zinc, 25)
        } else {
          casement(f, x, base + 0.097, Math.min(span - 0.34, 1.94), 2.409, 0.104, j, linen)
          topRail(f, x, base + 0.073, 0.683, span - 0.21, soot)
          if (j === 1) vines(f, x, base + 0.957, span * 0.8, 0.734, i)
        }
      } else {
        casement(f, x, base + 0.78, 1.342, 1.748, 0.134, j + i, (k + i) % 2 ? linen : 0xb48a65)
        if (!j) guard(f, x, 0.733, 1.42, 1.846)
        else if (i % 3 === 1) ac(f, x - 0.534, base + 0.345)
      }
    }
  })
  awning(f, 0, h - 0.243, w + 0.14, 0.443, roof)
  ledge(f, w * 0.46, h / 2, 0.233, 0.103, h, 0.12, zinc)
}
export function sheds(b, k, f, w, h, g) {
  wall(f, w, h, g, 0x806759)
  // Saryan 33/5 is a small garage, with the doors on the open yard
  // side. Avoid the old eight garage doors on four sides of one shed.
  if (b.id === 1042654425) {
    if (k === 0) {
      garageDoors(f, w, g)
      return awning(f, 0, h - 0.463, w + 0.2, 0.451, 0x57524c)
    }
    f.panel(0, 0.019, 0.572, 0.083, w, 0x645b54, 22)
    if (k === 1 || k === 3) row(2, w - 0.892, (x, i) => {
      f.panel(x, 1.918, 2.514, 0.092, 1.314, 0x747c82, 8 + i)
      for (const s of sides) band(f, x + s * 0.222, 2.216, 0.127, 0.06, 0.6, iron)
      ledge(f, x, 1.906, 0.19, 1.478, 0.072, 0.172, zinc)
    })
    ledge(f, 0, h - 0.292, 0.226, w, 0.228, 0.216, 0x57524c)
    return
  }
  row(2, w, (x, i) => {
    const d = g(x)
    ledge(f, x, d + 1.185, 0.133, w / 2 - 0.19, 2.45, 0.082, i ? 0x586962 : 0x804b3b, 25)
    for (const sign of sides) band(f, x + sign * 0.97, 1.864, 0.163, 0.32, 0.144, soot)
    band(f, x, 1.212, 0.17, 0.048, 2.412, iron)
    band(f, x + 0.18, 1.18, 0.18, 0.19, 0.09, iron)
  })
  awning(f, 0, h - 0.463, w + 0.2, 0.451, 0x57524c)
}

// Apartments at the ends of the courtyards. Recessed loggias and
// full-height stair windows share one atlas. No lights per balcony.
const apartments = new Map([
  [49773081, [[0, 3, 5], 0xe0bdb2, 10, 'bbwbbwb', 0xf0e0c7]],
  [603468225, [[2, 5, 7, 9, 11, 15, 16, 17], 0xd4a387, 17, 'bwsw', 0xf3cdad]],
  [832883216, [[4, 6, 9, 11, 13, 14, 16, 24], 0xb17d64, 9, 'wsw', 0xdeb092]],
  [1074553841, [[0, 1, 2, 3], 0xe6d3bd, 10, 'bbwswsswswbb', 0xf2e8ce]],
])
export function highCourt(b, k, f, w, h, g, pattern) {
  const [, tone, floors, rhythm, trim] = Array.isArray(pattern) ? pattern : apartments.get(b.id)
  const count = Math.max(1, Math.round(w / 3.42)),
    span = w / count,
    start = 4.22,
    s = (h - start - 0.27) / (floors - 1)
  wall(f, w, h, g, tone)
  ledge(f, 0, 1.97, 0.14, w, 4.32, 0.12, 0x5b4c47, 0)
  row(count, w, (x, i) => {
    const type = rhythm[Math.floor(((i + 0.5) * rhythm.length) / count)]
    if (i === Math.floor(count / 2)) doors(f, x, g(x), 3.51, Math.min(span - 0.36, 2.61), iron, 9)
    else curtain(f, x, 0.41, span - 0.43, 3.06, 0.21, 3, 0x5d5b5f, soot)
    if (type === 's') {
      ledge(f, x, (h + start) / 2, 0.162, span * 0.76, h - start, 0.125, trim)
      for (let j = 1; j < floors; j++) {
        const y = start + s * (j - 1)
        band(f, x, y + s * 0.51, 0.179, span * 0.478, s - 0.052, 0x737779)
        f.panel(x, y + 0.226, y + s - 0.115, 0.2, span * 0.451, 0x73777d, 7 + (j % 4), 0.67)
      }
      band(f, x, (h + start) / 2, 0.22, 0.082, h - start, trim)
      if (b.id === 1074553841)
        opening(f, x, h - s - 0.044, h - 0.96, span * 0.263, 0.68, 0.226, 0.136, trim, 0.139, 0x504e4c)
      return
    }
    for (let j = 1; j < floors; j++) {
      const y = start + s * (j - 1)
      const shade = j > 2 && (i + j) % 6 === 0
      if (type === 'b') {
        f.panel(x, y, y + s, 0.088, span - 0.292, 0x62514b, 21)
        f.panel(x, y + 0.081, y + s - 0.284, 0.101, span * 0.637, 0x99a1a7, 6 + ((j + i) % 6))
        ledge(f, x, y, 0.769, span - 0.06, 0.183, 0.745, trim)
        for (let t of [0.112, 0.917]) band(f, x, y + t, 0.751, span - 0.224, 0.063, iron)
        band(f, x, y + 0.493, 0.734, span - 0.237, 0.734, shade ? 0xa49488 : 0x746e66)
        for (const sign of sides) band(f, x + sign * span * 0.21, y + 0.521, 0.747, 0.051, 0.851, iron)
      } else {
        const width = Math.min(span - 0.374, 1.68)
        f.panel(x, y + 0.646, y + s - 0.396, 0.081, width + 0.172, 0x685247, 21)
        f.panel(x, y + 0.671, y + s - 0.519, 0.102, width, shade ? 0xafa297 : sky, 6 + ((i + j) % 6))
        band(f, x, y + s * 0.521, 0.116, 0.067, s - 1.113, soot)
        band(f, x, y + 0.661, 0.124, width + 0.186, 0.093, trim)
      }
    }
  })
  if (b.id === 49773081)
    for (let j = 1; j < floors; j++) ledge(f, 0, start + j * s - 0.31, 0.82, w, 0.32, 0.78, 0xe9e0cb)
  for (const y of [start, h - 0.34]) ledge(f, 0, y, 0.71, w + 0.064, 0.229, 0.684, trim)
}
// The museum has a second mapped mass set behind the two long wings.
// Continue the warm limestone around the court without another shop row.
function galleryCourt(b, k, f, w, h, g) {
  // Pale limestone like the whole museum: "Nalbandyan street, Yerevan 01", 23artashes, 2019, CC BY-SA 4.0.
  wall(f, w, h, g, 0xdfd5b8, 34)
  for (const y of [4.6, 9.1, 13.41, 17.45, h - 0.39]) ledge(f, 0, y, 0.367, w + 0.036, 0.184, 0.34, 0xd6ccae)
  row(9, w - 2.6, (x, i) => {
    for (let j = 0; j < 4; j++) {
      const y = 0.92 + j * 4.31
      if (!j && i === 4) doors(f, x, g(x), 3.81, 2.76, iron, 10)
      else casement(f, x, y, 1.783, 2.607, 0.139, i + j, 0x835737)
    }
    ledge(f, x - 1.79, 10.59, 0.298, 0.395, 13.61, 0.261, 0xdfd5b8)
  })
  crown(f, 0, h, w, 0xdfd5b8)
}
const individual = new Map([
  [534599511, [yardHouse, 0, 1, 2, 3]],
  [534599512, [yardHouse, 0, 1, 2, 3]],
  [1059068105, [courtOffice, 0, 2, 3]],
  [405987050, [pushkinTower, 0, 1, 2, 3]],
  [173656566, [pushkinEnd, 0, 3]],
  [82550810, [rearStudy, 0, 1, 2, 4, 6, 7, 8]],
  [226346225, [aram60, 0, 1]],
  [532825047, [paperShop, 1, 2, 3]],
  [1556397989, [galleryCourt, 0, 1, 2, 3]],
  [566063300, [oldWing, 0, 2, 3]],
  [yardStoreId, [storeWall, 1, 3]],
  [washId, [washFace, 5, 7]],
  [492137875, [studioHouse, 2, 5, 12]],
  [965339309, [foldedHouse, 2, 3, 5, 6, 8, 11]],
  [965341049, [highYard, 0, 4, 5]],
  [1074553842, [courtRetail, 1, 2, 3]],
  [1042654409, [marketGate, 0, 1, 5]],
  [1042654425, [sheds, 0, 1, 2, 3]],
  [1344566106, [ringoWall, 1, 2, 3, 4]],
  [662434121, [laneFlats, 0]],
  [482805050, [saryanSide, 0, 1]],
])
export function centralFront(b, k) {
  // Three different footprints share No. 24. Only the north wing faces the bakery.
  if (b.id === 801961275 && k <= 1 && Math.round((b.pts[0].x + 6000) * 10) === -8194) return laneFlats
  if (individual.get(b.id)?.includes(k)) return individual.get(b.id)[0]
  if (apartments.get(b.id)?.[0].includes(k)) return highCourt
  return null
}
