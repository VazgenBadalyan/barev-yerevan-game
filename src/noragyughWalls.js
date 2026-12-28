import { sash, rail, aircon } from './prospectWalls.js'
import { drawEntries, wallEntries } from './entrances.js'
import { arbor } from './noragyugh.js'
import { dressWall } from './frontDress.js'

const iron = 0x393534,
  cream = 0xeee1cb,
  brass = 0xb48b46,
  timber = 0x754a35,
  pipe = 0xd09c43
const ends = [-1, 1]
function rod(add) {
  return (col, x, y, X, Y, z, t = 0.052) =>
    add((x + X) / 2, (y + Y) / 2, z, Math.hypot(X - x, Y - y), t, t, col, Math.atan2(Y - y, X - x))
}
// The two leaves close independently on the slope. The threshold is
// buried below the lower jamb, so the street can't show through the gate.
function gate(f, add, x, y, w, lintel, paint, style) {
  const door = Math.min(w * 0.858, style === 0 ? 1.35 : 3.12),
    half = door / 2
  const bar = rod(add)
  f.panel(x, y - 0.53, lintel + 0.11, 0.05, door + 0.17, iron, 21)
  for (const s of ends) {
    const u = x + (s * half) / 2
    f.panel(u, y - 0.41, lintel, 0.079, half - 0.038, paint, 21, 0.69)
    if (style === 2 || style === 0) {
      for (let i = 1; i < 5; i++) f.panel(x + (s * i * half) / 5, y - 0.3, lintel, 0.093, 0.025, iron, 21)
      for (const v of [y + 0.2, lintel - 0.39]) add(u, v, 0.108, half, 0.064, 0.05, iron)
    } else {
      for (const v of ends)
        for (const j of ends)
          bar(style === 1 ? 0x918275 : iron, u + v * half * 0.407, y + 1, u, y + 1 + j * 0.61, 0.122, 0.037)
      for (let i = 0; i < 4; i++)
        f.panel(u, lintel - 0.38 + 0.09 * i, lintel - 0.33 + 0.09 * i, 0.116, half - 0.085, iron, 21)
    }
    add(x + s * (half + 0.036), (lintel + y) * 0.5 - 0.144, 0.134, 0.103, lintel - y + 0.36, 0.196, iron)
  }
  add(x + 0.11, y + 1.04, 0.16, 0.162, 0.047, 0.087, brass)
  add(x, lintel + 0.09, 0.22, door + 0.3, 0.109, 0.431, iron)
  f.quad(
    [
      [x - half - 0.13, lintel + 0.14, 0.46],
      [x + half + 0.13, lintel + 0.14, 0.46],
      [x + half + 0.13, lintel + 0.29, 0.01],
      [x - half - 0.13, lintel + 0.29, 0.01],
    ],
    25,
    paint,
  )
}
function flowers(add, x, y, z, w, seed) {
  add(x, y, z, w, 0.175, 0.177, 0x975739)
  add(x, y + 0.087, z, w + 0.062, 0.052, 0.213, 0xbc724d)
  for (let i = 0; i < 5; i++) {
    const v = (i - 2) * w * 0.188,
      a = 0.49 * Math.sin(i + seed)
    add(x + v, y + 0.18, z, 0.18, 0.18 + a * 0.12, 0.155, i % 2 ? 0x52632a : 0x647c3b, a)
    if ((i + seed) % 3)
      add(
        x + v - 0.026,
        y + 0.264 + a * 0.063,
        z + 0.04,
        0.102,
        0.092,
        0.087,
        seed % 2 ? 0xb52f20 : 0xe3865d,
        -a,
      )
  }
}
function gallery(f, add, x, y, height, width, d, q, seed) {
  const paint = q.kind === 'timber' ? timber : q.paint
  const open = q.kind === 'veranda' || (q.kind === 'orchard' && d > 0.9)
  const w = width - 0.14
  add(x, y + height - 0.17, d / 2, w + 0.14, 0.17, d + 0.18, paint)
  if (open) {
    rail(add, x, y + 0.04, w - 0.18, d)
    for (const s of ends) {
      const u = x + s * (w / 2 - 0.06)
      add(u, y + height / 2, d, 0.111, height, 0.11, paint)
      rod(add)(paint, u, y + height - 0.81, u - 0.55 * s, y + height - 0.24, d, 0.078)
    }
  } else {
    add(x, y + 0.327, d / 2, w, 0.79, d, paint)
    const n = Math.max(2, Math.round(w / 0.735)),
      pane = w / n
    for (let a = 0; a < n; a++) {
      const u = x + (a + 0.5 - n / 2) * pane
      f.panel(
        u,
        y + 0.7,
        y + height - 0.18,
        d,
        pane - 0.042,
        seed % 2 ? 0xe2d7ca : 0xc7d2d0,
        7 + ((a + seed) % 3),
        0.78,
      )
      add(u - pane / 2, y + height * 0.57, d + 0.022, 0.066, height * 0.779, 0.077, paint)
    }
    add(x + w / 2, y + height * 0.57, d + 0.022, 0.066, height * 0.779, 0.077, paint)
    for (const v of [0.65, height - 0.63]) add(x, y + v, d + 0.051, w + 0.06, 0.075, 0.082, paint)
    for (const s of ends) {
      const u = x + (s * w) / 2
      f.quad(
        [
          [u, y + 0.68, 0.01],
          [u, y + 0.68, d],
          [u, y + height - 0.15, d],
          [u, y + height - 0.15, 0.01],
        ],
        28,
        0x77838a,
      )
    }
    for (let i = 0; i < 3; i++)
      f.panel(x, y + 0.12 + 0.15 * i, y + 0.15 + 0.15 * i, d + 0.026, w - 0.07, iron, 21)
  }
  if (seed % 3 === 1 && d > 0.45)
    flowers(add, x + 0.072, y + 0.693, d + 0.161, Math.min(w * 0.61, 1.16), seed)
}

