// Saryan Street, local metres from the middle of each surveyed edge.
// Shop pilasters, menus and numbered doors stay with their original pins.
// All geometry here is baked into the existing streamed batches.
import { band, ledge, casement, iron, linen, row, sides, balustrade } from './amiryanStone.js'
import { paintedEnd } from './sarianCourts.js'
import { ac, cornice, lattice, dish } from './amiryanWest.js'
const ash = 0x6c6053,
  walnut = 0x583527,
  almond = 0xe0c397
export function ribbon(f, x, lo, hi, z, w, frames, paint = linen, tint = 0x84929b, kind = 9) {
  f.panel(x, lo - 0.099, hi + 0.076, z, w + 0.158, 0x4d3e31, 21)
  f.panel(x, lo, hi, z + 0.018, w, tint, kind, 0.802)
  for (let i = 0; i <= frames; i++)
    f.panel(x + w * (i / frames - 0.5), lo, hi, z + 0.048, i === 0 || i === frames ? 0.079 : 0.054, paint, 21)
  for (const y of [lo, hi - (hi - lo) * 0.239, hi]) band(f, x, y, z + 0.057, w + 0.083, 0.063, paint)
}
export function loggia(f, x, y, w, h, seed, tone, z = 0.997) {
  const bottom = y + 0.134,
    top = y + h - 0.083
  ledge(f, x, y + 0.098, z + 0.174, w + 0.135, 0.193, z + 0.155, tone, 1)
  for (const s of sides) ledge(f, x + s * (w / 2 - 0.056), y + h * 0.53, z, 0.126, h - 0.158, z - 0.01, tone)
  const paint = seed % 4 === 0 ? 0xede2cf : seed % 3 === 1 ? 0x636b70 : 0x74493a
  ledge(f, x, bottom + 0.369, z, w, 0.768, z - 0.02, seed % 5 === 0 ? 0x9a6c54 : tone, 1)
  ribbon(
    f,
    x,
    bottom + 0.789,
    top - 0.117,
    z + 0.028,
    w - 0.13,
    Math.max(3, Math.round(w / 0.794)),
    paint,
    seed % 2 ? 0x939891 : 0x7d8c91,
    6 + (seed % 6),
  )
  ledge(f, x, top, z + 0.15, w + 0.11, 0.164, z + 0.14, 0x69554b)
}
export function apron(f, x, y, w, color, d = 1.181) {
  const p = x - w / 2,
    q = x + w / 2
  f.quad(
    [
      [p, y, 0.298],
      [p, y - 0.397, d],
      [q, y - 0.397, d],
      [q, y, 0.298],
    ],
    21,
    color,
  )
  band(f, x, y - 0.485, d, w, 0.195, color)
  band(f, x, y - 0.552, d + 0.011, w, 0.023, 0xd8ba8e)
  for (const side of sides) {
    const u = x + side * (w / 2 - 0.08)
    ledge(f, u, y - 0.431, d, 0.048, 0.061, d - 0.069, iron)
  }
}
export function ground(f, w, h, grade, busy, scheme) {
  const n = Math.max(1, Math.round(w / 3.351)),
    bay = w / n
  const base = scheme === 'stone' ? 0x85786e : scheme === 'work' ? 0x6a5e4f : 0x875b46
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * bay,
      y = grade(x),
      s = bay - 0.478
    if (busy(x, bay * 0.473)) continue
    f.panel(x, y - 0.297, h - 0.12, 0.074, bay - 0.08, base, scheme === 'stone' ? 27 : 1)
    if (scheme === 'stone' || scheme === 'work') {
      const lo = scheme === 'work' ? y + 0.392 : y + 0.971
      casement(f, x, lo, Math.min(s, 1.76), h - lo - 0.67, 0.096, i, scheme === 'stone' ? walnut : linen)
      if (scheme === 'stone')
        for (let j = -4; j <= 4; j++)
          band(f, x + j * 0.192, (lo + h - 0.667) / 2, 0.167, 0.024, h - 0.665 - lo, iron)
    } else {
      f.panel(x, y + 0.184, h - 0.661, 0.12, s, 0xe7ddd1, 12 + (i % 5), 0.856)
      for (const k of [-0.499, 0, 0.499])
        band(f, x + s * k, (y + h - 0.57) / 2, 0.154, 0.075, h - y - 0.512, iron)
      band(f, x, h - 0.673, 0.193, s + 0.084, 0.168, iron)
      band(f, x, h - 0.4, 0.182, s, 0.497, scheme)
      if (i % 3 !== 2) apron(f, x, h - 0.631, s + 0.093, scheme)
    }
  }
}
export function drains(f, w, h, tint = 0x6f6052) {
  for (const side of sides) {
    const x = side * (w / 2 - 0.152)
    ledge(f, x, h / 2, 0.223, 0.096, h - 0.19, 0.108, tint)
    for (let k = 1; k < h - 0.32; k += 3.768) band(f, x, k, 0.246, 0.169, 0.057, 0x564437)
  }
}
// No. 4 sits far back in the slot between Nos. 2 and 6. Use the
// alternating strips of recessed and enclosed loggias on the tall slab.
function recessedSlab(f, w, h, grade, busy) {
  const tint = 0xd4ad8a,
    n = 12,
    p = w / n,
    step = (h - 3.69) / 8
  f.panel(0, -0.47, h, 0.034, w, tint, 1, 0.91)
  ground(f, w, 3.43, grade, busy, 'work')
  for (const j of [0, 1, 2, 3, 4, 5, 6, 7]) {
    const y = 3.427 + j * step
    row(n, w, (x, i) => {
      const area = i % 4
      if (area === 1 || area === 2) {
        const shut =
          [
            '--v--vv---v-',
            '-v---vv--v--',
            '-vv---v-----',
            '-vv--v---vv-',
            '--v---v---v-',
            '-vv---v--v--',
            '-v---v---vv-',
            '--v--vv---v-',
          ][j][i] === 'v'
        if (shut) loggia(f, x, y, p - 0.19, step, i + 3 * j, (i + j) % 3 ? 0xcda788 : 0x9c806e, 0.291)
        else {
          f.panel(x, y + 0.093, y + step - 0.102, 0.072, p - 0.271, 0x49392f, 21)
          ribbon(f, x, y + 0.514, y + step - 0.321, 0.084, p - 0.618, 3, 0x847265, 0x686868)
          ledge(f, x, y + 0.569, 0.334, p - 0.19, 1.053, 0.326, 0xb89376, 1)
          band(f, x, y + 1.113, 0.343, p - 0.189, 0.057, iron)
        }
      } else {
        ribbon(f, x, y + 0.794, y + step - 0.519, 0.084, p * 0.713, 3, (i + j) % 3 ? 0xe5dbd2 : 0x745941)
        if ((i + j * 7) % 6 === 2) ac(f, x - 0.818, y + 0.399)
      }
    })
    ledge(f, 0, y, 0.274, w, 0.161, 0.232, 0xc8aa8b)
  }
  ledge(f, 0, h - 0.094, 0.296, w + 0.25, 0.27, 0.348, 0x7d6857)
  drains(f, w, h)
}
// The broad two-level glazed base on 12 carries a run of deep openings.
// Its west corner continues in narrow punched lights around the side.
function stoneOffices(f, w, h, grade, busy, side) {
  const tint = 0xf4d6ac,
    steps = side ? 3 : 6,
    span = w / steps
  f.panel(0, -0.67, h, 0.036, w, tint, 1)
  const belt = h * 0.452,
    step = (h - belt - 0.285) / 3
  row(steps, w, (x, i) => {
    const recess = !side && (i === 1 || i === 4)
    const u = span * 0.798
    const base = grade(x)
    if (!busy(x, span * 0.462)) {
      ribbon(f, x, base + 0.182, belt * 0.455, 0.114, u, 3, iron, 0xa7aca2, 12 + (i % 4))
      band(f, x, belt * 0.447, 0.182, u, 0.466, 0x504638)
    }
    ribbon(f, x, belt * 0.483, belt - 0.664, 0.117, u, 3, 0x887963, 0x779397, 29)
    ledge(f, x, belt - 0.584, 0.326, u + 0.091, 0.137, 0.298, 0xaf9269)
    for (const j of [0, 1, 2]) {
      const y = belt + j * step
      if (recess) {
        f.panel(x, y + 0.343, y + step - 0.428, 0.113, u, 0x675343, 1, 0.64)
        ledge(f, x, y + 0.624, 0.238, u + 0.072, 0.689, 0.207, 0xcfb489, 1)
        for (const s of sides) band(f, x + s * u * 0.485, y + step / 2, 0.122, 0.103, step - 0.74, 0xb0976f)
        band(f, x, y + 0.993, 0.249, u, 0.068, 0x7a6550)
      } else {
        for (const s of sides)
          ribbon(
            f,
            x + span * 0.179 * s,
            y + 0.695,
            y + step - 0.596,
            0.094,
            span * 0.287,
            2,
            walnut,
            0x98afba,
            9 + (j % 3),
          )
      }
    }
  })
  for (const y of [belt, h - 0.29]) {
    ledge(f, 0, y - 0.062, 0.496, w + 0.236, 0.213, 0.489, 0x987045)
    ledge(f, 0, y + 0.114, 0.598, w + 0.371, 0.216, 0.606, 0xe7c082, 1)
  }
}
// Each character represents a column of openings, read from the left.
// o window, w wide window, b metal balcony, s joined stone gallery, v enclosed balcony,
// l joined balcony with later infill.
const homes = new Map([
  [98621064, { k: 3, tone: 0xab7e76, scheme: 0x1e6259, bays: 'booboovbo', ac: [1, 4, 14, 16, 21] }],
  [
    98621058,
    { k: 3, tone: 0xcb9787, scheme: 0xa83330, bays: 'llobboobo', ac: [3, 6, 13, 20], shade: [-7.1, 6.5] },
  ],
  [
    82550802,
    {
      k: 0,
      tone: 0xd39581,
      scheme: 0xb28238,
      bays: 'ooboowooowoooboowo',
      ac: [12, 16, 26, 34, 50, 51, 55],
      shade: [-12.85, 6.1],
    },
  ],
  [482805046, { k: 2, tone: 0xe0ad64, scheme: 0x725239, bays: 'obobwoobb', ac: [3, 5, 18, 22] }],
  [482805048, { k: 4, tone: 0x976454, scheme: 0x523332, bays: 'oowoobow', ac: [3], shade: [-6, 7] }],
  [482805049, { k: 1, tone: 0xd4bba8, scheme: 0x574134, bays: 'obooossooo', ac: [0, 3, 7, 24] }],
  [
    217689342,
    {
      k: 5,
      tone: 0xdca88a,
      scheme: 0xa26d25,
      bays: 'oowbobssoobobossobobossobobowo',
      ac: [3, 12, 14, 39, 45, 56, 81, 84, 92, 97, 112],
    },
  ],
  [
    217689343,
    { k: 0, tone: 0xcca28c, scheme: 0x4e4844, bays: 'vobossobossol', ac: [0, 8, 19, 25, 29, 52, 56] },
  ],
  [
    82550747,
    {
      k: 1,
      tone: 0xc69e88,
      scheme: 0x8f4230,
      bays: 'boboollobo',
      ac: [0, 4, 8, 10, 17, 19, 22, 25, 31, 38, 40],
    },
  ],
])
const corner = { k: 0, tone: 0xb88070, scheme: 'stone', bays: 'ooboooboboo', ac: [18, 26, 42] }
export function tenement(q, id, f, w, h, count, grade, busy) {
  const { tone, scheme, bays } = q
  const span = (w - 0.56) / bays.length,
    first = 3.716
  const floor = (h - first - 0.382) / (count - 1)
  f.panel(0, -0.57, h, 0.028, w, tone, 1, 0.965)
  ground(f, w, first, grade, busy, scheme)
  cornice(f, w, h, tone)
  for (const y of count > 4 ? [first, first + 2 * floor] : [first]) {
    ledge(f, 0, y - 0.167, 0.227, w, 0.104, 0.219, ash)
    ledge(f, 0, y - 0.034, 0.308, w, 0.188, 0.302, tone, 1)
  }
  drains(f, w, h)
  if (q.shade) apron(f, q.shade[0], first - 0.051, q.shade[1], scheme, 1.849)
  for (let i = 0; i < bays.length; i++) {
    const mark = bays[i],
      join = 'sl'.includes(mark) && mark === bays[i + 1],
      x = (i + 0.5 - bays.length / 2) * span
    const axis = join ? x + span / 2 : x,
      width = (join ? 2 : 1) * span - 0.378
    const yellow = id === 482805046
    if (yellow) {
      // The light rendered end with the blue canopy contrasts with the
      // narrow pink stone section next to it.
      f.panel(x, first, h - 0.48, 0.056, span, i > 3 ? 0xe5b457 : 0xbb7159, i > 3 ? 21 : 1)
      if (i === 7) apron(f, x + span * 0.492, first + floor - 0.014, span * 2 - 0.216, 0x294f89, 1.443)
    }
    for (let j = 0; j < count - 1; j++) {
      if ((q.upper && j === count - 2) || (q.stair != null && i === q.stair)) continue
      const y = first + j * floor,
        key = i + j * bays.length,
        seed = key + (id % 17) + j
      const frame = [linen, walnut, 0xcbb398, 0x673b2c, 0xebe3d4][seed % 5]
      const head = floor - (j === count - 2 ? 0.629 : 0.458)
      if ((mark === 'v' && j === 1) || (mark === 'l' && j < 2) || (id === 82550747 && j === 1 && i === 2)) {
        loggia(f, axis, y, width, floor, seed, seed % 2 ? 0xb69377 : 0x7f7067)
        continue
      }
      const rail = 'bslv'.includes(mark) && !(j === 0 && (i % 2 === 0 || count > 4) && !yellow)
      const bot = rail ? 0.157 : 0.706
      for (let u = 0; u < (join ? 2 : 1); u++) {
        const px = x + u * span
        if (mark === 'w' || (seed % 9 === 0 && !rail))
          ribbon(f, px, y + bot, y + head, 0.113, span * 0.637, 3, frame, 0x918e87, (seed % 6) + 6)
        else
          casement(
            f,
            px,
            y + bot,
            Math.min(rail ? 1.61 : 1.428, span * 0.554),
            head - bot,
            0.107,
            seed + u,
            frame,
            seed % 6 ? 0x9a9da0 : 0x8a7463,
          )
        if (q.ac.includes(key + u)) ac(f, px + span * 0.433, y + 0.918)
      }
      if (rail) {
        const wide = join ? width : Math.min(span - 0.471, 2.45)
        if (mark === 's' && j > 0) {
          ledge(f, axis, y + 0.063, 1.081, wide + 0.086, 0.226, 1.074, 0xcca47c, 1)
          balustrade(f, axis, y + 0.187, 1.013, wide, 0xd4b082)
          for (const s of sides) {
            ledge(f, axis + s * (wide / 2 - 0.145), y + 0.55, 1.026, 0.215, 0.891, 1.011, 0xd2a779, 1)
            ledge(f, axis + s * (wide / 2 - 0.318), y - 0.182, 0.636, 0.275, 0.305, 0.613, 0xac7c60)
          }
        } else {
          lattice(f, axis, y + 0.147, wide, 0.96, seed % 5 ? iron : 0x7b5749)
          if ((j === count - 2 && i % 3 === 1) || id === 482805048) {
            ledge(f, axis, y + head + 0.163, 1.26, wide + 0.19, 0.133, 1.237, 0x704b38)
            for (const s of sides)
              band(f, axis + s * (wide / 2 - 0.051), y + head / 2 + 0.211, 0.956, 0.051, head - 0.111, iron)
          }
        }
        if (seed % 17 === 3) dish(f, axis + wide * 0.341, y + 1.158, 1.26)
      }
    }
    if (join) i++
  }
}

