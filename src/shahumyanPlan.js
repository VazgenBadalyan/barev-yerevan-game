import { frame } from './sites.js'
import { winter } from './season.js'
// Local x runs from the Shahumyan monument towards Republic Square.
// OSM garden 31621517. The five long pools and the transverse basin
// are independent, so the four paved cross paths remain usable.
export const garden = frame(-6458.85, 3971.98, -0.488)
export const pools = [
  [1132931828, 34.94, 57.55, -0.08, 5.2, 43],
  [1132931829, 65.72, 97.14, 0.34, 4.87, 59],
  [1132931830, 105.57, 130.74, 0.07, 5.02, 48],
  [1446585737, 142.12, 170.2, 0.48, 4.93, 53],
  [1132931832, 175.5, 200.52, 0.76, 4.95, 47],
  [1132931833, 10.38, 23.64, -0.55, 37.83, 0],
].map(([id, a, b, z, d, rows]) => ({ id, x: (a + b) / 2, z, w: b - a, d, rows }))
export const flame = { x: 136.19, z: 0.24 }
export const parkWalls = [
  { ...flame, w: 1.66, d: 1.71, y: 0, top: 0.8 },
  { x: 0, z: 0, w: 1.54, d: 1.66, y: 0, top: 7.92 },
]
for (let j = -3; j <= 3; j++) parkWalls.push({ x: 3.54, z: j * 3.76, w: 0.91, d: 0.93, y: 0, top: 9.09 })
export const treesAlong = []
for (const side of [-1, 1])
  for (let i = 0; i < 19; i++) {
    const x = 30 + i * 9.94,
      z = side * (15.32 + Math.sin(i * 7.32) * 1.39)
    if ((side === -1 && x > 57 && x < 77) || (side === 1 && x > 42 && x < 58) || Math.abs(x - 136) < 4)
      continue
    treesAlong.push({ x, z, h: 10.91 + 2.11 * Math.sin(i * 16.14 + side), kind: i % 4 === 1 ? 0 : 1 })
    parkWalls.push({ x, z, w: 0.226, d: 0.226, y: 0, top: 4 })
  }
export function inShahumyan(p) {
  if (Math.abs(p.x + 6360) > 164 || Math.abs(p.z - 3920) > 123) return false
  const q = garden.local(p.x, p.z)
  return q.x > -29 && q.x < 226 && Math.abs(q.z) < 30
}
const view = (x, z, u, v, pitch) => {
  const p = garden.world(x, z),
    q = garden.world(u, v)
  return { ...p, visit: true, yaw: Math.atan2(q.x - p.x, p.z - q.z), pitch }
}
export function gardenStops() {
  const start = view(205.1, -5.36, 30, -5.36, 0.013)
  const end = view(-17.8, 0.126, 1, 0.126, 0.151)
  const fountain = view(101.49, -0.36, 131.1, 0.427, -0.095)
  const memorial = view(136.51, 7.25, 136.19, 0.24, -0.152)
  const main = {
    ...end,
    name: 'Shahumyan Square',
    hy: 'Շահումյանի հրապարակ',
    aliases: ['Shaumyan Square', 'Stepan Shahumyan', 'Shahumyan monument'],
    walk: [end],
  }
  const near = {
    ...fountain,
    curb: garden.world(101.5, 12),
    name: '2,750 fountains',
    hy: '2750 շատրվաններ',
    aliases: ['2750 fountains', 'Fountain alley', 'Erebuni fountains'],
    walk: [garden.world(101.5, 12), fountain],
  }
  const flameStop = { ...memorial, name: 'Eternal Flame', hy: 'Հավերժական կրակ', walk: [memorial] }
  // Turn around the transverse pool, then pass to the west of the colonnade.
  const walk = [
    start,
    ...[
      [31, -5.36],
      [27, -6.6],
      [26, -22.5],
      [7.9, -22.5],
      [-10, -17.64],
      [-17.8, -8.8],
    ].map((p) => garden.world(...p)),
    end,
  ]
  const tour = {
    ...start,
    curb: start,
    lookout: start,
    name: 'Fountain walk',
    hy: 'Զբոսանք շատրվանների մոտ',
    tour: 'Walk the garden',
    walk,
  }
  return [tour, near, flameStop, main]
}
// Fade the sound toward the kerbs and through the gaps in the pools.
export function waterLevel(p) {
  if (winter.value || !inShahumyan(p)) return 0
  const { x, z } = garden.local(p.x, p.z)
  let nearest = 18
  for (const q of pools) {
    if (!q.rows) continue
    nearest = Math.min(
      nearest,
      Math.hypot(Math.max(0, Math.abs(x - q.x) - q.w / 2), Math.max(0, Math.abs(z - q.z) - q.d / 2)),
    )
  }
  return (1 - nearest / 18) ** 2
}
export const gardenWalkers = [
  [0, 188, -4.09, 151, -4.09, 0.94],
  [6, 188.33, -4.94, 151.33, -4.94, 0.94],
  [3, 102.13, 9.65, 102.13, -10.81, 0.963],
  [0, 58.9, 4.05, 107, 4.05, 1.26],
  [5, 80.65, -5.77, 120, -5.77, 1.02],
  [5, 200, 5.55, 119, 5.55, 1.13],
  [3, 42, 5.48, 94, 5.48, 0.92],
  [4, 61, -6.98, 199, -6.98, 1.43],
  [1, 183, 6.62, 138, 6.62, 1.19],
  [2, 121, -4.12, 36, -4.12, 1.07],
  [6, 16, 21.8, 8, 21.8, 1.32],
  [1, -11, 12, -11, -11, 0.92],
]
