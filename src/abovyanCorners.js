import { laneSigns } from './bakeryFronts.js'
// The two returns of the tower and the lower shop wing are separate OSM
// outlines. Coordinates are local metres from the centre of each wall.
// Sources and the limits of the visible photos are recorded in ABOVYAN.md.
import { band, casement, crown, iron, ledge, linen, opening, row, sides } from './amiryanStone.js'
import { marketId } from './abovyanSteps.js'
import { marketFront } from './abovyanMarket.js'
import { ac } from './amiryanWest.js'
import { curtain, wall } from './assemblyFronts.js'

const ash = 0x514944,
  basalt = 0x806862,
  cream = 0xeadac4,
  copper = 0x96745b
const red = 0x985748,
  smoke = 0x5a7487,
  silver = 0xc1c5bf

function glass(f, x, y, w, h, z, columns, n) {
  f.panel(x, y, y + h, z, w, 0x243544, 21)
  const step = h / n
  for (let i = 0; i < n; i++) {
    const b = y + i * step
    f.panel(x, b + 0.037, b + step - 0.037, z + 0.017, w - 0.062, i % 4 === 1 ? 0x738eaa : 0x637a91, 29.09)
    band(f, x, b + step * 0.58, z + 0.031, w, 0.031, 0x374554)
  }
  row(
    columns - 1,
    (w * (columns - 1)) / columns,
    (u) => band(f, u, y + h / 2, z + 0.039, 0.042, h, 0x273a46),
    x,
  )
}

function roseShops(f, w, grade, busy) {
  const span = w - 1.14,
    pitch = span / 7
  wall(f, w, 8.29, grade, red)
  row(7, span, (x, i) => {
    const y = grade(x)
    if (!busy(x, pitch * 0.4)) {
      const door = i === 3
      curtain(
        f,
        x,
        y + (door ? 0.04 : 0.28),
        pitch - 0.46,
        3.54 - y - (door ? 0.06 : 0.3),
        0.134,
        door ? 2 : 1,
        0x92786b,
        iron,
      )
      if (!door) f.panel(x, y + 0.313, 2.883, 0.156, pitch - 0.523, 0xe1d6c3, 16)
      if (door) for (const s of sides) band(f, x + s * 0.135, y + 1.27, 0.224, 0.04, 0.72, 0xb99a6a)
      else ledge(f, x, y + 0.154, 0.304, pitch - 0.34, 0.3, 0.292, ash)
    }
    curtain(f, x, 4.91, pitch - 0.5, 1.93, 0.142, 2, 0x817b75, basalt)
    ledge(f, x, 4.803, 0.23, pitch - 0.407, 0.16, 0.218, basalt)
  })
  for (let i = 0; i <= 7; i++) {
    const x = i * pitch - span / 2,
      y = grade(x)
    ledge(f, x, (7.1 + y) / 2, 0.396, 0.416, 7.1 - y, 0.373, red, 1)
    ledge(f, x, 7.02, 0.493, 0.621, 0.256, 0.476, 0xb5755d)
    band(f, x, 0.26 + y, 0.415, 0.45, 0.52, basalt)
  }
  ledge(f, 0, 7.919, 0.54, w, 0.826, 0.55, 0x935541, 1)
  ledge(f, 0, 8.353, 0.598, w, 0.094, 0.62, ash)
}

