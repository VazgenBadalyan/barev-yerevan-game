// See ABOVYAN.md for the matching photos. Edge numbers follow the existing
// outlines in the order stored in the map. The local origin is the
// highest corner of the building, well above the lower courtyard in places.
import { hospitalEaves, hospitalTop } from './centralHeights.js'
import { ac, lattice } from './amiryanWest.js'
import {
  balustrade,
  band,
  casement,
  column,
  ledge,
  opening,
  row,
  sides,
  iron,
  linen,
} from './amiryanStone.js'
import { curtain, wall } from './assemblyFronts.js'

const smoke = 0x776a62,
  ash = 0x655550,
  brown = 0x765044,
  bronze = 0x885343
const pearl = 0xe2d0b5,
  sandstone = 0xf2d8c2,
  basalt = 0x978d80,
  clay = 0x996b59
const stone = 0x8f8279,
  shade = 0x403738,
  trim = 0xab9585

function cornice(f, w, y, paint, edge, depth = 0.36) {
  band(f, 0, y - 0.57, 0.112, w, 0.27, edge)
  ledge(f, 0, y - 0.405, depth * 0.65, w + 0.05, 0.117, depth * 0.65, paint, 1)
  ledge(f, 0, y - 0.229, depth, w + 0.095, 0.237, depth, paint, 1)
  ledge(f, 0, y - 0.061, depth + 0.054, w + 0.15, 0.101, depth + 0.054, edge)
}

function pipe(f, x, g, h) {
  const y = g(x) + 0.34
  ledge(f, x, (h + y) / 2, 0.252, 0.12, h - y, 0.158, bronze)
  band(f, x + 0.041, (h + y) / 2, 0.259, 0.024, h - y, 0xbd8267)
  for (let t = y + 0.59; t < h - 0.16; t += 2.38) band(f, x, t, 0.274, 0.166, 0.072, ash)
  ledge(f, x, y, 0.348, 0.144, 0.23, 0.24, bronze)
}

function windowStone(f, x, y, w, h, n, paint, lintel, z = 0.14) {
  casement(f, x, y, w, h, z, n, paint, 0x9eafbf)
  ledge(f, x, y + h + 0.194, z + 0.079, w + 0.32, 0.22, 0.161, lintel, 1)
  for (const s of sides) band(f, x + s * (w * 0.5 + 0.126), y + h * 0.5, z + 0.041, 0.12, h + 0.23, lintel)
}

function pairedDoor(f, x, lo, top, w, z, paint) {
  f.panel(x, lo, top, z, w, shade, 21)
  for (const s of sides) {
    const u = x + s * w * 0.25
    ledge(f, u, (top + lo) / 2, z + 0.064, w * 0.48, top - lo, 0.12, paint)
    f.panel(u, lo + 0.54, top - 0.19, z + 0.075, w * 0.38, 0x55483f, 8, 0.68)
    band(f, u, lo + 0.31, z + 0.083, w * 0.37, 0.31, brown)
    band(f, x + s * 0.121, lo + 1.02, z + 0.132, 0.043, 0.39, pearl)
  }
}

