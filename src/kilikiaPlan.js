import { isakovStops } from './noragyughPlan.js'
import { frame } from './sites.js'
export const terminalId = 533185515
export const terminal = frame(-8054.75, 4409.2, Math.atan2(-15.8, 19.7))
export const alexId = 402034224
export const alex = frame(-7723.2, 4482.05, -2.32)
const wall = (x, z, width, length, top = 7) => ({ x, z, w: width / 2, d: length / 2, y: 0, top })
export const coaches = [
  [-15.77, 9.88, 0xf0e9d8],
  [16.15, 14.39, 0x33618a],
]
export const rows = [-12, -17, -22]
export const panes = [-2, -1, 0, 1, 2]
export const leaf = 1.28
export const sides = [-1, 1]
export const deskZ = -27.82
export const terminalWalls = [
  wall(0, -40.17, 24.26, 16.23, 11.64),
  wall(0, -53.04, 20.82, 9.61, 6.9),
  wall(0, -58.14, 11.8, 2.84, 6.9),
  wall(0, deskZ, 13.4, 1.063, 1.19),
  wall(0, -30.46, 13.1, 4.5, 1.119),
  { ...wall(0, -3.3, 6.52, 0.32, 6), carsOnly: true },
  ...sides.flatMap((k) => [
    wall(k * 12.24, -24, 0.525, 47.95),
    wall(k * 9.66, -1.78, 5.57, 3.57),
    wall(k * 5.03, -3.29, 3.67, 0.22),
    wall(k * 3.196, -3.29, 0.148, 0.24, 3.36),
    ...rows.map((z) => wall(k * 6.72, z, 5.47, 0.778, 0.952)),
  ]),
  ...sides.map((k) => wall(2 * leaf * k, -3.29, 1.13, 0.192, 2.55)),
  ...[-1.5, -0.5, 0.5, 1.5].map((i) => wall(leaf * i, -3.29, 0.106, 0.177, 3.43)),
  wall(9.07, 1.062, 1.18, 1.137, 2.36),
  wall(10.162, 1.063, 0.49, 0.49, 1.076),
  ...coaches.map(([u, v]) => wall(u, v, 2.57, 10.56, 3.41)),
]
// The public archway admits pedestrians only.

