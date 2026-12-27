// From the church to the bend over the Hrazdan. Local lengths in metres.
// The two sides of the road have different uses. Leave the four entrance
// positions on the town side to the door renderer and keep the slope intact.
import { band, ledge, casement, opening, row, sides, iron, linen } from './amiryanStone.js'
import { wall, curtain, doors, topRail } from './assemblyFronts.js'
import { ac, dish } from './amiryanWest.js'
import { vines } from './sarmenFronts.js'

const brick = 0x955344,
  apricot = 0xe6b67f,
  sandstone = 0xd79f84,
  cocoa = 0x694336,
  basalt = 0x625853,
  soot = 0x373233,
  windowBlue = 0x9cb6c4

// Compact ribbons for the long loggias. A lit or curtained pane is cheaper
// here than a complete window frame model at every floor.
function ribbon(f, x, y, w, h, z, n, frame, glass, seed) {
  band(f, x, y + h / 2, z, w, h, frame)
  row(
    n,
    w,
    (u, i) =>
      f.panel(u, y + 0.058, y + h - 0.057, z + 0.023, w / n - 0.067, glass, 6 + ((seed + i) % 6), 0.79),
    x,
  )
}
function wash(f, x, y, z, seed) {
  band(f, x, y, z, 2.9, 0.022, iron)
  row(
    5,
    2.74,
    (u, i) => {
      const len = 0.35 + 0.14 * ((seed + 3 * i) % 5)
      band(
        f,
        u,
        y - len / 2,
        z + 0.025,
        0.41,
        len,
        [0xe5d7bf, 0x393435, 0xcac4bf, 0x426590, 0xbc6267][(i + seed) % 5],
      )
    },
    x,
  )
}
// Israyelyan 37. Open and enclosed halves alternate independently from
// landing to landing, with a pair of lights in the central masonry strip.
const openMasks = ['LRR-L-BRL-LR', '-LRRL-LR--LR', 'LR-R-RL-LLRR', 'RLL---R-L-RL']
const stepped = [16, 1, 3, 5]
function stairSlab(b, k, f, w, h, g, busy) {
  const wing = stepped.indexOf(k),
    back = [8, 10, 12, 14].includes(k),
    end = [7, 15].includes(k)
  const rise = (h - 0.86) / 12
  wall(f, w, h, g, wing < 0 ? 0xac725a : 0xb77157)
  f.panel(0, -0.32, 0.7, 0.071, w, basalt, 22)
  for (let j = 0; j < 12; j++) {
    const y = 0.16 + j * rise,
      seed = 19 * k + 7 * j
    if (wing >= 0) {
      const span = (w - 4.1) / 2
      for (const s of sides) {
        const x = s * (w / 2 - span / 2 - 0.3)
        const state = openMasks[wing][j]
        const open = j > 0 && (state === 'B' || state === (s < 0 ? 'L' : 'R'))
        if (open) {
          f.panel(x, y + 0.37, y + rise, 0.078, span, 0x3b302c, 21)
          ribbon(f, x + s * 0.49, y + 0.51, span * 0.63, 2.18, 0.108, 3, cocoa, 0x738592, seed)
          for (const u of sides)
            ledge(f, x + u * span * 0.5, y + rise / 2, 0.825, 0.235, rise, 0.802, brick, 1)
          band(f, x, y + 1.46, 0.847, span, 0.043, soot)
          if ((seed + wing + s) % 4 === 0) wash(f, x, y + 1.98, 0.938, seed)
        } else {
          const frame = [linen, cocoa, 0x79503d, 0xdac6a5, linen][(seed + s + wing + 5) % 5]
          ribbon(f, x, y + 0.95, span, 2, 0.734, 6, frame, frame === linen ? windowBlue : 0x9b9e96, seed)
          band(f, x, y + 2.54, 0.779, span, 0.05, frame)
        }
        ribbon(f, s * 0.52, y + 1.01, 0.923, 1.91, 0.19, 2, seed % 3 ? linen : cocoa, 0xb2bec5, seed)
      }
      if (seed % 3 === 1) ac(f, 1.65, y + 2.26, 0.913)
      if (seed % 9 === 2) dish(f, -1.513, y + 1.34, 1.074)
      ledge(f, 0, y + 0.54, 0.931, w + 0.04, 1.25, 0.912, apricot, 1)
      band(f, 0, y + 1.147, 0.95, w, 0.064, 0xf5c99a)
      band(f, 0, y + rise - 0.217, 0.874, w, 0.379, 0x955838)
    } else if (back || end) {
      const n = end ? 5 : 4
      row(n, w, (x, i) => {
        if (j === 0 && busy(x, 1.22)) return
        if (back && (i === 0 || i === n - 1)) {
          ribbon(f, x, y + 0.6, w / n - 0.42, 2.34, 0.35, 3, seed % 3 ? linen : cocoa, 0x939ba1, seed + i)
          ledge(f, x, y + 0.39, 0.606, w / n - 0.22, 0.84, 0.59, apricot, 1)
        } else ribbon(f, x, y + 0.79, 1.68, 1.91, 0.124, 3, linen, windowBlue, seed + i)
      })
      ledge(f, 0, y + rise - 0.13, 0.289, w, 0.256, 0.28, apricot, 1)
    } else {
      if (w > 4.1) ribbon(f, 0, y + 0.77, 1.61, 1.81, 0.116, 2, linen, windowBlue, seed)
      ledge(f, 0, y + 0.53, 0.308, w, 1.21, 0.286, apricot, 1)
    }
  }
  ledge(f, 0, h - 0.453, 0.935, w, 0.792, 0.92, apricot, 1)
  if (wing >= 0) {
    const x = [-1.4, 2, -0.8, 1.72][wing],
      d = wing === 1 ? 2.27 : 1.38
    ledge(f, x, h + d / 2, -1.83, w * 0.51, d, 4.11, 0xcf9160, 1)
    ledge(f, x, h + d, -1.69, w * 0.51 + 0.32, 0.211, 4.54, basalt)
    ribbon(f, x, h + 0.26, w * 0.265, d - 0.46, -1.77, 4, iron, 0x85a0b3, wing)
    for (const s of sides) {
      const u = x + 2.74 * s,
        z = -2.07
      band(f, u, h + 1.87, z, 0.062, 3.72, iron)
      for (const l of [3.22, 3.61]) band(f, u, h + l, z, 0.96, 0.044, iron)
    }
  }
}

