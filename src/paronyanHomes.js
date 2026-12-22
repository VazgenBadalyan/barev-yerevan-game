// Street elevation from left to right when facing the building. The address
// index supplies the primary edge and any measured door. Secondary keys follow
// the vertices of the mapped shell, including returns facing inner courts.
// w window, a arch, d entry, b open loggia, e enclosed bay, g vehicle door.
// The assignments below are art direction, not a survey of every apartment.
import walls from './paronyanWalls.json' with { type: 'json' }
// The 2024 view between Nos. 20 and 22 shows the return and upper
// balconies of No. 28Ա. Use the cornice of its ten-level neighbour rather
// than the local five-level estimate. Nine residential tiers over a plinth.
export const paronyanHeights = new Map([
  // The retail podium in front of the blue bay and the market beside
  // the Forum courtyard are both lower than their neighbouring towers.
  // The orange-edged service wing behind No. 22/1 is a single level.
  // Nor Dzoraberd, the single glazed hall under the silver fascia.
  [563571177, 6.68],
  [424279797, 5.922],
  [424279799, 6.728],
  [566286769, 3.83],
  [1303482091, 7.36],
  [119497695, 9.16],
  [1181116177, 33.3],
  // White buildings on Leo. Count the deep base once and the five bands
  // above it separately. Both lack measured heights or levels.
  [1010865547, 21.52],
  [1010866047, 21.04],
])
const dzorapi = [
  // The restaurants by the descent to the gorge
  [424279796, 0xaa694a, 'wda', 'inn', { 2: 'aaaw', 4: 'awwa', 11: 'wbbw' }],
  [424279801, 0xb57e62, 'awwda', 'inn', { 6: 'awwbbwwa' }],
  [571634758, 0xb39377, 'gd', 'yard', { 0: 'wwwg' }],
  [424279797, 0x865445, 'da', 'inn', { 0: 'aaaaaa', 1: 'abbbba', 13: 'waw' }],
  [424279799, 0xb27554, 'wd', 'inn', { 0: 'awa', 3: 'aaa' }],
  [563571177, 0xc59672, 'ad', 'inn', { 0: 'wwwwwa', 1: 'abwbwba', 9: 'aawaa' }],
  // Curving towers above the Hrazdan, then the low houses
  [
    119497690,
    0xdec0a4,
    'bwdwb',
    'river',
    { 7: 'ebbwe', 8: 'ebwbe', 13: 'bwwbb', 14: 'ewwbe', 15: 'bewb', 17: 'ewbbe' },
  ],
  [119497693, 0xbe8870, 'wwwbbbwwwdbbbww', 'row'],
  [119497696, 0xd7b296, 'wwwwwwwdwwwwwww', 'office', { 23: 'wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww' }],
  [991108701, 0xb08d75, 'wd', 'row', { 1: 'wbbww', 8: 'bwwb' }],
  [1006196974, 0xd1b490, 'wdb', 'river', { 0: 'wbebebw', 8: 'bbw' }],
  [563560586, 0xc58760, 'gwdw', 'yard'],
  [371636000, 0x9e6754, 'bwdw', 'yard'],
  [371636001, 0xdfb58a, 'ebdw', 'yard'],
  [563560583, 0xe5c3a3, 'bwwdg', 'yard'],
  [821353332, 0xba7752, 'dg', 'yard', { 0: 'bwbww', 2: 'wewww' }],
  [821353333, 0xa2876c, 'dww', 'yard', { 0: 'weeb', 4: 'wwb' }],
  [371641772, 0xc2af96, 'webwdwb', 'river', { 2: 'bwwbe', 6: 'ewwbeew' }],
  [537464079, 0xbf9675, 'ewewbwwdwwbwewe', 'river', { 1: 'webbbwwewwbbbwe' }],
  [129960642, 0x474649, 'wwdww', 'president', { 0: 'wwbww', 1: 'wwbww', 2: 'wwbww' }],
  // The podium and service wing have their own map outlines.
  [371641771, 0xc6a77f, 'wwwdwww', 'podium', { 0: 'wwwwdwwww', 1: 'wwwwwdwwwww', 7: '' }],
  [224239666, 0xd5b18b, 'gwwd', 'office', { 1: 'wwwwww', 3: 'wggww' }],
]
const paronyan = [
  [
    1009503965,
    0xce926f,
    'dbwwawebw',
    'row',
    { 1: 'wbwebwawbewbw', 2: 'bwwwwwwbww', 3: 'wewbwebwwb', 8: 'bwwbeewwwbe' },
  ],
  [218664821, 0xc37f5d, 'bwwwbwwdwwbwwwb', 'row'],
  [1042654396, 0xb18d6b, 'd', 'yard', { 0: 'bwbwg' }],
  [1042654397, 0x755346, 'wwdw', 'shop'],
  [218635814, 0xd39272, 'wwwwwdddwwwww', 'school', { 0: 'wwwwwwwwwwwww' }],
  [82550779, 0xd5a180, 'bbewwwdwewbb', 'row', { 1: 'wbwwbwwbwwbwwbwwb', 4: 'ebwwbe' }],
  [218635829, 0xbf987c, 'ebwdwbe', 'slab', { 0: 'bweweb', 1: 'webbew', 2: 'bwebwb' }],
  [218635821, 0xedba95, 'bwwdbewawwewbwwb', 'row'],
  [1011874358, 0x967458, 'gg', 'garage'],
  [1253233448, 0xcc956c, 'wdw', 'shop', { 4: 'wwww' }],
  [474442403, 0xc68975, 'wdwwbbwwwwbbwwwawwbbwwwbww', 'row', { 2: 'abwwabwwewwabwwebwwwabawwa' }],
  [474442410, 0xc59b84, 'wewdww', 'row'],
  [218635816, 0xeab995, 'beewdweeb', 'slab', { 1: 'wewebw', 2: 'bwebweb', 4: 'bwewb' }],
  [1009131140, 0xe0a682, 'wbwewwwbwdwb', 'row'],
  [1042654420, 0x7c7365, 'gggggg', 'garage'],
  [220740480, 0xc7896a, 'wdwb', 'row'],
  [566286769, 0xd3b694, 'dew', 'yard'],
  [1009131143, 0xa86c56, 'bwdwwb', 'row'],
  [1009131144, 0xc59b76, 'bwbdwwb', 'row'],
  [218635830, 0xf3cc9c, 'bwbwwdwewwbwb', 'row'],
  [566267111, 0x975945, 'dw', 'yard', { 6: 'bew', 8: 'bwwg' }],
  [566267112, 0x908173, 'd', 'yard', { 7: 'wgww' }],
  [173486188, 0xcd9075, 'wbeadwb', 'row'],
  [218635832, 0xe2c0ab, 'db', 'slab', { 0: 'bbewwb', 1: 'wewe', 7: 'wbebbwe' }],
  [424281030, 0xc88965, 'wwdww', 'row', { 5: 'bwewwwbewb' }],
  [474442405, 0xbb7353, 'bwwbd', 'row', { 3: 'wbebwwb', 5: 'wbbwwbbww' }],
  [218635825, 0xe7ac88, 'bwwdwwb', 'row'],
  [218635820, 0xb37b68, 'wbwwdwwbw', 'row'],
  [571300180, 0xb08563, 'wgd', 'yard'],
  [563560588, 0xbc9c77, 'wwadww', 'inn'],
  [991108703, 0x845749, 'dg', 'yard'],
  [48360255, 0xe8cfac, 'wwwdww', 'nairi', { 20: 'wwwww', 6: 'wwww', 14: 'wwwwwwwwwww', 28: 'wwwwwwwwww' }],
  [119497691, 0xb7785b, 'wwwawwdww', 'inn'],
  [119497695, 0xc6ad93, 'bwdwb', 'slab', { 1: 'bbwwebwewbb', 4: 'webbwwewwbw' }],
  [386498208, 0xbda07d, 'dw', 'yard', { 4: 'gwww' }],
  [821353336, 0xc39577, 'wwdw', 'office'],
  [98621048, 0xc68b76, 'bwbdwwwwewbe', 'row'],
  [1042654421, 0x785141, 'dww', 'shop'],
  [424287701, 0x96523c, 'wdw', 'shop', { 1: 'wwwgwwwww', 4: 'wawwwawww' }],
  [424287700, 0xb09476, 'wwdw', 'shop', { 0: 'wwwwg' }],
  [98621080, 0xcfac98, 'weebwwwbweebwwwwbdww', 'slab', { 0: 'bwwebbwwwebbwwwebbww' }],
  [991108723, 0xc89f75, 'gw', 'yard'],
  [1042654422, 0xb89272, 'wd', 'yard'],
  [1181116177, 0xb79f8e, 'wbdwwwbbwwewwbw', 'slab'],
  [563571183, 0xbe8d6f, 'wdw', 'row', { 3: 'wbweb', 5: 'webw' }],
  [1193176066, 0xad7351, 'dw', 'shop'],
  // A rounded tower behind Dvin, followed by the recessed slots of 42–44.
  [1344566110, 0xd0ab89, 'bdb', 'river', { 13: 'bbewbb', 27: 'bb', 29: 'ebb' }],
  [473598282, 0xe4c4ad, 'dwb', 'slots', { 1: 'wbewbewb', 4: 'wbwbw', 9: 'bbwwwbb' }],
  [796484668, 0xdab7a0, 'wwdwwbw', 'slots', { 6: 'bwwbe', 8: 'wwbebww', 11: 'wbwb', 13: 'bwwb' }],
  [1303482091, 0xe2c3af, 'wwwbbwwdwwbbwww', 'slots', { 1: 'wwbbwwbwwbbww' }],
  [1133992197, 0xdebfa5, 'wwdb', 'slots', { 4: 'wbbww', 20: 'wwbbwww', 23: 'bwwbb', 24: 'wbww' }],
  [542284852, 0xb28561, 'd', 'yard', { 4: 'wewg' }],
  [367801222, 0xac745c, 'gd', 'yard', { 0: 'eeww', 2: 'wbww' }],
  [563581290, 0xcaa079, 'dw', 'yard', { 3: 'wbbw' }],
  [386498206, 0xc1835e, 'dgw', 'yard', { 1: 'wwew', 3: 'wwbw' }],
]
const leo = [
  [
    603463835,
    0xf0c9a0,
    'bbwwbwwwdwwwbwwbb',
    'leo',
    { 8: 'bbwwbb', 9: 'bwwbewwwb', 10: 'bbw', 22: 'wwb', 23: 'bbww', 30: 'bbw' },
  ],
  [98621047, 0xf1c392, 'wbwdwwwbwewb', 'row'],
  [119476965, 0xcf8b6a, 'wwdww', 'shop', { 0: 'wwwwawwawwwww' }],
  [380061644, 0xa97457, 'bwdw', 'row'],
  [380546380, 0xc98a6b, 'ewdbwewbww', 'row'],
  [571300184, 0x7f5e54, 'gd', 'yard', { 0: 'gwwwg' }],
  [1011874359, 0xba8f67, 'wed', 'yard', { 5: 'wbwew' }],
  [218635831, 0xcc9c7c, 'wwwdwwww', 'shop'],
  [220740483, 0xca8967, 'bwebwdwwbew', 'row'],
  [218664807, 0xd59f85, 'bwdwb', 'row'],
  [380061646, 0xca8166, 'wdww', 'shop'],
  [380061645, 0xe1ae88, 'wwdw', 'shop'],
  [380061650, 0xcb9171, 'ddw', 'yard', { 1: 'eeww', 3: 'bwww' }],
  [1042654407, 0xb6886b, 'wwgd', 'yard'],
  [1042654404, 0xdeb58d, 'wdb', 'yard'],
  [1042654405, 0x965244, 'dgw', 'yard', { 4: 'bwww' }],
  [1042654402, 0xb99671, 'wwbbdg', 'yard'],
  [1042654403, 0xcca182, 'dwbe', 'yard'],
  [380061643, 0xd28b6a, 'wd', 'shop', { 1: 'www', 3: 'wwww' }],
  [1010866047, 0xe2b898, 'ewdwb', 'row'],
  [566150290, 0x9a5d43, 'dw', 'yard', { 0: 'bwww', 4: 'wegw', 5: 'bwwe' }],
  [1010865547, 0xa1694f, 'aawwdaa', 'inn'],
  [991629638, 0xa17b62, 'gd', 'yard'],
  [218635824, 0xb16b4e, 'dbwwb', 'row'],
  [1010865543, 0xbd643f, 'wwdww', 'hayasa', { 1: 'wwwww', 8: 'wwww', 7: 'wwwww', 2: 'wwww' }],
  [566150293, 0xbb8b6b, 'd', 'yard', { 7: 'gw' }],
  [566271987, 0xbf785b, 'd', 'yard', { 3: 'bgww', 4: 'ew' }],
  [991108704, 0xc48766, 'd', 'yard', { 1: 'gww' }],
  [991108705, 0xd8a588, 'bewd', 'yard', { 4: 'wwwbbw' }],
  [566267109, 0xc29573, 'bwdwg', 'yard'],
  [1193227574, 0xb38b68, 'gdw', 'yard', { 0: 'wwww' }],
]
export const paronyanHomes = new Map(
  [...dzorapi, ...paronyan, ...leo].map(([id, wall, front, type, returns]) => [
    id,
    { id, wall, front, type, returns },
  ]),
)
const roofs = [0x844e44, 0x75625e, 0x796b61, 0x907568, 0x676260, 0x865247]
export function paronyanHouse({ id, h, profile: p }) {
  const q = paronyanHomes.get(id)
  if (!q) return
  const floors = p.floors || Math.max(1, Math.round(h / 3.36))
  const low =
    id !== 119497691 &&
    id !== 1303482091 &&
    id !== 563571183 &&
    id !== 1193176066 &&
    floors <= 5 &&
    !['podium', 'office', 'garage', 'shop'].includes(q.type)
  return {
    ...q,
    floors,
    trim: q.wall < 0xac0000 ? 0xdba778 : 0xf0d8b8,
    roof: low ? roofs[id % 6] : null,
    edge: p.front,
    pin: p.pin ? p.pin / 100 : null,
  }
}
export function paronyanFace(q, k, w) {
  const primary = k === q.edge
  const clearance = walls[q.id]?.[k] ?? 2
  const pattern = primary
    ? q.front
    : (q.returns?.[k] ?? (clearance && w > 2.45 ? 'w'.repeat(Math.max(1, Math.round(w / 3.64))) : ''))
  // The low podium shares the east wall of the tower up to its second floor.
  if (!pattern || (!clearance && !primary && q.type !== 'president')) return
  return { ...q, primary, k, clearance, pattern, bays: pattern.length, style: 'paronyan', prospect: true }
}
