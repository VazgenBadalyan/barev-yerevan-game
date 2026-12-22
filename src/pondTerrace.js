import * as T from 'three'
import { paint, flat, box, cyl, decal, label, mat, mesh, orb, shade, solid, std, PI } from './engine.js'
import { counterPlaces, pondCounter } from './moskovyanWalk.js'
import { diner } from './diners.js'

const coal = 0x282b30,
  fabric = 0x356471,
  ivory = 0xe7e3d9
function chair(x, z, s) {
  box(fabric, x, 0.507, z, 0.494, 0.126, 0.55)
  for (const side of [-1, 1]) {
    for (const k of [-1, 1]) cyl(coal, x + k * 0.19, 0.277, z + side * 0.202, 0.019, 0.479, 0, 0, 0.16 * k)
    box(coal, x + 0.245 * s, 0.736, z + side * 0.239, 0.034, 0.632, 0.034, null, 0, 0, -0.172 * s)
    box(coal, x, 0.685, z + side * 0.259, 0.53, 0.042, 0.033)
  }
  for (let k = 0; k < 9; k++)
    box(
      k % 2 ? ivory : fabric,
      x + 0.263 * s,
      0.839,
      z + (k - 4) * 0.056,
      0.137,
      0.406,
      0.056,
      null,
      0,
      0,
      -0.193 * s,
    )
  box(coal, x + 0.292 * s, 1.052, z, 0.058, 0.04, 0.532)
}
// The camera comes within arm's reach at this table. Spin the ceramic
// profile, the scored crust and the tapered cup into one coloured mesh.
let serving, steam
function tray(x, z) {
  const material = std(0xffffff, { vertexColors: true, side: T.DoubleSide, roughness: 0.63 })
  const lathe = (u, v, profile, rough = false) => {
    const vertices = [],
      colors = [],
      triangles = [],
      segments = 52
    for (const [j, [r, y, tint]] of profile.entries()) {
      const color = new T.Color(tint)
      for (let i = 0; i < segments; i++) {
        const a = (2 * PI * i) / segments,
          d = r * (1 + (rough ? 0.014 * Math.cos(9 * a) + 0.023 * Math.sin(5 * a) : 0))
        vertices.push(Math.cos(a) * d, y, Math.sin(a) * d)
        const k = rough ? 1 + 0.08 * Math.cos(i * 4.37 + j) : 1
        colors.push(color.r * k, color.g * k, color.b * k)
        if (!j) continue
        const s = (j - 1) * segments + i,
          t = (j - 1) * segments + ((i + 1) % segments)
        triangles.push(s, s + segments, t, t, s + segments, t + segments)
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    geo.setIndex(triangles)
    geo.computeVertexNormals()
    return mesh(geo, material, x + u, 0.856, z + v)
  }
  const u = -0.162,
    v = -0.122
  lathe(u, v, [
    [0, 0, coal],
    [0.04, 0, 0x527a72],
    [0.044, 0.003, 0x678f87],
    [0.059, 0.133, 0x7fb1a2],
    [0.06, 0.134, ivory],
    [0.062, 0.138, ivory],
    [0.061, 0.143, 0xfffbef],
    [0.056, 0.143, ivory],
    [0.055, 0.133, 0xe1c9a2],
    [0.055, 0.13, 0x9b5b2f],
    [0.051, 0.13, 0x673418],
    [0.047, 0.13, 0x391c0f],
    [0, 0.13, 0x482011],
  ])
  decal(label('202°F', '#00000000', '#f8edd7', 3.21), x + u, 0.933, z + v - 0.054, 0.069, 0.022, PI)
  for (let i = 0; i < 88; i++) {
    const a = i * 2.3999,
      r = i < 70 ? 0.049 + Math.sin(i) * 0.003 : 0.041 * Math.sin(i * 17)
    const size = 0.0014 + 0.0026 * (1 + Math.sin(i * 0.764))
    orb(
      i % 3 ? 0xa55f33 : 0xedb26f,
      x + u + r * Math.sin(a),
      0.986,
      z + v + r * Math.cos(a),
      size,
      size * 0.42,
      size,
    )
  }
  lathe(0.065, 0.008, [
    [0, 0, ivory],
    [0.089, 0.002, 0xbcb0a5],
    [0.139, 0.015, ivory],
    [0.144, 0.022, 0xfffef2],
    [0.139, 0.024, ivory],
    [0.134, 0.023, 0x355457],
    [0.132, 0.022, ivory],
    [0.098, 0.011, 0xe7e3df],
    [0, 0.011, 0xfff7ed],
  ])
  serving = lathe(
    0.065,
    0.008,
    [
      [0, 0.012, 0xca8b50],
      [0.084, 0.012, 0x924912],
      [0.095, 0.021, 0xcf7826],
      [0.097, 0.041, 0xf2be76],
      [0.095, 0.046, 0xe69e4d],
      [0.094, 0.05, 0xb87538],
      [0.093, 0.055, 0xfac271],
      [0.09, 0.062, 0xd59743],
      [0.084, 0.067, 0xa74911],
      [0.073, 0.071, 0xd8761f],
      [0, 0.076, 0xe69a44],
    ],
    true,
  )
  serving.visible = false
  const marks = new T.InstancedMesh(new T.BoxGeometry(0.0034, 0.0036, 0.081), std(0x9f5318), 10)
  const m = new T.Object3D()
  for (let j = 0; j < 10; j++) {
    m.position.set(((j % 5) - 2) * 0.023, 0.075 - Math.abs((j % 5) - 2) * 0.001, (j < 5 ? 1 : -1) * 0.019)
    m.rotation.y = j < 5 ? 0.86 : -0.86
    m.updateMatrix()
    marks.setMatrixAt(j, m.matrix)
  }
  serving.add(marks)
  box(0xe7dcc9, x + 0.259, 0.863, z + 0.019, 0.063, 0.007, 0.23, null, 0, -0.202, 0)
  box(0xaab0af, x + 0.256, 0.875, z + 0.01, 0.011, 0.01, 0.157, null, 0, -0.202, 0)
  orb(0xc2c8c6, x + 0.237, 0.876, z + 0.101, 0.045, 0.016, 0.068, 0, -0.202)
  const mist = paint(64, 96, (c) => {
    const g = c.createRadialGradient(32, 48, 0, 32, 48, 30)
    g.addColorStop(0, '#fff4de70')
    g.addColorStop(1, '#fffbf500')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 96)
  })
  steam = mesh(
    new T.PlaneGeometry(1, 1),
    flat(0xfff6e8, { map: mist, transparent: true, depthWrite: false, side: T.DoubleSide }),
    x + u,
    1.058,
    z + v,
    false,
  )
  steam.visible = false
}
function pastry(x, z) {
  cyl(ivory, x, 0.876, z, 0.164, 0.019)
  cyl(0xca8538, x, 0.917, z, 0.112, 0.069)
  for (const s of [-1, 1])
    for (let i = -1; i <= 1; i++)
      box(0xefbc61, x, 0.952, z + i * 0.066, 0.158, 0.009, 0.012, null, 0, s * 0.68)
}
function cup(x, z) {
  cyl(0x639690, x, 0.946, z, 0.062, 0.142)
  cyl(ivory, x, 1.021, z, 0.069, 0.023)
  cyl(0x412718, x, 1.036, z, 0.06, 0.011)
}
function umbrella(x, z, canopy) {
  cyl(0x825534, x, 1.367, z, 0.044, 2.731)
  cyl(coal, x, 0.101, z, 0.306, 0.081)
  mesh(canopy.geometry, canopy.material, x, 2.512, z)
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * PI) / 4
    box(0x855230, x + 0.852 * Math.sin(a), 2.453, z + 0.852 * Math.cos(a), 0.035, 0.041, 1.87, null, 0.304, a)
  }
  orb(coal, x, 2.826, z, 0.147, 0.113, 0.147)
  shade(x, 0.069, z, 3.626, 3.428)
}
function fridge() {
  box(coal, -4.647, 1.162, 0.349, 0.748, 2.221, 0.739)
  box(0x405058, -4.647, 1.163, 0.714, 0.657, 1.942, 0.028)
  for (let j = 0; j < 6; j++) {
    const y = 0.304 + j * 0.292
    box(0xb4b6ac, -4.647, y, 0.799, 0.652, 0.024, 0.167)
    for (let i = -2; i < 3; i++) {
      const x = -4.647 + i * 0.119
      cyl([0x8ab2b7, 0x9b2732, 0x948452, 0xcd963b, 0x4a6849, 0x6e818d][j], x, y + 0.102, 0.799, 0.048, 0.171)
      cyl(ivory, x, y + 0.201, 0.799, 0.029, 0.032)
    }
  }
  solid(-4.647, 0.407, 0.771, 0.776, 0, 2.29)
}

