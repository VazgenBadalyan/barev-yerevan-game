import { band, casement, crown, ledge, balustrade, iron, linen, row, sides } from './amiryanStone.js'
import { ac, dish, lattice, shop, passage, cornice } from './amiryanWest.js'

// Mashtots to Saryan. All coordinates are local to a single mapped edge.
// Profiles above the glimpsed floors and windows behind the trees are estimates.
const rose = 0xd79886,
  granite = 0x846862,
  ash = 0xb79886,
  sand = 0xe4b991,
  cream = 0xf6d8ac,
  plum = 0x88585d,
  steel = 0x526472
function glazing(f, x, y, w, h, z, tone = 0x8daec8) {
  f.panel(x, y, y + h, z, w, tone, 29.2, 0.88)
}
function awning(f, x, y, w, d, tone) {
  f.quad(
    [
      [x - w / 2, y, d],
      [x + w / 2, y, d],
      [x + w / 2, y + 0.65, 0.088],
      [x - w / 2, y + 0.65, 0.088],
    ],
    21,
    tone,
  )
  for (const s of sides) {
    const a = x + (s * w) / 2
    f.quad(
      [
        [a, y, d],
        [a, y, 0.08],
        [a, y + 0.65, 0.08],
        [a, y + 0.65, 0.094],
      ],
      21,
      tone,
      null,
      0.62,
    )
    ledge(f, a - s * 0.105, y - 0.05, d - 0.028, 0.043, 0.044, d - 0.035, iron)
  }
  band(f, x, y - 0.084, d, w, 0.188, tone)
  band(f, x, y - 0.14, d + 0.014, w, 0.026, linen)
}
function music(f, w, h, corner) {
  f.panel(0, -0.23, 4.12, 0.025, w, 0x7b524d, 22, 0.87)
  f.panel(0, 4.12, h - 0.31, 0.024, w, rose, 1)
  ledge(f, 0, 4.112, 0.224, w, 0.165, 0.217, 0xbb8371)
  ledge(f, 0, 12.526, 0.246, w, 0.152, 0.238, 0xb27b66)
  cornice(f, w, h, 0xe4b498)
  // Leave the right end of the pink wall clear for the conductor painting.
  const gap = corner ? 6.136 : 0
  row(
    corner ? 2 : 6,
    w - gap,
    (x, i) => {
      if (!corner && i === 3) shop(f, x, 1.095, 12, false, granite)
      else casement(f, x, 0.99, 1.464, 2.317, 0.103, i, linen, 0x848688)
      for (let j = 0; j < 3; j++) {
        const y = 4.555 + j * 4.061,
          balcony = corner ? i === 0 && j === 2 : (i === 2 || i === 4) && j !== 1
        casement(f, x, y + (balcony ? 0.05 : 0.655), 1.598, balcony ? 2.673 : 2.112, 0.09, i + j, linen)
        if (balcony) lattice(f, x, y, 2.48, 1.007, 0x726359)
        if ((i + 4 * j) % 5 === 1) ac(f, x + 1.18, y + 0.165)
      }
      if (!corner && i % 2 === 0) ac(f, x - 1.21, 1.199)
    },
    -gap / 2,
  )
  const pipe = corner ? -w / 2 + 0.19 : w / 2 - 1.65
  ledge(f, pipe, 8.178, 0.307, 0.126, 16.132, 0.147, steel)
  for (let j = 0; j < 7; j++) band(f, pipe, 1.47 + 2 * j, 0.322, 0.181, 0.093, iron)
  if (!corner) {
    awning(f, 2.084, 2.68, 7.122, 1.5, 0x932631)
    awning(f, -4.96, 2.69, 4.62, 1.197, 0x3b3739)
  }
}
// Diamonds inside diamonds in red, yellow, blue, green and white, as on the photo of the
// band over the shops. The order of the colours is our own. It goes on across two plots.
function tile(f, x, y, w, h, n, out = 0) {
  const inks = [0xd8472a, 0xe9b91f, 0x2f62ad, 0x2f7d46, 0x7d7680, 0xe07f24],
    white = 0xe9e8e2,
    span = w / n,
    v = y + h / 2
  f.panel(x, y, y + h, 0.096 + out, w, 0x3a68a8, 21)
  const diamond = (u, r, z, ink) =>
    f.quad([[u, v - h * 0.49 * r, z], [u + span * 0.5 * r, v, z], [u, v + h * 0.49 * r, z], [u - span * 0.5 * r, v, z]], 21, ink)
  row(
    n,
    w,
    (u, i) => {
      const own = i * 5 + Math.round(y)
      // Four triangles stay free around it, two of them in another colour.
      f.quad([[u - span / 2, y, 0.106 + out], [u, y, 0.106 + out], [u - span / 2, v, 0.106 + out], [u - span / 2, v, 0.106 + out]], 21, inks[(own + 3) % 6])
      f.quad([[u, y + h, 0.106 + out], [u + span / 2, v, 0.106 + out], [u + span / 2, y + h, 0.106 + out], [u + span / 2, y + h, 0.106 + out]], 21, inks[(own + 1) % 6])
      diamond(u, 1, 0.116 + out, i % 3 === 1 ? inks[own % 6] : white)
      diamond(u, 0.7, 0.126 + out, i % 3 === 1 ? white : inks[(own + 2) % 6])
      diamond(u, 0.36, 0.136 + out, inks[(own + (i % 2 ? 1 : 5)) % 6])
    },
    x,
  )
}
function parade(f, w, h, side, strip, stores) {
  f.panel(0, -0.31, h, 0.031, w, 0xccaa82, 27, 0.97)
  ledge(f, 0, h - 0.111, 0.294, w, 0.231, 0.268, granite)
  const ribbon = side ? 0 : strip ? w * 0.326 : w
  if (ribbon) tile(f, (ribbon - w) / 2, h - 2.24, ribbon, 1.142, Math.ceil(ribbon / 1.39))
  if (strip || side) {
    const width = w - ribbon
    glazing(f, ribbon / 2, h - 2.616, width - 0.492, 1.209, 0.096, 0x8a979c)
    row(
      Math.ceil(width / 0.98),
      width - 0.518,
      (x) => f.panel(x, h - 2.63, h - 1.385, 0.145, 0.062, linen, 21),
      ribbon / 2,
    )
  }
  row(Math.round(w / 3.86), w, (x, i) => {
    if (stores(x, 1.887)) return
    if (strip && i < 3) {
      f.panel(x, 0.12, 3.215, 0.128, 3.842, 0xb35334, 1)
      if (i === 2) for (let j = 0; j < 3; j++) tile(f, x, 0.136 + 0.992 * j, 3.91, 0.991, 4, 0.05)
    } else shop(f, x, 1.544, side ? 13 : strip ? 14 : 16 + (i % 5), false, ash)
  })
  if (strip)
    for (const x of [1.162, 6.28, 11.398]) awning(f, x, 3.488, 5.052, 1.444, x > 9 ? 0x677039 : 0x493e32)
  else if (!side) for (const x of [-6.9, 1.4, 8.8]) dish(f, x, h + 0.395, 0.169)
}
// A compact window with just one atlas tile per pane above the street floors.
function light(f, x, y, w, h, z, seed, trim = 0xc9bdb3, glass = 0xaabace) {
  f.panel(x, y - 0.082, y + h + 0.089, z, w + 0.163, trim, 21, 0.84)
  f.panel(x, y, y + h, z + 0.023, w, glass, 6 + (seed % 6), 0.76)
  f.panel(x + 0.146 * w, y, y + h, z + 0.055, 0.052, trim, 21)
}
function fifteen(f, w, h, k) {
  const first = 7.596,
    n = k === 8 ? 3 : k === 10 ? 1 : Math.max(1, Math.floor(w / 3.21))
  f.panel(0, first, h, 0.026, w, k === 8 ? 0xc59480 : 0xb88a70, 1)
  row(n, w, (x, i) => {
    const r = (0.444 * w) / n
    for (let j = 0; j < 14; j++) {
      const y = first + 0.21 + ((h - first - 0.535) * j) / 14
      const depth = k === 8 && i === 1 ? 1.385 : 1.009
      light(f, x, y + 0.11, Math.min(r * 1.64, 2.74), 2.403, 0.123, i + j, linen)
      ledge(f, x, y, depth, 2 * r, 0.206, depth - 0.011, cream)
      const trim = (i + 3 * j) % 8 === 3 ? 0x9f4d39 : 0xf2d6b5
      if ((j + i * 2) % 5 === 3) {
        ledge(f, x, y + 0.578, depth - 0.051, r * 1.954, 0.93, 0.103, trim)
        light(f, x, y + 1.149, r * 1.87, 1.798, depth - 0.142, i + j, linen)
      } else {
        f.panel(x, y + 0.126, y + 0.681, depth - 0.073, r * 1.931, trim, 1)
        band(f, x, y + 0.98, depth - 0.04, r * 1.937, 0.068, iron)
        for (const s of sides)
          ledge(f, x + s * r * 0.941, y + 0.575, depth - 0.04, 0.064, 0.883, depth - 0.076, trim)
      }
      if ((i * 7 + j) % 6 === 0) ac(f, x + r * 0.57, y + 0.57, depth + 0.309)
    }
  })
  ledge(f, 0, h - 0.121, 0.677, w, 0.253, 0.665, sand)
}

