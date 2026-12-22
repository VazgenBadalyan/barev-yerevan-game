import records from './aygestanElevations.json' with { type: 'json' }
import { prospectKey } from './prospectPlan.js'

// Wall tint, masonry texture and the joinery on garden fronts.
const lime = 0xe4d6c2
const stone = [
  [0xd6b896, 22, 0x745340],
  [0xd39174, 23, 0x813e35],
  [0xc7b195, 22, 0x4a7275],
  [0xdeceb4, 24, 0x426283],
  [0xe5d3b5, 24, 0x59534c],
  [0xbb9882, 23, 0x394842],
  [0xd4af93, 22, 0x864d38],
  [0xeddec7, 24, 0x596a55],
]
const palette = {
  residence: [0xefe6d8, 21],
  gableVilla: [0xe4ddd2, 21],
  tower: [0xb7a487, 21],
  slab: [0xb19c7e, 21],
  school: [0xd2aa8e, 1],
  band: [0xccbb9e, 21],
  rise: [0xbbaa90, 21],
  terrace: [0xeee6d7, 21],
  lanj: [0x785f4d, 22],
  gardenWing: [0xe4d3bb, 21],
  curve: [0xcda087, 22],
  ribbon: [0xd2bba0, 1],
  court: [lime, 1],
}
export function hasAygestan(id, c) {
  return Object.hasOwn(records, prospectKey(id, c))
}
export function fitAygestan(p, id, c, pts) {
  if (!p || c[0] < 9000 || c[0] > 16500 || c[1] < -6400 || c[1] > 12000) return
  const r = records[prospectKey(id, c)]
  if (!r || r[9].length !== pts.length) return
  const [front, kind, roof, floors, height, ridgeEdge, slope, shape, index, sides] = r
  const [wall, material] = palette[kind] ?? stone[index]
  p.aygestan = {
    id,
    kind,
    front,
    roof,
    floors,
    ridgeEdge,
    slope,
    shape,
    wall,
    material,
    paint: stone[index][2],
    sides,
  }
  if (!p.floors && !p.measured) return height
}

export const gardenSigns = [
  ['ՋՈՆ ԿԻՐԱԿՈՍՅԱՆ   •   20', '#493631', '#f5ddb1'],
  ['ԼԱՆՋ     /     LANJ', '#243a32', '#f3d491'],
]

// Each stop faces a point just outside the wall, so the ridge can't hide
// a low door behind the next wing. The two 213/9 rings stay separate.
export const gardenStops = [
  [
    462357131,
    'Aygestan Residence',
    'Այգեստան Ռեզիդենս',
    1134,
    -244,
    1125.52,
    -276.01,
    0.22,
    9.85,
    'Follow the line of recessed balconies up the cream corner at 69 Gevorg Jahukyan. On the downhill side, a taller base keeps the window rows level.',
    ['Jahukyan 69', 'Gevorg Jahukyan Street 69', 'Այգեստան 69'],
  ],
  [
    475309250,
    'Jahukyan 237/24',
    'Ջահուկյան 237/24',
    1145,
    966,
    1138.35,
    979.68,
    0.266,
    8.65,
    'Two stacks of iron balconies frame the gable at the bend. Walk round the corner to see the grilles over the lower windows.',
    ['Gevorg Jahukyan Street 237/24'],
  ],
  [
    32848393,
    'Chailakhyan towers',
    'Չայլախյանի աշտարակներ',
    1215,
    443,
    1224.03,
    433.08,
    0.782,
    12.7,
    'These two apartment blocks have sixteen storeys each. Look for the differing frames of the enclosed balconies, then walk past the stairwell to see the second tower.',
    ['Chailakhyan 67', 'Chailakhyan 69', 'Mikael Chailakhyan Street 67', 'Mikael Chailakhyan Street 69'],
  ],
  [
    32848392,
    'Chailakhyan 65',
    'Չայլախյան 65',
    1220,
    445,
    1207.78,
    427.77,
    0.322,
    7.44,
    'A five-storey apartment block stands beside the taller pair. Its narrow end shows the grid of old panel joints, patches and pipes.',
    ['Mikael Chailakhyan Street 65'],
  ],
  [
    544110111,
    'School No. 20',
    'Ջոն Կիրակոսյանի անվան թիվ 20 դպրոց',
    1153,
    487,
    1174.28,
    488.38,
    0.178,
    6.75,
    'John Kirakosyan School is on Mikael Chailakhyan Street. Look past the wide wing to see how the lower building follows the curve of the road.',
    ['School 20', 'John Kirakosyan', 'Chailakhyan 4A', 'Chailakhyan 4Ա'],
  ],
  [
    1341735179,
    'Highway apartments',
    'Բարձրադիր բնակելի շենք',
    1267,
    719,
    1300.13,
    729.75,
    0.383,
    12.14,
    'The apartments follow the bend above the highway. Look for the dark end panels, the pale frames and the strip of glazing below the flats.',
    ['Aygestan hillside', 'New Highway apartments'],
  ],
  [
    462353617,
    'Katrin Pastry',
    'Կատրին Խմորեղեն',
    1269,
    317,
    1269.97,
    306.94,
    0.06,
    4.45,
    'A small pastry shop on a bend in Gevorg Jahukyan Street. Look for the Armenian word Խմորեղեն above the counter. The shopfront is an interpretation of the map entry.',
    ['Katrin', 'Կատրին'],
  ],
  [
    530823314,
    'Lanj',
    'Լանջ',
    1293,
    797,
    1286.28,
    778.41,
    0.132,
    5.18,
    'Lanj is on the Aygestan hillside. Look for the timber shade over the terrace and walk up to the counter to order. The menu and terrace layout are imagined for the game.',
    ['Lanj Lounge', 'Jahukyan 213/9', 'Lanj Restaurant'],
  ],
].map(([id, name, hy, x, z, u, v, pitch, height, caption, aliases]) => {
  const point = { x: x - 6000, z: z + 3000, pitch, yaw: Math.atan2(u - x, z - v), visit: true }
  const card = { x: u - 6000, z: v + 3000, height, caption }
  const q = { ...point, id, name, hy, aliases, walk: [point], card }
  if (id === 530823314) {
    const post = {
      x: 1285.63 - 6000,
      z: 780.37 + 3000,
      visit: true,
      pitch: 0.033,
      yaw: Math.atan2(0.328, 0.945),
    }
    q.cafe = {
      ...post,
      name,
      district: 'ԱՅԳԵՍՏԱՆ',
      items: [
        ['Tarragon lemonade', 480, 22],
        ['Grilled trout', 1600, 65],
        ['Apricot cake', 690, 32],
      ],
    }
    q.entrance = post
  }
  return q
})
