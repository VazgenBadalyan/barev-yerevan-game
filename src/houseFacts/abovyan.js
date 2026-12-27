// What the houses of Abovyan Street really look like, by OpenStreetMap id.
// Fields, designs and an example: README.md. Check: node --test tests/houseFacts.test.js
export default {
  // The lower house between 20 and 22. The walls to the street: src/living/streets/abovyan1.js
  1015338623: {
    type: 'stalin', design: 'late', floors: 4, height: 17.1, wall: 0xcfbd9f, trim: 0xc8b795, base: 0xcbc0a8, shops: [],
    source: 'Commons, "Abovyan street, Yerevan 54, 61 and 63.jpg", 23artashes, 2019: as high as 20 and 22',
  },
  // The house with the corner tower. Its street walls: src/living/streets/abovyannumber27.js
  217836318: {
    type: 'stalin', design: 'arcade', floors: 4, height: 14.9, wall: 0xb08263, trim: 0x8a6853, base: 0x7c7670, shops: [],
    source: 'Commons, "Raffi Kojian-AM2002-01321.jpg", 2002: grey arcade and three floors of orange tuff',
  },
  // The dark corner house at Koryun Street: src/living/streets/abovyannumber35.js
  223127181: {
    type: 'stalin', design: 'basalt', floors: 4, height: 12.1, wall: 0x84736a, trim: 0x9b8d80, base: 0x6a5b53, surface: 33, shops: [],
    source: 'Commons, "Abovyan Street, 33.png" (shows 35), Namastucci, 2023: rough dark tuff, four floors',
  },
  // Red-pink paint, trims and foot of dark grey stone, lower than its neighbour 35
  217836309: {
    type: 'stalin', design: 'duet', floors: 3, height: 11, wall: 0xc67d71, trim: 0x7a736e, base: 0x7d7671, surface: 36,
    shops: [{ from: 0.02, to: 0.2, word: 'ՍՈՒՐՃ' }, { from: 0.3, to: 0.62, word: 'ԴԵՂԱՏՈՒՆ' }, { from: 0.7, to: 0.95, word: 'ՀԱԳՈՒՍՏ' }],
    source: 'Commons, "Abovyan Street, 33.png", 2023: the red house at the left edge',
  },
  // Plate "42" can be read: dark stone, three floors, flat pillars between the windows
  217836313: {
    type: 'stalin', design: 'basalt', floors: 3, height: 11.2, wall: 0x87705f, trim: 0xa39080, base: 0x6b5d55,
    source: 'Commons, "Raffi Kojian-AM2002-01314.jpg", 2002',
  },
  // Beside it: grey-brown plaster, one floor more, iron balconies
  995267341: {
    type: 'stalin', design: 'terrace', floors: 4, height: 14, wall: 0x9c8071, trim: 0xbcab9a, base: 0x6b5d55, surface: 36,
    source: 'Commons, "Raffi Kojian-AM2002-01314.jpg", 2002: the left neighbour of 42',
  },
  // Pale plaster over a ground floor of dark grey blocks, stone balconies, teeth under the roof
  217811696: {
    type: 'stalin', design: 'terrace', floors: 3, height: 11.4, wall: 0xd2c7b0, trim: 0xb9ad99, base: 0x65615c, surface: 36,
    source: 'Commons, "Raffi Kojian-AM2002-01328.jpg", 2002',
  },
  // Both parts of 13: pale yellow sawn stone, single windows, small balconies, shops below
  '217834435,2428,2068': {
    type: 'soviet', design: 'stone', floors: 6, height: 20.3, wall: 0xdccb9f, trim: 0xcdbb92,
    shops: [{ from: 0.04, to: 0.34, word: 'ՀԱԳՈՒՍՏ' }, { from: 0.66, to: 0.96, word: 'ՍՈՒՐՃ' }],
    source: 'Commons, "Abovyan street, Yerevan 60.jpg", 23artashes, 2019: the pale house behind the brown one',
  },
  '217834435,2626,1854': {
    type: 'soviet', design: 'stone', floors: 6, height: 20.3, wall: 0xdccb9f, trim: 0xcdbb92,
    shops: [{ from: 0.03, to: 0.18, word: 'ԿՈՇԻԿ' }, { from: 0.28, to: 0.42, word: 'ՕՊՏԻԿԱ' }, { from: 0.58, to: 0.72, word: 'ԳՐԱՏՈՒՆ' }, { from: 0.82, to: 0.97, word: 'ՀԱՑ' }],
    source: 'Commons, "Abovyan street, Yerevan 60.jpg", 23artashes, 2019: the pale house behind the brown one',
  },
  // The narrow house between 11 and 13: orange-brown pillars, open balconies from side to side
  1015338624: {
    type: 'soviet', design: 'gallery', floors: 7, height: 23.5, wall: 0xb07c5e, trim: 0xd9cfbd,
    source: 'Commons, "Abovyan street, Yerevan 60.jpg", 23artashes, 2019',
  },
}
