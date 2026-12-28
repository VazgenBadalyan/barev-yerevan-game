// Aram Street, from the Saryan steps to the square. Measurements here are
// estimates in wall coordinates. One id can cover several pieces of masonry.
// Keep openings for mapped shops, the iron gates and the two courtyard gaps.
import { band, casement, crown, ledge, opening, iron, linen, row, sides } from './amiryanStone.js'
import { ac, gable, lattice, shop } from './amiryanWest.js'

const sand = 0xe2bc8b,
  clay = 0xc07457,
  charcoal = 0x373438,
  pewter = 0x757171,
  bronze = 0x745244,
  glass = 0x76b4bd,
  ash = 0xc7b59b,
  bronzeGlass = 0x9aada7

// Upper windows use flat sashes above the first floors. No separate objects
// or lights, even on the long façades beside Koghbatsi.
function pane(f, x, y, w, h, z, seed, paint = linen, tint = 0xa4b6c4) {
  f.panel(x, y - 0.06, y + h + 0.07, z, w + 0.16, paint, 21)
  f.panel(x, y, y + h, z + 0.018, w, tint, 6 + (seed % 6), 0.72)
  band(f, x, y + h * 0.72, z + 0.039, w, 0.048, paint)
  f.panel(x - w * 0.113, y, y + h, z + 0.041, 0.058, paint, 21)
}
function stack(f, x, start, h, w, n, z, col, seed = 0) {
  const step = (h - start) / n
  for (let j = 0; j < n; j++) {
    const y = start + step * j
    pane(f, x, y + 0.52, w, step * 0.65, z, seed + j, col)
  }
}
function guard(f, x, y, d, w, metal = iron) {
  ledge(f, x, y - 0.11, d + 0.083, w + 0.13, 0.23, d + 0.08, linen, 1)
  for (const h of [0.09, 0.82]) band(f, x, y + h, d, w, 0.053, metal)
  row(Math.ceil(w / 0.23), w, (u) => f.panel(u, y + 0.03, y + 0.83, d, 0.026, metal, 21), x)
  for (const s of sides) ledge(f, x + w * s * 0.491, y + 0.432, d, 0.052, 0.83, d - 0.04, metal)
}
function solidRail(f, x, y, d, w, paint) {
  ledge(f, x, y + 0.29, d, w, 0.88, d - 0.024, paint, 1)
  band(f, x, y + 0.728, d + 0.014, w, 0.045, linen)
  band(f, x, y - 0.09, d + 0.022, w, 0.122, 0x907965)
}
function blocks(f, w, h, col, kind = 1) {
  f.panel(0, -0.17, h, 0.022, w, col, kind, 0.88)
}
function podium(f, w, h, col, kind = 22) {
  f.panel(0, -0.14, h, 0.047, w, col, kind)
  for (let y = 0.47; y < h; y += 0.426) band(f, 0, y, 0.052, w, 0.026, 0x5e4d44)
  ledge(f, 0, h, 0.203, w, 0.116, 0.193, col, 1)
}
function bronzeDoor(f, x, y, width, paint = bronze) {
  ledge(f, x, y / 2, 0.185, width + 0.28, y, 0.16, 0x3e3531)
  f.panel(x, 0.092, y - 0.18, 0.2, width, paint, 21)
  for (const s of sides) {
    const u = x + s * 0.237 * width
    f.panel(u, y * 0.236, y - 0.44, 0.215, width * 0.408, 0x90a4aa, 8, 0.7)
    band(f, u, y * 0.67, 0.24, width * 0.437, 0.06, paint)
    band(f, x + s * 0.095, y * 0.416, 0.25, 0.042, 0.38, 0xe1b578)
  }
}
function westernFlats(id, f, w, h, busy) {
  const low = id === 473366212,
    corner = id === 217848044,
    n = w < 5 ? 1 : w < 14 ? 4 : 5
  const start = low ? 6.1 : 3.85
  blocks(f, w, h, low ? 0xf5dec1 : corner ? 0xedd3cc : 0xf5d7cd, 1)
  podium(f, w, start, low ? 0xa7907c : 0xa38379)
  const count = low ? 3 : 6,
    step = (h - start) / count
  row(n, w, (x, i) => {
    const gate = i === Math.floor(n / 2) && w > 5
    if (!busy(x, 1.1)) {
      if (gate) bronzeDoor(f, x, 2.88, 1.56)
      else if (low) casement(f, x, 1.02, 1.32, 1.48, 0.118, 3, 0xb59175)
      else casement(f, x, 0.74, 1.53, 2.04, 0.105, i)
    }
    if (low) casement(f, x, 3.7, 1.5, 1.76, 0.12, i)
    for (let j = 0; j < count; j++) {
      const y = start + j * step
      const balcony = !low && w > 5 && (i === 1 || i === n - 1) && j < 4 && (i + j) % 4 !== 1
      const attic = j === count - 1 && !low
      if (attic) ledge(f, x, y + step * 0.405, 0.216, w / n - 0.33, step * 0.83, 0.19, 0xb08d78, 22)
      const lo = y + (balcony ? 0.33 : 0.784)
      pane(f, x, lo, attic ? 1.49 : 1.52, balcony ? 2.17 : 1.68, attic ? 0.241 : 0.111, i + 2 * j)
      if (balcony) lattice(f, x, lo - 0.03, 2.36, 0.895, 0x51433b)
      if ((i === 0 || i === 2) && j === 1 && w > 8) ac(f, x + 0.99, y + 0.68, 0.406)
    }
  })
  if (!low) ledge(f, 0, h - step, 0.479, w, 0.295, 0.48, 0x86645d, 22)
  crown(f, 0, h, w, 0xab8473)
}
function roseSteps(f, w, h, busy) {
  blocks(f, w, h, 0xc7a49f, 1)
  podium(f, w, 3.81, 0x99776b)
  row(4, w, (x, i) => {
    if (!busy(x, 1.38)) shop(f, x, 1.29, 13, false, ash)
    for (let j = 0; j < 6; j++) {
      const y = 4.01 + 3.1 * j,
        bal = i === 0 || i === 2
      pane(f, x, y + (bal ? 0.23 : 0.59), 1.52, bal ? 2.25 : 1.81, 0.126, j + i)
      if (bal && j < 5) lattice(f, x, y + 0.18, 2.67, 0.739, j === 0 ? 0xdbc5a2 : iron)
      if (j === 1 && i === 1) ac(f, x + 0.78, y + 0.24)
    }
  })
  ledge(f, 0, 3.59, 1.08, w * 0.73, 0.46, 1.064, 0xb47144, 1)
  row(33, w * 0.73, (x) => band(f, x, 3.578, 1.095, 0.038, 0.44, 0x6a402b))
  crown(f, 0, h, w, 0xcc947d)
}
function diamond(f, k, w, h) {
  if (k !== 0) {
    blocks(f, w, h, 0xf3e4cc)
    for (let y = 0.33; y < 6.5; y += 0.377) band(f, 0, y, 0.082, w, 0.03, 0xa79683)
    if (w > 2.03) stack(f, 0, 3.77, h, Math.min(w - 0.48, 1.9), 13, 0.13, linen, k)
    return
  }
  blocks(f, w, h, 0xf7e4c8)
  podium(f, w, 6.52, 0x74675f)
  row(4, 8.32, (x, i) => pane(f, x, 3.42, 1.44, 2.64, 0.117, i, 0xa9a39b, glass), -1.61)
  bronzeDoor(f, 3.48, 4.37, 3.52, iron)
  ledge(f, 3.48, 4.455, 1.748, 4.33, 0.33, 1.74, charcoal)
  row(12, 3.92, (x) => band(f, x, 4.451, 1.767, 0.132, 0.123, 0xf9dc92), 3.48)
  for (const s of sides) ledge(f, 3.48 + s * 2.115, 2.207, 0.72, 0.18, 4.47, 0.68, 0x4b413e)
  for (let i = 0; i < 3; i++)
    ledge(f, 3.48, 0.05 + i * 0.122, 1.42 - i * 0.26, 4.28, 0.13, 1.33 - i * 0.26, pewter)
  row(3, 6.7, (x, i) => stack(f, x, 6.52, h, 1.315, 12, 0.121, bronze, i), -2.49)
  for (let j = 0; j < 12; j++) {
    const y = 6.52 + ((h - 6.52) * j) / 12
    f.panel(3.117, y, y + 2.94, 0.084, 4.745, 0x574235, 21)
    pane(f, 3.54, y + 0.185, 2.93, 2.36, 0.128, j, bronze, bronzeGlass)
    solidRail(f, 3.099, y + 0.087, 0.792, 5.27, 0xe4ceaa)
  }
}

