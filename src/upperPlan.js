import { court as universityCourt } from './ysuCourt.js'
import { springModel } from './campusCourt.js'
import { terrace, kitchen, dining } from './greenGarden.js'
import { fruitPlaza } from './abovyanWalk.js'
import { inForecourt } from './isahakyanPlan.js'
import { prospectFace } from './mashtotsFronts.js'
export const metronomeId = 521004015

// Local metres east and south. The venue and its camera use separate positions,
// so the approach is on a sidewalk even on the steep upper end of the street.
export const upperSites = [
  [
    'chamber',
    31869252,
    'Komitas Chamber Music House',
    'Կոմիտասի անվան կամերային երաժշտության տուն',
    718.8,
    -19.45,
    -0.569105,
    743.47,
    19.11,
    0.072,
    16.1,
    '1 Isahakyan|Komitas Chamber Music Hall|National Center of Chamber Music',
  ],
  [
    'abovyanSchool',
    133000076,
    'Abovyan School No. 2',
    'Խաչատուր Աբովյանի անվան թիվ 2 դպրոց',
    336.35,
    -424.15,
    0.435791,
    327,
    -405,
    0.156,
    13.87,
    '30 Isahakyan|School 2|Khachatur Abovyan School',
  ],
  [
    'metro',
    398907695,
    'Yeritasardakan Metro',
    'Երիտասարդական',
    542.1,
    -261.1,
    -2.31,
    558.36,
    -275.92,
    0.255,
    4.72,
    'Yeritasardakan|Youth Metro',
  ],
  [
    'medical',
    132125789,
    'Medical University',
    'Երևանի պետական բժշկական համալսարան',
    801.7,
    -349.4,
    1.57,
    755.7,
    -349.36,
    0.221,
    18.82,
    'YSMU|ԵՊԲՀ|Yerevan State Medical University',
  ],
  [
    'seminary',
    133085787,
    'YSU Black Building',
    'ԵՊՀ սև շենք',
    895,
    -448.15,
    2.31,
    866.18,
    -474.42,
    0.128,
    15.42,
    'Former Seminary|Black Building',
  ],
  [
    'clinic',
    133000048,
    'Tamanyan Clinic',
    'Համալսարանական կլինիկա',
    960.1,
    -527.9,
    2.29,
    933.02,
    -551.62,
    0.134,
    15.16,
    'University Hospital|Թամանյան',
  ],
  [
    'felinger',
    56071067,
    'Felinger Hotel',
    'Ֆելինգեր հյուրանոց',
    971.55,
    -607.15,
    -0.84,
    1000.4,
    -581.29,
    0.307,
    27.42,
    'Felinger',
  ],
  [
    'museum',
    796448877,
    'Hrant Matevossian Museum',
    'Հրանտ Մաթևոսյան կենտրոն',
    1026.7,
    -694.8,
    -0.03,
    1027.24,
    -676.81,
    0.165,
    8.61,
    'Hrant Matevosyan|Hrant Matevossian Cultural Centre',
  ],
  [
    'books',
    1083681868,
    'Used Book Market',
    'Հին գրքերի շուկա',
    630.95,
    -57.55,
    0.9,
    623.9,
    -51.96,
    0.037,
    3.82,
    'Book Market|Բուկինիստական շուկա',
  ],
  ['sas', 32852946, 'SAS Supermarket', 'ՍԱՍ', 634.6, -157.95, 2.35, 625.17, -167.26, 0.122, 7.86, 'SAS'],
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
  ...(key === 'chamber' ? { tx: 717.76, tz: -18.78 } : {}),
}))
export const upperHeights = new Map([
  ...upperSites.map((p) => [p.id, p.height]),
  [173938864, 8.971], // Three storeys at the top of the steps
  [1381533993, 3.046],
  [995267343, 3.284],
  [kitchen, 3.266],
  [dining, 3.412],
  [1381683115, 3.12],
  [1381683117, 4.45],
  [1077986486, 3.65],
  [1077986481, 3.54],
])

