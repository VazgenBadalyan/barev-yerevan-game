import { campusVisits } from './campusPlan.js'
import { flats } from './rentPlan.js'
import { basketCourts } from './yardShot.js'
import { parliamentWalk } from './cascadeRoute.js'
import { hill, frame } from './sites.js'
// All positions are local metres from the Kentron origin. The monuments use
// the same frames for site geometry, the radar and the player's collision.
export const museumSites = [
  [
    'khach',
    2244021,
    'Khachaturian House',
    'Արամ Խաչատրյանի տուն-թանգարան',
    -124.55,
    -582.4,
    -2.15,
    -104.72,
    -597.76,
    0.184,
    14.7,
    '3 Zarobyan|Aram Khachaturian Museum|Khachaturyan House-Museum',
  ],
  [
    'poet',
    168053368,
    'Isahakyan House',
    'Ավետիք Իսահակյանի տուն-թանգարան',
    -175,
    -673.45,
    0.96,
    -187.29,
    -664.85,
    0.182,
    6.8,
    '20 Zarobyan|Avetik Isahakyan House-Museum',
  ],
  [
    'suite',
    217850630,
    'Opera Suite Hotel',
    'Օպերա Սուիթ հյուրանոց',
    -228.65,
    -485.3,
    2.55,
    -223.18,
    -505.84,
    0.413,
    39.7,
    'Raphael Lemkin 3|Opera Suite',
  ],
  [
    'academy',
    33075065,
    'Academy of Fine Arts',
    'Գեղարվեստի պետական ակադեմիա',
    138.9,
    -485.65,
    0.2,
    134.53,
    -464.09,
    0.175,
    13.81,
    'Fine Arts|36 Isahakyan|SAFA',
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
export const museumHeights = new Map(museumSites.map((b) => [b.id, b.height]))
export const museumShops = [
  [
    'chinar',
    119476956,
    'Chinar',
    'Չինար',
    -298.6,
    -367,
    2.87,
    9.5,
    -292.33,
    -376.93,
    [
      ['Pumpkin ghapama', 1950, 93],
      ['Rose tea', 600, 29],
    ],
  ],
  [
    'majar',
    49840581,
    'Majar 44',
    'Մաժար 44',
    -71.8,
    -505.4,
    0.07,
    6.3,
    -72.29,
    -498.42,
    [
      ['Grilled lavash wrap', 1300, 62],
      ['Pomegranate juice', 650, 31],
    ],
  ],
  [
    'life',
    217848035,
    'Life Coffee',
    'Լայֆ Քոֆի',
    -115.4,
    -398.1,
    -1.04,
    8.4,
    -110.23,
    -395.06,
    [
      ['Armenian coffee', 500, 24],
      ['Walnut gata', 680, 32],
    ],
  ],
  [
    'brioche',
    217850619,
    'Brioche',
    'Բրիոշ',
    -110.7,
    -347.3,
    -1.92,
    5.5,
    -104.12,
    -349.7,
    [
      ['Warm brioche', 650, 31],
      ['Café au lait', 780, 37],
    ],
  ],
  [
    'jazzve',
    473048623,
    'Jazzve',
    'Ջազվե',
    252.8,
    -429.1,
    -2.78,
    7.9,
    255.63,
    -436.58,
    [
      ['Coffee on sand', 600, 29],
      ['Honey cake', 890, 42],
    ],
  ],
  [
    'beer',
    473048623,
    'Beer Academy',
    'Գարեջրի Ակադեմիա',
    269.2,
    -422.9,
    -2.78,
    7.9,
    272.03,
    -430.38,
    [
      ['Chicken wings', 1580, 75],
      ['Lemon soda', 580, 28],
    ],
  ],
  [
    'gustav',
    217848038,
    'Gustav',
    'Գուստավ',
    116.1,
    -508.1,
    -1.46,
    6.3,
    123.31,
    -507.3,
    [
      ['Pistachio tart', 1090, 52],
      ['Espresso', 570, 27],
    ],
  ],
  [
    'yum',
    473048626,
    'Yum-yum Donuts',
    'Յամ Յամ',
    200.5,
    -357.2,
    0.34,
    9.5,
    197.75,
    -349.42,
    [
      ['Apricot ponchik', 590, 28],
      ['Hot chocolate', 720, 34],
    ],
  ],
  [
    'point',
    217838524,
    'Point YVN',
    'Փոյնթ Երևան',
    274.6,
    -448.1,
    0.34,
    6.3,
    271.85,
    -440.32,
    [
      ['Cheese croissant', 850, 40],
      ['Cold brew', 680, 32],
    ],
  ],
  [
    'asador',
    133008194,
    'Asador',
    'Ասադոր',
    408.3,
    -436.6,
    2.32,
    9.5,
    400.25,
    -444.09,
    [
      ['Lamb chops', 2100, 100],
      ['Charred peppers', 840, 40],
    ],
  ],
  [
    'reh',
    168053380,
    'Rehan',
    'Ռեհան',
    -85.6,
    -506.7,
    0.02,
    5.5,
    -85.76,
    -498.7,
    [
      ['Dolma with matsun', 1400, 67],
      ['Basil lemonade', 640, 30],
    ],
  ],
  [
    'eatoria',
    119476956,
    'Eatoria',
    'Իթորիա',
    -244.3,
    -370.4,
    -1.81,
    8.7,
    -232.88,
    -373.18,
    [
      ['Tagliatelle', 1490, 71],
      ['Tiramisu', 900, 43],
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
const homes = [
  ['dem', 82681437, 'Demirchyan 36', 'Դեմիրճյան 36', -664.15, -314.25, -664.61, -298.76],
  ['sarm', 217856362, 'Sarmen 13', 'Սարմենի 13', 126.15, -630.85, 148.14, -630.17],
  ['lem', 375592288, 'Lemkin 9', 'Լեմկինի 9', -281.5, -428.2, -262.58, -422.21],
  ['m33', 217850621, 'Moskovyan 33', 'Մոսկովյան 33', -175, -349.95, -178.14, -369.2],
  ['k25', 217838523, 'Koryun 25', 'Կորյունի 25', 397.7, -584.8, 407.21, -605.22],
  ['k6', 173938868, 'Koryun 6', 'Կորյունի 6', 742.25, -407.4, 721.08, -383.74],
  ['m18', 33169074, 'Moskovyan 18', 'Մոսկովյան 18', -38.15, -389.3, -38.46, -358.3],
  ['dem29', 49735123, 'Demirchyan 29', 'Դեմիրճյան 29', -778.35, -194.7, -779.77, -214.17],
].map(([key, id, name, hy, x, z, u, v]) => ({ key, id, name, hy, x, z, u, v }))
const world = (x, z) => ({ x: x - 6000, z: z + 3000 })
const sculpture = (key, name, hy, x, z, angle, u, v, pitch, w, d, top, aliases = []) => ({
  key,
  name,
  hy,
  x,
  z,
  u,
  v,
  pitch,
  aliases,
  site: frame(x - 6000, z + 3000, angle),
  walls: [{ x: 0, z: 0, w: w / 2, d: d / 2, y: 0, top }],
})
export const monuments = [
  sculpture(
    'tam',
    'Alexander Tamanyan',
    'Ալեքսանդր Թամանյան',
    29.7,
    -407.64,
    0.066,
    28.91,
    -395.67,
    0.115,
    6.12,
    2.72,
    5.62,
    ['Alexander Tamanian', 'Tamanyan monument'],
  ),
  sculpture(
    'rodin',
    'France Square',
    'Ֆրանսիայի հրապարակ',
    18.81,
    -247.44,
    -1.48,
    27.86,
    -236.57,
    0.084,
    2.17,
    2.41,
    4.76,
    ['Place de France', 'Rodin', 'Jules Bastien-Lepage'],
  ),
  sculpture(
    'saroyan',
    'William Saroyan',
    'Վիլյամ Սարոյան',
    78.96,
    -349.34,
    0.93,
    71.75,
    -343.96,
    0.104,
    2.51,
    2.46,
    4.32,
  ),
  sculpture(
    'aram',
    'Khachaturian statue',
    'Արամ Խաչատրյան',
    11.94,
    -182.89,
    -3.075,
    12.74,
    -194.86,
    0.165,
    5.8,
    3.682,
    5.73,
    ['Aram Khachaturian monument', 'Philharmonic Hall'],
  ),
  sculpture(
    'saryan',
    'Saryan monument',
    'Մարտիրոս Սարյան',
    -66.03,
    -252.64,
    -0.143,
    -64.48,
    -241.67,
    0.137,
    3.18,
    2.95,
    4.28,
    ['Martiros Saryan monument'],
  ),
]
export const artists = monuments.find((m) => m.key === 'saryan')
// Plane trees behind the easels shade both sides without blocking the route.
export const marketTrees = []
for (const s of [-1, 1])
  for (let i = 0; i <= 4; i++) {
    if (s === -1 && i === 4) continue // west entrance
    const x = s * (7.54 + Math.cos(i * 3 + s) * 1.02),
      z = i * 7.38 - 3.33 + s * 1.61
    marketTrees.push({ x, z, h: 11.3 + Math.cos(i * 5 + s) * 2.16, kind: (i + (s === 1 ? 1 : 0)) % 2 })
    artists.walls.push({ x, z, w: 0.271, d: 0.271, y: 0, top: 5 })
  }
export const easels = []
for (const s of [-1, 1])
  for (let i = 0; i < 8; i++) {
    const x = s * (3.863 + 0.188 * Math.sin(i)),
      z = 6.7 + i * 2.752,
      angle = s * 1.13
    easels.push({ x, z, s, i, angle })
    artists.walls.push({ x, z, w: 0.852, d: 0.287, angle, y: 0, top: 1.89 })
  }
const extra = [
  {
    key: 'kochar',
    name: 'Kochar Museum',
    hy: 'Երվանդ Քոչարի թանգարան',
    aliases: ['Yervand Kochar Museum', 'Ervand Kochar'],
    x: 105.1,
    z: -378.85,
    u: 104.42,
    v: -373.64,
    pitch: 0.094,
  },
  {
    key: 'painters',
    name: 'Painters’ Vernissage',
    hy: 'Նկարիչների վերնիսաժ',
    aliases: ['Painters market', 'Art market', 'Saryan market'],
    x: -66.03,
    z: -252.64,
    u: -62.35,
    v: -227.18,
    pitch: -0.046,
  },
  {
    key: 'canvas',
    name: 'Saryan easels',
    hy: 'Սարյանի այգու կտավները',
    x: -67.65,
    z: -238.36,
    u: -63.15,
    v: -237.3,
    pitch: -0.062,
  },
  {
    key: 'arcade',
    name: 'Tamanyan 3',
    hy: 'Թամանյան 3',
    x: 9.65,
    z: -522.5,
    u: 26.1,
    v: -521.49,
    pitch: 0.187,
  },
  {
    key: 'one',
    name: 'Tamanyan 1',
    hy: 'Թամանյան 1',
    x: 3.95,
    z: -448.6,
    u: 20.37,
    v: -448.52,
    pitch: 0.191,
  },
  {
    key: 'two',
    name: 'Tamanyan 2',
    hy: 'Թամանյան 2',
    x: 61.75,
    z: -443.9,
    u: 43.62,
    v: -444.06,
    pitch: 0.218,
  },
]
function look(p, q, pitch) {
  return { ...p, yaw: Math.atan2(q.x - p.x, p.z - q.z), pitch, visit: true }
}
const sights = [...campusVisits, ...extra, ...monuments, ...homes, ...museumShops]
export function museumStops(pins) {
  const stop = new Map(museumSites.map((q) => [q.key, pins.find((p) => p.id === q.id)]))
  for (const q of sights) {
    const { key, name, hy, id, aliases, items } = q
    const p = look(world(q.u, q.v), world(q.x, q.z), q.pitch ?? (items ? 0.117 : 0.239))
    const pin = { ...p, name, hy, id, aliases, walk: [p] }
    if (items) {
      const door = frame(q.x - 6000, q.z + 3000, q.angle).world(0, 1.44)
      pin.entrance = { ...p, ...door }
      pin.viaView = ['chinar', 'gustav', 'eatoria'].includes(key)
      pin.cafe = { ...door, name, items, district: 'ԿԵՆՏՐՈՆ' }
    }
    if (['saryan', 'painters', 'canvas'].includes(key)) {
      const aisle = [world(-44, -204), world(-59, -215), world(-62, -228)]
      pin.curb = aisle[0]
      pin.walk = [...aisle, p]
      if (key === 'canvas') {
        pin.cafe = { ...p, name, craft: 'saryan' }
        pin.market = true
      }
    }
    stop.set(key, pin)
  }
  const destination = stop.get('painters').walk.at(-1)
  const start = look(hill.world(-9.14, 36.8), hill.world(-9.14, 183), -0.068)
  // Stay on the west walk, skirt the table, cross Moskovyan and take
  // the diagonal entry into the north end of Saryan Park.
  const walk = [
    start,
    hill.world(-9.14, 181),
    world(20, -393),
    world(6, -388.4),
    world(-54, -388),
    world(-57, -385),
    world(-45, -367),
    world(-74, -362),
    world(-72, -345),
    world(-82, -331),
    world(-77, -289),
    world(-77, -259),
    world(-74, -239),
    world(-69, -221),
    world(-62, -221),
    destination,
  ]
  const tour = {
    ...start,
    curb: start,
    lookout: start,
    name: 'Cascade to Saryan',
    hy: 'Կասկադից Սարյանի այգի',
    tour: 'Walk to the easels',
    walk,
  }
  // Follow the lanes around the two L-shaped corner houses. The court
  // fences have open ends, so enter from the west rather than the sideline.
  const approach = (name, hy, points, last) => {
    const path = points.map(([x, z]) => hill.world(x, z))
    return { ...last, name, hy, curb: path[0], walk: [...path, last], lookout: last }
  }
  const eastLane = [
    [72, 106],
    [72, 131],
  ]
  const court = basketCourts[2]
  const gardenStops = [
    approach(
      'Cascade basketball',
      'Կասկադի բասկետբոլի դաշտ',
      [
        [72, 106],
        [72, 113],
        [76, 116.52],
      ],
      { ...court.throwMark, visit: true, yaw: court.pitch.angle, pitch: 0.079 },
    ),
    approach(
      'Museum of Russian Art',
      'Ռուս արվեստի թանգարան',
      [[22.99, 88.57]],
      look(hill.world(10, 88.91), hill.world(29.75, 78.44), 0.122),
    ),
    approach(
      'Red door · Tamanyan 1',
      'Թամանյան 1 · բակ',
      [
        [-85, 105],
        [-85, 129],
        [-51, 129],
        [-51, 145],
      ],
      flats[0].start,
    ),
    approach('Green door · Tamanyan 2', 'Թամանյան 2 · բակ', [...eastLane, [51, 133]], flats[1].start),
  ]
  const get = (...keys) => keys.map((k) => stop.get(k))
  return {
    artsWalk: [
      tour,
      ...get(
        'tam',
        'arcade',
        'one',
        'two',
        'kochar',
        'saroyan',
        'rodin',
        'aram',
        'painters',
        'canvas',
        'saryan',
        'khach',
        'poet',
        'suite',
        'academy',
      ),
      ...gardenStops,
      parliamentWalk,
    ],
    moskovyan: get(
      'dem29',
      'dem',
      'lem',
      'chinar',
      'eatoria',
      'm33',
      'brioche',
      'life',
      'm18',
      'reh',
      'majar',
      'gustav',
      'yum',
      'jazzve',
      'beer',
      'point',
      'asador',
      'k25',
      'k6',
      'sarm',
      ...campusVisits.map((q) => q.key),
    ),
  }
}
const views = [...museumSites, ...sights]
export function museumClear(x, z) {
  if (z > -126 || z < -818 || x < -831 || x > 804) return false
  if (Math.abs(x + 63) < 14 && z >= -267 && z < -215) return true
  if (x > -15 && x < 46 && z > -272 && z < -164) return true
  return views.some((q) => {
    const dx = q.x - q.u,
      dz = q.z - q.v
    const t = Math.min(1, Math.max(-0.44, ((x - q.u) * dx + (z - q.v) * dz) / (dx * dx + dz * dz)))
    return Math.hypot(x - q.u - t * dx, z - q.v - t * dz) < (q.items ? 3.03 : 5.4)
  })
}

export const marketWalkers = [
  [3, 2.25, 6.8, 1.94, 25.52, 0.741],
  [0, -1.63, 24.5, -2.1, 5.4, 0.842],
  [4, 1.19, 19.8, 1.08, 3.38, 0.679],
]
