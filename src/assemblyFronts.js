// Demirchyan as seen from the walk between the west gate and the bend.
// The datum is the highest corner of each outline. Lintels stay horizontal,
// while sills, plinths and storefront thresholds follow the street grade.
import { band, ledge, casement, opening, row, sides, iron, linen } from './amiryanStone.js'
import { lobbyRadius } from './hillsidePlan.js'
import { ac } from './amiryanWest.js'
import { vines } from './sarmenFronts.js'
const honey = 0xd7a372,
  buff = 0xe6be94,
  chalk = 0xf3e8d7,
  lead = 0x414446,
  soot = 0x322f2c,
  zinc = 0x827d75
export function wall(f, w, h, g, col, stone = 1) {
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.35, h, 0.032, w, col, stone, 0.92)
  ledge(f, 0, h - 0.079, 0.31, w + 0.055, 0.158, 0.31, zinc)
}
export function topRail(f, x, y, d, w, col = iron) {
  for (const h of [0.11, 0.84, 0.96]) band(f, x, y + h, d + 0.016, w, 0.043, col)
  row(Math.ceil(w / 0.165), w, (u) => band(f, u, y + 0.491, d, 0.032, 0.942, col), x)
  for (const s of sides) ledge(f, x + (s * (w - 0.05)) / 2, y + 0.96, d, 0.055, 0.055, d - 0.06, col)
}
export function curtain(f, x, lo, w, h, d, n, glass = 0x89949e, frame = lead) {
  ledge(f, x, lo + h / 2, d - 0.04, w, h, d - 0.046, frame)
  const dx = w / n
  row(
    n,
    w,
    (u, i) => {
      f.panel(u, lo + 0.074, lo + h - 0.054, d, w / n - 0.081, glass, 6 + (i % 5), 0.72)
      band(f, u, lo + h * 0.79, d + 0.021, dx, 0.048, frame)
      band(f, u + dx * 0.5 - 0.043, lo + h / 2, d + 0.042, 0.065, h, frame)
    },
    x,
  )
  ledge(f, x, lo + 0.014, d + 0.096, w + 0.046, 0.105, d + 0.084, frame)
}
export function doors(f, x, lo, hi, w, frame, kind) {
  const h = hi - lo
  f.panel(x, lo - 0.08, hi, 0.07, w, soot, 21)
  f.panel(x, lo + 0.066, hi - 0.066, 0.104, w - 0.15, 0xf2dabb, kind, 0.77)
  for (const u of [-0.485, 0, 0.485]) ledge(f, x + u * w, lo + h * 0.5, 0.182, 0.08, h, 0.092, frame)
  band(f, x, hi - 0.537, 0.187, w, 0.085, frame)
  for (const s of sides) band(f, x + s * 0.105, lo + 1.16, 0.197, 0.038, 0.473, linen)
}
// 12/14. Long south loggias turn into glass bays on the short street
// return. The projecting glass recedes in three stages towards the roof.
function supermarket(b, k, f, w, h, g, busy) {
  const long = k === 1
  wall(f, w, h, g, long ? chalk : buff)
  const lobby = 0.886,
    dy = (h - lobby - 0.5) / 11
  if (long) {
    // Above the uphill portion of the basement, the terrain meets the first slab.
    f.panel(0, Math.min(g(w / 2), g(-w / 2)) - 0.16, lobby, 0.056, w, lead, 22)
    row(
      6,
      16,
      (x, i) => {
        if (!busy(x, 1.09)) doors(f, x, g(x), 0.21, 2.58, lead, 12 + (i % 3))
      },
      w * 0.5 - 8.1,
    )
  } else {
    f.panel(0, g(-w / 2) - 0.34, lobby, 0.057, w, lead, 22)
    row(6, w - 0.6, (x, i) => {
      if (!busy(x, w / 14)) doors(f, x, g(x), -0.16, w / 6 - 0.19, iron, 12 + (i % 3))
    })
    ledge(f, 0, 0.196, 0.592, w, 0.715, 0.564, soot)
    ledge(f, 0, 0.616, 1.02, w + 0.124, 0.163, 1.02, lead)
    row(10, w - 0.42, (u) => band(f, u, 0.589, 1.03, 0.27, 0.04, 0xffdb86))
  }
  for (let i = 0; i < 11; i++) {
    const y = lobby + i * dy,
      step = Math.floor(i / 4)
    if (long) {
      const left = -w * 0.5,
        right = w * 0.5,
        corner = right - 5.29
      const a = left + 2.61,
        b = corner - 2.914
      f.panel((a + b) / 2, y, y + dy, 0.061, b - a, 0x484342, 21, 0.6)
      row(10, b - a, (x, j) => {
        const span = (b - a) / 10
        f.panel(x, y + 0.194, y + dy - 0.303, 0.098, span - 0.14, 0xb5b4ad, 6 + ((i + j) % 6), 0.53)
        band(f, x, y + dy * 0.49, 0.128, 0.068, dy - 0.45, lead)
        if (j % 3 === 0) ledge(f, x - span * 0.5 + 0.09, y + dy * 0.5, 0.937, 0.173, dy, 0.917, chalk)
        if ((j === 1 || j === 8) && i % 4 === 1) ac(f, x, y + 2.445, 0.498)
      })
      const solid = i > 3 ? b - a - 2.24 : (b - a) * 0.585
      ledge(f, a + solid * 0.5, y + 0.414, 1.16, solid, 1.114, 0.225, chalk, 1)
      ledge(f, (a + b) / 2, y - 0.036, 1.18, b - a, 0.217, 1.18, 0xe2d9c6)
      topRail(f, b - (b - a - solid) * 0.5, y + 0.03, 1.112, b - a - solid)
      casement(f, b + 1.398, y + 0.99, 0.769, 1.515, 0.1, i, lead)
      curtain(f, right - 2.618, y + 0.091, 5.113, dy - 0.128, 1.414 - step * 0.42, 3)
    } else {
      const pitch = (w - 0.28) / 3
      row(3, w - 0.28, (x, j) => {
        const stop = [11, 9, 6][j],
          d = 1.409 - 0.38 * step - 0.132 * j
        if (i < stop) {
          curtain(f, x - 0.347, y + 0.084, pitch - 1.09, dy - 0.16, d, 3, 0x8297ab)
          if (j === 0 || i === stop - 1)
            ledge(f, x - 0.347, y + 0.029, d + 0.154, pitch - 0.885, 0.21, d + 0.16, j ? buff : chalk)
        } else {
          casement(f, x - 0.39, y + 0.984, 0.702, 1.323, 0.125, i + j, lead)
        }
      })
    }
  }
  if (long) ledge(f, 0, h - 0.37, 0.71, w, 0.472, 0.69, chalk)
}
// The camera sees the concave north side on the turn into the square.
// Retain the building's separately modelled convex side facing downhill.
function lobbyReturn(b, k, f, w, h, g) {
  wall(f, w, h, g, honey)
  for (let i = 0; i < 9; i++) {
    const y = 3.03 + i * ((h - 3.41) / 9)
    f.panel(0, y + 0.98, y + 1.862, 0.077, 0.611, 0x666364, 7, 0.516)
  }
  ledge(f, 0, 2.857, 0.511, w, 0.416, 0.515, lead)
}
function crescent(b, k, f, w, h, g) {
  const end = k === 26
  wall(f, w, h, g, honey)
  const lobby = 3.03,
    dy = (h - lobby - 0.38) / 9
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.35, lobby, 0.061, w, lead, 22)
  row(5, w - 0.33, (x, j) =>
    doors(f, x, g(x) + 0.076, lobby - 0.28, (w - 0.36) / 5 - 0.067, lead, j === 2 ? 13 : 9),
  )
  ledge(f, 0, lobby - 0.176, 1.079, w + 0.04, 0.412, 1.079, lead)
  if (!end) {
    // Rounded storefront and overhanging curved tuff lintel. Tangent
    // segments join at a common radius and stay inside the forecourt.
    const radius = w * lobbyRadius,
      half = Math.asin(w / (2 * radius)),
      n = k === 20 ? 9 : 13
    const point = (theta, y, dr) => [
      (radius + dr) * Math.sin(theta),
      y,
      0.21 + (radius + dr) * Math.cos(theta) - radius * Math.cos(half),
    ]
    for (let j = 0; j < n; j++) {
      const a = half * ((2 * j) / n - 1),
        b = half * ((2 * (j + 1)) / n - 1)
      const strip = (lo, hi, d, kind, tone) =>
        f.quad([point(a, lo, d), point(b, lo, d), point(b, hi, d), point(a, hi, d)], kind, tone, null, 0.91)
      const y = g(point(a, 0, 0)[0])
      strip(y - 0.24, lobby - 0.91, 0.082, 8, 0x859492)
      strip(lobby - 0.931, lobby + 0.16, 0.49, 1, 0xbd8659)
      strip(lobby - 0.97, lobby - 0.89, 0.51, 21, iron)
      strip(y - 0.25, y + 0.106, 0.184, 22, zinc)
      f.quad(
        [
          point(a, lobby - 0.923, 0.485),
          point(b, lobby - 0.923, 0.485),
          point(b, lobby - 0.923, -0.087),
          point(a, lobby - 0.923, -0.087),
        ],
        21,
        soot,
      )
      const x = point(a, 0, 0.1)[0],
        d = point(a, 0, 0.113)[2]
      ledge(f, x, (y + lobby - 0.945) / 2, d, 0.081, lobby - y - 0.93, 0.086, lead)
    }
  }
  const bays = end ? 'bgb' : 'tbbtbb'
  row(bays.length, w, (x, j) => {
    const bay = w / bays.length,
      kind = bays[j]
    if (kind === 't') {
      ledge(f, x, (lobby + h) / 2, 0.766, bay, h - lobby, 0.766, honey, 1)
      ledge(f, x, h + 0.258, 0.766, bay, 0.52, 0.799, honey, 1)
      ledge(f, x, h + 0.531, 0.82, bay + 0.073, 0.112, 0.863, lead)
    }
    for (let i = 0; i < 9; i++) {
      const y = lobby + i * dy
      if (kind === 't') {
        const tall = j === 0 && k === 20
        f.panel(x, y + 0.776, y + (tall ? 2.86 : 1.715), 0.784, tall ? 0.85 : 0.684, 0x76777b, 8, 0.59)
        if (tall) band(f, x, y + 1.723, 0.808, 0.051, 2, lead)
      } else if (kind === 'g') {
        curtain(f, x, y + 0.062, bay - 0.242, dy - 0.11, 1.278, 3, 0xa5b6c0)
      } else {
        f.panel(x, y + 0.035, y + dy, 0.069, bay, soot, 21, 0.55)
        f.panel(x, y + 0.093, y + dy - 0.163, 0.092, bay - 0.173, 0xa5978c, 6 + ((i + j) % 6), 0.565)
        ledge(f, x, y + 0.417, 1.202, bay + 0.018, 1.126, 0.211, buff, 1)
        ledge(f, x, y - 0.102, 1.218, bay + 0.03, 0.192, 1.19, buff)
        band(f, x, y + 1, 1.248, bay, 0.047, 0x996c4b)
        if (j === 1 || j === 4 || end)
          ledge(f, x - bay * 0.5 + 0.075, y + dy / 2, 1.044, 0.147, dy, 1.02, honey)
      }
    }
  })
  ledge(f, 0, h - 0.179, 1.121, w, 0.263, 1.125, buff)
}

