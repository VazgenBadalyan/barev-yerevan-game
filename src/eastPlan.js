import { practice } from './academyPlan.js'
import { upperStops } from './nalbandyanPlan.js'
import { squareStops } from './sakharovPlan.js'
import { frame } from './sites.js'
import { metroStops } from './metroCourt.js'
export const eastSites = [
  [
    'gov',
    31855154,
    'Government House 3',
    'Կառավարական տուն №3',
    136.3,
    718.55,
    1.03,
    58,
    698,
    0.126,
    28.5,
    'Government Building No 3|4 Nalbandyan',
  ],
  [
    'ani',
    18215828,
    'Ani Grand Hotel',
    'Անի Գրանդ',
    222.95,
    788.45,
    1.04,
    196.22,
    804.14,
    0.323,
    33.3,
    '65 Hanrapetutyan|Ani Grand',
  ],
  [
    'europe',
    33046056,
    'Europe Hotel',
    'Եվրոպա հյուրանոց',
    9.9,
    974.75,
    2.63,
    7.024,
    961.456,
    0.179,
    13.8,
    'Europa|38 Hanrapetutyan',
  ],
  [
    'messier',
    498264543,
    'Messier 53',
    'Մեսիե 53',
    536.05,
    1108.1,
    -0.83,
    555.24,
    1125.65,
    0.145,
    12.7,
    'Messier Hotel|15/4 Vardanants',
  ],
  [
    'university',
    31823594,
    'State University',
    'Երևանի պետական համալսարան',
    941,
    357,
    1.55,
    902.01,
    357.81,
    0.176,
    21.64,
    'YSU|Yerevan State University|1 Alek Manukyan|ԵՊՀ',
  ],
  [
    'stadium',
    9096980,
    'Republican Stadium',
    'Հանրապետական մարզադաշտ',
    827.85,
    1469.1,
    1.33,
    790.22,
    1478.34,
    0.133,
    12.8,
    'Vazgen Sargsyan|Football stadium|Vardanants 65',
  ],
  [
    'fa',
    31853524,
    'Football Federation',
    'Հայաստանի ֆուտբոլի ֆեդերացիա',
    529.9,
    967.1,
    -0.95,
    541.29,
    975.24,
    0.21,
    13.8,
    'FFA|27 Khanjyan|ՀՖՖ',
  ],
  [
    'school',
    678730206,
    'School No. 114',
    'Խաչիկ Դաշտենցի անվան դպրոց',
    454.1,
    657.55,
    -0.52,
    464.29,
    679.37,
    0.14,
    13.8,
    'Khachik Dashtents|Hanrapetutyan 73|School 114',
  ],
  [
    '71',
    31857026,
    'School No. 71',
    'Հ. 71 դպրոց',
    493.95,
    740.85,
    2.63,
    482.2,
    719.92,
    0.142,
    13.8,
    'School 71|Hanrapetutyan 74|Nelson Stepanyan',
  ],
].map(([key, id, name, hy, x, z, angle, u, v, pitch, height, aliases]) => ({
  key,
  id,
  name,
  hy,
  x,
  z,
  angle,
  u,
  v,
  pitch,
  height,
  aliases,
}))
const europe = eastSites.find((q) => q.key === 'europe')
europe.tx = 17.74
europe.tz = 970.36
export const eastSteps = [
  ['school', 7.56, 1.45, 0.632, 4, 0.38],
  ['71', 7.56, 1.45, 0.632, 4, 0.38],
  ['university', 29.77, 2.29, 1.28, 8, 0.456],
  ['ani', 9.72, 3.19, 0.311, 2, 0.38],
  ...[-1, 0, 1].map((k) => ['gov', 5.37, 1.16, 0.59, 4, 0.38, (k * 74.79 * 6) / 13]),
].map(([name, w, z, top, n, d, u = 0]) => {
  const q = eastSites.find((q) => q.key === name)
  return [q.x, q.z, q.angle, w, z, 0, top, n, d, u]
})
export const eastHeights = new Map(eastSites.map((q) => [q.id, q.height]))

