import { sign } from './lavashSigns.js'
import * as T from 'three'
import {
  box,
  cyl,
  orb,
  PI,
  TAU,
  shade,
  label,
  paintNow,
  decal,
  solid,
  rnd,
  pick,
  std,
  scene,
  flush,
} from './engine.js'
import { chair, setTable, spot } from './diningRoom.js'

const iron = 0x262829,
  rail = 0x223331,
  edge = 0x494245
// One double-sided, tapered ribbon per blade, batched across the terrace.
function terraceGreens(blades, x, z, ux, uz) {
  for (let j = 0; j < 24; j++) {
    const yaw = rnd(0, TAU),
      r = rnd(0.076, 0.315),
      h = rnd(0.158, 0.428)
    const dx = Math.sin(yaw),
      dz = Math.cos(yaw),
      a = x + rnd(-0.084, 0.084) * ux,
      b = z - rnd(-0.084, 0.084) * uz
    const shade = new T.Color(pick([0x599063, 0x418063, 0x40816a, 0x3c714d, 0x345d44, 0x416c57]))
    const height = h * (1.13 - r)
    for (let i = 0; i <= 5; i++) {
      const k = i / 5,
        dist = r * k * k,
        radius = (1 - k * k) * 0.012 + 0.0003
      const y = 0.79 + height * (Math.sin(k * 2.57) - k * k * (r * 2.9))
      for (let side of [-1, 1]) {
        blades.vertices.push(a + dx * dist + dz * radius * side, y, b + dz * dist - dx * radius * side)
        blades.colors.push(
          ...shade
            .clone()
            .multiplyScalar(0.38 + 0.69 * Math.sin(k * 2.4) + (side > 0 ? 0.21 : 0))
            .toArray(),
        )
      }
      if (i) {
        const n = blades.vertices.length / 3
        blades.triangles.push(n - 4, n - 3, n - 1, n - 1, n - 2, n - 4)
      }
    }
  }
}
function lintel(x, w, round) {
  const y = 7.93
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      box(
        i === 1 ? 0x554c4a : edge,
        x + dir * (w * 0.5 + 0.045 + i * 0.052),
        5.975,
        0.194,
        0.067,
        3.91,
        0.29 - i * 0.045,
      )
  }
  for (const [yy, h, d] of [
    [0, 0.09, 0.42],
    [0.085, 0.057, 0.32],
    [0.157, 0.078, 0.38],
  ])
    box(edge, x, y + yy, 0.18, w + 0.49, h, d)
  if (round) {
    for (let j = 0; j < 18; j++) {
      const a = (PI * (j + 0.5)) / 18,
        rx = w * 0.5 + 0.21
      box(
        edge,
        x + Math.cos(a) * rx,
        y + 0.2 + 0.55 * Math.sin(a),
        0.194,
        0.19,
        0.12,
        0.32,
        null,
        0,
        0,
        Math.atan2(0.55 * Math.cos(a), -rx * Math.sin(a)),
      )
    }
  } else
    for (const s of [-1, 1])
      box(
        edge,
        x + s * (w + 0.36) * 0.245,
        y + 0.36,
        0.19,
        (w + 0.45) * 0.55,
        0.129,
        0.38,
        null,
        0,
        0,
        -s * 0.335,
      )
}
function lantern(m, x, z, h = 1.3) {
  cyl(iron, x, h / 2, z, 0.027, h)
  box(iron, x, h, z, 0.172, 0.305, 0.172)
  for (let s of [-1, 1]) {
    box(m.lantern, x, h, z + s * 0.088, 0.125, 0.239, 0.008)
    box(m.lantern, x + s * 0.088, h, z, 0.008, 0.239, 0.125)
  }
  box(0x665643, x, h + 0.166, z, 0.207, 0.034, 0.207)
  orb(0xb69b6d, x, h + 0.21, z, 0.056)
  spot(m, x, h, z, 0.49)
}
function planter(m, blades, x, z, w, angle = 0) {
  const along = Math.cos(angle),
    out = Math.sin(angle)
  const add = (mat, u, y, d, a, b, c, r = 0) =>
    box(mat, x + u * along + d * out, y, z - u * out + d * along, a, b, c, null, 0, angle, r)
  add(0x514841, 0, 0.375, 0, w, 0.702, 0.395)
  for (let j = 0; j < 4; j++) add(m.boards, 0, 0.181 + j * 0.162, 0, w, 0.158, 0.405)
  for (const k of [-1, 1]) {
    add(iron, k * w * 0.5, 0.393, 0, 0.041, 0.792, 0.48)
    add(iron, 0, 0.434 + k * 0.34, 0, w + 0.04, 0.031, 0.47)
    add(iron, 0, 0.427, 0.216, Math.hypot(w, 0.651), 0.021, 0.022, k * Math.atan2(0.651, w))
  }
  add(0x2b2016, 0, 0.765, 0, w, 0.028, 0.395)
  for (let i = 0; i < 10; i++) {
    const u = (i / 10 - 0.46) * w
    terraceGreens(blades, x + u * along, z - u * out, along, out)
  }
}
function awning(m, x, w, d, center = false) {
  const y = center ? 3.022 : 3.151,
    h = 3.87 - y
  box(m.canvas, x, y + h / 2, d / 2 + 0.106, w, 0.054, Math.hypot(d, h), null, Math.atan2(h, d))
  box(m.canvas, x, y - 0.138, d + 0.106, w, 0.3, 0.055)
  box(rail, x, y - 0.298, d + 0.106, w, 0.024, 0.068)
  for (const side of [-1, 1]) {
    box(
      iron,
      x + side * (w / 2 - 0.036),
      y + h / 2 - 0.052,
      d / 2 + 0.106,
      0.047,
      0.063,
      Math.hypot(d, h),
      null,
      Math.atan2(h, d),
    )
    if (!center) cyl(iron, x + side * (w / 2 - 0.03), 1.48, d + 0.09, 0.023, 2.99)
  }
  const text = sign(false, 'awning')
  for (let j = 0; j < Math.max(1, Math.round(w / 4)); j++)
    decal(
      text,
      x + w * ((j + 0.5) / Math.max(1, Math.round(w / 4)) - 0.5),
      y - 0.142,
      d + 0.137,
      Math.min(2.96, w * 0.92),
      0.31,
    )
  const n = Math.max(3, Math.floor(w / 0.68))
  for (let j = 0; j < n; j++) {
    const a = x + w * ((j + 0.5) / n - 0.5)
    cyl(iron, a, y - 0.048, d - 0.41, 0.049, 0.122)
    cyl(iron, a, y - 0.291, d - 0.132, 0.02, 0.107)
    orb(m.amber, a, y - 0.373, d - 0.13, 0.056, 0.061, 0.056)
    spot(m, a, y - 0.374, d - 0.015, 0.54)
  }
}
export function entrance(m) {
  const moving = [],
    blades = { vertices: [], colors: [], triangles: [] }
  // Dark tuff plinth continues under the upper apartments across this entire block.
  for (let x = -30.61; x < 4.74; x += 2.02) box(m.stone, x, 6.27, -0.065, 2.025, 5.47, 0.392)
  box(m.stone, 5.227, 6.27, -0.065, 0.984, 5.47, 0.392)
  for (let i = 0; i < 10; i++) box(m.stone, -30.61 + i * 2.02, 1.87, -0.165, 2.026, 3.75, 0.37)
  for (let y of [3.76, 4.05, 8.78, 8.994]) box(edge, -12.97, y, 0.16, 37.49, 0.146, 0.35)
  cyl(0x898784, 5.533, 6.327, 0.274, 0.058, 5.302)
  box(0x292525, -12.97, 8.868, 0.24, 37.49, 0.063, 0.48)
  const stripe = sign(false, 'awning')
  // Upper glass catches the apartments and sky across Tumanyan.
  const sky = paintNow(512, 768, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#b9d8e8')
    g.addColorStop(1, '#50616f')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.rotate(-0.083)
    c.fillStyle = '#b3a8a3'
    c.fillRect(-73, 185, 608, 645)
    for (let j = 0; j < 4; j++) {
      c.fillStyle = '#d5c7b5'
      c.fillRect(-75, 180 + j * 169, 630, 12)
      c.fillStyle = '#655e5d'
      c.fillRect(-75, 192 + j * 169, 630, 11)
      for (let i = -1; i < 5; i++) {
        const a = i * 111.4
        c.fillStyle = '#5d6570'
        c.fillRect(a, 222 + j * 169, 66, 103)
        c.fillStyle = '#b4b4ae'
        c.fillRect(a + 33, 222 + j * 169, 4, 104)
        c.fillRect(a, 255 + j * 169, 66, 5)
      }
    }
    for (let j = 0; j < 800; j++) {
      const x = rnd(0, w),
        y = rnd(360, 798)
      if (y < 458 + 95 * Math.sin(x * 0.016)) continue
      c.fillStyle = pick(['#37433474', '#60715566', '#4e573ba8'])
      c.beginPath()
      c.arc(x, y, rnd(5, 35), 0, TAU)
      c.fill()
    }
  })
  const windowReflection = std(0xa4b2c0, {
    map: sky,
    emissiveMap: sky,
    emissive: 0xbabec5,
    roughness: 0.22,
    metalness: 0.24,
    envMapIntensity: 1.78,
  })
  for (const [i, x] of [
    -29.87, -26.66, -23.45, -20.25, -17.08, -13.91, -10.74, -7.54, -4.26, 0, 4.15,
  ].entries()) {
    const w = x === 0 ? 3.46 : 1.38
    lintel(x, w, x !== 0 && i % 4 < 2)
    box(rail, x, 5.995, 0.178, w, 3.84, 0.12)
    box(windowReflection, x, 6, 0.25, w - 0.104, 3.68, 0.036)
    for (let k = 1; k < (x === 0 ? 5 : 2); k++)
      box(rail, x + w * (k / (x === 0 ? 5 : 2) - 0.5), 6, 0.289, 0.067, 3.76, 0.061)
    for (const y of [4.94, 6.97]) box(rail, x, y, 0.286, w, 0.068, 0.07)
    if (x > -12) {
      box(m.canvas, x, 7.603, 0.481, w + 0.045, 0.041, 0.543, null, 0.39)
      box(m.canvas, x, 7.407, 0.737, w + 0.046, 0.197, 0.041)
      decal(stripe, x, 7.41, 0.763, Math.min(w - 0.05, 2.31), 0.114)
      for (const y of [4.06, 4.89, 5.01]) box(iron, x, y, 0.55, w + 0.18, 0.049, 0.062)
      const count = Math.ceil(w / 0.119)
      for (let k = 0; k <= count; k++) {
        const a = x - w * 0.5 + (k * w) / count
        box(iron, a, 4.53, 0.557, 0.024, 0.96, 0.023)
        box(iron, a, 4.29, 0.596, 0.022, 0.416, 0.027, null, -0.23)
      }
    }
  }
  for (const [x, w] of [
    [-11.2, 0.72],
    [-8.65, 0.8],
    [-5.425, 0.72],
    [-1.952, 1.29],
    [1.952, 1.29],
    [5.3, 0.848],
  ]) {
    box(m.stone, x, 1.954, -0.023, w, 3.89, 0.519)
    box(0x857568, x, 0.19, 0.04, w + 0.04, 0.38, 0.53)
  }
  for (const [x, w] of [
    [-9.944, 1.78],
    [-6.997, 2.52],
    [-3.815, 2.46],
    [3.786, 2.44],
  ]) {
    box(m.frontGlass, x, 1.791, 0.143, w, 3.36, 0.024)
    for (let side of [-0.5, 0, 0.5]) box(rail, x + w * side, 1.81, 0.157, 0.072, 3.53, 0.129)
    for (let y of [0.139, 0.85, 2.72, 3.51]) box(rail, x, y, 0.162, w, 0.082, 0.13)
  }
  // Independently hinged double doors. The room behind them is in the street scene.
  flush()
  for (const s of [-1, 1]) {
    const start = scene.children.length
    box(m.glass, -s * 0.568, 1.476, 0, 1.106, 2.91, 0.024)
    for (let i of [0, 1]) box(rail, -s * 1.136 * i, 1.5, 0, 0.069, 2.98, 0.085)
    for (const y of [0.077, 0.82, 2.48, 2.948]) box(rail, -s * 0.567, y, 0, 1.154, 0.075, 0.092)
    cyl(0xbe9766, -s * 1.015, 1.167, 0.109, 0.018, 0.655)
    for (const y of [0.871, 1.464]) cyl(0xbe9766, -s * 1.015, y, 0.062, 0.016, 0.111, PI / 2)
    if (s === 1) decal(label('OPEN', '#443329', '#fffce6', 2.63), -0.47, 1.856, 0.059, 0.41, 0.174)
    flush()
    const pivot = new T.Group()
    pivot.add(...scene.children.slice(start))
    pivot.position.set(s * 1.14, 0.028, 0.164)
    scene.add(pivot)
    moving.push((f) => (pivot.rotation.y = -s * 1.52 * f))
    const mark = sign(s < 0)
    decal(mark, s * 1.952, 1.895, 0.247, 1.21, 0.673)
    box(0x807362, s * 1.949, 2.42, 0.31, 0.61, 0.054, 0.158)
    box(m.amber, s * 1.949, 2.39, 0.311, 0.58, 0.015, 0.11)
  }
  box(m.glass, 0, 3.312, 0.128, 2.62, 0.73, 0.043)
  for (let s of [-1, 1]) box(rail, s * 1.206, 1.784, 0.124, 0.174, 3.568, 0.14)
  box(rail, 0, 3.015, 0.161, 2.47, 0.124, 0.161)
  decal(label('ԹՈՒՄԱՆՅԱՆ   21', '#853b2e', '#f5f1d4', 4.45), -5.32, 2.27, 0.252, 0.788, 0.25)
  decal(label('21', '#484244', '#ffedcd', 1.4), 2.474, 4.32, 0.167, 0.392, 0.247)
  // Timber welcome desk immediately to the right of the inner doors.
  box(m.boards, 1.996, 0.583, 0.613, 0.75, 1.128, 0.463)
  box(iron, 1.996, 1.159, 0.613, 0.792, 0.055, 0.506)
  box(rail, 1.99, 1.222, 0.673, 0.35, 0.063, 0.244)
  box(iron, 1.997, 1.315, 0.567, 0.265, 0.18, 0.046, null, -0.34)
  solid(1.996, 0.613, 0.772, 0.49, 0, 1.178)
  const left = -11.46,
    right = 5.655
  decal(m.paving, -2.88, 0.011, 4.17, 17.7, 8.27, 0, -PI / 2)
  box(m.floor, (left + right) * 0.5, 0.032, 2.135, right - left, 0.06, 4.18)
  box(0x372f2b, 0, 0.07, 2.005, 2.62, 0.015, 4.29)
  awning(m, -6.586, 9.81, 4.01)
  awning(m, 3.683, 4.017, 4.01)
  awning(m, 0, 3.39, 3.98, true)
  for (const side of [-1, 1]) {
    const count = side === 1 ? 3 : 7,
      w = (side === 1 ? 4.254 : 10.128) / count
    for (let j = 0; j < count; j++) {
      planter(m, blades, side * (1.31 + w * (j + 0.5)), 3.996, w)
      if (j % 2 === 0) lantern(m, side * (1.36 + w * j), 3.99, 1.47)
    }
    for (let j = 0; j < 2; j++) planter(m, blades, side * 1.48, 1.626 + j * 1.443, 1.45, PI / 2)
    lantern(m, side * 1.427, 2.24, 1.47)
    lantern(m, side * 1.427, 0.964, 1.47)
    solid(side * 1.475, 2.57, 0.44, 3.31, 0, 0.87)
    solid(side * (1.31 + count * w * 0.5), 4, count * w, 0.46, 0, 0.89)
  }
  for (const [i, x] of [-9.93, -7.51, -5, -2.68, 2.85, 4.73].entries()) {
    const z = i % 2 ? 2.05 : 2.58
    cyl(m.oak, x, 0.809, z, 0.514, 0.071)
    cyl(iron, x, 0.428, z, 0.046, 0.716)
    cyl(iron, x, 0.091, z, 0.292, 0.066)
    for (let d of [-1, 1]) chair(m, x, z + d * 0.702, d === 1 ? PI : 0, 0.072)
    setTable(m, x, z, 0.85, i % 2 ? 'salad' : 'grill')
    solid(x, z, 1.177, 1.954, 0, 0.934)
    shade(x, 0.076, z, 2.13, 2.69)
  }
  const leaves = new T.BufferGeometry()
  leaves.setAttribute('position', new T.Float32BufferAttribute(blades.vertices, 3))
  leaves.setAttribute('color', new T.Float32BufferAttribute(blades.colors, 3))
  leaves.setIndex(blades.triangles)
  leaves.computeVertexNormals()
  const foliage = new T.Mesh(
    leaves,
    std(0xffffff, { vertexColors: true, side: T.DoubleSide, roughness: 0.69, emissive: 0x102619 }),
  )
  scene.add(foliage)
  return moving
}