// Broad hipped clerestory and four glazed peaks on the avenue frontage.
function mojo(f, add, sign, top, ground) {
  const bar = rod(add),
    green = 0x5f704e,
    gold = 0xc79f51
  const x = 3.1,
    y = top - 0.21
  const ring = (a, b, w, h) => [
    [a - w, y + h, b + 2.76],
    [a + w, y + h, b + 2.76],
    [a + w, y + h, b - 2.76],
    [a - w, y + h, b - 2.76],
  ]
  const eaves = ring(-6.99, -2.9, 8.92, 1.12)
  const ridge = [
    [-13.15, y + 2.21, -2.9],
    [-0.83, y + 2.21, -2.9],
  ]
  add(-6.99, y + 0.52, -2.98, 16.9, 1.15, 5.26, 0x594e32)
  for (let j = 0; j < 7; j++) {
    const u = -6.99 + (j - 3) * 2.409
    f.panel(u, y + 0.23, y + 0.99, -0.281, 2.26, 0x58645d, 28.2)
    add(u - 1.127, y + 0.61, -0.225, 0.084, 0.95, 0.107, brass)
  }
  for (const [i, [a, b]] of [
    [0, 1],
    [1, 1],
    [1, 0],
    [0, 0],
  ].entries())
    f.quad([eaves[i], eaves[(i + 1) % 4], ridge[b], ridge[a]], 25, green, null, 0.89)
  add(-6.99, y + 1.09, -0.157, 17.93, 0.102, 0.133, gold)
  for (const u of [-10.06, -3.92]) add(u, y + 2.04, -1.7, 0.106, 1.19, 0.118, iron)
  add(-6.99, y + 2.38, -1.7, 8.54, 1.02, 0.169, iron)
  sign(4, -6.99, y + 2.38, -1.584, 8.47, 0.97)
  for (const u of [6.55, 9.67, 12.79, 15.91]) {
    for (const s of ends) {
      const a = [u + s * 1.55, y + 0.25, 0],
        b = [u, y + 1.36, -0.022]
      f.quad([a, b, [u, y + 1.36, -4], [a[0], a[1], -4]], 25, green)
      f.quad([[u, y + 0.25, 0.013], a, b, b], 28, 0x8daba2)
      bar(gold, a[0], a[1], u, b[1], 0.057, 0.094)
      bar(gold, u, y + 1.22, u + s * 0.72, y + 0.25, 0.074, 0.046)
    }
  }
  // The curved canopy has an inset tympanum and a thin metal rim. Wrap
  // the sheets back towards the lintel and leave the skyline open above.
  const rim = (i, depth, lip = 0) => [
    x + (1.469 + lip) * Math.cos((i * Math.PI) / 24),
    top - 0.93 + (1.68 + lip) * Math.sin((i * Math.PI) / 24),
    depth,
  ]
  for (let i = 0; i < 24; i++) {
    const a = rim(i, 1.18),
      b = rim(i + 1, 1.18),
      c = rim(i + 1, 1.18, 0.147),
      d = rim(i, 1.18, 0.147)
    f.quad([a, b, c, d], 21, i % 3 === 1 ? 0xa07d45 : gold)
    f.quad([d, c, rim(i + 1, -0.04, 0.147), rim(i, -0.04, 0.147)], 25, 0x89814c)
    f.quad([a, b, rim(i + 1, 0.49), rim(i, 0.49)], 21, 0x605039)
    f.quad(
      [[a[0], top - 0.94, 0.511], rim(i, 0.511), rim(i + 1, 0.511), [b[0], top - 0.94, 0.511]],
      21,
      0xb09953,
    )
    if (i % 3 === 0) add(a[0], a[1], 1.206, 0.051, 0.051, 0.043, cream)
  }
  // Dark entrance portal beneath the canopy, with brass hardware.
  for (const s of ends) {
    add(x + s * 1.5, (ground + top - 0.93) / 2, 0.89, 0.19, top - ground - 0.93, 0.48, timber)
    add(x + s * 0.517, ground + 1.29, 0.21, 1.02, 2.53, 0.19, 0x612f33)
    f.panel(x + s * 0.517, ground + 0.54, ground + 2.41, 0.317, 0.884, 0x534a44, 28.2)
    add(x + s * 0.132, ground + 1.15, 0.379, 0.033, 0.593, 0.044, gold)
  }
  // Repeat the roof medallion on the arched surround.
  for (let i = 0; i < 16; i++) {
    const point = (j, r) => [
      x + Math.cos((j * Math.PI) / 8) * r,
      top + 0.02 + Math.sin((j * Math.PI) / 8) * r,
      1.217,
    ]
    f.quad([point(i, 0.43), point(i + 1, 0.43), point(i + 1, 0.525), point(i, 0.525)], 21, brass)
    f.quad([point(i, 0.43), point(i + 1, 0.43), point(i + 1, 0), point(i, 0)], 21, cream)
  }
  for (const s of ends) {
    bar(iron, x + s * 0.198, top - 0.19, x + s * 0.198, top + 0.24, 1.23, 0.056)
    bar(iron, x, top - 0.04, x + s * 0.198, top + 0.24, 1.23, 0.053)
  }
  add(x, top - 0.55, 0.378, 2.55, 0.414, 0.195, timber)
  add(x, top - 0.55, 0.492, 0.283, 0.294, 0.087, gold, Math.PI / 4)
}

