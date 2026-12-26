import * as T from 'three'
import {
  box,
  orb,
  shade,
  scene,
  flush,
  withSeed,
  rnd,
  mat,
  cyl,
  PI,
  paint, paintNow,
  std,
  decal,
  flat,
  label,
  textures,
  renderer,
  sunlight,
} from './engine.js'
import { positions, stairsHeight } from './rentPlan.js'

const both = [-1, 1],
  walnut = 0x74412b,
  cream = 0xf0dfc2,
  brass = 0xc19456
let furnishings
function materials() {
  if (furnishings) return furnishings
  const boards = paintNow(1024, 1024, (c) => {
    for (let i = 0; i < 42; i++)
      for (let j = -1; j < 6; j++) {
        const x = i * 24.4,
          y = j * 209 + ((i * 83) % 209)
        c.fillStyle = ['#bb8050', '#b17344', '#ac6a40', '#c08957', '#b17651'][Math.floor(rnd(0, 5))]
        c.fillRect(x, y, 25, 210)
        for (let k = 0; k < 80; k++) {
          c.fillStyle = rnd() > 0.5 ? '#ffe0ad22' : '#572b1722'
          c.fillRect(x + rnd(0, 24), y + rnd(0, 187), rnd(0.2, 1.3), rnd(2, 39))
        }
        c.strokeStyle = '#4528197a'
        c.lineWidth = 0.72
        c.strokeRect(x, y, 24.4, 209)
      }
  })
  const rug = paint(640, 1024, (c, w, h) => {
    c.fillStyle = '#86242b'
    c.fillRect(0, 0, w, h)
    function knot(x, y, r, a, b) {
      c.save()
      c.translate(x, y)
      c.rotate(PI / 4)
      for (let i = 0; i < 4; i++) {
        c.rotate(PI / 2)
        c.fillStyle = a
        c.fillRect(-r * 0.324, -r * 0.79, r * 0.65, r * 0.84)
        c.fillRect(-r * 0.604, -r * 0.566, r * 1.209, r * 0.57)
        c.fillStyle = b
        c.fillRect(-r * 0.131, -r * 0.715, r * 0.262, r * 0.241)
        for (let j of both) c.fillRect(j * r * 0.321 - r * 0.086, -r * 0.496, r * 0.17, r * 0.172)
      }
      c.fillStyle = b
      c.fillRect(-r * 0.195, -r * 0.195, r * 0.39, r * 0.39)
      c.restore()
    }
    for (const [i, col, t] of [
      [11, '#efbe86', 9],
      [28, '#292637', 18],
      [47, '#e4a961', 6],
      [97, '#dba466', 8],
      [111, '#1f3440', 13],
      [127, '#e8b86c', 7],
    ]) {
      c.lineWidth = t
      c.strokeStyle = col
      c.strokeRect(i, i, w - 2 * i, h - 2 * i)
    }
    for (let j of both) {
      for (let k = 0; k < 22; k++)
        knot(w / 2 + j * 249, 76 + k * 41.4, 23, k % 2 ? '#122e34' : '#e3b07a', '#ad412f')
      for (let k = 0; k < 11; k++) knot(111 + k * 42, h / 2 + j * 440, 23, '#e3b07a', '#902c2f')
      for (let k = 0; k < 6; k++) knot(w / 2 + j * 146, 186 + k * 129, 37, '#f4c27f', '#263a40')
    }
    for (let i = -1; i < 2; i++) {
      const y = h / 2 + i * 244
      knot(320, y, 152, '#dab172', '#902629')
      knot(320, y, 135, '#27353a', '#e1aa65')
      knot(320, y, 67, '#b63a31', '#f1c492')
    }
    c.fillStyle = '#f4d6a431'
    for (let i = 0; i < 1024; i += 3) c.fillRect(0, i, w, 1)
  })
  return (furnishings = {
    boards: std(0xffffff, { map: boards, roughness: 0.73 }),
    rug: std(0xffffff, { map: rug }),

    glow: flat(0xffefc1),
    art: std(0xffffff, { map: textures.ararat }),
  })
}
function plant(x, y, z, r) {
  cyl(0xa54f2f, x, y + 0.19 * r, z, 0.25 * r, 0.38 * r)
  cyl(0x894125, x, y + 0.374 * r, z, 0.279 * r, 0.083 * r)
  cyl(0x39241d, x, y + 0.419 * r, z, 0.225 * r, 0.028 * r)
  for (let i = 0; i < 12; i++) {
    const a = i * 2.39
    orb(
      i % 3 ? 0x34653b : 0x68853e,
      x + Math.sin(a) * r * 0.207,
      y + r * (0.599 + 0.031 * i),
      z + Math.cos(a) * r * 0.207,
      0.215 * r,
      0.686 * r,
      0.073 * r,
      null,
      1.175 - 0.073 * i,
      a,
    )
  }
}
function tableware(x, y, z) {
  for (let j of both) {
    const u = x + j * 0.27
    cyl(cream, u, y + 0.026, z, 0.133, 0.036)
    cyl(cream, u, y + 0.084, z, 0.071, 0.106)
    cyl(0x331f16, u, y + 0.14, z, 0.064, 0.011)
    cyl(brass, u, y + 0.127, z, 0.072, 0.011)
    orb(cream, u + j * 0.078, y + 0.095, z, 0.073, 0.071, 0.031)
  }
  cyl(0x98805c, x, y + 0.019, z + 0.231, 0.129, 0.04)
  for (let i = 0; i < 5; i++)
    orb(
      i % 2 ? 0xef9532 : 0x941b1d,
      x + 0.073 * Math.sin(i * 2),
      y + 0.091 + (i === 4 ? 0.082 : 0),
      z + 0.23 + 0.072 * Math.cos(i * 2),
      0.125,
    )
}
function kitchen(f, w, d) {
  const mint = f.number === 2,
    paint = mint ? 0x497266 : 0xa96c42
  box(0x342e28, w - 0.321, 0.406, d - 1.625, 0.574, 0.818, 3.024)
  box(0xe5d7bd, w - 0.347, 0.883, d - 1.625, 0.723, 0.097, 3.118)
  box(0xd6c6aa, w - 0.043, 1.284, d - 1.625, 0.08, 0.719, 3.036)
  for (let i = 0; i < 5; i++) {
    const z = d - 0.416 - i * 0.609
    for (const up of [0, 1]) {
      const u = w - (up ? 0.37 : 0.639),
        y = up ? 2.076 : 0.464
      box(paint, w - (up ? 0.209 : 0.339), y, z, up ? 0.324 : 0.621, 0.776, 0.593)
      box(mint ? 0x41675d : walnut, u - 0.024, y, z, 0.041, 0.674, 0.515)
      box(paint, u - 0.052, y, z, 0.046, 0.592, 0.434)
      box(brass, u - 0.086, y + (up ? -0.314 : 0.312), z, 0.039, 0.024, 0.197)
    }
    for (let j = 0; j < 3; j++)
      box(
        (i + j) % 2 ? 0x326c70 : 0xa95b38,
        w - 0.103,
        1.291,
        z + j * 0.193 - 0.193,
        0.033,
        0.109,
        0.109,
        null,
        PI / 4,
      )
  }
  const x = w - 0.361,
    z = d - 1.099
  box(0x292628, x, 0.946, z, 0.525, 0.038, 0.673)
  for (let j of both) cyl(0x666364, x, 0.971, z + j * 0.167, 0.134, 0.016)
  cyl(0x804431, x, 1.061, z - 0.166, 0.095, 0.186)
  cyl(brass, x, 1.162, z - 0.166, 0.088, 0.03)
  box(walnut, x - 0.186, 1.161, z - 0.166, 0.278, 0.033, 0.045, null, 0, 0, -0.133)
  box(0x877f70, x, 0.935, d - 2.316, 0.519, 0.025, 0.552)
  box(0x403b35, x, 0.953, d - 2.316, 0.443, 0.018, 0.501)
  cyl(0xa4adb4, w - 0.134, 1.11, d - 2.32, 0.026, 0.365)
  box(0xa4adb4, w - 0.244, 1.288, d - 2.32, 0.25, 0.052, 0.046)
  plant(x, 0.94, d - 2.906, 0.53)
}
function sleepingArea(f, objects, w, d) {
  const [x, z, l] = objects.bed
  shade(x, -0.009, z, l * 1.62, 3.286)
  box(walnut, x, 0.287, z, l, 0.384, 2.09)
  box(cream, x, 0.521, z, l + 0.025, 0.206, 2.04)
  box(walnut, x, 0.66, 0.241, l + 0.12, 1.24, 0.133)
  for (const s of both) orb(0xf4e8db, x + s * 0.428, 0.69, 0.699, 0.89, 0.239, 0.611, null, -0.146)
  box(f.number === 1 ? 0x8b3029 : 0x61756b, x, 0.645, 1.67, l + 0.087, 0.119, 1.446)
  for (let i = 0; i < 4; i++) box(i % 2 ? brass : cream, x, 0.715, 1.914 + i * 0.073, l + 0.088, 0.014, 0.032)
  if (f.number === 1) {
    for (const [u, v, a, b] of [objects.divider, objects.partition]) box(0xe6d7bb, u, 1.543, v, a, 3.095, b)
    for (let i = 0; i < 4; i++) {
      box(walnut, -1.327, 1.029 + i * 0.393, 2.339, 0.243, 0.048, 1.79)
      for (let j = 0; j < 10; j++)
        box(
          [0x694040, 0x365052, 0xa27d44, 0x8c7357][(i + j) % 4],
          -1.322,
          1.199 + i * 0.393,
          1.606 + j * 0.077,
          0.174,
          0.264 + rnd(-0.051, 0.033),
          0.064,
        )
    }
    plant(-1.28, 1.843, 2.999, 0.359)
  }
  const [u, v] = objects.cupboard
  box(walnut, u, 1.233, v, 0.741, 2.466, 1.693)
  for (let j of both) {
    box(0x97654a, u + 0.381, 1.261, v + j * 0.417, 0.05, 2.254, 0.781)
    box(brass, u + 0.423, 1.201, v + j * 0.087, 0.04, 0.262, 0.036)
  }
}
function livingRoom(f, m, objects, w, d) {
  const warm = f.number === 1,
    colour = warm ? 0x285052 : 0xb16b38
  const [x, z, a, b] = objects.sofa
  shade(x, -0.009, z, a * 1.66, b * 1.29)
  box(walnut, x, 0.211, z, a, 0.187, b)
  box(colour, x + a * 0.39, 0.656, z, 0.236, 0.828, b, null, 0, 0, -0.098)
  for (const k of both) {
    box(colour, x - 0.082, 0.397, z + b * k * 0.213, a - 0.115, 0.231, b * 0.422)
    box(colour, x + a * 0.242, 0.735, z + k * b * 0.21, 0.266, 0.591, b * 0.401, null, 0, 0, -0.14)
    box(colour, x, 0.487, z + b * k * 0.45, a, 0.642, b * 0.115)
    const throwPillow = k === 1 ? 0xd89549 : cream
    box(throwPillow, x + 0.013, 0.757, z + b * k * 0.265, 0.161, 0.471, 0.495, null, k * 0.182, 0, -0.291)
    orb(throwPillow, x, 0.737, z + b * k * 0.265, 0.305, 0.496, 0.525, null, k * 0.182, 0, -0.291)
  }
  const [u, v] = objects.table
  cyl(0x38271c, u, 0.403, v, 0.069, 0.806)
  cyl(walnut, u, 0.066, v, 0.293, 0.108)
  cyl(0xb37342, u, 0.811, v, 0.532, 0.087)
  tableware(u, 0.851, v)
  shade(u, -0.006, v, 1.681, 1.527)
  for (let k of both) {
    box(walnut, u, 0.498, v + k * 0.68, 0.446, 0.068, 0.42)
    box(walnut, u, 0.741, v + k * 0.86, 0.442, 0.519, 0.048)
    for (let j of both)
      for (let s of both) box(walnut, u + 0.185 * j, 0.245, v + k * 0.68 + s * 0.166, 0.039, 0.491, 0.04)
  }
  const artWidth = warm ? 1.99 : 1.44
  box(walnut, w - 0.057, 1.941, z, 0.118, 1.129, artWidth + 0.169)
  box(cream, w - 0.126, 1.941, z, 0.033, 1.045, artWidth + 0.083)
  decal(m.art, w - 0.153, 1.941, z, artWidth, 0.921, -PI / 2)
  plant(w - 0.537, 0, 0.515, warm ? 1.404 : 0.922)
  for (let i = 0; i < 3; i++) {
    const x = warm ? 1.322 : 0,
      y = 2.34 + Math.sin(i * 2) * 0.124
    cyl(0x46372f, x + i * 0.317, (y + 3.08) * 0.5, v, 0.008, 3.08 - y)
    cyl(brass, x + i * 0.317, y, v, 0.105, 0.135)
    orb(m.glow, x + i * 0.317, y - 0.093, v, 0.231, 0.19, 0.231)
  }
}