// Retain depth through the front glazing at pedestrian eye level.
// Use the terrace's instance batches for the fittings and the single
// glass sheet so nothing needs individual animation or new lights.
function inside() {
  const glass = std(0x8fabae, {
    transparent: true,
    opacity: 0.184,
    depthWrite: false,
    roughness: 0.19,
    metalness: 0.43,
  })
  box(glass, 0, 1.412, 0.132, 8.416, 2.54, 0.012, null, 0, 0, 0, false)
  box(0xd0b79c, 0, 0.042, -2.491, 8.529, 0.182, 5.267)
  box(0xe0ddce, 0, 2.704, -2.357, 8.495, 0.152, 5.17)
  box(0xbaae96, 0, 1.377, -4.984, 8.424, 2.582, 0.051)
  for (const s of [-1, 1]) {
    box(0xa58867, s * 4.156, 1.401, -2.516, 0.155, 2.651, 5.037)
    for (let i = 0; i < 3; i++) box(0xffedc1, s * 2.526, 2.614, -0.734 - i * 1.592, 1.293, 0.037, 0.287)
  }
  for (const y of [1.361, 1.976]) {
    box(0x895132, 0.83, y, -4.705, 6.156, 0.089, 0.416)
    for (let i = 0; i < 13; i++) {
      const x = i * 0.381 - 1.626
      box([0x735340, 0xd5b077, 0x818e7a, 0x97695a][i % 4], x, y + 0.204, -4.686, 0.227, 0.326, 0.148)
      box(ivory, x, y + 0.225, -4.604, 0.119, 0.126, 0.013)
    }
  }
  box(0x8b6144, 1.319, 0.609, -2.422, 5.44, 1.008, 0.971)
  for (let i = 0; i < 53; i++) box(0xc58a57, i * 0.101 - 1.319, 0.601, -1.927, 0.049, 0.913, 0.039)
  box(0xe3bc8e, 1.31, 1.125, -2.399, 5.58, 0.116, 1.077)
  box(0x564539, -2.947, 0.584, -2.408, 2.101, 0.959, 1.084)
  box(glass, -2.957, 1.323, -1.877, 2.072, 0.601, 0.033, null, 0, 0, 0, false)
  for (let i = 0; i < 2; i++) {
    const y = 1.05 + i * 0.291
    box(0x988575, -2.949, y, -2.288, 2.094, 0.042, 0.811)
    for (let j = 0; j < 6; j++) cyl(0xce8c47, -3.791 + j * 0.333, y + 0.093, -2.126, 0.127, 0.129)
  }
  for (const s of [-1, 1]) box(coal, -2.951 + s * 1.02, 1.298, -1.868, 0.043, 0.609, 0.04)
  box(coal, -2.947, 1.606, -2.334, 2.148, 0.069, 0.973)
  box(coal, 0.656, 1.485, -3.016, 1.373, 0.617, 0.749)
  box(0x86877d, 0.656, 1.55, -2.615, 1.321, 0.38, 0.062)
  for (let j = 0; j < 5; j++) cyl(ivory, 0.201 + j * 0.218, 1.866, -2.86, 0.077, 0.144)
  for (let j = 0; j < 4; j++) {
    const x = 2.637 + j * 0.237
    cyl(0x8db8a7, x, 1.414, -2.034, 0.079, 0.461)
    for (let k = 0; k < 5; k++) cyl(ivory, x, 1.537 + 0.027 * k, -2.034, 0.089, 0.013)
  }
  decal(label('ՍՈՒՐՃ   ·   ԳԱԹԱ', '#393837', '#ffdda3', 6.5), 1.221, 0.69, -1.893, 2.086, 0.333)
}

