// West side of Koghbatsi beside the service lane to the two Buzand yards.
// The photographed street, inferred courtyard walls and roof observations
// are recorded separately in BUZAND.md.
import { band, ledge, row, casement, opening, sides, iron, linen } from './amiryanStone.js'
import { ac, dish } from './amiryanWest.js'
import { wall } from './assemblyFronts.js'
import { vines } from './sarmenFronts.js'
import { washing } from './sayatCourts.js'

const zinc = 0x73858a,
  gold = 0xb99b6d,
  charcoal = 0x363337,
  cream = 0xe3cba3
function rail(f, x, y, z, w, c, ornate = false) {
  const n = Math.max(2, Math.round(w / (ornate ? 0.368 : 1.31)))
  const span = w / n
  band(f, x, y + 0.98, z, w, 0.067, c)
  band(f, x, y + 0.099, z, w, 0.061, c)
  row(
    n,
    w,
    (u) => {
      band(f, u + span / 2, y + 0.538, z, 0.042, 0.9, c)
      if (ornate) {
        // Two open iron loops per panel, joined at the waist.
        for (const s of sides) {
          const pt = (a) => [
            u + Math.sin(a) * span * 0.411,
            y + 0.538 + s * (0.206 + 0.189 * Math.cos(a)),
            z + 0.014,
          ]
          let a = pt(0)
          for (let j = 1; j <= 8; j++) {
            const b = pt((j * Math.PI) / 4)
            f.quad([a, b, [b[0] + 0.024, b[1] + 0.019, b[2]], [a[0] + 0.024, a[1] + 0.019, a[2]]], 21, c)
            a = b
          }
        }
        band(f, u, y + 0.54, z, 0.046, 0.086, gold)
      } else {
        for (const s of sides) {
          band(f, u + s * (span / 2 - 0.116), y + 0.545, z, 0.034, 0.627, c)
          band(f, u, y + 0.54 + s * 0.312, z, span - 0.193, 0.035, c)
        }
      }
    },
    x,
  )
  band(f, x - w / 2, y + 0.54, z, 0.042, 0.9, c)
}
function barred(f, x, y, w, h, i, bright = false) {
  casement(f, x, y, w, h, 0.114, i, bright ? linen : 0x6e564c, 0x879497)
  const ink = bright ? 0x827e72 : 0x322c29
  row(Math.round(w / 0.173), w, (u) => band(f, u, y + h / 2, 0.243, 0.022, h, ink), x)
  for (const t of [0.16, 0.48, 0.82]) band(f, x, y + t * h, 0.248, w, 0.025, ink)
}
function timber(f, x, y, w, h, c) {
  ledge(f, x, y + h / 2, 0.141, w + 0.193, h + 0.08, 0.133, 0x382c2b)
  band(f, x, y + h / 2, 0.157, w, h, c)
  for (const s of sides) {
    const u = x + s * w * 0.248
    for (const [mid, ht] of [
      [0.244, 0.35],
      [0.705, 0.49],
    ]) {
      band(f, u, y + h * mid, 0.174, w * 0.401, h * ht, 0x412e27)
      band(f, u, y + h * mid, 0.189, w * 0.339, h * ht - 0.077, c)
    }
    band(f, x + s * 0.071, y + 0.96, 0.219, 0.043, 0.296, 0xd4b98d)
  }
}
function riser(f, x, base, top, d = 0.34) {
  ledge(f, x, (base + top) / 2, d, 0.132, top - base, 0.147, zinc)
  for (const y of [base + 0.3, top - 0.19]) band(f, x, y, d + 0.02, 0.194, 0.11, 0x4a5c60)
}
function pipe(f, x, y, width, d = 0.37) {
  ledge(f, x, y, d, width, 0.134, 0.166, zinc)
  band(f, x, y + 0.043, d + 0.004, width, 0.033, 0xb6c3c6)
}
function grill(f, w, h, g) {
  const step = (h - 3.383) / 3
  ledge(f, 0, 1.58, 0.088, w, 3.62, 0.085, 0x242328)
  for (const s of sides) {
    const x = 2.038 * s
    f.panel(x, 0.13, 2.531, 0.123, 3.27, 0xdbcab5, s > 0 ? 13 : 14, 0.86)
    for (const u of [-1.61, -0.68, 0.65, 1.61]) band(f, x + u, 1.333, 0.14, 0.061, 2.466, charcoal)
    band(f, x, 2.83, 0.152, 3.33, 0.69, s > 0 ? 0xbf6b36 : 0x343039)
  }
  timber(f, -0.137, g(-0.137), 0.986, 2.32, 0x7b8285)
  ledge(f, 0, 0.092, 0.344, w, 0.185, 0.332, 0x7d7978)
  for (let j = 0; j < 2; j++) {
    const y = 3.336 + j * step
    ledge(f, 0, y, 1.097, w + 0.104, 0.222, 1.082, charcoal)
    for (const x of [-2.64, 0, 2.72]) {
      const door = x > 2 === (j === 0)
      casement(f, x, y + (door ? 0.14 : 0.875), 1.288, door ? 2.32 : 1.585, 0.102, j + 2, linen, 0x8c9092)
    }
    const tint = j === 0 ? 0xe1ae2a : 0x9ea9a6
    rail(f, 0, y + 0.113, 1.073, w, tint)
    for (const s of sides)
      for (const a of [0.17, 0.55, 1.09]) ledge(f, s * (w / 2 - 0.04), y + a, 1.081, 0.061, 0.044, 1.01, tint)
    ac(f, w * 0.413, y + 2.932)
  }
  vines(f, 1.829, step + 4.23, 2.15, 1.231, 1)
  for (const x of [-2.51, 0, 2.51]) {
    opening(f, x, h - 2.5, h - 1.4, 0.49, 0.425, 0.19, 0.117, cream)
    casement(f, x, h - 2.49, 0.926, 1.111, 0.088, 4)
  }
  // Two sharply pitched planes cap this end above the third-floor railing.
  for (const s of sides) {
    const u = (s * w) / 2
    f.quad(
      [
        [u, h, 0.08],
        [0, h, 0.08],
        [0, h + 1.06, 0.08],
        [0, h + 1.06, 0.08],
      ],
      1,
      0xcfc5b6,
    )
    f.quad(
      [
        [u, h, 0.194],
        [0, h + 1.06, 0.194],
        [0, h + 1.18, 0.194],
        [u, h + 0.134, 0.194],
      ],
      21,
      zinc,
    )
  }
}
function grillWall(b, k, f, w, h, g) {
  wall(f, w, h, g, k === 1 ? 0xbab6ab : 0x886652)
  if (k === 1) grill(f, w, h, g)
  else if (k === 2 || k === 0) {
    // Exposed stone on both party walls, banded in concrete.
    for (let j = 1; j <= 3; j++) band(f, 0, 3.29 + (j - 1) * 3.43, 0.078, w, 0.191, 0xb69a84)
    for (const x of [-w * 0.456, 0, w * 0.456]) band(f, x, h / 2, 0.074, 0.24, h, 0xb6a18f)
    if (k === 2) {
      riser(f, -w / 2 + 0.217, 0, 6.19)
      ac(f, -w / 2 + 1.21, 4.236)
    }
  }
}
function pilasters(f, w, h, g) {
  const rim = 0xb69471,
    s = 3.268
  band(f, 0, 0.109, 0.06, w, 0.918, 0x725949)
  for (let j = 0; j < 7; j++) band(f, 0, 0.48 + j * 0.397, 0.076, w, 0.02, 0x776354)
  const xs = [-6.38, -4.32, -1.84, 0.19, 2.205, 4.753, 6.74]
  xs.forEach((x, i) => {
    if (i === 0 || i === 6) timber(f, x, g(x), 1.267, 2.672, i === 0 ? 0x512c2a : 0x6b4335)
    else barred(f, x, 0.471, 1.121, 2.013, i)
    casement(f, x, s + (i > 4 ? 0.124 : 0.813), 1.29, i > 4 ? 2.45 : 1.761, 0.093, i)
    ledge(f, x, s + 2.722, 0.292, 1.687, 0.141, 0.241, rim)
    if (i <= 4) {
      band(f, x, s + 0.412, 0.164, 1.391, 0.531, 0x674d39)
      band(f, x, s + 0.412, 0.177, 1.284, 0.428, rim)
      for (const dx of [-0.421, 0, 0.421]) {
        f.quad(
          [
            [x + dx - 0.164, s + 0.414, 0.184],
            [x + dx, s + 0.566, 0.184],
            [x + dx + 0.164, s + 0.414, 0.184],
            [x + dx, s + 0.251, 0.184],
          ],
          21,
          0x7a5c45,
        )
      }
    }
  })
  for (const x of [-7.327, -3.128, 3.529, 7.65]) {
    ledge(f, x, s + 1.523, 0.202, 0.649, 3.047, 0.186, 0xd5b98e, 1)
    row(5, 0.513, (u) => band(f, u, s + 1.6, 0.235, 0.031, 2.666, 0xa58363), x)
    for (const y of [s + 0.196, s + 2.938]) ledge(f, x, y, 0.32, 0.809, 0.189, 0.302, rim)
  }
  ledge(f, 5.58, s, 0.893, 4.283, 0.211, 0.877, 0xb7a18a)
  rail(f, 5.58, s + 0.1, 0.872, 4.209, 0x4a504e, true)
  for (const u of [3.484, 7.672])
    for (const dy of [0.23, 1.08]) ledge(f, u, s + dy, 0.886, 0.05, 0.06, 0.851, iron)
  ledge(f, 0, h - 0.85, 0.305, w, 0.142, 0.282, rim)
  row(46, w, (u) => band(f, u, h - 0.623, 0.212, 0.114, 0.206, 0x886d52))
  ledge(f, 0, h - 0.319, 0.409, w + 0.164, 0.214, 0.403, rim, 1)
  ledge(f, -6.38, 2.86, 0.665, 1.792, 0.087, 0.648, 0x763842)
  // The blue-grey main crosses the lane to the black shopfront at 39.
  // Close the back of the exposed span too, for the walk back out.
  pipe(f, 0, 2.963, w + 0.21, 0.41)
  const span = 5.93
  pipe(f, -(w + span) / 2, 2.963, span, 0.41)
  f.quad(
    [
      [-w / 2, 2.896, 0.244],
      [-w / 2 - span, 2.896, 0.244],
      [-w / 2 - span, 3.03, 0.244],
      [-w / 2, 3.03, 0.244],
    ],
    21,
    zinc,
  )
  for (const x of [-0.04, -2.66, -5.54]) ledge(f, x - w / 2, 2.963, 0.431, 0.074, 0.166, 0.21, 0x4a5c60)
  riser(f, -w / 2, 0, 3, 0.41)
  riser(f, -w / 2 - 5.409, 3, 5.63, 0.379)
  ledge(f, -w / 2 - 5.69, 5.584, 0.379, 0.685, 0.112, 0.145, zinc)
  riser(f, 3.404, 0, 2.985, 0.409)
  riser(f, -3.462, 3.012, h - 0.15, 0.366)
}

