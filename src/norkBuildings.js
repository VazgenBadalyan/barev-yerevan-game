import * as T from 'three'
import { box, cyl, mesh, label, shade, decal, PI, std, orb } from './engine.js'
import {
  doctor,
  outlook,
  medicalId,
  reginehId,
  ivyId,
  columns,
  halfTrack as lane,
  upperId,
  rotundaId,
  lower,
  upper,
} from './norkPlan.js'
const stone = 0xd9cbbb,
  concrete = 0xaba297,
  teal = 0x35675e,
  gray = 0x494747,
  glass = 0x304452,
  plaster = 0xece2d0,
  brass = 0xcba56b
const both = [-1, 1]
function disk(r, h, d, c) {
  mesh(new T.CylinderGeometry(r, r, d, 80), std(c), 0, h, 0)
}
function arc(r, h, radius, a, b, c) {
  mesh(new T.TorusGeometry(r, radius, 6, 70, b - a), std(c), 0, h, 0).rotation.set(PI / 2, 0, a)
}
function ring(r, base, top, tint, start = 0, end = PI * 2, segments = 104, kind = 1, f) {
  for (let j = 0; j < segments; j++) {
    const a = start + ((end - start) * j) / segments,
      b = start + ((end - start) * (j + 1)) / segments
    const u = r * Math.cos(a),
      v = r * Math.sin(a),
      x = r * Math.cos(b),
      z = r * Math.sin(b)
    const w = (r * (end - start)) / segments / 4
    f.quad(
      [
        [u, base, v],
        [u, top, v],
        [x, top, z],
        [x, base, z],
      ],
      kind,
      tint,
      [
        [j * w, 0],
        [j * w, (top - base) / 3],
        [(j + 1) * w, (top - base) / 3],
        [(j + 1) * w, 0],
      ],
    )
  }
}
function rotunda(f) {
  shade(0, 0, 0, 28, 25)
  // Separate lower terrace and overhanging circular roof, each on eight columns.
  for (const [r, y, t] of [
    [11.09, 4.19, 0.846],
    [11.56, 10.39, 1.07],
  ]) {
    disk(r, y, t, stone)
    ring(r + 0.018, y - t / 2, y + t / 2, plaster, 0, PI * 2, 108, 1, f)
    arc(r, y - t / 2, 0.078, 0, 2 * PI, gray)
    arc(r, y + t / 2, 0.065, 0, 2 * PI, concrete)
    for (let i = 0; i < 36; i++) {
      const a = (PI * i) / 18
      box(0xb7ab98, r * Math.cos(a), y, r * Math.sin(a), 0.058, t, 0.035, null, 0, -a)
      if (i % 2 === 0) {
        const x = (r - 1.16) * Math.cos(a),
          z = (r - 1.16) * Math.sin(a)
        cyl(gray, x, y - t / 2 - 0.018, z, 0.151, 0.06)
        cyl(0xffde98, x, y - t / 2 - 0.056, z, 0.123, 0.028)
      }
    }
    const radius = r === 11.09 ? 8.18 : 7.225
    for (const a of columns) {
      const x = radius * Math.cos(a),
        z = radius * Math.sin(a)
      const base = y < 5 ? 0 : 4.59
      cyl(plaster, x, (y + base) / 2, z, 0.207, y - base)
      cyl(concrete, x, base + 0.164, z, 0.251, 0.328)
      cyl(concrete, x, y - t / 2 - 0.13, z, 0.306, 0.294)
    }
  }
  disk(11.24, 10.96, 0.092, gray)
  // Curved stairs curl around the enclosed cashier's room.
  for (const s of both) {
    for (let j = 0; j < 28; j++) {
      const a = 0.506 + j * 0.062,
        u = -6.665 * Math.cos(a),
        z = s * 6.665 * Math.sin(a),
        y = ((j + 1) * 4.596) / 28
      box(stone, u, y - 0.118, z, 1.873, 0.226, 0.487, null, 0, s * a)
      if (!(j % 2)) cyl(teal, -7.526 * Math.cos(a), y + 0.48, s * 7.526 * Math.sin(a), 0.038, 1.011)
      box(
        teal,
        -7.526 * Math.cos(a),
        y + 0.973,
        s * 7.526 * Math.sin(a),
        0.079,
        0.078,
        0.511,
        null,
        -s * 0.337,
        s * a,
      )
    }
  }
  arc(10.83, 5.616, 0.042, 0.675, PI * 2 - 0.675, teal)
  arc(10.83, 4.93, 0.023, 0.675, PI * 2 - 0.675, teal)
  for (let j = 0; j <= 60; j++) {
    const a = 0.675 + ((PI * 2 - 1.35) * j) / 60
    cyl(teal, 10.83 * Math.cos(a), 5.093, 10.83 * Math.sin(a), 0.027, 1.019)
  }
  box(concrete, 1.56, 1.91, 0, 11.1, 3.84, 9.97)
  box(0x857967, 10.414, 2.184, 0, 12.37, 4.41, 11.44)
  box(stone, 12.56, 4.396, 0, 8.166, 0.386, 11.516)
  for (let s of both) {
    f.shift(2.27, s * 5.009, s === 1 ? 0 : PI).panel(0, -0.211, 3.786, 0, 11.11, stone, 1)
    for (let j = 0; j < 4; j++) {
      box(glass, 8.42 + j * 2.28, 2.169, s * 5.753, 1.884, 2.48, 0.08)
      box(gray, 8.42 + j * 2.28, 2.169, s * 5.818, 0.073, 2.48, 0.061)
    }
    box(concrete, 12.97, 7.109, s * 5.563, 7.273, 5.12, 0.35)
    box(stone, 12.81, 9.925, s * 3.17, 7.71, 0.248, 5.31)
  }
  box(0x874539, 1.16, 6.68, 0, 4.211, 4.133, 8.796)
  for (let j = -4; j <= 4; j++) box(glass, -0.994, 6.582, j * 0.933, 0.086, 2.81, 0.84)
  decal(label('Ե Ր Ե Վ Ա Ն    •    Ն Ո Ր Ք', '#84372b', '#ffeccd', 10), -1.07, 8.51, 0, 8.02, 0.772, -PI / 2)
  // Ticket kiosk and enamel nameplate on the outer edge.
  box(teal, -4.345, 1.779, 0, 1.14, 3.57, 3.508)
  box(glass, -4.931, 1.909, 0, 0.081, 1.513, 3.146)
  box(0x211e1c, -4.988, 1.322, 0, 0.07, 0.452, 0.68)
  box(brass, -5.124, 1.079, 0, 0.463, 0.082, 3.597)
  for (let j of [-1, 1]) {
    box(plaster, -5.001, 1.908, j * 0.836, 0.05, 1.533, 0.06)
    box(0xf7e8b8, -5.005, 1.897, j * 1.176, 0.029, 0.622, 0.402)
    for (let k = 0; k < 6; k++) box(gray, -5.022, 2.11 - k * 0.078, j * 1.176, 0.016, 0.029, 0.306)
  }
  decal(label('ՏՈՄՍԵՐ   /   TICKETS', '#255249', '#ffefc8', 6), -4.973, 3.03, 0, 3.18, 0.509, -PI / 2)
  decal(label('ՃՈՊԱՆՈՒՂԻ    •    1967', '#7f3a31', '#ffebbd', 9), -11.127, 4.184, 0, 5.631, 0.681, -PI / 2)
}
function plateau(f) {
  // Nork has three cantilevered boarding fingers and a pitched canopy.
  box(0xb98e72, 0.27, 2.04, 0, 20.82, 4.19, 10.3)
  box(stone, 4.87, 7.2, 0, 10.97, 6.58, 10.35)
  box(stone, -0.22, 4.2, 0, 21.08, 0.5, 10.49)
  box(stone, 0.15, 10.88, 0, 21.594, 0.586, 10.85)
  for (let k of both) {
    const e = f.shift(0, k * 5.225, k > 0 ? 0 : PI)
    e.panel(0, -0.44, 10.72, 0, 21.31, 0xf1d6ac, 1)
    for (let j = -2; j <= 2; j++) e.window(j * 1.576, 8.575, 9.904, 0.951, 0.063, j + 2)
    e.box(concrete, 0, 4.228, 0, 21.43, 0.292, 0.242)
    e.box(0xb69876, -9.81, 5.35, 0.08, 0.169, 10.75, 0.19)
  }
  const returnWall = f.shift(8.36, -5.26, PI)
  returnWall.box(teal, 0, 2.72, 0.02, 3.07, 1.28, 0.088)
  returnWall.sign(label('ԵՐԵՎԱՆ  →', '#25544f', '#fff2d3', 4), 0, 2.928, 0.094, 2.939, 0.69)
  returnWall.sign(label('YEREVAN', '#25544f', '#fff2d3', 6), 0, 2.391, 0.098, 2.381, 0.441)
  const street = f.shift(10.723, 0, -PI / 2)
  street.box(0x6f6155, 0, 7.041, 0, 10.41, 7.246, 0.328)
  street.box(glass, 0, 1.764, -0.025, 9.979, 3.46, 0.109)
  for (let i = -3; i <= 3; i++) {
    const x = i * 1.391
    street.box(gray, x, 1.626, 0.08, 0.086, 3.152, 0.093)
    if (i === 3) continue
    street.panel(x + 0.695, 0.115, 2.924, 0.06, 1.24, 0x95a6a8, 6 + ((i + 3) % 6))
    for (let y of [0.278, 2.122, 2.863]) street.box(teal, x + 0.696, y, 0.124, 1.39, 0.11, 0.083)
  }
  for (let k of both) {
    street.box(brass, k * 0.208, 1.248, 0.222, 0.073, 0.693, 0.097)
    street.box(concrete, k * 4.674, 1.74, 0.22, 0.48, 3.51, 0.419)
  }
  street.sign(label('ՏՈՄՍԵՐ', '#8d392c', '#fff5cc', 4), -3.393, 1.612, 0.201, 1.316, 0.37)
  for (let j = -2; j <= 2; j++) {
    street.panel(j * 1.953, 3.912, 10.386, 0.195, 1.901, 0xabbfc8, 6 + ((j + 2) % 6))
    street.box(gray, j * 1.953 - 0.963, 5.18, 0.224, 0.075, 10.413, 0.094)
  }
  for (let j = 0; j < 5; j++) street.box(gray, 0, 3.77 + j * 1.62, 0.24, 9.886, 0.092, 0.072)
  street.sign(label('Ն Ո Ր Ք    /    N O R K', '#22534d', '#ffefcb', 8), 0, 3.411, 0.246, 5.498, 0.634)
  const cliff = f.shift(-10.264, 0, PI / 2)
  cliff.panel(0, -0.51, 4.366, 0, 10.527, 0xd3bea0, 1)
  cliff.box(0x8c7a68, 0, 2.113, 0.031, 3.423, 4.266, 0.108)
  cliff.box(glass, 0, 1.736, 0.13, 3.128, 3.47, 0.138)
  for (const x of [-4.7, 0, 4.7]) {
    cliff.box(stone, x, 5.517, 2.11, 1.081, 0.38, 5.531)
    for (let k of both) {
      for (let j = 0; j < 8; j++)
        cliff.box(stone, x, 4.393 + j * 0.141, -2.596 + j * 0.334, 1.082, 0.251, 0.405)
      cliff.box(teal, x + 0.511 * k, 6.646, 2.134, 0.057, 0.054, 5.507)
      for (let j = 0; j < 10; j++)
        cliff.box(teal, x + 0.504 * k, 6.149, -0.46 + j * 0.573, 0.031, 0.942, 0.031)
    }
  }
  for (let x of [-5.01, 5.01]) cliff.box(stone, x, 7.698, -2.14, 0.452, 6.64, 4.56)
  cliff.box(stone, 0, 11.96, 3.351, 12.123, 0.465, 8.968)
  for (let j = -3; j <= 3; j++) cliff.box(concrete, j * 1.826, 11.489, 3.262, 0.293, 0.624, 9.47)
  cliff.sign(label('ՆՈՐՔ', '#285455', '#ffe6b7', 5), 0, 11.855, 7.872, 4.906, 0.725)
}

