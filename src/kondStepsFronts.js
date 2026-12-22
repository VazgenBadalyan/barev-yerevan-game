// Saryan, from the school and post office to the Kond steps and Leo Street.
// Use the actual segments for the short corner returns and folded bays.
import { band, ledge, casement, iron, linen, row, sides, opening } from './amiryanStone.js'
import { towerEnd } from './saryanSouth.js'
import { ac, lattice, dish } from './amiryanWest.js'
import { ribbon, loggia, ground, apron, drains, tenement } from './saryanFronts.js'
const ash = 0x6c6053,
  walnut = 0x583527
// Saryan 26 is a run of narrow buildings rather than one common face.
// Preserve all the folded edges on the silver bay and yellow building.
function stepped(f, w, h, k) {
  f.panel(0, -0.37, h, 0.048, w, 0xf0cf8c, 21)
  const width = k === 3 ? w - 1.68 : w - 0.28
  const count = k === 3 ? 4 : 2
  const x = k === 3 ? -0.27 : 0
  if (k === 3) {
    for (let j = 0; j < 3; j++)
      ledge(f, 0, h + j * 0.471, 0.415, w + 1.34 - j * 1.464, 0.498, 0.609, 0xf0cf8c)
    opening(f, 0, h - 0.827, h - 0.63, 1.079, 0.787, 0.294, 0.109, 0xd8a569, 0.113, 0x564436)
    for (const s of sides) band(f, s * 0.386, h - 0.357, 0.232, 0.078, 0.634, linen)
    for (let j = 0; j < 5; j++) band(f, 0, 1.7 + j * 0.414, 0.124, w - 0.512, 0.033, ash)
  }
  for (const j of [0, 1, 2]) {
    const y = 4.24 + j * ((h - 4.067) / 3)
    ribbon(f, x, y, y + (h - 4.067) * 0.193, 0.079, width, count, linen, 0x665d53, 7 + j)
    ledge(f, x, y - 0.123, 0.293, width + 0.19, 0.139, 0.286, 0xe4cb9b)
  }
  f.panel(0, -0.156, 3.577, 0.084, w, 0xafa79e, 27)
  ledge(f, 0, 3.66, 0.528, w, 0.182, 0.531, 0xb59567)
  if (k === 3) {
    ribbon(f, 0, 0.089, 3.312, 0.09, 2.171, 2, 0x312a2c, 0x81767b)
    for (const s of sides) {
      band(f, 1.927 * s, 1.772, 0.152, 1.409, 2.638, 0xa59c93)
      for (let i = 0; i < 21; i++) band(f, 1.927 * s, 0.468 + 0.127 * i, 0.182, 1.409, 0.022, 0x7c736e)
    }
  }
}
function silverBay(k, f, w, h) {
  const mid = k === 7,
    base = 4.171,
    pitch = (h - base - 0.51) / 5
  const silver = 0xc4c8c3
  f.panel(0, -0.28, h, 0.062, w, 0xc0c3c5, 21)
  f.panel(0, -0.28, base, 0.176, w, 0x908b7a, 27)
  for (let j = 0; j < 5; j++) {
    const y = base + j * pitch
    ribbon(
      f,
      0,
      y + 0.422,
      y + pitch - 0.427,
      0.123,
      w - 0.091,
      mid ? 4 : Math.max(1, Math.floor(w / 0.69)),
      0xf1eee4,
      0x6e747b,
      7 + ((k + j) % 4),
    )
    ledge(f, 0, y + 0.139, 0.354, w + 0.029, 0.409, 0.335, silver)
    ledge(f, 0, y + pitch - 0.237, 0.269, w + 0.052, 0.158, 0.256, 0x677077)
    ledge(f, 0, y + pitch - 0.365, 0.196, w + 0.061, 0.082, 0.193, 0x9c9985)
    if (j === 0 && [5, 10].includes(k)) ac(f, 0, y + 0.266, 0.751)
  }
  ledge(f, 0, h - 0.174, 0.349, w + 0.032, 0.297, 0.328, 0x67625c)
  if (mid || k === 5 || k === 10) {
    const l = 0.481 * w
    f.quad(
      [
        [-l, h - 0.231, 0.213],
        [l, h - 0.231, 0.213],
        [0, h + 0.934, 0.213],
        [0, h + 0.934, 0.213],
      ],
      21,
      silver,
    )
    for (const s of sides) {
      f.quad(
        [
          [0, h + 0.856, 0.239],
          [0, h + 1.057, 0.239],
          [s * (l + 0.087), h - 0.033, 0.239],
          [s * (l + 0.087), h - 0.262, 0.239],
        ],
        21,
        ash,
      )
    }
  }
  if (mid) {
    ribbon(f, 0, 0.26, 3.286, 0.269, 2.109, 3, iron, 0x757278)
    for (let j = 0; j < 9; j++) {
      const r = (Math.PI * j) / 18
      ledge(
        f,
        0,
        3.166 + 0.835 * Math.sin(r),
        0.28 + 1.17 * Math.cos(r),
        2.611 * Math.cos(r),
        0.176,
        1.216 * Math.cos(r),
        linen,
      )
    }
    for (const s of sides)
      for (let j = 0; j < 7; j++) band(f, 1.224 * s, 0.443 + j * 0.386, 0.291, 0.141, 0.097, 0xdfb371)
  } else if (w > 1.27) ribbon(f, 0, 0.807, 3.42, 0.224, w - 0.293, 2, walnut, 0x6a6761, 13)
}

