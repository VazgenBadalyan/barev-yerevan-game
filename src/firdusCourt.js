import { frame } from './sites.js'

// Local origin on the line of the passage at Tigran Mets 13.
// The mapped driveways end inside this block. Temporary fences, service
// buildings and vehicles are scenery estimates, separate from the survey.
export const firdus = frame(-6000, 4178, 0)
const sheds = [
  // x, z, length, depth, street-facing rotation, material of doors, roof
  [36.7, 0, 10, 6.7, Math.PI / 2, [0x5d6360, 0x705443, 0x887357], 0x694d44],
  [-46, -17, 17.4, 6.43, 0.037, [0x6d655a, 0x627578, 0x604640, 0x807361, 0x625e57], 0xa49985],
  [
    -53,
    14,
    26.41,
    6.73,
    Math.PI + 0.028,
    [0x755343, 0x5a4e46, 0x736e62, 0x4a5c60, 0x7f8989, 0x644842, 0x8b8072],
    0x87574c,
  ],
  [-49, 27, 13.04, 6.84, 0.12, [0x616e76, 0x6e4034, 0x886757], 0x9d9386],
  [
    4,
    -32,
    31.72,
    7.8,
    -0.087,
    [0x736252, 0x536769, 0x546366, 0x684a43, 0x573d36, 0x625f54, 0x64675b, 0x75554a],
    0x978d7d,
  ],
  [
    8,
    11,
    32.62,
    8.6,
    Math.PI - 0.058,
    [0x7b645b, 0x746556, 0x494e52, 0x48716a, 0x655851, 0x4b5459, 0x7a5d51, 0x79605b],
    0x777579,
  ],
].map(([x, z, w, d, a, doors, roof]) => ({ x, z, w, d, a, doors, roof }))
// Leave an east-west connection across the yard and a north-south gap
// between the lanes. No invisible wall at the end of either passage.
const fences = [
  [-35, -49, -35, -25],
  [-35, -25, -54, -25],
  [-17, -45, -17, -23],
  [-17, -23, -12, -23],
  [-15, 7, -16, 29],
  [-16, 29, 6, 29],
  [-41, 49, -41, 45],
  [-64, 49, -42, 49],
  [29, -40, 29, -14],
  [29, -14, 52, -18],
  [40, 7, 48, 5],
  [48, 5, 51, -9],
].map(([x, z, X, Z]) => ({
  x: (x + X) / 2,
  z: (z + Z) / 2,
  w: Math.hypot(X - x, Z - z),
  a: Math.atan2(Z - z, X - x),
}))
export const yardEdges = [
  ...sheds.map(({ x, z, w, d, a }) => ({ x, z, w: w / 2, d: d / 2, angle: a, y: 0, top: 2.92 })),
  ...fences.map(({ x, z, w, a }) => ({ x, z, w: w / 2, d: 0.108, angle: a, y: 0, top: 2.226 })),
]
export const yardParking = [
  [-60, -9, 1, 0.039, 0xb2bac0],
  [-49, -9, 2, 3.174, 0x443031],
  [-45, -9, 4, 0.08, 0xf1eace],
  [-58, 6, 5, 3.165, 0x364448],
  [-54, 6, 2, 3.158, 0xece9dc],
  [-41, 6, 3, 0.075, 0x484436],
  [-20, 14, 1, -1.54, 0xf4f1ed],
  [-20, 18, 2, 1.56, 0x657b8a],
]
const trees = [
  [-58, -19, 9],
  [-36, -10, 12],
  [-35, 13, 10],
  [-37, 30, 8],
  [-51, 45, 8],
  [-8, -15, 11],
  [3, -20, 9],
  [12, -10, 13],
  [18, -14, 10],
  [26, -5, 9],
  [32, -10, 12],
  [26, 8, 8],
  [-11, 17, 8.5],
  [-11, 26, 7],
]
export function firdusDetail(boxes, green, lights, owns) {
  const add = (x, z, y, w, h, d, a, c) => {
    const p = firdus.world(x, z)
    if (owns(p.x, p.z)) boxes.push([p.x, y, p.z, w, h, d, -a, c])
  }
  for (const { x, z, w, d, a, doors, roof } of sheds) {
    const site = frame(x, z, a)
    function part(u, v, y, width, height, depth, tint) {
      const p = site.world(u, v)
      add(p.x, p.z, y, width, height, depth, a, tint)
    }
    const upstairs = x === 4 || x === 8 || x === 36.7
    part(0, 0, 1.39, w, 2.91, d, 0x948171)
    if (upstairs) {
      const plaster = x === 4 ? 0xb08c70 : 0x9b7059
      const span = x === 36.7 ? w : w * 0.75,
        face = d * 0.41
      part(0, 0, 4.472, span, 3.078, d * 0.82, plaster)
      part(0, 0, 6.034, span + 0.637, 0.17, d + 0.15, roof)
      part(0, face + 0.343, 5.982, span + 0.678, 0.171, 0.182, 0x463a31)
      part(0, face + 0.132, 3.096, span + 0.36, 0.153, 0.415, 0x645245)
      const n = Math.round(span / 2.12)
      for (let j = 0; j < n; j++) {
        const u = span * ((j + 0.5) / n - 0.5)
        part(u, face + 0.031, 4.626, 1.763, 1.987, 0.117, 0x604734)
        part(u, face + 0.088, 4.663, 1.552, 1.747, 0.058, j % 3 ? 0x3c4544 : 0x60605a)
        part(u, face + 0.146, 4.663, 0.076, 1.834, 0.065, 0xb6aa94)
        part(u, face + 0.145, 5.122, 1.564, 0.072, 0.068, 0xb6aa94)
        part(u, face + 0.222, 3.704, 1.843, 0.089, 0.42, 0x998370)
        if (j % 3 === 2) part(u, face + 0.397, 3.071, 0.874, 0.521, 0.441, 0xbbb6a9)
      }
    }
    part(0, 0, 2.91, w + 0.35, 0.134, d + 0.534, roof)
    part(0, d / 2 + 0.279, 2.84, w + 0.44, 0.203, 0.162, 0x493f38)
    const pitch = w / doors.length
    for (const [i, paint] of doors.entries()) {
      if (!upstairs && i % 3 === 1) {
        const u = (i + 0.5) * pitch - w / 2
        part(u, -0.43, 3.145, pitch - 0.41, 0.41, d - 0.69, 0x9c7961)
        part(u, -0.43, 3.389, pitch - 0.32, 0.104, d - 0.48, 0x777069)
      }
      const u = (i + 0.5) * pitch - w / 2,
        r = d / 2
      part(u, 0, 2.999, pitch - 0.068, 0.073, d + 0.28, i % 4 ? roof : 0x938a7d)
      part(u, r + 0.019, 1.25, pitch - 0.207, 2.51, 0.09, 0x342d29)
      for (const s of [-1, 1]) {
        part(u + pitch * s * 0.233, r + 0.087, 1.22, pitch * 0.456, 2.382, 0.092, paint)
        for (const y of [0.518, 1.925])
          part(u + pitch * s * 0.415, r + 0.149, y, 0.327, 0.08, 0.075, 0x393333)
        part(u + pitch * s * 0.233, r + 0.142, 1.249, pitch * 0.45, 0.057, 0.057, 0x3f3a35)
      }
      if (i % 2 === 0)
        for (let j = -3; j <= 3; j++)
          part(u + j * pitch * 0.105, r + 0.152, 1.808, 0.028, 0.944, 0.051, 0x433d39)
      part(u, r + 0.182, 1.083, 0.176, 0.211, 0.116, 0x332d2b)
    }
  }
  for (const { x, z, w, a } of fences) {
    const n = Math.ceil(w / 2.25),
      span = w / n
    add(x, z, 1.143, w, 2.216, 0.096, a, 0x80888c)
    add(x, z, 2.261, w + 0.083, 0.082, 0.226, a, 0x54585a)
    add(x, z, 0.165, w, 0.336, 0.297, a, 0x87817a)
    for (let j = 0; j < n; j++) {
      const dx = (j + 0.5) * span - w / 2,
        u = x + dx * Math.cos(a),
        v = z + dx * Math.sin(a)
      add(u, v, 1.227, span - 0.048, 2.034, 0.142, a, j % 3 ? 0xa1a7a5 : 0x848e93)
      add(u, v, 1.215, 0.043, 1.974, 0.164, a, 0x666c6e)
      if (j % 3 === 0) add(u, v, 1.13, 0.465, 0.361, 0.193, a, 0xe0a62b)
    }
  }
  for (const [u, v, h] of trees) {
    const p = firdus.world(u, v)
    if (owns(p.x, p.z)) green.push([p.x, p.z, h, 1])
  }
  for (const [x, z] of [
    [-37.5, -14],
    [-39.7, 11],
    [-42, 31],
    [-10, -25],
    [24, 7],
  ]) {
    const p = firdus.world(x, z)
    if (!owns(p.x, p.z)) continue
    lights.push(p)
    add(x, z, 2.147, 0.105, 4.294, 0.105, 0, 0x494541)
    add(x, z, 4.12, 0.475, 0.231, 0.374, 0, 0xffe8bd)
    add(x, z, 4.28, 0.58, 0.092, 0.49, 0, 0x403b38)
  }
}
export function pavedYard(c, x, z, radius) {
  if (Math.hypot(x - firdus.origin.x, z - firdus.origin.z) > radius + 94) return
  c.save()
  c.translate(firdus.origin.x, firdus.origin.z)
  c.fillStyle = '#737579'
  c.fillRect(-69, -53, 120, 103)
  c.fillStyle = '#7b7c7d'
  c.fillRect(-35, -53, 19, 90)
  c.fillRect(-34, -3, 83, 11)
  c.fillStyle = '#608342'
  c.fillRect(-12, -25, 39, 14)
  c.fillRect(26, -14, 20, 7)
  for (const [x, z] of trees) {
    c.fillStyle = '#7b7856'
    c.beginPath()
    c.arc(x, z, 1.539, 0, Math.PI * 2)
    c.fill()
  }
  for (const { x, z, w, d, a } of sheds) {
    c.save()
    c.translate(x, z)
    c.rotate(a)
    c.fillStyle = '#3c302944'
    c.fillRect(-w / 2 - 1, -d / 2 - 0.67, w + 2, d + 2.528)
    c.fillStyle = '#14100d33'
    c.fillRect(-w / 2 - 0.51, -d / 2 - 0.336, w + 1, d + 1.016)
    c.restore()
  }
  c.fillStyle = '#ccb89d99'
  for (const [u, v, n] of [
    [-64, -11.5, 8],
    [-62, 3.3, 7],
  ]) {
    for (let j = 0; j <= n; j++) c.fillRect(u + j * 3.03, v, 0.079, 5.14)
  }
  c.fillStyle = '#312e2b'
  for (const [a, b] of [
    [-56, 1.4],
    [-31, 13.8],
    [-37, 38],
  ]) {
    c.beginPath()
    c.arc(a, b, 0.393, 0, 2 * Math.PI)
    c.fill()
  }
  for (const r of [-1.03, 1.03]) {
    c.strokeStyle = '#34333258'
    c.lineWidth = 0.421
    c.beginPath()
    c.moveTo(-65, r)
    c.bezierCurveTo(-19, r, -28, 1 + r, -26 + r, 47)
    c.stroke()
    c.beginPath()
    c.moveTo(-28 + r, -52)
    c.lineTo(-27 + r, 44)
    c.stroke()
  }
  c.restore()
}
