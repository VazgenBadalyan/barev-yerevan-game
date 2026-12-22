import * as T from 'three'
import { mesh, mat, box, cyl, orb, decal, shade, label, PI, TAU } from './engine.js'
import { screenGeometry } from './paronyanScreen.js'
import { screen } from './paronyanPlan.js'
import { elevation } from './elevation.js'
import { carving } from './khachkarPark.js'
import { poolTiles, poolSurface } from './albaHotel.js'
import {
  president,
  belfry,
  parishStones,
  nairi,
  hayasa,
  school24,
  hotelPool,
  deckY,
  sunshades,
  loungeX,
} from './paronyanPlan.js'
const iron = 0x3b3330,
  ivory = 0xffebca,
  cream = 0xfdf5e2,
  brass = 0xc58a43,
  clay = 0x9e5033
const sides = [-1, 1]
function lounger(x, z, i) {
  shade(x, 0.117, z, 1.31, 2.79)
  for (let s of sides) {
    box(cream, x + 0.32 * s, 0.206, z, 0.054, 0.226, 1.777)
    for (let a of sides) box(cream, x + 0.32 * s, 0.245, z + s * 0.831, 0.066, 0.339, 0.066)
  }
  box(cream, x, 0.398, z - 0.391, 0.751, 0.073, 1.381)
  for (let j = 0; j < 7; j++) box(ivory, x, 0.454, z - 0.933 + 0.181 * j, 0.691, 0.034, 0.152)
  box(cream, x, 0.68, z + 0.624, 0.761, 0.093, 0.979, null, -0.519)
  for (let j = 0; j < 5; j++)
    box(ivory, x, 0.541 + 0.084 * j, z + 0.261 + 0.148 * j, 0.665, 0.034, 0.147, null, -0.519)
  if (i === 1 || i === 4) {
    box(0x4f828d, x, 0.497, z - 0.652, 0.72, 0.036, 0.542)
    cyl(cream, x, 0.623, z - 0.693, 0.119, 0.629, 0, 0, PI / 2)
  }
}
function canopy(x, z, i) {
  cyl(0xf1ede2, x, 1.24, z, 0.036, 2.43)
  cyl(iron, x, 0.171, z, 0.299, 0.139)
  if (i === 1 || i === 3) {
    const cap = mesh(new T.ConeGeometry(1.939, 0.572, 12), mat.plain, x, 2.435, z)
    cap.material = mat.plain.clone()
    cap.material.color.setHex(0xf8e9cf)
    cap.material.side = T.DoubleSide
    for (let j = 0; j < 12; j++) {
      const a = (TAU * j) / 12
      box(cream, x + 1.855 * Math.sin(a), 2.081, z + 1.855 * Math.cos(a), 1.009, 0.157, 0.059, null, 0, a)
    }
  } else {
    for (let j = 0; j < 6; j++) {
      const a = (TAU * j) / 6
      orb(
        cream,
        x + 0.103 * Math.sin(a),
        1.696,
        z + 0.103 * Math.cos(a),
        0.209,
        2.24,
        0.189,
        null,
        0.061 * Math.cos(a),
        0,
        -0.061 * Math.sin(a),
      )
    }
    cyl(0xbda880, x, 1.359, z, 0.219, 0.116)
  }
}
function terrace(clock) {
  const tile = poolTiles()
  box(mat.grass, 5.67, 0, 14.26, 27.03, 0.135, 27.89, 0x91ad63, 0, 0, 0, false)
  box(mat.floor, 5.331, 0.055, 12.66, 22.59, 0.112, 20.217, 0xd1c0a6, 0, 0, 0, false)
  box(mat.floor, 5, 0.036, 1.5, 28.62, 0.124, 3.029, 0xb69d8c, 0, 0, 0, false)
  for (let [x, z, w, d] of [
    [hotelPool.x, hotelPool.z, hotelPool.w, hotelPool.d],
    [14.32, 21.19, 3.585, 3.11],
  ]) {
    box(tile, x, 0.217, z, w, 0.361, d)
    for (const s of sides) {
      box(cream, x, 0.421, z + s * (d / 2 - 0.112), w, 0.106, 0.228)
      box(cream, x + s * (w / 2 - 0.109), 0.422, z, 0.227, 0.105, d - 0.419)
    }
    poolSurface(clock, tile, x, 0.381, z, w - 0.395, d - 0.395, false)
  }
  for (let dx of [1.35, 2.083, 10.9, 11.633]) {
    const z = 11.023
    mesh(new T.TorusGeometry(0.339, 0.038, 8, 19, PI), mat.dark, dx, 0.823, z).rotation.y = PI / 2
    for (const s of sides) cyl(0xe1e1d2, dx, 0.57, z + s * 0.339, 0.035, 0.541)
  }
  // The shaded tables sit along the wall, leaving a continuous path to the lift.
  for (let x of [1.22, 6.834]) {
    const z = 3.621
    cyl(iron, x, 0.482, z, 0.071, 0.793)
    cyl(0x926340, x, 0.908, z, 0.514, 0.073)
    cyl(cream, x, 0.982, z, 0.122, 0.052)
    cyl(0x7f5332, x, 1.048, z, 0.069, 0.108)
    for (let s of sides) {
      const u = x + s * 0.806
      box(0x87614c, u, 0.544, z, 0.453, 0.076, 0.558)
      for (let a of sides)
        for (let b of sides) box(iron, u + a * 0.182, 0.349, z + b * 0.222, 0.047, 0.482, 0.049)
      for (let k = 0; k < 4; k++) box(0x73503c, u + s * 0.179, 0.669 + 0.107 * k, z, 0.052, 0.089, 0.554)
    }
  }
  for (const [i, x] of loungeX.entries()) lounger(x, 25.18, i)
  for (const [i, x] of sunshades.entries()) canopy(x, 24.511, i)
  // An architectural sunshade over the hotel doors and steps into the garden.
  for (const s of sides) box(0xb98d63, -8.83 + 1.9 * s, 1.736, 1.84, 0.27, 3.47, 0.273)
  for (let x of [-8.83, 15.46]) {
    box(iron, x, 3.381, 1.088, 5.763, 0.307, 2.155)
    box(0xab805c, x, 3.552, 1.087, 5.827, 0.071, 2.234)
  }
  decal(label('P R E S I D E N T   H O T E L', '#332928', '#ffdfa2', 12), -8.83, 3.363, 2.177, 5.374, 0.365)
  decal(label('P A N O R A M A', '#302721', '#ffe1a9', 8), 15.46, 3.369, 2.177, 3.035, 0.371)
  for (const s of sides) {
    box(0x6e5a44, 15.46 + 1.861 * s, 0.384, 1.6, 0.541, 0.7, 0.531)
    for (let j = 0; j < 4; j++)
      orb(
        j % 2 ? 0x56632b : 0x435728,
        15.46 + 1.861 * s,
        0.896 + j * 0.305,
        1.6,
        0.637 - j * 0.099,
        0.666,
        0.667 - j * 0.109,
      )
  }
}
function hayasaDoor() {
  // Straight centre and half-round ends share the same tread radii as the collision height.
  for (let i = 0; i < 6; i++) {
    const h = 0.144 * (i + 1),
      r = 2.266 - 0.295 * i
    box(0xbbb3a6, 0, h * 0.5, r / 2, 2.269, h, r)
    box(0xe4ddca, 0, h - 0.024, r, 2.272, 0.049, 0.043)
    for (const s of sides) {
      const x = s * 1.134
      // Quarter cylinders meet the wall at local depth zero.
      const a = s === 1 ? 0 : -PI / 2
      const edge = mesh(new T.CylinderGeometry(r, r, h, 21, 1, false, a, PI / 2), mat.wall, x, h * 0.5, 0)
      edge.material = mat.wall.clone()
      edge.material.color.setHex(0xcbc2b2)
      for (let j = 0; j < 16; j++) {
        const phi = ((j + 0.5) * PI) / 32
        box(
          0xe9dfd3,
          x + s * r * Math.sin(phi),
          h - 0.024,
          r * Math.cos(phi),
          r * 0.101,
          0.049,
          0.044,
          null,
          0,
          s * phi,
        )
      }
    }
  }
  for (let s of sides) {
    box(0x886959, 2.359 * s, 1.071, 0.491, 1.262, 0.371, 1.013)
    for (let i = -2; i <= 2; i++) {
      orb(0x55722d, s * 2.36 + i * 0.226, 1.308, 0.546, 0.319, 0.32, 0.39)
      orb(0xcb3b2c, s * 2.36 + i * 0.21, 1.463, 0.578, 0.181, 0.155, 0.159)
    }
    box(iron, 1.842 * s, 2.377, 0.475, 0.81, 0.872, 0.101)
    decal(label('H', '#392c29', '#f6dcba', 1), 1.842 * s, 2.383, 0.538, 0.731, 0.784)
    cyl(brass, s * 1.17, 1.368, 1.053, 0.032, 0.967)
    orb(brass, s * 1.17, 1.871, 1.053, 0.131)
  }
  const n = 24
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) * PI) / n
    const x = 2.173 * Math.cos(a),
      y = 3.704 + 1.1 * Math.sin(a)
    const slope = -Math.atan2(1.1 * Math.cos(a), 2.173 * Math.sin(a))
    const span = (PI / n) * Math.hypot(2.173 * Math.sin(a), 1.1 * Math.cos(a)) + 0.024
    box(cream, x, y, 1.032, span, 0.092, 2.012, null, 0, 0, slope)
    for (let z of [0.322, 1.253, 2.058]) box(iron, x, y - 0.037, z, span, 0.109, 0.084, null, 0, 0, slope)
    if (i % 5 === 2) box(iron, x, y - 0.036, 1.041, 0.052, 0.121, 1.986)
  }
  decal(label('HAYASA HOTEL  YEREVAN', '#322c29', '#fff0dc', 10), 0, 4.285, 2.113, 3.719, 0.378)
}