function ochre(f, w, h) {
  f.panel(0, -0.657, h, 0.073, w, 0xeaad65, 1)
  const center = -0.22
  const end = 2.853
  for (const s of sides) {
    const x = center + s * end
    ledge(f, x, h * 0.491, 0.539, 1.024, h * 0.977, 0.537, 0xe0a45f, 1)
    if (s === 1) continue
    for (let i = 0; i < 3; i++) {
      const y = 6.113 + i * 3.151,
        u = x - 1.296
      ribbon(f, u, y, y + 1.914, 0.164, 1.137, 2, walnut, 0x70645c)
      if (i < 2) ac(f, u, y - 0.171, 0.596)
      ledge(f, u, y + 2.15, 0.664, 1.597, 0.147, 0.576, 0xba7c46)
    }
  }
  ribbon(f, center, 0.072, 5.761, 0.14, end * 1.618, 4, iron, 0x575558)
  ledge(f, center, 3.149, 0.479, 5.339, 0.781, 0.391, 0x34383c)
  for (let i = 0; i < 3; i++)
    ribbon(f, center, 6.278 + i * 3.182, 8.366 + i * 3.182, 0.136, 4.176, 4, walnut, 0x777779)
  ledge(f, 0, h - 0.361, 0.722, w + 0.241, 0.241, 0.697, 0x5f4532)
  ribbon(f, 0, h - 1.579, h - 0.592, 0.17, w - 1.091, 9, walnut)
  row(12, 4.521, (x) => band(f, x, h - 0.967, 0.443, 0.171, 1.067, 0xaf703d))
  for (let i = 0; i < 5; i++)
    ledge(f, 0, i * 0.149, 0.701 - i * 0.111, 3.667, 0.148, 0.706 - i * 0.111, 0x645e57)
}