export function coffeeTables(crowd) {
  inside()
  box(mat.floor, 0, -0.079, 3.45, 15.43, 0.263, 6.83, 0xcbbfb6, 0, 0, 0, false)
  decal(label('202°F', '#24282b', '#f6f1ea', 3.4), -2.997, 3.011, 0.441, 2.025, 0.591)
  decal(label('alternative coffee brewing', '#24282b', '#f6f1ea', 11), 2.071, 2.939, 0.441, 3.587, 0.316)
  fridge()
  const canopy = {
    geometry: new T.ConeGeometry(1.905, 0.567, 8, 1, true, PI / 8),
    material: std(0xdf9453, { side: T.DoubleSide }),
  }
  for (const [x, z, busy] of counterPlaces) {
    cyl(coal, x, 0.824, z, 0.482, 0.063)
    cyl(coal, x, 0.459, z, 0.052, 0.759)
    cyl(coal, x, 0.112, z, 0.31, 0.064)
    shade(x, 0.062, z, 2.269, 1.37)
    for (const s of [-1, 1]) {
      const u = x + 0.74 * s
      chair(u, z, s)
      if (busy) {
        cup(x + 0.213 * s, z + 0.206)
        crowd.push(
          diner(
            u,
            z,
            (-s * PI) / 2,
            0.068,
            s < 0 ? 3 : 4,
            s < 0 ? 2 : 4,
            s < 0 ? 63 : 64,
            'cake',
            s < 0 ? 0x628493 : 0xa75a36,
          ),
        )
      }
    }
    if (Math.abs(x) < 4) {
      if (busy) pastry(x + 0.017, z)
      else tray(x, z)
      umbrella(x + (busy ? 0 : 0.854), z + 0.851, canopy)
    }
    if (Math.abs(x) > 4) cup(x - 0.174, z - 0.18)
    solid(x, z, 2.014, 0.91, 0.053, 1.05)
    if (Math.abs(x) < 4) solid(x + (busy ? 0 : 0.854), z + 0.851, 0.275, 0.275, 0.053, 2.569)
  }
}

