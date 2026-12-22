// The deep exedra over the corner on Charents 1 sits inside the two
// wings. It has its own return walls, soffit and back instead of a decal.
import { sides, row, band, ledge, casement, opening, iron, linen, column } from './amiryanStone.js'
import { ac, dish } from './amiryanWest.js'
const pink = 0x926c69,
  rust = 0x814c41,
  edge = 0xac7364
// Roof decks follow the high rear corner. Stretch the street elevation down to
// its own pavement, keeping its cornice tied to the existing roof.
function onSlope(draw) {
  return (b, k, f, w, h, grade, busy) => {
    const bottom = grade(0),
      scale = (h - bottom) / h
    const y = (u) => bottom + scale * u
    const front = {
      panel: (x, lo, hi, ...rest) => f.panel(x, y(lo), y(hi), ...rest),
      quad: (p, ...rest) =>
        f.quad(
          p.map(([x, v, z]) => [x, y(v), z]),
          ...rest,
        ),
    }
    draw(b, k, front, w, h, (x) => (grade(x) - bottom) / scale, busy)
  }
}
const entry = onSlope(corner),
  wing = onSlope(northWing),
  portico = onSlope(colonnade)
export const recessedCorner = (id, k) => id === 544115991 && k === 10
export function charentsFace(b, k) {
  if (recessedCorner(b.id, k)) return entry
  switch (b.id) {
    case 544115991:
      return k === 9 && wing
    case 31868910:
      return k === 10 && flats
    case 32848400:
      return k === 3 && flats
    case 32848398:
      return k === 0 && flats
    case 31868909:
      return k === 9 && faculty
    case 31868908:
      return k === 10 && faculty
    case 32848397:
      return k === 3 && flats
    case 32848396:
      return k === 0 && portico
    case 32848395:
      return k === 0 && portico
    case 174010335:
      return k === 4 && oldShop
    case 223163848:
      return k === 1 && bankTower
    case 174010343:
      return k === 1 && oldShop
    case 473610503:
      return k === 3 && limestone
    case 174010346:
      return k === 0 && electronics
    case 32805585:
      return k === 3 && embassy
    case 174010344:
      return k === 3 && oldShop
    case 746908321:
      return k === 3 && oldShop
    case 174010345:
      return k === 5 && oldShop
  }
}
function archTop(f, x, y, r, d, t = 0.148, col = edge) {
  opening(f, x, y - 1.36, y, r, 0.86 * r, d, t, col, 0.138, 0x322b2c)
  casement(f, x, y - 1.368, r * 1.86, 1.353, d - 0.11, Math.floor(x + 24), 0x7e4937)
}
function pediment(f, y, d, r, h, col) {
  const lip = 0.197
  for (const s of sides) {
    const face = (x, o, z) => [s * x, y + o + h * (1 - x / r), z]
    f.quad([[0, y - 0.02, d], face(0, 0, d), face(r, 0, d), [s * r, y - 0.02, d]], 1, col)
    f.quad([face(0, 0, d), face(r, 0, d), face(r, lip, d), face(0, lip, d)], 21, 0xa9705e)
    f.quad([face(0, lip, d), face(r, lip, d), face(r, lip, d - 0.72), face(0, lip, d - 0.72)], 21, 0x755247)
    f.quad([face(0, 0, d), face(r, 0, d), face(r, 0, d - 0.72), face(0, 0, d - 0.72)], 1, 0x563e35)
  }
}
function corner(b, k, f, w, h) {
  const r = 3.35,
    base = 6.53,
    spring = h - 4.58,
    back = -2.98
  f.panel(0, -0.994, base, 0.032, w, pink, 1)
  // Spandrels rise to the top edge from the semicircle.
  const rim = (i, z, t = 0) => [
    (r + t) * Math.cos((i * Math.PI) / 24),
    spring + (r + t) * Math.sin((i * Math.PI) / 24),
    z,
  ]
  for (let i = 0; i < 24; i++) {
    const a = rim(i, 0.031),
      b = rim(i + 1, 0.031)
    f.quad([a, b, [b[0], h, 0.031], [a[0], h, 0.031]], 1, pink)
  }
  opening(f, 0, base, spring, r, r, 0.243, 0.25, edge, 0.243 - back, 0x693e35)
  f.quad(
    [
      [-r, base, back],
      [r, base, back],
      [r, base, 0.27],
      [-r, base, 0.27],
    ],
    1,
    0x46312a,
  )
  for (let j = 1; j <= 3; j++) {
    const z = 0.24 - j * 0.728
    for (let i = 0; i < 24; i++)
      f.quad(
        [rim(i, z, -0.036), rim(i + 1, z, -0.036), rim(i + 1, z - 0.079, -0.036), rim(i, z - 0.079, -0.036)],
        21,
        0x653e34,
      )
  }
  f.panel(0, base + 0.063, spring + 0.03, back + 0.014, r * 2 - 0.024, 0x794c41, 1, 0.65)
  for (const s of sides) {
    const x = (s * (w * 0.5 + r)) / 2
    f.panel(x, base - 0.016, h, 0.03, w * 0.5 - r, pink, 1)
    ledge(f, x, h - 0.42, 0.533, w * 0.5 - r + 0.17, 0.34, 0.56, edge)
    ledge(f, x, h - 0.18, 0.724, w * 0.5 - r + 0.27, 0.15, 0.769, rust)
    for (const u of [5.287, 6.886]) {
      casement(f, u * s, 7.284, 0.974, 1.904, 0.124, Math.round(u), 0xa16a51)
      archTop(f, u * s, 12.06, 0.517, 0.24, 0.128, edge)
      casement(f, u * s, h - 3.621, 0.991, 1.828, 0.124, Math.round(u + 3), 0xb3a187)
    }
    for (const y of [8.22, 11.474]) {
      const at = (u, v) => [s * (r - 0.025), y + v, -1.451 + u]
      f.quad([at(-0.63, 0), at(0.63, 0), at(0.63, 1.745), at(-0.63, 1.745)], 7, 0x897c77)
    }
  }
  casement(f, 0, 8.225, 1.476, 2.05, back + 0.065, 7, 0xaf8b78)
  opening(f, 0, 11.53, 11.71, 1.02, 0.962, back + 0.24, 0.261, 0x9e6452, 0.158, 0x35221d)
  ledge(f, 0, base + 0.21, 0.294, 2 * r, 0.518, 0.41, rust)
  for (let j = 0; j < 3; j++)
    ledge(
      f,
      0,
      base - 0.19 - 0.216 * j,
      0.755 - 0.162 * j,
      10.118 - j * 0.18,
      0.214,
      0.834 - j * 0.156,
      j === 0 ? edge : rust,
    )
  pediment(f, h - 0.217, 0.488, w * 0.532, 2.307, pink)
  row(3, 8.724, (x) => {
    const door = !x
    f.panel(x, door ? 0.151 : 1.326, 3.51, 0.173, 1.817, 0x392627, 21)
    f.panel(x, 4.01, 5.023, 0.178, 1.508, 0x583a32, 21)
    if (door) f.panel(0, 0.19, 3.33, 0.193, 0.056, 0xceb179, 21)
    else casement(f, x, 1.366, 1.637, 2.066, 0.207, Math.round(x + 15), 0x67473e)
  })
  for (const s of sides)
    for (const x of [1.463, 4.356]) {
      ledge(f, x * s, 3.208, 0.456, 0.345, 5.276, 0.46, rust)
      ledge(f, x * s, 5.515, 0.569, 0.795, 0.441, 0.59, edge)
      ledge(f, x * s, 0.724, 0.579, 0.692, 0.461, 0.61, rust)
    }
  for (let j = 0; j < 4; j++)
    ledge(f, 0, 0.071 + 0.134 * j, 1.413 - 0.248 * j, 6.821 - j * 0.215, 0.14, 0.952 - j * 0.236, 0x7a6257)
}

