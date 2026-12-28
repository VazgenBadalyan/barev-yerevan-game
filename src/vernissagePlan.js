import { marketAxis, parkTrees, stones, basins, parkBenches } from './khachkarPlan.js'

// Distances along the mapped pedestrian walks, from Hanrapetutyan to Khanjyan.
// u runs from Buzand to Aram. The aisles are interrupted at each crossing.
export const market = marketAxis
export const pools = [
  [0.02, 26.91, 2.94],
  [1.04, 332.07, 2.78],
]
export const runs = []
for (const [i, [start, end]] of [
  [42, 78],
  [83, 116],
  [122, 150],
  [156, 188],
  [222, 245],
  [251, 264],
  [271, 294],
  [301, 322],
].entries()) {
  for (const x of [-14.64, -4.92, 4.92, 14.64]) {
    // Leave the mapped sales huts and the service lane clear.
    if (x > 10 && i === 2) continue
    runs.push({ x, start, end, row: i })
  }
}
// Large carpets on lines along the Buzand side, each two metres wide. The gaps
// leave the walks across the market open.
export const carpetLines = { x: -21.9, step: 2.08, spans: [[43.5, 76.5], [84.5, 115], [123, 149], [157, 187]] }
export const marketWalls = [
  ...carpetLines.spans.map(([a, b]) => ({ x: carpetLines.x, z: (a + b) / 2, w: 0.12, d: (b - a) / 2, y: 0, top: 2.6 })),
  ...stones.map(({ x, z, h }) => ({ x, z, w: 0.45, d: 0.763, y: 0, top: h + 0.22 })),
  ...basins.map(([x, z], i) => ({ x, z, w: 3.23, d: 3.23, y: 0, top: 0.52, angle: i ? -0.785 : 0 })),
  ...parkBenches.map(([x, z]) => ({ x, z, w: 0.32, d: 1, y: 0, top: 0.97 })),
  { x: 0, z: -40, w: 2.92, d: 6.68, y: 0, top: 1.2 },
  ...runs.map(({ x, start, end }) => ({
    x,
    z: (start + end) * 0.5,
    w: 2.386,
    d: (end - start) * 0.5,
    y: 0,
    top: 3.39,
  })),
  ...pools.map(([x, z, r]) => ({ x, z, w: r * 0.92, d: r * 0.92, y: 0, top: 0.65 })),
]
export const passages = [39.6, 80.38, 118.98, 152.99, 191, 219, 248, 267, 297.5, 324.2]
export const marketTrees = []
for (const side of [-1, 1]) {
  for (let i = 0; i < 27; i++) {
    const v = 18 + i * 11.59
    if ((v > 185 && v < 221) || (v > 295 && v < 325) || (v < 39 && side > 0)) continue
    if (passages.some((z) => Math.abs(v - z) < 1.9) || (side > 0 && v > 119 && v < 127)) continue
    const p = market.world(side > 0 ? 18.27 + 0.15 * Math.sin(i) : -(20.54 + 0.87 * Math.cos(i)), v)
    marketTrees.push([p.x + 6000, p.z - 3000, 11.38 + Math.sin(i * 4.6 + side) * 2.17, i % 6 === 3 ? 2 : 1])
  }
}
// These canopy infills supplement the mapped Aram-side tree line. The
// play equipment, gates and centre aisle need direct sight lines.