function stairwell(f, m, d) {
  const green = f.number === 2 ? 0x397975 : 0x376064,
    wall = 0xe1d4b7
  const height = stairsHeight
  box(mat.floor, 0, -height - 0.088, d + 7.7, 2.58, 0.176, 1.49)
  box(mat.floor, 0, -0.089, d + 0.644, 2.58, 0.176, 1.349)
  box(wall, 0, -0.52, d + 8.342, 2.674, height + 6.263, 0.165)
  box(f.colour, 0, -height + 1.23, d + 8.234, 1.902, 2.46, 0.073)
  for (let s of both) {
    box(wall, s * 1.319, -0.528, d + 4.131, 0.139, 7.347, 8.432)
    box(green, s * 1.238, -height + 0.684, d + 7.668, 0.053, 1.369, 1.296)
    box(green, s * 1.238, 0.684, d + 0.651, 0.053, 1.369, 1.306)
    box(0xbba986, s * 1.226, 1.409, d + 0.65, 0.071, 0.081, 1.312)
    box(wall, s * 0.183, -height + 1.145, d + 8.143, 0.043, 0.296, 0.064)
    box(wall, s * (f.width / 4 + 0.375), 1.549, d, f.width / 2 - 0.75, 3.15, 0.172)
    box(walnut, s * 0.758, 1.22, d, 0.102, 2.44, 0.271)
    box(green, s * 0.77, 0.699, d + 0.107, 0.9, 1.392, 0.068)
  }
  box(wall, 0, 2.812, d, 1.53, 0.657, 0.185)
  box(walnut, 0, 2.453, d, 1.635, 0.122, 0.214)
  box(0x362922, 0, 2.771, d + 0.149, 0.606, 0.356, 0.079)
  decal(
    label('N° ' + (f.number === 1 ? '5' : '8'), '#352825', '#ffe39c', 1.8),
    0,
    2.77,
    d + 0.202,
    0.556,
    0.301,
  )
  box(wall, 0, 3.192, d + 4.11, 2.7, 0.16, 8.414)
  for (let i = 0; i < 22; i++) {
    const z = d + 1.43 + i * 0.26,
      y = (-i * height) / 22
    box(mat.floor, 0, y - 0.129, z, 2.51, 0.256, 0.26)
    box(0x726756, 0, y - 0.027, z + 0.123, 2.482, 0.047, 0.052)
    for (const s of both) {
      if (i % 3 === 1) box(0x37312d, s * 1.041, y + 0.537, z, 0.035, 1.078, 0.035)
    }
  }
  const slope = Math.atan2(height, 5.72)
  for (const s of both) {
    box(walnut, s * 1.04, 1.195 - height / 2, d + 4.163, 0.087, 0.082, 7.035, null, slope)
    // Continuous painted dado along the side of the flight.
    box(green, s * 1.23, 0.42 - height / 2, d + 3.491, 0.048, 1.818, 7.463, null, slope)
    box(0xbba986, s * 1.214, 1.402 - height / 2, d + 4.188, 0.083, 0.071, 7.023, null, slope)
  }
  for (let j = 0; j < 6; j++) {
    const z = d + 6.576 + (j % 3) * 0.421,
      y = -height + 1.864 - 0.357 * Math.floor(j / 3)
    box(0x445351, -1.195, y, z, 0.169, 0.343, 0.407)
    box(0x282326, -1.092, y + 0.064, z, 0.041, 0.038, 0.276)
    box(cream, -1.092, y - 0.046, z, 0.041, 0.071, 0.145)
  }
  for (const j of [1, 4.9]) {
    cyl(brass, 0, 3.011, d + j, 0.207, 0.154)
    orb(m.glow, 0, 2.923, d + j, 0.36, 0.19, 0.36)
  }
}
function windows(f, w, m) {
  const centre = f.number === 1 ? 0.86 : 0,
    half = f.number === 1 ? 2.02 : 1.447
  for (let s of both) {
    const u = centre + s * half
    box(cream, (s * w + u) / 2, 1.542, 0, Math.abs(s * w - u) + 0.011, 3.084, 0.257)
    box(walnut, u, 1.628, 0.041, 0.082, 2.062, 0.186)
    for (let i = 0; i < 7; i++) {
      const x = u + s * (0.312 - 0.082 * i)
      box(
        i % 2 ? 0xe2c6a3 : 0xc1a381,
        x,
        1.553,
        0.276 + (i % 2) * 0.029,
        0.123,
        2.861,
        0.089,
        null,
        0,
        s * 0.45,
      )
    }
  }
  box(cream, centre, 0.363, 0, half * 2, 0.724, 0.315)
  box(cream, centre, 2.869, 0, half * 2, 0.57, 0.315)
  box(walnut, centre, 0.754, 0.108, half * 2 + 0.11, 0.078, 0.408)
  box(walnut, centre, 2.246, 0.029, half * 2, 0.071, 0.153)
  box(brass, centre, 2.951, 0.324, half * 2 + 1.19, 0.046, 0.044)
  for (const k of [-0.5, 0, 0.5]) box(walnut, centre + k * half, 1.636, 0.025, 0.064, 1.974, 0.178)
  for (let i = -9; i <= 9; i++) box(0xefe4d3, centre + i * 0.077, 0.393, 0.239, 0.059, 0.509, 0.167)
  plant(centre + 0.911, 0.803, 0.163, 0.537)
}
function build(f) {
  const w = f.width / 2,
    d = f.depth
  const objects = positions(f),
    m = materials()
  const room = new T.Scene()
  room.environment = textures.sky
  room.environmentIntensity = 0.209
  room.add(new T.HemisphereLight(0xfff3da, 0xffd8b4, 1.13))
  function light(x, y, z, power, tint, range) {
    const lamp = new T.PointLight(tint, power, range, 1.6)
    lamp.position.set(x, y, z)
    room.add(lamp)
  }
  light(0, 2.04, 0.35, 9.13, 0xfffaee, 9)
  light(objects.table[0], 2.012, objects.table[1], 4.56, 0xffca92, 6.84)
  light(0.39, 1.821, d + 1.481, 6.1, 0xffd59d, 6.5)
  light(-0.186, -1.065, d + 6.56, 5.79, 0xffd09b, 6.58)
  flush()
  const start = scene.children.length
  stairwell(f, m, d)
  for (let s of both) {
    box(f.number === 2 ? 0xd2dec6 : 0xe9d2ae, s * (w + 0.093), 1.562, d * 0.5, 0.194, 3.124, d + 0.14)
    box(walnut, s * (w - 0.021), 0.056, d / 2, 0.059, 0.112, d)
  }
  box(cream, 0, 3.172, d / 2, f.width + 0.045, 0.191, d + 0.1)
  box(walnut, 0, -0.128, d / 2, f.width + 0.04, 0.237, d + 0.086)
  decal(m.boards, 0, 0, d / 2, f.width, d, 0, -PI / 2)
  decal(m.rug, 0.28, 0.009, d * 0.471, 2.91, Math.min(d * 0.679, 4.627), 0, -PI / 2)

  windows(f, w, m)
  sleepingArea(f, objects, w, d)
  livingRoom(f, m, objects, w, d)
  kitchen(f, w, d)
  flush()
  room.add(...scene.children.slice(start))
  // Static shadow casters stay in this room, independent of the
  // moving sun and cascaded city updates outside.
  const sun = new T.DirectionalLight(0xffe9c0, 1.62)
  sun.position.set(-2.88, 6.21, -6.3)
  sun.target.position.set(0, 0, 2.05)
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 6, bottom: -6, near: 0.5, far: 24 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -0.00044
  sun.shadow.normalBias = 0.008
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.autoUpdate = false
  sun.shadow.needsUpdate = true
  sun.castShadow = true
  room.add(sun, sun.target)
  const boxes = Object.values(objects)
  const [x, z] = objects.table
  boxes.push([x, z, 0.52, 1.98])
  return { room, boxes }
}