// No. 56. Four shafts straddle the joins between the three walls of the bow.
// The flanking arches are recessed doors, not through roads.
function bow(f, k, w, h, g) {
  const middle = k === 27,
    lo = g(0),
    ledgeY = 8.46
  const width = w + 0.21
  f.panel(0, 1.412, 8.591, 0.065, w, 0xf4e4cb, 27.36)
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.33, 1.43, 0.086, w, basalt, 27.05)
  ledge(f, 0, 1.43, 0.278, width, 0.17, 0.282, trim, 1)
  for (const s of sides) {
    if (middle || s === (k === 26 ? -1 : 1)) {
      const x = s * (w * 0.5 - 0.09)
      column(f, x, 1.507, ledgeY, 0.446, 0.464, 0xfff6dd)
      ledge(f, x, ledgeY - 0.099, 0.939, 1.064, 0.206, 1.078, sandstone, 1)
    }
  }
  if (middle) {
    ledge(f, 0, (3.72 + lo) * 0.5, 0.332, 2.68, 3.72 - lo, 0.363, pearl, 1)
    f.panel(0, lo - 0.13, 3.564, 0.362, 2.196, shade, 21)
    pairedDoor(f, 0, lo, lo + 2.68, 2.032, 0.394, 0x956745)
    curtain(f, 0, lo + 2.712, 2.034, 3.52 - lo - 2.712, 0.401, 3, 0x6c7374, bronze)
    ledge(f, 0, lo + 2.945, 0.524, 2.088, 0.34, 0.104, 0xae8656)
    band(f, 0, lo + 2.96, 0.53, 1.8, 0.139, ash)
  } else {
    curtain(f, 0, 1.66, 1.86, 2.32, 0.145, 2, 0x939da4, linen)
    ledge(f, 0, 1.58, 0.278, 2.21, 0.14, 0.24, pearl)
  }
  opening(f, 0, 4.65, 6.262, 1.26, 1.219, 0.217, 0.294, pearl, 0.132, 0x453936)
  curtain(f, 0, 4.67, 2.44, 1.579, 0.121, 4, 0x8ba1b3, bronze)
  for (const x of [-0.615, 0, 0.615])
    band(f, x, 6.254 + Math.sqrt(1.36 - x * x) / 2, 0.145, 0.063, Math.sqrt(1.36 - x * x), bronze)
  band(f, 0, 6.823, 0.164, 2.04, 0.069, bronze)
  ledge(f, 0, 8.597, 0.838, w + 0.67, 0.279, 0.851, sandstone, 1)
  ledge(f, 0, 8.866, 0.965, w + 0.803, 0.262, 0.983, pearl, 1)
  band(f, 0, 9.111, 0.198, w + 0.12, 0.23, clay)
  windowStone(f, 0, 9.598, 1.86, 1.924, k, bronze, pearl)
  cornice(f, w + 0.18, h, pearl, clay, 0.53)
}

function beglaryan(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, sandstone, 27.26)
  if (k >= 26 && k <= 28) return bow(f, k, w, h, g)
  const arch = k === 23 || k === 29,
    front = k >= 21 && k <= 31
  const bottom = Math.min(g(-w / 2), g(w / 2)) - 0.29
  f.panel(0, bottom, 1.01, 0.065, w, basalt, 27.05)
  ledge(f, 0, 1.036, 0.177, w, 0.131, 0.173, trim)
  ledge(f, 0, 8.87, 0.178, w, 0.278, 0.167, clay, 1)
  ledge(f, 0, 9.081, 0.29, w, 0.148, 0.286, pearl)
  cornice(f, w, h, pearl, bronze)
  if (k === 24 || k === 25) return
  if (arch) {
    const x = k === 23 ? -0.74 : 0.74,
      y = g(x)
    opening(f, x, y - 0.15, 3.203, 1.791, 1.795, 0.24, 0.296, pearl, 0.13, 0x2b2422)
    pairedDoor(f, x, y, y + 2.672, 2.911, 0.133, iron)
    row(10, 3.157, (u) => band(f, u, (3.203 + y) / 2, 0.246, 0.043, 3.203 - y, iron), x)
    band(f, x, 3.196, 0.249, 3.516, 0.062, iron)
    for (const s of sides) {
      let u = x + s * 2.889
      windowStone(f, u, 1.544, 1.062, 2.519, k, linen, sandstone)
      windowStone(f, u, 5.325, 1.062, 2.381, k + 1, bronze, sandstone)
    }
    row(3, w - 1.264, (u, i) => windowStone(f, u, 9.587, 1.287, 1.961, i + k, linen, pearl))
    return
  }
  const n = Math.max(1, Math.round((w - 0.63) / 3.07))
  row(n, w - 0.38, (x, i) => {
    if (!busy(x, 0.82)) {
      windowStone(f, x, 1.458, 1.39, 2.512, k + i, linen, sandstone)
      if (g(x) < -0.83) casement(f, x, -0.672, 1.37, 0.935, 0.14, i, ash)
    }
    windowStone(f, x, 5.44, 1.43, 2.175, k + i + 4, linen, sandstone)
    windowStone(f, x, 9.55, 1.38, 1.966, i + 2, linen, pearl)
  })
  if (front) pipe(f, (k === 21 ? 1 : -1) * (w / 2 - 0.34), g, h - 0.495)
}

