import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { paint, paintNow } from './engine.js'
import { rows, daisZ } from './chamberPlan.js'

const half = Math.PI / 2,
  sin = Math.sin,
  cos = Math.cos
const oak = 0x834b2c,
  walnut = 0x57301f,
  burl = 0xa36435,
  gilt = 0xe3b569,
  trim = 0x351c16,
  black = 0x1e2026,
  brass = 0x9a632a
// An original, simplified relief for the arch above the rostrum.
function arms(c) {
  c.translate(256, 256)
  const arc = (r, col) => {
    c.beginPath()
    c.arc(0, 0, r, 0, Math.PI * 2)
    c.fillStyle = col
    c.fill()
  }
  arc(256, '#563010')
  arc(247, '#dfac54')
  arc(233, '#733d13')
  for (let i = 0; i < 72; i++) {
    c.rotate(Math.PI / 36)
    c.fillStyle = '#dea359'
    c.fillRect(-3, 209, 6, 19)
  }
  c.fillStyle = '#ffc561'
  for (let s of [-1, 1]) {
    c.save()
    c.scale(s, 1)
    const shape = new Path2D(
      s === -1
        ? 'M 64 -45 L 99 -124 Q 113 -151 156 -123 L 118 -110 Q 104 -92 119 -70 L 196 -127 Q 221 -41 143 80 L 160 125 L 67 113 L 122 84 L 79 35 Z'
        : 'M 60 -38 L 92 -85 L 77 -107 Q 110 -156 152 -111 L 141 -99 L 162 -76 L 129 -65 Q 205 -25 142 63 L 165 127 L 64 102 L 117 77 L 90 21 L 106 -18 Z',
    )
    c.fill(shape)
    c.strokeStyle = '#8d4e1a'
    c.lineWidth = 6
    for (let j = 0; j < 5; j++) {
      c.beginPath()
      c.moveTo(115, -53 + j * 22)
      c.quadraticCurveTo(151, -47 + j * 22, 184 - j * 8, -94 + j * 27)
      c.stroke()
    }
    c.strokeStyle = '#ffe3a6'
    c.lineWidth = 10
    c.beginPath()
    c.moveTo(0, 109)
    c.lineTo(142, 146)
    c.stroke()
    c.restore()
  }
  let k = new Path2D('M -86 -91 H 86 V 26 Q 86 69 0 121 Q -86 69 -86 26 Z')
  c.fillStyle = '#ae4114'
  c.fill(k)
  c.save()
  c.clip()
  c.fillStyle = '#1e5289'
  c.fillRect(0, -90, 90, 96)
  c.fillRect(-90, 5, 90, 103)
  c.restore()
  c.lineWidth = 9
  c.strokeStyle = '#ffc655'
  c.stroke(k)
  for (let x of [-52, 52])
    for (let y of [-56, 51]) {
      c.fillStyle = '#ffd071'
      c.fillRect(x - 5, y - 17, 10, 32)
      c.fillRect(x - 13, y - 8, 26, 9)
    }
  arc(48, '#ffd071')
  arc(42, '#336fa3')
  c.fillStyle = 'white'
  c.fill(new Path2D('M -40 17 L -19 -11 L -11 -5 L 9 -28 L 40 17 Z'))
}
export function buildChamber() {
  const stage = new T.Scene(),
    eye = new T.PerspectiveCamera(54, 1, 0.032, 65)
  stage.background = new T.Color(0xffeed2)
  let seed = 786
  const rnd = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296
  const wood = paint(256, 512, (c, w, h) => {
    c.fillStyle = '#efdbcb'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 1480; i++) {
      let u = rnd() * w
      c.beginPath()
      c.moveTo(u, 0)
      for (let j = 0; j <= h; j += 8)
        c.lineTo(u + 5 * sin(j * 0.023 + 0.025 * u) + 2 * sin(0.076 * j + 0.14 * u) + rnd(), j)
      c.strokeStyle = rnd() < 0.45 ? '#75463423' : '#fffdf835'
      c.lineWidth = 0.15 + rnd() * 1.6
      c.stroke()
    }
  })
  const carpet = paint(256, 256, (c, w, h) => {
    c.fillStyle = '#e4cfaf'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 28000; i++) {
      c.fillStyle = i % 2 ? '#8a5a362e' : '#ffffff88'
      c.fillRect(rnd() * w, rnd() * h, 1.3, 2)
    }
    for (let i = 0; i <= w; i += 64)
      for (let j = 0; j <= h; j += 64) {
        c.save()
        c.translate(i, j)
        c.rotate(Math.PI / 4)
        c.strokeStyle = '#af855436'
        c.lineWidth = 2
        c.strokeRect(-14, -14, 28, 28)
        c.strokeRect(-6, -6, 12, 12)
        c.restore()
      }
  })
  carpet.wrapS = carpet.wrapT = T.RepeatWrapping
  carpet.repeat.set(12, 12)
  const light = new T.MeshBasicMaterial({ color: new T.Color(3, 2.77, 2.14) })
  const matt = new T.MeshStandardMaterial({ roughness: 0.74 })
  const polish = new T.MeshStandardMaterial({ map: wood, roughness: 0.36 })
  const plush = new T.MeshStandardMaterial({ roughness: 0.94 })
  const carpetMat = new T.MeshStandardMaterial({ map: carpet })
  const brassMat = new T.MeshStandardMaterial({ metalness: 0.21, roughness: 0.39 })
  const shadow = paint(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 2, 32, 32, 32)
    g.addColorStop(0, '#250e04c9')
    g.addColorStop(0.53, '#3316037a')
    g.addColorStop(1, '#36140300')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  })
  const shade = new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false })
  const box = new T.BoxGeometry(),
    cyl = new T.CylinderGeometry(0.5, 0.5, 1, 12),
    soft = new RoundedBoxGeometry(1, 1, 1, 2, 0.14)
  const batched = {
    box: [box, matt, []],
    wood: [box, polish, []],
    gold: [box, brassMat, []],
    bulb: [cyl, light, []],
    round: [cyl, matt, []],
    pad: [soft, plush, []],
    leaf: [new T.SphereGeometry(0.5, 7, 6), matt, []],
    spot: [new T.PlaneGeometry(), shade, []],
  }
  const obj = new T.Object3D()
  function put(type, col, x, y, z, w, h, d, ang = 0, tilt = 0, roll = 0) {
    obj.position.set(x, y, z)
    obj.rotation.set(tilt, ang, roll, 'YXZ')
    obj.scale.set(w, h, d)
    obj.updateMatrix()
    batched[type][2].push([obj.matrix.clone(), new T.Color(col)])
  }
  const local =
    (X, Y, Z, a = 0) =>
    (type, col, x, y, z, w, h, d, t = 0, b = 0) =>
      put(type, col, X + x * cos(a) + z * sin(a), Y + y, Z - x * sin(a) + z * cos(a), w, h, d, a, t, b)
  const shape = (geo, mat, x, y, z) => {
    const m = new T.Mesh(geo, mat)
    m.position.set(x, y, z)
    stage.add(m)
    return m
  }
  const tex = (map, alpha = false) => new T.MeshBasicMaterial({ map, toneMapped: false, transparent: alpha })
  function panel(f, w, lo, hi, door = false) {
    const h = hi - lo,
      y = lo + h / 2
    f('wood', walnut, 0, y, 0, w + 0.035, h, 0.26)
    f('wood', door ? trim : burl, 0, y, 0.14, w * 0.76, h * 0.72, 0.065)
    for (let s of [-1, 1]) {
      f('wood', oak, s * w * 0.43, y, 0.18, 0.13, h, 0.16)
      for (let i of [-1, 0, 1])
        f('gold', i === 0 ? brass : gilt, s * w * 0.43 + 0.042 * i, y, 0.268, 0.014, h * 0.87, 0.014)
      f('wood', trim, s * w * 0.376, y, 0.21, 0.066, h * 0.75, 0.08)
      f('gold', brass, s * w * 0.35, y, 0.211, 0.024, h * 0.72, 0.036)
      f('wood', trim, 0, y + s * h * 0.37, 0.206, w * 0.76, 0.083, 0.08)
      f('gold', brass, 0, y + s * h * 0.352, 0.214, w * 0.71, 0.04, 0.03)
      if (door) {
        f('wood', oak, s * w * 0.185, y - 0.14, 0.22, w * 0.34, h * 0.71, 0.05)
        f('gold', gilt, s * 0.11, y - 0.23, 0.29, 0.04, 0.38, 0.062)
      }
    }
    for (let [dy, wd, dep, hue] of [
      [0.025, 0.09, 0.34, trim],
      [0.19, 0.23, 0.31, oak],
      [0.35, 0.063, 0.36, brass],
      [h - 0.45, 0.22, 0.34, trim],
      [h - 0.24, 0.14, 0.36, oak],
      [h - 0.124, 0.06, 0.41, gilt],
      [h - 0.05, 0.095, 0.48, trim],
    ])
      f('wood', hue, 0, lo + dy, 0.08, w + 0.03, wd, dep)
    for (let i = -4; i <= 4; i++) f('wood', oak, i * w * 0.09, hi - 0.44, 0.25, 0.083, 0.144, 0.07)
  }
  const wall = (x, z, a, w, lo = 0) => {
    const f = local(x, 0, z, a)
    panel(f, w, lo, 6.25)
    f('box', 0xf6e5c9, 0, 7.5, -0.04, w + 0.06, 2.51, 0.24)
    f('box', 0xfdf0d8, 0, 8.49, 0.09, w + 0.1, 0.19, 0.46)
    f('box', 0xc1a47f, 0, 8.3, 0.1, w + 0.1, 0.073, 0.36)
  }
  for (let j = 0; j < 18; j++) {
    const a = ((j + 0.5) * Math.PI) / 18 - half
    wall(14.78 * sin(a), 14.78 * cos(a), a + Math.PI, 2.6)
  }
  for (let s of [-1, 1]) for (let i = 0; i < 2; i++) wall(s * 14.74, -1.28 - i * 2.56, -s * half, 2.58)
  for (let j = -5; j <= 5; j++) wall(j * 2.7, -5.12, 0, 2.71)
  // Recessed public gallery with smoked glass windows and a fluted apron.
  for (let j = -2; j <= 2; j++) {
    let a = (j * Math.PI) / 18
    const g = local(14.43 * sin(a), 0, 14.43 * cos(a), a + Math.PI)
    g('wood', walnut, 0, 5.63, 0, 2.6, 0.41, 0.72)
    g('gold', gilt, 0, 5.7, 0.37, 2.55, 0.055, 0.045)
    g('box', 0x38454e, 0, 6.63, 0.14, 2.59, 1.65, 0.1)
    for (let x of [-1.24, 0, 1.24]) g('box', trim, x, 6.61, 0.23, 0.068, 1.71, 0.095)
    g('wood', oak, 0, 7.48, 0.14, 2.63, 0.147, 0.49)
  }
  const base = shape(new T.CircleGeometry(24, 96), carpetMat, 0, 0, 0)
  base.rotation.x = -half
  for (const { r, y } of rows) {
    let rr = r - 0.46
    const mat = new T.MeshStandardMaterial({ color: 0x956f48 })
    shape(
      new T.CylinderGeometry(rr, rr, 0.21, 128, 1, true, -half, Math.PI),
      mat,
      0,
      y - 0.105,
      0,
    ).material.side = T.DoubleSide
    let geo = new T.RingGeometry(rr, 14.95, 128, 1, Math.PI, Math.PI)
    let disc = shape(geo, carpetMat, 0, y, 0)
    disc.rotation.x = -half
    for (let x of [-0.95, 0.95]) put('gold', brass, x, y + 0.009, rr + 0.69, 0.04, 0.012, 1.59)
    for (let s of [-1, 1]) put('box', 0xbd956a, (s * (rr + 14.8)) / 2, y - 0.105, 0, 14.8 - rr, 0.21, 0.03)
  }
  // Crown moulding, stepped luminous coves and three rings of downlights.
  const ceiling = shape(
    new T.CircleGeometry(26, 100),
    new T.MeshBasicMaterial({ color: 0xfff2dc }),
    0,
    8.93,
    4.8,
  )
  ceiling.rotation.x = half
  for (let [r, h, col, size] of [
    [8.6, 8.65, 0xe4cfb0, 0.23],
    [8.27, 8.58, 0xfffaf2, 0.14],
    [8, 8.59, 0xc4ae8f, 0.07],
    [7.62, 8.66, 0xffeace, 0.23],
    [7.26, 8.74, 0, 0.1],
    [6.1, 8.81, 0xcdbfa3, 0.1],
    [5.86, 8.82, 0, 0.073],
  ]) {
    const ring = shape(
      new T.TorusGeometry(r, size, 10, 128),
      col
        ? new T.MeshBasicMaterial({ color: col })
        : new T.MeshBasicMaterial({ color: new T.Color(2.7, 3.2, 6) }),
      0,
      h,
      4.8,
    )
    ring.rotation.x = half
  }
  for (let [r, n] of [
    [2.32, 16],
    [4.94, 28],
    [6.76, 34],
    [9.22, 42],
    [11.55, 46],
    [13.28, 48],
  ])
    for (let j = 0; j < n; j++) {
      const a = (Math.PI * 2 * j) / n,
        x = r * sin(a),
        z = 4.8 + r * cos(a)
      if (z < -4.94 || Math.hypot(x, Math.max(0, z)) > 14.54) continue
      put('round', 0xd7c1a0, x, 8.901, z, 0.23, 0.065, 0.23)
      put('bulb', 0xffffff, x, 8.866, z, 0.169, 0.04, 0.169)
    }

  function chair(f, tall = false) {
    const h = tall ? 1.07 : 0.79
    f('spot', 0xffffff, 0, 0.008, 0.44, 1.51, 1.33, 1, -half)
    f('round', black, 0, 0.24, 0.48, 0.089, 0.44, 0.089)
    f('round', black, 0, 0.07, 0.48, 0.5, 0.053, 0.5)
    f('pad', 0x8c1629, 0, 0.477, 0.45, 0.596, 0.17, 0.53)
    f('pad', 0x751425, 0, 0.53 + h / 2, 0.739, 0.605, h, 0.16, 0.1)
    f('pad', 0xb41e35, 0, 0.53 + h / 2, 0.69, 0.55, h - 0.065, 0.145, 0.1)
    for (let s of [-1, 1]) {
      f('box', black, s * 0.303, 0.546, 0.475, 0.048, 0.27, 0.067)
      f('pad', 0x491f24, s * 0.31, 0.687, 0.477, 0.077, 0.065, 0.395)
    }
  }
  function desk(f, w, j) {
    f('wood', walnut, 0, 0.385, -0.19, w - 0.026, 0.75, 0.072)
    f('wood', oak, 0, 0.391, -0.234, w - 0.1, 0.568, 0.044)
    for (let s of [-1, 1]) {
      f('wood', trim, s * (w * 0.5 - 0.038), 0.39, -0.22, 0.074, 0.68, 0.114)
      f('box', trim, s * (w * 0.5 - 0.05), 0.39, 0.03, 0.065, 0.74, 0.46)
    }
    f('wood', trim, 0, 0.755, 0, w + 0.05, 0.068, 0.61)
    f('wood', 0x954e27, 0, 0.8, 0, w + 0.044, 0.036, 0.613)
    f('gold', brass, 0, 0.776, -0.314, w + 0.039, 0.022, 0.015)
    f('wood', oak, 0, 0.843, -0.269, w + 0.04, 0.1, 0.067)
    f('wood', trim, 0, 0.875, -0.28, w + 0.01, 0.042, 0.117)
    f('box', black, -0.128, 0.945, -0.081, 0.425, 0.261, 0.022, -0.36)
    f('box', j % 3 ? 0x416586 : 0x222833, -0.128, 0.945, -0.066, 0.39, 0.226, 0.008, -0.36)
    if (j % 3)
      for (let i = 0; i < 4; i++)
        f(
          'box',
          i ? 0xb4d2de : 0x74d7ed,
          -0.156,
          0.997 - 0.027 * i,
          -0.081 + 0.011 * i,
          0.27 - 0.026 * i,
          0.008,
          0.006,
          -0.36,
        )
    f('box', black, -0.128, 0.829, 0.061, 0.411, 0.016, 0.14)
    if (j % 5) f('box', 0xfff8ed, 0.216, 0.83, 0.11, 0.207, 0.014, 0.287)
    if (j % 2) f('box', 0x112339, 0.257, 0.841, 0.114, 0.015, 0.012, 0.142)
    if (j % 3 !== 1) {
      f('round', 0x9bc5c8, 0.31, 0.912, -0.128, 0.069, 0.17, 0.069)
      f('round', 0x305379, 0.31, 1.003, -0.128, 0.041, 0.023, 0.041)
      f('round', 0xf7e6d7, 0.31, 0.917, -0.128, 0.071, 0.066, 0.071)
    }
    mic(f, -0.375, 0.822, -0.128)
  }
  function mic(f, x, y, z) {
    f('round', black, x, y + 0.017, z, 0.081, 0.036, 0.081)
    f('round', black, x, y + 0.136, z + 0.054, 0.013, 0.282, 0.013, 0.42)
    f('round', black, x, y + 0.276, z + 0.151, 0.029, 0.116, 0.029, 1.16)
    f('round', 0xdf2a19, x, y + 0.278, z + 0.178, 0.031, 0.012, 0.031, 1.16)
  }
  let j = 0
  for (let { r, y, seats } of rows)
    for (let s of [-1, 1]) {
      const start = 1.25 / r,
        step = (half - start * 2) / seats
      for (let i = 0; i < seats; i++) {
        const a = s * (start + step * (i + 0.5)),
          f = local(r * sin(a), y, r * cos(a), a)
        chair(f)
        desk(f, 2 * r * Math.tan(step / 2), j++)
      }
    }
  const dais = local(0, 0, daisZ)
  dais('spot', 0xffffff, 0, 0.009, 0.18, 13, 3.15, 1, -half)
  for (let i = 0; i < 3; i++) {
    dais('box', 0xcab391, 0, 0.083 + 0.166 * i, -1.39 - 0.122 * i, 10 - 0.5 * i, 0.166, 3.41 - 0.245 * i)
    dais('box', 0xffe9c2, 0, 0.153 + 0.166 * i, 0.316 - 0.245 * i, 10 - 0.5 * i, 0.027, 0.06)
  }
  for (let s of [-1, 1]) {
    const f = local(8.1 * s, 0, -4.81)
    panel(f, 2.76, 0, 3.32, true)
    f('wood', walnut, 0, 4.23, 0.09, 3.26, 1.95, 0.28)
    for (let i of [-1, 1]) f('gold', brass, i * 1.57, 4.23, 0.261, 0.059, 1.91, 0.051)
    for (let i = 0; i < 3; i++) f('box', 0x413525, i * 0.35 - 0.35, 7.23, 0.017, 0.235, 0.098, 0.19)
    const pos = local(s * 3.69, 0.5, -2.94)
    pos('wood', walnut, 0, 0.386, 0, 1.56, 0.76, 1.04)
    pos('wood', oak, 0, 0.414, 0.516, 1.31, 0.61, 0.091)
    pos('gold', brass, 0, 0.735, 0, 1.63, 0.077, 1.095)
    for (let j = 0; j < 110; j++) {
      const x = (rnd() - 0.5) * 1.56,
        z = (rnd() - 0.5) * 0.99,
        y = 0.71 + 0.36 * rnd()
      pos('leaf', j % 3 ? 0x306338 : 0x5e843c, x, y, z, 0.128, 0.355, 0.158, rnd() * 1.6, rnd() * 2.62)
      if (j % 3 === 0) pos('leaf', 0xfff4db, x, y + 0.116, z, 0.136, 0.138, 0.126)
    }
  }
  for (let i = -1; i <= 1; i++) {
    // Chairs at the dais face the visitors.
    let f = local(i * 1.81, 0.501, -3.321, Math.PI)
    chair(f, true)
    desk(f, 1.814, i + 9)
    panel(local(i * 1.81, 0.5, -2.817), 1.84, 0, 0.943)
  }
  // Tall carved arch and medallion.
  let g = local(0, 0, -4.533)
  g('wood', walnut, 0, 3.37, 0, 3.443, 5.84, 0.28)
  g('wood', burl, 0, 3.725, 0.18, 2.36, 5.092, 0.09)
  for (let [r, col] of [
    [1.66, trim],
    [1.525, brass],
    [1.4, oak],
    [1.278, trim],
    [1.18, gilt],
  ]) {
    shape(
      new T.TorusGeometry(r, 0.079, 8, 48, Math.PI),
      new T.MeshStandardMaterial({ color: col }),
      0,
      6.187,
      -4.22,
    )
    for (let s of [-1, 1]) g('wood', col, r * s, 3.376, 0.284, 0.14, 5.64, 0.13)
  }
  shape(
    new T.CircleGeometry(1.64, 64),
    new T.MeshStandardMaterial({ map: wood, color: 0xa26734 }),
    0,
    6.184,
    -4.27,
  )
  shape(new T.PlaneGeometry(1.867, 1.867), tex(paint(512, 512, arms), true), 0, 5.728, -4.093)
  // Draped tricolour with pleats and a brass finial.
  g('round', gilt, 1.97, 3.24, 1, 0.06, 5.69, 0.06)
  g('leaf', gilt, 1.97, 6.195, 1, 0.178, 0.296, 0.178)
  for (let b = 0; b < 3; b++) {
    const cloth = new T.PlaneGeometry(0.394, 4.695, 16, 22),
      p = cloth.attributes.position
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + b * 0.394,
        v = p.getY(i),
        a = (2.35 - v) / 4.7
      p.setXYZ(
        i,
        1.97 - u * (0.65 + 0.46 * a) + 0.06 * sin(2 * v),
        3.59 + v - 0.08 * u,
        1.07 + 0.072 * sin(15 * u + v * 0.38) + a * 0.27,
      )
    }
    cloth.computeVertexNormals()
    shape(
      cloth,
      new T.MeshStandardMaterial({ color: [0xe21335, 0x123ea8, 0xffa20c][b], side: T.DoubleSide }),
      0,
      0,
      -4.533,
    )
  }
  const lectern = local(0, 0, 0.025)
  lectern('spot', 0xffffff, 0, 0.007, 0, 2.598, 1.86, 1, -half)
  panel(lectern, 0.896, 0.005, 1.112)
  lectern('wood', walnut, 0, 0.547, -0.198, 0.831, 1.053, 0.272)
  lectern('wood', oak, 0, 1.123, -0.05, 1.026, 0.089, 0.682)
  lectern('gold', brass, 0, 1.082, 0.289, 1.025, 0.035, 0.016)
  for (let s of [-1, 1]) mic(lectern, s * 0.271, 1.171, -0.084)
  const display = paintNow(768, 432, () => {})
  const lcd = tex(display)
  for (let s of [-1, 1]) shape(new T.PlaneGeometry(2.96, 1.676), lcd, s * 8.1, 4.237, -4.506)
  function screen(top, title, sub) {
    const c = display.image.getContext('2d')
    c.fillStyle = '#131b28'
    c.fillRect(0, 0, 768, 432)
    for (let i = 0; i < 3; i++) {
      c.fillStyle = ['#e22436', '#295bbb', '#ff9b12'][i]
      c.fillRect(281 + 69 * i, 51, 69, 9)
    }
    c.textAlign = 'center'
    for (let [word, size, y, col] of [
      [top, 30, 125, '#e2c497'],
      [title, 74, 250, '#ffffff'],
      [sub, 31, 349, '#e2c497'],
    ]) {
      c.fillStyle = col
      c.font = '700 ' + size + 'px "Noto Sans Armenian", sans-serif'
      c.fillText(word, 384, y, 685)
    }
    display.needsUpdate = true
  }
  for (let [geometry, material, list] of Object.values(batched)) {
    if (!list.length) continue
    const batch = new T.InstancedMesh(geometry, material, list.length)
    list.forEach(([matrix, col], i) => {
      batch.setMatrixAt(i, matrix)
      batch.setColorAt(i, col)
    })
    stage.add(batch)
  }
  stage.add(new T.HemisphereLight(0xfff9f1, 0xffd1ae, 1.18))
  const sun = new T.DirectionalLight(0xfff5e3, 1.64)
  sun.position.set(4, 11, 3)
  stage.add(sun)
  for (let [x, z, power] of [
    [0, 0, 114],
    [-7, 5, 76],
    [7, 5, 76],
    [0, 10, 89],
  ]) {
    const l = new T.PointLight(0xfff0d6, power, 14, 2)
    l.position.set(x, 6.9, z)
    stage.add(l)
  }
  return { stage, eye, screen }
}