// Coordinates at the wall, camera on the pavement. Menu and prices are for the game.
export const eastShops = [
  [
    'kav',
    217810463,
    'Caucasus Tavern',
    'Կովկաս',
    667.3,
    611.8,
    2.6,
    6.3,
    658.92,
    597.88,
    [
      ['Lamb kebab', 1600, 77],
      ['Tarragon soda', 500, 22],
    ],
  ],
  [
    'imp',
    217841338,
    'Impresso',
    'Իմպրեսո',
    237.3,
    679.9,
    0.99,
    5.5,
    234.58,
    681.68,
    [
      ['Double espresso', 650, 29],
      ['Apricot pastry', 770, 34],
    ],
  ],
  [
    'lag',
    217810452,
    'Lagonid',
    'Լագոնիդ',
    629.7,
    196,
    -0.67,
    8.7,
    634.67,
    202.27,
    [
      ['Falafel wrap', 1100, 57],
      ['Hummus', 950, 42],
    ],
  ],
  [
    'may',
    217810445,
    'Mayrig',
    'Մայրիկ',
    574,
    240.4,
    -2.28,
    5.5,
    581.59,
    233.89,
    [
      ['Manti', 1500, 70],
      ['Sour cherry juice', 650, 30],
    ],
  ],
  [
    'old',
    31663183,
    'Old Friends Tavern',
    'Հին ընկերներ',
    32,
    946.4,
    -0.52,
    6.3,
    38.58,
    957.9,
    [
      ['Potato wedges', 740, 36],
      ['Grilled vegetables', 900, 43],
    ],
  ],
  [
    'ank',
    360172407,
    'Ankyun',
    'Անկյուն',
    216.9,
    686.3,
    -2.09,
    9.5,
    232.31,
    677.49,
    [
      ['Pasta with basil', 1250, 62],
      ['Tiramisu', 950, 46],
    ],
  ],
  [
    'art',
    473403656,
    'Art Lunch',
    'Արտ Լանչ',
    296.7,
    477.6,
    -0.68,
    9.5,
    300.32,
    482.07,
    [
      ['Spas', 650, 35],
      ['Chicken and rice', 1200, 59],
    ],
  ],
  [
    'bread',
    1005602959,
    'Bread and Meat',
    'Հաց ու միս',
    356.4,
    1164,
    0.96,
    7.2,
    346.57,
    1170.88,
    [
      ['Beef sandwich', 1350, 66],
      ['Tan', 400, 21],
    ],
  ],
  [
    'mar',
    472396560,
    'Old Marani',
    'Հին Մառան',
    836.7,
    741.5,
    1.83,
    7.9,
    830.42,
    739.83,
    [
      ['Khachapuri', 1250, 66],
      ['Pear lemonade', 620, 31],
    ],
  ],
  [
    'bul',
    544115992,
    'Bulkin Dom',
    'Բուլկին Դոմ',
    1038.9,
    66.6,
    1.22,
    9.5,
    1036.08,
    67.63,
    [
      ['Poppy seed bun', 470, 26],
      ['Cinnamon roll', 590, 31],
    ],
  ],
  [
    'inn',
    1508192628,
    'Coffee Inn',
    'Քոֆի Ին',
    649.9,
    1105.8,
    -0.98,
    7.9,
    652.6,
    1107.61,
    [
      ['Iced latte', 870, 38],
      ['Walnut cookie', 490, 24],
    ],
  ],
  [
    'bali',
    472396560,
    'Little Bali',
    'Փոքր Բալի',
    821.6,
    796.5,
    1.85,
    7.1,
    814.87,
    794.57,
    [
      ['Mango smoothie', 920, 46],
      ['Rice bowl', 1210, 60],
    ],
  ],
  [
    'spot',
    174010335,
    'Kaffe Spot',
    'Կաֆե Սփոթ',
    1041.2,
    398.5,
    2.63,
    8.7,
    1040.17,
    386.46,
    [
      ['Cappuccino', 780, 36],
      ['Carrot cake', 830, 44],
    ],
  ],
].map(([key, id, name, hy, x, z, angle, width, u, v, items]) => ({
  key,
  id,
  name,
  hy,
  x,
  z,
  angle,
  width,
  u,
  v,
  items,
  west: true,
}))

