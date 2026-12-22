import { bookPiers, pierWidth, pierDepth } from './amiryanPlan.js'
import { band, casement, crown, ledge, opening, balustrade, iron, linen, row, sides } from './amiryanStone.js'

// Coordinates are metres along the surveyed facade. The two buildings on
// each side of a vehicle passage are separate footprints in the street map.
const rose = 0xac8190,
  sand = 0xe2b68b,
  plum = 0x965f55,
  cream = 0xf5ddb0,
  soot = 0x373437
export function gable(f, x, base, r, rise, c, z, back) {
  for (const s of sides) {
    const a = x + s * r
    f.quad(
      [
        [x, base, z],
        [a, base, z],
        [a, base + 0.06, z],
        [x, base + rise, z],
      ],
      1,
      c,
    )
    f.quad(
      [
        [x, base + rise, z],
        [a, base, z],
        [a, base, back],
        [x, base + rise, back],
      ],
      21,
      0x79534a,
    )
    f.quad(
      [
        [x, base + rise - 0.17, z + 0.08],
        [a, base - 0.17, z + 0.08],
        [a, base + 0.04, z + 0.08],
        [x, base + rise + 0.04, z + 0.08],
      ],
      21,
      0x654038,
    )
  }
}
export function lattice(f, x, y, w, d, col = iron) {
  ledge(f, x, y - 0.091, d + 0.12, w + 0.18, 0.184, d + 0.12, 0xa88575, 1)
  for (const h of [0.07, 0.69, 0.835]) band(f, x, y + h, d, w, 0.052, col)
  for (const s of sides) {
    ledge(f, x + s * w * 0.49, y + 0.41, d, 0.054, 0.83, d - 0.08, col)
    ledge(f, x + s * w * 0.49, y + 0.827, d, 0.065, 0.056, d - 0.08, col)
    ledge(f, x + s * w * 0.336, y - 0.265, d - 0.175, 0.18, 0.244, d - 0.21, 0x795a48)
  }
  row(
    Math.ceil(w / 0.29),
    w,
    (u) => {
      f.panel(u, y + 0.036, y + 0.82, d, 0.029, col, 21)
      for (const s of sides)
        f.quad(
          [
            [u, y + 0.082, d],
            [u + 0.03, y + 0.082, d],
            [u + s * 0.14 + 0.03, y + 0.431, d],
            [u + s * 0.14, y + 0.431, d],
          ],
          21,
          col,
        )
    },
    x,
  )
}
export function ac(f, x, y, z = 0.53) {
  ledge(f, x, y, z, 0.79, 0.54, 0.396, 0xe1dac9)
  for (let i = 0; i < 5; i++)
    band(f, x - 0.109, y + (i - 2) * 0.073, z + 0.017, 0.425 - 0.032 * (i - 2) ** 2, 0.045, 0x615e57)
  band(f, x + 0.242, y + 0.11, z + 0.019, 0.142, 0.068, 0x586271)
}
export function dish(f, x, y, z) {
  ledge(f, x, y - 0.288, z, 0.041, 0.561, 0.452, iron)
  const pt = (a) => [x + 0.388 * Math.cos(a), y + 0.339 * Math.sin(a), z + 0.127 * Math.cos(a)]
  for (let j = 0; j < 5; j++) {
    const a = (j * Math.PI) / 5,
      b = a + Math.PI / 5
    f.quad([pt(a), pt(b), pt(-b), pt(-a)], 21, 0xe2e2d7, null, 0.63)
  }
  band(f, x + 0.108, y - 0.019, z + 0.15, 0.251, 0.046, soot)
}
export function cornice(f, w, h, tint) {
  crown(f, 0, h, w, tint, 0.598)
  row(Math.round(w / 0.52), w, (x) => f.panel(x, h - 0.508, h - 0.273, 0.368, 0.251, tint, 1, 0.67))
}
function archWindow(f, x, y, r, height, z, tint, i) {
  opening(f, x, y, y + height, r, r * 0.88, z + 0.184, 0.161, tint, 0.171)
  casement(f, x, y + 0.051, r * 1.84, height - 0.075, z + 0.046, i, i % 5 ? linen : 0x69463c)
  for (const a of [-0.42, 0, 0.42]) {
    const b = y + height
    f.quad(
      [
        [x - 0.026, b, z + 0.058],
        [x + 0.026, b, z + 0.058],
        [x + 0.026 + a * r, b + 0.81 * r, z + 0.058],
        [x - 0.026 + a * r, b + 0.81 * r, z + 0.058],
      ],
      21,
      linen,
    )
  }
}
export function shop(f, x, r, kind, arched, tint, deep = 0.27) {
  if (arched) opening(f, x, 0.032, 2.516, r, r * 0.74, deep + 0.029, 0.212, tint, deep - 0.036)
  else ledge(f, x, 1.625, deep - 0.09, 2 * r + 0.177, 3.22, deep - 0.14, soot)
  f.panel(x, 0.085, 2.547, deep - 0.034, 1.983 * r, 0xd5b284, kind, 0.71)
  for (const s of [-1, 0, 1]) f.panel(x + s * 0.991 * r, 0.093, 2.601, deep, 0.078, soot, 21)
  band(f, x, 2.583, deep + 0.014, 2 * r, 0.115, soot)
}
function school(f, k, w, h, stores) {
  const front = k === 2,
    ochre = 0xe4a567,
    n = front ? 11 : 7
  f.panel(0, -0.134, h, 0.028, w, ochre, 1)
  f.panel(0, -0.121, 1.12, 0.043, w, 0x96796e, 27)
  for (const y of [3.53, 6.88, 10.02]) ledge(f, 0, y, 0.258, w, 0.161, 0.248, 0xb87844, 1)
  row(n, w, (x, i) => {
    const middle = front && Math.abs(i - 5) <= 2
    const z = middle ? 0.429 : 0.125
    if (middle) ledge(f, x, h * 0.5, 0.332, w / n + 0.003, h, 0.324, ochre, 1)
    for (let j = 0; j < 4; j++) {
      const y = 0.867 + 3.158 * j
      if (j === 0 && (stores(x, 1.2) || (middle && i === 5))) continue
      if (j === 3) archWindow(f, x, y, 0.993, 1.511, z, 0xf4b56b, i)
      else casement(f, x, y, 1.79, 1.982, z, j + i, 0xf9f2dc, 0x98bbdf)
    }
  })
  cornice(f, w, h, 0xc18a53)
  if (!front) return
  for (const s of sides) {
    ledge(f, (s * w * 2.5) / n, h / 2, 0.574, 0.44, h, 0.546, ochre, 1)
    ledge(f, s * 1.42, 1.516, 0.688, 0.293, 3.031, 0.34, cream, 1)
  }
  gable(f, 0, h - 0.07, (w * 2.85) / n, 1.67, ochre, 0.846, -9)
  ledge(f, 0, h - 0.256, 0.831, (w * 5.563) / n, 0.231, 0.792, sand)
  f.panel(0, 0.11, 2.905, 0.443, 2.576, 0x623828, 21)
  for (const s of sides) {
    f.panel(s * 0.586, 0.96, 2.58, 0.472, 0.964, 0x8397af, 29)
    band(f, s * 0.132, 1.1, 0.521, 0.046, 0.5, cream)
  }
  ledge(f, 0, 3.034, 1.756, 4.131, 0.239, 1.713, 0xac7c58)
}
// Bridge *over* the lane. The two narrow faces above the portal continue
// through to the back. Never cap the opening with a shop or shadow plane.
function soffit(f, x, y, depth) {
  const r = 2.83,
    u = y - 0.018
  f.quad(
    [
      [x - r, u, 0],
      [x + r, u, 0],
      [x + r, u, -depth],
      [x - r, u, -depth],
    ],
    1,
    0x946b55,
    [
      [0, 0],
      [1, 0],
      [1, depth / 6],
      [0, depth / 6],
    ],
    0.59,
  )
  for (const z of [-1.128, -depth / 2, -depth + 1.128]) {
    ledge(f, x, y - 0.064, z, 5.638, 0.118, 0.212, 0x644b3f)
    band(f, x, y - 0.088, z + 0.018, 1.198, 0.064, 0xfcd695)
  }
}
export function passage(f, w, side, h, arched, tint, depth, levels = 3, sideWalk = false) {
  const r = 2.83,
    x = side * (w / 2 + r),
    spring = arched ? 3.697 : 3.88,
    top = spring + (arched ? r : 0)
  ledge(f, x, (top + h) / 2, 0.076, 2 * r + 0.048, h - top, depth, tint, 1)
  f.panel(x, top, h, 0.064 - depth, 2 * r + 0.048, tint, 1, 0.69)
  if (arched) {
    const at = (j, t, z) => [
      x + Math.cos((j * Math.PI) / 20) * (r + t),
      spring + Math.sin((j * Math.PI) / 20) * (r + t),
      z,
    ]
    for (let j = 0; j < 20; j++) {
      const a = at(j, 0, 0.081),
        b = at(j + 1, 0, 0.081)
      f.quad([a, b, at(j + 1, 0, -depth), at(j, 0, -depth)], 1, 0x794d41, null, 0.41)
      for (const z of [0.081, -depth])
        f.quad([at(j, 0, z), at(j + 1, 0, z), [b[0], top, z], [a[0], top, z]], 1, tint)
      f.quad(
        [at(j, 0, 0.313), at(j + 1, 0, 0.313), at(j + 1, 0.31, 0.313), at(j, 0.31, 0.313)],
        1,
        j % 2 ? tint : 0xce9e89,
      )
      f.quad([a, b, at(j + 1, 0, 0.313), at(j, 0, 0.313)], 1, plum)
    }
    for (const s of sides) {
      // King Pap 8 and 10 share a vehicle arch with a covered path along
      // the west wall. Return the left springer to that wall above the path.
      if (sideWalk && s === -1) {
        ledge(f, x - r - 0.716, spring + 0.173, 0.307, 1.48, 0.342, 0.296, tint, 1)
        ledge(f, x - r - 1.537, spring / 2, 0.313, 0.226, spring, 0.286, tint, 1)
      } else ledge(f, x + s * (r + 0.15), spring / 2, 0.313, 0.3, spring, 0.286, tint, 1)
    }
  } else soffit(f, x, top, depth)
  crown(f, x, h, r * 2, tint, 0.598)
  const pitch = (h - top - 0.5) / levels
  for (let j = 0; j < levels; j++) {
    const y = top + 0.619 + pitch * j
    if (arched) for (const s of sides) casement(f, x + s * 1.285, y, 1.19, 1.85, 0.136, j + 1)
    else {
      casement(f, x, y - 0.189, 1.76, 2.013, 0.155, j)
      lattice(f, x, y - 0.202, 3.41, 1.079)
    }
  }
}
function eightTen(f, w, h, stores, eight) {
  const tint = eight ? rose : 0xa87e81
  f.panel(0, -0.13, h, 0.033, w, tint, 1)
  f.panel(0, -0.19, 0.539, 0.046, w, plum, 27)
  cornice(f, w, h, tint)
  for (const y of [5.43, 9.952]) ledge(f, 0, y, 0.228, w, 0.151, 0.216, 0x915949)
  if (eight) {
    passage(f, w, -1, h, true, tint, 11.61, 3, true)
    // Three high lunettes over the connected red shop awning.
    row(
      3,
      14.85,
      (x) => {
        opening(f, x, 3.396, 3.532, 2.114, 1.582, 0.31, 0.242, 0xb0786b, 0.222)
        for (let j = -3; j <= 3; j++)
          f.panel(
            x + j * 0.513,
            3.442,
            3.531 + 1.49 * Math.sqrt(1 - (j / 4) ** 2),
            0.132,
            0.064,
            0x947961,
            21,
          )
        ledge(f, x, 3.338, 1.251, 4.192, 0.173, 1.236, 0x891627)
        band(f, x, 3.235, 1.282, 4.178, 0.143, 0xb42634)
      },
      8.649,
    )
    ledge(f, -12.191, h + 0.463, 0.074, 6.614, 1.071, 3.288, 0x884e49, 1)
  }
  row(eight ? 12 : 8, w, (x, i) => {
    if (!stores(x, 1.252)) shop(f, x, 1.217, 15 + (i % 3), false, tint)
    const ornate = eight && [1, 4, 6, 8, 10].includes(i)
    for (let j = 0; j < (eight ? 3 : 4); j++) {
      const y = eight ? 6.223 + 3.556 * j : 4.636 + 3.014 * j
      const bal = (ornate && j === 1) || (!eight && [2, 5, 6].includes(i) && j === 1)
      if (ornate && j > 0) archWindow(f, x, y - (bal ? 0.53 : 0), 0.839, bal ? 1.914 : 1.447, 0.117, plum, i)
      else
        casement(
          f,
          x,
          y - (bal ? 0.45 : 0),
          1.421,
          bal ? 2.137 : 1.737,
          0.17,
          i + j,
          i % 3 ? linen : 0x8f654e,
        )
      if (bal) lattice(f, x, y - 0.532, 2.697, 1.048)
      if ((i * 7 + j * 3) % 8 < 2) ac(f, x + 1.248, y + 0.499)
    }
    if ([2, 6, 9].includes(i)) ledge(f, x - 1.587, h / 2, 0.27, 0.115, h - 0.29, 0.212, 0x79635e)
  })
  if (eight) {
    dish(f, 4.997, 14.78, 0.945)
    dish(f, -12.11, 11.509, 0.87)
  }
}
function apartments(f, w, h, stores, cafe) {
  const small = w < 7,
    n = small ? 1 : cafe ? 10 : 18,
    tint = cafe ? 0x906865 : 0x895b5c
  f.panel(0, -0.26, h, 0.029, w, tint, 1)
  f.panel(0, -0.19, 1.08, 0.049, w, 0x795955, 27)
  ledge(f, 0, 3.86, 0.274, w, 0.193, 0.239, plum)
  cornice(f, w, h, tint)
  if (!cafe && !small) {
    passage(f, w, -1, h, false, tint, 15.52)
    gable(f, w * 0.359, h - 0.08, 4.77, 0.96, tint, 0.587, -5.511)
  }
  const balconies = cafe ? [1, 4, 5, 8] : [0, 3, 6, 7, 10, 12, 15]
  row(n, w, (x, i) => {
    if (!stores(x, 1.24)) shop(f, x, 1.124, cafe ? 12 : 15 + (i % 3), true, tint)
    const project = balconies.includes(i)
    const pair = (!cafe && i === 6) || (cafe && i === 4)
    const second = (!cafe && i === 7) || (cafe && i === 5)
    for (let j = 0; j < 3; j++) {
      const balcony = project && (j !== 2 || i % 3 === 0)
      const y = 4.541 + j * 3.031 - (balcony ? 0.414 : 0)
      if (j === 2) archWindow(f, x, y, 0.693, balcony ? 1.815 : 1.49, 0.117, tint, i)
      else casement(f, x, y, 1.381, balcony ? 2.147 : 1.74, 0.139, i + 2 * j, i % 4 ? linen : 0x784733)
      if (balcony && !second) {
        const center = x + (pair ? w / n / 2 : 0),
          span = pair ? 5.7 : 2.54
        if (i % 3 === 0) {
          ledge(f, center, y - 0.126, 1.171, span + 0.21, 0.195, 1.143, plum, 1)
          balustrade(f, center, y, 1.036, span, 0xb4a594, 0.733)
          for (const s of sides)
            ledge(f, center + s * span * 0.49, y + 0.366, 1.023, 0.129, 0.792, 0.981, 0x95877b)
        } else lattice(f, center, y, span, 1.014)
      }
      if ((i * 7 + j * 3) % 9 < 2) ac(f, x + 1.094, y + 0.782)
    }
    if (i % 6 === 2) ledge(f, x - 1.521, h / 2, 0.267, 0.139, h - 0.398, 0.22, 0x735856)
  })
  if (small) return
  if (cafe) {
    // Recessed attic conversion with a dark metal cap.
    ledge(f, 4.35, h + 1.239, -0.927, 22.669, 2.65, 5.96, 0x986957, 1)
    row(7, 22.691, (x, i) => casement(f, x, h + 0.396, 1.364, 1.641, -0.822, i, 0x663f35), 4.35)
    ledge(f, 4.35, h + 2.59, -0.588, 22.937, 0.173, 6.43, soot)
  } else {
    dish(f, -14.32, 9.825, 1.082)
    dish(f, 14.612, 6.81, 1.133)
  }
}

