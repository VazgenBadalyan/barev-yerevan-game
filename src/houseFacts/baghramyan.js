// What the houses of Baghramyan Avenue really look like, by OpenStreetMap id.
// Fields, designs and an example: README.md. Check: node --test tests/houseFacts.test.js
//
// Photos: 23artashes walked the whole avenue on 25 May 2019 (Commons, CC BY-SA 4.0).
// "A 12" is "Marshal Baghramyan avenue Yerevan 12.jpg", "B 34" the series with a comma,
// "Marshal Baghramyan avenue, Yerevan 34.jpg". Where a source says "look of the street"
// no photo shows the house: stone and floors are the ones an earlier study of the street
// gave it (src/baghramyanBlocks.js), only the way it is drawn is chosen.

// The long house 85, which the map has in three parts under one number.
const long = {
  type: 'stalin', design: 'late', floors: 6, wall: 0xb29282, trim: 0xbfa090, base: 0x817269,
  source: 'look of the street',
}

export default {
  // ---- The lower end, by the Opera. Street walls: src/living/streets/baghramyanhouse2.js
  33169074: {
    type: 'stalin', design: 'late', floors: 5, height: 19.62, wall: 0xb29872, trim: 0x9c8260, base: 0x5d5851, shops: [],
    source: 'Commons, "Baghramyan Ave. Yerevan 2.jpg", 2005, and "Baghramyan avenue, Yerevan 38.jpg", 2019: one roof line with number 2',
  },
  217848034: {
    type: 'stalin', design: 'late', floors: 5, height: 19.62, wall: 0xb29872, trim: 0x9c8260, base: 0x5d5851, shops: [],
    source: 'Commons, "Baghramyan Ave. Yerevan 2.jpg", 2005: ochre tuff on a high foot of rough dark stone',
  },
  217848039: {
    type: 'stalin', design: 'late', floors: 5, height: 19.62, wall: 0xb29872, trim: 0x9c8260, base: 0x5d5851, shops: [],
    source: 'Commons, "Baghramyan Ave. Yerevan 2.jpg", 2005: the roof line runs on without a step to the fourth gable',
  },

  // The mirror of number 2 across the avenue: dark brown stone, balconies on every floor
  133085783: {
    type: 'stalin', design: 'terrace', floors: 5, height: 18.97, wall: 0xa3846c, trim: 0xb89a80, base: 0x756960,
    source: 'Commons, "Baghramyan Ave. Yerevan 3.jpg", 2005: the long house at the left',
  },

  // ---- Between the Union of Writers and the Academy
  // The court of 23: orange tuff, round windows in the first and the last floor
  476074573: {
    type: 'stalin', design: 'attic', floors: 3, height: 12.18, wall: 0xc98f68, trim: 0xba8c68, base: 0xa87f65, shops: [],
    source: 'Commons, "Baghramyan Avenue residential building 1.jpg" and "2.jpg": three floors of orange tuff round a garden',
  },
  // Two wings beside the Academy, of its stone
  57872893: {
    type: 'stalin', design: 'hall', floors: 4, height: 15.68, wall: 0xd0a083, trim: 0xb98a6e, base: 0x957a69, shops: [],
    source: 'look of the street. The stone after "Marshal Baghramyan avenue, Yerevan 14.jpg", which shows the Academy beside it',
  },
  57872894: {
    type: 'stalin', design: 'late', floors: 4, height: 16.18, wall: 0xc79a80, trim: 0xb08268, base: 0x91796c, shops: [],
    source: 'look of the street. The stone after "Marshal Baghramyan avenue, Yerevan 14.jpg", which shows the Academy beside it',
  },

  // ---- From Proshyan Street up, left side
  82681424: {
    type: 'stalin', design: 'terrace', floors: 5, wall: 0xa58a7c, trim: 0xb39a88, base: 0x817268,
    source: 'look of the street',
  },
  82681469: {
    type: 'stalin', design: 'attic', floors: 4, wall: 0xbe8d77, trim: 0xc79a83, base: 0x93786a,
    source: 'look of the street',
  },
  // Two floors of dark tuff, round windows above, a tin roof with two pointed dormers
  82681483: {
    type: 'stalin', design: 'attic', floors: 2, height: 8.6, wall: 0xa38171, trim: 0x8a695b, base: 0x91786c, shops: [],
    roof: 'hipped', roofColor: 0xa9adb0,
    source: 'Commons, A 38, 2019',
  },
  117953322: {
    type: 'low', design: 'clad', floors: 2, wall: 0xb0816f, trim: 0xc7a590, base: 0x7f7067,
    source: 'look of the street',
  },
  // The clinic: ribbons of windows between bands of dark rose tuff
  98621598: {
    type: 'soviet', design: 'ribbon', floors: 5, wall: 0xb59084,
    source: 'Commons, A 16, 2019: the entrance and the floors above it',
  },
  // Stone balconies on every floor, round windows under the roof, a plain end wall
  140419344: {
    type: 'stalin', design: 'attic', floors: 5, wall: 0xb98f79, trim: 0xa27a66, base: 0x9d8071,
    source: 'Commons, A 14, 2019',
  },
  415424790: {
    type: 'stalin', design: 'late', floors: 3, wall: 0xcaa588, trim: 0xd0ae92, base: 0x978070,
    source: 'look of the street',
  },
  117953359: {
    type: 'stalin', design: 'terrace', floors: 4, wall: 0xb28472, trim: 0xc09784, base: 0x857065,
    source: 'look of the street',
  },
  117953309: {
    type: 'stalin', design: 'late', floors: 4, wall: 0xc7a08b, trim: 0xceab98, base: 0x917a6d,
    source: 'look of the street',
  },
  110780143: {
    type: 'stalin', design: 'basalt', floors: 4, wall: 0x9b7e73, trim: 0xab8f82, base: 0x7c6c65,
    source: 'look of the street',
  },
  117953272: {
    type: 'stalin', design: 'attic', floors: 3, wall: 0xd2a78c, trim: 0xd9b499, base: 0x9e8473,
    source: 'look of the street',
  },
  117953281: {
    type: 'stalin', design: 'terrace', floors: 5, wall: 0xbf9480, trim: 0xc9a28d, base: 0x8b756a,
    source: 'look of the street',
  },
  117953329: long,
  // The two parts on the avenue. Left to itself the ground floor sold shoes and fruit five times in a row
  '117953329,-18774,-13256': {
    ...long,
    shops: [
      { edge: 3, from: 0, to: 0.5, word: 'ԾԱՂԻԿՆԵՐ' }, { edge: 3, from: 0.5, to: 1, word: 'ՕՊՏԻԿԱ' },
      { edge: 4, from: 0, to: 0.14, word: 'ՀԱՑ' }, { edge: 4, from: 0.14, to: 0.28, word: 'ԿՈՇԻԿ' },
      { edge: 4, from: 0.6, to: 0.84, word: 'ԴԵՂԱՏՈՒՆ' }, { edge: 4, from: 0.84, to: 1, word: 'ՍՈՒՐՃ' },
    ],
  },
  '117953329,-18574,-12778': {
    ...long,
    shops: [
      { edge: 6, from: 0, to: 0.4, word: 'ԽԱՆՈՒԹ' }, { edge: 6, from: 0.4, to: 1, word: 'ՀԱԳՈՒՍՏ' },
      { edge: 7, from: 0, to: 0.12, word: 'ԳՐԱՏՈՒՆ' }, { edge: 7, from: 0.12, to: 0.24, word: 'ՄՐԳԵՐ' },
      { edge: 7, from: 0.24, to: 0.4, word: 'ՎԱՐՍԱՎԻՐԱՆՈՑ' }, { edge: 7, from: 0.4, to: 0.56, word: 'ՍՐՃԱՐԱՆ' },
      { edge: 7, from: 0.56, to: 0.7, word: 'ՀԵՌԱԽՈՍ' }, { edge: 7, from: 0.7, to: 0.84, word: 'ԿՈՇԻԿ' },
      { edge: 7, from: 0.84, to: 1, word: 'ՀԱՑ' }, { edge: 8, from: 0, to: 1, word: 'ԾԱՂԻԿՆԵՐ' },
      { edge: 9, from: 0.6, to: 1, word: 'ՕՊՏԻԿԱ' },
    ],
  },
  117953362: {
    type: 'stalin', design: 'attic', floors: 4, wall: 0xcf9875, trim: 0xd6a685, base: 0x937865,
    source: 'look of the street',
  },

  // ---- Right side
  // Plaster houses on the slope, yellow and rose in turn
  82681475: {
    type: 'low', design: 'plaster', floors: 3, height: 9.6, wall: 0xd9c186, trim: 0xe9e0c8, base: 0x958c80, surface: 36,
    roof: 'hipped', roofColor: 0x8f8b86,
    source: 'Commons, A 33 and B 34, 2019: the yellow house above the kiosk',
  },
  82681431: {
    type: 'low', design: 'plaster', floors: 3, height: 9.6, wall: 0xc98f80, trim: 0xe6d3c4, base: 0x918278, surface: 36,
    roof: 'hipped', roofColor: 0x9a5b4c,
    source: 'Commons, A 33 and B 34, 2019: the rose house beside the yellow one',
  },
  82681467: {
    type: 'low', design: 'cottage', floors: 2, wall: 0xbd8078, trim: 0xe0cabd, base: 0x8c7e75, surface: 36,
    roof: 'hipped', roofColor: 0x9aa0a4,
    source: 'Commons, A 33, 2019: the second rose house, under a grey tin roof',
  },
  82681436: {
    type: 'low', design: 'plaster', floors: 2, wall: 0xd6b48c, trim: 0xebdcc4, base: 0x93877b, surface: 36,
    roof: 'hipped', roofColor: 0x9a6350,
    source: 'look of the street: the row of plaster houses goes on behind the trees',
  },
  // Brown tuff, the gables to the avenue: three rows of windows, the top one under the slope.
  // The fronts: src/living/streets/baghramyanfifty.js
  82681537: {
    type: 'stalin', design: 'attic', floors: 3, height: 9.2, wall: 0x897168, trim: 0x6b564e, base: 0x786860, shops: [],
    roof: 'gabled', roofColor: 0x8c8782,
    source: 'Commons, A 29 and A 32, 2019',
  },
  82681494: {
    type: 'stalin', design: 'late', floors: 3, height: 9.2, wall: 0x897168, trim: 0x6b564e, base: 0x786860, shops: [],
    roof: 'gabled', roofColor: 0x6f6460,
    source: 'Commons, A 28 and A 29, 2019: three floors and a timbered attic under the gable',
  },
  379138327: {
    type: 'stalin', design: 'attic', floors: 3, height: 9.2, wall: 0x897168, trim: 0x6b564e, base: 0x786860, shops: [],
    roof: 'gabled', roofColor: 0x8c8782,
    source: 'Commons, A 32, 2019: the house at the left edge with two round openings under the gable',
  },
  82683496: {
    type: 'stalin', design: 'late', floors: 4, height: 13.8, wall: 0x8f766c, trim: 0x745d54, base: 0x91796d, shops: [],
    source: 'Commons, A 28 and A 29, 2019: four floors behind the kiosk',
  },
  // School 52. The front: src/living/streets/baghramyanschool52.js
  82681462: {
    type: 'stalin', design: 'school', floors: 3, wall: 0xbd937b, trim: 0xa67f69, base: 0x898078, shops: [],
    source: 'Commons, A 18, 20, 22 and 24, 2019',
  },
  117953338: {
    type: 'stalin', design: 'late', floors: 3, wall: 0xc69d80, trim: 0xd6b299, base: 0x957e6f,
    source: 'look of the street',
  },
  98621603: {
    type: 'stalin', design: 'terrace', floors: 5, wall: 0xb3826b, trim: 0xc69a85, base: 0x886f63,
    source: 'look of the street',
  },
  // The long house with the archway. The front: src/living/streets/baghramyanhouse58.js
  1263560366: {
    type: 'stalin', design: 'attic', floors: 5, wall: 0xa68a7b, trim: 0x927768, base: 0x9c8679, shops: [],
    source: 'Commons, A 06 and A 12, 2019: five floors of brown and rose tuff, round windows on top',
  },
  // Long balconies with grey fronts, the end wall of plain rose stone
  82681454: {
    type: 'soviet', design: 'bands', floors: 8, wall: 0xb5937f,
    source: 'Commons, A 02, 2019: the house in the middle',
  },
  82681495: {
    type: 'soviet', design: 'stone', floors: 9, wall: 0xa08472,
    source: 'Commons, A 02, 2019: the house at the left edge',
  },
  480268558: {
    type: 'stalin', design: 'terrace', floors: 5, wall: 0x9f7869, trim: 0xb98f7c, base: 0x897165,
    source: 'Commons, A 04, 2019',
  },
  140368176: {
    type: 'stalin', design: 'attic', floors: 5, wall: 0xba907a, trim: 0xcba48f, base: 0x937a6d,
    source: 'look of the street',
  },
  114403723: {
    type: 'soviet', design: 'rings', floors: 9, wall: 0xab8d7b,
    source: 'Commons, A 04, 2019: the brown tower behind number 64',
  },
  117953301: {
    type: 'stalin', design: 'grooves', floors: 4, wall: 0xa1786a, trim: 0xb8917f, base: 0x857066,
    source: 'look of the street',
  },
  117953315: {
    type: 'stalin', design: 'terrace', floors: 5, wall: 0xb99480, trim: 0xccab98, base: 0x8e796d,
    source: 'look of the street',
  },

  // ---- Side streets. No open photo shows them, all of this is the look of the street:
  // it only keeps neighbours from being twins and long walls from being blank.
  // Proshyan 2, the long foot on the slope gets the small shops of the lower street
  82681538: {
    type: 'soviet', design: 'stone', floors: 4, wall: 0xc39585,
    // One bay each: on this slope every bay gets a door and a board of its own
    shops: [
      { edge: 1, from: 0.09, to: 0.12, word: 'ԽԱՆՈՒԹ' }, { edge: 1, from: 0.17, to: 0.2, word: 'ՀԱՑ' },
      { edge: 1, from: 0.34, to: 0.37, word: 'ՎԱՐՍԱՎԻՐԱՆՈՑ' }, { edge: 1, from: 0.63, to: 0.66, word: 'ՍՈՒՐՃ' },
      { edge: 1, from: 0.84, to: 0.87, word: 'ԴԵՂԱՏՈՒՆ' },
    ],
    source: 'look of the street',
  },
  // 65/2, a small tower on the corner of the avenue: it was one of many plain grey blocks
  796464183: {
    type: 'soviet', design: 'point', floors: 7, wall: 0x9c8375, shops: [],
    source: 'look of the street',
  },
  // Orbeli Brothers Street: 4, 6 and 8 were three times the same grey panel block
  82662788: {
    type: 'soviet', design: 'gallery', floors: 10, wall: 0xc2a48f, trim: 0xa7968a,
    source: 'look of the street',
  },
  82681402: {
    type: 'soviet', design: 'bands', floors: 11, wall: 0xc9bda6,
    source: 'look of the street',
  },
  481099801: {
    type: 'low', design: 'clad', floors: 2, wall: 0xb99078, trim: 0xd3b8a2, base: 0x7d726a,
    source: 'look of the street',
  },
  473856743: {
    type: 'low', design: 'cottage', floors: 2, wall: 0xd2bd93, trim: 0xeae2d0, base: 0x857b72,
    source: 'look of the street',
  },
  379503090: {
    type: 'low', design: 'villa', floors: 2, wall: 0xc39c80, trim: 0xdcc3ab, base: 0x77695f,
    source: 'look of the street',
  },
}
