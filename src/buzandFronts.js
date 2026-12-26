// Pavstos Buzand, facing the road. Dimensions in metres. Observations
// and the individual reference views live in the Buzand walk.
import { band, balustrade, casement, crown, opening, ledge, row, sides, linen, iron } from './amiryanStone.js'
import { ac } from './amiryanWest.js'
import { ribbon, ground, loggia, apron } from './saryanFronts.js'
const ochre = 0xbd9369,
  dust = 0x9d816b,
  ash = 0x62534c,
  rust = 0x794732,
  cream = 0xe0c4a4
export const openBuzand = (id) => id === 1063692913
function bars(f, x, y, w, h, z, color = iron, n = 9) {
  row(n, w, (u) => f.panel(u, y, y + h, z, 0.033, color, 21), x)
  for (const t of [0.176, 0.77]) band(f, x, y + h * t, z + 0.015, w, 0.057, color)
}
function lintel(f, x, lo, hi, w, color, z = 0.232) {
  for (const s of sides) {
    ledge(f, x + s * (w / 2 + 0.098), (lo + hi) / 2, z, 0.189, hi - lo, z - 0.023, color, 1)
    f.quad(
      [
        [x, hi + 0.219, z],
        [x + s * (w / 2 + 0.383), hi + 0.219, z],
        [x, hi + 0.629, z],
        [x, hi + 0.629, z],
      ],
      1,
      color,
    )
  }
  ledge(f, x, lo - 0.093, z + 0.108, w + 0.768, 0.184, 0.32, color)
  ledge(f, x, hi + 0.114, z + 0.153, w + 0.882, 0.228, 0.378, color)
}

// A decorative pattern on the basement. Break the large blocks of colour
// at the small windows so the bars and stone reveals stay readable.
function paint(f, x, w, n) {
  const colors = [0x24768b, 0x9fbcc9, 0xb96d47, 0xe0aa53, 0x645575, 0xc6bbb5, 0x3b677f, 0x673933]
  const p = (a, b) => [x + a * w, b, 0.049]
  const a = p(-0.5, 0.03),
    b = p(0.5, 0.03),
    c = p(0.5, 1.624),
    d = p(-0.5, 1.624),
    m = p(0.27 * Math.sin(n * 6.4), 0.745 + 0.374 * Math.sin(5 * n))
  const pts = [a, b, c, d, a]
  for (let j = 0; j < 4; j++) f.quad([pts[j], pts[j + 1], m, m], 21, colors[(n * 3 + j * 5) % 8], null, 0.81)
  f.quad(
    [p(-0.5, 0.46), p(0.5, 1.53), p(0.5, 1.417), p(-0.5, 0.31)].map(([u, y]) => [u, y, 0.068]),
    21,
    0xa9b8ba,
  )
}
function shellFace(b, k, f, w, h) {
  if (k) {
    const n = k === 2 ? 13 : 8
    row(n, w, (x, i) => {
      const high = h - (i === 0 || i === n - 1 ? 0 : 0.22 * (1 + ((i * 5 + k) % 7)) + 0.36)
      ledge(
        f,
        x,
        (high - 0.474) / 2,
        0.025,
        w / n + 0.002,
        high + 0.474,
        0.48,
        i % 5 === 0 ? 0x94715e : 0x9b856e,
        22,
      )
    })
    return
  }
  const count = 5,
    span = w / count
  const base = 2.49,
    hi = 5.3
  // The wall is built around actual voids. Give the reveals enough
  // thickness for an oblique view, including the exposed rear surface.
  function stone(x, l, t, width, tone) {
    ledge(f, x, (l + t) / 2, 0.024, width, t - l, 0.54, tone, 1)
    f.panel(x, l, t, -0.521, width, 0x806b58, 22)
  }
  stone(0, -0.47, base, w, 0x93705d)
  row(count, w, (x, i) => {
    const a = 1.424,
      cap = h - 0.037
    for (const s of sides) stone(x + (s * (span + a)) / 4, base, hi, (span - a) / 2, dust)
    stone(x, hi, cap, span, dust)
    lintel(f, x, base, hi, a, 0xc19872)
    bars(f, x, base, a, hi - base, -0.132, rust, 8)
    if (i % 2 === 1) {
      const u = x - a / 2
      f.quad(
        [
          [u, base, -0.229],
          [u + 0.114, base, -0.229],
          [u + a, hi, -0.331],
          [u + a - 0.113, hi, -0.331],
        ],
        22,
        ash,
      )
    }
    row(4, span, (u, j) => paint(f, u, span / 4, i * 4 + j), x)
    if (i !== 4) {
      opening(f, x, 0.124, 1.063, 0.602, 0.135, 0.217, 0.143, 0xae8972, 0.132)
      bars(f, x, 0.126, 1.172, 0.934, 0.194, rust, 6)
    }
    ledge(f, x, cap - 0.186, 0.34, span, 0.351, 0.51, 0x836c5d)
    ledge(f, x, cap - 0.493, 0.277, span, 0.144, 0.31, 0xc8a484)
    row(9, span, (u) => band(f, u, cap - 0.377, 0.35, 0.217, 0.212, 0xad8567))
  })
  for (const s of sides) {
    const u = s * (w / 2 - 0.352)
    ledge(f, u, h * 0.538, 0.255, 0.651, h * 0.611, 0.27, dust, 1)
    for (let j = 0; j < 10; j++) band(f, u, 1.84 + j * 0.457, 0.281, 0.677, 0.036, ash)
  }
  ledge(f, 0, 1.765, 0.281, w, 0.181, 0.459, 0xd1b190)
  // A low rubble floor and the remnants of the cross walls. No collision
  // changes. There is no public route into either of these courtyards.
  ledge(f, 0, 0.146, -0.52, w - 0.522, 0.282, 9.74, 0x54453c, 22)
  for (let j = 0; j < 34; j++) {
    const x = (w - 3.2) * 0.473 * Math.sin(j * 2.75),
      z = -0.96 - ((j * 3.81) % 7)
    ledge(
      f,
      x,
      0.371 + (j % 3) * 0.141,
      z,
      1.41 + 0.37 * Math.sin(j),
      0.61,
      0.66 + (j % 4) * 0.374,
      [ash, dust, 0x87766a, 0x736357][j % 4],
      22,
    )
  }
  for (const s of sides) {
    const x = s * w * 0.209
    ledge(f, x, 1.8, -0.47, 0.33, 3.555, 8.92, 0x8d7665, 22)
    ledge(f, x, 4.169, -3.53, 0.33, 1.22, 3.734, dust, 22)
    ledge(f, x, 2.861, -5.99, w * 0.407, 0.295, 0.275, ash, 22)
  }
}
// Buzand 28 after "28 Pavstos Buzand Street - 2021-12-04.jpg" (Wikimedia Commons,
// CC0): one high floor of red-brown tuff over a plinth. Three narrow windows with flat
// arches on the left, on the right a big barred window over a door of rusty steel,
// between them the grey relief of a man who lived here. The front cuts its own openings.
const tuff = 0xa1685a,
  tuffLight = 0xb27a68,
  tuffDark = 0x7f5247
