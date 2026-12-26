// Surveyed edges between Abovyan and Saryan. Use the same stone atlas
// for every wall. Each entrance and shop still owns its ground-floor bay.
import { band, casement, ledge, row, sides, linen, iron } from './amiryanStone.js'
import { ac, cornice, lattice } from './amiryanWest.js'
import { ground, ribbon, loggia, apron, tenement, drains } from './saryanFronts.js'
const concrete = 0x96928b,
  brown = 0x634231,
  honey = 0xd1a578
// The slab at No. 3 has long horizontal strips. Most of its balconies
// have been closed, but the frames and parapets do not line up by floor.
function slab(f, w, h, grade, busy) {
  f.panel(0, -0.42, h, 0.036, w, 0x948577, 1)
  ground(f, w, 3.848, grade, busy, 'work')
  // The glazed office strip spans the entire first floor above the shops.
  const unit = (h - 4.096) / 8
  ledge(f, 0, 3.902, 1.259, w + 0.08, 0.296, 1.245, 0x66635e)
  row(17, w, (x, i) => {
    const span = w / 17
    ledge(f, x, 5.467, 1.148, span - 0.014, 2.98, 1.067, i % 4 ? 0x807873 : 0xa2958b)
    const glass = i === 1 || i === 9 || i === 14 ? 0x798483 : 0x9aaca8
    f.panel(x, 4.337, 6.756, 1.164, span - 0.165, glass, 21, 0.68)
    for (const side of sides) band(f, x + side * span * 0.47, 5.558, 1.193, 0.067, 2.484, 0x555250)
    if (i % 5 === 0) band(f, x, 5.414, 1.184, 0.061, 2.265, 0x5b5651)
  })
  for (const s of sides) {
    const x = s * (w / 2 - 3.871)
    ledge(f, x, 3.461, 2.611, 7.1, 0.19, 2.578, 0x514a44)
    for (let j = -3; j <= 3; j++) ledge(f, x + j * 1.123, 3.619, 2.624, 0.068, 0.119, 2.591, 0xb1ada5)
  }
  const span = w / 13
  for (let j = 1; j < 8; j++) {
    const y = 3.819 + j * unit
    ledge(f, 0, y, 0.953, w + 0.083, 0.17, 0.928, j % 2 ? 0x877765 : 0x716254)
    row(13, w, (x, i) => {
      const n = i * 13 + j * 7 + 1,
        wide = i === 0 || i === 12 || i % 4 === 2
      const z = wide ? 1.106 : 0.736
      const paint = n % 4 === 0 ? linen : n % 3 ? brown : 0x73777b
      const tone = [0x8f8881, 0x725f56, 0x767272, 0xa69c92, 0x897e77, 0x8e644b][(n + j * i) % 6]
      ledge(f, x, y + unit * 0.48, z, span - 0.015, unit - 0.038, z - 0.058, tone, 1)
      const lo = y + (wide ? 0.857 : 1.081),
        hi = y + unit - 0.384
      ribbon(
        f,
        x,
        lo,
        hi,
        z + 0.019,
        span * (wide ? 0.924 : 0.736),
        wide ? 6 : 4,
        i % 3 === 0 ? linen : paint,
        j % 3 === 0 ? 0x969a98 : 0x8e9396,
        6 + (n % 6),
      )
      if (n % 11 === 2) ac(f, x - 0.926, y + 0.504, z + 0.468)
      if (j % 3 === 0) band(f, x, y + 0.213, z + 0.093, span, 0.083, 0x615347)
    })
  }
  ledge(f, 0, h - 0.11, 1.38, w + 0.36, 0.208, 1.37, iron)
}
function fifteen(f, w, h, grade, busy) {
  f.panel(0, -0.319, h, 0.05, w, honey, 1)
  ground(f, w, 3.81, grade, busy, 0x334349)
  const step = (h - 4.159) / 8
  const spine = w * 0.332
  ledge(f, 0, h * 0.5, 0.744, spine, h, 0.732, 0xcca57a, 1)
  for (const s of sides) {
    const u = s * w * 0.324
    for (let j = 0; j < 8; j++) {
      const y = 3.974 + step * j
      casement(f, s * 1.819, y + 0.843, 1.624, 1.612, 0.811, j + s + 1, linen)
      const closed = j === 6,
        over = j >= 6
      const z = over ? 1.421 : 0.082
      if (over) ledge(f, s * w * 0.334, y + 0.5 * step, z, w * 0.33, step, 0.827, honey, 1)
      casement(f, s * w * 0.432, y + 0.712, 1.387, 1.721, z + 0.041, 3 + j, linen)
      casement(f, u, y + 0.133, 1.894, 2.343, z + 0.061, 3 + j, brown)
      if (closed) loggia(f, s * w * 0.334, y, w * 0.33, step, 3, honey, 1.548)
      else if (j < 6 && ((s < 0 && j < 5) || (s > 0 && j !== 4))) {
        const bWidth = 3.837
        ledge(f, u, y + 0.071, 1.549, bWidth, 0.18, 1.549, 0x90705c)
        ledge(f, u, y + 0.613, 1.514, bWidth, 0.899, 0.177, 0xb68569, 1)
        band(f, u, y + 1.112, 1.583, bWidth, 0.092, iron)
        for (const t of sides)
          ledge(f, u + (t * (bWidth - 0.105)) / 2, y + 0.581, 1.444, 0.108, 0.979, 1.414, 0xae7860, 1)
      }
      if (j === 2 || j === 5) ac(f, s * w * 0.389, y + 0.994)
    }
    ledge(f, s * w * 0.334, 3.974 + 6 * step, 1.963, w * 0.335, 0.205, 1.891, 0xb38a6c)
  }
  ledge(f, 0, h - 0.11, 1.925, w + 0.6, 0.204, 1.925, 0x8d6f59)
}

