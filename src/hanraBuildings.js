import { frame } from './sites.js'
import { box, cyl, orb, paint, std, decal, PI, TAU, shade } from './engine.js'
import { Stone } from './stonework.js'
import { glass, letters, plate } from './stationBuildings.js'
import { mansionWalls, yardTrees, yard76, benches76, board76 } from './hanraPlan.js'
import { roomForTree } from './treeSites.js'
import { streets } from './streets.js'

const both = [-1, 1],
  iron = 0x282528,
  sandstone = 0xe7b981,
  amber = 0xc68154,
  // The bare sides: grey-brown plaster, no photo shows them.
  flank = 0x7d6f65,
  tin = 0x8a837b,
  ash = 0x635750,
  edge = 0x978573,
  wood = 0x593423

// The paired arched lights share one hand-drawn wrought iron pattern.
function grille() {
  const map = paint(384, 816, (c, w, h) => {
    c.beginPath()
    c.arc(w / 2, w / 2, w / 2, PI, TAU)
    c.lineTo(w, h)
    c.lineTo(0, h)
    c.closePath()
    c.clip()
    const sky = c.createLinearGradient(0, 0, 40, h)
    for (const [p, v] of [
      [0, '#17171f'],
      [0.41, '#596172'],
      [0.43, '#383940'],
      [1, '#1f1821'],
    ])
      sky.addColorStop(p, v)
    c.fillStyle = sky
    c.fillRect(0, 0, w, h)
    c.lineWidth = 11
    c.strokeStyle = '#211d1b'
    for (let x = 0; x <= w; x += 64) c.strokeRect(x + 1, 0, 2, h)
    c.strokeStyle = '#b8a88d'
    c.lineWidth = 3.2
    for (let i = -1; i < 4; i++)
      for (let j = 0; j < 7; j++) {
        c.save()
        c.translate(64 + 128 * i + (j % 2) * 64, 32 + j * 127)
        for (let a = 0; a < 4; a++) {
          c.rotate(PI / 2)
          c.beginPath()
          c.moveTo(0, 0)
          c.bezierCurveTo(34, -36, 55, -6, 39, 4)
          c.bezierCurveTo(25, 13, 22, -9, 32, -6)
          c.stroke()
        }
        c.rotate(0.785)
        c.fillStyle = '#ebce97'
        c.fillRect(-6, -6, 12, 12)
        c.restore()
      }
  })
  return std(0xffffff, { map, alphaTest: 0.38 })
}
function rim(x, y, z, r, t, d, start, end, n, col) {
  for (let i = 0; i < n; i++) {
    const a = start + ((end - start) * (i + 0.5)) / n
    box(
      i % 2 ? col : edge,
      x + r * Math.cos(a),
      y + r * Math.sin(a),
      z,
      t,
      2 * r * Math.tan((end - start) / (2 * n)) + 0.006,
      d,
      null,
      0,
      0,
      a,
    )
  }
}
function lace() {
  const x = 3.095
  // Projecting ashlar pilasters and a scalloped hood over the stone rose.
  for (const s of both) {
    for (let i = 0; i < 14; i++) {
      box(i % 3 === 0 ? 0x70625a : ash, x + s * 2.605, 0.32 + 0.4 * i, 0.106, 0.766, 0.379, 0.35)
      box(edge, x + s * 2.248, 0.314 + 0.4 * i, 0.216, 0.083, 0.374, 0.199)
    }
    for (const [y, h, w] of [
      [0.41, 0.79, 0.986],
      [0.92, 0.155, 1.022],
      [3.67, 0.123, 0.941],
      [4.879, 0.149, 0.966],
      [5.053, 0.155, 1.15],
    ])
      box(edge, x + 2.598 * s, y, 0.227, w, h, 0.392)
  }
  for (const y of [0.25, 0.815, 1.062, 5.52, 5.916, 6.071])
    box(y < 0.8 ? ash : edge, x, y, 0.13, 6.21, 0.115, 0.4)
  for (let i = -11; i <= 11; i++) box(ash, x + 0.264 * i, 5.743, 0.13, 0.176, 0.25, 0.284)
  for (let i = -4; i <= 4; i++) {
    box(edge, x + i * 0.471, 1.368, 0.12, 0.438, 0.446, 0.265)
    box(0x4d4745, x + i * 0.471, 1.368, 0.263, 0.326, 0.338, 0.056)
    box(edge, x + i * 0.471, 1.368, 0.317, 0.198, 0.198, 0.069, null, 0, 0, 0.785)
    orb(ash, x + i * 0.471, 1.368, 0.36, 0.129, 0.129, 0.081)
  }
  box(edge, x, 1.667, 0.211, 4.53, 0.113, 0.41)
  const panes = grille()
  for (const s of both) {
    const u = x + s * 0.949
    decal(panes, u, 3.068, 0.121, 1.452, 2.702)
    for (const a of both) {
      const v = u + a * 0.837
      box(ash, v, 2.726, 0.143, 0.234, 2, 0.313)
      for (let i = 0; i < 6; i++) {
        box(edge, v, 1.919 + i * 0.319, 0.269, 0.187, 0.268, 0.123)
        box(ash, v, 1.919 + i * 0.319, 0.342, 0.126, 0.127, 0.073, null, 0, 0, PI / 4)
      }
      cyl(edge, u + a * 0.747, 2.715, 0.31, 0.053, 2.004)
    }
    for (const [r, t, z] of [
      [0.765, 0.069, 0.25],
      [0.903, 0.192, 0.19],
      [1.049, 0.084, 0.24],
    ])
      rim(u, 3.67, z, r, t, 0.225, 0, PI, 21, ash)
    for (let i = 0; i <= 16; i++) {
      const a = (i * PI) / 16
      orb(0xc2aa87, u + 0.91 * Math.cos(a), 3.67 + 0.91 * Math.sin(a), 0.335, 0.091, 0.091, 0.087)
    }
  }
  cyl(ash, x, 4.944, 0.19, 0.682, 0.197, PI / 2)
  for (let i = 0; i < 4; i++) rim(x, 4.944, 0.294, 0.247 + 0.119 * i, 0.082, 0.11, 0, TAU, 26, 0x79695e)
  for (let i = 0; i < 14; i++) {
    const a = (TAU * i) / 14
    orb(edge, x + 0.312 * Math.cos(a), 4.944 + 0.312 * Math.sin(a), 0.369, 0.344, 0.086, 0.145, null, 0, 0, a)
  }
  orb(0xb89d79, x, 4.944, 0.391, 0.23, 0.23, 0.168)
  rim(x, 4.34, 0.317, 1.492, 0.219, 0.287, 0.391, PI - 0.391, 23, 0x877360)
  rim(x, 4.34, 0.28, 1.681, 0.102, 0.343, 0.391, PI - 0.391, 29, 0x49403d)
  for (let i = 0; i < 5; i++) box(ash, x, 6.258 + 0.13 * i, 0.12, 0.91 - 0.149 * i, 0.133, 0.45)
}
export function drawMansion(stone) {
  const b = new Stone(stone, false, 0, (x, z) => ({ x, z })),
    f = b.frame(0, 0)
  for (const v of mansionWalls) {
    if (v.carsOnly || v.top < 1) continue
    box(v.x >= 0 ? ash : flank, v.x, v.top / 2 - 0.3, v.z, v.w * 2, v.top + 0.6, v.d * 2)
    if (v.x < 0 && v.top > 9) box(tin, v.x, v.top + 0.04, v.z, v.w * 2, 0.08, v.d * 2)
  }
  box(flank, -1.475, 6.337, -3.1, 2.95, 6.025, 6.2)
  box(tin, -1.475, 9.39, -3.1, 2.95, 0.08, 6.2)
  box(flank, -0.4, 1.967 + 1.11, -4.08, 0.8, 0.685, 2.4)
  box(ash, 3.067, 5.514, -4.25, 6.145, 1.672, 8.49)
  f.panel(3.081, -0.32, 6.35, 0.021, 6.16, 0x615a55, 22)
  lace()
  f.panel(-11.99, -0.3, 9.35, 0.019, 18.08, amber, 1)
  f.panel(-0.4, -0.3, 3.332, 0.019, 0.8, amber, 1)
  f.panel(-1.475, 3.33, 9.35, 0.019, 2.95, amber, 1)
  for (const [y, w, d] of [
    [4.144, 0.251, 0.41],
    [4.38, 0.084, 0.27],
    [8.685, 0.124, 0.32],
    [9.013, 0.25, 0.55],
    [9.261, 0.148, 0.66],
  ])
    box(sandstone, -10.515, y, 0.091, 21.05, w, d)
  for (let i = 0; i < 7; i++) {
    const x = -1.88 - i * 2.922
    for (let j = i ? 0 : 1; j < 2; j++) {
      const y = j ? 5.177 : 0.926
      f.box(0x714836, x, y + 1.182, 0.07, 1.847, 2.724, 0.094)
      glass(f, x, y, 1.47, 2.359, 0.144, 6 + ((2 * i + j) % 6), 2, wood)
      for (const a of both) box(sandstone, x + a * 0.869, y + 1.087, 0.13, 0.171, 2.736, 0.217)
      for (const [h, w] of [
        [-0.13, 2.09],
        [2.478, 1.994],
        [2.648, 2.182],
      ])
        box(sandstone, x, y + h, 0.189, w, 0.147, 0.362)
      if (j)
        for (const a of both)
          box(sandstone, x + a * 0.53, y + 2.863, 0.192, 1.161, 0.122, 0.291, null, 0, 0, -a * 0.343)
    }
  }
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 7; j++)
      glass(b.frame(-11, -16.22, PI), -8.9 + j * 3, 0.91 + 4.12 * i, 1.44, 2.26, 0.06, 7 + (j % 5), 2, wood)
  // Open walnut doors fold against the sides of the through passage.
  for (const s of both) {
    const x = -1.875 + s * 1.072
    box(wood, x, 1.633, -0.543, 0.123, 3.266, 1.092)
    for (const y of [0.654, 2.14]) box(0x945630, x - s * 0.072, y, -0.543, 0.06, y < 1 ? 0.91 : 1.742, 0.863)
    box(sandstone, x + s * 0.178, 1.678, 0.108, 0.311, 3.468, 0.287)
    box(0xd4ae83, x + s * 0.079, 1.21, -1.997, 0.116, 2.54, 1.83)
  }
  box(sandstone, -1.875, 3.477, 0.105, 2.973, 0.25, 0.34)
  plate(f, -0.272, 2.313, 0.232, 0.443, 0.376, '32', '#24456a', '#fff9ea')
  // A veneered bench and red cushion mark the turn.
  box(wood, -1.89, 0.286, -5.722, 2.11, 0.571, 0.997)
  box(0x9b3e2e, -1.89, 0.652, -5.712, 2.11, 0.164, 0.977)
  for (const s of both) box(0xd29a58, -1.89 + s * 0.802, 0.872, -5.911, 0.46, 0.289, 0.511)
  box(0x3d2921, -1.88, 1.334, -6.144, 1.483, 2.704, 0.107)
  glass(b.frame(-1.88, -6.07), 0, 0.21, 1.221, 2.192, 0.021, 8, 2, wood)
  plate(f, -1.88, 1.597, -5.93, 1.105, 0.242, 'ՍՐԱՀ  →', '#3f2821', '#f5dc9e')
  const opal = std(0xffd894, { emissive: 0xffc96e, emissiveIntensity: 1.04 })
  for (const z of [-1.1, -4.1]) {
    cyl(wood, -1.85, 3.22, z, 0.188, 0.187)
    orb(opal, -1.85, 3.062, z, 0.241, 0.293, 0.241)
  }
  for (const z of [-2.893, -5.267]) box(wood, -0.83, 1.407, z, 0.129, 2.814, 0.213)
  box(wood, -0.825, 2.784, -4.08, 0.131, 0.213, 2.61)
  box(0x764636, -1.861, 0.024, -3.18, 2.176, 0.043, 6.216)
  b.finish('Hanrapetutyan 32')
}

