// The short lane between Abovyan and the Young Spectator Theatre.
// Door positions are in metres along the original mapped walls.
import { frame } from './sites.js'

export const bakeryRow = 1336645095
export const bakeryX = -19.7
export const restaurant = 49734479
export const terraceSeats = [-6.77, -3.22]

function along(ax, az, bx, bz) {
  return frame((ax + bx) * 0.5 - 6000, (az + bz) * 0.5 + 3000, Math.atan2(bz - az, bx - ax))
}
export const shopWall = along(548.3, -7.9, 574, 34.1)
export const terraceWall = along(568.8, 73.1, 582.7, 60.4)
export const cafeFurniture = terraceSeats.map((x) => ({ x, z: 0.708, w: 1.136, d: 0.393, y: 0, top: 0.91 }))

// Scenery and interaction share one frame. Prices and dishes are for play.
function counter(id, name, hy, district, aliases, site, door, stand, depth, pitch, items) {
  const at = site.world(stand, depth)
  const p = site.world(door, 1.135)
  const target = site.world(door, 0)
  const walk = [{ ...at, yaw: Math.atan2(target.x - at.x, at.z - target.z), pitch, visit: true }]
  return {
    id,
    name,
    hy,
    aliases,
    ...at,
    walk,
    entrance: { ...p, yaw: site.angle, pitch: 0.08, visit: true },
    cafe: { ...p, name, district, items },
  }
}

export const bakeryStop = counter(
  bakeryRow,
  'Gluten Free Bakery',
  'Գլյուտեն ֆրի բեյքրի',
  'ԱԲՈՎՅԱՆ',
  ['Abovyan 34A', 'Աբովյան 34Ա', 'Bakery courtyard'],
  shopWall,
  bakeryX,
  -13.6,
  7,
  0.119,
  [
    ['Walnut cookie', 450, 18],
    ['Gata & coffee', 1100, 45],
    ['Apricot cake & coffee', 1250, 42],
  ],
)
export const terraceStop = counter(
  restaurant,
  'Vélla · Moskovyan 7',
  'Վելլա · Մոսկովյան 7',
  'ՄՈՍԿՈՎՅԱՆ',
  ['Vella', 'Moskovyan 7', 'Մոսկովյան 7'],
  terraceWall,
  0.21,
  3.6,
  7.2,
  0.186,
  [
    ['Mint lemonade', 700, 23],
    ['Grilled trout & herbs', 1850, 62],
  ],
)

// Keep the central driving lane and the restaurant threshold clear.
export const laneParking = [
  [623.45, 34.78, 2.1502, 1, 0xf1eee6],
  [640.37, 23.98, 2.1502, 4, 0x353638],
  [644.7, 30.29, -1.0968, 1, 0x364b66],
  [576.33, 89.25, 0.7469, 3, 0xebe7e3],
]
export const lanePlanting = [
  [632.16, 29.82, 9.41, 1],
  [635.97, 34.78, 8.89, 2],
  [563.78, 72.49, 9.23, 1],
  [557.85, 68.15, 10.13, 1],
  [573.06, 43.53, 11.4, 2],
  [576.68, 35.66, 9.56, 1],
  [585.49, 32.26, 11.07, 1],
  [589.85, 26.86, 10.5, 1],
  // The canopy opposite No. 9 follows the narrow island between the
  // parallel drives. Leave a gap at the two paths across from the doors.
  [589.84, 68.78, 9.97, 1],
  [593.21, 64.91, 11.55, 1],
  [597.18, 62.07, 10.78, 1],
  [604.07, 53.83, 9.43, 1],
  [609.95, 46.04, 11.47, 1],
  [560.24, 115.31, 9.57, 1],
  [554.47, 112.41, 7.95, 2],
  [570.77, 105.06, 9.2, 1],
  [503.19, 35.88, 10.17, 1],
  [508.04, 29.5, 8.24, 1],
  [513.7, 25.14, 11.32, 2],
  [518.82, 17.51, 8.79, 1],
  [530.09, 6.17, 10.58, 1],
]
