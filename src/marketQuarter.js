import { frame } from './sites.js'
import { market, marketLeg, marketTrees } from './vernissagePlan.js'

// OSM 472289715. Use the actual skew of the enclosure relative to the stalls.
const mid = market.world(94.08, 97.88)
// Vardanants 14/2, return elevation facing the play area.
export const neighbourBalcony = { x: 57.18, z: 111, y: 13.32 }
export const pitch = frame(mid.x, mid.z, market.angle - 0.035)
export const throwMark = pitch.world(0, -4.46)
const barrier = (x, z, width, depth, top) => ({ x, z, w: width / 2, d: depth / 2, y: 0, top })
export const netting = [
  ...[-1, 1].flatMap((s) => [
    barrier(0, s * 10.76, 14.25, 0.09, 3.85),
    barrier(7.08, s * 5.87, 0.09, 9.85, 3.1),
    barrier(0, s * 10.22, 0.16, 0.16, 3.6),
  ]),
]
export const chessTable = market.world(-10.6, 22.92)
// The short camera sweep at the play area can otherwise pass right
// through the plane trees. Tie the trunk bounds to the planted positions.
const trunks = marketTrees
  .map(([x, z]) => market.local(x - 6000, z + 3000))
  .filter(({ x, z }) => x > 64 && x < 86 && z > 85 && z < 111)
  .map(({ x, z }) => barrier(x, z, 0.548, 0.548, 3.24))
export function yardTree(x, z, r) {
  const p = market.local(x, z)
  return trunks.some((o) => Math.abs(p.x - o.x) < o.w + r && Math.abs(p.z - o.z) < o.d + r)
}
export const furniture = [
  barrier(-10.6, 22.92, 1.78, 0.64, 0.74),
  barrier(-10.6, 30, 1.78, 0.64, 0.74),
  barrier(56.679, 111, 1.371, 2.663, 0.371),
  barrier(75.6, 89.9, 1.8, 0.68, 0.74),
  barrier(68.45, 106.3, 0.55, 0.55, 1),
  barrier(72, 99.7, 1.8, 3.75, 2.18),
  barrier(80, 93, 3.72, 1.2, 2.28),
  barrier(78, 106, 2.3, 0.7, 1),
  barrier(68.2, 92.6, 0.58, 3.2, 0.93),
  barrier(83.5, 105, 0.58, 3.2, 0.93),
  barrier(28, -46, 3.68, 5, 1.62),
  barrier(27.2, -25, 3.6, 0.9, 2.4),
  ...[19.2, 23.32, 27.3].map((z) => barrier(10.6, z, 0.65, 2, 0.95)),
  ...[-18, -14, 15, 21].map((x) => barrier(x, 336, 2, 0.65, 0.95)),
  ...[
    [-6.35, 31.5],
    [3.85, 32.1],
    [5.9, 328.6],
    [-3.9, 328.2],
    [1.67, 203.7],
  ].map(([x, z]) => barrier(x, z, 0.47, 0.47, 0.97)),
  ...[-11.7, -15.2].map((x) => barrier(x, 38, 2.9, 0.92, 1)),
]
export function reservedYard(x, z) {
  if (x < -5910 || x > -5550 || z < 3750 || z > 4050) return false
  const p = market.local(x, z)
  return (
    (p.x > 62 && p.x < 104 && p.z > 84 && p.z < 112) || (p.x > 21.5 && p.x < 33 && p.z > -79 && p.z < -10)
  )
}
function visit(name, hy, aliases, route, yaw, guide, curb) {
  const walk = route.map((v) => market.world(...v)),
    end = walk.at(-1)
  Object.assign(end, { yaw: market.angle + yaw, pitch: 0.104, visit: true })
  return { name, hy, aliases, ...end, walk, lookout: end, market: true, curb: market.world(...curb), guide }
}
// The service lane passes *between* 14/1 and 14/2. Continue along the
// garage edge before turning into the play space or taking the west gate.
const passage = [
  [37, 86.7],
  [58, 86.85],
  [65, 86.85],
  [67.8, 89],
  [70.4, 90.32],
  [70.4, 92.9],
]
const lane = [34.3, 86.69]
export const yardStop = visit(
  'Vardanants yard',
  'Վարդանանց բակ',
  ['Vardanants 14/2', 'Vardanants 14/1', 'Courtyard', 'Բակ'],
  [...passage, [70, 94.6]],
  1.48,
  'Follow the lane between 14/1 and 14/2',
  lane,
)
const mark = market.local(throwMark.x, throwMark.z)
export const hoops = visit(
  'Vardanants court',
  'Վարդանանց խաղադաշտ',
  ['Basketball', 'Free throws', 'Football', 'Vardanants 10'],
  [...passage, [74.3, 96], [80, 98.34], [87, 98.13], [94.08, 97.88], [mark.x, mark.z]],
  -0.035,
  'E at the white dot to take a shot',
  lane,
)
hoops.lookout.pitch = 0.037
export const dragonStop = visit(
  'Dragon Carpet',
  'Վիշապագորգ',
  ['Dragon playground', 'Vishapagorg'],
  [
    [32, -37],
    [27.6, -37],
  ],
  0,
  'Walk along the carpet to the climbing frame',
  [35, -37],
)
export const quarterStops = [yardStop, hoops, dragonStop]
export function quarterName(p) {
  if (!reservedYard(p.x, p.z)) return ''
  const q = market.local(p.x, p.z)
  if (q.z < 0) return dragonStop.name
  return q.x > 86.7 ? hoops.name : yardStop.name
}
export function quarterLeg(p, end) {
  const { x, z } = market.local(p.x, p.z)
  const out = end === yardStop.lookout ? yardStop : end === hoops.lookout ? hoops : null
  if (!out || z < 17 || z > 327 || x < -12.09 || x > 37) return null
  const edge = market.world(19.35, 80.38)
  if (x > 12.09 && Math.abs(z - 80.38) > 2.65) return null
  const start = x > 12.09 ? [p] : marketLeg(p, market.world(0, 80.38))
  if (!start) return null
  return [...start, ...(x < 19 ? [edge] : []), market.world(27, 86.7), ...out.walk]
}

