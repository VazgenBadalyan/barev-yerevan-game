// Wall numbers follow the original rings. The long theatre elevation and
// the short return meet at the high point of the foyer, at vertex zero.
// See BUZAND.md for the oblique views and which floors were obscured.
import { band, ledge, opening, row, sides, iron, linen } from './amiryanStone.js'
import { wall, curtain, doors } from './assemblyFronts.js'
import { sosId, sosSteps } from './kingPapPlan.js'

const dark = 0x26282c,
  honey = 0xeacb96,
  chalk = 0xebe1d8
const stone = 0xdbc5ad,
  bronze = 0xb69772
function windowPane(f, x, y, w, h, depth, i, tone = 0xa0b4bf) {
  f.panel(x, y - 0.067, y + h + 0.066, depth, w + 0.136, dark, 21)
  f.panel(x, y, y + h, depth + 0.018, w, tone, 6 + (i % 6), 0.78)
}
function balcony(f, x, y, w, h, i, color, depth = 0.71) {
  f.panel(x, y, y + h, 0.108, w, 0x443e3b, 21, 0.52)
  f.panel(x, y + 0.16, y + h - 0.36, 0.121, w * 0.72, 0x8195a7, 6 + (i % 6))
  ledge(f, x, y + 0.042, depth, w + 0.14, 0.206, depth - 0.019, color)
  band(f, x, y + 0.591, depth - 0.056, w - 0.09, 0.813, i % 5 === 0 ? 0x6c747a : 0x52575e)
  band(f, x, y + 1.058, depth - 0.025, w, 0.06, iron)
  for (const s of sides) band(f, x + s * w * 0.275, y + 0.578, depth - 0.035, 0.046, 0.85, iron)
}
function strip(f, x, y, w, h, n, i, depth = 0.12) {
  f.panel(x, y, y + h, depth, w, 0x8eacb8, 6 + (i % 6), 0.92)
  row(n - 1, w - w / n, (u) => band(f, u, y + h / 2, depth + 0.027, 0.055, h, dark), x)
}
// The three asymmetric openings here and six on the end were built
// differently to the architect's early drawing.
const masks = [
  [-7.21, 8.17, 1.88, 1.48],
  [-7.21, 5.84, 1.79, 1.26],
  [-4.36, 5.21, 1.46, 1.49],
  [0.25, 5.68, 2.77, 0.84],
  [3.36, 3.58, 0.91, 2.71],
  [7.49, 4.28, 1.31, 1.63],
]
function playhouse(b, k, f, w, h, g) {
  const long = k === 3
  if (k === 1 || k === 2) {
    wall(f, w, h, g, stone)
    band(f, 0, 1.07, 0.08, w, 2.72, dark)
    if (k === 1) {
      doors(f, -w * 0.29, g(-w * 0.29), 2.37, 1.97, iron, 8)
      // Fly tower on the service side, inset within the mapped roof.
      ledge(f, 4.7, h + 1.14, -2.47, 11.9, 2.32, 9.2, 0x796e65)
      ledge(f, 4.7, h + 2.33, -2.34, 12.16, 0.16, 9.46, dark)
    }
    return
  }
  const corner = long ? 1 : -1,
    half = w / 2
  const a = -half - 0.45,
    bx = half + 0.45,
    left = long ? 2.34 : 4.19,
    right = long ? 4.19 : 1.66
  const soffit = (x) => left + ((x - a) / (bx - a)) * (right - left)
  f.panel(0, -0.42, 4.23, 0.044, w, 0x211f20, 21)
  // Join the bevel and the soffit across the two faces without a gap.
  f.quad(
    [
      [a, left, 0.45],
      [bx, right, 0.45],
      [bx, h, 0.45],
      [a, h, 0.45],
    ],
    1,
    0xe2d4c6,
  )
  f.quad(
    [
      [a, left, 0.45],
      [bx, right, 0.45],
      [bx, right, 0.038],
      [a, left, 0.038],
    ],
    21,
    0x68595a,
  )
  for (const x of [a, bx])
    f.quad(
      [
        [x, soffit(x), 0.45],
        [x, h, 0.45],
        [x, h, 0],
        [x, soffit(x), 0],
      ],
      1,
      stone,
    )
  ledge(f, 0, h - 0.045, 0.49, w + 0.98, 0.108, 0.49, 0x8b7b70)
  // Shallow panel joints and splayed black reveals.
  for (let y = h - 0.87; y > 3.7; y -= 0.89) {
    const x = Math.min(bx, a + ((y - left) / (right - left)) * (bx - a))
    if (y > 4.2) band(f, 0, y, 0.456, bx - a, 0.015, 0xbfac9e)
    else if (long) band(f, (a + x) / 2, y, 0.456, x - a, 0.015, 0xbfac9e)
  }
  const windows = long
    ? [
        [9.6, 8.28, 1.37, 0.98],
        [9.67, 5.93, 2.02, 0.98],
        [12.72, 5.06, 1.17, 2.31],
      ]
    : masks
  windows.forEach(([x, y, width, height], j) => {
    ledge(f, x, y + height / 2, 0.492, width + 0.21, height + 0.23, 0.064, 0x746660)
    f.panel(x, y - 0.047, y + height + 0.06, 0.51, width + 0.105, dark, 21)
    f.panel(x, y, y + height, 0.535, width, 0x547087, j === 1 ? 29.2 : 29)
    band(f, x, y + 0.015, 0.56, width, 0.086, bronze)
  })
  const jamb = corner * (half - 4.47)
  // Glass runs back from the corner porch. Three stone treads continue around the corner.
  if (long) {
    // Continuous reflection and lights along the foyer. Only the upper
    // office and the entrance bays stay lit after the show.
    const span = 8.73
    row(
      6,
      span,
      (x, i) => {
        f.panel(x, 0.34, 3.4, 0.248, span / 6 - 0.076, 0x627588, i >= 4 ? 29.2 : 29)
        band(f, x + span / 12, 1.87, 0.265, 0.065, 3.06, dark)
      },
      5.75,
    )
    band(f, 5.75, 2.72, 0.271, span, 0.077, iron)
    ledge(f, 5.75, 0.236, 0.31, span, 0.218, 0.294, 0x25252c)
    windowPane(f, -4.4, 1.1, 0.94, 1.09, 0.067, 2)
    band(f, -7, 1.25, 0.079, 1.49, 2.15, 0xb6a383)
    f.panel(-7, 0.23, 2.26, 0.115, 1.38, 0x853434, 9)
    const pole = [
      [13.71, 4.65, 0.48],
      [13.78, 4.65, 0.48],
      [13.78, 5.58, 1.81],
      [13.71, 5.58, 1.81],
    ]
    f.quad(pole, 21, bronze)
    ;[0xcb252d, 0x254185, 0xef9e27].forEach((col, i) => {
      const y = 5.54 - i * 0.25
      f.quad(
        [
          [13.76, y, 1.8],
          [14.98, y - 0.29, 1.93],
          [14.98, y - 0.55, 1.93],
          [13.76, y - 0.26, 1.8],
        ],
        21,
        col,
      )
    })
  } else {
    row(4, 3.55, (u, i) => f.panel(u, 0.45, 3.41, 0.103, 0.862, 0x5e626a, i === 0 ? 29.2 : 29), -1.93)
    band(f, -2.1, 1.53, 0.14, 0.96, 2.12, 0x674442)
  }
  const mid = jamb + 2.24 * corner
  if (long) {
    const entry = mid - 0.78
    doors(f, entry, 0.437, 3.213, 2.43, 0x8b8377, 21)
    f.panel(entry, 0.455, 3.17, 0.109, 2.26, 0x273849, 21)
    for (const s of sides) {
      f.panel(entry + s * 0.576, 0.52, 2.62, 0.113, 1.05, 0x7896ae, 29.2)
      band(f, entry + s * 0.576, 0.586, 0.126, 1.09, 0.133, iron)
    }
    // Night programme stand in the shade of the return.
    ledge(f, mid + 0.996, 1.48, 0.313, 0.84, 2.09, 0.12, 0x654748)
    band(f, mid + 0.996, 2.2, 0.319, 0.72, 0.161, 0xc9bb98)
    for (let j = 0; j < 7; j++)
      band(f, mid + 0.996, 1.87 - j * 0.082, 0.319, 0.541 + 0.08 * Math.cos(j * 2), 0.024, 0xd3bfb7)
  } else f.panel(mid, 0.441, 3.47, 0.097, 4.36, 0x40434a, 29)
  for (const dx of [-1.26, 0, 1.26]) f.panel(mid + dx, 3.565, 3.66, 0.147, 0.45, linen, 31)
  ledge(f, corner * (half - 0.18), 2.105, 0.389, 0.37, 4.21, 0.368, dark)
  for (let j = 0; j < sosSteps.length; j++) {
    const d = sosSteps[j]
    const height = 0.146 * (3 - j)
    // Equal tread lengths on both walls, with one shared square at the turn.
    const run = 4.47 + (long ? d : 0)
    ledge(f, jamb + (corner * run) / 2, height - 0.078, d, run, 0.156, d - 0.02, 0xcebca8)
  }
}

