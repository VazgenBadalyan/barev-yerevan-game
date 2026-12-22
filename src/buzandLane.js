import { frame } from './sites.js'

// Metres along the front of 534599511 and out towards Koghbatsi.
// The 2021 roof patches and canopy guide the clusters, not the doors or heights.
// Leave more space in front of both homes for Areg, Mariam and the two walks.
export const lane = frame(-6459.7, 3433.85, -0.829)
const sheets = [
  // centre, span, depth, eave, sheet metal, door
  [-33.85, 3.91, 5.01, 6.23, 2.63, 0x909087, 0x694336],
  [-10.51, 3.66, 8.37, 9.64, 3.27, 0x76483c, 0x4b615e],
  [8.72, 5.13, 5.86, 11.02, 3.36, 0x673d33, 0x75544a],
  [-9.9, 27.38, 11.58, 12.67, 2.78, 0x969b98, 0x465762],
]
// Enclose the little gardens along the bend. Gates stop short of the walk.
const walls = [
  [-32.91, 12.54, 5.79, 0.25, 1.15],
  [-35.72, 15.33, 0.22, 5.63, 1.37],
  [-32.89, 18.12, 5.89, 0.23, 1.12],
  [-30.04, 15.28, 0.22, 5.62, 0.64],
  [-20.22, 21.17, 8.97, 0.26, 0.82],
  [-24.6, 26.41, 0.25, 10.33, 1.75],
  [-29.97, 30.61, 10.84, 0.31, 1.61],
  [-28.97, 3.26, 4.1, 0.27, 1.87],
]
const planting = [
  [-29.13, 7.5, 8.44, 1],
  [-17.12, 10.66, 8.85, 0],
  [-32.56, 15.6, 9.47, 1],
  [-22.88, 23.79, 7.36, 0],
  [-14.73, 18.46, 10.64, 1],
  [-4.3, 16.94, 8.45, 1],
  [-39.27, 6.69, 7.3, 0],
]
const lights = [
  [-33.39, 30.19],
  [-14.43, 9.09],
]
export const laneWalls = [
  ...sheets,
  ...walls,
  [-32.87, 18.58, 2.18, 0.51, 1],
  ...lights.map(([x, z]) => [x, z, 0.13, 0.13, 4.5]),
].map(([x, z, w, d, top]) => ({ x, z, w: w / 2, d: d / 2, top, y: 0 }))

