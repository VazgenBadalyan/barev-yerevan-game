import { band, ledge, row, sides, iron, linen, opening, balustrade, casement } from './amiryanStone.js'
import { lattice, cornice, ac, dish, gable } from './amiryanWest.js'

// The first walk covered a different set of plots in tumanyanFronts.
// Street-facing edges only. Occupied bays retain their signs and counters.
const rose = 0xb07a6b,
  mahogany = 0x674236,
  tuff = 0x9f6957,
  sandstone = 0xd4b77e,
  yellow = 0xd6b56f,
  cream = 0xe4d3b8,
  grey = 0x89766a,
  green = 0x22705b,
  brick = 0x9b4034
function windowBay(f, x, y, w, h, n, depth = 0.14, c = linen) {
  casement(f, x, y, w, h, depth, n, c, n % 3 === 1 ? 0x959ba4 : 0x9aacae)
}
function store(f, x, y, w, h, n, c = iron) {
  f.panel(x, y - 0.082, y + h + 0.12, 0.101, w + 0.252, c, 21)
  f.panel(x, y + 0.074, y + h - 0.053, 0.139, w, 0xe4cdad, 12 + (n % 9), 0.82)
  for (const d of [-0.489, 0.09, 0.489]) band(f, x + w * d, y + h / 2, 0.176, 0.053, h, c)
  band(f, x, y + h * 0.762, 0.187, w, 0.067, c)
  ledge(f, x, y + 0.062, 0.32, w + 0.17, 0.122, 0.327, grey, 27)
}
function awning(f, x, y, w, d, c) {
  f.quad(
    [
      [x - w / 2, y, 0.108],
      [x + w / 2, y, 0.108],
      [x + w / 2, y - 0.344, d],
      [x - w / 2, y - 0.344, d],
    ],
    21,
    c,
  )
  ledge(f, x, y - 0.444, d, w, 0.218, 0.052, c)
  for (const s of sides) ledge(f, x + s * (w / 2 - 0.095), y - 0.339, d, 0.054, 0.062, d, iron)
}
function arch(f, x, y, r, h, tint, glazing = 0x918071, z = 0.306) {
  const spring = y + h - r * 0.768
  const back = Math.max(0.098, z - 0.211)
  opening(f, x, y, spring, r, 0.768 * r, z, 0.176, tint, z - back, glazing)
  f.panel(x, y + 0.043, spring, back + 0.035, r * 1.944, glazing, 9, 0.723)
  for (const u of [-0.465, 0, 0.465])
    band(f, x + r * u, (y + spring) * 0.5, back + 0.078, 0.052, spring - y, iron)
  band(f, x, spring, back + 0.081, r * 1.995, 0.084, iron)
}
function belt(f, w, h, c, depth = 0.267) {
  ledge(f, 0, h, depth, w, 0.187, depth, c, 27)
  band(f, 0, h - 0.153, depth - 0.041, w, 0.048, mahogany)
}
function channels(f, w, h, xs) {
  for (const v of xs) {
    const x = w * v
    ledge(f, x, h * 0.488, 0.456, 0.114, h * 0.98, 0.118, grey)
    for (let q = 1; q < h; q += 3.81) band(f, x, q, 0.47, 0.167, 0.082, iron)
  }
}
function base(f, w, h, tint, low = 3.733, c = grey, material = 27) {
  f.panel(0, -1.267, h, 0.037, w, tint, material)
  f.panel(0, -1.284, low, 0.062, w, c, 27)
  belt(f, w, low, tint)
}
// Lavash has a separate walk-in restaurant and a glazed second storey.
// Reuse the actual wall plane, keeping every new surface above that shell.
export function lavashUpper(f, w, top) {
  const plinth = 8.884,
    step = (top - plinth) / 6
  f.panel(0, plinth, top, 0.034, w, 0xe7dab8, 27.328)
  belt(f, w, plinth + 0.266, 0x9a795a, 0.389)
  for (let j = 0; j < 6; j++) {
    const y = plinth + j * step
    if (j === 2 || j === 4) belt(f, w, y, 0xbaa882)
    row(14, w - 0.986, (x, i) => {
      const walk = (i === 3 || i === 10) && j < 5
      const broad = (i === 5 || i === 8) && j % 2 === 0
      if (walk) {
        windowBay(f, x, y + 0.398, 1.273, 2.253, i + j, 0.123, mahogany)
        ledge(f, x, y + 0.312, 1.013, 2.182, 0.14, 1.012, 0xb89d7b)
        ledge(f, x, y + 0.689, 1.007, 2.149, 0.762, 0.124, 0xcca966, 27.293)
        for (const s of sides)
          ledge(f, x + s * 0.999, y + 0.691, 1.004, 0.106, 0.739, 0.986, 0xd1b074, 27.293)
      } else {
        windowBay(
          f,
          x,
          y + 0.604,
          broad ? 1.832 : 1.26,
          j === 5 ? 1.592 : 1.867,
          i + j,
          0.117,
          (i + j) % 4 === 0 ? mahogany : linen,
        )
        if ((i * 2 + 7 * j) % 17 === 4) ac(f, x + 1.013, y + 1.088, 0.576)
      }
      if (j === 0 || j === 3) ledge(f, x, y + 2.681, 0.224, broad ? 2.156 : 1.681, 0.113, 0.214, 0xd4c3a3)
    })
  }
  for (const x of [-0.394, -0.172, 0.179, 0.394])
    ledge(f, w * x, (top + plinth) / 2, 0.247, 0.129, top - plinth, 0.118, grey)
  cornice(f, w, top, 0xb29a7c)
}
function gateHouse(b, k, f, w, h, grade, busy) {
  const c = 0xb0856b
  base(f, w, h, c, 4.108, 0x986654)
  const bay = (w - 0.43) / 10
  row(10, w - 0.43, (x, i) => {
    if (!busy(x, 1.309)) {
      if (i === 4 || i === 5) {
        f.panel(x, grade(x), 3.642, 0.094, bay, 0x42342f, 21)
        // Two iron leaves under a row of bars. One black square looked like a hole.
        band(f, x, 2.96, 0.119, bay - 0.312, 0.52, 0x251f20)
        for (const s of sides) {
          const u = x + s * (bay - 0.29) * 0.25
          band(f, u, 1.35, 0.119, bay * 0.44, 2.62, 0x6b716c)
          for (const [v, tall] of [[0.68, 0.86], [1.87, 1.24]]) band(f, u, v, 0.131, bay * 0.36, tall, 0x565c58)
          for (const q of [-0.28, 0, 0.28]) band(f, u + q * bay * 0.44, 2.96, 0.133, 0.045, 0.52, 0x6b716c)
        }
      } else if (i === 1 || i === 7) arch(f, x, grade(x), 1.286, 3.621, 0xb5876d, 0x956341)
      else store(f, x, grade(x), 2.389, 3.084, i, mahogany)
    }
    for (let j = 0; j < 4; j++) {
      const y = 4.106 + j * 3.157,
        walk = i === 1 || i === 7 || i === 8
      windowBay(f, x, y + (walk ? 0.177 : 0.667), 1.61, walk ? 2.344 : 1.91, i + j)
      if (walk) {
        ledge(f, x, y + 0.026, 0.977, 2.983, 0.182, 0.977, rose)
        balustrade(f, x, y + 0.127, 0.91, 2.818, 0xcaab86)
      }
    }
  })
  channels(f, w, h, [-0.312, 0.218])
  cornice(f, w, h, tuff)
}
function tallBlock(b, k, f, w, h, grade, busy) {
  base(f, w, h, 0xad9281, 3.835, 0x775245)
  const rise = (h - 4.122) / 10
  row(6, w - 0.312, (x, i) => {
    if (!busy(x, 1.273)) store(f, x, grade(x), 2.811, 2.971, i)
    for (let j = 0; j < 10; j++) {
      const y = 3.821 + j * rise
      const wrap = i < 4 && (j + i * 3) % 5 !== 1,
        tint = [0xac9284, 0xc2b6a7, 0xb99e8a, 0x99806b][(j * 7 + i) % 4]
      if (wrap) ledge(f, x, y + rise * 0.49, 1.04, (w - 0.31) / 6, rise - 0.063, 1.036, tint, 24)
      windowBay(
        f,
        x,
        y + (wrap ? 0.86 : 0.497),
        wrap ? 2.803 : 1.714,
        wrap ? 1.776 : 1.994,
        i + j,
        wrap ? 1.097 : 0.12,
        wrap && j % 3 === 0 ? mahogany : linen,
      )
      if (j % 2 === 0 && i === 4) ac(f, x - 0.688, y + 0.331, 0.632)
    }
  })
  band(f, 0, 3.415, 0.237, w - 0.24, 0.682, green)
  for (let j = 0; j < 11; j++) belt(f, w, 3.926 + j * rise, 0xaa9083, 1.212)
}
function gabled(b, k, f, w, h, grade, busy) {
  base(f, w, h, 0xb37c69, 3.602, 0x876258)
  const bay = (w - 0.513) / 15
  row(15, w - 0.513, (x, i) => {
    const feature = i === 3 || i === 11
    if (!busy(x, 1.263)) {
      if (feature) store(f, x, grade(x), 1.786, 3.142, i, mahogany)
      else if (i % 4 === 2) windowBay(f, x, 0.825, 1.601, 1.993, i)
      else arch(f, x, 0.177, 1.241, 2.907, tuff)
    }
    if (feature) {
      ledge(f, x, 8.209, 0.456, bay + 0.036, 9.478, 0.448, 0xc68e72, 27)
      gable(f, x, h - 0.551, bay * 0.567, 0.926, rose, 0.514, 0.024)
    }
    for (let j = 0; j < 3; j++) {
      const y = 3.891 + j * 3.16,
        walk = [1, 2, 5, 9, 10, 13].includes(i) || feature
      if (feature && j === 2) arch(f, x, y + 0.228, 1.001, 2.37, rose, 0x5d4036, 0.813)
      else
        windowBay(
          f,
          x,
          y + (walk ? 0.158 : 0.654),
          1.647,
          walk ? 2.341 : 1.866,
          i + j,
          feature ? 0.527 : 0.134,
          walk ? mahogany : linen,
        )
      if (walk) {
        const d = feature ? 1.433 : 1.122
        if (feature) {
          ledge(f, x, y + 0.047, d, 2.698, 0.176, d, rose)
          balustrade(f, x, y + 0.13, d - 0.074, 2.552, 0xca9c7f)
        } else lattice(f, x, y + 0.092, 2.514, d, mahogany)
      }
    }
  })
  awning(f, -w * 0.287, 3.539, 6.998, 1.291, 0x99222a)
  channels(f, w, h, [-0.335, -0.102, 0.252])
  cornice(f, w, h, tuff)
}
function stepped(b, k, f, w, h, grade, busy) {
  const left = w * 0.18
  base(f, w, h, 0xccae7f, 3.777, 0x845c4f)
  const cut = w * 0.39,
    deck = h - 7.204
  ledge(f, w * 0.195, (deck + h) / 2, 1.154, w - cut, h - deck, 1.153, 0xe4c797, 24)
  ledge(f, w * 0.195, deck + 0.052, 1.237, w - cut, 0.111, 1.239, 0xa88363)
  row(14, w - 0.679, (x, i) => {
    if (!busy(x, 1.573)) store(f, x, grade(x), 2.756, 3.357, i, 0x614438)
    if (i < 5) {
      for (let j = 0; j < 4; j++) {
        const y = 3.939 + j * 3.163
        windowBay(f, x, y + 0.259, 1.582, 2.281, i + j, 0.138, j % 2 ? mahogany : linen)
        if (j !== 3) lattice(f, x, y + 0.168, 3.311, 1.159, 0x694033)
        if (j === 2 && i % 2 === 0) ac(f, x + 1.321, y + 1.734, 0.621)
      }
    } else {
      for (let n = 0; n < 2; n++) {
        windowBay(f, x, 4.453 + n * 2.832, 1.824, 1.964, n + i, 0.139, mahogany)
        windowBay(f, x, deck + 0.61 + 3.297 * n, 1.796, 2.089, i + n, 1.216, mahogany)
      }
      if (i % 4 === 0) ac(f, x + 1.243, deck + 4.349, 1.765)
    }
  })
  belt(f, w, h - 0.107, 0x83604c, 1.227)
  gable(f, -left * 0.381, h - 0.064, 2.249, 0.863, 0xb28b66, 1.239, 0.052)
  dish(f, left, h - 0.298, 1.269)
}
function cafeSide(b, k, f, w, h, grade, busy) {
  const mellow = b.id === 217834437,
    narrow = b.id === 636293803,
    corner = b.id === 636293805,
    greenCafe = b.id === 636293801
  const col = mellow ? 0xd7b87e : narrow ? 0xe0b95a : greenCafe ? 0xb1816e : corner ? 0xa57060 : 0xaa8172
  const n = mellow ? 10 : narrow ? 3 : corner ? 7 : greenCafe ? 6 : 5
  const levels = corner ? 4 : 3,
    step = (h - 4.13) / levels
  base(f, w, h, col, 3.624, mellow ? sandstone : 0x895f4f)
  row(n, w - 0.386, (x, i) => {
    if (!busy(x, 1.264)) {
      if (greenCafe && i === 0) arch(f, x, 0.219, 1.327, 3.145, rose, 0x658ba0)
      else store(f, x, grade(x), (w - 0.413) / n - 0.583, 3.038, i, mahogany)
    }
    const middle = mellow && (i === 4 || i === 5)
    if (middle) f.panel(x, 3.854, h - 0.479, 0.092, w / n, 0x755241, 27)
    for (let j = 0; j < levels; j++) {
      const y = 3.781 + step * j
      const walk = middle || (!narrow && !mellow && (i === 1 || i === n - 2) && j < 2)
      const wrap = walk && j === 1 && i % 2 === 0
      if (wrap) ledge(f, x, y + 1.53, 1.151, w / n - 0.135, 3.125, 1.156, 0xd5b496, 24)
      if (greenCafe && j === 2) arch(f, x, y + 0.421, 0.832, 2.189, rose)
      else
        windowBay(
          f,
          x,
          y + (walk && !wrap ? 0.178 : 0.652),
          wrap ? w / n - 0.539 : 1.578,
          walk && !wrap ? 2.307 : 1.852,
          i + j,
          wrap ? 1.194 : 0.126,
          (i + j) % 3 === 1 ? mahogany : linen,
        )
      if (walk && !wrap) lattice(f, x, y + 0.173, w / n - 0.291, 1.151, middle ? 0x754735 : iron)
      if ((i * 2 + j) % 5 === 3 && !walk) ac(f, x + 1.092, y + 0.412, 0.599)
    }
  })
  if (narrow) {
    awning(f, -w * 0.186, 3.48, w * 0.538, 1.108, 0xc68046)
    awning(f, w * 0.287, 3.46, w * 0.342, 0.97, 0x446a84)
  } else if (greenCafe) {
    awning(f, -w * 0.082, 3.717, w * 0.815, 1.881, 0x2c7a65)
    for (let x = -w * 0.45; x < w * 0.31; x += 3.64) ledge(f, x, 1.61, 1.868, 0.071, 3.181, 0.069, green)
  } else if (mellow) awning(f, -0.79, 3.524, w * 0.512, 1.44, 0x72554a)
  if (corner) belt(f, w, h - 3.961, 0xb08371, 0.346)
  channels(f, w, h, [0.329])
  cornice(f, w, h, grey)
}
function parmesan(b, k, f, w, h, grade, busy) {
  const count = 13,
    step = (h - 4.046) / 3
  base(f, w, h, 0xaa7669, 3.764, 0x805348)
  row(count, w - 0.815, (x, i) => {
    if (!busy(x, 1.593)) store(f, x, grade(x), 2.797, 3.32, i)
    const porch = i >= 5 && i <= 7
    const side = i === 2 || i === 9 || i === 10
    for (let j = 0; j < 3; j++) {
      const y = 3.818 + step * j
      if (porch) {
        arch(f, x, y + 0.13, 1.143, 2.585, 0xbe806a, 0x665555)
        if (j === 0) balustrade(f, x, y + 0.135, 1.181, 3.741, rose)
      } else {
        windowBay(f, x, y + (side ? 0.135 : 0.514), 1.527, side ? 2.39 : 1.901, i + j, 0.139, linen)
        if (side) lattice(f, x, y + 0.196, 2.701, 1.11, 0x86382c)
        if ((j + i) % 6 === 2 && !side) ac(f, x + 1.22, y + 1.418, 0.628)
      }
    }
  })
  ledge(f, 0, 3.846, 1.366, 11.513, 0.196, 1.36, 0xc48575)
  for (const x of [-0.093, 0.093]) ledge(f, w * x, 1.753, 0.41, 0.321, 3.58, 0.411, 0xb6836b, 27)
  row(16, w - 0.274, (x) => ledge(f, x, h - 0.14, 0.447, 1.413, 0.416, 0.438, tuff, 27))
  channels(f, w, h, [-0.255, 0.16])
}
function shaft(f, x, top, z, r) {
  const at = (a, y, r) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r]
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * (i / 6),
      b = Math.PI * ((i + 1) / 6)
    for (const [lo, hi, r1, r2] of [
      [0, 0.871, r * 1.362, r * 1.362],
      [0.871, 1.147, r * 1.42, r],
      [1.147, top - 0.46, r, 0.89 * r],
      [top - 0.46, top - 0.233, r * 0.947, r * 1.44],
      [top - 0.233, top, r * 1.44, r * 1.44],
    ]) {
      f.quad([at(a, lo, r1), at(b, lo, r1), at(b, hi, r2), at(a, hi, r2)], 27.321, 0xd4c3a2)
    }
  }
}
// The entrance follows the three short wall segments of the mapped corner.
function bank(b, k, f, w, h, grade, busy) {
  const tint = 0xb6a387
  base(f, w, h, 0xcbbb9a, 1.118, tint, 27.352)
  if (k >= 4 && k <= 6) {
    for (let i = 0; i < 3; i++) {
      const y = i * 3.74
      windowBay(f, 0, y + 0.224, w * 0.503, 2.917, i, 0.133, iron)
    }
    const depth = 1.561
    shaft(f, -w * 0.19, h - 1.698, 0.981, 0.391)
    ledge(f, 0, h - 0.902, depth, w + 0.826, 1.739, depth + 0.054, 0xc1b392, 27.321)
    for (const y of [h - 1.697, h - 0.314, h - 0.063])
      ledge(f, 0, y, depth + 0.171, w + 0.933, 0.137, depth + 0.169, cream)
  } else {
    const n = k === 7 ? 6 : 7
    row(n, w - 0.429, (x, i) => {
      if (!busy(x, 1.19) && k === 7 && i < 2) store(f, x, grade(x), 2.41, 3.122, i, iron)
      else if (!busy(x, 1.079)) windowBay(f, x, 0.942, 1.328, 1.967, i, 0.143, iron)
      for (let j = 0; j < 3; j++) windowBay(f, x, 3.987 + 3.004 * j, 1.501, 2.046, i + j, 0.141, 0x665841)
    })
    if (k === 7) {
      shaft(f, -w * 0.455, h - 1.698, 0.982, 0.404)
      ledge(f, -w * 0.219, h - 0.889, 0.657, 8.71, 1.629, 0.658, 0xc8bb9e, 27)
    }
    belt(f, w, h - 0.173, cream, 0.791)
  }
}
function blueArches(b, k, f, w, h, grade, busy) {
  base(f, w, h, 0xab8172, 4.447, 0x93685c)
  const ww = w - 0.586
  row(5, ww, (x, i) => {
    // This wall is clipped against the opening through to the yard.
    if (!busy(x, 1.668)) arch(f, x, grade(x) + 0.079, 1.451, 3.857, 0xb38476, 0x8ea9bd)
    for (let j = 0; j < 4; j++) {
      const y = 4.613 + j * 2.984
      if (j === 3) arch(f, x, y + 0.29, 1.001, 2.281, tuff)
      else windowBay(f, x, y + 0.442, 1.982, 1.947, i + j)
      if (i === 2 && j === 2) lattice(f, x, y + 0.124, 2.963, 0.913, 0xa47058)
      if ((i + j) % 4 === 1) ac(f, x + 1.223, y + 1.509, 0.626)
    }
  })
  belt(f, w, 10.495, 0x986550)
  cornice(f, w, h, tuff)
}
function salmon(b, k, f, w, h, grade, busy) {
  const narrow = b.id === 217834446
  base(f, w, h, narrow ? 0xc29184 : rose, 4.343, 0x866454)
  const count = narrow ? 4 : 6,
    step = (h - 5.023) / (narrow ? 4 : 5)
  row(count, w - 0.661, (x, i) => {
    if (!busy(x, 1.437)) {
      if (!narrow && i === 3) {
        arch(f, x, 0.351, 1.353, 3.582, 0xaa7156)
        for (let j = 0; j < 3; j++)
          ledge(
            f,
            x,
            j * 0.123 + 0.063,
            1.067 - j * 0.29,
            3.028 - j * 0.16,
            0.126,
            1.065 - j * 0.29,
            tuff,
            27,
          )
      } else store(f, x, grade(x), 2.471, 3.246, i)
    }
    for (let j = 0; j < (narrow ? 4 : 5); j++) {
      const y = 4.497 + j * step
      const patio = (i === 1 || i === count - 2) && (narrow ? j === 1 || j === 2 : j === 1 || j === 3)
      if (!narrow && j === 2) arch(f, x, y + 0.334, 0.87, 2.076, tuff)
      else
        windowBay(
          f,
          x,
          y + (patio ? 0.184 : 0.451),
          1.527,
          patio ? 2.131 : 1.901,
          i + j,
          0.142,
          j % 2 ? linen : mahogany,
        )
      if (patio) {
        ledge(f, x, y + 0.099, 1.144, 2.712, 0.219, 1.143, 0xab7053)
        balustrade(f, x, y + 0.232, 1.063, 2.539, 0xc59b80)
      } else if ((j * 3 + i) % 7 === 2) dish(f, x - 1.02, y + 0.636, 0.639)
    }
  })
  if (!narrow) belt(f, w, 13.533, tuff, 0.543)
  cornice(f, w, h, 0x9c6955)
}
function blond(b, k, f, w, h, grade, busy) {
  const tint = 0xd4b575
  base(f, w, h, 0xf0d499, 2.102, 0x846550)
  row(9, w - 0.48, (x, i) => {
    const porch = [1, 3, 6, 8].includes(i)
    if (!busy(x, 1.462)) store(f, x, grade(x), 2.239, 1.892, i, mahogany)
    for (let j = 0; j < 5; j++) {
      const y = 2.338 + j * 2.849
      const door = porch && j !== 2
      windowBay(
        f,
        x,
        y + (door ? 0.173 : 0.503),
        1.503,
        door ? 2.075 : 1.71,
        i + j,
        0.113,
        door ? mahogany : linen,
      )
      if (door) {
        const deep = j % 2 === 0 ? 1.321 : 0.792
        ledge(f, x, y + 0.11, deep, 2.718, 0.194, deep, tint, 27)
        balustrade(f, x, y + 0.216, deep - 0.08, 2.503, 0xe2c895, 0.669)
      }
    }
  })
  belt(f, w, 7.994, tint)
  cornice(f, w, h, 0xc09a6a)
}
function trio(b, k, f, w, h, grade, busy) {
  base(f, w, h, 0xab8270, 3.791, 0x806151)
  const step = (h - 4.412) / 3,
    span = w - 1.247
  row(14, span, (x, i) => {
    const bright = [3, 5, 9, 12].includes(i)
    if (!busy(x, 1.211)) store(f, x, grade(x), 2.278, 2.971, i)
    if (bright) ledge(f, x, 6.945, 0.572, 2.761, 6.452, 0.567, 0xdecbc0, 27)
    for (let j = 0; j < 3; j++) {
      const y = 3.828 + j * step,
        patio = !bright && i % 3 !== 0 && j > 0
      windowBay(
        f,
        x,
        y + (patio ? 0.251 : 0.677),
        1.389,
        patio ? 2.34 : 1.899,
        i + j,
        bright && j !== 2 ? 0.618 : 0.123,
      )
      if (patio) lattice(f, x, y + 0.128, 2.738, 1.139, 0x88694f)
      if (i % 3 === 0 && j === 1) ac(f, x - 0.996, y + 0.919, 0.612)
    }
  })
  channels(f, w, h, [-0.342, -0.097, 0.279])
  cornice(f, w, h, 0x916857)
}
// The arched doors on the upper row of No. 40 open onto shallow,
// bowed iron balconies. The heavier stone rails belong one row below.
function bowedBalcony(f, x, y) {
  const point = (i, h) => [
    x + 1.168 * Math.cos((Math.PI * i) / 14),
    y + h,
    0.226 + 0.934 * Math.sin((Math.PI * i) / 14),
  ]
  for (let i = 0; i < 14; i++) {
    const bottom = point(i, 0),
      next = point(i + 1, 0)
    f.quad([bottom, next, [x, y, 0.197], [x, y, 0.197]], 21, 0x715448)
    f.quad([bottom, next, point(i + 1, 0.171), point(i, 0.171)], 1, 0xe0b2a2)
    f.quad([point(i, 0.171), point(i + 1, 0.171), [x, y + 0.171, 0.197], [x, y + 0.171, 0.197]], 21, 0x967467)
    for (const a of [0.23, 0.83, 1.014])
      f.quad([point(i, a), point(i + 1, a), point(i + 1, a + 0.044), point(i, a + 0.044)], 21, 0x4a3b3b)
    f.quad([point(i, 0.174), point(i + 0.214, 0.174), point(i + 0.214, 1.05), point(i, 1.05)], 21, 0x514141)
  }
}
function fortyArcades(f, w, h, busy) {
  const tint = 0xd38f81,
    span = w - 0.741
  base(f, w, h, tint, 4.823, 0xba7e6d, 27.15)
  row(9, span, (x, i) => {
    if (!busy(x, 1.851)) arch(f, x, 0.171, 1.66, 4.19, tint, 0x6c7881)
    else opening(f, x, 3.041, 3.11, 1.659, 1.193, 0.316, 0.157, tint, 0.204, 0x566475)
    if (i === 1 || i === 7) awning(f, x, 3.734, 4.102, 1.393, 0x38534a)
    windowBay(f, x, 5.863, 1.817, 1.945, i, 0.134, linen)
    windowBay(f, x, 9.189, 2.179, 2.517, i + 1, 0.134, i === 0 ? 0x7073b1 : linen)
    ledge(f, x, 9.144, 1.076, 2.947, 0.207, 1.065, rose, 27.11)
    balustrade(f, x, 9.269, 1.002, 2.726, 0xdba89c, 0.748)
    arch(f, x, 12.89, 1.04, 2.674, 0xba7c70, i % 3 ? 0xb3bac0 : 0x724d49)
    bowedBalcony(f, x, 12.732)
    if (i % 3 === 0 || i === 5) ac(f, x - 1.423, 12.799)
    if (i % 3 === 1) ac(f, x + 1.47, 9.487)
    if (i === 3 || i === 6) dish(f, x + 1.64, 13.61, 0.613)
    if (i % 3 === 2 && i < 8) ledge(f, x + span / 18, 10.604, 0.346, 0.286, 11.482, 0.335, tint, 27.13)
  })
  cornice(f, w, h, tint)
}
function arcades(b, k, f, w, h, grade, busy) {
  if (b.id === 168367694) return fortyArcades(f, w, h, busy)
  const tint = 0xad766c,
    ww = w - 0.741
  base(f, w, h, tint, 4.823, 0x865449)
  const step = (h - 5.338) / 4
  row(10, ww, (x, i) => {
    if (!busy(x, 1.851)) arch(f, x, 0.171, 1.659, 4.129, tint, 0x75848a)
    if (i === 1 || i === 8) awning(f, x, 3.734, 4.102, 1.393, 0x713839)
    for (let j = 0; j < 4; j++) {
      const y = 4.828 + j * step,
        parapet = j === 2 || (j === 1 && i % 2 === 1)
      if (j === 3 || j === 1) arch(f, x, y + 0.301, 0.946, 2.234, tint)
      else
        windowBay(f, x, y + (parapet ? 0.173 : 0.417), 1.787, parapet ? 2.093 : 1.849, i + j, 0.134, 0x905544)
      if (parapet) lattice(f, x, y + 0.059, 2.666, 0.881 + 0.391 * (i % 2), 0x563b32)
      if ((i + 3 * j) % 5 === 2) ac(f, x + 1.397, y + 0.836, 0.63)
    }
    if (i % 4 === 2) ledge(f, x + ww / 20, 10.604, 0.346, 0.286, 11.482, 0.335, tint, 27)
  })
  cornice(f, w, h, tint)
}
// Roof enclosures set above the low yellow central frontage at 37.
function lowCentre(b, k, f, w, h, grade, busy) {
  base(f, w, h, 0xd5a461, 3.801, 0xb48e6c)
  const mid = w * 0.183
  ledge(f, mid, 6.158, 1.23, w * 0.621, 4.806, 1.226, 0xe5bc80, 27)
  for (const x of [-w * 0.027, w * 0.389]) {
    for (let j = -1; j <= 1; j++) {
      const u = x + 1.292 * j
      arch(f, u, 4.51, 0.491, 1.781, 0xb0784f, 0x8d5535, 1.489)
      f.panel(u, 4.522, 5.775, 1.323, 0.876, 0x5d3726, 10, 0.73)
    }
  }
  for (const x of [-w * 0.41, -w * 0.276]) {
    if (!busy(x, 1.357)) store(f, x, grade(x), 2.812, 3.07, 4)
    for (let j = 0; j < 3; j++) {
      windowBay(f, x, 4.581 + 3.138 * j, 2.762, 1.861, j, 0.123, mahogany)
      lattice(f, x, 4.135 + 3.142 * j, 3.082, 1.364, mahogany)
    }
  }
  for (let i = 0; i < 4; i++) {
    const x = mid + (i - 1.5) * 3.799
    if (busy(x, 1.71)) continue
    f.panel(x, 0.116, 3.351, 1.266, 3.437, 0xb6b9bb, 6 + i, 0.866)
    for (let j = -1; j <= 1; j++) band(f, x + j * 1.28, 1.698, 1.309, 0.077, 3.31, mahogany)
  }
  ledge(f, mid, 3.849, 2.021, w * 0.627, 0.17, 2.021, sandstone, 27)
  balustrade(f, mid, 3.938, 1.937, w * 0.613, cream)
  ledge(f, mid, 8.498, 1.617, w * 0.636, 0.22, 1.637, mahogany)
  row(
    4,
    w * 0.61,
    (x, i) => {
      windowBay(f, x, 9.837, 3.107, 2.26, i, 0.156, i % 2 ? grey : mahogany)
      band(f, x, 11.206, 0.237, 3.106, 0.069, mahogany)
    },
    mid,
  )
  ledge(f, 0, h - 0.103, 0.294, w, 0.202, 0.303, tuff)
}
function panelBlock(b, k, f, w, h, grade, busy) {
  const street = k === 1
  const cols = street ? 24 : 8,
    rise = (h - 4.362) / 4
  base(f, w, h, street ? 0xc49089 : 0xbe7f70, 3.772, 0x7b4740)
  row(cols, w - 0.786, (x, i) => {
    const porch = i % 6 === 2 || i % 6 === 4
    if (!busy(x, 1.364)) {
      if (street) store(f, x, grade(x), 2.526, 3.042, i)
      else windowBay(f, x, 1.32, 1.43, 1.764, i, 0.127, iron)
    }
    for (let j = 0; j < 4; j++) {
      const y = 3.934 + rise * j,
        glaze = porch && (i + j) % 4 === 0
      if (glaze) ledge(f, x, y + rise / 2, 1.296, 3.207, rise, 1.304, 0xae8976, 24)
      windowBay(
        f,
        x,
        y + (porch && !glaze ? 0.161 : 0.681),
        glaze ? 2.757 : 1.576,
        porch && !glaze ? 2.336 : 1.937,
        i + j,
        glaze ? 1.344 : 0.131,
      )
      if (porch && !glaze) {
        ledge(f, x, y, 1.347, 3.204, 0.189, 1.346, rose)
        ledge(f, x, y + 0.494, 1.339, 3.204, 0.882, 0.152, (i + j) % 3 ? 0xba7769 : 0x976050, 27)
        if (!street && j > 1)
          row(6, 2.715, (u, m) => band(f, u, y + 1.012, 1.436, 0.424, 0.32, m % 2 ? 0x496831 : 0x737f35), x)
      }
      if (!porch && (i + 3 * j) % 7 === 0) ac(f, x + 1.162, y + 1.256, 0.561)
    }
  })
  channels(f, w, h, street ? [-0.311, -0.125, 0.141, 0.302] : [-0.271, 0.331])
  belt(f, w, h - 0.157, rose)
}
function bridge(b, k, f, w, h, grade, busy) {
  base(f, w, h, 0xad7b68, 3.829, 0x946d5a)
  for (const s of sides) {
    const x = s * w * 0.22
    for (let j = 0; j < 2; j++) {
      const u = x + (j - 0.5) * 3.473
      if (!busy(u, 1.57)) store(f, u, grade(u), 2.998, 3.25, j, mahogany)
      for (let m = 0; m < 4; m++)
        windowBay(f, u, 4.634 + m * 3.008, 2.307, 1.986, m, 0.132, m === 1 ? mahogany : linen)
    }
    for (let m = 1; m < 4; m++) {
      const y = 3.978 + m * 3.077
      ledge(f, x, y, 1.379, 6.964, 0.186, 1.392, 0xb37c59, 27)
      if (m === 1) lattice(f, x, y + 0.076, 6.534, 1.232, 0x724733)
      else {
        ledge(f, x, y + 0.552, 1.328, 6.832, 0.971, 0.141, m === 3 ? 0xb87946 : 0xc88e63, 27)
        for (const j of [-1, 0, 1]) ledge(f, x + j * 3.351, y + 1.471, 1.291, 0.133, 2.989, 0.131, mahogany)
      }
    }
  }
  channels(f, w, h, [-0.035])
  ledge(f, 0, h - 0.153, 0.38, w, 0.303, 0.397, tuff)
}
function creamEnd(b, k, f, w, h, grade, busy) {
  base(f, w, h, 0xe0cda9, 3.719, 0x957662, 27.313)
  row(5, w - 0.386, (x, i) => {
    if (!busy(x, 1.319)) store(f, x, grade(x), 2.172, 3.108, i)
    for (let j = 0; j < 3; j++) {
      const y = 3.839 + j * 3.091
      windowBay(f, x, y + (j === 1 ? 0.117 : 0.515), 1.731, j === 1 ? 2.447 : 2.081, i + j, 0.138, 0xd6c9b8)
      if ((i + j) % 4 === 0) ac(f, x + 1.182, y + 0.88, 0.591)
    }
  })
  for (const y of [6.982, 10.422]) {
    const x = -1.331
    lattice(f, x, y, 12.564, 1.102, iron)
    if (y > 9) ledge(f, x, y + 0.392, 1.111, 12.45, 0.751, 0.135, cream, 27)
  }
  awning(f, -0.846, 3.485, 14.552, 1.875, 0x413d3c)
  cornice(f, w, h, 0xae9378)
}
const studies = new Map([
  [31853526, [[11], gateHouse]],
  [662370476, [[2], tallBlock]],
  [217834455, [[1], gabled]],
  [32861154, [[7], stepped]],
  [636293805, [[0], cafeSide]],
  [217834437, [[2], cafeSide]],
  [636293804, [[0], cafeSide]],
  [636293803, [[2], cafeSide]],
  [31869260, [[2], parmesan]],
  [31869262, [[3, 4, 5, 6, 7], bank]],
  [636293801, [[2], cafeSide]],
  [636293800, [[0], blueArches]],

  [217834445, [[0], salmon]],
  [217834446, [[0], salmon]],
  [31916121, [[0], blond]],
  [217630845, [[15], trio]],
  [32804179, [[0], arcades]],
  [217630860, [[5], lowCentre]],
  [18715073, [[1, 7], panelBlock]],
  [217783926, [[8], bridge]],
  [168367694, [[0], arcades]],
  [217630868, [[3], creamEnd]],
])
export function tumanyanStudy(b, k) {
  const entry = studies.get(b.id)
  return entry?.[0].includes(k) ? entry[1] : null
}