function archHouse(f, w, h) {
  const tone = 0x625350
  f.panel(0, -0.78, h, 0.042, w, tone, 22)
  row(3, w, (x, i) => {
    for (let j = 0; j < 4; j++) {
      const y = j * 3.261 + 0.468
      opening(f, x, y, y + 1.682, 1.145, 0.949, 0.336, 0.173, 0x978273, 0.229, 0x4d4540)
      ribbon(f, x, y, y + 1.695, 0.179, 2.041, 3, 0xb7a997, 0x7d7266, 7 + ((i + j) % 4))
      if (i === 1 && j > 0) lattice(f, x, y + 0.021, 2.894, 0.873, 0x8e8573)
    }
  })
  ledge(f, 0, h - 0.169, 0.471, w + 0.138, 0.259, 0.455, 0x857565)
  drains(f, w, h)
}
function twentyEight(f, w, h, grade, busy) {
  const tint = 0xd2baa1
  f.panel(0, -0.624, h, 0.056, w, tint, 1)
  row(5, w, (x, i) => {
    const upper = h - 4.553
    if (!busy(x, 1)) ribbon(f, x, grade(x) + 0.11, 3.21, 0.131, 1.957, 2, iron, 0x9e9999, i === 4 ? 9 : 13)
    ribbon(f, x, 4.005, 6.121, 0.149, i === 4 ? 1.517 : 1.347, 2, 0x8e8177, 0x807b74, 9)
    if (i < 4) {
      for (const y of [h * 0.534, h * 0.777])
        ribbon(f, x, y, y + h * 0.144, 0.148, 1.977, 3, 0xe0d9c6, 0x726762, 10)
      if (i % 2 === 1) ac(f, x - 0.484, 3.827)
    } else {
      ribbon(f, x, 6.301, upper + 2.778, 0.114, 1.478, 2, linen, 0x919193, 29)
      for (const s of sides) ledge(f, x + 0.926 * s, 7.741, 0.324, 0.232, 10.293, 0.254, 0xc1ae95, 1)
    }
  })
  ledge(f, 0, 3.423, 0.429, w, 0.146, 0.371, 0x995c37)
  ledge(f, 0, h - 0.169, 0.552, w + 0.126, 0.305, 0.532, 0xbfa48a)
  for (let i = 0; i < 20; i++) band(f, w * ((i + 0.5) / 20 - 0.5), h + 0.376, 0.226, 0.038, 0.927, iron)
  band(f, 0, h + 0.819, 0.231, w, 0.069, iron)
}
function hotel(f, w, h, grade) {
  const bone = 0xe5c494,
    first = 7.142
  f.panel(0, -0.43, first, 0.054, w, 0xc8a26f, 1)
  const count = 11
  row(count, w, (x, i) => {
    const span = w / count - 0.367
    if (i === 5) {
      ribbon(f, x, 0.597, 2.627, 0.105, span, 4, 0xd0bfa2, 0x969792)
      return
    }
    for (const j of [0, 1]) {
      const y = grade(x) + 0.134 + j * 3.28
      ribbon(f, x, y, y + 2.91, 0.108, span, 5, 0xb39e82, 0x939b97, i % 3 === 0 ? 9 : 7)
    }
    if (!i || i === 10) ledge(f, x, 3.235, 1.343, span + 0.628, 0.197, 1.344, 0xc3a272)
  })
  ledge(f, 0, first - 0.113, 0.444, w, 0.216, 0.417, 0xa57f54)
  const step = (h - first - 0.247) / 5
  f.panel(0, first - 0.067, h, 0.092, w, bone, 1)
  for (let i = 0; i < 5; i++) {
    const y = first + i * step
    for (const a of [-0.379, -0.301, 0, 0.301, 0.379]) {
      const x = w * a
      ribbon(f, x, y + 0.794, y + step - 0.638, 0.14, 1.209, 2, 0x755541, 0x828584, 9 + (i % 2))
      if (i % 2 === 0 && a === -0.301) ac(f, x + 0.472, y + 0.551)
    }
    for (const s of sides)
      for (const k of [0, 1]) {
        const wid = k ? w * 0.091 : w * 0.171,
          x = w * (k ? 0.453 : 0.171) * s
        f.panel(x, y + 0.123, y + step - 0.081, 0.178, wid, 0x7f6748, 1)
        ribbon(f, x, y + 0.614, y + step - 0.317, 0.204, wid - 0.252, 3, walnut, 0x787474)
        ledge(f, x, y + 0.534, k ? 0.997 : 0.601, wid + 0.118, 1.059, k ? 0.945 : 0.531, 0xe5c28d, 1)
        if (!k && s > 0 && i === 2) dish(f, x + 1.915, y + 1.171, 0.905)
      }
  }
  for (const s of sides) ledge(f, s * w * 0.26, (h + first) / 2, 0.315, 0.116, h - first, 0.148, 0xae603e)
  ledge(f, 0, h - 0.124, 0.584, w, 0.247, 0.54, 0xc8a771)
}