// Use the tile's existing instance and tree batches. No per-frame yard work.
export function buildLane(boxes, stone, trees, poles, owns) {
  for (let i = trees.length - 1; i >= 0; i--) {
    const p = lane.local(trees[i][0], trees[i][1])
    if (p.x > -41 && p.x < 12 && p.z > -1 && p.z < 31) trees.splice(i, 1)
  }
  for (const [u, v, h, kind] of planting) {
    const { x, z } = lane.world(u, v)
    if (owns(x, z)) trees.push([x, z, h, kind])
  }
  function add(u, y, v, w, h, d, tone, batch = boxes) {
    const { x, z } = lane.world(u, v)
    if (owns(x, z)) batch.push([x, y, z, w, h, d, -lane.angle, tone])
  }
  const iron = 0x3a3934
  for (const [x, z, w, d, h, tin, door] of sheets) {
    const face = z > 20 ? -1 : 1,
      front = z + (face * d) / 2
    add(x, h / 2, z, w, h, d, 0xb78671, stone)
    add(x, 0.15, z, w + 0.05, 0.3, d + 0.05, 0x66554b)
    add(x, h - 0.13, z, w + 0.19, 0.19, d + 0.26, iron)
    add(x, h, z, w + 0.44, 0.092, d + 0.48, tin)
    for (let i = 0; i < w; i++) add(x + i - w / 2 + 0.35, h + 0.055, z, 0.032, 0.044, d + 0.44, 0xa59c8e)
    // Downpipes and narrow side lights break up the long returns into No.45.
    for (const s of [-1, 1]) {
      const edge = x + s * (w / 2 + 0.064)
      add(edge, (h - 0.132) / 2, front - face * 0.53, 0.115, h - 0.132, 0.125, 0x6c6961)
      if (h > 3) {
        add(edge, 2.09, z, 0.114, 0.83, 1.63, 0x573c30)
        add(edge + s * 0.062, 2.1, z, 0.036, 0.648, 1.46, 0x484845)
        for (const off of [-0.45, 0, 0.45]) add(edge + s * 0.096, 2.1, z + off, 0.073, 0.72, 0.051, 0xa78b6e)
        add(edge, 1.649, z, 0.337, 0.085, 1.814, 0x97735f)
      }
      add(x + s * (w / 2 - 0.08), h / 2, z, 0.18, h, d + 0.06, 0x785841)
      const mid = x + s * 0.84
      add(mid, 1.135, front + face * 0.061, 1.66, 2.27, 0.116, door)
      for (const y of [0.23, 1.05, 2.08]) add(mid, y, front + face * 0.14, 1.66, 0.061, 0.039, iron)
      for (let i = -2; i <= 2; i++) add(mid + 0.325 * i, 1.125, front + face * 0.119, 0.038, 2.25, 0.038, door)
      add(x + s * 0.118, 1.13, front + face * 0.153, 0.054, 0.237, 0.058, 0xb29b73)
    }
    add(x, 2.33, front + face * 0.13, 3.67, 0.11, 0.36, iron)
    if (w > 7) {
      for (const s of [-1, 1]) {
        const u = x + s * 2.78
        add(u, 1.66, front + face * 0.042, 1.38, 0.85, 0.069, 0x483f38)
        add(u, 1.66, front + face * 0.081, 1.24, 0.71, 0.027, 0x657073)
        add(u, 1.23, front + face * 0.095, 1.54, 0.09, 0.2, 0xe2caad)
        for (let i = -2; i <= 2; i++) add(u + i * 0.242, 1.66, front + face * 0.147, 0.026, 0.83, 0.033, iron)
      }
    }
  }
  for (const [u, v, w, d, h] of walls) {
    add(u, h / 2, v, w, h, d, h < 1 ? 0x987664 : 0xbf9279, stone)
    add(u, h, v, w + 0.099, 0.096, d + 0.099, 0x69534a)
    const n = Math.ceil(Math.max(w, d) / 3.2)
    for (let i = 0; i <= n; i++) {
      const t = i / n - 0.5
      add(u + (w > d ? w * t : 0), h / 2 + 0.07, v + (w > d ? 0 : d * t), 0.34, h + 0.14, 0.34, 0x735344)
    }
  }
  // A slatted seat on the garden side of the turn.
  for (const u of [-33.68, -32.05]) {
    add(u, 0.218, 18.58, 0.108, 0.436, 0.488, iron)
    add(u, 0.62, 18.37, 0.082, 0.61, 0.079, iron)
  }
  for (const offset of [0, 0.172, 0.344]) {
    add(-32.87, 0.46, 18.43 + offset, 2.18, 0.062, 0.158, 0x925434)
    add(-32.87, 0.598 + offset, 18.399, 2.18, 0.147, 0.057, 0x7e4c33)
  }
  for (const [u, v] of lights) {
    const p = lane.world(u, v)
    if (owns(p.x, p.z)) poles.push(p)
    add(u, 2.25, v, 0.13, 4.5, 0.13, iron)
    add(u, 4.45, v + 0.32, 0.082, 0.083, 0.81, iron)
    add(u, 4.38, v + 0.68, 0.43, 0.115, 0.29, iron)
    add(u, 4.29, v + 0.68, 0.34, 0.07, 0.24, 0xffefcf)
  }
}

// The same sheet edges and tree wells are painted into both sides of a tile seam.
export function paintLane(c) {
  c.save()
  c.translate(lane.origin.x, lane.origin.z)
  c.rotate(lane.angle)
  function rect(x, z, w, d, color) {
    c.fillStyle = color
    c.fillRect(x, z, w, d)
  }
  rect(-40.9, -0.22, 51.47, 31.96, '#a89a88')
  rect(-42.24, 28.82, 5.52, 8.49, '#888480')
  for (const [x, z, w, d] of sheets) rect(x - w / 2 - 0.43, z - d / 2 - 0.43, w + 0.91, d + 1.09, '#7c6d60')
  rect(-35.62, 12.55, 5.6, 5.64, '#60934c')
  rect(-24.6, 21.2, 8.9, 9.26, '#60934c')
  for (const [x, z] of planting) {
    c.fillStyle = '#619342'
    c.beginPath()
    c.ellipse(x, z, 2.15, 1.68, x * 0.39, 0, 2 * Math.PI)
    c.fill()
  }
  c.beginPath()
  for (const [x, z] of [
    [-39.7, 35.42],
    [-39.45, 29.7],
    [-34.1, 25.42],
    [-24, 14.65],
    [-9.58, 13.61],
    [-1.78, 8.21],
  ])
    c.lineTo(x, z)
  for (const [width, tone] of [
    [5.12, '#877e74'],
    [4.67, '#818082'],
    [3.76, '#77797c'],
  ]) {
    c.lineWidth = width
    c.strokeStyle = tone
    c.stroke()
  }
  for (const [x, z] of [
    [-27.4, 3.02],
    [-5.54, 0],
  ]) {
    rect(x - 0.21, z, 11.89, 3.82, '#887b6c')
    for (let i = 0; i < 6; i++) rect(x + i * 1.94, z, 1.86, 3.54, i % 3 ? '#aca295' : '#b6aa9a')
    rect(x, z, 11.41, 0.47, '#776557')
  }
  c.restore()
}
