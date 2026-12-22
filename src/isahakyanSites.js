import { bench } from './cascade.js'
import { PI, orb, label, cyl, solid, mat } from './engine.js'
import { streets } from './streets.js'
import { chamber, schoolStairs, jets } from './isahakyanPlan.js'
const sides = [-1, 1],
  basalt = 0x645b58,
  shadow = 0x332b29,
  rust = 0xac6945,
  pale = 0xd3b493,
  light = 0xeae1cd,
  brass = 0xc49b63

// The low wings follow the outline. Above them the auditorium tapers in
// both directions. Fan out the mullions with the two sloping jambs.
export function musicHouse(f, outline, h, { tricolor }) {
  for (const [x, z] of [
    [10.83, 14],
    [10.83, 19.3],
    [11.27, 30.8],
    [11.27, 36.4],
    [-13.47, 37.69],
  ])
    bench(x, 0, z, Math.sign(x))
  const stone = 0xb18263,
    glass = 0x718691
  outline(5.26, stone, (e, w) => {
    for (let j = 0; j < 7; j++)
      e.panel(
        0,
        j * 0.636 + 0.68,
        j * 0.636 + 1.308,
        0.018,
        w,
        j % 3 === 0 ? 0xaf7c59 : j % 3 === 1 ? 0x996948 : 0xb18464,
        1,
      )
    if (w < 8 || e.z > -1) return
    if (w > 30) {
      const n = 14
      for (let i = 0; i < n; i++) {
        let x = w * ((i + 0.5) / n - 0.5)
        if (i === 2 || i === 11) {
          e.panel(x, -0.1, 3.15, 0.066, 2.46, 0x363439, 21)
          e.panel(x, 0.12, 2.61, 0.085, 2.21, 0x92a6af, 8)
          for (let j = -1; j <= 1; j++) e.box(brass, x + j * 1.08, 1.32, 0.141, 0.08, 2.74, 0.093)
          e.box(shadow, x, 3.19, 0.71, 3.59, 0.264, 1.64)
          e.sign(label('ՏՈՄՍԱՐԿՂ', '#392620', '#eed5a9', 5), x, 2.895, 0.132, 2.03, 0.396)
        } else if (i > 3 && i < 10) {
          e.panel(x, 1.41, 4.22, 0.052, 1.11, 0x403533, 21)
          e.panel(x, 1.51, 4.18, 0.069, 0.83, glass, (i % 3) + 7)
        }
      }
    }
  })
  // Set the full rear mass behind the narrower front lantern.
  const taper = (face, w1, w2, d1, d2, lo, hi, m) => {
    face.quad(
      [
        [-w1, lo, d1],
        [w1, lo, d1],
        [w2, hi, d2],
        [-w2, hi, d2],
      ],
      1,
      m,
      null,
      0.91,
    )
  }
  const low = 5.28,
    high = h - 0.92
  taper(f, 8.05, 5.93, -4.24, -6.1, low, h, stone)
  taper(f, 8.05, 5.93, -47, -45, low, h, stone)
  for (const s of sides) {
    f.quad(
      [
        [s * 8.05, low, -47],
        [s * 8.05, low, -4.24],
        [s * 5.93, h, -6.1],
        [s * 5.93, h, -45],
      ],
      1,
      stone,
    )
    for (let i = 0; i < 7; i++) {
      const z = -8.3 - 5.62 * i
      f.quad(
        [
          [s * 8.11, low, z - 0.18],
          [s * 8.11, low, z + 0.16],
          [s * 6.05, h, z + 0.16],
          [s * 6.05, h, z - 0.18],
        ],
        1,
        0x744632,
      )
    }
  }
  f.box(0x634537, 0, h, -25.58, 12.18, 0.19, 39.33)
  for (const z of [-5.17, -45.95]) f.box(0x6f4836, 0, h, z, 11.99, 0.186, 2.17)
  for (const side of [f, f.shift(0, -50.8, PI)]) {
    taper(side, 7.78, 5.87, -1.97, -3.14, low, h, 0xa26644)
    for (let i = 0; i < 10; i++) {
      const u = (i - 5) / 5,
        v = u + 0.2
      const a = (k, y, z = 0) => [k * (6.92 - (y - low) * 0.179), y, -1.81 - (y - low) * 0.103 + z]
      for (let j = 0; j < 6; j++) {
        const y = low + ((high - low) * j) / 6,
          Y = low + ((high - low) * (j + 1)) / 6
        side.quad(
          [a(u + 0.009, y), a(v - 0.009, y), a(v - 0.009, Y), a(u + 0.009, Y)],
          21,
          [0x596b75, 0x71818e, 0x677b88, 0x82909c][(i * 3 + j) % 4],
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ],
          0.78,
        )
        side.quad(
          [a(u - 0.009, y, 0.023), a(u + 0.009, y, 0.023), a(u + 0.009, Y, 0.023), a(u - 0.009, Y, 0.023)],
          21,
          shadow,
        )
        side.quad(
          [a(u, Y - 0.091, 0.049), a(v, Y - 0.091, 0.049), a(v, Y, 0.049), a(u, Y, 0.049)],
          21,
          shadow,
        )
      }
    }
    for (const s of sides) {
      side.quad(
        [
          [s * 7.78, low, -1.97],
          [s * 7.78, low, -5.8],
          [s * 5.87, h, -6.24],
          [s * 5.87, h, -3.14],
        ],
        1,
        0x976344,
      )
      side.box(0x9e6b4b, s * 6.41, 10.6, -2.64, 0.87, 11.17, 1.81, s * 0.178)
    }
  }
  // Folded relief screen. The forms are individually extruded, with deeper
  // central ribs and small shadows around the groups of carved figures.
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.861,
      z = -0.23 - 0.081 * i * i
    f.box(0x875336, x, 8.77, z - 1.24, 0.882, 7.36, 2.439)
    f.panel(x, 5.27, 12.45, z, 0.861, i % 2 ? 0xae805e : 0xbb8a67, 1)
    f.box(0x694130, x, 12.47, z - 0.226, 0.863, 0.087, 0.604)
    for (let j = 0; j < 4; j++) {
      let u = x + (j - 1.5) * 0.199,
        y = 7.26 + 0.336 * Math.abs(i) + 0.124 * Math.sin(i * 3 + j),
        t = 1.08 + 0.63 * Math.cos(i + j)
      f.box(j % 2 ? 0xb37b54 : 0x835033, u, y, z + 0.09, 0.132, t, 0.21)
      f.box(0xa56b44, u, y + t * 0.5 + 0.141, z + 0.119, 0.124, 0.216, 0.156)
    }
    f.box(0x996447, x, 11.28, z + 0.072, 0.093, 1.33, 0.138)
    f.box(0xb07f59, x, 10.89, z + 0.11, 0.459, 0.13, 0.154)
  }
  for (const s of sides)
    for (let j = 0; j < 5; j++) {
      const u = s * (0.28 + j * 0.352),
        y = 9.55 - 0.129 * j,
        z = -0.092 - 0.032 * j * j
      f.box(0x784323, u, y, z, 0.258, 2.83 - 0.347 * j, 0.548)
      f.box(0xa16e4d, u, y + 0.05, z + 0.278, 0.184, 2.69 - 0.347 * j, 0.131)
    }
  f.box(stone, 0, 9.364, 0.026, 1.27, 0.804, 0.541)
  f.box(0xb58862, 0, 9.195, 0.293, 0.537, 2.814, 0.312)
  tricolor(f, 0, h + 3.34, -6.14, 1.87, h)
  // Broad low stair and pale granite coping around the shallow pool.
  f.box(basalt, 0, 0.446, -1.98, 32, 1.2, 8.07)
  for (const s of sides) {
    f.box(0x82766b, 12.63 * s, 1.896, -4.01, 6.742, 1.71, 0.55)
    for (let j = -1; j <= 1; j++) f.box(shadow, 12.63 * s + j * 2.12, 1.586, -2, 0.058, 1.134, 0.066)
    for (let j = 0; j < 4; j++) f.box(basalt, 12.63 * s, 1.52 + 0.192 * j, -2, 4.36, 0.052, 0.067)
  }
  for (const rim of streets.hallPools) {
    for (let i = 0; i < rim.length; i++) {
      const a = chamber.local(rim[i].x, rim[i].z),
        b = rim[(i + 1) % rim.length],
        d = chamber.local(b.x, b.z)
      const e = f.shift((a.x + d.x) / 2, (a.z + d.z) / 2, Math.atan2(d.z - a.z, d.x - a.x))
      const length = Math.hypot(d.x - a.x, d.z - a.z),
        n = Math.ceil(length / 1.33)
      e.box(0x867762, 0, 0.138, 0, length + 0.21, 0.494, 0.411)
      for (let j = 0; j < n; j++)
        e.box(
          j % 2 ? 0xbeb3a0 : 0xc9bdad,
          length * ((j + 0.5) / n - 0.5),
          0.408,
          0,
          length / n - 0.016,
          0.139,
          0.544,
        )
    }
  }
  for (const { x } of jets) {
    cyl(0x413d35, x, 0.364, 37.54, 0.48, 0.129)
    cyl(0xd09847, x, 0.439, 37.54, 0.414, 0.085)
    cyl(0x48535d, x, 0.523, 37.54, 0.303, 0.119)
    for (let j = 0; j < 8; j++)
      cyl(
        brass,
        x + Math.sin((j * PI) / 4) * 0.241,
        0.587,
        37.54 + Math.cos((j * PI) / 4) * 0.241,
        0.028,
        0.089,
      )
  }
  const deck = f.shift(-3.69, 13.09)
  deck.box(0x645e55, 0, 0.322, 0, 4.54, 0.729, 4.62)
  deck.box(0xb9ad9d, 0, 0.661, 0, 5.13, 0.205, 5.42)
  deck.box(mat.water, 0, 0.779, 0, 4.79, 0.031, 5.15)
  for (let j = -5; j <= 5; j++) deck.box(0x9ed5de, j * 0.44, 0.537, 2.727, 0.414, 0.348, 0.025)
  solid(-3.69, 13.09, 5.17, 5.26, 0, 0.802)
}

