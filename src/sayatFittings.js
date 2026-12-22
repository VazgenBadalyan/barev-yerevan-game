// Yard fittings drawn into the host building's mesh. Dimensions and
// placement are estimated from the linked photos in ABOVYAN.md.
import { band, ledge, row, sides } from './amiryanStone.js'
import { fence, climbingFrame, chute, garages } from './sayatYards.js'
const green = 0x28634f,
  maroon = 0x944737,
  mustard = 0xe0ac43,
  blue = 0x3c7f92
const zinc = 0x929391,
  charcoal = 0x474348,
  mint = 0xb5cbbc

function path(f, x, z, w, d, y, color) {
  const a = x - w / 2,
    b = x + w / 2,
    u = z - d / 2,
    v = z + d / 2
  f.quad(
    [
      [a, y, u],
      [a, y, v],
      [b, y, v],
      [b, y, u],
    ],
    21,
    color,
  )
}
function rail(f, r) {
  const { x, z, w, d, top } = r
  const front = w > d,
    n = Math.ceil((Math.max(w, d) * 2) / 0.195)
  for (let i = 0; i <= n; i++) {
    const a = (2 * i) / n - 1
    const t = front ? x + w * a : x
    const q = front ? z : z + d * a
    const heavy = i % 11 === 0 || i === n
    const width = heavy ? 0.078 : 0.024
    ledge(f, t, top * 0.5, q + width / 2, width, top, width, heavy ? maroon : green)
  }
  for (const h of [0.179, top - 0.184, top]) ledge(f, x, h, z + d, 2 * w, 0.049, d * 2, green)
}
function slide(f) {
  const { x, z, d } = climbingFrame
  const y = chute.top
  ledge(f, x, y - 0.072, z + d, 1.674, 0.155, 2 * d, blue)
  for (const s of sides) {
    for (const t of sides) ledge(f, x + s * 0.742, 1.264, z + t * 0.743 + 0.06, 0.117, 2.51, 0.119, maroon)
    ledge(f, x + s * 0.742, y + 0.439, z + d, 0.061, 0.086, 2 * d, green)
    for (let j = 0; j < 6; j++)
      ledge(f, x + s * 0.742, y + 0.224, z - 0.557 + j * 0.232, 0.041, 0.44, 0.043, green)
    for (const t of sides) {
      const a = x + s * 0.964
      f.quad(
        [
          [x, 2.808, z],
          [x, 2.808, z + t * 1.053],
          [a, 2.439, z + t * 1.053],
          [a, 2.439, z],
        ],
        21,
        t * s > 0 ? 0xb3392c : 0xc84731,
      )
    }
    ledge(f, x + s * 0.921, 2.427, z + 1.045, 0.11, 0.099, 2.081, maroon)
    ledge(f, x + s * 0.318, y / 2, z - d + 0.126, 0.079, y, 0.115, green)
  }
  for (let j = 0; j < 6; j++) ledge(f, x, (j + 1) * 0.175, z - d + 0.134, 0.705, 0.067, 0.12, mustard)
  const skin = (s, t, rise) => [
    x + s * 0.327,
    y - (y - 0.179) * t * t * (3 - 2 * t) + rise,
    chute.z + chute.d * (2 * t - 1),
  ]
  for (let j = 0; j < 12; j++) {
    const a = j / 12,
      b = (j + 1) / 12
    const strip = (i, h, k, v, c) =>
      f.quad([skin(i, a, h), skin(i, b, h), skin(k, b, v), skin(k, a, v)], 21, c)
    strip(-1, 0, 1, 0, mustard)
    strip(1, -0.053, -1, -0.053, 0xc58d25)
    for (const s of sides) {
      strip(s, -0.053, s, 0.143, 0xd48b2d)
      strip(s, 0.143, s * 1.115, 0.143, 0xf8cb54)
    }
  }
}
export function nurseryYard(f) {
  path(f, 0, 4.645, 20.88, 8.974, 0.062, 0x94816e)
  path(f, 3.23, 4.561, 1.609, 9.23, 0.075, 0xb4a18c)
  path(f, -1.64, 5.574, 3.632, 5.364, 0.077, 0x84624f)
  for (const wall of fence) rail(f, wall)
  slide(f)
  for (const u of [-6.58, 7.69]) {
    ledge(f, u, 0.448, 2.168, 1.931, 0.109, 0.481, 0x9d6848)
    ledge(f, u, 0.809, 1.789, 1.968, 0.281, 0.083, 0x87573c)
    for (const s of sides) ledge(f, u + s * 0.748, 0.417, 1.988, 0.078, 0.854, 0.18, green)
  }
  // The yellow service line rises at each end of the path.
  for (const x of [-10.44, 10.44]) ledge(f, x, 2.082, 9.224, 0.088, 4.193, 0.094, maroon)
  ledge(f, 0, 4.182, 9.215, 20.979, 0.086, 0.101, 0xb49946)
}

