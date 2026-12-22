import { box, cyl, orb, flat, std, label, paint, PI, shade } from './engine.js'
import { postWorks } from './postWorks.js'
import { pictureWall } from './saryanArt.js'
import { gate, museumId, postSteps } from './saryanPlan.js'
const ivory = 0xede2d0,
  tuff = 0xc69d8b,
  stone = 0x998073,
  basalt = 0x604e47,
  grey = 0x9b9b94,
  glass = 0x354650,
  oak = 0x875233,
  walnut = 0x684127,
  bronze = 0xb2884e,
  side = [-1, 1]
const centre = (i, n, w) => w * ((i + 0.5) / n - 0.5)

function windows(f, x, y, z, w, h, n, trim = ivory, col = 0xb0c6d4) {
  f.panel(x, y, y + h, z, w, glass, 21)
  for (let i = 0; i < n; i++) {
    const u = x + centre(i, n, w)
    f.panel(u, y + 0.064, y + h - 0.044, z + 0.011, w / n - 0.052, col, 6 + (i % 6), 0.85)
    f.panel(u - (w / n) * 0.5, y, y + h, z + 0.038, 0.068, trim, 21)
  }
  for (let j of [0, h]) f.box(trim, x, y + j, z + 0.016, w + 0.077, 0.082, 0.152)
}

function portal(f) {
  const r = 1.56,
    spring = 2.247
  const arc = (i, a, d) => [gate + a * Math.cos((PI * i) / 24), spring + a * Math.sin((PI * i) / 24), d]
  const crown = (i) => [arc(i, r, 0)[0], 4.416, 0.023]
  for (let i = 0; i < 24; i++) {
    const a = arc(i, r, 0.023),
      b = arc(i + 1, r, 0.023)
    f.quad([a, b, crown(i + 1), crown(i)], 1, tuff)
    f.quad([a, b, arc(i + 1, r, -1.541), arc(i, r, -1.541)], 1, 0xb08a73, null, 0.62)
    for (const [d, u, v, color] of [
      [0.18, 0, 0.092, 0xffd59b],
      [0.134, 0.092, 0.323, 0xd29c6e],
      [0.218, 0.323, 0.425, 0xe9b67e],
    ]) {
      f.quad([arc(i, r + u, d), arc(i + 1, r + u, d), arc(i + 1, r + v, d), arc(i, r + v, d)], 21, color)
      f.quad([arc(i, r + v, d), arc(i + 1, r + v, d), arc(i + 1, r + v, 0), arc(i, r + v, 0)], 21, 0x987054)
    }
  }
  for (const k of side) {
    const x = gate + k * 1.56
    f.box(0xbd977a, x + 0.221 * k, 1.09, -0.757, 0.442, 2.353, 1.563)
    for (const [d, u, w, col] of [
      [0.148, 0.048, 0.094, 0xf6ce96],
      [0.09, 0.213, 0.235, 0xd69f6f],
      [0.152, 0.375, 0.105, 0xf1c48b],
    ])
      f.box(col, x + k * u, 1.083, d, w, 2.342, 0.119)
    f.box(stone, x + k * 0.207, 0.139, 0.117, 0.54, 0.278, 0.344)
    f.box(0x805438, gate + 1.361 * k, 1.178, -1.819, 0.529, 2.432, 0.636)
    const leaf = f.shift(gate + 1.113 * k, -0.948, (-k * PI) / 2)
    leaf.box(walnut, 0, 1.138, 0, 1.132, 2.316, 0.124)
    leaf.panel(0, 0.61, 2.126, 0.085, 0.879, 0x98abb5, 8)
    leaf.box(bronze, 0.399 * k, 1.243, 0.118, 0.058, 0.406, 0.077)
  }
  f.box(walnut, gate, 2.395, -1.793, 3.11, 0.211, 0.725)
  f.panel(gate, 2.434, 4.343, -1.524, 3.139, 0x4b3828, 21)
  for (let k = -3; k <= 3; k++) {
    const a = k * 0.38
    f.box(
      bronze,
      gate + 0.589 * Math.sin(a),
      2.481 + 0.589 * Math.cos(a),
      -1.475,
      0.048,
      1.208,
      0.047,
      -a,
      false,
    )
  }
  f.box(ivory, gate, 2.387, -1.354, 0.689, 0.068, 0.143)
  f.sign(label('3', '#233749', '#f6edca', 1.18), -5.975, 2.078, 0.063, 0.45, 0.379)
}

