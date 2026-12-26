// What the houses of Mashtots Avenue really look like, by OpenStreetMap id.
// Fields, designs and an example: README.md. Check: node --test tests/houseFacts.test.js
// Photos are openly licensed ones from Wikimedia Commons, only looked at, never copied.
// Three houses at the bridge, numbers 8, 5B and 22 also have fronts built by hand in
// src/living/streets (mashtotstowers, mashtotsmarket, mashtotsmarkaryan): here stand
// their heights and what their other walls look like. Roofs stay as the older study of
// air pictures says (earlierRoofs.json); only number 20 had none.
const bridge = { type: 'stalin', base: 0x6f6a65 }

export default {
  // ---- From the bridge to Lusavorich Street: orange tuff on a rough grey foot ----
  1009503965: { ...bridge, design: 'arcade', floors: 4, height: 17, wall: 0xcb9c78, trim: 0xa5826a, source: 'Commons, Mashtots Avenue (Yerevan) 23, 24, 34, 36, 37, 2019' }, // Paronyan 1
  218664812: { ...bridge, design: 'arcade', floors: 5, height: 17, wall: 0xcb9c78, trim: 0xa5826a, source: 'Commons, Mashtots Avenue (Yerevan) 36, 38, 2019' }, // 4
  133142437: { ...bridge, design: 'arcade', floors: 5, wall: 0xcc9d79, trim: 0xa6836b, source: 'Commons, Mashtots Avenue (Yerevan) 38, left edge, 2019' }, // Lusavorich 17
  1009503964: { ...bridge, design: 'attic', floors: 5, height: 17.4, wall: 0xc4967a, trim: 0xa57f69, source: 'the same group as Paronyan 1, Commons, Mashtots Avenue (Yerevan) 23, colour only' }, // 1
  218664810: { ...bridge, design: 'terrace', floors: 5, height: 17.4, wall: 0xc99d7e, trim: 0xad866d, source: 'the same group as number 4, look of the street' }, // 2
  218664820: { ...bridge, design: 'grooves', floors: 6, wall: 0xcfa27c, trim: 0xb58a68, source: 'look of the street' }, // 2A
  218635811: { type: 'stalin', design: 'grooves', floors: 4, height: 15.6, wall: 0xbb9c8b, trim: 0x9f8374, base: 0x82726a, source: 'Commons, Mashtots Avenue (Yerevan) 29, 33, 2019, the hollow corner; the long front follows the look of the street' }, // 3
  474450621: { type: 'stalin', design: 'late', floors: 5, wall: 0xa27f72, trim: 0x8a6a5f, base: 0x6e5a52, source: 'Commons, Mashtots Avenue (Yerevan) 03, 35, 39, 2019' }, // Lusavorich 12

  // ---- Around the covered market ----
  '33045819,-9114,7990': { floors: 4, height: 17.1, wall: 0x7f6a61, source: 'Commons, Mashtots Avenue (Yerevan) 02, 04, 07, 2019' }, // 8
  '33045819,-8576,7647': { type: 'stalin', design: 'arcade', floors: 5, wall: 0xa88b7e, trim: 0x8f7469, base: 0x76655d, source: 'Commons, Mashtots Avenue (Yerevan) 09, 2019' }, // 8, the older half
  543673138: { type: 'stalin', design: 'arcade', floors: 4, height: 15.8, wall: 0xb3988a, trim: 0x9a8073, base: 0x7f6e66, source: 'Commons, Mashtots Avenue (Yerevan) 15, 16, 18, 2019' }, // 5A
  543673139: { type: 'stalin', design: 'arcade', floors: 4, height: 16.8, wall: 0xae948a, trim: 0x957d73, base: 0x7d6a62, source: 'Commons, Mashtots Avenue (Yerevan) 15, 18, 21, 27, 28, 37, 2019' }, // 5B
  '33045821,-8099,7033': { type: 'stalin', design: 'attic', floors: 5, wall: 0xcbb3a4, trim: 0xb0998c, base: 0x8b7b72, source: 'Commons, Mashtots Avenue (Yerevan) 20, 22 to 26, 2019' }, // 14
  '33045821,-7691,6677': { type: 'stalin', design: 'terrace', floors: 5, wall: 0xc8afa0, trim: 0xae978a, base: 0x877870, source: 'Commons, Mashtots Avenue (Yerevan) 33, 34, 2019' }, // 14, corner

  // ---- Khorenatsi Street to Buzand Street ----
  133142445: { type: 'stalin', design: 'duet', floors: 5, wall: 0xdcc9b0, trim: 0x8d6f60, base: 0x5f5650, source: 'street view notes of 2024 in the project: pale upper floors above a dark ground floor' }, // 16
  33291484: { type: 'stalin', design: 'basalt', floors: 5, wall: 0xb5afa6, trim: 0x97928a, base: 0x77726b, roof: 'hipped', roofColor: 0x7c5f50, source: 'Commons, Mesrop Mashtots Ave 18, 21, 27, 28, 38, 39, 2019' }, // 20
  532546018: { type: 'stalin', design: 'hall', floors: 3, height: 12.6, wall: 0x5d5048, trim: 0x4c423c, base: 0x453d38, source: 'Commons, Mesrop Mashtots Ave 18, 21, 2019: black house with tall glass' }, // corner of Buzand
  1050758065: { type: 'low', design: 'hall', floors: 1, height: 4.1, wall: 0xcabfae, base: 0x8d857b, source: 'Commons, Mesrop Mashtots Ave 21, 2019: pale stone cube with a dark edge' }, // 15/5

  // ---- Buzand Street to Tumanyan Street ----
  33292330: { type: 'stalin', design: 'basalt', floors: 3, height: 11, wall: 0x86705f, trim: 0x9b8370, base: 0x655a53, shops: [], source: 'Commons, Roddom Markariana 1, 2022' }, // 22
  173656555: { type: 'stalin', design: 'basalt', floors: 4, wall: 0x86705f, trim: 0xa08a78, base: 0x5f544d, source: 'Commons, Mesrop Mashtots Ave 17, 19, 2019, left edge' }, // 17
  33292765: { type: 'stalin', design: 'terrace', floors: 4, height: 15, wall: 0xc9988b, trim: 0x7a6157, base: 0x5b4a42, source: 'Commons, Mesrop Mashtots Avenue 38, 2023: rose above, dark brown below' }, // 38
  631060829: { type: 'stalin', design: 'duet', material: 'plaster', floors: 5, wall: 0xe2a850, trim: 0xc08a5c, base: 0x8a7364, source: 'Commons, Mesrop Mashtots 42 (1, 3, 5): yellow plaster, tan corner' }, // 42

  // ---- Tumanyan Street to the Matenadaran ----
  445336952: { type: 'stalin', design: 'grooves', material: 'plaster', floors: 4, height: 15, wall: 0xcfcfc9, trim: 0xb5b5b0, base: 0x6a6764, source: 'Commons, Mesrop Mashtots Ave 20, 37, 2019: pale grey with flat grooves; number worked out from its neighbour' }, // 35
  1013678633: { type: 'stalin', design: 'attic', floors: 6, wall: 0xb39083, trim: 0x9a786c, base: 0x5b5450, source: 'Commons, Mesrop Mashtots Ave 34, 36, 2019: loggia with columns, arched top windows; place worked out from the neighbours' }, // beside 35
  33230613: { type: 'stalin', design: 'late', material: 'plaster', floors: 5, wall: 0xc6c9c6, trim: 0xadb0ad, base: 0x6f6d6a, source: 'Commons, Mesrop Mashtots Ave 34, right edge, 2019: smooth grey neighbour; the rest is the look of the street' }, // 37
  217850623: { type: 'stalin', design: 'terrace', material: 'plaster', floors: 5, wall: 0xd9be84, trim: 0xcab589, base: 0x6b5f55, source: 'Commons, Yervand Kochar museum building, 2013: ochre plaster, stone balconies' }, // 39
}
