// What the houses of Sayat-Nova Avenue, Khanjyan, Isahakyan and Yervand Kochar Street
// really look like, by OpenStreetMap id.
// Fields, designs and an example: README.md. Check: node --test tests/houseFacts.test.js
// Photos are openly licensed ones from Wikimedia Commons, only looked at, never copied.
// Numbers 3, 5, 7, 25 and 27/25 of the avenue have fronts built by hand in
// src/living/streets (sayatnovaensemble, sayatnovanalbandyan): here stand their heights
// and what their other walls look like.
const look = 'look of the street',
  // The older street study of the project noted the stone of every house.
  study = 'colour from the older street study of the project (sayatFronts.js), the rest is the look of the street',
  ring = 'colour from the older street study of the project (ringHomes.js, khanjyanFronts.js), the rest is the look of the street',
  south = 'colour from the older street study of the project (kocharHomes.js), the rest is the look of the street',
  park = 'colour from the older street study of the project (isahakyanHomes.js), the rest is the look of the street'
const plum = { type: 'stalin', wall: 0x8f766c, trim: 0x7f675d, base: 0x5d5955 }

export default {
  // ================ Sayat-Nova Avenue, Opera to Abovyan Street ================
  137193602: { type: 'stalin', design: 'late', floors: 4, wall: 0xb39a88, trim: 0x99806f, base: 0x645a54, source: look }, // Byron Street 2/1, the corner at the Opera
  820116223: { ...plum, design: 'basalt', floors: 5, height: 15.5, source: 'Commons, Sayat-Nova 3-7 buildings 02, 2025; Yerevan Sayat-Nova 3-7 1, 2013' }, // 3
  820116224: { ...plum, design: 'basalt', floors: 5, height: 19.6, source: 'Commons, Sayat-Nova 3-7 buildings 02, 2025; Yerevan Sayat-Nova 3-7 1, 2013' }, // 5
  493510221: { ...plum, design: 'basalt', floors: 5, height: 15.5, source: 'Commons, Sayat-Nova 3-7 buildings 03, 2025; Yerevan Sayat-Nova 3-7 2, 3, 2013' }, // 7
  217834461: { type: 'stalin', design: 'hall', floors: 3, height: 12.4, wall: 0xa9553f, trim: 0xa8825f, base: 0x96704f, shops: [], source: 'Commons, Sayat Nova Avenue (Yerevan) 20, 21, 22, 2019: red fields between brown piers' }, // 2
  678756169: { type: 'stalin', design: 'late', floors: 4, height: 14.6, wall: 0xbca48d, trim: 0xa38c77, base: 0x77706a, source: 'Commons, Sayat Nova Avenue (Yerevan) 24, 2019: grey house with iron balconies' }, // 11
  678756168: { type: 'stalin', design: 'basalt', floors: 4, height: 13.8, wall: 0x8f857a, trim: 0xa89d8f, base: 0x6b635d, source: 'Commons, Sayat Nova Avenue (Yerevan) 24, 25, 2019: dark grey, ivy on the lower floors' }, // 13
  678756167: { type: 'soviet', design: 'point', floors: 13, wall: 0xcba58c, trim: 0xb8a596, source: 'Commons, Sayat Nova Avenue (Yerevan) 25, 30, 2019' }, // 15
  1015338587: { type: 'low', design: 'hall', floors: 2, wall: 0xa48873, trim: 0x8d725f, base: 0x57504b, source: 'Commons, Sayat Nova Avenue (Yerevan) 25, 31, 2019: brown stone and dark glass' }, // 15, shops
  32804183: { type: 'soviet', design: 'columns', floors: 12, wall: 0xa9a095, trim: 0xb9b0a4, source: 'Commons, Sayat Nova Avenue (Yerevan) 26, 27, 29, 2019: panels of grey pebbles, concrete balconies' }, // 4
  32804194: { type: 'soviet', design: 'columns', floors: 12, wall: 0xa39a90, trim: 0xb3a899, source: 'Commons, Sayat Nova Avenue (Yerevan) 26, 27, 29, 2019: panels of grey pebbles, concrete balconies' }, // 4
  217834454: { type: 'stalin', design: 'late', floors: 6, wall: 0xd4b98f, trim: 0xc4a67c, base: 0x6f655c, source: 'Commons, Sayat Nova Avenue (Yerevan) 33, 2019: yellow stone, balconies one above the other' }, // 6

  // ================ Abovyan Street to Nalbandyan Street ================
  217834456: { type: 'stalin', design: 'duet', floors: 5, wall: 0xd8bc9a, trim: 0xa07f6d, base: 0x746760, source: study }, // 8
  217810435: { type: 'soviet', design: 'bands', floors: 12, wall: 0xc2a898, trim: 0xb09f8c, source: study }, // 10
  217834434: { type: 'stalin', design: 'terrace', floors: 5, wall: 0xba8775, trim: 0x9d6f60, base: 0x6d5a53, source: study }, // 12
  217834438: { type: 'stalin', design: 'attic', floors: 5, wall: 0xc4a189, trim: 0xa98873, base: 0x72635a, source: study }, // 14
  133085784: { type: 'stalin', design: 'arcade', floors: 5, height: 18.6, wall: 0x977c74, trim: 0x82695f, base: 0x5f5651, source: 'Commons, Residential house, Sayat-Nova Nalbandyan crossroad, 2025; Yerevan 25 Sayat Nova ave 01, 2013, right edge: plum stone with loggias' }, // 23
  217810443: { type: 'stalin', design: 'late', material: 'plaster', floors: 4, height: 17.7, wall: 0xdccaa2, trim: 0x8f5843, base: 0x6c6965, source: 'Commons, Yerevan 25 Sayat Nova ave, ave 01, 2013; Residential house, Sayat-Nova Nalbandyan crossroad, 2025' }, // 25
  217810447: { type: 'stalin', design: 'late', material: 'plaster', floors: 4, height: 17.7, wall: 0xdccaa2, trim: 0x8f5843, base: 0x6c6965, source: 'Commons, Yerevan 25 Sayat Nova ave, ave 01, 2013; Residential house, Sayat-Nova Nalbandyan crossroad, 2025' }, // 27/25
  217810441: { type: 'soviet', design: 'gallery', floors: 10, wall: 0xc9a08e, trim: 0xb9ad9f, source: look }, // 21
  217810442: { type: 'soviet', design: 'point', floors: 10, wall: 0xcbbfa9, trim: 0xb7a992, source: look }, // 21A

  // ================ Nalbandyan Street to Khanjyan Street ================
  217810446: { type: 'stalin', design: 'grooves', floors: 4, height: 14.8, wall: 0xa9857a, trim: 0x906d63, base: 0x635853, source: study }, // 27
  217810448: { type: 'soviet', design: 'columns', floors: 12, wall: 0xcbab96, trim: 0xb8a893, source: study }, // 29
  '636293807,5508,4246': { type: 'stalin', design: 'arcade', floors: 5, wall: 0xb99482, trim: 0xa07d6d, base: 0x6b5b54, source: look }, // 18
  '636293807,5671,4425': { type: 'stalin', design: 'duet', floors: 5, wall: 0xc29a86, trim: 0x8d6a5d, base: 0x6b5b54, source: look }, // 18
  32849178: { type: 'soviet', design: 'gallery', floors: 12, wall: 0xc6b5a0, trim: 0xb0a08c, source: look }, // 20
  488747931: { type: 'stalin', design: 'attic', floors: 5, wall: 0xcf9a78, trim: 0xb48164, base: 0x75625a, source: study }, // 22
  217810444: { type: 'stalin', design: 'terrace', floors: 4, wall: 0xba9a7c, trim: 0x9c7d62, base: 0x6f6158, source: study }, // no number on the map, corner of Hanrapetutyan Street
  217810449: { type: 'soviet', design: 'gallery', floors: 8, wall: 0xc9b698, trim: 0xb5a58e, source: study }, // 31
  217810451: { type: 'soviet', design: 'bands', floors: 8, wall: 0xcda894, trim: 0xb9ab9b, source: study }, // 33
  802701844: { type: 'stalin', design: 'terrace', floors: 6, wall: 0xa9806b, trim: 0x8d6857, base: 0x5f544e, source: study }, // 35
  802701845: { type: 'stalin', design: 'attic', floors: 4, wall: 0xcaa083, trim: 0xad8268, base: 0x75655b, source: look }, // 37
  83704773: { type: 'stalin', design: 'duet', floors: 5, wall: 0xc5ad97, trim: 0x8d7163, base: 0x685d55, source: look }, // 39

  // ================ Khanjyan Street ================
  // Left as they are, built by hand before: 3, 5, 9, 11, 13 with its snack bars, 19, 20, 24,
  // 29/1 (the unfinished house), 34, 50 and 51.
  475922702: { type: 'stalin', design: 'terrace', floors: 4, wall: 0xc79873, trim: 0xa57b5e, base: 0x71625a, source: ring }, // 7
  472698230: { type: 'soviet', design: 'columns', floors: 10, wall: 0xbfae99, trim: 0xb0a08d, source: ring }, // 15
  678730225: { type: 'stalin', design: 'grooves', floors: 5, wall: 0xbd8a74, trim: 0x9c6f5d, base: 0x6b5a53, source: ring }, // 29
  '822275852,5939,8715': { type: 'stalin', design: 'attic', floors: 5, wall: 0xcf9d78, trim: 0xb07f60, base: 0x75645a, source: ring }, // 31
  '822275852,6138,8321': { type: 'stalin', design: 'terrace', floors: 5, wall: 0xc9987a, trim: 0xa97c61, base: 0x75645a, source: ring }, // 31
  822275853: { type: 'stalin', design: 'duet', floors: 6, wall: 0xd7b592, trim: 0x9c7660, base: 0x6f625a, source: ring }, // 33
  '822275854,6382,7809': { type: 'stalin', design: 'arcade', floors: 5, wall: 0xc08c6f, trim: 0xa4745b, base: 0x6b5b53, source: ring }, // 35
  '822275854,6522,7472': { type: 'stalin', design: 'late', floors: 5, wall: 0xc79a7f, trim: 0xb08870, base: 0x6b5b53, source: ring }, // 35
  217810453: { type: 'stalin', design: 'terrace', floors: 4, wall: 0xcfa27e, trim: 0xb18565, base: 0x74655c, source: ring }, // 37
  223131990: { type: 'stalin', design: 'attic', floors: 4, wall: 0xb8a08b, trim: 0x9d8571, base: 0x665c56, source: ring }, // 39
  217810455: { type: 'stalin', design: 'late', floors: 3, wall: 0xc99a80, trim: 0xe0c5a8, base: 0x776a63, source: ring }, // 41
  98621069: { type: 'stalin', design: 'duet', floors: 3, wall: 0xd8c09f, trim: 0xa9876c, base: 0x7c7067, source: look }, // 43
  217810457: { type: 'stalin', design: 'grooves', floors: 3, wall: 0xba8a70, trim: 0x99705b, base: 0x685951, source: ring }, // 45
  217810458: { type: 'stalin', design: 'terrace', floors: 3, wall: 0xcfa582, trim: 0xb08767, base: 0x77685e, source: ring }, // 47
  217810459: { type: 'stalin', design: 'basalt', floors: 4, wall: 0xa1857a, trim: 0x8b7065, base: 0x5d5955, source: ring }, // 49

  // ================ Isahakyan Street ================
  // The other fronts there were drawn by hand before and already look like the street.
  217836308: { type: 'stalin', design: 'terrace', floors: 5, wall: 0xd8b496, trim: 0xb99274, base: 0x7a6a60, source: park }, // 19
  32850010: { type: 'stalin', design: 'late', floors: 5, wall: 0xcfa584, trim: 0xe2cbb0, base: 0x78695f, source: park }, // 22

  // ================ Yervand Kochar Street ================
  // Long blocks of the 1970s and towers of 16 floors, grey and beige panels and a little tuff.
  31651601: { type: 'soviet', design: 'bands', floors: 9, wall: 0xcbbca8, trim: 0xb5a694, source: south }, // 1
  31832726: { type: 'soviet', design: 'gallery', floors: 9, wall: 0xbdb1a2, trim: 0xcbc0b1, source: south }, // 3
  49455701: { type: 'soviet', design: 'columns', floors: 9, wall: 0xc7ab95, trim: 0xb8a592, source: south }, // 5
  31832724: { type: 'soviet', design: 'columns', floors: 9, wall: 0xb8aa9b, trim: 0xc4b6a6, source: south }, // 7
  31822897: { type: 'soviet', design: 'stone', floors: 9, wall: 0xc39480, trim: 0xb0846f, source: south }, // 9
  31822901: { type: 'soviet', design: 'point', floors: 12, wall: 0xc2b3a2, trim: 0xb0a18f, source: south }, // 11
  31822900: { type: 'soviet', design: 'bands', floors: 10, wall: 0xd1bd9f, trim: 0xb9a78e, source: south }, // 13
  32390017: { type: 'soviet', design: 'gallery', floors: 10, wall: 0xc4a08c, trim: 0xb9aa9a, source: south }, // 15
  31822902: { type: 'soviet', design: 'columns', floors: 12, wall: 0xb4a99c, trim: 0xc2b6a8, source: south }, // 17
  // Tower 21 keeps its old front: its walls are so narrow that a type leaves them without windows.
  49455700: { type: 'soviet', design: 'columns', floors: 16, wall: 0xc9b3a1, trim: 0xb7a493, source: south }, // 19
  49455699: { floors: 16, wall: 0xc4b6a6, source: south }, // 21
  49455696: { type: 'soviet', design: 'columns', floors: 16, wall: 0xcfc0a8, trim: 0xb9aa94, source: south }, // 23
  257620773: { type: 'soviet', design: 'stone', floors: 9, wall: 0xb0a090, trim: 0x9e8e7f, source: south }, // 21/1
  49455698: { type: 'soviet', design: 'gallery', floors: 9, wall: 0xcaa68f, trim: 0xb9ab9b, source: south }, // 25
  49455697: { type: 'soviet', design: 'rings', floors: 14, wall: 0xb9a999, trim: 0xc9bdac, source: south }, // 27
  31852713: { type: 'soviet', design: 'stone', floors: 5, wall: 0xc08a72, trim: 0xa87763, source: south }, // 20
  466450961: { type: 'soviet', design: 'gallery', floors: 6, wall: 0xd6bd9b, trim: 0xc0aa8b, source: south }, // 24/4
}