// The long sides of the two stair pairs flank the street. Only the portals
// come above grade. Never extend the covered stairs along the full gallery.
export const portals = [
  [545.5, -114, 0.74],
  [559, -101, 0.74],
  [633, -213, -2.41],
  [651.56, -194.5, -2.41],
]
export const upperPlazas = [
  fruitPlaza,
  springModel,
  universityCourt,
  terrace,
  {
    key: 'nansen',
    name: 'Fridtjof Nansen',
    hy: 'Ֆրիտյոֆ Նանսեն',
    x: 593.7,
    z: -101.5,
    angle: 2.24,
    u: 586.6,
    v: -107.1,
    pitch: 0.103,
    aliases: ['Nansen bust', 'Circular Park', 'Abovyan 36/2', 'Modern Café'],
  },
  {
    key: 'poet',
    name: 'Avetik Isahakyan',
    hy: 'Ավետիք Իսահակյան',
    x: 577,
    z: -188,
    angle: -0.83,
    u: 583.64,
    v: -181.93,
    pitch: 0.087,
  },
  {
    key: 'author',
    name: 'Abovyan Square',
    hy: 'Աբովյանի պուրակ',
    x: 1119,
    z: -738,
    angle: 0.74,
    u: 1108.21,
    v: -726.18,
    pitch: 0.204,
    aliases: ['Khachatur Abovyan', 'Խաչատուր Աբովյան'],
  },
  ...portals.map(([x, z, angle], i) => ({
    key: 'portal',
    x,
    z,
    angle,
    ...(i
      ? {}
      : {
          name: 'Metronome',
          hy: 'Մետրոնոմ',
          id: metronomeId,
          u: 540.11,
          v: -108.09,
          pitch: 0.065,
          aliases: ['Metronome Shopping Center'],
        }),
  })),
]

export const upperCounters = [
  [
    'donut',
    133369753,
    'Yum-Yum Donuts',
    'Յամ-Յամ',
    531.2,
    -112.4,
    -0.8365,
    6.3,
    535.59,
    -108.31,
    [
      ['Sugar doughnut', 400, 18],
      ['Berry doughnut and tea', 950, 41],
    ],
  ],
  [
    'roll',
    476292790,
    'Cinnabon',
    'Սիննաբոն',
    552.2,
    -76.4,
    2.311,
    7.1,
    547.77,
    -80.44,
    [
      ['Cinnamon roll', 1050, 41],
      ['Pecan roll and latte', 1800, 59],
    ],
  ],
  [
    'juice',
    217836318,
    'Fresh bar',
    'Ֆրեշ բար',
    653.8,
    -257.8,
    -2.459,
    7.1,
    655.85,
    -259.99,
    [
      ['Apricot juice', 750, 24],
      ['Pomegranate and mint', 1250, 39],
    ],
  ],
  [
    'prime',
    217836313,
    'Coffee House Prime',
    'Քոֆի Հաուս Փրայմ',
    699.5,
    -232.6,
    0.8804,
    8.7,
    691.11,
    -227.32,
    [
      ['Armenian coffee', 600, 16],
      ['Gata and coffee', 1300, 48],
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
  pitch: 0.091,
}))

// The second forward-facing bay of the stepped retail strip. Keep the
// mapped Ice Lava shop at the end of the row. The menu is fictional.
function metroCoffee(east, south) {
  const at = (d) => ({ x: east + 596.6 + 0.662 * d, z: south - 212.75 - 0.7495 * d })
  const name = 'Coffeeman · Yeritasardakan'
  const facing = { yaw: Math.atan2(-0.662, -0.7495), pitch: 0.076, visit: true }
  return {
    id: 1077986486,
    name,
    hy: 'Քոֆիմեն · Երիտասարդական',
    aliases: ['Coffeeman', 'Isahakyan coffee', 'Metro coffee', 'Քոֆիմեն'],
    ...at(3.53),
    walk: [{ ...at(3.53), ...facing }],
    entrance: { ...at(1.43), ...facing },
    cafe: {
      ...at(1.33),
      name,
      district: 'ԻՍԱՀԱԿՅԱՆ',
      items: [
        ['Armenian coffee', 500, 17],
        ['Coffee and gata', 1100, 41],
      ],
    },
  }
}
export function abovyanStops(east, south, pins, historic) {
  const list = [
    ...historic,
    metroCoffee(east, south),
    ...pins.filter(
      (p) =>
        (upperHeights.has(p.id) && ![133000076, 31869252].includes(p.id)) ||
        [31623414, 32804172, 747236638, 475896782].includes(p.id),
    ),
  ]
  for (const q of [
    ...upperPlazas.filter((p) => p.name),
    ...upperCounters,
    upperSites.find((p) => p.key === 'books'),
  ]) {
    const { id, name, hy, u, v, x, z, pitch, angle } = q
    const pos = { x: east + u, z: south + v }
    const stop = list.find((p) => p.id === id && id) || {
      id,
      name,
      hy,
      ...pos,
      aliases: q.aliases || [],
      walk: [{ ...pos, yaw: Math.atan2(x - u, v - z), pitch, visit: true }],
    }
    if (q.items || q.key === 'books') {
      const door = { x: east + x - Math.sin(angle) * 1.52, z: south + z + Math.cos(angle) * 1.52 }
      stop.cafe = { ...door, name, district: 'ԱԲՈՎՅԱՆ', items: q.items, books: q.key === 'books' }
      stop.entrance = { ...stop.walk[0], ...door }
    }
    if (!list.includes(stop)) list.push(stop)
  }
  return list.sort((a, b) => b.z - a.z)
}
const views = [...upperSites, ...upperCounters, ...upperPlazas.filter((q) => q.name)]
export function upperClear(x, z) {
  if (inForecourt(x, z)) return true
  if (x < 287 || x > 1170 || z > 0 || z < -800) return false
  if (x < 470 && Math.hypot(x - 335, z + 420) < 11) return true
  if (portals.some(([a, b]) => Math.hypot(x - a, z - b) < 5)) return true
  return views.some((q) => {
    const dx = q.x - q.u,
      dz = q.z - q.v
    const t = Math.max(-0.27, Math.min(1, ((x - q.u) * dx + (z - q.v) * dz) / (dx * dx + dz * dz)))
    return (
      Math.hypot(x - q.u - t * dx, z - q.v - t * dz) < (q.key === 'metro' ? 10 : q.height > 12 ? 7.4 : 4.1)
    )
  })
}

