// Paronyan from the yellow screen to the shops below Kond. Keep the
// strong silhouettes at driving distance. Window details live in the
// existing close-range masonry batch, including the curved glazing.
import { band, ledge, casement, opening, row, sides, iron, linen } from './amiryanStone.js'
import { wall, curtain, topRail, doors } from './assemblyFronts.js'
import { ac } from './amiryanWest.js'
import { vines } from './sarmenFronts.js'
import { elevation } from './elevation.js'
import { bank21Base, stoop } from './paronyanRowPlan.js'
const buff = 0xd5ae82,
  sand = 0xdebb91,
  ivory = 0xeae0cf,
  chalk = 0xeee9df,
  blue = 0x638398,
  slate = 0x4c5054,
  ink = 0x252329,
  dull = 0x908981,
  basalt = 0x756d67,
  brick = 0x985945
// The shallow street building crosses the front of the high rise. The
// narrow strip of transoms follows the underside of a single projecting slab.
function podium(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, sand)
  const front = k === 3
  const n = front ? 8 : 3,
    span = w / n
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.43, h - 1.5, 0.049, w, basalt, 22)
  row(n, w, (x, i) => {
    const lobby = front && i === 4,
      low = g(x)
    if (!busy(x, span * 0.35)) {
      if (lobby) doors(f, x, low, h - 1.4, span - 0.46, iron, 10)
      else {
        curtain(f, x, low + 0.09, span - 0.22, 2.5, 0.178, 4, 0x789194, slate)
        ledge(f, x, low + 2.74, 0.46, span, 0.31, 0.42, basalt)
        curtain(f, x, low + 2.91, span - 0.18, h - low - 4.34, 0.17, 4, 0x495566, ink)
      }
    }
    row(4, span, (u) => band(f, u, h - 0.991, 0.088, span / 4 - 0.097, 0.51, ink), x)
    ledge(f, x - span * 0.5 + 0.18, (low + h - 0.52) * 0.5, 0.472, 0.37, h - low - 0.38, 0.46, buff, 1)
  })
  ledge(f, 0, h - 0.21, 0.912, w + 0.095, 0.387, 0.898, ivory, 1)
  ledge(f, 0, h - 1.47, 0.561, w, 0.163, 0.545, buff)
  if (front) {
    for (let j = 0; j < 23; j++) band(f, w * 0.21 + (j - 11) * 0.94, h + 0.23, 0.138, 0.04, 0.65, slate)
    band(f, w * 0.21, h + 0.545, 0.161, 20.94, 0.047, slate)
  }
}
// Vertical strips of blue glass on a segmental bay. One strip per
// pane. Horizontal slabs share the same curve and have an underside.
function roundBay(f, x, width, base, h, count, bulge, tint) {
  const n = 10,
    r = width * 0.5,
    step = (h - base) / count
  const edge = (i, y, d) => {
    const a = (i / n - 0.5) * 2.45
    return [x + (r * Math.sin(a)) / Math.sin(1.225), y, d + 0.14 + bulge * (Math.cos(a) - Math.cos(1.225))]
  }
  for (let i = 0; i < n; i++) {
    const strip = (lo, hi, d, kind, color) =>
      f.quad(
        [edge(i, lo, d), edge(i + 1, lo, d), edge(i + 1, hi, d), edge(i, hi, d)],
        kind,
        color,
        null,
        0.77 + 0.17 * Math.sin(i * 0.35),
      )
    for (let j = 0; j < count; j++) {
      const lo = base + j * step,
        hi = lo + step
      strip(lo, lo + step * 0.66, 0.022, 21, 0x435978)
      strip(lo, lo + step * 0.31, 0.043, 21, 0x354863)
      const join = (u, v) => edge(u, v, 0.069)
      f.quad(
        [join(i, lo), join(i + 0.047, lo), join(i + 0.047, lo + step * 0.66), join(i, lo + step * 0.66)],
        21,
        0x202839,
      )
      strip(lo + step * 0.66, hi, 0.136, 1, tint)
      strip(lo, lo + 0.073, 0.066, 21, ink)
      f.quad(
        [
          edge(i, lo + step * 0.66, 0.136),
          edge(i + 1, lo + step * 0.66, 0.136),
          edge(i + 1, lo + step * 0.66, 0),
          edge(i, lo + step * 0.66, 0),
        ],
        21,
        iron,
      )
    }
    f.quad([edge(i, base, 0.12), edge(i + 1, base, 0.12), [x, base, 0.03], [x, base, 0.03]], 21, slate)
  }
}
function towers(b, k, f, w, h, g, busy) {
  const north = b.id === 1133992197,
    high = b.id === 1344566110,
    pier = b.id === 796484668 && k === 13,
    bay = (north && k === 23) || pier || (high && k === 29),
    stone = high ? 0xc3ab9d : north ? 0xc49972 : 0xd1ad83
  wall(f, w, h, g, stone)
  const floor = pier ? 5.486 : high ? 2.65 : 4.93,
    levels = high ? 18 : 12,
    dy = (h - floor - 0.365) / levels,
    cols = Math.max(2, Math.round(w / 3.25))
  if (pier) {
    curtain(f, 0, -1.96, w - 0.35, 7.5, 0.185, 13, 0x414451, iron)
    ledge(f, 0, 1.44, 0.41, w, 0.56, 0.36, stone, 1)
    row(5, w - 0.93, (x) => ledge(f, x, 1.576, 0.942, 0.91, 8.191, 0.93, stone, 1))
    ledge(f, 0, 5.662, 1.02, w, 0.51, 1.01, stone, 1)
  } else {
    row(cols, w, (x, i) => {
      if (!busy(x, (w / cols) * 0.38)) {
        const lo = g(x)
        if (lo < floor - 1.3) doors(f, x, lo, floor - 0.22, w / cols - 0.41, slate, 8 + (i % 3))
      }
    })
    ledge(f, 0, floor - 0.23, 0.359, w, 0.392, 0.341, stone)
  }
  const radius = north ? w * 0.286 : high ? w * 0.424 : w * 0.219,
    center = pier ? w * 0.235 : 0
  row(cols, w - 0.355, (x, i) => {
    if (bay && Math.abs(x - center) < radius + 0.278) return
    const width = (w / cols) * 0.684,
      balcony = high || (!pier && (i === 0 || i === cols - 1))
    for (let j = 0; j < levels; j++) {
      const y = floor + j * dy
      f.panel(x, y + 0.31, y + dy - 0.32, 0.084, width + 0.14, iron, 21)
      f.panel(x, y + 0.376, y + dy - 0.402, 0.105, width, 0x878082, 6 + ((j + i * 2) % 6), 0.8)
      band(f, x, y + dy * 0.5, 0.123, 0.065, dy - 0.657, slate)
      if (balcony) {
        ledge(f, x, y + 0.141, 0.77, width + 0.42, 0.214, 0.75, stone, 1)
        band(f, x, y + 0.654, 0.764, width + 0.34, 0.792, high ? 0x5e5650 : 0x665448)
        band(f, x, y + 1.064, 0.79, width + 0.41, 0.06, iron)
      } else {
        band(f, x, y + 0.987, 0.38, width + 0.124, 0.059, iron)
        for (let m = -3; m <= 3; m++) band(f, x + (m * width) / 7, y + 0.664, 0.365, 0.034, 0.645, iron)
      }
      if (j % 6 === i && i % 2 === 1) ac(f, x, y - 0.104, 0.436)
    }
  })
  if (bay) roundBay(f, center, radius * 2, floor + 0.235, h, levels, high ? 2.3 : 3.3, stone)
}

