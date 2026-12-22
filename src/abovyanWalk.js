import { frame } from './sites.js'
import { elevation } from './elevation.js'
import { ledge, band, row } from './amiryanStone.js'

// X runs downhill from the pharmacy to the bust. Z faces Abovyan.
// The two pavilions have open sides. Their original rings carry the roof.
export const shopRow = frame(-5383.15, 2868.05, Math.atan2(8.9, -7.9))
export const dentist = frame(-5305, 2663.4, Math.atan2(-15, 13.2))
export const cafeGate = 1335776120,
  canopy = 1335776119
export const shadeId = (id) => id === cafeGate || id === canopy
export const eave = 3.365
export function shadeSide(id, k, f, w, h, put) {
  const front = id === cafeGate && k === 4
  f.panel(0, eave, h, 0.04, w, front ? 0x253345 : 0xc8c9c4, 21)
  band(f, 0, h - 0.071, 0.083, w, 0.071, 0x838683)
  band(f, 0, eave + 0.017, 0.082, w, 0.039, 0x899092)
  if (front) put('modernCafe', 0, 3.718, 4.162, 0.542, 0.116)
  // Draw the pillar into the same mesh as the fascia, at the start of each edge.
  ledge(f, -w / 2 + 0.105, 1.659, 0.09, 0.163, 3.42, 0.176, 0x798283)
  ledge(f, -w / 2 + 0.105, 0.264, 0.139, 0.266, 0.548, 0.273, 0xa8a698)
  if (id === canopy && k === 3) {
    row(5, w - 0.143, (u) => ledge(f, u, 3.651, 0.12, 0.066, 0.697, 0.065, 0xaeb1a9))
  }
}
export function shadeColumns(pts) {
  return pts.map((p, i) => {
    const q = pts[(i + 1) % pts.length]
    const a = shopRow.local(p.x, p.z),
      b = shopRow.local(q.x, q.z)
    const angle = Math.atan2(b.z - a.z, b.x - a.x)
    return {
      x: a.x + 0.105 * Math.cos(angle),
      z: a.z + 0.105 * Math.sin(angle),
      w: 0.133,
      d: 0.133,
      y: -0.1,
      top: eave,
      angle,
    }
  })
}
const grove = [
  [8.28, 4.31, 6.375],
  [30.21, -1.76, 5.72],
  [34.28, -5.42, 8.83],
  [41.72, -7.54, 9.12],
  [42.69, -2.11, 7.86],
]
const bollards = [
  [11.99, 0.96],
  [6.19, 0.92],
]
// Direction changes of the grey stone railing beside the terminal steps.
const planters = [
  [25.3, 3.6, 3.77, 0.61],
  [32.1, -3.841, 0.741, 4.95],
  [38.1, -5.1, 4.932, 0.75],
]
const rail = [
  [22.19, 8.81, 11.52],
  [36.49, 8.81, 9.99],
]
export const shopWalls = [
  ...grove.map(([x, z]) => ({ x, z, w: 0.168, d: 0.168, top: 5.89, y: -0.1 })),
  ...bollards.map(([x, z]) => ({ x, z, w: 0.064, d: 0.064, top: 2.6, y: -0.1 })),
  ...planters.map(([x, z, w, d]) => ({ x, z, w: w / 2, d: d / 2, top: 0.506, y: -0.1 })),
  ...rail.map(([x, z, w]) => ({ x, z, w: w / 2, d: 0.087, top: 0.97, y: -0.1 })),
  { x: 38.14, z: -2.9, w: 1.196, d: 0.53, y: -0.1, top: 2.74, angle: 2.24 - shopRow.angle },
  { x: 19.35, z: -2.391, w: 0.414, d: 0.361, y: -0.1, top: 2.234 },
  { x: -1, z: 0.3, w: 0.742, d: 0.275, y: -0.1, top: 2.141 },
]
const shrubs = [
  [-9.09, 0.76, 3.146],
  [-7.985, 0.747, 1.108],
  [-3.345, 0.754, 0.976],
]
export const clinicWalls = shrubs.map(([x, z, h]) => {
  const p = dentist.world(x, z)
  return { x, z, w: 0.39, d: 0.344, y: -0.1, top: elevation(p.x, p.z) + h }
})
export function abovyanFurniture(boxes, trees, owns) {
  // A gap in the building collision map also attracts generated street
  // trees. Keep the canopy, its two approaches and the cafe sign clear.
  for (let i = trees.length - 1; i >= 0; i--) {
    const [x, z] = trees[i]
    const q = shopRow.local(x, z)
    if (q.x > 7 && q.x < 31.5 && q.z > -18.82 && q.z < 7.15) trees.splice(i, 1)
  }
  function box(site, x, y, z, w, h, d, color) {
    const p = site.world(x, z)
    if (owns(p.x, p.z)) boxes.push([p.x, y, p.z, w, h, d, -site.angle, color])
  }
  const put = (...args) => box(shopRow, ...args)
  for (const [x, z, h] of grove) {
    const p = shopRow.world(x, z)
    if (owns(p.x, p.z)) trees.push([p.x, p.z, h, 1])
  }
  for (const [x, z, h] of shrubs) {
    const p = dentist.world(x, z)
    box(dentist, x, 0.209, z, 0.794, 0.453, 0.681, 0x3f4343)
    if (h > 2) {
      if (owns(p.x, p.z)) trees.push([p.x, p.z, h, 2])
    } else {
      for (let j = 0; j < 4; j++)
        box(
          dentist,
          x - 0.284 + 0.191 * j,
          0.615,
          z,
          0.203,
          h * (0.514 + 0.137 * Math.cos(j * 5)),
          0.583,
          j % 2 ? 0x778f46 : 0x607535,
        )
    }
  }
  for (const [x, z, w, d] of planters) {
    put(x, 0.144, z, w, 0.344, d, 0x695644)
    const n = Math.ceil(Math.max(w, d) / 0.31)
    row(n, Math.max(w, d), (u, i) =>
      put(
        x + (w > d ? u : 0),
        0.467,
        z + (w > d ? 0 : u),
        w > d ? 0.339 : 0.664,
        0.337 + 0.073 * Math.sin(i),
        w > d ? 0.553 : 0.343,
        i % 2 ? 0x4e6826 : 0x708334,
      ),
    )
  }
  for (const [x, z, w] of rail) {
    for (const y of [0.108, 0.837, 0.942]) put(x, y, z, w, 0.046, 0.052, 0x4c463e)
    row(Math.ceil(w / 0.185), w, (u, i) => put(u, 0.467, z, i % 9 ? 0.027 : 0.064, 0.895, 0.059, 0x4c463e), x)
  }
  // Yellow self-service terminal near the glazed shop, plus its little hood.
  put(19.35, 1.069, -2.391, 0.836, 2.151, 0.741, 0xf4bd36)
  put(19.35, 1.112, -2.014, 0.601, 2.075, 0.039, 0x312d32)
  put(19.35, 1.507, -1.988, 0.423, 0.33, 0.023, 0x577181)
  put(19.35, 1.072, -1.982, 0.206, 0.047, 0.033, 0xd2cfc0)
  put(19.35, 2.177, -2.328, 1.14, 0.124, 1.089, 0x363538)
}
export function abovyanPaving(c) {
  c.save()
  c.translate(shopRow.origin.x, shopRow.origin.z)
  c.rotate(shopRow.angle)
  c.fillStyle = '#ad9e8a'
  c.fillRect(-6.19, -0.3, 19, 9.03)
  c.fillRect(7.84, -13.17, 22.861, 21.933)
  c.fillRect(23.1, -18.532, 8.08, 16.033)
  c.fillStyle = '#988d81'
  for (let j = 0; j < 22; j++) c.fillRect(j < 13 ? 8.39 : -6.19, -13 + j, j < 13 ? 21.91 : 36.88, 0.029)
  c.fillStyle = '#667a45'
  c.fillRect(30.56, -7.6, 12.783, 15.945)
  c.fillStyle = '#b5a287'
  c.fillRect(36.263, -2.13, 3.785, 11.31)
  c.fillRect(20, 4.408, 23.551, 3.296)
  c.restore()
}