export function abovyanSchool(f, outline, h, { arch, tricolor, flight }) {
  const tint = 0xbf714b
  outline(h, tint, (e, w) => {
    const main = Math.abs(e.z) < 0.17 && w > 38
    const n = main ? 13 : Math.round(w / 3.41)
    e.panel(0, -1.06, 1.51, 0.052, w, basalt, 22)
    e.box(0x7f7166, 0, 1.515, 0.077, w, 0.176, 0.225)
    e.box(pale, 0, h - 0.22, 0.131, w, 0.291, 0.59)
    e.box(0x8d5337, 0, h - 0.491, 0.067, w, 0.128, 0.336)
    for (let i = 0; i < n; i++) {
      const x = w * ((i + 0.5) / n - 0.5)
      if (!main || Math.abs(x) > 7.6) e.window(x, 0.25, 1.18, 1.56, 0.075, i, false)
      for (let j = 0; j < 3; j++) {
        if (main && i === 6 && j < 2) continue
        const y = 2.44 + 3.714 * j
        if (j === 2) {
          arch(e, x, y, y + 1.54, 0.855, 0.085, 0xad603c, 0x574e43)
          e.panel(x, y, y + 1.541, 0.146, 1.64, 0xabc2ce, 8 + (i % 3))
        } else e.panel(x, y - 0.024, y + 2.13, 0.087, 1.793, 0x39312b, 21)
        e.panel(x, y, y + (j === 2 ? 1.486 : 2.06), 0.152, 1.617, 0xb0c1c8, 6 + ((i + 3 * j) % 6), 0.84)
        for (const s of [-1, 0, 1])
          e.box(
            light,
            x + s * 0.78,
            y + (j === 2 ? 0.775 : 1.034),
            0.184,
            0.062,
            j === 2 ? 1.59 : 2.08,
            0.062,
            0,
            false,
          )
        e.box(light, x, y + 1.492, 0.181, 1.656, 0.069, 0.09, 0, false)
        e.box(0xe1c9ac, x, y - 0.028, 0.168, 1.837, 0.083, 0.245)
      }
    }
  })
  // The metal roof sits over the main wing and a lower rear return.
  for (const s of sides) {
    const a = s === 1 ? 0.07 : -20.62
    f.quad(
      [
        [-21.7, h, a],
        [s === 1 ? 21.7 : 29, h, a],
        [17.49, h + 2.89, -10.31],
        [-14.21, h + 2.89, -10.31],
      ],
      21,
      0x98989a,
    )
    const outer = s === 1 ? 21.7 : -21.7
    f.quad(
      [
        [outer, h, 0.07],
        [s === 1 ? 29 : -21.7, h, -20.62],
        [s === 1 ? 17.49 : -14.21, h + 2.89, -10.31],
        [s === 1 ? 17.49 : -14.21, h + 2.89, -10.31],
      ],
      21,
      0x818387,
    )
  }
  for (let i = -20; i < 21; i++)
    f.quad(
      [
        [i, h + 0.026, 0.07],
        [i + 0.037, h + 0.026, 0.07],
        [i * 0.635 + 1.72, h + 2.917, -10.31],
        [i * 0.635 + 1.68, h + 2.917, -10.31],
      ],
      21,
      0xb8b9b4,
    )
  for (const s of sides) {
    f.box(0x9f6447, s * 2.136, 5.737, 0.186, 0.438, 8.313, 0.433)
    f.box(pale, s * 2.006, 5.863, 0.434, 0.141, 8.66, 0.194)
    f.box(0x633522, s * 0.734, 3.018, 0.124, 1.415, 2.704, 0.21)
    for (let i = 0; i < 3; i++) f.panel(s * (0.314 + 0.419 * i), 2.27, 4.12, 0.244, 0.319, 0x768b8e, 8)
    f.box(brass, s * 0.178, 2.969, 0.303, 0.048, 0.574, 0.072)
  }
  f.box(0xd19671, 0, 9.944, 0.245, 4.84, 0.347, 0.687)
  f.box(pale, 0, 10.171, 0.351, 5.192, 0.267, 0.932)
  f.panel(0, 5.874, 9.363, 0.18, 3.591, 0x91a1a8, 8)
  for (let j = -3; j <= 3; j++) f.box(light, j * 0.577, 7.65, 0.223, 0.067, 3.536, 0.081)
  f.box(light, 0, 8.527, 0.226, 3.62, 0.09, 0.088)
  for (let j = -6; j <= 6; j++) cyl(0xe5b085, j * 0.289, 6.31, 0.57, 0.073, 0.812)
  f.box(0xdca37c, 0, 5.884, 0.428, 3.89, 0.24, 0.76)
  f.box(0xdfa57b, 0, 6.71, 0.492, 3.93, 0.174, 0.398)
  f.sign(label('Խ. ԱԲՈՎՅԱՆԻ ԱՆՎԱՆ ԹԻՎ 2 ԴՊՐՈՑ', '#285942', '#f7de99', 7), 0, 5.039, 0.236, 3.58, 0.701)
  for (const s of sides) f.box(0xd59876, s * 2.802, 4.513, 0.136, 0.718, 0.913, 0.196)
  f.box(0x423931, 3.074, 5.45, 0.228, 1.146, 0.621, 0.194)
  orb(shadow, 3.048, 5.881, 0.266, 0.624, 0.797, 0.288)
  tricolor(f, 18.59, 10.85, 0.597, 1.638, 7.19)
  f.box(basalt, 0, 0.736, 1.4, 6.32, 1.971, 2.874)
  arch(f, 0, -0.121, 0.031, 1.37, 2.864, 0x4e433b, 0x514d4c)
  f.box(0x8b7b68, 0, 1.652, 1.475, 6.354, 0.14, 2.906)
  // Outward descents use the same rotated profiles as the contact surfaces.
  for (const [i, s] of sides.entries()) {
    const [, , , width, start, base, top, n, d] = schoolStairs[i]
    flight(f.shift(s * 3.14, 1.53, (-s * PI) / 2), width, start, base, top, n, d, basalt)
    for (let j = 0; j <= n; j++) {
      const x = s * (3.14 + j * d),
        y = top - ((top - base) * j) / n
      cyl(rust, x, y + 0.48, 2.805, 0.078, 0.934)
      orb(0xb8633b, x, y + 0.453, 2.81, 0.211, 0.389, 0.217)
      if (j % 11 === 0) f.box(basalt, x, y + 0.48, 2.81, 0.389, 1.16, 0.348)
    }
    f.box(0x80432c, s * 4.985, 1.792, 2.823, 4.263, 0.133, 0.225, -s * 0.449)
  }
  for (let j = -10; j <= 10; j++) cyl(0x8c5439, j * 0.301, 2.196, 2.823, 0.037, 0.956)
  f.box(0x80432c, 0, 2.676, 2.823, 6.49, 0.125, 0.224)
  solid(0, 2.82, 6.42, 0.132, 0, 2.71)
}
