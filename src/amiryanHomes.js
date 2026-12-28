import { amiryanUpper } from './amiryanUpper.js'
import { amiryanWest } from './amiryanWest.js'
import { band, casement, crown, ledge, opening, balustrade, iron, linen, row, sides } from './amiryanStone.js'
// Only the photographed elevations use these plans. The side facing the
// street is split into five edges at No. 3 and wraps two corners at No. 7.
const fronts = new Map([
  [1011241619, { 6: 'left', 7: 'return', 8: 'gallery', 9: 'return', 10: 'right' }],
  [1011241618, { 3: 'tavern', 4: 'turn', 5: 'side' }],
  [173656561, { 0: 'bevel', 1: 'bevel', 2: 'office', 4: 'schoolSide', 5: 'tower' }],
  [32851910, { 3: 'lane', 4: 'chamfer', 5: 'chamfer', 6: 'aldo' }],
])
const peach = 0xfbc499,
  rail = 0xc28969,
  slate = 0x9a8f87,
  dark = 0x885f51,
  brick = 0xbb826c
function tenement(f, x, top, r, trim, tall = false, inner = 0x9e5842) {
  // Two stacked balconies within one high round-headed opening.
  const base = 4.196,
    spring = tall ? top - 2.441 : top - 5.026
  opening(f, x, base, spring, r, r * 0.88, 0.571, 0.251, trim, 0.482, inner)
  for (const s of sides) {
    const a = x + s * (r + 0.183)
    ledge(f, a, (base + spring) / 2, 0.647, 0.33, spring - base, 0.612, trim, 1)
    ledge(f, a, spring - 0.169, 0.688, 0.481, 0.237, 0.472, trim)
  }
  for (const y of tall ? [4.19, 7.122, 10.019] : [4.19, 7.122]) {
    casement(f, x, y + 0.087, r * 1.127, 1.943, 0.147, Math.floor(y), 0x996554, 0x9f9894)
    ledge(f, x, y - 0.064, 0.627, r * 2, 0.139, 0.566, trim)
    balustrade(f, x, y, 0.585, r * 1.93, trim, 0.714)
  }
  if (!tall) {
    f.panel(x, 10.251, top - 1.051, 0.087, r * 1.938, 0xab6950, 1, 0.51)
    casement(f, x, 10.323, r * 1.115, 1.779, 0.16, 2, 0x905a48)
    ledge(f, x, 10.237, 0.574, r * 2.16, 0.146, 0.536, trim)
    balustrade(f, x, 10.251, 0.562, r * 1.972, trim, 0.746)
  }
}
function flats(f, x, seed, trim, balconies = false) {
  for (let j = 0; j < 3; j++) {
    const y = 4.784 + j * 2.946
    if (j === 2) opening(f, x, y, y + 1.365, 0.653, 0.588, 0.348, 0.161, trim, 0.243)
    const base = balconies && j < 2 ? y - 0.492 : y
    casement(
      f,
      x,
      base,
      j < 2 ? 1.416 : 1.092,
      y - base + (j === 2 ? 1.371 : 1.813),
      0.137,
      seed + j,
      (seed + j) % 4 ? linen : 0x77453b,
    )
    if (balconies && j < 2) {
      ledge(f, x, base - 0.138, 0.926, 2.278, 0.223, 0.92, trim, 1)
      balustrade(f, x, base, 0.829, 2.077, trim, 0.684)
      for (const s of sides) ledge(f, x + s * 0.977, base + 0.319, 0.79, 0.104, 0.739, 0.72, trim)
    }
  }
}
function firstFloor(f, w, n, occupied, arched, tone) {
  f.panel(0, -0.211, 4.054, 0.043, w, tone, 1, 0.79)
  f.panel(0, -0.344, 0.557, 0.062, w, 0x69534a, 27)
  row(n, w, (x, i) => {
    const r = Math.min(1.235, (0.36 * w) / n)
    if (occupied(x, r + 0.08)) return
    if (arched) opening(f, x, 0.098, 2.554, r, 0.96, 0.329, 0.195, tone, 0.218, 0x362d28)
    else ledge(f, x, 1.73, 0.123, r * 2 + 0.347, 3.278, 0.107, iron)
    f.panel(x, 0.132, 2.566, 0.176, r * 1.934, 0xb39271, 12 + ((3 * i) % 8), 0.717)
    for (const s of [-1, 0, 1]) f.panel(x + s * r * 0.963, 0.089, 2.606, 0.218, 0.079, iron, 21)
    band(f, x, 2.596, 0.228, r * 2, 0.117, iron)
  })
  ledge(f, 0, 3.899, 0.374, w, 0.282, 0.373, tone, 1)
  ledge(f, 0, 4.093, 0.455, w, 0.123, 0.42, 0xe4bb98)
}
function gallery(f, w, h) {
  const stone = 0xffd198
  ledge(f, 0, 8.93, 0.162, 12.824, 10.22, 0.159, stone, 1)
  row(3, 10.746, (x) => {
    opening(f, x, 4.062, 11.148, 1.476, 1.421, 1.212, 0.284, stone, 1.012, 0x985040)
    for (let j = 0; j < 3; j++) {
      const y = 4.179 + j * 2.645
      casement(f, x, y + 0.116, 1.129, 1.932, 0.229, j + 2, 0x693e31)
      ledge(f, x, y, 0.433, 2.803, 0.13, 0.351, brick)
      band(f, x, y + 0.657, 0.416, 2.254, 0.07, iron)
      row(10, 2.167, (u) => f.panel(u, y, y + 0.687, 0.407, 0.033, iron, 21), x)
    }
  })
  row(4, 14.328, (x) => {
    ledge(f, x, 7.582, 1.299, 0.567, 7.074, 1.264, stone, 1)
    ledge(f, x, 11.029, 1.387, 0.836, 0.257, 1.368, stone)
    ledge(f, x, 4.327, 1.387, 0.846, 0.481, 1.368, stone)
  })
  for (const s of sides) {
    flats(f, 7.836 * s, 2, rail)
    tenement(f, s * 10.889, h, 1.161, rail)
  }
  crown(f, 0, h + 0.49, 12.836, peach, 1.192)
}
function arcade(f, w, h, mode, stores) {
  const broad = mode === 'right' || mode === 'left'
  f.panel(0, 4, h, 0.029, w, peach, 1)
  firstFloor(f, w, Math.round(w / 3.764), stores, true, 0xb88167)
  crown(f, 0, h, w, peach)
  if (mode === 'gallery') return gallery(f, w, h)
  if (!broad) {
    flats(f, -w * 0.246, 1, rail)
    tenement(f, w * 0.192, h, 1.117, rail)
    return
  }
  const dir = mode === 'left' ? 1 : -1
  row(5, w, (x, j) => {
    // Keep the projecting outer capital inside the return at the courtyard.
    const u = (x - (j === 4 ? 0.148 : 0)) * dir
    if (j === 1 || j === 4) tenement(f, u, h, Math.min(w * 0.081, 1.422), rail)
    else flats(f, u, j + 2, rail)
  })
}
function roseWing(f, w, h, mode, stores) {
  const large = mode === 'aldo',
    main = mode === 'tavern',
    // No. 7 is of dark grey-brown tuff, see "Amiryan street winter2.jpg" by Jaap
    // Stronks on Wikimedia Commons, CC BY-SA 2.0. No. 5 beside it is warm brown.
    seven = large || mode === 'lane' || mode === 'chamfer'
  const wall = seven ? slate : 0xc19380,
    trim = seven ? 0xa3968d : brick,
    inner = seven ? 0x7d675a : undefined
  f.panel(0, 3.764, h, 0.03, w, wall, 1)
  firstFloor(f, w, Math.round(w / 3.77), stores, !large, seven ? 0x7f756e : dark)
  crown(f, 0, h, w, trim)
  if (!large && !main) {
    if (w < 4.95) tenement(f, 0, h, 1.109, trim, true, inner)
    else row(Math.round(w / 3.623), w, (x, i) => flats(f, x, i, trim, i % 3 === 1))
    return
  }
  const middle = large ? 1.73 : -1.856
  const shade = large ? 0xb5a99f : 0xb4775b
  if (large) {
    const x = -14.19
    for (const s of sides) {
      f.quad(
        [
          [x, h, 0.139],
          [x + 6.19 * s, h, 0.139],
          [x, h + 1.144, 0.139],
          [x, h + 1.144, 0.139],
        ],
        1,
        wall,
      )
      f.quad(
        [
          [x, h + 1.138, 0.221],
          [x + 6.31 * s, h - 0.076, 0.221],
          [x + 6.31 * s, h + 0.068, 0.221],
          [x, h + 1.308, 0.221],
        ],
        21,
        dark,
      )
    }
    tenement(f, x, h, 1.183, shade, true, inner)
    tenement(f, -8.007, h, 1.182, trim, true, inner)
    for (const u of [-18.249, -11.199, -4.732, 18.132]) flats(f, u, 2, trim)
  }
  const n = large ? 9 : 3,
    center = large ? 6.804 : middle
  row(
    n,
    n * 1.892,
    (x, i) => {
      opening(f, x, 10.17, 11.727, 0.763, 0.686, 0.495, 0.178, shade, 0.373)
      casement(f, x, 10.276, 1.093, 1.368, 0.152, i, 0x79554b)
    },
    center,
  )
  balustrade(f, center, 10.107, 0.591, n * 1.901, shade, 0.738)
  if (!large)
    for (const x of [-14.21, -10.372, -6.69, 3.127, 7.082, 11.14, 14.71])
      flats(f, x, Math.round(20 + x), trim, x === 7.082 || x === -10.372)
  row(
    large ? 5 : 2,
    n * 1.928,
    (x, i) => {
      for (const y of [4.384, 7.297]) {
        casement(f, x, y, 1.427, 2.043, 0.156, i + 1)
        if ((i + y) % 3 > 1.38) {
          ledge(f, x, y - 0.142, 0.848, 2.314, 0.234, 0.82, trim)
          balustrade(f, x, y, 0.773, 2.134, shade, 0.711)
        }
      }
    },
    center,
  )
  if (large) flats(f, 15.842, 4, trim)
}
function office(f, w, h, mode, stores) {
  if (mode === 'schoolSide') {
    f.panel(0, 8.83, h, 0.037, w, 0xf6c497, 1)
    row(8, w, (x, i) => {
      for (let j = 0; j < 4; j++) {
        const y = 12.5 + 3.361 * j
        if (i === 7 && j === 0) opening(f, x, y, y + 1.74, 1.26, 1.117, 0.314, 0.158, 0xffdbac, 0.207)
        casement(f, x, y, i === 7 ? 1.991 : 1.305, 1.663, 0.132, i + 2 * j, 0x8f624c, 0x858ca1)
      }
      f.panel(x, 26.003, h - 0.494, 0.106, w / 8 - 0.282, 0x7195bf, 29.2)
    })
    for (const y of [25.701, h - 0.233]) ledge(f, 0, y, 0.396, w, 0.263, 0.394, 0xd2a47d)
    return
  }
  const bevel = mode === 'bevel',
    face = mode === 'tower'
  f.panel(0, -0.11, h, 0.044, w, 0xf7c69b, 1)
  if (bevel || face) {
    const x = face ? -w * 0.31 : 0,
      span = face ? w * 0.341 : w - 0.121
    f.panel(x, 4, h - 0.325, 0.219, span, 0x7ea9d8, 29)
    for (const y of [8, 15.326, 22.636, h - 0.38]) ledge(f, 0, y, 0.579, w, 0.383, 0.542, 0xedc38f, 1)
    if (face) {
      const a = w * 0.172
      opening(f, a, 10.61, 13.021, 1.368, 1.374, 0.381, 0.223, 0xffd7a6, 0.276)
      casement(f, a, 10.719, 2.264, 2.428, 0.131, 1)
      for (const y of [5.224, 17.329, 24.318])
        row(3, 3.764, (u) => casement(f, u, y, 0.796, 2.179, 0.121, 1, 0x855338), a)
      for (const y of [9.208, 20.27]) ledge(f, a, y, 0.246, 3.717, 1.181, 0.236, 0xc89d7e, 2)
    }
  } else {
    row(7, w, (x, i) => {
      for (let j = 0; j < 7; j++) casement(f, x, 4.741 + j * 3.132, 1.326, 1.733, 0.167, i + j, 0x906859)
    })
    f.panel(0, 26.696, h - 0.338, 0.119, w - 0.613, 0x7fa5ce, 29.2)
  }
  firstFloor(f, w, Math.max(1, Math.round(w / 3.37)), stores, false, 0xb7a594)
}
// The same quads go through the streamed tile writer, including its
// local ground offset. Keep the existing retail inserts and number plates.
export function amiryanHome(q, w, h, stores, t) {
  const mode = fronts.get(q.id)?.[q.k]
  const f = {
    quad: t.quad,
    panel: (x, lo, hi, z, width, tone, kind, shade) => t.panel(tone, x, lo, hi, z, width, kind, shade),
  }
  if (!mode) return amiryanWest(q, f, w, h, stores) || amiryanUpper(q, f, w, h, stores)
  if (q.id === 1011241619) arcade(f, w, h, mode, stores)
  else if (q.id === 173656561) office(f, w, h, mode, stores)
  else roseWing(f, w, h, mode, stores)
  return true
}
