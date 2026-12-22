// Pushkin 38. The two short end balconies and the four-door balcony
// share ironwork. The long one sits one half-bay to the left of centre.
import { band, ledge, row, sides, casement } from './amiryanStone.js'
import { lattice, ac } from './amiryanWest.js'
import { wall, topRail, doors } from './assemblyFronts.js'

const basalt = 0x604639,
  edge = 0x88634e,
  shadow = 0x372821,
  patina = 0x49645d
function balcony(f, x, y, w) {
  lattice(f, x, y, w, 1.18, patina)
  ledge(f, x, y - 0.07, 1.31, w + 0.11, 0.13, 1.25, patina)
  const n = Math.round(w / 0.83)
  // Circular panels picked out between the dark bars.
  row(
    n,
    w,
    (u) => {
      const p = (j, r) => [
        u + Math.cos((j * Math.PI) / 5) * r,
        y + 0.387 + Math.sin((j * Math.PI) / 5) * r,
        1.202,
      ]
      for (let j = 0; j < 10; j++)
        f.quad([p(j, 0.28), p(j + 1, 0.28), p(j + 1, 0.246), p(j, 0.246)], 21, 0x799083)
      band(f, u, y + 0.39, 1.21, 0.091, 0.091, 0xc7a371)
      band(f, u, y - 0.193, 1.292, 0.125, 0.124, patina)
    },
    x,
  )
}

function windowFrame(f, x, lo, hi, w, seed, upper) {
  const color = upper ? 0xc5aa80 : 0xe5decd
  f.panel(x, lo - 0.058, hi + 0.068, 0.146, w + 0.19, shadow, 21)
  f.panel(x, lo, hi, 0.165, w, upper ? 0x96abb7 : 0xaab4b7, 6 + (seed % 6), 0.8)
  for (const d of sides) {
    band(f, x + d * w * 0.483, (lo + hi) / 2, 0.193, 0.089, hi - lo, color)
    band(f, x + d * 0.035, (lo + hi - 0.58) / 2, 0.189, 0.048, hi - lo - 0.58, color)
  }
  for (const y of [lo, hi - 0.578, hi]) band(f, x, y, 0.196, w, 0.088, color)
  ledge(f, x, lo - 0.07, 0.267, w + 0.23, 0.128, 0.193, edge, 1)
}

function memorial(f, x) {
  ledge(f, x, 2.31, 0.294, 0.84, 1.57, 0.234, 0xaa7356, 1)
  for (const [y, w, h] of [
    [2.73, 0.25, 0.26],
    [2.545, 0.17, 0.18],
    [2.37, 0.454, 0.2],
  ]) {
    ledge(f, x, y, 0.393, w, h, 0.129, 0x5b5045)
    band(f, x - 0.016, y + 0.025, 0.401, w * 0.81, h * 0.8, 0x857769)
  }
  for (let j = 0; j < 4; j++) band(f, x, 1.72 + j * 0.109, 0.314, j === 0 ? 0.338 : 0.622, 0.036, 0x724232)
}

