// Abovyan 41/2. Local X follows the uphill kerb. The public path runs
// between two separate buildings and joins the circle behind the terrace.
import { frame } from './sites.js'
import { elevation } from './elevation.js'
import { band, ledge, row, sides } from './amiryanStone.js'

export const kitchen = 827838817,
  dining = 827838818
export const garden = frame(-5116, 2480, -0.842)
export const terrace = { key: 'greenGarden', hy: 'Գրին Գարդեն', x: 884, z: -520, angle: garden.angle }
const origin = elevation(garden.origin.x, garden.origin.z)
function level(x, z) {
  const p = garden.world(x, z)
  return elevation(p.x, p.z)
}
const counter = garden.world(-1.05, 0.18),
  start = garden.world(-1.05, 8.59)
const facing = { yaw: garden.angle, pitch: 0.069, visit: true }
const name = 'Green Garden'
export const gardenStop = {
  id: kitchen,
  name,
  hy: terrace.hy,
  ...start,
  aliases: ['Abovyan 41/2', '41/2 Abovyan', 'Green Garden Café'],
  guide:
    'Order under the green sign. Take the path between the pavilions to the circle, then turn left for the observatory.',
  walk: [{ ...start, ...facing }],
  entrance: { ...counter, ...facing },
  cafe: {
    ...counter,
    name,
    district: 'ԱԲՈՎՅԱՆ',
    items: [
      ['Mint lemonade', 750, 26],
      ['Herb flatbread and tan', 1450, 46],
    ],
  },
}
// The two low roofs and the white parasols are visible from Abovyan.
// Bay divisions at the back are inferred.
const graphite = 0x393936,
  silver = 0xbcb8af,
  cedar = 0x875b3e