for (const [x, z, h, kind = 1] of [
  ...parkTrees,
  [-8.7, 22, 12],
  [-16, 26.8, 10],
  [-19, 34, 12],
  [-8.19, 34, 11.7],
  [8.32, 25, 12.5],
  [9.18, 32, 11.7],
  [-8, 59.4, 10.43],
  [8.16, 73.84, 10.88],
  [-8.23, 92.7, 12.36],
  [-8.04, 111.6, 11.9],
  [8.04, 127.55, 10.6],
  [-8.14, 142.57, 11.34],
  [8, 176.6, 12.1],
  [-8.24, 183.51, 9.85],
  [-8.2, 232, 11.31],
  [8.05, 243, 11.5],
  [-8, 260, 10.7],
  [8.06, 292, 10.97],
  [-8.3, 309, 11.27],
  [-8.28, 329.4, 11.5],
  [9, 330, 10.7],
  [65.06, 95.77, 9.77],
  [65.53, 102.84, 10.98],
  [69.9, 108.68, 10.2],
  [75.08, 108.91, 7.6, 2],
  [82.24, 109.06, 11.53],
  [84.56, 89.43, 10.9],
  [82.04, 87.2, 8.31, 2],
  [101.92, 90.56, 10, 2],
  [76.71, 142, 10.5],
  [82.62, 143.2, 8.4],
  [88.16, 142.4, 9.86],
  [23, -30, 10.3],
  [22.86, -52, 11.26],
  [32.16, -51, 10.4],
  [31.94, -65, 8.2],
  [22.66, -15, 10.22],
]) {
  const p = market.world(x, z)
  marketTrees.push([p.x + 6000, p.z - 3000, h, kind])
}
export function inMarket(x, z) {
  if (x < -5900 || x > -5540 || z < 3850 || z > 4158) return false
  const p = market.local(x, z)
  return p.z > 9 && p.z < 343 && Math.abs(p.x) < 24
}
export const stalls = [
  ['rugs', 'Carpet stall', 'Գորգեր', 1, 48],
  ['art', 'Painters’ row', 'Նկարներ', -1, 89.1875],
  ['coffee', 'Market coffee', 'Սուրճ', 1, 166],
]
// The display and its seller need to agree even where a signed counter
// interrupts the six repeating displays.
const stock = ['rugs', 'art', 'coffee', 'ceramics', 'chess', 'bags']
export function counterBay({ x, row, start, end }, side, j) {
  const step = (end - start) / Math.round((end - start) / 3.97)
  const z = start + step * (j + 0.5)
  const i = j + row * 3 + (side + 1) + (x > 0 ? 3 : 0)
  const key = Math.abs(x) < 6 && x * side < 0
    ? stalls.find(([, , , k, d]) => Math.sign(x) === k && Math.abs(z - d) < step / 2)?.[0]
    : undefined
  const type = x === -4.92 && side === 1 && row === 0 && j === 0 ? 'cameras' : key || stock[i % 6]
  return { z, i, key, type }
}

export function counterAt(u, v) {
  const run = runs.find(r => Math.abs(r.x - u) < 1.5 && r.start < v && r.end > v)
  if (!run) return
  const count = Math.round((run.end - run.start) / 3.97)
  const j = Math.floor(count * (v - run.start) / (run.end - run.start))
  return counterBay(run, Math.sign(u - run.x), j)
}
const drop = market.world(-5, -1.65)
function stop(name, hy, route, yaw, pitch, aliases = []) {
  const walk = route.map(([x, z]) => market.world(x, z))
  Object.assign(walk.at(-1), { yaw: yaw + market.angle, pitch, visit: true })
  return { name, hy, ...walk.at(-1), walk, aliases, market: true, curb: drop }
}
// Walk around the basin before entering the centre aisle.
const gate = [
  [-5, 13],
  [-4.55, 29.6],
  [0, 35],
]
export const bazaar = [
  stop('Vernissage', 'Վերնիսաժ', gate, Math.PI, 0.114, [
    'Vernisaj',
    'Vernisage',
    'Vernisazh',
    'Vernissage Market',
    'Վերնիսաժի շուկա',
  ]),
  ...stalls.map(([key, name, hy, s, z]) => {
    const q = stop(name, hy, [...gate, [0, z], [s * 0.913, z]], (s * Math.PI) / 2, 0.005)
    const items =
      key === 'coffee'
        ? [
            ['Coffee from the jazzve', 400, 21],
            ['Coffee and sweet sujukh', 900, 46],
          ]
        : null
    q.cafe = { name, ...market.world(s * 1.932, z), district: 'ՎԵՐՆԻՍԱԺ', craft: items ? null : key, items }
    return q
  }),
  {
    ...stop(
      'Khanjyan gate',
      'Խանջյան մուտք',
      [
        [6, 337],
        [5, 330],
        [4.28, 326.1],
      ],
      -0.34,
      0.099,
    ),
    curb: market.world(6, 345),
  },
]
// Readers and customers at the counters, with walkers staggered in each aisle.
export const marketWalks = [
  [-1.14, 43, 75, 1.08],
  [1.32, 69, 55, 0.83],
  [-1.05, 97, 113, 1.311],
  [1.139, 106, 85, 1.267],
  [-1.065, 128, 177, 1.02],
  [1.28, 159, 132, 1.26],
  [-1.25, 185, 161, 1.077],
  [1.19, 223, 250, 1.155],
  [-1.23, 286, 236, 1.017],
  [1.014, 315, 278, 1.05],
  [10.163, 42, 116, 1.34],
  [-9.83, 63, 112, 1.23],
  [-10.136, 148, 77, 1.18],
  [-9.613, 228, 316, 1.14],
  [9.61, 285, 226, 1.31],
  ...[49.4, 54.7, 66, 87.6, 95.2, 105.7, 127.3, 138.6, 161.1, 168.6, 181, 231, 258.7, 283, 307, 317.78].map(
    (z, i) => [(i % 2 ? 1 : -1) * 1.928, z, z, 0],
  ),
  ...[
    [1, 44.13],
    [-1, 43.58],
    [1, 47.06],
    [-1, 57.9],
    [1, 67.1],
    [-1, 87.972],
    [-1, 105],
    [1, 147],
    [1, 167.242],
    [-1, 162],
    [1, 226],
    [-1, 256],
    [1, 279],
    [-1, 314],
    [1, 319],
  ].map(([side, z]) => [side * 3.764, z, z, 0, true]),
].map(([x, z, end, speed, vendor], i) => {
  const p = market.world(x, z),
    q = market.world(x, end)
  return {
    i: 1 + ((i * 5 + Math.floor(z)) % 6),
    role: vendor ? 'offer' : speed ? 'walk' : 'browse',
    p,
    q,
    speed,
    yaw: -market.angle + (Math.sign(x) * (vendor ? -1 : 1) * Math.PI) / 2,
  }
})