// Older houses across from the wine bars. Woodwork runs above a dark
// ground storey and the steps between buildings are left clear.
function house(f, id, w, h, grade, busy) {
  const light = id === 363709873
  const tint = light ? 0xc7ab7c : 0x9f7457
  f.panel(0, -0.696, h, 0.041, w, tint, light ? 1 : 22)
  ground(f, w, 3.327, grade, busy, 'stone')
  if (light) {
    row(4, w, (x, i) => {
      ribbon(f, x, 4.154, 6.139, 0.076, 1.349, 2, walnut, 0x727577, 6 + i)
      ledge(f, x, 3.966, 0.245, 1.59, 0.11, 0.376, almond)
    })
    for (let j = 0; j < 8; j++) band(f, 0, 3.673 + j * 0.411, 0.075, w, 0.025, 0x766349)
  } else {
    const tall = id === 217630867,
      n = tall ? 6 : 4
    const step = tall ? 3.059 : 3.397
    row(n, w, (x, i) => {
      casement(f, x, 3.753, 1.476, 2.111, 0.121, i, linen)
      if (tall) {
        const hasRail = i === 1 || i === 2
        casement(
          f,
          x,
          hasRail ? 6.723 : 7.054,
          1.407,
          hasRail ? 2.416 : 1.944,
          0.101,
          i + 5,
          i % 2 ? linen : walnut,
        )
        if (hasRail) lattice(f, x, 6.634, w / n - 0.318, 0.912)
      }
    })
    ledge(f, 0, 3.361, 1.242, w - 0.208, 0.177, 1.231, walnut)
    ledge(f, 0, 3.369 + step, 1.321, w, 0.18, 1.315, 0x644332)
    for (let i = 0; i <= n; i++)
      band(f, (i / n - 0.5) * (w - 0.423), 3.369 + step * 0.5, 1.122, 0.111, step, walnut)
    row(n * 9, w - 0.398, (x) => band(f, x, 3.939, 1.124, 0.139, 0.932, 0x7a4227))
    for (const y of [3.519, 4.402]) ledge(f, 0, y, 1.153, w - 0.324, 0.132, 0.125, walnut)
    ac(f, -w / 2 + 0.481, 5.62, 0.573)
  }
  ledge(f, 0, h - 0.163, 0.54, w + 0.125, 0.267, 0.541, 0x5b3b2c)
  drains(f, w, h)
}