function senior(b, k, f, w, h) {
  if (k) return seniorSide(f, k, w, h)
  const face = 0.2,
    back = 0.015,
    crownAt = h - 0.62,
    split = w * 0.19 // where the deep joints begin
  const windows = [-0.359, -0.166, 0.031].map((u) => ({ x: u * w, w: 1.18, lo: 2.86, hi: 5.02, rise: 0.17 }))
  const big = { x: 0.331 * w, w: 2.12, lo: 3.04, hi: 5.36, rise: 0.24 }
  const door = { x: 0.331 * w, w: 2.12, lo: 0, hi: 2.66, rise: 0 }
  const wall = (l, r, lo, hi) => {
    // Left of the joints smooth blocks, right of them deep courses.
    if (l < split) f.panel((l + Math.min(r, split)) / 2, lo, hi, face, Math.min(r, split) - l, tuff, 32)
    if (r > split) f.panel((Math.max(l, split) + r) / 2, lo, hi, face, r - Math.max(l, split), tuff, 40)
  }
  const holes = [...windows, big],
    rows = [-w / 2, ...holes.flatMap((q) => [q.x - q.w / 2, q.x + q.w / 2]), w / 2]
  for (let i = 0; i < rows.length; i += 2) wall(rows[i], rows[i + 1], -0.5, crownAt)
  for (const q of holes) {
    const l = q.x - q.w / 2,
      r = q.x + q.w / 2,
      n = 8
    if (q === big) {
      wall(l, r, door.hi, q.lo)
    } else wall(l, r, -0.5, q.lo)
    const y = (t) => q.hi - q.rise * (2 * t - 1) ** 2
    for (let i = 0; i < n; i++) {
      const s = i / n,
        t = (i + 1) / n,
        a = l + q.w * s,
        c = l + q.w * t
      f.quad([[a, y(s), face], [c, y(t), face], [c, crownAt, face], [a, crownAt, face]], 32, tuff, null, 0.97)
      f.quad([[a, y(s), back], [c, y(t), back], [c, y(t), face], [a, y(s), face]], 21, tuffDark, null, 0.8)
      // The hood of flat stones follows the arch.
      if (q !== big) {
        const out = (v) => l - 0.14 + (q.w + 0.28) * v
        f.quad([[out(s), y(s) + 0.12, face + 0.07], [out(t), y(t) + 0.12, face + 0.07], [out(t), y(t) + 0.3, face + 0.07], [out(s), y(s) + 0.3, face + 0.07]], 21, tuffLight)
        f.quad([[out(s), y(s) + 0.12, face], [out(t), y(t) + 0.12, face], [out(t), y(t) + 0.12, face + 0.07], [out(s), y(s) + 0.12, face + 0.07]], 21, tuffDark, null, 0.8)
      }
    }
    for (const u of [l, r]) f.quad([[u, q.lo, back], [u, q.lo, face], [u, q.hi - q.rise, face], [u, q.hi - q.rise, back]], 21, 0xb9ab97, null, 0.9)
    f.quad([[l, q.lo, face], [r, q.lo, face], [r, q.lo, back], [l, q.lo, back]], 21, tuffLight)
    if (q === big) f.panel(q.x, q.lo, q.hi, back, q.w, 0x8d8677, 52)
    else {
      f.panel(q.x, q.lo, q.hi, back, q.w, 0xd6cdbd, 49)
      // White bars before the lower two thirds only.
      row(5, q.w, (u) => f.panel(u, q.lo + 0.05, q.lo + 1.42, back + 0.05, 0.022, 0xcfc8ba, 21), q.x)
      for (let i = 1; i < 5; i++) band(f, q.x, q.lo + i * 0.32, back + 0.055, q.w - 0.06, 0.02, 0xcfc8ba)
    }
  }
  // The door: a steel leaf with a small light over it, a sheet of steel beside it.
  const l = door.x - door.w / 2
  for (const u of [l, l + door.w]) f.quad([[u, 0, back], [u, 0, face], [u, door.hi, face], [u, door.hi, back]], 21, tuffDark, null, 0.8)
  f.quad([[l, door.hi, back], [l + door.w, door.hi, back], [l + door.w, door.hi, face], [l, door.hi, face]], 21, 0x4a3a33)
  f.panel(door.x, 0, door.hi, back, door.w, 0x6b4034, 21, 0.9)
  f.panel(l + 0.66, 0.04, 2.12, back + 0.035, 0.86, 0x8a5b45, 42)
  f.panel(l + 0.66, 2.2, 2.58, back + 0.035, 0.86, 0xb9ab97, 52)
  f.panel(l + 1.58, 0.04, 2.58, back + 0.03, 0.92, 0x7b4a3c, 21, 0.92)
  f.panel(l + 0.98, 1, 1.12, back + 0.07, 0.1, 0xd0ccbf, 21)
  band(f, door.x, door.hi + 0.09, face + 0.03, door.w + 0.24, 0.2, 0x5b4238)
  // Plinth, the course under the windows, cornice and the low wall above it.
  for (const [a, c] of [[-w / 2, l], [l + door.w, w / 2]]) {
    ledge(f, (a + c) / 2, 0.62, face + 0.07, c - a, 1.9, 0.07, tuffDark, 38)
    if (a < l - 1) ledge(f, (a + c) / 2, 2.66, face + 0.08, c - a, 0.14, 0.08, tuffLight)
  }
  ledge(f, 0, crownAt + 0.1, face + 0.13, w + 0.1, 0.2, 0.15, tuffLight)
  ledge(f, 0, crownAt + 0.27, face + 0.22, w + 0.16, 0.16, 0.24, tuffLight)
  f.panel(0, crownAt + 0.35, h + 0.12, face - 0.05, w, tuff, 32)
  ledge(f, 0, h + 0.16, face, w + 0.04, 0.1, 0.4, tuffDark)
  // Small round stars over the windows.
  for (const q of holes) disc(f, q.x, 5.86, 0.17, face + 0.025, tuffDark, 10), disc(f, q.x, 5.86, 0.1, face + 0.045, tuffLight, 8)
  relief(f, 0.19 * w, 3.55, face)
}
function disc(f, x, y, r, z, tone, n = 12, flat = 1) {
  const p = (i) => [x + r * Math.cos((i * 2 * Math.PI) / n), y + r * flat * Math.sin((i * 2 * Math.PI) / n), z]
  for (let i = 0; i < n; i += 2) f.quad([[x, y, z], p(i), p(i + 1), p(i + 2)], 21, tone)
}
// A grey stone with a head in a round frame, its text too worn to read.
function relief(f, x, y, z) {
  const grey = 0x9b9a95,
    pale = 0xc6c4bc
  ledge(f, x, y + 0.42, z + 0.1, 0.84, 1.24, 0.1, grey)
  ledge(f, x, y - 0.42, z + 0.16, 0.6, 0.42, 0.16, 0x8c8a84)
  disc(f, x, y + 0.6, 0.33, z + 0.12, 0x7c7a75, 14)
  disc(f, x, y + 0.66, 0.14, z + 0.17, pale, 12, 1.25)
  f.quad([[x - 0.24, y + 0.33, z + 0.15], [x + 0.24, y + 0.33, z + 0.15], [x + 0.09, y + 0.55, z + 0.16], [x - 0.09, y + 0.55, z + 0.16]], 21, pale)
  for (const t of [0.12, 0.03]) band(f, x, y + t, z + 0.112, 0.5, 0.028, 0x6e6c67)
}
// Behind the front it is a house of rubble with a few small windows to the yard.
function seniorSide(f, k, w, h) {
  f.panel(0, -0.47, h, 0.02, w, 0x927a68, 33)
  ledge(f, 0, h - 0.08, 0.16, w + 0.1, 0.16, 0.18, 0x7d675a)
  const n = k === 2 ? 4 : 2
  row(n, w, (x, i) => {
    if (k === 2 && i === 1) f.panel(x, 0, 2.2, 0.06, 1.05, 0x6d5140, 43)
    else f.panel(x, 2.5, 4.2, 0.06, 1.05, 0xd2c8b6, 49)
    if (k !== 2 || i !== 1) ledge(f, x, 2.42, 0.13, 1.3, 0.12, 0.13, 0xa08a78)
  })
}
// Its openings are cut already, so frontDress.js leaves this house as it is.
senior.whole = true
// A shallow arched basement, rusticated end piers and oversized main
// floor. The corner and the garage have different opening rhythms.
function oldStone({ id }, k, f, w, h, grade, busy) {
  const corner = id === 1052263297,
    side = k === 3
  const n = corner ? (side ? 3 : 7) : 4
  const warm = corner ? 0x946f56 : 0xb28770
  f.panel(0, -0.56, h, 0.041, w, warm, 1)
  const split = corner ? 2.11 : 2.031
  const floor = split + 0.633,
    hi = h - (corner ? 2.451 : 1.519)
  const pier = (u, width) => {
    ledge(f, u, h / 2, 0.158, width, h, 0.17, warm, 1)
    for (let j = 0.33; j < h - 0.459; j += 0.463) band(f, u, j, 0.174, width, 0.041, 0x614e43)
  }
  for (const s of sides) pier(s * (w / 2 - 0.445), 0.849)
  ledge(f, 0, split, 0.315, w, 0.221, 0.366, 0xc4a387)
  row(n, w - 1.313, (x, i) => {
    const door = !corner && i === 0,
      missing = corner && (i === 2 || i === 5) && !side
    const span = door ? 1.756 : corner ? 1.455 : 1.181
    if (!busy(x, 0.75)) {
      if (door) {
        f.panel(x, grade(x), split - 0.13, 0.179, 2.316, 0x422927, 21)
        band(f, x, 1, 0.199, 0.044, 2, dust)
      } else {
        opening(f, x, 0.13, 1.197, 0.574, 0.179, 0.282, 0.134, ash, 0.174, 0x291f1c)
        bars(f, x, 0.147, 1.13, 1.102, 0.218, rust, 7)
      }
    }
    const z = 0.213
    f.panel(x, floor - 0.159, hi + 0.092, 0.109, span + 0.196, 0x342b29, 21)
    if (door) casement(f, x, floor, span, hi - floor, 0.131, i, linen, 0x796960)
    else {
      f.panel(x, floor, hi, 0.158, span, missing ? 0x241f1d : 0x574437, 21, 0.59)
      if (!missing) bars(f, x, floor, span, hi - floor, 0.183, 0x423831, 7)
      band(f, x, hi - 0.561, z, span, 0.078, ash)
      ledge(f, x, floor - 0.107, 0.313, span + 0.421, 0.196, 0.291, 0xbd9676)
    }
    if ((!corner && i === 2) || (corner && i === 3 && !side)) lintel(f, x, floor, hi, span, warm, 0.291)
    else {
      for (const s of sides)
        band(f, x + s * (span / 2 + 0.119), (floor + hi) / 2, z, 0.237, hi - floor + 0.318, 0xa9846c)
      ledge(f, x, hi + 0.19, 0.281, span + 0.511, 0.277, 0.266, 0xab8669, 1)
    }
    band(f, x, split + 0.345, 0.099, span, 0.257, ash)
    band(f, x, split + 0.35, 0.133, span - 0.25, 0.173, 0xaf8d70)
  })
  crown(f, 0, h, w, dust)
}
function low({ id }, k, f, w, h) {
  if (id === 1063692910) {
    f.panel(0, -0.36, h, 0.029, w, 0x392e2b, 1)
    band(f, 0, 0.19, 0.054, w, 0.553, 0x80716b)
    if (k === 0) {
      ledge(f, 0, h - 0.129, 0.409, w, 0.252, 0.61, iron)
      row(9, w - 0.169, (x) => {
        const lo = h - 0.372 - 0.098 * Math.cos(x * 1.42)
        band(f, x, lo, 0.325, 0.027, (h - lo) * 1.69, iron)
        band(f, x, lo - 0.123, 0.361, 0.084, 0.116, linen)
      })
      // Fence across the gap to the next house.
      ledge(f, w * 0.5 + 2.14, 1.347, 0.023, 4.345, 2.839, 0.229, 0x796d66, 21)
      row(6, 4.23, (x) => band(f, x, 1.334, 0.094, 0.054, 2.84, ash), w * 0.5 + 2.14)
    }
    return
  }
  const rough = id === 1063692908
  f.panel(0, -0.47, h, 0.046, w, rough ? 0xb49673 : 0xc9b698, 22)
  band(f, 0, 0.146, 0.073, w, 0.723, ash)
  if (!k) {
    row(rough ? 1 : 3, w * 0.795, (x, i) => {
      const lo = rough ? 1.031 : 1.361,
        hi = rough ? 2.881 : 2.921
      f.panel(x, lo, hi, 0.1, 1.189, i === 2 ? 0x655344 : 0x322b2b, 21)
      bars(f, x, lo, 1.179, hi - lo, 0.153, rough ? rust : ash, 6)
      for (const s of sides) band(f, x + s * 0.623, (hi + lo) / 2, 0.14, 0.127, hi - lo + 0.084, dust)
      ledge(f, x, lo - 0.037, 0.232, 1.49, 0.122, 0.247, 0xaf8f70)
    })
    for (let i = 0; i < 17; i++) {
      const x = w * 0.422 * Math.cos(3.672 * i),
        y = 0.33 + (0.53 * ((i * 13) % 19)) / 19
      band(f, x, y, 0.11, 0.183 + (i % 4) * 0.061, 0.047, 0.5 < i % 3 ? 0xbda691 : 0x716055)
    }
  }
  ledge(f, 0, h - 0.081, 0.423, w + 0.21, 0.169, 0.434, 0x625349)
}
function vacant(b, k, f, w, h) {
  f.panel(0, -0.411, h, 0.034, w, 0xac815d, 22)
  band(f, 0, 0.266, 0.061, w, 0.836, 0x756658)
  if (k === 0) {
    const u = -w * 0.5 + 2.431
    f.panel(u, 1.296, 2.715, 0.118, 1.938, 0x483e35, 21)
    bars(f, u, 1.296, 1.93, 1.43, 0.141)
    ledge(f, u, 1.218, 0.213, 2.158, 0.141, 0.261, dust)
    for (const s of sides) {
      const x = s * (w * 0.5 - 0.387)
      ledge(f, x, h * 0.5, 0.332, 0.713, h, 0.346, 0x9c6d46, 1)
      for (let j = 0; j < 8; j++) band(f, x, 0.612 * j, 0.386, 0.823, 0.148, ochre)
    }
    row(29, w, (x) => band(f, x, h - 0.526, 0.262, 0.308, 0.337, ochre))
  } else if (k === 7) {
    // Faded paint on the retaining wall along the construction site.
    f.panel(0, -0.32, 2.714, 0.149, w, 0xafa59b, 1)
    row(39, w, (x, i) => {
      const y = 0.871 + 0.241 * Math.sin(i * 2.26)
      const a = x - w / 78,
        b = x + w / 78
      const z = 0.172
      const mark = [0x477172, 0xaa6153, 0x7b6f66, 0x956557, 0x5b7680, 0x898163, 0x97694b][i % 7]
      f.quad(
        [
          [a, y - 0.547, z],
          [b, y - 0.138, z],
          [b, y + 1.174, z],
          [a, y + 0.674, z],
        ],
        21,
        mark,
      )
      band(f, x, y + 0.074, 0.198, 0.284, 0.28, 0x8a8881)
      band(f, x, 2.372, 0.184, 0.081, 0.346, 0x655344)
    })
    ledge(f, 0, 2.663, 0.307, w, 0.143, 0.283, 0x71685f)
  } else row(Math.round(w / 2.246), w, (x) => band(f, x, h * 0.452, 0.099, 0.135, h * 0.872, dust))
  ledge(f, 0, h - 0.17, 0.476, w + 0.44, 0.235, 0.516, 0x5b4231)
}

