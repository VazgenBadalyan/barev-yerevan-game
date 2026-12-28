// What the houses that no other file covers really look like, by OpenStreetMap id.
// Fields, designs and an example: README.md. Check: node --test tests/houseFacts.test.js
//
// First part: the houses of src/missingHouses.json, finished since our map was made.
// Their outline is mapped, floors as well where it says so. Nobody has a free photo
// of them, so walls and colours only say "a house of the 2020s", they are a guess.
// Second part: houses on main streets whose height nobody had written down. The
// game took it from the size of the outline, and halls became towers of 22 m. Here
// it follows the neighbours of the same shape or in the same row.
const site = 'OpenStreetMap: a building site until lately, so a house of the 2020s'
const levels = site + '. Floors as mapped, look guessed'
const guess = site + '. Floors and look guessed from the neighbours'
const flats = { type: 'tower', design: 'slots', wall: 0xd8c9b0, trim: 0x8f8478, base: 0x6b645d }
// A type redraws the house where an older front had counted more floors.
const twin = (floors, why, type) => ({ floors, ...(type && { type }), source: 'no mapped height; ' + why })
const small = 'a small outline among houses of one to three floors'

export default {
  // ---- New houses ----
  82669120: { ...flats, floors: 19, design: 'slots', source: levels }, // Gyulbenkyan 30
  795505107: { ...flats, floors: 12, design: 'stacks', wall: 0xcdb79c, source: levels }, // Nairi Zaryan 104/1
  167286757: { ...flats, floors: 8, design: 'frame', wall: 0xcbb8a0, trim: 0x7f746a, source: levels }, // Tumanyan 15/1
  627503893: { ...flats, floors: 8, design: 'stacks', wall: 0xc9a994, source: levels },
  1002676467: { ...flats, floors: 9, design: 'stacks', source: guess }, // Tamrazyan 20
  827366491: { ...flats, floors: 6, design: 'frame', wall: 0xc4a792, source: guess },
  994950155: { ...flats, floors: 5, design: 'frame', wall: 0xd2c6b4, source: guess }, // Kajaznuni 9/6
  901929361: { ...flats, floors: 7, design: 'stacks', wall: 0xd5cbbb, source: guess },
  // One estate of four houses above the river.
  1158608760: { ...flats, floors: 8, design: 'frame', wall: 0xd9cdb8, source: guess },
  1158608761: { ...flats, floors: 8, design: 'frame', wall: 0xd9cdb8, source: guess },
  1158608762: { ...flats, floors: 8, design: 'frame', wall: 0xc8ae98, source: guess },
  1158608763: { ...flats, floors: 8, design: 'frame', wall: 0xc8ae98, source: guess },
  1188802374: { ...flats, floors: 4, design: 'frame', wall: 0xcfc2ad, source: guess },
  1596494727: { ...flats, floors: 5, design: 'frame', wall: 0xcdb8a2, source: 'OpenStreetMap, drawn as flats in December 2026. Floors and look guessed' },
  1142284036: { type: 'tower', design: 'bands', floors: 4, wall: 0xcfc8bb, trim: 0x6d6a66, base: 0x5b5753, source: guess }, // Jacobsen 3/1
  1063802856: { type: 'low', design: 'hall', floors: 3, wall: 0xcfc7b8, base: 0x77716a, source: guess },
  48206683: { type: 'stalin', design: 'late', floors: 5, wall: 0xcbb3a0, trim: 0xb39c8b, base: 0x7d7068, shops: [], source: 'OpenStreetMap: five floors, once a military hospital, being rebuilt until 2023. Look guessed' },
  326342842: { type: 'low', design: 'clad', floors: 3, wall: 0xcfb79e, source: guess }, // Sundukyan 22
  666524361: { type: 'low', design: 'clad', floors: 3, wall: 0xd3c6b0, source: guess }, // Sose 25
  678730204: { type: 'low', design: 'plaster', floors: 3, wall: 0xdcd5c8, source: levels },
  737089738: { type: 'low', design: 'villa', floors: 3, wall: 0xcdb69f, source: guess },
  1136544111: { type: 'low', design: 'plaster', floors: 3, wall: 0xd9d2c6, source: guess },
  1337629453: { type: 'low', design: 'plaster', floors: 2, wall: 0xd6cdbd, source: guess },
  1596494734: { type: 'low', design: 'plaster', floors: 1, wall: 0xd4cfc6, source: 'OpenStreetMap, a shop of one floor drawn in December 2026. Look guessed' },

  // ---- Heights that nobody had written down ----
  770806030: { type: 'tower', design: 'bands', floors: 4, height: 17.5, wall: 0xc9c3b8, trim: 0x5f6468, base: 0x55524f, source: 'a shopping centre by its mapped name; it had become seven floors among works yards of two, four high ones are a guess, the look too' }, // Rich Plaza
  // Halls of a works at Sevan Street, 1000 and 3300 m2, had become six floors.
  '217585535,-6073,27320': { type: 'low', design: 'hall', floors: 2, height: 9, wall: 0xb7aea2, source: 'no mapped height; the outline of a works hall, the halls around are as low' },
  '217585535,-5999,25575': { type: 'low', design: 'hall', floors: 2, height: 9, wall: 0xb7aea2, source: 'no mapped height; the outline of a works hall, the halls around are as low' },
  15779474: { floors: 2, height: 9, source: 'an industrial building in the gorge by its mapped use, two floors as the ones beside it' },
  1361008624: { type: 'low', design: 'hall', floors: 1, height: 3.6, wall: 0xa79f94, source: 'no mapped height; 98 by 9 m along a yard wall, a row of garages' },
  1032902803: twin(2, 'work yards of two floors around it'),
  754040232: twin(2, 'work yards of two floors around it'),
  544864904: twin(2, 'work yards of two floors around it'),
  1207099293: twin(2, 'a parts shop by its mapped name, sheds of two floors around it', 'low'),
  217803563: twin(4, 'one floor beside it, four in the next houses', 'soviet'),
  1459163552: twin(10, 'the same outline as the ten floors of 216061424, wall to wall with it', 'soviet'),
  542146075: twin(2, 'wall to wall with two houses of two floors and the same shape', 'low'),
  461921596: twin(4, 'the same outline as 173303541 with four floors'),
  475122371: twin(9, 'one row with 475122370, which has nine floors'),
  475122372: twin(9, 'one row with 475122370, which has nine floors'),
  945981876: twin(9, 'nine and eleven floors in the blocks beside it'),
  '132997169,10834,-6684': twin(4, 'four floors at this end of Abovyan Street'),
  473091434: twin(3, 'one floor beside it, three to five in the next houses'),
  1174041839: twin(4, 'a sports club by its mapped name, four floors beside it', 'soviet'),
  537765418: twin(5, 'five floors in the long blocks behind it', 'soviet'),
  424577506: twin(4, 'the house 3 m away has four floors', 'stalin'),
  1044483116: twin(3, small, 'low'),
  799142434: twin(3, small),
  188445670: twin(5, 'a slab of 41 by 14 m, the usual one has five floors'),
  220957859: twin(3, 'a school by its mapped use among houses of two floors'),
  1167111135: twin(2, 'a restaurant in the gorge by its mapped use, one and two floors in the houses near it'),
  476080135: twin(3, small, 'low'),
  '1327962645,-4597,-27': twin(3, 'the houses that touch it have three floors', 'low'),
  737089741: twin(2, small, 'low'),
  474008842: twin(2, 'the house beside it has two floors, the next ones have one'),
  117960775: twin(3, small),
  425856635: twin(5, 'five floors in the houses 15 to 25 m away', 'soviet'),
  464612011: twin(3, 'flats by its mapped use, but only 292 m2; nobody has recorded a house near it'),
  461918257: twin(2, small),
  1358898095: twin(3, small, 'low'),
  1518979879: twin(5, 'flats by its mapped use, four and five floors around it'),
  461907827: twin(2, small),
  133000072: twin(3, small, 'low'),
  793287887: twin(3, small),
  793287897: twin(3, small),
  788978623: twin(3, small),
  640519829: twin(3, small),
  640519831: twin(3, small),
  599019322: twin(3, small),
  993682759: twin(3, 'offices by their mapped use, two and three floors around them'),
}