// Banks use a pair of push doors with reflective panes, a transom and rails.
function glassEntry(f, x, width, doors) {
  ledge(f, x, 1.511, 0.183, width, 2.968, 0.157, iron)
  const d = width / 2
  for (const s of sides) {
    const a = x + (s * d) / 2
    glazing(f, a, 0.112, d - 0.115, 2.724, 0.226, 0x7b94a9)
    if (doors) {
      ledge(f, x + s * 0.178, 1.142, 0.322, 0.048, 0.697, 0.106, linen)
      band(f, a, 0.274, 0.242, d - 0.077, 0.252, steel)
    }
    band(f, a, 1.286, 0.265, d - 0.094, 0.069, 0xcbcabb)
  }
  band(f, x, 2.446, 0.269, width, 0.069, iron)
}
function wineDisplay(f, x, i) {
  const t = 0x77493c
  ledge(f, x, 1.491, 0.139, 2.317, 2.793, 0.109, 0x3b2928)
  if (i === 18) return glassEntry(f, x, 2.187, true)
  for (let j = 0; j < 4; j++) {
    const y = 0.214 + j * 0.641
    ledge(f, x, y, 0.304, 2.265, 0.074, 0.179, t)
    row(
      9,
      2.111,
      (u, k) => {
        const c = [0x49543b, 0x692e24, 0x3a382d, 0x76482c][(i + k + j) % 4]
        f.panel(u, y + 0.043, y + 0.371, 0.209, 0.14, c, 21)
        f.panel(u, y + 0.361, y + 0.529, 0.209, 0.061, c, 21)
        band(f, u, y + 0.201, 0.219, 0.137, 0.138, (i + j + k) % 4 === 0 ? 0xc49256 : linen)
      },
      x,
    )
    band(f, x, y + 0.586, 0.228, 2.226, 0.039, 0xe7b973)
  }
}
function byblos(f, w, h) {
  f.panel(0, -0.16, h, 0.033, w, 0xc3a894, 1)
  for (const x of [-5.19, 3.8]) ledge(f, x, (h + 3) / 2, 0.207, 2.109, h - 3, 0.187, 0x917972)
  row(5, w, (x, i) => {
    if (i !== 4) glassEntry(f, x, 3.051, i === 2)
    else light(f, x, 0.117, 2.108, 2.774, 0.14, 1, iron)
    for (let j = 0; j < 11; j++)
      light(f, x, 4.569 + 3.174 * j, i % 2 ? 2.056 : 1.375, 2.062, 0.253, i + j, 0x735855)
    if (i % 2 === 1) for (let j = 1; j < 11; j += 3) ac(f, x + 0.94, 4.175 + j * 3.174)
  })
  ledge(f, -1.48, 3.347, 0.767, w - 2.726, 0.796, 0.759, 0x403272)
  ledge(f, 0, h - 0.2, 0.543, w, 0.405, 0.537, ash)
}
// Vary the degree of infill by flat so open ironwork survives beside
// timber verandas, insulated extensions and the old precast parapets.
function infill(f, w, h, n, floors, base, phase) {
  const pitch = (h - base - 0.257) / floors,
    dx = w / n
  row(n, w, (x, i) => {
    for (let j = 0; j < floors; j++) {
      const y = base + j * pitch,
        s = (3 * i + 5 * j + phase + i * j * 7) % 23
      const open = s < 5,
        painted = s % 4 === 2
      const tint = [0xb8917e, 0xb5a89a, 0xc6b8a1, 0xe0c69f, 0x928e81, 0xb38778][s % 6]
      const z = painted ? 0.546 : s % 3 === 1 ? 0.951 : 0.796
      const trim = s % 5 === 3 ? 0x714735 : s % 3 === 2 ? steel : linen
      ledge(f, x, y, z + 0.127, dx - 0.009, 0.168, z + 0.125, 0xb39680)
      if (open) {
        light(f, x, y + 0.145, dx * 0.683, pitch - 0.52, 0.12, s, trim)
        band(f, x, y + 0.94, z, dx, 0.064, iron)
        band(f, x, y + 0.174, z, dx, 0.062, iron)
        row(13, dx, (u) => f.panel(u, y + 0.191, y + 0.933, z, 0.037, iron, 21), x)
        if (s <= 1) {
          for (let a = -1; a <= 1; a++)
            f.panel(x + a * 0.632, y + 0.389, y + 0.974, z + 0.017, 0.572, [plum, linen, steel][a + 1], 21)
        }
      } else {
        ledge(f, x, y + pitch * 0.491, z - 0.08, dx - 0.038, pitch * 0.982, z - 0.085, tint, painted ? 27 : 1)
        const wid = dx * (s % 4 ? 0.836 : 0.653)
        light(f, x, y + 1.053, wid, pitch - 1.395, z - 0.029, s, trim, 0xa1b3be)
        for (const a of [-0.296, -0.077, 0.306])
          f.panel(x + wid * a, y + 1.05, y + pitch - 0.319, z + 0.042, 0.061, trim, 21)
        if (s % 6 === 0)
          for (let k = 0; k < 5; k++) band(f, x, y + 0.224 + k * 0.156, z, dx - 0.05, 0.033, granite)
      }
      if (s % 5 === 0) ac(f, x + dx * 0.312, y + 0.542, z + 0.351)
      if (s === 3 || s === 9) dish(f, x - dx * 0.356, y + 0.894, z + 0.36)
    }
  })
  ledge(f, 0, h - 0.189, 1.055, w, 0.31, 0.946, ash)
}
function oldSlab(f, w, h, stores) {
  f.panel(0, -0.23, 4.182, 0.031, w, ash, 1)
  row(14, w, (x, i) => {
    if (!stores(x, 1.905)) shop(f, x, 1.689, [16, 14, 19, 17, 20, 12, 13][i % 7], false, ash)
    ledge(f, x, 3.149, 0.333, 3.656, 0.645, 0.31, [0x365f39, 0x564d49, 0x824937, 0x564d49][i % 4])
    if (i === 1 || i === 8) awning(f, x, 2.636, 3.684, 1.221, i === 1 ? 0xa03827 : steel)
  })
  infill(f, w, h, 14, 11, 4.091, 2)
}
function bank(f, w, h, k) {
  if (k !== 2) {
    f.panel(0, -0.287, h, 0.065, w, 0x887c7f, 27)
    row(7, w, (x, i) => {
      for (let j = 0; j < 6; j++) light(f, x, 4.651 + j * 3.016, 1.349, 1.703, 0.116, i + j, linen)
    })
    return
  }
  f.panel(0, -0.213, h, 0.048, w, 0x807987, 21)
  glazing(f, -1.941, 0.201, 5.192, h - 1.718, 0.147, 0x3769b1)
  row(5, 5.192, (x) => f.panel(x, 0, h - 1.389, 0.184, 0.035, 0x284d6e, 21), -1.941)
  for (let j = 0; j < 12; j++) band(f, -1.941, 0.17 + j * 1.851, 0.185, 5.204, 0.047, steel)
  ledge(f, 3.51, h * 0.5, 0.414, 6.213, h, 0.403, 0x736977, 21)
  for (let j = 0; j < 15; j++) band(f, 3.51, 0.5 + j * 1.513, 0.442, 6.182, 0.034, granite)
  ledge(f, -2.177, h - 1.694, 1.241, w - 4.645, 3.363, 1.24, 0x756b6d, 21)
  ledge(f, 3.549, 15.14, 0.513, 4.807, 0.312, 0.112, 0x24935d)
  glassEntry(f, -2.212, 2.635, true)
}
function twentyTwo(f, w, h) {
  f.panel(0, -0.265, h, 0.043, w, 0xb6998b, 1)
  ledge(f, 0, 3.443, 0.176, w, 0.19, 0.158, linen)
  crown(f, 0, h, w, 0xc18f74)
  row(7, w, (x, i) => {
    const door = [1, 3, 5].includes(i)
    if (door) {
      if (i === 3) glassEntry(f, x, 1.922, true)
      else shop(f, x, 1.056, i === 5 ? 13 : 18, false, ash)
      if (i !== 3) awning(f, x, 2.567, 2.426, 1.302, 0xb13537)
    } else {
      casement(f, x, 0.992, 1.428, 1.847, 0.157, i, iron)
      row(7, 1.596, (u) => f.panel(u, 0.85, 2.986, 0.379, 0.049, iron, 21), x)
    }
    for (const j of [0, 1]) {
      const y = 3.776 + j * 3.062
      casement(
        f,
        x,
        y + (i % 3 ? 0.013 : 0.484),
        1.45,
        i % 3 ? 2.289 : 1.775,
        0.097,
        i + j,
        i % 2 ? linen : 0x805648,
      )
    }
  })
  for (const x of [-6.184, 6.184]) {
    ledge(f, x, 3.589, 1.12, 5.185, 0.243, 1.099, cream)
    balustrade(f, x, 3.708, 1.06, 4.997, linen, 0.883)
    for (const s of sides) ledge(f, x + s * 2.479, 4.073, 1.089, 0.158, 0.85, 1.059, cream)
    awning(f, x, 6.036, 5.319, 1.242, 0x427165)
    for (let i = 0; i < 16; i++) {
      const u = x - 2.513 + i * 0.332
      f.quad(
        [
          [u, 6.058, 1.247],
          [u + 0.1, 6.058, 1.247],
          [u + 0.1, 6.711, 0.09],
          [u, 6.711, 0.09],
        ],
        21,
        linen,
      )
    }
    lattice(f, x, 6.795, 4.758, 1.174, 0x684334)
    f.panel(x, 6.866, 7.375, 1.189, 4.694, 0xbb7b5d, 1)
  }
  lattice(f, 0, 6.805, 2.634, 1.106, linen)
  for (const x of [-10.896, 9.571]) ac(f, x, 6.04)
}
function court(f, w, h, k) {
  const recessed = k === 9 || k === 12,
    end = k === 16
  f.panel(0, -0.276, h, 0.064, w, 0xb49884, 1)
  ledge(f, 0, 1.49, 0.109, w, 2.998, 0.102, 0x907062, 1)
  ledge(f, 0, 3.124, 0.199, w, 0.216, 0.192, 0xc7a382)
  cornice(f, w, h, 0xcfa98b)
  const n = end ? 2 : recessed ? 4 : 3
  row(
    n,
    end ? w * 0.466 : w,
    (x, i) => {
      if (recessed && (k === 9 ? i === 3 : i === 0)) {
        glassEntry(f, x, 2.143, true)
        ledge(f, x, 3.137, 0.553, 2.743, 0.182, 0.516, sand)
      } else casement(f, x, 0.62, 1.349, 1.943, 0.141, i, 0x78574a)
      for (const j of [0, 1]) casement(f, x, 3.976 + 3.101 * j, 1.356, 1.935, 0.114, i + j, linen, 0x858792)
      if ((k + i) % 3 === 0) ac(f, x + 0.832, 6.397)
    },
    end ? -w * 0.249 : 0,
  )
  if (end)
    for (let j = 0; j < 3; j++) ledge(f, 1.67 + j * 1.647, 4.989, 0.155, 0.134, 7.689, 0.127, 0xa7846b, 1)
}
function twenty(f, w, h, k) {
  if (k === 0) {
    passage(f, w, -1, h, true, 0xb49681, 14.782, 13)
    f.panel(0, -0.222, 6.331, 0.037, w, granite, 1)
    f.panel(0, 6.33, h, 0.043, w, 0xb59884, 1)
    const x = w * 0.151
    ledge(f, x, (h + 5.167) / 2, 0.847, w * 0.642, h - 5.167, 0.821, 0xb39a86, 1)
    for (let j = 0; j < 13; j++) {
      const y = 6.58 + 3.217 * j
      light(f, -w * 0.329, y + 0.374, 1.187, 1.902, 0.113, j, 0xa79083)
      light(f, x, y + 0.167, 4.279, 1.867, 0.904, j + 3, linen)
      row(6, 4.27, (u) => f.panel(u, y + 0.167, y + 2.034, 0.983, 0.068, linen, 21), x)
      ledge(f, x, y - 0.115, 0.995, w * 0.643, 0.165, 0.256, 0x826859)
    }
    ledge(f, 0, 4.177, 0.694, w, 0.097, 0.092, 0xf4e3ca)
    ledge(f, -w * 0.456, 2.22, 0.691, 0.102, 4.017, 0.097, 0xf4e3ca)
    crown(f, 0, h, w, ash)
  } else {
    // Offset right-hand entry sits farther into the site.
    passage(f, w, 1, h, false, 0xac907a, 14.9, 14)
    f.panel(0, -0.22, h, 0.057, w, 0x9c826c, 1)
    for (let j = 0; j < 14; j++) light(f, 0, 4.619 + 3.178 * j, 1.247, 1.77, 0.103, j, linen)
  }
}
function institute(f, w, h, k) {
  const street = k === 7,
    n = street ? 21 : Math.round(w / 3.385)
  f.panel(0, -0.21, 3.286, 0.025, w, 0xd2ad84, 1)
  f.panel(0, 3.286, h, 0.037, w, k === 6 ? 0xb9996e : 0xb97b78, 1)
  ledge(f, 0, 3.322, 0.174, w, 0.143, 0.162, cream)
  ledge(f, 0, h - 0.157, 0.389, w, 0.321, 0.348, 0xc99d85)
  row(n, w - 0.93, (x, i) => {
    for (let j = 0; j < 4; j++) {
      const y = 4.043 + 3.224 * j
      const paint = (i * 3 + j) % 11 === 0 ? 0xb9aea1 : 0x543839
      casement(f, x, y, 1.406, 1.965, 0.089, i + j, paint, 0x947e7e)
      if ((i + 2 * j) % 13 === 3) ac(f, x + 1.051, y + 0.329)
    }
    if (street && Math.abs(x) < 5.4) return
    if (street && i > 15) {
      wineDisplay(f, x, i)
    } else {
      casement(f, x, 0.622, 1.413, 1.844, 0.101, i, 0x796452)
      row(6, 1.5, (u) => f.panel(u, 0.547, 2.52, 0.307, 0.036, iron, 21), x)
    }
  })
  for (let i = 0; i < Math.ceil(w / 17); i++) {
    const u = -w * 0.5 + 0.397 + (w * i) / Math.ceil(w / 17)
    ledge(f, u, h / 2, 0.293, 0.125, h - 0.133, 0.151, steel)
  }
}
function twentyEight(f, w, h) {
  f.panel(0, -0.27, h, 0.027, w, 0xe1b285, 1)
  f.panel(0, -0.28, 3.41, 0.058, w, 0x654648, 22)
  ledge(f, 2.408, (h + 3.561) / 2, 0.367, 5.472, h - 3.561, 0.333, 0xd9b18c, 27)
  for (const x of [-4.454, -1.732, 6.136]) {
    const edge = x > 5
    for (let j = 0; j < 6; j++) {
      const y = 0.761 + j * 3.214
      light(f, x, y, edge ? 1.197 : 1.412, 1.73, 0.116, j, 0x704e3e)
      if (j > 0) {
        ledge(f, x, y - 0.176, edge ? 0.943 : 0.555, edge ? 1.781 : 2.165, 0.176, edge ? 0.941 : 0.552, plum)
        if (edge) band(f, x, y + 0.274, 0.964, 1.716, 0.699, 0xb56547)
      }
    }
    if (!edge) ledge(f, x - 1.159, (h + 3.395) / 2, 0.716, 0.293, h - 3.395, 0.659, 0xe4c293, 1)
  }
  ledge(f, 0, h - 0.168, 1.33, w + 0.424, 0.318, 1.322, cream)
  for (let i = 0; i < 5; i++) ledge(f, -w * 0.45 + i * 3.081, h - 0.589, 1.176, 0.173, 0.535, 1.16, 0x925a45)
  ac(f, -4.602, h - 4.461)
}
// Rolled corner windows and long setback balconies of the two linked towers.
function bow(f, x, y, r, h, seed) {
  const pt = (a, d, b) => [x + Math.sin(a * 0.37) * r, b, 0.104 + d + (Math.cos(a * 0.37) - 0.438) * r * 0.79]
  for (let i = -3; i < 3; i++) {
    const u = (i + 3) / 6
    f.quad(
      [pt(i, 0, y), pt(i + 1, 0, y), pt(i + 1, 0, y + h), pt(i, 0, y + h)],
      6 + (seed % 6),
      0x8296b2,
      [
        [u, 0],
        [u + 1 / 6, 0],
        [u + 1 / 6, 1],
        [u, 1],
      ],
      0.83,
    )
    f.quad(
      [pt(i, 0.046, y), pt(i + 0.086, 0.046, y), pt(i + 0.086, 0.046, y + h), pt(i, 0.046, y + h)],
      21,
      iron,
    )
    f.quad(
      [
        pt(i, 0.099, y - 0.631),
        pt(i + 1, 0.099, y - 0.631),
        pt(i + 1, 0.099, y + 0.081),
        pt(i, 0.099, y + 0.081),
      ],
      1,
      sand,
    )
  }
}
function terraces(f, w, h, k, high, stores) {
  const side = k !== (high ? 2 : 1),
    n = high || side ? 6 : 11
  const floors = high ? 18 : 12,
    pitch = (h - 1.37) / floors
  f.panel(0, -0.147, h, 0.029, w, 0xf6c997, 1)
  f.panel(0, -0.07, 4.017, 0.045, w, 0xc69066, 1)
  if (!side && high) {
    ledge(f, -6.465, 3.608, 1.637, 3.656, 0.112, 1.582, 0x749498)
    for (const a of sides) ledge(f, -6.465 + 1.479 * a, 3.497, 1.736, 0.086, 0.212, 1.564, steel)
  }
  row(n, w, (x, i) => {
    const curved = !side && (high ? i === 1 : [0, 2, 7, 9].includes(i))
    if (!stores(x, 1.282)) {
      light(f, x, 0.391, 1.63, 2.976, 0.104, i, iron, 0x756b69)
      if (!side && i % 3 === 1) ledge(f, x, 3.554, 0.247, 2.554, 0.232, 0.19, 0x77634c)
    }
    for (let j = 1; j < floors; j++) {
      const y = 1.03 + pitch * j
      if (curved && (j < 4 || (high && i === 1))) bow(f, x, y, 1.736, pitch - 0.534, j)
      else {
        const width = side ? 1.341 : curved ? 2.476 : 1.522
        light(f, x, y, width, pitch - 0.821, 0.136, i + j, 0x594745, 0x858da2)
        if (j >= 4 && !side && (high ? i >= 3 : i < 10)) {
          const end = high ? i === 3 : i === 9
          const z = 1.298 + 0.174 * Math.cos(i * 1.362)
          ledge(f, x, y - 0.354, z, w / n + 0.014, 0.211, z - 0.012, cream)
          f.panel(x, y - 0.311, y + 0.612, z - 0.02, w / n + 0.007, 0xeec898, 1)
          band(f, x, y + 0.672, z, w / n + 0.012, 0.088, cream)
          if (end)
            ledge(f, x + ((high ? -1 : 1) * (w / n - 0.123)) / 2, y + 0.126, z, 0.124, 1.073, z - 0.021, sand)
        }
      }
    }
  })
  ledge(f, 0, h - 0.323, 0.437, w, 0.592, 0.419, sand)
}
export function saryanEnd(f, w, h, k) {
  if (k === 0) {
    f.panel(0, -0.183, 3.744, 0.027, w, 0x625754, 27)
    glazing(f, 0, 3.72, w - 0.331, 1.113, 0.089)
    row(24, w, (x) => f.panel(x, 3.716, 4.835, 0.125, 0.069, iron, 21))
    infill(f, w, h, 8, 10, 4.971, 8)
  } else {
    // The narrow end seen from the road is a solid precast wall.
    f.panel(0, -0.347, 3.841, 0.048, w, 0x77665e, 22)
    f.panel(0, 3.841, h, 0.049, w, 0xb0a294, 21)
    row(5, w, (x) => f.panel(x, 3.841, h, 0.069, 0.044, 0x90796d, 21))
    for (let j = 0; j < 10; j++) band(f, 0, 3.835 + 3.239 * j, 0.081, w, 0.04, 0x897568)
    ledge(f, 0, h - 0.176, 0.411, w, 0.379, 0.4, ash)
  }
}
export function amiryanUpper(q, f, w, h, stores) {
  const { id, k } = q
  if ((id === 82550769 || id === 173656565) && k === 0) music(f, w, h, id === 82550769)
  else if (id === 173301839 && (k === 3 || k === 4)) parade(f, w, h, k === 3, false, stores)
  else if (id === 1290538573 && k === 8) parade(f, w, h, false, true, stores)
  else if (id === 173301841 && [5, 7, 8, 9, 10, 11].includes(k)) fifteen(f, w, h, k)
  else if (id === 173656568 && k === 0 && w > 16) byblos(f, w, h)
  else if (id === 173656564 && k === 0) oldSlab(f, w, h, stores)
  else if (id === 82550754 && [5, 6, 9, 12, 15, 16].includes(k)) court(f, w, h, k)
  else if (id === 49735119 && [1, 2, 3].includes(k)) bank(f, w, h, k)
  else if (id === 173656567 && ((k === 0 && w > 8 && w < 10) || (k === 2 && w > 2.7 && w < 2.97)))
    twenty(f, w, h, k)
  else if (id === 173656558 && k === 0) twentyTwo(f, w, h)
  else if (id === 133142429 && (k === 7 || k === 6)) institute(f, w, h, k)
  else if (id === 173656559 && k === 0) twentyEight(f, w, h)
  else if ((id === 1011874364 && (k === 1 || k === 2)) || (id === 217495887 && (k === 1 || k === 2)))
    terraces(f, w, h, k, id === 1011874364, stores)
  else return false
  return true
}
