import elevations from './noragyughElevations.json' with { type: 'json' }
import { prospectKey } from './prospectPlan.js'

const finishes = [
  [0xb09477, 22, 0x546660],
  [0xb77054, 23, 0x724b44],
  [0xcba27e, 23, 0x397578],
  [0x9e8577, 22, 0x546e83],
  [0xc5bea9, 24, 0x58463c],
  [0xa48371, 22, 0x3e565c],
  [0xd1ba9b, 24, 0x75483a],
  [0xb49379, 22, 0x4d606c],
]
export function hasNoragyugh(id, c) {
  return Object.hasOwn(elevations, prospectKey(id, c))
}
export function fitNoragyugh(p, id, c, pts) {
  if (!p || c[0] < -22500 || c[0] > -13000 || c[1] < 12500 || c[1] > 23000) return
  const record = elevations[prospectKey(id, c)]
  if (!record || record[9].length !== pts.length) return
  const [front, kind, roof, floors, height, ridgeEdge, slope, shape, index, sides] = record
  const [wall, material, paint] = finishes[index]
  p.noragyugh = { id, kind, front, roof, floors, ridgeEdge, slope, shape, wall, material, paint, sides }
  // Keep the source front and door together. Routing uses the fitted gate.
  if (!p.measured && !p.floors) return height
}
export const isakovSigns = [
  ['ՏԱՔ ԼԱՎԱՇ', '#6f3722', '#ffdf48'],
  ['ՀԱՑԱՏՈՒՆ', '#f2ce54', '#9e3023'],
  ['ԴԵՂԱՏՈՒՆ   ·   АПТЕКА', '#132755', '#b8d975'],
  ['ՍՈՒՐՃ    ◆    COFFEE', '#372519', '#ffc741'],
  ['ՄՈՋՈ    ●    MOJO', '#282124', '#fff0cc'],
  ['ՍՆՆԴԱՄԹԵՐՔ', '#f2ca57', '#752b1e'],
]

// The two counters use the same surface as the pavement. All menus and
// prices belong to the game. Angles, outward normals and offsets follow
// the wall endpoints in the local survey.
export const isakovStops = [
  [
    2110000001,
    'MOJO',
    'ՄՈՋՈ',
    -1902,
    1387,
    -1869.3,
    1398.3,
    -1897.5,
    1420.8,
    3.1,
    0.092,
    5.57,
    'Look above the arch for the small pointed roofs. The green canopy follows the bend between Isakov Avenue and the back lane.',
    ['Mojo Club', 'Isakov 3/6', 'Admiral Isakov 3/6'],
    [
      ['Grilled vegetables', 870, 38],
      ['Chicken kebab', 1360, 62],
      ['Apricot juice', 390, 16],
    ],
  ],
  [
    442659080,
    'Hot Lavash',
    'Տաք լավաշ',
    -2011,
    1490,
    -2003,
    1505.8,
    -2023,
    1521.1,
    -2.9,
    0.086,
    5.91,
    'The yellow sign reads “hot lavash”. Look through the bakery windows across from Kilikia Station, then follow the tiled awning towards the pharmacy.',
    ['Isakov 3/7', 'Isakov bakery', 'Taq Lavash'],
    [
      ['Warm lavash', 180, 16],
      ['Cheese and greens wrap', 650, 42],
      ['Tan', 250, 16],
    ],
  ],
  [
    674174736,
    'Isakov Pharmacy',
    'Իսակովի դեղատուն',
    -1988,
    1472,
    -1982.4,
    1487.8,
    -1991.7,
    1495.6,
    0,
    0.057,
    5.74,
    'Find the blue sign above the pharmacy. The lettering is in Armenian and Russian. This is the short block between the two rows of food shops.',
    ['Kilikia pharmacy'],
  ],
  [
    405059734,
    'Isakov Coffee Row',
    'Իսակովի սրճարաններ',
    -1971,
    1458,
    -1947.3,
    1458.7,
    -1969,
    1477.7,
    0,
    0.085,
    5.65,
    'Look for the coffee sign above the low red roof. Follow the windows along the pavement to the turn into Noragyugh.',
    ['Kilikia shops', 'Isakov Coffee'],
  ],
].map(([id, name, hy, u, v, a, b, c, d, offset, pitch, height, caption, aliases, items]) => {
  const w = Math.hypot(c - a, d - b),
    nx = (b - d) / w,
    nz = (c - a) / w
  const x = (a + c) / 2 + nz * offset,
    z = (b + d) / 2 - nx * offset
  const view = { x: u - 6000, z: v + 3000, yaw: Math.atan2(x - u, v - z), pitch, visit: true }
  const q = {
    ...view,
    name,
    hy,
    id,
    aliases,
    walk: [view],
    card: { x: x + nx * 0.36 - 6000, z: z + nz * 0.36 + 3000, height, caption },
  }
  if (items) {
    const entry = {
      x: x + nx * 1.94 - 6000,
      z: z + nz * 1.94 + 3000,
      visit: true,
      pitch: 0.044,
      yaw: Math.atan2(-nx, nz),
    }
    q.entrance = entry
    q.cafe = { ...entry, name, district: 'ԿԻԼԻԿԻԱ', items }
  }
  return q
})
