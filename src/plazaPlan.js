import records from './plazaElevations.json' with { type: 'json' }
import { prospectKey } from './prospectPlan.js'

export function hasPlaza(id, c) {
  return Object.hasOwn(records, prospectKey(id, c))
}

export function fitPlaza(p, id, c, pts) {
  if (!p) return
  const row = records[prospectKey(id, c)]
  if (!row || pts.length !== row[6].length) return
  const [front, kind, wall, roof, floors, height, sides] = row
  const material =
    kind === 'garage' || kind === 'shed'
      ? 24
      : kind === 'factory'
        ? 22
        : kind === 'converse' || kind === 'academy'
          ? 0
          : kind === 'stack'
            ? 27
            : 1
  p.plaza = { id, front, kind, wall, roof, floors, material, sides, slope: floors > 4 ? 0.064 : 0.112 }
  // The long red-roofed wing facing the park shares a nine-level tag with
  // the adjoining block. Only four tiers are visible on this separate ring.
  if (height && !p.measured && (!p.floors || kind === 'converse')) return height
}
export const plazaSigns = [
  ['EREBUNI PLAZA', '#14303e', '#f9f4de'],
  ['YEREVAN PLACE', '#352720', '#f7dfae'],
  ['MÖVENPICK', '#ddd8ca', '#343438'],
  ['YEREVAN PLAZA', '#354052', '#e2ecf5'],
  ['ՄՈՍԿՎԱՅԻ ՏՈՒՆ', '#ab8061', '#fff1ce'],
  ['Converse Bank', '#e9e6dc', '#047c9b'],
]

// Each approach lies on walkable ground. The two properties at 26/1
// use different sight lines on opposite sides of the forecourt.
export const plazaVisits = [
  [
    31652487,
    'Erebuni Plaza',
    'Էրեբունի Պլազա',
    -222,
    1024,
    -238.5,
    1010,
    0.394,
    7.6,
    'Stand at the bend and follow the bands of stone to the blue glass corner. The roof sweeps out over the lane between the two buildings.',
    ['Vazgen Sargsyan 26/1', 'Erebuni business center'],
  ],
  [
    31663180,
    'Yerevan Place',
    'Երևան Փլեյս',
    -198,
    983,
    -191.54,
    990.11,
    0.247,
    5.35,
    'Look for the green awning and the hotel doors beside it. Turn down the narrow forecourt to see the arch framing the way back to Republic Square.',
    ['Yerevan Place hotel'],
  ],
  [
    13999706,
    'Mövenpick Yerevan',
    'Մյովենպիկ Երևան',
    -186,
    1094,
    -196,
    1076,
    0.441,
    8.2,
    'Count the steps in the pale strip between the two glass walls. Follow it down to the entrance on Mher Mkrtchyan Street.',
    ['Movenpick', 'Mher Mkrtchyan 15', '15 Mher Mkrtchyan Street'],
  ],
  [
    31664263,
    'Yerevan Plaza',
    'Երևան Պլազա',
    -751,
    1204,
    -781,
    1219,
    0.308,
    8.8,
    'Look up at the two deep openings near the roof. The honey-coloured stone grid wraps around the blue glass on the corner.',
    ['Grigor Lusavorich 9', 'Yerevan Plaza Business Center'],
  ],
  [
    82566834,
    'Grigor Lusavorich 13',
    'Գրիգոր Լուսավորիչ 13',
    -854,
    1042,
    -884,
    1059,
    0.317,
    9.7,
    'Three arches crown the centre of the roofline. Look either way and you’ll see a smaller pair above each end of the building.',
    ['13 Grigor Lusavorich Street'],
  ],
  [
    57880954,
    'Grigor Lusavorich 13A',
    'Գրիգոր Լուսավորիչ 13Ա',
    -900,
    1017,
    -949,
    1044,
    0.229,
    10,
    'Look into the setback between the rose stone façades. The narrow strips of ochre stone hide more of the glass as you walk past.',
    ['13A Grigor Lusavorich Street'],
  ],
  [
    57880953,
    'Academy of Sciences',
    'Գիտությունների ակադեմիա',
    -900,
    965,
    -931,
    983,
    0.179,
    6.5,
    'The academy’s long frontage runs parallel to Grigor Lusavorich Street. Find the row of arched windows just under the cornice.',
    ['Grigor Lusavorich 15', 'National Academy of Sciences'],
  ],
  [
    31621510,
    'Converse Bank frontage',
    'Կոնվերս Բանկ',
    -272,
    890,
    -263,
    926,
    0.26,
    7.6,
    'The red roof follows the bend in the street. Find the much taller arched window among the smaller openings.',
    ['Shahumyan bank', 'Converse Bank'],
  ],
  [
    173661041,
    'Moscow House',
    'Մոսկվայի տուն',
    -917,
    1210,
    -916,
    1235,
    0.262,
    6.9,
    'Look across Argishti Street at the paired columns. Above the arches the windows are grouped in fours, with an open stone railing along the roof.',
    ['Argishti 7', 'House of Moscow'],
  ],
  [
    564962105,
    'Agatangeghos 7',
    'Ագաթանգեղոս 7',
    -225,
    1369,
    -242,
    1340,
    0.358,
    10,
    'The yellow band under the roof runs almost the whole length of the block. Compare the open balconies with the ones enclosed in glass.',
    ['Agatangeghos Street 7'],
    true,
  ],
  [
    473426849,
    'Agatangeghos 29',
    'Ագաթանգեղոս 29',
    -122,
    1313,
    -145.5,
    1289.75,
    0.229,
    7.7,
    'Look at the low peaks over the windows. The stone uprights run down to a pair of balconies, just beside the much taller block.',
    ['Agatangeghos Street 29'],
    true,
  ],
  [
    386778789,
    'Deghatan 10',
    'Դեղատան 10',
    -339,
    1125,
    -351.8,
    1131.1,
    0.355,
    6.6,
    'Follow the blue shop band around the corner to the curved balconies. The building steps back in several places along this short stretch.',
    ['10 Deghatan Street'],
  ],
].map(([id, name, hy, u, v, x, z, pitch, height, caption, aliases, cathedral = false]) => ({
  id,
  name,
  hy,
  u,
  v,
  x,
  z,
  pitch,
  height,
  caption,
  aliases,
  cathedral,
}))

// Keep one destination per address, including those in the Cathedral tab.
export function plazaStops(east, south, cathedral = false) {
  return plazaVisits
    .filter((q) => q.cathedral === cathedral)
    .map((q) => {
      const view = {
        x: q.u + east,
        z: q.v + south,
        visit: true,
        yaw: Math.atan2(q.x - q.u, q.v - q.z),
        pitch: q.pitch,
      }
      return { id: q.id, name: q.name, hy: q.hy, aliases: q.aliases, ...view, lookout: view, walk: [view] }
    })
}