// The retained three-storey wing opposite the long apartment blocks.
// The recessed school has a taller rhythm than the adjoining red annex.
function school(f, w, h, grade, id, k) {
  const annex = id === 475314041
  const tint = annex ? 0xc78565 : 0xd7977d
  const n = Math.max(2, Math.round(w / (annex ? 3.098 : 3.197)))
  const span = w / n,
    level = h / (annex ? 4 : 3)
  f.panel(0, -0.49, h, 0.042, w, tint, 1)
  f.panel(0, -0.356, 0.703, 0.075, w, 0x926457, 27)
  row(n, w, (x, i) => {
    const door = !annex && k === 14 && i === Math.floor(n / 2)
    for (let j = 0; j < (annex ? 4 : 3); j++) {
      const y = level * j
      if (!j && door) {
        ribbon(f, x, grade(x) + 0.04, 3.044, 0.132, span - 0.59, 4, 0x64422d, 0x443938)
        ledge(f, x, 3.284, 0.922, span + 0.505, 0.241, 0.905, 0x9f6d58)
      } else {
        const width = annex ? 1.789 : 1.564
        const pane = y + level * 0.272
        if (!annex) f.panel(x, pane - 0.175, y + level * 0.902, 0.077, width + 0.232, 0xd9a084, 1)
        ribbon(
          f,
          x,
          pane,
          y + level * 0.809,
          0.126,
          width,
          annex ? 3 : 2,
          annex ? linen : 0xb99979,
          0x73686b,
          (i % 6) + 6,
        )
        ledge(f, x, pane - 0.089, 0.291, width + 0.221, 0.137, 0.284, annex ? 0xe3bb9e : 0xc98a72)
      }
    }
    if (!annex && i % 2 === 1 && i < n - 1)
      ledge(f, x + span * 0.5, (h + 0.622) * 0.5, 0.289, 0.41, h - 0.692, 0.236, 0xcd8e78, 1)
  })
  ledge(f, 0, h - 0.185, 0.488, w + 0.153, 0.337, 0.477, 0xffb887)
  ledge(f, 0, h + 0.071, 0.617, w + 0.273, 0.152, 0.628, 0xa96043)
  drains(f, w, h)
}
function yellowCorner(f, w, h, grade, busy) {
  const tint = 0xe6b87b,
    step = (h - 4.026) / 8
  ground(f, w, 4, grade, busy, 0x3c4c41)
  f.panel(0, 3.916, h, 0.057, w, tint, 1)
  for (let j = 0; j < 8; j++) {
    const y = 4.026 + j * step
    const x = w * 0.084
    if (j === 1 || j === 2 || j === 4) {
      loggia(f, x, y, w * 0.55, step, j, 0xe0b578, 0.938)
    } else {
      ribbon(f, x, y + 0.438, y + step - 0.25, 0.119, w * 0.502, 6, 0x797670)
      ledge(f, x, y + 0.564, 1.051, w * 0.552, 1.112, 1.017, 0xdeaf6f, 1)
    }
    for (const s of sides) {
      const p = s * w * 0.403 + 0.312
      casement(f, p, y + 0.561, 1.437, 1.732, 0.149, 3 + j, 0xa9805c)
      if (j % 2) ac(f, p + 0.881, y + 0.852)
    }
  }
  ledge(f, 0, h - 0.175, 0.469, w + 0.092, 0.278, 0.422, 0xc09863)
}

function lowShop(f, w, h, grade, busy) {
  f.panel(0, -0.451, h, 0.062, w, 0x9b8760, 27)
  ground(f, w, 3.571, grade, busy, 0x62672f)
  ribbon(f, 0, 3.792, h - 0.722, 0.112, w - 0.638, 12, 0x7e6b42, 0x636363, 29)
  ledge(f, 0, h - 0.481, 0.659, w + 0.26, 0.483, 0.629, 0xb4a165)
  for (let i = -2; i <= 2; i++) {
    const x = w * 0.198 * i
    ledge(f, x, (h - 1.069) / 2, 0.621, 0.267, h - 1.069, 0.437, 0xd2b880, 1)
    apron(f, x, 3.584, w * 0.177, i === 2 ? 0x577241 : 0x857040, 1.575)
  }
}