// Dark basalt and the repeated pairs of round-headed lights at No. 12.
function kaze(b, k, f, w, h, grade, busy) {
  const plum = 0x534344,
    brick = 0xb7633d
  f.panel(0, -0.421, h, 0.025, w, plum, 1)
  for (let y = 0.41; y < h - 0.61; y += 0.611) band(f, 0, y, 0.071, w, 0.024, 0x372f2d)
  const n = 11,
    span = w / n,
    belt = h * 0.451
  row(n, w, (x, i) => {
    const balcony = i === 1 || i === 4 || i === 7 || i === 9
    for (const s of sides) {
      const u = x + s * span * 0.217
      const base = balcony ? belt + 0.146 : belt + 0.857,
        spring = h - 2.431
      opening(f, u, base, spring, 0.755, 0.747, 0.251, 0.114, 0x71504a, 0.139, 0x202123)
      f.panel(u, base + 0.061, spring - 0.041, 0.148, 1.298, 0x937d77, 6 + (i % 6), 0.67)
      band(f, u, (spring + base) / 2, 0.186, 0.078, spring - base, 0x402c27)
      band(f, u, spring - 0.42, 0.181, 1.438, 0.083, 0x402c27)
    }
    if (!busy(x, 1.56) && Math.abs(x - 1.062) > 4.817) {
      opening(f, x, 0.461, 4.362, 1.389, 0.282, 0.251, 0.237, brick, 0.145)
      f.panel(x, 0.537, 4.348, 0.131, 2.678, 0xc3a984, i % 3 === 1 ? 13 : 8, 0.68)
      for (const s of sides) band(f, x + s * 0.758, 2.46, 0.159, 0.087, 3.879, 0x33252a)
      band(f, x, 3.32, 0.194, 2.84, 0.114, 0x322322)
      band(f, x, 3.378, 0.209, 2.838, 0.031, 0xdaae66)
      ledge(f, x, 0.245, 0.391, 3.078, 0.491, 0.434, 0x75635a, 1)
    } else {
      f.panel(x, 3.487, 4.453, 0.092, 3.099, 0x262124, 21)
      band(f, x, 4.478, 0.194, 3.366, 0.159, brick)
      for (const u of [-1.32, -0.74, 0, 0.74, 1.32]) band(f, x + u, 3.928, 0.16, 0.067, 0.946, rust)
    }
    if (balcony) {
      ledge(f, x, belt - 0.17, 1.429, 3.559, 0.31, 1.446, cream)
      balustrade(f, x, belt + 0.061, 1.344, 3.291, ochre, 0.981)
      for (const s of sides) {
        const u = x + 1.582 * s
        ledge(f, u, belt + 0.51, 1.433, 0.366, 1.159, 0.38, brick, 1)
        ledge(f, u, belt - 0.61, 0.969, 0.442, 0.593, 0.956, brick, 1)
      }
    }

    const u = x + span / 2 - 0.166
    ledge(f, u, h - 0.137, 0.357, 0.636, 1.778, 0.527, brick, 1)
    ledge(f, u, h + 0.723, 0.457, 0.822, 0.166, 0.737, ochre)
    ledge(f, u, h + 1.023, 0.421, 0.19, 0.525, 0.239, iron)
    row(12, span - 0.56, (y) => band(f, y, h + 0.227, 0.174, 0.123, 0.61, plum), x)
  })
  for (const [y, z, dy, c] of [
    [belt - 0.89, 0.384, 0.211, brick],
    [belt - 0.16, 0.295, 0.168, 0xd7854e],
    [h - 0.762, 0.434, 0.232, brick],
    [h - 0.325, 0.457, 0.173, ochre],
    [h + 0.533, 0.26, 0.117, ash],
  ])
    ledge(f, 0, y, z, w, dy, z + 0.37, c)
}
// Approximate canopy centres and cleared ground in the block behind
// Buzand. Traced by eye against the Nov 2024 OpenAerialMap survey.
// The public footpath across the north of the block stays clear.
export const buzandTrees = [
  [-365.52, 459.38, 8],
  [-358.1, 452.85, 8.4],
  [-349.32, 441.6, 6.9],
  [-350.68, 450.15, 7.3],
  [-332, 478.5, 6],
  [-326.82, 474.45, 8.3],
  [-321.43, 470.85, 7.4],
  [-325.48, 479.85, 8.1],
  [-314.9, 480.3, 10.22],
  [-319.4, 488.4, 8.2],
  [-323.9, 496.95, 7],
  [-304.32, 478.27, 8.4],
  [-301.85, 483, 9.64],
  [-315.8, 475.35, 7],
  [-329.75, 469.05, 8.5],
]
export function buzandCourt(c, east, south) {
  c.save()
  c.translate(east, south)
  for (const ring of [
    [
      [-374, 455],
      [-353, 436],
      [-335, 453],
      [-353, 472],
    ],
    [
      [-344, 481],
      [-323, 459],
      [-289, 484],
      [-311, 509],
      [-325, 499],
    ],
  ]) {
    c.beginPath()
    for (const [x, z] of ring) c.lineTo(x, z)
    c.closePath()
    c.fillStyle = '#94816b'
    c.fill()
    c.save()
    c.clip()
    for (let i = 0; i < 234; i++) {
      const x = ring[0][0] + ((i * 7.232) % 54),
        z = ring[1][1] + ((i * 23.186) % 47)
      c.fillStyle = ['#877568', '#a49681', '#7f705c', '#867862', '#aa9e87'][i % 5]
      c.fillRect(x, z, 0.7 + (i % 5) * 0.446, 0.7 + Math.sin(i) * 0.51)
    }
    c.restore()
  }
  c.restore()
}