// The blue-black curtain wall turns the corner. Its two narrow stone ribs
// run almost the height of the tower, next to a stepped oriel.
function tumanyanTower(b, k, f, w, h, g, busy) {
  f.panel(0, 8.19, h, 0.044, w, cream, 1)
  roseShops(f, w, g, busy)
  const foot = 8.38,
    cap = h - 4.76
  glass(f, -8.22, foot, 8.21, cap - foot, 0.115, 5, 11)
  for (const x of [-11.92, -5.42]) ledge(f, x, (foot + cap) / 2, 0.58, 0.572, cap - foot, 0.57, 0x978877, 22)
  for (const y of [14.84, cap - 4.92]) ledge(f, -10.03, y, 0.34, 4.69, 0.5, 0.364, cream)
  const step = (cap - foot) / 10
  for (let i = 0; i < 10; i++) {
    const y = foot + i * step
    ledge(f, -0.546, y + step * 0.5, 0.312, 6.326, step, 0.309, 0xd7c1a7, 1)
    curtain(f, -0.546, y + 0.88, 6.28, 1.967, 0.366, 6, 0xb2a5a2, copper)
    ledge(f, -0.52, y + step * 0.5, 0.827, 3.635, step, 0.54, 0xe8d4b6, 1)
    curtain(f, -0.52, y + 0.88, 3.624, 1.967, 0.859, 4, 0xb5b4b3, copper)
    ledge(f, -0.52, y + 0.733, 0.923, 3.713, 0.17, 0.68, cream)
    // Deep shadow in the line of service balconies at the far right.
    const x = w * 0.368
    f.panel(x, y + 0.23, y + step - 0.07, 0.091, 2.04, 0x3f3531, 21)
    f.panel(x + 0.4, y + 0.35, y + 2.72, 0.119, 0.98, 0x847774, 8)
    ledge(f, x, y + 0.5, 0.31, 2.08, 0.983, 0.35, 0xe0ccb2, 1)
    if (i === 2 || i === 6 || i === 8) ac(f, x - 0.42, y + 1.52, 0.499)
  }
  ledge(f, 0, cap + 0.074, 0.81, w, 0.393, 0.85, 0xdcc5a4)
  row(6, w - 2.91, (u, j) => casement(f, u, h - 3.361, 1.511, 1.947, 0.11, j, ash, smoke))
  crown(f, 0, h, w, cream, 0.313)
}

function abovyanTower(b, k, f, w, h, g) {
  // The bottom thirteen metres are hidden by the adjoining retail wing.
  const base = 12.5,
    cap = h - 4.76
  f.panel(0, base, h, 0.044, w, 0xe5d1b3, 1)
  const x = w * 0.285
  glass(f, x, base, w * 0.42, cap - base, 0.137, 6, 11)
  for (const u of [x - 3.12, x - 1.774])
    ledge(f, u, (base + cap) / 2, 0.56, 0.748, cap - base, 0.541, 0x9c8d7c, 22)
  for (const y of [cap - 4.36, cap - 1.48]) ledge(f, x + 2.067, y, 0.256, 5.82, 1.31, 0.26, cream, 1)
  const step = (cap - base) / 9
  for (let j = 0; j < 9; j++) {
    const y = base + step * j
    if (j < 6) {
      curtain(f, -6.56, y + 0.74, 9.941, 1.795, 0.176, 8, 0xa0adb2, ash)
      ledge(f, -6.56, y + 0.45, 0.511, 10.06, 0.541, 0.474, cream)
    } else {
      glass(f, -7.6, y + 0.14, 6.31, step - 0.38, 0.179, 4, 2)
      casement(f, -2.758, y + 0.81, 1.183, 1.639, 0.104, j, ash, smoke)
    }
    f.panel(-0.22, y + 0.144, y + step - 0.08, 0.15, 1.907, 0x393436, 21)
    ledge(f, -0.22, y + 0.347, 0.443, 2.069, 0.68, 0.453, cream)
  }
  ledge(f, 0, cap + 0.061, 0.85, w, 0.356, 0.891, cream)
  row(5, w - 2.458, (u, j) => casement(f, u, h - 3.36, 1.675, 1.947, 0.099, j, ash, smoke))
  crown(f, 0, h, w, cream, 0.313)
}

function sportWing(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, 0xbda986)
  const left = -w / 2 + 2.39
  row(
    10,
    w - 5.14,
    (x, i) => {
      if (!busy(x, 1.297)) {
        curtain(f, x, g(x) + 0.42, 2.643, 3.09 - g(x), 0.166, 3, 0x9aa4aa, 0x544a3d)
        if (i < 6) band(f, x, 1.23, 0.24, 2.647, 0.28, 0xb92d32)
        else ledge(f, x, 3.44, 0.44, 2.844, 0.271, 0.432, ash)
      }
      for (const y of [5.634, 9.556]) curtain(f, x, y, 2.79, 2.066, 0.182, 3, 0xa8b2b7, linen)
      if ([1, 3, 6, 7].includes(i)) ac(f, x + 0.66, 5.106)
    },
    2.01,
  )
  ledge(f, 1.908, 8.163, 1.079, w - 3.93, 0.33, 1.094, 0xaf9973)
  ledge(f, 1.908, 8.593, 1.089, w - 3.93, 0.791, 0.133, 0xc5b492)
  for (const y of [4.07, 9.044, h - 0.794]) ledge(f, 1.906, y, 0.344, w - 3.92, 0.178, 0.306, 0xead9bb)
  // The left door is a mapped entrance. Keep its glazing and threshold clear.
  ledge(f, left, 7.903, 0.42, 3.524, 7.74, 0.389, 0xe1dfcf)
  for (const [y, col] of [
    [6.46, 0xb9332a],
    [7.18, 0x325798],
    [7.89, 0xee9737],
  ])
    for (const s of sides) band(f, left + s * 1.067, y, 0.466, 0.584, 0.312, col)
  ledge(f, left, 3.694, 0.685, 4.415, 0.921, 0.702, iron)
  crown(f, 0, h, w, 0xc7b59a, 0.604)
}