function stairGlass(f) {
  // A projecting glazed cylinder on the left, with a white helical stringer.
  const x = -8.581,
    r = 1.701,
    z = -0.372
  const p = (u, y, d = r) => [x + d * Math.sin(u), y, z + d * Math.cos(u)]
  for (let i = 0; i < 16; i++) {
    const a = ((i - 8) * PI) / 16,
      b = ((i - 7) * PI) / 16
    const face = (lo, hi, d, tint) =>
      f.quad([p(a, lo, d), p(b, lo, d), p(b, hi, d), p(a, hi, d)], 21, tint, null, 0.89)
    face(-0.16, 1.188, r, stone)
    face(1.181, 14.312, r, glass)
    face(14.283, 15.174, r + 0.084, ivory)
    face(14.879, 14.97, r + 0.112, grey)
    if (i % 2 === 0) {
      const [X, , Z] = p(a, 0, r + 0.067)
      cyl(ivory, X, 7.8, Z, 0.052, 13.281)
    }
    for (let h of [1.15, 5.54, 9.957, 14.286]) face(h, h + 0.085, r + 0.046, ivory)
    for (const base of [1.637, 6.042, 10.47]) {
      const h = base + i * 0.195
      f.quad(
        [
          p(a, h, r + 0.019),
          p(b, h + 0.195, r + 0.019),
          p(b, h + 0.392, r + 0.019),
          p(a, h + 0.197, r + 0.019),
        ],
        21,
        0xc2b9ac,
      )
    }
  }
  cyl(grey, x, 15.167, z, 1.778, 0.111)
}
function studio(f) {
  const pictures = pictureWall()
  const back = -11.5,
    W = 17.21
  const plaster = 0xf3dec8
  f.box(plaster, -0.25, 2.21, back - 0.071, W, 4.641, 0.163)
  f.box(plaster, -0.25, 4.313, -6.894, W, 0.203, 9.55)
  f.box(plaster, gate, 3.399, -2.172, 2.41, 2.042, 0.127)
  for (const [l, r] of [
    [-8.93, gate - 1.1],
    [gate + 1.1, 8.41],
  ])
    f.box(plaster, (l + r) / 2, 2.107, -2.159, r - l, 4.29, 0.13)
  f.box(0xb39471, -0.25, -0.041, -6.89, W, 0.135, 9.464)
  f.box(0x8e7763, gate, -0.056, -1.091, 3.154, 0.155, 2.326)
  // Herringbone parquet, made once for the floor of the room.
  const parquet = paint(512, 512, (c) => {
    c.fillStyle = '#6f4731'
    c.fillRect(0, 0, 512, 512)
    c.translate(256, 256)
    c.rotate(PI / 4)
    for (let i = -5; i <= 5; i++)
      for (let j = -24; j <= 24; j++) {
        const x = i * 128 - j * 16,
          y = j * 16
        c.fillStyle = ['#b88154', '#c88d5d', '#cf9d6d', '#ab7348', '#d89f65'][Math.abs(31 * i + 2 * j) % 5]
        c.fillRect(x, y, 63, 15)
        c.fillStyle = ['#dca572', '#ba7e4b', '#bc8b59', '#97633c'][Math.abs(i + 3 * j) % 4]
        c.fillRect(x + 64, y, 15, 63)
      }
  })
  const mat = std(0xffffff, { map: parquet, roughness: 0.73 })
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 2; j++)
      box(mat, centre(i, 4, 17.2) - 0.25, 0.024, -4.536 - j * 4.66, 4.3, 0.018, 4.66, null, 0, 0, 0, false)
  const trim = (g, w) => {
    g.box(walnut, 0, 0.134, 0, w, 0.188, 0.14)
    g.box(0xeadac5, 0, 4.061, 0, w, 0.19, 0.294)
    g.box(0xd2b699, 0, 3.94, 0, w, 0.066, 0.174)
  }
  trim(f.shift(-0.25, back + 0.085), W)
  for (const s of side) {
    const g = f.shift(s * 8.59 - 0.25, -6.845, (s * PI) / 2)
    g.box(plaster, 0, 2.105, -0.093, 9.31, 4.376, 0.188)
    trim(g, 9.28)
    for (let k = 0; k < 3; k++)
      pictures.hang(g, (s > 0 ? [14, 10, 21] : [13, 24, 5])[k], (k - 1) * 2.714, 2.136, 0.09, 2.029, 1.516)
  }
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 8; i++) {
      const id = (j ? [19, 1, 22, 6, 12, 23, 16, 11] : [0, 18, 7, 15, 9, 20, 4, 17])[i],
        w = (i + j) % 3 === 2 ? 1.742 : 1.392
      pictures.hang(
        f,
        id,
        -0.25 + centre(i, 8, 16.43),
        1.435 + j * 1.501 + (i % 2) * 0.098,
        back + 0.131,
        w,
        w * 0.731,
      )
    }
  // Ceiling tracks, porcelain spots and the shallow coving.
  const glow = flat(0xffedc3)
  for (let z of [-9.516, -4.166]) {
    f.box(0x6d665e, -0.29, 4.076, z, 16.56, 0.072, 0.091)
    for (let k = 0; k < 8; k++) {
      const x = centre(k, 8, 16.1) - 0.25
      cyl(ivory, x, 3.947, z, 0.029, 0.294)
      cyl(0xe2d8cd, x, 3.774, z, 0.095, 0.26, 0.47)
      cyl(glow, x, 3.655, z - 0.062, 0.083, 0.014, 0.47)
    }
  }
  for (const [x, id] of [
    [-3.481, 2],
    [2.782, 3],
  ]) {
    const z = -9.784
    f.box(oak, x, 1.283, z, 0.146, 2.573, 0.15)
    for (let s of side) {
      f.box(oak, x + 0.49 * s, 0.926, z + 0.061, 0.105, 1.878, 0.141, s * 0.213)
      f.box(walnut, x + 0.516 * s, 0.174, z + 0.041, 0.091, 0.131, 1.09)
    }
    f.box(0xa67349, x, 0.965, z + 0.123, 1.555, 0.113, 0.283)
    f.box(bronze, x, 2.177, z + 0.086, 0.252, 0.092, 0.26)
    pictures.hang(f, id, x, 1.589, z + 0.187, 1.297, 0.979)
    shade(x, 0.038, z + 0.326, 1.912, 1.047)
  }
  // Stained cloth, brush jar and little pots of pigment.
  const table = -0.614
  f.box(oak, table, 0.857, -9.858, 1.451, 0.084, 0.853)
  for (let s of side)
    for (let t of side) f.box(walnut, table + s * 0.633, 0.425, -9.858 + t * 0.334, 0.086, 0.865, 0.091)
  f.box(0x842f35, table, 0.717, -9.424, 1.546, 0.494, 0.053)
  for (let j = 0; j < 5; j++) f.box(0xd5a666, table, 0.557 + 0.075 * j, -9.39, 1.532, 0.017, 0.009)
  cyl(0x526f73, table, 1.067, -9.868, 0.138, 0.337)
  for (let j = -3; j <= 3; j++) {
    const a = -0.156 * j
    cyl(0xad814f, table + j * 0.051, 1.357, -9.881, 0.013, 0.431, 0, 0, a)
    cyl(0x403638, table + j * 0.082, 1.577, -9.881, 0.023, 0.083, 0, 0, a)
  }
  for (let j = 0; j < 3; j++)
    cyl([0xb04625, 0x3c6481, 0xdd9945][j], table + 0.241 + j * 0.153, 0.963, -9.672, 0.067, 0.141)
  for (let i = 0; i < 5; i++) {
    const x = -6.19 + i * 2.75
    cyl(bronze, x, 0.531, -8.521, 0.027, 0.973)
    cyl(basalt, x, 0.074, -8.521, 0.155, 0.053)
    orb(bronze, x, 1.014, -8.521, 0.119)
    if (i === 4) break
    for (let j = 0; j < 12; j++) {
      const y = (t) => 0.918 - 0.196 * Math.sin((t * PI) / 12)
      f.box(
        0x842c26,
        x + ((j + 0.5) * 2.75) / 12,
        (y(j) + y(j + 1)) / 2,
        -8.521,
        0.239,
        0.034,
        0.032,
        Math.atan2(y(j + 1) - y(j), 0.229),
        false,
      )
    }
  }
  f.box(0x915732, 5.914, 0.494, -5.839, 0.697, 0.129, 2.641)
  for (let k of side) f.box(basalt, 5.914, 0.251, -5.839 + k * 1.062, 0.512, 0.447, 0.129)
  for (let a of [-6.59, 1.766, 5.889])
    pictures.hang(f.shift(a, -2.307, PI), a < 0 ? 25 : a < 3 ? 26 : 27, 0, 2, 0.016, 2.026, 1.513)
  // A new landscape frieze in the stepped recess on the street.
  pictures.hang(f, 8, 3.48, 9.189, 0.101, 10.64, 2.166, true)
  pictures.finish()
}