// The hotel and clinic footprints follow the survey rings. Courses share a
// datum across each site, even on the steep, exposed downhill elevations.
const streetFace = (e) => Math.hypot(e.x, e.z) < 0.32
function bays(e, w, roof, level, style) {
  const n = Math.floor(w / 3.28)
  if (!n) return
  const ground = level(e.x, e.z)
  const panel = style === 'regineh' && w >= 15
  for (let j = 0; j < n; j++) {
    const x = w * ((j + 0.5) / n - 0.5),
      width = Math.min(w / n - 1.07, 1.85)
    if (panel && j > 0 && j < n - 1) {
      const lo = Math.max(ground + 1, roof - 17.95),
        h = roof - lo - 0.6
      e.panel(x, lo, roof - 0.6, 0.1, width + 0.32, glass, 21)
      for (const k of both) e.box(gray, x + k * (width / 2 + 0.17), lo + h / 2, 0.19, 0.093, h, 0.34)
      for (let y = roof - 1; y > lo + 1; y -= 3.49) {
        e.panel(x, Math.max(y - 3.27, lo), y, 0.13, width + 0.21, 0x92b4ce, 6 + (j % 3))
        e.box(0x213242, x, y, 0.16, width + 0.3, 0.1, 0.146)
      }
    } else
      for (let y = roof - 1.44; y > ground + 2.16; y -= 3.49)
        e.window(x, y - 1.94, y, width, 0.057, j + y * 100, false)
  }
}
function clinic(f, outline, level, arch) {
  outline(15.64, 0xe0b898, (e, w, h) => {
    if (!streetFace(e)) bays(e, w, h, level)
  })
  const rose = 0x873336,
    sand = 0xd4af89,
    shade = 0x202734
  f.box(rose, -1.94, 15.685, 0.13, 23.74, 0.417, 0.547)
  f.box(stone, -1.94, 15.278, 0.183, 23.58, 0.41, 0.694)
  f.box(sand, 11.64, 8.286, 0.091, 4.135, 18.26, 0.45)
  for (let y = 1; y < 15; y += 3.57) f.window(11.72, y, y + 2.42, 1.68, 0.42, y * 100, false)
  for (let k = 0; k < 4; k++) {
    const x = -10.48 + k * 5.702
    arch(f, x, 4.32, 10.742, 2.396, 0.158, sand, shade)
    for (const s of both) {
      f.panel(x + s * 1.16, 4.34, 10.646, 0.166, 2.213, 0x6c8293, 8)
      f.box(gray, x + s * 1.134, 8.5, 0.23, 0.077, 8.438, 0.097)
    }
    f.box(gray, x, 7.388, 0.24, 4.834, 0.097, 0.109)
    f.box(0x866552, x, 14.595, 0.127, 0.385, 0.535, 0.282)
  }
  f.box(sand, -1.51, 4.097, 0.362, 24.28, 0.624, 0.873)
  f.box(plaster, -1.51, 4.39, 0.465, 24.387, 0.148, 0.956)
  for (const x of [-10.292, -4.946]) arch(f, x, -0.63, 1.535, 1.922, 0.184, sand, shade)
  for (const x of [-0.645, 1.62, 3.885, 6.15, 8.415]) f.window(x, -0.32, 3.144, 1.856, 0.108, 5, false)
  f.sign(
    label('ՀԱՅԱՍՏԱՆԻ ԱՄԵՐԻԿՅԱՆ ԱՌՈՂՋՈՒԹՅԱՆ ԿԵՆՏՐՈՆ', '#772d40', '#ffe8d4', 16),
    3.14,
    5.57,
    0.32,
    15.713,
    1.074,
  )
  f.sign(
    label('ARMENIAN AMERICAN WELLNESS CENTER', '#832e49', '#fff3d5', 19),
    3.14,
    4.692,
    0.32,
    15.713,
    0.671,
  )
  for (const k of both) f.box(0xe35082, -6.06 + 0.192 * k, 5.311, 0.33, 0.211, 1.72, 0.124, k * 0.504)
  orb(0xf074a2, -6.06, 6.076, 0.33, 0.56, 0.411, 0.106)
}
function hotel(f, outline, level) {
  outline(14.08, 0xe3c3ab, (e, w, h) => {
    if (!streetFace(e)) bays(e, w, h, level, 'regineh')
  })
  for (const x of [-7.55, -2.52, 2.52, 7.55]) {
    f.panel(x, 4.57, 13.64, 0.091, 3.187, 0x2b3848, 21)
    for (let i = 0; i < 3; i++) {
      f.panel(x, 4.74 + i * 2.884, 7.409 + i * 2.884, 0.108, 2.974, 0x89a8c1, 6 + i)
      f.box(gray, x, 4.72 + i * 2.884, 0.21, 3.234, 0.142, 0.402)
    }
    for (const k of both) f.box(0x352f31, x + k * 1.571, 9.103, 0.291, 0.12, 9.042, 0.524)
    f.box(gray, x, 9.1, 0.143, 0.076, 9, 0.093)
  }
  f.box(0xae8168, 0, 1.79, 0.104, 20.18, 5.5, 0.215)
  for (let x of [-7.1, 7.1]) f.window(x, 0.756, 3.386, 3.81, 0.283, 13, false)
  for (let x of [-1.43, 1.43]) f.window(x, -0.15, 3.29, 2.57, 0.286, 22, false)
  f.box(0x793637, 0, 3.493, 0.564, 7.68, 0.233, 1.12)
  f.box(0x762f2a, 0, 4.719, 0.337, 20.25, 0.193, 0.819)
  for (const [x, a, b] of [
    [-5.17, 'ՌԵԳԻՆԵ', 'ՀՅՈՒՐԱՆՈՑ'],
    [5.17, 'REGINEH', 'H O T E L'],
  ]) {
    f.sign(label(a, '#ad7962', '#721728', 6), x, 4.137, 0.367, 6.779, 1.065)
    f.sign(label(b, '#794439', '#fff1d6', 10), x, 3.19, 0.586, 6.779, 0.742)
  }
  f.sign(label('HR', '#804038', '#fff4e2', 1.56), 0, 4.068, 0.701, 2.599, 1.456)
  for (const x of [-8.91, -5.2, -3.6, 3.6, 5.2, 8.91]) {
    let y = level(x, 0.73)
    cyl(0x934833, x, y + 0.246, 0.749, 0.309, 0.527)
    cyl(0xb76649, x, y + 0.502, 0.749, 0.348, 0.097)
    orb(0x455a2d, x, y + 0.94, 0.749, 0.62, 1.033, 0.611)
    orb(0x73813d, x + 0.05, y + 1.39, 0.749, 0.479, 0.864, 0.446)
  }
}
function ivy(f, outline, level, arch) {
  outline(12.84, 0xe4bfa8, (e, w, h) => {
    if (!streetFace(e)) bays(e, w, h, level)
  })
  f.box(stone, 0, 12.88, 0.318, 12.809, 0.457, 1.14)
  for (const y of [3.34, 6.443, 9.53]) {
    f.window(-3.222, y + 0.107, y + 2.448, 4.046, 0.099, 11)
    f.panel(2.581, y + 0.021, y + 2.735, 0.095, 5.839, 0x685043, 21)
    f.window(2.572, y + 0.105, y + 2.554, 4.44, 0.118, 19)
    f.box(plaster, 2.578, y, 0.481, 6.429, 0.312, 1.21)
    for (let i = 0; i < 23; i++) f.box(gray, -0.469 + i * 0.277, y + 0.603, 1.023, 0.039, 0.952, 0.038)
    f.box(gray, 2.578, y + 1.062, 1.023, 6.19, 0.076, 0.082)
  }
  arch(f, -3.222, 9.624, 10.37, 1.938, 0.241, stone, glass)
  f.box(stone, 5.618, 6.539, 0.652, 0.424, 12.83, 0.58)
  f.box(concrete, -3.1, 1.441, 0.063, 4.61, 3.189, 0.165)
  for (let i = 0; i < 22; i++) f.box(gray, -3.1, 0.107 + i * 0.135, 0.159, 4.55, 0.027, 0.08)
  f.window(2.44, 0.093, 2.977, 2.539, 0.09, 21)
  f.sign(label('IVY  HOTEL', '#294f48', '#ffe9b9', 6), 2.55, 3.386, 1.123, 4.369, 0.762)
}

