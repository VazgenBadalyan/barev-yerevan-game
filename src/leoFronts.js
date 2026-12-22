// From the Paronyan junction uphill to the Kond stairs. Horizontal
// distances are along each mapped edge, positive to the viewer's right.
// Details stay in the street mesh. No object or texture per apartment.
import { band, ledge, row, sides, iron, linen, casement, opening } from './amiryanStone.js'
import { ac, dish } from './amiryanWest.js'
const basalt = 0x5d504c,
  ash = 0x837b70,
  honey = 0xd5b585,
  chalk = 0xf1e7d4
const frames = [0xb9c3bd, 0x6a4b3e, 0xedddc6, 0x8c8f82, 0xece6da, 0x714731]
function wall(f, w, h, g, paint, base = 0.58, tone = basalt) {
  const lo = Math.min(g(0), g(-w / 2), g(w / 2)) - 0.38
  f.panel(0, lo, h, 0.048, w, paint, 27.32)
  f.panel(0, lo, base, 0.073, w, tone, 27.18)
  ledge(f, 0, base, 0.168, w, 0.126, 0.155, ash, 27.2)
  ledge(f, 0, h - 0.17, 0.29, w + 0.07, 0.24, 0.28, paint, 27.35)
  band(f, 0, h - 0.033, 0.31, w + 0.116, 0.075, 0x65504b)
}
function door(f, x, y, width, top, color, glazing = true) {
  f.panel(x, y, top, 0.127, width + 0.23, iron, 21)
  row(2, width, (u, i) => {
    u += x
    f.panel(u, y + 0.058, top - 0.07, 0.153, width * 0.48, color, 21)
    if (glazing) f.panel(u, y + 0.65, top - 0.29, 0.175, width * 0.38, 0x8e9395, 7 + i, 0.56)
    else for (let j = 0; j < 3; j++) band(f, u, y + 0.41 + j * 0.69, 0.17, width * 0.35, 0.5, 0x442e25)
    band(f, x + (i - 0.5) * 0.153, y + 1.19, 0.211, 0.041, 0.39, 0xd0a061)
  })
  ledge(f, x, y + 0.059, 0.392, width + 0.25, 0.124, 0.384, ash, 27.1)
}
function bars(f, x, y, w, z, paint = iron, h = 0.84) {
  for (const v of [0.08, h]) band(f, x, y + v, z, w, 0.057, paint)
  row(Math.max(4, Math.round(w / 0.169)), w, (u) => f.panel(x + u, y, y + h, z + 0.013, 0.031, paint, 21))
}
function balcony(f, x, y, w, i, deep = 0.88) {
  const color = [0xb29674, 0xbb7966, 0x5c5c58, 0xb89786, 0x825246][i % 5]
  ledge(f, x, y, deep, w, 0.163, deep, color, 27.26)
  if (i % 7 === 2 || i % 7 === 5) {
    ledge(f, x, y + 1.352, deep - 0.073, w - 0.13, 2.58, deep - 0.106, color)
    row(3, w - 0.18, (u, j) =>
      casement(f, x + u, y + 0.82, (w - 0.22) / 3 - 0.123, 1.58, deep - 0.042, i + j, frames[i % 6]),
    )
  } else {
    bars(f, x, y + 0.091, w - 0.129, deep - 0.07, i % 2 ? iron : 0x735648)
    if (i % 3 === 0) band(f, x, y + 0.452, deep - 0.043, w - 0.14, 0.586, color)
    for (const s of sides)
      f.quad(
        [
          [x + s * w * 0.466, y + 0.87, 0.12],
          [x + s * w * 0.466, y + 0.87, deep - 0.062],
          [x + s * w * 0.466, y + 0.923, deep - 0.062],
          [x + s * w * 0.466, y + 0.923, 0.12],
        ],
        21,
        iron,
      )
  }
}
function junction(b, k, f, w, h, g, busy) {
  const corner = b.id === 220740480,
    red = b.id === 218664807,
    long = b.id === 218635830
  const paint = corner
    ? k === 5 || k === 6
      ? 0xb5ad99
      : 0xb6736c
    : red
      ? 0xb25e4c
      : long
        ? 0x946859
        : 0x925c52
  const n = long && k === 0 ? 13 : Math.max(1, Math.round(w / (red ? 3.19 : 3.06)))
  const step = (h - 3.73) / (long ? 4 : 3),
    span = w / n
  wall(f, w, h, g, paint, 3.317, corner || red ? 0x4a4241 : 0x785245)
  const gate = long && k === 0 ? 4 : b.id === 1009131140 && k === 4 ? 2 : -1
  row(n, w, (x, i) => {
    const y = g(x),
      seed = i + 3 * k
    if (!busy(x, span * 0.39)) {
      if (i === gate) {
        f.panel(x, y, 3.187, 0.112, span * 0.888, 0x2b2622, 21)
        ledge(f, x, 3.146, 0.297, span * 0.99, 0.245, 0.263, 0x614435)
        bars(f, x, y, span * 0.84, 0.17, iron, 2.38)
      } else if (red && i === 2) door(f, x, y, 1.88, 2.86, 0x712f23, false)
      else {
        const a = span * (corner ? 0.9 : 0.69)
        f.panel(x, y + 0.14, 2.824, 0.132, a, 0xd3cab0, 12 + (seed % 8), 0.75)
        for (const s of sides) f.panel(x + s * a * 0.497, y + 0.081, 2.93, 0.157, 0.1, iron, 21)
        band(f, x, 2.863, 0.192, a + 0.128, 0.337, [0x36474d, 0x692e31, 0x362b29][i % 3])
      }
    }
    for (let j = 0; j < (long ? 4 : 3); j++) {
      const base = 3.48 + step * j,
        u = seed + j * 11
      const loggia = long
        ? i % 5 === 2
        : j < 2 && (corner ? k !== 6 && i === 1 : red ? i === 1 || i === 4 : i % 4 === 0)
      if (!red && !corner && !long && j === 2 && i % 2 === 1)
        opening(f, x, base + 0.68, base + 1.87, 0.732, 0.473, 0.24, 0.159, paint, 0.127)
      casement(
        f,
        x,
        base + (loggia ? 0.21 : 0.64),
        Math.min(1.43, span * 0.5),
        loggia ? 2.162 : 1.612,
        0.139,
        u,
        frames[u % 6],
      )
      if (loggia) balcony(f, x, base + 0.108, span * 0.83, red ? 1 : u, 0.741)
      else if (u % 7 === 0) ac(f, x + span * 0.312, base + 0.21)
    }
  })
  if (!corner)
    for (const s of sides) f.panel(s * (w * 0.5 - 0.22), 0.142, h - 0.24, 0.185, 0.096, 0x76645b, 21)
}
function flats(b, k, f, w, h, g, busy) {
  const first = b.id === 220740483,
    narrow = b.id === 380546380
  const paint = first ? 0xac8271 : narrow ? 0x986653 : 0x8c695a
  const n = first ? 11 : narrow ? 10 : 12,
    span = w / n
  const floors = first || narrow ? 4 : 5,
    step = (h - 3.719) / floors
  wall(f, w, h, g, paint, first ? 3.14 : 0.81, first ? 0x877561 : basalt)
  row(n, w, (x, i) => {
    const y = g(x)
    if (!busy(x, span * 0.384)) {
      if (first) {
        f.panel(x, y + 0.061, 2.86, 0.143, span * 0.914, 0xc1c9c9, 12 + (i % 8))
        ledge(f, x, 2.997, 0.287, span * 0.99, 0.38, 0.228, i === 2 ? 0x4f7e60 : 0xb8afa0)
      } else if (i === 2 || i === n - 3) {
        opening(f, x, y + 0.172, 2.172, 0.886, 0.749, 0.322, 0.22, paint, 0.218)
        door(f, x, y, 1.72, 2.211, 0x573c32, false)
      } else {
        if (!narrow && i % 3 === 1) opening(f, x, 0.791, 2.384, 0.795, 0.626, 0.276, 0.181, paint, 0.18)
        casement(f, x, 0.944, 1.486, 1.587, 0.142, i, 0x795141)
        bars(f, x, 0.922, 1.53, 0.283, iron, 1.69)
        f.panel(x, y + 0.103, 0.585, 0.112, 1.19, 0x2b2928, 21)
      }
    }
    for (let j = 0; j < floors; j++) {
      const base = 3.517 + j * step,
        q = j * 9 + i
      const loggia = first
        ? [1, 2, 5, 8, 9].includes(i)
        : narrow
          ? [1, 2, 6, 7].includes(i)
          : [0, 4, 8, 11].includes(i)
      const big = first || narrow
      casement(
        f,
        x,
        base + (loggia ? 0.18 : 0.681),
        i % 4 === 3 ? 1.266 : 1.638,
        loggia ? 2.324 : 1.641,
        0.123,
        q,
        frames[(i + 2 * j) % 6],
      )
      if (loggia) {
        balcony(f, x, base + 0.111, span * (big ? 0.993 : 0.85), q + (first ? 2 : 0), big ? 1.126 : 0.748)
        if (big && j === floors - 1) ledge(f, x, h - 0.39, 1.153, span, 0.109, 1.1, 0x796153)
      } else if (q % 5 === 0) ac(f, x + span * 0.339, base + 0.306)
    }
  })
  if (narrow) ledge(f, w * 0.29, 3.172, 0.877, 5.34, 0.356, 0.84, 0x8e2733)
  for (const s of sides) f.panel(s * w * 0.277, 0.18, h - 0.188, 0.333, 0.11, ash, 21)
}

