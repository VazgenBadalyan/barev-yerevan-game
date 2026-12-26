// What the houses of Komitas Avenue, Azatutyan Avenue and their side streets look like,
// by OpenStreetMap id. Fields, designs and an example: README.md.
// Check: node --test tests/houseFacts.test.js
// Photos are openly licensed ones from Wikimedia Commons, only looked at, never copied.
// They show brown tuff with a touch of violet, dark and light blocks mixed, plain white
// windows and small iron balconies on Komitas, orange red tuff on the upper part of
// Azatutyan. Where no photo of a house exists it follows that look, with a tone of its
// own beside its neighbours, and says so: 'look of the street'.
// Hand built in src/living/streets: komitascorner, komitasmarket, komitasfactory. Here
// stand the heights of those houses and the look of their other walls.
const look = 'look of the street'
// The shops of a front from left to right, one for each bay of about 3.7 metres, null is
// a flat with its windows. A long front goes on with the words it has not used yet. Every
// shop is a narrow spot in the middle of its bay, a wider one would name two bays.
const more = ['ՀԱԳՈՒՍՏ', 'ՍՈՒՐՃ', null, 'ՄՐԳԵՐ', 'ԿՈՇԻԿ', null, 'ՀԱՑ', 'ՕՊՏԻԿԱ', 'ԴԵՂԱՏՈՒՆ', null, 'ՀԵՌԱԽՈՍ', 'ԳՐԱՏՈՒՆ', null, 'ԾԱՂԻԿՆԵՐ', 'ՍՐՃԱՐԱՆ', null, 'ԽԱՆՈՒԹ']
const row = (metres, words, edge) => {
  const n = Math.max(1, Math.round(metres / 3.7)),
    all = [...words, null, ...more.filter((word) => !word || !words.includes(word)), ...words]
  return all.slice(0, n).flatMap((word, i) => (word ? [{ from: (i + 0.3) / n, to: (i + 0.7) / n, word, ...(edge != null && { edge }) }] : []))
}
// A house of flats with only these shops, each with the bay it has from the left.
const few = (metres, words) => {
  const n = Math.round(metres / 3.7)
  return Object.entries(words).map(([i, word]) => ({ from: (+i + 0.3) / n, to: (+i + 0.7) / n, word }))
}
const soviet = (design, wall, shops, more) => ({ type: 'soviet', design, wall, ...(shops && { shops }), source: look, ...more })
const low = (design, wall, more) => ({ type: 'low', design, wall, source: look, ...more })
const market2017 = 'Commons, Weekly Farmers\' Market in Arabkir, 2017: long dark brown fronts'

