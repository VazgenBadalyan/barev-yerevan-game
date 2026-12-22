import { pyunikPenalty, tennisWalk } from './pyunikPlan.js'
import { kievyan, onKievyan, belowDeck } from './kievyanPlan.js'
import { hamalir, memory, bowl, dalma, museum, at } from './westHill.js'
// Survey grid in metres from the same origin as the street extract. Each
// row describes the street-facing wall, including the split tower footprints.
export const properties = [
  [
    463057816,
    '1/2',
    'Tsitsernakaberd 1/2',
    'Ծիծեռնակաբերդի խճուղի 1/2',
    -2195.2,
    704.35,
    2.04,
    39.7,
    12,
    0xbd9c80,
    '',
    'tower',
  ],
  [
    463057817,
    '1/3',
    'Tsitsernakaberd 1/3',
    'Ծիծեռնակաբերդի խճուղի 1/3',
    -2125.45,
    604.3,
    -2.68,
    39.7,
    12,
    0xb99378,
    '',
    'tower',
  ],
  [
    189789206,
    '7/1',
    'Orange Hotel',
    'Օրանժ հյուրանոց',
    -2260.2,
    226.55,
    3.11,
    7.29,
    2,
    0xc5b7a5,
    'ORANGE HOTEL',
    'glass',
  ],
  [
    376714337,
    '7/1',
    'Orange Fitness',
    'Օրանժ Ֆիթնես',
    -2298.4,
    214.1,
    -0.04,
    7.3,
    2,
    0xa5a6a1,
    'ORANGE FITNESS',
    'glass',
  ],
  [379074049, '8', 'El Garden', 'Էլ Գարդեն', -2852.2, -201.65, 2.28, 8.3, 2, 0xa07761, 'EL GARDEN', 'villa'],
  [
    456091962,
    '10',
    'Khanjyan Mansion',
    'Աղասի Խանջյանի առանձնատուն',
    -1822.45,
    291.4,
    1.86,
    8.7,
    2,
    0xcfa789,
    '',
    'villa',
  ],
  [379074873, '16', 'Pyunic', 'Փյունիկ', -2173.6, 231.15, -0.01, 10.6, 3, 0xe1ccab, 'ՓՅՈՒՆԻԿ', 'terrace'],
  [16229546, '2', 'RAN Oil', 'ՌԱՆ ՕՅԼ', -2020.75, 675.1, 3.12, 6.8, 1, 0x9d9a94, 'RAN OIL', 'fuel'],
  [
    1005877370,
    '1/1',
    'Tsitsernakaberd 1/1',
    'Ծիծեռնակաբերդի խճուղի 1/1',
    -2046.35,
    648.55,
    -2.12,
    6.8,
    2,
    0xcbad92,
    '',
    'terrace',
  ],
  [
    1005877373,
    '4/5',
    'Tsitsernakaberd 4/5',
    'Ծիծեռնակաբերդի խճուղի 4/5',
    -2197.85,
    398.8,
    -1.97,
    4.94,
    1,
    0xba8873,
    '4/5',
    'terrace',
  ],
  [
    1005877371,
    '4/6',
    'Tsitsernakaberd 4/6',
    'Ծիծեռնակաբերդի խճուղի 4/6',
    -2213.4,
    434.65,
    2.42,
    4.52,
    1,
    0xd4b69c,
    '4/6',
    'terrace',
  ],
  [
    1005877372,
    '4/7',
    'Tsitsernakaberd 4/7',
    'Ծիծեռնակաբերդի խճուղի 4/7',
    -2205.8,
    379.15,
    -1.65,
    4.31,
    1,
    0xd5cbbb,
    '4/7',
    'glass',
  ],
  [
    16251187,
    '2/8',
    'Tsitsernakaberd 2/8',
    'Ծիծեռնակաբերդի խճուղի 2/8',
    -2338.65,
    -136.55,
    1.92,
    3.25,
    1,
    0x997665,
    '2/8',
    'service',
  ],
  [
    439925782,
    '8/1',
    'Tsitsernakaberd 8/1',
    'Ծիծեռնակաբերդի խճուղի 8/1',
    -2450.65,
    208.15,
    -0.76,
    19.1,
    5,
    0xd8aa8c,
    '8/1',
    'terrace',
  ],
  [
    379074870,
    '6/3',
    'Tsitsernakaberd 6/3',
    'Ծիծեռնակաբերդի խճուղի 6/3',
    -2415.65,
    233.75,
    -0.07,
    3.25,
    1,
    0xbc9c80,
    '6/3',
    'service',
  ],
  [
    82692862,
    '2',
    'Leningradyan 2',
    'Լենինգրադյան 2',
    -3032.5,
    -561.3,
    -0.66,
    17.1,
    5,
    0xb48373,
    '2',
    'terrace',
  ],
  [
    379083187,
    '1/6',
    'Park Bridge',
    'Պարկ Բրիջ',
    -2905.95,
    -568.65,
    0.01,
    7.3,
    2,
    0xb49e84,
    'PARK BRIDGE',
    'glass',
  ],
  [
    117960813,
    '77/1',
    'Naberezhni Hotel',
    'Հրազդանի կիրճ 77/1',
    -1962.9,
    -507.6,
    -2.56,
    16,
    4,
    0xd4b99a,
    'NABEREZHNI',
    'terrace',
  ],
]
export const hillHeights = new Map([
  [33169374, 36.6],
  [116719155, 24.5],
  [15806889, 44],
  [15586629, 10],
  [18474969, 59],
  ...properties.map((r) => [r[0], r[7]]),
])
const view = (site, x, z, pitch, angle = 0) => ({
  ...site.world(x, z),
  yaw: site.angle + angle,
  pitch,
  visit: true,
})
const stop = (id, name, hy, pos, aliases = '', walk = [pos]) => ({
  id,
  name,
  hy,
  ...pos,
  aliases: aliases.split('|').filter(Boolean),
  walk,
})
const pi = Math.PI
const start = view(hamalir, -14.63, 285, 0.207)
const top = view(hamalir, -14.63, 92, 0.365)
const steps = [start, top]
const entry = view(memory, -43, 0, 0.057, pi / 2)
const flame = view(memory, -3.43, 0, -0.125, pi / 2)
const memorial = [at(-2090, -51), at(-2118, -58), at(-2129, -87), entry, flame]
const gate = view(bowl, 0, 143, 0.18)
const centre = view(bowl, 0, 0, 0.146, pi)
const pitch = [gate, view(bowl, 0, 40, 0.014), centre]
const penalty = view(bowl, 40.72, 0, -0.061, pi / 2)
const front = view(dalma, -2, 48, 0.199, Math.atan2(8.9, 48))
export const westTour = [
  {
    ...stop(
      33169374,
      'Hamalir',
      'Համալիր',
      start,
      'Karen Demirchyan Sports and Concerts Complex|Tsitsernakaberd Highway 1|Կարեն Դեմիրճյանի անվան մարզահամերգային համալիր',
      steps,
    ),
    curb: start,
    lookout: start,
    tour: 'Climb to Hamalir',
    guide: 'Follow the left stairs past the fountains',
  },
  stop(33169374, 'Hamalir plaza', 'Համալիրի հրապարակ', view(hamalir, 0, 125.65, 0.268)),
  stop(33169374, 'Fountain stairs', 'Համալիրի աստիճաններ', view(hamalir, -14, 128, -0.157, pi)),
  {
    ...stop(15806889, 'Tsitsernakaberd', 'Ծիծեռնակաբերդ', entry, 'Armenian Genocide Memorial|1915', memorial),
    curb: memorial[0],
    lookout: entry,
    tour: 'Walk to the flame',
    guide: 'Go between the slabs · E to place a flower',
  },
  stop(15806889, 'Eternal flame · 1915', 'Անմար կրակ', flame, '1915', memorial),
  stop(15806889, 'Memorial wall', 'Հուշապատ', view(memory, -122, -2, 0.246, pi / 2 - 0.056), 'Spire', [
    ...memorial.slice(0, 3),
    view(memory, -122, -2, 0.246, pi / 2 - 0.056),
  ]),
  stop(15586629, 'Genocide Museum', 'Հայոց ցեղասպանության թանգարան', view(museum, 0, 37, 0.11)),
  {
    ...stop(18474969, 'Hrazdan Stadium', 'Հրազդան մարզադաշտ', gate, 'Stadion Hrazdan|West gate', pitch),
    curb: gate,
    lookout: gate,
    tour: 'Walk onto pitch',
    guide: 'Through the west stand · E at the penalty spot',
  },
  stop(18474969, 'Hrazdan pitch', 'Հրազդանի խաղադաշտ', centre, 'Centre circle', pitch),
  stop(18474969, 'Hrazdan penalty', 'Հրազդանի 11 մետրանոց', penalty, 'Penalty spot|Football', [
    ...pitch,
    penalty,
  ]),
  stop(116719155, 'Dalma Garden Mall', 'Դալմա Գարդեն Մոլ', front, 'Tsitsernakaberd Highway 3'),
  pyunikPenalty,
  tennisWalk,
  stop(116719155, 'Dalma portico', 'Դալմայի մուտք', view(dalma, 12, 16.5, 0.386, Math.atan2(-5.1, 16.5))),
]