function bank(k, f, w, h, grade, busy) {
  const stone = 0xb7a086
  f.panel(0, -0.297, h, 0.038, w, stone, 1)
  ledge(f, 0, h - 0.094, 0.187, w + 0.091, 0.197, 0.184, 0x695948)
  if (k === 3) {
    const x = -w * 0.204
    if (!busy(x, 2.693)) {
      ribbon(f, x, 0.544, 3.83, 0.118, 5.184, 5, iron, 0x494f53, 9)
      for (let i = 0; i < 2; i++) {
        const u = x + 0.625 + i * 1.212
        f.panel(u, 0.596, 2.798, 0.226, 1.136, 0x272632, 21)
        f.panel(u, 1.047, 2.284, 0.26, 1.012, 0xffae21, 21)
        f.panel(u, 1.115, 2.201, 0.293, 0.879, 0x3c3e45, 21)
        band(f, u, 1.94, 0.323, 0.617, 0.417, 0x526774)
      }
      for (let i = 0; i < 3; i++)
        ledge(f, x, 0.091 + i * 0.177, 1.413 - 0.331 * i, 5.831, 0.179, 1.407 - 0.331 * i, 0x837167)
    }
    for (let i = 0; i < 11; i++) ledge(f, -w * 0.443, 0.203 + i * 0.37, 0.367, 0.524, 0.352, 0.355, 0xc2ab8f)
    ledge(f, x, 4.934, 0.208, 5.383, 0.96, 0.18, 0xcfb897)
    band(f, x - 2.174, 4.97, 0.241, 0.437, 0.47, 0xeaae22)
    ledge(f, w * 0.266, h * 0.745, 0.739, w * 0.41, h * 0.477, 0.731, 0xc0a887, 1)
    // No photo shows these two walls. A bank of this age has narrow windows in dark
    // frames, so the stone does not stand there without any.
    for (const u of [-0.14, 0, 0.14]) {
      ledge(f, w * (0.266 + u), h * 0.62, 1.5, 0.98, 0.14, 0.05, 0xcab293)
      f.panel(w * (0.266 + u), h * 0.64, h * 0.86, 1.476, 0.86, 0x4b4c4d, 50)
    }
    for (const u of [-1.4, 1.4]) f.panel(x + u, h * 0.62, h * 0.82, 0.06, 1.1, 0x4b4c4d, 50)
    if (!busy(w * 0.266, 1.6)) f.panel(w * 0.266, grade(w * 0.266) + 1.05, 3.45, 0.06, 2.6, 0x4b4c4d, 50)
  } else if (k === 1 || k === 4) {
    const x = w * (k === 1 ? 0.212 : -0.188)
    ribbon(f, x, 3.344, h - 0.865, 0.111, 2.837, 2, 0x383937, 0x687c86, 29)
    for (let j = 0; j < 22; j++)
      ledge(f, x + 2.404, h - 0.259 - j * 0.373, 1.125 - j * 0.021, 3.211, 0.358, 1.116 - j * 0.021, 0xcab293)
    for (let j = 0; j < 4; j++) band(f, x - 1, j * 1.463 + 4.213, 0.189, 0.85, 0.078, iron)
    for (let u = -w / 2 + 1.35; u < w / 2 - 0.9; u += 2.24) {
      if (u > x - 2.1 && u < x + 4.75) continue
      f.panel(u, 1.62, 2.46, 0.06, 0.92, 0x4b4c4d, 56)
      for (const y of [h * 0.37, h * 0.67]) f.panel(u, y, y + h * 0.2, 0.06, 0.92, 0x4b4c4d, 50)
    }
  }
}

