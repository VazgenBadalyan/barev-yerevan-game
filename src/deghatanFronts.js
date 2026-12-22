// Deghatan and Mher Mkrtchyan. Keep the windows, relief and railings in
// the streamed masonry batches. The pavement sets the feet of each wall.
import { band, ledge, casement, row, sides } from './amiryanStone.js'
import { lattice, ac } from './amiryanWest.js'
import { ribbon } from './saryanFronts.js'

const soot = 0x29272a,
  bronze = 0x93613c,
  graphite = 0x89837c,
  charcoal = 0xa8a19b,
  metal = 0x535760,
  pale = 0xc6b7a9
function skin(f, w, h, grade, col, kind = 1) {
  f.panel(0, Math.min(0, ...[-0.5, 0, 0.5].map((t) => grade(t * w))) - 0.85, h, 0.029, w, col, kind)
}
function fanlight(f, x, base, y, r, z, frame) {
  const node = (a, d, depth) => [x + d * Math.cos(a), y + d * Math.sin(a), depth]
  const n = 12
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n
    f.quad([node(a, r, z), node(b, r, z), [x, y, z], [x, y, z]], 21, 0x413e40, null, 0.73)
    f.quad([node(a, r, z), node(a, r, z + 0.123), node(b, r, z + 0.123), node(b, r, z)], 21, soot)
    const s = i === 5 || i === 6 ? 0.195 : 0.145
    f.quad(
      [node(a, r, z + 0.123), node(a, r + s, z + 0.123), node(b, r + s, z + 0.123), node(b, r, z + 0.123)],
      22,
      i % 2 ? charcoal : 0x69615e,
    )
  }
  ribbon(f, x, base, y, z + 0.008, 2 * r, 2, frame, 0x886f56, 9)
  band(f, x, y, z + 0.085, r * 2 + 0.036, 0.112, frame)
}
function carvedWall(b, k, f, w, h, grade) {
  skin(f, w, h, grade, charcoal, 22)
  // The two end bays project slightly and have pairs of narrow doors on
  // the iron balconies. Five taller windows sit between them.
  const u = 0.59 * w,
    a = (u + w) * 0.25,
    d = (w - u) / 2,
    top = h - 4.61
  f.panel(0, -0.33, 1.42, 0.054, w, graphite, 22)
  for (const y of [1.397, 4.6, 4.88, top - 0.46, top, h - 2.32, h - 0.12]) {
    const deep = y === top
    ledge(
      f,
      0,
      y,
      deep ? 0.62 : 0.355,
      w + 0.09,
      deep ? 0.231 : 0.134,
      deep ? 0.63 : 0.37,
      y === 1.397 ? 0x898177 : graphite,
      22,
    )
  }
  row(
    5,
    u,
    (x, i) => {
      const r = u * 0.059
      ribbon(f, x, 1.63, 3.942, 0.083, 2 * r, 2, 0xbc8343, 0x8c7856, 6 + i)
      band(f, x, 4.064, 0.139, 2 * r + 0.203, 0.175, soot)
      f.panel(x, 0.31, 1.064, 0.093, r * 1.94, soot, 21)
      row(7, 2 * r, (q) => f.panel(q, 0.293, 1.08, 0.129, 0.031, 0x917561, 21), x)
      fanlight(f, x, 5.728, top - 1.65, r, 0.103, bronze)
      f.panel(x, 5.035, 5.49, 0.117, 2 * r, soot, 21)
      row(6, 2 * r, (q) => band(f, q, 5.268, 0.163, 0.149, 0.286, 0x948679), x)
      casement(f, x, top + 0.65, 1.19, 1.24, 0.088, i + 3, bronze)
      ribbon(f, x, h - 1.98, h - 0.535, 0.09, 1.21, 2, bronze, 0xc7ac89)
    },
    0,
  )
  for (const s of sides) {
    const x = a * s
    ledge(f, x, top * 0.5, 0.195, d, top, 0.196, graphite, 22)
    if (s < 0) {
      f.panel(x, -0.21, 3.57, 0.222, d - 0.68, 0x302c33, 21)
      for (let i = 0; i < 24; i++) band(f, x, 0.04 + i * 0.14, 0.237, d - 0.81, 0.085, 0x524748)
    } else {
      ledge(f, x, 1.837, 0.266, d - 0.68, 3.638, 0.18, 0x605859, 22)
      f.panel(x, 2.05, 3.41, 0.31, d - 1.3, soot, 21)
      for (let j = 0; j < 8; j++) band(f, x, 2.166 + j * 0.156, 0.321, d - 1.55, 0.064, graphite)
    }
    for (const side of sides) {
      fanlight(f, x + side * 0.674, 5.067, top - 1.65, 0.497, 0.27, bronze)
      fanlight(f, x + side * 0.674, top + 0.573, top + 1.492, 0.439, 0.148, bronze)
    }
    lattice(f, x, 5.082, d - 0.268, 1.081, 0x343736)
    ribbon(f, x, h - 1.99, h - 0.594, 0.12, d - 1.108, 3, bronze, 0xad9578)
    for (let i = 0; i < 18; i++)
      for (const side of sides) {
        const y = 5.133 + i * 0.198
        if (y < top - 0.56) band(f, x + side * (d / 2 - 0.18), y, 0.292, 0.352, 0.12, 0x746966)
      }
  }
  row(6, u * 1.2, (x) => {
    for (let j = 0; j < 10; j++) band(f, x, 5.21 + j * 0.315, 0.273, 0.358, 0.189, 0x706967)
  })
  row(39, w, (x) => ledge(f, x, top - 0.251, 0.476, 0.23, 0.295, 0.43, 0x706761, 22))
}

