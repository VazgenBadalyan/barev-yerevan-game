import { drawEntries, wallEntries } from './entrances.js'
import { arch, sash, rail, avenueWall, glassBalcony, aircon } from './prospectWalls.js'
import { dressWall } from './frontDress.js'

const ivory = 0xe5ddd0,
  metal = 0x41474a,
  glass = 0x9eacb6,
  pale = 0xe5c7a4

// Vertical strip joining two points in the wall's local horizontal plane.
function strip(f, x, z, u, d, y, t, colour, kind = 21) {
  f.quad(
    [
      [x, y, z],
      [u, y, d],
      [u, t, d],
      [x, t, z],
    ],
    kind,
    colour,
  )
}
function curtain(q, f, add, sign, top, base, grade, blocked) {
  const folded = q.feature === 'folded',
    w = f.width,
    half = w / 2
  const n = q.sides[q.front].length,
    edge = folded ? 0.29 : 1.15
  const bay = (w - 2 * edge) / n,
    deck = base + (folded ? 3.67 : 5.89)
  const rows = q.floors - (folded ? 1 : 2),
    step = (top - deck - (folded ? 0.16 : 1.28)) / rows
  const rim = folded ? 0xbbb7aa : 0xd4914d
  for (const s of [-1, 1]) {
    add(s * (half - edge / 2), (deck + top) / 2, 0.39, edge, top - deck + 0.57, 0.81, rim)
    add(s * (half - 0.09), (deck + top) / 2, 0.52, 0.19, top - deck + 1, 1.096, rim)
  }
  if (!folded) {
    f.panel(0, deck - 0.04, top, 0.053, w - 0.33, 0x1e3859, 21)
    for (const y of [deck, top - 0.578]) {
      add(0, y, 0.26, w - 0.237, 1.172, 0.524, rim)
      add(0, y + 0.633, 0.34, w - 0.108, 0.103, 0.731, 0xa57248)
    }
  }
  for (let i = 0; i < n; i++) {
    const l = -half + edge + i * bay,
      r = l + bay,
      x = (l + r) / 2
    // A sawtooth cross-section changes the reflected street from pane to pane.
    const peak = l + bay * 0.79
    const profile = folded
      ? [
          [l, 0.114],
          [peak, 1.085],
          [r, 0.114],
        ]
      : [
          [l, 0.1],
          [r, 0.1],
        ]
    for (let j = 1; j < profile.length; j++) {
      const [a, d] = profile[j - 1],
        [b, e] = profile[j]
      const colour = folded
        ? j === 1
          ? 0x526584
          : 0x24354c
        : [0x4377aa, 0x609dbc, 0x538bbb, 0x4879a3][i % 4]
      for (let floor = 0; floor < rows; floor++) {
        const y = deck + step * floor,
          t = y + step
        const h = y + (folded ? 0.51 : 0.882)
        const lit = (i * 11 + floor * 13 + i * floor) % 17 < 4
        strip(f, a, d, b, e, y, h, folded ? 0x605f62 : 0x254b73)
        strip(f, a, d, b, e, h, t, colour, lit ? 28.2 : 28)
        if (folded) {
          strip(f, a, d + 0.065, b, e + 0.065, y - 0.042, y + 0.152, 0xbab5ac)
          strip(f, a, d + 0.023, b, e + 0.023, t - 0.363, t - 0.301, metal)
        }
      }
      if (folded) {
        strip(f, a, d, b, e, top - 0.181, top + 0.212, ivory)
        f.quad(
          [
            [a, top + 0.212, d],
            [b, top + 0.212, e],
            [b, top + 0.212, 0],
            [a, top + 0.212, 0],
          ],
          21,
          0x847d70,
        )
        add(a, (deck + top) * 0.5, d + 0.022, 0.136, top - deck + 0.49, 0.218, j === 1 ? metal : ivory)
      } else {
        for (const u of [l, x]) f.panel(u, deck + 0.51, top - 1.2, 0.163, 0.058, 0x2f4968, 21)
      }
    }
  }
  // The shop survey is painted separately. Leave every occupied span clear.
  const low = Math.min(grade(-half), grade(half)) - 0.5
  f.panel(0, low, deck, 0.032, w, 0x40352f, 21)
  const count = folded ? n : n / 2
  for (let i = 0; i < count; i++) {
    const span = w / count,
      x = (i + 0.5 - count / 2) * span,
      y = grade(x)
    if (blocked(x, span * 0.43)) continue
    if (!folded && i === Math.floor(count / 2)) continue
    sash(
      f,
      x,
      y + 0.128,
      span - 0.46,
      Math.min(3.17, deck - y - 0.43),
      0.072,
      metal,
      0x858b8d,
      folded ? (i % 2 ? 13 : 16) : 9,
    )
    if (!folded) {
      add(x - span * 0.5 + 0.136, (y + deck) / 2, 0.22, 0.272, deck - y, 0.451, 0xbd8346)
      if (deck - y > 4.34) sash(f, x, deck - 1.68, span - 0.48, 1.03, 0.08, metal, 0x66869d, 8)
    }
  }
  if (!folded) {
    const y = grade(0)
    add(0, deck - 1.973, 0.22, w, 0.895, 0.498, 0xc9894e)
    for (const s of [-1, 1]) {
      sash(f, s * 0.917, y + 0.06, 1.764, 2.938, 0.117, metal, 0x94a4b8, 8)
      add(s * 0.18, y + 1.22, 0.262, 0.04, 0.722, 0.105, 0xe3b36d)
      f.quad(
        [
          [0, y + 3.926, 0.12],
          [3.14 * s, y + 3.14, 0.12],
          [3.14 * s, y + 3.14, 2.337],
          [0, y + 3.926, 2.337],
        ],
        21,
        0x895a3c,
      )
      add(s * 1.556, y + 3.517, 2.32, 3.24, 0.137, 0.16, 0xe6af78, -s * 0.244)
    }
    sign(1, 0, y + 2.903, 0.266, 3.3, 0.523)
  }
}