export function pushkinHouse(f, w, h, g) {
  const lo = Math.min(-0.21, g(-w / 2), g(w / 2))
  const bay = w * 0.093,
    outer = w * 0.419,
    level = 5.14
  f.panel(0, lo, h, 0.036, w, basalt, 22)
  f.panel(0, lo, 1.42, 0.077, w, 0x695549, 1)
  for (const y of [0.48, 0.94, 1.393]) band(f, 0, y, 0.097, w, 0.038, 0xb1977f)
  for (let j = 0; j < 8; j++) {
    const y = 1.625 + j * 0.4
    band(f, 0, y - 0.195, 0.079, w, 0.061, shadow)
    band(f, 0, y - 0.157, 0.086, w, 0.029, edge)
  }
  for (const [y, d, b] of [
    [1.382, 0.188, 0.092],
    [level - 0.49, 0.27, 0.137],
    [level - 0.29, 0.331, 0.157],
    [level - 0.112, 0.438, 0.142],
    [h - 0.521, 0.35, 0.172],
    [h - 0.277, 0.521, 0.204],
    [h - 0.086, 0.67, 0.172],
  ]) {
    ledge(f, 0, y, d, w, b, d - 0.027, d > 0.38 ? basalt : edge, 1)
  }
  for (let i = -4; i <= 4; i++) {
    const x = Math.abs(i) === 4 ? Math.sign(i) * outer : i * bay
    // Deep transom and green double doors occupy the last bay.
    if (i === 4) {
      const y = g(x)
      f.panel(x, y - 0.1, 4.114, 0.157, 1.796, shadow, 21)
      windowFrame(f, x, 2.719, 4.056, 1.56, i, false)
      for (const s of sides) {
        const u = x + s * 0.397
        f.panel(u, y, 2.58, 0.192, 0.778, 0x414937, 21)
        for (const v of [0.605, 1.852]) {
          band(f, u, v, 0.231, 0.585, 1.055, 0x252d27)
          band(f, u, v, 0.239, 0.516, 0.957, 0x374038)
        }
        band(f, x + s * 0.089, 1.07, 0.263, 0.05, 0.291, 0xb6985e)
      }
    } else windowFrame(f, x, 1.527, 4.063, 1.392, i + 5, false)
    // Splayed voussoirs in the horizontal courses above each window.
    for (let j = -2; j < 3; j++) {
      const a = x + 0.297 * j,
        b = x + 0.392 * j
      f.quad(
        [
          [a - 0.128, 4.146, 0.113],
          [a + 0.128, 4.146, 0.113],
          [b + 0.174, 4.563, 0.113],
          [b - 0.174, 4.563, 0.113],
        ],
        1,
        j ? 0x755445 : 0x936c56,
      )
    }
    const projecting = Math.abs(i) === 4 || (i >= -2 && i <= 1)
    windowFrame(f, x, level + (projecting ? 0.069 : 0.464), h - 1.177, 1.312, i + 6, true)
    for (const s of sides) {
      const u = x + s * 0.891
      ledge(f, u, (level + h - 0.581) / 2, 0.243, 0.226, h - level - 0.581, 0.194, 0x82604e, 1)
      band(f, u, level + 2.117, 0.268, 0.068, 1.853, basalt)
      for (const y of [level + 0.407, h - 1.043]) {
        ledge(f, u, y, 0.357, 0.331, 0.274, 0.201, edge, 1)
        band(f, u, y, 0.368, 0.132, 0.137, shadow)
      }
    }
    ledge(f, x, h - 0.911, 0.303, 2.192, 0.184, 0.207, edge, 3)
  }
  for (const s of sides) {
    const u = s * w * 0.348
    ledge(f, u, (h + lo) / 2, 0.481, 0.103, h - lo, 0.124, patina)
    for (const y of [0.45, 2.91, 5.19, 8.61]) band(f, u, y, 0.49, 0.158, 0.057, shadow)
    balcony(f, outer * s, level, 2.985)
  }
  balcony(f, -0.5 * bay, level, 3.946 * bay)
  memorial(f, bay / 2)
}

// At 38/1, count ten window axes between the end walls. Balconies
// start only on the fourth level. The other three elevations, the depth
// of the rooftop room and the exact service fittings are estimates.
export function pushkinTower(b, k, f, w, h, g) {
  const pink = 0xe0bcb0,
    mortar = 0xb8998e,
    trim = 0xded8cc
  const front = k === 3,
    long = k % 2 === 1,
    bay = w / (long ? 10 : 6)
  const levels = b.profile.floors,
    floor = (h - 0.38) / levels
  wall(f, w, h, g, pink)
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.36, 0.43, 0.065, w, 0x817774, 1)
  for (const j of [1, 3]) ledge(f, 0, j * floor - 0.019, 0.159, w, 0.099, 0.148, mortar, 1)
  ledge(f, 0, h - 0.34, 0.177, w, 0.27, 0.174, pink, 1)
  if (front) {
    ledge(f, 0, h + 1.243, 0.084, 6.35, 2.54, 17.94, pink, 1)
    ledge(f, 0, h + 2.55, 0.21, 6.54, 0.108, 18.15, mortar)
    for (const s of sides) casement(f, s * 0.5 * bay, h + 0.574, 1.521, 1.472, 0.163, 4, trim)
  }
  row(long ? 10 : 6, w, (x, i) => {
    for (let j = 0; j < levels; j++) {
      const y = j * floor,
        open = long && (i === 3 || i === 6) && j >= 3
      if (!j && front && i === 5) {
        doors(f, x, g(x), 2.558, 1.434, 0x465058, 10)
        ledge(f, x, 2.698, 1.092, 2.314, 0.119, 1.081, 0x394049)
        for (const s of sides) band(f, x + s * 0.977, 2.551, 0.177, 0.076, 0.291, 0x3e4144)
        ledge(f, x + 1.246, 1.707, 0.189, 0.878, 0.42, 0.16, trim)
        for (const t of [1.676, 1.778]) band(f, x + 1.246, t, 0.199, 0.567, 0.035, 0x74818d)
        continue
      }
      const width = long && (i === 0 || i === 9) ? 2.188 : open ? 1.778 : 1.486
      const lo = y + (open ? 0.14 : j === 0 ? 0.236 : 0.736)
      const hi = y + floor - 0.72
      f.panel(x, lo - 0.045, hi + 0.087, 0.079, width + 0.162, 0x5c5150, 21)
      f.panel(x, lo, hi, 0.098, width, 0x9eacb0, 6 + ((i * 7 + j * 5 + k) % 6), 0.72)
      for (const a of [-0.49, 0.021, 0.49]) band(f, x + width * a, (lo + hi) / 2, 0.113, 0.064, hi - lo, trim)
      band(f, x, lo, 0.129, width + 0.18, 0.086, trim)
      if (open) {
        ledge(f, x, y + 0.034, 1.155, 2.368, 0.152, 1.133, 0xc4b3a8, 1)
        topRail(f, x, y + 0.098, 1.096, 2.288, 0xaea99f)
        for (const s of sides)
          for (let m = 0; m < 6; m++)
            band(f, x + s * 1.112, y + 0.597, 0.196 + m * 0.146, 0.041, 0.969, 0x989288)
      }
    }
  })
  if (front) {
    for (const [axis, j, dy] of [
      [-2, 1, 0.55],
      [-1, 2, 1.07],
      [-3, 2, 1.2],
      [-2, 3, 2.4],
      [1, 3, 0.63],
      [0, 4, 2.43],
      [0.29, 4, 2.43],
      [1, 5, 2.12],
      [-2, 7, 1.04],
      [1, 7, 1.23],
      [-2, 9, 0.83],
      [1, 10, 2.1],
      [2, 11, 0.76],
    ]) {
      const x = axis * bay,
        y = j * floor + dy
      ac(f, x, y)
      band(f, x + 0.183, y - 0.465, 0.139, 0.038, 0.441, 0x87716b)
      band(f, x + 0.426, y - 0.674, 0.144, 0.515, 0.035, 0x87716b)
    }
    for (const t of [2.976, 3.047]) band(f, 0, t * floor, 0.204, w, 0.039, 0x574439)
  }
}