// House-by-house assignments indexed by way, including the smaller rear
// wings with the same street number. Counts apply to the main elevation.
const homes = [
  // Lower infill around the historic quarter
  [32853598, 'arcades', 0xbf8568, 3],
  [475880209, 'studio', 0xd3b597, 3],
  [32804198, 'slabs', 0xe4caab, 5],
  [1015155504, 'yard', 0xbc8a6d, 9],
  [475880210, 'studio', 0xb89279, 4],
  // Tumanyan to Moskovyan
  [133369748, 'library', 0xe0b48d, 13],
  [133369749, 'rose', 0xcf8e78, 12],
  [133369750, 'portico', 0xc4937d, 8],
  [217810468, 'slabs', 0xc9aa91, 5],
  [133369754, 'arcades', 0xd4a084, 5],
  [375365229, 'yard', 0xb98e76, 4],
  [133369753, 'corner', 0xc78d73, 11],
  [821217190, 'studio', 0xc89882, 3],
  [32805745, 'terraces', 0xe4c097, 16],
  [49734481, 'library', 0xcf9f86, 19],
  [217811696, 'ochre', 0xc39172, 10],
  [821217182, 'yard', 0xbca38c, 2],
  [821217183, 'rose', 0xd09680, 11],
  [821217184, 'portico', 0xd09a7c, 2],
  [32805746, 'terraces', 0xd3ac8c, 16],
  [476292790, 'arcades', 0xc99176, 10],
  [351705142, 'kiosk', 0xe5d0b7, 3],
  [1314265236, 'kiosk', 0xc69774, 2],
  // Isahakyan and the climb to Koryun
  [217836318, 'portico', 0xdfb391, 10],
  [412870638, 'rose', 0xd3977b, 5],
  [827832146, 'kiosk', 0xb87865, 4],
  [995267350, 'yard', 0xc19676, 2],
  [49770052, 'ochre', 0xdfb593, 5],
  [217836309, 'corner', 0xc99176, 10],
  [894380656, 'kiosk', 0xb28368, 2],
  [223127181, 'library', 0xb5836e, 8],
  [810156169, 'yard', 0xd0a78d, 5],
  [217836311, 'terraces', 0xd5a585, 6],
  [1381118273, 'slabs', 0xb6967e, 5],
  [1381118271, 'yard', 0xbb967f, 3],
  [217836316, 'ochre', 0xd2a27d, 5],
  [217836313, 'rose', 0xc48d76, 6],
  [827842618, 'portico', 0xd69a7a, 7],
  [995267341, 'rust', 0xc48870, 5],
  [995267342, 'arcades', 0xe4b28d, 7],
  [217836315, 'corner', 0xd2957b, 6],
  // The projecting residential loggias opposite the medical campus
  [173938869, 'terraces', 0xd19a7e, 10],
  [217836312, 'terraces', 0xc48970, 9],
  [133000060, 'terraces', 0xe1b192, 12],
  [kitchen, 'kiosk', 0x999689, 2],
  [612348940, 'kiosk', 0x887b6b, 2],
  // University, hospital gardens and the north end
  [187141017, 'institution', 0xc5977a, 5],
  [173938866, 'yard', 0xcba288, 3],
  [173938864, 'institution', 0x846f65, 12],
  [424304088, 'studio', 0xdfbaa2, 9],
  [1381533993, 'yard', 0xd6a48e, 2],
  [626651840, 'institution', 0xc7937b, 3],
  [98621046, 'portico', 0xc98977, 4],
  [995267343, 'yard', 0xc29781, 3],
  [1075119337, 'kiosk', 0xcca888, 2],
  [132997168, 'ochre', 0xd1a586, 3],
  [132997169, 'studio', 0xd6b497, 3],
  [203078844, 'institution', 0xd1977d, 3],
  [133000071, 'institution', 0xcb8871, 10],
  // Junctions with Teryan, Isahakyan and the garden
  [56071057, 'institution', 0xc59376, 11],
  [1077986486, 'kiosk', 0xc89f7d, 3],
  [1381683115, 'kiosk', 0x777b78, 2],
  [1381683117, 'kiosk', 0xb89276, 4],
  [1314265237, 'kiosk', 0xb48e77, 2],
]
export const upperHomes = new Map(homes.map(([id, style, wall, bays]) => [id, { id, style, wall, bays }]))