// The row facing Missak Manouchian Park. Half circles in the tall block,
// a narrow plaster infill and two stacks of projecting balconies.
function park({ id }, k, f, w, h, grade, busy) {
  const tall = id === 532546020
  const tone = tall ? 0xe0b87f : 0xe6ded1
  const span = w / 5
  f.panel(0, -0.39, h, 0.053, w, tone, 1)
  if (tall) {
    const lower = 8.615,
      step = (h - lower) / 7
    for (let i = -2; i <= 2; i++) {
      const x = i * span
      const middle = i === 0 || i === -1
      if (middle) {
        opening(f, x, 0.039, 4.349, span * 0.365, 1.94, 0.316, 0.201, 0xcb9e67, 0.213, 0x2e312e)
        if (!busy(x, 1.3)) ribbon(f, x, 0.22, 4.274, 0.144, span * 0.697, 5, iron, 0xa79676, 10)
        row(
          11,
          span * 0.873,
          (u, j) => {
            const y = 6.749 - 0.552 * Math.cos((j - 5) * 0.537)
            band(f, u, y, 0.335, 0.187, 0.468, ochre)
          },
          x,
        )
        ribbon(f, x, 7.204, 8.465, 0.109, span * 0.806, 6, ash)
      } else {
        if (!busy(x, 1.45)) ribbon(f, x, 0.189, 3.652, 0.103, span * 0.815, 4, iron, 0x99999e, 14)
        ribbon(f, x, 4.201, 7.539, 0.108, span * 0.833, 4, ash, 0x6e858e)
      }
      for (let j = 0; j < 7; j++) {
        const y = lower + j * step
        if (middle) {
          opening(
            f,
            x,
            y + 0.127,
            y + 0.896,
            span * 0.394,
            step * 0.63,
            0.388,
            0.174,
            0xcda672,
            0.27,
            0x342d2a,
          )
          f.panel(x, y + 0.277, y + 1.014, 0.149, span * 0.723, 0x8c9da4, 6 + ((i + j + 6) % 6), 0.47)
          bars(f, x, y + 0.159, span * 0.741, 0.813, 0.294, iron, 19)
          band(f, x, y + 0.967, 0.333, span * 0.793, 0.083, iron)
        } else if (i === 2) {
          ledge(f, x, y + 0.423, 0.967, span - 0.426, 0.881, 0.967, ochre, 1)
          ribbon(f, x, y + 0.992, y + step - 0.316, 0.113, span * 0.788, 4, ash)
        } else ribbon(f, x, y + 0.746, y + step - 0.451, 0.106, span * 0.618, 3, 0x855944)
      }
      const u = x - span * 0.433
      ledge(f, u, h * 0.5, 0.421, 0.571, h, 0.398, tone, 1)
    }
  } else if (k === 4) {
    const step = (h - 3.41) / 4
    for (let j = 0; j < 4; j++) {
      const y = 3.333 + j * step
      ribbon(f, 1.984, y + 0.83, y + step - 0.732, 0.115, 2.194, 3, 0xbfbab4)
      for (const s of [-1.79, -0.528]) casement(f, s, y + 0.304, 1.01, 2.204, 0.132, j + 4)
      if (j < 3) {
        ledge(f, -1.215, y + 0.125, 1.297, 3.873, 0.187, 1.24, 0x8f8075)
        bars(f, -1.215, y + 0.213, 3.821, 0.882, 1.229, 0x765851, 15)
        if (j === 1 || j === 2) ac(f, -2.305, y + 0.574, 1.517)
        if (j === 2) band(f, -0.761, y + 0.823, 1.271, 0.849, 0.779, 0x8c4234)
      }
    }
  } else {
    for (let j = 0; j < 5; j++) {
      for (const s of sides) {
        const x = s * w * 0.374
        if (!j && busy(x, 0.81)) continue
        casement(f, x, 0.981 + j * 3.294, 1.169, 1.66, 0.123, j, 0xa09587)
        if (j === 3 && s < 0) ac(f, x + 1.123, 10.98, 0.477)
      }
    }
    ledge(f, w * 0.337, h * 0.5, 0.129, 0.155, h, 0.109, ash)
    band(f, 0, 0.329, 0.088, w, 1.338, 0x9e9286)
  }
  ledge(f, 0, h - 0.136, 0.697, w + 0.111, 0.248, 0.743, ash)
}

function cornerHotel(b, k, f, w, h, grade, busy) {
  const tone = 0xc5a172
  f.panel(0, -0.452, h, 0.051, w, tone, 1)
  const step = (h - 6.613) / 9
  f.panel(0, -0.42, 6.612, 0.103, w, 0x59524d, 1)
  row(9, w - 0.366, (x, i) => {
    band(f, x, 0.906, 0.162, 1.472, 0.569, iron)
    if (!busy(x, 1.036)) ribbon(f, x, 2.003, 5.397, 0.17, 1.763, 2, 0x73503a, 0x96806d, 13)
    for (let j = 0; j < 9; j++) {
      const y = 6.622 + j * step
      const wrap = i === 2 || i === 6
      ribbon(f, x, y + 0.294, y + step - 0.541, 0.117, 1.59, 2, linen)
      if (wrap) {
        ledge(f, x, y + 0.513, 1.917, 3.412, 1.036, 1.907, 0xb78d63, 1)
        band(f, x, y + 0.123, 1.948, 3.441, 0.149, rust)
      } else if (i < 2 || i === 4 || i >= 7) {
        ledge(f, x, y + 0.099, 0.873, 1.954, 0.151, 0.83, ash)
        bars(f, x, y + 0.171, 1.887, 0.815, 0.819, 0x5a3e35, 9)
      }
    }
  })
  for (const y of [1.644, 5.657, 6.547, h - 0.191])
    ledge(f, 0, y, 0.34, w, 0.218, 0.369, y > 6.6 ? ash : 0x726355)
}