function shrub(f, x, y, z, seed) {
  // Offset the foliage tips and overlap the skirts to break up the outline.
  const ring = (j, i, depth) => {
    const t = (Math.PI * i) / 6,
      r = (0.422 - 0.059 * j) * (0.94 + 0.127 * Math.sin(t * 5 + j + seed)) * depth
    return [
      x + Math.cos(t) * r,
      y + j * 0.201 + 0.064 * Math.cos(3 * t + j + seed),
      z + Math.sin(t) * r * 0.795,
    ]
  }
  const leaves = [0x4b672c, 0x384f22, 0x536931, 0x486630, 0x657933]
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 12; i++) {
      const shade = leaves[(i + seed + j * 3) % leaves.length]
      f.quad(
        [ring(j, i, 1.13), ring(j, i + 1, 1.13), ring(j + 1, i + 1, 0.83), ring(j + 1, i, 0.83)],
        21,
        shade,
        null,
        1.19,
      )
    }
}
function avenue(q, k, f, add, sign, top, base, grade) {
  const w = f.width,
    front = k === q.front,
    restaurant = q.kind === 'mojo',
    bakery = q.kind === 'lavash',
    chemist = q.kind === 'chemist'
  const band = restaurant ? 0xbba062 : chemist ? 0x505c7c : 0xb15c37
  const n = q.sides[k].length,
    bay = w / n
  if (!front) {
    add(0, top - 0.093, 0.069, w, 0.216, 0.16, band)
    for (let i = 0; i < n; i++) {
      if (q.sides[k][i] === '-') continue
      const x = (i + 0.5 - n / 2) * bay
      sash(f, x, base + 1.04, Math.min(bay * 0.74, 1.94), 1.27, 0.05, iron, cream, restaurant ? 14 : 7)
    }
    return
  }
  const center = restaurant ? 3.1 : bakery ? -2.9 : 0
  const eave = top - (restaurant ? 0.58 : chemist ? 0.68 : 0.73)
  const d = chemist ? 0.42 : 1.06,
    post = restaurant ? timber : chemist ? 0x56678a : cream
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * bay
    const y = grade(x)
    const door = Math.abs(x - center) <= bay / 2
    const kind = restaurant
      ? i % 3 === 1
        ? 14
        : 28.2
      : bakery
        ? i === 0 || i === 4 || i === 5
          ? 12
          : 13
        : chemist
          ? 20
          : [12, 28, 12, 28.2, 13, 28, 18, 13, 12][i]
    const sill = restaurant ? y + 0.9 : y + 0.165
    f.panel(x, y - 0.33, eave, 0.042, bay, post, 21)
    f.panel(
      x,
      sill,
      eave - 0.091,
      0.075,
      bay - 0.141,
      restaurant ? 0x8c9a8a : chemist ? 0xb4ced3 : 0xdad1c2,
      kind,
    )
    if (restaurant) {
      f.panel(x, eave - 0.69, eave - 0.055, 0.094, bay - 0.119, 0xa89b79, 21, 0.76)
      for (let a = 0; a < 4; a++)
        f.panel(x, eave - 0.63 + 0.143 * a, eave - 0.613 + 0.143 * a, 0.102, bay - 0.114, 0x917556, 21)
      if (i % 2 === 0 && Math.abs(x - center) > 3) flowers(add, x, y + 0.689, 0.564, 1.154, 19 * i)
    } else if (bakery && (i === 1 || i === 3 || i === 4)) {
      f.panel(x, eave - 0.55, eave - 0.127, 0.158, bay - 0.06, 0x217153, 21)
    } else if (chemist && (i === 0 || i === 3)) {
      for (const [width, height] of [
        [0.93, 0.28],
        [0.28, 0.93],
      ])
        add(x, y + 1.4, 0.233, width, height, 0.047, 0x63a454)
    } else if (q.kind === 'counter' && [0, 1, 3, 5].includes(i)) {
      // Crossing steel grilles in front of the lower panes.
      const t = bay - 0.24,
        h = eave - sill - 0.6
      for (let j = 0; j < 5; j++)
        for (let a = 0; a < 4; a++)
          for (const s of ends) {
            const l = x - t / 2 + (t * j) / 5,
              b = sill + (h * a) / 4
            rod(add)(iron, l, b + (h * (1 - s)) / 8, l + t / 5, b + (h * (1 + s)) / 8, 0.17, 0.026)
          }
    }
    add(x - bay / 2 + 0.051, (y + eave) / 2, 0.135, 0.116, eave - y, 0.16, post)
    add(x, eave - 0.502, 0.129, bay, 0.059, 0.074, post)
    if (!door) add(x, (sill + eave) / 2, 0.138, 0.055, eave - sill, 0.06, post)
    if (restaurant) {
      if (!door && x < 1.46 && i % 2) shrub(f, x, y, 0.689, i)
      if (Math.abs(x - center) < 1.63) {
        // Leave both door leaves free of masonry at shin height.
        const dir = Math.sign(x - center),
          edge = x + dir * bay * 0.5,
          width = Math.abs(edge - center) - 1.31
        if (width > 0.01) add(edge - (dir * width) / 2, y + 0.39, 0.141, width, 1.011, 0.282, 0xbaab8d)
        continue
      }
      add(x, y + 0.39, 0.141, bay - 0.018, 1.011, 0.282, 0xbaab8d)
      add(x, y + 0.916, 0.21, bay, 0.095, 0.38, 0xd6c5a0)
    } else if (i % 2 === 0 || i === n - 1) {
      add(x - bay / 2 + 0.063, (y + eave) / 2 - 0.06, d - 0.159, 0.119, eave - y + 0.18, 0.105, post)
    }
  }
  // Recessed waiting bench, glass back and shallow metal roof at the shop end.
  if (q.kind === 'counter') {
    const u = -11.94,
      y = grade(u),
      steel = 0x485058
    for (const s of ends) {
      add(u + s * 2.023, y + 1.2, 1.12, 0.072, 2.4, 0.086, steel)
      add(u + s * 1.05, y + 0.226, 1.426, 0.099, 0.474, 0.302, iron)
    }
    add(u, y + 0.475, 1.426, 3.13, 0.086, 0.408, timber)
    add(u, y + 2.4, 1.68, 4.37, 0.131, 1.524, steel)
    f.panel(u, y + 0.638, y + 1.898, 1.11, 3.943, 0x7a8e8c, 28)
    add(u, y + 1.177, 1.138, 3.995, 0.088, 0.062, cream)
  }
  const canopy = (l, r) => {
    f.quad(
      [
        [l, eave, d],
        [r, eave, d],
        [r, top + 0.12, -0.25],
        [l, top + 0.12, -0.25],
      ],
      25,
      chemist ? 0x47568a : restaurant ? 0x7c875a : 0xc36b47,
      [
        [0, 0],
        [(r - l) / 2.7, 0],
        [(r - l) / 2.7, 0.48],
        [0, 0.48],
      ],
    )
    add((l + r) / 2, eave, d, r - l, 0.154, 0.132, band)
    add((l + r) / 2, eave - 0.094, d - 0.034, r - l, 0.042, 0.108, iron)
    if (!restaurant && !chemist) {
      for (let i = 0; i < 4; i++)
        add((l + r) / 2, eave + 0.118 + 0.18 * i, d - 0.14 - i * 0.276, r - l, 0.043, 0.079, 0x954631)
    }
  }
  if (restaurant) {
    canopy(-w / 2, center - 1.54)
    canopy(center + 1.54, w / 2)
    mojo(f, add, sign, top, grade(center))
    return
  }
  canopy(-w / 2, w / 2)
  const y = grade(center)
  for (const s of ends) {
    const x = center + s * 0.565
    add(x, y + 1.208, 0.178, 1.138, 2.414, 0.134, post)
    f.panel(x, y + 0.173, y + 2.283, 0.256, 1.014, 0xc5d3d2, 28.2)
    add(center + s * 0.128, y + 1.145, 0.309, 0.034, 0.434, 0.045, brass)
  }
  function fascia(row, x, w, h) {
    for (const s of ends) add(x + s * w * 0.363, top + 0.291, -0.16, 0.085, 0.804, 0.095, iron)
    add(x, top + 0.16 + h / 2, -0.16, w + 0.061, h + 0.063, 0.149, iron)
    sign(row, x, top + 0.16 + h / 2, -0.071, w, h)
  }
  if (chemist) fascia(2, 0, w - 0.29, 1.062)
  else if (bakery) fascia(0, -2.9, 8.22, 1.047)
  else {
    fascia(3, -7.33, 10.34, 0.892)
    fascia(5, 4.5, 10.08, 0.917)
  }
  if (bakery) {
    sign(1, 6.22, eave - 0.36, 0.249, 5.67, 0.517)
    for (const [j, x] of [0.81, 2.05, 9.31].entries()) {
      const y = grade(x)
      add(x, y + 0.948, 0.608, 1.033, 1.926, 0.93, j === 1 ? 0xaf3326 : 0x2e6077)
      f.panel(x, y + 0.222, y + 1.587, 1.093, 0.911, 0xaddbe1, 20)
      for (let i = 0; i < 4; i++) add(x, y + 0.359 + i * 0.312, 1.104, 0.896, 0.025, 0.026, cream)
    }
  }
}