// No. 58. The short projecting block in the south-west court carries
// the portico. The long outer wall at edge 28 faces the trees on Abovyan.
function portico(f, h, g) {
  const floor = -2.83
  for (const s of sides) {
    ledge(f, 4.116 * s, (h + floor) / 2, 0.159, 0.596, h - floor, 0.155, trim, 1)
    ledge(f, 4.116 * s, h - 0.672, 0.245, 0.812, 0.494, 0.233, stone, 1)
    ledge(f, 4.116 * s, 5.952, 0.244, 0.814, 0.521, 0.241, stone, 1)
    for (const [j, y] of [-1.92, 2.914, 7.608].entries()) {
      windowStone(f, 5.759 * s, y, 1.405, 2.508, j + 1, linen, trim, 0.168)
      ledge(f, 5.759 * s, y + 2.78, 0.244, 1.932, 0.232, 0.182, stone, 1)
    }
  }
  // Dark back to the porch, stone platform and four free-standing columns.
  f.panel(0, floor, 2.034, 0.132, 7.487, 0x51443c, 1)
  pairedDoor(f, 0, floor, 0.318, 2.412, 0.181, 0x6a4a37)
  for (const s of sides) curtain(f, s * 2.56, floor + 0.479, 1.37, 2.801, 0.16, 2, 0x879198, pearl)
  ledge(f, 0, floor - 0.19, 1.673, 8.085, 0.391, 1.651, stone, 1)
  row(4, 8.54, (x) => column(f, x, floor, 1.77, 1.162, 0.347, trim))
  ledge(f, 0, 1.875, 1.743, 8.134, 0.313, 1.72, ash, 1)
  ledge(f, 0, 2.113, 1.856, 8.414, 0.175, 1.866, trim)
  for (const s of sides) ledge(f, s * 3.713, 2.574, 1.56, 0.462, 0.923, 1.405, trim, 1)
  row(3, 6.134, (x, i) => {
    windowStone(f, x, 2.533, 1.705, 3.07, i, linen, trim)
    windowStone(f, x, 7.512, 1.577, 2.502, i + 3, linen, trim)
  })
  const stepCount = Math.max(1, Math.ceil((floor - g(0)) / 0.18))
  const base = Math.min(g(-4.2), g(4.2)) - 0.84
  ledge(f, 0, (floor + base) / 2, 1.623, 8.034, floor - base, 1.61, ash, 22)
  for (let j = 0; j < stepCount; j++) {
    const y = floor - 0.174 * j
    ledge(f, 0, (base + y) / 2, 1.819 + 0.175 * j, 3.52, y - base, 0.243, smoke, 1)
    ledge(f, 0, y - 0.048, 1.85 + 0.175 * j, 3.574, 0.094, 0.249, trim)
  }
}

function first(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, stone, 27.19)
  const base = Math.min(g(-w / 2), g(w / 2)) - 0.33
  if (base < -2.623) f.panel(0, base, -2.623, 0.066, w, smoke, 22)
  ledge(f, 0, 6.587, 0.312, w + 0.061, 0.261, 0.3, trim, 1)
  band(f, 0, 6.392, 0.127, w, 0.144, ash)
  ledge(f, 0, 1.442, 0.165, w + 0.032, 0.163, 0.144, trim, 1)
  cornice(f, w, h, trim, ash)
  if (k === 3) return portico(f, h, g)
  const n = k === 6 ? 4 : k === 8 || k === 29 || k === 1 ? 3 : Math.max(1, Math.round((w - 0.69) / 3.24))
  row(n, w - 0.763, (x, i) => {
    const y = g(x),
      pane = i + k
    if (!busy(x, 0.88)) {
      if (k === 6 && i === 2) {
        pairedDoor(f, x, y, y + 3.32, 1.678, 0.144, bronze)
        ledge(f, x, y + 3.403, 0.574, 2.012, 0.14, 0.564, ash)
      } else {
        if (y < -0.821)
          windowStone(f, x, Math.max(-1.96, y + 0.41), 1.482, Math.min(2.674, 0.344 - y), pane, linen, trim)
        if (y < -4.134) casement(f, x, Math.max(y + 0.423, -5.114), 1.434, 1.028, 0.173, k, ash)
      }
    }
    windowStone(f, x, 2.79, 1.523, 2.66, pane + 1, linen, stone)
    windowStone(f, x, 7.79, 1.418, 2.305, pane + 3, linen, trim)
  })
  if (w > 7.8)
    for (const s of sides) {
      ledge(f, s * (w / 2 - 0.344), h / 2, 0.143, 0.583, h, 0.13, trim, 1)
      if (s === 1 || k === 6) pipe(f, s * (w / 2 - 0.469), g, h - 0.273)
    }
}