// The shallow arch contains a white glazed door. The eave below the dish
// determines the visible height. The rear wall is an estimate.
function ochre(b, k, f, w, h, g) {
  wall(f, w, h, g, 0x92745b)
  const rim = 0xe2c294
  f.panel(0, -0.21, 4.64, 0.078, w, 0xcdac83, 1)
  band(f, 0, 0.41, 0.106, w, 1.55, 0x78685e)
  for (let i = 0; i < 8; i++) band(f, 0, 1.2 + i * 0.412, 0.085, w, 0.033, 0x977457)
  for (const x of [-3.65, -1.88, -0.106, 1.65]) {
    opening(f, x, 1.289, 3.242, 0.738, 0.172, 0.164, 0.096, rim, 0.076)
    barred(f, x, 1.31, 1.367, 1.932, 1, true)
    band(f, x, 0.715, 0.131, 1.275, 0.453, 0xb79773)
    band(f, x, 0.725, 0.146, 1.044, 0.291, 0x806447)
    band(f, x, 0.11, 0.139, 0.992, 0.177, iron)
  }
  const door = -5.75
  opening(f, door, 0, 3.176, 0.913, 0.291, 0.217, 0.142, rim, 0.136)
  for (const s of sides) {
    const x = door + s * 0.435
    f.panel(x, 0.06, 3.192, 0.187, 0.821, 0x8aabb8, 29)
    for (const v of [-0.396, 0, 0.396]) band(f, x + v, 1.625, 0.21, 0.054, 3.18, linen)
  }
  for (const y of [0.19, 1.12, 1.268, 2.69, 3.14]) band(f, door, y, 0.213, 1.762, 0.082, linen)
  // Fanlight above the white glazed entrance.
  for (const u of [-0.62, -0.31, 0, 0.31, 0.62]) {
    const height = 0.281 * Math.sqrt(1 - (u / 0.913) ** 2)
    band(f, door + u, 3.166 + height / 2, 0.222, 0.043, height, linen)
  }
  ledge(f, -2.719, 2.901, 0.284, 0.452, 0.201, 0.173, 0xb97342)
  barred(f, 3.658, 1.277, 2.177, 1.727, 4, true)
  timber(f, 5.752, g(5.752), 1.42, 2.67, 0x81553e)
  ac(f, 0.826, 1.709, 0.574)
  dish(f, 3.065, 5.11, 0.31)
  // Long metal eave with a dark timber soffit.
  ledge(f, 0, 4.272, 0.574, w + 0.156, 0.294, 0.564, 0xb6956e)
  ledge(f, 0, 4.52, 0.807, w + 0.253, 0.171, 0.789, 0x847065, 25)
  f.panel(0, 4.607, h - 0.038, 0.091, w, 0x745144, 25)
  row(17, w, (x) => band(f, x, (h + 4.607) / 2, 0.121, 0.043, h - 4.607, 0x644a40))
  pipe(f, 0, 4.062, w + 0.05, 0.635)
  riser(f, -1.027, 0, 4.082, 0.64)
  riser(f, 6.814, 0, 4.081, 0.636)
}
function rusticated(b, k, f, w, h, g) {
  wall(f, w, h, g, 0x70635d)
  for (let j = 0; j < 9; j++) {
    const y = 0.708 + 0.365 * j
    band(f, 0, y, 0.046, w, 0.056, 0x584438)
    band(f, 0, y - 0.049, 0.047, w, 0.033, 0xc49a80)
  }
  f.panel(0, -0.352, 0.716, 0.107, w, 0x5d514c, 22)
  row(4, w - 1.195, (x, i) => {
    const width = i === 0 ? 1.72 : 1.545
    const base = 0.945
    ledge(f, x, 2.015, 0.096, width + 0.35, 2.537, 0.089, 0xa47a63, 1)
    f.panel(x, base, 3.084, 0.103, width, 0x484a49, 29)
    for (const sign of sides) band(f, x + sign * width * 0.467, 2.01, 0.152, 0.087, 2.14, 0x8a7560)
    band(f, x, 2.585, 0.153, width, 0.084, 0x816453)
    ledge(f, x, base, 0.312, width + 0.32, 0.148, 0.31, 0xaf9383)
    // Dark recessed stone heads made of individual wedges.
    row(
      7,
      width + 0.151,
      (u) => {
        const l = u - (width + 0.15) / 14,
          r = u + (width + 0.15) / 14
        const bend = (a) => x + (a - x) * 1.211
        f.quad(
          [
            [l, 3.122, 0.14],
            [r - 0.023, 3.122, 0.14],
            [bend(r) - 0.021, 3.45, 0.14],
            [bend(l), 3.45, 0.14],
          ],
          1,
          0xc59a7d,
        )
      },
      x,
    )
    if (i === 0) row(5, width, (u) => band(f, u, 1.975, 0.152, 0.027, 2.05, 0x844438), x)
  })
  pipe(f, 0.05, 3.582, w - 0.76, 0.507)
  for (const x of [-w / 2 + 0.49, 1.52, w / 2 - 0.342]) riser(f, x, 0, 3.62, 0.507)
  ledge(f, 5.968, 1.532, 0.36, 0.524, 0.413, 0.298, 0xaa392a)
  ledge(f, 0, h - 0.205, 0.456, w + 0.194, 0.208, 0.471, 0x754c38)
}
function smallHouse(b, k, f, w, h, g) {
  const base = Math.min(h, 4.4)
  wall(f, w, h, g, 0xba8869)
  if (k === 1) {
    f.panel(0, -0.3, 1.022, 0.079, w, 0x725349, 22)
    for (const x of [-2.63, -0.05, 2.53]) {
      barred(f, x, 1.489, 1.386, 1.917, 3)
      band(f, x, 2.46, 0.281, 1.411, 1.887, 0x937767)
      for (const s of sides) band(f, x + 0.616 * s, 2.48, 0.317, 0.083, 1.92, 0xab9e8f)
    }
    for (let i = 0; i < 3; i++) band(f, 0, base - 0.254 + i * 0.1, 0.142, w, 0.055, 0x704737)
    ledge(f, 0, base - 0.023, 0.386, w + 0.216, 0.121, 0.38, 0x874e38)
    if (h > base + 0.068) f.panel(0, base + 0.068, h, 0.095, w, 0x926250, 25)
    pipe(f, 0, 3.563, w, 0.533)
  } else {
    timber(f, 1, g(1), 1.45, 2.26, 0x6e5542)
    barred(f, -1.734, 0.783, 1.218, 1.522, 4)
  }
}
function oldRow(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xc49e7b)
  if (k === 3) pilasters(f, w, h, g)
  else if (k === 2) {
    // The utility cabinets are at the street end of this return.
    const corner = w / 2
    f.panel(0, -0.04, 3.04, 0.084, w, 0x837469, 1)
    band(f, 0, 0.243, 0.1, w, 0.49, 0x574d44)
    for (const x of [corner - 0.38, corner - 2.45]) riser(f, x, 0.013, 4.29, 0.252)
    for (const [i, dx] of [0.84, 1.4, 1.96].entries()) {
      const x = corner - dx
      ledge(f, x, 1.46, 0.27, 0.514, 0.83, 0.178, i ? 0x666967 : 0x506c69)
      band(f, x, 1.62, 0.28, 0.222, 0.139, 0x343838)
      for (let j = 0; j < 3; j++) band(f, x, 1.21 + 0.054 * j, 0.281, 0.32, 0.021, iron)
    }
    ledge(f, corner - 1.53, 2.118, 0.24, 1.37, 0.385, 0.143, 0x99958a)
    barred(f, corner - 3.56, 0.894, 1.414, 1.429, 1)
    ac(f, corner - 3.58, 2.73)
    band(f, 0, 3.12, 0.137, w, 0.077, iron)
    row(4, 8.751, (x, i) => casement(f, x, 4.154, 1.163, 1.787, 0.107, 4 + i), 0.78)
  }
}
// Short paired leaves curl out of the box or over a narrow porch beam.
// No extra mesh or material per plant.
function trailingLeaves(f, x, y, z, w, count, seed, flowers) {
  const greens = [0x455832, 0x60733a, 0x344c26, 0x657941]
  row(
    count,
    w,
    (u, i) => {
      const a = 3 + Math.round(4 * Math.sin(i * 1.78 + seed) ** 4)
      for (let j = 0; j < a; j++) {
        const side = (j + i) % 2 ? 1 : -1
        const v = y + 0.101 - 0.082 * j + 0.024 * Math.sin(i + j)
        const mid = u + 0.053 * Math.sin(j * 1.43 + seed)
        const d = z + j * 0.018 + 0.041 * Math.cos(i * 3.17)
        f.quad(
          [
            [mid - 0.09, v, d],
            [mid, v + 0.047, d - 0.03],
            [mid + 0.101, v + 0.044 * side, d + 0.035],
            [mid + side * 0.057, v - 0.112, d + 0.074],
          ],
          21,
          greens[(i + 3 * j + seed) % 4],
        )
      }
      if (flowers && i % 3 !== 0) {
        const h = y + 0.127 * Math.cos(i + seed)
        band(f, u, h, z + 0.136, 0.071, 0.068, i % 2 ? 0xc63f2d : 0xec7954)
      }
    },
    x,
  )
}

