import records from './southElevations.json' with { type: 'json' }
import { prospectKey } from './prospectPlan.js'

const finishes = new Map([
  [0xe1d4bd, 1],
  [0xb8a18c, 27],
  [0xb18068, 23],
  [0xceb099, 0],
  [0xa68b76, 22],
])
export function hasSoutheast(id, c) {
  return Object.hasOwn(records, prospectKey(id, c))
}

export function fitSoutheast(p, id, c, pts) {
  if (!p) return
  const row = records[prospectKey(id, c)]
  if (!row || pts.length !== row[6].length) return
  const [front, kind, wall, roof, floors, height, sides] = row
  const cottage = kind === 'lane' || kind === 'yard'
  const material = cottage
    ? (finishes.get(wall) ?? 1)
    : kind === 'shed'
      ? 24
      : kind === 'gable'
        ? 22
        : kind === 'fan'
          ? 27
          : 1
  // The long ridge of a terrace follows the frontage. Narrow, deep
  // houses keep the gable end towards the road.
  const a = pts[front],
    b = pts[(front + 1) % pts.length]
  const width = Math.hypot(a.x - b.x, a.z - b.z)
  const ridgeEdge = cottage && width > 8.5 && wall !== 0xb18068 ? front : null
  const slope = cottage
    ? width < 6
      ? 0.161
      : wall === 0xe1d4bd
        ? 0.081
        : 0.114
    : floors <= 3
      ? 0.097
      : undefined
  p.southeast = { id, front, kind, wall, roof, floors, material, sides, ridgeEdge, slope }
  if (height && !p.floors && !p.measured) return height
}

export const southeastSigns = [
  ['ԱՎՏՈՄԱՍԵՐ', '#24262a', '#ffcd37'],
  ['ԴԵՂԱՏՈՒՆ', '#148365', '#ffffff'],
  ['ՅՈՒՂԵՐ', '#235080', '#f8f4e1'],
  ['ԳՈՐԾԻՔՆԵՐ', '#ac3328', '#fff8ef'],
  ['ՍՐԱՀ', '#494645', '#efdeba'],
  ['ԱՆՎԱԴՈՂԵՐ', '#ebc742', '#27282a'],
]

// Stop and marker coordinates in metres from the city survey origin.
// The final three stops already have routes on the Cathedral tab.
export const southVisits = [
  [
    682969087,
    'Nar-Dos 28',
    'Նար-Դոս 28',
    -27,
    2156,
    -20.93,
    2178.04,
    0.165,
    5.3,
    'Follow the wide panes up through the ochre frame. A single low opening separates this three-storey shop from the next group.',
  ],
  [
    488906417,
    'Nar-Dos 35/4',
    'Նար-Դոս 35/4',
    73,
    2155,
    65.65,
    2127.84,
    0.076,
    3.75,
    'Look along the single-storey shopfront. The red awning stops halfway across, where three round-headed windows begin.',
  ],
  [
    475914295,
    'Nar-Dos 39A',
    'Նար-Դոս 39Ա',
    80,
    2149,
    90.96,
    2118.4,
    0.095,
    5.1,
    'The blue band bridges two ground-floor openings. Follow the orange parapet up to its small peak.',
  ],
  [
    376643837,
    'Nar-Dos 53',
    'Նար-Դոս 53',
    210,
    2107,
    220.92,
    2078.89,
    0.104,
    5.35,
    'Find the shaded arch at the left of the shops. A row of small upstairs windows runs the length of the block.',
  ],
  [
    569514467,
    'Nar-Dos 115',
    'Նար-Դոս 115',
    602,
    1987,
    591.44,
    1964.96,
    0.158,
    6.06,
    'Look for two sets of curves above the shop. A white fanlight sits below the open balcony. The outside stair belongs to the house next door.',
  ],
  [
    31822904,
    'Kajaznuni 6',
    'Քաջազնունու 6',
    386,
    1651,
    379.92,
    1669.14,
    0.44,
    10.2,
    'A red shop canopy marks the narrow end of a ten-storey block. Follow the side lane to see how far the apartments extend behind it.',
  ],
  [
    33046282,
    'Kajaznuni 8',
    'Քաջազնունու 8',
    429,
    1742,
    400.34,
    1728.43,
    0.38,
    13.6,
    'The narrow window stack faces Kajaznuni. Turn the corner for the long rows of balconies along the courtyard.',
  ],
  [
    82072426,
    'Kajaznuni 14',
    'Քաջազնունու 14',
    491,
    1921,
    472.33,
    1918.41,
    0.41,
    9.4,
    'Look above the blue doors. Enclosed balconies sit beside open ones all the way up this nine-storey block.',
  ],
  [
    31822902,
    'Yervand Kochar 17',
    'Երվանդ Քոչարի 17',
    165,
    1601,
    198.54,
    1613.02,
    0.394,
    14.7,
    'Find the darker of the two towers above the shops. Its narrow end meets the street at an angle.',
  ],
  [
    986704209,
    'Rostom 80',
    'Ռոստոմ 80',
    397,
    2401,
    370.57,
    2381.03,
    0.115,
    5.4,
    'South of Nar-Dos the towers give way to short plots. Look over the gates for the narrow sheet roofs and the change in ridge direction.',
  ],
  [
    683528551,
    'Kristapor 30',
    'Քրիստափոր 30',
    321,
    2282,
    315.4,
    2298.21,
    0.093,
    5.12,
    'Follow the bend past the short house fronts towards the fork. The gates face the street and the plots extend back into the block.',
  ],
  [
    229226696,
    'Rostom 29',
    'Ռոստոմ 29',
    253.94,
    1982.06,
    265.09,
    1963.68,
    0.48,
    13.88,
    'Pale bands wrap the projecting corners of this fourteen-storey building. The wings step back around a courtyard.',
    true,
  ],
  [
    32389039,
    'Kristapor 9',
    'Քրիստափոր 9',
    -83.91,
    2367.53,
    -79.7,
    2381.23,
    0.25,
    6.82,
    'Above the shops, five storeys follow the curve of the street. Walk along the building to find the separate entrances.',
    true,
  ],
  [
    32853607,
    'Zavaryan 57/19',
    'Զավարյան 57/19',
    138.69,
    1896.61,
    162.95,
    1888.99,
    0.32,
    10.46,
    'The long block bends away from the street. Walk past its nine-storey wall to find the open side of the courtyard.',
    true,
  ],
].map(([id, name, hy, u, v, x, z, pitch, height, caption, existing]) => ({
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
  existing,
}))
