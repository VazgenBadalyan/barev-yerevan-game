import { victory, slope, walkZ } from './gorgePlan.js'

export const riverSites = [
  [
    'ararat',
    49839560,
    'ARARAT Museum',
    'ԱՐԱՐԱՏ թանգարան',
    -1489.85,
    947.6,
    -0.8,
    -1426,
    1011,
    0.19,
    19.3,
    '2 Isakov|Yerevan Brandy Company|Ararat factory',
  ],
  [
    'noy',
    474177532,
    'NOY factory',
    'ՆՈՅ',
    -1190.7,
    1254.15,
    2.35,
    -1212,
    1232,
    0.22,
    16.8,
    '9 Argishti|Noy museum|Yerevan Ararat Wine Brandy Vodka Factory',
  ],
  [
    'tower',
    474177534,
    'NOY tower',
    'ՆՈՅ աշտարակ',
    -968.25,
    1237.95,
    -3.13,
    -1002,
    1208,
    0.417,
    48.6,
    'Wine factory tower',
  ],
  ['viva', 33076789, 'Viva', 'Վիվա', -1083, 1207.9, 0, -1108, 1216, 0.53, 44.3, 'Argishti 4/1|Viva Armenia'],
  [
    'red',
    218006393,
    'Red Bridge Hotel',
    'Կարմիր կամուրջ հյուրանոց',
    -1291.8,
    1414.7,
    -2.79,
    -1277,
    1411,
    0.167,
    9.36,
    'Red Bridge Yerevan|Voskerichneri 8',
  ],
  [
    'tavern',
    376824458,
    'Riverside Tavern',
    'Պանդոկ Երևան գետափին',
    -1421.4,
    1364.65,
    -2.04,
    -1407,
    1360,
    0.113,
    7.31,
    'Tavern Yerevan Riverside|Getapin',
  ],
  [
    'diocese',
    173486180,
    'Araratian Diocese',
    'Արարատյան թեմ',
    -1091.6,
    854.3,
    -0.53,
    -1084,
    868,
    0.217,
    14.7,
    'Prelacy|21 Israyelyan',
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
export const riverWings = [474177533, 474177535]
export const riverHeights = new Map([
  ...riverSites.map((q) => [q.id, q.height]),
  [474177533, 16.8],
  [474177535, 14.9],
])

const homes = [
  [218635808, 'Israyelyan 43', 'Իսրայելյան 43', -1268.9, 638.25, -1297.46, 638.56, 0.32],
  [218635810, 'Israyelyan 37', 'Իսրայելյան 37', -1141.15, 811, -1167.91, 827.81, 0.29],
  [218635815, 'Israyelyan 21', 'Իսրայելյան 21', -1136.65, 857.55, -1152.35, 869.02, 0.22],
  [474442408, 'Israyelyan 41', 'Իսրայելյան 41', -1209.95, 680.9, -1218.4, 666.85, 0.25],
  [474442409, 'Israyelyan 39', 'Իսրայելյան 39', -1176.15, 738.95, -1170.76, 747.75, 0.34],
  [173661041, 'Argishti 7', 'Արգիշտի 7', -915.5, 1234.95, -915.97, 1213.24, 0.2],
  [380062323, 'Argishti 2/1', 'Արգիշտի 2/1', -1011.45, 1178.55, -985.17, 1165.55, 0.31],
  [373722237, 'Voskerichnery 9/1', 'Ոսկերիչների 9/1', -1231.85, 1256.8, -1218.64, 1261.78, 0.25],
  [405059745, 'Tairov 50', 'Թաիրով 50', -1374.85, 1132.5, -1373.07, 1120.03, 0.05],
  [220283498, 'Atenk 1', 'Աթենքի 1', -1674.65, 741.05, -1657, 729, 0.16],
  [82566836, 'Tsagh 18', 'Ծաղ 18', -1013.35, 1119.55, -1006.66, 1129.32, 0.15],
]
const at = (x, z) => ({ x: x - 6000, z: z + 3000 })
const pose = (p, target, pitch) => ({
  ...p,
  yaw: Math.atan2(target.x - p.x, p.z - target.z),
  pitch,
  visit: true,
})
function view(name, hy, x, z, u, v, pitch, aliases = []) {
  const p = pose(at(x, z), at(u, v), pitch)
  return { ...p, name, hy, walk: [p], aliases }
}
// Facade centres and axes follow the mapped walls. Menus and prices are
// fictional, like the tavern by Victory Bridge.
export const diningRow = [
  [
    1515048103,
    'Monte Cristo',
    'Մոնտե Քրիստո',
    -1538.5,
    -510.1,
    -1.94,
    8.63,
    -1520.78,
    -516.96,
    0.207,
    [
      ['Grilled trout', 1720, 92],
      ['Tarragon lemonade', 360, 19],
    ],
  ],
  [
    1515001066,
    'Parvana',
    'Փարվանա',
    -1808.95,
    -479.55,
    -2.13,
    10.6,
    -1797.08,
    -486.98,
    0.241,
    [
      ['Lamb khorovats', 1790, 98],
      ['Tan', 250, 15],
    ],
  ],
  [
    15780165,
    'Versal',
    'Վերսալ',
    -2593.8,
    -693.15,
    2.97,
    7.3,
    -2596.53,
    -708.92,
    0.146,
    [
      ['Grape-leaf tolma', 1240, 72],
      ['Gata', 420, 22],
    ],
  ],
  [
    15780160,
    'Port 88',
    'Պորտ 88',
    -2705,
    -678.35,
    3.06,
    13.8,
    -2706.63,
    -698.28,
    0.227,
    [
      ['Lahmajo', 640, 38],
      ['Cherry compote', 350, 17],
    ],
  ],
]
export const diningHeights = new Map(diningRow.map((r) => [r[0], r[6]]))
export const diningStops = diningRow.map(([id, name, hy, x, z, angle, , u, v, pitch, items]) => {
  const q = view(name, hy, u, v, x, z, pitch, [hy])
  const entrance = pose(at(x - 2.67 * Math.sin(angle), z + 2.67 * Math.cos(angle)), at(x, z), 0.035)
  return { ...q, id, entrance, viaView: true, cafe: { ...entrance, name, district: 'ՀՐԱԶԴԱՆԻ ԿԻՐՃ', items } }
})
export function diningClear(x, z) {
  if (z > -426 || z < -749 || x > -1460 || x < -2760) return false
  return diningRow.some(([, , , u, v, a]) => {
    const dx = x - u,
      dz = z - v
    const offset = dx * Math.cos(a) + dz * Math.sin(a)
    const depth = dz * Math.cos(a) - dx * Math.sin(a)
    return Math.abs(offset) < (depth < 3 ? 10 : 3.75) && depth > -0.52 && depth < 27
  })
}
export function gorgeStops(pins) {
  const [ararat, noy, tower, viva, red, tavern, diocese] = riverSites.map((q) =>
    pins.find((p) => p.id === q.id),
  )
  const city = pose(victory.world(-78.32, walkZ), victory.world(117, walkZ), 0.018)
  const hill = pose(victory.world(73.4, -walkZ), slope.world(0, -73), 0.095)
  const tour = {
    ...city,
    curb: city,
    lookout: city,
    name: 'Victory Bridge',
    hy: 'Հաղթանակի կամուրջ',
    aliases: ['Haghtanak Bridge', 'Victory Bridge walk'],
    tour: 'Cross the bridge',
    walk: [
      city,
      victory.world(-20, walkZ),
      victory.world(20, walkZ),
      pose(victory.world(89, walkZ), at(-1190.7, 1254), 0.129),
    ],
  }
  const returnView = { ...hill, name: 'Facing ARARAT', hy: 'Դեպի Արարատ', walk: [hill] }
  const climbStart = pose(slope.world(-5.21, 3), slope.world(-5.21, -82), 0.217)
  const stair = {
    ...climbStart,
    curb: climbStart,
    name: 'ARARAT stairs',
    hy: 'Արարատի աստիճաններ',
    climb: true,
    lookout: climbStart,
    walk: [
      climbStart,
      slope.world(-5.21, -67.2),
      pose(slope.world(-5.21, -72.26), at(-1190.7, 1254), -0.148),
    ],
  }
  const across = stair.walk.at(-1)
  const lookout = {
    ...across,
    name: 'Top landing',
    hy: 'Տեսարան կամրջից',
    curb: climbStart,
    walk: stair.walk,
  }
  const river = view('Hrazdan riverbank', 'Հրազդանի ափ', -1227, 1094, -1298, 1129, 0.106, [
    'Hrazdan river',
    'Hrazdan Gorge',
  ])
  const below = view('Under the arches', 'Կամրջի տակ', -1311, 1160, -1296, 1128, 0.17)
  const valley = view('Seven spans', 'Յոթ կամար', -1381, 1240, -1296, 1128, 0.12)
  // The southern bend is reached along a lower service lane. Using the
  // bridge as a drop-off here would put the player on the wrong level.
  below.curb = at(-1315.86, 1169.03)
  valley.driveFrom = at(-1171.31, 1000.4)
  tavern.viaView = true
  tavern.entrance = pose(at(-1419.057, 1363.46), at(-1421.4, 1364.65), 0.021)
  tavern.cafe = {
    ...tavern.entrance,
    name: tavern.name,
    district: 'ՀՐԱԶԴԱՆԻ ԿԻՐՃ',
    items: [
      ['Trout with tarragon', 1650, 97],
      ['Apricot compote', 440, 23],
    ],
  }
  const doors = homes.map(([id, name, hy, x, z, u, v, pitch]) => ({
    ...view(name, hy, u, v, x, z, pitch),
    id,
  }))
  return [
    tour,
    returnView,
    river,
    below,
    valley,
    ararat,
    stair,
    lookout,
    noy,
    tower,
    viva,
    red,
    tavern,
    pins.find((p) => p.id === 48276938),
    diocese,
    ...doors,
    ...diningStops,
  ]
}
