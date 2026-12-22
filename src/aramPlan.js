import { prospectFace } from './mashtotsFronts.js'
// Local frontage centre and direction, pavement camera and building height.
// Signs, recessed entries and storeys follow photographs where available.
// No. 9 is absent from the building layer in the 16 December extract.
// The city heritage register gives a 16.9 by 13.5 m house. The gap at
// No. 7 narrows to 16.2 m in the game, so taper the rear party wall.
// A negative ID distinguishes this reconstruction from a mapped object.
export const manukyanId = -9009
export const manukyanFootprint = [-1627, 5658, -1748, 5546, -1837, 5648, -1719, 5757]
export const aramSites = [
  [
    'manukyan',
    manukyanId,
    'Aram Manukyan House',
    'Արամ Մանուկյանի տուն',
    -168.75,
    560.2,
    -2.395,
    -158.81,
    550.137,
    0.228,
    10.75,
    'Aram 9|9 Aram|Aram Manukyan House',
  ],
  [
    'ramada',
    20424609,
    'Ramada Hotel',
    'Ռամադա',
    -281.35,
    562.95,
    -2.411,
    -275.45,
    541.38,
    0.217,
    49.5,
    'Ramada|Ramada Hotel & Suites|15 Buzand',
  ],
  [
    'boulevard',
    532546012,
    'Boulevard Hotel',
    'Բուլվար հյուրանոց',
    -417.35,
    438.8,
    -2.395,
    -401.73,
    421.92,
    0.255,
    17.8,
    'Boulevard|37 Buzand',
  ],
  [
    'mansion',
    133144316,
    'Tadevosyan Mansion',
    'Թադևոսյանի առանձնատուն',
    -264.65,
    450.1,
    0.745,
    -265.88,
    472.09,
    0.244,
    12.79,
    'Aram 44|44 Aram|Tadevosyan House',
  ],
  [
    'sogh',
    1013678615,
    'Soghomonyan House',
    'Փանոս Սողոմոնյանի տուն',
    -159.35,
    568.9,
    -2.395,
    -154.14,
    557.38,
    0.069,
    5.38,
    'Aram 7|7 Aram',
  ],
  [
    'bank',
    82550759,
    'Old State Bank',
    'Պետական բանկի հին շենք',
    -370.8,
    356.85,
    0.765,
    -387.42,
    374.16,
    0.195,
    17.6,
    'Aram 54|54 Aram',
  ],
  [
    'cinema',
    472676586,
    'Cinema House',
    'Կինոյի տուն',
    405,
    1017.6,
    -2.035,
    423.78,
    1014.91,
    0.371,
    17.69,
    'Kino House|House of Cinema|18 Vardanants',
  ],
  [
    'song',
    33073874,
    'State Song Theatre',
    'Երգի պետական թատրոն',
    312.7,
    1108.35,
    -2.428,
    327.75,
    1090.96,
    0.222,
    31.46,
    'Song Theater|Song Theatre|13/1 Khanjyan',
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
  ...{
    cinema: { tx: 411.71, tz: 1024.3 },
    mansion: { tx: -260.24, tz: 454.17 },
    ramada: { tx: -289.54, tz: 555.61 },
  }[key],
}))
export const aramHeights = new Map([
  ...aramSites.map((q) => [q.id, q.height]),
  [82550763, 17.6], // The Koghbatsi side shares the bank cornice.
  [1302423845, 3.91],
  [1302334187, 3.94],
])
export const aramCounters = [
  [
    'bomboloni',
    218276874,
    'Bomboloni Donuts',
    'Բոմբոլոնի',
    207.7,
    870.9,
    2.628686,
    5.5,
    206.15,
    868.15,
    [
      ['Custard bombolone', 550, 19],
      ['Two doughnuts and coffee', 1400, 45],
    ],
  ],
  [
    'gyros',
    217841332,
    'Mr. Gyros',
    'Մր. Գիրոս',
    305.2,
    846.8,
    -2.093602,
    7.9,
    308.8,
    844.8,
    [
      ['Chicken gyros', 1200, 38],
      ['Gyros, fries and tan', 1800, 61],
    ],
  ],
  [
    'cheburek',
    1005602959,
    'CheburekMe',
    'ՉեբուրեկՄի',
    362.9,
    1164,
    -0.619238,
    6.3,
    365.3,
    1167.3,
    [
      ['Cheese cheburek', 650, 21],
      ['Meat cheburek and tan', 1100, 37],
    ],
  ],
  [
    'dargett',
    543695164,
    'Dargett',
    'Դարգեթ',
    -587.6,
    158.6,
    0.76,
    9.5,
    -595.28,
    166.68,
    [
      ['House lemonade', 750, 22],
      ['Burger and potatoes', 1850, 66],
    ],
  ],
  [
    'zero',
    133144295,
    'Ground Zero',
    'Գրաունդ Զիրո',
    -225.6,
    488.6,
    0.733,
    8.7,
    -232.35,
    499.14,
    [
      ['Espresso', 500, 17],
      ['Cheesecake and coffee', 1450, 49],
    ],
  ],
  [
    'boom',
    1063692910,
    'Sip n’ Go',
    'Սիփ ընդ Գո',
    -356.5,
    476.7,
    0.71146,
    6.3,
    -364.34,
    485.79,
    [
      ['Cappuccino', 650, 23],
      ['Brunch plate', 1750, 57],
    ],
  ],
  [
    'coffeehouse',
    1013315283,
    'Coffeeshop Company',
    'Քոֆիշոփ Քամփնի',
    -624.9,
    123.5,
    0.766,
    6.8,
    -633.08,
    131.94,
    [
      ['Americano', 550, 19],
      ['Cocoa and croissant', 1100, 44],
    ],
  ],
  [
    'kaze',
    20424660,
    'Kaze',
    'Կազե',
    -235,
    587.5,
    0.732,
    6.3,
    -241.17,
    594.39,
    [
      ['Green tea', 500, 16],
      ['Salmon roll', 1750, 56],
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
  pitch: 0.104,
}))
const towers = [
  [473366209, 'Diamond House', 'Դայմոնդ Հաուս', -671.6, 77.6, -703.91, 114.44, 0.357],
  [543695166, 'Aram 70', 'Արամի 70', -566.35, 176.35, -595.59, 206.5, 0.316],
].map(([id, name, hy, x, z, u, v, pitch]) => ({ id, name, hy, x, z, u, v, pitch }))
export function aramStops(pins, east, south) {
  const list = pins.filter((p) => p.id === 224539908 || aramHeights.has(p.id))
  for (const q of [...aramCounters, ...towers]) {
    const { name, hy, id, u, v, x, z, pitch, angle } = q
    const pos = { x: east + u, z: south + v }
    const stop = {
      name,
      hy,
      id,
      ...pos,
      walk: [{ ...pos, yaw: Math.atan2(x - u, v - z), pitch, visit: true }],
    }
    if (q.items) {
      const door = { x: east + x - Math.sin(angle) * 1.52, z: south + z + Math.cos(angle) * 1.52 }
      stop.cafe = {
        name,
        ...door,
        district:
          { gyros: 'ՎԱՐԴԱՆԱՆՑ', bomboloni: 'ՀԱՆՐԱՊԵՏՈՒԹՅԱՆ', cheburek: 'ԽԱՆՋՅԱՆ' }[q.key] ??
          (q.key === 'kaze' || q.key === 'boom' ? 'ԲՈՒԶԱՆԴ' : 'ԱՐԱՄԻ'),
        items: q.items,
      }
      stop.entrance = { ...stop.walk[0], ...door }
    }
    list.push(stop)
  }
  return list.sort((a, b) => b.z - a.z)
}
const views = [...aramSites, ...aramCounters, ...towers]
export function aramClear(x, z) {
  if (
    x > 195 &&
    x < 375 &&
    z > 834 &&
    z < 1176 &&
    aramCounters.some((q) => Math.hypot(q.u - x, q.v - z) < 4.48)
  )
    return true
  if (x < -775 || x > 482 || z < 0 || z > 1160 || Math.abs(z - 0.925 * x - 803) > 204) return false
  if (Math.hypot(x + 255.8, z - 458.43) < 6.3) return true
  return views.some((q) => {
    const dx = (q.tx ?? q.x) - q.u,
      dz = (q.tz ?? q.z) - q.v
    const t = Math.max(-0.25, Math.min(1, ((x - q.u) * dx + (z - q.v) * dz) / (dx * dx + dz * dz)))
    return Math.hypot(x - q.u - t * dx, z - q.v - t * dz) < (q.items ? 3.57 : 6.35)
  })
}
// Infill on the two parallel streets. Listed by street number and adjoining lots,
// including buildings that inherited a cross street or no address in the extract.
const blocks = [
  // Two low return buildings and the paired wings of No. 5A. The map
  // supplies footprint and entrance. Finishes and bay spacing are estimates.
  [173303010, 'yard', 0xa07968, 4],
  [591668504, 'basalt', 0x78665a, 3],
  [875235043, 'terraces', 0xc39178, 6],
  // Aram, from the gallery to Saryan. No. 5 belongs to the existing Abovyan block.
  [1556397989, 'institution', 0xd0ae8e, 11],
  [472038311, 'portico', 0xc58a73, 6],
  [472037956, 'slabs', 0xd9bda1, 12],
  [412964770, 'studio', 0xb68c74, 9],
  [532825045, 'kiosk', 0x907564, 5],
  [532825047, 'kiosk', 0x957263, 3],
  [1080618411, 'arcades', 0xb98164, 4],
  [133144295, 'basalt', 0x79655b, 5],
  [133144310, 'basalt', 0x846354, 4],
  [464557498, 'bayTower', 0xe3c4a1, 6],
  [82550810, 'institution', 0x86726a, 6],
  [226346225, 'rust', 0xc9997b, 4],
  [476054435, 'slabs', 0xe8c6a3, 5],
  [543695166, 'bayTower', 0xdca477, 4],
  [1013315283, 'arcades', 0xab735b, 2],
  [173302995, 'terraces', 0xcf9376, 6],
  [473366209, 'bayTower', 0xf0d7b6, 4],
  [473366212, 'rose', 0xcc8b74, 5],
  [473366211, 'corner', 0xd99e7e, 4],
  [217848044, 'terraces', 0xb77f65, 5],
  // Buzand. Both sections of No. 7 share their identification.
  [31728629, 'institution', 0xc78b76, 8],
  [31667078, 'ochre', 0xc79879, 6],
  [566063300, 'yard', 0xb28b76, 5],
  [362752278, 'studio', 0xe0b792, 12],
  [1523400941, 'portico', 0xb7816b, 12],
  [20424610, 'arcades', 0xce936e, 5],
  [20424660, 'rose', 0xb1846a, 13],
  [1063692914, 'basalt', 0x786155, 4],
  [1063692913, 'basalt', 0xa36d58, 5],
  [1063692912, 'basalt', 0x836552, 3],
  [1063692910, 'kiosk', 0x9d8575, 2],
  [1074553842, 'kiosk', 0xb38968, 4],
  [1063692908, 'kiosk', 0xb49178, 2],
  [532566177, 'basalt', 0x705c55, 3],
  [532566176, 'basalt', 0x895f4d, 3],
  [532566175, 'portico', 0x896658, 2],
  [20424658, 'basalt', 0x785e54, 4],
  [532546020, 'arcades', 0xe7c69f, 8],
  [1074553841, 'bayTower', 0xcda78e, 12],
  [534599511, 'yard', 0x96715f, 2],
  [534599512, 'yard', 0xad8472, 2],
  [532546021, 'corner', 0xb79780, 2],
  [532546017, 'library', 0xd9ac88, 9],
  [1042654432, 'kiosk', 0xae785f, 6],
  [603468226, 'bayTower', 0xc69c80, 6],
  [801972209, 'kiosk', 0xb68c75, 2],
  [603468225, 'bayTower', 0xd29876, 4],
  [603468223, 'studio', 0xd9c09f, 5],
  [603468224, 'bayTower', 0xc78f6d, 4],
  [800469024, 'corner', 0xd6b29e, 3],
  // Cross-street frontages overlooking the market, historic return walls and park towers.
  [119521902, 'terraces', 0xca9073, 7],
  [543695164, 'bayTower', 0xd9bb96, 6],
  [532546018, 'kiosk', 0xd9b591, 4],
  [476054437, 'arcades', 0xbd8369, 4],
  [476054432, 'studio', 0xc9a17e, 4],
  [464791034, 'bayTower', 0xe6c7a9, 6],
  [1052263297, 'yard', 0xa78374, 3],
  [411563343, 'slabs', 0xbda187, 7],
  [1013678614, 'basalt', 0x98765e, 3],
  [532825048, 'kiosk', 0xcb926e, 3],
  [1013678612, 'kiosk', 0xb78670, 3],
  [533016571, 'slabs', 0xd0aa8b, 5],
  [532825046, 'kiosk', 0x8e6a5c, 3],
  [1565320083, 'basalt', 0x69564c, 3],
  [20424662, 'portico', 0xaa7162, 6],
  [532580282, 'basalt', 0x806256, 3],
  [532583284, 'arcades', 0xaa7659, 7],
  [224539909, 'terraces', 0xc98970, 6],
  [31855154, 'institution', 0xd7ac90, 9],
  [31667080, 'institution', 0xce997d, 6],
  [218276874, 'portico', 0xc58f78, 5],
  [218703428, 'terraces', 0xe1a388, 6],
  [218703429, 'terraces', 0xd29672, 6],
  [31667076, 'library', 0xc5876c, 6],
  [217841330, 'corner', 0xce8c76, 6],
  [31667012, 'terraces', 0xbf8b70, 7],
  [472676588, 'slabs', 0xe0c9b1, 6],
  [1062617366, 'institution', 0xb47863, 7],
  [1303065660, 'kiosk', 0x926044, 2],
  [1302423844, 'yard', 0xb6997b, 2],
  [1074602984, 'kiosk', 0x764c38, 4],
  [1074602985, 'kiosk', 0x795340, 4],
  [1302334187, 'kiosk', 0x91684a, 4],
  [1302423836, 'kiosk', 0x70563f, 2],
  [1302423845, 'kiosk', 0x855d48, 2],
]
export const aramHomes = new Map(blocks.map(([id, style, wall, bays]) => [id, { id, style, wall, bays }]))
export function aramFace(...args) {
  const face = prospectFace(aramHomes, -0.746, ...args)
  return face && { ...face, aram: true }
}