function amiryanTower(b, k, f, w, h, g, busy) {
  const end = k === 0 || k === 2,
    front = k === 3,
    base = 3.91
  const tint = 0xd2a077,
    level = (h - base - 0.31) / 18
  wall(f, w, h, g, tint)
  band(f, 0, 1.46, 0.068, w, 5.02, 0x796055)
  if (end) {
    // Open end balconies visible over the institute roofs from Saryan.
    const width = w * 0.81
    for (let j = 0; j < 18; j++) {
      const y = base + level * j
      balcony(f, 0, y, width, level, j, 0xe8c9a8, 1.08)
      for (const s of sides) strip(f, 3.47 * s, y + 0.73, 1.75, 1.71, 2, j + 1, 0.187)
    }
    for (const s of sides) ledge(f, s * (width / 2 + 0.2), h * 0.526, 1.09, 0.56, h * 0.944, 1.08, tint, 1)
    curtain(f, 0, 0.12, w - 0.87, 3.31, 0.16, 7)
    return
  }
  // Cream surround, two narrow side recesses and a wider centre bay.
  const span = w * 0.401,
    mid = w * 0.163
  ledge(f, 0, (h + 1.19) / 2, 0.078, span, h + 1.23, 0.136, chalk)
  for (let j = 0; j < 18; j++) {
    const y = base + level * j
    if (j === 17) row(4, span - 0.28, (x, i) => windowPane(f, x, y + 0.9, 1.05, 1.49, 0.11, i))
    else balcony(f, 0, y, mid, level, j, 0xb8a394, 0.82)
    for (const s of sides) {
      if (j < 17) windowPane(f, s * span * 0.368, y + 0.92, 1.09, 1.34, 0.123, j + 1)
      balcony(f, s * (span / 2 + 1.18), y, 2.07, level, j + 2, 0xe6d2b5, 0.61)
      for (const u of [0.338, 0.415, 0.463])
        windowPane(f, w * s * u, y + 0.92, u === 0.338 ? 1.2 : 0.81, 1.36, 0.093, j + (s === 1 ? 0 : 3))
    }
  }
  for (const s of sides) {
    ledge(f, s * (span / 2 + 2.77), h / 2, 0.218, 0.83, h, 0.214, 0x775742)
    curtain(f, w * 0.363 * s, 0.23, w * 0.218, 3.06, 0.14, 4)
  }
  if (!front || !busy(0, 2.6)) doors(f, 0, g(0), 3.54, 4.8, dark, 11)
  ledge(f, 0, h + 1.14, 0.316, span + 0.42, 0.164, 0.58, iron)
  ledge(f, 0, 3.73, 0.77, span, 0.17, 0.77, bronze)
}

