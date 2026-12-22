import * as T from 'three'
import { box, orb, cyl, mesh, paint, std, decal, shade, PI, TAU, label } from './engine.js'
import { monuments } from './museumPlan.js'
import { sculptor } from './mashtotsMonument.js'
const pair = [-1, 1],
  dark = 0x464844,
  granite = 0x79766e,
  light = 0xb0ada3,
  metal = 0x514439
const signature = (name, y, z, w) => decal(label(name, '#56504b', '#e9d3ad', 9), 0, y, z, w, w / 9)
// The concentric plan is cut into a low stone tablet facing Moskovyan.
// Ivory strokes form the ring boulevards and a second, angled grid.
function tablet() {
  const map = paint(768, 614, (c, w, h) => {
    c.fillStyle = '#72716c'
    c.fillRect(0, 0, w, h)
    c.translate(w / 2, 248)
    c.scale(1, 0.826)
    c.strokeStyle = '#ead8ab'
    c.lineWidth = 6
    for (const r of [72, 147, 162, 236, 279]) {
      c.beginPath()
      c.arc(0, 0, r, 0.125 * PI, 2.03 * PI)
      c.stroke()
    }
    for (let i = 0; i < 18; i++) {
      const a = i * 2.4
      c.beginPath()
      c.moveTo(72 * Math.cos(a), 72 * Math.sin(a))
      c.lineTo(318 * Math.cos(a), 318 * Math.sin(a))
      c.stroke()
    }
    c.save()
    c.rotate(-0.67)
    for (let i = -3; i <= 3; i++)
      for (let j of [0, 1]) {
        c.rotate(PI / 2)
        c.fillStyle = '#dfceaa'
        c.fillRect(i * 49, -145, 5, 290)
      }
    c.restore()
    c.fillStyle = '#f1dfb0'
    c.textAlign = 'center'
    c.font = 'bold 31px "Noto Sans Armenian"'
    c.fillText('ԵՐԵՎԱՆ  •  1924', 0, 366)
  })
  box(granite, 0, 0.093, 3.921, 2.77, 0.204, 2.22)
  decal(std(0xffffff, { map }), 0, 0.204, 3.921, 2.718, 2.168, 0, -PI / 2)
}
// Forecourt on the Moskovyan side of the Cascade. Keep the north-south
// promenade and the tablet accessible from both crossings.
function architectPlaza() {
  for (const side of pair) {
    for (let j = 0; j < 3; j++) {
      const x = side * (6.8 + 1.92 * j)
      box(j === 1 ? 0xa79b8f : 0x746f6c, x, 0.043, 7.28, 0.168, 0.02, 17.18, null, 0, 0, 0, false)
    }
    for (let k = 0; k < 6; k++) {
      const x = side * (3.3 + 2.19 * k),
        z = 18.54
      cyl(0x514e4a, x, 0.13, z, 0.153, 0.24)
      cyl(0x383433, x, 0.451, z, 0.097, 0.756)
      cyl(0xffd086, x, 0.716, z, 0.102, 0.059)
      cyl(0x272a2b, x, 0.834, z, 0.114, 0.061)
    }
    for (let k = 0; k < 2; k++) {
      const x = side * 13.47,
        z = 4.83 + 7.25 * k
      for (const s of pair) {
        box(metal, x + s * 0.84, 0.304, z, 0.117, 0.608, 0.518)
        box(metal, x + s * 0.84, 0.72, z - 0.23, 0.097, 0.688, 0.117, null, -0.13)
      }
      for (let i = 0; i < 5; i++) {
        box(0x975536, x, 0.554, z - 0.18 + 0.118 * i, 2.26, 0.071, 0.102)
        if (i < 3) box(0x875133, x, 0.746 + 0.14 * i, z - 0.222 - 0.026 * i, 2.26, 0.112, 0.055)
      }
      shade(x, 0.063, z, 2.6, 0.94)
    }
  }
  for (const z of [7.1, 10.84, 14.58]) {
    box(granite, 0, 0.044, z, 21.24, 0.021, 0.158, null, 0, 0, 0, false)
    box(granite, 0, 0.049, z, 0.91, 0.019, 0.91, null, 0, PI / 4, 0, false)
    box(0xddd1bd, 0, 0.06, z, 0.573, 0.018, 0.573, null, 0, PI / 4, 0, false)
  }
}
function tamanyan() {
  architectPlaza()

  const grey = 0x908f89,
    pale = 0xaba9a5
  const { loft, face, limb, finish } = sculptor(grey, 0x696964, pale)
  box(granite, 0, 0.086, 0, 8.35, 0.172, 4.97)
  box(0xaaa69f, 0, 0.198, 0, 7.68, 0.062, 4.631)
  // The architect leans on the long slab, arms braced to either side.
  for (const s of pair) {
    box(grey, s * 2.799, 1.111, 0.253, 1.052, 1.778, 1.763)
    box(0x656560, s * 2.799, 1.111, 1.143, 0.058, 1.739, 0.055)
    orb(light, s * 0.642, 0.48, -0.139, 0.757, 0.61, 1.566)
  }
  loft(
    [
      [0, 0.253, -0.433, 1.157, 0.626],
      [0, 0.606, -0.551, 1.204, 0.612],
      [0, 2.74, -0.482, 1.065, 0.649],
      [0, 3.539, -0.36, 0.858, 0.616],
      [0, 4.327, -0.136, 0.843, 0.537],
      [0, 4.599, 0.078, 0.497, 0.372],
      [0, 4.748, 0.216, 0.284, 0.294],
    ],
    0.076,
  )
  for (const s of pair) {
    loft(
      [
        [s * 2.14, 3.027, 0.48, 0.516, 0.429],
        [s * 1.852, 3.213, 0.356, 0.408, 0.418],
        [s * 1.455, 3.782, 0.065, 0.426, 0.475],
        [s * 1.014, 4.456, -0.04, 0.439, 0.554],
        [s * 0.618, 4.784, 0.092, 0.36, 0.49],
        [s * 0.351, 4.913, 0.19, 0.206, 0.331],
      ],
      0.024,
    )
    limb(pale, [s * 1.979, 3.134, 0.634], [s * 2.684, 3.124, 0.904], 0.273, 0.303)
    for (let i = 0; i < 4; i++)
      limb(
        pale,
        [s * (2.225 + i * 0.113), 3.082, 0.745],
        [s * (2.258 + i * 0.114), 3.063, 1.122],
        0.094,
        0.098,
      )
    limb(0x66645e, [s * 0.272, 4.702, 0.651], [s * 0.685, 3.606, 0.456], 0.166, 0.172)
  }
  face(0, 5.127, 0.708, 0.972, -0.014, true, 0.367)
  // The two tucked lapels and the vertical coat folds frame the tablet.
  for (const s of pair) {
    limb(0x53514c, [s * 0.165, 4.551, 0.886], [s * 0.432, 3.044, 0.84], 0.091, 0.115)
    for (let k = 1; k <= 3; k++)
      limb(0x74716d, [s * k * 0.231, 0.315, 0.146], [s * k * 0.192, 1.99, 0.089], 0.076, 0.088)
  }
  box(grey, 0, 2.512, 0.453, 5.896, 1.076, 1.744)
  box(0x797874, 0, 2.946, 0.441, 5.928, 0.086, 1.762)
  // A subtle speckle breaks up the cut granite of the wide front face.
  const grain = paint(1024, 184, (c, w, h) => {
    c.fillStyle = '#908f89'
    c.fillRect(0, 0, w, h)
    let seed = 48
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 47000; i++) {
      c.fillStyle = rand() < 0.5 ? 'rgba(15,15,12,.13)' : 'rgba(255,255,252,.19)'
      c.fillRect(rand() * w, rand() * h, rand() * 2.84, rand() * 2.84)
    }
  })
  decal(std(0xffffff, { map: grain }), 0, 2.51, 1.328, 5.874, 1.046)
  finish('Ալեքսանդր Թամանյան')
  tablet()
  shade(0, 0.016, 0, 9.23, 5.881)
}
// The low circular island is small enough to clear the nearest turning
// lanes. Only the stone plinth is a rigid collision object.
function frenchIsland() {
  cyl(0x797572, 0, 0.088, 0, 5.44, 0.182)
  cyl(0x564436, 0, 0.175, 0, 5.13, 0.086)
  cyl(0x6b7144, 0, 0.224, 0, 3.66, 0.062)
  for (let i = 0; i < 52; i++) {
    const a = (TAU * i) / 52,
      s = Math.sin(a),
      c = Math.cos(a)
    box(i % 4 ? 0xa8a5a0 : 0x989794, s * 5.25, 0.154, c * 5.25, 0.618, 0.266, 0.33, null, 0, a)
    box(0x4b582b, s * 4.47, 0.28, c * 4.47, 0.579, 0.153, 1.02, null, 0, a)
    for (let j = 0; j < 3; j++) {
      const r = 4.06 + j * 0.33,
        t = a + j * 0.043
      orb(
        [0x833639, 0x7e2941, 0x943538, 0xa54447][(i + 3 * j) % 4],
        r * Math.sin(t),
        0.364 + 0.047 * Math.cos(i),
        r * Math.cos(t),
        0.603,
        0.232,
        0.485,
        null,
        0,
        t,
      )
    }
    if (i % 13 === 0) {
      box(metal, s * 3.3, 0.385, c * 3.3, 0.266, 0.309, 0.244, null, 0, a)
      box(0xffefcb, s * 3.191, 0.433, c * 3.191, 0.214, 0.119, 0.112, null, 0, a)
    }
  }
  for (let j = 0; j < 2; j++) {
    const x = (j ? 1 : -1) * 2.47
    cyl(0x525350, x, 3.25, 0.16, 0.042, 6.45)
    orb(0xc6b378, x, 6.48, 0.16, 0.117)
    for (let u = 0; u < 12; u++)
      for (let v = 0; v < 6; v++) {
        const color = j
          ? [0x283e85, 0xfffbef, 0xcc3340][Math.floor(u / 4)]
          : [0xce283c, 0x153ea4, 0xff9d31][Math.floor(v / 2)]
        box(
          color,
          x + 0.073 + u * 0.132,
          6.315 - v * 0.16 - 0.011 * u + 0.054 * Math.sin(u * 0.73),
          0.16 + 0.077 * Math.sin(u * 0.82),
          0.151,
          0.174,
          0.048,
          null,
          0,
          -0.41 * Math.cos(u * 0.82),
        )
      }
  }
}
function standing(painter) {
  const bronze = painter ? 0x52463b : 0x555952
  const { face, loft, limb, finish } = sculptor(bronze, 0x302c29, 0x827769)
  const base = painter ? 1.622 : 0.38
  if (painter) {
    frenchIsland()
    box(0xaea699, 0, 0.187, 0, 2.513, 0.37, 2.663)
    box(0xd0c5b3, 0, 0.902, 0, 1.747, 1.459, 1.957)
    signature('JULES  BASTIEN-LEPAGE', 1.126, 0.99, 1.293)
    cyl(metal, 0, base, 0.06, 0.869, 0.104)
  } else {
    cyl(0x9d9486, 0, 0.091, 0, 3.367, 0.184)
    box(granite, 0, 0.24, 0, 3.16, 0.277, 2.89)
    // The path of contrasting stone in front of Saroyan.
    for (let i = 0; i < 11; i++) {
      const a = i * 0.322
      box(
        0xd8c9b9,
        -0.712 + 0.611 * Math.cos(a),
        0.387,
        0.08 + i * 0.114,
        0.834,
        0.034,
        0.153,
        null,
        0,
        -0.63 * Math.sin(a),
      )
    }
  }
  const b = base
  for (const s of pair) {
    const stride = painter ? 0.488 : 0.284,
      z = s * (painter ? 0.322 : 0.145)
    orb(dark, s * stride, b + 0.099, z + 0.115, 0.352, 0.241, 0.628)
    limb(bronze, [s * stride, b + 0.132, z], [s * 0.344, b + 0.873, z * 0.77], 0.322, 0.374)
    limb(bronze, [s * 0.344, b + 0.873, z * 0.77], [s * 0.202, b + 1.669, 0], 0.442, 0.469)
  }
  if (painter) {
    loft(
      [
        [0, b + 1.237, 0, 0.52, 0.36],
        [-0.068, b + 1.741, 0.031, 0.364, 0.305],
        [-0.024, b + 2.299, 0.159, 0.494, 0.267],
        [0.052, b + 2.431, 0.236, 0.357, 0.236],
        [0.083, b + 2.529, 0.253, 0.187, 0.164],
      ],
      0.113,
    )
    face(0.098, b + 2.759, 0.365, 0.506, -0.371, false, 0.339)
    limb(bronze, [-0.49, b + 2.309, 0.206], [-0.527, b + 1.936, 0.459], 0.282)
    limb(bronze, [-0.536, b + 1.943, 0.448], [-0.147, b + 1.816, 0.782], 0.212)
    limb(bronze, [0.423, b + 2.27, 0.182], [0.723, b + 1.947, 0.304], 0.281)
    limb(bronze, [0.723, b + 1.947, 0.304], [0.206, b + 1.792, 0.773], 0.201)
    orb(bronze, -0.215, b + 1.73, 0.727, 0.914, 0.091, 0.637, null, 0.18, -0.14)
    limb(metal, [0.162, b + 1.834, 0.864], [-0.104, b + 2.226, 0.969], 0.048)
  } else {
    loft(
      [
        [0, b + 0.817, -0.039, 0.566, 0.377],
        [0.018, b + 1.43, -0.04, 0.528, 0.378],
        [0.052, b + 2.297, 0, 0.479, 0.383],
        [0.066, b + 2.906, 0.053, 0.597, 0.362],
        [0.063, b + 3.096, 0.074, 0.491, 0.29],
        [0.094, b + 3.199, 0.071, 0.259, 0.297],
      ],
      0.05,
    )
    face(0.12, b + 3.541, 0.089, 0.648, -0.455, true, 0.036)
    for (const s of pair) {
      limb(bronze, [s * 0.47, b + 2.976, 0.025], [s * 0.553, b + 2.262, -0.015], 0.337)
      limb(bronze, [s * 0.553, b + 2.262, -0.015], [s * 0.386, b + 1.93, 0.244], 0.297)
      limb(metal, [s * 0.374, b + 3.073, 0.312], [0.012, b + 2.532, 0.383], 0.137)
    }
    for (let i = 0; i < 4; i++) orb(metal, -0.036, b + 2.481 - i * 0.248, 0.412, 0.076)
  }
  finish(painter ? 'Jules Bastien-Lepage' : 'Վիլյամ Սարոյան')
}
function seated(artist) {
  const stone = artist ? 0xd8d6c9 : 0x4e493f,
    lit = artist ? 0xe7e4d7 : 0x786856
  const { face, loft, limb, finish } = sculptor(stone, artist ? 0xbfc1b9 : 0x332e29, lit)
  const base = artist ? 0.856 : 1.124
  for (let j = 0; j < 3; j++) {
    const size = (artist ? 6.66 : 8.7) - j * 0.46
    box(j === 2 ? 0x857d73 : 0xaca398, 0, 0.062 + j * 0.124, 0.17, size, 0.135, size * 0.654)
  }
  box(
    artist ? 0xbebdb0 : granite,
    0,
    0.37 + (base - 0.37) * 0.5,
    0.061,
    artist ? 3.71 : 5.79,
    base - 0.37,
    artist ? 2.95 : 3.66,
  )
  if (!artist) signature('ԱՐԱՄ  ԽԱՉԱՏՐՅԱՆ', 0.834, 1.908, 3.66)
  const b = base
  loft(
    [
      [0, b, -0.375, 1.18, 0.69],
      [0, b + 0.917, -0.354, 1.067, 0.642],
      [0, b + 1.248, -0.329, 0.883, 0.705],
      [0, b + 1.348, -0.309, 0.656, 0.597],
    ],
    0.142,
  )
  for (const s of pair) {
    const z = 1.226 + s * 0.127
    limb(stone, [s * 0.419, b + 1.172, -0.247], [s * 0.493, b + 1.13, z - 0.374], 0.696, 0.617)
    limb(stone, [s * 0.493, b + 1.13, z - 0.374], [s * 0.492, b + 0.156, z], 0.521, 0.554)
    orb(stone, s * 0.492, b + 0.148, z + 0.117, 0.544, 0.32, 0.743)
  }
  loft(
    [
      [0, b + 1.017, -0.185, 0.816, 0.527],
      [0, b + 1.588, -0.167, 0.697, 0.49],
      [0.069, b + 2.239, -0.125, 0.637, 0.434],
      [0.101, b + 2.586, -0.084, 0.803, 0.459],
      [0.096, b + 2.712, -0.043, 0.565, 0.391],
      [0.094, b + 2.823, 0.026, 0.261, 0.216],
    ],
    0.084,
  )
  face(0.112, b + 3.093, 0.051, 0.724, artist ? -0.31 : 0.377, false, artist ? -0.099 : 0.09)
  for (const s of pair) {
    const k = artist || s === 1
    const a = [s * 0.734, b + 2.515, -0.011],
      elbow = [s * 0.923, b + 1.946, k ? 0.204 : 0.566],
      hand = [s * 0.547, b + (k ? 1.763 : 1.472), k ? 0.916 : 1.238]
    limb(stone, a, elbow, 0.416)
    limb(stone, elbow, hand, 0.33)
    orb(lit, ...hand, 0.288, 0.263, 0.391)
  }
  if (artist) orb(lit, 0.112, b + 1.666, 1.012, 1.746, 0.192, 0.917, null, -0.108, 0, 0.043)
  else {
    box(metal, 0.79, b + 1.792, 0.772, 0.816, 0.113, 1.092, null, -0.386, 0, 0.166)
    limb(lit, [0.406, b + 1.927, 0.906], [0.893, b + 2.235, 0.634], 0.054)
  }
  finish(artist ? 'Մարտիրոս Սարյան' : 'Արամ Խաչատրյան')
}
export function operaSculptures(build) {
  const draw = {
    tam: tamanyan,
    rodin: () => standing(true),
    saroyan: () => standing(false),
    aram: () => seated(false),
    saryan: () => seated(true),
  }
  const groups = monuments.map((q) => build(q.site, q.hy, draw[q.key]))
  return (p) => {
    for (const g of groups) g.visible = Math.hypot(p.x - g.position.x, p.z - g.position.z) < 368
  }
}
