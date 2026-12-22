import { vines } from './sarmenFronts.js'
import { frame } from './sites.js'
import { band, ledge, casement, row, sides, iron, linen } from './amiryanStone.js'

// Garden side of the house carrying OSM shop 10629980937. The address
// 35Գ is also assigned to a different building across the access lane.
// Positive depth in the wall batch points out of the building, towards
// negative local Z. The door is at u = 0.88 on wall 5.
export const lettersHouse = 412858072
export const garden = frame(-6435.25, 2816.05, Math.atan2(10.1, 10.9))
const point = garden.world
const pose = { ...point(-7.9, -3.87), visit: true, yaw: garden.angle + 1.789, pitch: 0.058 }
const counter = point(1.47, -3.48)
export const gardenStop = {
  id: lettersHouse,
  ...pose,
  name: 'Letters and Numbers',
  hy: 'Տառեր և թվեր',
  aliases: ['LAN', 'Street Kitchen', 'Garden café', 'Tumanyan 35G', 'Թումանյան 35Գ'],
  guide: '35Գ Tumanyan · Follow the flags into the garden. Order at the green counter.',
  curb: point(-12.4, -1.34),
  // Travel routes through the side gate to the bar. Visit begins at
  // the first viewpoint, while the order prompt stays at the counter.
  viaView: true,
  entrance: { ...counter, visit: true, yaw: garden.angle + 1.42, pitch: 0.046 },
  walk: [pose],
  cafe: {
    ...counter,
    name: 'Letters and Numbers',
    district: 'ԹՈՒՄԱՆՅԱՆ 35Գ',
    sign: 'LAN',
    color: '#266656',
    items: [
      ['House lemonade', 900, 21],
      ['Iced coffee', 1100, 28],
    ],
  },
}

const leaf = 0x426a3a,
  pine = 0x184d40,
  tea = 0xdfae68,
  terracotta = 0xa75838,
  wood = 0x985f3c,
  ash = 0x524638,
  sky = 0x4192bc,
  butter = 0xffdb83,
  red = 0xdb453c,
  stone = 0xba9e7a