// Once inside, switch aisles at a through-walk. The sales hut on the Aram
// side breaks the east aisle between 198 and 213 metres.
export function marketLeg(p, end) {
  const a = market.local(p.x, p.z),
    b = market.local(end.x, end.z)
  if (a.z >= 17 && a.z < 34 && a.x >= 4.7 && a.x < 7.8) {
    const open = market.world(0, 35)
    return [p, market.world(5.55, 33.37), ...marketLeg(open, end)]
  }
  if (a.z < 34 || a.z > 327 || Math.abs(a.x) > 12.09) return null
  const path = [{ x: p.x, z: p.z }]
  function add(x, z) {
    const pt = market.world(x, z),
      prev = path.at(-1)
    if (Math.hypot(pt.x - prev.x, pt.z - prev.z) > 0.21) path.push(pt)
  }
  if (Math.abs(a.x) > 2.5) {
    const v = passages.reduce((near, z) => (Math.abs(a.z - z) < Math.abs(a.z - near) ? z : near))
    if (Math.abs(v - a.z) > 1.17) {
      if (Math.abs(a.x) < 7.25 && v > 40 && v < 323) return null
      const lane = Math.sign(a.x) * 9.8
      if (lane > 0 && a.z > 197 && a.z < 213) return null
      add(lane, a.z)
      add(lane, v)
    }
    add(0, v)
  } else add(0, a.z)
  if (Math.abs(b.x) > 2.5) {
    add(0, 324.2)
    add(b.x, 324.2)
  } else if (Math.abs(b.x) > 0.1) add(0, b.z)
  path.push(end)
  return path
}

// Each pavilion has a continuous timber partition along its spine. Only
// skip a model when the entire footprint projects inside that solid panel.
// Elevated views and lines through cross-aisles retain the full geometry.
export function marketSight(camera) {
  if (camera.y > 2.98 || camera.y < 0.25 || !inMarket(camera.x, camera.z)) return null
  const a = market.local(camera.x, camera.z)
  return (p, r) => {
    if (p.y > 0.25 || p.y < -0.25) return false
    const b = market.local(p.x, p.z),
      dx = b.x - a.x,
      dz = b.z - a.z
    if (Math.abs(dx) < r + 1 || dx * dx + dz * dz < 100) return false
    const slope = dz / dx,
      margin = (r * (1 + Math.abs(slope))) / (1 - r / Math.abs(dx))
    for (const q of runs) {
      const f = (q.x - a.x) / dx
      if (f <= 0 || f >= 1 - r / Math.abs(dx)) continue
      const v = a.z + dz * f
      if (v > q.start + f * margin && v < q.end - f * margin) return true
    }
    return false
  }
}