// The Anatomy Building turns the corner across five short chords. End
// columns are shared between adjacent bays and taper under the capital.
function column(f, x, z, lo, hi) {
  const rings = [
    [lo, 0.537],
    [lo + 0.35, 0.537],
    [lo + 0.48, 0.417],
    [hi - 0.47, 0.347],
    [hi - 0.283, 0.504],
    [hi, 0.504],
  ]
  const point = (i, [y, r]) => [x + Math.sin((i * Math.PI) / 8) * r, y, z + Math.cos((i * Math.PI) / 8) * r]
  for (let j = 1; j < rings.length; j++) {
    for (let i = 0; i < 16; i++)
      f.quad(
        [point(i, rings[j - 1]), point(i + 1, rings[j - 1]), point(i + 1, rings[j]), point(i, rings[j])],
        21,
        j === 1 ? 0xc0b8a6 : 0xf4ebdb,
      )
  }
}
function anatomy(q, k, f, add, top, base, grade, blocked) {
  const w = f.width,
    arc = k >= 1 && k <= 5
  const spans = arc ? 1 : Math.max(1, Math.round(w / 3.43)),
    bay = w / spans
  const low = Math.min(grade(-w / 2), grade(w / 2)) - 0.28
  const ledge = base + 1.72
  f.panel(0, low, ledge, 0.044, w, 0xbfab96, 1)
  if (arc) {
    const bulge = (w * w) / 82
    for (let i = 0; i < 10; i++) {
      const at = (j) => [(j / 10 - 0.5) * w, 0.06 + bulge * (1 - (j / 5 - 1) ** 2)]
      const [a, d] = at(i),
        [b, e] = at(i + 1)
      strip(f, a, d, b, e, ledge - 0.04, top, 0xc47b67)
      for (const [y, h, z, col] of [
        [ledge, 0.246, 1.26, 0xd6c5ae],
        [top - 1.17, 0.686, 1.375, ivory],
        [top - 0.48, 0.247, 1.56, 0xf5eee1],
        [top - 0.21, 0.24, 1.615, 0x6e392a],
      ]) {
        const l = a * (1 + z / 8.48),
          r = b * (1 + z / 8.48)
        strip(f, l, d + z, r, e + z, y, y + h, col)
        f.quad(
          [
            [a, y, d],
            [l, y, d + z],
            [r, y, e + z],
            [b, y, e],
          ],
          21,
          0x988271,
        )
        f.quad(
          [
            [a, y + h, 0],
            [b, y + h, 0],
            [r, y + h, e + z],
            [l, y + h, d + z],
          ],
          21,
          col,
        )
      }
    }
    column(f, -w / 2, 1.04, ledge + 0.14, top - 1.145)
    if (k === 5) column(f, w / 2, 1.04, ledge + 0.14, top - 1.145)
  } else {
    add(0, top - 0.254, 0.21, w + 0.08, 0.3, 0.513, 0x804837)
    add(0, top - 0.49, 0.14, w, 0.121, 0.34, 0xd4bfad)
    add(0, ledge, 0.098, w, 0.176, 0.267, ivory)
  }
  for (let i = 0; i < spans; i++) {
    const x = (i + 0.5 - spans / 2) * bay,
      d = arc ? (w * w) / 82 + 0.087 : 0.072
    const width = arc ? Math.min(2.54, bay * 0.559) : Math.min(1.79, bay * 0.58)
    if (!blocked(x, width * 0.52)) {
      sash(f, x, base + 0.36, width, 0.938, 0.076, ivory, 0xc9c7c2, 8)
      sash(f, x, ledge + 0.336, width, 2.19, d, ivory, 0x838880, 9)
      if (arc) sash(f, x, ledge + 2.941, width, 0.751, d, ivory, glass, 8)
    }
    sash(f, x, top - 4.429, width, 2.671, d, ivory, glass, 8)
    for (const s of [-1, 1])
      f.panel(x + width * s * 0.237, top - 4.4, top - 1.779, d + 0.079, 0.05, ivory, 21)
    for (let r = 1; r < 4; r++)
      f.panel(x, top - 4.431 + r * 0.662, top - 4.38 + r * 0.662, d + 0.078, width, ivory, 21)
    add(x, top - 4.51, d, width + 0.285, 0.139, 0.347, ivory)
  }
}