const tables = [
  [-4.97, -1.62],
  [-5.11, -7.47],
  [4.4, -8.04],
]
const plants = [
  [-6.8, -5.67, 7.98, 1],
  [6.77, -6.49, 7.42, 0],
  [-2.63, -9.82, 6.82, 1],
  [6.32, -1.39, 6.3, 1],
  [-14.79, -2, 8.7, 0],
  [-17.11, 6.28, 6.42, 1],
]
const screens = [
  [-4.92, -10.21, 5.3],
  [4.52, -10.21, 5.69],
]
const planters = [
  [-7.22, -1.37, 1.98],
  [-7.27, -8.23, 3.38],
  [7.24, -3.51, 4.7],
  [7.24, -8.66, 2.8],
]
const posts = [
  [-7.22, -10.15],
  [7.14, -10.15],
  [-7.22, -5.76],
  [7.14, -5.76],
]
const kitchen = [4.32, -3.47, 3.9, 2.03, 1.066]
const fixtures = [
  kitchen,
  ...tables.map(([u, v]) => [u, v, 1.69, 2.18, 1.037]),
  ...screens.map(([u, v, width]) => [u, v, width, 0.33, 1.351]),
  ...planters.map(([u, v, d]) => [u, v, 0.44, d, 0.74]),
  ...plants.map(([u, v]) => [u, v, 0.36, 0.36, 2.7]),
  ...posts.map(([u, v]) => [u, v, 0.138, 0.138, 3.28]),
]
export const gardenWalls = fixtures.map(([x, z, width, depth, top]) => ({
  x,
  z,
  w: width / 2,
  d: depth / 2,
  y: -0.1,
  top,
}))
export function paveGarden(c) {
  c.save()
  c.translate(garden.origin.x, garden.origin.z)
  c.rotate(garden.angle)
  c.fillStyle = '#9e8970'
  c.fillRect(-7.55, -10.47, 15.08, 10.52)
  c.fillStyle = '#c3ae91'
  c.fillRect(-6.86, -9.85, 13.69, 9.84)
  c.fillStyle = '#91846e'
  c.fillRect(-12.31, -1.58, 5, 17.5)
  c.fillStyle = '#bfa98b'
  c.fillRect(-11.93, -1.23, 4.49, 17.23)
  c.fillRect(-11.93, -4.34, 7.2, 3.2)
  for (const [x, z] of [...plants, ...tables]) {
    c.fillStyle = 'rgba(75,62,41,.29)'
    c.beginPath()
    c.arc(x, z, 1.22, 0, 2 * Math.PI)
    c.fill()
  }
  c.restore()
}
// Tables and the kiosk use the tile's instanced street furniture. Keep the
// two gates unobstructed for the walk from the church or the service lane.
export function furnishGarden(boxes, trees, owns) {
  function box(x, y, z, w, h, d, rgb, roll = 0) {
    const p = point(x, z)
    if (owns(p.x, p.z)) boxes.push([p.x, y, p.z, w, h, d, -garden.angle, rgb, roll])
  }
  for (let i = trees.length - 1; i >= 0; i--) {
    if (!owns(trees[i][0], trees[i][1])) continue
    const p = garden.local(trees[i][0], trees[i][1])
    if (
      (p.x >= -12.5 && p.x <= 7.8 && p.z >= -10.8 && p.z < 0.2) ||
      plants.some(([x, z]) => (x - p.x) ** 2 + (z - p.z) ** 2 < 5)
    )
      trees.splice(i, 1)
  }
  for (const [u, v, h, type] of plants) {
    const { x, z } = point(u, v)
    if (owns(x, z)) trees.push([x, z, h, type])
  }
  for (const [x, z, w] of screens) {
    box(x, 0.27, z, w, 0.63, 0.319, stone)
    box(x, 0.585, z, w + 0.04, 0.067, 0.337, ash)
    row(Math.floor(w / 0.177), w, (u) => box(u, 0.946, z, 0.123, 0.697, 0.052, pine), x)
    for (const y of [0.71, 1.22]) box(x, y, z, w, 0.057, 0.08, wood)
  }
  for (const [x, z, d] of planters) {
    box(x, 0.211, z, 0.436, 0.423, d, terracotta)
    box(x, 0.427, z, 0.489, 0.107, d + 0.036, 0xc4724e)
    row(
      Math.round(d / 0.4),
      d,
      (v, i) => {
        box(x, 0.563, v, 0.381, 0.297, 0.402, i % 2 ? leaf : 0x56783c)
        box(x, 0.726, v, 0.179, 0.08, 0.187, i % 3 ? 0xd95e46 : 0xf7aa63)
      },
      z,
    )
  }
  for (const [x, z] of posts) box(x, 1.79, z, 0.117, 3.581, 0.117, ash)
  for (const [x, z] of tables) {
    box(x, 0.728, z, 1.67, 0.071, 0.721, tea)
    for (const s of sides) {
      box(x + s * 0.565, 0.36, z, 0.088, 0.716, 0.611, iron)
      box(x, 0.441, z + s * 0.79, 1.51, 0.06, 0.359, wood)
      box(x, 0.715, z + s * 1.003, 1.49, 0.198, 0.052, pine)
      for (const t of sides) {
        box(x + t * 0.566, 0.213, z + s * 0.79, 0.084, 0.417, 0.319, iron)
        box(x + t * 0.566, 0.575, z + s * 1.005, 0.047, 0.429, 0.052, iron)
      }
      box(x + s * 0.479, 0.842, z, 0.092, 0.168, 0.095, s > 0 ? linen : 0xa6442e)
      box(x + s * 0.479, 0.929, z, 0.113, 0.018, 0.112, linen)
    }
    box(x, 0.865, z, 0.202, 0.214, 0.2, pine)
    box(x, 1.013, z, 0.247, 0.16, 0.215, leaf)
  }
  const [x, z, w] = kitchen
  box(x, 0.508, z - 0.688, w, 1.003, 0.601, pine)
  box(x, 1.024, z - 0.69, w + 0.091, 0.085, 0.726, tea)
  box(x + w / 2 - 0.286, 0.527, z, 0.585, 1.043, 1.989, wood)
  box(x - w / 2 + 0.293, 0.527, z, 0.6, 1.043, 1.989, pine)
  box(x, 0.536, z + 0.799, w, 1.101, 0.413, ash)
  for (const s of sides)
    for (const t of sides) box(x + s * 1.842, 1.416, z + t * 0.884, 0.115, 2.831, 0.123, ash)
  // Slatted canopy, menu ledge and the counter facing into the yard.
  box(x, 2.79, z, w + 0.27, 0.145, 2.41, pine)
  row(15, w + 0.23, (u, i) => box(u, 2.692, z - 1.208, 0.28, 0.358, 0.062, i % 2 ? pine : linen), x)
  for (const y of [1.15, 1.757]) {
    box(x, y, z + 0.761, w, 0.059, 0.491, wood)
    row(
      10,
      3.45,
      (u, i) => {
        const h = 0.19 + (i % 3) * 0.064
        box(u, y + 0.042 + h / 2, z + 0.726, 0.13, h, 0.14, [linen, red, sky, pine, butter][i % 5])
        box(u, y + h + 0.081, z + 0.726, 0.061, 0.09, 0.064, iron)
      },
      x,
    )
  }
  box(x + 0.684, 1.294, z - 0.686, 0.703, 0.451, 0.477, iron)
  box(x + 0.684, 1.356, z - 0.946, 0.647, 0.186, 0.072, linen)
  row(5, 1.216, (u, i) => box(u, 1.144, z - 0.744, 0.132, 0.178, 0.128, i % 2 ? linen : butter), x - 0.766)
}