// The short wall at Abovyan 4 steps back into the hotel forecourt.
// Model both slopes and the flat return of the stone pediment.
function pediment(f, x, y, z, w, rise, trim) {
  for (const s of sides) {
    const u = x + (s * w) / 2,
      tip = y + rise
    f.quad(
      [
        [u, y, z],
        [x, y, z],
        [x, tip, z],
        [u, y + 0.028, z],
      ],
      22,
      basalt,
    )
    f.quad(
      [
        [u, y, z + 0.042],
        [x, tip, z + 0.042],
        [x, tip + 0.199, z + 0.042],
        [u, y + 0.199, z + 0.042],
      ],
      21,
      trim,
    )
    f.quad(
      [
        [u, y + 0.199, z + 0.042],
        [x, tip + 0.199, z + 0.042],
        [x, tip + 0.199, 0],
        [u, y + 0.199, 0],
      ],
      21,
      0x615856,
    )
  }
}
function balcony(f, x, y, w) {
  ledge(f, x, y, 0.896, w, 0.214, 0.902, basalt)
  ledge(f, x, y + 0.34, 0.863, w, 0.66, 0.21, basalt, 22)
  for (const u of [x - w / 2 + 0.033, x, x + w / 2 - 0.033]) band(f, u, y + 0.818, 0.84, 0.044, 0.498, silver)
  for (const q of [0.757, 1.058]) band(f, x, y + q, 0.876, w, 0.054, silver)
}
function aviatrans(b, k, f, w, h, g, busy) {
  const shell = 0x96837d,
    lip = 0x8d8380,
    high = h - 3.63
  wall(f, w, h, g, shell, 27.14)
  if (k === 4) {
    ledge(f, 0, high, 0.484, w, 0.29, 0.493, lip)
    for (const y of [4.69, 8.59, 11.86])
      row(2, w * 0.78, (x, i) => casement(f, x, y - 0.852, 1.39, 1.807, 0.112, i, ash))
    band(f, 0, h - 1.77, 0.061, w, 3.43, silver)
    return
  }
  if (k === 3) {
    for (const y of [7.78, 10.997]) curtain(f, 0, y, 2.15, 1.58, 0.193, 2, 0xc2c7c6, ash)
    curtain(f, 0, h - 2.78, 2.19, 1.93, 0.172, 2, 0xc2c7c6, ash)
    balcony(f, 0, h - 2.962, 2.62)
    ledge(f, 0, high, 0.74, w + 0.16, 0.34, 0.756, lip)
    return
  }
  // Stair tower, upper signs and the projecting silver-clad penthouse.
  const centre = -0.64,
    right = w / 2 - 2.086
  ledge(f, centre, (h + 0.533) / 2, 0.401, 3.522, h + 0.533, 0.42, 0x83726d, 27.17)
  for (const y of [4.74, 8.675, 12.594]) curtain(f, centre, y, 2.39, 3.253, 0.484, 4, 0xb9c2c6, ash)
  for (const y of [4.28, 7.681, 11.096]) {
    curtain(f, right, y, 2.143, 2.009, 0.141, 2, 0xcbd0c8, ash)
    balcony(f, right, y - 0.133, 2.637)
  }
  ledge(f, right, high, 1.112, 4.447, 0.38, 1.142, lip)
  ledge(f, right, h - 1.735, 0.252, 4.072, 3.47, 0.27, 0xe1e1da)
  curtain(f, right, h - 2.68, 2.13, 1.869, 0.318, 2, 0xa3afb4, iron)
  balcony(f, right, h - 2.865, 2.68)
  for (const u of [centre - 0.94, centre + 0.94]) band(f, u, h + 0.622, 0.389, 0.068, 0.694, iron)
  ledge(f, centre, h + 0.97, 0.403, 3.388, 0.655, 0.193, ash)
  // A warm lobby window over a walnut doorway, just left of the canopy.
  const door = -w / 2 + 2.08
  ledge(f, door, 3.064, 0.62, 4.151, 6.128, 0.642, 0x977464, 27.19)
  pediment(f, door, 6.086, 0.678, 4.204, 1.806, linen)
  curtain(f, door, 3.369, 2.74, 2.218, 0.692, 3, 0xffbd75, 0x513e35)
  ledge(f, door, 3.244, 0.861, 3.12, 0.139, 0.356, cream)
  if (!busy(door, 1.191)) {
    curtain(f, door, g(door), 2.152, 2.716 - g(door), 0.705, 2, 0xb57952, 0x4b2820)
    for (const s of sides) band(f, door + s * 0.128, 1.154, 0.778, 0.048, 0.78, 0xd8a145)
    ledge(f, door, 2.838, 1.177, 2.491, 0.186, 1.186, 0x503431)
  }
  // Curved canopy with a narrow illuminated lip and a continuous soffit.
  const pt = (i, y) => [
    0.458 + 1.783 * Math.sin((i * Math.PI) / 12),
    y,
    0.516 + 1.56 * Math.cos((i * Math.PI) / 12),
  ]
  for (let i = -6; i < 6; i++) {
    for (const [lo, hi, col] of [
      [3.18, 3.293, linen],
      [3.293, 3.779, shell],
      [3.779, 3.883, lip],
    ])
      f.quad([pt(i, lo), pt(i + 1, lo), pt(i + 1, hi), pt(i, hi)], lo === 3.18 ? 31 : 21, col)
    for (const y of [3.18, 3.883])
      f.quad([pt(i, y), pt(i + 1, y), [pt(i + 1, y)[0], y, 0], [pt(i, y)[0], y, 0]], 21, lip)
  }
  for (const s of sides) {
    ledge(f, door + s * 1.606, 1.781, 0.807, 0.158, 0.374, 0.284, 0xffcc7e, 31)
    flowers(f, door + s * 1.684, 0.916)
  }
}