export function atDesk(p) {
  if (Math.abs(p.x - terminal.origin.x) > 40 || Math.abs(p.z - terminal.origin.z) > 40) return false
  const q = terminal.local(p.x, p.z)
  return Math.abs(q.x) < 6.41 && q.z > deskZ && q.z < deskZ + 6.38
}
export function inHall(p) {
  if (Math.abs(p.x - terminal.origin.x) > 49 || Math.abs(p.z - terminal.origin.z) > 49) return false
  const q = terminal.local(p.x, p.z)
  return q.z < -0.74 && q.z > -32 && Math.abs(q.x) < (q.z > -3.5 ? 6.81 : 12)
}
// Ease the board into frame on the walk up the aisle. Fade back to the
// player's view when turning away or looking up or down deliberately.
export function hallPitch(p, heading, pitch) {
  const { z } = terminal.local(p.x, p.z)
  const t = Math.min(1, Math.max(0, (-z - 11) / 10))
  const facing = Math.max(0, Math.cos(heading - terminal.angle)) ** 4
  const glance = Math.max(0, Math.min(1, (pitch + 0.46) / 0.44, (0.66 - pitch) / 0.44))
  return pitch + 0.221 * t * t * (3 - 2 * t) * facing * glance
}
const view = (name, hy, x, z, tx, tz, pitch, via = []) => {
  const p = { ...terminal.world(x, z), yaw: terminal.angle + Math.atan2(tx - x, z - tz), pitch, visit: true }
  return { ...p, name, hy, walk: [...via.map(([u, v]) => terminal.world(u, v)), p] }
}
export const busHall = view('Kilikia Station', 'Կիլիկիա ավտոկայան', 0, 32.7, 0, -4, 0.18)
export const stationPin = {
  ...busHall,
  id: terminalId,
  aliases: [
    'Central Bus Station',
    'Kilikia Bus Station',
    'Central station',
    'Yerevan Bus Station',
    'Avtokayan',
    'Կենտրոնական ավտոկայան',
  ],
}
const aisle = [busHall.walk[0], terminal.world(0, 2.53), terminal.world(0, -6.2)]
export const tickets = view('Ticket windows', 'Դրամարկղեր', 0, -22.44, 0, -32, 0.208)
tickets.walk = [...aisle, ...tickets.walk]
tickets.curb = busHall
tickets.shuttle = true
const arrive = {
  ...stationPin,
  tour: 'Enter station',
  lookout: busHall.walk[0],
  curb: busHall,
  walk: tickets.walk,
}
const back = view('Waiting hall', 'Սպասասրահ', 0, -19, 0, 0, 0.258)
back.walk = [...aisle, ...back.walk]
back.curb = busHall
const pos = { x: -7718.34, z: 4472.07, yaw: Math.atan2(-4.86, -9.98), pitch: 0.181, visit: true }
export const hotelPin = {
  name: 'Alex Hotel',
  hy: 'Ալեքս հյուրանոց',
  ...pos,
  id: alexId,
  aliases: ['Hotel Alex', 'Ալեքս Հոթել'],
  walk: [pos],
}
export const kilikia = [
  arrive,
  view('Blue gable', 'Կապույտ ճակտոն', -8, 22.83, 1, -2, 0.232),
  view('Five arches', 'Հինգ կամար', 0, 9.26, 0, -4, 0.232, [[0, 32.7]]),
  back,
  tickets,
  view('Coach bays', 'Կանգառներ', -10.98, 17.85, -15.09, 13.77, 0.038),
  hotelPin,
]
const records = [
  [175223775, 'Noragyugh Street', '24', -1906.58, 1973.79, -1907.2, 1963.45, 0.07],
  [404941402, 'Noragyugh Street', '374', -1995.21, 2012.77, -1988.85, 2010.15, -0.03],
  [561362528, 'Noragyugh Street', '99', -1975.59, 1671.49, -1970.75, 1666.6, -0.03],
  [976035071, 'Noragyugh Street', '70', -1878.44, 1804.52, -1875.75, 1810.85, -0.03],
  [977010361, 'Noragyugh Street', '1', -2074.38, 1928.74, -2069.9, 1939.95, 0.05],
  [989128203, 'Noragyugh Street', '21', -2056.6, 1946.99, -2058.3, 1937.1, -0.03],
  [989128292, 'Noragyugh Street', '127', -1766.85, 1835.75, -1769.85, 1844.45, -0.03],
  [991859884, 'Noragyugh Street', '301', -1659.84, 2070.31, -1661.4, 2064.45, -0.04],
  [561362580, 'Noragyugh Street', '227', -1680.2, 1779.37, -1678.95, 1790.4, 0.06],
  [373722128, 'Ayas Street', '114', -2435.61, 1062.89, -2445.95, 1063.5, 0.07],
  [288274200, 'Lusinyants Street', '2', -1723.35, 841.71, -1730.85, 826.85, 0.15],
  [463058620, 'Lusinyants Street', '33', -1957.22, 1031.91, -1954.35, 1035.45, -0.04],
  [375535478, 'Prague Street', '40', -1936.92, 1104.27, -1941.05, 1092.8, 0.05],
  [404918949, 'Adana Street', '81', -2222.49, 1311.32, -2207.7, 1313.85, 0.05],
  [543650320, 'Budapesht Street', '10', -2066.95, 1297.78, -2061.25, 1288.25, -0.02],
  [404938125, 'Lambron Street', '23', -2131.83, 1158.02, -2138.8, 1148.85, 0.07],
  [462564523, 'Verfel Street', '4', -1872.8, 1200.01, -1877.25, 1203.6, 0.08],
  [543358979, 'Verfel Street', '13', -2032.42, 1011.93, -2022.65, 1003.85, 0.06],
  [462564527, 'Bardzraberd Street', '42', -1933.26, 1286.92, -1942.1, 1274.8, 0.05],
  [543489185, 'Bardzraberd Street', '20', -1745.15, 1132.59, -1751.75, 1123.15, 0.06],
  [220283491, 'Admiral Isakov Avenue', '4/2', -1983.19, 1338.82, -1971.65, 1360.55, 0.33],
  [175223790, 'Admiral Isakov Avenue', '2/1', -1795.13, 1297.78, -1805.75, 1284.1, 0.17],
  [175223752, 'Admiral Isakov Avenue', '11', -2178.9, 1723.11, -2187.6, 1712.35, 0.13],
  [367810191, 'Admiral Isakov Avenue', '13/4', -2182.32, 1792.54, -2192.1, 1778.25, 0.17],
  [367810190, 'Admiral Isakov Avenue', '13', -2161.98, 1816.64, -2148.2, 1806.15, 0.17],
  [380709624, 'Amerikyan Street', '109', -2068.43, 2540.15, -2071, 2524.2, 0.16],
  [474650506, 'Amerikyan Street', '84', -1417.58, 1875.66, -1426.3, 1863.45, 0.04],
]