// Two independent silver sheet roofs in the 2021 ortho. The trees hide
// most of the walls. Keep these in the list awaiting exterior photographs.
export function yardHouse(b, k, f, w, h, g) {
  const left = b.id === 534599512,
    main = k === 1
  const trim = left ? 0x45645c : 0x6f4634,
    tone = left ? 0xc59c7d : 0xab7561
  wall(f, w, h, g, tone)
  f.panel(0, -0.459, 0.535, 0.075, w, 0x726056, 22)
  ledge(f, 0, h - 0.215, 0.297, w + 0.072, 0.147, 0.287, trim)
  if (k === 0 || k === 2) {
    const s = k === 2 ? -1 : 1
    casement(f, s * 1.8, 4.05, 1.141, 1.483, 0.102, left ? 3 : 4, trim)
    riser(f, s * (w / 2 - 0.23), 0, h - 0.267, 0.188)
    if ((left && k === 2) || (!left && k === 0)) {
      timber(f, -0.36, g(-0.36), 1.211, 2.318, trim)
      vines(f, -0.17, 2.74, 3.06, 0.416, k + 7)
    }
    return
  }
  if (!main) {
    row(4, w - 1.41, (x, i) => {
      if (i !== 1) barred(f, x, 0.933, 1.213, 1.508, i)
      casement(f, x, 4.353, 1.28, 1.58, 0.125, i + 1, trim)
    })
    return
  }
  const door = left ? 3.819 : -3.616
  timber(f, door, g(door), 1.66, 2.527, trim)
  ledge(f, door, 2.635, 0.906, 2.132, 0.127, 0.89, 0x76736a, 25)
  for (const s of sides) {
    const x = door + s * 0.865
    ledge(f, x, 1.328, 0.711, 0.085, 2.654, 0.078, trim)
  }
  const shift = left ? -1.341 : 1.333
  row(3, 7.83, (x, i) => barred(f, x, 0.893, left ? 1.305 : 1.56, 1.648, i + 2), shift)
  if (left) {
    ledge(f, shift, 3.273, 0.932, 8.544, 0.263, 0.914, trim)
    ledge(f, shift, 5.066, 0.836, 8.431, 3.412, 0.803, 0x584639)
    row(
      9,
      8.328,
      (x, i) => {
        f.panel(x, 4.088, 6.439, 0.868, 0.857, i % 4 === 1 ? 0xd3c8b1 : 0x9fa69e, 6 + (i % 6), 0.74)
        band(f, x + 0.438, 5.258, 0.884, 0.047, 2.413, trim)
        band(f, x, 5.892, 0.902, 0.878, 0.072, 0xb8b7a7)
        band(f, x, 3.767, 0.873, 0.837, 0.45, trim)
      },
      shift,
    )
    casement(f, 3.749, 4.099, 1.382, 1.766, 0.173, 1, trim)
    ac(f, 4.916, 4.354, 0.59)
    ledge(f, shift, 6.813, 1.044, 8.679, 0.142, 1.017, 0xb8baca, 25)
    // Three terracotta boxes on the closed gallery at Buzand 47.
    ledge(f, shift, 4.079, 1.108, 8.434, 0.072, 0.268, trim)
    for (const x of [-4.06, -1.321, 0.562]) {
      ledge(f, x, 4.209, 1.089, 0.754, 0.188, 0.176, 0x995139)
      trailingLeaves(f, x, 4.344, 1.112, 0.718, 8, Math.round(x * 8) + 40, true)
    }
  } else {
    row(4, w - 1.108, (x, i) =>
      casement(f, x, i === 2 ? 3.544 : 4.122, 1.414, i === 2 ? 2.441 : 1.842, 0.129, i, linen),
    )
    ledge(f, shift, 3.422, 1.187, 7.729, 0.215, 1.168, 0xa19b8d)
    for (const x of [-2.272, 1.33, 4.997]) ledge(f, x, 5.175, 1.122, 0.101, 3.328, 0.102, trim)
    rail(f, shift, 3.531, 1.121, 7.339, trim)
    washing(f, -0.471, 5.73, 3.602, 1.16)
    ledge(f, shift, 6.881, 1.365, 8.11, 0.151, 1.361, 0x9e9d8a, 25)
    dish(f, -4.09, 6.249, 0.491)
    ac(f, -2.469, 4.303)
  }
  // A timber support under the shallow porch keeps the trailing vine attached.
  ledge(f, door, 2.726, 0.924, 2.516, 0.078, 0.107, trim)
  trailingLeaves(f, door, 2.805, 0.96, 2.528, 26, left ? 3 : 4, false)
  // Keep foliage rooted on the gallery and away from the laundry.
  if (!left) {
    ledge(f, 3.79, 3.681, 1.307, 1.65, 0.243, 0.269, 0x91533b)
    trailingLeaves(f, 3.79, 3.875, 1.314, 1.621, 16, 7, true)
  }
  riser(f, (left ? 1 : -1) * (w / 2 - 0.15), 0, h - 0.25, 0.204)
}

