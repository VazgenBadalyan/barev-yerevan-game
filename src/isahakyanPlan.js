import { ai9Stop } from './campusNinePlan.js'
import { frame } from './sites.js'

// Work from the south façade of the hall. The street-address edge faces east,
// while the raised forecourt, sculpture and pool face down Circular Park.
export const chamber = frame(-6000 + 718.8, 3000 - 19.45, -0.569105)
export const school = frame(-6000 + 336.35, 3000 - 424.15, 0.435791)
export const poolProbes = [chamber.world(0, 24), chamber.world(5, 12)]
export const hallJet = chamber.world(-3.69, 13.09)
export function inForecourt(x, z) {
  if (x < 690 || x > 762 || z < -36 || z > 43) return false
  const p = chamber.local(x - 6000, z + 3000)
  return (
    (p.z > -8 && p.z < 7.8 && Math.abs(p.x) < 17.9) || (p.z >= 7.8 && p.z < 48 && p.x > -26 && p.x < 14.5)
  )
}
export function atChamber(p) {
  if (Math.abs(p.x - chamber.origin.x) > 49 || Math.abs(p.z - chamber.origin.z) > 49) return false
  const { x, z } = chamber.local(p.x, p.z)
  return Math.abs(x) < 14.7 && z > -0.2 && z < 46.8
}
export const schoolStairs = [-1, 1].map((s) => {
  const pos = school.world(s * 3.14, 1.53)
  return [pos.x + 6000, pos.z - 3000, school.angle - (s * Math.PI) / 2, 2.64, 0, -0.055, 1.72, 11, 0.335, 0]
})
export function schoolLanding(x, z) {
  if (Math.abs(x - school.origin.x) > 5 || Math.abs(z - school.origin.z) > 5) return false
  const p = school.local(x, z)
  return Math.abs(p.x) <= 3.15 && p.z >= 0 && p.z <= 2.85
}

export function isahakyanStops(pins, arts, moskovyan, abovyan) {
  const places = [...arts, ...moskovyan, ...abovyan, ...pins]
  const byId = (id) => places.find((p) => p.id === id)
  return [
    ...[168053380, 49840581, 33075065, 133000076].map(byId),
    ai9Stop,
    ...[133008194, 398907695, 521004015, 32852946].map(byId),
    courtyard18,
    byId(1083681868),
    byId(31869252),
  ]
}

// The musical jets are a Vardavar game. Keep their targets out of the
// movement solver and intersect the same columns from the camera and nozzle.
export const jets = [-7.43, -3.32, 0.79, 4.9].map((x, i) => ({ i, x, pos: chamber.world(x, 37.54) }))
export function sprayNote(origin, dir, range) {
  if (Math.abs(origin.x - jets[1].pos.x) > range + 10 || Math.abs(origin.z - jets[1].pos.z) > range + 10)
    return null
  const horiz = dir.x * dir.x + dir.z * dir.z
  if (horiz < 0.0001) return null
  let result = null
  for (const { pos, i } of jets) {
    const x = pos.x - origin.x,
      z = pos.z - origin.z
    const t = (x * dir.x + z * dir.z) / horiz
    if (t < 0 || t >= range || Math.hypot(x - t * dir.x, z - t * dir.z) > 0.586) continue
    const y = origin.y + t * dir.y
    if (y < 0.297 || y > 2.595) continue
    range = t
    result = { t, i }
  }
  return result
}
export function fountainKeys() {
  const played = new Set(),
    last = jets.map(() => -Infinity)
  let finish = -Infinity
  return {
    get count() {
      return played.size
    },
    strike(i, t) {
      if (!jets[i] || t - last[i] < 0.235) return null
      last[i] = t
      const fresh = !played.has(i)
      played.add(i)
      const reward = fresh && played.size === jets.length ? 1500 : 0
      if (reward) finish = t
      return { fresh, reward }
    },
    scale(i, t, beat) {
      const u = t - last[i],
        elapsed = t - finish - i * 0.173
      const surge = u >= 0 && u < 1.26 ? Math.sin(Math.PI * Math.sqrt(u / 1.26)) : 0
      const wave =
        elapsed > 0 && elapsed < 4
          ? Math.sin((Math.PI * elapsed) / 4) * (1.5 + 0.68 * Math.sin(elapsed * 6))
          : 0
      return (
        0.86 + 0.111 * Math.sin(t * 2 + i) + 1.05 * beat + surge * 1.38 + wave + (played.has(i) ? 0.36 : 0)
      )
    },
  }
}
export const chimes = fountainKeys()

