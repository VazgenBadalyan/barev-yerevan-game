import records from './southwestElevations.json' with { type: 'json' }
import { prospectKey } from './prospectPlan.js'
import { fitBlock } from './corePlan.js'
import { terraceAxis } from './terraceRoofs.js'

const finishes = {
  brewery: [0xb77d70, 27],
  gnomon: [0xc68c74, 27],
  digitain: [0xc89965, 21],
  foodpark: [0x473739, 21],
  isakov: [0xc2a084, 1],
  surmalu: [0xc4af9a, 22],
  bazaar: [0xac8d77, 22],
  works: [0xb69d8c, 22],
  hallSouth: [0xb37c68, 27],
}
export function hasSouthwest(id, c) {
  return Object.hasOwn(records, prospectKey(id, c))
}
export function fitSouthwest(p, id, c, pts) {
  if (!p || c[0] < -26000 || c[0] > 11500 || c[1] < 5000 || c[1] > 28200) return
  const r = records[prospectKey(id, c)]
  if (!r) return
  const h = fitBlock(p, 'southwest', id, pts, r, finishes)
  if (r[10] && p.southwest && p.southwest.shape !== 'flat')
    p.southwest.row = terraceAxis(pts, r[5], r[10], p.sign)
  return h
}
export const southwestSigns = [
  ['Կ Ի Լ Ի Կ Ի Ա', '#593f37', '#ffd067'],
  ['K I L I K I A   B E E R', '#eee0b1', '#18493f'],
  ['Ս Ո Ւ Ր Մ Ա Լ Ո Ւ', '#8f3529', '#fff6d6'],
  ['D O W N T O W N', '#302b2b', '#fff6d9'],
  ['Digitain', '#243458', '#fcfbf3'],
  ['ԾԻՐԱՆ', '#809738', '#feeeac'],
]
export const southwestStops = [
  [
    220283469,
    'Kilikia Brewery',
    'Երևանի գարեջուր',
    -2240,
    1604,
    -2260,
    1568,
    0.21,
    5.6,
    'Look up at the paired upper windows and the gold Armenian letters above the long red stone wing.',
    ['Kilikia Beer', 'Isakov 8', 'Yerevan Beer', 'Կիլիկիա գարեջուր'],
  ],
  [
    220283471,
    'Gnomon',
    'Գնոմոն',
    -676,
    1814,
    -708,
    1826,
    0.253,
    6.9,
    'Along Arshakuniats, look for tall arches above rows of square panes. Stone piers run up the front of the building between them.',
    ['Arshakuniats 14', '14 Arshakunyats', 'Gnomon Factory'],
  ],
  [
    175223777,
    'Isakov Balconies',
    'Իսակովի պատշգամբները',
    -1909,
    1386,
    -1918,
    1358,
    0.303,
    8.62,
    'Three apartment blocks look down on the avenue. Some families have enclosed their balconies with glass. Others still have open railings.',
    ['Isakov 4/1', 'Isakov 4', 'Isakov 4/2'],
  ],
  [
    376562870,
    'Digitain Tower',
    'Դիջիթեյն',
    -2271,
    1731,
    -2256,
    1765,
    0.278,
    8.02,
    'The blue glass wraps around the corner facing the avenue. Follow the low dark screens next door to the court on the roof.',
    ['Digitain', 'Isakov 11/1'],
  ],
  [
    366456371,
    'Surmalu Market',
    'Սուրմալու առևտրի կենտրոն',
    -837,
    2324,
    -829,
    2313,
    0.21,
    4.32,
    'From Arshakuniats the market looks like one long shopfront. Follow the lanes between the halls to see its loading yards.',
    ['Surmalu', 'Surmaloo', 'Սուրմալու'],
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
