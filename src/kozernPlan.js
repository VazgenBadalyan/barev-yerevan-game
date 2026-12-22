import { laneStops } from './firstLaneVisits.js'
import { albaStop } from './albaPlan.js'
import { frame } from './sites.js'

export const parliament = frame(-6486, 2402, -2.984)
function promenade(z, pitch) {
  return { ...parliament.world(0.84, z), yaw: parliament.angle, pitch, visit: true }
}
export function atAssembly(p) {
  const { x, z } = parliament.local(p.x, p.z)
  return Math.abs(x - 0.84) < 2.75 && z >= 10 && z < 15.35
}
const gate = promenade(106, 0.174),
  landing = promenade(12.85, 0.155)
const walk = [gate, promenade(28, 0.25), landing]
const assembly = { id: 1267676, hy: 'Ազգային ժողով', curb: gate, walk }
export const kozern = [
  {
    ...assembly,
    ...gate,
    name: 'Parliament tour',
    aliases: ['Assembly garden', 'Baghramyan 19', 'Lunch rush', 'Bike', 'Selfie', 'Shawarma'],
    lookout: gate,
    tour: 'Walk to Parliament',
    guide: 'E at the gate for Lunch rush · E at the doors for the chamber',
  },
  {
    ...assembly,
    ...landing,
    name: 'Assembly doors',
    guide: 'E to enter the chamber',
    aliases: ['National Assembly chamber', 'Plenary hall'],
    lookout: landing,
  },
]

