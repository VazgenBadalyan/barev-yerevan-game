import { frame } from './sites.js'
const site = (x, z, yaw) => frame(x - 6000, z + 3000, yaw)
export const president = site(-1150.8, -12, 0.8775)
export const hayasa = site(-1080.1, 580.3, -0.7023)
export const nairi = site(-1365.45, 116.35, -3.1241)
export const school24 = site(-1060.55, 777.9, -2.1299)
export const belfry = site(-974, -39, 1.875)
// The long yellow screen on the northwest pavement. It follows the
// uphill lane rather than the centre of the two carriageways.
export const screen = site(-1056.35, -35.14, -0.7008)
export function screenBays(level) {
  const span = 1.94
  return Array.from({ length: 50 }, (_, i) => {
    const x = (i - 24.5) * span
    const a = screen.world(x - span / 2, 0),
      b = screen.world(x + span / 2, 0)
    const y = Math.max(level(a.x, a.z), level(b.x, b.z))
    return { x, z: 0, w: span / 2, d: 0.22, y, top: y + 2.44 }
  })
}
export const belfryId = 48360256
export const deckY = 10.46
// Flatten only the terrace in the sampled relief grid. Both tyres and
// walkers use that grid, including on the slope towards Dzorapi.
export function terraceRelief(grid) {
  const rows = grid.rows.map((row, j) => {
    const z = grid.z0 + j * grid.cell
    if (z < -65 || z > 56) return row
    return row.map((cm, i) => {
      const x = grid.x0 + i * grid.cell
      if (x < -1210 || x > -1090) return cm
      const q = president.local(x - 6000, z + 3000)
      const d = Math.hypot(Math.max(0, Math.abs(q.x - 6) - 19.25), Math.max(0, Math.abs(q.z - 15) - 21.65))
      const a = Math.min(1, d / 11)
      return Math.round(100 * deckY + (cm - 100 * deckY) * a * a * (3 - 2 * a))
    })
  })
  return { ...grid, rows }
}
export const loungeX = [-2.38, 0.65, 3.68, 6.71, 9.74, 12.77, 15.8]
export const sunshades = [-0.99, 5.1, 11.25, 17.49]
export const hotelPool = { x: 6.25, z: 15.85, w: 15.56, d: 9.81 }
export const parishStones = [
  [-5.16, 5.85],
  [-7.26, 5.85],
  [5.91, 7.19],
  [7.896, 7.19],
]
function obstruction(x, z, w, d, top) {
  return { x, z, w: w / 2, d: d / 2, y: 0, top }
}
export const hotelObstacles = [
  obstruction(hotelPool.x, hotelPool.z, hotelPool.w, hotelPool.d, deckY + 0.435),
  obstruction(14.32, 21.19, 3.585, 3.11, deckY + 0.435),
  ...[1.22, 6.834].map((x) => obstruction(x, 3.621, 2.393, 1.64, deckY + 1.1)),
  ...loungeX.map((x) => obstruction(x, 25.18, 0.84, 2.28, deckY + 0.841)),
  ...sunshades.map((x) => obstruction(x, 24.511, 0.12, 0.12, deckY + 2.37)),
  ...[-1.9, 1.9].map((u) => obstruction(-8.83 + u, 1.84, 0.28, 0.28, deckY + 3.414)),
]
export const parishObstacles = [
  obstruction(0, -14.52, 18.54, 26.24, 40),
  obstruction(0, -12.81, 23.74, 7.61, 36),
  ...[-1, 1].flatMap((s) =>
    [-1, 1].map((t) => obstruction(-0.294 + 2.295 * s, 4.68 + 2.264 * t, 1.084, 1.128, 27)),
  ),
  ...parishStones.map(([x, z]) => obstruction(x, z, 1.57, 0.882, 21.85)),
]
export function inBelfry(p) {
  if (p.x < -6984 || p.x > -6972 || p.z < 2954 || p.z > 2966) return false
  const { x, z } = belfry.local(p.x, p.z)
  return Math.abs(x + 0.294) < 1.717 && z > -0.361 && z < 8.185
}
export function onTerrace(p) {
  if (p.x < -7190 || p.x > -7132 || p.z < 2969 || p.z > 3036) return false
  const q = president.local(p.x, p.z)
  return Math.abs(q.x - 6) < 14.48 && q.z > 0 && q.z < 28.95
}
export function lookoutLift(p) {
  if (!onTerrace(p)) return false
  const a = president.local(p.x, p.z)
  return Math.abs(a.x - 15.4) < 2.576 && a.z < 4.82
}
export function onHayasaSteps(x, z) {
  if (x < -7084 || x > -7074 || z < 3576 || z > 3586) return
  const a = hayasa.local(x, z)
  if (a.z < 0) return
  const r = Math.hypot(Math.max(0, Math.abs(a.x) - 1.134), a.z)
  if (r > 2.266) return
  return 0.144 * (6 - Math.min(5, Math.max(0, Math.ceil((r - 0.793) / 0.295))))
}