function masonry(f, w, h, col = pink, z = 0.038) {
  f.panel(0, -1.48, h, z, w, col, 1, 0.916)
  f.panel(0, -1.474, 0.68, z + 0.012, w, 0x594443, 22)
  ledge(f, 0, h - 0.24, z + 0.291, w + 0.084, 0.186, 0.325, col)
  ledge(f, 0, h - 0.043, z + 0.473, w + 0.157, 0.126, 0.516, 0x715044)
}
function entrance(f, x, y, w, col = 0x4f362b, z = 0.239) {
  f.panel(x, y - 0.14, y + 2.659, z, w + 0.313, 0x5b423a, 1)
  f.panel(x, y - 0.14, y + 2.455, z + 0.033, w, col, 21)
  for (const s of sides) {
    f.panel(x + s * w * 0.234, y + 0.561, y + 2.212, z + 0.073, w * 0.373, 0x65707b, 8)
    f.panel(x + s * 0.088, y + 0.86, y + 1.331, z + 0.087, 0.027, 0xccc1a8, 21)
  }
  ledge(f, x, y + 2.683, z + 0.291, w + 0.489, 0.147, 0.489, 0x74594c)
}
function rail(f, x, y, w, col, sash = iron, z = 1.03) {
  ledge(f, x, y, z, w, 0.183, z + 0.027, col)
  band(f, x, y + 0.921, z - 0.056, w - 0.082, 0.062, sash)
  row(Math.ceil(w / 0.193), w - 0.122, (u) => f.panel(u, y + 0.091, y + 0.91, z - 0.049, 0.034, sash, 21), x)
  for (const s of sides) {
    const a = x + s * (w / 2 - 0.065)
    f.quad(
      [
        [a, y + 0.867, 0.14],
        [a, y + 0.867, z - 0.052],
        [a, y + 0.924, z - 0.052],
        [a, y + 0.924, 0.14],
      ],
      21,
      sash,
    )
  }
}
function northWing(b, k, f, w, h, grade) {
  masonry(f, w, h, pink)
  const count = k === 9 ? 17 : Math.round(w / 3.33)
  ledge(f, 0, 5.42, 0.287, w, 0.26, 0.284, edge)
  ledge(f, 0, 12.521, 0.177, w, 0.141, 0.185, rust)
  row(count, w - 1.077, (x, i) => {
    if (i === 3 || i === count - 5) entrance(f, x, grade(x), 1.714)
    else casement(f, x, 1.769, 1.22, 1.983, 0.141, i, 0x83543b)
    for (let j = 0; j < 3; j++) {
      const y = 6.347 + j * 3.473
      if (j === 1) archTop(f, x, y + 1.518, 0.686, 0.237, 0.147, rust)
      else casement(f, x, y, 1.24, 1.837, 0.111, i + j, i % 3 ? 0x987765 : linen)
      if ((i * 7 + j * 3) % 9 === 2) ac(f, x + 0.981, y + 0.22)
    }
  })
  for (let j = -1; j <= 1; j += 2) f.panel(j * w * 0.35, 0, h - 0.256, 0.371, 0.124, rust, 21)
  row(count * 2, w, (x) => f.panel(x, h - 0.51, h - 0.212, 0.264, 0.213, edge, 1))
}
// The band of half-round windows and the arch heads above the shops
// follow the car lane. The rear and side returns keep the mapped rows.
function flats(b, k, f, w, h, grade, busy) {
  const id = b.id,
    bank = id === 32848398,
    red = id === 31868910
  const col = red ? 0x967064 : bank ? 0x876661 : id === 32848400 ? 0x876966 : 0x8e716d
  masonry(f, w, h, col)
  const n = red ? 17 : bank ? 19 : id === 32848400 ? 11 : 23
  const spacing = (h - 4.42) / 4
  const pitch = (w - 1.551) / n
  if (bank) {
    ledge(f, 0, 4.076, 0.446, w, 0.219, 0.45, edge)
    ledge(f, 0, h - 3.121, 0.597, w, 0.213, 0.641, rust)
  }
  if (red) ledge(f, 0, 3.41, 0.218, w, 0.116, 0.226, rust)
  row(n, w - 1.551, (x, i) => {
    const y = grade(x)
    const seed = i * 7 + (id % 17)
    if (!busy(x, 1.266)) {
      if (bank) {
        const z = 0.372
        opening(f, x, y + 0.132, 2.376, 1.224, 1.245, z, 0.186, edge, 0.18, 0x394441)
        if (i % 4 === 2 || i % 5 === 3) entrance(f, x, y, 1.622, iron, 0.278)
        else {
          f.panel(
            x,
            y + 0.07,
            2.319,
            z - 0.135,
            2.377,
            [0x70958b, 0x536882, 0x74567f, 0x33333e][i % 4],
            29.16,
          )
          band(f, x, 2.113, z - 0.074, 2.377, 0.102, linen)
        }
      } else if (red || id === 32848400) {
        if (i === Math.floor(n * 0.5) || i === 2 || i === n - 3) {
          entrance(f, x, y, 1.519, red ? 0x5b2c25 : 0x39554d)
          for (let s = 0; s < 3; s++)
            ledge(f, x, y + s * 0.096, 0.936 - 0.175 * s, 2.076, 0.109, 0.746 - 0.162 * s, 0x8d7765)
        } else {
          casement(f, x, 1.024, 1.333, 1.783, 0.132, i, 0x765946)
          if (red && i % 4 === 1) band(f, x, 2.335, 0.317, 1.358, 0.596, 0xbd2721)
        }
      } else {
        if (i % 4 === 1) entrance(f, x, y, 1.689)
        else {
          f.panel(x, y + 0.43, 2.861, 0.108, 2.212, 0x372b26, 21)
          f.panel(x, y + 0.501, 2.773, 0.142, 2.024, 0x778396, 29.38)
          f.panel(x, y + 0.457, 2.791, 0.167, 0.071, 0x302623, 21)
        }
        band(
          f,
          x,
          3.077,
          0.233,
          pitch - 0.056,
          0.329,
          [0x634438, 0x2e3541, 0xa53521, 0x58452d][Math.floor(i / 3) % 4],
        )
      }
    }
    for (let j = 0; j < 4; j++) {
      const low = 4.154 + spacing * j,
        balcony = bank
          ? [2, 5, 7, 11, 14, 16].includes(i)
          : red
            ? [3, 8, 12].includes(i)
            : i % 7 === 3 || i % 7 === 5 || i % 9 === 2
      const glaze = balcony && (i + j * 3) % 7 === 2
      const sash = (j + i) % 4 === 1 ? linen : 0x694a38
      if (j === 2 && bank) archTop(f, x, low + 1.951, 0.623, 0.282, 0.144, rust)
      else if (!glaze)
        casement(
          f,
          x,
          low + (balcony ? 0.027 : 0.53),
          balcony ? 1.388 : 1.204,
          balcony ? 2.347 : 1.782,
          0.119,
          i + j,
          sash,
        )
      if (glaze) {
        ledge(f, x, low + 1.394, 0.931, pitch - 0.213, 2.797, 0.946, 0xa48670)
        casement(f, x, low + 0.916, pitch - 0.59, 1.639, 0.958, j, sash)
      } else if (balcony) {
        rail(f, x, low - 0.045, pitch - 0.095, col)
        if (j === 1 && i % 2 === 0) band(f, x, low + 0.507, 1.041, pitch - 0.228, 0.69, 0xb99174)
      }
      if ((seed + 4 * j) % 8 === 0 || (seed + j * 3) % 11 === 3) ac(f, x + 0.947, low + 0.892)
      if ((i * 9 + j) % 27 === 10 && j === 1) dish(f, x - 0.962, low + 1.63, 0.742)
    }
  })
  if (bank) {
    const x = w * 0.5 - 5.89
    ledge(f, x, h + 0.963, 0.043, 10.694, 2.016, 4.163, col, 1)
    row(4, 10, (u) => casement(f, u, h + 0.469, 0.878, 1.177, 0.112, 2), x)
    ledge(f, x, h + 2.051, 0.118, 10.914, 0.196, 4.441, rust)
  }
}

