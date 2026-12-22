import { band, casement, ledge, iron, linen, opening, row, sides } from './amiryanStone.js'
import { pushkinHouse } from './pushkin38.js'
import { ac, gable, lattice, shop } from './amiryanWest.js'

// Each row is one OSM outline and its public edges. Bay counts refer to
// the comparison edge. Shorter returns reuse the spacing. Photo references
// are keyed by the same ID in previews/Kentron/Historic-views.json.
const specs = [
  [84790686, [0], 5, 0xe3d1b6, 0xb6a692, 'villa'],
  [33075067, [3], 35, 0xdf997d, 0xe0bca0, 'studio'],
  [133369749, [3], 13, 0xf5d4b9, 0xc79479, 'amber'],
  [133369754, [1, 2], 5, 0xcfb49e, 0xf7e4c6, 'pediment'],
  [412870638, [1, 3, 5], 7, 0xc86f54, 0xf2dfbe, 'strips'],
  [49770052, [5, 11], 9, 0x826d65, 0x9e9186, 'paired'],
  [821217183, [1, 3], 11, 0x8f746b, 0xbea898, 'stair'],
  [512586141, [0], 5, 0xbaa193, 0xddc0a3, 'garden'],
  [33045813, [3, 5, 7], 7, 0xa5938b, 0xcfb9ab, 'zakian'],
  [33045817, [1], 15, 0x978984, 0xc9b7ab, 'oriel'],
  [82681533, [0], 7, 0xb69f94, 0xd8bfac, 'pointed'],
  [31869257, [2], 3, 0xe39685, 0xe9c2a0, 'landing'],
  [217810452, [1], 23, 0x947566, 0xf0dab6, 'creamBay'],
  [31855158, [4], 5, 0x96837c, 0xd9bd9e, 'openCrown'],
  [217839597, [0], 17, 0xd8c5a7, 0xaa8065, 'ends'],
  [31869254, [2], 3, 0xe7d5c3, 0x806960, 'glassBay'],
  [474442403, [0], 25, 0xb28573, 0xc59c83, 'recess'],
  [533016566, [4, 7], 5, 0xf4e3ca, 0x928477, 'striped'],
  [217810443, [2], 7, 0xf4d3ae, 0xb66952, 'redIron'],
  [217841334, [11], 15, 0x99908a, 0xc3b4a8, 'reveal'],
  [33292330, [11, 12], 3, 0xbba691, 0xe9ddcb, 'maternity'],
  [424582119, [4], 2, 0xdbad83, 0xdab997, 'twins'],
  [476292788, [4], 9, 0xb58976, 0xc69781, 'loggia'],
  [49735125, [11], 15, 0xecca9e, 0xf5daab, 'rotunda'],
  [82681426, [0], 9, 0x93817a, 0xb29a87, 'dormers'],
  [217836318, [4], 11, 0xaaa092, 0xbdb2a7, 'energy'],
  [173656555, [1], 17, 0xac928a, 0xbfa59b, 'poet'],
  [532566177, [2], 3, 0x807673, 0xbba695, 'darkBelt'],
  [168367661, [2], 7, 0x907973, 0xb89b84, 'awning'],
  [168367696, [0], 9, 0x604639, 0x88634e, 'pushkinHouse'],
  [464941051, [3], 5, 0x8e8177, 0xc8b8a4, 'fluted'],
  [464941050, [1], 5, 0x897c6e, 0xb7a28d, 'portal'],
  [224539906, [1], 7, 0x926e63, 0xbc9584, 'rail'],
  [224539908, [6, 7, 8, 9, 10, 11, 12, 13], 1, 0x9b756a, 0xc09681, 'round'],
]
export const historicFronts = new Map(
  specs.map(([id, edges, bays, wall, rim, motif]) => [id, { edges, bays, wall, rim, motif }]),
)
const slate = 0x544641,
  umber = 0x382c29,
  oxblood = 0x8f463a