// 38/18 is a shallow two-storey office between 38 and the tower. Its
// courtyard wall is edge 2. The short party wall (1) has no openings.
// Window positions and finishes are inferred, see PUSHKIN.md.
export function courtOffice(b, k, f, w, h, g) {
  const frame = 0xe7ddc8,
    steel = 0x48473e,
    grey = 0x999286
  wall(f, w, h, g, k === 0 ? 0x9b7966 : 0xb8927c)
  ledge(f, 0, 0.242, 0.131, w, 0.649, 0.127, basalt, 22)
  ledge(f, 0, h - 0.181, 0.226, w, 0.265, 0.222, grey)
  ledge(f, 0, h - 0.058, 0.339, w + 0.109, 0.091, 0.332, 0x5b5651)
  if (k === 3) {
    // Narrow end by the tree, with high frosted stair lights.
    ledge(f, 0.63, 3.287, 0.138, 2.004, 5.893, 0.117, 0x9a7666, 1)
    for (const lo of [1.88, 4.95]) casement(f, 0.63, lo, 1.393, 1.012, 0.189, 2, frame, 0xbbc9c2)
    ledge(f, -w * 0.443, h / 2, 0.197, 0.116, h, 0.145, steel)
    return
  }
  if (k === 2) {
    // The entry opens to the larger court. The opposite side is a service alley.
    const x = -w * 0.312
    ledge(f, x, 1.529, 0.157, 2.474, 3.186, 0.136, 0x6f6257, 1)
    doors(f, x, g(x), 2.602, 1.607, steel, 8)
    ledge(f, x, 2.864, 1.041, 2.87, 0.134, 1.002, steel)
    ledge(f, x, 2.921, 1.091, 2.915, 0.084, 1.064, patina)
    for (const s of sides) ledge(f, x + s * 0.91, 2.729, 0.739, 0.068, 0.143, 0.591, steel)
    band(f, x + 1.455, 1.703, 0.193, 0.614, 0.394, patina)
    for (let j = 0; j < 3; j++) band(f, x + 1.455, 1.789 - j * 0.076, 0.201, 0.426 - j * 0.07, 0.021, frame)
    for (const u of [0.433, 2.934]) casement(f, u, 0.854, 1.761, 1.865, 0.139, 7, frame, 0x8c9d99)
    ledge(f, 0, 3.479, 0.177, w, 0.161, 0.144, 0xd8b698)
    row(3, w, (u, i) => casement(f, u, 4.35, 1.948, 1.847, 0.136, i + 1, frame))
    ac(f, 2.221, 3.936, 0.572)
  } else {
    for (const u of [-2.213, 1.932]) {
      casement(f, u, 1.643, 1.254, 0.934, 0.138, 5, grey)
      row(6, 1.303, (v) => band(f, v, 2.11, 0.232, 0.026, 1.013, steel), u)
      casement(f, u, 4.311, 1.68, 1.835, 0.137, 4, frame)
    }
    ac(f, -0.783, 4.834, 0.588)
  }
  ledge(f, w * 0.471, h * 0.5, 0.199, 0.107, h, 0.123, grey)
}