function screen(f, cx, w, h, grade, busy) {
  const tint = 0x4a4039,
    brushed = 0x877364
  const base = 3.657,
    step = (h - base - 0.837) / 2
  f.panel(cx, -0.466, h, 0.074, w, tint, 21)
  for (const j of [0, 1]) {
    const y = base + j * step
    ribbon(f, cx, y + 0.073, y + step - 0.066, 0.108, w - 0.387, 9, iron, 0x8da0a0, 29)
    ledge(f, cx, y, 0.911, w + 0.091, 0.187, 0.909, brushed)
    row(
      54,
      w - 0.182,
      (x, i) => {
        if ((j === 0 && i > 20 && i < 31) || (j === 1 && i > 9 && i < 29)) return
        ledge(f, x, y + step * 0.501, 0.768, 0.069, step - 0.123, 0.249, brushed)
      },
      cx,
    )
    band(f, cx, y + step * 0.357, 0.821, w, 0.044, 0x675043)
  }
  ledge(f, cx, h - 0.832, 1.001, w + 0.318, 0.134, 0.943, 0x685144)
  for (const s of sides) ledge(f, cx + s * w * 0.479, 1.818, 0.659, 0.336, 3.847, 0.656, tint)
  if (!busy(cx, w * 0.36))
    ribbon(f, cx, grade(cx) + 0.148, base - 0.314, 0.19, w - 0.926, 6, iron, 0xc6b091, 15)
}
function oriel(f, w, h, grade, busy, side) {
  ground(f, w, 3.625, grade, busy, 0x453332)
  const span = side ? w : w * 0.62,
    x = side ? 0 : (span - w) / 2
  screen(f, x, span, h, grade, busy)
  if (side) return
  const width = w - span - 0.229,
    cx = span / 2 + 0.112
  f.panel(cx, 3.57, h, 0.077, width, 0x98594b, 1)
  for (const j of [0, 1]) {
    const y = 3.583 + j * 3.398
    for (const s of sides) casement(f, cx + s * width * 0.242, y + 0.642, 1.861, 1.82, 0.129, 5 + j, 0xb4967a)
    ac(f, cx - width * 0.09, y + 0.969, 0.622)
  }
  apron(f, cx, 3.771, width, 0xd4ad71, 2.246)
  ledge(f, cx, h - 0.114, 0.429, width + 0.286, 0.226, 0.424, 0x543829)
}
export function wineWall(b, k) {
  const id = b.id
  return (
    homes.get(id)?.k === k ||
    (id === 482805046 && k === 3) ||
    (id === 82550747 && k === 0) ||
    (id === 82550768 && k === 1) ||
    (id === 482805050 && (k === 2 || k === 3)) ||
    (id === 98621063 && (k === 5 || k === 4)) ||
    (id === 363709873 && k === 3) ||
    (id === 218924968 && k === 3) ||
    (id === 1230645231 && k === 3) ||
    (id === 217630867 && k === 5)
  )
}
export function wineFront(b, k, f, w, h, grade, busy) {
  const id = b.id
  if (id === 218924968) {
    f.panel(0, -0.311, h, 0.048, w, 0xb13829, 21)
    row(5, w, (x, i) => {
      if (!busy(x, w * 0.095)) casement(f, x, grade(x) + 0.544, 1.979, 2.118, 0.107, i, 0xb2a387)
      casement(f, x, 4.294, 1.951, 1.866, 0.099, i + 4, 0xe7d9c9)
      if (i === 2 || i === 4) ac(f, x - 1.041, 3.938)
      // High enough to leave the name of the restaurant free.
      if (i !== 0) apron(f, x, 3.625, w / 5 - 0.174, 0x273737)
    })
    ledge(f, 0, h - 0.169, 0.286, w + 0.187, 0.197, 0.278, 0x61342c)
    return
  }
  if (id === 482805046 && k === 3) return paintedEnd(f, w, h)
  if (id === 82550768) return recessedSlab(f, w, h, grade, busy)
  if (id === 482805050) return stoneOffices(f, w, h, grade, busy, k === 3)
  if (id === 98621063) return oriel(f, w, h, grade, busy, k === 4)
  const q = id === 82550747 && k === 0 ? corner : homes.get(id)
  if (q) return tenement(q, id, f, w, h, b.profile.floors, grade, busy)
  house(f, id, w, h, grade, busy)
}