// The two-storey glass storefront turns towards the end of Northern Avenue.
function avenue(f, w, h, grade, busy, k) {
  const tuff = 0xd39965
  f.panel(0, -0.5, h, 0.042, w, tuff, 1)
  ground(f, w, 3.629, grade, busy, 0x2c2929)
  const n = k === 1 ? 3 : 6,
    bay = w / n
  const first = 8.163,
    pitch = (h - first - 0.441) / 7
  row(n, w, (x, i) => {
    const edge = k === 0 ? i === n - 1 : i === 0
    const depth = edge ? 0.448 : 0.121
    if (!busy(x, bay * 0.365)) {
      ribbon(f, x, grade(x) + 0.116, 3.377, depth + 0.104, bay - 0.287, 3, iron, 0x778287, 29)
      if (!edge) apron(f, x, 3.27, bay - 0.107, 0x332c2a, 1.414)
    }
    ribbon(
      f,
      x,
      3.964,
      7.297,
      depth,
      bay - (edge ? 0.163 : 1.281),
      edge ? 2 : 1,
      0x3e4040,
      i % 2 ? 0x67888c : 0x709492,
      29,
    )
    const rail = k === 0 ? i === 1 || i === 4 : i === 2
    for (let j = 0; j < 7; j++) {
      const y = first + j * pitch,
        seed = i + 7 * j
      casement(f, x, y + (rail ? 0.09 : 0.544), 2.109, rail ? 2.461 : 1.77, 0.128, seed, 0x695e57, 0x8e837f)
      if (rail) {
        const a = bay - 0.554
        for (const s of sides)
          ledge(f, x + s * (a / 2 - 0.096), y + pitch * 0.5, 1.164, 0.224, pitch, 1.142, tuff, 1)
        ledge(f, x, y, 1.211, a, 0.218, 1.199, tuff, 1)
        for (let r = -7; r <= 7; r++) band(f, x + (r * a) / 15, y + 0.492, 1.172, 0.036, 0.862, 0x5a4d42)
        band(f, x, y + 0.93, 1.18, a, 0.075, 0x413327)
      } else if (seed % 11 === 0) ac(f, x + 1.528, y + 1.382)
    }
  })
  ledge(f, 0, 3.721, 0.67, w, 0.273, 0.659, 0x443a32)
  ledge(f, 0, 7.622, 0.917, w, 0.436, 0.886, tuff, 1)
  ledge(f, 0, 7.933, 1.139, w, 0.216, 1.136, 0x47413c)
  ledge(f, 0, h - 0.136, 0.844, w + 0.32, 0.282, 0.826, 0x6a5241)
}
// Each string records the order of windows, open rails, paired
// balconies and enclosures along one wall, read from the street.
const rowHouses = new Map([
  [218703435, [1, 0x936f59, 'obv', 0x742b2b, [1, 7]]],
  [82550815, [2, 0x9b7e6d, 'obovwoobooowb', 0x552c2c, [14, 23]]],
  [224541705, [2, 0x988173, 'oowvssoobo', 0x584539, [9, 13]]],
  [218222196, [2, 0xac7560, 'obowbwo', 0x8c4433, [9, 16]]],
  [168367680, [3, 0xa58c70, 'voowovb', 'stone', [12, 23]]],
  [218703438, [0, 0xa18b75, 'owbvo', 0x665148, [6, 8]]],
  [1013678617, [0, 0xd6a66e, 'bossow', 'work', [8]]],
  [217848042, [0, 0xb58c7b, 'vboowbwoooblloo', 0x5b4b34, [7, 15, 22, 25, 30]]],
  [82683558, [3, 0xad826d, 'obooobvboooob', 'stone', [13, 15, 31]]],
  [476047394, [5, 0x998575, 'obowbssoob', 0x46453b, [6, 22, 25]]],
  [82683487, [1, 0xa08b78, 'oobwboowboo', 'work', [7, 15, 34]]],
  [476047396, [0, 0xe4bd84, 'obow', 'work', [2, 6]]],
  [217630850, [0, 0xac957c, 'ovobllooovoow', 'work', [4, 17, 29]]],
  [173303002, [6, 0xb19f86, 'wwowowooowo', 'work', [2, 4, 9]]],
])
function shopRow(q, b, f, w, h, grade, busy) {
  const [k, tone, bays, scheme, acRow] = q
  const id = b.id
  const count = b.profile.floors
  const house = {
    tone,
    bays,
    scheme,
    ac: acRow,
    upper: [224541705, 217630850, 476047396].includes(id),
    stair: id === 217848042 ? 3 : id === 218222196 ? 4 : null,
  }
  if (id === 218703435 && b.pts[0].x < -6280) {
    house.tone = 0x92816d
    house.bays = 'wbo'
    house.scheme = 'work'
  }
  tenement(house, id, f, w, h, count, grade, busy)
  if (id === 168367680 || id === 218703438) {
    const center = id === 168367680 ? -0.207 * w : 0.319 * w
    band(f, center, grade(center) + 0.458, 0.209, w * 0.287, 0.991, 0x356398)
    if (id === 218703438) {
      if (!busy(center, 2.06))
        ribbon(f, center, grade(center) + 0.103, 3.415, 0.301, 3.842, 3, 0x2a4a61, 0x427196, 29)
      for (let i = 0; i < 4; i++) ac(f, center - 2.319, 1.327 + i * 0.747, 0.603)
    }
  }
  if (id === 82683487) {
    for (const u of [-4.216, -0.332, 3.552]) {
      if (!busy(u, 1.651)) {
        ledge(f, u, 1.273, 0.308, 3.75, 2.462, 0.286, 0x6b4a35, 1)
        ledge(f, u, 2.428, 0.384, 3.75, 0.841, 0.297, 0xdf9a41)
      }
    }
  }
  if (id === 217848042) {
    f.panel(-0.27 * w, 3.751, h - 0.411, 0.098, 2.588, 0x775e54, 1)
    ribbon(f, -0.27 * w, 4.183, h - 0.992, 0.165, 1.788, 2, 0x604d3e, 0x798184)
    apron(f, -0.27 * w, 3.429, 3.02, 0x325745)
  }
  if (id === 218222196) {
    f.panel(2.931, 3.608, h - 0.629, 0.131, 2.241, 0x8e6950, 1)
    ribbon(f, 2.931, 3.923, h - 1.022, 0.147, 1.876, 2, 0x777b79, 0x789299)
    for (let j = 1; j < 4; j++) band(f, 2.931, 3.687 + 3.23 * j, 0.241, 1.872, 0.132, 0x473933)
  }
  if (id === 224541705 || id === 217630850 || id === 476047396) {
    const n = id === 476047396 ? 2 : 3
    const shade = id === 476047396 ? 0xa83d2d : 0x987e6c
    for (let j = 0; j < n; j++) {
      const x = ((j - (n - 1) * 0.5) * w) / n
      const dx = w / n - 0.393
      f.panel(x, h - 3.495, h - 0.286, 0.091, dx, shade, id === 476047396 ? 21 : 1)
      ribbon(
        f,
        x,
        h - 2.72,
        h - 0.852,
        0.187,
        dx * 0.592,
        Math.max(3, Math.ceil(dx * 0.616)),
        linen,
        0x777981,
      )
      ledge(f, x, h - 0.254, 0.645, dx + 0.239, 0.169, 0.627, 0x58453a)
    }
  }
}