function oldFront(b, k, f, w, h, g, busy) {
  const academy = b.id === 119476965,
    small = b.id === 218635831,
    core = academy && k === 5
  const n = academy ? 5 : small ? 10 : 6,
    span = w / n
  const paint = small ? 0xbc795b : academy ? 0xd3b994 : 0xc1764d
  wall(f, w, h, g, paint, small ? 3.269 : 0.743, small ? 0x80665c : 0x795541)
  const step = (h - 3.81) / (small || academy ? 1 : 3)
  row(n, w, (x, i) => {
    const y = g(x)
    if (!busy(x, span * 0.38)) {
      if (core && i === 2) {
        row(2, 3.71, (u) => door(f, x + u, y, 1.536, 3.131, 0x653427, false))
        ledge(f, x, 3.336, 0.932, 5.19, 0.214, 0.865, paint, 27.31)
        bars(f, x, 3.482, 5, 0.872, 0x694737, 0.734)
      } else if ((small && i === 5) || (!academy && !small && i === 0)) door(f, x, y, 1.612, 2.901, 0x513629)
      else if (academy || small) {
        casement(f, x, 0.783, 1.431, 1.927, 0.132, i, 0x653529)
        bars(f, x, 0.738, 1.549, 0.225, 0x59423a, 2.064)
      } else {
        opening(f, x, 0.606, 2.183, 0.72, 0.764, 0.256, 0.168, honey, 0.153)
        casement(f, x, 0.693, 1.321, 1.585, 0.13, i, 0x513b31)
        band(f, x, 1.19, 0.317, 1.591, 0.488, 0xa16e53)
      }
    }
    for (let j = 0; j < (small || academy ? 1 : 3); j++) {
      const lo = 3.47 + step * j
      if (!small && !academy && j === 0)
        opening(f, x, lo + 0.41, lo + 2.036, 0.718, 0.772, 0.32, 0.16, honey, 0.207)
      casement(
        f,
        x,
        lo + (core ? 0.243 : 0.561),
        1.366,
        core ? 2.375 : 1.919,
        0.151,
        i + j * 5,
        academy ? 0x703724 : frames[i % 6],
      )
      if (small && [1, 4, 8].includes(i)) ac(f, x + 0.804, lo + 0.332)
    }
  })
  if (small) {
    ledge(f, -w * 0.053, 3.358, 1.08, w * 0.356, 0.156, 1.074, 0x38736b)
    ledge(f, -w * 0.053, 3.201, 1.128, w * 0.356, 0.222, 0.114, 0x2d5650)
    for (const x of [-w * 0.36, w * 0.19]) f.panel(x, 0.25, h - 0.181, 0.181, 0.13, ash, 21)
  }
  if (academy) {
    band(f, 0, 3.538, 0.248, w, 0.142, 0x927362)
    ledge(f, 0, h - 0.281, 0.451, w, 0.142, 0.419, 0x684436)
  }
  if (!academy && !small) {
    ledge(f, 0, 3.181, 0.328, w, 0.237, 0.276, honey)
    for (const s of sides) ledge(f, s * (w / 2 - 0.238), h / 2, 0.238, 0.46, h, 0.17, honey, 27.31)
  }
}
function limestone(b, k, f, w, h, g, busy) {
  const newer = b.id === 1010866047,
    main = k === (newer ? 0 : 1)
  const paint = newer ? chalk : 0xe1d5bf
  const lo = Math.min(g(-w * 0.5), g(w * 0.5), g(0)) - 0.25
  const base = newer ? 3.461 : 4.46
  wall(f, w, h, g, paint, base, newer ? 0xa2998a : 0x544d44)
  const n = main ? (newer ? 6 : 7) : 3,
    span = (w - 0.667) / n
  const rise = (h - base - 0.515) / 5
  row(n, w - 0.667, (x, i) => {
    const y = g(x),
      wide = main && (newer ? i === 2 || i === 3 : i === 3)
    if (!busy(x, span * 0.41) && !(wide && newer)) {
      f.panel(x, y + 0.098, base - 0.24, 0.131, span * 0.781, 0x738083, 13 + (i % 6), 0.766)
      band(f, x, base - 0.687, 0.151, span * 0.75, 0.082, iron)
      band(f, x, base - 0.321, 0.187, span * 0.838, 0.216, 0x413e3d)
    }
    const glass = newer ? 0x38383d : 0x4b5b68
    const a = main ? (newer ? span * 0.779 : i === 0 || i === 6 ? span * 0.546 : span * 0.637) : span * 0.451
    f.panel(x, base + 0.135, h - 0.53, 0.11, a, glass, 29.27, 0.69)
    for (let j = 0; j < 5; j++) {
      const t = base + j * rise,
        balcony = newer || [1, 5].includes(i)
      if (newer && wide && j === 0) continue
      if (newer && j === 4 && (!main || i >= 2))
        opening(f, x, t + 0.113, t + rise * 0.51, a * 0.487, rise * 0.405, 0.535, 0.219, paint, 0.385, iron)
      f.panel(
        x,
        t + 0.159,
        t + rise * (newer && j === 4 ? 0.536 : 0.929),
        0.173,
        a * 0.906,
        glass,
        6 + ((j + i) % 6),
        balcony ? 0.55 : 0.88,
      )
      f.panel(x, t + 0.129, t + rise * (newer && j === 4 ? 0.634 : 0.943), 0.219, 0.076, iron, 21)
      band(f, x, t + 0.107, 0.327, a, 0.231, balcony ? paint : 0x777879)
      if (balcony) {
        ledge(f, x, t + 0.052, 0.54, a + 0.126, 0.178, 0.496, paint)
        bars(f, x, t + 0.148, a - 0.022, 0.502, 0x493f37, 0.934)
      }
    }
    for (const s of sides)
      ledge(f, x + s * (a / 2 + 0.159), (h + base) / 2, 0.437, 0.32, h - base, 0.381, paint, 27.36)
  })
  if (main && newer) {
    const x = 0
    opening(f, x, lo, 4.845, span * 0.872, 2.188, 0.773, 0.473, chalk, 0.308)
    ledge(f, x, 3.472, 0.581, span * 1.729, 0.183, 0.224, 0xb4a895)
    bars(f, x, 3.636, span * 1.714, 0.587, 0x483835)
    row(3, span * 1.696, (u, i) => {
      f.panel(u, g(u) + 0.099, 3.302, 0.53, span * 0.535, 0x665853, 6 + i, 0.47)
      band(f, u, 2.723, 0.591, span * 0.54, 0.114, iron)
    })
    opening(f, -span * 2, h - 3.66, h - 2.34, span * 0.877, 1.836, 0.584, 0.258, chalk, 0.343)
  } else if (main) {
    ledge(f, 0, base, 0.523, w, 0.289, 0.472, basalt, 27.23)
    for (const s of sides) f.panel(s * (w / 2 - 0.571), lo, base, 0.362, 1.129, 0x514942, 27.17)
  }
}
function creamHouse(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, 0xd3c09d, 3.185, 0x716961)
  if (k === 2 && !busy(0, 1.47)) door(f, 0, g(0), 2.48, 3.043, 0x454446)
  const n = k === 2 ? 3 : 4
  for (let j = 0; j < 2; j++) {
    const lo = 3.396 + j * 3.461
    if (k !== 2) {
      ac(f, w * 0.286, lo + 0.827)
      continue
    }
    row(n, w - 0.53, (x, i) => casement(f, x, lo + 0.204, 1.426, 2.362, 0.117, 3 * i + j, linen))
    ledge(f, 0, lo + 0.17, 1.29, w + 0.27, 0.211, 1.282, 0xcab49e)
    bars(f, 0, lo + 0.259, w + 0.12, 1.206, 0xafafa5, 0.892)
    if (j === 1) ac(f, w * 0.127, lo + 0.43)
  }
  if (k === 2) ledge(f, 0, h - 0.192, 1.34, w + 0.493, 0.171, 1.349, 0x725242)
}