// At No. 31 the stall faces the service lane rather than the main road.
// Use the bakery wall for the awning, with a gap in the crates at its door.
const corner = dentist.world(-42.916, 20.34)
export const fruitStand = frame(corner.x, corner.z, dentist.angle - Math.PI / 2)
export const fruitPlaza = {
  key: 'fruit',
  x: corner.x + 6000,
  z: corner.z - 3000,
  angle: fruitStand.angle,
  hy: 'Մրգի կրպակ',
}
const fruitName = 'Abovyan fruit stand'
const stall = fruitStand.world(-1.833, 2.925)
const visit = fruitStand.world(-6.962, 4.216)
const facing = { yaw: Math.atan2(stall.x - visit.x, visit.z - stall.z), pitch: 0.069, visit: true }
export const fruitStop = {
  ...visit,
  name: fruitName,
  hy: fruitPlaza.hy,
  aliases: ['Abovyan 31', 'Abovyan 33', '31 Abovyan', 'Apricots', 'Blit bakery'],
  walk: [{ ...visit, ...facing }],
  entrance: { ...stall, yaw: fruitStand.angle, pitch: 0.13, visit: true },
  guide:
    'At the crossing between 31 and 33, look for the red awning. Follow the lane uphill and turn right for 35/1.',
  cafe: {
    ...stall,
    name: fruitName,
    district: 'ԱԲՈՎՅԱՆ',
    items: [
      ['Paper bag of apricots', 450, 24],
      ['Sweet cherries', 650, 34],
    ],
  },
}
export const fruitBoxes = [-2.438, -1.691, -0.944, 0.929, 1.676, 2.423]
export const fruitWalls = fruitBoxes.map((x) => {
  const p = fruitStand.world(x, 1.906)
  return { x, z: 1.906, w: 0.367, d: 0.39, y: -0.2, top: elevation(p.x, p.z) + 1.052 }
})
export function laneCrossing(c) {
  c.save()
  c.translate(dentist.origin.x, dentist.origin.z)
  c.rotate(dentist.angle)
  c.fillStyle = '#ece7d6'
  for (let i = 0; i < 6; i++) c.fillRect(-38.02 + i * 0.904, 26.84, 0.47, 3.272)
  c.restore()
}