// Saryan end of Buzand 107. Facets 12–16 carry a continuous curved
// curtain wall. The short glass panels are flush at the mapped bends.
function blueDrum(b, k, f, w, h, g) {
  wall(f, w, h, g, honey)
  const curved = k >= 12 && k <= 16
  const step = (h - 2.18) / 6
  for (let j = 0; j < 6; j++) {
    const y = 1.66 + j * step
    if (curved && j === 0) {
      // The shop has a separate band of glazing over the street entrance.
      const top = y + step
      if (k === 14) doors(f, 0, g(0), 2.69, w - 0.1, 0xbbbbb5, 10)
      else {
        curtain(f, 0, -0.21, w + 0.015, 2.92, 0.174, k < 15 ? 2 : 3, 0x98b8c4, 0xd1d0c7)
        for (const h of [0.61, 1.32, 2.06]) band(f, 0, h, 0.205, w, 0.05, 0xc5c4b9)
      }
      band(f, 0, 2.84, 0.206, w + 0.04, 0.406, honey)
      strip(f, 0, 3.048, w + 0.026, top - 3.174, 3, k, 0.18)
      band(f, 0, top - 0.112, 0.208, w + 0.08, 0.217, honey)
    } else if (curved) {
      f.panel(0, y, y + step - 0.24, 0.062, w + 0.06, 0x233d51, 21)
      band(f, 0, y + step * 0.72, 0.103, w + 0.05, 0.042, 0x456578)
      band(f, 0, y - 0.098, 0.099, w + 0.096, 0.286, 0xe2d9bb)
      // Blue glazing, including panes left partially open on the upper floors.
      row(3, w, (x, i) =>
        f.panel(
          x,
          y + 0.035,
          y + step - 0.285,
          0.084,
          w / 3 - 0.038,
          (i + 2 * k + 3 * j) % 17 === 0
            ? 0x123559
            : [0x4387bf, 0x4e93ba, 0x468abc, 0x568eb4][(i + j + k) % 4],
          (k + j) % 5 === 0 ? 29.2 : 29,
        ),
      )
    } else if (k === 18) {
      row(3, w - 0.84, (x, i) => strip(f, x, y + 0.32, 3.26, 2.45, 3, i + j))
    } else if (k === 17 || k === 11) balcony(f, 0, y, w - 0.51, step, j, honey, 0.42)
    else if (k === 0) windowPane(f, 0, y + 0.62, 1.34, 1.94, 0.094, j)
  }
  ledge(f, 0, h - 0.37, 0.185, w + 0.149, 0.682, 0.19, honey, 1)
}
function sirius(b, k, f, w, h, g) {
  wall(f, w, h, g, honey)
  const s = (h - 4.82) / 19
  if (k === 14) {
    // High recessed arch, top arcade and pediment facing the school.
    const spring = h - 23.1
    opening(f, 0, 0.7, spring, 3.84, 3.85, 0.51, 0.34, 0xf3d59c, 0.403, 0x997858)
    for (const sign of sides) {
      ledge(f, sign * 4.65, h / 2, 0.42, 0.57, h, 0.394, 0x998365)
      for (let j = 1; j <= 16; j++) balcony(f, sign * 6.035, s * j + 1.36, 1.77, s, j, honey, 0.62)
      for (let j = 0; j < 12; j++) windowPane(f, sign * 1.73, j * s + 5.3, 1.83, 2.05, 0.183, j)
    }
    for (const y of [spring - 4.83, spring + 4.46, h - 13.36, h - 3.26])
      ledge(f, 0, y, 0.714, w + 0.18, 0.362, 0.708, 0xe0bd86)
    row(3, 7.38, (x) => {
      opening(f, x, h - 12.96, h - 5.79, 0.883, 0.965, 0.374, 0.19, linen, 0.259)
      for (const dy of [7.18, 10.34]) strip(f, x, h - dy, 1.56, 1.75, 2, 1, 0.198)
    })
    for (const s of sides) {
      f.quad(
        [
          [0, h - 3.24, 0.32],
          [s * 5.1, h - 3.24, 0.32],
          [s * 5.1, h + 0.19, 0.32],
          [0, h + 2.45, 0.32],
        ],
        1,
        honey,
      )
      f.quad(
        [
          [0, h + 2.45, 0.43],
          [s * 5.24, h + 0.18, 0.43],
          [s * 5.24, h + 0.48, 0.43],
          [0, h + 2.75, 0.43],
        ],
        21,
        bronze,
      )
    }
    band(f, 0, h - 0.04, 0.35, 0.86, 0.86, dark)
  } else if (k === 13) {
    // The classroom-size openings start above the seven-storey podium.
    row(6, w - 2.28, (x, i) => {
      for (let j = 6; j < 19; j++) {
        const y = 4.5 + s * j
        if (i === 0 || i === 5) balcony(f, x, y, 3.14, s, j, honey, 0.681)
        else strip(f, x, y + 0.52, 2.31, 2.07, 3, i + j)
      }
    })
    ledge(f, 0, h - 0.34, 0.41, w, 0.63, 0.412, bronze)
  } else if (k === 2 || k === 0) {
    row(k === 2 ? 4 : 2, w - 0.56, (x, i) => {
      for (let j = 0; j < 19; j++) windowPane(f, x, 5.51 + j * s, 1.61, 1.78, 0.1, i + j)
    })
  } else if (k === 4 || k === 12 || k === 3) {
    for (let j = 0; j < 19; j++) {
      const y = 4.53 + s * j
      if (k === 12) strip(f, 0, y, w * 0.45, s - 0.038, 2, j)
      else balcony(f, 0, y, w - 0.77, s, j, honey, 0.561)
    }
  }
}

