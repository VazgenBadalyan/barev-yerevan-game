import { cafeView, orderHere, hayatId } from './hayatPlan.js'
import { mosqueView } from './rustaveliPlan.js'
import { frame } from './sites.js'

// Coordinates are in map metres. The view and the door need separate anchors
// in the alleys, which are sometimes less than four metres across.
export const westSites = [
  [
    'dvin',
    663861977,
    'Seven Visions · Dvin',
    'Դվին',
    -1135.9,
    107.2,
    2.45,
    -1158.38,
    80.05,
    0.31,
    16.7,
    'Dvin Hotel|Dvin Music Hall|40 Paronyan',
  ],
  [
    'mosque',
    566150296,
    'Kond Mosque',
    'Կոնդի մզկիթ',
    -1131.25,
    469.95,
    1.7,
    ...mosqueView,
    0.175,
    5.19,
    'Tepebashi|Rustaveli|Tepebaşı',
  ],
  [
    'bath',
    678354588,
    'Old bathhouse',
    'Կոնդի բաղնիք',
    -1079.5,
    471.45,
    2.61,
    -1087.48,
    470.53,
    0.122,
    4.1,
    'Kond bathhouse',
  ],
  [
    'para',
    537461709,
    'Parajanov Museum',
    'Փարաջանովի թանգարան',
    -1267.7,
    674.25,
    -2.01,
    -1253.77,
    674.66,
    0.163,
    8.82,
    'Sergei Parajanov|Paradjanov|Dzoragyugh',
  ],
  [
    'hundred',
    1195138160,
    '100 Years',
    '100 տարի',
    -969.15,
    253.5,
    1.4,
    -976.05,
    254.69,
    0.106,
    3.8,
    '100 Years Coffee|Kond coffee',
  ],
  [
    'royal',
    363710498,
    'Royal Plaza Hotel',
    'Ռոյալ Պլազա',
    -535.1,
    -174.4,
    2.394,
    -550.91,
    -191.45,
    0.24,
    17.1,
    '9 Saryan|Royal Plaza',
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
const mosque = westSites.find((q) => q.key === 'mosque')
mosque.tx = -1131.3
mosque.tz = 469.91
export const westHeights = new Map(westSites.map((q) => [q.id, q.height]))

export const westShops = [
  [
    '253',
    1194993216,
    'Kond 253',
    'Կոնդ 253',
    -1075.6,
    467.8,
    1.03,
    4.6,
    -1087.86,
    471.66,
    [
      ['Mulberry compote', 450, 25],
      ['Apricot pie', 850, 42],
    ],
  ],
  [
    'hayat',
    hayatId,
    'Kondi Hayat',
    'Կոնդի հայաթ',
    -1058.6,
    445,
    2.92,
    7.1,
    cafeView.x + 6000,
    cafeView.z - 3000,
    [
      ['Coffee on hot sand', 650, 32],
      ['Walnut gata', 700, 37],
      ['Gata & coffee', 1100, 45],
    ],
  ],
  [
    'kondHouse',
    1010865547,
    'The Kond House',
    'Կոնդ Հաուս',
    -1022.5,
    534.6,
    -0.666,
    9.5,
    -1010.61,
    549.74,
    [
      ['Tarragon lemonade', 650, 33],
      ['Lamb kebab', 1600, 75],
    ],
  ],
  [
    'vino',
    482805046,
    'In Vino',
    'Ին Վինո',
    -515.4,
    -226.8,
    -0.634,
    8.7,
    -512.44,
    -222.77,
    [
      ['Local cheese board', 1700, 80],
      ['Areni grape juice', 750, 35],
    ],
  ],
  [
    'tapas',
    482805046,
    'Tapastan',
    'Տապաստան',
    -531.8,
    -214.7,
    -0.634,
    7.9,
    -528.39,
    -210.07,
    [
      ['Basturma bites', 900, 44],
      ['Eggplant rolls', 1100, 51],
    ],
  ],
  [
    'vosk',
    482805048,
    'Voskevaz',
    'Ոսկեվազ',
    -546.2,
    -203.5,
    -0.712,
    7.1,
    -542.12,
    -198.77,
    [
      ['Spiced olives', 800, 34],
      ['Smoked trout', 1450, 66],
    ],
  ],
  [
    'dolma',
    168367669,
    'Dolmama',
    'Դոլմամա',
    71.5,
    496.5,
    0.748,
    7.9,
    67.64,
    505.74,
    [
      ['Grape leaf tolma', 1600, 78],
      ['Sour cherry juice', 650, 30],
    ],
  ],
  [
    'afro',
    470727771,
    'Afrolab',
    'Աֆրոլաբ',
    -176.2,
    262.7,
    0.746,
    9.5,
    -185.7,
    272.98,
    [
      ['Double espresso', 700, 32],
      ['Iced latte', 950, 43],
    ],
  ],
  [
    'angelo',
    217848036,
    'Café de Angelo',
    'Կաֆե դե Անջելո',
    -237.6,
    243,
    -0.836,
    5.5,
    -226.47,
    253.06,
    [
      ['Cappuccino', 850, 40],
      ['Chocolate cake', 900, 43],
    ],
  ],
  [
    'simona',
    217848042,
    'Simona',
    'Սիմոնա',
    -283.7,
    164.6,
    0.752,
    8.7,
    -291.9,
    173.36,
    [
      ['Cucumber cooler', 950, 45],
      ['Mint lemonade', 800, 38],
    ],
  ],
  [
    'gussi',
    82683558,
    'Gussi Garden',
    'Գուսի Գարդեն',
    -557.8,
    -52.1,
    2.34,
    8.7,
    -558.23,
    -62.1,
    [
      ['Fresh herbs and lavash', 900, 45],
      ['Lori cheese', 800, 40],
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
const views = [
  ['steps', null, 'Saryan steps', 'Սարյանի աստիճաններ', -883.9, 289.3, -900.6, 293.5, 0.158],
  ['leo', null, 'Leo steps', 'Լեոյի աստիճաններ', -908.3, 451.6, -916.9, 435, 0.133],
  ['lane', 470386768, 'Kond 130', 'Կոնդ 130', -1060.67, 284.21, -1054.3, 290.75, 0.161],
  ['swallows', 991664993, 'Swallow corner', 'Ծիծեռնակներ', -1083.84, 294.49, -1075.36, 294.74, 0.153],
  ['art', 470392570, 'Kond 142 · Mural', 'Կոնդ 142', -1041.1, 291.81, -1060, 286.4, 0.081],
  ['terrace', 663861977, 'Dvin terrace', 'Դվին', -1060.88, 158.84, -1076.05, 141.55, 0.286],
  ['arch', 537461709, 'Museum fountain', 'Թանգարանի աղբյուր', -1282.08, 655.01, -1273.9, 671.05, 0.191],
].map(([key, id, name, hy, u, v, x, z, pitch]) => ({ key, id, name, hy, u, v, x, z, pitch }))

export function westStops(pins, east, south) {
  const sites = new Map(westSites.map((q) => [q.key, pins.find((p) => p.id === q.id)]))
  for (const q of [...views, ...westShops, westSites.find((q) => q.key === 'hundred')]) {
    const { id, name, hy } = q
    const p = { x: east + q.u, z: south + q.v }
    const pose = { ...p, visit: true, yaw: Math.atan2(q.x - q.u, q.v - q.z), pitch: q.pitch ?? 0.109 }
    const stop = { ...sites.get(q.key), ...p, id, name, hy, walk: [pose] }
    if (q.items || q.key === 'hundred') {
      const door = id === hayatId ? orderHere : frame(east + q.x, south + q.z, q.angle).world(0, 1.44)
      pose.yaw = Math.atan2(door.x - p.x, p.z - door.z)
      if (id === hayatId) {
        Object.assign(pose, cafeView)
        stop.curb = cafeView
        stop.guide = 'Walk through the gate · E to order at the courtyard counter'
        stop.aliases = ['Kondi Hayat Cafe', 'Kond Street 253']
      }
      stop.entrance = { ...pose, ...door }
      stop.cafe = {
        ...door,
        name,
        district: q.u < -880 ? 'ԿՈՆԴ' : q.z < -100 ? 'ՍԱՐՅԱՆ' : 'ՊՈՒՇԿԻՆ',
        items: q.items ?? [
          ['Armenian coffee', 500, 27],
          ['Homemade baklava', 750, 38],
        ],
      }
    }
    sites.set(q.key, stop)
  }
  const get = (...keys) => keys.map((k) => sites.get(k))
  return {
    kond: [
      ...get(
        'steps',
        'hundred',
        'art',
        'swallows',
        'lane',
        'hayat',
        '253',
        'bath',
        'mosque',
        'leo',
        'dvin',
        'terrace',
      ),
      pins.find((p) => p.id === 48360256),
      ...get('para', 'arch'),
      climb(east, south, sites.get('hundred')),
    ],
    saryan: [
      pins.find((p) => p.id === 48277828),
      ...get('vino', 'tapas', 'vosk', 'royal', 'gussi', 'simona', 'angelo', 'afro', 'dolma', 'kondHouse'),
    ],
  }
}

const clearViews = [...westSites, ...views, ...westShops]
export function westClear(x, z) {
  if (z < -254 || z > 745 || x < -1350 || x > 129) return false
  return clearViews.some((q) => {
    const dx = q.x - q.u,
      dz = q.z - q.v
    const t = Math.min(1, Math.max(-0.26, ((x - q.u) * dx + (z - q.v) * dz) / (dx * dx + dz * dz)))
    return Math.hypot(x - q.u - t * dx, z - q.v - t * dz) < (q.key === 'dvin' ? 8 : 3.3)
  })
}

// The gold line starts off Saryan. It crosses the access lane between the
// flights, then turns at the houses instead of cutting through the block.
function climb(east, south, coffee) {
  const walk = [
    [-889.83, 250.53],
    [-891.3, 250.6],
    [-908.6, 251.4],
    [-914, 241.5],
    [-917.7, 242.8],
    [-940.7, 248.5],
    [-955.1, 253],
    [-960.7, 242.4],
    [-964.8, 241.5],
    [-974.9, 240.9],
    [-972, 253.5],
  ].map(([x, z]) => ({ x: east + x, z: south + z }))
  walk.push(coffee.entrance)
  const lookout = {
    ...walk[0],
    visit: true,
    yaw: Math.atan2(walk[2].x - walk[0].x, walk[0].z - walk[2].z),
    pitch: 0.192,
  }
  return { name: 'Coffee climb', hy: 'Սուրճ Կոնդում', x: lookout.x, z: lookout.z, walk, lookout, climb: true }
}
export const westWalks = [
  [2, -887.4, 289.66, -899.5, 292.85, 1],
  [5, -938.3, 247.62, -918.7, 242.77, 0.91],
  [1, -913.1, 442.1, -918.7, 435.24, 0.92],
  [6, -1046, 289.44, -1065.8, 286.25, 1.07],
  [1, -535.58, -207.42, -506.87, -228.4, 1.09],
  [3, -1143.8, 101.5, -1132.3, 91.6, 1.2],
  [1, -880.35, 264.5, -879.89, 265.32, 0],
  [2, -1260.93, 676.02, -1260.93, 676.02, 0],
]