function heratsi(f) {
  const rock = 0xdfb08f,
    patina = 0x57453b,
    bronze = 0x695744
  shade(0, 0, 0, 3, 2)
  cyl(rock, 0, 0.707, 0, 0.682, 2.173)
  f.sign(label('ՄԽԻԹԱՐ ՀԵՐԱՑԻ', '#b37d60', '#40291c', 7), 0, 1.481, 0.69, 1.221, 0.286)
  f.box(rock, 0, 3.1, -0.423, 1.16, 2.672, 0.438)
  for (const k of both) {
    f.box(rock, 0.609 * k, 1.721, 0, 0.238, 3.937, 0.917)
    f.box(rock, 0.358 * k, 4.034, 0, 0.274, 1.149, 0.93, k * 0.588)
    for (let i = 0; i < 7; i++) f.box(0xb57958, 0.459 * k, 2.112 + i * 0.194, -0.032, 0.063, 0.097, 0.231)
  }
  orb(patina, 0, 1.947, 0.239, 0.995, 0.332, 0.508)
  orb(bronze, 0, 2.123, 0.271, 0.604, 0.607, 0.479)
  orb(bronze, 0, 2.548, 0.301, 0.526, 0.698, 0.541)
  orb(patina, 0, 2.717, 0.18, 0.586, 0.506, 0.482)
  orb(bronze, 0, 2.526, 0.562, 0.116, 0.194, 0.121)
  for (let k of both) {
    orb(patina, 0.111 * k, 2.631, 0.525, 0.189, 0.06, 0.059, null, 0, 0, k * 0.194)
    orb(patina, 0.112 * k, 2.581, 0.545, 0.086, 0.047, 0.026)
    orb(patina, 0.082 * k, 2.396, 0.513, 0.216, 0.09, 0.153, null, 0, 0, -k * 0.334)
    for (let j = 0; j < 5; j++)
      orb(
        patina,
        0.047 * k * j,
        2.204 + 0.043 * j,
        0.519 - 0.035 * j,
        0.125,
        0.412 - 0.024 * j,
        0.173,
        null,
        0.222,
      )
  }
}
export const lineBuildings = [
  ...[
    [rotundaId, lower, rotunda],
    [upperId, upper, plateau],
    [10233499344, doctor, heratsi],
    ['araratScope', outlook, binoculars],
  ].map(([id, site, draw]) => [id, site.origin.x + 6000, site.origin.z - 3000, site.angle, draw]),
  [medicalId, 1095, -534, 2.29, clinic],
  [reginehId, 1535.1, 48.25, 3.11, hotel],
  [ivyId, 1336.15, 553.65, 1.85, ivy],
]