// Bridge the two surveyed rings without adding a collider to the lane.
function gateway(q, f, add, top, grade) {
  const gap = 7.77,
    x = -(f.width + gap) / 2,
    foot = grade(x),
    spring = foot + 2.34,
    depth = 14.7
  arch(f, x, spring, 3.81, 3.55, 0.146, depth, 0.315, 0x996f5e, top)
  for (const s of [-1, 1]) {
    add(x + s * 3.867, foot + 1.16, 0.156, 0.252, 2.47, 0.44, 0x79544b)
    add(x + s * 3.91, spring, 0.184, 0.48, 0.205, 0.493, 0xb48f6a)
  }
  add(x, top, -depth * 0.5 + 0.146, gap + 0.2, 0.173, depth + 0.08, 0x806457)
  add(x, top - 0.19, 0.162, gap + 0.187, 0.322, 0.5, 0xa28262)
  for (const d of [2, 7.2, 12.4]) {
    add(x, foot + 5.762, -d, 0.28, 0.214, 0.851, metal)
    add(x, foot + 5.659, -d, 0.23, 0.106, 0.734, 0xffdfae)
  }
  for (const s of [-1, 1]) {
    const u = x + s * gap * 0.25
    for (let i = 0; i < 3; i++) {
      const y = top - (3 - i) * 3.42
      sash(f, u, y + 0.401, 1.572, 2.06, 0.178, ivory, glass)
      sash(f, u, y + 0.401, 1.384, 2.12, 0.19 - depth, ivory, glass)
      if (i === 1) rail(add, u, y + 0.165, 2.678, 0.893)
    }
  }
}
function arcade(f, add, x, y, top, bay) {
  const spring = top - 2.041
  arch(f, x, spring, bay * 0.404, 1.168, 0.238, 0, 0.226, 0xc19b7a)
  for (const s of [-1, 1]) {
    const u = x + s * bay * 0.437
    add(u, (y + spring) / 2, 0.174, 0.212, spring - y, 0.343, 0x996552)
    add(u, spring, 0.21, 0.362, 0.162, 0.44, 0xc39972)
  }
  add(x, y, 0.245, bay, 0.161, 0.529, 0xaf7a61)
}
function cornice(q, f, add, top, base) {
  const w = f.width,
    step = (top - base) / q.floors
  add(0, top - 0.199, 0.276, w + 0.08, 0.194, 0.653, 0xb08667)
  add(0, top - 0.42, 0.164, w, 0.165, 0.403, 0x674539)
  const teeth = Math.floor(w / 0.46)
  for (let i = 0; i < teeth; i++)
    add(w * ((i + 0.5) / teeth - 0.5), top - 0.605, 0.145, 0.178, 0.244, 0.32, 0xb88b6a)
  if (q.feature === 'gateway' || q.id === 217838523) {
    const n = q.feature === 'gateway' ? (q.bridge ? 4 : 3) : q.sides[q.front].length
    const b = w / n
    for (let i = 0; i < n; i++) arcade(f, add, (i + 0.5 - n / 2) * b, top - step * 2, top, b)
    if (q.bridge) {
      const x = -(w + 7.77) / 2
      for (const s of [-1, 1]) arcade(f, add, x + s * 1.9425, top - step * 2, top, 3.885)
    }
  }
}
function academic(q, f, add, top, base, grade, blocked) {
  const w = f.width,
    n = q.sides[q.front].length,
    bay = w / n,
    high = q.feature === 'lyceum'
  const bottom = Math.min(grade(-w / 2), grade(w / 2)) - 0.2
  const split = base + (high ? 2.81 : 3.412)
  f.panel(0, bottom, split, 0.04, w, high ? 0xd8bb89 : 0x9d7b65, 1)
  add(0, split - 0.151, 0.14, w, 0.183, 0.302, pale)
  add(0, top - 0.13, 0.23, w + 0.34, 0.196, 0.535, 0x8b644d)
  add(0, top - 0.335, 0.15, w + 0.22, 0.195, 0.372, 0xe4b889)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * bay,
      foot = grade(x)
    if (!blocked(x, bay * 0.392)) {
      if (i === Math.floor(n / 2) && !high) {
        for (const s of [-1, 1]) sash(f, x + s * 0.617, foot + 0.16, 1.16, 2.71, 0.11, metal, glass, 9)
        add(x, foot + 2.986, 0.783, bay, 0.237, 1.655, 0x6c4936)
      } else sash(f, x, foot + 0.587, bay * 0.548, Math.min(2.1, split - foot - 1.07), 0.096, ivory, glass)
    }
    if (high) {
      const bow = q.sides[q.front][i] === 'a'
      const head = top - (bow ? 2.02 : 1.416)
      sash(f, x, split + 0.586, 1.483, 1.638, 0.106, ivory, glass)
      sash(f, x, top - 4.492, 1.634, head - top + 4.475, 0.116, ivory, glass, 8)
      if (bow) {
        arch(f, x, head, 0.833, 0.816, 0.172, 0, 0.177, 0xf2d094)
        f.panel(x, head - 0.16, head + 0.818, 0.195, 0.063, ivory, 21)
      }
      add(x, top - 4.636, 0.164, 2, 0.197, 0.38, pale)
    } else {
      const step = (top - split) / (q.floors - 1)
      for (let j = 0; j < q.floors - 1; j++) {
        const y = split + j * step
        if (q.sides[q.front][i] === 'p')
          for (const s of [-1, 1])
            sash(f, x + s * 0.646, y + 0.551, 1.133, step - 1.12, 0.077, ivory, glass, 8)
        else sash(f, x, y + 0.551, 1.843, step - 1.12, 0.079, ivory, glass, 8)
      }
      if (i % 3 === 0)
        add(x - bay * 0.455, (top + split) / 2, 0.133, 0.387, top - split - 0.42, 0.313, 0xb98a6c)
    }
  }
}
function laboratory(q, f, add, top, base, grade, blocked) {
  const w = f.width,
    n = q.sides[q.front].length,
    span = w / n
  const mezz = base + 3.627,
    step = (top - mezz) / (q.floors - 1)
  for (let i = 0; i < n; i++) {
    const x = span * (i + 0.5 - n / 2)
    const y = grade(x)
    const sill = 2.82 * Math.floor((y - base + 0.89) / 2.82) + base + 1.44
    const foot = Math.min(mezz - 2.035, Math.max(y + 0.838, sill))
    // The cladding steps at the road grade while the upper fins stay level.
    f.panel(x, y - 0.638, mezz, 0.043, span, 0xc8c4b2, 21)
    if (!blocked(x, span * 0.428)) {
      sash(f, x, foot, span - 0.356, 1.616, 0.088, metal, glass, 8)
      if (mezz - foot > 4.42) sash(f, x, mezz - 2.129, span - 0.162, 1.878, 0.117, metal, 0x766f69, 9)
      for (let r = 0; r < 4; r++) {
        const u = span * ((r + 0.5) / 4 - 0.5)
        f.panel(
          x + u,
          y + 0.054,
          foot - 0.08,
          0.072,
          span / 4 - 0.044,
          (i + 3 * r) % 7 === 1 ? 0xd7812e : 0x959790,
          21,
        )
        f.panel(
          x + u,
          foot + 1.72,
          mezz - 0.174,
          0.076,
          span / 4 - 0.048,
          (i + 5 * r) % 9 < 2 ? 0xe49d4a : 0xa8a598,
          21,
        )
      }
    }
    for (let j = 0; j < q.floors - 1; j++) {
      const b = mezz + j * step
      sash(
        f,
        x,
        b + 0.266,
        span - 0.382,
        step - 1.079,
        0.07,
        j === 0 ? metal : ivory,
        0xb3b5ab,
        j === 0 ? 9 : 8,
      )
      f.panel(x, b + step - 0.726, b + step - 0.103, 0.106, span - 0.25, 0xd4c6b7, 21)
    }
    add(x - span / 2, (mezz + top) / 2, 0.286, 0.275, top - mezz, 0.6, 0xae875e)
  }
  add(0, mezz, 0.368, w, 0.256, 0.816, 0x5e4a39)
  add(0, top - 0.04, 0.297, w + 0.04, 0.133, 0.607, 0xc3b092)
}

