import { frame } from './sites.js'
import { elevation } from './elevation.js'

export const musicId = 57880952,
  theatreId = 32805815
export const musicSchool = frame(-5839.7, 2678.5, 2.06328)
export const youngTheatre = frame(-5322.85, 3081.75, -2.05195)
export const moskovyanHeights = new Map([
  [musicId, 15.16],
  [theatreId, 15.78],
])
// Circular interpolation through the three mapped chords at the junction
// of Mark Grigoryan and Moskovyan. Retain both ends of the polygon.
const radius = 21.156
export const sweep = 1.2353
export const musicBay = (u) => -0.67271 + (u * sweep) / 6
export function arcPoint(a, offset = 0) {
  return { x: 0.3 + (radius + offset) * Math.sin(a), z: -20.631 + (radius + offset) * Math.cos(a) }
}
export function musicFootprint(pts) {
  const ring = pts.slice(0, 4)
  for (let i = 1; i < 24; i++) {
    const p = arcPoint(musicBay(i / 4))
    ring.push(musicSchool.world(p.x, p.z))
  }
  return ring.concat(pts.slice(6))
}
const angle = musicBay(2.5)
const gate = arcPoint(angle)
const { x, z } = musicSchool.world(gate.x, gate.z)
export const musicDoor = frame(x, z, musicSchool.angle - angle)
export const musicBase = elevation(musicSchool.origin.x, musicSchool.origin.z)
export const musicSteps = Array.from({ length: 7 }, (_, i) => ({
  half: 4.73 + i * 0.091,
  end: 1.14 + 0.366 * i,
  top: 1.146 - i * 0.154,
}))
export function musicFloor(x, z) {
  if (x < -5852 || x > -5830 || z < 2668 || z > 2689) return null
  const p = musicDoor.local(x, z)
  if (p.z < -0.6 || p.z > 3.4 || Math.abs(p.x) > 5.4) return null
  const tread = musicSteps.find((q) => p.z <= q.end && Math.abs(p.x) <= q.half)
  return tread ? Math.max(musicBase + tread.top, elevation(x, z)) : null
}
export function atMusic(p) {
  if (Math.abs(p.x - x) > 7 || Math.abs(p.z - z) > 7) return false
  const q = musicDoor.local(p.x, p.z)
  return Math.abs(q.x) < 4.56 && q.z > 0.01 && q.z < 6.52
}
export const musicCamera = (t) => ({
  eye: musicDoor.world(-5.37 + 11.74 * t, 13.2 + 5.2 * t),
  subject: musicDoor.world(1.48 * t, 0),
  height: musicBase + 1.87 + 1.81 * t,
  aim: musicBase + 4.74 + 2.21 * t,
})
function stop(id, site, u, v, pitch, name, hy, aliases, guide, offset = 0) {
  const view = { ...site.world(u, v), yaw: site.angle + Math.atan2(offset - u, v), pitch, visit: true }
  return { ...view, lookout: view, walk: [view], id, name, hy, aliases, guide }
}
export const recital = stop(
  musicId,
  musicDoor,
  0,
  4.84,
  0.331,
  'Music lesson',
  'Երաժշտության դաս',
  ['Music lesson', 'Piano lesson', 'Sayat Nova steps'],
  'E to listen to the piano at the school steps',
)
export const schoolView = stop(
  musicId,
  musicSchool,
  -1.4,
  23.65,
  0.238,
  'Sayat-Nova Music School',
  'Սայաթ-Նովայի երաժշտական դպրոց',
  ['Sayat Nova Music School', 'Music School', '46A Moskovyan', 'Սայաթ Նովա'],
  'Cross the street and walk up the steps to hear the piano',
)
export const youthView = stop(
  theatreId,
  youngTheatre,
  4.21,
  22.42,
  0.256,
  'Young Spectator Theatre',
  'Պատանի հանդիսատեսի թատրոն',
  ['3 Moskovyan', 'Youth Theatre', 'Theatre of the Young Spectator', 'Moskovyan 3'],
  'Three doors below the balcony · Exterior view',
)
export const posterView = stop(
  theatreId,
  youngTheatre,
  36,
  3.16,
  0.14,
  'Theatre posters',
  'Թատրոնի ազդագրեր',
  ['Playbills', 'Posters'],
  'Original illustrated playbills on the north wing',
  36,
)
export function reserveMoskovyan(x, z) {
  if (x < -345 || x > 736 || z < -392 || z > 118) return false
  if (x > 621 && z > 9) {
    const p = youngTheatre.local(x - 6000, z + 3000)
    if (p.x > -21 && p.x < 57 && p.z >= -2.3 && p.z < 4.8) return true
    return Math.abs(p.x) < 9.31 && p.z > 0 && p.z < 30
  }
  if (x > 119 && x < 193 && z < -298 && z > -372) {
    const p = musicSchool.local(x - 6000, z + 3000)
    if (p.z >= -2.33 && p.z < 30 && Math.abs(p.x) < (p.z < 8 ? 11.71 : 7.05)) return true
  }
  return false
}