function paired(b, k, f, w, h, grade, busy) {
  const tall = b.id === 532566175
  const tone = tall ? 0x846653 : 0x48403c
  f.panel(0, -0.44, h, 0.054, w, tone, 1)
  for (let y = 0.404; y < h - 0.391; y += 0.442) band(f, 0, y, 0.071, w, 0.034, 0x2d2724)
  const count = tall ? 4 : 2
  const span = w / (tall ? 3 : 4)
  row(tall ? 3 : 4, w, (x, i) => {
    if (!busy(x, 0.84)) {
      casement(f, x, 0.976, 1.243, 1.836, 0.122, i, linen)
      if (!tall) bars(f, x, 0.964, 1.373, 1.858, 0.217, 0x9d9485, 7)
    }
    for (let j = 1; j < count; j++) {
      const y = (h * j) / count
      casement(f, x, y + 0.784, 1.326, 1.948, 0.11, i + j, linen)
      if (tall && i === 1) {
        ledge(f, x, y + 0.309, 1.176, 2.373, 0.213, 1.211, ash)
        bars(f, x, y + 0.441, 2.224, 0.846, 1.102)
      }
      if (!tall && i === 3) ac(f, x - span * 0.366, y + 0.566, 0.464)
    }
  })
  if (!tall) {
    ledge(f, 0, 0.231, 0.284, w, 0.537, 0.285, 0x6d6459)
    ledge(f, 0, h * 0.5, 0.508, w, 0.281, 0.498, tone)
    ledge(f, 0, h * 0.5 - 0.32, 0.314, w, 0.089, 0.33, 0x928473)
    const x = -w / 2 + 1.181
    f.panel(x, -0.079, 3.238, 0.307, 2.329, iron, 21)
    bars(f, x, 0.049, 2.309, 3.169, 0.332, 0x5e5b50)
    ledge(f, x, 3.242, 1.231, 2.554, 0.169, 1.303, iron)
    ledge(f, x, 0.061, 0.791, 2.497, 0.153, 0.717, ash)
  }
  crown(f, 0, h, w, tall ? dust : 0x544941)
}

// South end, roughly in order from Khanjyan back to the square.
function vernissageApartments(b, k, f, w, h, grade, busy) {
  const tone = 0xb69370
  f.panel(0, -0.43, h, 0.044, w, tone, 1)
  ground(f, w, 3.376, grade, busy, 'work')
  const step = (h - 3.654) / 4,
    span = w / 15
  for (let j = 0; j < 4; j++) {
    const y = 3.472 + j * step
    row(15, w, (x, i) => {
      const n = i * 2 + j * 21
      if ([0, 4, 5, 10, 11, 14].includes(i)) {
        const awning = (i === 14 && j === 2) || (i === 10 && j === 3)
        if (n % 3 !== 1) {
          ribbon(f, x, y + 0.432, y + step - 0.476, 0.187, span * 0.744, 4, ash)
          ledge(f, x, y, 0.976, span, 0.197, 0.968, 0x856e59)
          bars(f, x, y + 0.133, span, 0.924, 0.923, linen, 16)
          if (awning) apron(f, x, y + step - 0.183, span, 0x426a6b, 1.447)
          if (n % 7 === 1) ac(f, x + 0.943, y + 0.366, 1.306)
          return
        }
      }
      if ([3, 7, 8, 12].includes(i))
        casement(f, x, y + 0.914, 1.788, 1.729, 0.102, n, n % 4 === 0 ? ash : linen)
      else loggia(f, x, y, span - 0.092, step, n, [0xb48260, 0xba946d, 0xaa795c, 0xbc996f][n % 4], 0.711)
    })
  }
  ledge(f, 0, h - 0.122, 1.121, w + 0.14, 0.233, 1.148, ash)
}
// The side facing Hanrapetutyan has an elevated link between the two arms.
// Keep the doors and any shop windows at their separate mapped positions.
// On the rear, repeat the bay spacing without copying commercial signs.
function upperOffice(b, k, f, w, h, grade, busy) {
  const warm = 0xc09169,
    light = 0xd6b288,
    stone = 0x8f765b
  f.panel(0, -0.346, h, 0.042, w, warm, 1)
  band(f, 0, 0.46, 0.055, w, 1.017, stone)
  const entry = k === 18
  const turn = [16, 20].includes(k)
  const short = [1, 3, 6, 8, 17, 19].includes(k)
  const n = turn ? 5 : short ? 3 : Math.max(2, Math.round(w / 4.796))
  const gap = w / n,
    step = (h - 3.578) / 6
  row(n, w, (x, i) => {
    const sash = Math.min(gap * 0.625, 2.978)
    const occupied = busy(x, sash * 0.52)
    if (!occupied && !entry) ribbon(f, x, 0.977, 3.362, 0.139, sash * 0.861, 3, ash)
    for (let j = 0; j < 6; j++) {
      const y = 3.536 + j * step,
        z = 0.155
      if (entry && j === 0) continue
      const arch = (j === 5 || j === 0) && !short
      if (arch) opening(f, x, y + 0.464, y + 1.313, sash * 0.55, 1.157, 0.443, 0.348, warm, 0.331)
      if (turn && !arch) {
        // Splayed reveals and shallow projecting lintels.
        for (const s of sides) {
          const u = x + s * sash * 0.5
          f.quad(
            [
              [u, y + 0.454, z],
              [u, y + 2.314, z],
              [u + s * 0.325, y + 2.568, z + 0.302],
              [u + s * 0.325, y + 0.454, z + 0.302],
            ],
            1,
            warm,
            null,
            0.63,
          )
        }
        ledge(f, x, y + 0.388, 0.479, sash + 0.676, 0.278, 0.424, warm, 1)
      }
      ribbon(
        f,
        x,
        y + 0.529,
        y + (arch ? 1.675 : 2.269),
        z + 0.035,
        sash * (arch ? 0.875 : 0.978),
        3,
        light,
        0xaca18f,
        7 + ((i + j) % 4),
      )
      if ((19 * k + i * 4 + j * 9) % 13 === 0) ac(f, x + sash * 0.5 + 0.311, y + 1.969, 0.761)
    }
  })
  if (entry) {
    ledge(f, 0, 5.007, 2.956, w + 0.083, 3.981, 3.005, warm, 1)
    ribbon(f, 0, 4.292, 6.221, 3.016, w - 0.954, 5, linen)
    band(f, 0, 3.606, 3.061, w - 0.268, 0.712, 0xdcc8aa)
    for (const s of sides) {
      const x = s * (w * 0.5 - 0.417)
      ledge(f, x, 1.54, 2.767, 0.482, 3.318, 0.494, stone, 1)
    }
    ribbon(f, 0, grade(0) + 0.134, 3.083, 0.212, w * 0.737, 7, linen)
  }
  band(f, 0, h - 0.413, 0.099, w, 0.177, stone)
  ledge(f, 0, h - 0.066, 0.224, w, 0.154, 0.199, light)
}
function wing(b, k, f, w, h, grade, busy) {
  f.panel(0, -0.418, h, 0.044, w, 0xbc9068, 1)
  const short = k !== 10 && k !== 15
  if (short) {
    if (k === 11 || k === 14) {
      ledge(f, 0, 5.17, 1.429, w, 4.051, 1.41, 0xad7d5c, 1)
      ribbon(f, 0, 5.103, 6.528, 1.462, w * 0.868, 6, ash)
      ledge(f, 0, 7.162, 1.551, w, 0.187, 1.6, ash)
      // The passage below the bridge is glazed and lit from inside.
      f.panel(0, 0.12, 2.94, 0.067, w - 0.27, 0x4a3a30, 55)
    }
    row(3, w, (x) => {
      for (let j = 2; j < 6; j++) ribbon(f, x, 1.994 + 3.146 * j, 3.795 + 3.146 * j, 0.115, 1.83, 3, ash)
    })
    return
  }
  ground(f, w, 3.483, grade, busy, 'work')
  const span = w / 5,
    step = (h - 3.462) / 6
  for (let j = 0; j < 6; j++) {
    const y = 3.276 + j * step
    row(5, w, (x, i) => {
      const tier = j === 5 || j === 0
      const r = i === 0 || i === 4 ? 1.487 : 1.215
      if (tier) opening(f, x, y + 0.396, y + 1.692, r, 1.123, 0.374, 0.176, 0xb3835b, 0.26)
      else f.panel(x, y + 0.396, y + 2.812, 0.115, 2 * r + 0.311, 0x6e4a37, 1)
      ribbon(f, x, y + 0.481, y + (tier ? 1.648 : 2.661), 0.164, r * 1.831, 3, 0x836145)

      if (!tier || i % 2 === 0) {
        band(f, x, y + 0.79, 0.314, r * 1.928, 0.081, iron)
        ledge(f, x, y + 0.29, 0.502, 2 * r + 0.479, 0.184, 0.554, 0x9e775e)
        if ((j * 7 + i) % 4 === 1) ac(f, x + 0.715, y + 0.68, 0.701)
      }
    })
  }
  crown(f, 0, h, w, 0x926649)
}

