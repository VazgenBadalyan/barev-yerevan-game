import * as T from 'three'
import { box, orb, cyl, solid, mesh, label, decal, std, flat, PI, TAU, beginProp, endThing } from './engine.js'
import { pondCounter } from './moskovyanWalk.js'
import { coffeeTables } from './pondTerrace.js'
import { diner } from './diners.js'
import { frame } from './sites.js'
import { distance, east, south, streets } from './streets.js'
import { aragast } from './gardenPlan.js'
import { reflectingSurface } from './squareWater.js'

const graphite = 0x313842,
  aluminium = 0xc1c8ce,
  oak = 0x9a6134
// The canopy rises from a scalloped outside edge to the ridge behind the glass.
function sail(left, right, depth, height, drop, front, bays) {
  const segments = bays * 10,
    g = new T.PlaneGeometry(1, 1, segments, 12)
  const attr = g.attributes.position
  for (let j = 0; j <= 12; j++)
    for (let i = 0; i <= segments; i++) {
      const u = i / segments,
        t = j / 12,
        scallop = Math.sin((PI * (i % 10)) / 10)
      const x = left + (right - left) * u
      const y = height - drop * (1 - (1 - t) ** 1.66) + scallop * 0.53 * t ** 4
      attr.setXYZ(j * (segments + 1) + i, x, y, front - depth * (1 - t) - scallop * 0.41 * t ** 4)
    }
  g.computeVertexNormals()
  mesh(g, std(0x638ebe, { side: T.DoubleSide, roughness: 0.68 }))
}
function jazzCafe(update) {
  const glass = std(0x514643, { roughness: 0.18, metalness: 0.54, envMapIntensity: 1.75 })
  const glow = flat(0xffdb89)
  box(0x45494c, 4.2, 2.41, -5.75, 42.3, 6.12, 11.66)
  box(0x343a45, -7.25, 6.9, -6.54, 17.48, 5.04, 8.7)
  box(0x335277, 11.88, 6.26, -6.98, 20.3, 2.01, 7.55)
  for (const [y, z, width, x] of [
    [0.27, 2.65, 42.5, 4.2],
    [3.73, 3.84, 43, 4.2],
    [6.74, 1.58, 17.8, -7.1],
  ]) {
    box(0x9a9791, x, y, z - 2.1, width, 0.23, 4.42)
    for (const h of [0.23, 1.04]) box(aluminium, x, y + h, z, width, 0.065, 0.064)
    for (let i = 0; i < width; i++) cyl(graphite, x + i - width / 2, y + 0.6, z, 0.025, 1.12)
  }
  for (let row = 0; row < 3; row++) {
    const width = row === 2 ? 8 : 19
    const y = [1.92, 5.19, 8.16][row],
      z = row === 2 ? -2 : 0.15
    for (let i = 0; i < width; i++) {
      const x = -15.67 + i * 2.21
      box(glass, x, y, z, 2.11, 2.79, 0.113)
      box(oak, x - 1.09, y, z, 0.113, 2.93, 0.139)
      box(graphite, x, y + 0.69, z + 0.09, 2.17, 0.085, 0.12)
      orb(glow, x, y + 0.81, z + 0.59, 0.19, 0.19, 0.19, undefined, 0, 0, 0, false)
    }
  }
  box(0x376083, 4.2, 3.61, 2.14, 43.14, 0.21, 4.67)
  box(0x376083, -7.4, 6.78, 0.28, 18.68, 0.23, 4.14)
  box(0x5282ac, -7.4, 9.65, -5.66, 18.69, 0.22, 10.76)
  sail(1.2, 25.52, 12.45, 10.64, 4.32, 3.69, 8)
  box(0x47729b, 13.34, 10.59, -9.8, 24.27, 0.15, 2.3)
  for (let i = 0; i <= 8; i++) {
    const x = 1.2 + i * 3.04
    cyl(aluminium, x, 4.99, 3.65, 0.057, 2.98)
    cyl(0x475361, x, 1.96, 2.62, 0.068, 3.52)
  }
  for (const x of [-16.4, -11.6, -6.8, -2]) {
    cyl(aluminium, x, 5.18, 2.13, 0.062, 3.11)
    cyl(aluminium, x, 1.96, 2.62, 0.062, 3.52)
  }
  for (const s of [-1, 1])
    box(aluminium, -7.14 + s * 4.81, 8.57, 1.31, 10.45, 0.28, 0.35, null, 0, 0, -s * 0.33)
  decal(label('ԱՌԱԳԱՍՏ', '#e8e5d9', '#285885', 5), -7.21, 9.56, 1.54, 8.53, 1.65)
  decal(label('P O P L A V O K    •    J A Z Z', '#172d3b', '#f6c983', 11), -7.36, 3.79, 4.51, 11.54, 1.03)
  // Pavilion on the peninsula. The lakeside tables face the opposite bank.
  box(0x77685b, 8, 0.143, 10.23, 17.63, 0.376, 7.36)
  box(graphite, 8, 2.94, 10.18, 17.65, 0.1, 7.53)
  sail(-0.9, 16.9, 7.69, 4.69, 1.77, 14.13, 5)
  for (let i = 0; i <= 5; i++) {
    const x = -0.9 + i * 3.56
    for (const z of [6.62, 14]) {
      cyl(aluminium, x, 1.62, z, 0.069, 2.84)
      for (const s of [-1, 1]) box(0x426396, x + s * 0.78, 2.32, z, 2.13, 0.16, 0.32, null, 0, 0, 0.73 * s)
    }
    if (i < 5) orb(glow, x + 1.78, 2.68, 13.5, 0.25, 0.26, 0.25)
  }
  const people = [
    [2, 1],
    [3, 8],
    [5, 2],
    [4, 12],
    [7, 4],
    [3, 11],
  ]
  let serial = 0
  function table(x, y, z, busy = false) {
    // Where somebody sits and eats it stays.
    if (!busy) beginProp()
    cyl(oak, x, y + 0.747, z, 0.56, 0.072)
    cyl(graphite, x, y + 0.383, z, 0.074, 0.717)
    cyl(0x727250, x, y + 0.887, z, 0.09, 0.194)
    for (const s of [-1, 1]) {
      const u = x + s * 0.81
      box(oak, u, y + 0.446, z, 0.44, 0.099, 0.46)
      box(oak, u + s * 0.21, y + 0.7, z, 0.07, 0.55, 0.45)
      for (const k of [-1, 1]) box(graphite, u, y + 0.208, z + k * 0.18, 0.4, 0.41, 0.043)
      cyl(0xf4f0de, x + 0.33 * s, y + 0.809, z, 0.164, 0.051)
      if (busy) {
        const [model, tile] = people[serial]
        update.push(
          diner(
            u,
            z,
            (-s * PI) / 2,
            y,
            model,
            tile,
            31 + serial,
            ['dolma', 'salad', 'grill'][serial % 3],
            [0xd7b598, 0x4a5683, 0xf8ebdc, 0xc25644, 0x356b68, 0xeee6dc][serial],
          ),
        )
        serial++
      }
    }
    if (!busy) endThing(x, z, 2.1, 1.1, y, 0.98, 'set')
  }
  for (let i = 0; i < 5; i++) table(0.88 + i * 3.56, 0.332, 12.69, i % 2 === 0)
  for (let i = 0; i < 13; i++) table(-15.46 + i * 3.15, 3.85, 2.26)
}
function bank() {
  const rim = streets.poplavok
  for (let j = 0; j < rim.length; j++) {
    const a = rim[j],
      b = rim[(j + 1) % rim.length]
    const length = distance(a, b),
      n = Math.ceil(length / 1.37)
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n
      box(
        i % 3 === 0 ? 0x817973 : 0x736d69,
        a.x - aragast.x + (b.x - a.x) * f,
        0.066,
        a.z - aragast.z + (b.z - a.z) * f,
        length / n - 0.018,
        0.319,
        0.472,
        null,
        0,
        -Math.atan2(b.z - a.z, b.x - a.x),
      )
    }
  }
  cyl(0x3f4a50, -11, 0.118, -8, 2.34, 0.109)
}
// Hand-cut contours for the two forearms and asymmetric interlaced fingers.
function friendship() {
  const stone = std(0xe2ded3, { roughness: 0.85, side: T.DoubleSide })
  function shape(rings) {
    const v = [],
      ids = []
    for (const [i, [x, y, z, w, d]] of rings.entries())
      for (let j = 0; j < 14; j++) {
        const angle = (TAU * j) / 14
        v.push(x + Math.cos(angle) * w, y, z + Math.sin(angle) * d)
        if (i) {
          const a = (i - 1) * 14 + j,
            b = (i - 1) * 14 + ((j + 1) % 14)
          ids.push(a, a + 14, b, b, a + 14, b + 14)
        }
      }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
    g.setIndex(ids)
    g.computeVertexNormals()
    mesh(g, stone)
  }
  box(0x393a3b, 0, 0.031, 0, 5.48, 0.392, 4.54)
  for (let j = -1; j <= 1; j++)
    for (const s of [-1, 1]) box(0x535151, j * 1.814, 0.24, s * 1.121, 1.798, 0.041, 2.23)
  shape([
    [-0.76, 0.25, 0, 0.46, 0.4],
    [-0.8, 0.58, 0, 0.4, 0.36],
    [-0.88, 1.32, 0, 0.31, 0.28],
    [-0.97, 1.62, 0, 0.316, 0.29],
    [-1.28, 1.94, -0.07, 0.38, 0.32],
    [-1.41, 2.1, -0.04, 0.298, 0.34],
    [-1.37, 2.32, 0, 0.179, 0.245],
    [-1.32, 2.51, 0, 0.08, 0.128],
    [-1.32, 2.53, 0, 0, 0],
  ])
  shape([
    [0.73, 0.25, 0, 0.48, 0.41],
    [0.67, 0.66, 0, 0.433, 0.39],
    [0.54, 1.44, 0, 0.36, 0.339],
    [0.51, 1.65, 0, 0.39, 0.353],
    [0.34, 1.94, 0, 0.566, 0.419],
    [-0.002, 2.26, 0, 0.606, 0.512],
    [-0.27, 2.417, 0, 0.497, 0.423],
    [-0.421, 2.515, 0, 0.28, 0.305],
    [-0.51, 2.54, 0, 0, 0],
  ])
  function finger(path, r) {
    const points = path.map((p) => new T.Vector3(...p))
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points), 14, r, 8, false), stone)
    mesh(new T.SphereGeometry(r, 9, 7), stone, ...path.at(-1))
  }
  for (let i = 0; i < 4; i++) {
    const z = 0.303 - i * 0.203,
      y = 2.32 + 0.075 * Math.sin((i * PI) / 3) - i * 0.013
    finger(
      [
        [0.19, y - 0.2, z],
        [-0.39, y, z * 1.15],
        [-0.85 - i * 0.05, y - 0.044, z],
        [-1.17 - i * 0.036, y - 0.22, z * 0.94],
        [-1.22, y - 0.34, z * 0.82],
      ],
      0.117,
    )
  }
  finger(
    [
      [0.37, 1.86, 0.215],
      [-0.107, 2.11, 0.445],
      [-0.627, 2.006, 0.446],
      [-0.904, 1.87, 0.34],
    ],
    0.126,
  )
  finger(
    [
      [-1.47, 1.96, 0.137],
      [-1.522, 2.2, 0.195],
      [-1.487, 2.554, 0.103],
      [-1.391, 2.633, 0.028],
    ],
    0.127,
  )
  finger(
    [
      [-1.245, 1.87, 0.139],
      [-1.065, 1.857, 0.217],
      [-0.764, 1.951, 0.08],
    ],
    0.131,
  )
  solid(0, 0, 3.36, 1.26, 0, 2.54)
}
export function circularPark(build, stream, time) {
  const crowd = []
  const cafe = build(frame(east + 351, south - 375, 0.425), 'Առագաստ · Poplavok', () => jazzCafe(crowd))
  const terrace = build(pondCounter, '202°F · Մոսկովյան 6/10', () => coffeeTables(crowd), aragast.y)
  const hands = build(frame(east + 471.4, south - 268.4, 0.36), 'Բարեկամության ձեռքեր', friendship)
  const edge = build(frame(aragast.x, aragast.z, 0), 'Առագաստ · bank', bank)
  const pool = reflectingSurface(time, aragast, streets.poplavok, true)
  pool.name = 'Poplavok · reflecting pond'
  pool.position.y = aragast.y + 0.101
  stream({ x: aragast.x - 11, z: aragast.z - 8 }, aragast.y + 0.17, [
    [48, 0.13, 6.98, 1.03, 0.136],
    [64, 1.06, 4.83, 3.79, 0.087],
    [38, 2, 2.4, 1.7, 0.104],
  ])
  let last = 0
  return (p, t) => {
    const d = distance(p, aragast)
    terrace.visible = d < 137
    cafe.visible = d < 445
    hands.visible = distance(p, hands.position) < 202
    edge.visible = d < 198
    pool.visible = d < 129
    if (d < 99) for (const update of crowd) update(Math.min(0.055, t - last), t)
    last = t
  }
}
