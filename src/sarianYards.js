import { frame } from './sites.js'
import { elevation } from './elevation.js'

// Two sides of the street in a single frame. X towards the park, Z towards
// the museum. Preserve the service road at x≈3, and a gap into the garden.
export const wineLane = frame(-6506, 2764, -0.632)
const base = (u, v) => {
  const p = wineLane.world(u, v)
  return elevation(p.x, p.z)
}
const timber = 0x6a351f,
  clay = 0xa75c33,
  slate = 0x373436,
  gold = 0xe09a48,
  rim = 0xa47b66
const walls = [
  // centre, footprint, height, stone tone
  [12.89, 27.79, 4.99, 0.36, 1.77, 0xc58852],
  [22.86, 27.79, 7.84, 0.36, 1.77, 0xc58852],
  [-19.96, 28.59, 20.32, 0.34, 1.19, 0xb0715a],
  [13.96, -1.25, 15.29, 0.41, 1.59, 0xcc925c],
]
const benches = [
  [21.26, 33.4],
  [14.51, 29.09],
  [13.23, -2.45],
]
const tubs = [
  [-1.03, -3.8],
  [-1.03, -1.8],
  [-6.55, 2.49],
  [-5.42, 2.49],
]
const trees = [
  [-20.81, 26.9, 10.44, 1],
  [-14.8, 33.65, 9.97, 0],
  [-11.88, 25.84, 8.46, 0],
  [11.87, 30.92, 7.81, 0],
  [23.74, 30.55, 9.28, 0],
  [21.44, 38.55, 6.42, 1],
  [9.61, -4.85, 8.07, 0],
  [16.33, -7, 7.98, 0],
  [-4.45, -17.42, 6.3, 1],
]
const redBox = [6.36, 1.6, 0.79, 0.74, 2.03]
const terrace = [-2.35, -2.34, 2.66, 6.92, 0.83]
const waste = [8.41, 9.94, 11.47]
const obstacles = [
  ...walls,
  redBox,
  terrace,
  [-5.55, 1.83, 4.7, 1.8, 0.76],
  [-3.64, 3.1, 2.23, 0.45, 0.27],
  ...benches.map(([u, v]) => [u, v, 2.27, 0.58, 0.91]),
  ...tubs.map(([u, v]) => [u, v, v > 1.5 ? 1 : 0.54, v > 1.5 ? 0.48 : 1.78, 1.22]),
  ...waste.map((x) => [x, 0.35, 1.32, 0.94, 1.21]),
  [5.78, 4.28, 0.41, 0.46, 3.32],
  ...trees.map(([u, v]) => [u, v, 0.31, 0.31, 2.9]),
]
export const wineLaneWalls = obstacles.map(([x, z, w, d, h]) => ({
  x,
  z,
  w: w / 2,
  d: d / 2,
  y: base(x, z) - 0.14,
  top: base(x, z) + h,
}))

export function paveWineLane(c) {
  c.save()
  c.translate(wineLane.origin.x, wineLane.origin.z)
  c.rotate(wineLane.angle)
  for (const [x, z, w, d] of [
    [-25, 28.95, 14, 11.94],
    [11.23, 28.09, 4.28, 6.9],
    [19.35, 28.09, 6.29, 12.71],
    [6.6, -11.5, 14.87, 10],
  ]) {
    c.fillStyle = '#938470'
    c.fillRect(x - 0.19, z - 0.19, w + 0.38, d + 0.38)
    c.fillStyle = '#668041'
    c.fillRect(x, z, w, d)
  }
  c.fillStyle = '#baa798'
  c.fillRect(15.8, 27, 2.94, 14.02)
  c.fillRect(11.91, 32.86, 11.19, 1.73)
  c.fillStyle = '#998573'
  c.fillRect(-7.94, 1.87, 6.05, 1.58)
  c.restore()
}
export function furnishWineLane(boxes, stone, planting, owns) {
  function add(x, y, z, w, h, d, color, list = boxes) {
    const p = wineLane.world(x, z)
    if (owns(p.x, p.z)) list.push([p.x, y + elevation(p.x, p.z), p.z, w, h, d, -wineLane.angle, color])
  }
  // Remove ordinary street trees in the two gates and at the lookout.
  // The trunks below share the exact positions of their collision boxes.
  for (let i = planting.length - 1; i >= 0; i--) {
    const [a, b] = planting[i],
      p = wineLane.local(a, b)
    if (
      (p.x >= 9 && p.x <= 18 && p.z >= 2 && p.z <= 7.1) ||
      (p.x >= 15 && p.x <= 19.9 && p.z >= 21.5 && p.z <= 32) ||
      trees.some(([u, v]) => (p.x - u) ** 2 + (p.z - v) ** 2 < 4.5)
    )
      planting.splice(i, 1)
  }
  for (const [u, v, h, type] of trees) {
    const { x, z } = wineLane.world(u, v)
    if (owns(x, z)) planting.push([x, z, h, type])
  }
  for (const [u, v, w, d, h, tone] of walls) {
    add(u, h / 2 - 0.05, v, w, h + 0.1, d, tone, stone)
    add(u, 0.19, v, w, 0.42, d + 0.083, 0x744f43)
    add(u, h, v, w + 0.12, 0.104, d + 0.15, rim)
    for (const s of [-1, 1]) {
      const x = u + s * (w / 2 - 0.12)
      add(x, h / 2, v, 0.38, h + 0.29, d + 0.19, 0x9e6f5b, stone)
      add(x, h + 0.188, v, 0.48, 0.127, d + 0.29, rim)
    }
    if (h < 1.4) {
      add(u, h + 0.51, v, w, 0.062, 0.074, slate)
      for (let x = u - w / 2 + 0.29; x < u + w / 2 - 0.22; x += 0.34)
        add(x, h + 0.25, v, 0.033, 0.5, 0.035, slate)
    }
  }
  for (const [u, v] of benches) {
    for (const x of [u - 0.9, u + 0.9]) {
      add(x, 0.23, v, 0.11, 0.46, 0.46, slate)
      add(x, 0.67, v - 0.22, 0.056, 0.53, 0.068, slate)
    }
    for (let j = 0; j < 3; j++) add(u, 0.45, v + 0.165 * (j - 1), 2.27, 0.076, 0.139, timber)
    for (const y of [0.69, 0.85]) add(u, y, v - 0.22, 2.27, 0.14, 0.067, clay)
  }
  // Keep the barrier raised so a car or a pedestrian can turn in from Saryan.
  add(5.78, 0.558, 4.28, 0.4, 1.12, 0.455, 0xce3718)
  add(5.78, 1.128, 4.28, 0.414, 0.096, 0.476, slate)
  add(5.64, 2.128, 4.28, 0.115, 2.44, 0.122, 0xfaf0d9)
  for (let j = 0; j < 4; j++) add(5.64, 1.36 + j * 0.544, 4.28, 0.126, 0.259, 0.129, 0xdd391b)
  add(6.36, 1.015, 1.6, 0.79, 2.03, 0.74, 0xd73e24)
  add(6.36, 1.316, 1.98, 0.619, 1.12, 0.05, 0x362828)
  add(6.36, 1.566, 2.025, 0.386, 0.31, 0.05, 0x728a90)
  for (const x of waste) {
    add(x, 0.63, 0.35, 1.26, 0.947, 0.87, 0x435635)
    add(x, 1.096, 0.35, 1.33, 0.083, 0.949, 0x698044)
    for (const s of [-1, 1]) add(x + s * 0.49, 0.138, 0.35, 0.113, 0.25, 0.76, slate)
  }
  pavilion(add)
}