function view(id, name, hy, p, target, pitch, aliases = []) {
  const a = { ...p, visit: true, yaw: Math.atan2(target.x - p.x, p.z - target.z), pitch }
  return { id, name, hy, aliases, ...a, lookout: a, walk: [a] }
}
const point = (x, z) => ({ x: x - 6000, z: z + 3000 })
const stop = (id, name, hy, x, z, a, b, pitch, ...aliases) =>
  view(id, name, hy, point(x, z), point(a, b), pitch, aliases)
export const presidentVisit = view(
  129960642,
  'President Hotel',
  'Պրեզիդենտ հյուրանոց',
  president.world(-4.5, 24.5),
  president.world(5.1, 0.7),
  0.102,
  ['Hrazdan Hotel', 'Dzorapi 72', 'Հրազդան հյուրանոց'],
)
export const hotelLift = view(
  371641771,
  'Hotel panorama',
  'Հրազդանի համայնապատկեր',
  president.world(15.46, 3.86),
  president.world(15.46, 0),
  0.029,
  ['President Hotel rooftop'],
)
export const bellVisit = view(
  belfryId,
  'Under the bells',
  'Զանգակատան տակ',
  belfry.world(-0.294, 22),
  belfry.world(-0.294, 0),
  0.357,
  ['Saint Hovhannes bells', 'Kond bells'],
)
export const hayasaVisit = view(
  1010865543,
  'Hayasa Hotel',
  'Հայասա հյուրանոց',
  hayasa.world(0, 4.46),
  hayasa.origin,
  0.098,
  ['Leo 54', 'Hotel Hayasa'],
)
function lookout(site, x, z, height, caption) {
  return { ...site, card: { ...point(x, z), height, caption } }
}
export const hillLookouts = [
  lookout(
    stop(1138237147, 'Paronyan screen', 'Պարոնյանի ցանկապատ', -1038, -45, -1058, -33, 0.039, 'Yellow wall'),
    -1056,
    -34.2,
    2.68,
    'Follow the yellow concrete screen along Paronyan. Each flared section turns upside down beside the next. Turn around here for the church of Saint Hovhannes.',
  ),
  lookout(
    stop(991108742, 'Rustaveli shop', 'Ռուսթավելիի խանութ', -1308, 213, -1296, 231, 0.09, 'Rustaveli 17/9'),
    -1299.9,
    226.75,
    4.28,
    'Look above the glass shop windows at 17/9. A narrow blue doorway divides the frontage and an enclosed extension fills the space under the lower eave.',
  ),
  lookout(
    stop(424288451, 'Garden roof', 'Այգու տանիք', -1259, -17, -1279, -43, 0.091),
    -1270.2,
    -31.1,
    4.49,
    'Find the long pale roof among the trees above the gorge. Its shape comes from the aerial view. The steel posts and high windows are a reconstruction.',
  ),
]
export const westVisits = [
  bellVisit,
  presidentVisit,
  hotelLift,
  view(129960642, 'Poolside', 'Լողավազան', president.world(-4.5, 19), president.world(6, 15), -0.113),
  view(
    129960642,
    'Dzorapi tower',
    'Ձորափի աշտարակ',
    president.world(17.25, 20.11),
    president.world(-7.75, 0.3),
    0.47,
  ),
  stop(1303482091, 'Paronyan 42', 'Պարոնյան 42', -1049, -35.31, -1032, -16, 0.493, 'Hakob Paronyan 42'),
  stop(537464079, 'Dzorapi 70/1', 'Ձորափի 70/1', -1249.92, 52.91, -1233, 79, 0.206),
  stop(
    48360255,
    'Nairi Medical Center',
    'Նաիրի ԲԿ',
    -1359.54,
    64.7,
    -1365,
    116,
    0.27,
    'Nairi',
    'Paronyan 21',
    'Hakob Paronyan 21',
  ),
  stop(119497690, 'Dzorapi bend', 'Ձորափի ոլորան', -1546.82, 399.51, -1502, 382, 0.533, 'Dzorapi 40/1'),
  stop(424279797, 'Dzoraberd', 'Ձորաբերդ', -1434.75, 468.94, -1439, 482, 0.137, 'Dzorapi 19/4'),
  stop(98621080, 'Paronyan 28', 'Պարոնյան 28', -1360.79, 426.96, -1335, 453, 0.363, 'Hakob Paronyan 28'),
  stop(218635820, 'Paronyan 18', 'Պարոնյան 18', -1206.8, 608.28, -1217, 584, 0.16, 'Hakob Paronyan 18'),
  stop(474442403, 'Tavern frontage', 'Պանդոկ Երևան', -1091.39, 672.69, -1114, 696, 0.17, 'Paronyan 7'),
  stop(
    218635814,
    'School No. 24',
    'Թիվ 24 դպրոց',
    -1029.15,
    764.45,
    -1061,
    778,
    0.107,
    'Spandaryan School',
    'Paronyan 3',
  ),
  hayasaVisit,
  stop(1010865543, 'Along Leo', 'Լեոյի փողոց', -1036.5, 572.23, -1080.1, 580.3, 0.218),
  stop(220740483, 'Leo 12', 'Լեո 12', -1112.67, 564.31, -1116, 590, 0.235),
  stop(380061646, 'Leo 22', 'Լեո 22', -891.46, 452.03, -905, 436, 0.183),
  stop(603463835, 'Leo tower', 'Լեո 1', -942.94, 470.98, -907, 471, 0.443, 'Leo 1'),
]
bellVisit.guide = 'Walk beneath the bell tower · E to listen'
hotelLift.guide = 'E for a view from the top of the tower'
const trees = (site, rows) =>
  rows.map(([x, z, h, k]) => {
    const p = site.world(x, z)
    return [p.x + 6000, p.z - 3000, h, k]
  })
