// YSU, Abovyan 52Ա. The entrance projects west into the car park.
// On the front step local X points south and Z points toward the car park.
import { frame } from './sites.js'
import { elevation } from './elevation.js'
export const ysu = frame(-5050.3, 2576.1, Math.PI / 2)
export const court = { key: 'ysuStairs', x: 949.7, z: -423.9, angle: ysu.angle, hy: 'ԵՊՀ 8-րդ մասնաշենք' }
export const summitOffset = -2.716
// Surveyed walls use the highest corner of the footprint for their datum.
// Follow that convention even when the terrain under the stairs changes.
const wallDatum = elevation(-5045.3, 2538.6)
const summit = wallDatum + summitOffset
const level = summit - elevation(ysu.origin.x, ysu.origin.z)
const rise = 0.168,
  depth = 0.279,
  count = 12
const edge = 1.949,
  left = -6.712,
  right = 7.992,
  corner = 3.719,
  tip = 7.847,
  back = -7.31
// The corner cuts leave a level area beside the pulpulak. More treads
// become visible on the downhill side as they clear the sloped pavement.
function outline(i) {
  const d = i * depth,
    v = edge + d,
    l = left - d,
    r = right + d,
    p = corner + d * 1.22,
    q = tip + d * 1.16
  return [
    [l, back],
    [l, l + p],
    [v - p, v],
    [q - v, v],
    [r, q - r],
    [r, back],
  ]
}
export function universityFloor(x, z) {
  if (x < -5055.615 || x > -5042.99 || z < 2566 || z > 2587.47) return
  const u = z - ysu.origin.z,
    v = ysu.origin.x - x
  if (v < back) return
  const reach = Math.max(0, left - u, u - right, v - edge, (v - u - corner) / 1.22, (v + u - tip) / 1.16)
  const i = Math.ceil(reach / depth - 1e-8)
  if (i > count) return
  return Math.max(elevation(x, z), summit - i * rise)
}
export const seats = [
  [-5.39, -2.164, 0.787],
  [5.19, -1.198, -0.64],
  [7.02, -4.316, -1.306],
]
export const hallBarriers = seats.map(([x, z, angle]) => ({
  x,
  z,
  angle,
  w: 0.875,
  d: 0.33,
  y: -0.11,
  top: summit + 1.016,
}))
export function glassSteps(f) {
  const vertex = ([x, z], h) => [x, h, z]
  const grey = 0x97908d,
    granite = 0x827a76
  for (let j = 0; j <= count; j++) {
    const p = outline(j),
      y = level - j * rise
    const lo = y - (j === count ? 1.69 : rise)
    for (let k = 0; k < 5; k++) {
      const a = p[k],
        b = p[k + 1]
      f.quad([vertex(a, lo), vertex(b, lo), vertex(b, y - 0.033), vertex(a, y - 0.033)], 27.16, granite)
      f.quad([vertex(a, y - 0.033), vertex(b, y - 0.033), vertex(b, y), vertex(a, y)], 21, 0xbfb9ad)
      // Each strip starts on the precise outer edge of the previous course.
      if (j > 0) {
        const inner = outline(j - 1)
        f.quad(
          [vertex(a, y), vertex(b, y), vertex(inner[k + 1], y), vertex(inner[k], y)],
          27.18,
          j % 3 ? grey : 0xa59f99,
        )
      } else if (k >= 1 && k <= 4) {
        f.quad([vertex(p[0], y), vertex(a, y), vertex(b, y), vertex(p[0], y)], 27.16, 0xbab3a8)
      }
    }
  }
  // Cream slatted benches with a black steel underframe.
  for (const [x, z, a] of seats) {
    const q = f.shift(x, z, a)
    for (const s of [-1, 1]) {
      q.box(0x443f38, 0.669 * s, level + 0.222, 0, 0.054, 0.438, 0.448)
      q.box(0x4d4438, 0.669 * s, level + 0.646, -0.22, 0.052, 0.516, 0.055)
    }
    for (let i = 0; i < 4; i++) {
      q.box(0xcab991, 0, level + 0.45, -0.186 + i * 0.126, 1.728, 0.055, 0.119)
      q.box(0xdccaa1, 0, level + 0.56 + i * 0.105, -0.19, 1.728, 0.098, 0.044)
    }
  }
}
const point = ysu.world(1.419, 12.281)
export const universityStop = {
  id: 173938864,
  name: 'YSU · Building 8',
  hy: court.hy,
  ...point,
  aliases: ['52Ա Abovyan', '52A Abovyan', 'Faculty of Philosophy and Psychology', 'YSU 8th building'],
  walk: [{ ...point, visit: true, yaw: ysu.angle, pitch: 0.17 }],
  guide: 'Walk up to the bronze glass doors. The courtyard pulpulak is just to the left of the steps.',
}
