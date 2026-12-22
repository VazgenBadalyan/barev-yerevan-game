import { row, band, ledge, casement, opening, balustrade, iron, linen, sides } from './amiryanStone.js'
import { lattice, ac, cornice } from './amiryanWest.js'

// Mashtots. Only the photographed wall receives the reconstructed bay pattern.
// Positions are fractions of the street edge. Height data remains separate.
const tea = 0xbc8968,
  grey = 0x6d6462,
  basalt = 0x504545,
  claret = 0x72362f,
  chalk = 0xddd5c1,
  walnut = 0x5c392e
// key, edge, bays, main wall, plinth, stacks by bay, enclosed levels,
// first-floor parapets, arches over top windows, heavier stone base
const blocks = new Map([
  [218635811, [5, 21, 0xb57456, 0x784d41, [1, 5, 7, 12, 17, 19], ['7.2', '12.3'], [5, 12], [], false]],
  [543673138, [1, 12, 0xba775a, 0x956854, [2, 3, 8], ['2.2'], [8], [0, 1, 4, 5, 6, 7, 10, 11], false]],
  [543673139, [1, 15, 0xc1825d, 0xa2765d, [1, 4, 6, 9, 10], ['10.1'], [4], [0, 2, 3, 5, 7, 8, 11], false]],
  [133142445, [3, 19, 0xccc2b5, 0x7b7165, [0, 3, 6, 12, 15, 18], ['12.3', '0.4'], [6, 12], [], false]],
  [218664809, [4, 6, 0xc68d76, basalt, [2, 3], ['2.2', '3.2'], [], [0, 1, 2, 3, 4, 5], false]],
  [
    33291484,
    [
      6,
      31,
      0xa69686,
      0x79655b,
      [0, 2, 6, 7, 10, 13, 18, 21, 24, 26, 29],
      ['6.3', '2.4', '10.2', '29.4'],
      [10, 18],
      [],
      false,
    ],
  ],
  [
    218703432,
    [2, 16, 0xb47258, 0x8f5744, [1, 4, 7, 8, 12, 15], ['4.3'], [7, 8], [1, 2, 4, 6, 7, 8, 9, 11, 13], false],
  ],
  [
    217850623,
    [1, 29, 0xe1ad81, 0x746660, [1, 4, 7, 12, 14, 16, 19, 24, 27], ['4.4', '19.3'], [12, 14, 16], [], true],
  ],
  [476047385, [0, 20, 0xac856e, 0x8d725f, [0, 3, 7, 10, 13, 18], ['3.4', '10.2'], [3, 18], [], false]],
  [476047387, [0, 7, 0xdac297, 0x887d6c, [1, 3], [], [], [], false]],
  [82550784, [2, 8, 0xc3876d, 0x9b604a, [2, 6], ['2.3', '6.1'], [2], [], false]],
  [445336952, [1, 6, 0xc88e72, 0xb68570, [0, 5], ['5.3'], [0], [], true]],
  [218703436, [5, 8, 0xad8262, 0x86583d, [0, 3, 6], ['3.3'], [6], [0, 2, 3, 5, 6, 7], false]],
  [
    33292765,
    [
      7,
      25,
      0x967260,
      0x7b5a4a,
      [0, 4, 6, 11, 14, 16, 19, 22, 24],
      ['6.3', '19.2', '11.2'],
      [11, 16, 19],
      [2, 3, 9, 13, 15, 20],
      false,
    ],
  ],
  [33230613, [4, 10, 0xc79d90, 0xbb9586, [0, 3, 7, 9], ['9.4'], [], [], true]],
  [82550775, [1, 6, 0x926753, 0x795645, [2, 4], ['2.2', '4.3'], [4], [], false]],
  [819526203, [1, 11, 0xd49a81, 0xaa7366, [1, 4, 6, 9], ['9.2'], [4, 6], [], true]],
  [1252633288, [0, 9, 0xd9ac9b, 0x996454, [0, 2, 5, 6], ['5.2'], [2, 5], [0, 4, 7], true]],
])
export function mashtotsStudy(b, k) {
  const { id, pts } = b
  if (id === 169632898 && k === 9) return arched
  if (id === 82550806 && k === 4) return alley
  if (id === 82550809 && k === 5 && pts.length === 8) return highWing
  if (id === 49173320 && k === 1) return doors
  if ((id === 631060829 && k === 13) || (id === 631060830 && k === 5)) return gold
  if (id === 476047387 && pts.length !== 6) return false
  if (blocks.get(id)?.[0] === k) return flats
}
function lower(f, w, h, tint, base, y) {
  f.panel(0, -0.426, h, 0.045, w, tint, 1, 1.32)
  f.panel(0, -2.98, y, 0.069, w, base, 1)
  ledge(f, 0, y, 0.242, w, 0.172, 0.192, base, 1)
}
function roundWindow(f, x, y, r, height, z, tint, i) {
  opening(f, x, y, y + height, r, r * 0.857, z + 0.192, 0.136, tint, 0.168, 0x403439)
  casement(f, x, y + 0.02, 1.88 * r, height - 0.049, z + 0.057, i, walnut, 0x909aa7)
  for (const j of [-1, 0, 1]) {
    const p = y + height
    f.quad(
      [
        [x - 0.024, p, z + 0.062],
        [x + 0.024, p, z + 0.062],
        [x + j * r * 0.605 + 0.024, p + r * (j === 0 ? 0.86 : 0.658), z + 0.062],
        [x + j * r * 0.605 - 0.024, p + r * (j === 0 ? 0.86 : 0.658), z + 0.062],
      ],
      21,
      walnut,
    )
  }
}
function folded(f, x, y, w, colour) {
  const n = Math.max(4, Math.round(w / 0.257))
  row(
    n,
    w,
    (u, i) => {
      const paint = i % 2 ? colour : 0xf5dab4
      const pt = (d, y, z) => [u + (d * w) / n, y, z]
      f.quad(
        [pt(-0.5, y, 0.213), pt(0.5, y, 0.213), pt(0.5, y - 0.42, 1.698), pt(-0.5, y - 0.42, 1.698)],
        21,
        paint,
      )
      band(f, u, y - 0.51, 1.698, w / n, 0.196, paint)
    },
    x,
  )
}
function ironBars(f, x, y, w, h, z) {
  row(Math.round(w / 0.133), w, (u) => band(f, u, y + h / 2, z, 0.025, h, iron), x)
  for (const j of [0.182, 0.718]) band(f, x, y + h * j, z + 0.014, w, 0.033, iron)
}
function glazed(f, x, y, w, top, tint, i) {
  f.panel(x, y, top, 0.128, w + 0.174, iron, 21)
  f.panel(x, y + 0.086, top - 0.096, 0.149, w, tint, i % 4 === 1 ? 29.25 : 12 + ((i * 5) % 9))
  for (const d of [-0.49, 0.49, i % 2 ? 0.111 : -0.18])
    band(f, x + d * w, (y + top) / 2, 0.18, 0.055, top - y, iron)
  band(f, x, top - 0.428, 0.185, w, 0.046, iron)
}
function arched(b, k, f, w, h, grade, busy) {
  const face = 0xe5bd96
  lower(f, w, h, face, 0xbe9377, 0.72)
  ledge(f, -0.386 * w, h / 2, 0.397, w * 0.209, h, 0.38, 0xdbad8a, 1)
  for (const a of [-0.496, -0.284, 0.475]) ledge(f, w * a, h * 0.485, 0.481, 0.33, h * 0.974, 0.459, face, 1)
  row(
    4,
    w * 0.723,
    (x, i) => {
      if (!busy(x, 1.18)) roundWindow(f, x, 0.067, 1.248, 2.118, 0.092, 0xb17b5e, i)
      for (let j = 0; j < 3; j++) {
        const y = [4.104, 7.672, 10.926][j]
        for (const s of sides)
          roundWindow(f, x + s * 0.733, y, 0.577, j === 0 ? 1.928 : 1.423, 0.091, 0xbf8e6e, i + j)
        if (j === 0) ledge(f, x, y - 0.13, 0.491, 2.76, 0.189, 0.466, 0xb38366, 1)
      }
    },
    w * 0.099,
  )
  const x = -0.393 * w
  casement(f, x, grade(x) + 0.073, 2.113, 2.7, 0.434, 3, walnut)
  folded(f, x, 3.243, 2.67, 0x584536)
  for (let i = 0; i < 3; i++)
    roundWindow(f, x, [4.53, 7.5, 10.98][i], 0.568, i === 0 ? 0.549 : 1.397, 0.452, 0xc08e6f, i)
  for (const y of [3.382, 7.22, 10.446]) ledge(f, 0, y, 0.524, w, 0.107, 0.473, 0xc49a72, 1)
  cornice(f, w, h, 0xd9a172)
}
function alley(b, k, f, w, h, grade, busy) {
  lower(f, w, h, 0xd2b9a8, 0xb19686, 0.32)
  row(7, w, (x, i) => {
    if (!busy(x, 1.311)) {
      casement(f, x, 1.61, 2.819, 1.006, 0.11, i, grey)
      ironBars(f, x, 1.59, 2.83, 1.052, 0.228)
    }
    casement(f, x, 4.81, 3.32, 0.986, 0.116, i + 3, grey)
    if (i % 3) casement(f, x, 8.278, 2.014, 1.23, 0.109, i + 2, grey)
  })
  for (const y of [3.69, 3.743]) band(f, 0, y, 0.197, w, 0.042, basalt)
  for (const x of [-0.411, 0.082, 0.361]) band(f, w * x, h / 2, 0.208, 0.082, h, grey)
}

