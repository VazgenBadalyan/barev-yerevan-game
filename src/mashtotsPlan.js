import { prospectFace } from './mashtotsFronts.js'
// Street elevations in the local east/south grid, from the bridge end
// towards Matenadaran. The model key and the viewpoint share one footprint.
export const mashtotsSites = [
  // key, OSM id, name, Armenian, local origin, heading, camera, pitch, height, aliases
  [
    'hotel',
    33076787,
    'Metropol Hotel',
    'Մետրոպոլ հյուրանոց',
    -1141.6,
    1166.35,
    2.33,
    -1190.14,
    1188.49,
    0.232,
    22.86,
    'Metropol|Hotel Metropol',
  ],
  [
    'hayart',
    380061633,
    'HayArt Center',
    'ՀայԱրտ',
    -804.5,
    625.35,
    -0.76,
    -781.08,
    649.99,
    0.159,
    10.21,
    'Hay Art|HayArt|Isabekyan Gallery|Էդուարդ Իսաբեկյան',
  ],
  [
    'gallery',
    82550780,
    'Modern Art Museum',
    'Ժամանակակից արվեստի թանգարան',
    -742.9,
    553.6,
    -0.8345,
    -717.74,
    576.45,
    0.159,
    6.648,
    'MAMY|Museum of Modern Art|Modern Art|7 Mashtots',
  ],
  [
    'theatre',
    82550819,
    'House of the Actor',
    'Դերասանի տուն',
    -592.6,
    374.55,
    -0.83,
    -580.06,
    386.02,
    0.288,
    12.46,
    'Actors House|Theatre Union',
  ],
  [
    'school',
    98621053,
    'Shahumyan School',
    'Շահումյանի անվան դպրոց',
    -205.5,
    -38.85,
    -0.82,
    -177.9,
    -13.1,
    0.179,
    13.82,
    'School No. 1|Shahumyan School No. 1',
  ],
  [
    'actors',
    473048628,
    'Actors’ Apartments',
    'Դերասանների շենք',
    186.7,
    -405.45,
    2.3,
    162.09,
    -427.44,
    0.236,
    17.32,
    'Actors Residential Building|48 Mashtots',
  ],
  [
    'nairi',
    133000066,
    'Nairi Cinema',
    'Նաիրի կինոթատրոն',
    242.7,
    -463.4,
    1.42,
    224.05,
    -458.62,
    0.387,
    18.94,
    'Cinema Nairi|Nayiri|Kino Nairi|Նաիրի',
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
export const mashtotsHeights = new Map([...mashtotsSites.map((q) => [q.id, q.height]), [5680379, 10.21]])
export const mashtotsSteps = [-205.5, -38.85, -0.82, 9.48, 0.88, 0, 1.08, 7, 0.42]
export const artWings = 5680379

// Selected materials, architectural vocabulary and bay counts per property.
// Shorter edges of a split footprint are fitted independently. The source's
// street, number, storeys and frontage normals are kept in kentron.json.
const homes = [
  [169632898, 'institution', 0xe6d3b6, 6],
  [218664820, 'terraces', 0xc8a390, 13],
  [218664810, 'corner', 0xe8b698, 6],
  [218664812, 'portico', 0xffdbb6, 13],
  [1009503964, 'terraces', 0xcca491, 5],
  [1011874350, 'yard', 0xc89865, 3],
  [1042654392, 'yard', 0xbda894, 3],
  [33045814, 'portico', 0xd7ae8e, 29],
  [1011874354, 'yard', 0xd0b493, 3],
  [1337629431, 'kiosk', 0x95725e, 2],
  [82550806, 'studio', 0xac7763, 8],
  [218635811, 'arcades', 0xd5a17d, 18],
  [642928742, 'yard', 0x99765f, 4],
  [33045819, 'terraces', 0xe3a58b, 15],
  [1042654395, 'yard', 0xe3d2ad, 2],
  [678714066, 'yard', 0xbd7a56, 4],
  [33045821, 'corner', 0xffc8a4, 12],
  [543673138, 'arcades', 0xda9b74, 11],
  [543673139, 'portico', 0xbfa693, 15],
  [543673137, 'portico', 0xffdabf, 9],
  [1042654399, 'yard', 0xd9a377, 2],
  [543673136, 'terraces', 0xd9bf99, 8],
  [1042654400, 'yard', 0xb8886a, 4],
  [798913978, 'studio', 0xe1c2a4, 3],
  [133142445, 'arcades', 0xe6b7a0, 19],
  [49735117, 'terraces', 0xc49071, 22],
  [218664809, 'portico', 0xc79178, 5],
  [330130545, 'arcades', 0xcba381, 19],
  [49735115, 'rose', 0xffc4b4, 17],
  [404829457, 'yard', 0xecd4a9, 3],
  [33291484, 'library', 0xf0cab5, 27],
  [82550769, 'arcades', 0xb9987d, 9],
  [82550801, 'slabs', 0xb49f94, 11],
  [492049148, 'kiosk', 0x786d64, 3],
  [1050758065, 'kiosk', 0xb19b81, 2],
  [1042654429, 'kiosk', 0x865044, 4],
  [487823488, 'kiosk', 0x797a7c, 3],
  [1042654430, 'kiosk', 0x964432, 3],
  [82550809, 'slabs', 0xb9a395, 14],
  [1042654431, 'kiosk', 0xdbad83, 2],
  [33292330, 'institution', 0xf8d7b0, 11],
  [472859564, 'yard', 0xca9a75, 3],
  [19991019, 'studio', 0x947a69, 12],
  [33292335, 'yard', 0xb58268, 4],
  [218703432, 'portico', 0xeebd9d, 15],
  [1457643764, 'yard', 0xedc6a8, 3],
  [173656555, 'arcades', 0xc99d7b, 16],
  [472859563, 'terraces', 0xe1cbb0, 3],
  [167997259, 'corner', 0xe6ceb1, 4],
  [218703431, 'terraces', 0xefb293, 3],
  [82550784, 'terraces', 0xd6ae9c, 7],
  [98621070, 'rose', 0xe6af9d, 5],
  [218703436, 'institution', 0xf2d3b5, 8],
  [220625973, 'corner', 0xc5987c, 8],
  [33292765, 'terraces', 0xffdcbb, 24],
  [49770041, 'slabs', 0xe1c4aa, 14],
  [98621071, 'arcades', 0xf4ccab, 7],
  [662851648, 'institution', 0xdfb292, 5],
  [956615621, 'kiosk', 0x8a6656, 2],
  [476047383, 'rust', 0xb4684c, 11],
  [476047385, 'portico', 0xf4cdae, 19],
  [82550775, 'terraces', 0xeec5a4, 7],
  [223846608, 'kiosk', 0x998882, 2],
  [82681414, 'slabs', 0xbeb3a7, 7],
  [631060830, 'ochre', 0xf1c98a, 6],
  [476047387, 'portico', 0xb4937d, 5],
  [631060829, 'ochre', 0xe6ba83, 7],
  [476054431, 'studio', 0xb88b72, 5],
  [168367693, 'slabs', 0xd5a591, 6],
  [168367656, 'slabs', 0xd69e87, 4],
  [445336952, 'corner', 0xeedab9, 5],
  [33230613, 'arcades', 0xf0c09d, 9],
  [1013678629, 'portico', 0xc59275, 4],
  [1096487931, 'kiosk', 0x433931, 1],
  [49170989, 'institution', 0xffcfac, 16],
  [217850623, 'portico', 0xedc9ac, 27],
  [819526203, 'arcades', 0xefb68c, 11],
  [1252633287, 'rose', 0xe9ab97, 16],
  [995267344, 'kiosk', 0xb0a48f, 4],
  [49770053, 'yard', 0xce876a, 8],
  [49173320, 'terraces', 0xc69d82, 16],
  [424024931, 'terraces', 0xd2b394, 5],
  [132427476, 'corner', 0xe4bb9d, 9],
  [1252633288, 'portico', 0xf0caaa, 9],
  [967621295, 'yard', 0xb59c86, 2],
  [33075067, 'studio', 0xeeb193, 32],
  [56071062, 'rust', 0xa65e4b, 5],
  [769583482, 'arcades', 0xdb9f85, 12],
  [425856634, 'institution', 0xd8b891, 5],
  [560562200, 'institution', 0xeac699, 2],
  [425856636, 'institution', 0xe1c9a1, 11],
  [49343543, 'rose', 0xda967d, 5],
  [168367915, 'terraces', 0xcd9e8a, 12],
]
export const mashtotsHouses = new Map(homes.map(([id, style, wall, bays]) => [id, { id, style, wall, bays }]))
export function mashtotsFace(id, primary, width, yaw, floors) {
  return prospectFace(mashtotsHouses, 0.824, id, primary, width, yaw, floors)
}

// The interaction is at the actual storefront. The visit camera stands
// a few metres back on the same sidewalk, outside the traffic lane.
export const counters = [
  {
    key: 'tavern',
    id: 218635811,
    name: 'Hin Zangezur',
    hy: 'Հին Զանգեզուր',
    x: -935.9,
    z: 759.4,
    angle: -2.386,
    width: 9.5,
    u: -932.35,
    v: 755.53,
    pitch: 0.126,
    items: [
      ['Spas and lavash', 900, 30],
      ['Khorovats and herbs', 2100, 68],
    ],
  },
  {
    key: 'books',
    id: 33291484,
    name: 'Bookinist',
    hy: 'Բուկինիստ',
    x: -525.1,
    z: 374.7,
    angle: 2.31,
    width: 7.1,
    u: -531.2,
    v: 369.14,
    pitch: 0.105,
    aliases: ['Bookstore', 'Bukinist', 'Bookshop'],
  },
  {
    key: 'coffee',
    id: 98621071,
    name: 'Coffeeman',
    hy: 'Քոֆիմեն',
    x: -360.8,
    z: 136.5,
    angle: -0.83,
    width: 7.9,
    u: -354.16,
    v: 142.57,
    pitch: 0.09,
    items: [
      ['Armenian coffee', 600, 21],
      ['Coffee and a honey slice', 1250, 42],
    ],
  },
  {
    key: 'crumbs',
    id: 33230613,
    name: 'Crumbs',
    hy: 'Քրամբս',
    x: -115.7,
    z: -153,
    angle: -2.24,
    width: 8.7,
    u: -113.15,
    v: -155.02,
    pitch: 0.092,
    items: [
      ['Apricot pastry', 650, 22],
      ['Lavash wrap and tea', 1550, 50],
    ],
  },
  {
    key: 'ponchik',
    id: 132427476,
    name: 'Grand Candy',
    hy: 'Պոնչիկանոց',
    x: 346.3,
    z: -582.3,
    angle: 2.31,
    width: 6.3,
    u: 343.53,
    v: -584.83,
    pitch: 0.132,
    aliases: ['Ponchikanots', 'Ponchikanoc', 'Գրանդ Քենդի'],
    items: [
      ['Vanilla ponchik', 350, 18],
      ['Two ponchiks and cocoa', 900, 43],
    ],
  },
]
export function customWindow(id, x, z) {
  return counters.some((c) => id === c.id && Math.hypot(c.x - x, c.z - z) < 0.36)
}
const balconies = [
  [218664810, 'Mashtots 2', 'Մաշտոցի 2', -1090.4, 936.21, -1050.95, 960.35, 0.185],
  [49735115, 'Mashtots 9', 'Մաշտոցի 9', -658.18, 516.47, -684.25, 491.65, 0.22],
  [476047383, 'Mashtots 27', 'Մաշտոցի 27', -317.49, 102.11, -324.25, 95.8, 0.388],
  [33292765, 'Mashtots 38', 'Մաշտոցի 38', -308.89, 84.49, -282.6, 105.75, 0.206],
  [1252633288, 'Mashtots 45', 'Մաշտոցի 45', 294.68, -566.91, 288.1, -573.05, 0.366],
]
export function mashtotsStops(east, south, pins) {
  const list = pins.filter((p) => mashtotsHeights.has(p.id) || [235841246, 82550823, 20960090].includes(p.id))
  const view = (id, name, hy, u, v, x, z, pitch) => {
    const pos = { x: east + u, z: south + v }
    return { id, name, hy, ...pos, walk: [{ ...pos, yaw: Math.atan2(x - u, v - z), pitch, visit: true }] }
  }
  for (const a of balconies) list.push(view(...a))
  for (const c of counters) {
    const stop = view(c.id, c.name, c.hy, c.u, c.v, c.x, c.z, c.pitch)
    const door = { x: east + c.x - Math.sin(c.angle) * 1.52, z: south + c.z + Math.cos(c.angle) * 1.52 }
    stop.cafe = { ...door, name: c.name, district: 'ՄԱՇՏՈՑ', items: c.items, books: c.key === 'books' }
    stop.entrance = { ...stop.walk[0], ...door }
    stop.aliases = c.aliases || []
    list.push(stop)
  }
  return list.sort((a, b) => b.z - a.z)
}
const views = [...mashtotsSites, ...counters, ...balconies.map(([, , , u, v, x, z]) => ({ u, v, x, z }))]
export function mashtotsClear(x, z) {
  if (x < -1220 || x > 575 || z < -830 || z > 1220 || Math.abs(x + z * 0.9 + 122) > 260) return false
  return views.some((q) => {
    const dx = q.x - q.u,
      dz = q.z - q.v
    const t = Math.max(-0.26, Math.min(1, ((x - q.u) * dx + (z - q.v) * dz) / (dx * dx + dz * dz)))
    return (
      Math.hypot(x - q.u - t * dx, z - q.v - t * dz) <
      (q.key === 'actors' || q.key === 'nairi' || q.key === 'hotel' ? 8.1 : 4.22)
    )
  })
}