function stripBlock(b, f, w, h, grade, busy) {
  const zoro = b.id !== 470727771,
    end = b.id === 173302991,
    n = end ? 4 : zoro ? (w < 20 ? 3 : 10) : w < 20 ? 3 : 14
  const count = b.profile.floors,
    start = 3.894,
    step = (h - start - 0.281) / (count - 1),
    bay = (w - 0.157) / n
  const shade = end ? 0xc5b59a : zoro ? 0x95725d : 0x857769
  f.panel(0, -0.583, h, 0.043, w, shade, 1)
  ground(f, w, start, grade, busy, end ? 'stone' : zoro ? 'work' : 0x533832)
  if (!zoro && w < 20) {
    // The opening in the vertical flutes marks the shared front door.
    const x = 0
    if (!busy(x, 1.479)) {
      ledge(f, x, 1.877, 0.328, 3.198, 3.801, 0.306, 0x958777, 1)
      f.panel(x, grade(x) + 0.034, 3.168, 0.371, 2.195, 0x6c4229, 21)
      for (const s of sides) f.panel(x + 0.586 * s, 0.418, 2.937, 0.39, 0.885, 0x794e37, 21)
      band(f, x + 0.22, 1.35, 0.448, 0.063, 0.553, 0xc8a051)
    }

  }
  for (let j = 0; j < count - 1; j++) {
    const y = start + j * step
    ledge(f, 0, y, 1.041, w, 0.144, 1.037, shade)
    row(n, w - 0.157, (x, i) => {
      const seed = i * 11 + j * 7 + 1,
        spine = !zoro && w > 20 && i === 7
      if (spine) {
        ribbon(f, x, y + 0.06, y + step - 0.063, 0.077, bay - 0.373, 6, 0x776a54, 0x72766e, 29)
        for (const s of sides)
          ledge(f, x + (bay - 0.208) * s * 0.5, y + step / 2, 1.047, 0.216, step, 1.03, shade, 1)
        return
      }
      if (!end && (seed % 6 !== 2 || (!zoro && j < 4))) {
        loggia(f, x, y, bay - 0.108, step, seed, seed % 5 === 4 ? 0x7a5b48 : shade, 0.948)
        if (seed % 14 === 1) ac(f, x + bay * 0.25, y + 0.548, 1.406)
      } else {
        casement(f, x, y + 0.248, 1.938, step - 0.784, 0.087, seed, linen)
        ledge(f, x, y + 0.517, 1.149, bay - 0.087, 0.827, 0.125, end ? 0xc8b798 : shade, 1)
        band(f, x, y + 1.032, 1.154, bay - 0.076, 0.066, iron)
        for (const s of sides) ledge(f, x + bay * 0.486 * s, y + step * 0.5, 1.121, 0.109, step, 1.092, shade)
      }
    })
  }
  ledge(f, 0, h - 0.128, 1.337, w + 0.16, 0.258, 1.327, 0x725446)
}