// Strong vertical flutes and gallery windows. The upper setback is an
// estimate. Keep the mapped nine levels without nine equal window rows.
function gallery(b, k, f, w, h, grade, busy) {
  const tone = 0xd39b77,
    lo = 5.093,
    top = h - 3.439,
    cell = w / 7
  f.panel(0, -0.449, h, 0.04, w, tone, 1)
  f.panel(0, -0.46, lo, 0.073, w, 0x584939, 1)
  row(7, w, (x, i) => {
    const r = cell * 0.341
    if (!busy(x, r)) {
      ribbon(f, x, 0.154, lo - 0.72, 0.127, r * 1.926, 4, 0x2f2824, 0x746555, 9)
      if (i === 3)
        for (const s of sides) {
          ledge(f, x + s * 1.941, lo / 2, 0.853, 0.492, lo, 0.851, 0x423022)
          band(f, x + s * 0.271, 2.095, 0.227, 0.114, 1.06, ochre)
        }
    }
    ribbon(f, x, lo + 0.859, lo + 3.127, 0.113, r * 1.887, 4, 0x78503d)
    opening(f, x, lo + 4.189, lo + 12.965, r, 2.443, 0.438, 0.295, 0xc48466, 0.334, 0x3d2626)
    for (let j = 0; j < 3; j++) {
      const y = lo + 4.23 + j * 3.048
      ribbon(f, x, y + 0.496, y + 2.899, 0.156, r * 1.904, 5, 0x774a33, 0x687a87, 10)
      ledge(f, x, y + 0.106, 0.393, r * 2 + 0.097, 0.399, 0.353, 0xb98568, 1)
      if (j === 1) bars(f, x, y + 0.337, r * 1.945, 1.031, 0.376, iron, 17)
    }
    for (let j = -2; j <= 2; j++) {
      const u = x + j * r * 0.331,
        end = lo + 13.066 + 2.015 * Math.sqrt(1 - Math.pow(j * 0.364, 2))
      band(f, u, (lo + 13.229 + end) / 2, 0.185, 0.086, end - lo - 13.229, 0x765344)
    }
    for (let j = -1; j <= 1; j++) f.panel(x + j * 1.241, top - 4.37, top - 2.819, 0.148, 1.072, 0x513933, 21)
    ribbon(f, x, top + 0.371, h - 0.398, 0.144, r * 1.873, 4, 0x9f6950)
    for (const s of sides) {
      const u = x + s * cell * 0.428
      ledge(f, u, (lo + top) / 2, 0.568, 0.692, top - lo, 0.597, 0xd9a080, 1)
      band(f, u, (lo + top) / 2, 0.591, 0.52, top - lo - 1.916, 0xb46842)
    }
  })
  for (const y of [lo, lo + 3.763, lo + 12.569, top - 0.391, h - 0.186])
    ledge(f, 0, y, 0.758, w + 0.473, 0.317, 0.766, y > top - 1 ? rust : 0xb07c60)
}
function shade(f, x) {
  const edge = (i) => [
    x + 1.787 * Math.cos((i * Math.PI) / 5),
    2.743,
    1.235 + 1.031 * Math.sin((i * Math.PI) / 5),
  ]
  const cap = [x, 3.36, 1.235]
  for (let i = 0; i < 10; i++) {
    const a = edge(i),
      b = edge(i + 1)
    f.quad([a, b, cap, cap], 21, i % 2 ? linen : 0xe6dcc4)
    f.quad([a, b, [b[0], 2.667, b[2]], [a[0], 2.667, a[2]]], 21, 0xc1a582)
  }
  ledge(f, x, 1.593, 0.454, 0.076, 3.186, 0.081, ash)
  ledge(f, x, 3.164, 1.18, 0.083, 0.074, 0.809, ash)
  for (const s of sides) {
    const u = x + s * 0.879
    ledge(f, u, 0.876, 0.738, 0.662, 0.062, 0.535, 0x8b644b)
    ledge(f, u, 0.427, 0.481, 0.091, 0.849, 0.09, iron)
    ledge(f, u - 0.168, 0.981, 0.584, 0.103, 0.149, 0.095, linen)
  }
}
function theatre(b, k, f, w, h, grade, busy) {
  const tone = 0xc09c78
  f.panel(0, -0.427, h, 0.044, w, tone, 1)
  row(9, w, (x, i) => {
    if (!busy(x, 1.127)) {
      opening(f, x, 0.087, 3.463, 1.664, 1.488, 0.258, 0.231, 0xa37e64, 0.166)
      ribbon(f, x, 0.178, 3.441, 0.143, 3.142, 4, 0x5b3930, 0xb4906a, 14)
      if (i === 2 || i === 6 || i === 7) shade(f, x)
    } else {
      opening(f, x, 3.578, 3.77, 1.695, 1.292, 0.216, 0.263, 0xa37e64, 0.128)
    }
    opening(f, x, 6.48, 10.316, 0.951, 0.991, 0.227, 0.146, 0xd3ad83, 0.138)
    ribbon(f, x, 6.671, 10.261, 0.134, 1.693, 2, 0x623e31)
    bars(f, x, 6.537, 1.821, 0.757, 0.28, iron, 11)
    ledge(f, x, 6.438, 0.453, 2.16, 0.136, 0.44, ash)
    row(2, w / 9, (u) => opening(f, u, h - 3.295, h - 1.667, 0.779, 0.735, 0.284, 0.183, 0xc19a74, 0.178), x)
    band(f, x - 1.617, h - 4.473, 0.144, 0.433, 0.389, ash)
  })
  crown(f, 0, h, w, 0xb58262)
}

function arcade7(b, k, f, w, h, grade, busy) {
  f.panel(0, -0.372, h, 0.029, w, 0xc69d75, 1)
  f.panel(0, -0.394, 3.412, 0.056, w, 0xb18c79, 1)
  if (k === 9 || k === 11 || k === 5) {
    ground(f, w, 3.524, grade, busy, 'work')
    const n = k === 9 ? 5 : k === 11 ? 3 : 2
    row(n, w, (x, i) => {
      opening(f, x, 4.127, 4.981, 1.132, 1.014, 0.311, 0.193, 0xb18061, 0.229)
      ribbon(f, x, 4.194, 5.094, 0.129, 2.086, 3, 0x6b382b)
      for (let j = 0; j < 7; j++) {
        const y = 6.287 + j * 3.32,
          balcony = i === n - 1 && k === 9
        casement(f, x, y + 0.849, 1.679, 1.764, 0.143, i + j, 0x805344)
        if (balcony) {
          ledge(f, x, y + 0.291, 1.339, 2.947, 0.189, 1.328, dust)
          bars(f, x, y + 0.395, 2.907, 0.842, 1.27, 0x643b2b, 14)
        }
        if (i === 0 && (j === 5 || j === 2)) ac(f, x + 0.871, y + 0.597, 0.489)
      }
    })
  } else {
    for (let j = 0; j < 8; j++)
      ribbon(f, 0, j * 3.533 + 0.927, j * 3.533 + 2.433, 0.117, w - 1.377, Math.round(w / 1.32), ash)
  }
  crown(f, 0, h, w, dust)
}

// The narrow strip under the long balconies. Retain the mapped bank
// sign. The dark recess is a closed vehicle gate, not a new through road.
function strip(b, k, f, w, h, grade, busy) {
  const small = b.id === 801972209
  f.panel(0, -0.488, h, 0.038, w, 0xb48c63, 1)
  if (small) {
    ribbon(f, 0, 4.482, 6.268, 0.13, w - 0.661, 8, 0x664131)
    ribbon(f, 0, 0.063, 3.112, 0.131, w - 0.469, 3, iron, 0xd59e59, 14)
    apron(f, 0, 3.241, w - 0.371, 0xcfc2ae, 1.817)
    ac(f, 1.156, 4.194, 0.446)
    for (const s of sides) {
      const u = s * 1.966
      ledge(f, u, 0.785, 1.249, 1.117, 0.086, 0.764, ochre)
      ledge(f, u, 0.389, 0.982, 0.141, 0.786, 0.164, iron)
      for (const t of sides) {
        ledge(f, u + t * 0.789, 0.479, 1.21, 0.57, 0.088, 0.571, ochre)
        ledge(f, u + t * 1.013, 0.665, 1.2, 0.086, 0.811, 0.544, 0xb8995c)
      }
    }
  } else {
    const portal = w * 0.276
    ground(f, w * 0.633, 3.419, grade, busy, 0x186866)
    for (let i = 0; i < 4; i++) {
      const u = portal + 2.616 - i * 0.134
      f.panel(
        portal,
        0.012,
        3.427 - i * 0.133,
        0.221 + i * 0.017,
        2 * (u - portal),
        [ash, 0x493a35, 0x322c2b, 0x241d1f][i],
        21,
      )
    }
    band(f, portal, 1.112, 0.662, 4.48, 0.137, linen)
    row(7, 4.48, (u) => band(f, u, 1.112, 0.693, 0.31, 0.138, 0xac3323), portal)
    ledge(f, portal + 2.29, 0.57, 0.753, 0.188, 1.15, 0.226, 0xf6c357)
    ribbon(f, -5.75, 4.383, 6.483, 0.121, 8.92, 9, 0x74482d)
    bars(f, -3.31, 4.378, 3.867, 2.121, 0.225, linen, 19)
    ribbon(f, 2.128, 4.461, 6.482, 0.106, 5.026, 3, 0x795449)
    ribbon(f, 7.321, 4.517, 6.494, 0.12, 4.657, 4, linen)
    ledge(f, 1.26, 4.226, 0.51, w - 0.3 - 2.52, 0.687, 0.504, ochre, 1)
    for (const s of sides) ledge(f, s * 10.219, 1.83, 0.257, 1.253, 3.879, 0.255, ash)
  }
  ledge(f, 0, 3.54, 0.421, w, 0.246, 0.413, 0x5a4c40)
  ledge(f, 0, h - 0.081, 0.26, w, 0.195, 0.25, 0xb18a68)
}

