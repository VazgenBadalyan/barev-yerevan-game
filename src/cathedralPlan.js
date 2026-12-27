import { frame } from './sites.js'

// West portal faces Tigran Mets. Positive local Z goes down the hill.
// OSM way 31868896 runs from (-65.74,1441.81) to (84.67,1440.89).
export const churchId = 31622320
export const church = frame(-5890.1, 4440.735, Math.PI / 2 - Math.atan2(0.92, 150.41))
export const hilltop = 9,
  porchRise = 2.4,
  floorLevel = hilltop + porchRise
export const forecourt = frame(-6022.6, 4401.9, 1.34)
export const courtBounds = (x, z, pad = 0) =>
  x > -6071 - pad && x < -5710 + pad && z > 4336 - pad && z < 4547 + pad
const saturate = (x) => Math.min(1, Math.max(x, 0))
const smooth = (x) => saturate(x) ** 2 * (3 - 2 * saturate(x))
// Keep the unnamed access road at the top of the long approach usable.
// The lateral grade dies away before the shops on Yervand Kochar.
function land(x, z) {
  const p = church.local(x, z)
  const east = smooth((p.z + 171) / 66)
  const boundary = 38 - 22 * smooth((p.z - 25) / 70)
  const width = 61 - 40 * smooth((p.z - 35) / 98)
  const side = smooth((boundary + width - Math.abs(p.x)) / width)
  const ramp = hilltop * saturate((175.6 - p.z) / 146.6)
  // Below the steps the hill is cut away, or it shows through the landings.
  const cut = smooth(6.5 - Math.abs(p.x)) * smooth((p.z - 29.1) / 4.35) * smooth((175.6 - p.z) / 3.41)
  return east * side * ramp - cut * 0.66
}
export function cathedralGrade(x, z, wheel) {
  const y = land(x, z)
  if (wheel) {
    wheel.gradeX = land(x - 0.5, z) - land(x + 0.5, z)
    wheel.grade = land(x, z - 0.5) - land(x, z + 0.5)
  }
  return y
}
export const lowerSteps = []
const pitch = 14.52,
  tread = 0.628,
  run = 6 * tread
// Six steps in each group, with long resting places and flanking ramps.
for (let i = 0; i < 10; i++) {
  const start = 34.4 + i * pitch,
    top = hilltop - i * 0.9
  for (let j = 0; j < 6; j++)
    lowerSteps.push({ from: start + j * tread, to: start + (j + 1) * tread, y: top - j * 0.15 })
  if (i < 9) lowerSteps.push({ from: start + run, to: start + pitch, y: top - 0.9, landing: true })
}
const first = lowerSteps[0].from,
  last = lowerSteps.at(-1).to
export const pews = []
for (const side of [-1, 1])
  for (const sign of [1, 2])
    for (let i = 0; i < 17; i++) {
      const z = -42.1 - 1.47 * i - (i >= 9 ? 1.94 : 0)
      const x = side * (sign === 1 ? 6.58 : 15.93)
      pews.push({ x, z, width: sign === 1 ? 8.23 : 7.61 })
    }