// Read from the bottom up, looking towards the even numbers. The depth
// changes with each infill. O open, T timber, G glazed, B blinds, W walled in.
const loggias = [
  'GWTBGOGTTWBGTTGGOB',
  'OOGTGWGBGBOGTGWOOG',
  'GGTWOBTGOOBTGWGTTO',
  'TOGWOGGOTGTTBWOOGG',
  'OGGOTBGWTGOGBGWOOG',
  'BGWTOTGOBTGTOGWTGO',
  'TGBTOOGTBGTTGOOGOO',
  'WTGGOGOTOGTGBGOBTO',
  'OGOOGTOGOTGOOOGOGT',
]
function screen(f, x, y) {
  const z = 1.396,
    r = 0.878
  // One shaded panel instead of geometry for each hole.
  ledge(f, x, y + 1.515, z - 0.03, 1.881, 3.645, 0.283, 0x706961)
  f.quad(
    [
      [x - r, y - 0.232, z],
      [x + r, y - 0.232, z],
      [x + r, y + 3.261, z],
      [x - r, y + 3.261, z],
    ],
    30,
    0xbcb9ad,
    [
      [0, 0],
      [10, 0],
      [10, 20],
      [0, 20],
    ],
    0.79,
  )
}
function twelve(f, w, h, stores) {
  const stone = 0xaa8786,
    base = 4.63,
    step = (h - base - 0.29) / 9
  f.panel(0, -0.273, base, 0.03, w, 0x66473e, 1)
  // Continuous dark plinth behind the recessed shop doors.
  row(21, w, (x, i) => {
    if (!stores(x, 1.73)) {
      shop(f, x, 1.666, i < 8 ? 18 : 15 + (i % 3), false, stone)
      ledge(f, x, 3.79, 0.349, 3.658, 1.08, 0.259, 0x4f3734, 1)
    }
  })
  for (const x of bookPiers) ledge(f, x, base * 0.5, pierDepth, pierWidth, base, pierDepth, plum, 1)
  ledge(f, 0, base - 0.193, 1.528, w, 0.294, 1.486, 0x705950)
  band(f, 0, base - 0.272, 1.557, w, 0.093, linen)
  const span = w - 1.32,
    pitch = span / 18
  for (const s of sides) ledge(f, s * (w / 2 - 0.33), (base + h) / 2, 1.17, 0.668, h - base, 1.147, stone, 1)
  loggias.forEach((layout, j) => {
    const y = base + j * step
    f.panel(0, y, y + step, 0.035, span, 0x55352c, 1, 0.42)
    ledge(f, 0, y + 0.519, 1.159, span, 1.113, 1.136, stone, 1)
    band(f, 0, y + 1.06, 1.181, span, 0.072, 0xe1b59a)
    row(18, span, (x, i) => {
      const mode = layout[i],
        open = mode === 'O',
        timber = mode === 'T',
        z = open ? 0.139 : timber ? 0.852 : 1.092
      const col = timber ? 0x724939 : open ? 0x816055 : 0xe3dfd1
      const fill = mode === 'W'
      if (fill) ledge(f, x, y + step * 0.5, 1.146, pitch, step, 1.11, 0xb8907b, 1)
      const width = fill ? 1.27 : open ? 2.22 : pitch - 0.144
      f.panel(
        x,
        y + 1.083,
        y + step - 0.179,
        fill ? 1.188 : z,
        width,
        open || fill ? 0x66616a : timber ? 0xabb0a3 : 0xb9c8cf,
        6 + ((i * 3 + j) % 6),
        0.574,
      )
      if (!fill) {
        row(open ? 3 : 5, width, (u) => f.panel(u, y + 1.09, y + step - 0.164, z + 0.024, 0.073, col, 21), x)
        if (!open) band(f, x, y + 2.589, z + 0.048, width, 0.073, col)
        if (mode === 'B') band(f, x, y + 2.713, z + 0.022, width, 0.513, 0xbfb9a4)
      }
      if (i % 2 === 1) ledge(f, x - pitch / 2, y + 2.114, 1.061, 0.19, step - 1.081, 0.974, stone, 1)
      if ((i * 11 + j * 5) % 7 === 0) ac(f, x + 1.078, y + 1.072, 1.606)
      if ((i + j * 6) % 29 === 5) dish(f, x - 0.616, y + 1.437, 1.693)
    })
    if (j > 0)
      for (const x of [-33.7, -20.2, -6.7, 6.7, 20.2, 33.7]) screen(f, x + (j % 2 ? 3.293 : -3.293), y)
  })
  ledge(f, 0, h - 0.128, 1.425, w + 0.114, 0.337, 1.417, 0xd6ae95, 1)
  // The rectangular passage on the east is below the apartments.
  const x = w / 2 + 2.849
  ledge(f, x, (h + base) / 2, 0.031, 5.73, h - base, 14.176, stone, 1)
  soffit(f, x, base, 14.14)
  f.panel(x, base, h, -14.169, 5.73, stone, 1)
  for (let j = 0; j < 9; j++) {
    const y = base + j * step
    f.panel(x, y + 0.858, y + step - 0.3, 0.079, 3.742, 0x55362c, 21, 0.51)
    ledge(f, x, y + 0.41, 1.118, 5.699, 0.857, 1.101, stone, 1)
    if (j % 3 !== 1) casement(f, x, y + 1, 2.93, 1.74, 0.149, j)
  }
}
function next(f, w, h) {
  f.panel(0, -0.2, h, 0.041, w, sand, 1)
  cornice(f, w, h, cream)
  ledge(f, 0, 3.398, 0.431, w, 0.241, 0.406, 0xe6bd85, 1)
  row(4, w, (x, i) => {
    opening(f, x, 3.62, 5.524, 1.065, 0.304, 0.489, 0.22, cream, 0.361)
    f.panel(x, 3.72, 5.516, 0.19, 2.028, 0xcba279, 15 + (i % 3), 0.76)
    band(f, x, 4.089, 0.214, 2.037, 0.058, iron)
    if (i === 0 || i === 3) {
      opening(f, x, 0.13, 2.581, 1.106, 0.51, 0.543, 0.268, cream, 0.418)
      f.panel(x, 0.17, 2.564, 0.187, 2.17, 0x694337, 16)
      band(f, x, 1.512, 0.221, 1.626, 1.938, 0xa71b30)
      band(f, x, 1.548, 0.248, 1.116, 0.192, cream)
    }
  })
  row(5, w - 0.341, (x, i) => {
    ledge(f, x, 5.04, 0.53, 0.356, 2.872, 0.47, cream, 1)
    if (i !== 2) ledge(f, x, 1.586, 0.51, 0.384, 3.365, 0.428, sand, 1)
    for (const y of [3.838, 6.19]) ledge(f, x, y, 0.656, 0.598, 0.242, 0.34, sand, 1)
  })
}
function stair(f, x, w, h) {
  ledge(f, x, (h + 3) / 2, 0.293, w + 0.447, h - 3, 0.252, 0xede5d5)
  f.panel(x, 3.518, h - 0.55, 0.326, w, 0x7796af, 29.2)
  for (const s of sides) f.panel(x + s * w * 0.166, 3.5, h - 0.506, 0.355, 0.057, linen, 21)
  for (let y = 4; y < h - 0.62; y += 1.3) band(f, x, y, 0.349, w, 0.063, linen)
}
function corner(f, w, h, stores, gray, side) {
  const stone = gray ? 0xb6aba1 : 0xc7cacf
  f.panel(0, -0.137, h, 0.032, w, stone, gray ? 27 : 21)
  if (!gray) {
    for (let y = 3.664; y < h - 3; y += 0.408) band(f, 0, y, 0.063, w, 0.041, 0xa79991)
    ledge(f, 0, h - 3.057, 0.37, w, 0.182, 0.332, 0xbfb3a3)
  }
  ledge(f, 0, 3.398, 0.452, w, 0.246, 0.435, 0x817168)
  const n = side ? 3 : 7
  if (!side) stair(f, 0, gray ? 1.493 : 2.015, gray ? h - 1 : h - 3.14)
  row(n, w, (x, i) => {
    if (!stores(x, 1.053)) shop(f, x, 0.974, gray ? 16 : 12, false, soot)
    for (let j = 0; j < (gray ? 4 : 3); j++) {
      if (i === 3 && (gray || j < 2)) continue
      const project = !side && (gray ? (i === 2 || i === 4) && j > 0 : i === 1 && j < 2)
      const y = 4.287 + j * (gray ? 3.029 : 3.132) - (project ? 0.317 : 0)
      casement(f, x, y, gray ? 1.311 : 1.17, project ? 2.12 : 1.782, 0.146, i + j, gray ? linen : 0x674c42)
      if (project) {
        lattice(f, x, y, 2.038, 1.042, gray ? 0x8b6449 : iron)
        if (gray) band(f, x, y - 0.126, 1.182, 2.33, 0.223, 0xc49252)
      }
      if (!side && i !== 3 && (i * 7 + j) % 8 === 1) ac(f, x + 0.824, y + 1.318)
    }
  })
  cornice(f, w, h, stone)
  if (gray && !side) {
    ledge(f, -4.114, h + 0.941, -0.515, 9.378, 1.989, 5.762, 0xad9180, 1)
    row(3, 9.26, (x, i) => casement(f, x, h + 0.13, 1.446, 1.457, -0.409, i, 0x8d644d), -4.114)
    ledge(f, -4.114, h + 2.03, -0.25, 9.68, 0.21, 6.017, 0x613d35)
  }
  if (!gray && !side) {
    ledge(f, 5.85, 1.772, 0.634, 8.669, 3.692, 0.602, 0x555351)
    shop(f, 5.85, 2.672, 14, false, soot, 0.887)
    ledge(f, 5.85, 3.103, 1.084, 5.723, 0.907, 0.467, soot)
    for (const x of [-5.511, 5.511]) ledge(f, x, h + 1.121, -0.123, 0.13, 2.249, 0.136, iron)
    ledge(f, 0, h + 1.498, -0.017, 13.639, 1.791, 0.217, 0x263e39)
  }
}
export function mashtotsCorner(f, k, w, h, stores) {
  corner(f, w, h, stores, false, k === 7)
}
export function amiryanWest(q, f, w, h, stores) {
  const { id, k } = q
  if (id === 32851909 && k >= 1 && k <= 3) school(f, k, w, h, stores)
  else if ((id === 416536432 || id === 532546013) && k === 0) eightTen(f, w, h, stores, id === 416536432)
  else if (id === 463557810 && k === 5) {
    f.panel(0, -0.1, h, 0.038, w, 0xc29277, 1)
    for (const y of [4, 7, 10, 13]) ac(f, w * 0.5 - 1.574, y - 0.677)
    ledge(f, 0, 2.87, 0.147, w, 0.155, 0.145, iron)
  } else if ((id === 463557810 && k === 6) || (id === 218664806 && k === 1))
    apartments(f, w, h, stores, id === 463557810)
  else if (id === 218664808 && k === 4) next(f, w, h)
  else if (id === 416540117 && k === 3 && w > 80) twelve(f, w, h, stores)
  else if (id === 532546016 && (k === 0 || k === 5)) corner(f, w, h, stores, true, k === 5)
  else return false
  return true
}