function garlands(f) {
  const colors = [red, 0x3893bd, 0xf9b837, 0x3fa17b, 0xd65785]
  for (const [j, depth] of [2.21, 5.76, 10.15].entries()) {
    const n = 22
    const p = (t, dh = 0, dd = 0) => [14.34 * (t - 0.5), 3.55 - 0.56 * 4 * t * (1 - t) + dh, depth + dd]
    for (let i = 0; i < n; i++) {
      const a = i / n,
        b = (i + 1) / n,
        c = (a + b) / 2
      f.quad([p(a), p(b), p(b, 0.025), p(a, 0.025)], 21, iron)
      f.quad(
        [p(a + 0.003), p(c - 0.0004, -0.341, 0.031), p(c + 0.0004, -0.341, 0.031), p(b - 0.003)],
        21,
        colors[(i + j * 2) % 5],
      )
      if (i % 2 === 0) {
        const [x, y, d] = p(a + 0.001)
        band(f, x, y - 0.084, d + 0.053, 0.031, 0.181, iron)
        band(f, x, y - 0.186, d + 0.055, 0.088, 0.108, 0xffecb5)
      }
    }
  }
}
// Retain the surveyed openings and the existing retail frontage. Give
// the upper floors pale frames, dark reveals and a painted LAN stripe.
export function gardenFront(b, k, f, w, h, g, busy) {
  f.panel(0, -0.16, h, 0.035, w, 0xb1826f, 1)
  f.panel(0, -0.14, 0.52, 0.063, w, 0x79685c, 27)
  if (k === 6) {
    const right = w / 2 - 2.57
    row(4, w - 1.6, (x, i) => {
      if (!busy(x, 1)) casement(f, x, 1.01, 1.703, 1.776, 0.11, i + 4, linen)
      for (const y of [4.18, 7.52]) casement(f, x, y, 1.79, 1.99, 0.118, i + 1, linen)
    })
    ledge(f, right, 2.93, 0.784, 3.53, 0.145, 0.745, pine)
    for (const [i, c] of [sky, tea, red].entries()) band(f, right, 3.142 + i * 0.092, 0.085, 3.48, 0.067, c)
  } else {
    row(5, w - 0.962, (x, i) => {
      if (!busy(x, 1)) casement(f, x, 0.861, 1.644, 1.892, 0.1, i + 1, linen)
      for (const y of [4.13, 7.548]) {
        const aw = i === 0 || i === 4
        casement(f, x, y, aw ? 1.344 : 1.793, 1.978, 0.122, 2 + i, linen)
        if (!aw) {
          ledge(f, x, y - 0.092, 0.44, 2.073, 0.102, 0.407, ash)
          ledge(f, x, y + 0.091, 0.378, 1.587, 0.246, 0.285, terracotta)
          row(6, 1.451, (u, j) => band(f, u, y + 0.271, 0.427, 0.202, 0.176, j % 2 ? leaf : 0x5a883e), x)
        }
      }
    })
    for (const [i, c] of [sky, pine, tea].entries()) band(f, 0, 3.594 + i * 0.09, 0.15, w, 0.066, c)
    // A low timber trellis above the outer ends of the fence. Keep the
    // sign and the opening in the centre of the garden clear.
    for (const side of sides) {
      const x = side * 5.558
      for (const u of [side * 7.14, side * 4.08]) {
        ledge(f, u, 2.084, 10.233, 0.095, 1.749, 0.094, wood)
      }
      ledge(f, x, 2.917, 10.294, 3.237, 0.134, 0.243, wood)
      vines(f, x, 2.831, 3.115, 10.418, side * 5)
    }
    garlands(f)
  }
  ledge(f, 0, h - 0.165, 0.301, w, 0.192, 0.266, ash)
}
export function gardenSigns(k, put, w) {
  if (k === 5) {
    put('lanBar', -4.32, 2.619, 2.71, 0.42, 4.743)
    put('lanCoffee', -4.3, 0.633, 2.19, 0.365, 4.485)
  } else if (k === 6) put('lanSide', w / 2 - 2.57, 2.65, 3.13, 0.463, 0.476)
}