// The lane approaches the utility shed from its narrow end.
function serviceDoor(f, left, z) {
  const trim = (u, y, w, h, offset, tone) => {
    const a = left - offset,
      b = z + u - w / 2,
      c = b + w
    f.quad(
      [
        [a, y, b],
        [a, y, c],
        [a, y + h, c],
        [a, y + h, b],
      ],
      21,
      tone,
      null,
      0.82,
    )
  }
  trim(0, 0, 3.874, 2.549, 0.019, charcoal)
  trim(0, 0.054, 3.612, 2.355, 0.036, 0xa1a9ab)
  for (let j = 0; j < 14; j++) trim(0, 0.131 + j * 0.165, 3.612, 0.022, 0.049, 0x6e787c)
  trim(0, 0.053, 3.652, 0.109, 0.06, charcoal)
  trim(-1.112, 1.398, 0.367, 0.273, 0.063, 0xf2edd7)
  trim(-1.112, 1.539, 0.328, 0.052, 0.074, 0x4b6d84)
  trim(0, 0.273, 0.337, 0.079, 0.072, charcoal)
  ledge(f, left - 0.163, 2.579, z + 2.041, 0.483, 0.095, 4.084, 0x485957)
  ledge(f, left - 0.083, 2.719, z + 2.332, 0.066, 0.066, 4.664, 0xc4a45a)
  ledge(f, left - 0.083, 1.362, z - 2.115, 0.065, 2.722, 0.066, 0xc4a45a)
}

export function garageCourt(f) {
  for (const [i, { x, z, w, d, top }] of garages.entries()) {
    const front = z + d,
      back = z - d,
      tone = i ? 0xc0b9aa : 0x8a8580
    ledge(f, x, top / 2, front, 2 * w, top, 2 * d, tone, 27.15)
    // Close the side facing the apartment wall too.
    f.panel(x, 0, top, back, 2 * w, tone, 27.16)
    ledge(f, x, top - 0.06, front + 0.182, 2 * w + 0.227, 0.147, 2 * d + 0.367, i ? 0xc4bfb3 : charcoal)
    if (i) {
      row(3, 4.167, (u) => band(f, u, top - 0.668, front + 0.03, 0.46, 0.256, charcoal), x)
      for (const s of sides)
        f.quad(
          [
            [x, top + 0.63, front + 0.163],
            [x, top + 0.63, back - 0.163],
            [x + s * (w + 0.167), top, back - 0.163],
            [x + s * (w + 0.167), top, front + 0.163],
          ],
          21,
          0xd2cebf,
        )
    } else {
      serviceDoor(f, x - w, z)
      for (const s of sides) {
        const u = x + s * 1.452
        ledge(f, u, 1.168, front + 0.096, 2.817, 2.343, 0.088, s > 0 ? zinc : 0xc8c2ae)
        if (s > 0) band(f, u, 1.13, front + 0.11, 0.039, 2.26, charcoal)
        else for (let j = 1; j < 15; j++) band(f, u, j * 0.152, front + 0.111, 2.797, 0.021, greySeam)
        ledge(f, u, 1.106, front + 0.153, 0.046, 0.189, 0.051, charcoal)
      }
      ledge(f, x, 2.43, front + 0.375, w * 2, 0.099, 0.386, 0x65605a)
      ledge(f, x - w, 1.947, front, 0.101, 3.907, 0.126, 0x5f685f)
      ledge(f, x - w, 3.877, front, 0.097, 0.091, front - 0.234, mint)
    }
  }
  // Tuff retaining wall around the planted strip opposite the entrances.
  ledge(f, -4.68, 0.202, 10.122, 9.115, 0.413, 0.38, 0x948374, 27.17)
  ledge(f, -4.68, 0.444, 10.169, 9.201, 0.083, 0.481, 0xb3a694)
}
const greySeam = 0x837d76
