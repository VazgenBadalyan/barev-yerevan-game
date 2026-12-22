// Street-side studies run uphill from Moskovyan to Barekamutyun.
// The wall index matters: several addresses are split over more than
// one polygon. Only the specified edges replace the previous treatments.
import { band, casement, ledge, opening, row, sides, linen, iron } from './amiryanStone.js'
import { ac, dish } from './amiryanWest.js'
import { doors, curtain, topRail } from './assemblyFronts.js'

const grey = 0x655b57,
  buff = 0xe7ca9e,
  walnut = 0x654131,
  rose = 0xb97c67
// Upper-storey strings run left to right. w window, b iron balcony,
// g enclosed balcony, a arch, d vertical stair strip, p stone pier.
const fronts = new Map([
  [217848034, [[0], 0xd7a677, 'wbbbwwwwbbbw', 5]],
  [217848039, [[0], 0xc99464, 'wwbbwwwbbww', 6]],
  [82683547, [[2], 0xd3b695, 'wwbaaabww', 2]],
  [82681506, [[0], 0xe1a864, 'waaaw', 2]],
  [49840582, [[0], 0xe5dac5, 'wwawaww', 2]],
  [82681419, [[3], 0xc68e7a, 'ppapp', 2]],
  [82681531, [[0], 0xc3876b, 'wwwpppwww', 2]],
  [82681417, [[0], 0xb8775e, 'wwwwwwwwww', 2]],
  [1075546583, [[2], 0xd6b296, 'waaw', 3]],
  [82681424, [[2], 0x9c8172, 'wwbbwwdwwgbww', 5]],
  [82681469, [[2], 0xb87c67, 'wbwwbbwwwbgww', 4]],
  [467714683, [[0], 0xbba48b, 'wwww', 2]],
  [168365222, [[3], 0xb76649, 'wwww', 1]],
  [82681537, [[0], 0xc49a82, 'wwdwww', 4]],
  [82681494, [[2], 0xce9075, 'wdww', 4]],
  [82681483, [[2], 0xa5917d, 'wwww', 2]],
  [82683509, [[2], 0xaba592, 'wwddddwww', 2]],
  [82681462, [[0], 0xc78958, 'wwwwppwwww', 3]],
  [133270767, [[2], 0xd1c3b1, 'wwwddddwww', 3]],
  [117953338, [[0], 0xcb9f7f, 'wwaww', 3]],
  [117953322, [[6], 0xa46f59, 'wwbbww', 2]],
  [98621603, [[3], 0xbd8068, 'wwwbbwawbww', 5]],
  [98621598, [[3], 0xc08469, 'bwwabbww', 5]],
  [140419344, [[1], 0xba826e, 'wwbwwbwwb', 5]],
  [1263560366, [[3, 4], 0xb2806e, 'wwbwbwwabwwbwwbwwbww', 5]],
  [88568935, [[4, 0, 2], 0xebcba3, 'tower', 16]],
  [450537287, [[5, 6, 8, 9], 0xd8a066, 'tower', 16]],
  [415424790, [[2], 0xc19779, 'wwbwbww', 3]],
  [82681454, [[0], 0xaa8f7d, 'ggdwwdgg', 8]],
  [82681495, [[0], 0xc5947a, 'wgwwgdggwwgww', 9]],
  [480268558, [[2], 0xb97e6a, 'wwbwwbbwwbgw', 5]],
  [140368176, [[0], 0xc58b75, 'wbbwwbw', 5]],
  [114403723, [[0], 0xceb295, 'wdg', 9]],
  [117953359, [[2], 0xb17c66, 'wgbbww', 4]],
  [117953309, [[5, 6], 0xbe8b77, 'wwbww', 4]],
  [117953301, [[0], 0xa77868, 'wwabbwwbbaww', 4]],
  [117953315, [[0], 0xbc8f77, 'wbwbww', 5]],
  [110780143, [[3, 4], 0x9f7965, 'wwbgb', 4]],
  [117953272, [[3], 0xca9476, 'wbbbwww', 3]],
  [117953281, [[3, 4], 0xbd876c, 'wbwwwbgwwbw', 5]],
  [117953283, [[0], 0x93847f, 'fins', 5]],
  [785697914, [[0], 0x776a65, 'fins', 3]],
  [785697913, [[0], 0x696064, 'fins', 2]],
  [117953329, [[3, 4, 6, 7, 8], 0xb28c7d, 'gwbbwdgbwwbbwg', 6]],
  [117953291, [[5], 0xbb9480, 'gwd', 9]],
  [117953303, [[0, 1, 3], 0xb78174, 'tower', 14]],
  [117953362, [[2], 0xc8794a, 'wwbwwbwwbw', 4]],
])
export function baghramyanStudy(b, k) {
  const q = fronts.get(b.id)
  if (!q || !q[0].includes(k)) return
  // The narrow wings of these split blocks have their own bay rhythm.
  if (b.id === 117953329 && (b.pts.length < 6 || (k < 6) !== (b.pts.length === 6))) return
  return q
}
function bowed(f, x, y, r, d, color) {
  // Chords form the underside and fascia of each curved slab. Keep
  // the near edge continuous through the full half-turn of the balcony.
  const end = (i, h) => [x - r * Math.cos((i * Math.PI) / 8), y + h, d + r * Math.sin((i * Math.PI) / 8)]
  for (let i = 0; i < 8; i++) {
    const p = end(i, 0),
      q = end(i + 1, 0)
    f.quad([p, q, end(i + 1, 0.19), end(i, 0.19)], 21, color)
    f.quad([p, q, [q[0], y, 0.11], [p[0], y, 0.11]], 21, grey)
    f.quad([end(i, 0.19), end(i + 1, 0.19), [q[0], y + 0.19, 0.11], [p[0], y + 0.19, 0.11]], 21, 0xaa8e6e)
    f.quad([end(i, 0.215), end(i + 1, 0.215), end(i + 1, 1.022), end(i, 1.022)], 21, 0x6a5342)
    f.quad([end(i, 1.018), end(i + 1, 1.018), end(i + 1, 1.092), end(i, 1.092)], 21, buff)
  }
}