// The bay and shallow loggias line up in two different views from
// Saryan. Retain the separate earlier estimates for the other walls.
function parkBay(b, k, f, w, h, g) {
  const stone = 0xdba987,
    step = (h - 4.41) / 16
  wall(f, w, h, g, stone)
  if (k === 1) return // return behind the unnumbered service wing
  for (let j = 0; j < 16; j++) {
    const y = 4.07 + j * step
    if (k === 20 || k === 21) {
      // Continuous bowed glazing with a thin stone spandrel at each slab.
      const sections = k === 20 ? 3 : 2,
        dx = w / sections
      const bow = (x) => 0.113 + 0.41 * (1 - ((2 * x) / w) ** 2)
      row(sections, w, (x) => {
        const a = x - dx * 0.5,
          r = x + dx * 0.5
        const panel = (l, u, lo, hi, color) =>
          f.quad(
            [
              [l, lo, bow(l)],
              [u, lo, bow(u)],
              [u, hi, bow(u)],
              [l, hi, bow(l)],
            ],
            21,
            color,
          )
        panel(a, r, y, y + 0.72, stone)
        panel(a, r, y + step - 0.53, y + step, stone)
        const start = y + 0.72,
          end = y + step - 0.53
        for (let i = 0; i < 3; i++) {
          const l = a + (dx * i) / 3,
            u = l + dx / 3
          const pane = (v, lo) => [v, lo, bow(v)]
          f.quad(
            [pane(l + 0.04, start), pane(u - 0.04, start), pane(u - 0.04, end), pane(l + 0.04, end)],
            (j + Math.floor(a) + k) % 4 === 0 ? 29.2 : 29,
            0xacc3c8,
          )
          panel(l, l + 0.04, start, end, iron)
          panel(u - 0.04, u, start, end, iron)
        }
      })
    } else if (k === 23) {
      balcony(f, -w * 0.27, y, w * 0.399, step, j, stone, 0.818)
      windowPane(f, w * 0.22, y + 0.93, 1.32, 1.4, 0.129, j)
    } else if (k === 19) strip(f, 0, y + 0.68, w - 0.69, 2.04, 3, j)
    else row(2, w - 0.54, (x, i) => windowPane(f, x, y + 0.8, 1.48, 1.8, 0.126, i + j))
  }
  if (k === 20) doors(f, 0, g(0), 3.56, 2.45, iron, 7)
  else curtain(f, 0, 0.423, w - 0.581, 2.62, 0.168, Math.ceil(w / 1.9))
  ledge(f, 0, h - 0.23, 0.565, w + 0.146, 0.48, 0.57, stone)
}