function binoculars(f, _, level) {
  const x = 1.13,
    z = 1.56,
    y = level(x, z)
  cyl(concrete, x, y - 0.029, z, 0.772, 0.171)
  cyl(gray, x, y + 0.085, z, 0.421, 0.139)
  cyl(teal, x, y + 0.736, z, 0.092, 1.366)
  cyl(gray, x, y + 0.493, z, 0.138, 0.623)
  for (const h of [0.223, 0.786, 1.342]) cyl(brass, x, y + h, z, 0.133, 0.054)
  f.box(teal, x, y + 1.501, z, 0.388, 0.255, 0.412)
  for (const side of both) {
    const u = x + 0.131 * side
    cyl(gray, u, y + 1.569, z, 0.125, 0.639, PI / 2 - 0.036)
    for (const end of both) {
      cyl(brass, u, y + 1.569, z + 0.301 * end, 0.134, 0.062, PI / 2)
      cyl(0x162838, u, y + 1.569, z + 0.335 * end, 0.102, 0.011, PI / 2)
    }
    f.box(teal, x + 0.276 * side, y + 1.372, z, 0.052, 0.341, 0.093)
    cyl(gray, x + side * 0.34, y + 1.459, z - 0.126, 0.032, 0.395, PI / 2)
    cyl(0x3a3327, x + side * 0.34, y + 1.459, z - 0.282, 0.046, 0.184, PI / 2)
  }
  f.box(teal, x, y + 1, z - 0.137, 0.606, 0.237, 0.05)
  f.shift(x, z, PI).sign(label('ԱՐԱՐԱՏ   5165 մ', '#185046', '#f5e7be', 5), 0, y + 1, 0.166, 0.581, 0.14)
}
