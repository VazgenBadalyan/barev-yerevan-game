import { frame } from './sites.js'

// The join between the two mapped fronts is the origin. The recorded
// gate is 91% of the way along the larger house, towards the annex.
export const mansion = frame(-6031.2, 3997.6, Math.atan2(10.2, -18.4))
export const hanraHeights = new Map([
  [33046055, 9.35],
  [1015255224, 6.35],
])
export const mansionWalls = [
  [-11.99, -8.1, 18.08, 16.2, 9.35],
  [-1.475, -11.23, 2.95, 10.06, 9.35],
  [-0.4, -1.45, 0.8, 2.9, 9.35],
  [-0.4, -5.74, 0.8, 0.96, 9.35],
  [3.09, -0.23, 6.18, 0.46, 6.35],
  [3.065, -8.27, 6.13, 0.46, 6.35],
  [5.97, -4.25, 0.36, 7.62, 6.35],
  [-1.89, -5.728, 2.11, 1.006, 0.876],
  [-1.87, -0.06, 2.2, 0.1, 1.2, true],
].map(([x, z, w, d, top, carsOnly]) => ({ x, z, w: w / 2, d: d / 2, y: 0, top, carsOnly }))

export function inMansion(p, inside = false) {
  if (Math.abs(p.x + 6031) > 11 || Math.abs(p.z - 3998) > 12) return false
  const { x, z } = mansion.local(p.x, p.z)
  return x < 5.9 && x > -3 && z > (x < 0 ? -6.2 : -8.05) && z < (inside ? -1.6 : 1.68)
}

function stop(id, name, hy, site, u, v, x, z, pitch, ...aliases) {
  const here = site.world(u, v),
    target = site.world(x, z)
  const lookout = { ...here, yaw: Math.atan2(target.x - here.x, here.z - target.z), pitch, visit: true }
  return { id, name, hy, aliases, ...lookout, lookout, walk: [lookout] }
}
export const paintedRoom = stop(
  33046055,
  'The painted room',
  'Նկարազարդ սրահ',
  mansion,
  -1.9,
  10.36,
  -1.9,
  0,
  0.128,
  'Hanrapetutyan 32',
  'Հանրապետության 32',
)
Object.assign(paintedRoom, {
  tour: 'Walk inside',
  curb: paintedRoom.lookout,
  guide: 'Cross to No. 32 · Press E inside the passage to see the painted room',
  walk: [paintedRoom.lookout, mansion.world(-1.9, 0.65), { ...mansion.world(-1.9, -4.12), visit: true }],
})
// The three residential slabs are offset. Keep the planted strips
// clear of the second lane, shop doors and marked driveways.
export const yard76 = frame(-5436, 3738, 1.08)
export const yardTrees = [
  [-28, -2, 8.4, 1],
  [-17.1, -2.4, 6.34, 2],
  [-8.9, -1.4, 8.41, 1],
  [-3.8, -2.8, 9.13, 2],
  [-25, 13.58, 9.33, 1],
  [-13.31, 13.66, 8.67, 2],
  [-25.8, 22.85, 8.53, 1],
  [-11.347, 21.5, 9.41, 2],
  [4.894, 14.051, 7.43, 1],
  [5.257, 21.564, 10.42, 2],
]
export const planted76 = yardTrees.map(([x, z, h, k]) => {
  const p = yard76.world(x, z)
  return [p.x + 6000, p.z - 3000, h, k]
})
export const board76 = [-19, 19.86]
export const chess76 = yard76.world(...board76)
export const benches76 = [
  [-26.04, -3.813],
  [-11.62, -3.05],
  [-18.995, 21.066],
  [-19.013, 18.681],
]
export const yardWalls = [
  [...board76, 0.541, 0.541, 0.79],
  ...benches76.map(([x, z]) => [x, z, 0.965, 0.29, 0.931]),
  ...yardTrees.map(([x, z, h]) => [x, z, 0.159, 0.159, h * 0.66]),
].map(([x, z, w, d, top]) => ({ x, z, w, d, top, y: 0 }))
export const hanraWalkers = [
  [yard76, 3, -28.6, -5.28, -3.7, -5.28, 0.907],
  [yard76, 1, -11.97, 16.24, -25.38, 16.24, 1.05],
  [mansion, 4, 38.9, 10.729, 6.12, 10.73, 1.047],
  [frame(-5332.7, 3611.8, 2.6), 2, -6.45, 3.726, 33.98, 3.726, 1.013],
]
export const hanraStops = [
  paintedRoom,
  stop(1015255224, 'Carved rosette', 'Քանդակազարդ վարդակ', mansion, 3.12, 9.76, 3.12, 0, 0.242, 'Black tuff'),
  stop(
    217842019,
    'The twin houses',
    'Հանրապետության 30',
    mansion,
    8.9,
    9.61,
    20.34,
    0,
    0.214,
    'Hanrapetutyan 30',
  ),
  stop(
    31663181,
    'Governor’s house',
    'Նահանգապետի տուն',
    mansion,
    57.5,
    -2.78,
    46.51,
    11.8,
    0.178,
    'Hanrapetutyan 37',
    'Tashir Pizza',
  ),
  stop(32861159, 'Yard at 76', 'Հանրապետության 76/2', yard76, 10, 15, 12, 0, 0.279, 'Hanrapetutyan 76/2'),
  stop(
    32861157,
    'No. 76/1',
    'Հանրապետության 76/1',
    yard76,
    -21.88,
    12.29,
    -18.41,
    -7.969,
    0.19,
    'Hanrapetutyan 76/1',
  ),
  stop(null, 'The chess table', 'Շախմատի սեղան', yard76, -21.5, 14.87, -18.94, 19.913, -0.093, 'Yard garden'),
  stop(31857029, 'Hanrapetutyan 79', 'Հանրապետության 79', frame(-5510, 3686, -0.516), 23, 21, 12, 0, 0.214),
]
