// What the houses of Teryan, Nalbandyan, Koryun, Vardanants and Charents Streets
// really look like, by OpenStreetMap id.
// Fields, designs and an example: README.md. Check: node --test tests/houseFacts.test.js
// Photos are openly licensed ones from Wikimedia Commons, only looked at, never copied.
// Built by hand in src/living/streets: Nalbandyan 3, 5 and 7 (teryannalbandyan.js), the
// twins 21 and 23 at Tumanyan Street (teryancourts.js), Teryan 62, 66 and 69
// (teryancorners.js). Here stand their heights and what their other walls look like.
// The game shows a tone darker than it is written here, so these are paler than the stone.
const twins = { type: 'low', design: 'plaster', floors: 3, height: 9, base: 0x767069 }

export default {
  // ---- Nalbandyan Street, Republic Square to Tumanyan Street ----
  '475880208,27,6831': { type: 'stalin', design: 'arcade', floors: 5, height: 20.4, wall: 0xcfa880, trim: 0xb48f6b, base: 0x8a8580, source: 'Commons, 2014 Erywań, Ulica Nalbandiana 3; Nalbandyan street, Yerevan 18, 45, 2019' }, // 3
  412964768: { type: 'stalin', design: 'duet', floors: 4, height: 16, wall: 0xc98a7d, trim: 0xddd4c4, base: 0x807b76, source: 'Commons, Nalbandyan street, Yerevan 18, 44, 45, 47, 49, 2019' }, // 5
  137377158: { floors: 5, height: 19.4, wall: 0xcfa97c, source: 'Commons, Nalbandyan street, Yerevan 45, 47, 49, 2019, and the notes of nalbandyanNotes.json: dark stone below, ochre above' }, // 7
  31662732: { wall: 0xcfa468, source: 'Commons, Nalbandyan street, Yerevan 16, 17, 46, 2019, colour only' }, // 9
  473403655: { wall: 0xd6c6ab, source: 'nalbandyanNotes.json: cream stone, dark lower courses' }, // 17
  31869257: { ...twins, wall: 0xd29884, trim: 0x5c5551, source: 'Commons, Bnakeli Nalbandyan 21 (1-3), 2013; Yerevan 21 Nalbandian St. 01-05, 2013' }, // 21
  582499571: { ...twins, wall: 0xd29884, trim: 0x5c5551, source: 'the same photos, right wing of 21' }, // 21
  32804448: { ...twins, wall: 0xd3a288, trim: 0x5c5551, source: 'Commons, Building, Nalbandyan 23 (1, 2), 2013; Yerevan 23 Nalbandian St. 01, 02, 2013' }, // 23

  // ---- Nalbandyan Street, Sayat-Nova Avenue to Isahakyan Street ----
  217810452: { type: 'stalin', design: 'basalt', surface: 33, floors: 4, height: 15.4, wall: 0x9a8780, trim: 0x857570, base: 0x7f7671, source: 'Commons, Yerevan 37 Nalbandyan str, 2013: rough dark tuff' }, // 37
  821224754: { type: 'stalin', design: 'duet', surface: 36, floors: 5, wall: 0xe0bcb0, trim: 0xcf9f92, base: 0xd6cfc4, source: 'Commons, Yerevan 37 Nalbandyan str, 2013, right edge: pink plaster on a pale ground floor' }, // 39
  1336645096: { type: 'stalin', design: 'duet', surface: 36, floors: 4, wall: 0xe2c4b4, trim: 0x5c524e, base: 0xd3ccc1, source: 'Commons, Yerevan 41 Nalbandyan str 01, 02, 2013: pink plaster, black tuff around the door' }, // 41/1
  217839597: { type: 'stalin', design: 'late', surface: 36, floors: 4, height: 14.6, wall: 0xead6b2, trim: 0xd8c39d, base: 0x98938b, shops: [], source: 'Commons, Բնակելի տուն Անասնաբուծական - անասնաբուժական ինստիտուտի դասավանդողների, ArmAg (1-3), 2015: yellow plaster, no shops' }, // 47

  // ---- Teryan Street ----
  217850628: { type: 'stalin', design: 'duet', surface: 36, floors: 5, height: 17.1, wall: 0xb7a497, trim: 0x6b6561, base: 0x6b6561, source: 'Commons, Residential House for Professionals, 2019' }, // 62
  168367914: { type: 'tower', design: 'stacks', floors: 13, height: 42, wall: 0xbab3b2, source: 'Commons, Жилой дом в Ереване, 2022: about 13 floors, pinkish grey stone' }, // 66
}