for (const [id, en, num, x, z, u, v, pitch] of records) {
  const name = en.replace(/ (Street|Avenue)$/, '').replace('Admiral Isakov', 'Isakov') + ' ' + num
  const look = { x: x - 6000, z: 3000 + z, yaw: Math.atan2(u - x, z - v), pitch, visit: true }
  kilikia.push({ id, name, ...look, walk: [look] })
}

const coffee = view('Station coffee', 'Սուրճ', 7.91, 6.13, 9.07, 1.2, -0.078)
const entrance = { ...terminal.world(9.07, 2.71), visit: true, yaw: terminal.angle, pitch: -0.13 }
kilikia.push({
  ...coffee,
  entrance,
  viaView: true,
  cafe: {
    ...entrance,
    name: 'Station coffee',
    district: 'ԿԻԼԻԿԻԱ',
    items: [
      ['Black coffee', 250, 22],
      ['Coffee with milk', 350, 32],
    ],
  },
})

// Scenic viewpoints and the lane walk use game names. Surveyed street
// labels remain intact for navigation and address search.
const lanes = [
  ['Ararat bend', 'Արարատի տեսարան', -1767.927, 1991.228, -2.679, 0.004],
  ['Isakov corner', 'Իսակովի անկյուն', -1924.582, 1482.551, 0.368, 0],
  ['Garden gates', 'Այգու դարպասներ', -1772.218, 1714.555, -0.369, -0.003],
  ['Shaded lane', 'Ստվերոտ փողոց', -2052.924, 1639.587, -0.62, -0.012],
  ['Ridge houses', 'Բարձունքի տներ', -1956.803, 1965.313, -1.497, -0.097],
  ['South lane', 'Հարավային նրբանցք', -1990.377, 2105.345, -0.924, -0.006],
]
for (const [name, hy, x, z, yaw, pitch] of lanes) {
  const p = { x: x - 6000, z: z + 3000, visit: true, yaw, pitch: pitch + 0.015 }
  kilikia.push({ ...p, name, hy, walk: [p] })
}
const start = kilikia.find((q) => q.name === 'Noragyugh 24').walk[0]
const finish = kilikia.find((q) => q.name === 'Ararat bend').walk[0]
const bends = [
  [-1909.84, 1968.99],
  [-1940.23, 1967.27],
  [-1948.13, 1960.63],
  [-1947.66, 1953.5],
  [-1940.57, 1931.2],
  [-1935.06, 1921.77],
  [-1926.24, 1898.84],
  [-1922.91, 1894.29],
  [-1918.46, 1890.16],
  [-1907.58, 1888.63],
  [-1899.98, 1885.72],
  [-1887.1, 1885.96],
  [-1875.3, 1887.53],
  [-1857.51, 1887.63],
  [-1841.99, 1890.81],
  [-1808.1, 1892.61],
  [-1796.26, 1894.72],
  [-1787.28, 1898.83],
  [-1773.9, 1906.88],
  [-1766.76, 1929.23],
  [-1764.72, 1937.71],
  [-1759.54, 1948.27],
  [-1759.36, 1952.7],
  [-1759.66, 1960.92],
  [-1760.53, 1969.75],
  [-1762.87, 1979.42],
  [-1765.99, 1990.23],
]
export const ridgeWalk = {
  name: 'Noragyugh to Ararat',
  hy: 'Նորագյուղից դեպի Արարատ',
  tour: 'Walk the ridge',
  curb: start,
  lookout: start,
  ...finish,
  walk: [start, ...bends.map(([x, z]) => ({ x: x - 6000, z: 3000 + z })), finish],
}
kilikia.push(ridgeWalk, ...isakovStops)
