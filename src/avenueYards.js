import { band, row, ledge, casement, linen, sides, iron } from './amiryanStone.js'
import { ac } from './amiryanWest.js'

// Local metres east and south of the Kentron map origin. Positive local
// Z points away from each building. The same lines locate driveable cars.
const rows = [
  [
    1307,
    -779,
    -0.63,
    10,
    [
      [0, 1],
      [2, 4],
      [5, 0],
      [8, 2],
      [9, 3],
    ],
  ],
  [
    1297,
    -854,
    0.707,
    15,
    [
      [0, 1],
      [1, 4],
      [2, 2],
      [5, 1],
      [7, 3],
      [8, 5],
      [11, 4],
    ],
  ],
  [
    -588.1,
    1551,
    1.592,
    8,
    [
      [0, 2],
      [3, 1],
      [4, 4],
      [7, 3],
    ],
  ],
]
export const avenueParking = rows.flatMap(([x, z, a, n, cars], i) =>
  cars.map(([j, m]) => [
    x + Math.cos(a) * 3 * j,
    z + Math.sin(a) * 3 * j,
    (j % 3 === 0 ? Math.PI : 0) - a,
    m,
    (i === 1
      ? [0xeceadd, 0xe1dfd7, 0xa1988d, 0xf4f2ee, 0xcfcfcf, 0xedeae7]
      : [0x3f3838, 0xaaacaf, 0xc4c1bd, 0x212428, 0xe9e6df, 0x51232a])[j % 6],
  ]),
)
export const avenuePlanting = [
  [1365.5, -815.3, 8.1, 1],
  [1373, -818.7, 6.4, 1],
  [1391.3, -833.4, 7.9, 1],
  [1385.7, -828.4, 5.8, 1],
  [1354, -810.7, 7.8, 1],
  [1348.3, -806.2, 7.9, 2],
  [1301, -773.2, 7.77, 2],
  [1295.2, -782.1, 8.4, 1],
  [1300, -809, 6.66, 1],
]
export function avenuePaving(c, east, south, myasnikyan) {
  c.save()
  c.translate(east, south)
  if (myasnikyan) {
    const lot = (fill, pts) => {
      c.fillStyle = fill
      c.beginPath()
      for (const [x, z] of pts) c.lineTo(x, z)
      c.closePath()
      c.fill()
    }
    lot('#948f87', [
      [1280, -846],
      [1305, -884],
      [1378, -915],
      [1417, -866],
      [1372, -801],
      [1340, -799],
    ])
    lot('#a9a196', [
      [1281, -797],
      [1306, -817],
      [1328, -807],
      [1342, -780],
      [1306, -753],
      [1280, -763],
    ])
    lot('#787779', [
      [1281, -779],
      [1306, -803],
      [1331, -804],
      [1342, -784],
      [1319, -771],
      [1286, -761],
    ])
    lot('#676669', [
      [1290, -852],
      [1299, -865],
      [1361, -813],
      [1352, -802],
    ])
    lot('#837b70', [
      [1288, -869],
      [1314, -891],
      [1346, -896],
      [1359, -867],
      [1329, -848],
    ])
    lot('#918d86', [
      [1356, -925],
      [1396, -944],
      [1422, -913],
      [1406, -881],
      [1374, -886],
    ])
    lot('#7e805a', [
      [1350, -833],
      [1373, -856],
      [1399, -836],
      [1368, -808],
    ])
  }
  for (const [x, z, a, n] of rows) {
    if (x > 0 !== myasnikyan) continue
    c.save()
    c.translate(x, z)
    c.rotate(a)
    c.fillStyle = '#6d6967'
    c.fillRect(-2.3, -3.338, n * 3 + 1.6, 7.017)
    c.fillStyle = '#d2cbb6'
    for (let j = 0; j <= n; j++) c.fillRect(-1.5 + j * 3, -2.618, 0.108, 5.236)
    c.fillRect(-1.5, -2.701, n * 3, 0.11)
    c.restore()
  }
  c.restore()
}

const ochre = 0xc6a67c,
  plaster = 0xd4bc96,
  red = 0xa42727,
  stone = 0x928675