// The July 2024 view shows a blue covering across the middle bays.
// Keep its seams, with the smaller clerestories still visible above.
function blueWing(b, k, f, w, h, grade, busy) {
  const clay = 0xb14c35,
    blue = 0x245273,
    panel = 0x234f6e,
    ink = 0x203448
  skin(f, w, h, grade, clay, 0)
  const span = w - 5.36
  f.panel(0, -0.42, 3.05, 0.086, w, ink, 22)
  row(9, span, (x, i) => {
    ribbon(f, x, 0.18, 2.49, 0.12, span / 9 - 0.33, 3, metal, 0x496e87, 8 + (i % 4))
    ledge(f, x, h - 0.61, 0.63, span / 9 - 0.38, 1.63, 0.614, 0x965642, 0)
    ribbon(f, x, h - 1.47, h - 0.15, 0.652, span / 9 - 0.76, 2, 0x655347, 0x6e97a7)
  })
  row(13, span, (x, i) => {
    for (let j = 0; j < 3; j++) {
      const bottom = 3.18 + ((h - 4.5) * j) / 3
      f.panel(
        x,
        bottom,
        bottom + (h - 4.5) / 3,
        0.437,
        span / 13,
        (j * 2 + i) % 4 === 0 ? 0x295776 : i % 3 ? blue : panel,
        21,
        0.82 + 0.048 * j,
      )
    }
    for (let j = 1; j < 3; j++) band(f, x, 3.18 + ((h - 4.5) * j) / 3, 0.451, span / 13, 0.023, 0x183954)
    f.panel(x - span / 26, 3.15, h - 1.32, 0.451, 0.056, ink, 21)
  })
  ledge(f, 0, 3.048, 0.46, span + 0.08, 0.263, 0.47, metal)
  for (const s of sides) {
    const x = s * (span * 0.5 + 1.34)
    for (let j = 0; j < 3; j++)
      ledge(f, x, h / 2, 0.37 + 0.146 * j, 2.665 - j * 0.48, h - 0.22, 0.28, clay, 0)
    for (const y of [6.304, 9.905]) ribbon(f, x, y, y + 1.803, 0.694, 0.62, 1, 0x803421, 0x9eb4b9)
    ribbon(f, x, 2.34, 4.93, 0.713, 1.783, 2, metal, 0xb7b9b7)
    ledge(f, x, 5.13, 1.813, 2.518, 0.139, 1.46, 0x7896a1)
    if (!busy(x, 1.25)) {
      for (let j = 0; j < 12; j++) {
        const depth = 3.11 - j * 0.205
        ledge(f, x, 0.099 + j * 0.193, depth, 2.65, 0.195, depth - 0.26, 0xb7aa99)
      }
      for (const u of sides) {
        const xx = x + 1.27 * u
        for (let j = 0; j < 4; j++)
          f.panel(xx, 0.14 + j * 0.693, 1.024 + j * 0.693, 3.015 - j * 0.764, 0.073, metal, 21)
        for (const y of [0.611, 1.015])
          f.quad(
            [
              [xx, y, 3.11],
              [xx, y + 2.204, 0.626],
              [xx, y + 2.286, 0.626],
              [xx, y + 0.082, 3.11],
            ],
            21,
            metal,
          )
      }
    }
  }
}
function stoneFins(b, k, f, w, h, grade) {
  skin(f, w, h, grade, graphite, 22)
  const n = 24,
    span = w / n,
    sand = 0xd4bb95,
    smoke = 0x708198
  // Broad vertical fins run past the eaves. The canopy only spans the
  // recessed central doors, with taller glazed strips flanking them.
  row(n, w, (x, i) => {
    const door = i >= 9 && i <= 14
    const low = door ? 4.87 : 0.68
    ribbon(f, x, low, h - 0.287, 0.09, span - 0.88, 1, 0x323843, smoke, 8 + (i % 4))
    const cols = door ? 11 : 14
    for (let j = 1; j < cols; j++) {
      const y = low + ((h - low - 0.256) * j) / cols
      band(f, x, y, 0.194, span - 0.82, j % 2 ? 0.062 : 0.152, 0x383b42)
    }
    const l = door ? 4.99 : 0.044
    ledge(f, x - span / 2, (l + h + 0.464) * 0.5, 0.825, 1.117, h - l + 0.464, 0.855, sand, 1)
    if (door) {
      f.panel(x, 0, 4.79, 0.213, span, sand, 1)
      ribbon(f, x, 0.528, 3.87, 0.248, 1.943, 2, 0x73412e, 0x65676c)
      for (const u of sides) ledge(f, x + span * 0.5 * u, 2.613, 0.884, 0.462, 4.63, 0.847, 0xdccbaf, 1)
      band(f, x, 0.98, 0.419, 1.958, 0.805, 0x64412e)
    }
  })
  ledge(f, w / 2 - 0.19, h * 0.5, 0.825, 0.365, h + 0.381, 0.855, sand, 1)
  ledge(f, 0, 4.877, 2.139, span * 6 + 0.8, 0.263, 2.119, 0xe2d6b8)
  for (let j = 0; j < 3; j++)
    ledge(f, 0, 0.094 + j * 0.163, 1.338 - j * 0.283, span * 6 + 0.6, 0.168, 1.328 - j * 0.283, 0xa2988a)
}