export const doorSteps = { from: 10.4, to: 17.9, count: 15, depth: 0.5 }
export function aisle(x, z) {
  return (z < 0 && z > -38 && Math.abs(x) < 10.38) || (z <= -38 && z > -90 && Math.abs(x) < 25.42)
}
export function insideChurch(x, z) {
  if (!courtBounds(x, z)) return false
  const p = church.local(x, z)
  return p.z < -9 && aisle(p.x, p.z)
}
export function churchFloor(x, z) {
  if (!courtBounds(x, z)) return -Infinity
  const p = church.local(x, z),
    u = Math.abs(p.x),
    v = p.z
  if (aisle(p.x, v)) return floorLevel
  if (v >= 0 && v < doorSteps.to && u < 10.24)
    return floorLevel - 0.16 * Math.max(0, Math.floor((v - doorSteps.from) / doorSteps.depth))
  if (u > 7.3 || v < 29 || v >= 175.6) return -Infinity
  const h = hilltop * saturate((175.6 - v) / 146.6)
  const bevel = (height) => height + (h - height) * smooth((u - 5.55) / 0.6)
  if (v < first) return bevel(hilltop)
  if (v >= last) return bevel(0)
  const index = Math.floor((v - first) / pitch),
    dz = v - first - index * pitch
  return bevel(hilltop - index * 0.9 - 0.15 * Math.min(6, Math.floor(dz / tread)))
}
export function churchName(x, z) {
  if (!courtBounds(x, z)) return null
  const p = church.local(x, z)
  if (p.z >= 0 && p.z < 19 && Math.abs(p.x) < 10.24) return p.z < 10.4 ? 'Bell tower' : 'Cathedral steps'
  if (aisle(p.x, p.z)) return p.z < -38 ? 'Cathedral nave' : p.z < -9 ? 'West gallery' : 'Bell tower'
  if (Math.abs(p.x) < 9 && p.z > 28 && p.z < 176) return 'Cathedral steps'
  return null
}
export const cathedralWalls = []
function wall(x, z, w, d, h = 20, carsOnly = false) {
  cathedralWalls.push({ x, z, w: w / 2, d: d / 2, y: hilltop, top: floorLevel + h, carsOnly })
}
export const candlestands = []
for (const s of [-1, 1]) {
  wall(s * 4.09, -4.72, 1.38, 9.46)
  wall(s * 9.796, -4.72, 1.16, 9.46)
  wall(s * 6.36, -9.92, 8.04, 1.12)
  wall(s * 10.03, -24.1, 0.78, 28.2)
  // The chapels beside the tower have cut corners, the bays behind them too.
  wall(s * 19.53, -22.08, 18.5, 13.2)
  wall(s * 19.53, -22.08, 13.6, 18)
  wall(s * 19.53, -21.7, 8.8, 23.6)
  for (const k of [-1, 1]) {
    wall(s * 27.3, -64 - k * 17.4, 3.4, 16)
    wall(s * 29.4, -64 - k * 18.4, 1.8, 7.4)
  }
  wall(s * 17.8, -37.4, 15.6, 1.2)
  wall(s * 25.27, -63.8, 1.01, 54)
  wall(s * 28.23, -63.8, 5.27, 17)
  for (const z of [-40, -49, -62, -74, -86]) wall(s * 24.355, z - 0.275, 0.84, 0.68)
  for (const z of [-41, -72.4]) wall(s * 21.56, z, 2.44, 3.23)
  for (const z of [-23.8, -32.5]) {
    candlestands.push([s * 7.8, z])
    wall(s * 7.8, z, 2.55, 0.91, 1.09)
  }
  wall(s * 10.18, 5.8, 0.38, 11.68, 1.01)
}
wall(0, -90.34, 51.4, 1.52)
wall(0, -94.75, 17.5, 7.42)
wall(0, -83.72, 28, 10.86, 1.41)
wall(0, -9.38, 4.85, 0.38, 1, true)
for (const p of pews) wall(p.x, p.z, p.width, 0.75, 1.05)
export const statueBase = [{ x: 0, z: 0, w: 3.75, d: 4.99, y: -1, top: 6.15 }]

export function reservedChurch(x, z) {
  return (
    (x >= -73 && x <= 226 && Math.abs(z - 1441) < (x > 89 ? 38 : 16.8)) ||
    (x >= -62 && x < -10 && Math.abs(z - 1402) < 11.8)
  )
}

// Each tray can take one additional votive during a visit to the game.
export function standAt(p) {
  if (!insideChurch(p.x, p.z) || Math.abs(p.y - floorLevel) > 0.59) return -1
  const { x, z } = church.local(p.x, p.z)
  return candlestands.findIndex(([a, b]) => Math.hypot(x - a, z - b) < 3.08)
}