function faculty(b, k, f, w, h) {
  const long = b.id === 31868908
  const col = long ? 0xe7cd9a : 0xe0d291,
    narrow = 0xab8156
  masonry(f, w, h, col)
  const high = long ? 3 : 2
  const lower = 2.14
  f.panel(0, -1.19, lower, 0.059, w, 0x796358, 22)
  if (!long) {
    // The wing set back above the green fence has only two full tiers in view.
    row(7, w - 1.11, (x, i) => {
      for (const y of [2.585, 6.995]) casement(f, x, y, 1.522, 2.817, 0.138, i, 0x725342)
      casement(f, x, 0.541, 0.853, 0.875, 0.136, 7, 0x816a58)
    })
    ledge(f, 0, 10.816, 0.357, w, 0.254, 0.376, narrow)
    f.panel(0, 10.957, h - 0.375, 0.061, w, 0x98836f, 22)
    row(5, w, (x) => casement(f, x, 11.548, 1.768, 1.048, 0.131, 1, 0x916e49))
    return
  }
  const n = 22
  ledge(f, 0, lower, 0.317, w, 0.267, 0.377, narrow)
  ledge(f, 0, h - 1.431, 0.326, w, 0.308, 0.34, narrow)
  ledge(f, 0, h - 0.774, 0.481, w, 0.197, 0.497, col)
  row(n, w - 0.267, (x, i) => {
    if (i === 10 || i === 11) return
    casement(f, x, 0.564, 0.859, 0.891, 0.113, 1, 0x644b37)
    for (let j = 0; j < high; j++) {
      const y = 2.73 + j * 3.226
      if (j === 2) archTop(f, x, y + 1.526, 0.824, 0.326, 0.203, narrow)
      else casement(f, x, y, 1.717, 2.162, 0.128, i + j, 0x795233)
    }
  })
  ledge(f, 0, 7.053, 0.484, 8.116, 13.994, 0.508, col, 1)
  ledge(f, 0, 1.079, 0.518, 8.121, 2.166, 0.52, 0x795c48, 22)
  for (const s of sides) {
    const x = 1.837 * s
    casement(f, x, 0.482, 1.317, 0.953, 0.659, 1, iron)
    casement(f, x, 2.831, 2.364, 2.16, 0.634, 3, 0x492d20)
    opening(f, x, 6.126, 10.011, 1.317, 1.317, 0.957, 0.154, narrow, 0.409, 0x553f2e)
    casement(f, x, 6.161, 2.52, 3.836, 0.609, 3, 0x594334)
    opening(f, x, 9.632, 10.011, 1.514, 1.494, 1.016, 0.128, col, 0.033, 0x715d4c)
    ledge(f, x, 5.963, 0.921, 3.214, 0.223, 0.442, narrow)
  }
  pediment(f, h, 0.813, 4.425, 1.564, col)
}
function colonnade(b, k, f, w, h, grade) {
  const gray = b.id === 32848396
  const col = gray ? 0x897d83 : 0x905a5b,
    trim = gray ? 0xb59b89 : 0xb17460,
    base = gray ? 0x968477 : 0x6d4038
  const z = gray ? 1.892 : 1.324
  const center = gray ? 0 : 0.195
  const brow = gray ? 9.134 : 8.771
  const r = gray ? 2.16 : 1.831
  masonry(f, w, h, col)
  ledge(f, 0, 0.366, 0.107, w, 0.693, 0.117, base, 22)
  for (const s of sides) {
    row(
      gray ? 3 : 4,
      w * 0.5 - 6.759,
      (x, i) => {
        for (let j = 0; j < 4; j++) {
          const y = 1.427 + 3.831 * j
          if (j === 2) archTop(f, x, y + 1.823, 0.816, 0.288, 0.224, trim)
          else if (j !== 3 || gray) casement(f, x, y, 1.463, 2.181, 0.141, i, gray ? 0x715b46 : 0xb9967e)
          if (i === 1 && j === 1) ac(f, x + 0.98, y - 0.564)
        }
      },
      s * (w * 0.25 + 3.372),
    )
    for (const y of [4.425, 12.478]) {
      ledge(f, s * (w * 0.25 + 3.296), y, 0.37, w * 0.5 - 6.578, 0.184, 0.396, base)
    }
  }
  // A deep three-bay entrance. The posts are paired and recessed behind the cornice.
  for (let j = -1; j <= 1; j++) {
    const x = center + j * 4.139
    const rr = j === 0 ? r - 0.458 : 1.284
    opening(f, x, 0.748, brow - rr, rr, rr, z, 0.476, col, z - 0.106, 0x68423a)
    if (!j) {
      entrance(f, x, 0.645, 2.128, 0x8a5638, 0.259)
      f.panel(x, 3.153, 3.781, 0.269, 2.069, 0x676865, 8)
    } else casement(f, x, 1.698, 1.305, 2.141, 0.284, j + 3, 0x8b6d55)
    archTop(f, x, 6.471, 0.685, 0.376, 0.184, trim)
    archTop(f, x, 11.738, 0.682, 0.548, 0.196, base)
    if (!gray) {
      for (const s of sides) casement(f, x + 0.74 * s, 13.11, 1.205, 2.317, 0.142, 2, 0xb28f73)
    } else casement(f, x, 13.664, 1.397, 1.993, 0.141, 2, trim)
  }
  for (const s of sides) {
    for (const u of [2.072, 6.217]) {
      ledge(f, center + s * u, 1.184, z + 0.182, 1.46, 2.397, z + 0.23, base, 1)
      for (const off of [-0.346, 0.346])
        column(f, center + s * u + off, 2.341, brow - r + 0.38, z - 0.144, 0.304, trim)
    }
  }
  ledge(f, center, brow + 0.486, z + 0.153, 14.111, 1.056, z + 0.166, col, 1)
  ledge(f, center, brow + 1.012, z + 0.294, 14.368, 0.186, z + 0.359, trim)
  for (let i = 0; i < 5; i++)
    ledge(
      f,
      center,
      grade(0) + 0.079 + i * 0.148,
      z + 0.539 - i * 0.207,
      3.192,
      0.147,
      1.682 - i * 0.155,
      base,
      22,
    )
  if (!gray) {
    ledge(f, 0, 12.326, 0.441, w, 0.287, 0.474, 0x743f39)
    ledge(f, 0, 14.863, 0.148, w - 0.599, 3.742, 0.174, 0x9f8e83, 22)
    row(31, w - 1.31, (x) => casement(f, x, 13.392, 0.973, 2.611, 0.181, 4, 0x7d6d62))
    ledge(f, 0, 14.825, 0.45, 12.579, 4.375, 0.468, 0xc5b6aa, 22)
    row(11, 12.481, (x) => casement(f, x, 13.291, 0.949, 2.69, 0.51, 2, 0xb3a090))
    pediment(f, h, 0.676, 6.42, 1.408, 0xc5b5a3)
  }
}