export function tavern(f) {
  const oak = 0x59351d
  // The passage opens between the last two window bays under the awning.
  for (const [l, r] of [
    [-8.995, 30.725],
    [33.62, 35.835],
  ])
    f.panel((l + r) / 2, -0.33, 3.78, 0.065, r - l, 0xad6444, 23)
  f.panel(32.1725, 3.22, 3.78, 0.065, 2.895, 0xad6444, 23)
  for (const x of [30.669, 33.688]) f.box(oak, x, 1.51, 0.28, 0.142, 3.115, 0.342)
  for (let i = 0; i < 12; i++) {
    const x = (i - 2) * 3.15
    glass(f, x, i === 2 ? 0.08 : 0.692, 2.41, i === 2 ? 2.734 : 2.086, 0.19, 12 + (i % 7), 3, oak)
    for (const s of both) {
      f.box(oak, x + s * 1.273, 1.54, 0.29, 0.213, 3.08, 0.243)
      for (let k = 0; k < 5; k++)
        f.box(0xa97946, x + s * 1.274, 0.646 + k * 0.464, 0.416, 0.154, 0.154, 0.079, PI / 4)
    }
    const u = x - 1.585
    f.box(iron, u, 2.509, 0.481, 0.071, 0.231, 0.734)
    f.box(0xffd99b, u, 2.261, 0.798, 0.247, 0.437, 0.243)
    for (const y of [2.025, 2.502]) f.box(iron, u, y, 0.798, 0.354, 0.082, 0.353)
  }
  for (let i = 0; i < 33; i++) {
    const x = -8.306 + i * 1.345
    box(0x635850, x, 3.352, 0.914, 1.352, 0.14, 1.837, null, 0.344)
    box(0x928377, x - 0.671, 3.437, 0.916, 0.039, 0.044, 1.823, null, 0.344)
    for (let j = 0; j < 3; j++)
      box(0x746456, x, 3.334 + j * 0.141, 0.884 - j * 0.394, 1.33, 0.014, 0.028, null, 0.344)
  }
  f.box(oak, 13.287, 3.021, 1.778, 44.41, 0.215, 0.17)
  plate(f, 0, 3.19, 1.938, 3.126, 0.811, 'ԿՈՎԿԱՍ', '#492f21', '#edc28e')
  letters(f, 0, 2.598, 1.885, 2.341, 0.294, 'CAUCASUS', '#ffe7be')
  for (const x of [-6, -3, 3, 6.14, 10, 14, 18.5, 22, 26.6, 29.86, 34.27]) {
    const z = 2.254
    shade(x, 0.081, z, 1.452, 1.344)
    cyl(0xaf783e, x, 0.46, z, 0.376, 0.847)
    for (const y of [0.083, 0.264, 0.723, 0.846]) cyl(0x47392a, x, y, z, 0.399, 0.072)
    if (x === -3 || x === 3 || x === 14 || x > 30) {
      cyl(wood, x, 1.032, z, 0.061, 0.746)
      orb(0x395523, x, 1.497, z, 1.016, 1.103, 1.027)
      orb(0x546d2a, x, 1.678, z, 0.968, 0.817, 0.952)
    } else
      for (let i = 0; i < 16; i++) {
        const a = (TAU * i) / 16
        orb(0x476126, x + Math.sin(a) * 0.376, 0.938, z + Math.cos(a) * 0.376, 0.297, 0.36, 0.324)
        orb(
          [0x942936, 0xe24531, 0xffefd1][i % 3],
          x + Math.sin(a) * 0.336,
          1.122 + 0.094 * Math.sin(4 * a),
          z + Math.cos(a) * 0.336,
          0.168,
          0.173,
          0.194,
        )
      }
  }
}