function ribbon(f, x, y, w, h, d, glass, n) {
  band(f, x, y + h / 2, d, w, h, 0x463e39)
  row(
    n,
    w,
    (u, i) =>
      f.panel(u, y + 0.063, y + h - 0.079, d + 0.022, w / n - 0.068, i % 5 === 2 ? 0x6f7173 : glass, 29.14),
    x,
  )
  band(f, x, y + h * 0.758, d + 0.044, w, 0.068, 0xaaa194)
}

function highRise(id, k, f, top, first, g, busy, tint, floors) {
  const w = f.width,
    dy = (top - first - 0.411) / (floors - 1)
  const round = id === 450537287
  const barekamutyun = id === 117953303
  const narrow = barekamutyun && k === 0
  const twin = id === 88568935 && k === 4
  if (narrow || twin) {
    const width = w * (narrow ? 0.241 : 0.211)
    ribbon(f, 0, first - 1.031, width, top - first + 0.749, 0.128, 0x435670, 4)
    for (const s of sides)
      ledge(f, s * (width / 2 + 0.287), (top + first) / 2, 0.509, 0.384, top - first, 0.472, tint, 1)
  }
  for (let j = 0; j < floors - 1; j++) {
    const y = first + j * dy
    if (narrow) {
      band(f, 0, y, 0.179, w * 0.25, 0.209, grey)
      if (j >= 4) continue
    }
    if (twin) {
      for (const s of sides) {
        const x = w * s * 0.311
        ribbon(f, x, y + 0.15, w * 0.288, dy - 0.342, 0.153, 0x605a55, 4)
        ledge(f, x, y + 0.534, 1.447, w * 0.305, 1.074, 1.402, tint, 1)
        for (const t of sides) ledge(f, x + t * w * 0.147, y + dy / 2, 1.308, 0.284, dy, 1.238, tint, 1)
        band(f, x, y + 1.056, 1.46, w * 0.304, 0.071, linen)
      }
    } else if (round && (k === 6 || k === 8)) {
      const setback = k === 6 ? 1 : -1
      const x = 2.173 * setback
      ribbon(f, x, y + 0.187, w - 5.68, dy - 0.368, 0.159, 0x67605b, 6)
      ledge(f, x, y + 0.083, 1.152, w - 5.33, 0.215, 1.11, buff)
      for (const t of [0.298, 0.684, 1.042]) band(f, x, y + t, 1.117, w - 5.43, 0.063, 0x71523c)
      row(8, w - 5.54, (u) => band(f, u, y + 0.615, 1.112, 0.056, 0.909, iron), x)
      const u = -setback * (w / 2 - 2.451)
      band(f, u, y + 1.389, 0.122, 2.551, 2.704, 0x594431)
      bowed(f, u, y, 1.726, 0.237, buff)
    } else {
      const count = Math.max(2, Math.round(w / 4.36))
      row(count, w, (u, i) => {
        if (narrow && Math.abs(u) < w * 0.2) return
        ribbon(f, u, y + 0.531, (w / count) * 0.718, dy - 0.867, 0.155, 0x696866, 3)
        if (!narrow && (i === 0 || i === count - 1))
          ledge(f, u, y + 0.468, 1.239, (w / count) * 0.947, 0.947, 1.192, tint, 1)
      })
    }
  }
  ledge(f, 0, first - 0.109, 0.971, w, 0.447, 0.923, grey)
  const bays = Math.ceil(w / 4.4)
  row(bays, w, (x, i) => {
    if (busy(x, w / bays / 2 - 0.052)) return
    const y = g(x),
      h = first - y - 0.46
    ribbon(f, x, y + 0.098, w / bays - 0.172, h, 0.109, 0x4a545d, 3)
    if (i === Math.floor(bays / 2)) {
      ledge(f, x, y + 3.209, 1.607, w / bays, 0.211, 1.584, grey)
      for (const s of sides) band(f, x + s * 0.152, y + 1.263, 0.241, 0.079, 0.77, linen)
    }
  })
}

