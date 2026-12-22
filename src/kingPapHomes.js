import { ringHouse } from './ringHomes.js'
import { charentsHouse } from './charentsHomes.js'
import { hanraHouse } from './hanraHomes.js'
import walls from './kingPapWalls.json' with { type: 'json' }
// Wall runs from the pavement. Wrought balcony b, glazed veranda v, arch a,
// stair glazing s, shop f, door d. Front and selected returns are composed
// for each footprint. Unmeasured bays, colours and roof finishes are estimates.
const lower = [
  [1011241619, 0xa37862, 'bwbwdwb', 'tuff', { 6: 'bbww', 10: 'wbww', 0: 'wbbw', 2: 'bwwwwb', 4: 'wbb' }],
  [133142431, 0xb79a84, 'wwdwwbb', 'court', { 1: 'wwbwwdw' }],
  [32851898, 0xccb199, 'vbwsbbwwwsbbwv', 'slab', { 6: 'vvwbbswwwsbwbvv' }],
  [173656561, 0xc1b4a7, 'w', 'glass', { 2: 'wwsswwsw', 4: 'wswbwwsw' }],
  [1011241618, 0x98705b, 'wbwbwdwbw', 'tuff', { 2: 'wvbwdvw' }],
  [1483427606, 0xad856b, 'dw', 'court'],
  [32851910, 0xb68b72, 'bwwbwdbwwbw', 'tuff', { 2: 'wvbbvwdww' }],
  [850604683, 0xd1ab8f, 'wdbw', 'court'],
  [416536432, 0xab8170, 'dbwwbwwwbwwb', 'tuff', { 2: 'wwvvswwvbbw' }],
  [1466612240, 0x907361, 'd', 'court', { 1: 'ww' }],
  [32851909, 0x97634e, 'wbwwdwwbw', 'school', { 0: 'wwbwdwbww', 1: 'wwbww', 3: 'wwaww' }],
  [532546013, 0x8d6b60, 'dwbbwwb', 'tuff'],
  [33293149, 0xc39480, 'wwbwwvdww', 'court', { 1: 'bwwwwdwwbw' }],
  [463557810, 0xaa8c7a, 'bwwbwdbww', 'tuff', { 0: 'wwvbbww', 5: 'www' }],
  [798913975, 0xc39678, 'wdw', 'court', { 1: 'bwwbwv' }],
  [218664806, 0x99867a, 'bwwbwbwwdwwbwbwwb', 'tuff', { 3: 'wsvwwwbbwvvwwwbw' }],
  [218664808, 0x925842, 'wffw', 'court', { 3: 'wawdw' }],
  [1311615870, 0x986447, 'gd', 'court'],
  [416540117, 0xb5a58f, 'vbsvbvvbsvbvvbsvbvvbsvbv', 'slab', { 1: 'wwvvswwwvvwswwwbvwwswww' }],
  [532546016, 0xcea584, 'fwdwf', 'tuff', { 1: 'wwb' }],
  [1074553840, 0xae7758, 'wdb', 'court'],
]
const upper = [
  // Both parcels at the junction belong to the same visual composition.
  [82550769, 0xe1bc98, 'waw', 'music', { 0: 'www', 3: 'wwadwaww', 4: 'wwaw' }],
  [173656565, 0xc68e78, 'wwdww', 'music', { 1: 'www' }],
  [1042654428, 0xb8825b, 'wd', 'court'],
  [173656568, 0xc6b19a, 'bbwdb', 'tower', { 3: 'wswb', 5: 'bwwsvwbww' }],
  [173301839, 0x8e6c57, 'ffdfw', 'court', { 4: 'ffawwa' }],
  [49735120, 0xc2b49b, 'bwwswwwswwbv', 'slab', { 0: 'vvvvbswvvbwv' }],
  [173301841, 0xe6c298, 'bwb', 'round', { 5: 'bb', 8: 'bsb', 11: 'bb' }],
  [217495888, 0xd6be9d, 'wbwwdwwbwwwdwwbwwwdwwwbw', 'course', { 1: 'wbswbwwwbswwbvwswwwbwwb', 0: 'fwwf' }],
  [1042654433, 0x936452, 'wdw', 'court'],
  [173656564, 0xc6aa8f, 'wbwdwbbsbbwwbwwb', 'tower', { 2: 'vvwwsswvvwwbswww' }],
  [82550754, 0xbc8b75, 'wdww', 'rose', { 16: 'bww', 17: 'wwbwwb', 3: 'bwvwvw', 1: 'wbbw' }],
  [173656567, 0xbfa790, 'bsb', 'round', { 3: 'bwwb', 7: 'wbwb' }],
  [173656558, 0xc19072, 'bwwdwwb', 'rose', { 2: 'wwvwbww' }],
  [49735119, 0xe0c6a6, 'bwwb', 'slab', { 3: 'bwwwvswwbbwwws', 1: 'wsvwwbbwwwsbw' }],
  [678876561, 0xa58570, 'wdb', 'court'],
  [1011874364, 0xe3c9a5, 'bwswb', 'round', { 1: 'bwbwb', 3: 'bwwbb' }],
  [1042654426, 0xc99b79, 'wdw', 'court'],
  [
    133142429,
    0xad866e,
    'wwwwwwwwdwwwwwwww',
    'film',
    { 0: 'wawwawwawwawwaww', 3: 'wwwdwwwwww', 2: 'wwwwwbwwwdww', 4: 'ww', 5: 'www' },
  ],
  [800469769, 0xb49f87, 'bsbbwwbsb', 'tower', { 1: 'wwwswwwbw', 0: 'bwwb' }],
  [1042654434, 0xc59774, 'bwd', 'court'],
  [1011874365, 0xc8ae92, 'wbswwbw', 'tower', { 2: 'wswwb', 0: 'bwwbw' }],
  [1042654436, 0xba8065, 'dw', 'court'],
  [173656559, 0xcc9a74, 'wdbw', 'rose', { 1: 'wwwbbw', 3: 'wswvwbw' }],
  [1254672732, 0x955242, 'bwwdwwb', 'rose', { 8: 'wbwwb', 13: 'wwwbw' }],
  [1011874371, 0xd3a789, 'wd', 'court'],
  [1042654435, 0xad775d, 'gd', 'court'],
  [217495887, 0xceb799, 'bbsbbdsbwb', 'tower', { 0: 'wwbbsw', 3: 'bswwb' }],
  [1290538573, 0xb49372, 'ffdfwwff', 'glass', { 0: 'wwbw' }],
]
const zakian = [
  [1011241620, 0xd49979, 'bwbbwbbdwwbbwbbw', 'loggia', { 3: 'wwvswwbwwwsvww', 0: 'wbbwbw' }],
  [218664816, 0xc88e6e, 'bbwwbswdwbbwwb', 'loggia', { 3: 'wbwvwwvswwbv', 0: 'bwwb' }],
  [32851899, 0xb89681, 'vwbwwwsvbbw', 'slab', { 3: 'wvwsvbvwbwv' }],
  [412964769, 0xd29e7c, 'wbwd', 'loggia', { 4: 'bwbbwwbwbw', 7: 'wwb' }],
  [223630149, 0xc9896b, 'wbwwbbdwwbbww', 'loggia', { 3: 'wvwbbwsvwwwv' }],
  [532530923, 0xb69478, 'wdw', 'court'],
  [
    218703437,
    0x937a68,
    'vvbwwdbwwwvvwbwwbbwwwdwwwbbww',
    'loggia',
    { 2: 'bwwbsbwbwwwbsbwwbwbwswbwbwbwswbw', 6: 'wwwbw' },
  ],
  [218703443, 0xb39482, 'wwbbwbbwbbwd', 'loggia', { 3: 'bwvbwwvbwvw' }],
  [223630148, 0xb58467, 'wwdw', 'court', { 1: 'bwwbw' }],
  [33045813, 0xa18c83, 'bwwbwwdwbwww', 'tuff', { 3: 'bwwbbwwwbb', 13: 'wwbwbwwbwb', 17: 'bwwbwwb' }],
  [33045816, 0xd09678, 'wbwwwbbwwsvwwbbwwwbwwdvwb', 'loggia', { 2: 'wwbbwbbwwbwbbwbbwwbwwbwb' }],
  [33045817, 0xb98269, 'wwbwwbwbbwwbwdb', 'tuff', { 3: 'wwbwvwwvwbbwwwb' }],
  // Byuzand at the back of the institute
  [173656556, 0xcea88d, 'bwwdsb', 'tower', { 0: 'bwbwwb', 1: 'wbwsww', 2: 'bwsbwb' }],
  [173656547, 0xbb866e, 'bwwdwwbbw', 'loggia', { 2: 'bwwwbbw', 8: 'wwbwvw' }],
  [218006257, 0xdebf9a, 'bwb', 'tower', { 4: 'bw', 13: 'bwwbsbb' }],
  [173656549, 0xb67c5d, 'wwwwdwww', 'course', { 1: 'wwwwwww', 3: 'wwwww', 5: 'wwwwwww' }],
]
export const kingHomes = new Map(
  [...lower, ...upper, ...zakian].map(([id, wall, front, type, returns]) => [
    id,
    { id, wall, front, type, returns },
  ]),
)
export const collegeId = 82550769
export const artsHeights = new Map([
  [collegeId, 16.82],
  // Two-storey retail podium in front of No. 15. The 16 m default hid the balconies.
  [1290538573, 7.31],
  [173656565, 16.82],
])
const roof = {
  tuff: 0xa9583d,
  rose: 0x8b5746,
  loggia: 0x95665a,
  court: 0x876957,
  film: 0x999790,
  course: 0x8a8880,
  music: 0xa6503b,
  school: 0x77635b,
}
// An outline can be split at a road or a party wall. Use the initial
// vertex as well as the map ID, especially on 12, 13, 18/3, 20 and 91.
export const plotKey = (b) => b.id + ':' + Math.round((b.pts[0].x + 6000) * 10)
export function kingHouse(b) {
  const { id, profile: p, h } = b,
    row = kingHomes.get(id)
  if (!row) return hanraHouse(b, plotKey(b)) || charentsHouse(b, plotKey(b)) || ringHouse(b, plotKey(b))
  const surfaces = walls[plotKey(b)] || []
  return {
    ...row,
    surfaces,
    edge: p.front,
    pin: p.pin ? (p.sign === 1 ? p.pin : 100 - p.pin) / 100 : null,
    floors: p.floors || (id === collegeId ? 4 : Math.max(1, Math.round(h / 3.38))),
    roof:
      id === 173656559 ||
      id === 173301839 ||
      id === 416540117 ||
      id === 218664808 ||
      id === 532546016 ||
      id === 32851909
        ? null
        : roof[row.type],
    residential: p.use === 'apartments' || row.type === 'loggia',
  }
}
export function kingFace(q, k, w) {
  const primary = k === q.edge,
    // The school shares the bottom of this wall. The office floors above it are exposed.
    clearance =
      (q.id === 173656561 && k === 4) || (q.id === 173301841 && [5, 7, 8, 9, 10, 11].includes(k))
        ? 1
        : q.surfaces[k]
  if (!clearance || w < 1.78) return
  const custom = primary ? q.front : q.returns?.[k]
  const pattern =
    custom && w / custom.length >= 1.91
      ? custom
      : primary && w < 4.2
        ? 'd'
        : 'w'.repeat(Math.max(1, Math.round(w / 3.56)))
  return { ...q, primary, k, clearance, pattern, bays: pattern.length, style: 'kingPap', prospect: true }
}
