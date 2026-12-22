// South to north. The footprint, entrances and storey counts come from
// the address extract. Bay patterns and colour matches are interpretations.
// Share the iron, loggia, sash, sunroom and stair bays with Koghbatsi.
const rows = [
  [133144307, 0xb8846b, 0xe1bc9c, 'wilwsiwilww', 4], // 1
  [167997235, 0xdeae87, 0xf2d2ad, 'biwtwwstwwib', 6], // 1/1
  [1565320083, 0x9f7663, 0xc59c7f, 'wtiitw', 2], // 2
  [173486166, 0xd8b39c, 0xf2ddca, 'pplwswwlwpp', 4], // 3A
  [464554695, 0xd5b39e, 0xefddbe, 'pplwwsllwwllswwlpp', 5], // 3
  [168367681, 0xb78771, 0xddbaa0, 'wiiw', 1], // 4
  [1013678609, 0xc3a792, 0xdccfc5, 'tlppwsppwsltt', 5], // 8
  [1565320085, 0xb78562, 0xe1bd93, 'bw', 0], // 8/1
  [1013678611, 0xca9679, 0xf2c4a7, 'iw', 0], // 8/44
  [168367675, 0xd1aa91, 0xe9ccb1, 'wpiwslwwipw', 4], // 19
  [1011874376, 0xb77c69, 0xefca9e, 'iwwiwsiiwwi', 5], // 23
  [168367690, 0xaa7661, 0xe5bf9c, 'ibwbi', 2], // 25
  [217834448, 0xd19b77, 0xf1d7b0, 'liwwiwwswwiwwil', 7], // 42 beside Swan Lake
  [678756165, 0x946957, 0xc69479, 'wiw', 1], // 50
  [678756166, 0xbd8a71, 0xd6b09a, 'bwwiwwsiwwiwwb', 6], // 52
  [49773091, 0xd6a081, 0xecc29b, 'wlwiwlw', 3], // 54/1
  [352314820, 0x786c61, 0xdebb85, 'wb', 1], // 54/4
  [260277752, 0xbf917c, 0xddc7ac, 'wbw', 1], // 56/2
  [32861135, 0xbfa899, 0xe7d6c4, 'plpswwsplp', 3], // 56
  [217850628, 0xc59072, 0xe9be99, 'iwpwiwwswwiwwwilp', 7], // 62
  [217850629, 0xd5a580, 0xe7cdab, 'wipplw', 1], // 62A
  [168367914, 0xc6b5a2, 0xe6d4bc, 'tpt', 1], // 66
  [133000073, 0xbb8c71, 0xd7b295, 'bwiwsiwb', 4], // 68A
  [168367916, 0xb29d90, 0xf1e3ca, 'll', 0], // 68/3
  [820111173, 0xa87667, 0xe9c2a0, 'ippiwswii', 5], // 69
  [219747284, 0xc5a38c, 0xeed1ba, 'pbwlwslwwbp', 5], // 70
  [820111174, 0x885b4e, 0xce9f85, 'bwiwb', 1], // 71
  [217516901, 0x896458, 0xe0b591, 'bttb', 1], // 76
  [820106663, 0xc18b72, 0xe2b698, 'wilwwipwswpiwwliw', 8], // 83
  [476297814, 0xb8957d, 0xf0d3b1, 'pllpsww', 4], // 89
  [476297815, 0x855b4d, 0xc39e7e, 'wi', 0], // 89/3
  [995267347, 0xa17e68, 0xe2caad, 'ibw', 1], // 91/2
  [133008184, 0xba6549, 0xe4c2a5, 'bbtwwwtwwtwwwwtwwtwwttbb', 10], // 91, Print House
]
export const teryanHomes = new Map(
  rows.map(([id, wall, trim, rhythm, door]) => [id, { id, wall, trim, rhythm, door }]),
)