// Set a narrow reveal around the casement and turn the cut stone back into
// the opening at the sides. The fanlight runs inside the semicircular head.
function fan(f, x, y, w, h, d, seed, c) {
  const r = w / 2,
    rise = Math.min(r, h * 0.36),
    spring = y + h - rise
  opening(f, x, y, spring, r, rise, d + 0.18, 0.17, c, 0.19, 0x484747)
  casement(f, x, y + 0.06, w - 0.12, h - rise - 0.115, d + 0.026, seed, linen)
  for (let i = 1; i < 6; i++) {
    const a = (i * Math.PI) / 6,
      u = x + (r - 0.04) * Math.cos(a),
      v = spring + (rise - 0.04) * Math.sin(a)
    f.quad(
      [
        [x - 0.027, spring, d + 0.063],
        [x + 0.027, spring, d + 0.063],
        [u + 0.027, v, d + 0.063],
        [u - 0.027, v, d + 0.063],
      ],
      21,
      linen,
    )
  }
}
function timber(f, x, y, w, h, z, c) {
  f.panel(x, y, y + h, z, w, umber, 21)
  for (const s of sides) {
    const u = x + s * 0.233 * w
    f.panel(u, y + 0.07, y + h - 0.08, z + 0.022, 0.45 * w, c, 21)
    for (let j = 0; j < 3; j++) {
      const a = y + h * (0.074 + 0.295 * j)
      f.panel(u, a, a + h * 0.253, z + 0.046, w * 0.354, umber, 21, 0.77)
      f.panel(u, a + 0.035, a + 0.231 * h, z + 0.077, w * 0.318, j === 2 ? 0x91a8b1 : c, j === 2 ? 8 : 21)
    }
    band(f, x + s * 0.083 * w, y + h * 0.431, z + 0.105, 0.041, 0.227, 0xd2aa6a)
  }
  ledge(f, x, y + h + 0.13, z + 0.126, w + 0.382, 0.186, 0.232, c)
}
function classical(f, x, y, w, h, z, c, paired) {
  for (const s of sides) {
    const u = x + s * (w / 2 + 0.236)
    ledge(f, u, y + h * 0.48, z + 0.068, 0.298, h + 0.204, 0.175, c, 1)
    for (const dy of [-0.092, h - 0.05, h + 0.101]) ledge(f, u, y + dy, z + 0.17, 0.414, 0.129, 0.24, c, 1)
    if (paired)
      for (const r of sides)
        f.panel(u + r * 0.059, y + 0.08, y + h - 0.166, z + 0.105, 0.038, slate, 21, 0.46)
  }
  ledge(f, x, y + h + 0.233, z + 0.213, w + 1.019, 0.142, 0.323, c, 1)
  ledge(f, x, y - 0.227, z + 0.162, w + 1.031, 0.128, 0.271, c, 1)
}
function oriel(f, x, y, w, h, glass, c, seed) {
  const z = glass ? 0.77 : 0.57
  ledge(f, x, y + h * 0.5, z, w, h, 0.054 + z, glass ? slate : c, 1)
  const pane = (w - 0.351) * 0.5
  for (const s of sides)
    casement(
      f,
      x + s * (pane * 0.5 + 0.051),
      y + (glass ? 0.145 : 0.56),
      pane,
      h - (glass ? 0.313 : 1.175),
      z + 0.057,
      seed + s + 1,
      glass ? slate : linen,
      glass ? 0x92adc6 : 0xbac2c2,
    )
  ledge(f, x, y + 0.013, z + 0.176, w + 0.131, 0.126, z + 0.168, glass ? slate : c)
}
function portico(f, x, bottom, top, width, c, rounded) {
  const r = width * 0.5
  for (const s of [-1, -0.36, 0.36, 1]) {
    const u = x + r * s,
      z = rounded ? 0.79 + 0.86 * (1 - s * s) : 0.94
    ledge(f, u, (bottom + top) * 0.5, z, 0.479, top - bottom, 0.455, c, 1)
    for (const d of [-0.16, 0, 0.16])
      f.panel(u + d, bottom + 0.18, top - 0.18, z + 0.016, 0.046, 0xae9479, 21)
    for (const y of [bottom + 0.133, top - 0.13]) ledge(f, u, y, z + 0.1, 0.648, 0.256, 0.67, c, 1)
  }
  if (!rounded) {
    ledge(f, x, top + 0.08, 1.18, width + 0.96, 0.294, 1.173, c, 1)
    gable(f, x, top + 0.23, r + 0.48, 1.38, c, 1.178, 0.017)
    return
  }
  // Faceted projecting drum with a closed underside.
  const pt = (j, y) => [x + (r + 0.45) * j, y, 0.9 + 0.888 * (1 - j * j)]
  for (let i = 0; i < 16; i++) {
    const a = i / 8 - 1,
      b = a + 0.125
    for (const [y, h, k] of [
      [top - 0.064, 0.32, 1],
      [top + 0.25, 0.16, 3],
      [top + 0.411, 0.137, 21],
    ]) {
      f.quad([pt(a, y), pt(b, y), pt(b, y + h), pt(a, y + h)], k, c)
    }
    for (const y of [top - 0.064, top + 0.548])
      f.quad([pt(a, y), pt(b, y), [x + (r + 0.45) * b, y, 0], [x + (r + 0.45) * a, y, 0]], 1, c, null, 0.51)
  }
}

