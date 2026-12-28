// Match façades by building ID, position and orientation, independent of ring order.
// The street elevations are estimates from the reference images in ABOVYAN.md.
// Heights are for the visible frontage, measured from the game's pavement.
const NE = [0.73, 0.68],
  SW = [-0.73, -0.68],
  NW = [-0.69, 0.72]
export const oldTown = new Map([
  [1132100987, { wall: 0xc29978, height: 7.83, floors: 2, faces: [['ochre', -2.1, 524.4, SW, 3]] }],
  [475880211, { wall: 0x817167, height: 10.9, floors: 2, faces: [['bakery', 14, 508.7, SW, 6]] }],
  [
    475880213,
    {
      wall: 0x73615b,
      height: 10.38,
      floors: 2,
      faces: [
        ['vostan', 30.4, 491.7, SW, 7],
        ['salon', 44.9, 488.5, [0.73, -0.68], 5],
      ],
    },
  ],
  [
    473409345,
    {
      wall: 0x786358,
      height: 10.24,
      floors: 2,
      faces: [
        ['carpet', 41.4, 446.7, NE, 8],
        ['corner', 24.5, 449.4, NW, 6],
      ],
    },
  ],
  [473409346, { wall: 0x706967, height: 11.59, floors: 2, faces: [['aoks', 61.4, 420.6, NE, 7]] }],
  [168367667, { wall: 0x696761, height: 11.1, floors: 3, faces: [['blueGlass', 77.6, 402.6, NE, 5]] }],
  [
    119521897,
    {
      wall: 0xffeed8,
      height: 9.16,
      floors: 2,
      faces: [
        ['ochreHouse', 57.3, 459.8, SW, 10],
        ['provence', 50.5, 477, NW, 4],
      ],
    },
  ],
  [1256986040, { wall: 0xffdac0, height: 8.97, floors: 2, faces: [['dalan', 75.3, 439.6, SW, 7]] }],
  [119521906, { wall: 0xffecc8, height: 9.16, floors: 2, faces: [['mov', 60.9, 486.8, NW, 5]] }],
  [
    168367655,
    {
      wall: 0xefa381,
      height: 20.39,
      floors: 4,
      faces: [
        ['artists', 157.3, 401.3, SW, 3],
        ['artsWing', 148.5, 404.9, [-0.46, -0.89], 2],
        ['artsWing', 140.6, 406.8, [0, -1], 2],
      ],
    },
  ],
  [532973771, { wall: 0xb8b2a6, height: 13.28, floors: 3, faces: [['ribbon', 170.9, 300.1, NE, 12]] }],
  [
    532973770,
    {
      wall: 0xe4cfb5,
      floors: 14,
      faces: [
        ['highrise', 170.2, 286.2, NE, 6],
        ['highrise', 169.5, 269, [0.69, -0.72], 6],
      ],
    },
  ],
  // Apartment blocks between Tumanyan and Sayat-Nova. Their different stairwell
  // and loggia rhythms are interpretations, kept apart from recorded floor counts.
  [217834430, { wall: 0xd0b3a1, faces: [['loggia', 221.4, 230.3, NE, 11]] }],
  [
    217834435,
    {
      wall: 0xe6c9af,
      faces: [
        ['loggia', 250.1, 199, NE, 6],
        ['loggia', 276.8, 170.1, NE, 12],
      ],
    },
  ],
  [217834442, { wall: 0xf2b692, faces: [['gallery', 248.4, 259.8, SW, 18]] }],
  [217834444, { wall: 0xeab598, faces: [['gallery', 312, 190.5, SW, 12]] }],
  [
    136620288,
    {
      wall: 0xe0bf99,
      faces: [
        ['gallery', 385.4, 109.5, SW, 20],
        ['gallery', 429.6, 61.1, SW, 12],
      ],
    },
  ],
])
export function streetFace(id, x, z, nx, nz) {
  return oldTown
    .get(id)
    ?.faces.find(
      ([, u, v, [a, b]]) => Math.abs(u - x) < 1.1 && Math.abs(v - z) < 1.1 && nx * a + nz * b > 0.945,
    )
}