export const westPlanting = [
  // Mature canopies at 16, the Tavern and the recessed end of 15/1.
  [-1195.12, 595.71, 10, 1],
  [-1182.72, 600.23, 10, 1],
  [-1168.17, 605.84, 8, 1],
  [-1090.29, 728.17, 9, 1],
  [-1095.13, 720.58, 10, 1],
  [-1104.26, 706.24, 8, 1],
  [-1108.02, 700.34, 9, 1],
  [-1125.22, 673.35, 8, 1],
  [-1129.52, 666.6, 10, 1],
  [-1133.82, 659.86, 8, 1],
  [-1296.13, 586.89, 8, 1],
  // Shaded school frontage and apartment bays from Mashtots to the bend.
  [-1097.36, 663.93, 8, 1],
  [-1017.19, 772.29, 7, 1],
  [-1011.99, 783.19, 9, 1],
  [-1006.13, 792.5, 7, 1],
  [-1048.48, 790.4, 8, 1],
  [-1053.79, 781.92, 8, 1],
  [-1060.68, 770.9, 9, 1],
  [-1067.05, 760.73, 7, 1],
  [-1025.22, 827.87, 8, 1],
  [-1035.66, 810.82, 8, 1],
  [-1223.05, 601.45, 8, 1],
  [-1238.05, 595.88, 6, 1],
  [-1212.29, 605.6, 7, 1],
  [-1258.72, 588.73, 7, 1],
  // Paronyan street trees, grouped by frontage. Leave the shop doors
  // and the gaps around the two bus shelters open.
  [-1188.67, 76.46, 7.1, 1],
  [-1183.55, 71.68, 7.3, 1],
  [-1175.51, 64.18, 9, 1],
  [-1230.43, 108.45, 7.7, 1],
  [-1223.02, 100.32, 6, 1],
  [-1211.57, 87.76, 8.6, 1],
  [-1202.13, 77.41, 6.6, 1],
  [-1333.71, 239.39, 8.3, 1],
  [-1323.04, 226.15, 6.4, 1],
  [-1304.23, 202.79, 7.1, 1],
  [-1277.88, 170.07, 8.1, 1],
  [-1267.85, 157.61, 8.4, 1],
  [-1344.65, 257.34, 8.7, 1],
  [-1348.4, 267.47, 6.4, 1],
  [-1357.69, 331.07, 7.47, 1],
  [-1357.06, 325.3, 7.3, 1],
  [-1356.07, 320.97, 4.91, 3],
  [-1354.79, 304.63, 5.5, 1],
  [-1384.32, 385.34, 6.7, 1],
  [-1375.27, 394.94, 7.6, 1],
  [-1250.33, 174.16, 6.9, 1],
  [-1241.78, 164.11, 7.2, 1],
  [-1253.61, 188.14, 7, 1],
  [-1260.14, 196.87, 6.4, 1],
  [-1279.6, 213.85, 6, 1],
  [-1281.96, 217.8, 4.1, 1],
  [-1287.91, 227.75, 5.5, 1],
  [-1335.98, 371.16, 7.7, 1],
  // Canopy around the long roof and the path, leaving the court open.
  [-1299, -53, 8.4, 2],
  [-1295, -43, 9.8, 1],
  [-1290, -35, 6.7, 1],
  [-1280, -24, 8.9, 2],
  [-1271, -18, 7.9, 1],
  [-1262, -24, 10.2, 1],
  [-1256, -38, 9.4, 2],
  [-1264, -52, 8.4, 1],
  [-1269, -61, 8.2, 1],
  [-1286, -66, 7.7, 2],
  [-1303, -40, 5.5, 1],
  ...trees(screen, [
    [-46, -3.5, 5.4, 1],
    [-38, -5, 7.2, 2],
    [20, -3.6, 4.8, 1],
    [32, -5, 7.2, 1],
    [42, -3.7, 6.9, 2],
  ]),
  ...trees(president, [
    [-3.83, 2.24, 8.43, 1],
    [3.29, 2.33, 9.16, 2],
    [9.41, 2.29, 7.83, 1],
    [21.1, 2.4, 7.52, 2],
    [-11.88, 4, 7.51, 2],
    [-11.47, 9.22, 8.93, 1],
    [-10.34, 15.36, 8.64, 1],
    [-9.71, 22.13, 7.93, 1],
    [-9.37, 25.79, 8.12, 2],
    [21.78, 11.14, 7.94, 1],
    [21.33, 18.44, 6.58, 2],
    [20.79, 23.1, 8.97, 1],
    [21, 28.33, 9.09, 2],
  ]),
  ...trees(belfry, [
    [-9.3, 3.11, 6.43, 3],
    [-7.93, 1.39, 8.45, 3],
    [-6.41, 3.6, 4.83, 3],
    [6.21, 3.74, 5.67, 3],
    [8.2, 4.9, 6.43, 3],
    [8.42, 11.16, 6.12, 2],
  ]),
  ...trees(nairi, [
    [-23.16, 9.27, 8.33, 1],
    [-16.41, 10.42, 7.41, 1],
    [-17.99, 18.95, 8.69, 2],
    [16.53, 9.58, 7.53, 1],
    [11.16, 18.59, 7.98, 1],
    [21.79, 16.54, 6.74, 2],
  ]),
]
export function westReserve(x, z) {
  if (x > -1198 && x < -1111 && z > -45 && z < 41) {
    const q = president.local(x - 6000, z + 3000)
    return q.x > -15 && q.x < 25 && q.z > -1 && q.z < 33
  }
  return (
    (x > -999 && x < -940 && z > -61 && z < -23) ||
    (x > -1395 && x < -1333 && z > 66 && z < 117) ||
    (x > -1097 && x < -1055 && z > 561 && z < 603)
  )
}

