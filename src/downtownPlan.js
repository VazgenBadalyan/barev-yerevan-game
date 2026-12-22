import records from './downtownElevations.json' with { type: 'json' }
import { prospectKey } from './prospectPlan.js'
import { fitBlock } from './corePlan.js'

const finishes = {
  folk: [0xd5a298, 27],
  amar: [0xab7041, 21],
  rescue: [0xcc8d78, 27],
  pavilion: [0x936342, 23],
  riverside: [0xddae88, 22],
  museum: [0xe4cf94, 21],
  mime: [0xc7baac, 1],
  hall: [0xb77662, 27],
  poet: [0xc99178, 27],
  moskovyan: [0xe1b573, 24],
}
export function hasDowntown(id, c) {
  return Object.hasOwn(records, prospectKey(id, c))
}
export function fitDowntown(p, id, c, pts) {
  if (!p || c[0] < -31500 || c[0] > 30000 || c[1] < -16500 || c[1] > 15400) return
  return fitBlock(p, 'downtown', id, pts, records[prospectKey(id, c)], finishes)
}
export const downtownSigns = [
  ['ԿԱՐԵՆ ԴԵՄԻՐՃՅԱՆԻ ԹԱՆԳԱՐԱՆ', '#292522', '#ebdbb5'],
  ['ՍԻԼՎԱ ԿԱՊՈՒՏԻԿՅԱՆԻ ՏՈՒՆ-ԹԱՆԳԱՐԱՆ', '#d5d4c0', '#323b39'],
  ['ՄՆՋԱԽԱՂԻ ՊԵՏԱԿԱՆ ԹԱՏՐՈՆ', '#432d2d', '#fff1ce'],
  ['ԱԼԲԵՐՏ ԱԶԱՐՅԱՆ • ՄԱՐԶԱԴՊՐՈՑ', '#272c36', '#eee7db'],
  ['FOLK ARTS', '#f5c9b4', '#a13e32'],
  ['ԺՈՂՈՎՐԴԱԿԱՆ ԱՐՎԵՍՏ', '#bd243a', '#ffe8dd'],
  ['A M A R', '#ab7741', '#fff6d6'],
]
// Door views, in map metres. The pins lead to the pavement, and the
// info markers sit on a facade rather than at the centre of the polygon.
export const downtownStops = [
  [
    608714840,
    'Sharambeyan Folk Arts Museum',
    'Շարամբեյանի անվան ժողովրդական արվեստների թանգարան',
    1157,
    -724,
    1164.76,
    -720.52,
    0.19,
    5.18,
    'The entrance faces Abovyan Square. Inside, the collection follows Armenian crafts from carved wood to woven carpets.',
    ['Abovyan 64', '64 Abovyan', 'Folk Arts Museum', 'Folk Art Museum'],
  ],
  [
    1119122383,
    'Amar Restaurant',
    'Ամառ ռեստորան',
    -1126,
    -196,
    -1132.62,
    -195.09,
    0.138,
    5.94,
    'Follow the Hrazdan gorge road to the low timber canopy. Glazed dining rooms run the length of the restaurant.',
    ['Amar', 'AMAR', 'Ամառ'],
  ],

  [
    168053427,
    'Karen Demirchyan Museum',
    'Կարեն Դեմիրճյանի թանգարան',
    -397,
    -9,
    -396.01,
    -12.8,
    0.15,
    3.96,
    'The museum at 7 Parpetsi keeps Karen Demirchyan’s work diaries and a recreation of his office.',
    ['Parpetsi 7', '7 Parpetsi', 'Karen Demirchian'],
  ],
  [
    82681457,
    'Silva Kaputikyan House Museum',
    'Սիլվա Կապուտիկյանի տուն-թանգարան',
    -627,
    -842.1,
    -626.42,
    -844.14,
    0.25,
    4.2,
    'The poet’s apartment is on the fourth floor. Her writing desk and study are preserved here.',
    ['Silva Kaputikyan 1', 'Kaputikyan Museum', 'Kaputikian'],
  ],
  [
    133008181,
    'State Pantomime Theatre',
    'Մնջախաղի պետական թատրոն',
    480,
    -538,
    485.21,
    -525.83,
    0.15,
    4.86,
    'The building at 21 Gevorg Qochar was part of a printing complex before it became a home for pantomime.',
    ['Pantomime', 'Gevorg Qochar 21', 'Kochar 21'],
  ],
  [
    32805820,
    'Albert Azaryan Gymnastics Hall',
    'Ալբերտ Ազարյանի անվան մարմնամարզության դպրոց',
    593,
    90,
    601.3,
    97.75,
    0.18,
    5.12,
    'Look for the broad roof and high windows of the gymnastics hall named for rings champion Albert Azaryan.',
    ['Azaryan School', 'Gymnastics'],
  ],
].map(([id, name, hy, x, z, u, v, pitch, height, caption, aliases]) => {
  const point = { x: x - 6000, z: z + 3000, pitch, yaw: Math.atan2(u - x, z - v), visit: true }
  return {
    ...point,
    id,
    name,
    hy,
    aliases,
    walk: [point],
    card: { x: u - 6000, z: v + 3000, height, caption },
  }
})