function gardenHouse(id, f, top, first, g, tint, bays) {
  const w = f.width,
    bottom = g(0)
  const lower = bottom + 0.834
  const stone = id === 49840582 ? 0xe9dfce : 0xd8ad87
  // Blank central reveal, round-headed inset and high parapets at 18.
  if (id === 82681419) {
    for (const s of sides)
      ledge(f, s * w * 0.36, (top + bottom) / 2, 0.572, w * 0.269, top - bottom, 0.546, tint, 1)
    opening(f, 0, lower + 0.69, top - 3.692, 2.444, 2.237, 0.32, 0.196, tint, 0.192, 0xe3c39b)
    for (const y of [lower, top - 3.706]) ledge(f, 0, y, 0.689, w, 0.202, 0.656, 0xb48067)
    return
  }
  const tall = id === 49840582
  const center = id === 82681531 || id === 82681506
  const dy = (top - lower - 0.771) / 2
  row(bays.length, w - 0.848, (x, i) => {
    const middle = i === (bays.length - 1) / 2
    if (bays[i] === 'a' && !center) {
      const spring = top - 2.108
      opening(f, x, first, spring, 0.811, 0.923, 0.385, 0.269, stone, 0.235, walnut)
      casement(f, x, first + 0.148, 1.348, spring - first - 0.224, 0.201, 4, walnut)
    } else if (bays[i] !== 'p') {
      casement(f, x, lower + dy + 0.354, 1.585, dy - 0.663, 0.125, i, walnut)
    }
    if (middle) {
      doors(f, x, bottom, lower + 2.283, 2.116, walnut, 7)
      if (tall) opening(f, x, lower, lower + 1.592, 1.247, 0.849, 0.615, 0.199, stone, 0.214, walnut)
    } else casement(f, x, lower + 0.181, 1.427, dy - 0.664, 0.123, i, walnut)
  })
  if (center) {
    const span = w * (id === 82681506 ? 0.504 : 0.316)
    const y = lower + dy
    ledge(f, 0, y, 1.006, span + 0.588, 0.268, 0.959, stone, 1)
    for (const j of [-1.5, -0.5, 0.5, 1.5]) {
      const x = (j * span) / 3
      ledge(f, x, (y + top) / 2, 0.956, 0.551, top - y, 0.495, tint, 1)
      for (const v of [y + 0.346, top - 0.569]) ledge(f, x, v, 1.056, 0.829, 0.241, 0.678, stone, 1)
    }
    topRail(f, 0, y + 0.154, 0.811, span)
    ledge(f, 0, top - 0.264, 1.17, span + 1.261, 0.471, 1.139, tint, 1)
  }
  ledge(f, 0, top - 0.557, 0.351, w + 0.076, 0.197, 0.304, stone)
  ledge(f, 0, lower - 0.19, 0.262, w, 0.282, 0.242, grey, 22)
}
const villas = new Set([82683547, 82681506, 49840582, 82681419, 82681531, 82681417])
const promenade = new Set([217848034, 217848039, 117953362])
const shortRuns = {
  110780143: 'wbw',
  117953309: 'bww',
  117953281: 'bwwb',
  1263560366: 'wwbbwwbww',
  117953329: 'wbbwwbg',
}

