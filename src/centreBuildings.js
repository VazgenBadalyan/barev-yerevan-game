import { type } from './amiryanSquare.js'
import { upperNational } from './amiryanPlan.js'
import { holiday, national, nationalWall, hrip } from './amiryanHotels.js'
import { letters, plate, glass, windows, stoneBox } from './stationBuildings.js'
const cream = 0xead5b3,
  rose = 0xc08264,
  bronze = 0x493731,
  black = 0x262223,
  slate = 0x40494d,
  ivory = 0xeee6d6,
  blue = 0x405b70
const sides = [-1, 1]
function bays(n, w, fn) {
  for (let i = 0; i < n; i++) fn(((i + 0.5) / n - 0.5) * w, i)
}
function sash(f, x, base, w, h, d = 0.16, color = cream, i = 0) {
  f.box(color, x, base - 0.048, d, w + 0.31, 0.152, 0.278)
  f.panel(x, base, base + h, d - 0.047, w, 0xb9c4cd, 7 + Math.abs(i % 5), 0.78)
  for (const s of sides) f.box(color, x + s * w * 0.5, base + h * 0.5, d, 0.117, h, 0.129)
  f.box(color, x, base + h, d, w + 0.179, 0.095, 0.146)
}
function entry(f, x, w, h, z, n = 2) {
  f.panel(x, -0.13, h + 0.13, z, w + 0.24, black, 21)
  glass(f, x, 0.05, w, h, z + 0.055, 13, n, bronze)
  for (const s of sides) f.box(0xe5b458, x + s * 0.146, 1.19, z + 0.182, 0.046, 0.763, 0.063)
}
function sill(f, w, y, d, tint) {
  f.box(tint, 0, y, d / 2, w, 0.189, d)
  f.box(tint, 0, y - 0.181, d * 0.37, w, 0.231, d * 0.75)
}
function beam(f, color, x, y, u, v, z, w) {
  f.box(
    color,
    (x + u) / 2,
    (y + v) / 2,
    z,
    Math.hypot(u - x, v - y) + w * 0.57,
    w,
    w,
    Math.atan2(v - y, u - x),
  )
}
// Stone ribs and lintels around the windows of a wall that is one plain box. The
// glass lies on the wall, so it sits as deep as the ribs are thick.
function officeGrid(f, w, n, tint) {
  const lo = 24,
    rise = 3.488,
    deep = 0.17,
    span = (w - 0.9) / n,
    wide = 1.68,
    rib = span - wide
  const strip = (x, a, b, l) => f.panel(x, a, b, deep, l, tint)
  for (let i = 0; i <= n; i++) {
    const x = (i - n / 2) * span,
      edge = i === 0 || i === n,
      l = edge ? rib / 2 + 0.45 : rib,
      u = edge ? x + (i ? 1 : -1) * (0.225 - rib / 4) : x
    strip(u, lo, 49.5, l)
    for (const s of sides) {
      const e = u + (s * l) / 2
      f.quad([[e, lo, 0], [e, lo, deep], [e, 49.5, deep], [e, 49.5, 0]], undefined, tint, null, 0.8)
    }
  }
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * span
    for (let k = 0; k <= 7; k++) {
      const a = k ? 24.61 + (k - 1) * rise + 2.135 : lo,
        b = k < 7 ? 24.61 + k * rise : 49.5
      strip(x, a, b, wide)
      if (k) f.quad([[x - wide / 2, a, 0], [x + wide / 2, a, 0], [x + wide / 2, a, deep], [x - wide / 2, a, deep]], 21, 0x8d8475, null, 0.7)
      if (k < 7) {
        f.quad([[x - wide / 2, b, deep], [x + wide / 2, b, deep], [x + wide / 2, b, 0], [x - wide / 2, b, 0]], undefined, tint)
        f.panel(x, b, b + 2.135, 0.03, wide, 0x4d5154, 50)
      }
    }
  }
}
// The wrought tree in the central arch branches on both sides of the
// joint between the old banks. Clip its outer twigs to the round head.
function kamar(f, t) {
  const limestone = 0xede3d1
  stoneBox(f, 0, 0, 0.13, 59.38, 23.98, 0.31, limestone)
  for (const s of sides) {
    const g = f.shift(s * 19.72, 0.33),
      tone = s < 0 ? 0x987961 : 0x705746
    stoneBox(g, 0, -1, 0.154, 19.95, 15.72, 0.353, tone)
    for (let j = 0; j < 14; j++) g.box(tone, 0, 0.16 + j * 0.507, 0.413, 19.94, 0.45, 0.178)
    bays(5, 19.22, (x, j) => {
      t.arch(g, x, 0.38, 3.97, 1.24, 0.56, tone)
      sash(g, x, 8.588, 1.92, 3.42, 0.55, 0xb4967e, j)
      g.box(tone, x, 12.4, 0.711, 2.73, 0.287, 0.531)
      if (j % 2 === 0) t.rail(g, x, 8.41, 1.011, 2.66)
    })
    for (const y of [6.95, 13.64, 14.45]) sill(g, 20.17, y, 0.918, tone)
  }
  bays(23, 58.67, (x, j) => {
    if (Math.abs(x) > 8.52) sash(f, x, 19.91, 1.19, 2.91, 0.401, limestone, j)
  })
  sill(f, 59.48, 23.88, 0.692, ivory)
  stoneBox(f, 0, 23.87, -10.33, 46.4, 25.66, 20.21, limestone)
  for (let k = 0; k < 7; k++)
    bays(16, 45, (x, i) => sash(f, x, 24.61 + k * 3.488, 1.68, 2.135, -0.068, limestone, k + i))
  // The offices behind look over the lower wings on all four sides.
  officeGrid(f.shift(0, -20.45, Math.PI), 46.4, 16, limestone)
  for (const s of sides) officeGrid(f.shift(s * 23.21, -10.33, (-s * Math.PI) / 2), 20.21, 7, limestone)
  t.arch(f, 0, 0.02, 12.24, 8.23, 0.479, ivory, blue)
  const top = (x) => 12.24 + Math.sqrt(Math.max(0, 8.23 ** 2 - x * x))
  for (let i = -6; i <= 6; i++) {
    const x = i * 1.254,
      y = top(x)
    f.box(slate, x, y / 2, 0.618, 0.101, y, 0.124)
  }
  for (let y = 3.4; y < 20.4; y += 2.43) {
    const a = y < 12.24 ? 8.18 : Math.sqrt(8.23 ** 2 - (y - 12.24) ** 2)
    f.box(slate, 0, y, 0.601, a * 2, 0.105, 0.102)
  }
  entry(f, 0, 4.619, 3.179, 0.751, 4)
  const limb = (x, y, a, l, d, n) => {
    const u = Math.min(8.01, Math.max(-8.01, x + Math.sin(a) * l)),
      v = Math.min(top(u) - 0.24, y + Math.cos(a) * l)
    if (v <= y + 0.08) return
    beam(f, black, x, y, u, v, 0.998, d)
    if (n > 0) {
      limb(u, v, a * 0.75 - 0.393, l * 0.811, d * 0.667, n - 1)
      limb(u, v, a * 0.71 + 0.514, l * 0.817, d * 0.724, n - 1)
    }
  }
  for (let i = 0; i < 5; i++) limb(-5.7 + i * 0.484, 0, -0.39 + i * 0.278, 4.64 + i * 0.24, 0.48, 6)
  letters(f, 3.45, 4.21, 0.945, 4.34, 0.659, 'KAMAR')
}
function bank(f, t) {
  const wall = 0xd8c9b0
  stoneBox(f, 0, -0.7, 0.063, 51.35, 19.96, 0.17, wall)
  bays(15, 49.93, (x, j) => {
    if (Math.abs(j - 7) === 5) {
      stoneBox(f, x, -0.15, 0.459, 5.047, 20.184, 0.874, wall)
      entry(f, x, 2.301, 3.927, 0.962)
      f.box(bronze, x, 4.3, 1.47, 3.64, 0.286, 1.45)
      t.rosette(f, x, 5.73, 1.061, 0.629)
      for (let k = 0; k < 3; k++) sash(f, x, 7.2 + k * 3.447, 1.43, 2.33, 1.061, cream, k)
      for (let k = -1; k <= 1; k++) sash(f, x + k * 1.326, 17.58, 0.792, 1.552, 1.066, wall)
      if (j > 7) t.tricolor(f, x, 20.13, 0.436, 2.161)
    } else {
      for (let k = 0; k < 4; k++) sash(f, x, 1.242 + 3.573 * k, 1.453, 2.348, 0.217, ivory, j + k)
      if (j >= 3 && j <= 11) sash(f, x, 15.37, 1.517, 1.977, 0.21, cream)
    }
  })
  bays(8, 26.64, (x) => {
    stoneBox(f, x, 0.93, 0.436, 0.845, 12.439, 0.753, wall)
    for (const y of [1.22, 12.94]) f.box(cream, x, y, 0.563, 1.148, 0.587, 0.933)
  })
  for (const y of [0.93, 13.75, 17.84, 19.15]) sill(f, 51.47, y, 0.876, wall)
  letters(f, 0, 14.495, 0.893, 23.662, 0.836, 'ՀԱՅԱՍՏԱՆԻ  ԿԵՆՏՐՈՆԱԿԱՆ  ԲԱՆԿ', '#5f4a37')
}
// The parent footprint spans the whole site. Drawing a solid wall to
// the height of the flats would bury the atrium and the stepped wings.
// Only the entrance wing needs this custom shell. The rear is assembled
// from the ten independently streamed pieces and their own roof decks.
function piazza(f, outline) {
  const apricot = 0xe0ab82,
    frame = 0x292930,
    glazing = 0x536879
  const top = 17.19
  outline(
    top,
    apricot,
    (e, w, h) => {
      if (Math.abs(e.z) < 0.17 && Math.cos(e.dir) > 0.99) return
      if (w > 6) windows(e, w, h, 5, apricot)
    },
    473074147,
  )
  for (const s of sides) {
    const wing = f.shift(16.892 * s, 0.153)
    bays(3, 15.9, (x) => glass(wing, x, 0.265, 4.16, 3.883, 0.044, 10, 3, frame))
    bays(6, 15.9, (x, i) => {
      for (let floor = 0; floor < 4; floor++) {
        const lo = 4.774 + floor * 3.048
        wing.panel(x, lo, lo + 2.689, 0.042, 1.246, frame, 21)
        wing.panel(x, lo + 0.08, lo + 2.581, 0.071, 1.073, 0x8ba0aa, 7 + ((i + floor) % 4), 0.7)
      }
    })
    for (let k = 0; k < 5; k++) wing.box(0xc08760, 0, 4.418 + k * 3.117, 0.034, 16.122, 0.056, 0.133)
    wing.box(0xc28a6d, 0, 0.112, 0.081, 16.09, 0.211, 0.244)
  }
  // Paired stairs, glazed lobbies and the recessed doors above the landing.
  f.panel(0, 0, top, 0.153, 17.683, frame, 21)
  for (const s of sides) {
    glass(f, s * 6.325, 0.039, 4.901, 3.056, 0.36, 9, 4, frame)
    glass(f, s * 6.325, 3.219, 4.901, 2.986, 0.585, 10, 3, frame)
    f.box(frame, s * 6.325, 3.116, 0.442, 5, 0.245, 0.578)
    for (let j = 0; j < 10; j++) {
      const d = 2.1 - j * 0.176
      f.box(0x827971, s * 1.847, j * 0.177 + 0.081, 0.1 + d * 0.5, 3.377, 0.181, d)
      for (const k of sides) {
        const x = s * 1.847 + k * 1.667
        if (j % 3 === 0) f.box(black, x, 0.646 + j * 0.177, 0.1 + d, 0.061, 1.038, 0.063)
        f.box(0x8f643b, x, 1.136 + j * 0.177, 0.1 + d, 0.118, 0.126, 0.194)
      }
    }
  }
  const landing = 9 * 0.177 + 0.081 + 0.181 * 0.5
  glass(f, 0, landing, 7.21, 6.11 - landing, 0.292, 10, 6, frame)
  f.box(frame, 0, landing + 2.64, 0.365, 7.21, 0.128, 0.16)
  for (const s of sides) f.box(0xe5b458, s * 0.146, landing + 1.16, 0.431, 0.046, 0.763, 0.063)
  // Keep the mirrored transoms continuous across the front.
  for (let k = 0; k < 3; k++) {
    const y = 6.298 + 3.59 * k,
      w = 17.759 + 1.989 * k,
      d = 0.921 + 0.336 * k
    f.box(frame, 0, y, 0.5 * d, w, 0.306, d)
    f.panel(0, y + 0.12, y + 3.52, d - 0.01, w, glazing, 21)
    glass(f, 0, y + 0.188, w - 0.089, 3.266, d + 0.042, 10 - k, 13 + k * 2, frame)
    for (const s of sides) f.box(frame, w * 0.5 * s, y + 1.786, 0.5 * d, 0.119, 3.588, d + 0.062)
  }
  f.box(frame, 0, top, 1, 21.91, 0.193, 1.461)
  plate(f, 0, 6.38, 1.037, 9.823, 0.515, 'PIAZZA   GRANDE')
  // Angular glass bays on the tall end of the block.
  const rear = f.shift(-0.886, -72.861, Math.PI)
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 5.186
    for (const side of sides) {
      const g = rear.shift(x + side * 1.289, 1.044, -side * 0.523)
      for (let j = 0; j < 3; j++) {
        const y = 19.916 + j * 3.244
        glass(g, 0, y, 2.979, 3.107, 0.133, 9 + ((i + j) % 2), 2, black)
        g.box(frame, 0, y - 0.017, 0.165, 3.002, 0.192, 0.245)
      }
      g.box(frame, 0, 29.61, 0.178, 3.041, 0.185, 0.257)
    }
    rear.box(frame, x, 19.882, 1, 5.194, 0.163, 2.01)
    rear.box(frame, x, 29.69, 1, 5.194, 0.117, 2.01)
  }
}
function office(f, t) {
  bays(11, 56, (x, j) => {
    t.arch(f, x, 0.08, 3.149, 2.149, 0.288, rose)
    for (let k = 0; k < 3; k++) {
      const y = 6.979 + k * 3.175
      glass(f, x, y, 3.052, 2.617, 0.336, 8 + (j % 3), 3, bronze)
      if (j % 3 === 1) {
        const g = f.shift(x, 1.076)
        for (const s of sides)
          g.shift(s * 1.735, -0.403, -s * 0.92).panel(0, y - 0.22, y + 2.979, 0.125, 1.24, 0xdbcac0, 1)
        glass(g, 0, y, 2.78, 2.917, 0.126, 9, 3, slate)
        g.box(cream, 0, y - 0.134, 0.087, 2.843, 0.27, 0.326)
      }
    }
  })
  entry(f, 0, 3.9, 3.24, 0.414, 4)
  sill(f, 56.61, 6.318, 1.073, 0xd29a7c)
  sill(f, 56.61, 16.87, 1.576, cream)
  letters(f, 0, 5.919, 1.136, 18.17, 0.637, 'ՀՀ  ԳԼԽԱՎՈՐ  ԴԱՏԱԽԱԶՈՒԹՅՈՒՆ')
  t.tricolor(f, 0, 17.1, -0.212, 2.219)
}
function paronyan(f, t) {
  const stone = 0xe7d8c1
  bays(4, 26.37, (x, j) => {
    t.arch(f, x, 4.476, 12.38, 2.34, 0.319, stone, 0x304558)
    t.arch(f, x, 4.46, 7.937, 2.084, 0.413, stone, 0x293445)
    for (const s of sides) f.box(bronze, x + s * 1.011, 9.43, 0.479, 0.067, 9.904, 0.091)
    f.box(cream, x, 10.344, 0.607, 4.74, 0.211, 0.519)
    entry(f, x, 3.78, 3.588, 0.262, 4)
  })
  for (const s of sides) {
    for (let j = 0; j < 3; j++) sash(f, s * 15.55, 1.44 + 4.157 * j, 1.684, 2.753, 0.191, cream, j)
    plate(f, s * 11.472, 2.013, 0.548, 1.86, 2.978, 'Թ Ա Տ Ր Ո Ն', '#792d24')
  }
  bays(5, 32.96, (x) => stoneBox(f, x, 0, 0.69, 0.586, 4.065, 1.287, 0xa17760))
  sill(f, 28.17, 4.147, 2.109, 0x705442)
  letters(f, 0, 4.59, 2.087, 24, 0.754, 'ՀԱԿՈԲ  ՊԱՐՈՆՅԱՆԻ  ԱՆՎԱՆ  ԹԱՏՐՈՆ')
  sill(f, 36, 16.789, 0.77, stone)
}
function ministry(f, t) {
  const wall = 0xe5ddd1
  stoneBox(f, 0, -1, 0.096, 34, 30.8, 0.212, wall)
  bays(13, 33, (x, j) => {
    if (j > 3 && j < 9) return
    const high = Math.abs(j - 6) === 5
    glass(f, x, 1.047, 1.326, 19.33, 0.273, 10, 2, slate)
    for (let k = 0; k < 5; k++) f.box(wall, x, 4.13 + k * 3.4, 0.341, 1.574, 0.69, 0.155)
    sash(f, x, 22.47, 1.275, 5.989, 0.307, wall, j)
    if (high) {
      const g = f.shift(x, 0)
      stoneBox(g, 0, 20.91, -1.525, 5.795, 12.41, 4.11, wall)
      bays(3, 5.36, (u) => {
        for (let k = 0; k < 2; k++) sash(g, u, 22.53 + 6.7 * k, 0.896, k ? 2.944 : 5.479, 0.671, wall)
      })
      sill(g, 6.145, 33.15, 1.142, ivory)
    }
  })
  t.arch(f, 0, 0.1, 11.69, 5.788, 0.532, ivory, 0x554b47)
  for (let j = -2; j <= 2; j++) glass(f, j * 1.944, 0.1, 1.898, 10.758, 0.611, 10, 2)
  entry(f, 0, 4.6, 4.093, 0.789, 4)
  bays(5, 12.526, (x, j) => sash(f, x, 22.53, 1.304, 5.644, 0.288, wall, j))
  for (const y of [20.971, 29.35]) sill(f, 34.245, y, 0.858, wall)
  t.tricolor(f, 0, 29.82, -0.793, 2.693)
  t.rosette(f, 0, 19.25, 0.561, 1.034)
}
function congress(f, t) {
  const clay = 0xb25d3c
  stoneBox(f, 0, -1, 0.086, 56.45, 21.14, 0.193, clay)
  bays(17, 56, (x, j) => {
    if ([3, 4, 12, 13].includes(j)) {
      glass(f, x, 0.05, 3.346, 20.09, 0.334, 10, 3, blue)
      for (let k = 1; k <= 6; k++) f.box(blue, x, k * 3.174, 0.47, 3.376, 0.179, 0.106)
    } else {
      for (let k = 0; k < 5; k++) {
        const y = 3.882 + k * 3.069
        if (k === 4) t.arch(f, x, y, y + 1.193, 1.038, 0.261, rose)
        else sash(f, x, y, 2.03, 1.766, 0.247, rose, j + k)
      }
      glass(f, x, 0.074, 2.805, 3.04, 0.267, 12, 3)
    }
  })
  entry(f, 0, 4.611, 3.077, 0.558, 4)
  f.box(slate, 0, 3.339, 1.712, 11.381, 0.298, 3.624)
  letters(f, 0, 3.737, 3.541, 8.696, 0.696, 'BEST WESTERN   CONGRESS')
  sill(f, 56.83, 19.969, 0.82, clay)
}
function sund(f, t) {
  const red = 0xa8573e
  bays(20, 41, (x, j) => {
    const height = 19.27 - 0.008 * x * x
    glass(f, x, 1.07, 2.057, height - 1.07, 0.208, j % 4 === 1 ? 9 : 10, 2, slate)
    for (let k = 1; k < 5; k++) f.box(black, x, 1.07 + k * 2.779, 0.377, 2.1, 0.121, 0.174)
  })
  for (const s of sides) {
    stoneBox(f, 23.355 * s, -0.24, 0.48, 5.753, 17.34, 1.051, 0xab6b51)
    for (let i = 0; i < 7; i++) f.box(rose, (20.78 + i * 0.821) * s, 8.737, 1.171, 0.38, 16.659, 0.654)
  }
  const roof = (x) => 19.65 - 0.0073 * x * x
  for (let j = -12; j < 12; j++) {
    const a = j * 2.066,
      b = a + 2.066
    f.quad(
      [
        [a, roof(a), -4],
        [b, roof(b), -4],
        [b, roof(b), 4.479],
        [a, roof(a), 4.479],
      ],
      21,
      black,
    )
    for (const z of [4.441, -3.844]) beam(f, slate, a, roof(a), b, roof(b), z, 0.523)
  }
  stoneBox(f, 0, 4.987, 1.019, 24.271, 3.292, 2.078, red)
  for (const s of sides) {
    stoneBox(f, s * 9.138, 1.064, 1.019, 6, 4.031, 2.078, red)
    t.rosette(f, s * 9.173, 3.129, 2.138, 1.424)
  }
  bays(6, 12.21, (x) => glass(f, x, 1.218, 1.968, 3.727, 0.479, 13, 2, ivory))
  letters(f, 0, 6.474, 2.132, 20.483, 0.833, 'Գ. ՍՈՒՆԴՈՒԿՅԱՆԻ  ԱՆՎԱՆ  ԱԶԳԱՅԻՆ  ԹԱՏՐՈՆ')
  f.box(0x91817b, 0, 0.578, 1.046, 43.82, 1.157, 2.119)
  t.flight(f, 43.82, 2.094, 0, 1.158, 7, 0.436)
}
function ararat(f, t) {
  const grey = 0x716b5e
  stoneBox(f, 0, -0.5, 0.09, 29.77, 12.511, 0.204, grey)
  bays(6, 19.55, (x, j) => {
    for (let i = 0; i < 2; i++) sash(f, x - 4.956, 4.587 + 3.827 * i, 1.429, 2.379, 0.252, 0xa69c86, j)
    t.arch(f, x - 4.956, 0.08, 2.441, 1.122, 0.26, grey)
  })
  const lobby = f.shift(9.891, 0)
  glass(lobby, 0, 0.023, 9.834, 12.324, 0.242, 10, 6, slate)
  for (let j = 1; j < 6; j++) lobby.box(slate, 0, j * 2.048, 0.342, 9.84, 0.073, 0.127)
  stoneBox(lobby, 0, -0.34, 0.647, 6.772, 7.528, 0.657, 0x845344)
  t.portal(lobby, 0, 0.014, 3.211, 1.936, 1.074, 0xb37151, false)
  t.rosette(lobby, 0, 6.342, 1.127, 0.475)
  letters(lobby, 0, 5.69, 1.116, 5.629, 0.574, 'ARARAT   HOTEL')
  lobby.box(black, 0, 3.013, 1.281, 4.699, 0.164, 1.92)
}
function double(f) {
  // Continuous mullions follow the curved sequence of mapped wall edges.
  f.box(slate, 0, 3.56, 1.599, 13.464, 0.39, 3.479)
  entry(f, 0, 5.34, 3.12, 0.436, 4)
  letters(f, 0, 4.158, 3.08, 10.743, 0.82, 'DoubleTree  by Hilton')
}
function doubleSkin(e, w, h, t) {
  const front = Math.cos(e.dir) > 0.24
  if (!front) {
    windows(e, w, h, 14, cream)
    return
  }
  const n = Math.max(1, Math.round(w / 1.342))
  glass(e, 0, 0.004, w, 4.074, 0.116, 10, n, slate)
  stoneBox(e, 0, 4.113, 0.242, w, 5.321, 0.559, cream)
  bays(Math.max(1, Math.round(w / 3.591)), w, (x, i) =>
    sash(e, x, 5.175, Math.min(w * 0.57, 1.647), 3.067, 0.61, ivory, i),
  )
  e.panel(0, 9.49, h, 0.069, w, 0x1c527b, 21)
  bays(n, w, (x, j) => {
    e.panel(x, 9.67, h - 0.16, 0.122, w / n - 0.065, j % 3 === 1 ? 0x6c9eb5 : 0x467da1, 10, 0.89)
    e.box(blue, x - (w / n) * 0.49, (h + 9.48) / 2, 0.158, 0.048, h - 9.48, 0.081)
  })
  for (let j = 0; j < 12; j++) {
    const y = 9.48 + j * 3.31
    e.box(blue, 0, y, 0.189, w, 0.123, 0.125)
    if (e.x < -6.4 && e.x > -15.6) {
      e.box(cream, 0, y, 0.732, 3.673, 0.196, 1.579)
      t.rail(e, 0, y, 1.49, 3.685)
    }
  }
}
function republica(f, t) {
  for (const s of sides)
    bays(2, 6.35, (x, j) => {
      for (let k = 0; k < 9; k++) {
        const u = x + s * 7.27,
          y = 3.864 + 3.184 * k
        sash(f, u, y, 1.974, 2.413, 0.262, cream, j + k)
        t.rail(f, u, y - 0.079, 0.539, 2.381)
      }
    })
  // A folded blue-glass stair wall and the louvred dining terrace
  // frame the entrance in the lane behind No. 7.
  f.panel(4.43, 0, 33.3, 0.661, 5.826, 0x6288b7, 29)
  for (const s of sides) {
    f.box(black, 4.43 + 2.96 * s, 16.63, 0.469, 0.216, 33.36, 1.01)
    f.box(slate, 4.43 + 1.042 * s, 16.63, 0.701, 0.058, 33.36, 0.173)
  }
  for (let j = 0; j < 20; j++) f.box(slate, 4.43, 3.351 + 1.526 * j, 0.731, 5.784, 0.046, 0.086)
  entry(f, 4.433, 3.017, 2.973, 0.885)
  f.box(black, 4.433, 3.143, 1.938, 4.06, 0.165, 2.436)
  for (const s of sides) {
    const a = f.shift(4.434 + 4.358 * s, 2.471)
    a.panel(0, 0.06, 3.25, -0.166, 4.093, 0xb39b87, 12, 0.52)
    for (let j = 0; j < 26; j++) a.box(0x453f39, 0, 0.133 + 0.125 * j, 0, 4.375, 0.078, 0.106)
    for (const v of sides) {
      a.box(black, v * 2.168, 1.675, -1.198, 0.089, 3.289, 2.438)
      a.box(0x74563a, v * 1.212, 1.307, 0.153, 0.791, 0.218, 0.311)
      for (let i = 0; i < 5; i++)
        a.box(
          [0x617b3f, 0x9f3534, 0xfad761, 0x738948, 0xd4af71][i],
          v * 1.212 + 0.131 * (i - 2),
          1.494 + 0.042 * Math.cos(i),
          0.162,
          0.143,
          0.177,
          0.165,
        )
    }
    type(a, 0, 2.652, 0.088, 3.482, 0.822, 'Republica', '#fff6e7', 'H O T E L    Y E R E V A N')
  }
}
function paris(f, t) {
  const wall = 0xe1c9a7
  for (let k = 0; k < 10; k++) {
    const y = 4.42 + k * 3.479
    bays(9, 30.49, (x, j) => {
      if (k > 4 && k < 9 && j >= 2 && j <= 6) {
        if (k === 5) {
          t.arch(f, x, y - 0.29, y + 10.911, 1.242, 0.421, wall, blue)
          for (let l = 0; l < 4; l++) t.rail(f, x, y - 0.336 + l * 3.151, 0.617, 2.682)
        }
      } else {
        sash(f, x, y, 1.765, 2.421, 0.223, wall, k + j)
        if (k === 1 || k === 3) t.rail(f, x, y - 0.09, 0.551, 2.273)
      }
    })
  }
  for (const y of [3.779, 10.718, 20.886, 35.471, 39.286]) sill(f, 30.798, y, 0.736, ivory)
  bays(7, 30.77, (x) => glass(f, x, 0.172, 3.813, 3.245, 0.213, 13, 4))
  entry(f, 0, 4.128, 3.124, 0.334, 4)
  f.box(black, 0, 3.416, 1.226, 15.771, 0.318, 2.566)
  letters(f, 0, 3.971, 2.535, 10.22, 0.881, 'PARIS   HOTEL', '#ffe5a0')
  t.tricolor(f, 0, 5.19, 0.744, 1.69)
}
const designs = {
  kamar,
  bank,
  office,
  paronyan,
  congress,
  sund,
  ararat,
  double,
  ministry,
  holiday,
  national,
  republica,
  hrip,
  paris,
}
const colors = {
  kamar: 0xbba088,
  bank: 0xd9cab6,
  piazza: 0xc8936c,
  paronyan: ivory,
  congress: 0xaf583e,
  ararat: 0x827565,
  ministry: ivory,
  holiday: 0xcdae96,
  national: 0xdcc0a1,
  republica: 0xb78e75,
  hrip: 0xe0d4be,
  paris: cream,
}
export const centreDraw = (q, t) => (f, outline) => {
  const tint = colors[q.key] || rose
  if (q.key === 'piazza') return piazza(f, outline)
  if (q.key === 'national') {
    outline(upperNational.base, tint, (e, w, h) => {
      if (Math.abs(e.z) < 0.17 && Math.cos(e.dir) > 0.99) return
      if (e.x < -29 && e.z > -4.4) return nationalWall(e, w, true)
      windows(e, w, h, 7, tint)
    })
    outline(
      q.height,
      0xcfb8a5,
      (e, w, h) => {
        const n = Math.floor(w / 3.41)
        bays(n, w, (x, j) => {
          for (let k = 0; k < 5; k++)
            sash(e, x, upperNational.base + 0.6 + k * 2.759, 1.61, 1.739, 0.115, cream, k + j)
        })
      },
      q.id,
      null,
      upperNational,
    )
    return national(f)
  }
  // Kamar's street wall is lower than the rear office block.
  outline(q.key === 'kamar' ? 23.94 : q.height, tint, (e, w, h) => {
    if (q.key === 'double') return doubleSkin(e, w, h, t)
    if (Math.abs(e.z) < 0.17 && Math.cos(e.dir) > 0.99) return
    windows(e, w, h, Math.max(1, Math.round(h / 3.851)), tint)
  })
  designs[q.key](f, t)
}