// Across the road. One ochre building with a very small central stack,
// then an ivory building with giant paired entrance piers.
function ochre(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, 0xdeba83)
  const main = k === 5
  const lower = main ? w * 0.224 : 0
  const x0 = lower / 2,
    span = w - lower
  if (main) {
    const x = -w / 2 + lower / 2
    // The glass of the two-storey link stops below the tower.
    curtain(f, x, g(x), 2.13, 6.5, 0.185, 2, 0x747372, iron)
    ledge(f, x, 6.68, 0.423, lower, 0.24, 0.41, buff, 1)
  }
  row(
    main ? 3 : 4,
    span - 0.7,
    (x, i) => {
      if (!busy(x, 1.2)) doors(f, x, g(x), 3.34, 3.02, ink, 9 + (i % 3))
      const has = main || i === 2
      if (!has) return
      for (let j = 0; j < 2; j++) {
        let y = 3.59 + j * 3.4
        curtain(f, x, y, 4.953, 3.17, 0.161, 4, 0x6e6461, ink)
        ledge(f, x, y, 0.96, 5.26, 0.3, 0.933, sand, 1)
        row(10, 4.87, (u) => band(f, u, y + 0.54, 0.924, 0.123, 1.01, buff), x)
        band(f, x, y + 1.02, 0.948, 4.998, 0.11, stoneGold)
      }
    },
    x0,
  )
  for (let i = 0; i < 5; i++) {
    const y = 10.47 + i * 3.092
    if (main) {
      curtain(f, x0, y, 3.699, 2.93, 0.164, 3, 0x6a6457, slate)
      ledge(f, x0, y, 0.661, 4.086, 0.24, 0.641, buff)
      topRail(f, x0, y, 0.61, 3.62, 0x856244)
      for (const s of sides) {
        const x = x0 + s * 4.563
        band(f, x, y + 1.46, 0.096, 4.975, 2.951, 0x9f8664)
        if (s === 1 || i === 2) curtain(f, x, y + 0.18, 4.67, 2.649, 0.193, 4, 0x888580, basalt)
        else {
          f.panel(x, y + 0.11, y + 2.827, 0.121, 4.64, 0xd6b78e, 1)
          casement(f, x + 0.667, y + 0.452, 0.594, 1.781, 0.153, i, basalt)
        }
      }
    } else row(5, w, (x, j) => casement(f, x, y + 0.5, j === 3 ? 2.397 : 1.369, 1.899, 0.132, i + j, slate))
  }
  if (!main)
    for (let j = 0; j < 2; j++)
      for (const x of [-8.02, -4.826, 7.218]) casement(f, x, 4.03 + 3.4 * j, 1.4, 2.01, 0.1, j, slate)
  ledge(f, x0, 10.334, 0.991, span, 0.37, 0.95, buff, 1)
  ledge(f, x0, h - 0.252, 0.596, span, 0.431, 0.561, stoneGold)
}
const stoneGold = 0xbe9664
function colonnade(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, ivory)
  const street = k === 1,
    n = street ? 13 : 4,
    dx = (w - 0.45) / n
  row(n, w - 0.45, (x, i) => {
    const col = street && i >= 4 && i <= 8,
      high = col || (!street && i === 3)
    if (!busy(x, dx * 0.32))
      curtain(f, x, g(x) + 0.034, dx * 0.77, 3.773 - g(x), 0.167, 3, i < 3 ? 0x81abac : 0x72909d, 0x414343)
    if (col) {
      curtain(f, x, 4.852, dx * 0.854, 10.691, 0.184, 3, 0x73919f, basalt)
      for (let j = 0; j < 3; j++) ledge(f, x, 5.03 + j * 3.501, 0.421, dx, 0.468, 0.376, 0xc4b39a)
      const post = (u) => {
        ledge(f, u, 10.399, 1.133, 0.746, 11.85, 1.108, ivory, 1)
        for (const y of [4.75, 15.933]) ledge(f, u, y, 1.216, 0.997, 0.373, 1.21, ivory)
        for (const s of sides) band(f, u + s * 0.25, 10.384, 1.152, 0.048, 10.482, 0xbab1a5)
      }
      post(x - dx * 0.5)
      if (i === 8) post(x + dx * 0.5)
      curtain(f, x, 16.623, dx - 0.16, 2.789, 0.151, 3, 0x656565, iron)
      topRail(f, x, 16.634, 0.632, dx - 0.23)
      curtain(f, x, 20.244, dx - 0.31, 1.547, 0.145, 2, 0x625d52, slate)
    } else
      for (let j = 0; j < 6; j++) {
        const y = 4.87 + j * 3.043
        casement(f, x, y, high ? 2.1 : 1.427, 2.059, 0.139, i + j, 0xb2aea6, blue)
        if (high && j !== 0) {
          ledge(f, x, y - 0.181, 1.202, 2.872, 0.22, 1.19, ivory)
          topRail(f, x, y - 0.1, 1.11, 2.707, slate)
        }
      }
  })
  for (let j = 0; j < 7; j++) band(f, 0, 0.294 + j * 0.597, 0.076, w, 0.043, 0xb7aba1)
  for (const y of [4.129, h - 0.398]) ledge(f, 0, y, 0.613, w + 0.079, 0.35, 0.589, ivory)
  if (street) {
    for (const y of [4.51, 16.341, 19.867, 22.451])
      ledge(f, 0, y, 1.215, dx * 5 + 0.986, 0.426, 1.192, ivory, 1)
    for (const s of sides) ledge(f, s * w * 0.394, 13.94, 0.483, 0.368, 18.724, 0.439, ivory)
  }
}
// Twelve-storey structural grid, July 2024. Use continuous piers and
// shadowed openings instead of drawing hundreds of fully glazed flats.
function works(b, k, f, w, h, g) {
  wall(f, w, h, g, 0x6b625a, 22)
  const long = k === 0,
    n = long ? 38 : 6,
    dx = w / n,
    tier = h / 12
  const concrete = 0xd6cabc
  row(n, w, (x, i) => {
    // One looks into raw rooms: grey blocks at the back, the pale underside of the slab
    // above, here and there a column. One dark sheet from top to bottom read as black holes.
    for (let j = 0; j < 12; j++) {
      const lo = j * tier,
        deep = (i * 7 + j * 5) % 11
      f.panel(x, lo, lo + tier - 0.62, 0.064, dx - 0.186, deep < 4 ? 0x7c746a : deep < 8 ? 0x6a635b : 0x5b554f, 21, 0.72)
      f.panel(x, lo + tier - 0.62, lo + tier - 0.1, 0.07, dx - 0.186, 0xa39a8e, 21, 0.8)
      if (deep % 3 === 1) band(f, x + dx * (0.24 - deep * 0.045), lo + tier * 0.4, 0.09, 0.34, tier * 0.8, 0x968d82)
    }
    const pier = i % 7 === 0 || i % 7 === 3
    // The piers stand behind the boards along the pavement.
    const px = x - dx * 0.5 + 0.16,
      foot = g(px) + 2.3
    ledge(f, px, (h + foot) * 0.5, pier ? 0.823 : 0.413, pier ? 0.762 : 0.338, h - foot, pier ? 0.795 : 0.395, concrete, 27.2)
    if (pier || i % 8 === 4) f.panel(x, 3.123, h, 0.116, dx * 0.82, 0x9c9488, 1)
    if ((i * 5 + 3) % 13 < 5) {
      const lo = tier * ((i % 4) + 1.24)
      // Patchy, torn safety mesh, with a pale fold down the leading edge.
      const p = (u, v, d) => [x + u * dx, v, d]
      const color = i % 3 ? 0x548478 : 0x648c85
      f.quad(
        [
          p(-0.485, lo, 0.91),
          p(0.401, lo + tier * (0.26 + (i % 3)), 0.888),
          p(0.446, h, 0.861),
          p(-0.475, h, 0.86),
        ],
        21,
        color,
        null,
        0.81,
      )
      for (let j = 0; j < 6; j++)
        band(f, x + dx * (j * 0.118 - 0.415), (lo + 4 + h) / 2, 0.936, 0.031, h - lo - 4, 0x66998c)
      band(f, x - dx * 0.431, (lo + h) / 2, 0.942, 0.088, h - lo, 0x87ab9c)
    }
  })
  for (let i = 1; i <= 12; i++) {
    ledge(f, 0, i * tier - 0.163, 0.583, w, i < 4 ? 0.65 : 0.241, 0.526, concrete, 27.2)
    if (i < 4) band(f, 0, i * tier - 0.559, 0.547, w, 0.091, basalt)
  }
  const nBoards = long ? 19 : 3
  row(
    nBoards,
    w,
    (x, i) => {
      const y = g(x),
        l = w / nBoards
      f.panel(x, y - 0.65, y + 2.36, 0.515, l, i % 5 === 1 ? 0x234575 : i % 2 ? 0x798f95 : 0x677579, 21)
      if (i % 5 !== 1) {
        // Printed city silhouettes on the hoarding.
        row(
          10,
          l,
          (q, j) => {
            const top = y + 0.317 + ((j * 13 + i * 7) % 9) * 0.166
            f.panel(q, y - 0.23, top, 0.546, l * 0.096, j % 2 ? 0x596875 : 0x4e525b, 21)
            band(f, q, top - 0.264, 0.556, l * 0.055, 0.047, sand)
          },
          x,
        )
      }
      ledge(f, x - l * 0.5 + 0.07, y + 1.012, 0.609, 0.095, 2.851, 0.581, slate)
      ledge(f, x, y + 2.474, 0.843, l, 0.316, 0.837, 0x216962)
    },
    0,
  )
}

