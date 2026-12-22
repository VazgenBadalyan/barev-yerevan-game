import { orb, cyl, label, rnd } from './engine.js'
import { landingDepth, terrace, poetTreads, gardenBanks } from './moskovyanWalk.js'
const pink = 0xd59b87,
  red = 0x895949,
  edge = 0xe2b59d,
  iron = 0x373239,
  grey = 0x7b7975
const sides = [-1, 1]
// Stone voussoirs and inner soffits wrap around a true opening. The back
// of the portico stays recessed so the column pairs cast separate shadows.
function arch(f, x, spring, r) {
  const n = 26
  const pt = (j, d, z) => [x + d * Math.cos((j * Math.PI) / n), spring + d * Math.sin((j * Math.PI) / n), z]
  const hi = 19.33
  for (let i = 0; i < n; i++) {
    const a = pt(i, r, 1.71),
      b = pt(i + 1, r, 1.71)
    f.quad([a, b, [b[0], hi, 1.71], [a[0], hi, 1.71]], 0, pink)
    f.quad([a, b, pt(i + 1, r, 0.08), pt(i, r, 0.08)], 0, 0x9c6556)
    f.quad(
      [
        pt(i + 0.023, r, 1.756),
        pt(i + 0.977, r, 1.756),
        pt(i + 0.977, r + 0.327, 1.756),
        pt(i + 0.023, r + 0.327, 1.756),
      ],
      0,
      i % 3 ? edge : 0xc8886e,
    )
    f.quad(
      [
        pt(i, r + 0.355, 1.778),
        pt(i + 1, r + 0.355, 1.778),
        pt(i + 1, r + 0.43, 1.778),
        pt(i, r + 0.43, 1.778),
      ],
      0,
      red,
    )
  }
}
function rail(f, x, y, z, w) {
  for (const dy of [0.121, 0.959]) f.box(iron, x, y + dy, z, w, 0.065, 0.078)
  const count = Math.round(w / 0.143)
  for (let i = 0; i <= count; i++) {
    const u = x + w * (i / count - 0.5)
    f.box(iron, u, y + 0.52, z, 0.034, 0.931, 0.042)
    if (i % 2 === 0) f.box(iron, u, y + 0.56, z, 0.109, 0.109, 0.054, Math.PI / 4)
  }
}
function retaining(f) {
  const base = terrace
  for (let i = 0; i < 6; i++) {
    const bank = gardenBanks[i + (i >= 3 ? 1 : 0)]
    const side = Math.sign(bank.x)
    const full = bank.w * 2,
      depth = bank.d * 2,
      z = bank.z
    const rear = base - (i % 3) * 18 * 0.146,
      front = rear - 18 * 0.146
    const t = bank.x - side * bank.w,
      u = bank.x + side * bank.w
    const a = z - bank.d,
      b = z + bank.d
    f.quad(
      [
        [t, rear - 0.055, a],
        [u, rear - 0.055, a],
        [u, front - 0.055, b],
        [t, front - 0.055, b],
      ],
      21,
      0x718143,
    )
    for (const x of [t, u])
      f.quad(
        [
          [x, rear - 0.04, a],
          [x, front - 0.04, b],
          [x, -0.66, b],
          [x, -0.66, a],
        ],
        22,
        grey,
      )
    for (let j = 0; j < 18; j++) {
      const s = poetTreads[(i % 3) * 18 + j]
      f.box(0xb9ada2, t, s.top - 0.419, (s.start + s.end) / 2, 0.205, 1.094, s.end - s.start + 0.012)
    }
    // Small irregular beds at either side of the granite stairs.
    for (let j = 0; j < 8; j++) {
      const v = (j + 0.43) / 8,
        x = t + side * rnd(0.78, full - 0.57)
      const y = rear + (front - rear) * v
      const [X, Z] = f.point(x, a + v * depth)
      orb(j % 3 ? 0x597335 : 0x4a612a, X, y, Z, 0.77, 0.428, 0.71)
      for (let k = -2; k <= 2; k++)
        orb(
          [0xf9b73a, 0xd74b2c, 0xffdb63][(j + i) % 3],
          X + k * 0.108,
          y + rnd(0.177, 0.291),
          Z + rnd(-0.144, 0.145),
          0.153,
          0.132,
          0.146,
        )
    }
    if (i % 3 === 0) {
      f.box(grey, bank.x, base * 0.5, 1.335, full, base, 2.67)
      f.panel(bank.x, -0.29, base, 2.688, full, 0x948a83, 22)
      rail(f, bank.x, base, 2.544, full)
    }
  }
  for (const side of sides) {
    // The retaining walls step down on either side of the landing.
    for (let j = 0; j < 5; j++) {
      const h = base - 1.28 + j * 0.273,
        z = 6.846 - j * 0.695,
        x = side * (7.38 - j * 0.234),
        w = 3.671 + j * 0.468
      f.box(grey, x, h * 0.5 - 0.285, z, w, h + 0.58, 0.705)
      f.panel(x, -0.35, h, z + 0.358, w, 0x90877f, 22)
      f.box(0xb7ada4, x, h, z, w + 0.081, 0.163, 0.794)
    }
  }
  // A bronze relief of the poet with an open volume, cast into the left wall.
  const metal = 0x684630
  const oval = (x, y, d, w, h, c = metal) => orb(c, x, y, 7.319, w, h, d)
  oval(-7.35, base - 2.394, 0.373, 1.279, 0.857)
  oval(-7.21, base - 1.899, 0.475, 0.827, 1.161)
  oval(-7.155, base - 1.152, 0.356, 0.519, 0.634, 0x976646)
  oval(-7.253, base - 0.981, 0.439, 0.538, 0.421, 0x513d31)
  oval(-6.936, base - 1.16, 0.417, 0.201, 0.113, 0x96654b)
  oval(-7.073, base - 1.394, 0.454, 0.409, 0.34, 0x543929)
  for (const s of sides) {
    f.box(0x916244, -6.662 + s * 0.184, base - 1.686, 7.621, 0.404, 0.104, 0.341, s * 0.263)
    oval(-6.972 + s * 0.431, base - 1.839, 0.527, 0.472, 0.204, 0x805537)
    f.box(0x553423, -7.67 + s * 0.188, base - 2.796, 7.338, 0.224, 0.984, 0.21, 0.386)
  }
}
export function poetHouse(f, outline) {
  const h = 19.39,
    top = terrace,
    spring = 15.925
  outline(h, pink, (e, w) => {
    if (e.z > -0.5) return
    for (let j = 0; j < Math.floor(w / 3.6); j++)
      for (const y of [2.246, 8.343, 13.556])
        e.window(-w / 2 + 2.071 + j * 3.6, y, y + 2.394, 1.42, 0.117, j % 5)
  })
  f.panel(0, top, h - 0.06, 0.057, 16.94, 0xb5745c, 1, 0.766)
  f.box(grey, 0, (top - 0.24) / 2, 1.32, 17.83, top + 0.24, landingDepth)
  f.box(0xc2b8af, 0, top - 0.071, 1.32, 17.91, 0.144, landingDepth)
  for (const s of sides) {
    f.box(0x55291d, s * 0.685, top + 1.629, 0.15, 1.35, 3.254, 0.133)
    f.box(0xc79986, s * 1.561, top + 1.736, 0.193, 0.331, 3.55, 0.419)
    f.box(0xc0995d, s * 0.202, top + 1.5, 0.38, 0.04, 0.49, 0.06)
    for (let j = -1; j <= 1; j++)
      f.box(0x824f37, s * 0.685 + j * 0.337, top + 1.601, 0.228, 0.229, 2.79, 0.097)
    f.box(pink, s * 8.48, (h + top) / 2, 0.84, 1.514, h - top, 1.741)
  }
  f.box(edge, 0, top + 3.497, 0.183, 3.555, 0.285, 0.451)
  f.sign(label('ՀՈՎՀԱՆՆԵՍ ԹՈՒՄԱՆՅԱՆ', '#623d35', '#fcdfa8', 9.6), 0, top + 3.892, 0.299, 3.67, 0.372)
  for (let i = -1; i <= 1; i++) {
    const x = i * 5.324,
      r = i ? 1.991 : 2.547
    arch(f, x, spring, r)
    f.window(x, top + 4.433, top + 7.228, 1.787, 0.108, 2)
    f.box(edge, x, top + 4.063, 0.791, i ? 4.91 : 5.813, 0.263, 1.603)
    rail(f, x, top + 4.195, 1.427, r * 2)
  }
  for (const side of sides)
    for (const x of [2.928, 7.771]) {
      f.box(pink, side * x, (spring + h) / 2, 0.853, 0.955, h - spring, 1.728)
      for (const dx of [-0.289, 0.289]) {
        const u = side * x + dx
        f.pillar(u, 1.489, top, spring, 0.276, edge)
        f.box(0xc38c72, u, spring - 0.44, 1.496, 0.681, 0.265, 0.76)
        f.box(0xeab99d, u, spring - 0.227, 1.497, 0.704, 0.112, 0.797)
        cyl(0x925f4b, u, spring - 0.416, 1.886, 0.097, 0.045, Math.PI / 2)
      }
    }
  for (const side of sides) {
    const y = h - 0.14,
      peak = h + 1.602
    f.quad(
      [
        [0, y, 1.795],
        [side * 9.355, y, 1.795],
        [0, peak, 1.795],
        [0, peak, 1.795],
      ],
      0,
      pink,
    )
    f.box(red, side * 4.706, (y + peak) / 2, 1.02, 9.741, 0.343, 2.117, -side * 0.183)
    f.box(edge, side * 4.706, (y + peak) / 2 - 0.31, 1.81, 9.741, 0.125, 0.447, -side * 0.183)
  }
  retaining(f)
  for (let i = 0; i < poetTreads.length; i++) {
    const { top: y, half, start, end } = poetTreads[i]
    f.box(
      i % 2 ? 0xaaa094 : 0xa0948a,
      0,
      (y - 0.81) / 2,
      (start + end) / 2,
      half * 2,
      y + 0.81,
      end - start + 0.003,
    )
    f.box(0xcec3b8, 0, y - 0.031, end, half * 2, 0.062, 0.057, 0, false)
    for (let x = -2.5 + (i % 2) * 0.535; x < half; x += 1.232)
      f.box(0x847d75, x, y - 0.072, end + 0.002, 0.013, 0.142, 0.011, 0, false)
  }
  for (const side of sides) {
    rail(f, side * 6.09, -0.21, 21.127, 4.131)
    f.box(grey, side * 4.116, 0.512, 21.127, 0.348, 1.657, 0.353)
    f.box(edge, side * 4.116, 1.353, 21.127, 0.411, 0.105, 0.415)
  }
}