function university(f, add, sign, top, base, grade, blocked) {
  const w = f.width,
    step = (top - base) / 5
  for (let i = 0; i < 9; i++) {
    const x = ((i - 4) * w) / 9,
      d = 0.142 + 1.46 * (1 - ((i - 4) / 4) ** 2)
    const y = grade(x)
    add(x, (top + y) / 2, d / 2, w / 9 + 0.003, top - y + 0.052, d, 0xd9be96)
    for (let j = 0; j < 5; j++) {
      if (j === 0 && (blocked(x, 1.23) || Math.abs(i - 4) < 2)) continue
      sash(f, x, base + j * step + 0.511, 1.371, step - 1.25, d + 0.025, metal, glass, 9)
      if (j === 2 && i % 2) aircon(f, add, x + 0.954, base + j * step + 0.36, d)
    }
    add(x, top - 0.16, d * 0.5, w / 9 + 0.06, 0.316, d + 0.342, 0xb5926a)
  }
  const y = grade(0)
  f.panel(0, y, base + step, 1.64, 8.73, 0x422e25, 21)
  for (let i = -2; i <= 2; i++) sash(f, i * 1.43, y + 0.114, 1.32, 3.28, 1.686, metal, 0x7d786d, 8)
  sign(0, 0, base + step - 0.385, 1.814, 8.62, 0.887)
}
function housing(q, f, add, top, base, grade, blocked) {
  const w = f.width,
    plan = q.sides[q.front],
    n = plan.length,
    bay = w / n,
    step = (top - base) / q.floors
  add(0, top - 0.082, 0.543, w + 0.838, 0.207, 1.468, 0x5c5147)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * bay,
      foot = grade(x)
    f.panel(x, foot - 0.566, base + step, 0.042, bay, 0x876959, 22)
    if (!blocked(x, bay * 0.452)) {
      sash(f, x, foot + 0.213, bay * 0.815, 2.278, 0.076, metal, glass, 12 + (i % 7))
      if (base - foot > 1.63) sash(f, x, base + 0.827, bay * 0.536, 1.689, 0.071, ivory, glass)
    }
    for (let j = 1; j < q.floors; j++) {
      const b = base + j * step,
        r = (i * 3 + j * 7 + i * j + q.id) % 13
      if ('le'.includes(plan[i]) || r === 4) {
        const closed = plan[i] === 'e' ? r > 1 : r > 5
        if (!closed) sash(f, x, b + 0.283, bay * 0.69, step - 0.798, 0.09, ivory, glass)
        glassBalcony(f, add, x, b, bay - 0.196, step, closed)
        if (closed && r > 9)
          f.panel(x, b + 0.09, b + 0.703, 0.932, bay - 0.277, r === 10 ? 0x964f42 : 0xe6dcc9, 21)
      } else {
        const count = plan[i] === 'p' ? 2 : 1
        for (let t = 0; t < count; t++) {
          sash(
            f,
            x + (t - (count - 1) * 0.5) * bay * 0.336,
            b + 0.572,
            count === 2 ? bay * 0.309 : bay * 0.563,
            step - 1.199,
            0.081,
            r >= 3 ? ivory : metal,
            glass,
            r % 2 ? 7 : 8,
          )
        }
        if (r === 1 || r === 7) aircon(f, add, x + bay * 0.357, b + 0.394, 0.121)
      }
    }
  }
}
// Heratsi 6 has shop glazing down to the sidewalk and a continuous
// stone band above it. Shorter shop bays follow the change in grade.
function heratsiShops(q, f, add, top, base, grade, blocked) {
  const w = f.width,
    plan = q.sides[q.front],
    bay = w / plan.length
  const lintel = base + 3.11
  f.panel(0, Math.min(grade(-w / 2), grade(w / 2)) - 0.5, lintel, 0.054, w, 0x7e7163, 27)
  f.panel(0, lintel, top, 0.041, w, 0x978d7b, 27)
  for (let i = 0; i < plan.length; i++) {
    const x = (i + 0.5 - plan.length / 2) * bay,
      y = grade(x)
    if (!blocked(x, bay * 0.442)) {
      const height = Math.min(2.74, lintel - y - 0.34)
      sash(f, x, y + 0.11, bay - 0.48, height, 0.106, 0x443c31, 0xb7ad9b, i % 3 === 0 ? 15 : 18)
      add(x, y + height + 0.232, 0.257, bay - 0.37, 0.224, 0.565, i === 1 ? 0x974734 : 0x69665b)
      if (lintel - y > 4.1) f.panel(x, y + height + 0.473, lintel - 0.118, 0.132, bay - 0.56, 0x57564e, 9)
    }
    for (let j = 0; j < 2; j++) {
      const y = lintel + (top - lintel) * j * 0.5
      const pair = plan[i] === 'p'
      for (const t of pair ? [-1, 1] : [0])
        sash(f, x + 0.748 * t, y + 0.62, pair ? 1.09 : 1.44, 1.997, 0.083, i % 3 ? ivory : metal, glass, 9)
      if ((i + j * 3) % 5 === 1) aircon(f, add, x - 1.57, y + 0.44, 0.125)
    }
  }
  for (const y of [lintel, top - 0.323]) add(0, y, 0.144, w, 0.214, 0.338, 0x716457)
  add(0, top - 0.064, 0.264, w + 0.28, 0.103, 0.611, 0x463e36)
}