// Hold the view over a cup at the empty table. The central aisle
// and the far-bank pavilion stay in frame as the camera tilts up.
export function hideVapour() {
  if (steam) steam.visible = false
}
export function pondView(camera, t, dish) {
  if (serving) serving.visible = Boolean(dish)
  if (steam) {
    steam.visible = t < 1.84
    const a = (t * 1.274) % 1
    const w = Math.sin(a * PI) * 0.124
    steam.scale.set(w, w * 2.342, 1)
    steam.position.y = 1.041 + 0.146 * a
    steam.position.x = counterPlaces[1][0] - 0.162 + 0.026 * Math.cos(6.283 * a)
  }

  const [x, z] = counterPlaces[1]
  const k = Math.min(1, Math.max(0, (t - 0.51) / 2.872))
  const s = k * k * (3 - 2 * k)
  const p = pondCounter.world(x - 0.113 + 0.354 * s, z - 0.665 - 0.137 * s)
  const look = pondCounter.world(
    x + (dish ? 0.034 : -0.116) + 0.323 * s,
    z + (dish ? 0.04 : -0.048) + s * 4.6,
  )
  camera.fov = (dish ? 47 : 38) + s * (dish ? 11 : 20)
  camera.updateProjectionMatrix()
  camera.position.set(p.x, 3.455 + s * 0.192, p.z)
  camera.lookAt(look.x, 2.958 + 0.866 * s, look.z)
}