function gold(b, k, f, w, h, grade, busy) {
  const tower = b.id === 631060829
  lower(f, w, h, tower ? 0xf0b646 : 0xcd8f32, 0x6c5042, 0.59)
  row(6, w - 0.527, (x, i) => {
    if (!busy(x, 1.215)) glazed(f, x, 0.137, 2.823, 3.39, 0x9f8e86, i)
    if (i === 0 && tower) {
      ledge(f, x, h / 2, 0.693, w / 6, h, 0.686, 0xe8b165, 22)
      for (let j = 0; j < 4; j++) casement(f, x, 4.16 + j * 3.302, 1.011, 2.087, 0.742, j, walnut)
      band(f, x, h - 1.242, 0.739, w / 6, 0.32, 0xa57136)
    } else
      for (let j = 0; j < 4; j++) {
        const y = j * 3.231 + 4.118,
          wide = i === 5 || (!tower && i === 2)
        casement(
          f,
          x,
          y,
          wide ? 2.33 : 1.495,
          wide ? 2.148 : 1.727,
          0.124,
          i + j,
          (i + j) % 3 === 2 ? linen : walnut,
        )
        if (wide) lattice(f, x, y + 0.079, 2.853, 0.799, walnut)
        else if ((i + j) % 5 === 1) ac(f, x + 0.962, y + 0.188)
      }
  })
  for (const s of sides) folded(f, (s * 0.202 + (tower ? 0.086 : 0)) * w, 3.579, w * 0.384, 0xb42c26)
  cornice(f, w, h, 0x925e2f)
}
function highWing(b, k, f, w, h, grade, busy) {
  lower(f, w, h, 0xca995b, 0xaf8152, 3.905)
  row(14, w - 0.504, (x, i) => {
    if (!busy(x, 1.497)) glazed(f, x, 0.126, 2.914, 3.483, 0xb1a198, i)
    for (let j = 0; j < 4; j++) {
      const y = 4.602 + j * 3.153
      casement(f, x, y, i > 7 ? 1.98 : 2.584, 1.714, 0.123, j + i, j % 2 ? 0xdccbb4 : 0x827876)
      if ((j * 2 + i) % 7 === 1) ac(f, x + 1.28, y + 0.12)
      if (i === 10 || i === 11) {
        if (j % 3 === 0) lattice(f, x, y - 0.061, 2.984, 0.827)
        else ledge(f, x, y + 0.012, 0.964, 3.414, 0.884, 0.951, j === 5 ? 0x887d65 : tea, 1)
      }
    }
  })
  ledge(f, -w * 0.25, 16.929, 0.364, w * 0.5, 0.468, 0.314, 0xb87942, 1)
  cornice(f, w, h, 0xab743e)
}
function doors(b, k, f, w, h, grade, busy) {
  lower(f, w, h, 0xcab7ab, 0x7c6b60, 4.592)
  ledge(f, 0, 12.279, 0.419, 17.201, 15.121, 0.403, 0xaf836c, 1)
  for (const x of [-8.31, 8.31, -w * 0.423, w * 0.423])
    ledge(f, x, 11.864, 0.642, 0.717, 13.52, 0.63, 0x9f6a58, 1)
  row(16, w - 0.449, (x, i) => {
    const inside = i >= 6 && i <= 9
    if (!busy(x, 1.296)) {
      if (inside && (i === 6 || i === 9)) {
        const lo = grade(x) + 0.079,
          H = 4.206 - lo
        ledge(f, x, lo + H / 2, 0.524, 2.717, H, 0.494, 0xe1a342, 21)
        for (const side of sides) {
          for (const v of [0.34, 0.541, 0.844])
            ledge(f, x + side * 0.644, lo + v * H, 0.556, 1.106, H * 0.151, 0.044, 0xb07734)
          band(f, x + side * 0.138, lo + 1.143, 0.587, 0.049, 0.273, iron)
        }
        for (const u of [-1.329, -0.061, 0.031, 1.329]) band(f, x + u, lo + H / 2, 0.547, 0.065, H, walnut)
        for (const v of [0.13, 0.74, 0.951]) band(f, x, lo + H * v, 0.547, 2.685, 0.079, walnut)
      } else {
        const lo = grade(x) + 0.096
        f.panel(x, lo, 4.227, 0.127, 3.16, iron, 21)
        f.panel(x, lo + 0.078, 4.136, 0.168, 3.041, 0x888683, 29.25)
        for (const s of [-0.914, 0, 0.914])
          band(f, x + s, (lo + 4.22) * 0.5, 0.189, 0.078, 4.226 - lo, basalt)
        for (const y of [0.17, 1.113, 2.962]) band(f, x, y, 0.202, 3.157, 0.062, basalt)
      }
    }
    for (let j = 0; j < 5; j++) {
      const y = 5.24 + j * 3.038,
        d = inside ? 0.483 : j === 1 ? 0.39 : 0.135
      casement(f, x, y, inside ? 1.916 : 1.357, 1.895, d, i + j, inside ? 0x755340 : grey)
      if (!inside && j === 1) ledge(f, x, y + 1.182, 0.335, 2.223, 2.298, 0.211, 0xd1c2ae, 1)
      if (inside && j !== 4) {
        ledge(f, x, y - 0.097, 1.61, (w - 0.449) / 16, 0.249, 1.471, 0x996151, 1)
        for (const step of [0.232, 0.426, 0.693]) band(f, x, y + step, 1.595, (w - 0.449) / 16, 0.074, iron)
        ironBars(f, x, y, (w - 0.449) / 16, 0.714, 1.581)
      } else if (j === 0) balustrade(f, x, y - 0.108, 0.561, 2.659, 0xa99785, 0.628)
    }
  })
  for (const y of [4.624, 11.075, 16.638]) ledge(f, 0, y, 0.694, w, 0.277, 0.668, 0xaa7866, 1)
  cornice(f, w, h, 0x936855)
}