function upperTerraces(q, f, add, top, base, grade, blocked) {
  const w = f.width,
    step = (top - base) / q.floors
  const split = top - 2 * step
  f.panel(0, Math.min(grade(-w / 2), grade(w / 2)) - 0.41, top, 0.056, w, 0xb29778, 1)
  for (let i = 0; i < 6; i++) {
    const x = ((i - 2.5) * w) / 6
    if (!blocked(x, w / 13)) {
      const y = grade(x)
      sash(f, x, y + 0.387, w / 6 - 0.294, 2.361, 0.099, metal, glass, 9)
    }
    if (i >= 2 && i <= 3)
      for (let j = 1; j < q.floors - 2; j++) {
        const b = base + j * step
        sash(f, x, b + 0.568, 1.57, 1.743, 0.098, ivory, glass, 9)
        if (j === 2 || j === 4) aircon(f, add, x + 1.083, b + 0.534, 0.108)
      }
    for (const j of [0, 1]) {
      const y = split + step * j
      sash(f, x, y + 0.264, w / 6 - 0.354, 2.214, 0.102, metal, glass, 9)
      if (i < 2 || i >= 4) glassBalcony(f, add, x, y, w / 6 - 0.055, step, j === 0 && i === 1)
    }
  }
  for (const y of [split, split + step, top - 0.15]) {
    add(0, y, 0.603, w + 0.293, 0.261, 1.49, 0x745742)
    add(0, y + 0.139, 0.698, w + 0.43, 0.151, 1.633, 0xb19879)
  }
  for (const s of [-1, 1]) add(w * 0.473 * s, top - step, 0.568, 0.268, 2 * step, 1.32, 0xb29574)
}