// The map clips the historic curve into two short edges. Wrap a shallow
// curved apron around the clipped corner and carry the iron railing over it.
export function governorCorner(build, stone) {
  return build(
    frame(-6077.5, 4009.9, -0.523741),
    'Հանրապետության 37',
    () => {
      const b = new Stone(stone, false, 0, (x, z) => ({ x, z })),
        f = b.frame(0, 0)
      const balustrade = 0x352d28,
        base = 4.153,
        r = 2.29
      for (let i = 0; i < 22; i++) {
        const a = -1.42 + ((i + 0.5) * 1.56) / 22
        const segment = f.shift(0.67, -2.061, -a).shift(0, r)
        // Black tuff up to the parapet, red brown bands above, as on both wings.
        segment.panel(0x594d48, 0, 9.42, 0.034, 0.18, 1)
        segment.panel(0xf8e7d6, 9.42, 17.081, 0.021, 0.18, 24)
        for (const y of [0.829, 3.82, 8.95, 9.4]) segment.box(0x51463f, 0, y, 0.14, 0.228, 0.152, 0.291)
        for (const y of [13.87, 14.43, 16.47, 17.0]) segment.box(0x8e4b3b, 0, y, 0.14, 0.228, 0.14, 0.24)
        for (let j = 0; j < 18; j++) segment.box(0x3e3938, 0, 0.376 + j * 0.419, 0.053, 0.178, 0.018, 0.024)
        if (i === 10) {
          glass(segment, 0, 0.933, 1.093, 1.556, 0.148, 8, 2, wood)
          glass(segment, 0, 4.257, 1.294, 2.673, 0.142, 9, 2, wood)
          for (const [y, h] of [[9.95, 1.25], [11.75, 1.62], [14.75, 1.45]]) glass(segment, 0, y, 1.1, h, 0.148, 9, 2, wood)
        }
        segment.box(0x927f6e, 0, base, 0, 0.278, 0.184, 2.67)
        segment.box(0x63514b, 0, base - 0.137, 1.27, 0.293, 0.181, 0.156)
        segment.box(balustrade, 0, base + 0.478, 1.207, 0.036, 0.951, 0.048)
        for (const y of [0.223, 0.883, 1.016])
          segment.box(balustrade, 0, base + y, 1.209, 0.316, 0.052, 0.064)
        for (const s of both) segment.box(balustrade, 0, base + 0.558, 1.212, 0.024, 0.69, 0.026, s * 0.361)
      }
      const end = f.shift(1.08, 0.03)
      for (let i = 0; i < 11; i++) {
        const x = 0.198 * i
        end.box(0x927f6e, x, base, 0.751, 0.229, 0.194, 1.501)
        end.box(balustrade, x, base + 0.477, 1.42, 0.04, 0.958, 0.042)
      }
      for (const y of [0.223, 0.883, 1.016]) end.box(balustrade, 0.99, base + y, 1.42, 2.25, 0.057, 0.069)
      for (const x of [1.19, 2.229, 3.001]) f.box(0x58493e, x, 3.794, 0.662, 0.167, 0.184, 1.648, 0.41)
      const sign = f.shift(-0.638, 0.024, 0.623)
      for (const s of both) {
        const face = sign.shift(s * 1.372, -0.222, s * 0.213)
        letters(face, 0, 3.252, 0.424, 1.998, 0.404, s === 1 ? 'TASHIR' : 'ՏԱՇԻՐ', '#ffbe3c')
        letters(face, 0, 2.821, 0.437, 1.768, 0.345, s === 1 ? 'PIZZA' : 'ՊԻՑՑԱ', '#ffbe3c')
      }
      const [x, z] = sign.point(0, 0.408)
      cyl(0x982718, x, 3.079, z, 0.405, 0.093, PI / 2, 0, 0.5)
      sign.box(0xffba43, 0, 3.079, 0.479, 0.437, 0.408, 0.086, 0.78)
      b.finish('The governor’s balcony')
    },
    0,
  )
}