function shops(id, f, x, y, index, w, busy, base) {
  if (busy(x, w * 0.406)) return
  const high = id === 218664809
  if (high || id === 33230613) {
    const arch = high && index === 5
    if (arch) opening(f, x, y + 0.07, 2.197, 1.18, 0.619, 0.314, 0.162, linen)
    const start = high && index === 5 ? y + 0.026 : 0.982
    casement(f, x, start, 1.593, 2.639 - start, 0.153, index, high ? chalk : walnut)
    if (!arch) ironBars(f, x, 0.93, 1.738, 1.761, 0.239)
    return
  }
  const neon = (id === 543673138 && (index === 6 || index === 7)) || (id === 543673139 && index === 11)
  const paint = neon
    ? 0x70bd11
    : id === 133142445 && index >= 7 && index <= 11
      ? 0xbf2023
      : id === 218703436 && index === 3
        ? 0xd44f15
        : id === 819526203
          ? 0x232322
          : base
  glazed(f, x, y + 0.114, w * 0.776, 2.996, neon ? 0x96c46e : 0xa49991, index)
  ledge(f, x, 3.071, 0.291, w * 0.856, 0.459, 0.231, paint)
  if (id === 82550775 && (index === 3 || index === 4)) {
    // Painted toy window on the corner of No. 40.
    const mark = (u, v, r, c) => {
      const point = (t) => [x + u + r * Math.cos(t), y + 1.171 + v + r * Math.sin(t), 0.254]
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 6,
          b = ((i + 1) * Math.PI) / 6
        f.quad([point(a), point(b), point(-b), point(-a)], 21, c)
      }
    }
    if (index === 3) {
      for (const s of sides) {
        mark(s * 0.183, 0.194, 0.119, 0xe57c36)
        mark(s * 0.232, -0.287, 0.137, 0xe57c36)
        mark(s * 0.142, -0.539, 0.118, 0xfb9c41)
      }
      mark(0, -0.312, 0.252, 0xe38537)
      mark(0, 0, 0.239, 0xff9f4a)
      for (const s of sides) mark(s * 0.076, 0.045, 0.023, iron)
    } else mark(0, -0.117, 0.352, 0xce4766)
  }
  if (neon || (id === 218703436 && index === 3)) band(f, x, 1.335, 0.209, w * 0.707, 0.851, paint)
  if (id === 1252633288 && index === 3) {
    // Trailing greenery around the dark shop door.
    for (let j = 0; j < 14; j++)
      for (const s of sides) {
        const v = y + 0.41 + (j * (2.789 - y)) / 13,
          d = 0.082 * Math.sin(j * 9.21)
        band(
          f,
          x + s * (w * 0.394 + d),
          v,
          0.338 + d,
          0.197 + j * 0.015,
          0.267,
          j % 3 === 0 ? 0x9a5034 : 0x475439,
        )
      }
  }
  if ([218703432, 33292765, 218635811].includes(id) && index % 6 === 1)
    folded(f, x, 3.167, w * 0.859, id === 218635811 ? 0x64342b : 0x7d2423)
}
function flats(b, k, f, w, h, grade, busy) {
  const { id } = b,
    [, count, tint, base, stacks, closed, stone, archedTop, heavy] = blocks.get(id)
  const a16 = id === 218664809,
    step = (h - 3.696) / (b.profile.floors - 1),
    bay = (w - 0.587) / count
  lower(f, w, h, tint, base, 3.518)
  if (id === 33230613) f.panel(w * 0.236, -0.142, 3.417, 0.104, w * 0.316, 0xe4dad1, 22)
  if (id === 133142445) ledge(f, 0, 3.681, 0.432, w, 0.286, 0.39, 0xada58f, 1)
  row(count, w - 0.587, (x, i) => {
    if (heavy) {
      for (let j = 0; j < 9; j++)
        ledge(f, x - bay * 0.49, 0.17 + j * 0.396, 0.154, 0.51, 0.366, 0.12, base, 1)
    }
    const arch = id === 543673139 && i === 11
    shops(id, f, x, grade(x), i, bay, busy, base)
    for (let j = 1; j < b.profile.floors; j++) {
      const y = 3.988 + step * (j - 1)
      const deck = stacks.includes(i),
        filled = closed.includes(i + '.' + j)
      const last = j === b.profile.floors - 1
      if (arch && j < 3) continue
      if ((archedTop.includes(i) && last) || (id === 218703432 && i === 7 && j === 2))
        roundWindow(f, x, y + (deck ? 0.043 : 0.36), 0.772, deck ? 1.758 : 1.416, 0.117, tint, i + j)
      else if (!filled)
        casement(
          f,
          x,
          y + (deck ? 0.075 : 0.485),
          id === 476047387 ? 1.24 : 1.487,
          deck ? 2.389 : 1.883,
          0.129,
          i + j,
          (i + 3 * j) % 5 === 3 ? walnut : a16 || id === 133142445 || id === 33291484 ? chalk : 0xa08975,
        )
      if (filled) {
        const tone = a16 ? (i === 3 ? 0x398267 : walnut) : (i + j) % 2 === 1 ? 0x9a826a : 0x74544b
        ledge(f, x, y + step * 0.429, 0.908, bay * 0.828, step, 0.836, tone, 22)
        casement(f, x, y + 0.729, bay * 0.751, 1.859, 0.943, i + j, i % 2 === 0 ? linen : tone)
        ledge(f, x, y + step - 0.098, 1.157, bay * 0.901, 0.119, 1.122, grey)
      } else if (deck) {
        if (stone.includes(i) && j === 1) {
          ledge(f, x, y - 0.073, 1.138, bay * 0.822, 0.216, 1.083, tint, 1)
          balustrade(f, x, y + 0.035, 1.043, bay * 0.724, tint, 0.716)
        } else if (last && a16) ledge(f, x, y + 0.326, 0.743, bay * 0.873, 0.768, 0.682, tint, 1)
        else lattice(f, x, y + 0.061, bay * 0.685, 0.919, i % 3 === 1 ? walnut : iron)
      } else if ((i * 4 + j * 7 + id) % 15 === 3 || (a16 && i === 4 && j === 2)) ac(f, x + 1.052, y + 0.701)
    }
    if (arch) {
      roundWindow(f, x, 3.788, 1.344, 4.608, 0.146, 0xaa6746, i)
      band(f, x, 6.87, 0.279, 2.611, 0.189, walnut)
      ac(f, x - 0.849, 4.239)
    }
    if (i % 6 === 2) {
      const u = x + bay * 0.465
      ledge(f, u, h / 2, 0.303, 0.091, h, 0.112, 0x846450)
      for (let j = 1; j < Math.floor(h / 3); j++) band(f, u, j * 3, 0.334, 0.127, 0.073, basalt)
    }
  })
  if (id === 217850623 || id === 445336952) {
    const x = id === 217850623 ? 0.023 * w : 0.063 * w
    ledge(f, x, 1.819, 0.392, 1.19, 1.574, 0.207, id === 217850623 ? claret : chalk)
    row(7, 1.116, (v) =>
      band(f, x, 1.819 + v, 0.415, 0.594 + 0.174 * Math.cos(9 * v), 0.026, id === 217850623 ? chalk : grey),
    )
  }
  if (id === 218703432) balustrade(f, 0, h - 0.031, 0.161, w - 0.44, tint, 0.741)
  if (a16 || id === 543673139 || id === 33292765) {
    for (const s of sides) ledge(f, s * w * 0.464, h * 0.606, 0.292, 0.512, h * 0.767, 0.257, tint, 1)
  }
  cornice(f, w, h, id === 133142445 ? grey : tint)
}

