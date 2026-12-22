// Courtyard walls off Aram, Pushkin, Saryan and Koghbatsi.
// Numeric offsets follow individual building edges, in metres from the
// centre. Windows, repairs and railings share the surrounding street batch.
import { band, ledge, row, sides, iron, linen, casement } from './amiryanStone.js'
import { ac, dish } from './amiryanWest.js'
const basalt = 0x554942,
  zinc = 0x888789
const frames = [0x715045, 0xe1dad0, 0xa8abad, 0xe6e2d6, 0x60392a, 0xab9887, 0xf0eadd]
function skin(f, w, h, g, paint, base = 0.64) {
  const low = Math.min(g(-w / 2), g(0), g(w / 2)) - 0.36
  f.panel(0, low, h, 0.042, w, paint, 27.26)
  f.panel(0, low, base, 0.061, w, basalt, 27.13)
  ledge(f, 0, h - 0.14, 0.243, w + 0.062, 0.21, 0.236, 0x665650)
  band(f, 0, h - 0.263, 0.155, w, 0.078, 0x483933)
}
function grille(f, x, y, z, w, h) {
  row(Math.round(w / 0.151), w, (u) => band(f, u, y + h * 0.5, z, 0.031, h, 0x352d2b), x)
  for (const d of [0.15, 0.82]) band(f, x, y + h * d, z + 0.015, w, 0.042, iron)
}
function drain(f, x, h, g, z = 0.38) {
  const bottom = g(x) + 0.16
  band(f, x, (h + bottom) / 2, z, 0.101, h - bottom, 0x413837)
  band(f, x + 0.032, (h + bottom) / 2, z + 0.02, 0.067, h - bottom, zinc)
  for (let y = bottom + 0.78; y < h - 0.2; y += 3.15) band(f, x, y, z + 0.029, 0.153, 0.082, iron)
}
// A glazed-in loggia or long strip of changing window frames. One pane
// behind the mullions keeps the triangle budget down on the tall slabs.
function ribbon(f, x, y, z, w, h, count, seed, frame = frames[seed % 7]) {
  f.panel(x, y - 0.06, y + h + 0.05, z, w + 0.106, iron, 21)
  f.panel(x, y, y + h, z + 0.016, w, 0xb0c3c9, 6 + (seed % 6), 0.69)
  for (let i = 0; i <= count; i++) band(f, x + (i / count - 0.5) * w, y + h / 2, z + 0.044, 0.055, h, frame)
  for (const v of [0, h]) band(f, x, y + v, z + 0.054, w + 0.062, 0.067, frame)
  if (seed % 4 === 0) band(f, x, y + h * 0.71, z + 0.06, w, 0.037, frame)
}
function aramCourt(b, k, f, w, h, g, busy) {
  skin(f, w, h, g, 0x9d9384)
  const lo = 3.18,
    rise = (h - lo - 0.36) / 9
  // The ground storey and two patched floors turn white next to the
  // shutter. Behind the rainwater stack the tall extensions are in shade.
  f.panel(-w * 0.294, -0.1, lo + 2 * rise, 0.083, w * 0.41, 0xe8ddca, 21, 0.82)
  ledge(f, -w * 0.294, lo, 0.38, w * 0.41, 0.178, 0.35, 0xa79a88)
  const shutter = -w * 0.39
  if (!busy(shutter, 2.03)) {
    f.panel(shutter, g(shutter), 2.85, 0.115, 3.95, 0x372f2c, 21)
    row(18, 2.64, (y) => band(f, shutter, 1.41 + y, 0.135, 3.83, 0.025, 0x675650))
    band(f, shutter, 2.18, 0.151, 0.186, 0.222, 0xe9b54e)
  }
  row(
    8,
    w - 4.5,
    (x, i) => {
      if (x < shutter + 3.48 || busy(x, 1.32)) return
      const tall = i === 2 || i === 6
      f.panel(x, g(x) + 0.104, 2.75, 0.144, tall ? 1.39 : 2.39, tall ? 0x53372c : 0x484846, 21)
      if (!tall) grille(f, x, 0.32, 0.183, 2.41, 2.36)
    },
    1.62,
  )
  for (let i = 0; i < 9; i++) {
    const y = lo + i * rise
    row(
      4,
      w * 0.384,
      (x, j) => {
        const width = j % 2 ? 2.13 : 1.79
        ribbon(f, x, y + 0.64, 0.107, width, 1.79, 2 + ((i + j) % 2), i * 3 + j)
        if (!i) grille(f, x, y + 0.64, 0.197, width, 1.8)
        if ((i * 3 + j) % 8 === 1) ac(f, x - 1.37, y + 1.88, 0.551)
      },
      -w * 0.293,
    )
    const z = [0.82, 0.52, 0.65, 1.03, 0.79, 0.64, 0.66, 0.97, 0.81][i]
    ledge(f, -0.25, y + rise * 0.5, z, 5.15, rise - 0.01, z - 0.033, i % 3 ? 0x756c61 : 0x887365, 27.27)
    ribbon(f, -0.23, y + 0.86, z + 0.019, 3.89, 1.65, 5, i + 4)
    if (i === 0 || i === 4) grille(f, -0.23, y + 0.69, z + 0.12, 3.98, 0.84)
    ledge(f, -0.25, y, z + 0.19, 5.43, 0.158, z + 0.18, basalt)
    for (let j = 0; j < 2; j++) {
      const x = w * (0.186 + 0.202 * j),
        d = 0.19 + ((i * 3 + j) % 4) * 0.097
      f.panel(x, y, y + rise, d, w * 0.197, [0xb3a18a, 0xad9382, 0x948b82, 0xb9aea1][(i + j * 2) % 4], 27.28)
      ribbon(f, x, y + 0.83, d + 0.014, w * 0.163, 1.67, 5, i * 3 + j)
      if (i === 0) grille(f, x, y + 0.83, d + 0.103, w * 0.163, 1.67)
      ledge(f, x, y, d + 0.12, w * 0.201, 0.107, d + 0.1, 0x827263)
    }
  }
  for (const x of [-3.34, 2.65]) drain(f, x, h, g, 1.01)
  for (const y of [2.97, 3.076, 3.183]) band(f, -w * 0.28, y, 0.45, w * 0.438, 0.056, iron)
}
function pushkinSlab(b, k, f, w, h, g, busy) {
  skin(f, w, h, g, 0xaa8b78, 0.85)
  // Across the courtyard the narrow end of 9Բ is blind. A projecting
  // dark cap and rough courses mark this slim silhouette beside the church.
  if (b.id === 217630853) {
    for (let i = 1; i < 10; i++) band(f, 0, (i * h) / 10, 0.067, w, 0.058, 0x896a5b)
    for (const s of sides) band(f, s * (w / 2 - 0.23), h / 2, 0.082, 0.39, h, 0x92715e)
    ledge(f, 0, h - 0.39, 0.416, w + 0.26, 0.52, 0.42, 0x463a36)
    return
  }
  const rise = (h - 0.49) / 10
  for (let i = 0; i < 10; i++) {
    const y = i * rise
    band(f, 0, y + 0.112, 0.103, w, 0.106, 0x886e61)
    row(6, w - 0.88, (x, j) => {
      if (i === 0 && busy(x, 2.41)) return
      const seed = 19 * i + 7 * j + (i % 2) + j
      if (j === 2 || j === 3) {
        f.panel(x, y + 0.13, y + rise, 0.137, 5.27, i % 4 ? 0x927367 : 0x957e70, 27.26)
        casement(f, x - 0.32, y + 0.974, 2.01, 1.59, 0.159, seed, frames[seed % 7])
        if (seed % 4 === 1) ac(f, x + 1.31, y + 1.46, 0.63)
      } else if ((i === 3 || i === 7) && j === 0) {
        f.panel(x, y + 0.31, y + rise - 0.11, 0.084, 4.79, 0x433635, 21)
        ledge(f, x, y + 0.613, 0.47, 4.95, 0.917, 0.409, 0xb6947a, 27.39)
      } else {
        const z = 0.204 + (seed % 4) * 0.078
        ledge(f, x, y + 0.547, z, 5.23, 0.93, z, [0x938273, 0xb09883, 0xb6a291, 0x997963][seed % 4], 27.2)
        ribbon(f, x, y + 1.016, z + 0.013, 4.917, 1.726, 4 + (seed % 3), seed)
      }
    })
  }
  for (const x of [-5.38, 5.38]) drain(f, x, h, g, 0.321)
}
function saryanCorner(b, k, f, w, h, g, busy) {
  skin(f, w, h, g, 0xa78673, 0.58)
  if (k === 4) {
    // Blank flank and two vertical runs of small lights facing the steps.
    const rise = (h - 0.44) / 4
    for (let i = 0; i < 4; i++) {
      const y = 0.16 + rise * i
      for (const x of [-2.02, 1.04]) {
        if (!i && busy(x, 1.01)) continue
        casement(f, x, y + 0.7, 1.21, 1.52, 0.11, 3 * i + 1, i === 2 ? linen : 0x573e31)
      }
      if (i === 1 || i === 2) ac(f, -3.31, y + 1.04)
      if (i === 2) dish(f, 2.26, y + 0.87, 0.56)
    }
    drain(f, -0.59, h, g)
    band(f, 0, 0.72, 0.19, w, 0.083, 0x4b4141)
    return
  }
  const rise = (h - 0.5) / 4
  row(6, w - 0.79, (x, j) => {
    const bay = j === 0 || j === 5
    for (let i = 0; i < 4; i++) {
      if (!i && busy(x, 2.86)) continue
      const depth = bay ? 0.748 : 0.158,
        y = i * rise
      if (bay)
        ledge(
          f,
          x,
          y + rise * 0.5,
          depth,
          5.64,
          rise - 0.025,
          depth - 0.04,
          i % 2 ? 0x946c57 : 0x947964,
          27.37,
        )
      if (j % 3 === 0 || bay)
        ribbon(f, x, y + 0.786, depth + 0.034, 4.87, 1.883, 4 + ((j + i) % 2), i + j * 2)
      else casement(f, x, y + 0.78, 2.48, 1.82, depth + 0.026, i + j + 2, frames[(i + j) % 7])
      if ((j * 3 + i) % 8 === 4) ac(f, x + 1.846, y + 0.548, depth + 0.428)
    }
  })
  for (const x of [-w * 0.324, w * 0.324]) drain(f, x, h, g, 0.336)
}
function timber(b, k, f, w, h, g, busy) {
  const low = Math.min(g(0), g(-w / 2), g(w / 2)) - 0.39
  f.panel(0, low, h, 0.05, w, 0x584032, 21)
  f.panel(0, low, 0.68, 0.09, w, 0x70635c, 27.22)
  row(5, w, (x, i) => {
    if (!busy(x, w * 0.094)) {
      const seed = [0x87543b, 0x91613c, 0x73452e, 0x7a5236]
      row(14, 2.61, (y, j) =>
        band(f, x, 1.998 + y, 0.111, w * 0.199, 0.174, seed[(i * 3 + j * j + (j % 3)) % 4]),
      )
      for (const b of [-1, 1]) band(f, x + b * w * 0.08, 1.99, 0.137, 0.073, 2.606, 0x553a2c)
    }
    ledge(f, x - w * 0.095, 2.048, 0.211, 0.116, 2.826, 0.161, 0x423026)
  })
  ledge(f, 0, 3.36, 0.596, w + 0.21, 0.099, 0.61, 0x635141)
  const p = (x, d) => [x, h - 0.15 - 0.58 * d, d]
  f.quad([p(-w / 2, 0.946), p(w / 2, 0.946), p(w / 2, 0.04), p(-w / 2, 0.04)], 21, 0xaba69e)
  row(Math.round(w / 0.221), w, (x) =>
    f.quad([p(x, 0.957), p(x + 0.047, 0.957), p(x + 0.047, 0.04), p(x, 0.04)], 21, 0x706f6b),
  )
  ledge(f, 0, h - 0.71, 0.962, w + 0.08, 0.12, 0.089, 0x797773)
  if (k === 2) band(f, 0, h - 0.02, 0.17, w, 0.079, 0x61483b)
}
function demirchyan(b, k, f, w, h, g, busy) {
  skin(f, w, h, g, 0x987763, 1.18)
  if (k === 2) {
    for (const u of [-0.28, 0.11]) {
      for (let j = 1; j <= 4; j++) casement(f, u * w, j * 3.05 + 0.82, 1.08, 1.63, 0.123, j, 0x654631)
      drain(f, u * w + 1.066, h, g)
    }
    return
  }
  const pitch = (h - 0.25) / 5
  for (let i = 0; i < 5; i++) {
    const y = i * pitch
    row(13, w - 0.68, (x, j) => {
      if (!i && busy(x, 2.577)) return
      const u = 13 * i + j,
        z = 0.26 + 0.15 * (u % 4)
      if (j % 5 === 0 || j === 12 || j === 8) {
        casement(f, x, y + 0.933, 2.43, 1.86, 0.113, u, frames[u % 7])
        if (u % 4 === 1 || j === 12) ac(f, x + 1.8, y + 1.169)
      } else if ((i === 3 && j === 11) || (i === 1 && j % 4 === 1)) {
        f.panel(x, y + 0.05, y + pitch - 0.04, 0.073, 5.383, 0x41352d, 21)
        ledge(f, x, y + 0.519, 0.697, 5.256, 0.88, 0.67, 0x92705b, 27.32)
        grille(f, x, y + 0.92, 0.701, 5.205, 0.331)
      } else {
        ledge(
          f,
          x,
          y + pitch * 0.494,
          z,
          5.393,
          pitch * 0.983,
          z - 0.04,
          [0xb39e87, 0x966c53, 0x997567, 0xab8671][u % 4],
          27.28,
        )
        ribbon(f, x, y + 0.944, z + 0.017, 5.018, 1.83, 4 + (u % 3), u)
      }
    })
    ledge(f, 0, y + 0.05, 0.277, w, 0.113, 0.274, 0x72594b)
  }
  // The dark sloping cap and attic dormers stop over the last four bays.
  const right = w * 0.5,
    left = right - 24
  f.quad(
    [
      [left, h - 0.23, 0.22],
      [right, h - 0.23, 0.22],
      [right, h + 1.98, -0.76],
      [left, h + 1.98, -0.76],
    ],
    21,
    0x713e39,
  )
  f.quad(
    [
      [right, h - 0.23, 0.22],
      [right, h + 1.98, -0.76],
      [right, h + 1.98, -2.54],
      [right, h - 0.23, -4.2],
    ],
    27.2,
    0x997462,
  )
  ledge(f, right - 12, h + 1.963, -0.71, 24, 0.11, 1.86, 0x59463e)
  row(
    6,
    23.63,
    (x) => {
      ledge(f, x, h + 0.641, 0.254, 1.981, 1.637, 1.31, 0x6a3936)
      ribbon(f, x, h + 0.08, 0.274, 1.56, 1.235, 2, 4)
      ledge(f, x, h + 1.506, 0.377, 2.123, 0.107, 1.45, 0x493d39)
    },
    right - 12,
  )
}
function koghCourt(b, k, f, w, h, g, busy) {
  const floors = 10,
    count = 14
  skin(f, w, h, g, 0xb0937d, 0.68)
  const base = 3.78,
    pitch = (h - base - 0.35) / (floors - 1)
  row(count, w - 0.48, (x, j) => {
    const bw = (w - 0.48) / count
    if (!busy(x, bw * 0.476)) {
      ribbon(f, x, 0.574, 0.127, bw - 0.382, 2.545, 4, j + 1, iron)
    }
    for (let i = 0; i < floors - 1; i++) {
      const y = base + pitch * i,
        seed = j * 13 + i * 7
      if ([1, 6, 11].includes(j)) {
        f.panel(x, y, y + pitch, 0.166, bw - 0.02, 0x7398a6, 8, 0.83)
        band(f, x, y + 0.14, 0.224, bw, 0.08, 0x617785)
        for (const a of [-0.46, 0, 0.46]) band(f, x + a * bw, y + pitch / 2, 0.23, 0.081, pitch, 0x606972)
      } else if (j % 3 === 0) {
        casement(f, x, y + 0.789, bw * 0.624, 1.742, 0.15, seed)
        if (i % 3 === 1) ac(f, x + 1.77, y + 1.56)
      } else {
        const z = 0.22 + 0.131 * (seed % 3)
        ledge(f, x, y + 0.45, z, bw - 0.024, 0.934, z, 0xb59a8a, 27.35)
        ribbon(f, x, y + 0.929, z + 0.015, bw - 0.187, pitch - 1.226, 4 + (seed % 2), seed, frames[seed % 7])
      }
    }
  })
  for (let j = 0; j < floors - 1; j++) ledge(f, 0, base + j * pitch, 0.57, w, 0.161, 0.56, 0x877365)
}
export function windowStudy(b, k) {
  if (b.id === 412964770 && k === 8) return aramCourt
  if ((b.id === 82681404 && k === 3) || (b.id === 217630853 && k === 1)) return pushkinSlab
  if (b.id === 82681446 && (k === 4 || k === 0)) return saryanCorner
  if (b.id === 1050240946 && (k === 2 || k === 1)) return timber
  if (b.id === 471184225 && (k === 1 || k === 2)) return demirchyan
  if (b.id === 33292766 && k === 3) return koghCourt
  return null
}