function tuffWall(f, left, right, bottom, top) {
  // Jointed square and oblong stones, with a few darker inclusions.
  const tones = [0xd7aca0, 0xc89481, 0xe2b9a1, 0xd0a399, 0xc89b8b, 0xb8907d, 0xdcc2b6]
  f.panel((left + right) / 2, bottom, top, 0.022, right - left, 0x8b6657, 1)
  for (let i = 0; bottom + 0.553 * i < top; i++) {
    const y = bottom + i * 0.553
    for (let j = 0, x = left; x < right; j++) {
      const k = Math.abs(i * i * 523 + j * 73 + i * 91 + j * j * 41)
      const width = Math.min(right - x, 0.383 + (k % 7) * 0.108)
      f.panel(
        x + width / 2,
        y + 0.005,
        Math.min(y + 0.547, top),
        0.035,
        width - 0.012,
        tones[(k + 3 * i * j) % tones.length],
        1,
        0.934,
      )
      x += width
    }
  }
}
export function sarianHouse(f, outline) {
  // The main wall is built around the open passage below the arch.
  outline(
    14.74,
    tuff,
    (e, w) => {
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < Math.floor(w / 3.15); i++)
          e.window(
            centre(i, Math.floor(w / 3.15), w),
            1.173 + j * 4.182,
            3.19 + j * 4.182,
            1.63,
            0.057,
            i + j,
            false,
          )
      e.box(ivory, 0, 14.602, 0.032, w, 0.352, 0.328)
    },
    museumId,
    (e) => Math.cos(e.dir) > 0.998 && Math.abs(e.z) < 0.021,
  )
  for (let [x, u] of [
    [-10.02, gate - 1.56],
    [gate + 1.56, 10.02],
  ]) {
    tuffWall(f, x, u, 0, 4.416)
    f.box(stone, (x + u) / 2, 0.205, 0.066, u - x, 0.411, 0.124)
  }
  tuffWall(f, -10.02, 10.02, 4.416, 11.632)
  f.panel(0, 11.632, 14.736, 0.024, 20.04, ivory, 21)
  for (let k of side) f.box(stone, k * 9.815, 5.802, 0.061, 0.211, 11.658, 0.32)
  for (let y of [11.64, 14.661]) f.box(ivory, 0, y, 0.259, 20.159, 0.238, 0.74)
  windows(f, 0.716, 11.849, 0.142, 16.799, 2.45, 13)
  f.box(0x7b6a62, 0.71, 12.806, 0.213, 16.744, 0.052, 0.059)
  for (let i = 0; i < 3; i++) windows(f, 1.03 + i * 3.064, 5.159, 0.062, 2.811, 1.649, 3, grey, 0xa4bac8)
  for (let y of [5.104, 6.823]) f.box(stone, 4.087, y, 0.105, 9.07, 0.114, 0.181)
  for (let k of side) {
    f.box(0x825d48, 3.477 + k * 5.394, 9.17, 0.112, 0.158, 2.456, 0.242)
    f.box(0x815e49, 3.477, 9.17 + k * 1.167, 0.097, 10.88, 0.152, 0.232)
    f.box(stone, 3.477 + k * 5.112, 10.19, 0.172, 0.585, 0.404, 0.202)
    f.box(0x755344, 3.55, 2.214 + k * 0.775, 0.072, 10.72, 0.067, 0.116)
  }
  f.panel(3.55, 1.487, 2.963, 0.071, 10.719, 0x975e4c, 1)
  f.sign(
    label('ՄԱՐՏԻՐՈՍ ՍԱՐՅԱՆԻ ՏՈՒՆ-ԹԱՆԳԱՐԱՆ', 'transparent', '#ffe7a9', 10.52),
    2.443,
    2.526,
    0.112,
    7.554,
    0.703,
  )
  f.sign(
    label('MARTIROS SARIAN HOUSE-MUSEUM', 'transparent', '#ffeecf', 14),
    2.206,
    1.898,
    0.112,
    6.966,
    0.538,
  )
  f.sign(label('Սարյան', 'transparent', '#ffe09d', 3.11), 7.503, 2.19, 0.126, 2.382, 0.934)
  // Two pavement displays, set out of the arch's walking line.
  for (const [i, x] of [-8.28, 8.02].entries()) {
    const a = f.shift(x, 1.82, i ? 0.12 : -0.15)
    a.box(basalt, 0, 0.08, 0, 1.137, 0.164, 0.5)
    a.box(oak, 0, 1.08, 0, 1.036, 2.037, 0.104)
    a.panel(0, 0.348, 1.921, 0.064, 0.91, ivory, 21)
    for (let k = 0; k < 6; k++)
      a.box(
        [0xb75d3d, 0x546574, 0xdfb364, 0x5e7541, 0xa97458, 0x5b9cb3][(i + k) % 6],
        0,
        0.673 + k * 0.185,
        0.076,
        0.791,
        0.18,
        0.012,
      )
    a.sign(label('ՍԱՐՅԱՆ', '#6a372c', '#ffe7bf', 4), 0, 1.82, 0.109, 0.814, 0.201)
  }
  stairGlass(f)
  portal(f)
  studio(f)
}