function door(f, x, lo, hi, w) {
  f.panel(x, lo - 0.063, hi, 0.137, w + 0.2, 0x44372a, 21)
  for (const s of sides) {
    f.panel(x + s * w * 0.244, lo + 0.244, hi - 0.177, 0.18, 0.462 * w, 0x919ea8, 8)
    band(f, x + s * 0.095, lo + 1.175, 0.207, 0.039, 0.641, 0xe3caa4)
  }
  ledge(f, x, lo, 0.47, w + 0.336, 0.133, 0.381, stone, 27.3)
}
function shade(f, x, y, w) {
  f.quad(
    [
      [x - w / 2, y, 0.088],
      [x + w / 2, y, 0.088],
      [x + w / 2, y - 0.268, 1.034],
      [x - w / 2, y - 0.268, 1.034],
    ],
    21,
    red,
  )
  ledge(f, x, y - 0.373, 1.097, w, 0.239, 0.121, 0xc92123)
  for (const s of sides) ledge(f, x + (w * 0.5 - 0.108) * s, y - 0.469, 0.889, 0.096, 0.068, 0.811, iron)
}
function residence(b, k, f, w, h, grade) {
  const n = k % 2 ? 4 : 6
  const base = h - 8.964
  f.panel(0, -4.6, h, 0.07, w, plaster, 24)
  f.panel(0, -4.6, base + 0.621, 0.119, w, stone, 27.3)
  row(n, w - 0.99, (x, i) => {
    if (k === 0 && i === 2) door(f, x, grade(x), base + 3.38, 1.921)
    else {
      const width = i === 1 || i === n - 2 ? 2.266 : 1.517
      casement(f, x, base + 1.148, width, 2.266, 0.186, i, 0x7a532d, 0x889683)
      for (const t of [-0.265, 0.265]) band(f, x + t * width, base + 2.236, 0.249, 0.046, 2.266, 0x70492e)
    }
    casement(f, x, base + 5.276, 1.295, 2.194, 0.154, i + 3, 0x69422c, 0x716465)
  })
  for (const y of [base + 4.181, h - 0.397, h - 0.166]) ledge(f, 0, y, 0.44, w, 0.161, 0.412, 0x996841)
  ledge(f, 0, h, 0.73, w + 0.557, 0.15, 0.696, 0x764737)
  for (const s of sides) band(f, (w * 0.5 - 0.2) * s, h * 0.47, 0.221, 0.104, h * 1.07, 0x805545)
}

function redShades(b, k, f, w, h, grade, busy) {
  const front = k === 1
  const n = front ? 5 : Math.max(1, Math.round(w / 5))
  const mid = h - 4.069
  f.panel(0, -4.79, h, 0.059, w, 0xcda97a, 24)
  row(n, w - 0.41, (x, i) => {
    const y = grade(x)
    if (!busy(x, 1.96)) {
      if (front && i === 2) door(f, x, y, mid - 0.742, 2.296)
      else {
        const lo = Math.max(y + 0.51, mid - 2.964)
        for (const s of sides)
          casement(f, x + s * 1.038, lo, 1.545, Math.max(1.09, mid - 0.94 - lo), 0.189, i, 0x9f8167)
      }
    }
    if (front && i === 0) {
      ac(f, x, mid + 1.122)
      f.panel(x, mid + 2.317, h - 0.647, 0.111, 2.447, 0xd3b483, 24)
    } else {
      casement(f, x, mid + 0.741, front ? 3.569 : 2.609, 2.394, 0.182, 2 + i, 0x8e6548, 0x646670)
      band(f, x - 0.586, mid + 1.902, 0.243, 0.078, 2.367, 0x86583c)
    }
    if (front) shade(f, x, h - 0.771, 4.224)
    ledge(f, x + w / (2 * n) - 0.148, h - 3.59, 0.241, 0.15, 7.141, 0.169, ochre)
  })
  ledge(f, 0, h - 0.177, 0.384, w, 0.229, 0.285, stone, 27)
  if (front)
    for (const s of sides) {
      f.panel(s * (w / 2 - 1.679), mid - 0.313, mid + 0.211, 0.131, 2.691, red, 21)
      row(7, 2.412, (u) => band(f, s * (w / 2 - 1.679) + u, mid - 0.049, 0.156, 0.18, 0.26, linen))
    }
}