function market(b, k, f, w, h, g, busy) {
  const corner = k === 0
  wall(f, w, h, g, 0xe5c893)
  const n = corner ? 5 : 10
  row(n, w, (x, i) => {
    const shop = i === 0 && corner
    if (!busy(x, 1.3)) {
      if (shop) {
        doors(f, x, g(x), 2.7, 3.34, ink, 14)
        ledge(f, x, 3.463, 1.323, 5.603, 0.23, 1.281, slate)
        ledge(f, x, 2.967, 0.6, 5.651, 0.774, 0.568, 0x775442)
        for (const s of sides) ledge(f, x + s * 1.473, 1.09, 0.653, 0.455, 2.211, 0.57, 0xa72623)
      } else curtain(f, x, g(x) + 0.766, w / n - 0.23, 1.84, 0.164, 4, 0x5f554a, 0x493637)
    }
    if (!corner) {
      for (const y of [3.572, 6.405]) curtain(f, x, y, w / n - 0.132, 1.994, 0.156, 4, 0x847f74, basalt)
    }
  })
  for (const y of [2.874, 5.895, h - 0.341]) ledge(f, 0, y, 0.287, w, 0.141, 0.256, 0xb99971)
  if (corner) {
    // Blind end of the block. A narrow band of windows sits below it.
    f.panel(0.956, 3.178, h - 0.24, 0.09, w - 2.02, 0xe0bf89, 1)
    band(f, 0, h - 0.812, 0.137, w, 0.256, brick)
  }
}
function forum(b, k, f, w, h, g) {
  wall(f, w, h, g, brick)
  if (k === 7 || k === 9) {
    curtain(f, 0, g(0), w - 0.067, 6.412, 0.222, 3, 0x7f7484, 0x442d29)
    ledge(f, 0, 3.701, 0.382, w, 0.792, 0.354, 0x422625)
    ledge(f, 0, 3.168, 0.443, w, 0.149, 0.426, 0xb45829)
  } else if (k === 8) {
    curtain(f, 0, g(0), w - 0.15, 6.145, 0.182, 5, 0x70636a, ink)
    ledge(f, 0, 3.723, 0.612, w, 0.785, 0.565, 0x422625)
    ledge(f, 0, 3.165, 1.038, w + 0.206, 0.168, 0.989, 0xb45829)
    for (const s of sides) {
      const x = w * 0.5 * s
      f.quad(
        [
          [0, h, 0.562],
          [x, h - 0.604, 0.562],
          [x, h - 0.752, 0.562],
          [0, h - 0.148, 0.562],
        ],
        21,
        iron,
      )
    }
  } else row(3, w, (x, i) => casement(f, x, h - 2.569, 1.581, 1.766, 0.095, i, linen, blue))
}
function bank(b, k, f, w, h, g) {
  const apricot = 0xd28c70
  wall(f, w, h, g, apricot)
  const y = bank21Base() - Math.max(...b.pts.map((p) => elevation(p.x, p.z))),
    s = stoop,
    deck = y + s.rise * s.n
  f.panel(0, Math.min(-0.5, g(0) - 0.73), deck, 0.072, w, 0x8e8680, 22)
  if (k !== 5) {
    if (w > 8)
      for (let j = 0; j < 2; j++) {
        let x = -0.12 * w,
          lo = deck - 0.377 + j * 2.835
        opening(f, x, lo, lo + 0.233, w * 0.316, 1.481, 0.258, 0.101, apricot, 0.137, 0x433d41)
        for (let i = -4; i <= 4; i++) band(f, x + i * w * 0.057, lo + 0.544, 0.26, 0.04, 1.054, iron)
      }
    return
  }
  curtain(f, -1.846, deck, 10.86, 2.886, 0.204, 10, 0x4c4953, slate)
  doors(f, s.center, deck, deck + 2.872, 2.304, ink, 8)
  for (let i = 0; i < s.n; i++) {
    const d = s.foot - i * s.run,
      hi = y + s.rise * (i + 1)
    ledge(f, s.center, hi - 0.255, d, s.half * 2, 0.51, d - 0.047, 0xb2a8a0, 27)
    band(f, s.center, hi - 0.067, d + 0.009, s.half * 2, 0.055, ivory)
  }
  // Broad plinth, low lintel and carved discs over the middle of the glass.
  ledge(f, 0, h - 1.483, 0.373, 17.412, 0.193, 0.336, apricot)
  for (let j = -1; j <= 1; j++) {
    const center = 2.89 + j * 2.94
    for (let ring = 1; ring <= 3; ring++) {
      const point = (i, r) => [
        center + r * Math.cos(i * 0.392699),
        h - 0.764 + r * Math.sin(i * 0.392699),
        0.428,
      ]
      for (let i = 0; i < 16; i++) {
        const r = ring * 0.223
        f.quad(
          [point(i, r), point(i + 1, r), point(i + 1, r + 0.088), point(i, r + 0.088)],
          21,
          i < 8 ? 0xe3ab90 : 0x9f624c,
        )
      }
    }
  }
  for (const a of sides) ledge(f, 8.517 * a, 3.469, 0.319, 0.264, 4.653, 0.296, apricot)
  for (let j = 0; j < 2; j++) band(f, 0, h - 0.378 - j * 0.204, 0.134, w, 0.055, 0xb4745b)
}
function hillOffice(b, k, f, w, h, g) {
  const end = k === 5 || k === 2
  wall(f, w, h, g, end ? 0xd7bc8c : 0xd7b78a)
  const n = Math.round(w / 3.194)
  row(n, w, (x, i) => {
    const lobby = end && i === Math.floor(n / 2)
    for (let j = 0; j < 4; j++) {
      const y = h - 3.392 * (j + 1)
      if (lobby && j === 3) doors(f, x, g(x), 3.084, 2.728, iron, 8)
      else casement(f, x, y + 0.682, 1.789, 1.951, 0.114, i + j, linen, 0x989fa3)
      if ((i + j * 3) % 8 === 2) ac(f, x, y + 0.14)
    }
  })
  for (const y of [3.606, h - 1.028]) ledge(f, 0, y, 0.325, w, 0.193, 0.318, 0xb6a482)
  if (k === 5 || k === 4) {
    const y = Math.min(g(-w / 2), g(w / 2)) - 0.26
    f.panel(0, y, 1.32, 0.383, w, 0x646160, 22)
    ledge(f, 0, 1.32, 0.547, w, 0.144, 0.537, basalt)
    vines(f, -w * 0.241, 1.68, w * 0.36, 0.643, 6)
    vines(f, w * 0.319, 1.86, w * 0.215, 0.643, 1)
  }
  if (end) {
    ledge(f, 0, 3.386, 1.429, 8.113, 0.239, 1.391, slate)
    for (const s of sides) ledge(f, s * 3.971, 7.968, 0.359, 0.508, 9.49, 0.337, buff)
  }
}