function balcony(f, x, y, w, d, paint) {
  ledge(f, x, y, d, w, 0.19, d - 0.04, paint, 1)
  topRail(f, x, y + 0.069, d - 0.055, w - 0.098, iron)
  for (const s of sides)
    ledge(f, x + s * (w * 0.5 - 0.18), y - 0.255, d * 0.672, 0.152, 0.386, d * 0.592, paint, 1)
}
function roundLight(f, x, y, w, h, seed, frame) {
  const rise = w * 0.37,
    spring = y + h - rise
  opening(f, x, y, spring, w * 0.5, rise, 0.314, 0.152, sandstone, 0.19, 0x393331)
  ribbon(f, x, y, w - 0.052, h - rise, 0.156, 2, frame, windowBlue, seed)
  band(f, x, spring + rise * 0.47, 0.196, 0.055, rise, frame)
  ledge(f, x, y - 0.036, 0.427, w + 0.39, 0.172, 0.396, sandstone, 1)
}
// Israyelyan 21. The narrow end faces Saint Sarkis. A line of
// grilles runs along the raised base below the four window rows.
function tuffFlats(b, k, f, w, h, g, busy) {
  const long = k === 4,
    court = k === 0,
    n = long || court ? 16 : k === 5 ? 5 : Math.max(1, Math.floor(w / 3.1))
  wall(f, w, h, g, 0xd1a094, 1)
  f.panel(0, -0.3, 1.43, 0.063, w, 0x83776c, 22)
  ledge(f, 0, 1.443, 0.207, w, 0.158, 0.16, 0x95867a)
  row(n, w, (x, i) => {
    const wide = long && [1, 4, 8, 11, 14].includes(i)
    if (!busy(x, 1.05)) {
      f.panel(x, 0.227, 1.174, 0.107, 1.43, 0x383539, 21)
      row(7, 1.4, (u) => band(f, u, 0.693, 0.159, 0.045, 0.936, linen), x)
      band(f, x, 0.884, 0.174, 1.45, 0.067, linen)
    }
    for (let j = 0; j < 4; j++) {
      const seed = 19 * k + i * 13 + j,
        y = 1.58 + j * 3.54
      if (!j && busy(x, 1.2)) continue
      const arch = j === 3 && !court
      const box =
        j > 0 && ((long && [3, 6, 12].includes(i)) || (k === 5 && i === 2) || (court && i % 4 === 1))
      const glazed = box && (i + j) % 4 === 0
      const small = j > 0 && !box && ((wide && j > 1) || (i % 5 === 1 && j === 2))
      if (arch) roundLight(f, x, y + 0.35, wide ? 2.38 : 1.42, 2.7, seed, seed % 3 ? cocoa : linen)
      else
        casement(
          f,
          x,
          y + (box || small ? 0.21 : 0.59),
          wide ? 2.044 : 1.558,
          box || small ? 2.482 : 2.048,
          0.137,
          seed,
          seed % 4 ? linen : cocoa,
        )
      if (box || small) {
        const span = box ? 3.177 : 2.162
        if (glazed) {
          ledge(f, x, y + 1.32, 1.156, span, 2.785, 1.122, 0x96664e, 1)
          ribbon(f, x, y + 0.752, span - 0.172, 1.839, 1.199, 4, linen, windowBlue, seed)
        } else {
          balcony(f, x, y + 0.107, span, box ? 1.28 : 0.925, sandstone)
          if (long && j === 2 && i === 6) vines(f, x, y + 1.07, span, 1.42, seed)
          if (long && j === 2 && i === 12) wash(f, x, y + 1.53, 1.43, seed)
        }
      } else if (seed % 11 === 1) ac(f, x + 1.137, y + 2.463)
      if (seed % 23 === 5 && j > 0) dish(f, x - 1.334, y + 1.927, 0.835)
    }
    if (i % 4 === 0) ledge(f, x + (w / n) * 0.432, h / 2, 0.422, 0.114, h - 0.309, 0.14, 0x746b62)
  })
  ledge(f, 0, h - 0.608, 0.438, w + 0.1, 0.278, 0.392, sandstone, 1)
  ledge(f, 0, h - 0.219, 0.66, w + 0.22, 0.323, 0.621, cocoa)
  if (long) {
    // Separate, uneven rooftop additions leave the older cornice exposed.
    for (const [x, span] of [
      [-23, 8.73],
      [-13.1, 6.92],
      [19, 10.25],
    ]) {
      ledge(f, x, h + 1.36, -0.535, span, 2.728, 5.28, 0xb0755e, 1)
      ledge(f, x, h + 2.81, -0.241, span + 0.292, 0.222, 5.82, basalt)
      row(
        3,
        span,
        (u, i) => ribbon(f, u, h + 0.405, 1.45, 1.754, -0.479, 2, i === 1 ? linen : cocoa, windowBlue, i),
        x,
      )
    }
  }
}