// Local pavement and courtyard routes. Keep the middle of the entrance
// clear for approaching the bell and for stepping out of the lift.
const streetGrid = site(0, 0, 0)
export const westResidents = [
  [streetGrid, 2, -1021.99, -30.4, -1047.7, -8.15, 1.08],
  [streetGrid, 4, -1189.53, 74.8, -1175.64, 61.84, 0.96],
  [streetGrid, 1, -1227.69, 109.6, -1202.09, 81.51, 1.18],
  [streetGrid, 0, -1304.35, 205.9, -1287.41, 184.87, 1.04],
  [streetGrid, 6, -1358.78, 329.94, -1356.37, 308.07, 0.86],
  [streetGrid, 5, -1348.12, 270.45, -1343.6, 258.27, 0.91],
  [president, 3, -5, 5.48, 16, 5.48, 1.13],
  [president, 4, 17.87, 6.8, 17.87, 22.1, 0.82],
  [president, 0, -5.85, 6.19, -5.85, 18.28, 0.94],
  [belfry, 5, 2.52, 10.11, 2.52, 18.9, 0.69],
  [belfry, 2, -4.17, 15.8, -4.17, 10.45, 0.74],
  [nairi, 6, 2.81, 6.2, 2.81, 39, 1.12],
  [nairi, 1, -7.34, 36.95, -7.34, 5.2, 1.22],
  [nairi, 3, -19, 6.47, 16, 6.47, 0.93],
  [school24, 5, -17, 2.43, 16, 2.43, 1.21],
]