function glassBase(f, w, h, n, busy) {
  f.panel(0, 0.01, h, 0.044, w, 0x474441, 21)
  row(n, w, (x, i) => {
    if (!busy(x, (w / n) * 0.44)) pane(f, x, 0.1, w / n - 0.27, 3.04, 0.065, i, 0x465054, glass)
    if (h > 4) pane(f, x, 3.61, w / n - 0.27, h - 3.9, 0.065, i + 2, 0x4b5554, glass)
  })
}
function tower82(f, w, h, busy) {
  blocks(f, w, h, 0xd3977f, 1)
  glassBase(f, w, 7, 9, busy)
  for (const t of [-0.44, -0.21, 0.19, 0.447]) ledge(f, t * w, 3.55, 0.52, 1.85, 7.11, 0.5, 0xe5ceab, 1)
  ledge(f, 0, 7.12, 0.553, w, 0.323, 0.53, 0xcbb895, 1)
  row(7, w, (x, i) => {
    for (let j = 0; j < 11; j++) {
      const y = 7.321 + (j * (h - 7.32)) / 11
      if (i === 3 || i === 4 || i === 5) {
        pane(f, x, y + 0.03, w / 7 - 0.19, 2.62, 0.157, j + i, bronze)
        if (i === 4) solidRail(f, x, y + 0.13, 1.09, (w * 3) / 7, 0xe1c59b)
      } else pane(f, x, y + 0.56, w / 7 - 0.62, 2.06, 0.118, j + i, 0x57463f, glass)
    }
  })
  for (const x of [-0.22, 0.36]) ledge(f, x * w, h * 0.5 + 3.64, 0.401, 0.92, h - 7.32, 0.38, 0xc48461, 1)
}
function coffee(f, w, h) {
  blocks(f, w, h, 0x897269, 22)
  for (let y = 0.31; y < h - 0.36; y += 0.387) band(f, 0, y, 0.048, w, 0.024, 0x514442)
  row(4, w - 0.24, (x, i) => {
    for (const y of [4.235, 7.444]) {
      casement(f, x, y, 1.035, 1.971, 0.131, i, linen, 0x999f9a)
      ledge(f, x, y + 2.133, 0.27, 1.48, 0.137, 0.26, ash, 1)
    }
  })
  ledge(f, 0, 6.985, 0.365, w, 0.235, 0.377, 0x61534e, 22)
  lattice(f, w * 0.342, 4.052, 1.968, 1.045, iron)
  crown(f, 0, h, w, 0x74625a, 0.56)
}
function brewery(f, w, h, busy) {
  blocks(f, w, h, 0xe1c39d)
  glassBase(f, w, 7.21, 6, busy)
  for (const r of [-0.489, -0.164, 0.166, 0.489])
    ledge(f, w * r, 3.61, 0.203, 0.394, 7.23, 0.201, 0x62574e, 22)
  ledge(f, 0, 7.291, 0.462, w, 0.257, 0.46, 0xc3ad99)
  for (const s of sides) {
    const x = s * w * 0.237
    for (let j = 0; j < 11; j++) {
      const y = 7.47 + (j * (h - 7.47)) / 11
      f.panel(x, y, y + 2.913, 0.067, 7.642, 0x685246, 21)
      row(3, 7.55, (u, i) => pane(f, u, y + 0.087, 2.24, 2.611, 0.096, j + i, bronze), x)
      if (j < 3) guard(f, x, y + 0.122, 1.423, 7.91, 0xddcaab)
      else solidRail(f, x, y + 0.117, 1.255, 7.98, 0xe7c9a6)
    }
  }
  // Join the buildings over the passage, stepping back to the alignment
  // of No. 70. The floor of the passage is already open in the street data.
  const left = w / 2 - 0.09,
    right = left + 5.93,
    rise = 6.552,
    top = 32.992
  const beam = f.shift((left + right) / 2, -0.83, -0.296)
  ledge(beam, 0, (top + rise) / 2, 0.074, 6.23, top - rise, 5.423, 0xcdad90, 1)
  beam.panel(0, rise, top, -5.359, 6.23, 0xba9e87, 1)
  for (const s of sides) stack(beam, 1.16 * s, rise, top, 1.624, 8, 0.139, bronze, s + 1)
  ledge(beam, 0, rise, 0.225, 6.24, 0.377, 0.28, 0x9b8371)
}
function brick70(f, k, w, h) {
  const front = k === 9
  blocks(f, w, h, 0xe8a684, 1)
  podium(f, w, 3.62, 0x876757)
  row(front ? 4 : 6, w, (x, i) => {
    if (!front && i === 0) bronzeDoor(f, x, 3.31, 2.21, 0x852e28)
    else pane(f, x, 0.641, 2.21, 2.21, 0.086, i, bronze)
    if (front && i === 0) {
      ledge(f, x, h * 0.5 + 1.82, 0.832, 3.79, h - 3.63, 0.828, 0xd3805e, 1)
      stack(f, x, 3.91, h, 1.57, 9, 0.874, 0x644438)
    } else {
      const wide = i % 3 === 1
      if (wide) f.panel(x, 3.63, h, 0.077, w / (front ? 4 : 6), 0xead2ac, 1)
      stack(f, x, 3.64, h, wide ? 2.48 : 1.57, 9, 0.124, wide ? bronze : linen, i)
      if (i % 2) ac(f, x + 1.237, 8.37)
    }
  })
  ledge(f, 0, 3.49, 1.11, w, 0.273, 1.11, 0x7c503e)
}
function silver(f, tall, w, h, busy) {
  const top = 7.11
  if (tall) {
    blocks(f, w, h, 0xe9c59a)
    row(6, w, (x, i) => stack(f, x, top, h, i < 2 ? 2.98 : 1.92, 11, 0.103, i < 2 ? iron : linen, i))
    ledge(f, -w * 0.33, h / 2 + 3.55, 0.279, 6.933, h - top, 0.252, 0x918476, 1)
    row(3, 6.52, (x, i) => stack(f, x, top, h, 1.91, 11, 0.312, 0xa9a79d, i), -w * 0.33)
  }
  glassBase(f, w, top, 9, busy)
  const c = tall ? 0xc8b59a : 0xc3c8c6
  row(4, w - 0.995, (x) => {
    if (!busy(x, 0.44)) {
      ledge(f, x, 3.57, 0.984, 0.763, 7.12, 0.792, c)
      band(f, x - 0.174, 3.57, 0.993, 0.122, 7.12, 0xf2ebdb)
    }
  })
  for (const y of [6.51, 6.88, 7.199]) ledge(f, 0, y, 1.31, w, 0.31, 1.312, c)
}
function tower48(f, k, w, h, busy) {
  const mid = k === 2
  blocks(f, w, h, 0xdca578)
  glassBase(f, w, 6.42, mid ? 6 : 5, busy)
  row(mid ? 4 : 3, w - 1, (x) => ledge(f, x, 3.258, 0.24, 0.753, 6.521, 0.214, 0xd6a375, 1))
  ledge(f, 0, 6.589, 0.926, w, 0.33, 0.916, 0xc38d66)
  if (mid) {
    row(3, w - 0.91, (x, i) => {
      for (const s of sides) stack(f, x + s * 1.32, 6.7, h, 2.1, 13, 0.13, bronze, i)
      for (let j = 3; j < 13; j++) guard(f, x, 6.97 + (j * (h - 6.7)) / 13, 0.915, 5.29, 0x88695a)
    })
    row(28, w, (x) => ledge(f, x, 3.464, 1.421, 0.092, 0.124, 1.393, bronze))
  } else {
    const x = (k === 0 ? 1 : -1) * w * 0.251
    row(5, w, (u, i) => stack(f, u, 6.761, h, w / 5 - 0.763, 13, 0.11, bronze, i))
    for (let j = 0; j < 13; j++) solidRail(f, x, 6.89 + (j * (h - 6.7)) / 13, 1.146, w * 0.454, 0xe9cb9d)
  }
}