// The chamfered apartment house across the narrow passage from Saint
// Sarkis. Distinguish the paired fourth-tier lights from the box attic.
function churchCorner(b, k, f, w, h, g) {
  const n = k === 0 ? 3 : k === 1 ? 2 : k === 2 ? 2 : Math.round(w / 3.37)
  wall(f, w, h, g, 0xbb805e)
  f.panel(0, -0.21, 2.183, 0.071, w, 0x847368, 22)
  ledge(f, 0, 2.151, 0.229, w, 0.111, 0.212, 0xa28879)
  row(n, w, (x, i) => {
    const r = Math.min((w / n) * 0.389, 1.521)
    opening(f, x, g(x) - 0.058, 2.39, r, 1.077, 0.295, 0.218, 0x93664f, 0.207, cocoa)
    ribbon(f, x, 0, 2 * r - 0.092, 2.4, 0.121, 4, cocoa, 0x95735b, k)
    for (let j = -2; j <= 2; j++) {
      const a = j * 0.359
      f.quad(
        [
          [x - 0.04, 2.374, 0.16],
          [x + 0.04, 2.374, 0.16],
          [x + r * Math.sin(a) + 0.05, 2.39 + 1.04 * Math.cos(a), 0.16],
          [x + r * Math.sin(a) - 0.05, 2.39 + 1.04 * Math.cos(a), 0.16],
        ],
        21,
        cocoa,
      )
    }
    for (let j = 0; j < 2; j++) {
      const y = 3.905 + j * 3.434
      casement(f, x, y + 0.048, 1.235, 2.282, 0.164, i + j, cocoa)
      balcony(f, x, y, 1.773, 0.916, 0xda9265)
      if ((i + j + k) % 4 === 2) ac(f, x + 1.046, y + 1.94)
    }
    if ((k === 0 && i === 1) || (k === 1 && i === 0)) dish(f, x - 0.804, 8.52, 1.178)
    for (const s of sides) {
      roundLight(f, x + s * 0.648, 11.054, 0.912, 1.995, i, cocoa)
      ribbon(f, x + s * 0.614, 14.425, 1.017, 1.851, 0.193, 2, cocoa, 0x8a908c, i)
    }
    ledge(f, x, 10.971, 0.313, 2.763, 0.153, 0.284, sandstone)
    for (const s of sides) ledge(f, x + s * 1.33, 15.423, 0.269, 0.166, 2.465, 0.234, brick)
  })
  for (const y of [13.87, h - 0.3]) ledge(f, 0, y, 0.483, w + 0.09, 0.275, 0.457, 0x815241)
  ledge(f, 0, h - 0.092, 0.622, w + 0.23, 0.115, 0.574, soot)
}
// Demolition at No. 41 is documented. The date and exact stage of the
// replacement frame are unknown. Keep the mapped collision footprint.
function works(b, k, f, w, h, g) {
  const n = Math.max(1, Math.round(w / 4.47)),
    span = w / n,
    step = h / 5
  wall(f, w, h, g, 0x988e80, 21)
  row(n, w, (x, i) => {
    const x0 = x - span * 0.5 + 0.18,
      seed = i * 13 + k * 7
    ledge(f, x0, h / 2, 0.578, 0.426, h, 0.556, 0xa9a293)
    for (let j = 0; j < 5; j++) {
      const y = j * step
      // Bare rooms behind the scaffold: grey and dim, but one sees that there is a room.
      f.panel(x, y + 0.083, y + step - 0.083, 0.084, span - 0.224, 0x77706a, 21, 0.6)
      band(f, x, y + step * 0.38, 0.151, span * 0.184, step * 0.724, 0x5c5550)
      band(f, x, y + step * 0.78, 0.183, span, 0.245, 0x524a42)
      if (j < 3 && (seed + j) % 3) {
        f.panel(x, y, y + 0.748, 0.292, span - 0.337, 0xb38d70, 23)
        f.panel(x + span * 0.27, y + 0.724, y + 2.688, 0.296, span * 0.31, 0xb49376, 23)
      }
      for (const t of [0.37, 1.02]) band(f, x, y + t, 0.734, span, 0.059, 0xcc6732)
      band(f, x, y + 0.57, 0.728, 0.057, 1.13, 0x884632)
      if (i % 5 === 1 && j > 0) {
        for (const s of sides)
          f.quad(
            [
              [x - s * span * 0.48, y, 0.79],
              [x - s * span * 0.48 + 0.065, y, 0.79],
              [x + s * span * 0.48 + 0.065, y + step, 0.79],
              [x + s * span * 0.48, y + step, 0.79],
            ],
            21,
            0x929591,
          )
        row(15, span, (u) => band(f, u, y + step / 2, 0.853, 0.13, step, 0x437465), x)
      }
    }
    for (const t of [-0.133, 0, 0.125]) band(f, x0 + t, h + 0.611, 0.372, 0.04, 1.39, 0x8a472e)
    f.panel(x, g(x) - 0.183, 2.409, 0.899, span - 0.041, seed % 5 ? 0x435b6e : 0x828d93, 21)
    row(16, span, (u) => band(f, u, 1.166, 0.927, 0.038, 2.478, 0x73828b), x)
    if (seed % 3 === 1) {
      band(f, x, 1.625, 0.954, 1.046, 0.639, 0xd2ad46)
      for (let j = 0; j < 3; j++) band(f, x, 1.521 + j * 0.127, 0.966, 0.67 - j * 0.084, 0.058, soot)
    }
  })
  for (let j = 1; j <= 5; j++) ledge(f, 0, j * step - 0.167, 0.691, w + 0.134, 0.344, 0.682, 0xb4a795)
  for (const y of [0.117, 2.408]) ledge(f, 0, y, 1.01, w, 0.111, 0.122, 0x293742)
}

