import { bakePose } from './residents.js'
import * as T from 'three'
import { avenueAngle as angle, avenuePoint as point } from './northPlan.js'
import { slab, pole } from './northStreet.js'
import {
  box,
  cyl,
  orb,
  mat,
  std,
  mesh,
  shade,
  label,
  decal,
  PI,
  TAU,
  scene,
  V,
  paint,
  flat,
} from './engine.js'

function key() {
  const x = 1.37,
    z = 525,
    p = point(x, z),
    gold = std(0xe9b953, { metalness: 0.68, roughness: 0.31 })
  const iron = 0x342f2b
  pole(0x765041, x, 0.42, z, 1.634, 0.84)
  pole(0x483329, x, 0.816, z, 1.675, 0.071)
  for (let i = 0; i < 24; i++) {
    const a = (i * TAU) / 24
    slab(iron, x + Math.cos(a) * 0.88, 1.076, z + Math.sin(a) * 0.88, 1.43, 0.062, 0.053, a, 0, -0.35)
  }
  for (const k of [-1, 1]) pole(iron, x + k * 0.97, 2.83, z, 0.056, 4.41)
  function ring(r, h, w, arc, metal = mat.dark) {
    const m = mesh(new T.TorusGeometry(r, w, 9, 48, arc), metal, p.x, h, p.z)
    m.rotation.y = -angle
  }
  ring(0.97, 5.02, 0.053, PI)
  ring(0.784, 5.01, 0.044, TAU)
  ring(0.421, 3.61, 0.072, TAU, gold)
  for (let j = 0; j < 26; j++) {
    const a = (j * TAU) / 26
    slab(gold, x + 0.443 * Math.cos(a), 3.61 + 0.443 * Math.sin(a), z, 0.087, 0.142, 0.148, 0, 0, a - PI / 2)
  }
  pole(gold, x, 2.21, z, 0.103, 2.09)
  for (const y of [1.17, 1.28, 2.77, 2.92, 4.11, 4.26]) pole(gold, x, y, z, 0.18, 0.083)
  for (const y of [1.42, 1.57, 1.83]) slab(gold, x - 0.231, y, z, 0.427, 0.112, 0.195)
  slab(iron, x, 4.96, z, 1.23, 1.12, 0.059)
  const badge = flat(0xffffff, {
    map: paint(384, 360, (c, w, h) => {
      c.fillStyle = '#31302e'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#eac179'
      c.textAlign = 'center'
      c.font = 'bold 51px "Noto Sans Armenian"'
      c.fillText('ԵՐԵՎԱՆ', 192, 303)
      c.beginPath()
      c.moveTo(24, 229)
      c.lineTo(95, 133)
      c.lineTo(124, 158)
      c.lineTo(207, 64)
      c.lineTo(357, 229)
      c.lineTo(226, 135)
      c.lineTo(198, 154)
      c.lineTo(167, 142)
      c.lineTo(130, 186)
      c.lineTo(95, 169)
      c.fill()
    }),
  })
  for (const k of [-1, 1]) {
    const q = point(x, z + 0.042 * k)
    decal(badge, q.x, 4.97, q.z, 1.19, 1.09, -angle + (k < 0 ? PI : 0))
  }
  shade(p.x, 0.02, p.z, 4.7, 4.7)
}
function stride() {
  // Original angular bronze figure with flared planes and a forward lean.
  const p = point(2.18, 537.3),
    bronze = std(0x5c5142, { roughness: 0.39, metalness: 0.68, side: T.DoubleSide })
  const shape = []
  function loft(rings) {
    const count = 9,
      row = ([x, y, z, a, b], i) => [
        x + Math.cos((i * TAU) / count) * a,
        y,
        z + Math.sin((i * TAU) / count) * b,
      ]
    for (let i = 1; i < rings.length; i++) {
      for (let j = 0; j < count; j++) {
        const a = row(rings[i - 1], j),
          b = row(rings[i - 1], j + 1),
          c = row(rings[i], j + 1),
          d = row(rings[i], j)
        shape.push(...a, ...c, ...b, ...a, ...d, ...c)
      }
    }
  }
  loft([
    [0, 0.88, 0.01, 0.08, 0.04],
    [0.04, 1.48, 0.04, 0.28, 0.31],
    [0.09, 2.09, 0.04, 0.29, 0.21],
    [0.21, 2.46, 0.05, 0.36, 0.32],
    [0.287, 2.69, 0, 0.107, 0.136],
    [0.344, 2.86, 0, 0.132, 0.151],
    [0.344, 3.02, -0.01, 0.081, 0.142],
    [0.34, 3.05, 0, 0, 0],
  ])
  for (const k of [-1, 1]) {
    loft([
      [k * 0.704, 0.05, k * 0.18, 0.29, 0.096],
      [k * 0.588, 0.171, k * 0.15, 0.387, 0.197],
      [k * 0.418, 0.749, k * 0.17, 0.201, 0.143],
      [0.03, 1.41, k * 0.16, 0.15, 0.115],
      [0.06, 1.97, k * 0.07, 0.141, 0.175],
    ])
    loft([
      [-k * 0.47, 1.37, k * 0.21, 0.046, 0.076],
      [-k * 0.238, 1.97, k * 0.237, 0.107, 0.106],
      [0.168, 2.511, k * 0.18, 0.102, 0.121],
    ])
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(shape, 3))
  geo.computeVertexNormals()
  mesh(geo, bronze, p.x, 0, p.z).rotation.y = 0.55
  slab(0x534b42, 2.18, 0.049, 537.3, 2.23, 0.094, 0.924, -0.63)
  shade(p.x, 0, p.z, 3, 2.12)
}
function europeSquare() {
  const x = 16.28,
    z = 300.18,
    p = point(x, z)
  pole(0x877564, x, 0.19, z, 0.911, 0.38)
  pole(0xd5bd9c, x, 3.26, z, 0.39, 6.11)
  for (const [r, h, y] of [
    [0.61, 0.28, 0.46],
    [0.49, 0.17, 0.68],
    [0.53, 0.19, 6.35],
    [0.65, 0.22, 6.61],
  ])
    pole(0x9a8062, x, y, z, r, h)
  for (const j of [-1, 0, 1]) {
    const q = point(x + j * 0.59, z)
    orb(mat.bulb, q.x, j === 0 ? 7.423 : 7.04, q.z, 0.464, 0.624, 0.464)
    pole(0x302d2a, x + j * 0.59, j === 0 ? 6.92 : 6.68, z, 0.074, 0.42)
  }
  slab(0x302d2a, x, 6.6, z, 1.57, 0.12, 0.13)
  const q = point(x - 0.39, z)
  decal(label('ԵՎՐՈՊԱՅԻ ՀՐԱՊԱՐԱԿ', '#8a8780', '#171c1c', 6), q.x, 1.71, q.z, 1.27, 0.238, -angle - PI / 2)
  decal(label('EUROPE SQUARE', '#8a8780', '#171c1c', 6), q.x, 1.51, q.z, 1.27, 0.185, -angle - PI / 2)
  for (let i = 0; i < 6; i++) {
    const x = 26.7 + (i % 2) * 4.6,
      z = 312.7 + Math.floor(i / 2) * 5.29
    pole(0x36302c, x, 0.4, z, 0.049, 0.86)
    pole(0x8f6948, x, 0.847, z, 0.581, 0.068)
    pole(0x45423c, x, 1.53, z, 0.04, 3.1)
    pole(0xeee3d6, x + 0.237, 0.95, z + 0.17, 0.056, 0.136)
    const p = point(x, z)
    mesh(new T.ConeGeometry(2.08, 0.56, 8), std(i % 2 ? 0xc5a27d : 0xf2eada), p.x, 2.788, p.z)
    for (let j = 0; j < 4; j++) {
      const a = (PI * j) / 2,
        u = x + Math.cos(a) * 0.897,
        v = z + Math.sin(a) * 0.897
      slab(0x604535, u, 0.481, v, 0.49, 0.082, 0.483, a)
      slab(0x805d42, u + 0.221 * Math.cos(a), 0.697, v + 0.221 * Math.sin(a), 0.059, 0.47, 0.462, a)
      for (const k of [-1, 1]) slab(0x332f2e, u, 0.22, v + k * 0.211, 0.41, 0.43, 0.051)
    }
    shade(p.x, 0, p.z, 3.1, 3.1)
  }
}