// The school has two visible rows of windows on these returns. Keep
// its full mapped height to line up with the hall and the older main front.
function schoolReturn(b, k, f, w, h, g) {
  const color = 0xd9bb9e
  wall(f, w, h, g, color)
  if (k !== 8) {
    const count = k === 0 ? 4 : 3
    row(count, w - 1.42, (x, i) => {
      for (const y of [1.27, 5.91]) {
        const start = y + 0.13 * (i % 2)
        windowPane(f, x, start, 1.574, 2.184, 0.112, i, 0xa4b1ab)
        band(f, x, start + 0.864, 0.172, 0.074, 1.727, linen)
        band(f, x, start + 1.75, 0.175, 1.58, 0.066, linen)
        ledge(f, x, start, 0.229, 1.801, 0.108, 0.226, linen)
      }
    })
  }
  for (const sign of sides) ledge(f, sign * (w * 0.5 - 0.284), h / 2, 0.236, 0.165, h, 0.217, 0x907361)
  ledge(f, 0, h - 0.316, 0.53, w + 0.16, 0.241, 0.524, color, 1)
  ledge(f, 0, h - 0.094, 0.582, w + 0.18, 0.193, 0.568, 0xa7b3ac)
  if (k === 0) {
    // Hipped metal roof over this wing. The main hall has its own ridge.
    const r = w / 2 + 0.45,
      v = h + 0.023,
      paint = 0xb7c9bf
    f.quad(
      [
        [-r, v, 0.51],
        [r, v, 0.51],
        [0, v + 2.1, -7.1],
        [0, v + 2.1, -7.1],
      ],
      25,
      paint,
    )
    for (const sign of sides)
      f.quad(
        [
          [r * sign, v, 0.51],
          [0, v + 2.1, -7.1],
          [0, v + 2.1, -30.76],
          [sign * r, v, -30.76],
        ],
        25,
        paint,
      )
  }
}

