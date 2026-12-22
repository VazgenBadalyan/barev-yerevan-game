import { frame } from './sites.js'
import { rustaveliSchool } from './rustaveliHomes.js'

const site = (x, z, a) => frame(x - 6000, z + 3000, a)
export const schoolPorch = site(-1217.45, 264.6, -1.43022)
export const columns = [-4.08, -1.92, 1.92, 4.08]
export const schoolObstacles = columns.map((x) => ({ x, z: 2.08, w: 0.335, d: 0.335, y: 0, top: 22.8 }))
export const fence = { x: 13.475, z: 4.4, w: 5.475, d: 0.055, y: 0, top: 20.02 }
schoolObstacles.push(fence)
export function schoolPaving(c, x, z, r) {
  if (Math.abs(x - schoolPorch.origin.x) > r + 49 || Math.abs(z - schoolPorch.origin.z) > r + 49) return
  c.save()
  c.translate(schoolPorch.origin.x, schoolPorch.origin.z)
  c.rotate(schoolPorch.angle)
  c.fillStyle = '#aaa091'
  c.fillRect(-4.72, 0, 9.44, 10.8)
  c.fillRect(4.72, 4.4, 28.85, 5.73)
  c.fillStyle = '#839451'
  c.fillRect(7.61, 0.93, 15.06, 3.402)
  c.fillRect(-11.9, 1.84, 6.04, 3.19)
  c.fillStyle = '#9e9686'
  for (let i = 0; i < 18; i++) c.fillRect(4.71 + 1.56 * i, 4.4, 0.071, 5.73)
  for (let i = 0; i < 5; i++) c.fillRect(-4.72, 2.16 * i, 9.44, 0.067)
  c.fillStyle = '#d8cbb2'
  c.fillRect(7.61, 4.25, 15.06, 0.16)
  c.restore()
}
export const vines = [
  [site(-1154.05, 377.7, 3.0672), 13.55, 3.23],
  [site(-1168.1, 384.95, 1.4015), 7.89, 3.16],
  [site(-1158.2, 282.65, 1.9368), 8.74, 3.18],
  [site(-1007.05, 161.2, 0.603), 7.78, 3.02],
  [site(-1134.3, 462.55, 1.142), 3.41, 3.01],
]
export const rustaveliTrees = [
  [-1210.38, 237.23, 7.2, 1],
  [-1212.18, 248.1, 6.91, 1],
  [-1212.99, 255.7, 6.34, 1],
  [-1205.86, 251.9, 8.54, 1],
  [-1205.28, 260.03, 7.62, 1],
  [-1214.47, 272.2, 6.85, 1],
  [-1239.22, 263.1, 8.92, 1],
  [-1237.97, 280.18, 6.69, 1],
]
export function schoolYard(x, z) {
  return x > -1221 && x < -1202 && z > 228 && z < 280
}

