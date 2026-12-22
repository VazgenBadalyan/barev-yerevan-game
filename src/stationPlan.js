import { avenueVisits } from './prospectPlan.js'
import { frame } from './sites.js'

// Metres relative to the same local origin as kentron.json. The entrance
// normal follows the front edge of the street footprint at the chosen door.
export const southSites = [
  [
    'station',
    17797379,
    'Yerevan Railway Station',
    'Երևան երկաթուղային կայարան',
    -543.3,
    3296.4,
    -1.539,
    -439.3,
    3275.4,
    0.168,
    14.41,
    'Kayaran|Train station|Railway station|Sasuntsi Davit Station|80 Tigran Mets|Կայարան',
  ],
  [
    'rossia',
    31624086,
    'Rossia Cinema',
    'Ռոսիա կինոթատրոն',
    -161.15,
    1381.35,
    -3.1,
    -159.13,
    1332.89,
    0.279,
    7.46,
    'Rossiya|Ayrarat Cinema|Ռոսիա|Այրարատ',
    -180.63,
    1381.2,
  ],
  [
    'gum',
    31651862,
    'GUM Market',
    'Գումի շուկա',
    -25.95,
    1984.7,
    1.252,
    -46.6,
    1991.52,
    0.108,
    9.48,
    'Gum Shuka|Gumi Shuka|35 Khorenatsi|Dried fruit|ԳՈՒՄ',
  ],
  [
    'tashir',
    31651859,
    'Tashir Mall',
    'Տաշիր առևտրի կենտրոն',
    -16.85,
    1780.05,
    -3.103,
    -15.73,
    1751.07,
    0.4,
    23.17,
    'Tashir Shopping Centre|33 Khorenatsi',
  ],
  [
    'shirak',
    32851903,
    'Shirak Hotel',
    'Շիրակ հյուրանոց',
    -605.75,
    855.1,
    1.008,
    -639,
    865,
    0.485,
    46.21,
    'Hotel Shirak|13A Khorenatsi|Շիրակ',
  ],
  [
    'central',
    223099255,
    'Ani Central Inn',
    'Անի Սենթրալ Ինն',
    -155.35,
    1777.3,
    -1.511,
    -121.03,
    1781.36,
    0.193,
    20.26,
    '20/2 Tigran Mets|Central Inn|Silachi',
  ],
  [
    'elite',
    473057583,
    'Elite Plaza',
    'Էլիտ Պլազա',
    -441.2,
    1113.65,
    1.044,
    -444.66,
    1115.66,
    0.452,
    14.19,
    '15 Khorenatsi|Elite Plaza Business Center',
  ],
  [
    'aspu',
    31663190,
    'Pedagogical University',
    'Մանկավարժական համալսարան',
    -90.1,
    1243.55,
    1.61,
    -121.33,
    1242.33,
    0.185,
    16.68,
    'ASPU|Khachatur Abovyan|ՀՊՄՀ',
  ],
  [
    'rail',
    32388313,
    'Railway HQ',
    'Հարավկովկասյան երկաթուղի',
    -305.9,
    2825.15,
    -1.29,
    -277.07,
    2833.46,
    0.197,
    15.96,
    'South Caucasus Railway|50 Tigran Mets',
  ],
  [
    'mher',
    31661137,
    'Mkrtchyan Theatre',
    'Մհեր Մկրտչյան արտիստական թատրոն',
    -492.4,
    1073.75,
    -2.11,
    -475.02,
    1063.35,
    0.167,
    9.16,
    'Mher Mkrtchyan|Artistic Theater|18 Khorenatsi|Frunzik',
  ],
  [
    'market',
    132844493,
    'Kayaran Market',
    'Կայարանի շուկա',
    -556.2,
    3185.15,
    -1.52,
    -531.14,
    3195.46,
    0.139,
    8.8,
    'Kayaran farmers market|Station Market',
  ],
].map(([key, id, name, hy, x, z, angle, u, v, pitch, height, aliases, tx, tz]) => ({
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
  tx,
  tz,
}))
export const plazaTower = 473057582
export const southHeights = new Map([...southSites.map((q) => [q.id, q.height]), [plazaTower, 55.9]])
export const southSteps = [
  ['station', 19.4, 0.048, 0.943, 6, 0.431],
  ['gum', 14.75, 0.071, 0.788, 5, 0.386],
  ['mher', 6.35, 0.089, 0.489, 3, 0.401],
  ['rail', 5.47, 0.124, 0.669, 4, 0.427],
].map(([name, w, z, top, n, d]) => {
  const q = southSites.find((q) => q.key === name)
  return [q.x, q.z, q.angle, w, z, 0, top, n, d]
})
export const centralPool = { x: -6467.7, z: 6301.9 }
export const southShops = [
  [
    'borsch',
    218703442,
    'Borsch',
    'Բորշ',
    -664.9,
    752.2,
    -0.557,
    5.5,
    -666.31,
    763,
    [
      ['Borscht and black bread', 1150, 42],
      ['Syrniki with sour cream', 950, 33],
    ],
  ],
  [
    'lahma',
    222273287,
    'Elie’s Lahmajun',
    'Էլիի լահմաջո',
    -351,
    1186.6,
    2.599,
    8.7,
    -359.13,
    1173.11,
    [
      ['Lahmajun and lemon', 500, 26],
      ['Lahmajun with cheese', 800, 39],
    ],
  ],
  [
    'yerevanTavern',
    222396088,
    'Tavern Yerevan',
    'Պանդոկ Երևան',
    -305.4,
    1337.3,
    1.003,
    6.3,
    -320.15,
    1346.71,
    [
      ['Harissa with butter', 1350, 51],
      ['Lamb khashlama', 2150, 72],
    ],
  ],
  [
    'munich',
    82072432,
    'Munich',
    'Մյունխեն',
    -251.9,
    1473.6,
    -2.12,
    6.3,
    -234.2,
    1462.77,
    [
      ['Grilled potatoes', 750, 27],
      ['Sausage plate', 1750, 58],
    ],
  ],
  [
    'southPizza',
    223099237,
    'Tashir Pizza',
    'Տաշիր Պիցցա',
    -111.8,
    1854,
    3.014,
    7.1,
    -112.95,
    1845.07,
    [
      ['Basturma pizza', 1450, 44],
      ['Mushroom slice', 590, 23],
    ],
  ],
  [
    'coffeeDon',
    424490254,
    'CoffeeDon',
    'Քոֆի Դոն',
    -103.4,
    1690.9,
    -3.079,
    7.1,
    -105.02,
    1684.79,
    [
      ['Cold coffee', 650, 29],
      ['Coffee with gata', 890, 41],
    ],
  ],
  [
    'lava',
    216061423,
    'Inlavash',
    'Ինլավաշ',
    -130.2,
    1192.7,
    0.056,
    7.9,
    -139.69,
    1200.24,
    [
      ['Lavash with grilled cheese', 950, 41],
      ['Chicken and greens', 1150, 47],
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
}))

