// Houses of the centre put right after a photo and the game were laid side by side, by
// OpenStreetMap id. Fields and designs: README.md. Check: node --test tests/houseFacts.test.js
// The photos are openly licensed ones from Wikimedia Commons, only looked at, never copied.
export default {
  // Abovyan 16, the Artists' Union: the same orange plaster and black stone as the Grand Hotel beside it.
  168367655: { wall: 0xb9603d, source: 'Commons, Abovyan street, Yerevan 47, 23artashes, 2019, CC BY-SA 4.0: the whole curve from 14 to 16 is orange over a black ground floor' },
  // Abovyan 26, the corner of Sayat-Nova Avenue: a low glass shop, not a house of six floors. Its street
  // walls and the ornament behind it stand in src/living/streets/abovyansayatnova.js.
  821217190: { type: 'low', design: 'hall', floors: 2, height: 8.2, wall: 0x6b655f, source: 'Commons, Abovyan street, Yerevan 52 and 68, 23artashes, 2019, CC BY-SA 4.0' },
  // Abovyan 26, the long house: five floors of flats in pale yellow stone over one of shops.
  '136620288,3605,1371': { type: 'soviet', design: 'stone', floors: 6, height: 19.6, wall: 0xcdb488, trim: 0xd9c9a4, source: 'Commons, Abovyan street, Yerevan 52 and 68, 23artashes, 2019, CC BY-SA 4.0' },
  // Koghbatsi 53: red-brown tuff in deep courses over a foot of rough basalt, iron balconies.
  1214344705: { type: 'stalin', design: 'grooves', floors: 4, wall: 0x9a6a5b, trim: 0x7d6054, base: 0x5f5853, shops: [], source: 'Commons, Yeznik Koghbatsi Street 2021-12-04, Александр Сигачёв, 2021, CC0' },
}