const arena = eastSites.find((q) => q.key === 'stadium')
export const stadiumId = arena.id
export const stadiumSite = frame(arena.x - 6000, arena.z + 3000, arena.angle)
// Share sector division between bowl geometry and collision. X along the touchline.
export const stadiumWalls = []
export const sectors = []
const end = (s, a, r) => [s * 47 + r * Math.cos(a), -80 + r * Math.sin(a)]
// The service drive runs closer to the north goal. Compress only the
// back of those rows so the first row and the running track stay true.
function section(A, B) {
  const taper = (fn) => (r) => {
    const [x] = fn(r)
    return fn(r - Math.max(0, r - 46) * 0.155 * Math.min(1, Math.max(0, (-x - 64) / 33)))
  }
  const at = taper(A),
    bt = taper(B)

  const [x, z] = at(57),
    [u, v] = bt(57)
  const angle = Math.atan2(v - z, u - x)
  const wall = {
    x: (x + u) / 2,
    z: (z + v) / 2,
    w: (Math.hypot(u - x, v - z) / 2) * 1.23,
    d: Math.hypot(at(68.95)[0] - x, at(68.95)[1] - z),
    y: 0,
    top: 13,
    angle,
  }
  stadiumWalls.push(wall)
  sectors.push({ at, bt })
}
for (const s of [-1, 1]) {
  for (let j = 0; j < 32; j++) {
    const a = Math.PI * (j / 32 - s * 0.5),
      b = a + Math.PI / 32
    section(
      (r) => end(s, a, r),
      (r) => end(s, b, r),
    )
  }
  for (let j = 0; j < 10; j++) {
    if (s === 1 && (j === 4 || j === 5)) {
      section(
        (r) => [j === 4 ? -9.4 : 4.7, -80 + s * r],
        (r) => [j === 4 ? -4.7 : 9.4, -80 + s * r],
      )
    } else
      section(
        (r) => [47 * (j / 5 - 1), -80 + s * r],
        (r) => [47 * ((j + 1) / 5 - 1), -80 + s * r],
      )
  }
  stadiumWalls.push({ x: s * 37.35, z: -9, w: 32.65, d: 9, y: 0, top: 13 })
}
export const onPitch = (x, z) => {
  const p = stadiumSite.local(x, z)
  return Math.abs(p.x) < 52.6 && Math.abs(p.z + 80) < 34.1
}
export function easternStops(pins, east, south) {
  const sites = new Map(eastSites.map((q) => [q.key, pins.find((p) => p.id === q.id)]))
  for (const q of eastShops) {
    const { id, name, hy } = q
    const x = east + q.u,
      z = south + q.v
    const door = frame(east + q.x, south + q.z, q.angle).world(0, 1.44)
    const pose = { x, z, yaw: Math.atan2(door.x - x, z - door.z), pitch: 0.117, visit: true }
    sites.set(q.key, {
      x,
      z,
      id,
      name,
      hy,
      viaView: q.key === 'spot',
      walk: [pose],
      entrance: { ...pose, ...door },
      cafe: {
        ...door,
        name,
        district: q.x > 705 ? 'ՀԱՄԱԼՍԱՐԱՆ' : q.z > 865 ? 'ԽԱՆՋՅԱՆ' : 'ԿԵՆՏՐՈՆ',
        items: q.items,
      },
    })
  }
  const get = (...keys) => keys.map((k) => sites.get(k))
  const start = { ...stadiumSite.world(0, 38.75), visit: true, yaw: stadiumSite.angle, pitch: 0.042 }
  const pitch = {
    ...stadiumSite.world(0, -80),
    visit: true,
    yaw: stadiumSite.angle + Math.PI / 2,
    pitch: 0.021,
  }
  const game = {
    ...pitch,
    name: 'Centre circle',
    hy: 'Դաշտի կենտրոն',
    curb: start,
    tour: 'Walk onto pitch',
    lookout: start,
    walk: [start, stadiumSite.world(0, 0), stadiumSite.world(0, -39), pitch],
  }
  const mark = stadiumSite.world(40.72, -80)
  const penalty = {
    ...mark,
    name: 'Penalty spot',
    hy: 'Տասնմեկ մետրանոց',
    curb: start,
    walk: [
      ...game.walk.slice(0, -1),
      stadiumSite.world(33, -77),
      { ...mark, visit: true, yaw: stadiumSite.angle + Math.PI / 2, pitch: -0.061 },
    ],
  }
  return {
    nalbandyan: [
      ...metroStops(),
      ...squareStops,
      ...upperStops,
      ...get('gov', 'ani', 'imp', 'ank', 'art', 'may', 'lag', 'school', '71', 'kav', 'old', 'europe'),
    ],
    campus: [
      ...get('university', 'spot', 'bul', 'mar', 'bali', 'fa', 'messier', 'inn', 'bread', 'stadium'),
      game,
      penalty,
      practice,
    ],
  }
}
const views = [...eastSites, ...eastShops]
export function eastClear(x, z) {
  if (x < -28 || x > 1100 || z < 25 || z > 1601) return false
  if (z > 1311) {
    const p = stadiumSite.local(x - 6000, z + 3000)
    if (
      Math.hypot(Math.max(0, Math.abs(p.x) - 47), p.z + 80) < 72 ||
      (Math.abs(p.x) < 71 && Math.abs(p.z + 9) < 10)
    )
      return true
  }
  return views.some((q) => {
    const dx = q.x - q.u,
      dz = q.z - q.v,
      t = Math.min(1, Math.max(-0.26, ((x - q.u) * dx + (z - q.v) * dz) / (dx * dx + dz * dz)))
    return (
      Math.hypot(x - q.u - t * dx, z - q.v - t * dz) < (q.key === 'university' ? 12 : q.height ? 5 : 3.32)
    )
  })
}