// The two-storey sweep facing the crossing off Heratsi is a separate
// polygon from the main hospital on the far side of the block.
function curve(b, k, f, w, h, g) {
  const span = w - 0.274,
    n = k === 7 ? 2 : Math.round(w / 2.906)
  wall(f, w, h, g, 0xaa9486, 27.19)
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.341, 0.227, 0.07, w, smoke, 22)
  ledge(f, 0, 0.24, 0.179, w, 0.175, 0.185, trim)
  ledge(f, 0, 4.034, 0.183, w, 0.148, 0.17, stone, 1)
  for (let i = 0; i < n; i++) {
    const x = span * ((i + 0.5) / n - 0.5)
    windowStone(f, x, 0.89, 1.419, 2.21, k + i, linen, smoke)
    windowStone(f, x, 5.18, 1.36, 2.065, k + i + 1, linen, trim)
    band(f, x, 7.712, 0.17, 1.713, 0.094, pearl)
    if (i % 2 === 0 && g(x) < -1.534) casement(f, x, -1.393, 1.338, 0.803, 0.13, i, ash)
  }
  for (let i = 0; i <= n; i++) {
    const x = span * (i / n - 0.5)
    ledge(f, x, 4.411, 0.166, 0.309, 8.298, 0.147, 0xb69b86, 1)
    ledge(f, x, 8.419, 0.28, 0.527, 0.232, 0.25, trim)
  }
  ledge(f, 0, h - 0.806, 0.232, w + 0.079, 0.248, 0.215, ash, 1)
  row(Math.round(w / 0.45), w, (x) => band(f, x, h - 0.719, 0.243, 0.139, 0.233, trim))
  cornice(f, w, h, trim, brown, 0.529)
  if (k === 3 || k === 5 || k === 8) pipe(f, -w / 2 + 0.179, g, h - 0.46)
}

// Only the end behind the bus shelter is visible from the street.
// Leave room for the mapped doorway and avoid the shared wall to the north.
function extension(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, 0x966e63)
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.239, 0.41, 0.076, w, ash, 22)
  ledge(f, 0, 0.354, 0.193, w, 0.252, 0.182, trim)
  const n = Math.round(w / 3.227)
  row(n, w - 0.487, (x, i) => {
    if (!busy(x, 0.996)) casement(f, x, 0.797, 1.576, 1.881, 0.138, k + i, linen)
    for (const j of [1, 2, 3]) casement(f, x, 0.737 + j * 3.24, 1.576, 1.881, 0.138, k + i + j, linen)
  })
  ledge(f, 0, h - 3.633, 0.214, w, 0.227, 0.208, stone, 1)
  cornice(f, w, h, stone, brown)
  pipe(f, w / 2 - 0.387, g, h - 0.41)
}

const elevations = new Map([
  [
    626651840,
    [beglaryan, [0, 1, 2, 6, 7, 8, 9, 10, 11, 12, 15, 16, 18, 20, 21, 23, 24, 25, 26, 27, 28, 29, 31, 32]],
  ],
  [98621046, [first, [0, 1, 2, 3, 4, 5, 6, 8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 28, 29]]],
  [132997168, [curve, [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14]]],
  [203078844, [extension, [0, 1, 2, 7]]],
])
export function hospitalStudy(b, k) {
  const plan = elevations.get(b.id)
  if (plan && plan[1].includes(k)) return plan[0]
}

// The two pieces flanking the covered drive share an ID. The portal
// renderer owns both cut faces. The façade must never close either one.
export function hospitalSquareStudy(b, k) {
  if (b.pts.length === 4) return k === 2 ? undefined : ring
  if (b.pts.length !== 19 || k === 8) return
  return k === 18 ? colonnade : ring
}

function ring(b, k, f, w, _, g, busy) {
  const tall = b.pts.length === 19 && k === 0
  const h = tall ? hospitalTop : hospitalEaves
  wall(f, w, h, g, 0x99857c, 27.19)
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.32, 0.49, 0.073, w, smoke, 27.07)
  ledge(f, 0, 0.521, 0.204, w, 0.186, 0.202, trim)
  cornice(f, w, h, stone, ash, 0.512)
  if (k === 1 && b.pts.length === 19) return
  if (!tall) {
    ledge(f, 0, h - 0.012, 0.627, w + 0.136, 0.197, 0.637, 0xa24838)
    row(Math.round(w / 0.424), w, (x) => band(f, x, h - 0.483, 0.393, 0.137, 0.208, trim))
  }
  row(Math.max(1, Math.round(w / 3.32)), w - 0.44, (x, i) => {
    const grouped = k === 17 || k === 12 || k === 11
    const width = grouped && w > 5 ? 1.956 : 1.552
    if (!busy(x, width / 2 + 0.16)) windowStone(f, x, 1.143, width, 2.493, k + i, linen, stone)
    windowStone(f, x, 6.212, width, 2.407, k + i + 3, linen, stone)
    if (tall) windowStone(f, x, 11.46, width, 2.845, k + i + 5, linen, stone)
  })
  if (k === 15 || k === 11 || k === 3) pipe(f, -w / 2 + 0.14, g, h - 0.423)
  if (k === 12 || k === 17) ledge(f, w / 2 - 0.161, h / 2, 0.208, 0.319, h - 0.28, 0.192, trim, 1)
}