function flowers(f, x, z) {
  ledge(f, x, 0.22, z + 0.193, 0.398, 0.438, 0.391, 0x8c4831)
  ledge(f, x, 0.424, z + 0.233, 0.469, 0.092, 0.47, 0xc5734b)
  for (let i = 0; i < 12; i++) {
    const theta = i * 2.4,
      dx = Math.cos(theta),
      dz = Math.sin(theta)
    const u = x + 0.308 * dx,
      d = z + 0.268 * dz,
      y = 0.602 + 0.19 * Math.sin(i * 5.11)
    f.quad(
      [
        [x + 0.115 * dx, 0.445, z],
        [x + 0.097 * dx, 0.682, z],
        [u + 0.075, y + 0.04, d],
        [u, y - 0.118, d],
      ],
      21,
      i % 2 ? 0x346035 : 0x527736,
    )
    if (i % 3) ledge(f, u, y + 0.063, d, 0.109, 0.092, 0.108, i % 2 ? 0xbc2529 : 0xe04c3c)
  }
}
function bankCourt(b, k, f, w, h, g, busy) {
  if (k === 5) {
    wall(f, w, h, g, 0x64483e, 22)
    opening(f, 0, g(0), 4.17, 2.042, 2.698, 0.363, 0.31, basalt, 0.265, 0x50606b)
    for (const u of [-1.269, 0, 1.269]) band(f, u, 3.104, 0.24, 0.062, Math.abs(u) > 1 ? 5.992 : 6.061, iron)
    for (const y of [2.64, 4.011, 5.761]) band(f, 0, y, 0.241, y > 5 ? 3.274 : 4.02, 0.066, iron)
    for (const s of sides) {
      const x = s * 3.11
      glass(f, x, 0.058, 1.077, h - 0.81, 0.117, 1, 4)
      if (!busy(x, 0.551)) band(f, x, 1.035, 0.212, 1.051, 0.571, 0xe8bf29)
      band(f, s * 1.448, 1.035, 0.289, 1.119, 0.571, 0xe8bf29)
    }
    crown(f, 0, h, w, basalt)
    return
  }
  wall(f, w, h, g, basalt, 27.18)
  // The setback faces the passage to the hotel. Compare the wall lights
  // and alternating shallow stone recesses against the night photographs.
  const n = k === 3 ? 2 : 3,
    step = w / n
  row(n, w, (x, i) => {
    const y = g(x)
    f.panel(x, y + 0.37, 3.445, 0.11, step - 0.286, 0xaa9480, 27.15)
    ledge(f, x, 0.199 + y, 0.33, step - 0.012, 0.269, 0.314, 0x463b36)
    ledge(f, x, 3.495, 0.351, step, 0.166, 0.351, 0x93735e)
    pediment(f, x, 3.574, 0.258, step * 0.727, 0.493, 0xbb9b7d)
    ledge(f, x, 0.337 + y, 0.414, 0.327, 0.145, 0.196, 0x443635)
    ledge(f, x, 0.41 + y, 0.418, 0.297, 0.05, 0.186, 0xffcd82, 31)
    if (k !== 3 && i % 2 === 0) flowers(f, x + step * 0.261, 0.511)
    if (i > 0) ledge(f, x - step / 2, 1.796, 0.327, 0.247, 3.441, 0.33, 0xa28d7a, 27.18)
    const post = x - step * 0.5 + 0.156
    ledge(f, post, 2.673, 0.565, 0.102, 0.11, 0.484, iron)
    ledge(f, post, 2.744, 0.654, 0.189, 0.226, 0.214, 0xffda91, 31)
    ledge(f, post, 2.888, 0.677, 0.244, 0.065, 0.253, iron)
    if (k === 4) glass(f, x, 4.829, step - 0.211, 2.461, 0.126, 2, 2)
  })
  if (k === 4) for (const y of [4.392, 5.346]) ac(f, w * 0.323, y, 0.743)
}