export const fascia = [
  ['PAUL', '#171716', '#f6edd5'],
  ['Ո Ս Տ Ա Ն     •     V O S T A N', '#33271e', '#e2c593'],
  ['S A L O N', '#222628', '#ffedcb'],
  ['ԿԻԼԻԿԻԱ', '#633023', '#ffe2a7'],
  ['EVN   •   WINE', '#5d1824', '#fff0d9'],
  ['P A B L O', '#19181c', '#f3e5cd'],
  ['ՄԱՄՄԻ', '#62231d', '#ffe6ba'],
  ['PROVENCE', '#802930', '#fff0d8'],
  ['T H E   B I R D   C A G E', '#634134', '#f7e9c1'],
  ['Դ Ա Լ Ա Ն   /   D A L A N', '#342d27', '#efd5ab'],
  ['ՆԿԱՐԻՉՆԵՐԻ ՄԻՈՒԹՅՈՒՆ', '#b87553', '#292321'],
  ['ԳԵՂԱՆԿԱՐ   •   ԵՐԵՎԱՆ', '#143338', '#f6ce8a'],
  ['Y E R E V A N    /    A R T', '#7b251a', '#ffe6c3'],
  ['Mov', '#2c4683', '#fff3da'],
  ['PHOENIX', '#203434', '#fbdca3'],
  ['Ա Օ Կ Ս', '#48352a', '#ffdb8c'],
  ['ՀԱՅԿԱԿԱՆ ԳՈՐԳԵՐ', '#6c251d', '#f9e2be'],
]
export const customStores = new Set([
  532973770, // The two mapped shops share a continuous stone elevation.
  174010346, 542284848, 475880211, 475880213, 473409345, 119521897, 1256986040, 119521906,
])

// Local X is along the wall, left to right when looking at the door.
// The table of dishes, prices and effects is fiction for this game.
const places = [
  [
    'PAUL',
    'Փոլ',
    475880211,
    'bakery',
    -0.22, // the door in the middle arch
    [
      ['Almond croissant', 950, 30],
      ['Coffee and éclair', 1600, 58],
    ],
  ],
  [
    'Vostan',
    'Ոստան',
    475880213,
    'vostan',
    6.98,
    [
      ['Spas with herbs', 950, 35],
      ['Tolma and matsun', 1900, 65],
    ],
  ],
  ['Khanzadyan House', 'Խանզադյանի տուն', 473409345, 'carpet', -9],
  ['AOKS', 'ԱՕԿՍ', 473409346, 'aoks', 0],
  [
    'PHNX', // the name on the awnings in March 2025
    'PHNX',
    119521897,
    'ochreHouse',
    -0.06, // the glass porch
    [
      ['Apricot tart', 1100, 36],
      ['Coffee and cake', 1450, 46],
    ],
    1.5,
  ],
  [
    'Dalan',
    'Դալան',
    1256986040,
    'dalan',
    5.4,
    [
      ['Gata and tea', 800, 29],
      ['Ishli kufta', 1600, 58],
    ],
  ],
  ['Artists’ Union', 'Նկարիչների միություն', 168367655, 'artists', 0],
]
// Street-level camera positions and look points. A diagonal view avoids
// clipping second-floor balconies on the narrow side of the street.
const views = {
  bakery: [-5.35, 506.91, 11.8, 509, 0.223],
  vostan: [23.4, 475.7, 24.6, 495.9, 0.208],
  carpet: [29.85, 470.11, 34.58, 454.02, 0.246],
  aoks: [57.4, 437.37, 62.08, 419.87, 0.282],
  ochreHouse: [47.7, 448.8, 56.24, 458.73, 0.213],
  dalan: [69.1, 425.1, 72.16, 442.6, 0.212],
  artists: [140.81, 385.26, 157.3, 401.3, 0.331],
}
export function historicStops(east, south) {
  return places.map(([name, hy, id, style, u, items, out = 1.36]) => {
    const [, x, z, [a, b]] = oldTown.get(id).faces.find((q) => q[0] === style)
    const m = Math.hypot(a, b),
      nx = a / m,
      nz = b / m
    const at = (dx, d) => ({ x: east + x + nz * dx + nx * d, z: south + z - nx * dx + nz * d })
    const [X, Z, tx, tz, pitch] = views[style]
    const visit = { x: east + X, z: south + Z }
    const dest = { ...visit, yaw: Math.atan2(tx - X, Z - tz), pitch, visit: true }
    const cafe = items ? { name, ...at(u, out), district: 'ԱԲՈՎՅԱՆ', items } : null
    // Visit frames the building. Routing takes the player to the counter.
    const entrance = cafe ? { ...dest, x: cafe.x, z: cafe.z, yaw: Math.atan2(-nx, nz), pitch: 0.12 } : null
    return { id, name, hy, ...visit, walk: [dest], cafe, entrance }
  })
}