// Three deep bays under the central colonnade, with a balustrade on
// both floors and a single narrow balcony on the left-hand wing.
function colonnade(b, k, f, w, _, g, busy) {
  const h = hospitalTop
  wall(f, w, h, g, 0x9d897f, 27.16)
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.29, 3.8, 0.074, w, smoke, 27.02)
  ledge(f, 0, 3.902, 0.251, w, 0.226, 0.237, trim)
  cornice(f, w, h, stone, ash, 0.592)
  row(11, w - 0.417, (x, i) => {
    if (!busy(x, 1.048)) windowStone(f, x, g(x) + 0.42, 1.731, 2.705, i, linen, stone)
    if (i >= 4 && i <= 6) return
    for (const y of [5.228, 10.899]) windowStone(f, x, y, 1.881, 3.091, i, linen, trim)
    if (i === 1) {
      curtain(f, x, 4.48, 1.825, 3.83, 0.252, 2, 0x928982, pearl)
      lattice(f, x, 4.422, 2.921, 1.167, linen)
      ledge(f, x, 8.733, 0.38, 2.483, 0.274, 0.358, ash, 1)
    }
    if (i === 0) ac(f, x - 1.178, 13.172)
  })
  for (const s of sides) {
    pipe(f, s * 8.003, g, h - 0.303)
    ledge(f, s * 7.657, h / 2, 0.164, 0.37, h - 0.442, 0.147, trim, 1)
  }
  f.panel(0, 4.062, 15.243, 0.143, 10.263, shade, 1, 0.67)
  for (const y of [4.17, 9.6]) {
    row(3, 9.504, (x) => curtain(f, x, y + 0.088, 2.326, 4.203, 0.216, 3, 0x797e84, bronze))
    ledge(f, 0, y, 1.281, 10.633, 0.284, 1.277, stone, 1)
    row(3, 9.504, (x) => balustrade(f, x, y + 0.216, 1.042, 2.749, pearl, 0.937))
  }
  row(4, 12.672, (x) => {
    column(f, x, 4.302, 15.021, 0.987, 0.406, trim)
    ledge(f, x, 14.984, 1.572, 1.152, 0.206, 1.157, stone, 1)
    row(5, 0.836, (u) => band(f, u, 14.598, 1.452, 0.076, 0.389, pearl), x)
  })
  ledge(f, 0, 15.301, 1.714, 10.94, 0.468, 1.728, stone, 1)
  ledge(f, 0, 15.603, 1.814, 11.19, 0.182, 1.823, trim)
  ledge(f, 0, 15.811, 1.898, 11.337, 0.256, 1.917, ash)
}

// Keep the traced red hip roof over the lower arc. The raised block
// covers the western end only. Edges 0 and 18 already reach the top.
export function hospitalUpper(batch, b, base) {
  const ring = b.upperWing.pts,
    peak = base + hospitalTop - hospitalEaves
  for (const i of [1, 2]) {
    const a = ring[i],
      d = ring[i + 1],
      f = batch.edge([a.x, a.z], [d.x, d.z])
    f.panel(0, base - 0.095, peak, 0.03, f.width, stone, 27.18)
    if (i === 1) row(6, f.width - 0.471, (x, j) => casement(f, x, base + 0.735, 1.842, 2.861, 0.15, j))
    if (i === 2) row(2, 5.437, (x) => casement(f, x, base + 2.562, 1.164, 1.172, 0.143, 1))
    cornice(f, f.width, peak, stone, ash)
  }
  const v = ring.map((p) => [p.x, peak + 0.056, p.z])
  const ridge = (t) =>
    [0, 1, 2].map((j) =>
      j === 1 ? peak + 1.618 : ((1 - t) * (v[0][j] + v[1][j]) + t * (v[2][j] + v[3][j])) * 0.5,
    )
  const left = ridge(0.19),
    right = ridge(0.81),
    f = batch.frame(0, 0)
  for (const p of [
    [v[0], v[1], left, left],
    [v[1], v[2], right, left],
    [v[2], v[3], right, right],
    [v[3], v[0], left, right],
  ])
    f.quad(p, 25, 0xa85341)
}
