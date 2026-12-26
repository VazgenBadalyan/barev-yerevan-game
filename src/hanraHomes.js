import masks from './hanraWalls.json' with { type: 'json' }

// Hanrapetutyan, in street order. Use the first vertex to distinguish
// wings of 62 and 67. Marked gate positions take priority over the
// composition of the surrounding bays. The room at 32 has its own shell.
const rows = [
  // Lower end, beyond Tigran Mets. Finishes are inferred.
  [222273508, 9, 0xb77757, 'tuff', { 1: 'w', 2: 'bwwdf', 3: 'wffwbwb', 4: 'wdbwsw', 5: 'wwbww' }],
  [33046008, 17, 0xb28a75, 'rose', { 0: 'wswwbw', 1: 'bwww', 2: 'bwdwb', 5: 'ww' }],
  [224539910, 20, 0xbf8c6b, 'loggia', { 0: 'vwwbdwbwv', 1: 'bw', 2: 'bwwswwvww', 3: 'ww' }],
  [220423851, 22, 0xe2b7a0, 'round', { 0: 'wbbwbswbwb', 2: 'wwsvw', 3: 'wvbsw', 4: 'bdfb', 5: 'wb' }],
  [224539906, 24, 0xa87954, 'tuff', { 0: 'wwbww', 1: 'wwbffdw', 2: 'wwaw', 3: 'afaf', 4: 'w', 7: 'wfw' }],
  // The two income houses at No. 30 occupy a single unlabelled map outline.
  [
    217842019,
    30,
    0x83746a,
    'income',
    { 0: 'aww', 1: 'wbbw', 2: 'www', 3: 'w', 4: 'ww', 5: 'wwbdww', 6: 'wwbw', 7: 'wdwwbwwwwbwwwbww' },
  ],
  [
    31663181,
    37,
    0x705e55,
    'governor',
    { 2: 'wwwwwwdwwwwww', 3: 'bwwwdwww', 4: 'w', 5: 'wwwwbwwww', 6: 'wwbwwbw' },
  ],
  [536069917, 39, 0x847368, 'historic', { 0: 'www', 1: 'w', 2: 'ww', 3: 'wwbdwbw', 4: 'wwsww', 5: 'wbww' }],
  [476252651, 47, 0xaf8e73, 'historic', { 0: 'waww', 1: 'wwbwwdw', 2: 'wbww', 3: 'wwbwsw' }],
  [
    31663183,
    49,
    0x856d5b,
    'historic',
    { 0: 'wwswb', 1: 'wwwbwwbwwdww', 2: 'wwwbw', 3: 'wwbwsww', 4: 'wbww' },
  ],
  // Long party walls of the Vernissage and Vardanants blocks.
  [
    31856603,
    62,
    0xb6775e,
    'loggia',
    {
      0: 'bvwwwbbwvwfwswwbbvwwbswwbwbvwswwbwwvvw',
      2: 'w',
      3: 'b',
      4: 'w',
      5: 'bwwbwwbwb',
      6: 'wwbw',
      7: 'fwsbwwvb',
      8: 'wdwwb',
      9: 'bwvwvw',
      10: 'wbwbd',
      11: 'bwwwbswvbbwsvwbbwswv',
      15: 'wwbvw',
      16: 'wwb',
    },
    3194,
  ],
  [
    31856603,
    62,
    0xb6775e,
    'loggia',
    {
      0: 'bwwbbwsvbwwb',
      1: 'dwwbwswwvwwbbwwbwv',
      2: 'bwwb',
      3: 'vwswwvbwwbsbwwwvwwb',
      7: 'wbvvbwwvbwwvbbw',
      8: 'wbsw',
    },
    3454,
  ],
  [1013489465, '62/1', 0xa2826d, 'court', { 0: 'w', 1: 'd', 2: 'w', 3: 'g' }],
  [1394863933, null, 0xb69578, 'court', { 0: 'iw', 1: 'wgd', 2: 'ww', 3: 'www' }],
  // White flats, then the mosaic front that runs around to Yerevan City.
  [31856527, 67, 0xe4e0d5, 'plaster', { 1: 'osb', 2: 'aww', 3: 'wbww', 4: 'bsww' }, 3302],
  [
    31856527,
    67,
    0xe4e0d5,
    'mosaic',
    { 0: 'fffwfdw', 1: 'pp', 2: 'pppwdww', 3: 'wwww', 4: 'wwww', 5: 'www', 6: 'wwww' },
    3469,
  ],
  [820355047, '67/3', 0xc4a388, 'court', { 0: 'bww', 1: 'wwdbw', 2: 'wbw', 3: 'bwsvw' }],
  [472289716, '72/1', 0x98765c, 'court', { 0: 'wwfg', 1: 'ww', 4: 'wfw', 7: 'dfw' }],
  // Slabs behind 76, then the continuous warm tuff around the tavern.
  [31857058, 76, 0xb46e54, 'tuff', { 0: 'wwvw', 1: 'bdwsbbwvb', 2: 'bww', 3: 'vwwbbswwv' }],
  [32861157, '76/1', 0xcca289, 'tower', { 0: 'vbdwwsbvb', 1: 'wwww', 2: 'bwwbwswvv', 3: 'bwwb' }],
  [32861159, '76/2', 0xbd9c84, 'slab', { 0: 'vvdwswvb', 1: 'bwbw', 2: 'wbvvswbvb', 3: 'bwwv' }],
  [32861161, '76/3', 0xd2ad8e, 'tower', { 0: 'bww', 1: 'vvwsdbb', 2: 'bwsw', 3: 'bwbsvvb' }],
  [472292854, '76/7', 0x98836d, 'court', { 0: 'w', 1: 'dgw', 2: 'w', 3: 'www' }],
  [
    31857029,
    79,
    0xc18169,
    'rose',
    { 0: 'wbbwvw', 1: 'bsw', 3: 'bdwbbwwbbwb', 4: 'bbww', 5: 'vbwwsvwwb', 6: 'bww', 7: 'bwbw' },
  ],
  [217834462, 81, 0xc9896a, 'rose', { 0: 'bwwdwwb', 1: 'vwww', 2: 'wwsvbww', 3: 'bww' }],
  [
    217810463,
    82,
    0xb88370,
    'tavern',
    { 0: 'ww', 2: 'w', 3: 'w', 5: 'vwbvwswdw', 7: 'wb', 8: 'ww', 9: 'wbvvbvwbbwwbv' },
  ],
  [217810464, 83, 0xc28369, 'loggia', { 0: 'bwvwb', 1: 'vbwwdwwbv', 2: 'bwbww', 3: 'wvwbwswbv' }],
  [1077983115, '83/2', 0x897264, 'court', { 0: 'gwww', 1: 'ww', 2: 'wdfw', 3: 'ww' }],
  [31859030, '85Ա', 0xd2a686, 'tuff', { 0: 'bwvw', 1: 'wbwwbsbwwb', 2: 'bwsw', 3: 'bwbbwdwwbb' }],
  [827366492, '85/4', 0xd6ba9c, 'court', { 0: 'wwbw', 1: 'wbsw', 2: 'bww', 3: 'd', 5: 'ww' }],
]
export function indexHouses(rows) {
  const houses = new Map()
  for (const [id, no, wall, type, faces, start] of rows) {
    const parts = houses.get(id) || new Map()
    parts.set(start, { no, wall, type, faces, id })
    houses.set(id, parts)
  }
  return houses
}
export const hanraHomes = indexHouses(rows)
export function hanraHouse(b, key) {
  return streetHouse(b, key, hanraHomes, masks, 'hanra')
}
export function streetHouse({ id, pts, profile: p, h }, key, houses, masks, street) {
  const pieces = houses.get(id)
  if (!pieces) return
  const row = pieces.get(Math.round((pts[0].x + 6000) * 10)) || pieces.get(undefined)
  if (!row) return
  return {
    ...row,
    edge: p.front,
    front: row.faces[p.front],
    returns: row.faces,
    surfaces: masks[key],
    [street]: true,
    floors: p.floors || Math.max(1, Math.round(h / 3.4)),
    residential: p.use === 'apartments',
    pin: p.pin ? (p.sign === 1 ? p.pin : 100 - p.pin) / 100 : null,
    roof: { tuff: 0x984939, rose: 0x8d6050, court: 0x876c54, loggia: 0x8c7c70, tavern: 0x806d61, plaster: 0x8d5a48, mosaic: 0x7d4037 }[row.type],
  }
}