// Blank gable over the courtyard, split by a single stair light.
function amiryanEnd(b, k, f, w, h, g) {
  const shade = 0xc69878
  wall(f, w, h, g, shade)
  ledge(f, 0, h / 2, 0.117, 3.06, h, 0.103, 0x78665b)
  for (let i = 0; i < 6; i++) {
    strip(f, 0, 0.611 + i * 3.26, 2.28, 2.23, 2, i, 0.134)
    ledge(f, 0, 0.57 + i * 3.26, 0.217, 2.96, 0.151, 0.213, 0x968777)
  }
  for (const sign of sides) {
    f.quad(
      [
        [0, h, 0.12],
        [(sign * w) / 2, h, 0.12],
        [(sign * w) / 2, h, 0.12],
        [0, h + 1.33, 0.12],
      ],
      1,
      shade,
    )
    ledge(f, sign * (w / 2 - 0.35), h / 2, 0.164, 0.157, h, 0.155, 0xa88f80)
    ledge(f, sign * 3.84, h + 0.65, -2.44, 0.812, 1.62, 0.88, 0xa97e6a, 1)
  }
  // The gable runs along the long side. Stop the ridge at the opposite wall.
  const back = -Math.hypot(b.pts[1].x - b.pts[0].x, b.pts[1].z - b.pts[0].z)
  for (const sign of sides) {
    const eave = sign * (w / 2 + 0.1)
    f.quad(
      [
        [0, h + 1.38, 0.186],
        [eave, h, 0.186],
        [eave, h, back],
        [0, h + 1.38, back],
      ],
      25,
      0x9f998a,
    )
    f.quad(
      [
        [0, h, back],
        [eave, h, back],
        [eave, h, back],
        [0, h + 1.38, back],
      ],
      1,
      shade,
    )
  }
}

export function verneuilStudy({ id }, k) {
  if (id === 173656549 && [0, 7, 8, 9].includes(k)) return schoolReturn
  if (id === 173656559 && k === 3) return amiryanEnd
  if (id === sosId) return playhouse
  if (id === 800469769) return amiryanTower
  if (id === 800469024 && (k === 0 || k >= 11)) return blueDrum
  if (id === 218006257 && [0, 2, 3, 4, 12, 13, 14].includes(k)) return sirius
  if (id === 603468225 && [1, 18, 19, 20, 21, 23].includes(k)) return parkBay
}
