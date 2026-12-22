import { plazaStops } from './plazaPlan.js'
import { church, churchId } from './cathedralPlan.js'

export const kocharSites = [
  [
    'nacho',
    473051516,
    'Nacho Hotel',
    'Նաչո հյուրանոց',
    328.3,
    1500.25,
    -1.91,
    346,
    1491,
    0.327,
    16.8,
    '12 Yervand Kochar|Nacho by Stellar Hotels',
  ],
  [
    'bella',
    498269264,
    'Bella Hotel',
    'Բելլա հյուրանոց',
    144.4,
    1646,
    -1.1,
    158,
    1649,
    0.268,
    12.71,
    '6 Yervand Kochar|Hotel Bella',
  ],
  [
    'anga',
    498264547,
    'Anga Hotel',
    'Անգա հյուրանոց',
    49.3,
    1764.65,
    2.74,
    32,
    1757,
    0.378,
    20.4,
    'Anga Yerevan|35 Yervand Kochar',
  ],
  [
    'konyak',
    994927155,
    'Konyak Hotel',
    'Կոնյակ հյուրանոց',
    243.95,
    1971,
    -1.83,
    258,
    1961,
    0.454,
    25.66,
    '24 Rostom|Konyak Hotel Yerevan',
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
export const kocharHeights = new Map(kocharSites.map((q) => [q.id, q.height]))
// Pavement and sightline, in metres from the Kentron survey origin.
const houses = [
  [31651601, 'Yervand Kochar 1', 'Երվանդ Քոչար 1', 458.32, 1320.58, 467.1, 1339.65, 0.38],
  [31822897, 'Yervand Kochar 9', 'Երվանդ Քոչար 9', 211.84, 1573.61, 234.9, 1562, 0.32],
  [31822900, 'Yervand Kochar 13', 'Երվանդ Քոչար 13', 216.9, 1676.49, 241.1, 1668.45, 0.36],
  [49455696, 'Yervand Kochar 23', 'Երվանդ Քոչար 23', 140.45, 1793.63, 133.9, 1764.35, 0.5],
  [466450961, 'Yervand Kochar 24/4', 'Երվանդ Քոչար 24/4', -0.01, 1772.27, 9.35, 1754.45, 0.25],
  [31822895, 'Kajaznuni 2', 'Կաջազնունի 2', 362.01, 1552.42, 342.95, 1575.05, 0.29],
  [31822899, 'Simon Vratsyan 24', 'Սիմոն Վրացյան 24', 375.78, 1583.89, 394.55, 1587.95, 0.21],
  [32853607, 'Zavaryan 57/19', 'Զավարյան 57/19', 138.69, 1896.61, 163.05, 1889.05, 0.32],
  [33046284, 'Zavaryan 64', 'Զավարյան 64', 413.98, 1864.55, 421.55, 1888.9, 0.32],
  [229226696, 'Rostom 29', 'Ռոստոմ 29', 253.94, 1982.06, 279.65, 1973.8, 0.48],
  [33073773, 'Nar-Dos 73', 'Նար-Դոս 73', 402.69, 1982.47, 379.55, 1988.85, 0.38],
  [32389037, 'Nar-Dos 4', 'Նար-Դոս 4', -310.72, 2190.15, -312.2, 2214.1, 0.17],
  [32389039, 'Kristapor 9', 'Քրիստափոր 9', -83.91, 2367.53, -79.6, 2381.9, 0.25],
]
const kitchens = [
  [
    'Artashi Mot',
    'Արտաշի մոտ',
    229.8,
    1537.5,
    -0.7562,
    -0.6543,
    229,
    1530,
    [
      ['Pork shawarma', 1600, 49],
      ['Chicken and lavash', 1300, 39],
    ],
  ],
  [
    'Merhatsy',
    'Մեր հացը',
    218.4,
    1558.9,
    -0.212,
    -0.9773,
    215,
    1554,
    [
      ['Matnakash', 450, 16],
      ['Cheese borek', 800, 28],
    ],
  ],
  [
    'CoffeeRotti',
    'Քոֆի Ռոտի',
    159.8,
    1577.3,
    -0.5237,
    0.8519,
    161,
    1583,
    [
      ['Coffee bun', 650, 23],
      ['Cappuccino', 1100, 39],
    ],
  ],
  [
    'Harout bakery',
    'Հարութ',
    146.9,
    1585.2,
    0.7978,
    -0.603,
    148,
    1579,
    [
      ['Gata', 550, 19],
      ['Warm lavash', 450, 16],
    ],
  ],
]
export function cathedralStops(pins, east, south) {
  const point = (x, z) => ({ x: x + east, z: z + south })
  const pose = (x, z, pitch = 0, turn = 0) => ({
    ...church.world(x, z),
    yaw: church.angle + turn,
    pitch,
    visit: true,
  })
  const view = (name, hy, x, z, u, v, pitch) => {
    const p = { ...point(x, z), yaw: Math.atan2(u - x, z - v), pitch, visit: true }
    return { ...p, name, hy, walk: [p] }
  }
  const approach = pose(0, 179, 0.155)
  const tour = {
    ...approach,
    name: 'Cathedral walk',
    hy: 'Դեպի Մայր տաճար',
    lookout: approach,
    curb: point(-95, 1441.95),
    tour: 'Walk inside',
    walk: [approach, church.world(0, 86), church.world(0, 20), church.world(0, -23), pose(0, -43.5, 0.23)],
  }
  const visit = (name, hy, p, ...via) => ({ ...p, name, hy, curb: church.world(0, 25.08), walk: [...via, p] })
  const gallery = [church.world(0, 7), church.world(0, -14)]
  const monument = view('General Andranik', 'Զորավար Անդրանիկ', -36, 1408, -22.6, 1401.9, 0.24)
  monument.curb = point(-96, 1405)
  return [
    tour,
    pins.find((p) => p.id === churchId),
    visit('West arches', 'Արևմտյան կամարներ', pose(0, 36, 0.36)),
    visit('Bell tower', 'Զանգակատուն', pose(0, 7, 0.27)),
    visit('Candle stand', 'Մոմակալ', pose(-6.27, -21.42, -0.018, -0.69), ...gallery, church.world(0, -21.42)),
    visit('Cathedral nave', 'Մայր տաճար', pose(0, -42, 0.19), ...gallery),
    visit('Chandeliers', 'Ջահեր', pose(0, -48, 0.35), ...gallery),
    visit('West terrace', 'Արևմտյան հարթակ', pose(0, 8, -0.16, Math.PI)),
    monument,
    ...kocharSites.map((q) => pins.find((p) => p.id === q.id)),
    ...kitchens.map(([name, hy, x, z, nx, nz, u, v, items]) => {
      const entrance = {
        ...point(x + 2.26 * nx, z + 2.26 * nz),
        visit: true,
        pitch: 0.072,
        yaw: Math.atan2(-nx, nz),
      }
      return {
        ...view(name, hy, u, v, x, z, 0.072),
        viaView: true,
        entrance,
        cafe: { ...entrance, name, items, district: 'ԵՐՎԱՆԴ ՔՈՉԱՐ' },
      }
    }),
    ...plazaStops(east, south, true),
    ...houses.map(([id, ...args]) => ({ ...view(...args), id })),
  ]
}

// Reserve just the storefront and the line to its doorway for street trees.
const entries = [
  ...kocharSites.map((q) => [q.x, q.z, q.u, q.v]),
  ...kitchens.map(([, , x, z, , , u, v]) => [x, z, u, v]),
]
export function kocharClear(x, z) {
  if (x < 18 || x > 353 || z < 1481 || z > 1980) return false
  for (const [a, b, u, v] of entries) {
    const dx = u - a,
      dz = v - b,
      t = Math.min(1, Math.max(0, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)))
    if ((x - a - t * dx) ** 2 + (z - b - t * dz) ** 2 < 14.44) return true
  }
  return false
}