// Koryun 1st Lane enters the access drive behind 18 and 18A.
// Parked cars face along the rear walls, away from the turning space.
export const lane18 = frame(-5281, 2864, -2.233)
export const rearSpaces = [
  [-25, 3.46, 1],
  [-17.3, 3.71, 3],
  [-5.3, 3.42, 4],
  [7.6, 3.37, 6],
  [18.2, 3.5, 0],
  [26.4, 3.72, 1],
]
export const laneTrees = [
  [-28, 15, 12, 1],
  [-22.1, 17, 9.1, 0],
  [-26.8, 26.4, 13, 2],
  [-22, 31, 7, 1],
  [-7.1, 14.9, 11, 4],
  [-6.8, 28, 9, 0],
  [-5.3, 33, 11, 1],
  [3.1, 31, 12, 1],
  [10.3, 34, 8, 0],
  [14.2, 15.6, 10.2, 4],
  [25.1, 15, 9, 1],
  [30.1, 21, 10, 1],
  [28.8, 32.4, 9, 2],
  [22, 36, 14, 0],
  [26.8, 39, 8.2, 1],
  [-10.3, 2.6, 7.5, 2],
  [1.8, 3.3, 8.3, 1],
  [13.7, 3, 8.3, 2],
  [32, 3.2, 10, 1],
]
export const laneView = { ...lane18.world(-14, 26), yaw: lane18.angle + 0.956, pitch: 0.049, visit: true }
export const courtyard18 = {
  name: 'Courtyard at 18',
  hy: 'Իսահակյան 18 · բակ',
  ...laneView,
  curb: lane18.world(-43, 8),
  walk: [lane18.world(-42, 8), lane18.world(-14, 8.9), laneView],
  aliases: ['Isahakyan courtyard', '18A courtyard'],
}
export function inLane18(x, z) {
  if (Math.abs(x - 719) > 64 || Math.abs(z + 136) > 62) return false
  const p = lane18.local(x - 6000, z + 3000)
  return p.x > -36 && p.x < 34 && p.z > 0 && p.z < 40
}
export function paveLane18(c, x, z, r) {
  if (Math.hypot(x - lane18.origin.x, z - lane18.origin.z) > r + 63) return
  c.save()
  c.translate(lane18.origin.x, lane18.origin.z)
  c.rotate(lane18.angle)
  c.fillStyle = '#a39987'
  c.fillRect(-34, 1, 67, 35)
  c.fillStyle = '#817e78'
  c.fillRect(-29, 1.93, 61, 3.26)
  for (const [u, v] of rearSpaces) {
    c.fillStyle = '#cabea7'
    for (const s of [-1, 1]) c.fillRect(u + s * 2.923, v - 1.291, 0.074, 2.582)
  }
  c.fillStyle = '#bca98b'
  c.fillRect(-16, 9, 4, 29)
  c.fillRect(-26, 18, 54, 3)
  c.fillStyle = '#788343'
  for (const [u, v, w, d] of [
    [-33, 13, 14, 5],
    [-32, 23, 15, 13],
    [-10, 12, 5, 5],
    [-10, 26, 38, 11],
    [12, 13, 16, 5],
    [27, 14, 5, 19],
  ])
    c.fillRect(u, v, w, d)
  c.fillStyle = '#aa9c86'
  c.fillRect(6, 25, 11, 13)
  c.restore()
}