function grill(b, k, f, w, h, grade, busy) {
  f.panel(0, -0.31, h, 0.036, w, 0xa18c6c, 1)
  ledge(f, 0, h - 0.144, 0.638, w + 0.106, 0.169, 0.614, 0x53463d)
  const count = k === 3 ? 3 : 5
  row(count, w, (x, i) => {
    if (!busy(x, (w / count) * 0.452))
      ribbon(f, x, grade(x) + 0.222, 2.981, 0.118, w / count - 0.187, 2, iron, 0x968a7c, 12 + (i % 5))
  })
  ledge(f, 0, 3.49, 0.176, w - 0.052, 0.916, 0.172, 0xb9a181, 1)
}
function courtTower(b, k, f, w, h, grade, busy) {
  const tone = 0xd3c7b4
  const count = b.profile.floors
  f.panel(0, -0.451, h, 0.042, w, tone, 1)
  ground(f, w, 3.945, grade, busy, 0x493d33)
  const n = Math.max(2, Math.round(w / 3.782)),
    step = (h - 4.119) / (count - 1)
  row(n, w - 0.321, (x, i) => {
    const balcony = i === 0 || (n > 4 && i === n - 1)
    for (let j = 0; j < count - 1; j++) {
      const y = 3.966 + j * step
      casement(f, x, y + (balcony ? 0.189 : 0.811), 1.741, balcony ? 2.397 : 1.529, 0.093, i + 3 * j, linen)
      if (balcony) {
        const width = w / n - 0.323
        ledge(f, x, y + 0.132, 1.361, width, 0.235, 1.356, 0xbbb2a1, 1)
        if (j === 1 || j === 5)
          ribbon(f, x, y + 0.351, y + step - 0.118, 1.217, width - 0.173, 4, 0x867060, 0x9b9490)
        else {
          band(f, x, y + 1.081, 1.329, width, 0.076, iron)
          row(9, width, (u) => band(f, u, y + 0.657, 1.323, 0.046, 0.845, iron), x)
        }
      }
      if ((i + 5 * j) % 7 === 5) ac(f, x + 1.028, y + 0.58)
    }
  })
  ledge(f, 0, h - 0.147, 1.465, w + 0.301, 0.192, 1.411, concrete)
}