// Use the actual changes of direction in the two tower footprints. Mitre
// the leading edges, including at the reverse bend in the balcony line.
function course(b, k, f, w) {
  const p = b.pts,
    n = p.length
  function vector(i) {
    const a = p[(i + n) % n],
      c = p[(i + 1) % n],
      l = Math.hypot(c.x - a.x, c.z - a.z)
    return [(c.x - a.x) / l, (c.z - a.z) / l]
  }
  const [dx, dz] = vector(k)
  function join(i) {
    const [x, z] = vector(i)
    return (dz * x - dx * z) / Math.max(0.65, 1 + dx * x + dz * z)
  }
  const l = join(k - 1),
    r = join(k + 1)
  return (y, thickness, d, tint) => {
    const a = -w / 2 + l * d,
      c = w / 2 + r * d
    f.panel((a + c) / 2, y, y + thickness, d, c - a, tint, 21, 0.87)
    for (const h of [y, y + thickness])
      f.quad(
        [
          [-w / 2, h, 0.011],
          [w / 2, h, 0.011],
          [c, h, d],
          [a, h, d],
        ],
        21,
        h === y ? 0x685f59 : tint,
        null,
        0.87,
      )
  }
}
const limestone = 0xe6d6b9,
  steel = 0x343b40
// Semicircular balcony above the inside of the bend at Dzorapi 40/1.
function halfRound(f, x, y, r, rise, j) {
  const pt = (i, h, radius) => [
    x - radius * Math.cos((i * Math.PI) / 10),
    y + h,
    1.039 + radius * 0.66 * Math.sin((i * Math.PI) / 10),
  ]
  for (let i = 0; i < 10; i++) {
    const strip = (a, b, rad, c, type = 21) =>
      f.quad(
        [pt(i, a, rad), pt(i + 1, a, rad), pt(i + 1, b, rad), pt(i, b, rad)],
        type,
        c,
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
        0.82,
      )
    strip(0, 1.057, r, limestone)
    strip(1.057, rise, r - 0.162, 0x899fae, 6 + ((j + i) % 5))
    strip(1.171, 1.22, r - 0.013, steel)
    strip(rise - 0.206, rise, r, 0xa9a397)
    const [a, , z] = pt(i, 0, r - 0.047)
    band(f, a, y + rise * 0.65, z, 0.061, rise * 0.69, steel)
    f.quad([pt(i, 0, r), pt(i + 1, 0, r), pt(i + 1, 0, 0), pt(i, 0, 0)], 21, basalt)
  }
}
function bendTower(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xc5b59b)
  const fascia = course(b, k, f, w),
    n = Math.ceil(w / 2.31)
  const rise = (h - 4.87) / 15
  f.panel(0, -0.211, 1.089, 0.085, w, basalt, 22)
  curtain(f, 0, 0.657, w - 0.22, 3.042, 0.224, n + 2, 0x8096a3, steel)
  if (k === 4 || k === 1) doors(f, 0, g(0), 3.43, 2.585, steel, 15)
  for (let i = 0; i < 15; i++) {
    const y = 3.906 + i * rise
    const d = i === 0 ? 1.319 : 1.015,
      glass = i === 0 || k === 19 || (i + k * 3) % 11 === 0
    ribbon(
      f,
      0,
      y + 0.092,
      w - 0.168,
      rise - 0.17,
      glass ? 0.756 : 0.096,
      n + 1,
      steel,
      glass ? 0x99adbc : 0x697581,
      k + i,
    )
    if (!glass) {
      row(n, w, (x) => band(f, x, y + 1.858, 0.36, 0.174, rise - 0.75, 0x716952))
      band(f, 0, y + 1.194, 0.924, w, 0.05, steel)
    } else band(f, 0, y + rise - 0.577, 0.794, w, 0.071, steel)
    fascia(y, 1.035, d, limestone)
    fascia(y - 0.107, 0.125, d + 0.013, 0xa7947b)
    if (k === 5) halfRound(f, -w * 0.283, y, 2.851, rise, i)
  }
  fascia(h - 0.97, 0.907, 1.274, limestone)
  fascia(h - 0.126, 0.126, 1.377, 0x807465)
}
// Dzorap 2 has a tall glazed corner without the cream horizontal ribbons.
function glassTower(b, k, f, w, h, g) {
  const round = k >= 4 && k <= 7,
    end = k === 8 || k === 9
  const fascia = course(b, k, f, w)
  wall(f, w, h, g, 0xdeae8d)
  f.panel(0, -0.435, 3.83, 0.086, w, 0x817b70, 22)
  if (!end) curtain(f, 0, 0.454, w - 0.16, 2.752, 0.288, Math.ceil(w / 2.29), 0x8a98a1, steel)
  fascia(3.27, 0.616, 1.144, 0xbcb7ac)
  const rise = (h - 4.514) / 11
  for (let i = 0; i < 11; i++) {
    const y = 3.92 + i * rise
    if (round) {
      ribbon(f, 0, y, w + 0.01, rise, 0.163, 2, steel, 0x96b4c4, i + k)
      fascia(y, 0.351, 0.219, steel)
      fascia(y + 0.42, 0.051, 0.276, 0xc8cbcd)
      fascia(y + rise - 0.683, 0.073, 0.239, steel)
    } else if (end) {
      const n = k === 8 ? 4 : 2
      row(n, w * 0.845, (x, t) => {
        ribbon(f, x, y + 0.606, 1.409, 2.101, 0.128, 2, steel, 0xa7b5bf, t + i)
        if (i % 4 === 1 && t === 1) ac(f, x + 0.612, y + 0.338)
      })
    } else {
      const n = Math.max(1, Math.round(w / 5.6))
      row(n, w, (x, t) => {
        const width = w / n
        if (t % 2 === 0) {
          f.panel(x, y, y + rise, 0.076, width - 0.527, 0x393539, 21)
          ribbon(f, x, y + 0.093, width - 0.863, rise - 0.445, 0.148, 3, steel, 0x788792, k + i)
          ledge(f, x, y + 0.144, 1.032, width - 0.316, 0.315, 1.014, 0xdfddd2)
          band(f, x, y + 0.665, 0.922, width - 0.417, 0.776, 0x475361)
          band(f, x, y + 1.126, 0.972, width - 0.423, 0.064, linen)
        } else {
          for (const s of sides)
            ribbon(f, x + s * width * 0.204, y + 0.58, 1.516, 2.117, 0.121, 2, steel, 0x9ea7b1, i)
        }
      })
    }
  }
  fascia(h - 0.494, 0.458, 0.667, 0xcdc7b7)
}
function norDzoraberd(b, k, f, w, h, g) {
  const hall = b.id === 563571177
  wall(f, w, h, g, 0x827e7a, 22)
  ledge(f, 0, h - 0.104, 0.235, w + 0.031, 0.201, 0.227, 0x994c33)
  if (!hall) {
    if (k !== 1) return
    const x = -w * 0.286
    doors(f, x, g(x), 2.394, 1.756, cocoa, 16)
    for (const s of sides) {
      ledge(f, x + s * 1.338, 1.213, 1.202, 0.293, 2.461, 0.281, 0x464340, 22)
      f.quad(
        [
          [x, 3.306, 0.071],
          [x, 3.306, 1.749],
          [x + s * 1.862, 2.496, 1.749],
          [x + s * 1.862, 2.496, 0.071],
        ],
        21,
        0x843f2b,
      )
      f.quad(
        [
          [x, 3.306, 1.749],
          [x + s * 1.862, 2.496, 1.749],
          [x, 2.496, 1.749],
          [x, 2.496, 1.749],
        ],
        22,
        0x494646,
      )
    }
    ledge(f, x, 2.442, 1.775, 3.814, 0.18, 1.739, soot)
    ledge(f, w * 0.364, 1.353, 0.172, 0.957, 1.896, 0.14, 0xb07d48)
    band(f, w * 0.364, 1.353, 0.189, 0.812, 1.739, 0x362e27)
    return
  }
  if (k === 9) return
  if (k === 2 || k === 4 || k === 6 || k === 8) {
    curtain(f, 0, 0.498, w - 0.143, 3.643, 0.186, 3, 0x95acb5, iron)
    band(f, 0, 2.992, 0.237, w - 0.14, 0.279, 0xc1c6c3)
  } else if (k <= 1) {
    row(Math.round(w / 4.7), w, (x, i) => {
      if (i === 1 && k === 1) doors(f, x, g(x), 3.387, 2.31, iron, 16)
      else ribbon(f, x, 1.194, 2.951, 2.446, 0.103, 3, iron, 0x839692, k + i)
    })
  } else for (let j = 0; j < 4; j++) ledge(f, 0, 0.688 + j, 0.259, w, 0.146, 0.218, 0xb46a48)
  const roof = course(b, k, f, w)
  roof(4.192, 1.309, 1.576, 0x393b40)
  roof(5.501, 1.056, 1.619, 0xc2c3c1)
  roof(6.326, 0.109, 1.667, 0xb1483b)
  if (k % 2 === 0) row(2, w, (u) => ledge(f, u, 4.133, 1.077, 0.179, 0.073, 0.192, linen))
}