// The exact same step profiles drive the meshes, character and wheels.
const flights = [
  ['chamber', 32, 2.05, 0, 1.05, 7, 0.48, 0],
  ['seminary', 11.545, 1.045, 0.091, 1.121, 7, 0.368, 0],
  ['clinic', 5.716, 0.143, 0.048, 1.174, 8, 0.367, 0],
  ['felinger', 3.748, 0.765, -0.413, 0.944, 9, 0.316, -3.372],
  ['felinger', 3.748, 0.765, 0.241, 0.944, 5, 0.316, 3.372],
]
export const upperSteps = flights.map(([key, ...profile]) => {
  const { x, z, angle } = upperSites.find((q) => q.key === key)
  return [x, z, angle, ...profile]
})
// Sidewalks and readers are specified relative to the shopfront or statue.
// Each end of a walk stays on the same side of the nearest carriageway.
const promenades = [
  ['chamber', 3, -15, 15, 6.72, 1.12],
  ['chamber', 5, 7, 7, 5.96, 0],
  ['chamber', 2, 15, 9.74, 42.92, 1.08],
  ['abovyanSchool', 2, -14, 16, 4.75, 1.39],
  ['metro', 3, -7.3, 6.2, 8.5, 1.24],
  ['metro', 2, 9.4, 15.5, 6.2, 1.13],
  ['metro', 1, 11.2, 11.2, 4.4, 0],
  ['metro', 5, -11.6, -11.6, 4.6, 0],
  ['medical', 6, -8, 4, 3.34, 1.215],
  ['medical', 4, 3.12, 3.12, 2.17, 0],
  ['ysuStairs', 4, 3.41, 3.41, 0.761, 0],
  ['seminary', 4, -13, 15, 6.328, 1.09],
  ['seminary', 2, 11, -14, 8.28, 1.36],
  ['clinic', 3, 14, -15, 4.437, 1.097],
  ['felinger', 1, -6, 6, 6.229, 1.28],
  ['museum', 0, 6.354, 6.354, 1.461, 0],
  ['museum', 5, -7.51, 7.51, 4.97, 0.87],
  ['books', 2, -5.734, -5.734, 1.393, 0],
  ['books', 5, 3.758, 3.758, 1.435, 0],
  ['books', 4, -11, 13, 3.895, 0.932],
  ['sas', 5, 11, -12, 3.888, 1.079],
  ['sas', 1, -6.115, -6.115, 1.706, 0],
  ['poet', 0, -11, 14, 4.751, 1.007],
  ['author', 2, -9.623, 8.376, 5.384, 1.099],
]
export const upperWalks = promenades.map(([key, i, from, to, d, speed]) => {
  const { x, z, angle } = [...upperSites, ...upperPlazas].find((p) => p.key === key)
  const point = (u) => [
    x + u * Math.cos(angle) - d * Math.sin(angle),
    z + u * Math.sin(angle) + d * Math.cos(angle),
  ]
  return [i, ...point(from), ...point(to), speed, Math.PI - angle]
})

export function upperFace(id, primary, width, yaw, floors) {
  return prospectFace(upperHomes, 0.832, id, primary, width, yaw, floors)
}