function barred(f, x, y, w, h, seed) {
  casement(f, x, y, w, h, 0.126, seed, 0x775e51, 0x7c8a98)
  row(8, w, (u) => f.panel(u, y, y + h, 0.258, 0.034, iron, 21), x)
  for (const t of [0.097, 0.857]) band(f, x, y + h * t, 0.269, w + 0.11, 0.089, iron)
}
function oldHouse(f, w, h) {
  blocks(f, w, h, 0xa19483, 22)
  podium(f, w, 0.62, 0x756254)
  for (let y = 0.697; y < h - 0.6; y += 0.328) band(f, 0, y, 0.055, w, 0.029, 0x5b5048)
  row(8, w - 0.44, (x, i) => {
    const frame = 0x857665
    for (const s of sides) ledge(f, x + s * 0.744, 1.941, 0.217, 0.152, 2.454, 0.179, frame, 1)
    if (i === 3) {
      bronzeDoor(f, x, 2.964, 1.297, 0x8a8776)
      for (const s of sides) band(f, x + s * 1.021, 2.072, 0.263, 0.504, 0.223, 0xae4929)
    } else barred(f, x, 0.859, 1.167, 2.011, i)
    ledge(f, x, 3.092, 0.256, 1.67, 0.192, 0.23, frame, 22)
    ledge(f, x, 0.373, 0.196, 1.664, 0.408, 0.192, frame, 22)
  })
  crown(f, 0, h, w, 0x97816b, 0.557)
  row(23, w, (x) => ledge(f, x, h - 0.547, 0.347, 0.195, 0.251, 0.322, 0x847566, 1))
}
function service(f, w, h, wash) {
  const roof = wash ? 0xaf3329 : 0xc1bdb1
  blocks(f, w, h, wash ? 0xd6b385 : 0xd0b598)
  podium(f, w, 0.433, 0x716051)
  row(wash ? 4 : 6, w, (x, i) => {
    ledge(
      f,
      x,
      1.596,
      0.153,
      w / (wash ? 4 : 6) - 0.226,
      2.918,
      0.133,
      wash && i === 1 ? 0x672f2c : wash ? 0xbda381 : 0xb09576,
    )
    if (wash) {
      for (let y = 0.3; y < 2.78; y += 0.185) band(f, x, y, 0.162, 3.075, 0.02, i === 1 ? 0x83413b : 0xa48465)
      if (i === 0 || i === 1) {
        band(f, x, 1.75, 0.166, 3.186, 1.297, i === 0 ? 0x502d28 : 0x75352f)
        // Small enamel panels. Two lines of faded yellow paint on red.
        for (const y of [1.526, 2.032])
          row(5, 2.506, (u) => band(f, u, y, 0.176, 0.184, 0.219, i === 1 ? 0xffdd68 : 0xe36c3a), x)
      }
    } else if (i % 3 === 0) bronzeDoor(f, x, 2.66, 1.36, 0x833c42)
    else barred(f, x, 1.112, 1.867, 1.317, i)
  })
  const eaves = 3.032
  ledge(f, 0, eaves, 1.082, w + 0.246, 0.174, 1.154, roof)
  row(Math.round(w / 0.21), w, (x, i) => {
    const d = (w / Math.round(w / 0.21)) * 0.5
    f.quad(
      [
        [x - d, eaves, 1.095],
        [x + d, eaves, 1.095],
        [x + d, h + 0.062, -0.19],
        [x - d, h + 0.062, -0.19],
      ],
      21,
      roof,
      null,
      0.72,
    )
    f.quad(
      [
        [x + d - 0.043, eaves, 1.111],
        [x + d, eaves, 1.111],
        [x + d, h + 0.066, -0.15],
        [x + d - 0.043, h + 0.066, -0.15],
      ],
      21,
      i % 3 ? roof : wash ? 0xd1604d : linen,
      null,
      0.53,
    )
  })
}
function groundZero(f, w, h, busy) {
  blocks(f, w, h, 0xf3dcb6)
  row(6, w, (x, i) => {
    if (!busy(x, 0.946)) shop(f, x, 0.929, 12, false, sand)
    if (i > 3) return
    casement(f, x, 4.137, 1.38, 1.974, 0.113, i)
  })
  const x = w * 0.329
  ledge(f, x, 5.56, 0.721, 4.571, 3.723, 0.713, 0xf1d8b2, 1)
  row(3, 4.346, (u, i) => casement(f, u, 4.003, 1.051, 2.251, 0.755, i), x)
  ledge(f, x, 3.652, 0.848, 4.649, 0.192, 0.84, 0xc7ab8c)
  gable(f, x, h - 0.08, 2.976, 1.755, 0xe6c499, 0.921, -0.667)
  opening(f, x, h + 0.057, h + 0.183, 1.038, 0.925, 1.08, 0.153, linen, 0.125)
  for (const s of [-1, 0, 1]) band(f, x + s * 0.378, h + 0.543, 1.016, 0.044, 0.824, linen)
}
function fence(f, w, h) {
  blocks(f, w, h, 0xe7c4ad)
  row(5, w, (x, i) => {
    for (let j = 0; j < 3; j++) pane(f, x, 0.81 + 3.234 * j, 1.531, 1.851, 0.117, i + j, 0xcaaa8f)
    if (i === 2 || i === 3) ac(f, x + 1.137, 5.55)
  })
  ledge(f, 0, 1.064, 0.484, w, 2.143, 0.477, 0xafa398, 22)
  row(7, w, (x) => ledge(f, x, 1.13, 0.589, 0.176, 2.32, 0.438, 0x938881))
  band(f, -2.27, 1.215, 0.538, 3.76, 0.827, 0xc9c5bb)
  band(f, -2.27, 1.39, 0.553, 2.112, 0.106, 0x625453)
  crown(f, 0, h, w, 0xc4a88b)
}
function officeArcade(f, w, h, busy) {
  blocks(f, w, h, 0xe5bd93)
  const n = 7,
    unit = w / n
  row(n, w, (x, i) => {
    if (!busy(x, unit * 0.43)) row(2, unit * 0.836, (a, j) => shop(f, a, 1.077, 13 + j, false, ash), x)
    f.panel(x, 3.382, h - 0.963, 0.058, unit - 0.46, 0x746859, 21)
    for (const s of sides) stack(f, x + s * unit * 0.211, 4.161, h - 1.4, unit * 0.378, 9, 0.098, 0xe0ceb2, i)
    for (const s of sides)
      ledge(f, x + s * unit * 0.494, h * 0.489, 0.633, 0.456, h * 0.978, 0.636, 0xd3a171, 1)
    ledge(f, x, 5.01, 0.419, unit - 0.517, 0.828, 0.418, 0x9c948a)
    opening(f, x, 22.143, 24.231, unit * 0.451, 2.007, 0.718, 0.28, 0xf3cc9b, 0.627)
    pane(f, x, 22.318, 3.629, 2.726, 0.146, i, bronze, 0xadbbc5)
  })
  ledge(f, 0, 26.881, 0.637, w, 0.34, 0.61, 0xbd855d)
  for (const s of sides) ledge(f, s * (w / 2 - 0.74), h * 0.417, 0.797, 1.484, h * 0.834, 0.792, 0xd18b5b, 0)
  row(34, w, (x) => ledge(f, x, h - 0.91, 0.608, 0.241, 1.735, 0.585, 0x725d4a))
}
function hood(f, x, y, r) {
  const pt = (a, d) => [x + r * Math.cos(a), y + 0.78 * r * Math.sin(a), d]
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 12,
      b = ((i + 1) * Math.PI) / 12
    f.quad([pt(a, 0.247), pt(a, 1.364), pt(b, 1.364), pt(b, 0.247)], 21, i % 2 ? 0xbb3927 : 0xd45032)
  }
  band(f, x, y - 0.073, 1.367, 2 * r, 0.147, 0xa62b22)
}
// A shared four-storey corner continues the five-storey Aram frontage.
// The two parts have different footprints and different roof levels.
function redAwnings(f, w, h, n, floors, busy, terrace) {
  blocks(f, w, h, 0xe1b888)
  podium(f, w, 0.473, 0x99715b)
  row(n, w, (x, i) => {
    const r = Math.min(1.316, (w / n) * 0.366)
    if (!busy(x, r + 0.17)) {
      shop(f, x, r, 13 + (i % 3), true, 0xe3bc8e)
      hood(f, x, 2.775, r + 0.048)
    }
    for (const s of sides) {
      const u = x + ((s * w) / n) * 0.205
      for (let j = 0; j < floors - 1; j++) {
        const y = 4.008 + (j * (h - 4.008)) / (floors - 1)
        if (j === floors - 2) opening(f, u, y + 0.241, y + 1.81, 0.579, 0.591, 0.247, 0.146, sand, 0.167)
        pane(f, u, y + 0.326, 0.984, 1.653, 0.152, i + j, 0xc4a281)
        if (s > 0 === (j % 2 === 0) && j < 2) guard(f, u, y + 0.278, 0.667, 1.488, 0x997961)
      }
    }
  })
  ledge(f, 0, 7.165, 0.345, w, 0.225, 0.341, 0xc89365, 1)
  crown(f, 0, h, w, 0xc49269)
  if (terrace)
    row(n - 1, w * 0.922, (x, i) => {
      if (Math.abs(x) < 1.341) return
      const z = 2.3 + (i % 2) * 0.25
      ledge(f, x, 1.38, z, 0.066, 2.76, 0.071, iron)
      const u = (a, r, y) => [x + r * Math.cos(a), y, z + r * Math.sin(a)]
      for (let t = 0; t < 8; t++) {
        const a = (t * Math.PI) / 4,
          b = a + Math.PI / 4
        f.quad(
          [u(a, 0.035, 2.818), u(b, 0.035, 2.818), u(b, 1.648, 2.24), u(a, 1.648, 2.24)],
          21,
          t % 2 ? 0x7299b1 : 0x88adc2,
        )
      }
      ledge(f, x, 0.776, z + 0.624, 1.218, 0.077, 1.335, bronze)
      ledge(f, x, 0.397, z + 0.151, 0.312, 0.77, 0.351, iron)
      for (const s of sides) {
        ledge(f, x + s * 0.89, 0.457, z + 0.163, 0.426, 0.104, 0.507, 0x77442e)
        ledge(f, x + s * 1.079, 0.56, z + 0.163, 0.076, 0.843, 0.507, iron)
      }
    })
}