// A walk-up wine counter under the eaves. The seats and planted edge clear
// both the In Vino door around the corner and the driveway on the right.
function pavilion(add) {
  add(-2.35, 0.324, -2.34, 2.66, 0.682, 6.92, 0x9a6946)
  add(-5.55, 0.311, 1.83, 4.7, 0.648, 1.8, 0xd0aa73)
  for (let i = 0; i < 4; i++) {
    const h = 0.624 - 0.149 * i
    add(-3.64, h / 2, 2.19 + 0.299 * i, 2.23, h, 0.32, 0xdab581)
  }
  for (let i = 0; i < 5; i++) {
    add(-1.004, 0.083 + 0.121 * i, -2.34, 0.044, 0.022, 6.916, timber)
    add(-6.32, 0.092 + 0.12 * i, 2.742, 2.55, 0.022, 0.042, timber)
  }
  for (const z of [-5.43, -2.34, 0.94]) {
    add(-1.2, 1.875, z, 0.147, 2.64, 0.153, timber)
    add(-1.2, 3.117, z, 0.244, 0.168, 0.238, gold)
  }
  for (let i = 0; i < 6; i++) {
    add(-4.28, 3.28 + 0.109 * i, -2.07, 7.42 - i * 0.41, 0.134, 8.59 - i * 0.42, i === 0 ? timber : 0x98442d)
  }
  for (const [u, v] of tubs) {
    const front = v > 1.5
    add(u, 0.695, v, front ? 1 : 0.54, 1.047, front ? 0.48 : 1.78, clay)
    add(u, 1.202, v, front ? 1.033 : 0.601, 0.096, front ? 0.548 : 1.82, timber)
    for (const i of [-1, 0, 1]) {
      const x = u + (front ? 0.289 * i : 0),
        z = v + (front ? 0 : 0.46 * i),
        y = 1.354 + (i === 0 ? 0.097 : 0)
      add(x, y, z, 0.423, 0.412, 0.455, i === 0 ? 0x537132 : 0x748a40)
      add(x + 0.047, y + 0.186, z + 0.098, 0.23, 0.21, 0.161, 0x62853c)
      add(x + 0.091, y + 0.31, z + 0.121, 0.093, 0.071, 0.082, i === 1 ? 0xffc68c : 0xe44848)
    }
  }
  for (let i = 0; i < 14; i++) {
    const z = -5.78 + i * 0.578
    add(-0.69, 3.22, z, 0.027, 0.286, 0.029, slate)
    add(-0.69, 3.076, z, 0.098, 0.119, 0.109, 0xffda7e)
  }
  for (const z of [-4.09, -1.36]) {
    add(-2.274, 1.16, z, 0.073, 1, 0.085, slate)
    add(-2.274, 1.66, z, 0.842, 0.095, 0.84, 0x955337)
    for (const s of [-1, 1]) {
      add(-2.274, 0.939, z + s * 0.63, 0.185, 0.635, 0.188, timber)
      add(-2.274, 1.245, z + s * 0.63, 0.442, 0.091, 0.447, 0x78371b)
      add(-2.274 + s * 0.164, 1.8, z, 0.071, 0.211, 0.07, 0x8dada1)
    }
    add(-2.25, 1.866, z, 0.098, 0.317, 0.098, 0x3c4d30)
    add(-2.25, 2.072, z, 0.047, 0.135, 0.048, 0x343e20)
  }
}