function roundedPier(f, x, w, h) {
  const p = (a, y) => [x + Math.sin(a) * w * 0.5, y, 0.08 + 0.893 * Math.cos(a)]
  for (let j = 0; j < 10; j++) {
    const a = (j / 10 - 0.5) * Math.PI,
      b = a + Math.PI * 0.1
    f.quad([p(a, 0.034), p(b, 0.034), p(b, h), p(a, h)], 1, 0xc6bdb1, null, 0.75 + 0.183 * Math.cos(a))
    f.quad([p(a, h), p(b, h), [x, h, 0.082], [x, h, 0.082]], 21, 0xb6a697)
  }
}
// The paired office wings have different ends on the street and the lane.
function offices(b, k, f, w, h, grade) {
  const main = k === 10,
    end = k === 0,
    cap = 0xbaaba2
  const tower = main || end ? 3.29 : 2.38
  skin(f, w, h, grade, cap, 1)
  roundedPier(f, (end ? -1 : 1) * (tower * 0.5 - w / 2), tower, h + 0.68)
  const u = w - tower
  const span = u / 5,
    centre = tower / 2
  for (let j = 0; j < 8; j++) {
    const y = 0.18 + ((h - 0.21) * j) / 8,
      top = 0.18 + ((h - 0.21) * (j + 1)) / 8
    if (end) {
      for (let i = 0; i < 4; i++) {
        const x = -tower * 0.5 + (u * (i - 1.5)) / 4
        ribbon(f, x, y + 1.21, top - 0.436, 0.16, u * 0.25 - 0.23, 5, metal, 0x8e9491, 7 + (j % 4))
        if (j > 0 && (i + 2 * j) % 3 !== 2) ac(f, x + 0.5, y + 0.87, 0.63)
      }
      if (j) {
        ledge(f, 1.1 - w * 0.5, y + 0.494, 0.45, 2.19, 0.986, 0.419, 0xb09884, 1)
        ac(f, 1.34 - w * 0.5, y + 0.564, 0.99)
      }
      continue
    }
    row(
      5,
      u,
      (x, i) => {
        const lintel = (i + j) % 3 === 0 ? 0xaea598 : cap
        ribbon(
          f,
          x,
          y + (j ? 0.84 : 0.05),
          top - 0.165,
          0.137,
          span - 0.197,
          4,
          metal,
          j === 7 ? 0x7095a4 : 0x8e8980,
          9 + (i % 3),
        )
        ledge(f, x, top - 0.055, 0.272, span, 0.158, 0.239, graphite)
        if (j > 0) {
          f.panel(x, y + 0.027, y + 0.722, 0.128, span - 0.07, lintel, 1)
          if ((j * 2 + i * 3) % 7 < 3) ac(f, x - span * 0.261, y + 0.422, 0.601)
        }
        if (j > 1 && j < 7) f.panel(x - span * 0.5, y + 0.096, top - 0.101, 0.24, 0.085, metal, 21)
      },
      centre,
    )
  }
  if (main) {
    const x = -w * 0.175,
      span = 5.212
    ribbon(f, x, 0.822, 3.398, 0.369, span, 4, 0xd1cebf)
    for (let j = 0; j < 5; j++)
      ledge(f, x, 0.114 + j * 0.171, 1.99 - j * 0.328, span + 0.08, 0.18, 1.87 - j * 0.328, pale)
    for (let j = 0; j < 3; j++)
      ledge(
        f,
        x + j * 0.038,
        3.51 + j * 0.067,
        0.625 + 0.127 * j,
        span + 0.48,
        0.12,
        0.616 + j * 0.124,
        metal,
      )
  }
}
function awning(f, x, w, front, back, depth, tone) {
  f.quad(
    [
      [x - w / 2, front, depth],
      [x + w / 2, front, depth],
      [x + w / 2, back, 0.055],
      [x - w / 2, back, 0.055],
    ],
    25,
    tone,
  )
  band(f, x, front, depth + 0.033, w, 0.093, graphite)
}
function lowHouse(b, k, f, w, h, grade) {
  const door = -0.44
  skin(f, w, h, grade, 0xa78269)
  const paint = 0x967459
  ledge(f, 0, 0.219, 0.162, w, 0.4, 0.158, 0x776759, 22)
  f.panel(door, 0.154, 2.653, 0.215, 1.632, 0x5b756e, 21)
  for (const side of sides) {
    const x = door + side * 0.423
    for (let j = 0; j < 4; j++) {
      const y = 0.531 + j * 0.574
      f.quad(
        [
          [x - 0.344, y, 0.244],
          [x, y + 0.27, 0.244],
          [x + 0.344, y, 0.244],
          [x, y - 0.27, 0.244],
        ],
        21,
        0xc3ba98,
      )
    }
    f.panel(door + side * 0.854, 0.16, 2.719, 0.259, 0.116, 0x453e35, 21)
  }
  for (let x of [-4.28, 2.287, 5.488]) {
    casement(f, x, 0.914, 1.218, 1.471, 0.152, 3, 0x66412f)
    row(9, 1.385, (q) => f.panel(q, 0.81, 2.444, 0.26, 0.029, ironColour, 21), x)
    for (const y of [1.262, 1.947]) band(f, x, y, 0.269, 1.37, 0.043, ironColour)
  }
  const left = -w * 0.5,
    right = w * 0.5
  ledge(f, -2.58, 1.43, 0.975, 2.216, 2.79, 0.962, 0xd4ba93, 1)
  ribbon(f, -2.58, 1.215, 2.513, 1.011, 1.765, 3, 0x803b2b)
  ledge(f, -2.58, 0.24, 1.062, 2.357, 0.415, 1.039, graphite)
  for (let i = 0; i < 2; i++) {
    const a = i ? 2.99 : left,
      c = i ? right : -1.294
    awning(f, (a + c) / 2, c - a, 2.447, 2.966, 1.58, i ? 0xb7a488 : 0x8b4842)
    row(5, c - a, (x) => f.panel(x, 0, 2.474, 1.492, 0.063, paint, 21), (a + c) / 2)
  }
  awning(f, 0, w + 0.47, 3.619, h + 0.089, 0.812, 0x79635a)
  row(61, w, (x) => ledge(f, x, 3.497, 0.658, 0.102, 0.119, 0.64, 0x563524))
}
const ironColour = 0x3e3936