// The alley above the retaining wall: sheet roofs, trellises and patched
// stone. Local bay coordinates run left to right from the pavement.
function canopy(f, x, y, width, d, col) {
  const edge = (s, z) => [x + s * width * 0.5, y - z * 0.12, z]
  f.quad([edge(-1, 0.04), edge(1, 0.04), edge(1, d), edge(-1, d)], 21, col)
  band(f, x, y - d * 0.12, d, width, 0.16, col)
  row(Math.ceil(width / 0.7), width, (u) => band(f, u, y - d * 0.12, d + 0.026, 0.038, 0.157, iron), x)
}
function hillside(b, k, f, w, h, g) {
  const shelter = b.id === 1193351371,
    long = b.id === 991108743,
    lower = b.id === 991108745
  wall(f, w, h, g, shelter ? 0x9c9789 : lower ? 0xb5a69b : 0x956e52, lower ? 24 : 22)
  const deck = h - 3.044
  f.panel(0, Math.min(g(w / 2), g(-w / 2)) - 0.475, deck, 0.081, w, lower ? 0x958476 : 0x8a7e71, 22)
  const n = shelter ? 4 : long ? 8 : 3
  row(n, w, (x, i) => {
    if (long && [2, 4, 5, 7].includes(i)) {
      curtain(f, x, deck + 0.167, w / n - 0.219, 2.56, 0.198, 4, 0x534641, 0x653a27)
      topRail(f, x, deck + 0.05, 0.858, w / n - 0.06, 0x674935)
      ledge(f, x, deck, 0.95, w / n, 0.22, 0.9, 0x66544a)
    } else if (!lower || i === 1) {
      casement(
        f,
        x,
        deck + 0.627,
        lower ? 1.25 : 1.787,
        1.65,
        0.132,
        i,
        i % 3 === 0 ? 0xa38967 : linen,
        0x879694,
      )
    }
    if ((i === 1 && !long) || i === 5) doors(f, x, g(x), g(x) + 2.391, 1.287, iron, 9)
    else if (!lower) casement(f, x, deck - 2.525, 1.344, 1.39, 0.111, i, 0x8a7a6d, 0x63717b)
  })
  if (shelter) {
    curtain(f, -w * 0.261, deck + 0.255, 5.074, 2.056, 0.363, 6, 0x918e8a, 0xc2b49e)
    const x = w * 0.169
    ledge(f, x, h - 1.59, 0.626, 6.392, 2.632, 0.588, 0x574131, 22)
    curtain(f, x, h - 2.721, 5.733, 2.202, 0.731, 7, 0x676161, 0x69472e)
  } else if (lower) {
    ledge(f, 0, deck, 0.637, w + 0.14, 0.291, 0.591, 0x67564e)
    vines(f, w * 0.376, deck + 1.014, 2.306, 0.761, 3)
  } else {
    vines(f, -w * 0.265, deck + 1.51, w * 0.388, 1.174, 3)
    vines(f, w * 0.187, deck + 0.078, 5.446, 1.089, 2)
    band(f, 0, deck - 0.698, 0.94, w, 0.078, 0xcea658)
  }
  canopy(f, 0, h + 0.003, w + 0.307, 1.131, shelter ? 0x61524a : 0x553b31)
}
function workshop(b, k, f, w, h, g) {
  wall(f, w, h, g, 0x958e87, 24)
  const base = g(0)
  ledge(f, 0, base + 1.194, 0.159, 3.471, 2.647, 0.134, 0x525355)
  row(8, 3.307, (x, i) => {
    for (let j = 0; j < 3; j++)
      band(
        f,
        x,
        base + 0.431 + 0.714 * j,
        0.184,
        0.377,
        0.672,
        [0x858a7a, 0x975f4e, 0x636d69, 0x56616a, 0x80675a][(i + j * 2) % 5],
      )
  })
  for (const s of sides) band(f, s * 0.665, base + 1.341, 0.199, 0.081, 2.302, iron)
  canopy(f, 0, h, w + 0.125, 0.626, 0x5e5751)
  vines(f, w * 0.351, h - 0.255, 1.485, 0.611, 2)
}
function sunburst(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xbc8e61, 1)
  const base = g(0),
    r = 1.356,
    x = w * 0.106,
    cy = base + 2.02
  f.panel(0, base - 0.33, cy + 0.195, 0.086, w, 0x9c9488, 24)
  if (k === 4) {
    const gold = 0xe6bc48
    opening(f, x, base, cy, r, r, 0.235, 0.132, ivory, 0.123, 0x302928)
    // The rays twist as they travel from the centre to the iron ring.
    const pt = (a, d) => [x + d * Math.cos(a), cy + d * Math.sin(a), 0.276]
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * i) / 6
      for (let j = 0; j < 5; j++) {
        const s = (r * j) / 5,
          t = (r * (j + 1)) / 5,
          u = a + j * 0.126
        f.quad([pt(u, s), pt(u + 0.2, s), pt(u + 0.344, t), pt(u + 0.133, t)], 21, gold)
      }
    }
    for (let i = 0; i < 5; i++) band(f, x + (i - 2) * 0.46, base + 0.685, 0.278, 0.093, 1.335, ivory)
    band(f, x, cy, 0.301, 2 * r, 0.106, ivory)
    band(f, x, base + 1.144, 0.293, 2 * r, 0.098, ivory)
    casement(f, -2.13, base + 0.624, 0.912, 1.115, 0.125, 2, slate)
  }
  row(k === 4 ? 3 : 4, w, (u, i) => casement(f, u, h - 2.239, 1.186, 1.612, 0.142, i, 0xb4b1a4, 0x8b8e8c))
  if (k === 4) ac(f, -1.085, h - 0.746)
  canopy(f, 0, h + 0.052, w + 0.167, 0.604, 0x584939)
}
function mirror(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xc6a454)
  if (k === 7) {
    for (let j = 0; j < 3; j++) ac(f, w * 0.135, h - 3.612 - j * 3.045)
    band(f, 0, h - 1.392, 0.102, w * 0.96, 1.337, iron)
    row(7, w - 0.45, (u) => band(f, u, h - 1.42, 0.146, 0.176, 1.569, buff))
    return
  }
  const base = g(0),
    dy = (h - 1.75 - base) / 6
  curtain(f, 0, base, w - 0.778, 3.442, 0.198, 9, 0x443c44, slate)
  row(7, w - 0.6, (u, i) => {
    for (let j = 1; j < 6; j++) {
      const y = base + 0.398 + dy * j
      const c = [0x665868, 0x554b60, 0x735e6a, 0x494558, 0x4f414a][(i + 3 * j) % 5]
      f.panel(u, y, y + dy - 0.059, 0.299, w / 7 - 0.129, c, j === 1 ? 8 : 21, 0.836)
      if (j === 4 && i % 2 === 1) {
        const r = w / 14 - 0.131
        f.quad(
          [
            [u - r, y + 0.097, 0.768],
            [u + r, y + 0.097, 0.768],
            [u + r, y + dy * 0.52, 0.319],
            [u - r, y + dy * 0.52, 0.319],
          ],
          21,
          0x897686,
        )
        for (const s of sides)
          f.quad(
            [
              [u + s * r, y + 0.097, 0.32],
              [u + s * r, y + 0.097, 0.768],
              [u + s * r, y + dy * 0.52, 0.319],
              [u + s * r, y + dy * 0.52, 0.319],
            ],
            21,
            ink,
          )
      }
    }
    band(f, u, h - 1.103, 0.189, w / 7 - 0.189, 1.354, ink)
  })
  ledge(f, 0, h - 0.225, 0.858, w + 0.214, 0.392, 0.833, 0xc39f56)
  for (const s of sides) ledge(f, (s * (w - 0.322)) / 2, h / 2, 0.451, 0.356, h, 0.427, stoneGold)
}
function vineyard(b, k, f, w, h, g) {
  const stone = b.id === 381381336,
    white = b.id === 991108730,
    lo = g(0)
  wall(f, w, h, g, stone ? 0xb6885e : white ? 0xc7beb0 : 0x86746a, stone ? 22 : 24)
  if (stone) {
    const floor = h - 6.014
    f.panel(0, lo - 0.522, floor, 0.077, w, 0x756d6a, 22)
    for (let i = 0; i < 3; i++) {
      const y = i ? floor + 0.733 + (i - 1) * 2.954 : lo + 0.557
      casement(f, -w * 0.043, y, i ? 1.136 : 1.563, i ? 1.639 : 1.231, 0.148, i, 0x6c4d43)
      row(
        7,
        i ? 1.234 : 1.611,
        (x) => band(f, x, y + (i ? 0.769 : 0.585), 0.264, 0.044, i ? 1.681 : 1.226, iron),
        -w * 0.043,
      )
    }
    band(f, 0, h - 3.121, 0.093, w, 0.101, 0xc7a486)
    return
  }
  const deck = h - 3.3
  f.panel(0, lo - 0.282, deck, 0.11, w, white ? 0xd2cdc4 : 0x806e60, white ? 24 : 22)
  const n = white ? 2 : 5,
    dx = w / n
  row(n, w, (x, i) => {
    const col = white ? 0x697577 : 0x604a3c
    curtain(f, x, deck + 0.129, dx - 0.13, 2.837, 0.235, 3, 0x696968, col)
    ledge(f, x - dx * 0.5 + 0.054, deck + 1.45, 1.032, 0.14, 2.912, 0.981, col)
    f.panel(x, deck + 0.03, deck + 1.021, 0.956, dx - 0.036, white ? 0xb4b3af : 0x888173, 24)
    if (i === n - 1) doors(f, x, lo + 0.02, deck - 0.076, 1.361, slate, 9)
    else if (white || i === 2) casement(f, x, lo + 1.164, 1.317, 1.199, 0.146, i, slate, 0x9e865f)
  })
  ledge(f, 0, deck, 1.152, w, 0.248, 1.118, white ? 0xb0aca4 : 0x726054)
  canopy(f, 0, h - 0.248, w + 0.2, 1.51, 0x55423c)
  vines(f, -w * 0.286, deck + 1.918, w * 0.289, 1.354, 5)
  if (!white) {
    vines(f, 1.028, deck + 0.861, 4.656, 1.348, 4)
    vines(f, w * 0.269, deck + 2.427, 4.179, 1.344, 0)
  }
}