// The view through the window is the live street. Put the near plane of
// the outside camera immediately beyond the balcony. No shell needs to be
// hidden, even if two buildings belong to the same city geometry batch.
export function rentRooms(world) {
  const cache = new Map(),
    eye = new T.PerspectiveCamera(65, 1, 0.04, 36),
    view = new T.PerspectiveCamera()
  const clip = new T.Plane(),
    out = new T.Vector3()
  function layout(f) {
    if (!cache.has(f))
      cache.set(
        f,
        withSeed(733 + f.number, () => build(f)),
      )
    return cache.get(f)
  }
  // Restrict street shading to the window. Keep the entire viewport
  // if the eye intersects its projected boundary.
  const corners = new T.Box2(),
    uv = new T.Vector2(),
    point = new T.Vector3()
  function windowBounds(f) {
    eye.updateMatrixWorld()
    corners.makeEmpty()
    const center = f.number === 1 ? 0.86 : 0,
      half = f.number === 1 ? 2.03 : 1.457
    for (const s of both)
      for (const y of [0.711, 2.608]) {
        point.set(center + s * half, y, 0).applyMatrix4(eye.matrixWorldInverse)
        if (point.z >= -0.04) return true
        point.applyMatrix4(eye.projectionMatrix)
        corners.expandByPoint(uv.set(point.x, point.y))
      }
    const { min, max } = corners
    if (min.x > 1 || min.y > 1 || max.x < -1 || max.y < -1) return false
    renderer.getSize(uv)
    const left = Math.max(0, Math.floor(((1 + min.x) * uv.x) / 2) - 2),
      bottom = Math.max(0, Math.floor(((1 + min.y) * uv.y) / 2) - 2)
    const right = Math.min(uv.x, Math.ceil(((1 + max.x) * uv.x) / 2) + 2),
      top = Math.min(uv.y, Math.ceil(((1 + max.y) * uv.y) / 2) + 2)
    renderer.setScissor(left, bottom, right - left, top - bottom)
    renderer.setScissorTest(true)
    return true
  }
  function draw(f, pose, time) {
    const { room } = layout(f)
    const { x, y, z, yaw, tilt, fov } = pose
    eye.position.set(x, y, z)
    eye.rotation.set(tilt, -yaw, 0, 'YXZ')
    eye.fov = fov
    eye.aspect = renderer.domElement.width / renderer.domElement.height
    eye.updateProjectionMatrix()
    renderer.clear()
    if (z < f.depth + 2.5 && Math.cos(yaw) > -0.89) {
      const p = f.site.world(x, z),
        pt = f.site.world(0, -1.65)
      view.position.set(p.x, y + stairsHeight, p.z)
      view.rotation.set(tilt, -yaw - f.site.angle, 0, 'YXZ')
      view.fov = fov
      view.near = 0.07
      view.aspect = eye.aspect
      view.updateProjectionMatrix()
      view.updateMatrixWorld()
      sunlight(p.x, view.position.y, p.z)
      world(view, time)
      clip.setFromNormalAndCoplanarPoint(
        out.set(Math.sin(f.site.angle), 0, -Math.cos(f.site.angle)),
        new T.Vector3(pt.x, 0, pt.z),
      )
      clip.applyMatrix4(view.matrixWorldInverse)
      const n = clip.normal,
        a = view.projectionMatrix.elements
      const divisor = Math.abs(n.x) / a[0] + Math.abs(n.y) / a[5] - n.z + clip.constant / view.far
      if (divisor > 0.001) {
        const k = 2 / divisor
        a[2] = n.x * k
        a[6] = n.y * k
        a[10] = n.z * k + 1
        a[14] = clip.constant * k
        // Preserve the original inverse for the sky environment.
        if (windowBounds(f)) {
          try {
            renderer.render(scene, view)
          } finally {
            renderer.setScissorTest(false)
          }
        }
      }
    }
    renderer.autoClear = false
    try {
      renderer.clearDepth()
      renderer.render(room, eye)
    } finally {
      renderer.autoClear = true
    }
  }
  return { layout, draw }
}