// The former central post office. A low, deep sorting hall carries a
// narrower slab with eight window bays and seven projecting vertical fins.
export function hayPost(f, outline) {
  postWorks(f)
  // A partial strip-out. Keep the silver frames over the dark, empty bays.
  // The precise gaps off the photographed face are inferred.
  const stripped = [0x12, 0x04, 0x46, 0x41, 0x18, 0x40, 0x4c, 0x01, 0x20, 0x00, 0x84, 0x00, 0x41, 0x20, 0x80]
  const sand = 0xe4c695,
    silver = 0xbbc4c1,
    teal = 0x59808c
  outline(8.842, 0xc4a884, (e, w) => {
    e.box(sand, 0, 8.621, 0.032, w, 0.374, 0.379)
    if (Math.abs(e.z) < 0.25) return
    const n = Math.floor(w / 3.219)
    if (n < 1) return
    for (let y of [1.136, 5.398]) windows(e, 0, y, 0.071, w - 0.681, 2.022, n * 2, silver)
  })
  for (const s of side) {
    const g = f.shift(15.49 * s, 0.01)
    windows(g, 0, 0.212, 0.096, 22.817, 6.766, 9, silver, 0x90a2a5)
    for (const y of [2.21, 5.002]) g.box(silver, 0, y, 0.15, 22.783, 0.131, 0.161)
    g.box(basalt, 0, 0.013, 0.108, 22.966, 0.609, 0.479)
  }
  f.panel(0, 0, 6.996, 0.041, 11.742, 0x956455, 0)
  f.box(0x825344, 0, 1.774, 0.111, 5.27, 3.609, 0.267)
  windows(f, 0, 0.408, 0.285, 4.394, 2.85, 6, bronze)
  f.box(0xafb4b2, 0, 4.874, 1.911, 13.624, 0.706, 4.018)
  f.box(grey, 0, 4.473, 1.898, 13.626, 0.101, 4.027)
  f.sign(label('Հ Ա Յ Փ Ո Ս Տ', '#613e35', '#f8d49c', 6.1), 0, 3.886, 0.17, 5.761, 0.847)
  f.sign(label('HAYPOST', '#283e59', '#f2e7cf', 5.01), 0, 4.867, 3.934, 3.022, 0.586)
  for (const [i, { width, top, end }] of postSteps.entries()) {
    f.box(i % 2 ? 0x837870 : 0x90847a, 0, top - 0.865, (end - 0.279) / 2, width, 1.73, end + 0.279)
    f.box(0xaca297, 0, top - 0.022, end, width, 0.044, 0.039)
  }
  for (let s of side) {
    const g = f.shift(s * 12.5, 0.344)
    g.box(0x887568, 0, -0.231, 1.963, 3.058, 1.167, 4.162)
    for (let i = 0; i < 5; i++)
      orb(i % 2 ? 0x537535 : 0x40582e, 0 + s * 0.128, 0.569, i * 0.644 + 0.546, 1.688, 1.196, 1.321)
  }
  f.box(sand, 0, 33.563, -16.374, 29.413, 50.348, 22.189)
  f.box(0xa1937f, 0, 58.69, -16.367, 29.901, 0.928, 22.521)
  f.box(basalt, 0, 59.177, -16.367, 30.056, 0.172, 22.692)
  for (let s of side) {
    const g = f.shift(0, -16.374 + 11.115 * s, s === 1 ? 0 : PI)
    g.panel(0, 8.881, 57.918, 0.021, 22.314, teal, 21)
    for (let i = 0; i < 8; i++) {
      const x = centre(i, 8, 22.208)
      for (let j = 0; j < 15; j++) {
        const y = 8.921 + j * 3.245
        const removed = stripped[j] & (1 << i)
        g.panel(x, y, y + 0.909, 0.043, 2.716, j % 3 ? 0x637f8a : 0x516976, 21)
        if (removed) {
          g.panel(x, y + 0.942, y + 3.145, 0.044, 2.694, 0x252731, 21, 0.44)
          g.panel(x + 0.96, y + 0.947, y + 2.97, 0.056, 0.28, 0x655e59, 21)
          g.panel(x - 0.19, y + 0.974, y + 1.18, 0.06, 2.24, 0x796f67, 21)
        } else {
          g.panel(x, y + 0.942, y + 3.145, 0.044, 2.694, 0x7998a0, 21, 0.67)
          g.panel(x, y + 0.997, y + 3.04, 0.053, 2.61, 0x8db4c1, 6 + ((i * 7 + j * 5) % 6))
        }
        for (const k of [-1, 1])
          if (!removed || i % 2 === 0) g.panel(x + 0.447 * k, y, y + 3.223, 0.075, 0.058, silver, 21)
      }
    }
    for (let j = 0; j < 16; j++) g.box(grey, 0, 8.921 + j * 3.245, 0.066, 22.203, 0.112, 0.223, 0, false)
    for (let k = -3; k <= 3; k++) g.box(silver, k * 2.776, 35.065, 0.62, 0.215, 52.38, 1.308)
    const flank = f.shift(s * 14.742, -16.367, s > 0 ? -PI * 0.5 : PI * 0.5)
    flank.panel(0, 9, 58, 0.031, 22.167, 0xe2c9aa, 1)
    flank.panel(0, 9, 57.804, 0.062, 4.16, 0x807e74, 21)
    for (let k = 0; k < 15; k++)
      flank.panel(0, 9.703 + k * 3.215, 11.928 + k * 3.215, 0.079, 2.58, 0x90a4aa, 6 + (k % 6))
  }
  for (let j = 0; j < 8; j++) {
    const x = centre(j, 8, 24.64),
      h = 1.816 + ((j * 7) % 4) * 0.841
    cyl(grey, x, 59.218 + h / 2, -14.521, 0.071, h)
    if (j % 2) for (let v of side) f.box(silver, x + 0.306 * v, 58.523 + h, -14.52, 0.273, 1.333, 0.436)
  }
}