function shopfront(f, x, y, w, h) {
  for (const s of sides) {
    f.panel(x + s * w * 0.25, y, h, 0.323, w * 0.497, 0x343c42, 7)
    band(f, x + s * w * 0.25, h - 0.739, 0.417, w * 0.489, 0.114, 0x225aa4)
    f.panel(x + s * 0.133, 1.209, 1.507, 0.433, 0.05, linen, 21)
  }
  f.panel(x, y, h, 0.36, 0.072, 0x83888a, 21)
}
function bankTower(b, k, f, w, h, grade) {
  const ochre = 0xd4b681
  masonry(f, w, h, ochre)
  f.panel(0, -1.116, 6.728, 0.132, w, 0x736963, 22)
  row(5, w - 0.782, (x, i) => {
    if (i === 2) shopfront(f, x, grade(0), 3.779, 5.79)
    else {
      f.panel(x, 0.344, 5.727, 0.197, 3.272, 0x394257, 7)
      band(f, x, 3.04, 0.245, 3.279, 0.717, 0xaeaaa6)
    }
  })
  ledge(f, -0.618, 6.231, 0.482, 11.524, 0.931, 0.493, 0x23366e)
  ledge(f, -0.618, 5.792, 0.504, 11.568, 0.061, 0.531, 0xcb9a4d)
  for (const s of sides) {
    for (let j = 0; j < 10; j++) {
      const y = 6.884 + j * 3.207
      for (const x of [7.052, 9.046]) casement(f, x * s, y + 0.324, 1.231, 1.879, 0.144, j, 0x705538)
      const high = j >= 4
      const x = s * (high ? 3.086 : 1.803),
        width = high ? 5.583 : 3.163
      const closed = (s === 1 && [2, 6, 8].includes(j)) || (s === -1 && j === 4)
      f.panel(x, y, y + 2.798, 0.154, width, 0x3d2a24, 21)
      casement(f, x, y + 0.389, width * 0.727, 2.233, 0.175, j + 1, 0x7c5940)
      for (const sign of sides)
        ledge(f, x + sign * width * 0.501, y + 1.39, 0.872, 0.219, 2.971, 0.739, ochre, 1)
      ledge(f, x, y + 0.318, 0.915, width + 0.119, 0.78, 0.861, ochre, 1)
      ledge(f, x, y + 2.891, 0.932, width + 0.262, 0.32, 0.913, ochre, 1)
      if (closed) casement(f, x, y + 0.696, width - 0.244, 2.027, 0.922, 1, linen, 0xbed9e1)
    }
    for (let j = 0; j < 6; j++) {
      const x = s * 4.801,
        y = 6.77 + j * 2.129
      f.panel(x, y, y + 2.091, 0.716, 2.39, 0x637a90, 7, 0.794)
      f.panel(x, y, y + 2.129, 0.759, 0.037, 0x474457, 21)
      band(f, x, y, 0.742, 2.453, 0.047, 0x474457)
    }
  }
  ledge(f, 0, h + 0.838, 0.171, 10.941, 1.753, 3.489, ochre, 1)
  ledge(f, 0, h + 1.641, 0.537, 11.234, 0.283, 3.852, 0xbe915c)
}