function concreteFrame(q, k, f, add, top, base) {
  const n = q.sides[k].length,
    w = f.width
  for (let j = 0; j < n; j++) {
    const u = w * ((j + 0.5) / n - 0.5)
    f.panel(u, base + 0.36, top - 0.253, 0.043, w / n - 0.274, 0x453c34, 21, 0.48)
    add(u - w / n / 2 + 0.057, base + (top - base) / 2, 0.13, 0.277, top - base, 0.22, 0xcab99f)
    if (j % 4 === 1) add(u + (w / n) * 0.27, top + 0.27, 0.095, 0.041, 0.74, 0.041, iron)
  }
  for (const v of [top, (top + base) / 2]) add(0, v - 0.157, 0.119, w, 0.316, 0.31, 0xcfbc9e)
  f.panel(0, base - 0.2, base + 1.96, 0.29, w, 0xb9af95, 22)
}

export function noragyughWall(...args) {
  return dressWall(drawNoragyughWall, args)
}
function drawNoragyughWall(q, p, k, f, add, sign, top, base, grade, occupied) {
  const side = q.sides[k]
  if (!side || !side.replaceAll('-', '')) return
  if (q.kind === 'frame') return concreteFrame(q, k, f, add, top, base)
  if (q.shape === 'flat') return avenue(q, k, f, add, sign, top, base, grade)
  const entries = wallEntries(p, k, occupied)
  drawEntries(entries, f, add, grade, top)
  const w = f.width,
    bay = w / side.length,
    level = (top - base) / q.floors,
    primary = k === q.front
  const seed = q.id + 19 * k
  const bar = rod(add)
  let planted = false
  const yard = q.kind === 'shed' || q.kind === 'yard'
  const shutters = q.kind === 'cottage' || q.kind === 'gable'
  const cap = top - 0.079
  if (!side.includes('-')) {
    add(0, cap, 0.084, w, 0.139, 0.217, q.kind === 'timber' ? timber : iron)
    if (w > 3) {
      const u = w / 2 - 0.127,
        foot = grade(u)
      add(u, (cap + foot) / 2, 0.114, 0.084, cap - foot, 0.102, 0x756e63)
      if (primary) {
        const v = base + Math.min(2.86, level - 0.32)
        add(0, v, 0.183, w, 0.05, 0.057, pipe)
        add(-u, v - 1.09, 0.179, 0.051, 2.18, 0.062, pipe)
        add(0.26 - u, v - 1.74, 0.166, 0.35, 0.309, 0.139, 0x767771)
        add(0.26 - u, v - 1.74, 0.252, 0.207, 0.096, 0.043, iron)
        add(0.134 - u, v - 1.68, 0.179, 0.264, 0.055, 0.065, pipe)
      }
    }
  }
  for (let j = 0; j < side.length; j++) {
    const code = side[j]
    if (code === '-') continue
    const x = (j + 0.5 - side.length / 2) * bay,
      y = grade(x),
      r = seed + 5 * j
    const d = code === 'v' ? 0.197 : code === 'w' || code === 'g' ? 0.469 : 1.034
    const clear =
      !occupied(x, bay * 0.401) && !entries.some((e) => Math.abs(e.offset - x) < bay * 0.41 + 0.874)
    const door = code === 'g',
      decorated = primary || code === 'r' || code === 'a'
    const floor = base + level
    const wood = r % 2 === 1 ? q.paint : cream
    if (clear) {
      if (door) gate(f, add, x, y, bay, Math.min(y + 2.43, floor - 0.503), q.paint, yard ? 2 : r % 4)
      else if (yard) {
        f.panel(x, y + 0.089, Math.min(y + 2.55, top - 0.19), 0.047, bay - 0.205, q.paint, 25)
      } else {
        const wx = Math.min(1.669, bay * (shutters ? 0.433 : 0.55)),
          bottom = base + 0.84 + 0.046 * (r % 3),
          height = Math.min(1.61, level - 1.393)
        sash(f, x, bottom, wx, height, 0.056, wood, cream, 7 + (r % 3))
        add(x, bottom - 0.073, 0.113, wx + 0.237, 0.109, 0.214, 0xc2b099)
        if (decorated && shutters)
          for (const s of ends) {
            const u = x + s * (wx * 0.5 + 0.094 + bay * 0.071)
            f.panel(u, bottom, bottom + height, 0.098, bay * 0.141, q.paint, 21)
            for (const v of [0.146, height - 0.187])
              f.panel(u, bottom + v, bottom + v + 0.059, 0.134, bay * 0.131, iron, 21)
          }
        else if ((code === 'r' || primary) && r % 3 === 0) {
          for (let a = -2; a <= 2; a++)
            add(x + a * wx * 0.197, bottom + height / 2, 0.149, 0.025, height, 0.042, iron)
          for (const v of [0.35, 0.76]) add(x, bottom + v * height, 0.148, wx + 0.056, 0.037, 0.041, iron)
        } else if (decorated && r % 3 === 1 && d > 0.21) flowers(add, x, bottom, 0.27, wx * 0.74, r)
        if (
          d > 0.9 &&
          (code === 'a' || q.kind === 'vine') &&
          (primary || j === 0 || code === 'a') &&
          ((!p.core && !p.downtown && !p.southwest) || (primary && !planted))
        ) {
          planted = true
          arbor(x, base + level - 0.361, bay * 0.85, r, {
            block: (col, x, y, z, w, h, d, angle) => add(x, y, z, w, h, d, col, angle),
            bar,
          })
        } else if (d > 0.9 && q.kind === 'porch' && decorated) {
          const u = bay * 0.418,
            beam = base + level - 0.49
          f.quad(
            [
              [x - u, beam, d],
              [x + u, beam, d],
              [x + u, beam + 0.367, 0.012],
              [x - u, beam + 0.367, 0.012],
            ],
            25,
            q.roof,
          )
          add(x, beam, d, u * 2, 0.109, 0.114, timber)
          for (const s of ends) {
            add(x + s * u, (beam + y) / 2, d, 0.098, beam - y + 0.233, 0.088, timber)
            bar(timber, x + s * u, beam - 0.48, x + s * (u - 0.42), beam, d, 0.069)
          }
        }
      }
    }
    for (let n = 1; n < q.floors; n++) {
      const v = base + n * level
      const veranda =
        (decorated || q.kind === 'timber') && ['timber', 'veranda', 'orchard', 'enclosed'].includes(q.kind)
      const open = veranda && (q.kind === 'veranda' || (q.kind === 'orchard' && d > 0.9))
      if (!veranda || open) {
        const wx = Math.min(bay * 0.633, 1.769)
        sash(
          f,
          x,
          v + (open ? 0.16 : 0.756),
          wx,
          Math.min(open ? 2.25 : 1.63, level - 1),
          0.052,
          wood,
          cream,
          7 + (r % 3),
        )
        if (!veranda && decorated && d > 0.9 && r % 2 === 0) rail(add, x, v, bay * 0.796, 0.895)
        if (d > 0.45 && r % 4 === 1 && bay > 2.9) aircon(f, add, x - 0.366 * bay, v + 2.36, 0.045)
      }
      if (veranda) gallery(f, add, x, v, level, bay, d, q, r)
    }
  }
}
