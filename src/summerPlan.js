// Coordinates in metres. +Z runs uphill, from the screen towards the
// projection room. The 2021 overhead view shows a central stair cut-out,
// two angled banks and extra rows along the Tumanyan side.
import { frame } from './sites.js'

export const summerId = 260281399
export const hall = frame(-5773, 3370.4, 2.804)
const at = hall.world
export const summerView = { ...at(0, 32.4), yaw: hall.angle, pitch: 0.094, visit: true }
export const summerStop = {
  ...summerView,
  id: summerId,
  name: 'Summer Hall',
  hy: 'Ամառային դահլիճ',
  aliases: ['Open-air cinema', 'Moscow summer cinema', 'Ամառային կինո', 'BAK75'],
  curb: at(-25.5, 41.1),
  walk: [at(-25.5, 41.1), summerView],
  lookout: summerView,
  guide: 'Moscow Cinema · Walk under the seats and up the central stair',
  tour: 'Walk to Summer Hall',
}
export const stepCount = 22,
  tread = 0.34,
  landing = 7,
  deck = 3.74
export const start = landing + stepCount * tread
export const pitch = 0.82,
  rise = 0.244,
  first = 7.72
export const split = 1.84,
  seatStart = 3.58
export const middle = 12.64
export const fold = (x) => Math.max(0, Math.abs(x) - seatStart) * 0.29
export const rows = []
export const hallWalls = []
const wall = (x, z, w, d, top, ceiling, angle = 0) => {
  hallWalls.push({ x, z, w: w / 2, d: d / 2, y: ceiling ?? 0, top, ceiling, angle })
}
const edge = (x1, z1, x2, z2, h, thick = 0.18, ceiling = deck - 1.53) => {
  wall(
    (x1 + x2) / 2,
    (z1 + z2) / 2,
    Math.hypot(z2 - z1, x2 - x1),
    thick,
    h,
    ceiling,
    Math.atan2(z2 - z1, x2 - x1),
  )
}
// A continuous level apron under the screen, with a straight aisle on
// either side of the stair. A player can walk underneath the back rows.
export const front = 1.15
export const wings = [-1, 1]
export const posts = []
export const stairY = (z) =>
  (Math.max(0, Math.min(stepCount, Math.ceil((start - z) / tread))) * deck) / stepCount
const countFor = (side) => (side < 0 ? 21 : 13)
const last = (side) => first + pitch * countFor(side)
const extent = (side, z) =>
  side < 0
    ? Math.min(13.45, 7.4 + 0.34 * (z - first))
    : Math.min(13.72, 14.12 - 1.26 * (z - 11.1), 11.86 + 0.45 * (z - first))
for (const s of wings) {
  edge(s * split, landing, s * split, start, deck + 1, 0.21, 0)
  edge(s * 7.64, front, s * 7.64, first, deck + 1.2)
  const n = countFor(s)
  for (let i = 0; i < n; i++) {
    const z = first + i * pitch
    const y = deck + (i + 1) * rise
    const end = Math.min(extent(s, z), extent(s, z + pitch))
    const x = s * end
    const back = z - fold(x)
    const count = Math.floor((end - seatStart - 0.3) / 0.505)
    rows.push({ s, i, z, y, x, back, count })
    // Continuous backrests prevent walking through the shell seats. Their
    // underside remains clear for the approach at street level.
    edge(s * seatStart, z + 0.48, x - s * 0.12, back + 0.48, y + 0.93, 0.475, y - 1.65)
    edge(x, back, x, back + pitch, y + 1.1, 0.19, y - 1.65)
    if (i === 0) edge(s * 7.64, first, x, back, y + 0.91)
    if (i === n - 1) edge(s * split, z + pitch, x, back + pitch, y + 1.16, 0.21, y - 1.72)
  }
  edge(s * split, start, s * split, last(s), deck + rise * n + 1.04, 0.2, 2.37)
  for (const [x, z] of [
    [4.77, 5.55],
    // A mapped service lane bends below the shorter bank of seats.
    [5.86, s > 0 ? 8.32 : 11.34],
    [s > 0 ? 5.63 : 4.69, 15.65],
    [s > 0 ? 4.85 : 2.64, 16.52],
    [8.36, s > 0 ? 7.06 : 10.22],
  ]) {
    const y = deck + Math.max(0, Math.ceil((z + fold(x) - first) / pitch)) * rise
    posts.push([s * x, z, y])
    wall(s * x, z, 0.63, 0.63, y - 0.64)
  }
}
for (const [x, z, y] of [
  [-10, 17.72, 7.36],
  [-4.71, 21.45, 7.96],
  [-9.65, 21.3, 8.4],
  [-1.44, 17, 6.28],
]) {
  posts.push([x, z, y])
  wall(x, z, 0.62, 0.62, y - 0.28)
}
wall(0, 0, 16.7, 2.3, 11.76)
wall(0, middle + 3.2, 3.69, 6.4, 8.81, 4.17)
wall(4.1, 23.26, 5.42, 6.38, 11.36, 3.66, 0.48)
wall(4.1 + 1.86 * Math.cos(0.48), 23.26 + 1.86 * Math.sin(0.48), 0.62, 5.93, 4, 0, 0.48)
wall(0, start - 0.12, 3.46, 0.24, 2.12, 0)
hallWalls.at(-1).carsOnly = true

export function summerFloor(x, z, y = 0) {
  if (x < -5800 || x > -5750 || z < 3338 || z > 3382) return
  const p = hall.local(x, z),
    a = Math.abs(p.x)
  if (p.z < front || p.z > last(-1)) return
  if (a < split && p.z >= landing && p.z <= start) return stairY(p.z)
  // Avoid pulling a pedestrian or a car up through the underside.
  // Road routing passes an infinite level to choose the upper roadway. The auditorium is pedestrian-only.
  if (!Number.isFinite(y) || y < deck - 0.54) return
  const s = p.x < 0 ? -1 : 1
  const t = p.z + fold(p.x)
  if (t < first) return a <= 7.73 ? deck : undefined
  if (a < split || t >= last(s)) return
  const i = Math.floor((t - first) / pitch)
  if (a > extent(s, first + i * pitch) + 0.1) return
  return deck + (i + 1) * rise
}
export function insideSummer(p) {
  if (p.x < -5800 || p.x > -5750 || p.z < 3338 || p.z > 3382) return false
  const q = hall.local(p.x, p.z)
  if (q.z < front || q.z > 26) return false
  if (q.z > 18.4) return q.x >= -12.8 && q.x < 2.12
  return q.x >= -13.7 && q.x < Math.min(13, 33 - 1.54 * q.z)
}

// A slow sweep across the back seats, clear of the angled booth on the right.
export function summerLook(t) {
  const k = Math.sin(0.18 * t)
  return { eye: at(-5.7 + 4.1 * k, 20.45 - 2.75 * k), height: 10.62 - 0.95 * k, target: at(-0.67, 4.73) }
}
