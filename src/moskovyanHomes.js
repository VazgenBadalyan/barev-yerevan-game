// Facades are keyed by mapped polygon edge, in survey order. Omitted edges
// are blank returns or shared party walls. For dwellings w is a window,
// b an iron balcony, e a glazed projection, d a door, a a gated passage.
// Each split footprint has its own plan, indexed by its vertex count.
const designs = [
  // Moskovyan 1st lane behind the house museum, then down towards Saryan.
  [464565704, 0xb08b71, 0xcfab83, 0x835a4e, { 0: 'dww', 1: 'ww', 4: 'www', 5: 'ww' }],
  [464565703, 0xe2c7a5, 0xa47768, 0x736359, { 0: 'ww', 1: 'wwdb', 2: 'wb', 3: 'bww' }],
  [
    386498221,
    0xca9888,
    0xcab396,
    0x795549,
    { 0: 'w', 2: 'wb', 4: 'wd', 5: 'wbww', 6: 'www', 8: 'w', 9: 'wwww' },
  ],
  [666280980, 0x9c7462, 0xddad8a, 0x7a6962, { 0: 'wwbw', 1: 'wbw', 2: 'bwdww', 3: 'ww' }],
  [727465625, 0xedc4a7, 0xb18876, 0x926356, { 0: 'bwwe', 1: 'wbdw', 2: 'wwe', 4: 'ww', 5: 'www' }],
  [82681405, 0xb87964, 0xe3be9b, 0x86514b, { 0: 'webwb', 4: 'wwb', 5: 'bwwb', 6: 'bwdwb' }],
  [
    223145471,
    0xd0a28b,
    0xffdbac,
    0x7b5649,
    { 0: 'ew', 2: 'w', 3: 'w', 4: 'bbwwwbewbb', 5: 'wwb', 6: 'bwwbwwbw', 8: 'wewbw' },
  ],
  [119476972, 0xc79780, 0xe5bb99, 0x835349, { 0: 'ewbw', 1: 'wbbwwebw', 2: 'ewww', 4: 'wbbwwbw' }],
  // Rounded offices overlooking the Spendiarian junction.
  [
    1013678619,
    0xb58064,
    0xe7c5a3,
    null,
    {
      0: 'w',
      1: 'w',
      3: 'w',
      4: 'w',
      6: 'w',
      8: 'w',
      9: 'w',
      11: 'ww',
      13: 'www',
      14: 'w',
      15: 'wwwwwwww',
      16: 'wdw',
      17: 'wwwwwwwwww',
    },
    'office',
  ],
  [666280979, 0xd7b391, 0xffdcb2, 0x886259, { 0: 'ewdbw', 1: 'ww', 2: 'ww', 3: 'bw', 4: 'wb', 5: 'eweww' }],
  [
    119476956,
    0xba9d88,
    0xced0ca,
    null,
    {
      4: { 0: 'RWRRWRR', 1: 'www', 2: 'ebwwwbwe', 3: 'wwwe' },
      6: { 0: 'RRWRRWRRWRRWRRW', 1: 'www', 2: 'ewbbwwewbbwwewbbw', 3: 'bwewwbweb', 4: 'wbwe', 5: 'RWRRWRRW' },
    },
    'highrise',
  ],
  [
    49770047,
    0xd9b38d,
    0xeecaa3,
    0x7f5a4a,
    { 0: 'wbw', 1: 'wbbdbbw', 2: 'ewwwb', 3: 'wwe', 4: 'ww', 5: 'wbww', 6: 'www' },
  ],
  [49770046, 0xe4b87a, 0xeacb94, null, { 0: 'wwww', 1: 'wwdww', 2: 'wwww', 3: 'wwdwww' }, 'scientists'],
  [
    217848035,
    0xd79878,
    0xf0c599,
    0x934f46,
    { 0: 'wwb', 1: 'ebbwwawwbbwe', 2: 'wbwbww', 3: 'www', 4: 'bwwb', 7: 'w', 8: 'wbwewebw' },
  ],
  [
    33169074,
    0xe1bc95,
    0xf6d6a9,
    0x994941,
    { 0: 'ww', 1: 'bwwwbbwwwb', 2: 'webwwbw', 3: 'bwwe', 4: 'ww', 5: 'ewww', 6: 'wbb' },
  ],
  [1327962641, 0xb17766, 0xdab498, 0x964c45, { 0: 'wbbww', 2: 'w', 3: 'bwdb', 4: 'ww' }],
  [
    217850621,
    0xe0b99c,
    0xf2d7b7,
    null,
    { 1: 'www', 3: 'wbbwbbww', 5: 'wwbw', 7: 'ebwwbwbwwwbwbwwe' },
    'neighbour',
  ],
  // The three parts of the Power Engineers' House face the park, Zoryan
  // and Moskovyan respectively. G marks a pair of stacked stone galleries.
  [
    217850619,
    0xe8ba8e,
    0xe4c59e,
    null,
    {
      12: {
        0: 'wwGwwGwwGww',
        6: 'bwbewwbwwewb',
        7: 'wwbwwbwebw',
        8: 'ww',
        9: 'bwb',
        10: 'wwwGww',
        11: 'wwGGGwwGwwGGGww',
      },
      4: { 1: 'ewbwwbwee', 3: 'wwwGwww' },
      16: {
        1: 'wwGwwwGGGwwwGw',
        2: 'G',
        3: 'ww',
        4: 'G',
        5: 'wwGww',
        7: 'bwdww',
        8: 'wwe',
        11: 'webwbwwwewwb',
        14: 'wwww',
      },
    },
    'power',
  ],
  // Return around the block on Aleksandr Spendiarian Street.
  [217850615, 0xbd806f, 0xf3c596, 0x875042, { 0: 'webww', 1: 'wwbwwewwbww', 3: 'bwwbbwwebwwb' }],
  [
    217850618,
    0xe1b48e,
    0xa88268,
    0x785856,
    { 4: { 0: 'ewwbbwwew', 2: 'bwwbebwwb' }, 5: { 0: 'dw', 2: 'bw' } },
  ],
  [
    217850627,
    0xc68f77,
    0xf0c696,
    0x805557,
    {
      0: 'bwwbwe',
      1: 'wwebw',
      2: 'wbwb',
      3: 'w',
      4: 'bwwebwwbeww',
      5: 'wwbww',
      6: 'wbbwwawebwwbw',
      7: 'webbw',
    },
  ],
  [
    98621052,
    0xd09685,
    0xeecca4,
    0x865549,
    { 4: { 0: 'wwwd', 1: 'wbwewbwb', 2: 'www', 3: 'wbwwbwe' }, short: { 1: 'w', 3: 'w' } },
  ],
  [
    168367663,
    0xb48775,
    0xedd3af,
    0x7c554a,
    { 4: { 0: 'wwwb', 1: 'wbwwbbwbww', 2: 'wwe', 3: 'webwwbwbew' }, short: { 1: 'ww', 3: 'ww' } },
  ],
  // From the music school towards the park and the push back to Khanjyan.
  [473048626, 0xf1caa3, 0x976656, 0x985850, { 0: 'bwwdbw', 1: 'ewww', 2: 'wwbb', 3: 'ww', 5: 'w', 7: 'ww' }],
  [
    473048623,
    0xc99277,
    0xecc39c,
    0x8d5d4f,
    {
      0: 'webwwbw',
      2: 'w',
      3: 'bwwbbwwewbbwwewbbweewwbb',
      4: 'wwbewwbw',
      5: 'beww',
      6: 'www',
      7: 'wbbewebwwbwewwb',
      8: 'ewww',
      9: 'wbbw',
    },
  ],
  [1430212881, 0x866754, 0xd1ab7a, 0x52635b, { 0: 'wdw', 1: 'w', 2: 'ww', 3: 'w' }, 'kiosk'],
  [1077986484, 0x37594e, 0xe0bf8a, null, { 0: 'dw', 1: 'w', 2: 'ww', 3: 'w' }, 'kiosk'],
  [1077986483, 0x795949, 0xfad5a2, null, { 0: 'w', 2: 'd', 3: 'w', 4: 'ww', 5: 'ww', 6: 'ww' }, 'kiosk'],
  [
    32861125,
    0xcc7c58,
    0xe4aa84,
    0x913841,
    {
      0: 'www',
      1: 'wwwwwwww',
      2: 'wwwwwww',
      3: 'wwwwwwww',
      4: 'www',
      5: 'wwwwwwwwwwwww',
      6: 'www',
      7: 'ww',
      8: 'wwwwwwwww',
      9: 'ww',
      10: 'www',
      11: 'wwwwww',
      12: 'ww',
      13: 'wwwwwwww',
    },
    'pushkin',
  ],
  [375365230, 0xa27b66, 0xc2a990, null, { 0: 'wwwdwww', 1: 'ww', 2: 'wwwwwww', 3: 'ww' }, 'kiosk'],
  [1077986485, 0x685d52, 0xb09074, 0x857064, { 0: 'dw', 1: 'ww', 2: 'ww', 3: 'www' }],
  [
    476292788,
    0xd9af8a,
    0x916249,
    0x7a503d,
    { 0: 'wwbw', 2: 'ww', 3: 'wbww', 4: 'wwbbdwwbb', 5: 'ewbw', 6: 'w', 7: 'w' },
  ],
  [32805747, 0xe3b88c, 0xc19371, 0x735349, { 0: 'wwdww', 1: 'wwwwwwwww', 2: 'wwdww', 3: 'bwwwwwbwww' }],
  [
    49734487,
    0xa9654f,
    0xffcd9f,
    0x944c42,
    { 0: 'www', 1: 'bewewwwb', 2: 'bwbdwbw', 3: 'webeew', 4: 'bwwb', 5: 'ww' },
  ],
  [137377151, 0xe1c49e, 0xa56f55, 0x896351, { 0: 'bwwbewbw', 1: 'w', 2: 'bwww', 3: 'ewewwbwdw', 4: 'wwwb' }],
  [49734479, 0xba8670, 0xe8ba8c, 0x724437, { 0: 'wwbw', 1: 'bwwdwb', 2: 'beww', 3: 'www', 5: 'bw' }],
  [
    133085781,
    0xc18e7e,
    0xf2cfa4,
    0x845748,
    { 0: 'bwwb', 1: 'wwbwww', 3: 'ww', 4: 'bwdwb', 5: 'ww', 7: 'ebwbww' },
  ],
  [
    49734480,
    0xdac3ab,
    0xefd4bd,
    0x9e4739,
    {
      0: 'wwwwwwwdwwwwwww',
      1: 'www',
      2: 'wwww',
      3: 'w',
      4: 'wwwwwwww',
      5: 'wwwww',
      6: 'ww',
      9: 'wwwww',
      11: 'w',
      13: 'www',
    },
    'loft',
  ],
]
export const wallHeights = new Map([
  [666280979, 4.678], // Single-storey service yard, with a high parapet above the bay.
  // The north entrance shows four tiers. The long court wing shows three.
  [49170989, 14.5],
  [49770046, 10.14],
  [82550786, 19.39],
])
export const moskovyanHomes = new Map(
  designs.map(([id, wall, trim, roof, faces, type = 'row']) => [id, { id, wall, trim, roof, faces, type }]),
)
export function mosHouse({ id, pts, profile: p, h }) {
  const plan = moskovyanHomes.get(id)
  if (!plan) return
  let faces = plan.faces
  if (id === 98621052 || id === 168367663)
    faces = faces[pts.every((a) => Math.abs(a.z - pts[0].z) < 8) ? 'short' : 4]
  else if ([119476956, 217850619, 217850618].includes(id)) faces = faces[pts.length]
  return {
    ...plan,
    faces,
    front: p.front,
    pin: p.pin ? p.pin / 100 : null,
    floors: p.floors || Math.max(1, Math.round(h / 3.33)),
    residential: p.use === 'apartments',
    vertices: pts.length,
  }
}
export function mosFace(plan, k) {
  const pattern = plan.faces[k]
  if (!pattern) return
  return {
    ...plan,
    k,
    pattern,
    bays: pattern.length,
    style: 'moskovyan',
    primary: k === plan.front,
    prospect: true,
  }
}