function kiosk(b, k, f, w, h, grade) {
  const beige = 0xdfc298,
    red = 0x893a30
  skin(f, w, h, grade, beige)
  f.panel(0, -0.28, 0.66, 0.05, w, 0x81675a, 22)
  row(3, w * 0.476, (x) => ribbon(f, x, 0.77, 2.417, 0.108, 1.633, 2, 0x675040, 0x9b846d, 10), -w * 0.248)
  row(2, w * 0.467, (x) => ribbon(f, x, 0.12, 2.417, 0.104, 1.778, 3, 0x64352d, 0x917265, 9), w * 0.246)
  awning(f, -w * 0.24, w * 0.52, 2.434, 2.953, 1.594, 0xd4c7af)
  awning(f, w * 0.25, w * 0.49, 2.471, 3.023, 1.349, red)
  ledge(f, 0, h - 0.141, 0.335, w + 0.17, 0.215, 0.331, red, 1)
  for (const u of [-0.463, -0.11, 0.042, 0.382]) f.panel(u * w, 0, 2.442, 1.326, 0.066, 0x593a36, 21)
}
// For each wing, the levels hidden by lower terraces need no windows.
// Column order is street, terrace face, inner wall, lower neighbour's eaves.
const wings = new Map([
  [473074138, [-1, 3, -1, 10.6]],
  [473074139, [2, 3, 0, 26.8]],
  [473074140, [0, 3, 2, 26.8]],
  [473074141, [0, 3, 2, 20.3]],
  [473074142, [2, 3, 0, 20.3]],
  [473074143, [0, 3, 2, 13.8]],
  [473074144, [2, 3, 0, 13.8]],
  [473074145, [0, -1, 2, 10.6]],
  [473074146, [1, -1, 4, 10.6]],
])
function flats(b, k, f, w, h, grade) {
  const [street, terrace, , sill] = wings.get(b.id)
  const wall = 0xd9a885,
    base = k === street ? 0 : k === terrace ? sill : 10.6
  skin(f, w, h, grade, wall)
  const levels = Math.max(1, Math.round((h - base) / 3.29))
  const n = Math.max(1, Math.floor(w / 2.64))
  for (let j = 0; j < levels; j++) {
    const lo = base + ((h - base) * j) / levels,
      hi = base + ((h - base) * (j + 1)) / levels
    row(n, w, (x, i) => {
      const balcony = k === terrace && j === 0
      const width = Math.min(w / n - 0.416, balcony ? 2.13 : 1.26)
      f.panel(x, lo + 0.32, hi - 0.31, 0.089, width, soot, 21)
      f.panel(x, lo + 0.379, hi - 0.382, 0.11, width - 0.138, 0x899ca7, 7 + ((i + j) % 4))
      if (balcony) f.panel(x, lo + 0.336, hi - 0.339, 0.12, 0.079, metal, 21)
    })
    band(f, 0, hi - 0.143, 0.091, w, 0.062, 0x996246)
  }
  if (k === terrace) {
    ledge(f, 0, base + 0.699, 0.84, w - 0.104, 0.756, 0.756, 0xb6aea0, 1)
    band(f, 0, base + 1.115, 0.899, w, 0.076, metal)
  }
  ledge(f, 0, h - 0.04, 0.149, w, 0.126, 0.163, 0xb6a591)
}
function stoneReturn(b, k, f, w, h, grade) {
  skin(f, w, h, grade, 0x958e84, 22)
  const n = Math.max(1, Math.round(w / 4.271))
  for (let j = 0; j < 4; j++) {
    const y = 1.267 + j * 3.337
    row(n, w, (x, i) => casement(f, x, y, 1.12, 1.79, 0.075, i + j, 0x6e5240, 0x8e9098))
  }
  for (const y of [1.09, 4.68, 8.841, h - 0.118]) ledge(f, 0, y, 0.21, w, 0.148, 0.218, graphite, 22)
}
export function deghatanFace({ id }, k) {
  const wing = wings.get(id)
  if (wing && (k === wing[0] || k === wing[1] || k === wing[2])) return flats
  if (id === 222273508 && k !== 2) return stoneReturn
  if (id === 222273508 && k === 2) return carvedWall
  if (id === 417303188 && k === 2) return blueWing
  if (id === 473074133 && k === 0) return stoneFins
  if (id === 474353718 && [10, 0, 9].includes(k)) return offices
  if (id === 512586143 && k === 5) return lowHouse
  if (id === 1046200650 && k === 5) return kiosk
}