const diagonal = new Set([49735105, 49735113, 49735110, 49735108, 49735102])
const highrise = new Set([543673142, 543673141, 543673140])
function panels(f, w, h, k, id) {
  // Broad sides have alternating banks of windows and later balcony
  // enclosures. The short ends have concrete seams instead of windows.
  const tall = highrise.has(id)
  const blind = tall
    ? (w < 10 && !(id === 543673140 && k === 4)) ||
      (id === 543673142 && k === 11) ||
      (id === 543673141 && k === 10) ||
      (id === 543673140 && k === 9)
    : w < 20
  const n = tall ? 17 : 11,
    base = tall ? 3.69 : 3.85,
    step = (h - base) / (n - 1)
  f.panel(0, -0.68, base, 0.037, w, 0x726358, 27)
  const fill = blind ? (tall ? 0xe9bb89 : 0xb39478) : tall ? 0xdf8784 : 0xbf8065
  f.panel(0, base - 0.041, h, 0.037, w, fill, tall && !blind ? 21 : 1, 0.952)
  if (blind) {
    const m = Math.ceil(w / 3.41)
    for (let i = 1; i < m; i++) band(f, w * (i / m - 0.5), (h + base) / 2, 0.049, 0.041, h - base, 0x907962)
    for (let j = 0; j < n - 1; j++) band(f, 0, base + j * step, 0.063, w, 0.043, 0x946f55)
    if (w > 7.5) {
      const x = w / 2 - 0.177
      ledge(f, x, h / 2, 0.176, 0.139, h, 0.167, ash)
      for (let j = 0; j < n; j += 3) band(f, x, j * step + 0.283, 0.194, 0.228, 0.075, iron)
    }
    return
  }
  const count = tall ? Math.max(3, Math.round(w / 3.26)) : 8
  const span = (w - 0.6) / count
  for (let j = 0; j < n - 1; j++) {
    const y = base + step * j
    const warm = [0xc8876d, 0xca876d, 0xba826d, 0xc78b74][(j + k) % 4]
    ledge(f, 0, y - 0.071, 0.232, w, 0.179, 0.187, tall ? 0xa66c62 : warm)
    const u = tall ? 0.83 : 1.21
    for (let i = 0; i < count; i++) {
      const x = span * (i + 0.5 - count / 2),
        seed = (id % 47) + 13 * i + j * 79
      const fill = i === 0 || i === count - 1 || (!tall && i % 3 !== 0)
      const paint = [0xe9dac4, 0xb1947e, 0x805338, 0x937962, 0xe0d9c8, 0xe5ded2][seed % 6]
      if (fill && seed % 17 === 3) {
        f.panel(x, y + 0.627, y + step - 0.257, 0.096, span - 0.107, 0x2d2826, 21)
        band(f, x, y + 1.117, 0.139, span - 0.068, 0.097, iron)
        continue
      }
      const lo = y + (tall ? 0.975 : 1.032)
      const hi = y + step - (fill ? 0.217 : 0.385)
      const z = fill ? 0.172 : 0.089,
        ww = span * (fill ? 0.933 : 0.687)
      f.panel(x, lo, hi, z, ww, 0xb5b7b3, 6 + (seed % 6), 0.711)
      const m = fill ? 4 : 3
      for (let t = 0; t <= m; t++)
        band(f, x + ww * (t / m - 0.5), (lo + hi) / 2, z + 0.047, 0.063, hi - lo, paint)
      for (const a of [lo, hi]) band(f, x, a, z + 0.049, ww, 0.058, paint)
      if (fill && seed % 3 === 2) band(f, x, hi - 0.387, z + 0.042, ww, 0.056, paint)
      if (seed % 15 === 3) ac(f, x + span * 0.23, y + 0.551, 0.564)
      if (seed % 63 === 7) dish(f, x - span * 0.186, y + u, 0.507)
    }
  }
  ledge(f, 0, h - 0.117, 0.412, w + 0.066, 0.28, 0.371, ash)
}