// The lower five floors continue beneath the taller wing. Keep a closed
// return wall where only the shorter roof reaches the courtyard.
export function mashtotsUpper(batch, ring, base) {
  for (const [i, a] of ring.entries()) {
    const d = ring[(i + 1) % ring.length],
      f = batch.edge([a.x, a.z], [d.x, d.z])
    const w = f.width
    f.panel(0, base - 0.053, base + 12.95, 0, w, 0xc88f50, 1)
    ledge(f, 0, base + 12.804, 0.284, w + 0.178, 0.292, 0.339, 0xaf844e, 1)
    if (w < 3.4) continue
    const n = Math.max(1, Math.round((w - 0.769) / 3.65))
    row(n, w - 0.695, (x, j) => {
      for (let l = 0; l < 4; l++) {
        const y = base + l * 3.16 + 0.578
        const rail = i === 0 && (j === 0 || j === 1 || j === n - 1)
        casement(f, x, y, rail ? 2.679 : 1.819, rail ? 2.158 : 1.716, 0.094, l + j, l % 2 ? grey : linen)
        if (rail) {
          if ((l + j) % 3 === 2) lattice(f, x, y + 0.04, 2.861, 0.944)
          else ledge(f, x, y + 0.134, 0.996, 2.897, 0.778, 0.972, l === 0 ? 0x927c63 : tea, 1)
        } else if ((l + 3 * j) % 7 === 0) ac(f, x + 0.924, y + 0.219)
      }
    })
  }
}
