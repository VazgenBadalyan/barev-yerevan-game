import { onKievyan, riverRoad } from './kievyanPlan.js'
import { frame } from './sites.js'
import grade from './gorgeGrade.json' with { type: 'json' }
import { reachFloor } from './hrazdanReach.js'

// Coordinates along the two mapped carriageways. Underneath, Tairov passes
// through the west opening and the river lane through the eastern span.
export const victory = frame(-7296.2, 4128.1, 0.782, 0, -5.14)
export const slope = frame(-7429.22, 4004.71, -0.813)
const left = grade.x - 6000,
  north = grade.z + 3000
const right = left + grade.cell * (grade.width - 1),
  bottom = north + grade.cell * (grade.rows.length - 1)
export const inGorge = (x, z, pad = 0) =>
  x + pad >= left && x - pad < right && z + pad >= north && z - pad < bottom
const sample = (row, i) => (i >= row[0] ? (row[i - row[0] + 1] ?? 0) : 0)
export function gorgeHeight(x, z, wheel) {
  const a = (x - left) / grade.cell,
    b = (z - north) / grade.cell,
    i = Math.floor(a),
    j = Math.floor(b)
  const r = grade.rows[j],
    s = grade.rows[j + 1],
    u = a - i,
    v = b - j
  const p = sample(r, i),
    q = sample(r, i + 1),
    t = sample(s, i),
    h = sample(s, i + 1)
  const start = p + (q - p) * u,
    end = t + (h - t) * u
  if (wheel) {
    wheel.grade = ((start - end) * 0.1) / grade.cell
    wheel.gradeX = (((p - q) * (1 - v) + (t - h) * v) * 0.1) / grade.cell
  }
  return 0.1 * (start + (end - start) * v)
}

// The ravine and the banks of the Hrazdan above it: nothing that needs level ground.
export const inRavine = (x, z) => inGorge(x, z) || reachFloor(x, z) < 0.4

export const walkZ = 12.73
export const halfDeck = 14.44
export function onVictory(x, z, pad = 0) {
  if (Math.abs(x - victory.origin.x) > 82 + pad * 2 || Math.abs(z - victory.origin.z) > 82 + pad * 2)
    return false
  const q = victory.local(x, z)
  return Math.abs(q.x) < 95 + pad && Math.abs(q.z) < halfDeck + pad
}
export function raisedRoad(f) {
  if (f.en === 'Davtashen bridge') return true
  // The separate east sidewalk is already modelled on the deck.
  if (f.type === 'path' && f.pts[0].x === -7975.9 && f.pts[0].z === 52) return true
  if (f.en !== 'Victory Bridge' && f.en !== 'Kievyan bridge') return false
  const a = f.pts[0],
    b = f.pts.at(-1)
  return (f.en === 'Kievyan bridge' ? onKievyan : onVictory)((a.x + b.x) * 0.5, (a.z + b.z) * 0.5)
}
export function roadLevel(street) {
  if (street.en === 'Hrazdan Riverbank Road' || riverRoad(street)) return -Infinity
  const riverLane = !street.en && street.pts.some((p) => onVictory(p.x, p.z, 5))
  return street.en === 'Azatutyan Avenue' || street.en === 'Tairov Street' || riverLane ? -Infinity : Infinity
}

export const arches = [
  [-86, 6.1, 6.39],
  [-69.12, 8.33, 9.06],
  [-39.1, 17.06, 18.3],
  [0, 18.2, 19.42],
  [39.1, 17.06, 18.3],
  [69.12, 8.33, 9.06],
  [86, 6.1, 6.39],
]
export const supports = []
for (let i = 0; i < arches.length - 1; i++) {
  const a = arches[i],
    b = arches[i + 1],
    l = a[0] + a[1],
    r = b[0] - b[1]
  supports.push({ x: (l + r) / 2, z: 0, w: (r - l) * 0.5, d: halfDeck - 0.5, y: -35, top: -2.87 })
}
export const barriers = [
  ...supports,
  ...[-1, 1].map((side) => ({
    x: 0,
    z: side * (halfDeck - 0.196),
    w: 94.9,
    d: 0.213,
    y: 0,
    top: 1.12,
    deck: true,
  })),
]
const river = grade.line.map(([x, z]) => ({ x: x - 6000, z: z + 3000 }))
export const shore = []
export const banks = []
// Shared water strip and bank collision polygons. Subdivide near each bend,
// so the visible water follows the carved bed at the head of the reach.
for (let j = 1; j < river.length; j++) {
  const a = river[j - 1],
    b = river[j],
    dx = b.x - a.x,
    dz = b.z - a.z
  const n = Math.ceil(Math.hypot(dx, dz) / 3)
  for (let k = 0; k < n; k++) {
    const x = a.x + (dx * k) / n,
      z = a.z + (dz * k) / n
    shore.push({ x, z, y: Math.min(gorgeHeight(x, z), reachFloor(x, z)) })
  }
}
for (let i = 0; i < shore.length; i++) {
  const a = shore[Math.max(0, i - 1)],
    b = shore[Math.min(i + 1, shore.length - 1)],
    p = shore[i]
  const angle = Math.atan2(b.z - a.z, b.x - a.x)
  const width = (6.77 + 0.832 * Math.sin(i * 0.235)) * Math.min(1, -p.y / 8)
  p.w = width
  p.angle = angle
  if (width > 0.55 && i) {
    const q = shore[i - 1],
      d = Math.hypot(q.z - p.z, q.x - p.x)
    banks.push({
      x: (p.x + q.x) * 0.5,
      z: (p.z + q.z) * 0.5,
      w: d * 0.5 + 0.173,
      d: (width + q.w) * 0.49,
      angle: Math.atan2(p.z - q.z, p.x - q.x),
      y: -34,
      top: p.y + 4.7,
    })
  }
}
export const riverFrame = frame(0, 0, 0)
export const stepCount = 96,
  stepDepth = 68.45 / stepCount,
  stepRise = 15.84 / stepCount
// The short access road crosses both footpaths at the factory gate.
// There are shape points directly in front of the two staircases.
export const landing = slope.world(0, -68.13)
export function alongLanding(p) {
  if (Math.abs(p.x - landing.x) > 26 || Math.abs(p.z - landing.z) > 26) return null
  const a = slope.local(p.x, p.z)
  return Math.abs(a.z + 68.13) < 4.1 && Math.abs(a.x) < 28 ? a.x : null
}
export function yieldAtLanding(position, dx, dz, walker) {
  const x = alongLanding(position)
  if (x == null || Math.abs(x) < 11 || Math.abs(x) > 17) return false
  if (x * (dx * Math.cos(slope.angle) + dz * Math.sin(slope.angle)) >= 0) return false
  const p = slope.local(walker.x, walker.z)
  return Math.abs(p.x) < 9 && p.z < -45 && p.z > -72
}
export function araratStep(x, z) {
  if (x < -7493 || x > -7419 || z < 3945 || z > 4017) return -Infinity
  const p = slope.local(x, z)
  if (Math.abs(Math.abs(p.x) - 5.21) > 1.71 || p.z > 0 || p.z < -66.32) return -Infinity
  return stepRise * Math.ceil(-p.z / stepDepth) + 0.168
}
export function gorgeClear(x, z) {
  const X = x - 6000,
    Z = z + 3000
  if (!inGorge(X, Z)) return false
  if (onVictory(X, Z, 4)) return true
  const p = slope.local(X, Z)
  if (p.z >= -84 && p.z <= 45 && Math.abs(p.x) < 24) return true
  if (z > 1206 && z < 1265 && x > -1244 && x < -977) return true
  return false
}
