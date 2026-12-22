// OSM 563093104 with approach ways 1101322464 and 1101322465.
// The grade model is flat on both sides. Keep the different step counts
// and interpolate both flights to a common deck, with a landing halfway.
import { frame } from './sites.js'
export const khanBridge = frame(-5780.93, 4228.16, -Math.atan2(8.38, 26.46))
export const length = Math.hypot(8.38, 26.46)
export const deck = 6.24,
  half = 1.421
const breakRun = 1.124
export const flights = [
  { side: -1, z: 0, run: Math.hypot(15.07, 4.89), count: 40 },
  { side: 1, z: length, run: Math.hypot(15.58, 4.96), count: 36 },
].map((q) => {
  const tread = (q.run - half - breakRun) / q.count,
    rise = deck / q.count
  const x = (d) => q.side * (q.run - d)
  const mid = (tread * q.count) / 2
  const spans = [
    [0, mid, 0, deck / 2],
    [mid, mid + breakRun, deck / 2, deck / 2],
    [mid + breakRun, q.run - half, deck / 2, deck],
  ]
  const steps = []
  for (let j = 0; j < q.count; j++) {
    if (j === q.count / 2) steps.push({ x: x(mid + breakRun / 2), w: breakRun, y: deck / 2 })
    steps.push({ x: x((j + 0.5) * tread + (j >= q.count / 2 ? breakRun : 0)), y: (j + 1) * rise, w: tread })
  }
  return { ...q, x, spans, steps, tread, rise, mid }
})
export function bridgeFloor(x, z, y = 0) {
  if (x < -5800 || x > -5754 || z < 4225 || z > 4258) return
  const p = khanBridge.local(x, z)
  if (Math.abs(p.x) <= half + 0.014 && p.z >= -half && p.z <= length + half) {
    // Road queries use Infinity for the top drivable layer. Only an actor
    // with an actual elevation on the upper landing can step onto this deck.
    if (Number.isFinite(y) && y >= deck - 0.72) return deck
    return
  }
  const q = flights[p.x < 0 ? 0 : 1]
  if (Math.abs(p.z - q.z) > half || Math.abs(p.x) > q.run) return
  const d = q.run - Math.abs(p.x)
  if (d >= q.mid && d < q.mid + breakRun) return deck / 2
  return Math.min(deck, q.rise * (1 + Math.floor((d >= q.mid + breakRun ? d - breakRun : d) / q.tread)))
}

// registerSite uses half extents. Side walls stay outside the stair path,
// and the high rails leave both directions of traffic open below.
export const bridgeWalls = []
for (const q of flights) {
  const h = deck + 3.127
  bridgeWalls.push(
    { x: -q.side * half, z: q.z, w: 0.072, d: half + 0.006, top: h },
    { x: 0, z: q.z + q.side * half, w: half, d: 0.068, top: h },
    { x: q.x(0.14), z: q.z, w: 0.113, d: half, top: 1.088, carsOnly: true },
  )
  for (const side of [-1, 1]) {
    bridgeWalls.push({ x: side * 1.024, z: q.z, w: 0.22, d: 0.591, top: deck - 0.55 })
    for (const [a, b, lo, hi] of q.spans) {
      const parts = hi === lo ? 1 : 5
      for (let i = 0; i < parts; i++) {
        bridgeWalls.push({
          x: q.x(a + ((b - a) * (i + 0.5)) / parts),
          z: q.z + side * half,
          w: ((b - a) * 0.5) / parts,
          d: 0.063,
          top: lo + ((hi - lo) * (i + 1)) / parts + 1.275,
        })
      }
    }
  }
  bridgeWalls.push({ x: q.side * half, z: length / 2, w: 0.076, d: length / 2 - half, top: h, deck: true })
}

// Round the landings only if the player is already walking along the path.
// Keep the ground-level roadway independent, including under the end bays.
export function bridgeSteer(p, yaw, speed) {
  if (bridgeFloor(p.x, p.z, p.y) == null) return
  const { x, z } = khanBridge.local(p.x, p.z)
  const a = yaw - khanBridge.angle
  const dx = Math.sin(a),
    dz = -Math.cos(a)
  const onDeck = Math.abs(x) < 1.3 && z > 1.26 && z < length - 1.26
  if (
    onDeck ? Math.abs(dz) < 0.67 : Math.min(z, length - z) < 1.5 && Math.abs(x) > 1.53 && Math.abs(dx) < 0.68
  )
    return
  const dir = onDeck ? Math.sign(dz) : Math.sign(dx + dz)
  if (!dir) return
  // Reflect both axes on the reverse journey.
  const u = dir * x,
    v = dir === 1 ? z : length - z
  let ux, uz, look
  if (v < 1.35 && u < -0.06) {
    ux = Math.min(1.381, -u)
    uz = Math.max(0, 1.381 + u) - v
    look = 0.243
  } else if (v < length - 1.381) {
    ux = -u
    uz = 1.381
    look = -0.092
  } else {
    ux = Math.max(0.163, 1.381 + v - length)
    uz = length - v
    look = u > 1 ? -0.412 : -0.193
  }
  const turn = Math.min(Math.hypot(u, v), Math.hypot(u, v - length)) < 2.2
  const angle = Math.atan2(dir * ux, -dir * uz) + khanBridge.angle
  if (Math.cos(angle - yaw) < -0.18) return
  return { angle, pitch: look, speed: Math.min(speed, turn ? 3.27 : onDeck ? 6.31 : 4.83) }
}

export function nearFlight(x, z) {
  if (x < -5804 || x > -5750 || z < 4221 || z > 4263) return false
  const p = khanBridge.local(x, z)
  return (
    (Math.abs(p.x) < 2.5 && p.z >= -2.4 && p.z < length + 2.4) ||
    flights.some((q) => Math.abs(p.z - q.z) < 3.24 && p.x * q.side >= -1 && p.x * q.side < q.run + 4.54)
  )
}

// Footway 1455272711 and its two side approaches. A low stair leads
// through the school garden. Rise and tread count are estimates.
export const porch = { center: -27.29, start: -5.383, pitch: 0.342, count: 14, rise: 0.139, half: 1.891 }
export function schoolFloor(x, z) {
  if (x < -5814 || x > -5804 || z < 4221 || z > 4236) return
  const p = khanBridge.local(x, z)
  if (Math.abs(p.x - porch.center) > porch.half + 0.07 || p.z < -12.89 || p.z > porch.start) return
  return porch.rise * Math.min(porch.count, 1 + Math.floor((porch.start - p.z) / porch.pitch))
}
for (const side of [-1, 1]) {
  bridgeWalls.push({ x: porch.center + side * porch.half, z: -8.928, d: 3.632, w: 0.071, top: 3.064 })
}
// Retain the mapped tree row by the park landing. Restrict boom tests
// to that corner and leave the two traffic lanes clear.
export function parkTrunk(x, z) {
  if (x < -5754 || x > -5741 || z < 4244 || z > 4252) return false
  return (
    (x + 5752.5) ** 2 + (z - 4248.2) ** 2 < 0.68 ||
    (x + 5751.5) ** 2 + (z - 4250.9) ** 2 < 0.69 ||
    (x + 5746.3) ** 2 + (z - 4245.9) ** 2 < 0.73 ||
    (x + 5742.9) ** 2 + (z - 4245.3) ** 2 < 0.72
  )
}