function vine(f, x, y, w, h) {
  // Fragmented outline against the masonry, with larger leaves at the top.
  for (let i = 0; i < 24; i++) {
    const a = i * 2.39996,
      u = x + Math.cos(a) * w * Math.sqrt(i / 25) * 0.45,
      v = y + Math.sin(a) * h * Math.sqrt(i / 25) * 0.407
    const r = 0.153 + 0.081 * (i % 4)
    f.quad(
      [
        [u - r, v, 0.397],
        [u - 0.092, v + 0.253, 0.451],
        [u + r, v + 0.054, 0.402],
        [u + 0.052, v - 0.32, 0.424],
      ],
      21,
      [0x3d5930, 0x29482b, 0x526536, 0x617042][i % 4],
    )
  }
}
function hillside(b, k, f, w, h, g, busy) {
  const porch = b.id === 380061649,
    cottage = b.id === 380061648,
    linenLine = b.id === 380061647,
    high = b.id === 380061646
  const yard = b.id === 1193317840,
    base = 3.085
  const stone = yard ? 0x877361 : high ? 0xb19973 : porch ? 0xb8ab9b : 0x887259
  wall(f, w, h, g, stone, base, 0x61564b)
  const low = Math.min(g(0), g(w / 2), g(-w / 2))
  const n = Math.max(1, Math.round(w / 3.21)),
    span = w / n
  for (let j = 0; j < (high ? 2 : 1); j++) {
    const y = base + 3.617 * j
    row(n, w, (x, i) => {
      if (!j && !busy(x, span * 0.31)) {
        if ((high && i === 1) || (cottage && i === n - 1) || (yard && i === 0)) {
          door(f, x, g(x), 1.391, 2.317, 0x53605a, false)
        } else if (yard && i === 1) {
          for (let l = 0; l < 3; l++)
            band(f, x, 0.612 + 0.857 * l, 0.134, span * 0.953, 0.85, [0xb57c39, 0x354464, 0x9d4034][l])
        } else if (!porch && !linenLine) {
          casement(f, x, 0.876, 1.373, 1.419, 0.152, i, 0x643d31)
          bars(f, x, 0.813, 1.476, 0.267, 0x4c4440, 1.613)
        }
      }
      if ((porch && k === 1) || (linenLine && k === 3)) return
      casement(
        f,
        x,
        y + 0.798,
        Math.min(1.533, span * 0.56),
        1.712,
        0.122,
        i + 3 * j,
        high ? frames[(i + j) % 6] : 0x786658,
      )
      if (high && i === 1) balcony(f, x, y + 0.22, span * 0.787, j, 0.836)
      if (((high && i === 2) || (linenLine && k === 1)) && j === 0) ac(f, x - span * 0.358, y + 1.092)
    })
  }
  if (linenLine && k === 1) vine(f, -w * 0.233, 2.412, 1.97, 2.83)
  if (porch) {
    f.panel(0, base + 0.19, h - 0.397, 0.237, w - 0.144, 0x55443a, 21)
    row(3, w - 0.21, (x, i) => {
      if (i !== 1) f.panel(x, base + 0.343, h - 0.42, 0.289, (w - 0.414) / 3, 0xcac5b5, 21)
    })
    ledge(f, 0, base + 0.12, 0.965, w, 0.26, 0.936, 0x786555)
    bars(f, 0, base + 0.237, w - 0.136, 0.867, 0x83796e)
    if (k === 1) for (const s of sides) vine(f, s * w * 0.327, base - 1.245, w * 0.608, 2.591)
  } else if (cottage || (linenLine && k === 3)) {
    const wide = cottage ? w * 0.572 : w * 0.95,
      x = cottage ? w * 0.175 : 0
    band(f, x, base + 1.02, 0.374, wide, 0.043, iron)
    row(4, wide, (u, i) => {
      const a = x + u,
        v = base + 1.011,
        t = wide * 0.114
      const d = [1, 1.292, 0.812, 1.141][i]
      f.quad(
        [
          [a - t, v, 0.404],
          [a + t, v, 0.404],
          [a + t + 0.021, v - d, 0.475],
          [a - t - 0.067, v - d - 0.073, 0.451],
        ],
        21,
        [0xb58e49, 0xc8a262, 0xc2aea0, 0x9b643d][i],
      )
      for (const s of sides) band(f, a + s * t * 0.782, v, 0.427, 0.035, 0.103, 0xd4c9b1)
    })
    if (cottage) vine(f, -w * 0.25, base - 1.285, w * 0.436, 3.27)
  } else if (high) {
    dish(f, -w * 0.257, 4.136, 0.684)
    vine(f, w * 0.377, 1.413, 2.761, 3.254)
  }
  if (yard) {
    // Original paper notices, inspired by the notice wall by the crossing.
    row(3, w * 0.873, (x, i) => {
      band(f, x, 1.31, 0.178, w * 0.277, 1.71, honey)
      row(3, w * 0.265, (u, j) => {
        const tint = [0x7c4f38, 0x355d70, 0x857337, 0xa8433a][(i * 3 + j) % 4]
        band(f, x + u, 1.464, 0.207, w * 0.077, 0.913, tint)
        band(f, x + u, 1.061, 0.213, w * 0.071, 0.127, chalk)
      })
    })
    ac(f, -w * 0.284, 5.199)
  }
  // Low stone garden walls merge into the darker foundation on the slope.
  if (!yard && low < -0.72) {
    const count = Math.max(2, Math.round(w / 1.74))
    row(count, w, (x, i) => {
      const foot = g(x)
      const y = 0.117 + i * 0.15
      const width = w / count
      if (foot < y - 0.36) {
        f.panel(x, foot - 0.413, y, 0.238, width + 0.006, 0x7e7163, 27.16)
        ledge(f, x, y, 0.414, width + 0.02, 0.108, 0.366, ash, 27.23)
        if (i % 3 !== 1) vine(f, x, y + 0.301, width * 0.951, 1.691)
      }
    })
  }
  if (low < -0.32) band(f, -w * 0.367, (low + base) * 0.5, 0.196, 0.114, base - low, 0x554b43)
  ledge(f, 0, h - 0.317, porch ? 0.984 : 0.527, w + 0.176, 0.161, porch ? 0.97 : 0.5, 0x4f403a)
}
function tower(b, k, f, w, h, g, busy) {
  const main = k === 29,
    count = main ? 15 : 2
  wall(f, w, h, g, 0xe5cda7, 8.104, 0x544e4c)
  const d = w / count,
    step = (h - 8.7) / 19
  row(count, w, (x, i) => {
    if (!busy(x, d * 0.415)) {
      f.panel(x, g(x) + 0.137, 4.239, 0.146, d * 0.931, 0x66676d, 12 + (i % 7), 0.74)
      band(f, x, 3.469, 0.181, d * 0.94, 0.096, iron)
    }
    f.panel(x, 5.017, 7.655, 0.139, d * 0.922, 0x94a2a9, 29.27, 0.705)
    for (const s of sides) f.panel(x + s * d * 0.247, 5.03, 7.65, 0.162, 0.049, 0x483c39, 21)
    if (i % 3 === 1 || !main) ledge(f, x, 2.311, 0.466, 0.433, 4.562, 0.408, 0x514542, 27.13)
    const loggia = main && [1, 2, 6, 7, 11, 12].includes(i)
    for (let j = 0; j < 19; j++) {
      const y = 8.232 + j * step
      if (loggia) {
        f.panel(x, y + 0.148, y + step - 0.182, 0.123, d * 0.989, 0x6f5040, 21)
        f.panel(x, y + 0.442, y + step - 0.262, 0.137, d * 0.811, 0x8a898b, 6 + ((i + j) % 6), 0.65)
        ledge(f, x, y + 0.361, 0.645, d, 1.037, 0.605, j % 4 === 2 ? 0xce9975 : 0xe6c493, 27.41)
      } else {
        f.panel(x, y + 0.601, y + step - 0.42, 0.107, d * 0.593, 0x776051, 21)
        f.panel(x, y + 0.709, y + step - 0.54, 0.141, d * 0.541, 0xa1a0a7, 6 + ((i + j) % 6), 0.68)
        band(f, x, y + 1.655, 0.179, 0.076, 1.992, linen)
      }
    }
  })
  for (const y of [4.618, 7.872]) ledge(f, 0, y, 0.623, w, 0.507, 0.609, 0x5f5350, 27.13)
}
// Keep changes on the wall in the source view and its visible returns.
const sites = new Map([
  [218635830, [[0, 1], junction]],
  [1009131140, [[2, 3, 4], junction]],
  [220740480, [[0, 5, 6], junction]],
  [218664807, [[2], junction]],
  [220740483, [[0], flats]],
  [380546380, [[2], flats]],
  [98621047, [[4], flats]],
  [218635831, [[2], oldFront]],
  [218635824, [[5], oldFront]],
  [119476965, [[3, 5, 7], oldFront]],
  [1010865547, [[1, 2], limestone]],
  [1010866047, [[0], limestone]],
  [380061643, [[1, 2], creamHouse]],
  [380061649, [[1, 3], hillside]],
  [380061648, [[1], hillside]],
  [380061647, [[1, 3], hillside]],
  [380061646, [[1], hillside]],
  [1193317840, [[0], hillside]],
  [603463835, [[25, 26, 27, 28, 29], tower]],
])
export function leoStudy(b, k) {
  const q = sites.get(b.id)
  return q && q[0].includes(k) ? q[1] : null
}