// East side, facing the grill and the heritage houses.
function sunrooms(b, k, f, w, h, g, busy) {
  const render = 0xe6c18e,
    red = 0x75433a
  wall(f, w, h, g, render)
  // Leave the mapped restaurant bay free and keep its original pin and sign.
  for (const x of [-14.3, -11.3, 1.61, 4.381, 7.11, 10.1, 13.67]) {
    if (busy(x, 1.11)) continue
    if (x === 10.1) timber(f, x, g(x), 1.486, 2.615, 0x754128)
    else {
      f.panel(x, 0.08, 2.552, 0.119, 2.661, 0xb8b3ab, x > 2 ? 14 : 12)
      for (const s of sides) band(f, x + s * 0.552, 1.32, 0.174, 0.067, 2.489, linen)
    }
  }
  for (let j = 0; j < 3; j++) {
    const base = 3.326 + 3.431 * j
    row(13, w - 1.112, (x, i) => {
      const tall = j < 2
      const y = base + (tall ? 0.134 : 0.709)
      if ((j === 1 && i % 3 !== 0) || (j === 2 && i % 4 !== 1))
        opening(f, x, y, base + 2.127, 0.779, 0.647, 0.219, 0.135, 0xf0d1a7)
      casement(f, x, y, 1.447, base + 2.187 - y, 0.116, i + j, i >= 10 ? red : linen)
      if (j === 2 && (i === 4 || i === 10)) ac(f, x + 1.102, base + 1.935, 0.643)
    })
    if (j === 2) continue
    for (const [x, width] of [
      [-13.58, 5.62],
      [-6.64, 7.86],
      [2.84, 10.85],
      [12.664, 6.717],
    ]) {
      ledge(f, x, base, 1.043, width, 0.178, 1.014, render)
      rail(f, x, base + 0.103, 1.002, width, j === 0 ? 0x843c37 : 0x513c39)
      if (j === 1 && x === 2.84) {
        f.quad(
          [
            [x - 5.36, base + 2.714, 1.432],
            [x + 5.36, base + 2.714, 1.432],
            [x + 5.36, base + 3.293, 0.074],
            [x - 5.36, base + 3.293, 0.074],
          ],
          21,
          0xe87f29,
        )
        for (const u of [-5.21, 0, 5.21]) ledge(f, x + u, base + 2.681, 1.45, 0.052, 0.063, 1.422, iron)
      }
    }
  }
  vines(f, 13.951, 4.609, 4.2, 1.145, 3)
  ac(f, 1.432, 5.932)
  ac(f, -10.89, 5.852)
  for (const x of [-10.341, -2.534, 8.469]) riser(f, x, 0.28, h - 0.129, 0.358)
}
function eastTower(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, 0xe7b592)
  f.panel(0, -0.431, 7.44, 0.056, w, 0x949696, 22)
  const pitch = (h - 7.44) / 15
  const end = k === 5
  row(end ? 3 : 6, w - 1.036, (x, i) => {
    if (!busy(x, 1.44)) {
      f.panel(x, 0.21, 3.817, 0.145, 2.748, 0x6597af, 29)
      band(f, x, 2.067, 0.162, 0.091, 3.722, iron)
      band(f, x, 2.926, 0.174, 2.77, 0.081, iron)
    }
    f.panel(x, 4.439, 6.73, 0.124, 1.934, 0x7997a1, 29)
    for (let j = 0; j < 15; j++) {
      const y = 7.44 + j * pitch
      if (i === 1 || (!end && i === 4)) {
        f.panel(x, y, y + pitch, 0.101, 3.449, 0x6b4b3d, 21)
        f.panel(x, y + 0.183, y + pitch - 0.297, 0.139, 2.557, 0x879096, 29.2)
        ledge(f, x, y + 0.054, 0.744, 3.476, 0.223, 0.717, 0xe0bfa1)
        band(f, x, y + 0.658, 0.743, 3.429, 1.035, j % 4 === 0 ? 0xbc7043 : 0xe0bb96)
        band(f, x, y + 1.17, 0.781, 3.472, 0.053, iron)
      } else {
        casement(f, x, y + 0.927, 1.678, 1.515, 0.116, j + i, 0xa8674d)
        if ((j + i) % 3 === 1) ac(f, x + 1.344, y + 1.091)
      }
    }
  })
  if (!end) {
    ledge(f, 6.187, 1.151, 0.51, 1.068, 2.266, 0.479, 0xc33354)
    band(f, 6.187, 1.475, 0.521, 0.637, 0.607, 0x614557)
    band(f, 6.187, 1.536, 0.524, 0.49, 0.346, 0x95cccd)
  }
  ledge(f, 0, 7.384, 0.352, w + 0.172, 0.192, 0.353, 0x817875)
}
export function koghLane({ id }, k) {
  if (id === 464941052 && k !== 3) return grillWall
  if (id === 464941051 && (k === 2 || k === 3)) return oldRow
  if (id === 464941050 && k === 1) return ochre
  if (id === 671617440 && k === 1) return rusticated
  if (id === 1435962125 && (k === 0 || k === 1)) return smallHouse
  if (id === 464791035 && k === 3) return sunrooms
  if (id === 464791034 && (k === 4 || k === 5)) return eastTower
}