// The flat end on the street is part of the silhouette. Windows run along
// the long elevations with mismatched enclosures and one dark undercroft.
function slab(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xd2b08e)
  const base = 1.481,
    dy = (h - base - 0.446) / 9
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.4, base, 0.059, w, lead, 22)
  ledge(f, 0, base - 0.212, 0.212, w, 0.518, 0.212, lead)
  if (k === 1) {
    for (const s of sides) ledge(f, s * (w / 2 - 0.193), h * 0.485, 0.193, 0.116, h * 1.037, 0.114, zinc)
    for (const [u, y] of [
      [0.2, 6.8],
      [-0.29, 9.42],
      [-0.04, 14.83],
      [0.34, 21.61],
      [-0.31, 22.52],
    ]) {
      for (const j of [0, 1])
        band(f, w * u + j * 0.211, y + j * 0.246, 0.062, 0.63 + j * 0.16, 0.247, 0xaf8867)
    }
    row(6, w, (u) => {
      const lo = g(u)
      ledge(f, u, lo + 0.192, 1.097, w / 6, 0.717, 0.273, 0x86786b, 22)
      ledge(f, u, lo + 0.572, 1.132, w / 6, 0.061, 0.364, 0xb8a894)
      band(f, u, lo + 1.792, 0.867, w / 6, 0.074, 0xc9c1aa)
    })
    for (const s of sides) {
      const u = s * (w / 2 - 0.389)
      ledge(f, u, g(u) + 1.112, 0.861, 0.083, 1.566, 0.12, 0xb7a78f)
    }
    row(4, w, (u) => {
      const lo = g(u)
      ledge(f, u, (lo + base) / 2, 0.165, 0.446, base - lo + 0.065, 0.162, 0x6b5c51)
    })
    return
  }
  row(6, w, (u) => {
    const lo = g(u)
    ledge(f, u, (lo + base) / 2, 0.63, 0.511, base - lo + 0.065, 0.623, 0x716051)
  })
  const span = w / 8
  row(8, w, (u, i) => {
    for (let j = 0; j < 9; j++) {
      const y = base + j * dy
      const closed = (i * 11 + 7 * j + k) % 9 < 5
      if (closed) {
        curtain(
          f,
          u,
          y + 0.881,
          span - 0.155,
          dy - 1.083,
          0.772,
          j % 3 ? 4 : 6,
          j % 2 ? 0x99a3a1 : 0xac9d8d,
          (i + j) % 2 ? linen : lead,
        )
      } else {
        f.panel(u, y, y + dy, 0.074, span, soot, 21, 0.61)
        casement(f, u, y + 0.205, span * 0.617, dy - 0.523, 0.113, i + j, zinc)
      }
      ledge(f, u, y + 0.353, 0.949, span + 0.01, 0.891, 0.947, j % 2 ? 0xc59069 : 0xd4a581, 1)
      if (i % 2 === 0 || closed) ledge(f, u - span / 2 + 0.082, y + dy * 0.5, 0.91, 0.149, dy, 0.892, buff)
      if (!closed && (j * 3 + i) % 5 === 0) ac(f, u + 0.921, y + 1.376, 0.787)
    }
  })
  ledge(f, 0, h - 0.245, 1.063, w, 0.284, 1.063, 0x925f48)
}
// A thin segmental canopy. Its underside is visible from the pavement.
function hood(f, x, y, r, rise, d, col) {
  const p = (i, z, dr = 0) => [
    x + (r + dr) * Math.cos((i * Math.PI) / 20),
    y + (rise + dr) * Math.sin((i * Math.PI) / 20),
    z,
  ]
  for (let i = 0; i < 20; i++) {
    const j = i + 1
    f.quad([p(i, 0.048), p(j, 0.048), p(j, d), p(i, d)], 21, col, null, 0.6)
    f.quad([p(i, d), p(j, d), p(j, d, 0.103), p(i, d, 0.103)], 21, col)
    f.quad([p(i, d, 0.103), p(j, d, 0.103), p(j, 0.048, 0.103), p(i, 0.048, 0.103)], 21, col)
    f.quad([p(i, d + 0.014), p(j, d + 0.014), p(j, d + 0.014, 0.036), p(i, d + 0.014, 0.036)], 21, iron)
  }
}
function villa(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xe0b782, 21)
  const level = h - 3.549
  for (const s of sides) {
    const u = w * 0.306 * s
    casement(f, u, 0.649, 1.89, 2.12, 0.101, 4, linen)
    row(10, 1.91, (x) => band(f, x, 1.708, 0.198, 0.035, 2.21, lead), u)
    for (const a of [1.048, 2.542]) band(f, u, a, 0.214, 2.02, 0.053, lead)
    const radius = w * 0.177
    f.panel(u, level, level + 2.822, 0.052, radius * 2, 0xc19268, 21, 0.75)
    ledge(f, u, level - 0.066, 1.359, radius * 2 + 0.215, 0.23, 1.36, 0xb88661)
    casement(f, u, level + 0.109, 1.82, 2.311, 0.119, 6, linen)
    topRail(f, u, level + 0.043, 1.273, radius * 2, lead)
    for (const a of sides)
      ledge(f, u + a * (radius + 0.039), level + 0.777, 1.358, 0.105, 1.592, 1.348, 0xe2bd8e)
    hood(f, u, level + 1.569, radius, 1.754, 1.387, 0xe4c69c)
    casement(f, s * 0.432, level + 0.572, 0.534, 1.711, 0.084, 2, linen)
  }
  opening(f, 0, 0.003, 1.942, 1.064, 0.976, 0.35, 0.124, 0xbe9164, 0.29)
  ledge(f, 0, 1.06, 0.109, 1.39, 2.181, 0.039, 0xa9632f)
  for (const s of sides)
    for (let j = 0; j < 2; j++) band(f, s * 0.344, 0.608 + 0.923 * j, 0.156, 0.517, 0.789, 0x90542e)
  hood(f, 0, 2.555, 1.293, 0.88, 1.585, 0x643f31)
  for (let i = 0; i < 6; i++) {
    const low = g(0) - 0.089,
      high = 0.069 + (g(0) * i) / 6
    ledge(f, 0, (low + high) / 2, 0.31 + i * 0.273, 1.971, high - low, 0.287, 0x796c63, 22)
  }
  const fence = 2.24
  const base = g(0)
  row(16, 2.689, (x) => band(f, x, base + 1.121, fence, 0.037, 2.298, iron))
  for (const y of [0.071, 0.218, 1.781, 2.041]) band(f, 0, base + y, fence + 0.026, 2.743, 0.059, lead)
  for (const s of sides) ledge(f, 0.043 * s, base + 1.055, fence + 0.041, 0.068, 2.13, 0.096, lead)
  for (const s of sides) {
    const span = w / 2 - 1.351,
      u = s * (w / 2 - span / 2)
    const foot = Math.min(g(u), g((s * w) / 2))
    ledge(f, u, foot + 0.295, fence, span, 1.032, 0.27, zinc, 22)
    row(Math.ceil(span / 0.165), span, (x) => band(f, x, foot + 1.482, fence, 0.033, 1.507, lead), u)
    for (const y of [0.84, 1.85, 1.99]) band(f, u, foot + y, fence + 0.02, span, 0.067, lead)
    for (const t of sides)
      ledge(f, u + (t * (span - 0.227)) / 2, foot + 1.107, fence + 0.111, 0.307, 2.474, 0.404, zinc, 22)
  }
}
function pairHouse(b, k, f, w, h, g) {
  const blue = b.id === 457736523
  wall(f, w, h, g, blue ? 0xc8906e : 0xcebaa2, blue ? 1 : 21)
  for (let j = 0; j < 3; j++) {
    const y = h - 3.272 * (3 - j) - 0.21
    if (!blue && j === 2) {
      curtain(f, 0, y + 0.592, w - 0.476, 2.376, 0.413, 6, 0xabbac0, linen)
      for (let q = 0; q < 4; q++) band(f, 0, y + 0.097 + 0.135 * q, 0.375, w, 0.122, 0xd3d2cb)
      continue
    }
    const n = blue ? 6 : 3
    row(n, w, (x, i) => {
      const balcony = blue && j === 2 && (i === 0 || i === 4)
      if (blue && j === 2 && i === 5) {
        curtain(f, x, y + 0.098, w / n - 0.249, 2.73, 0.852, 3, 0x818780, 0x80624c)
        return
      }
      const pane = blue ? 1.115 : 1.88
      casement(
        f,
        x,
        y + (balcony ? 0.08 : 0.625),
        pane,
        balcony ? 2.552 : 1.915,
        0.102,
        i + j,
        blue ? 0x8b6550 : linen,
      )
      if (balcony) {
        ledge(f, x, y - 0.035, 1.026, 2.699, 0.128, 1.023, 0x695347)
        topRail(f, x, y, 1.012, 2.635, 0x453a32)
      }
    })
  }
  if (blue) {
    ledge(f, -w * 0.164, h * 0.5, 0.244, 0.098, h, 0.143, 0x675442)
    vines(f, w * 0.31, h - 0.776, 5.667, 1.171, 3)
  }
}
// Closely spaced sash windows, diamond grilles, canopies and service doors.
// The exact pattern beyond the garden walls is an interpretation.
function lowerHouse(b, k, f, w, h, g, busy) {
  const service = b.id === 991084221
  wall(f, w, h, g, service ? 0xc9b69b : 0xd0ae8a, 21)
  if (service) {
    const floor = g(-w * 0.246)
    const u = -w * 0.246
    ledge(f, u, floor + 1.216, 0.128, 2.837, 2.662, 0.129, 0xdfd4c6)
    for (const s of sides) {
      const x = u + s * 0.552
      band(f, x, floor + 1.191, 0.16, 1.084, 2.397, s > 0 ? 0x306574 : 0x215880)
      f.panel(x, floor + 1.203, floor + 2.194, 0.188, 0.472, 0x879ba3, 9)
      row(4, 0.494, (a) => band(f, a, floor + 1.694, 0.201, 0.029, 1.049, lead), x)
      for (let j = 0; j < (s === 1 ? 91 : 12); j++) {
        const t = ((j * 23) % 97) / 97,
          r = ((j * 37) % 89) / 89
        if (r > 0.49 && r < 0.94 && t > 0.218 && t < 0.763) continue
        band(
          f,
          x + 0.942 * (t - 0.5),
          floor + 0.096 + 2.202 * r,
          0.191,
          0.086,
          0.084,
          j % 3 ? 0xfff1db : 0xe6cc78,
        )
      }
    }
    if (!busy(w * 0.189, 1.949)) {
      const x = w * 0.189
      ledge(f, x, g(x) + 1.201, 0.143, 4.301, 2.659, 0.138, 0x8c908f)
      for (let i = 0; i < 21; i++) band(f, x, g(x) + 0.126 * i, 0.159, 4.288, 0.023, 0xbfbab2)
    }
  }
  const y = h - 2.903
  row(3, w - 0.425, (x, i) => {
    if (service) {
      casement(f, x, y + 0.098, 1.78, 2.109, 0.12, i, linen)
      return
    }
    opening(f, x, y, y + 1.592, 0.629, 0.586, 0.195, 0.084, linen, 0.134)
    casement(f, x, y, 1.212, 1.54, 0.079, i, linen)
    for (let a = 1; a < 8; a++) {
      const angle = (Math.PI * a) / 8
      const pt = (t, r) => [x + Math.cos(t) * r, y + 1.591 + Math.sin(t) * r, 0.203]
      f.quad(
        [pt(angle - 0.04, 0.584), pt(angle + 0.04, 0.584), pt(angle + 0.16, 0.041), pt(angle - 0.16, 0.041)],
        21,
        linen,
      )
    }
    if (!busy(x, 0.946)) casement(f, x, g(x) + 0.91, 1.454, 1.949, 0.081, i + 3, lead)
  })
  if (!service) vines(f, 0, 2.963, w - 0.14, 0.651, 18)
}
export function assemblyStudy({ id }, k) {
  switch (id) {
    case 168365221:
      if (k === 1 || k === 2) return supermarket
      break
    case 542146079:
      if (k === 22 || k === 23 || k === 24) return lobbyReturn
      if (k === 20 || k === 21 || k === 26) return crescent
      break
    case 82681437:
      if (k <= 2) return slab
      break
    case 503513249:
      if (k === 3) return villa
      break
    case 457736523:
      if (k === 1) return pairHouse
      break
    case 326693266:
      if (k === 3) return pairHouse
      break
    case 991084221:
      if (k === 1) return lowerHouse
      break
    case 464565689:
      if (k === 3) return lowerHouse
      break
    default:
      return junctionStudy(id, k)
  }
}
// The street meets Paronyan opposite two slab ends. End views show just
// one vertical strip of windows. Every loggia faces one of the long sides.
function panelFlats(b, k, f, w, h, g, busy) {
  const canopy = b.id === 49735123,
    end = w < 20
  const paint = canopy ? 0xc4ae92 : 0xb49d87,
    brown = 0x956f5f
  const base = h - 9 * 3.22 - 0.345
  wall(f, w, h, g, paint, 27.2)
  f.panel(0, Math.min(g(-w * 0.5), g(w * 0.5)) - 0.29, base, 0.075, w, 0x78675e, 22)
  if (end) {
    const offset = w * (canopy ? -0.075 : 0.117)
    ledge(f, offset, (base + h) / 2, 0.083, 3.88, h - base, 0.079, brown, 1)
    for (let j = 0; j < 9; j++) {
      const y = base + j * 3.22
      band(f, 0, y, 0.1, w, 0.038, 0x93826f)
      for (const s of sides) {
        const x = offset + s * 1.901
        band(f, x, y + 1.61, 0.105, 0.056, 3.22, zinc)
        if (j % 3 === 1 && s === 1 && !canopy) continue
        const u = offset + s * 0.695
        casement(f, u, y + 0.801, 1.023, 1.548, 0.129, j, s === 1 && j % 2 ? lead : linen, 0x918c87)
      }
      if (j === 2 || j === 6) ac(f, offset + 1.15, y + 0.231)
    }
    for (const u of [-0.469, -0.275, 0.284, 0.469]) band(f, u * w, h / 2, 0.115, 0.049, h, 0x96816e)
    for (const s of sides) ledge(f, s * (w / 2 - 0.171), h / 2, 0.254, 0.111, h, 0.148, zinc)
    if (canopy && k === 0) {
      curtain(f, 0, h + 0.091, w - 0.78, 1.698, 0.204, 9, 0x798587)
      ledge(f, 0, h + 1.942, 0.933, w + 0.372, 0.252, 1.978, 0x4e5a56)
    }
    return
  }
  const units = canopy ? 8 : 9
  const span = (w - 0.31) / units
  row(units, w - 0.31, (u, i) => {
    const seed = (canopy ? 7 : 2) + 13 * i
    for (let j = 0; j < 9; j++) {
      const y = base + j * 3.22,
        code = (seed + 11 * j + 17 * i * j) % 19
      if (!j && busy(u, span * 0.412)) continue
      if (i === Math.floor(units / 2)) {
        ledge(f, u, y + 1.61, 0.781, span, 3.23, 0.746, brown, 27.2)
        casement(f, u, y + 0.367, 1.749, 1.856, 0.801, i + j, zinc, 0x858d90)
        continue
      }
      const d = [0.761, 0.96, 1.243, 1.301, 0.99][code % 5]
      if (code === 0 || code === 3) {
        f.panel(u, y + 0.046, y + 3.12, 0.068, span, 0x282728, 21)
        casement(f, u, y + 0.21, span * 0.693, 2.357, 0.12, code, linen)
        topRail(f, u, y + 0.1, 1.18, span - 0.133)
      } else {
        const c = [0x978578, 0xb79883, 0x9f675a, 0xbcb2a1, 0xc2b7a0, 0xae9386][code % 6]
        ledge(f, u, y + 1.61, d, span - 0.024, 3.186, d - 0.026, c, code % 4 === 0 ? 1 : 21)
        const pane = code % 4 === 0 ? 2 : code % 2 === 0 ? 4 : 6
        curtain(
          f,
          u,
          y + 0.927,
          span - (pane === 2 ? 1.29 : 0.315),
          1.817,
          d + 0.106,
          pane,
          code % 2 ? 0x8a9599 : 0x9e9c94,
          code % 3 ? linen : lead,
        )
        if (code % 5 === 1) ac(f, u + span * 0.281, y + 0.445, d + 0.504)
      }
      ledge(f, u, y + 0.071, 1.398, span, 0.159, 1.378, zinc)
    }
    if (i % 3 === 0) ledge(f, u - span * 0.5, base + 14.631, 1.365, 0.137, 29.31, 1.353, brown)
    if ((i === 0 || i === units - 1) && !canopy) {
      ledge(f, u, h + 0.496, 0.758, span, 0.949, 0.833, zinc)
      ledge(f, u, h + 1.021, 1.019, span + 0.142, 0.123, 1.281, lead)
    }
  })
}
// Front triangle, rake boards and two sloping metal sheets, all attached
// to a local wall frame. The shorter ridge dies into the main roof.
function peak(f, x, y, half, rise, run, wall, roof) {
  const p = (s, d, t = 0) => [x + s * half, y + (s ? 0 : rise) + t, d]
  const front = 0.309
  f.quad([p(-1, front), p(1, front), p(0, front), p(0, front)], 21, wall)
  for (const s of sides) {
    f.quad([p(s, -run), p(s, 0.573), p(0, 0.573), p(0, -run)], 21, roof)
    f.quad([p(s, 0.585, -0.126), p(0, 0.585, -0.126), p(0, 0.585, 0.049), p(s, 0.585, 0.049)], 21, iron)
    f.quad([p(s, 0.589, -0.157), p(0, 0.589, -0.157), p(0, 0.589, -0.112), p(s, 0.589, -0.112)], 21, wall)
  }
}
function yellow(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xe5b457, 21)
  const front = k === 0,
    x = front ? -w * 0.213 : w * 0.218,
    high = h + 0.104
  ledge(f, 0, h - 0.106, 0.435, w, 0.195, 0.424, 0x8a4330)
  for (const s of sides) ledge(f, s * (w * 0.5 - 0.114), h / 2, 0.202, 0.117, h, 0.184, 0x62382e)
  peak(f, x, high - 0.112, 3.347, 3.61, front ? 5.06 : 4.968, 0xf0bc5d, 0x973c2b)
  ledge(f, x, h - 0.061, 0.331, 6.637, 0.228, 0.338, 0xe6b45e)
  casement(f, x, h + 0.681, 1.146, 1.527, 0.412, 2, linen, 0x94b0bd)
  row(5, w - 0.52, (u, i) => {
    casement(f, u, h - 2.761, 1.131, 2.112, 0.142, i, linen)
    if (!i && front) doors(f, u, g(u), 2.712, 1.866, 0x6d4933, 10)
    else casement(f, u, 0.831, 1.131, 1.911, 0.104, 4 + i, linen)
  })
  vines(f, 0, 3.389, w - 0.859, 0.499, 7)
}
function hall(b, k, f, w, h, g) {
  const facade = k === 3
  wall(f, w, h, g, 0xcac2a9, 21)
  if (facade) {
    peak(f, 0, h, w * 0.5 + 0.085, 1.819, 14.085, 0xb9bcbf, 0x9a998c)
    for (const s of sides) doors(f, s * w * 0.307, g(s * w * 0.307) + 0.638, 2.825, w * 0.301, linen, 10)
    doors(f, 0, g(0), 2.811, w * 0.265, zinc, 9)
    ledge(f, 0, h - 1.09, 0.351, w, 2.215, 0.35, 0xb8bbba)
    for (let j = -2; j <= 2; j++) band(f, j * w * 0.189, h - 1.11, 0.371, 0.022, 2.143, zinc)
    ledge(f, 0, 2.871, 0.568, w + 0.197, 0.13, 0.577, iron)
    return
  }
  // The vented side wall and the closed lower panels seen from Paronyan.
  row(11, w - 0.202, (u, i) => {
    band(f, u, 1.409, 0.118, w / 11 - 0.069, 2.251, 0xc5c7bf)
    for (let j = 0; j < 4; j++) {
      for (const a of sides) band(f, u + a * 0.261, 2.987 + j * 0.451, 0.136, 0.308, 0.233, 0x665c50)
    }
    if (!i || i === 10) ledge(f, u, h / 2, 0.209, 0.194, h, 0.192, 0x8c7663)
  })
  ledge(f, 0, h, 0.42, w, 0.142, 0.468, lead)
}
function sideShop(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xd5c7ad, 21)
  if (b.id === 1195288868) {
    if (k === 3) {
      const a = w / 2
      // The sheet leans against the neighbouring gable rather than peaking.
      f.quad(
        [
          [-a, h, 0.352],
          [a, h + 1.16, 0.352],
          [a, h + 1.16, -10.144],
          [-a, h, -10.144],
        ],
        21,
        0x866152,
      )
      row(17, w, (u) => {
        const y = h + 0.033 + 1.16 * (u / w + 0.5)
        f.quad(
          [
            [u, y, 0.358],
            [u + 0.054, y, 0.358],
            [u + 0.054, y, -10.144],
            [u, y, -10.144],
          ],
          21,
          0x684133,
        )
      })
      f.quad(
        [
          [-a, h, 0.339],
          [a, h, 0.339],
          [a, h + 1.151, 0.339],
          [-a, h, 0.339],
        ],
        21,
        iron,
      )
    }
    f.panel(0, g(0) - 0.166, h, 0.121, w, 0x998778, 22)
    ledge(f, 0, h - 0.133, 0.359, w, 0.21, 0.332, 0x886d5a)
    band(f, 0, h - 0.248, 0.371, w, 0.054, iron)
    return
  }
  if (b.id === 471201614) {
    if (k !== 3) {
      row(3, w - 1.2, (x, i) => casement(f, x, 1.479, 0.776, 0.967, 0.128, i, lead))
      return
    }
    ledge(f, 0, 1.413, 0.126, w, 3.114, 0.095, 0x744135)
    for (let j = 0; j < 14; j++) band(f, 0, 0.117 + 0.204 * j, 0.139, w, 0.035, 0x592f2a)
    row(4, w - 0.431, (x, i) => {
      if (i === 2) doors(f, x, g(x), 2.501, 1.212, 0x58291c, 11)
      else casement(f, x, 0.711, 1.162, 1.724, 0.172, i, 0x4a261f, 0xada893)
    })
    ledge(f, 0, h - 0.512, 0.506, w + 0.152, 1.357, 0.531, 0xabb0b1)
    ledge(f, 0, h - 1.264, 0.571, w + 0.211, 0.152, 0.551, 0x523631)
  } else if (b.id === 1195288872) {
    const count = k === 3 ? 3 : 8
    row(count, w - 0.445, (u, i) => casement(f, u, 0.687, k === 3 ? 1.612 : 2.286, 1.864, 0.128, i, linen))
    ledge(f, 0, h - 0.154, 0.412, w + 0.068, 0.337, 0.43, 0xbb6e51)
  } else if (b.id === 1195288871 && k === 3) {
    f.panel(0, g(-w / 2) - 0.25, h, 0.079, w, 0x302b2b, 21)
    row(22, w, (u, i) => band(f, u, 1.066, 0.155, 0.062, 2.127, i % 3 ? lead : zinc))
    peak(f, 0, h, w * 0.5 + 0.083, 0.925, 2.876, 0xe2ddcb, 0xa09986)
    for (const s of sides) ledge(f, s * (w / 2 - 0.227), h / 2, 0.435, 0.436, h + 0.22, 0.435, 0xe2ddcb, 1)
    ledge(f, 0, h - 0.147, 0.488, w, 0.196, 0.486, linen)
  } else {
    row(3, w - 0.4, (x, i) => casement(f, x, 0.756, 1.514, 1.988, 0.123, i, lead, 0x909da3))
  }
}
function edu(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xc7ae92)
  const count = k === 5 ? 4 : 3
  curtain(f, 0, h - 4.157, w - 0.121, 2.733, 0.706, count, 0x97adb8, 0xbbb6aa)
  ledge(f, 0, h - 0.744, 0.757, w + 0.056, 1.542, 0.742, 0xc2ab91, 1)
  ledge(f, 0, h - 4.163, 0.806, w + 0.058, 0.222, 0.783, zinc)
  row(count, w, (x, i) => doors(f, x, g(x), h - 4.583, w / count - 0.084, iron, i === 0 ? 12 : 10))
  if (k === 5) {
    for (let i = 0; i < 6; i++) {
      ledge(f, -0.453, 0.061 - i * 0.131, 0.28 + i * 0.259, w * 0.659, 0.145, 0.273, zinc, 22)
    }
    topRail(f, 0.106 - w * 0.373, g(0), 0.482, w * 0.191)
  }
}
// A pale office wing behind the low roof and fence. Keep the mapped
// storeys. Only the lower part is visible through the entrance in July.
function frikWing(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xe9d8be, 27.2)
  const bayCount = Math.max(1, Math.floor(w / 2.57))
  const level = (h - 0.531) / 5
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.123, 0.47, 0.095, w, 0xb19d86, 22)
  row(bayCount, w, (x, i) => {
    for (let j = 0; j < 5; j++) {
      const y = level * j + 0.849
      const span = Math.min(1.41, w / bayCount - 0.505)
      f.panel(x, y, y + 1.871, 0.14, span, 0x637676, 7 + ((i + j) % 3), 0.615)
      for (const s of sides) band(f, x + s * span * 0.48, y + 0.939, 0.176, 0.077, 1.91, linen)
      band(f, x, y + 1.411, 0.181, span, 0.056, linen)
      ledge(f, x, y, 0.267, span + 0.177, 0.096, 0.267, 0xc4ad95)
    }
  })
  ledge(f, 0, h - 0.209, 0.42, w + 0.067, 0.314, 0.426, 0xb36a42)
}
function junctionStudy(id, k) {
  switch (id) {
    case 49735106:
    case 49735123:
      return panelFlats
    case 133142439:
      if (k === 0 || k === 3) return yellow
      break
    case 367801222:
      if (k === 3 || k === 0) return hall
      break
    case 471190331:
      if (k >= 14) return frikWing
      break
    case 471201614:
      if (k === 3 || k === 0) return sideShop
      break
    case 1195288871:
    case 1195288872:
      if (k === 3 || k === 0) return sideShop
      break
    case 1195288868:
      return sideShop
    case 1195288869:
      if (k === 5) return sideShop
      break
    case 563581290:
      if (k === 4 || k === 5) return edu
      break
  }
}