const bend = view(bowl, 68, -7, 0.133, pi + Math.atan2(68, 91))
westTour.push(stop(18474969, 'South bend', 'Հարավային տրիբունա', bend, 'Hrazdan track', [...pitch, bend]))
const halfway = view(hamalir, -14.62, 175, 0.168, 0.113)
westTour.push(
  stop(33169374, 'Above the fountains', 'Համալիրի շատրվաններ', halfway, 'Hamalir staircase', [
    start,
    halfway,
  ]),
  stop(33169374, 'Bronze relief', 'Համալիրի բարձրաքանդակ', view(hamalir, -42, 123, 0.217, 0.52)),
  stop(33169374, 'Concert hall wing', 'Համերգասրահ', view(hamalir, -120, 39, 0.224, 1.112)),
)
westTour.push(
  stop(
    null,
    'Kievyan Bridge',
    'Կիևյան կամուրջ',
    view(kievyan, 96, -11.45, 0.029, -1.65),
    'Ararat from Kievyan|Great Bridge of Hrazdan|Kievian bridge|Հրազդանի մեծ կամուրջ',
  ),
  stop(null, 'Under the arch', 'Կամրջի տակ', view(kievyan, 21, -104, 0.315, 3.33), 'Hrazdan Riverbank Road'),
)
export function hillLabel(p) {
  if (!belowDeck(p.y) && onKievyan(p.x, p.z)) return 'Kievyan Bridge'
  if (p.x > -7480 || p.z < 2300 || p.z > 3890) return ''
  const a = hamalir.local(p.x, p.z)
  if (Math.abs(a.x) < 21 && a.z > 126 && a.z < 285) return 'Hamalir stairs'
  if (Math.hypot(a.x, a.z) < 123) return 'Hamalir'
  const r = Math.hypot(memory.origin.x - p.x, memory.origin.z - p.z)
  if (r < 15) return 'Eternal flame'
  if (r < 57) return 'Tsitsernakaberd'
  const b = bowl.local(p.x, p.z)
  if (Math.hypot(b.x - 41.5, b.z) < 2.45) return 'Hrazdan penalty'
  if (Math.hypot(Math.max(0, Math.abs(b.x) - 47.3), b.z) < 94) return 'Hrazdan Stadium'
  return ''
}
// Keep stops clear of traffic. In tight courtyards the best view can be
// opposite the entrance, or along the street looking back towards it.
const viewpoints = [
  [-2224.63, 689.43, 0.447],
  [-2097.84, 548.79, 0.25],
  [-2261.15, 196.56, 0.222],
  [-2298, 224.09, 0.157],
  [-2861.31, -209.46, 0.191],
  [-1834.91, 287.69, 0.167],
  [-2173.44, 247.15, 0.187],
  [-2025.57, 663.2, 0.106],
  [-2040.42, 633.34, 0.083],
  [-2184.03, 392.97, 0.177],
  [-2223.31, 423.39, 0.177],
  [-2185.86, 377.57, 0.197],
  [-2349.93, -140.66, -0.017],
  [-2433.91, 229.49, 0.245],
  [-2414.81, 245.72, -0.017],
  [-3013.13, -530.76, 0.187],
  [-2906.07, -556.65, 0.1],
  [-1945.2, -525.88, 0.214],
]
for (const [i, [id, number, name, hy, x, z]] of properties.entries()) {
  const [u, v, pitch] = viewpoints[i]
  const alias =
    i < 15
      ? 'Tsitsernakaberd Highway ' + number + '|Ծիծեռնակաբերդի խճուղի ' + number
      : i === 17
        ? 'Hrazdan Gorge Street 77/1'
        : ''
  westTour.push(stop(id, name, hy, { ...at(u, v), yaw: Math.atan2(x - u, v - z), pitch, visit: true }, alias))
}
export const parking = [
  [-14, 14],
  [-11, 14],
  [-7, 14],
  [-6, 14],
  [5, 14],
  [8, 14],
  [9, 14],
  [13, 14],
  [-12, 31],
  [-9, 31],
  [-5, 31],
  [5, 31],
  [7, 31],
  [8, 31],
  [11, 31],
].map(([n, z]) => [(n + 0.5) * 2.75, z])
// Reserve the space from each door to just behind the player's camera.
const approaches = properties.map((row, i) => {
  const [u, v] = viewpoints[i],
    x = row[4],
    z = row[5],
    dx = u - x,
    dz = v - z,
    l = Math.hypot(dx, dz)
  return { x, z, c: dx / l, s: dz / l, l }
})
export function clearFront(x, z) {
  if (x > -1760 || x < -3100 || z > 800 || z < -620) return false
  return approaches.some((a) => {
    const dx = x - a.x,
      dz = z - a.z
    if (Math.abs(dx * a.s - dz * a.c) > 3.95) return false
    const d = dx * a.c + dz * a.s
    return d > -1 && d < a.l + 6
  })
}