// Stack window rows and tie the pictured elements into those rows. The
// ground line follows the actual slope and gives way to mapped openings.
export function historicElevation(plan, f, w, base, h, levels, grade, entries, occupied) {
  const { edges, bays, wall, rim, motif: m } = plan
  const face = {
    panel: (x, a, b, ...rest) => f.panel(x, a + base, b + base, ...rest),
    quad: (v, ...rest) =>
      f.quad(
        v.map(([x, y, z]) => [x, y + base, z]),
        ...rest,
      ),
  }
  const floor = (x) => grade(x) - base
  if (m === 'pushkinHouse') return pushkinHouse(face, w, h, floor)
  const n =
    m === 'round'
      ? Math.max(1, Math.round(w / 3.7))
      : edges.length > 1 && (w < 14 || (m === 'striped' && w > 20) || m === 'zakian')
        ? Math.max(3, Math.round(w / 3.39))
        : bays
  const step = h / levels,
    unit = w / n,
    mid = (n - 1) / 2,
    center = m === 'villa' || m === 'rotunda' || m === 'pediment' || m === 'pointed' || m === 'striped'
  const dark = [
    'openCrown',
    'fluted',
    'portal',
    'darkBelt',
    'rail',
    'garden',
    'dormers',
    'poet',
    'studio',
  ].includes(m)
  const early = ['fluted', 'portal', 'darkBelt', 'rail', 'garden', 'openCrown'].includes(m)
  const commercial = ['zakian', 'creamBay', 'ends', 'reveal', 'poet', 'awning', 'round', 'rail'].includes(m)
  const color = dark ? 0x5d514e : m === 'redIron' ? oxblood : 0x917a69
  const canPlace = (x, r) => !occupied(x, r) && entries.every((e) => Math.abs(e.offset - x) > r + 0.76)
  const entry = entries.length
    ? null
    : m === 'portal'
      ? mid + 1
      : m === 'darkBelt'
        ? n - 1
        : m === 'fluted'
          ? 0
          : Math.round(mid)
  const doorX =
    entry !== null
      ? (entry - mid) * unit
      : entries.reduce((x, e) => (Math.abs(e.offset) < Math.abs(x) ? e.offset : x), Infinity)
  const front = face
  // Lowest courses and the drip mould over the upper windows.
  const toe = Math.min(floor(-w * 0.5), floor(w * 0.5), -0.28)
  front.panel(0, toe, h, 0.015, w, wall, dark ? 22 : 1)
  front.panel(0, toe, 0.52, 0.029, w, color, 1, 0.85)
  if (early || m === 'energy' || m === 'round') {
    for (let y = 0.55; y < step - 0.1; y += 0.354) band(front, 0, y, 0.048, w, 0.031, slate)
  }
  if (levels > 1) ledge(front, 0, step + 0.018, 0.241, w, 0.157, 0.226, rim, 1)
  ledge(front, 0, h - 0.147, 0.458, w + 0.075, 0.224, 0.411, rim, 1)
  ledge(front, 0, h - 0.041, 0.53, w + 0.132, 0.089, 0.45, color)
  front.panel(0, h - 0.522, h - 0.269, 0.092, w, rim, early ? 3 : 1, 0.85)
  if (m === 'round') {
    const y = step * 4
    ledge(front, 0, y, 0.261, w, 0.238, 0.246, slate)
    front.panel(0, y + 0.121, h - 0.5, 0.077, w, 0xbf8a7b, 1)
  }
  if (m === 'loggia') {
    for (const s of [-1, 0, 1]) {
      const u = s * unit
      opening(front, u, floor(u) - 0.09, 3.4, unit * 0.414, 1.52, 0.335, 0.242, rim, 0.213)
      if (s) casement(front, u, 0.35, 1.984, 2.78, 0.154, s + 2, umber)
      else timber(front, u, floor(u), 1.92, 3.08, 0.159, 0x734836)
    }
  }
  if (m === 'openCrown') {
    const count = Math.max(12, Math.round(w / 0.822))
    row(count, w, (u) => ledge(front, u, h + 0.299, 0.235, (w / count) * 0.46, 0.68, 0.455, wall, 1))
    ledge(front, 0, h + 0.654, 0.271, w + 0.148, 0.107, 0.53, rim)
    opening(front, 0, h - 0.01, h + 0.523, 0.714, 0.65, 0.366, 0.189, rim, 0.112)
  }
  if (m === 'villa' || m === 'rotunda')
    portico(front, 0, Math.min(floor(0), -0.067), h - 0.418, unit * 2.02, rim, m === 'rotunda')
  if (m === 'twins' || m === 'pointed')
    gable(front, 0, h - 0.09, m === 'twins' ? w * 0.55 : unit * 1.62, 1.66, wall, 0.445, -0.429)
  if (m === 'dormers') {
    const foot = [
      [-w / 2, h, 0.182],
      [w / 2, h, 0.182],
      [w / 2, h + 1.336, -2.14],
      [-w / 2, h + 1.336, -2.14],
    ]
    front.quad(foot, 21, oxblood)
    row(5, w * 0.892, (x) => {
      ledge(front, x, h + 0.526, -0.288, 1.587, 1.07, 1.678, slate)
      casement(front, x, h + 0.084, 1.291, 0.846, -0.201, 4)
      ledge(front, x, h + 1.125, -0.089, 1.872, 0.126, 2.416, slate)
    })
  }
  const staircase = (i) => m === 'stair' && (i === mid + 1 || i === mid - 3)
  if (m === 'amber' || m === 'studio' || m === 'poet') {
    for (const q of entries) {
      const x = q.offset,
        y = floor(x)
      if (q.type === 3 || occupied(x, 0.97)) continue
      if (m === 'poet') {
        opening(front, x, y, y + 2.304, 0.922, 0.888, 0.382, 0.24, rim, 0.229)
        timber(front, x, y, 1.617, 2.341, 0.208, 0x49362a)
        continue
      }
      if (m === 'studio') {
        for (const s of sides) ledge(front, x + s * 1.195, y + 1.64, 0.6, 0.435, 3.28, 0.535, linen, 1)
        ledge(front, x, y + 3.17, 0.744, 3.161, 0.378, 0.724, linen, 1)
      }
      timber(front, x, y, 1.55, 2.58, 0.244, 0x9b592c)
      ledge(front, x, y + 2.91, 0.803, 2.197, 0.142, 0.764, rim)
      if (m === 'amber') lattice(front, x, step + 0.222, 1.893, 0.732)
    }
  }
  if (m === 'landing') {
    const y = floor(doorX)
    for (let j = 0; j < 3; j++)
      ledge(front, doorX, y + 0.137 + j * 0.177, 1.11 - j * 0.296, 2.85, 0.176, 1.11 - j * 0.296, 0x998372, 1)
  }
  if (m === 'pediment') {
    const span = Math.min(w * 0.357, 5)
    ledge(front, 0, (h + step) * 0.5, 0.343, span, h - step, 0.329, 0xf1dbbd, 1)
    gable(front, 0, h - 0.05, span * 0.568, 1.32, rim, 0.548, 0.182)
  }
  if (m === 'striped' || m === 'pediment') {
    for (const s of sides) {
      const x = s * unit * 0.644
      ledge(front, x, h * 0.5, 0.432, 0.592, h, 0.384, rim, 1)
      for (let j = 0; j < h - 1; j += 0.91)
        band(front, x, j + 0.394, 0.464, 0.6, 0.392, m === 'striped' ? 0xefe0cb : 0xcdb59e)
    }
  }
  if (m === 'twins' && canPlace(0, 1.144)) timber(front, 0, floor(0), 1.793, 2.657, 0.183, 0x734633)
  const glass = m === 'glassBay' ? n - 1 : -1
  row(n, w, (x, i) => {
    const outside = i === 0 || i === n - 1,
      diff = Math.abs(i - mid)
    const width = Math.min(unit * (m === 'strips' ? 0.696 : 0.514), early ? 1.43 : 1.923)
    const y0 = floor(x)
    // The eastern end of the long Mashtots block is ten metres above
    // the opposite end. Exposed basement bays follow the falling pavement.
    if (y0 < -1.48 && canPlace(x, 1.3)) {
      for (let lo = -step; lo > y0 - step; lo -= step) {
        const bottom = Math.max(lo + 0.51, y0 + 0.55)
        if (lo + step - bottom < 0.92) break
        casement(front, x, bottom, Math.min(width, 1.68), lo + step - bottom - 0.45, 0.168, i, slate)
      }
    }
    const tower = (m === 'reveal' && i % 4 === 3) || (m === 'energy' && outside)
    const pilaster = m === 'strips' || m === 'maternity' || m === 'energy' || (m === 'redIron' && i === mid)
    const stepBack = (m === 'recess' && i % 5 < 2) || (m === 'paired' && diff === 1)
    if (pilaster) {
      for (const s of sides)
        ledge(front, x + s * (unit * 0.5 - 0.154), h * 0.5 + 0.165, 0.183, 0.314, h - 0.473, 0.11, rim, 1)
    }
    if (m === 'redIron' && i === mid) front.panel(x, 0.64, h - 0.358, 0.071, unit - 0.26, rim, 1)
    if (m === 'creamBay' && i % 6 === 2)
      front.panel(x, step + 0.113, h - 0.461, 0.1, Math.min(unit - 0.113, 2.81), rim, 1)
    if (tower) ledge(front, x, (h + step) * 0.5, 0.439, unit - 0.134, h - step, 0.404, rim, 1)
    if (stepBack) front.panel(x, step + 0.042, h - 0.478, 0.081, unit, 0x453932, 1, 0.63)
    if (staircase(i)) {
      const low = step + 0.258,
        high = h - 0.56
      front.panel(x, low, high, 0.138, 2.178, 0x7894a0, 7, 0.772)
      for (const u of [-1, 0, 1]) front.panel(x + u * 1.067, low, high, 0.188, 0.091, linen, 21)
      for (let j = 0; j <= 11; j++) band(front, x, low + ((high - low) * j) / 11, 0.199, 2.2, 0.079, linen)
      ledge(front, x, step + 0.038, 0.827, unit + 0.471, 0.211, 0.819, rim, 1)
    }
    for (let j = 0; j < levels; j++) {
      const ground = j === 0,
        upper = j === levels - 1
      if (!ground && staircase(i)) continue
      if (m === 'loggia' && diff < 2 && j < 2) continue
      if (m === 'twins' && ground) continue
      const low = j * step,
        seed = i + 3 * j
      if (ground) {
        const frontDoor = entry === i
        if (!canPlace(x, Math.min(unit * 0.39, 1.36))) continue
        if (frontDoor && !commercial) {
          const raised = m === 'landing' ? 0.51 : 0
          if (m === 'portal' || center)
            opening(front, x, y0, y0 + 2.223, 0.91, 0.764, 0.364, 0.241, rim, 0.234)
          timber(
            front,
            x,
            y0 + raised,
            Math.min(1.629, unit * 0.614),
            2.375,
            0.173,
            m === 'amber' ? 0x99482b : 0x635043,
          )
          if (m === 'landing' || m === 'stair' || m === 'amber')
            ledge(front, x, y0 + 3, 0.838, 2.4, 0.132, 0.76, rim)
          continue
        }
        if (commercial) {
          const r = Math.min(unit * 0.406, 1.451)
          shop(front, x, r, 15 + (i % 3), false, wall)
          if (m === 'awning' || m === 'rail') {
            front.quad(
              [
                [x - r, 2.286, 1.23],
                [x + r, 2.286, 1.23],
                [x + r, 2.875, 0.192],
                [x - r, 2.875, 0.192],
              ],
              21,
              i % 3 === 2 ? 0x575354 : oxblood,
            )
            band(front, x, 2.249, 1.23, r * 2, 0.171, i % 3 === 2 ? 0x575354 : oxblood)
          }
          continue
        }
      }
      const ledgeLevel = low + 0.214
      if (
        !ground &&
        (i === glass || (m === 'oriel' && (i === 1 || i === n - 2)) || (m === 'zakian' && i === n - 1))
      ) {
        oriel(front, x, low + 0.089, unit * 0.868, step - (upper ? 0.51 : 0.109), i === glass, rim, seed)
        continue
      }
      const balcony =
        !ground &&
        (stepBack ||
          (m === 'zakian' && i % 3 === 0) ||
          (m === 'oriel' && i % 4 === 2) ||
          (m === 'creamBay' && i % 6 === 2) ||
          (m === 'redIron' && diff === 2) ||
          (m === 'ends' && outside) ||
          (m === 'poet' && i % 5 === 3))
      const projecting =
        (m === 'rail' && diff < 3) || (m === 'awning' && diff < 1)
      const sill = ground ? Math.max(y0 + 0.711, 0.436) : low + (balcony || projecting ? 0.218 : 0.681)
      const top = Math.min(low + step - (upper ? 0.729 : 0.49), sill + (m === 'villa' ? 2.78 : 2.287))
      const z = tower ? 0.532 : m === 'pediment' && i === mid && !ground ? 0.437 : 0.152
      const arched =
        (m === 'pointed' && diff <= 1) ||
        m === 'twins' ||
        (m === 'maternity' && (upper || ground)) ||
        (m === 'striped' && diff === 0) ||
        (m === 'pediment' && i === mid) ||
        (m === 'openCrown' && j === 1) ||
        (m === 'rotunda' && diff <= 1 && upper)
      if (arched) fan(front, x, sill, Math.min(width + 0.091, unit * 0.686), top - sill, z, seed, rim)
      else casement(front, x, sill, width, top - sill, z, seed, dark ? 0xb5ada0 : linen)
      if (!ground && early && !arched) {
        classical(front, x, sill, width, top - sill, z, rim, m === 'fluted')
        if (m === 'portal' && diff === 0)
          gable(front, x, top + 0.27, width * 0.949, 0.577, rim, z + 0.24, z + 0.046)
      }
      if (balcony) {
        if (stepBack || m === 'rotunda')
          ledge(front, x, ledgeLevel + 0.393, 0.588, unit - 0.028, 0.778, 0.516, wall, 1)
        else
          lattice(
            front,
            x,
            ledgeLevel,
            Math.min(unit * 0.863, 2.687),
            0.852,
            m === 'redIron' || m === 'creamBay' ? oxblood : iron,
          )
      }
      if (
        !ground &&
        !early &&
        !balcony &&
        !arched &&
        !tower &&
        !stepBack &&
        unit > 3.07 &&
        seed % 7 === 1 &&
        m !== 'villa'
      )
        ac(front, x + unit * 0.352, sill + 0.195)
    }
  })
  if (['awning', 'rail'].includes(m))
    lattice(
      front,
      0,
      step + 0.244,
      m === 'rail' ? w * 0.787 : unit * 1.55,
      1.027,
    )
}