function longLoggias(b, k, f, w, h) {
  const tone = 0xb09169
  f.panel(0, -0.48, h, 0.047, w, tone, 1)
  const dy = (h - 6.54) / 13
  for (let j = 0; j < 13; j++) {
    const y = 6.534 + j * dy
    row(5, w, (x, i) => {
      const n = 7 * i + j * 3
      if (i === 0 || i === 3 || n % 7 === 2) {
        loggia(f, x, y, w / 5 - 0.087, dy, n, tone, 0.745)
        if (n % 3 === 0) ac(f, x - 1.12, y + 0.616, 1.183)
      } else {
        ribbon(f, x, y + 0.593, y + dy - 0.359, 0.114, w * 0.169, 5, n % 2 ? ash : linen)
        ledge(f, x, y + 0.354, 0.77, w / 5, 0.681, 0.761, ochre, 1)
        bars(f, x, y + 0.69, w * 0.192, 0.346, 0.681, iron, 17)
        if (n % 6 === 0) band(f, x, y + 1.22, 0.483, 2.933, 0.887, 0xb5ae97)
      }
    })
    ledge(f, 0, y + 0.094, 0.967, w + 0.13, 0.145, 0.972, 0x716450)
  }
  ledge(f, 0, h - 0.089, 0.98, w + 0.19, 0.18, 0.94, ash)
}

function greyBase(f, w, h, grade, busy, stone) {
  f.panel(0, -0.389, h, 0.036, w, stone, 1)
  f.panel(0, -0.412, 7.52, 0.059, w, 0x514c4c, 1)
  row(5, w - 0.571, (x, i) => {
    if (!busy(x, 1.16))
      ribbon(f, x, 0.241, 3.457, 0.16, w * 0.151, 3, 0x686060, 0x898c88, i % 3 === 1 ? 14 : 10)
    ribbon(f, x, 4.277, 6.882, 0.146, w * 0.143, 3, 0x684538)
    for (const s of sides) band(f, x + s * w * 0.082, 4.022, 0.236, 0.123, 6.897, 0x675d58)
  })
  ledge(f, 0, 3.752, 0.285, w, 0.206, 0.253, 0x6c6460)
  ledge(f, 0, 7.513, 0.301, w, 0.192, 0.237, ash)
}
// One mapped ID describes both sides of a drive. Render them in their
// local frames, leaving the tunnel on the inside return intact.
function verneuil(b, k, f, w, h, grade, busy) {
  const arched = k === 1
  const tone = arched ? 0xd7b276 : 0xcfc3aa
  const span = w / 5
  greyBase(f, w, h, grade, busy, tone)
  if (arched) {
    for (const s of sides) ledge(f, s * w * 0.401, 4.321, 0.623, 0.841, 8.667, 0.62, 0xaa7e4d, 1)
    ledge(f, 0, 7.394, 0.626, w, 0.436, 0.557, 0x97664a)
  }
  const dy = (h - 7.818) / 12
  for (let j = 0; j < 12; j++) {
    const y = 7.653 + j * dy
    row(5, w, (x, i) => {
      if (arched && j < 5) {
        opening(f, x, y + 0.239, y + 1.887, 1.347, 1.083, 0.281, 0.177, 0xb68c57, 0.181, 0x452d27)
        bars(f, x, y + 0.211, 2.638, 0.871, 0.357, iron)
        ledge(f, x, y + 0.144, 0.532, 2.711, 0.163, 0.496, 0xb58c65)
      } else if (i === 1 || i === 4) {
        ribbon(f, x, y + 0.318, y + dy - 0.37, 0.145, span * 0.755, 4, 0x654632)
        ledge(f, x, y + 0.527, 0.426, span * 0.885, 0.925, 0.448, tone, 1)
      } else casement(f, x, y + 0.771, 1.711, 1.771, 0.092, j + i, ash)
    })
  }
}
function lancet(f, x, y, r) {
  for (let j = 0; j < 10; j++) {
    const p = (t, h) => [
      x - r * Math.cos((Math.PI * t) / 10),
      y + h,
      0.24 + 1.415 * Math.sin((Math.PI * t) / 10),
    ]
    f.quad([p(j, 0), p(j + 1, 0), p(j + 1, 0.208), p(j, 0.208)], 21, cream)
    for (const v of [0, 0.208])
      f.quad([p(j, v), p(j + 1, v), [x, y + v, 0.171], [x, y + v, 0.171]], 21, 0x846c56)
    f.quad([p(j, 0.246), p(j + 1, 0.246), p(j + 1, 1.036), p(j, 1.036)], 21, 0x474041)
    f.quad([p(j, 1.036), p(j + 1, 1.036), p(j + 1, 1.102), p(j, 1.102)], 21, ash)
  }
}
function archesWest(b, k, f, w, h, grade, busy) {
  const tone = 0xd59375
  greyBase(f, w, h, grade, busy, tone)
  const dy = (h - 7.683) / 12
  const n = 5
  ledge(f, 0, 7.461, 0.563, w * 0.286, 0.261, 0.584, ash)
  for (let j = 0; j < 12; j++) {
    const y = 7.602 + j * dy
    row(n, w, (x, i) => {
      if (i === 2) {
        ribbon(f, x, y + 0.217, y + dy - 0.214, 0.133, w * 0.19, 3, ash)
        lancet(f, x, y, w * 0.112)
      } else if (i === 4 || i === 3) {
        f.panel(x, y + 0.266, y + dy - 0.176, 0.102, w * 0.164, 0x724e44, 1)
        ribbon(f, x, y + 1.077, y + dy - 0.458, 0.175, 1.841, 3, ash)
        band(f, x, y + 0.612, 0.219, w * 0.175, 0.749, tone)
      } else casement(f, x, y + 0.783, 1.936, 1.737, 0.102, j + i, 0x6b3e31)
    })
  }
}