// The side of PAUL faces the court. Its street service counter remains on edge 5.
function bakeryReturn(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xa89080, 27.06)
  row(8, w - 1.03, (x, i) => {
    const y = g(x)
    opening(f, x, y + 0.754, 3.286, 0.837, 0.754, 0.309, 0.227, 0xae9580, 0.221)
    curtain(f, x, y + 0.762, 1.634, 3.246 - y - 0.769, 0.136, 3, 0x738285, ash)
    ledge(f, x, y + 0.664, 0.386, 1.988, 0.162, 0.373, cream)
    opening(f, x, 5.941, 7.727, 0.712, 0.713, 0.22, 0.154, 0xb8a392, 0.145)
    curtain(f, x, 5.941, 1.403, 1.782, 0.101, 2, 0x9a9088, ash)
    if (i % 2 === 0) ledge(f, x + 1.372, 3.85, 0.337, 0.182, 0.234, 0.306, 0xffdfb0, 31)
  })
  for (const y of [0.421, 4.827, 5.093, 9.168]) ledge(f, 0, y, 0.347, w, 0.14, 0.362, 0x998171)
  crown(f, 0, h, w, 0x98785c)
}

export function cornerStudy(b, k) {
  if (b.id === 475880211 && k === 0) return bakeryReturn
  if (b.id === marketId && (k === 3 || k === 0)) return marketFront
  if (b.id === 532973770) return k === 9 ? tumanyanTower : k === 8 ? abovyanTower : undefined
  if (b.id === 532973771 && k === 1) return sportWing
  if (b.id === 32853598 && k >= 3 && k <= 5) return aviatrans
  if (b.id === 1132100987 && k >= 2 && k <= 5) return bankCourt
}

export function cornerSigns(id, k, w, h, sign) {
  laneSigns(id,k,sign)
  if (id === marketId && k === 3) sign('market88', w / 2 - 2.223, 3.344, 4.35, 0.677, 0.468)
  if (id === 532973770 && k === 9) {
    const pitch = (w - 1.14) / 7
    sign('brioni', -2.5 * pitch, 3.957, 4.55, 0.675, 0.415)
    sign('canali', -0.5 * pitch, 3.957, 4.55, 0.675, 0.415)
  }
  if (id === 532973771 && k === 1) sign('sportPoint', -w / 2 + 2.39, 3.697, 4.357, 0.813, 0.702)
  if (id === 32853598 && k === 5) {
    sign('aviatransHotel', -0.64, h + 0.97, 3.36, 0.636, 0.421)
    sign('aviatrans', w / 2 - 2.086, h - 0.336, 3.936, 0.468, 0.287)
  }
}
