// What the houses of Tumanyan, Pushkin and Buzand Street really look like, by OpenStreetMap id.
// Fields, designs and an example: README.md. Check: node --test tests/houseFacts.test.js
// Photos are openly licensed ones from Wikimedia Commons, only looked at, never copied.
// Three houses, Tumanyan 15 and 23 and Pushkin 56, have street fronts built by hand in
// src/living/streets (tumanyannumber15, tumanyannumber23, tumanyanpushkin56): here stand
// their heights and what their other walls look like. "look of the street" means that no
// photo shows the house: only its colour or type was made different from its neighbours.
const guess = 'look of the street'

export default {
  // ---- Tumanyan Street, from Khanjyan Street up ----
  31859029: { type: 'stalin', design: 'late', material: 'plaster', floors: 4, height: 14.2, wall: 0xd7c6ad, trim: 0xb69f87, base: 0x8d7a6c, source: guess + ': 2, 4 and 6 had one and the same front' }, // 4
  217810460: { type: 'stalin', design: 'terrace', material: 'plaster', floors: 4, height: 14, wall: 0xc0934c, trim: 0xd8bd92, base: 0xb98f63, source: 'Commons, Tumanyan Street, 5, 2023, right edge: ochre-yellow plaster, a big closed balcony, peach ground floor' }, // 6
  217783927: {
    type: 'stalin', design: 'terrace', material: 'plaster', floors: 3, height: 11.6, wall: 0xd6d3cb, trim: 0xbfb9ad, base: 0x4a4542,
    shops: [{ from: 0.02, to: 0.3, word: 'ՀԱԳՈՒՍՏ' }, { from: 0.36, to: 0.5, word: 'ՍՈՒՐՃ' }, { from: 0.56, to: 0.7, word: 'ՎԱՐՍԱՎԻՐԱՆՈՑ' }, { from: 0.8, to: 0.98, word: 'ՄՐԳԵՐ' }],
    source: 'Commons, Tumanyan Street, 5, 2023 and Hanrapetutyan Tumanyan intersection in Yerevan, 2021: white plaster, wide balconies, dark shops below',
  }, // between 1 and 5, up to the crossing
  662370477: { type: 'tower', design: 'stacks', floors: 8, height: 26.4, wall: 0xb39a83, trim: 0xd4ccbe, base: 0x83766b, source: 'Commons, Tumanyan Street, 5, 2023: brown stone, pale round balconies one above the other' }, // 5
  '217834457,4498,5913': { type: 'stalin', design: 'arcade', floors: 5, wall: 0xbd8f79, trim: 0x9c7462, base: 0x6f5d54, source: guess + ': two floors of the old front were a blank black wall' }, // 9, the wing at the back
  636293804: { type: 'stalin', design: 'basalt', floors: 4, height: 14.4, wall: 0x9d8276, trim: 0xb59d8f, base: 0x6a5b53, source: guess }, // 14
  636293801: { type: 'stalin', design: 'attic', floors: 4, height: 14.8, wall: 0xcc9d75, trim: 0xe0c19c, base: 0x7c685c, source: guess }, // 18
  31869260: { type: 'stalin', design: 'arcade', floors: 4, height: 16.75, wall: 0x9d8a81, trim: 0x8b7870, base: 0x73665f, source: 'Commons, Tumanyan Street, 15, 2023: dark brown tuff, four high floors' }, // 15

  // ---- From Northern Avenue to Saryan Street ----
  614287923: { type: 'stalin', design: 'basalt', floors: 3, height: 13, wall: 0x92817a, trim: 0x665d59, base: 0x665a56, shops: [], source: 'Commons, Tumanyan street 23, Yerevan, 2025: brown hewn tuff, three high floors' }, // 23
  18715073: { type: 'stalin', design: 'terrace', material: 'plaster', floors: 5, wall: 0x96605f, trim: 0xb39a93, base: 0x5f4e49, source: 'Commons, Tumanyan Street, Yerevan 01, 26, 31, 33, 2019: dark rose paint over dark stone shops, wide balconies' }, // 38
  168367694: { type: 'stalin', design: 'arcade', floors: 4, height: 17.1, wall: 0xa79486, trim: 0xc2b2a3, base: 0x786a61, source: 'Commons, Tumanyan Street, Yerevan 31, 2019: grey-brown stone under a heavy cornice' }, // 40
  1278603831: { type: 'stalin', design: 'late', floors: 4, height: 18.07, wall: 0xc4865f, trim: 0xb27a5c, base: 0x8c7871, shops: [], source: guess + ': the end of the university wing beside it, whose model has this stone. Its old front had a dark wall and blind windows' }, // 42

  // ---- Pushkin Street ----
  473409345: { type: 'low', design: 'merchant', floors: 2, height: 10.24, wall: 0x544c47, trim: 0x6f645c, source: 'Commons, Abovyan street, Yerevan 22, 23artashes, 2019, CC BY-SA 4.0: nearly black stone in deep courses, light window frames' }, // Abovyan 3/1
  218703438: { type: 'stalin', design: 'arcade', floors: 4, height: 14.4, wall: 0xa58a82, trim: 0x8b726b, base: 0x6a5b55, source: guess + ', grey-mauve tuff as in Commons, Musa, Pushkin Street, Yerevan (1), 2019' }, // 44
  217848042: { type: 'stalin', design: 'attic', floors: 4, height: 14.2, wall: 0xcda481, trim: 0xe0c6a6, base: 0x8a7365, source: guess }, // 48
  82681426: { type: 'low', design: 'hall', material: 'plaster', floors: 2, height: 10.6, wall: 0xb8a37a, trim: 0x8a8178, source: 'Commons, three photos of the seat of the pharmacies, XenonX88, 2013: ochre plaster on the yard side' }, // 56
  173303002: { type: 'stalin', design: 'late', material: 'plaster', floors: 3, height: 11.4, wall: 0x99948a, trim: 0x7d7a73, base: 0x8b857b, shops: [], source: 'Commons, Human Rights Defender of RA, Pushkin Street (Yerevan), 2018: grey plaster, smooth grey frames, brown door' }, // 56A

  // ---- Buzand Street ----
  1523400941: { floors: 3, height: 14.4, source: guess + ': its front has two high floors and an attic, with nine floors the wall above it was blank' }, // 5
}