// Separate sights share one property at the former cinema. A visit to
// the monument faces back across the fountain towards the station.
const addresses = { mall: 31624086, tower: 31651861, terrace: 32389038, corner: 32388306 }
const views = [
  ...avenueVisits,
  ...[
    [
      'david',
      'David of Sassoun',
      'Սասունցի Դավիթ',
      -451,
      3294,
      -468,
      3302,
      0.183,
      'David of Sasun Square|Sasuntsi Davit|Sasuntsi David|Station Square',
    ],
    ['entrance', 'Station doors', 'Կայարանի մուտք', -495.32, 3297.93, -543.3, 3296.4, 0.334, 'Kayaran doors'],
    [
      'mall',
      'Rossia Mall',
      'Ռոսսիա Մոլ',
      -100.23,
      1476.9,
      -149.2,
      1475.2,
      0.284,
      'Rossiya Mall|Rossia Gold|16 Tigran Mets',
    ],
    ['tower', '31/2 Khorenatsi', 'Խորենացու 31/2', -108.4, 1585.2, -141.7, 1602.2, 0.519, 'Khorenatsi 31/2'],
    ['terrace', '36 Tigran Mets', 'Տիգրան Մեծի 36', -155.4, 2281, -193, 2307.2, 0.116, 'Tigran Mets 36'],
    ['corner', '59 Tigran Mets', 'Տիգրան Մեծի 59', -286.96, 2794.85, -248.3, 2805.1, 0.132, 'Tigran Mets 59'],
  ].map(([key, name, hy, u, v, x, z, pitch, aliases]) => ({
    key,
    id: addresses[key],
    name,
    hy,
    u,
    v,
    x,
    z,
    pitch,
    aliases: aliases.split('|'),
  })),
]