function electronics(b, k, f, w, h, grade) {
  const col = 0xcd9977
  masonry(f, w, h, col)
  f.panel(0, 0.382, 8.564, 0.071, w, 0xca8156, 1)
  for (const s of [-1, 0, 1]) {
    const x = s * 13.823,
      dx = s ? 5.378 : 10.436
    f.panel(x, 0.391, 8.494, 0.211, dx, 0x8eb4ac, 21)
    row(
      s ? 2 : 4,
      dx,
      (u, i) => {
        for (let j = 0; j < 2; j++) {
          const y = 0.562 + j * 3.936
          f.panel(u, y, y + 3.881, 0.235, 2.553, j ? 0xa3d3c8 : 0x91c7c0, 21)
          f.panel(u - 1.284, y, y + 3.967, 0.265, 0.048, 0x6f8b89, 21)
          if (!j) f.panel(u, y, y + 1.617, 0.272, 2.541, [0x5c999c, 0x699ea6, 0x2e7776, 0x9aafa7][i], 29.376)
        }
      },
      x,
    )
    if (!s) continue
    const u = s * 8.284
    f.panel(u, 0.399, 4.741, 0.289, 2.98, 0x483b38, 21)
    shopfront(f, u, 0.426, 2.75, 3.289)
    band(f, u, 3.999, 0.329, 2.742, 1.337, 0xd9eeea)
    row(11, 3.148, (t) => ledge(f, t, 5.857, 0.235, 0.198, 1.004, 0.237, 0xb5744b, 1), u)
    ledge(f, u, 6.413, 0.369, 3.263, 0.161, 0.373, 0x995836)
    for (let j = 0; j < 4; j++)
      ledge(
        f,
        u,
        grade(u) + 0.089 + 0.147 * j,
        1.353 - 0.244 * j,
        4.378,
        0.173,
        0.971 - 0.215 * j,
        0xa2998a,
        22,
      )
    for (let j = 0; j < 4; j++) {
      const y = 8.908 + j * 3.235
      for (const x of [6.912, 9.532, 12.342]) {
        casement(f, x * s, y + (x > 12 ? 0.837 : 0.127), 1.476, x > 12 ? 1.436 : 2.46, 0.128, j + 4, 0x88614f)
        if (x < 12) rail(f, x * s, y, 1.648, col, iron, 0.465)
      }
      const bx = s * 2.922
      f.panel(bx, y, y + 2.891, 0.142, 4.989, 0x69432e, 21)
      for (const sign of sides) ledge(f, bx + sign * 2.458, y + 1.411, 0.829, 0.221, 2.829, 0.809, col, 1)
      ledge(f, bx, y + 2.968, 0.838, 5.215, 0.341, 0.816, col, 1)
      if (s === -1 && j >= 2) {
        casement(f, bx, y + 0.213, 4.716, 2.451, 0.78, j, iron)
        if (j === 2) band(f, bx, y + 1.702, 0.896, 4.838, 1.69, 0xb37547)
      } else casement(f, bx, y + 0.228, 3.263, 2.133, 0.169, j, 0x644737)
      rail(f, bx, y, 5.172, col, iron, 0.926)
      if (j === 1 || j === 3) ac(f, bx + 1.645, y + 0.491, 0.619)
    }
  }
  ledge(f, 0, 21.946, 0.497, w, 0.256, 0.569, 0x98674e)
  f.panel(0, 22.083, h - 0.331, 0.153, w - 0.336, 0xd4b488, 22)
  row(12, w - 0.974, (x) => casement(f, x, 22.365, 2.306, 1.321, 0.167, 4, 0xb8a392))
}