// Low annex and masonry hall on the east side of the restaurant court.
// Their back walls are inferred. The chimney sits above the dark canopy.
function annex(b, k, f, w, h, g) {
  const side = b.id === 424279797
  wall(f, w, h, g, side ? 0x726c69 : 0x987865, 22)
  if (side) {
    const roof = course(b, k, f, w)
    const gate = k === 6 || k === 8 || k === 3
    if (gate) {
      f.panel(0, -0.125, h - 1.026, 0.098, w - 0.16, 0x312e2b, 21)
      for (let j = 0; j < 4; j++) band(f, 0, 0.417 + j * 1.098, 0.149, w - 0.095, 0.149, 0x9e624a)
      if (k === 6) doors(f, 0, g(0), 3.397, 2.343, iron, 16)
      for (const s of sides)
        ledge(f, s * (w * 0.5 - 0.227), h * 0.416, 0.887, 0.466, h * 0.829, 0.856, 0x4a4541, 22)
    }
    roof(h - 1.154, 1.024, gate ? 1.154 : 0.295, 0x494646)
    roof(h - 0.187, 0.188, gate ? 1.23 : 0.329, 0x985237)
    if (k === 6) {
      ledge(f, -0.515, h + 0.914, -1.29, 1.33, 2.191, 1.61, 0x9b8e80, 22)
      ledge(f, -0.515, h + 2.031, -1.142, 1.644, 0.256, 1.847, soot)
    }
    return
  }
  const roof = course(b, k, f, w)
  if (w > 4.25) {
    ribbon(f, 0, h - 1.408, w - 0.804, 0.874, 0.118, Math.round(w / 1.168), cocoa, 0x877f77, k)
    if (k === 12) ribbon(f, 0, 0.967, w * 0.733, 1.119, 0.158, 4, cocoa, 0x8c99a3, k)
    if (k === 0) doors(f, 0, g(0), 2.627, 1.415, soot, 15)
  }
  roof(h - 0.363, 0.302, 0.353, 0x884326)
  roof(h - 0.111, 0.139, 0.386, 0xb4613f)
}
export function israyelyan(b, k) {
  switch (b.id) {
    case 218635810:
      return stairSlab
    case 218635815:
      return tuffFlats
    case 1009503964:
      return k <= 3 || k === 7 ? churchCorner : null
    case 474442408:
      return works
    case 119497690:
      return k <= 9 || k === 19 ? bendTower : null
    case 1006196974:
      return k <= 9 ? glassTower : null
    case 424279797:
    case 424279799:
      return annex
    case 563571177:
    case 563571178:
      return norDzoraberd
    default:
      return null
  }
}