const edges = new Map([
  [475314040, [9]],
  [475314039, [0, 1, 3, 5, 7, 9, 10, 11, 12, 14, 16]],
  [475314041, [0, 1, 2, 3]],
  [119521902, [7, 0]],
  [380061655, [2]],
  [380061654, [2, 3, 4]],
  [380061653, [1]],
  [380061652, [5, 6, 7, 8, 9, 10]],
  [470280095, [2]],
  [218697576, [2]],
  [380546379, [2]],
])
const wing = (b) => Math.round((b.pts[0].x + 6000) * 10)
const wings = new Map([
  [-8194, [5, 'bobossobobb', 6, 0xd2ab94]],
  [-8477, [3, 'bolloobbooossbo', 9, 0xc9967c]],
  [-9177, [2, 'boobossobb', 10, 0xb78370]],
])
const bay25 = { tone: 0xc6907b, scheme: 0x6b4340, bays: 'oobboooboobbo', ac: [9, 15, 16, 33, 41, 47, 55] }
export function stepsWall(b, k) {
  if (diagonal.has(b.id)) return b.id !== 49735105 || k === 3 || k === 4
  if (highrise.has(b.id)) return true
  if (b.id === 801961275) return wings.get(wing(b))?.[0] === k
  return edges.get(b.id)?.includes(k) === true
}
// The shell datum is the highest corner, sometimes behind the building
// on the Kond slope. Anchor each elevation to its pavement, keeping the
// roof plane unchanged. Shop thresholds can still step along the street.
export function stepsFront(b, k, f, w, h, grade, busy) {
  const base = grade(0)
  if (Math.abs(base) < 0.032) return elevationRows(b, k, f, w, h, grade, busy)
  const local = {
    panel: (x, y, hi, ...rest) => f.panel(x, y + base, hi + base, ...rest),
    quad: (pts, ...rest) =>
      f.quad(
        pts.map(([x, y, z]) => [x, y + base, z]),
        ...rest,
      ),
  }
  const street = (x) => grade(x) - base
  return elevationRows(b, k, local, w, h - base, street, busy)
}
function elevationRows(b, k, f, w, h, grade, busy) {
  const id = b.id
  if (towerEnd(id, k, f, w, h)) return
  if (diagonal.has(id) || highrise.has(id)) {
    panels(f, w, h, k, id)
    if (w > 11) ground(f, w, 3.641, grade, busy, highrise.has(id) ? 'work' : 'stone')
    return
  }
  if (id === 380061655) return archHouse(f, w, h)
  if (id === 380061654) return stepped(f, w, h, k)
  if (id === 380061653) return ochre(f, w, h)
  if (id === 380061652) return silverBay(k, f, w, h)
  if (id === 470280095) return twentyEight(f, w, h, grade, busy)
  if (id === 218697576) return hotel(f, w, h, grade)
  if (id === 380546379) return lowShop(f, w, h, grade, busy)
  if (id === 475314040) return yellowCorner(f, w, h, grade, busy)
  if (id === 475314039 || id === 475314041) return school(f, w, h, grade, id, k)
  if (id === 119521902)
    return tenement(k === 7 ? bay25 : { ...bay25, bays: 'ooobboooo' }, id, f, w, h, 7, grade, busy)
  if (id === 801961275) {
    const [, bays, count, tone] = wings.get(wing(b))
    tenement(
      { tone, bays, scheme: 0x7c412b, ac: [3, 10, 14, 16, 19, 27, 35, 38, 55, 71, 75, 87] },
      id,
      f,
      w,
      h,
      count,
      grade,
      busy,
    )
    const x = wing(b) === -8194 ? -w * 0.176 : w * 0.092,
      l = w * 0.474
    ledge(f, x, 3.717, 1.365, l, 0.218, 1.354, 0xb29376, 1)
    row(
      Math.ceil(l / 0.556),
      l,
      (u, i) => {
        const points = [
          [u - 0.214, 3.82, 1.32],
          [u - 0.151, 3.82, 1.32],
          [u + 0.186, 4.667, 1.32],
          [u + 0.12, 4.667, 1.32],
        ]
        for (const s of sides)
          f.quad(
            points.map(([p, y, z]) => [u + (p - u) * s, y, z]),
            21,
            0x614535,
          )
      },
      x,
    )
    band(f, x, 4.671, 1.326, l, 0.081, walnut)
  }
}