// Koryun 6. The front loses four metres towards the junction. The
// exposed plinth carries an extra band of glass along the downhill end.
function roundedShops(q, k, f, add, top, base, grade, blocked) {
  const w = f.width,
    n = q.sides[k].length,
    bay = w / n,
    step = (top - base) / q.floors
  const ledge = base + step
  f.panel(0, Math.min(grade(-w / 2), grade(w / 2)) - 0.314, ledge, 0.023, w, 0xb08670, 1)
  for (let i = 0; i < n; i++) {
    const x = bay * (i + 0.5 - n / 2),
      y = grade(x)
    const span = bay * 0.85
    if (!blocked(x, span * 0.51)) {
      sash(f, x, y + 0.237, span, 3.12, 0.077, metal, glass, k === 0 ? 14 + (i % 4) : 9)
      add(x, y + 3.47, 0.19, span + 0.12, 0.232, 0.469, 0x443436)
    }
    if (ledge - y > 5.4) sash(f, x, ledge - 1.822, span, 1.473, 0.101, metal, 0x949ca6, 9)
  }
  if (k === 0) {
    cornice(q, f, add, top, base)
    return
  }
  for (const y of [ledge, top - step]) {
    const depth = k === 1 ? 1.14 : 0.69,
      segments = 20
    let u = -w / 2,
      d = 0.32
    for (let i = 1; i <= segments; i++) {
      const v = w * (i / segments - 0.5),
        e = 0.32 + depth * Math.sin((i * Math.PI) / segments)
      strip(f, u, d, v, e, y - 0.287, y + 0.039, 0xb18362)
      strip(f, u, d, v, e, y + 0.811, y + 0.941, 0xd3af88)
      for (const vY of [y - 0.286, y + 0.035])
        f.quad(
          [
            [u, vY, 0],
            [v, vY, 0],
            [v, vY, e],
            [u, vY, d],
          ],
          21,
          0xb18770,
        )
      add(v, y + 0.427, e, 0.117, 0.824, 0.116, 0xba8b63)
      u = v
      d = e
    }
  }
  for (const s of [-1, 1]) {
    add(s * w * 0.451, top - 2 * step, 0.199, 0.399, 4 * step - 0.34, 0.5, 0x985850)
    add(s * w * 0.45, top - 0.372, 0.266, 0.699, 0.221, 0.66, pale)
  }
  add(0, top - 0.163, 0.322, w + 0.347, 0.271, 0.768, 0x7b4b39)
}