// A bronze flower vendor beside the dark stone frontages on Abovyan.
function flowers() {
  const x = -26.95,
    z = 574.4,
    p = point(x, z),
    yaw = 0.83
  const patina = std(0x594534, { roughness: 0.54, metalness: 0.48 })
  const plinth = new T.Group()
  scene.add(plinth)
  const holding = (b) => {
    b.Spine.rotation.x = 0.097
    b.Head.rotation.set(-0.084, 0.13, 0)
    b.UpperArm_R.rotation.set(-0.39, 0, -0.095)
    b.LowerArm_R.rotation.set(-1.36, -0.21, 0.18)
    b.UpperArm_L.rotation.set(-0.47, 0, 0.06)
    b.LowerArm_L.rotation.set(-1.34, 0.1, -0.35)
    b.UpperLeg_L.rotation.x = 0.086
    b.UpperLeg_R.rotation.x = -0.102
  }
  function at(x, y, z) {
    return [p.x + x * Math.cos(yaw) + z * Math.sin(yaw), y, p.z - x * Math.sin(yaw) + z * Math.cos(yaw)]
  }
  function detail(g, a, b, c, m = patina) {
    const o = mesh(g, m, ...at(a, b, c))
    o.rotation.y = yaw
    return o
  }
  box(0x74695c, p.x, 0.078, p.z, 0.86, 0.164, 0.76, null, 0, yaw)
  for (let j = 0; j < 6; j++)
    box(0x726863, ...at(0, 0.23 + j * 0.46, -0.531), 1.14, 0.451, 0.45, null, 0, yaw)
  decal(label('ԿԱՐԱԲԱԼԱ', '#514338', '#f0d29d', 6), ...at(0, 0.096, 0.389), 0.55, 0.102, yaw)
  // Coat flares out below the waist and has a split centre front.
  const drape = new T.CylinderGeometry(0.19, 0.28, 0.682, 32, 12, true, 0.175, TAU - 0.35)
  const a = drape.attributes.position
  for (let i = 0; i < a.count; i++) {
    const phi = Math.atan2(a.getX(i), a.getZ(i)),
      s = 0.395 - a.getY(i)
    a.setZ(i, a.getZ(i) * (0.739 + s * 0.064 * Math.sin(phi * 19)))
    a.setY(i, a.getY(i) + s * 0.023 * Math.cos(phi * 8))
  }
  drape.computeVertexNormals()
  bakePose(4, holding, (bronze) => {
    bronze.computeBoundingBox()
    const scale = 1.854 / (bronze.boundingBox.max.y - bronze.boundingBox.min.y)
    const origin = 0.167 - bronze.boundingBox.min.y * scale
    const cast = mesh(bronze, patina, p.x, origin, p.z, true, plinth)
    cast.rotation.y = yaw
    cast.scale.setScalar(scale)
    mesh(drape, patina, ...at(0, origin - 0.255, -0.029), true, plinth).rotation.y = yaw
  })
  detail(new T.CylinderGeometry(0.213, 0.221, 0.031, 36), 0.012, 1.925, 0.068).rotation.z = -0.098
  detail(new T.CylinderGeometry(0.109, 0.148, 0.144, 32), 0.014, 1.989, 0.068).rotation.z = -0.1
  // Twisted wire handle, woven basket and a small bunch of fresh carnations.
  const basket = [0.286, 1.15, 0.337]
  detail(new T.CylinderGeometry(0.184, 0.125, 0.213, 24), ...basket)
  for (let j = 0; j < 7; j++) {
    const m = detail(
      new T.TorusGeometry(0.132 + j * 0.009, 0.01, 6, 32),
      basket[0],
      1.069 + j * 0.031,
      basket[2],
    )
    m.rotation.set(-PI / 2, yaw, 0, 'YXZ')
  }
  detail(new T.TorusGeometry(0.166, 0.016, 7, 30, PI), 0.286, 1.237, 0.337)
  for (let j = 0; j < 19; j++) {
    const a = j * 2.4,
      d = 0.131 * Math.sqrt(j / 19)
    const u = 0.286 + Math.cos(a) * d,
      v = 0.337 + Math.sin(a) * d
    const y = 1.34 + 0.041 * Math.sin(j * 0.97)
    cyl(0x3e5132, ...at(u, y - 0.069, v), 0.0065, 0.155)
    orb(j % 2 === 1 ? 0xab2034 : 0xd73646, ...at(u, y, v), 0.085, 0.083, 0.084)
  }
  cyl(0x4b6137, ...at(-0.232, 1.427, 0.477), 0.0068, 0.385)
  orb(0xcf2834, ...at(-0.232, 1.626, 0.477), 0.098, 0.117, 0.088)
  shade(p.x, 0.021, p.z, 1.94, 1.72)
}
export function streetArt() {
  flowers()
  key()
  stride()
  europeSquare()
}
