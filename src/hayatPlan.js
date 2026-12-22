import { frame } from './sites.js'

// The shop point and building come from the map. The gate is offset to
// avoid the wall opposite. The court inside the outline is reconstructed.
export const hayatId = 991629640,
  hayat = frame(-7058.6, 3445, 2.92),
  yardLevel = 13.83,
  axis = 1.32
export const lip = [0.39, -1.01, -2.21, -3.41, -4.61],
  rise = 0.155
export const cafeView = { ...hayat.world(axis, 5.67), yaw: hayat.angle, pitch: 0.056, visit: true }
export const orderHere = { ...hayat.world(axis, -12.76), yaw: hayat.angle, pitch: -0.013, visit: true }

export function hayatFloor(x, z) {
  if (x < -7067 || x > -7049 || z < 3443 || z > 3466) return
  const a = hayat.local(x, z)
  if (a.z > lip[0] || a.z < -18.52 || a.x < -4.24 || a.x > 4.51) return
  if (a.z > lip.at(-1) && Math.abs(a.x - axis) > 1.44) return
  for (let i = 1; i < lip.length; i++) if (a.z > lip[i]) return yardLevel + rise * (lip.length - i)
  return yardLevel
}
export function inHayat(p) {
  if (p.x < -7068 || p.x > -7049 || p.z < 3437 || p.z > 3467) return false
  const { x, z } = hayat.local(p.x, p.z)
  return z < 6.8 && z > -18.7 && x > -4.4 && x < 4.8
}
export const tables = [
  [-2.31, -7.59],
  [-1.11, -11.65],
  [3.36, -9.33],
]
export const stools = [
  [-3.2, -7.59, Math.PI / 2, 2, 'Sona', 'Էս ծառը տեսնո՞ւմ ես։ My grandfather planted it.'],
  [-1.41, -7.59, -Math.PI / 2, 3, 'Vahan', 'Ask her when he planted it. She adds ten years every summer.'],
  [-2.31, -8.49],
  [-2.31, -6.69],
  [-1.11, -12.55, 0, 5, 'Arpi', 'Սուրճն անուշ լինի։ Have some gata with your coffee.'],
  [-1.11, -10.75],
  [-2.01, -11.65],
  [
    3.36,
    -10.23,
    0,
    1,
    'Tigran',
    'Did you see the swallows on the way down? Look up at the corner on the way back.',
  ],
  [3.36, -8.43, Math.PI, 2, 'Lusine', 'The best table is under the tree. Even in August.'],
  [2.46, -9.33],
]
export const trunk = [-2.85, -9.95]
export const shell = [
  // x, z, width, depth, height
  [-1.94, -2.34, 3.98, 4.68, 6.49],
  [4.02, -2.34, 2.83, 4.68, 6.49],
  [-4.119, -11.62, 0.31, 13.97, 3.46],
  [4.48, -10.52, 0.31, 11.82, 3.18],
  [0.06, -17.29, 8.68, 2.41, 5.48],
  [1.11, -13.97, 4.83, 0.77, 1.03],
  [-2.61, -14.9, 2.72, 2.42, 2.83],
]
export const hayatWalls = [
  ...shell.map(([x, z, w, d, h]) => ({ x, z, w: w / 2, d: d / 2, top: yardLevel + h, y: 0 })),
  ...[...tables, ...stools, trunk].map(([x, z], i) => {
    const table = i < tables.length
    const r = table ? 0.45 : 0.195
    return {
      x,
      z,
      w: r,
      d: r,
      y: 0,
      top: yardLevel + (table ? 0.76 : i === tables.length + stools.length ? 3 : 0.45),
    }
  }),
  { x: axis, z: -0.085, w: 1.31, d: 0.1, y: 0, top: yardLevel + 2.9, carsOnly: true },
]
const waypoints = [
  [-1041.1, 291.81],
  [-1045, 290],
  [-1060, 287],
  [-1069, 287],
  [-1072, 289],
  [-1075, 292],
  [-1081, 292],
  [-1080, 296],
  [-1076, 301],
  [-1066, 306],
  [-1055, 312],
  [-1043, 324],
  [-1039, 329],
  [-1037, 333],
  [-1033, 341],
  [-1015, 342],
  [-1008, 350],
  [-1006, 351],
  [-998, 351],
  [-985, 348],
  [-980, 355],
  [-983, 359],
  [-1010, 378],
  [-1011, 383],
  [-1030, 389],
  [-1042, 394],
  [-1044, 395],
  [-1043, 401],
  [-1044, 406],
  [-1048, 413],
  [-1056, 421],
  [-1063, 436],
  [-1065, 443],
]
const walk = waypoints.map(([x, z]) => ({ x: x - 6000, z: z + 3000 }))
walk.push(hayat.world(axis, 2.7), hayat.world(axis, -5), orderHere)
export const paintedWalk = {
  ...walk[0],
  name: 'Painted lanes',
  hy: 'Կոնդի պատերը',
  aliases: ['Street art', 'Graffiti', 'Mural walk'],
  walk,
  lookout: { ...walk[0], yaw: -1.222, pitch: 0.106, visit: true },
  tour: 'Walk to the café',
  guide: 'Pass the pomegranates, turn left by the swallows and follow the gold line to coffee',
}
export function inPaintedLane(p) {
  return p.x > -7085 && p.x < -7037 && p.z > 3279 && p.z < 3307
}