// The mapped short west end of no. 30 faces the bend, its long elevation faces uphill.
export const kozernHeights = new Map([
  [1047606733, 27.84],
  [1002676386, 3.72],
  [1337819856, 4.49],
])
// These use the regular wall batch. kozernHeights is reserved for
// buildings drawn by the standalone civic renderer.
// The paired barrel roofs at 13 sit on the upper of two levels.
// The block is behind a low garden wall on the downhill side.
export const assemblyHeights = new Map([
  [503513249, 7.16],
  // The gable is above the wall on the short Paronyan row.
  [367801222, 5.102],
])
export const proshyanHeights = new Map([
  // Estimates for previously unlevelled houses only. The uppermost
  // corner is the datum, not the downhill pavement or the awning.
  [542284842, 11.43],
  [542284845, 9.17],
  [542284859, 9.84],
  [542284854, 8.37],
  [542284855, 8.11],
  [542284856, 6.33],
  [542284860, 8.29],
  [563601592, 4.17],
  [563601595, 3.99],
  [563601580, 5.75],
  [563612689, 3.42],
])
const corners = [
  [
    1267676,
    'Parliament west gate',
    'Դեմիրճյան փողոց',
    -639.82,
    -575,
    -619.75,
    -584,
    0.061,
    'Demirchyan Street|National Assembly west wall',
  ],
  [
    326693266,
    'The pink gate',
    'Դեմիրճյան 8',
    -622.7,
    -516.4,
    -642.21,
    -510,
    0.058,
    'Demirchyan 8|Pink doors',
  ],
  [542153960, 'Vine stairs', 'Դեմիրճյան 20', -640.21, -412, -656, -412, 0.043, 'Demirchyan 20|Grape arbour'],
  [542153961, 'Red shop', 'Դեմիրճյան 22', -624.27, -400, -641, -405, 0.047, 'Demirchyan 22'],
  [542146079, 'The crescent', 'Դեմիրճյան 1', -625, -383, -601, -404, 0.334, 'Demirchyan 1|Curved lobby'],
  [217630858, 'Glass corner', 'Դեմիրճյան 15', -641.88, -325, -619, -339, 0.31, 'Demirchyan 15'],
  [82681403, 'The long balconies', 'Դեմիրճյան 40', -669, -286, -717, -301, 0.201, 'Demirchyan 40'],
  [82681538, 'Proshyan 2', 'Պռոշյան 2', -905, -695, -922, -729, 0.15],
  [542284848, 'Tsitron bakery', 'Պռոշյան 17', -941, -449, -936, -452, 0.026, 'Proshyan 17|Golden Bakery'],
  [
    542284849,
    'Khorovats',
    'Պռոշյան 21',
    -933.824,
    -429.481,
    -931.638,
    -430.76,
    -0.069,
    'Proshyan 21|Barbecue|BBQ',
  ],
  [563601579, 'Down to Kond', 'Պռոշյան 42', -887, -315, -906, -309, 0.137, 'Proshyan 42'],
  [
    1047606733,
    'Dave Hotel',
    'Դեյվ Հոթել Երևան',
    -905.07,
    -635.81,
    -941.15,
    -638.2,
    0.308,
    'Proshyan 4|Dave Hotel Yerevan',
  ],
  [82681447, 'Sose 1', 'Սոսեի 1', -1265.1, -988.28, -1212.2, -1012.6, 0.356],
  [168360101, 'Sose 28/2', 'Սոսեի 28/2', -995.32, -1106.74, -977.7, -1075.35, 0.35],
  [608374225, 'Ler Kamsari 7A', 'Լեռ Կամսարի 7Ա', -1054.98, -876.09, -1056.7, -889.5, 0.254],
  [608374227, 'Ler Kamsari 9', 'Լեռ Կամսարի 9', -1028.6, -875.6, -1027.5, -886.55, 0.267],
  [608374229, 'Ler Kamsari 12/1', 'Լեռ Կամսարի 12/1', -984.16, -872.88, -989.3, -884.45, 0.219],
  [
    476156770,
    'Coffee corner',
    'Լեռ Կամսարի 16',
    -939.7,
    -871.77,
    -935.05,
    -884.75,
    0.135,
    'Ler Kamsari 16|Coffee House Prime|202°F',
  ],
  [476156769, 'Ler Kamsari 18', 'Լեռ Կամսարի 18', -860.23, -919.81, -850.75, -913.85, 0.123],
  [666524341, 'Ler Kamsari 28', 'Լեռ Կամսարի 28', -844.28, -971.01, -831.3, -971.8, 0.101],
  [1337819856, 'Antarayin wash', 'Ավտոլվացում', -841.43, -1087.6, -853.45, -1092.55, 0.127, 'Car wash'],
  [
    1002676386,
    'Corner grocer',
    'Լեռ Կամսարի 30',
    -837.01,
    -1114.57,
    -822.85,
    -1111.6,
    -0.034,
    'Ler Kamsari 30|Մթերք',
  ],
  [168360058, 'Ler Kamsari 30/2', 'Լեռ Կամսարի 30/2', -786.3, -1160.38, -768.7, -1126.7, 0.27],
  [168360065, 'Ler Kamsari 52/2', 'Լեռ Կամսարի 52/2', -742.96, -1205.06, -766.3, -1235.9, 0.41],
  [168360041, 'Ler Kamsari 40', 'Լեռ Կամսարի 40', -696.16, -1308.59, -687.9, -1315.85, 0.295],
  [463868278, 'Gevorg Emin 7', 'Գևորգ Էմինի 7', -479.27, -1094.28, -483, -1079.75, -0.034],
  [775356320, 'Gevorg Emin 8', 'Գևորգ Էմինի 8', -542, -1107, -534.3, -1080.8, 0.296],
  [945981875, 'Azgaldyan 4', 'Լեոնիդ Ազգալդյանի 4', -321.4, -1287.71, -332.9, -1326.7, 0.321],
  [471190331, 'Frik 21', 'Ֆրիկի 21', -828.2, -131.45, -849.95, -134.75, 0.319],
  [82683536, 'Frik 16', 'Ֆրիկի 16', -831.6, -89.77, -853.25, -95.5, 0.38],
  [49773082, 'Frik 10', 'Ֆրիկի 10', -870.08, -69.56, -844.1, -66.85, 0.22],
  [471194099, 'Kozerni 16', 'Հովհաննես Կոզեռնի 16', -925.18, -76.11, -926.95, -65.25, 0.229],
  [48360256, 'Kond belfry', 'Սուրբ Հովհաննես', -994, -54, -970, -38, 0.29, 'Kond church|Saint Hovhannes'],
  [991108699, 'India 13/1', 'Հնդկաստանի 13/1', -1373.49, 49.71, -1372.45, 36.75, 0.252],
  [991108697, 'India 7/1', 'Հնդկաստանի 7/1', -1435.13, 88.26, -1441.65, 82.05, 0.323],
  [1047606733, 'Dave entrance', 'Պռոշյան 4', -932.4, -635.9, -941.15, -638.2, 0.218],
  [608374225, 'Kamsari lane', 'Լեռ Կամսարի փողոց', -1068, -888.57, -964, -879.86, 0.057],
  [1002676386, 'The shop window', 'Մթերք', -826.8, -1110.6, -822.85, -1111.6, 0.026],
]
for (const [id, name, hy, x, z, tx, tz, pitch, aliases = ''] of corners) {
  const p = { x: x - 6000, z: z + 3000, yaw: Math.atan2(tx - x, z - tz), pitch, visit: true }
  kozern.push({ id, name, hy, ...p, aliases: aliases.split('|').filter(Boolean), walk: [p] })
}
kozern.push(albaStop, ...laneStops)
export function kozernClear(x, z) {
  if (x < -1450 || x > -300 || z < -1360 || z > 110) return false
  for (const [, , , a, b, u, v] of corners) {
    if (Math.abs(x - a) > 69 || Math.abs(z - b) > 69) continue
    const dx = u - a,
      dz = v - b
    const t = Math.max(-0.42, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)))
    if (Math.hypot(x - a - t * dx, z - b - t * dz) < 2.85) return true
  }
  return false
}