function housing(id, f, top, first, g, busy, tint, pattern, floors) {
  const w = f.width
  const bays = shortRuns[id] && w <= 33 ? shortRuns[id].slice(0, Math.round(w / 3.628)) : pattern
  const n = bays.length,
    span = w / n
  const dy = (top - first - 0.517) / Math.max(1, floors - 1)
  const old = promenade.has(id)
  const russet = id === 117953362
  const villaRow = id === 82683509 || id === 133270767
  const banded = id === 117953329
  const frame = old ? walnut : 0xe3d7bd
  const base = old ? 0x7a6351 : 0x907464
  const ledgeTone = old ? 0xa77455 : 0x956b58
  ledge(f, 0, top - 0.332, 0.622, w + 0.184, 0.194, 0.597, ledgeTone)
  if (old || floors === 5)
    row(Math.floor(w / 0.63), w, (x) => band(f, x, top - 0.523, 0.346, 0.241, 0.293, 0x875e4c))
  if (floors > 1) ledge(f, 0, first - 0.071, 0.319, w, 0.219, 0.297, base)
  row(n, w, (x, i) => {
    const t = bays[i],
      y0 = g(x),
      floorWidth = Math.min(span - 0.787, old ? 1.775 : 1.927)
    if (t === 'd' && floors > 2) {
      ribbon(f, x, first + 0.116, span * 0.614, top - first - 0.984, 0.167, 0x6b716e, 2)
      for (let j = 1; j < floors - 1; j++) band(f, x, first + j * dy, 0.218, span * 0.664, 0.331, tint)
    } else
      for (let j = 0; j < floors - 1; j++) {
        const y = first + j * dy,
          seed = i * 37 + j * 13
        if (t === 'g' || (t === 'b' && !old && seed % 7 === 3)) {
          const width = span - 0.191
          ledge(f, x, y + dy / 2, 0.839, width, dy - 0.069, 0.815, seed % 3 ? 0xb29579 : 0xcaab8d, 1)
          curtain(f, x, y + 0.838, width - 0.206, dy - 1.166, 0.917, 3, 0x898780, seed % 2 ? linen : walnut)
          ledge(f, x, y + dy - 0.129, 1.071, span - 0.067, 0.143, 0.353, grey)
        } else if (t === 'b') {
          casement(f, x, y + 0.157, floorWidth, dy - 0.716, 0.121, seed, frame)
          const width = span * (old ? 0.955 : 0.824)
          ledge(f, x, y + 0.022, 1.103, width, 0.178, 1.075, ledgeTone, 1)
          topRail(f, x, y + 0.069, 1.039, width - 0.089, iron)
          for (const s of sides) ledge(f, x + s * width * 0.325, y - 0.152, 0.732, 0.117, 0.26, 0.683, base)
          if (seed % 3 === 2 && !old) band(f, x, y + 0.549, 1.063, width - 0.172, 0.681, 0x7d4835)
        } else if (t !== 'p') {
          const h = dy - 1.242
          if ((t === 'a' || russet) && j === floors - 2)
            opening(
              f,
              x,
              y + 0.659,
              y + dy - 0.784,
              floorWidth / 2 + 0.067,
              0.384,
              0.314,
              0.177,
              buff,
              0.209,
              walnut,
            )
          casement(f, x, y + 0.675, floorWidth, h, 0.158, seed, seed % 4 ? frame : 0x8d7056)
          if (!old && seed % 10 === 4) ac(f, x + floorWidth * 0.437, y + 0.343)
          if (!old && seed % 17 === 8) dish(f, x - floorWidth * 0.396, y + 0.589, 0.527)
        }
      }
    // A staggered run of steps and plinths as the pavement climbs.
    if (busy(x, span / 2 - 0.108)) return
    const upper = first - 0.253,
      height = upper - y0
    f.panel(x, y0 - 0.159, upper, 0.067, span - 0.016, old ? base : tint, 27.148)
    if (height > 4.91) {
      band(f, x, upper - 0.473, 0.103, span - 0.03, 0.785, base)
      band(f, x, upper - 0.464, 0.128, 1.497, 0.538, iron)
      for (const s of sides) band(f, x + s * 0.256, upper - 0.464, 0.147, 0.053, 0.533, grey)
    }
    const h = Math.min(height - 0.168, 3.456)
    const entrance = i === Math.floor(n / 2)
    if (old && (!russet || i % 4 === 0)) {
      opening(f, x, y0, y0 + h - 0.678, span * 0.358, 0.717, 0.367, 0.187, 0xbc9b77, 0.269, iron)
      doors(f, x, y0, y0 + h - 0.601, span * 0.666, walnut, i % 2 ? 10 : 8)
    } else if (entrance || banded || villaRow || (i % 5 === 2 && floors > 2)) {
      const cw = span - 0.432
      doors(f, x, y0, y0 + h - 0.336, cw, iron, entrance ? 8 : 12 + (i % 6))
      const paint = banded ? [0x406a4a, 0x424444, 0x43516b][i % 3] : villaRow ? linen : walnut
      ledge(f, x, y0 + h - 0.219, 0.626, cw + 0.204, 0.458, 0.591, paint)
      if (banded && i % 3 === 0) {
        for (const w of [0.274, 0.494])
          f.panel(x, y0 + h - 0.217 - w / 2, y0 + h - 0.217 + w / 2, 0.659, 0.772 - w, 0x79ef83, 31)
      }
    } else {
      casement(f, x, y0 + 0.768, floorWidth, Math.min(1.971, h - 0.913), 0.142, i, frame)
      row(7, floorWidth + 0.038, (u) => band(f, u, y0 + 1.619, 0.201, 0.028, 1.891, iron), x)
    }
  })
}