export function gardenWall(b, k, f, w, h, g, busy) {
  const cook = b.id === kitchen
  const low = Math.min(g(-w / 2), g(w / 2)) - 0.171
  const rail = h - 0.67
  const closed = cook ? k === 0 || k === 5 || k === 8 || k === 9 : k >= 5
  const frame = graphite
  const shell = cook ? 0xa9a599 : 0xbfb9af
  f.panel(0, low, h, 0.032, w, shell, 21)
  f.panel(0, low, low + 0.397, 0.052, w, 0x52504b, 21)
  if (closed) {
    if (w > 2.5 && k !== 0) {
      const n = Math.max(1, Math.floor(w / 2.33))
      row(n, w - 0.28, (u) => {
        const d = Math.min(w / n - 0.47, 1.56)
        f.panel(u, rail - 0.859, rail - 0.207, 0.061, d, frame, 21)
        for (let t = 0; t < 4; t++) band(f, u, rail - 0.739 + t * 0.143, 0.078, d, 0.058, 0x747772)
      })
    }
    if (w > 4.3) {
      const x = w * 0.283
      f.panel(x, g(x) - 0.08, g(x) + 2.22, 0.09, 1.18, frame, 21)
      f.panel(x, g(x), g(x) + 2.13, 0.103, 1.021, 0x74726a, 21)
      band(f, x + 0.387, g(x) + 1, 0.117, 0.152, 0.064, silver)
    }
  } else {
    const front = cook && k === 4
    const n = front ? 3 : Math.ceil(w / 2.13),
      span = (w - 0.146) / n
    row(n, w - 0.146, (x, i) => {
      const door = !front && i === Math.floor(n / 2) && (cook ? k === 7 : k === 0)
      const base = g(x),
        sill = base + (front ? 0.96 : door ? 0.018 : 0.266)
      const d = span - 0.081
      f.panel(x, base - 0.14, rail, 0.055, span, frame, 21)
      if (front && i === 1 && busy(x, d * 0.38)) return
      f.panel(x, sill, rail - 0.079, 0.082, d, door ? 0x97a69d : 0xb6b8a9, front ? 9 : 7 + (i % 3), 0.81)
      band(f, x, rail - 0.636, 0.095, d, 0.056, frame)
      if (door) {
        band(f, x + d * 0.34, base + 1.19, 0.117, 0.043, 0.586, silver)
        ledge(f, x, base + 2.8, 0.71, d + 0.054, 0.128, 0.684, frame)
      } else if (front) {
        row(5, d - 0.032, (u) => band(f, u, base + 0.44, 0.097, d / 5 - 0.024, 1.005, cedar), x)
        ledge(f, x, sill, 0.427, span, 0.084, 0.402, 0xbd9062)
      } else if (w > 3.1) {
        band(f, x, base + 0.701, 0.093, d, 0.039, silver)
        band(f, x, rail - 0.131, 0.104, d - 0.025, 0.031, 0xffd58b)
      }
    })
  }
  ledge(f, 0, rail + 0.127, 0.245, w, 0.289, 0.224, frame)
  ledge(f, 0, h - 0.161, 0.271, w, 0.296, 0.251, silver)
  band(f, 0, h - 0.031, 0.286, w, 0.054, 0xebe7d9)
}
const tables = [
  [-7.34, 1.36, 0.23],
  [-4.52, 3.96, -0.2],
  [2.55, 3.21, 0.51],
  [3.55, 7.01, -0.3],
  [11.14, 4.36, 0.1],
  [14.98, 5.61, -0.41],
  [19, 6.04, 0.21],
  [23.3, 4.75, 0.5],
  [10.84, -2.95, 0.15],
  [10.21, -8.16, -0.43],
]
// Two breaks in the low hedge align with the existing mapped paths.
const hedges = [
  [-10.21, 10.26, 14.117, 0.72],
  [2.41, 10.26, 4.65, 0.72],
  [17.83, 10.26, 16.12, 0.79],
  [5.21, 5.48, 0.693, 10.261],
  [9.55, 4.78, 0.759, 11.327],
  [-11.97, 4.392, 0.81, 12.917, 0.491],
  [26.41, 4.516, 0.74, 10.794, -0.204],
]
const planting = [
  [-10.56, 1.772, 3.71, 2],
  [-14.47, 11.36, 9.9, 1],
  [4.76, 0.53, 3.16, 2],
  [9.25, 10.36, 8.56, 1],
  [15.14, 9.215, 3.26, 2],
  [20.52, 10.86, 9.6, 1],
  [26.08, 2.73, 3.81, 2],
  [-23.8, -6.5, 10.4, 1],
  [-25.36, -18, 9.7, 1],
]
const barrier = (x, z, w, d, height, angle = 0) => ({
  x,
  z,
  w: w / 2,
  d: d / 2,
  top: level(x, z) + height,
  y: -0.1,
  angle,
})
export const gardenWalls = [
  ...tables.map(([x, z, a]) => barrier(x, z, 2.268, 0.914, 0.968, a)),
  ...hedges.map(([x, z, w, d, a]) => barrier(x, z, w, d, 0.749, a)),
  ...planting.map(([x, z, h]) => barrier(x, z, 0.38, 0.38, h)),
  barrier(-1.05, -1.34, 3.87, 0.475, 1.032, 0.228),
]
export function gardenPavers(c) {
  c.save()
  c.translate(garden.origin.x, garden.origin.z)
  c.rotate(garden.angle)
  c.fillStyle = '#aca596'
  c.fillRect(-6.72, -5.47, 11.92, 15.64)
  c.fillRect(-10.78, 0.054, 7.31, 9.71)
  c.fillRect(-2.88, 9.17, 3.459, 5.02)
  c.fillRect(9.47, -10.15, 6.94, 19.94)
  c.fillRect(14.52, -1.85, 11.67, 11.59)
  c.fillStyle = '#d5c3ab'
  for (const x of [-2.711, 0.194, 5.77, 8.95]) c.fillRect(x, 1.44, 0.19, 12.4)
  c.restore()
}
export function gardenTrees(trees, owns) {
  for (let i = trees.length - 1; i >= 0; i--) {
    const [x, z] = trees[i],
      q = garden.local(x, z)
    if (q.x > -12.85 && q.x < 27.97 && q.z > -17.41 && q.z < 15.22) trees.splice(i, 1)
  }
  for (const [x, z, h, type] of planting) {
    const p = garden.world(x, z)
    if (owns(p.x, p.z)) trees.push([p.x, p.z, h, type])
  }
}
// Everything is drawn relative to the existing stone batch. Seat height
// follows the ground at each chair, even on the steeper uphill terrace.
export function terraceModel(f, label) {
  const y = (x, z) => level(x, z) - origin
  const timber = 0x81513a,
    dark = 0x3d433c
  for (const [x, z, w, d, a = 0] of hedges) {
    const q = f.shift(x, z, a),
      wide = w > d
    const n = Math.ceil(Math.max(w, d) / 0.78)
    row(n, Math.max(w, d), (u, i) => {
      const X = wide ? u : 0,
        Z = wide ? 0 : u
      const b = y(x + X * Math.cos(a) - Z * Math.sin(a), z + X * Math.sin(a) + Z * Math.cos(a))
      const width = wide ? w / n + 0.031 : w,
        depth = wide ? d : d / n + 0.031
      q.box(0x375226, X, b + 0.239, Z, width, 0.629, depth)
      q.box(
        [0x648436, 0x5b792d, 0x55732e][i % 3],
        X,
        b + 0.572 + 0.035 * Math.sin(i * 4.32),
        Z,
        width + 0.024,
        0.37,
        depth + 0.04,
      )
      if (i % 3 !== 1)
        q.box(0x759242, X - width * 0.13, b + 0.753, Z + depth * 0.064, width * 0.594, 0.112, depth * 0.667)
    })
  }
  for (const [i, [x, z, a]] of tables.entries()) {
    const q = f.shift(x, z, a),
      j = y(x, z)
    q.box(timber, 0, j + 0.759, 0, 0.873, 0.068, 0.762)
    q.box(dark, 0, j + 0.344, 0, 0.114, 0.84, 0.12)
    for (const s of sides) {
      const base = y(x + s * 0.809 * Math.cos(a), z + s * 0.809 * Math.sin(a))
      q.box(dark, s * 0.81, base + 0.44, 0, 0.482, 0.083, 0.461)
      for (const t of sides) {
        q.box(timber, s * 0.635, base + 0.185, t * 0.178, 0.052, 0.473, 0.052)
        q.box(timber, s * 1.002, base + 0.431, t * 0.178, 0.052, 0.97, 0.052)
      }
      for (const h of [0.66, 0.837]) q.box(timber, s * 1.026, base + h, 0, 0.068, 0.102, 0.457)
      q.box(0xe4d8bc, s * 0.227, j + 0.873, -0.146, 0.099, 0.16, 0.099)
    }
    q.box(0x6b8444, 0, j + 0.911, 0.218, 0.156, 0.224, 0.139)
    if (i === 1 || i === 8) continue
    q.box(dark, 0, j + 1.861, 0, 0.061, 2.25, 0.061)
    const point = (k, r, h) => [r * Math.cos((k * Math.PI) / 4), j + h, r * Math.sin((k * Math.PI) / 4)]
    for (let k = 0; k < 8; k++) {
      const hi = point(k, 0.174, 2.893),
        lo = point(k, 1.657, 2.319)
      const hi1 = point(k + 1, 0.174, 2.893),
        lo1 = point(k + 1, 1.657, 2.319)
      q.quad([hi, hi1, lo1, lo], 21, k % 2 ? 0xf9edce : 0xe7d8b7)
      q.quad([lo, lo1, point(k + 1, 1.657, 2.192), point(k, 1.657, 2.192)], 21, 0xd9c59e)
    }
    q.box(0xf6e7c7, 0, j + 2.892, 0, 0.344, 0.094, 0.341)
  }
  const bar = f.shift(-1.139, -1.97, 0.228)
  const base = y(-1.139, -1.97)
  bar.box(0x1a4138, 0, base + 3.235, 0.413, 3.931, 0.532, 0.19)
  bar.sign(label('GREEN GARDEN', '#1a4138', '#fdf0bc', 8), 0, base + 3.235, 0.518, 3.845, 0.469)
  for (const s of sides) bar.box(0xffddad, s * 1.664, base + 2.91, 0.373, 0.062, 0.073, 0.116)
  f.box(0x716e68, 1.862, 5.78, -8.788, 0.45, 2.18, 0.51)
  f.box(dark, 1.862, 6.794, -8.788, 0.581, 0.124, 0.632)
}