// A shaded common yard off the second lane. All near props are batched
// together. The mature trees live with the district's instanced planting.
export function furnishGarden() {
  const green = 0x34574b,
    slat = 0xb67448
  for (const [x, z] of yardTrees) {
    const p = yard76.world(x, z)
    if (roomForTree(streets, p.x, p.z)) continue
    cyl(0xd8cec0, x, 0.522, z, 0.164, 1.062)
    shade(x, 0.063, z, 4.58, 3.743)
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4,
        u = x + 0.782 * Math.sin(a),
        v = z + 0.782 * Math.cos(a)
      box(0xb49885, x + 0.991 * Math.sin(a), 0.134, z + 0.991 * Math.cos(a), 0.858, 0.151, 0.122, null, 0, a)
      orb([0x475a27, 0x586f33, 0x3d5331][i % 3], u, 0.22, v, 0.568, 0.356, 0.541)
      for (const d of [-0.08, 0.068])
        orb(i % 3 ? 0xde613f : 0xffca56, u + d, 0.425, v - d, 0.134, 0.084, 0.165)
    }
  }
  for (const [x, z] of benches76) {
    const r = z > 20 ? 1 : -1
    for (const s of both) {
      box(green, x + s * 0.762, 0.24, z, 0.092, 0.496, 0.459)
      box(green, x + s * 0.762, 0.68, z + 0.232 * r, 0.075, 0.563, 0.078)
    }
    for (const d of [-0.185, -0.061, 0.061, 0.185]) box(slat, x, 0.469, z + d, 1.922, 0.064, 0.105)
    for (let i = 0; i < 3; i++) box(slat, x, 0.624 + i * 0.135, z + 0.245 * r, 1.922, 0.111, 0.065)
    shade(x, 0.047, z, 2.878, 1.295)
  }
  const [x, z] = board76
  cyl(0x847569, x, 0.361, z, 0.223, 0.743)
  box(0xa59580, x, 0.74, z, 1.042, 0.104, 1.052)
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++) {
      const u = x + (i - 3.5) * 0.106,
        v = z + (j - 3.5) * 0.106
      box((i + j) % 2 ? 0x744334 : 0xf4cd91, u, 0.796, v, 0.106, 0.018, 0.106)
      if (j < 2 || j > 5) {
        const m = j < 2 ? 0xf6d4a2 : 0x33231c,
          h = j === 6 || j === 1 ? 0.073 : 0.135
        cyl(m, u, 0.81 + h * 0.42, v, 0.018, h)
        cyl(m, u, 0.816, v, 0.036, 0.023)
        orb(m, u, 0.812 + h, v, 0.059, 0.058, 0.058)
      }
    }
  // Trellis over the bench, with green rails and a scalloped roof.
  for (const x0 of [x - 2.455, x + 2.455]) {
    for (const z0 of [z - 1.902, z + 1.902]) cyl(green, x0, 1.297, z0, 0.067, 2.59)
    box(green, x0, 2.526, z, 0.133, 0.157, 4.122)
  }
  for (let k = 0; k < 17; k++) {
    const d = k * 0.255 - 2.046
    box(k % 2 ? 0x496455 : green, x, 2.648, z + d, 5.432, 0.147, 0.165)
  }
  for (const s of both) {
    box(green, x, 2.462, z + 1.907 * s, 5.303, 0.123, 0.117)
    shade(x, 0.014, z + s * 0.517, 6.215, 4.113)
  }
}