// Blue curtain wall set behind the projecting stone bays of No. 25.
// Keep the older cornice free and repeat only the glazing above it.
function glassTower(k, f, w, h, grade, busy) {
  const sill = 14.268,
    dy = (h - sill) / 15
  if (k !== 11) {
    f.panel(0, -0.56, h, 0.039, w, 0xceb99c, 1)
    ground(f, w, 3.74, grade, busy, 'work')
    const n = 6
    for (let j = 1; j < 19; j++) {
      const y = 3.881 + ((j - 1) * (h - 4.358)) / 18
      row(n, w, (x, i) => {
        if ((k === 10 ? i === 5 : i === 0) && j > 3)
          ribbon(f, x, y, y + 3.125, 0.111, w / n - 0.36, 2, 0x566473, 0x8097ae, 29)
        else casement(f, x, y + 0.729, 1.608, 1.756, 0.121, i + j, linen)
      })
    }
    return
  }
  const main = w * 0.626,
    axis = (main - w) / 2,
    wing = w - main
  f.panel(0, -0.317, sill, 0.066, w, 0x937d64, 1)
  f.panel(axis, sill, h, 0.082, main, 0x668cb0, 29.1)
  const bay = main / 19
  for (let i = 0; i <= 19; i++)
    band(f, axis - main / 2 + i * bay, (h + sill) / 2, 0.134, 0.054, h - sill, 0x475e74)
  for (let j = 0; j < 15; j++) {
    const y = sill + j * dy
    for (let d of [0, 0.69]) band(f, axis, y + dy * d, 0.148, main, 0.072, 0x43546c)
    if (j > 1 && j !== 7)
      for (const i of [2, 15]) {
        if (i === 15 && j % 4 === 0) continue
        f.panel(axis + bay * (i - 9.5), y + 1.132, y + dy * 0.694, 0.154, bay * 1.947, 0x354250, 29)
      }
    const x = main - w / 2 + wing * 0.47
    ledge(f, x, y + dy * 0.5, 1.448, wing * 0.956, dy, 1.391, 0xd2c1a5, 1)
    ribbon(f, x - 0.471, y + 0.196, y + dy - 0.095, 1.542, wing * 0.704, 7, 0x424e59, 0x809ba7, 29.17)
    if (j > 0) ledge(f, x - 3.753, y + 0.021, 1.919, 3.392, 0.129, 1.904, 0x44697d)
  }
  ledge(f, main - w / 2 + 0.424, (h + sill) / 2, 1.839, 0.81, h - sill, 1.819, 0xe5d5b6, 1)
  ledge(f, 0, h - 0.027, 1.892, w + 0.18, 0.123, 1.858, 0x475666)
}
const studies = new Map([
  [533016567, [10, 11, 12]],
  [470727771, [0]],
  [82681522, [3]],
  [173302991, [0]],
  [173302998, [3, 4]],
  [173303001, [12, 14, 16, 19, 20]],
  [173303008, [4, 5, 6, 7]],
  [168367685, [0, 1]],
  [32853594, [2]],
  [173656557, [2]],
  [133144304, [1, 2, 3, 4, 5]],
])
export function pushkinFace(b, k) {
  const q = studies.get(b.id)
  if (q?.includes(k) || rowHouses.get(b.id)?.[0] === k) return pushkinFront
}
function pushkinFront(b, k, f, w, h, grade, busy) {
  if (b.id === 533016567) return glassTower(k, f, w, h, grade, busy)
  if (rowHouses.has(b.id)) return shopRow(rowHouses.get(b.id), b, f, w, h, grade, busy)
  if (b.id === 173302998) return grill(b, k, f, w, h, grade, busy)
  if (b.id === 173303001 || b.id === 173303008) return courtTower(b, k, f, w, h, grade, busy)
  if (b.id === 470727771 || b.id === 82681522 || b.id === 173302991)
    return stripBlock(b, f, w, h, grade, busy)
  if (b.id === 168367685) return avenue(f, w, h, grade, busy, k)
  if (b.id === 32853594) return slab(f, w, h, grade, busy)
  if (b.id === 173656557) return fifteen(f, w, h, grade, busy)
  if (b.id === 133144304) return bank(k, f, w, h, grade, busy)
}