export default {
  // ---- Komitas Avenue, north side, from Barekamutyun to the bend ----
  '514938695,-19750,-16936': soviet('stone', 0xa0867a, row(52.5, [null, 'ՍՐՃԱՐԱՆ', null, 'ԴԵՂԱՏՈՒՆ', 'ԾԱՂԻԿՆԵՐ', null, 'ՀԱՑ'])), // 1
  '514938695,-18842,-17422': soviet('stone', 0x8b7267, row(44.9, ['ՕՊՏԻԿԱ', null, 'ՀԱԳՈՒՍՏ', 'ԿՈՇԻԿ', null, 'ԽԱՆՈՒԹ'])), // 1
  '514938695,-18792,-17448': soviet('stone', 0xad9080, row(65.0, ['ԲԱՆԿ', null, 'ՄՐԳԵՐ', 'ԳՐԱՏՈՒՆ', null, null, 'ՎԱՐՍԱՎԻՐԱՆՈՑ', 'ՀԱՑ'])), // 1
  '50897607,-18314,-17886': soviet('stone', 0xa08677, row(8.5, ['ՄՐԳԵՐ'])), // 1, the short piece
  1293118366: low('plaster', 0xb9ab97), // 1/7
  49846999: soviet('columns', 0xbdb2a1, []), // 5, behind the arches
  49846998: soviet('stone', 0xa1887c, [...row(33.0, ['ՀԱԳՈՒՍՏ', 'ՍՈՒՐՃ', null, 'ԿՈՇԻԿ', 'ԴԵՂԱՏՈՒՆ'], 3), ...row(60.0, [null, 'ՀԵՌԱԽՈՍ', null, null, 'ՕՊՏԻԿԱ', null, 'ԽԱՆՈՒԹ', null], 4)]), // 11
  49643711: { type: 'tower', design: 'stacks', wall: 0xd2b597, trim: 0x8d6a55, base: 0x4a4442, source: look }, // 15
  49847000: soviet('point', 0x927669, row(6.9, ['ՀԱՑ'], 3)), // 15/2
  49643692: soviet('stone', 0x967c70, row(37.7, ['ՀԵՌԱԽՈՍ', null, 'ՀԱԳՈՒՍՏ', 'ՍՐՃԱՐԱՆ', null])), // 17
  49643712: soviet('gallery', 0xb29886, row(99.8, ['ՕՊՏԻԿԱ', 'ՀԱԳՈՒՍՏ', null, 'ՍՈՒՐՃ', 'ԿՈՇԻԿ', 'ՀԱՑ', null, 'ԴԵՂԱՏՈՒՆ', 'ԾԱՂԻԿՆԵՐ', null, 'ԳՐԱՏՈՒՆ', 'ԽԱՆՈՒԹ'])), // 19
  820102843: soviet('stone', 0xa38b7c, []), // 19/1
  820105130: low('plaster', 0xc9bda8), // 19/3
  49643690: soviet('point', 0xb6a08d, row(13.5, ['ՄՐԳԵՐ', 'ՀԱՑ'], 1)), // 19/8
  48483290: soviet('stone', 0x9d8375), // 35/1
  49205982: soviet('ribbon', 0xb7a18f), // 35/2

  // ---- North side, from the bend to Azatutyan Avenue ----
  49205983: soviet('stone', 0xa7887a, row(47.1, ['ՀԱԳՈՒՍՏ', null, 'ՕՊՏԻԿԱ', 'ՈՍԿԻ', null, 'ԿՈՇԻԿ'])), // 37
  49219996: low('hall', 0x9d8b7c), // 37/1
  56995006: soviet('stone', 0x8c7469, row(91.1, ['ՀԱԳՈՒՍՏ', 'ԿՈՇԻԿ', null, 'ԴԵՂԱՏՈՒՆ', 'ՍՐՃԱՐԱՆ', null, 'ՀԱՑ', 'ՀԵՌԱԽՈՍ', null, 'ՕՊՏԻԿԱ'])), // 39
  56995007: soviet('gallery', 0xb39683, row(91.7, ['ՍՈՒՐՃ', null, 'ՀԱԳՈՒՍՏ', 'ԳՐԱՏՈՒՆ', 'ԲԱՆԿ', null, 'ԾԱՂԻԿՆԵՐ', 'ՎԱՐՍԱՎԻՐԱՆՈՑ', null, 'ՄՐԳԵՐ'])), // 41
  56995027: soviet('stone', 0x967a6d, row(47.9, ['ՀԱԳՈՒՍՏ', 'ԿՈՇԻԿ', null, 'ՀԵՌԱԽՈՍ', 'ՀԱՑ'])), // 43
  223153487: soviet('point', 0xc2a893, row(14.1, ['ՍՐՃԱՐԱՆ', null])), // 43/1
  56995029: soviet('stone', 0xad8f7f, row(57.1, ['ՕՊՏԻԿԱ', 'ԴԵՂԱՏՈՒՆ', null, 'ՀԱԳՈՒՍՏ', 'ՍՈՒՐՃ', null])), // 45
  57872411: { ...soviet('stone', 0x866f65, row(73.3, ['ԿՈՇԻԿ', 'ՀԱԳՈՒՍՏ', null, 'ՀԱՑ', 'ԴԵՂԱՏՈՒՆ', null, 'ՍՐՃԱՐԱՆ', 'ԽԱՆՈՒԹ'])), source: 'Commons, Buildings on Komitas avenue (2), 2019, right edge: brown' }, // 51
  57872904: low('hall', 0xb39a88, { floors: 2, height: 7.2, source: 'guess: the second hall of the market, nothing taller shows behind it on Commons, Komitas Market, 2019' }),
  82685020: soviet('gallery', 0xb89d8a, row(49.4, ['ՍՈՒՐՃ', 'ՀԱԳՈՒՍՏ', null, 'ՀԵՌԱԽՈՍ', 'ՀԱՑ'])), // 55
  119516079: soviet('stone', 0x9f8070, row(38.2, ['ԴԵՂԱՏՈՒՆ', 'ՀԱԳՈՒՍՏ', null, 'ԿՈՇԻԿ'])), // 57
  218609583: soviet('columns', 0xc0b3a1, row(41.7, ['ՄՐԳԵՐ', 'ԽԱՆՈՒԹ', null, 'ՀԱՑ'])), // 57/1
  481327572: soviet('stone', 0x8f7568, row(41.0, ['ՀԱԳՈՒՍՏ', null, 'ԳՐԱՏՈՒՆ', 'ՕՊՏԻԿԱ'])), // 59
  119516122: soviet('gallery', 0xb8a08d, row(36.4, ['ՍՐՃԱՐԱՆ', 'ԿՈՇԻԿ', null, 'ԾԱՂԻԿՆԵՐ'])), // 61
  218609589: soviet('stone', 0xa58776, row(32.6, ['ՄՐԳԵՐ', null, 'ՀԱՑ'])), // 61
  '151543126,7508,-23817': soviet('stone', 0x967b6e, row(50.1, ['ՀԱԳՈՒՍՏ', 'ՎԱՐՍԱՎԻՐԱՆՈՑ', null, 'ՀԵՌԱԽՈՍ', 'ՕՊՏԻԿԱ'])), // 63
  '151543126,8149,-23770': soviet('gallery', 0xbda590, row(58.7, ['ԿՈՇԻԿ', null, 'ՀԱՑ', 'ՀԱԳՈՒՍՏ', null, 'ԴԵՂԱՏՈՒՆ'])), // 63
  151543149: soviet('ribbon', 0xa58c7d, row(22.5, ['ՌԵՍՏՈՐԱՆ', 'КАФЕ'])), // the end at Shirvanzade
  119516067: soviet('columns', 0xc3b7a6), // 65

  // ---- South side, from Barekamutyun to the bend ----
  220740481: soviet('stone', 0x8b7469, row(61.7, ['ՀԱՑ', null, 'ԽԱՆՈՒԹ', 'ՍՐՃԱՐԱՆ', null, 'ՀԵՌԱԽՈՍ', null]), { source: market2017 }), // 2
  117960833: soviet('stone', 0xa28a7d, row(50.2, ['ՌԵՍՏՈՐԱՆ', 'ՄՐԳԵՐ', null, 'ՎԱՐՍԱՎԻՐԱՆՈՑ', null, 'ՀԱԳՈՒՍՏ']), { source: market2017 }), // 6
  '117960782,-18502,-16872': soviet('stone', 0x826b60, [], { source: market2017 }), // 8
  '117960782,-17986,-17156': soviet('stone', 0x826b60, row(58.6, ['ԴԵՂԱՏՈՒՆ', null, 'ՄՐԳԵՐ', 'ԿՈՇԻԿ', null, 'ՍՈՒՐՃ', 'ԽԱՆՈՒԹ']), { source: market2017 }), // 8
  117960825: soviet('stone', 0x907b72, [], { floors: 5, height: 17, source: 'Commons, The crossroads of Komitas-Gyulbenkyan-Kasyan streets, 2014' }), // 12
  117960810: soviet('point', 0xbf9f92, [], { floors: 12, height: 38, source: 'Commons, The crossroads of Komitas-Gyulbenkyan-Kasyan streets, 2014' }), // 12/1
  1235278173: soviet('stone', 0xa99a8b, row(15.8, ['ՄՐԳԵՐ', 'ԿՈՇԻԿ'])), // 12/4
  17719269: soviet('stone', 0x9b7f72, row(64.1, ['ՀԱՑ', 'ՕՊՏԻԿԱ', null, 'ԳՐԱՏՈՒՆ', 'ԴԵՂԱՏՈՒՆ', null, 'ՀԱԳՈՒՍՏ'], 25)), // 16
  117960818: low('hall', 0xc2ae97), // 16/1
  17719271: soviet('point', 0xb6957c, []), // 16/3
  50005042: soviet('stone', 0xa88d7d, row(50.5, ['ՍՐՃԱՐԱՆ', 'ՀԱԳՈՒՍՏ', null, 'ԳՐԱՏՈՒՆ', 'ԿՈՇԻԿ', 'ՀԱՑ'], 7)), // 20
  117967730: soviet('gallery', 0x927d72, [...row(46.3, ['ՄՐԳԵՐ', 'ՀԱԳՈՒՍՏ', 'ՕՊՏԻԿԱ', null, 'ՍՈՒՐՃ'], 6), ...row(14.0, ['ԴԵՂԱՏՈՒՆ', null], 4)]), // 22
  1192507291: low('hall', 0xcdbba3), // 24/6
  49774757: soviet('stone', 0xac8c7a, [...row(50.6, ['ՀԱՑ', 'ՍՈՒՐՃ', null, 'ՄՐԳԵՐ', 'ՀԱԳՈՒՍՏ', null], 8), ...row(12.8, ['ԾԱՂԻԿՆԵՐ', null], 10)]), // 26
  49774764: soviet('stone', 0xb29a89), // 30, the wing on Papazyan Street
  49774765: soviet('gallery', 0x98806f, row(51.0, ['ՀԵՌԱԽՈՍ', null, 'ԳՐԱՏՈՒՆ', 'ՕՊՏԻԿԱ', null, 'ՀԱԳՈՒՍՏ'], 4)), // 30
  49499327: low('hall', 0xa9917f), // 40/2

  // ---- South side, from the bend to Azatutyan Avenue ----
  48719561: soviet('columns', 0xc1b6a5), // 42
  48719563: soviet('bands', 0xbcaf9e, row(60.3, ['ՀԱԳՈՒՍՏ', 'ՀԵՌԱԽՈՍ', null, 'ՍՐՃԱՐԱՆ', 'ՀԱՑ', null])), // 44
  1003039417: low('hall', 0xb09a88), // 44/2
  56995004: soviet('columns', 0xa99b8d, row(68.6, ['ՀԱԳՈՒՍՏ', 'ԿՈՇԻԿ', 'ՀԱԳՈՒՍՏ', null, 'ՕՊՏԻԿԱ', 'ՌԵՍՏՈՐԱՆ'])), // 46
  56995025: soviet('stone', 0xa28676), // 48
  56995026: soviet('gallery', 0x957c70, row(65.2, ['ՀԱՑ', 'ԴԵՂԱՏՈՒՆ', null, 'ԾԱՂԻԿՆԵՐ', 'ՍՈՒՐՃ', null, 'ԽԱՆՈՒԹ'])), // 50
  479309657: soviet('stone', 0xab907f, row(50.9, ['ՄՐԳԵՐ', 'ՀԱՑ', null, 'ՕՊՏԻԿԱ', null, 'ԿՈՇԻԿ'], 10)), // 52
  '479308746,-374,-23680': soviet('stone', 0x937869, row(32.0, ['ԴԵՂԱՏՈՒՆ', 'ՀԱԳՈՒՍՏ', null])), // 54
  '479308746,154,-23651': soviet('stone', 0xa1877a, row(21.9, ['ՍՐՃԱՐԱՆ', null])), // 54
  '271061839,837,-23621': soviet('gallery', 0xb49a88, row(81.5, ['ՀԱԳՈՒՍՏ', 'ՍՈՒՐՃ', null, 'ՀԵՌԱԽՈՍ', 'ՀԱՑ', null, 'ԳՐԱՏՈՒՆ', 'ԿՈՇԻԿ', null], 3)), // 54
  401842309: low('hall', 0xa8917f, { floors: 2, height: 7.2, source: 'guess: a shop pavilion of 10 m, the map has no floors' }), // 54/9
  168360014: low('hall', 0xb7a592, { floors: 2, height: 7.4, source: 'guess: a play centre in the park, the map has no floors' }), // 56/4
  '80507102,2594,-23517': soviet('stone', 0x8f7668, row(71.2, ['ՀԵՌԱԽՈՍ', 'ՀԱԳՈՒՍՏ', null, 'ՍՈՒՐՃ', 'ՀԱՑ', null, 'ՕՊՏԻԿԱ'], 2)), // 56
  82683561: soviet('stone', 0xa88b7b, row(71.7, ['ՀԱԳՈՒՍՏ', 'ԿՈՇԻԿ', null, 'ԴԵՂԱՏՈՒՆ', null, 'ՎԱՐՍԱՎԻՐԱՆՈՑ', 'ՄՐԳԵՐ'])), // 58/12
  81645796: soviet('ribbon', 0xad9989, row(53.2, ['ՌԵՍՏՈՐԱՆ', null, 'ՍՐՃԱՐԱՆ', null])), // 60
  134047382: soviet('rings', 0xb9aa98), // 62, round at both ends
  57872903: low('hall', 0xac8a7a, { floors: 2, height: 7.9, source: 'Commons, Komitas Market, 2019: flat wings, the tall hall is built by hand' }),

  // ---- Azatutyan Avenue above Tolbukhin Street: orange red tuff ----
  // Stronger tones than in the photos: these fronts lie in the shade, blue light takes the
  // orange out of them. The red walls built by hand beside them come out as they are given.
  167949751: soviet('stone', 0xb27250, few(29.4, { 1: 'ԴԵՂԱՏՈՒՆ', 4: 'ՀԱՑ' })), // 22
  '119516094,10883,-25448': soviet('stone', 0xc56a3b, few(85.1, { 1: 'ԿՈՇԻԿ', 5: 'ԽԱՆՈՒԹ', 11: 'ՍՐՃԱՐԱՆ', 17: 'ՀԱՑ' }), { source: 'Commons, Azatutyan ave., Yerevan 02, 2019: orange tuff, a shoe shop up some steps' }), // 23
  '119516094,10827,-25375': soviet('stone', 0xc56a3b, [], { source: 'Commons, Azatutyan ave., Yerevan 02, 2019' }), // 23
  119516106: soviet('stone', 0xb45a38, few(81.6, { 0: 'ԴԵՂԱՏՈՒՆ', 6: 'ՎԱՐՍԱՎԻՐԱՆՈՑ', 13: 'ՄՐԳԵՐ', 18: 'ՀԱԳՈՒՍՏ' }), { source: 'Commons, Azatutyan ave., Yerevan 01, 2019: orange red tuff, iron balconies, a chemist at the end' }), // 25
  '167949745,12127,-26110': soviet('stone', 0xa85f45, [], { floors: 4, height: 17.1, source: 'Commons, Azatutyan ave., Yerevan 05, 2019: the stair end of the red house' }), // 24
  '167949745,12256,-26287': soviet('stone', 0x9b6957, [], { floors: 4, height: 17.1, source: 'Commons, Azatutyan ave., Yerevan 04 and 05, 2019' }), // 24
  167949762: soviet('stone', 0xad6547, [], { floors: 4, height: 14.9, source: 'Commons, Azatutyan ave., Yerevan 06 and 07, 2019: four tall floors, white windows in even rows' }), // 24, behind the grey hall
  167949730: soviet('stone', 0xad6547, [], { floors: 4, height: 14.9, source: 'Commons, Azatutyan ave., Yerevan 07 and 08, 2019: four floors, a tower over the corner' }), // 24/9
  1285358713: low('hall', 0x83868a, { material: 'metal', floors: 1, height: 5.2, source: 'Commons, Azatutyan ave., Yerevan 06 and 07, 2019: a long hall of grey sheet metal' }),
  464415822: soviet('stone', 0xa86349, [], { source: 'Commons, Azatutyan ave., Yerevan 04, 2019: the red stone goes on behind' }), // 24
  167949668: { type: 'tower', design: 'bands', wall: 0xc08a5f, base: 0x8c5f45, floors: 3, height: 10.6, source: 'Commons, Azatutyan ave., Yerevan 04, 2019: three floors, orange stone and blue glass' }, // 24/3
}