function limestone(b, k, f, w, h) {
  const col = 0xb79a72
  masonry(f, w, h, col)
  f.panel(0, -1.315, 4.146, 0.153, w, 0x655049, 22)
  for (const y of [4.151, 8.13, 15.955]) ledge(f, 0, y, 0.345, w, 0.223, 0.38, 0xaa7957)
  row(13, w - 0.746, (x, i) => {
    if (i === 7) entrance(f, x, 0.023, 1.846)
    else casement(f, x, 1.135, 1.602, 2.364, 0.186, i, 0x674734, 0x5682a2)
    casement(f, x, 5.339, 1.244, 1.989, 0.166, i, 0x66412e)
    if (i > 4 && i < 8) return
    casement(f, x, 8.995, 1.314, 2.174, 0.158, i, 0x553927)
    archTop(f, x, 13.72, 0.698, 0.296, 0.216, 0xb68452)
  })
  for (const s of [-1, 0, 1]) {
    const x = s * 3.539
    const r = s ? 1.28 : 1.75
    opening(f, x, 8.16, 13.155, r, r, 1.309, 0.344, col, 1.186, 0x573625)
    casement(f, x, 8.531, 1.567, 2.479, 0.297, 5, 0x986941)
    casement(f, x, 11.813, 1.328, 2.01, 0.297, 4, 0x966c45)
    rail(f, x, s ? 11.454 : 8.222, r * 1.959, col, iron, 1.162)
  }
  for (const s of sides) {
    for (const u of [1.925, 5.099]) column(f, s * u, 8.017, 13.153, 1.023, 0.246, 0xbb8e63)
  }
  ledge(f, 0, 15.861, 1.347, 11.093, 1.32, 1.377, col, 1)
  pediment(f, 16.52, 1.377, 5.691, 1.994, col)
}
function embassy(b, k, f, w, h, grade) {
  const col = 0xb99c78
  masonry(f, w, h, col)
  f.panel(0, 3.37, 10.614, 0.103, w, 0xb4875d, 1)
  ledge(f, 0, 10.681, 0.431, w + 0.232, 0.253, 0.452, 0x9d7455)
  row(5, w - 1.751, (x, i) => {
    if (i === 2) entrance(f, x, 0.926, 2.193, 0x7f3f33)
    else casement(f, x, 1.041, 1.624, 2.38, 0.168, i, 0x6c4f3a)
    const r = i === 2 ? 1.478 : 1.078
    opening(f, x, 5.179, 8.259, r, r, 0.448, 0.164, col, 0.258, 0x4c5056)
    casement(f, x, 5.18, r * 1.927, 3.031, 0.24, i, 0x736357, 0x93acbc)
    band(f, x, 6.66, 0.337, r * 1.873, 0.061, 0x6e5843)
  })
  for (const s of sides) row(6, 6.34, (x) => casement(f, x, 11.552, 0.748, 0.833, 0.132, 1, linen), s * 5.274)
  const y = grade(1)
  for (const [x, dx] of [
    [-3.372, 13.923],
    [9.989, 0.608],
  ]) {
    ledge(f, x, y + 1.41, 1.083, dx, 2.955, 0.391, 0x948775, 22)
    ledge(f, x, y + 2.872, 1.149, dx, 0.186, 0.48, 0xaa997d)
  }
  ledge(f, 6.671, y + 3.049, 1.313, 6.218, 0.428, 1.365, col)
  for (const x of [4.058, 5.979, 8.967]) ledge(f, x, y + 1.342, 1.178, 0.442, 3.033, 1.142, 0x82715d)
  row(23, 4.849, (x) => f.panel(x, y + 0.083, y + 2.814, 1.083, 0.079, iron, 21), 6.477)
  band(f, 2.366, y + 1.775, 1.119, 0.968, 1.209, 0xe8d9b5)
}
function oldShop(b, k, f, w, h, grade) {
  const mart = b.id === 174010335,
    awning = b.id === 174010345,
    low = b.id === 174010344
  const col = mart ? 0xa7846c : awning ? 0x88786c : low ? 0x835343 : 0xa98865
  masonry(f, w, h, col)
  if (awning) {
    f.panel(0, 0.024, 4.071, 0.118, w, 0x644a36, 22)
    f.panel(0, 4.471, 8.986, 0.122, w, 0x938e8b, 22)
    row(8, w - 0.539, (x, i) => {
      if (i === 4 || i === 1) entrance(f, x, grade(x), 1.786)
      else casement(f, x, 0.66, 2.413, 2.094, 0.161, i, 0x4b392d)
      casement(f, x, 5.416, 1.487, 1.973, 0.203, i, 0xe5d4c1)
      archTop(f, x, 11.517, 0.767, 0.272, 0.146, 0xdbc8b0)
      if (i % 3 === 0) ac(f, x + 0.702, 4.621)
    })
    for (const y of [4.286, 8.911]) ledge(f, 0, y, 0.232, w, 0.187, 0.235, 0x746450)
    for (let i = 0; i < 3; i++) {
      const x = -5.85 + 5.494 * i
      f.quad(
        [
          [x - 2.719, 3.9, 0.247],
          [x + 2.719, 3.9, 0.247],
          [x + 2.719, 3.111, 2.103],
          [x - 2.719, 3.111, 2.103],
        ],
        21,
        0x909261,
      )
      band(f, x, 3.023, 2.109, 5.435, 0.198, 0x78774e)
    }
    return
  }
  if (low) {
    row(6, w - 0.637, (x, i) => {
      casement(f, x, 4.176, 1.239, 1.541, 0.194, i, 0xe0c5a8)
      if (i % 2 === 0) ac(f, x + 0.516, 3.627)
      if (i === 1 || i === 2 || i === 4) entrance(f, x, grade(x), 1.255)
      else casement(f, x, 0.691, 1.318, 1.956, 0.173, i, iron)
    })
    band(f, -2.576, 3.016, 0.574, 6.788, 0.673, 0x253c92)
    band(f, -3.71, 3.197, 0.599, 4.431, 0.246, 0xa73023)
    ledge(f, -1.236, h + 0.681, 0.011, 8.734, 1.43, 3.51, col, 1)
    row(6, 8.39, (x) => casement(f, x, h + 0.189, 1, 0.911, 0.053, 2, linen), -1.236)
    ledge(f, -1.236, h + 1.416, 0.123, 8.961, 0.16, 3.748, 0x695549)
    return
  }
  if (mart) {
    ledge(f, 0, 3.521, 0.293, w, 0.32, 0.358, 0x936e58)
    row(5, w - 0.728, (x, i) => {
      if (i === 2) entrance(f, x, grade(x), 2.348)
      else {
        f.panel(x, 0.457, 2.995, 0.139, 3.493, 0x48302a, 21)
        f.panel(x, 0.542, 2.871, 0.168, 3.291, i % 2 ? 0x835542 : 0xac7968, 29.311)
        band(f, x, 0.833, 0.201, 3.276, 0.503, 0xe6d1af)
        band(f, x, 0.871, 0.205, 2.795, 0.123, 0x9a3926)
      }
      for (const s of sides) {
        const u = x + s * 1.097
        casement(f, u, 5.104, 1.266, 1.907, 0.131, i, linen)
        casement(f, u, 7.786, 1.393, 2.159, 0.153, i, 0xcdad94)
      }
      if (i % 2 === 1) rail(f, x, 7.611, 4.481, 0x6e5345, iron, 1.336)
    })
    return
  }
  const house = b.id === 746908321
  row(house ? 5 : 9, w - 1.556, (x, i) => {
    const j = i === (house ? 1 : 4)
    if (j) entrance(f, x, grade(x), 1.756)
    else casement(f, x, 1.17, 1.154, 1.568, 0.193, i, 0xe1cfb6)
    casement(f, x, 4.231, 1.263, 1.633, 0.178, i, 0xe6d7c2)
    if (!house) casement(f, x, 7.497, 1.346, 1.815, 0.134, i, 0x9f7056)
    if ((house && i === 2) || (!house && i === 5)) {
      ledge(f, x, 5.221, 1.192, 2.231, 2.841, 1.226, 0x8c7966, 22)
      casement(f, x, 4.59, 1.917, 1.821, 1.214, i, 0xe4d7bf)
    }
  })
}