// Retain the one-way access aisle and both pedestrian breaks in the long
// OSM parking lot 1302334185. Three more spaces are inside 1303074913.
export const quarterCars = [
  [20.52, 57, Math.PI, 1, 0xf2f0ea, true],
  [20.6, 64.3, Math.PI, 3, 0xc9ced0],
  [20.46, 72, Math.PI, 2, 0x8a2220],
  [20.37, 96, 0, 6, 0xeae7dd],
  [20.1, 110, 0, 4, 0x2b3437],
  [20.02, 144, Math.PI, 1, 0x273746],
  [20.1, 173, 0, 0, 0xe9e8e4],
  [19.93, 229, Math.PI, 1, 0xeae8dc, true],
  [20.13, 241, 0, 5, 0x373c46],
  [20.18, 280, 0, 3, 0xd7e1e7],
  [74, 166, 0, 2, 0xb7bab9],
  [77.2, 167, Math.PI, 4, 0x343631],
  [82, 168, 0, 6, 0xe4e3de],
]
export function nearFair(p) {
  if (p.x < -5995 || p.x > -5455 || p.z < 3730 || p.z > 4240) return false
  const q = market.local(p.x, p.z)
  return q.x > -80 && q.x < 89 && q.z > -15 && q.z < 365
}
export function quarterPaving(c) {
  c.fillStyle = '#827d72'
  c.fillRect(18.13, 51, 4.4, 241)
  for (const [x, z] of quarterCars) {
    c.fillStyle = '#e8d6b8'
    for (const s of [-1, 1]) c.fillRect(x - 1.24, z + 2.88 * s, 2.48, 0.102)
    c.fillRect(x - 1.28, z - 2.85, 0.1, 5.7)
  }
  // Break up the bare pavement on the route from the lane into the play area.
  for (const [x, z, w, d] of [
    [65, 94, 3.25, 10.4],
    [66.5, 106.96, 7.16, 3.82],
    [76, 108, 8, 2.88],
    [83, 87.1, 3.24, 8],
    [76.6, 140, 15, 4.92],
    [24, -71, 6.56, 4.6],
  ]) {
    c.fillStyle = '#938774'
    c.fillRect(x - 0.17, z - 0.18, w + 0.34, d + 0.36)
    c.fillStyle = '#7f984f'
    c.fillRect(x, z, w, d)
  }
  c.fillStyle = '#ac9984'
  c.fillRect(65.7, 87.7, 1.32, 17.8)
  c.fillRect(66.5, 104.68, 7.6, 1.62)
}