export function southernStops(pins, east, south) {
  const sites = new Map(southSites.map((q) => [q.key, pins.find((p) => p.id === q.id)]))
  for (const q of [...views, ...southShops]) {
    const { name, hy, aliases, id } = q
    const p = { x: east + q.u, z: south + q.v }
    const target = { x: east + q.x, z: south + q.z }
    const pose = { ...p, visit: true, yaw: Math.atan2(q.x - q.u, q.v - q.z), pitch: q.pitch ?? 0.117 }
    const stop = { ...p, id, name, hy, aliases, walk: [pose] }
    if (q.items) {
      const door = frame(target.x, target.z, q.angle).world(0, 1.61)
      pose.yaw = Math.atan2(door.x - p.x, p.z - door.z)
      stop.entrance = { ...pose, ...door }
      stop.cafe = { ...door, name, district: q.u < -200 ? 'ԽՈՐԵՆԱՑԻ' : 'ՏԻԳՐԱՆ ՄԵԾ', items: q.items }
    }
    sites.set(q.key, stop)
  }
  for (const [k, offset, items] of [
    [
      'gum',
      [-9.637, 2.891],
      [
        ['Apricots with walnuts', 750, 37],
        ['Fruit lavash and sweet sujukh', 1100, 52],
        ['Box of dried figs', 1250, 63],
      ],
    ],
    [
      'market',
      [0, 2.647],
      [
        ['Peaches and cherries', 550, 28],
        ['Pomegranate juice', 650, 33],
      ],
    ],
  ]) {
    const q = southSites.find((q) => q.key === k),
      p = sites.get(k),
      door = frame(east + q.x, south + q.z, q.angle).world(...offset)
    const pose = { ...p.walk[0], yaw: Math.atan2(door.x - p.x, p.z - door.z) }
    sites.set(k, {
      ...p,
      curb: k === 'market' ? { x: east - 507, z: south + 3204.61 } : undefined,
      walk: [pose],
      entrance: { ...pose, ...door },
      cafe: { ...door, name: p.name, district: 'ՇՈՒԿԱ', items },
    })
  }
  const get = (keys) => keys.map((k) => sites.get(k))
  return {
    tigran: [
      ...get(['station', 'david', 'entrance', 'market', 'rossia', 'mall']),
      pins.find((p) => p.id === 31622320),
      ...get(['tm1', 'tm4', 'tm8', 'tm9', 'tm13', 'tm15', 'sil']),
      ...get(['central', 'aspu', 'rail', 'terrace', 'corner', 'lava', 'coffeeDon', 'southPizza']),
    ],
    khorenatsi: get([
      'gum',
      'tashir',
      'shirak',
      'mher',
      'elite',
      'tower',
      'mk5',
      'mk11',
      'worldGold',
      'borsch',
      'lahma',
      'yerevanTavern',
      'munich',
      'david',
    ]),
  }
}
const clearViews = [...southSites, ...views, ...southShops]
export function stationClear(x, z) {
  if (z < 552 || x > 125 || x < -810 || z > 3420) return false
  if (z > 3224 && x < -419 && x > -557 && z < 3371) return true
  if (z > 1899 && z < 2065 && Math.abs(x + 25.95 - (z - 1984.7) * 0.33) < 16) return true
  return clearViews.some((q) => {
    const dx = (q.tx ?? q.x) - q.u,
      dz = (q.tz ?? q.z) - q.v
    const t = Math.min(1, Math.max(-0.22, ((x - q.u) * dx + (z - q.v) * dz) / (dx * dx + dz * dz)))
    return Math.hypot(x - q.u - t * dx, z - q.v - t * dz) < (q.items ? 3.2 : q.key === 'rossia' ? 12 : 7)
  })
}

export const stationTaxis = [3270, 3277, 3284, 3309, 3316, 3323, 3330].map((z, i) => ({
  x: -6000 + (i < 4 ? -527 : -510),
  z: 3000 + z,
}))
export const stationWalks = [
  [2, -536, 3282, -537.5, 3320, 1.31],
  [4, -533, 3262, -534.6, 3290, 1.14],
  [0, -530, 3299, -530, 3299, 0],
  [5, -529.3, 3300, -529.3, 3300, 0],
  [3, -539, 3337, -536, 3316, 0.94],
  [6, -535, 3341, -533, 3267, 1.451],
  [1, -482.9, 3283, -451, 3282, 1.117],
  [3, -485.7, 3288, -486.2, 3314, 1.321],
  [4, -456, 3319.6, -478, 3319.6, 0.972],
  [5, -475, 3287.4, -475, 3287.4, 0],
  [6, -458, 3316, -458, 3316, 0],
  [2, -457.2, 3315.3, -457.2, 3315.3, 0],
  [3, -550, 3177, -550, 3193, 1.069],
  [6, -38, 1968, -31, 1989, 0.958],
  [5, -33.8, 1975, -33.8, 1975, 0],
  [4, -165, 1373, -184, 1372, 1.156],
]