export function campusWall(...args) {
  return dressWall(drawCampusWall, args)
}
function drawCampusWall(q, p, k, f, add, sign, top, base, grade, occupied) {
  const primary = q.front === k,
    feature = q.feature
  const entries = wallEntries(p, k, occupied)
  const blocked = (x, r) => occupied(x, r) || entries.some((a) => Math.abs(a.offset - x) < r + 1)
  if (primary && q.id === 424419106) heratsiShops(q, f, add, top, base, grade, blocked)
  else if (primary && feature === 'cap') upperTerraces(q, f, add, top, base, grade, blocked)
  else if (feature === 'anatomy') {
    // Two full teaching floors above the exposed lower windows.
    anatomy(q, k, f, add, top, base - 1.08, grade, blocked)
  } else if (feature === 'gateway' && k === (q.bridge ? 0 : 2)) {
    add(0, base + 2.354, 0.082, f.width, 0.135, 0.177, 0x544238)
  } else if (primary && feature === 'lab') laboratory(q, f, add, top, base, grade, blocked)
  else if (primary && feature === 'university') university(f, add, sign, top, base, grade, blocked)
  else if (primary && feature === 'stack') housing(q, f, add, top, base, grade, blocked)
  else if (primary && (feature === 'mirror' || feature === 'folded'))
    curtain(q, f, add, sign, top, base, grade, blocked)
  else if (primary && (feature === 'college' || feature === 'lyceum'))
    academic(q, f, add, top, base, grade, blocked)
  else {
    if (q.id === 173938868 && k <= 2) {
      roundedShops(q, k, f, add, top, base, grade, blocked)
      // Draw only the upper apartments with the shared window pattern.
      const full = () => true
      return avenueWall(q, p, k, f, add, sign, top, base, grade, full)
    }
    if (q.id === 173938865 && k >= 1 && k <= 4) {
      add(0, top - 0.356, 0.741, f.width + 0.13, 0.846, 1.624, 0xbf106b)
      add(0, top - 0.784, 0.789, f.width + 0.17, 0.086, 1.704, 0xff87bc)
    }
    if (primary && feature === 'setback') {
      const y = top - (2 * (top - base)) / q.floors
      f.panel(0, y, top, 0.039, f.width, 0xd2a462, 1)
      add(0, y, 0.232, f.width, 0.285, 0.539, 0x724838)
      add(0, top - 0.196, 0.134, f.width, 0.184, 0.275, pale)
    }
    if (primary && feature === 'gateway' && q.bridge) gateway(q, f, add, top, grade)
    if (primary && (feature === 'gateway' || feature === 'crown')) cornice(q, f, add, top, base)
    return avenueWall(q, p, k, f, add, sign, top, base, grade, occupied)
  }
  drawEntries(entries, f, add, grade, top)
}