function churchGarden() {
  box(mat.floor, 0, 0.014, 6.53, 4.886, 0.066, 15.931, 0xbaa692, 0, 0, 0, false)
  for (const s of sides) {
    box(mat.grass, s * 6.374, 0.031, 4.08, 6.262, 0.099, 8.669, 0x789143, 0, 0, 0, false)
    box(0xcab49b, s * 3.221, 0.084, 4.08, 0.255, 0.182, 8.629)
    for (let i = 0; i < 14; i++) {
      const x = s * (3.705 + i * 0.384)
      orb(i % 2 ? 0x476332 : 0x5f7338, x, 0.296, 8.429, 0.729, 0.565, 0.681)
      for (let j = -1; j <= 1; j++)
        orb(
          i % 3 ? 0xea9670 : 0xffdb82,
          x + j * 0.161,
          0.52 + 0.048 * Math.cos(i),
          8.535,
          0.157,
          0.132,
          0.171,
        )
    }
  }
  // Flared arms with small round terminations like the freestanding stone by the firs.
  for (const [i, [x, z]] of parishStones.entries()) {
    const h = [2.36, 1.867, 2.053, 1.984][i],
      color = i % 2 ? 0xa26447 : clay
    box(0xa78974, x, 0.199, z, 1.58, 0.391, 0.875)
    box(0xbd9070, x, 0.439, z, 1.353, 0.12, 0.696)
    if (i === 0) {
      box(clay, x, 1.508, z, 0.397, 2.173, 0.343)
      box(clay, x, 1.874, z, 1.574, 0.413, 0.348)
      box(clay, x, 0.819, z, 1.088, 0.669, 0.38)
      for (let a = 0; a < 4; a++) {
        const angle = (a * PI) / 2,
          end = a === 2 ? 1.098 : 0.737
        for (const s of sides) {
          const u = x + Math.sin(angle) * end + s * 0.184 * Math.cos(angle)
          const v = 1.874 + Math.cos(angle) * end - s * 0.184 * Math.sin(angle)
          box(0xb96749, u, v, z, 0.228, 0.239, 0.361, null, 0, 0, angle + PI / 4)
          cyl(0x86422a, u, v, z + 0.203, 0.083, 0.073, PI / 2)
        }
      }
      for (let j = 0; j < 3; j++)
        cyl(
          [0x733621, 0xc4724e, 0x813f27][j],
          x,
          1.874,
          z + 0.178 + j * 0.025,
          0.292 - j * 0.086,
          0.057,
          PI / 2,
        )
      decal(carving(2), x, 1.483, z + 0.199, 0.378, 1.974)
    } else {
      box(color, x, 0.488 + h / 2, z, h / 2, h, 0.402)
      decal(carving(i % 3), x, 0.488 + h / 2, z + 0.206, h / 2, h)
      box(color, x, h + 0.511, z, h / 2 + 0.139, 0.136, 0.482)
    }
  }
}
function clinic() {
  const h = 0.808
  decal(label('Ն Ա Ի Ր Ի     N A I R I', '#43464a', '#f8e9c4', 8), 0, 4.12 + h, 1.435, 8.159, 1.072)
  for (let s of sides) {
    box(0x92928f, s * 5.564, 1.923, 2.848, 0.273, 5.288, 0.29)
  }
  box(0xb6a58c, 0, 4.121 + h, 0.835, 8.353, 1.211, 1.077)
  for (let s of sides) {
    box(0x5e6266, 4.833 * s, 4.828, 1.03, 1.267, 1.268, 0.769)
    box(0xe36458, 4.833 * s, 4.828, 1.445, 0.869, 0.258, 0.083)
    box(0xe36458, 4.833 * s, 4.828, 1.445, 0.258, 0.869, 0.083)
  }
}
function school() {
  decal(
    label('ՍՈՒՐԵՆ ՍՊԱՆԴԱՐՅԱՆԻ ԱՆՎԱՆ ԴՊՐՈՑ  № 24', '#603528', '#ffe3ad', 12),
    0,
    3.073,
    1.403,
    8.452,
    0.542,
  )
  for (let s of sides) {
    box(0x9e6049, s * 4.801, 1.611, 0.756, 0.687, 3.194, 1.502)
    box(0xd49574, s * 4.788, 3.001, 0.763, 0.79, 0.281, 1.566)
  }
}
export function westDetails(build) {
  const clock = { value: 0 }
  const hotel = build(president, 'Նախագահական · President Hotel', () => terrace(clock), deckY)
  const objects = [
    hotel,
    build(
      screen,
      'Պարոնյան · Yellow screen',
      () => {
        const material = new T.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.92,
          side: T.DoubleSide,
        })
        mesh(screenGeometry(elevation), material, 0, 0, 0, false)
      },
      0,
    ),
    build(hayasa, 'Հայասա · Լեո 54', hayasaDoor, 0),
    build(belfry, 'Սուրբ Հովհաննես · խաչքարեր', churchGarden),
    build(nairi, 'Նաիրի ԲԿ', clinic),
    build(school24, 'Դպրոց 24', school),
  ]
  return (p, t) => {
    for (let o of objects) o.visible = Math.hypot(p.x - o.position.x, p.z - o.position.z) < 179
    if (hotel.visible) clock.value = t
  }
}