function parkHotel(b, k, f, w, h, grade, busy) {
  f.panel(0, -0.376, h, 0.045, w, 0xbc8363, 1)
  // Footway mesh clips this elevation to the real opening.
  f.panel(0, -0.415, 7.02, 0.111, w, 0x554941, 1)
  if (k === 10) ribbon(f, 0, 4.81, 6.656, 0.155, w * 0.861, 6, 0x774733)
  if (k === 13 || k === 12) {
    ribbon(f, 0, 3.985, h - 0.26, 0.178, w - 0.164, 2, 0x335560, 0x609daf, 10)
    for (let y = 4.213; y < h - 0.027; y += 3.089) band(f, 0, y, 0.262, w, 0.116, 0x345664)
    return
  }
  const dy = (h - 7.185) / 14
  for (let j = 0; j < 14; j++) {
    const y = 7.097 + j * dy
    row(3, w, (x, i) => {
      f.panel(x, y + 0.184, y + dy - 0.132, 0.093, w * 0.263, 0x794f3d, 1)
      ribbon(f, x, y + 1.073, y + dy - 0.224, 0.165, w * 0.236, 2, ash)
      band(f, x, y + 0.586, 0.293, w * 0.286, 0.89, 0xdb9e7d)
    })
  }
}
function century(b, k, f, w, h, grade, busy) {
  const side = k !== 5
  f.panel(0, -0.454, h, 0.056, w, 0x958575, 22)
  const n = side ? 2 : 10
  for (let j = 0; j < 5; j++) {
    const y = 3.322 * j
    row(n, w, (x, i) => {
      if (!j && busy(x, 0.916)) return
      const balcony = !side && [2, 5, 6, 7].includes(i) && j > 0
      const low = balcony ? y + 0.438 : y + 0.947
      const span = side ? 1.219 : 1.646
      casement(f, x, low, span, balcony ? 2.421 : 1.871, 0.132, i + j, i % 3 ? linen : ash)
      if (j === 0) bars(f, x, low, span, 1.871, 0.216, i % 3 ? 0xc7c3ae : iron, 8)
      if (balcony) {
        ledge(f, x, y + 0.211, 1.451, 2.909, 0.247, 1.457, 0x876653)
        bars(f, x, y + 0.348, 2.833, 0.953, 1.297, i === 2 ? linen : 0x602e22, 17)
        if (j === 1 && i === 6) band(f, x, y + 0.746, 1.363, 2.786, 0.76, 0xac5941)
      }
    })
  }
  for (const s of sides) {
    const x = s * (w * 0.5 - 0.267)
    ledge(f, x, h * 0.486, 0.24, 0.125, h * 0.976, 0.159, rust)
  }
  if (!side) ledge(f, 0, 2.93, 0.353, w, 0.13, 0.132, 0x8a7461)
  ledge(f, 0, h - 0.14, 0.477, w + 0.15, 0.244, 0.457, dust)
}
function endBlock(b, k, f, w, h) {
  f.panel(0, -0.436, h, 0.045, w, 0xd3b67c, 1)
  f.panel(0, -0.475, 5.462, 0.079, w, 0x8d8a86, 1)
  const n = Math.max(1, Math.round(w / 1.337))
  const garage = k === 10
  if (garage) {
    f.panel(w * 0.236, -0.163, 3.639, 0.171, w * 0.451, 0x191818, 21)
    ledge(f, w * 0.236, 3.72, 0.323, w * 0.468, 0.186, 0.309, 0x76746f)
  }
  if (w > 1.9) {
    row(n, w, (x, i) => {
      if (!garage || x < -0.45) band(f, x, 2.476, 0.134, 0.581, 2.612, 0x424243)
    })
    f.panel(0, 5.536, 8.55, 0.138, w - 0.26, 0x594a41, 1)
    row(Math.ceil(w / 5), w, (x) => {
      ledge(f, x, 7.046, 0.923, 0.771, 3.241, 0.864, 0xcdae7a, 1)
      for (let j = 0; j < 4; j++) {
        const y = 9.292 + j * 3.391
        ribbon(f, x, y + 0.432, y + 2.613, 0.145, Math.min(4.201, w / Math.ceil(w / 5) - 0.46), 4, ash)
      }
    })
  }
  for (const y of [5.569, 8.773, h - 0.429]) ledge(f, 0, y, 0.387, w, 0.306, 0.446, y < 8 ? 0x928c86 : ochre)
}

// Side elevations toward the sculpture garden. The shared wall
// backs onto the apartment building at the lower end of Buzand.
function cadastre(b, k, f, w, h, grade, busy) {
  f.panel(0, -0.518, h, 0.048, w, 0xc08d62, 1)
  if (k === 2) {
    band(f, 0, 0.246, 0.085, w, 0.944, 0x7f6b59)
    for (const s of sides) {
      for (const y of [4.393, 9.72, 14.387]) ac(f, s * (w * 0.5 - 1.521), y, 0.449)
      ledge(f, s * (w * 0.5 - 0.293), h * 0.482, 0.242, 0.148, h * 0.964, 0.199, 0x6c5949)
    }
    row(3, w - 3.06, (x) => {
      f.panel(x, 0.738, 2.119, 0.136, 2.178, 0xd9d6cc, 56)
    })
  } else {
    const n = 8
    for (let j = 0; j < 5; j++)
      row(n, w, (x, i) => {
        const y = 3.369 * j
        if (!j && busy(x, 1.649)) return
        if (i !== 0 && i !== 7) ribbon(f, x, y + 0.919, y + 2.507, 0.122, 3.201, 4, 0x744530)
        if (i === 0 && !j) band(f, x, 1.483, 0.139, 2.726, 0.742, iron)
      })
    if (k === 3) {
      ledge(f, -w * 0.333, 2.77, 1.421, 8.493, 0.416, 1.386, 0x493c35)
      ledge(f, -w * 0.333, 1.089, 0.374, 8.483, 2.145, 0.319, 0x957256)
    }
  }
  ledge(f, 0, h - 0.112, 0.411, w + 0.266, 0.192, 0.436, ash)
}

// The silvery pitched section covers the central hall only. Upper
// openings on the end bays are set above its eaves.
function schoolRoof(f, w, h) {
  const point = (x, t) => [x, h + 0.19 + (t === 1 ? 2.325 : 0), 0.297 - t * 5.607]
  row(36, w, (x, i) => {
    const l = x - w / 72,
      r = x + w / 72
    for (const j of [0, 1]) {
      const a = point(l, j),
        b = point(l, j + 1)
      f.quad([a, point(r, j), point(r, j + 1), b], 25, i % 5 ? 0xb2bac0 : 0xc7c6c2, null, 0.985)
      f.quad([a, b, [l, b[1] + 0.041, b[2]], [l, a[1] + 0.041, a[2]]], 21, 0x6a7175)
    }
  })
  for (const s of sides) {
    const x = (s * w) / 2
    f.quad([point(x, 0), point(x, 1), point(x, 2), point(x, 2)], 1, dust)
  }
  for (const x of [-5.8, 1.1, 7.96]) {
    ledge(f, x, h + 2.029, -3.48, 0.881, 1.187, 0.794, ash)
    ledge(f, x, h + 2.592, -3.396, 1.016, 0.16, 0.953, iron)
  }
}
function school(b, k, f, w, h, grade, busy) {
  const tone = 0xc3997c
  f.panel(0, -0.465, h, 0.043, w, tone, 1)
  band(f, 0, 0.311, 0.102, w, 1.377, 0x8d7666)
  if (k === 11) {
    schoolRoof(f, w, h)
    const span = w / 9
    row(9, w, (x, i) => {
      if (!busy(x, 1.214)) casement(f, x, 1.631, 1.542, 2.552, 0.161, i, linen)
      casement(f, x, 5.687, 1.542, 2.622, 0.158, i + 5, linen)
      band(f, x, 8.738, 0.217, 1.475, 0.234, 0x7a5e51)
      for (const s of sides) {
        ledge(f, x + s * span * 0.406, h * 0.516, 0.262, 0.343, h - 0.937, 0.244, 0xcea989, 1)
        ledge(f, x + s * span * 0.406, h - 0.889, 0.314, 0.458, 0.175, 0.302, cream)
      }
    })
    ledge(f, 0, 4.906, 0.311, w, 0.177, 0.297, cream)
    ledge(f, 0, h - 0.432, 0.389, w, 0.263, 0.414, 0xb58e77)
    row(7, w - 0.948, (x) => band(f, x, h - 0.223, 0.197, 1.883, 0.23, 0x69554b))
  } else {
    f.panel(0, 0.93, h - 1, 0.107, w - 0.926, 0xab896b, 1)
    row(3, w - 1.07, (x) => ribbon(f, x, h - 2.582, h - 1.13, 0.138, 1.312, 2, ash))
    ledge(f, 0, 3.941, 0.226, w, 0.246, 0.263, 0x876953)
    ledge(f, 0, h - 0.163, 0.413, w + 0.051, 0.264, 0.432, 0x765443)
  }
}
export function buzandFace({ id, profile }, k) {
  if ((id === 532546020 && k === 2) || (id === 532546021 && (k === 4 || k === 5))) return park
  if (id === 532546017 && k === 4) return cornerHotel
  if ((id === 532566175 || id === 532566176) && k === 2) return paired
  if (id === 31667076 && k === 2) return vernissageApartments
  if (id === 31728629) return k >= 10 && k <= 15 ? wing : upperOffice
  if (id === 362752278 && k === 2) return gallery
  if (id === 1523400941 && k === 4) return theatre
  if (id === 20424610 && [5, 9, 11, 12, 14].includes(k)) return arcade7
  if ((id === 801972209 || id === 1042654432) && k === 2) return strip
  if (id === 603468226 && k === 11) return longLoggias
  if (id === 173656556 && ((k === 1 && profile.front === 0) || (k === 2 && profile.front === 3)))
    return verneuil
  if (id === 603468223 && k === 2) return archesWest
  if (id === 603468224 && [10, 12, 13].includes(k)) return parkHotel
  if (id === 173656547 && [5, 6, 7].includes(k)) return century
  if (id === 800469024 && k >= 3 && k <= 10) return endBlock
  if (id === 173656549 && [10, 11, 12].includes(k)) return school
  if (id === 31667078 && (k === 2 || k === 3)) return cadastre
  if (openBuzand(id)) return shellFace
  if (id === 1063692914) return senior
  if (id === 20424658) return vacant
  if (id === 1063692910 || id === 1063692912 || id === 1063692908) return low
  if ((id === 1052263297 && (k === 0 || k === 3)) || (id === 1013678614 && k === 0)) return oldStone
  if (id === 20424660 && k === 0) return kaze
}