function stores(b, k, f, w, h, g) {
  const base = g(0),
    shop = b.id === 1193176059,
    gap = b.id === 1193176058
  if (shop || gap) {
    wall(f, w, h, g, gap ? 0x938580 : 0xb58670, gap ? 24 : 22)
    if (shop) {
      curtain(f, 0, base + 0.611, w - 1.465, h - base - 1.308, 0.196, 12, 0x64827d, 0x6f2922)
      doors(f, 1.604, base, h - 0.644, 1.641, 0x562026, 9)
      ledge(f, 0, h - 0.47, 0.91, w, 0.391, 0.866, 0x793931)
      canopy(f, 0, h, w + 0.166, 1.201, 0x944738)
    } else {
      curtain(f, 0, base, w - 0.663, 3.107, 0.206, 4, 0x777474, ivory)
      curtain(f, -0.315, h - 3.295, w - 0.965, 2.058, 0.174, 3, 0x887670, ivory)
      ledge(f, 0, h - 3.544, 0.528, w, 0.243, 0.457, slate)
    }
    for (let i = 0; i < 2; i++) ac(f, w * 0.5 - 0.561, h - 1.016 - i * 0.953, 0.653)
  } else if (b.id === 1193176060) {
    const cobalt = 0x1e6793
    wall(f, w, h, g, 0x3b7090)
    row(3, w, (x, i) => {
      const y = g(x)
      f.panel(x, y - 0.188, h - 0.954, 0.122, w / 3 - 0.134, ink, 21)
      // Shelves of oil cans behind the blue pillars.
      for (let j = 0; j < 3; j++) {
        for (let m = -3; m < 4; m++)
          band(
            f,
            x + m * 0.421,
            y + 0.445 + j * 0.525,
            0.189,
            0.292,
            0.387,
            [0x4a5562, 0x6e493a, 0x615e42][(m + 3 + j) % 3],
          )
        band(f, x, y + 0.214 + j * 0.525, 0.196, 3.346, 0.069, 0x6e7474)
      }
      ledge(f, x - w / 6 + 0.139, (h + y - 0.93) / 2, 0.606, 0.363, h - y - 0.8, 0.574, cobalt)
    })
    ledge(f, 0, h - 0.936, 0.914, w, 0.192, 0.897, slate)
    ledge(f, -w * 0.091, h - 0.247, 0.732, w * 0.744, 1.17, 0.721, cobalt)
  } else {
    const pink = 0xa63359
    wall(f, w, h, g, 0x609178, 24)
    doors(f, 0, base, h - 1.196, 1.167, pink, 13)
    for (const s of sides) {
      const x = s * w * 0.317
      casement(f, x, base + 1, 0.988, 1.637, 0.126, 3, pink)
      canopy(f, x, base + 2.869, 1.451, 0.823, pink)
    }
    const eave = (u, y, d) => [u * w, y, d]
    f.quad(
      [
        eave(-0.51, h - 1.344, 0.734),
        eave(0.51, h - 1.344, 0.734),
        eave(0.51, h + 0.32, 0.058),
        eave(-0.51, h + 0.32, 0.058),
      ],
      21,
      0x852944,
    )
    for (const s of sides) {
      ledge(f, s * w * 0.247, h - 0.423, 0.751, 0.818, 0.837, 0.685, 0x744336)
      band(f, s * w * 0.247, h - 0.403, 0.774, 0.613, 0.606, 0xa38152)
    }
    ledge(f, 0, h - 1.34, 0.803, w + 0.181, 0.177, 0.772, pink)
  }
}
// Neighbours either side of the stone house. The covered porch sits
// at the top of the retaining wall, beside a climbing vine.
function porch(b, k, f, w, h, g) {
  const right = b.id === 1193176008
  wall(f, w, h, g, right ? 0xb19d88 : 0x9a8668, 24)
  f.panel(0, g(0) - 0.495, h - 2.695, 0.086, w, 0x82746a, 22)
  if (right) {
    curtain(f, -0.42, h - 2.514, w * 0.66, 1.969, 0.156, 4, 0x6b5e51, 0x8a5a38)
    canopy(f, 0, h + 0.319, w + 0.063, 1.238, 0x544136)
    for (const s of sides) ledge(f, (s * (w - 0.27)) / 2, h - 1.196, 1.153, 0.103, 2.559, 0.114, 0x4e4a42)
    vines(f, w * 0.349, h - 0.412, w * 0.43, 1.179, 5)
  } else {
    doors(f, w * 0.322, g(w * 0.322), g(w * 0.322) + 2.13, 1.168, 0x9c9d9a, 9)
    casement(f, -0.646, h - 2.08, 1.467, 1.533, 0.147, 2, 0x8b6555)
    vines(f, -w * 0.22, h - 0.89, w * 0.592, 0.45, 3)
  }
}
const studies = new Map([
  [1193176007, [porch, 5]],
  [1193176008, [porch, 10]],
  [1303482091, [podium, 0, 2, 3]],
  [1133992197, [towers, 21, 23, 24]],
  [796484668, [towers, 6, 9, 11, 13]],
  [1344566110, [towers, 1, 27, 29, 31]],
  [371641772, [ochre, 5, 6]],
  [537464079, [colonnade, 0, 1]],
  [1565822543, [works, 0, 1, 4]],
  [119497695, [market, 0, 4]],
  [424283227, [forum, 4, 7, 8, 9]],
  [119497691, [bank, 2, 5, 8]],
  [119497696, [hillOffice, 2, 4, 5, 13]],
  [1193351371, [hillside, 3]],
  [991108745, [hillside, 6]],
  [991108743, [hillside, 10]],
  [991108741, [workshop, 3]],
  [991108733, [sunburst, 3, 4]],
  [563581283, [mirror, 6, 7]],
  [381381336, [vineyard, 7]],
  [991108729, [vineyard, 3]],
  [991108730, [vineyard, 0, 8]],
  [1193176059, [stores, 4]],
  [1193176058, [stores, 5]],
  [1193176060, [stores, 6]],
  [1193176061, [stores, 0]],
])
export function paronyanRow(b, k) {
  const s = studies.get(b.id)
  if (s?.includes(k, 1)) return s[0]
}