function service(b, k, f, w, h, grade) {
  const id = b.id
  const yellow = id === 173303543 && k === 0
  const garage =
    id === 173303543 ? k === 4 : id === 173303545 ? k === 6 || k === 0 : id === 796448497 ? k === 3 : k === 1
  const paint = yellow ? 0xcabc9e : id === 796448497 ? 0x8c857e : id === 173303545 ? 0x98abad : 0xb4aaa0
  const n = Math.max(1, Math.round(w / (garage ? 4.72 : 4.041)))
  const metal = id === 173303545
  f.panel(0, -15, h, 0.063, w, paint, metal ? 25 : 24)
  ledge(f, 0, h - 0.118, 0.344, w, 0.227, 0.32, metal ? 0x597579 : stone)
  row(n, w - 0.32, (x, i) => {
    const lo = grade(x)
    const ht = h - lo
    const r = (w - 0.32) / n
    if (yellow && ht > 7.43) {
      // The ground falls away beneath the front row. Treat the base as
      // a retaining plinth with a recessed door and high transoms.
      const mid = lo + ht * 0.485
      f.panel(x, lo - 0.33, lo + 0.919, 0.117, r, 0x8c8070, 27.23)
      if (i === 3 || i === 8) door(f, x, lo, lo + 3.226, 2.248)
      else casement(f, x, lo + 1.563, 2.167, Math.min(2.576, ht * 0.269), 0.169, i, 0x876f4e)
      const base = h - Math.min(4.109, ht * 0.409)
      casement(f, x, base, r * 0.57, Math.min(2.665, ht * 0.282), 0.128, i + 2, 0x85684c)
      band(f, x, mid, 0.146, r, 0.141, 0xab915e)
      ledge(f, x, h - 0.469, 0.485, r, 0.246, 0.371, ochre, 27.3)
      if (i % 4 === 1) ac(f, x + 1.359, base - 0.542)
      return
    }
    const shutter = garage && r >= 3.04
    ledge(f, x + r * 0.457, h - ht * 0.5, 0.178, 0.176, ht + 0.13, 0.108, stone, 27.28)
    if (shutter) {
      const top = lo + Math.min(4.138, ht - 0.423)
      f.panel(x, lo - 0.036, top, 0.143, r * 0.803, iron, 21)
      f.panel(x, lo + 0.019, top - 0.135, 0.182, r * 0.773, metal ? 0x6d787d : 0x807b74, 25)
      for (let y = lo + 0.3; y < top - 0.16; y += 0.28) band(f, x, y, 0.229, r * 0.778, 0.026, 0x5c5652)
      ledge(f, x, top, 0.333, r * 0.844, 0.147, 0.241, stone)
    } else if (ht > 2.51) {
      if (i === 1) door(f, x, lo, lo + 2.335, 1.586)
      else casement(f, x, lo + 0.789, r * 0.57, Math.min(1.782, ht - 1.38), 0.16, i, 0x7c6d5e)
    }
    // A strip of glazing breaks up the uphill wall as the forecourt drops.
    for (let upper = h - 2.289; upper > lo + (shutter ? 4.59 : 3.267); upper -= 3.538) {
      casement(f, x, upper, r * 0.598, 1.606, 0.168, i + 2, metal ? iron : linen)
      ledge(f, x, upper - 0.922, 0.247, r, 0.122, 0.186, stone)
    }
  })
}
function station(b, k, f, w, h, grade) {
  f.panel(0, -4.933, h, 0.068, w, 0xd8d1c8, 24)
  row(k === 2 ? 5 : 6, w - 2.131, (x, i) => {
    const lo = grade(x)
    if (k === 0 && i === 1) door(f, x, lo, lo + 2.489, 2.316)
    else if (lo < h - 9.54) casement(f, x, h - 9.337, 1.463, 1.572, 0.132, i, linen)
    for (let j = 0; j < 2; j++)
      casement(f, x, h - 2.76 - j * 3.334, i % 3 ? 1.51 : 1.09, 1.699, 0.13, i + j, linen)
  })
  ledge(f, 0, h - 0.267, 0.322, w, 0.259, 0.249, 0x908982)
}

const designs = new Map([
  [173303540, residence],
  [173303542, redShades],
  [511773480, station],
  ...[173303543, 173303545, 173303538, 796448497, 796448498].map((id) => [id, service]),
])
export function avenueYardWall(b, k) {
  if (b.id === 511773480 && k === 1) return null // keep its five red doors
  return designs.get(b.id)
}