function koghWall(f, w, h, busy) {
  blocks(f, w, h, 0xd2bc9b)
  glassBase(f, w, 3.48, 10, busy)
  const s = w * 0.239
  for (const side of sides) {
    row(5, 14, (u, i) => stack(f, u, 3.81, h, 2.186, 13, 0.134, bronze, i), s * side)
    for (let j = 0; j < 13; j++) solidRail(f, s * side, 3.95 + (j * (h - 3.81)) / 13, 1.396, 14.868, 0xe7caa3)
  }
  ledge(f, 0, h / 2 + 1.681, 0.325, 3.768, h - 3.367, 0.323, 0x897c70, 1)
  row(13, h - 3.814, (offset, i) => pane(f, 0, h / 2 + offset + 0.739, 1.947, 1.607, 0.39, i, 0x716358))
}

// The museum and concert hall use permanent geometry in the square.
// This is the Aram-facing return of each block, not the main entrance.
// The back of the museum as on "Nalbandyan street, Yerevan 01" (23artashes, 2019, CC BY-SA 4.0):
// pale limestone, almost blank, a line of small windows high up, a few arched ones below.
const pale = 0xdfd5b8
export function museumBlank(f, h) {
  const w = f.width
  f.panel(0, -0.17, h, 0.026, w + 0.03, pale, 34)
  f.panel(0, -0.14, 0.9, 0.05, w + 0.04, 0xa39d8f, 34)
  crown(f, 0, h, w, pale)
  if (w < 8) return
  const low = Math.max(2, Math.round(w / 5.4)),
    high = Math.round(w / 2.1)
  row(low, w, (x, i) => {
    const gate = low > 2 && i === 1
    f.panel(x, gate ? 0.2 : 5, gate ? 2.7 : 6.9, 0.07, gate ? 2.5 : 0.95, gate ? 0x2a2624 : 0x55504a, gate ? 21 : 50)
    for (let j = 0; j < 5; j++) {
      const a = (j * Math.PI) / 5,
        b = a + Math.PI / 5,
        r = gate ? 1.25 : 0.475,
        y = gate ? 2.7 : 6.9
      f.quad([[x + r * Math.cos(a), y + r * Math.sin(a), 0.07], [x + r * Math.cos(b), y + r * Math.sin(b), 0.07], [x, y, 0.07], [x, y, 0.07]], 21, 0x2a2624)
    }
  })
  row(high, w - 1, (x) => f.panel(x, 10.4, 11.6, 0.07, 0.8, 0x4c4743, 50))
}
export function museumRear(f, h, concert) {
  const w = f.width
  if (!concert && w < 40) {
    // Beside the old house: four tall dark windows and two smaller ones over them.
    f.panel(0, -0.17, h, 0.026, w + 0.03, pale, 34)
    f.panel(0, -0.14, 0.9, 0.05, w + 0.04, 0xa39d8f, 34)
    crown(f, 0, h, w, pale)
    row(4, w * 0.62, (x) => f.panel(x, 3.6, 7.4, 0.07, 2, 0x4c4743, 50))
    row(2, w * 0.62, (x, i) => casement(f, x, 9.4, 1.3, 2.1, 0.111, i, bronze))
    return
  }
  blocks(f, w, h, concert ? 0xffe5c6 : pale, concert ? 1 : 34)
  podium(f, w, 0.571, concert ? 0x815e4d : 0xa39d8f, concert ? 22 : 34)
  row(concert ? 4 : 16, w, (x, i) => {
    if (!concert && (i === 6 || i === 7)) {
      bronzeDoor(f, x, 3.936, 2.903, iron)
      if (i === 6) ledge(f, x + w / 32, 4.078, 0.857, w / 8 + 0.515, 0.387, 0.862, 0x71463e)
    } else barred(f, x, 1.011, 1.68, 2.425, i)
    for (let j = 0; j < 2; j++) casement(f, x, 5.214 + j * 4.664, 1.824, 2.414, 0.111, j + i, bronze)
    if (i % 4 === 2 || i === 3) ac(f, x + 1.091, 3.629)
    if (i % 5 === 3) ac(f, x + 0.957, 7.829)
  })
  crown(f, 0, h, w, concert ? 0xc4a999 : pale)
}
export const aramEdges = new Map([
  [217848044, [0]],
  [473366211, [3]],
  [473366212, [0]],
  [1080618411, [2]],
  [473366209, [0, 4, 5, 6, 7, 8]],
  [173302995, [0]],
  [1013315283, [0]],
  [543695164, [7]],
  [543695166, [9, 0]],
  [476054435, [3]],
  [476054437, [0]],
  [464557498, [0, 2, 4]],
  [532825045, [4]],
  [532825046, [2]],
  [532825048, [5]],
  [533016571, [8]],
  [133144295, [0]],
  [133144310, [0]],
  [472037956, [0]],
  [472038311, [0]],
  [475880208, [0, 1]],
])
export function aramElevation(id, k, f, w, h, busy) {
  switch (id) {
    case 217848044:
    case 473366211:
    case 473366212:
      return westernFlats(id, f, w, h, busy)
    case 1080618411:
      return roseSteps(f, w, h, busy)
    case 473366209:
      return diamond(f, k, w, h)
    case 173302995:
      return tower82(f, w, h, busy)
    case 1013315283:
      return coffee(f, w, h)
    case 543695164:
      return brewery(f, w, h, busy)
    case 543695166:
      return brick70(f, k, w, h)
    case 476054435:
    case 476054437:
      return silver(f, id === 476054435, w, h, busy)
    case 464557498:
      return tower48(f, k, w, h, busy)
    case 532825045:
      return oldHouse(f, w, h)
    case 532825046:
    case 532825048:
      return service(f, w, h, id === 532825046)
    case 533016571:
      return koghWall(f, w, h, busy)
    case 133144295:
      return groundZero(f, w, h, busy)
    case 133144310:
      return fence(f, w, h)
    case 472037956:
      return officeArcade(f, w, h, busy)
    case 472038311:
      return redAwnings(f, w, h, 5, 5, busy, true)
    case 475880208:
      return redAwnings(f, w, h, k === 0 ? 3 : 8, 4, busy, k === 0)
  }
}