const point = ([x, z]) => ({ x: x - 6000, z: z + 3000 })
function stop(id, name, hy, place, target, pitch, via = [], aliases = []) {
  const p = point(place),
    a = point(target)
  const lookout = { ...p, yaw: Math.atan2(a.x - p.x, p.z - a.z), pitch, visit: true }
  const walk = [...via.map(point), lookout]
  return { id, name, hy, ...p, aliases, walk, lookout, curb: walk[0] }
}
// Stay close to the outer edge where Rustaveli narrows. The last bend
// follows the side street around the houses to the open side of the school.
const waypoints = [
  [-1142.55, 463.93],
  [-1144.82, 450.8],
  [-1149.35, 442.1],
  [-1157.3, 430.24],
  [-1167.8, 407],
  [-1174.1, 392.9],
  [-1176.9, 379.5],
  [-1175.35, 374],
  [-1178.7, 350],
  [-1181.9, 334],
  [-1176.54, 319],
  [-1169.99, 295],
  [-1162.5, 271.4],
  [-1154.5, 250],
  [-1153.7, 243],
  [-1175.8, 229],
  [-1191.5, 221],
  [-1198, 227.6],
  [-1208, 229.9],
  [-1208.42, 244],
]
const schoolApproach = waypoints.slice(14)
export const schoolStop = stop(
  rustaveliSchool,
  'Rustaveli School',
  'Ռուսթավելու անվան դպրոց',
  [-1206.93, 259],
  [-1217, 264],
  0.237,
  schoolApproach,
  ['Rustaveli 17', 'School No 23', 'Shota Rustaveli', 'Դպրոց 23'],
)
const schoolGate = stop(
  rustaveliSchool,
  'School portico',
  'Դպրոցի մուտք',
  [-1210, 265],
  [-1217.45, 264.6],
  0.119,
  schoolApproach,
)
export const vineStop = stop(
  470392546,
  'Grape alley',
  'Խաղողի նրբանցք',
  [-1170.36, 375.2],
  [-1152, 375.92],
  0.159,
  [],
  ['Rustaveli 26/2', 'Vines'],
)
// When standing in the opening, the full chase camera crosses the opposite
// wall. Keep the eye-level view through both ends of the passage.
export function inRustaveliPassage(p) {
  if (p.x < -7172 || p.x > -7134) return false
  if (p.z > 3371 && p.z < 3379) {
    const local = vines[0][0].local(p.x, p.z)
    return Math.abs(local.x) < 16.5 && local.z > -0.2 && local.z < 5.28
  }
  return p.z > 3460.3 && p.z < 3468.9 && p.x < -7138 && p.x > -7145.3
}
export const mosqueView = waypoints[0]
const walk = [...waypoints.map(point), schoolGate.lookout]
const lookout = {
  ...walk[0],
  yaw: Math.atan2(walk[1].x - walk[0].x, walk[0].z - walk[1].z),
  pitch: 0.134,
  visit: true,
}
export const rustaveliWalk = {
  name: 'Rustaveli walk',
  hy: 'Ռուստավելի փողոց',
  ...walk[0],
  walk,
  lookout,
  tour: 'Walk to the school',
  guide: 'Follow the gold line uphill · Watch for traffic on the bends',
}
export const vineCourtStop = stop(
  1194993212,
  'Kond vine courtyard',
  'Կոնդի խաղողի բակ',
  [-1118.47, 458.04],
  [-1118.36, 452.83],
  0.099,
  [
    [-1142.55, 463.93],
    [-1143.11, 451.64],
    [-1139.86, 446.78],
    [-1135.86, 446.09],
    [-1132.36, 441.71],
    [-1127.86, 441.89],
    [-1125.94, 442.39],
    [-1125.88, 449.14],
    [-1122.77, 453.97],
    [-1121.36, 456.41],
  ],
  ['Vine courtyard', 'Kond steps and vines', 'Grape courtyard'],
)
export const rustaveliStops = [
  vineCourtStop,
  rustaveliWalk,
  vineStop,
  schoolStop,
  schoolGate,
  stop(470392545, 'Rustaveli 26/1', 'Ռուստավելի 26/1', [-1177, 386], [-1169, 380], 0.13),
  stop(470392541, 'Rustaveli 38', 'Ռուստավելի 38', [-1164.75, 272], [-1156.5, 282], 0.132),
  stop(424289186, 'Kond 1st Street 26', 'Կոնդի 1-ին փողոց 26', [-1012, 169], [-1009, 161], 0.216),
]
export const rustaveliResidents = [
  [2, -1207.18, 237.8, -1210.1, 258.56, 1.07],
  [5, -1208.23, 259, -1206.5, 240.5, 0.81],
  [6, -1166, 375.8, -1148.8, 375.45, 0.97],
  [4, -1145.1, 375.61, -1163, 375.37, 0.91],
  [3, -1177.67, 382.49, -1175.6, 391.95, 0.78],
]