export function baghramyanWall(q, b, k, f, top, g, busy) {
  const [, tint, bays, count] = q,
    w = f.width
  const low = g(-w / 2),
    hi = g(w / 2)
  const floors = b.id === 117953329 && k < 6 ? 5 : count
  const first =
    floors === 1
      ? top - 0.087
      : Math.min(
          top - (floors - 1) * 2.584 - 0.542,
          Math.max(low, hi, g(0)) + (bays === 'tower' ? 4.909 : 3.945),
        )
  f.panel(0, Math.min(low, hi, g(0)) - 0.586, top, 0.049, w, tint, 27.144)
  ledge(f, 0, top - 0.121, 0.382, w + 0.026, 0.224, 0.351, grey)
  if (villas.has(b.id)) return gardenHouse(b.id, f, top, first, g, tint, bays)
  if (bays === 'tower') return highRise(b.id, k, f, top, first, g, busy, tint, floors)
  if (bays === 'fins') {
    ribbon(f, 0, first, w - 0.369, top - first - 0.303, 0.137, 0x565565, Math.round(w / 2.1))
    row(Math.ceil(w / 0.36), w, (x) =>
      ledge(f, x, (first + top) / 2, 0.577, 0.121, top - first + 0.54, 0.429, grey),
    )
    row(4, w, (x) => {
      if (!busy(x, w / 8)) doors(f, x, g(x), first - 0.289, w / 4 - 0.262, 0x55416e, 10)
    })
    ledge(f, 0, first - 0.271, 0.871, w, 0.517, 0.83, 0x514055)
    return
  }
  housing(b.id, f, top, first, g, busy, tint, bays, floors)
}
