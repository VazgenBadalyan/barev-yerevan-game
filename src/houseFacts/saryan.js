// What the houses of Saryan, Amiryan (King Pap on the map), Moskovyan, Paronyan and Leo
// Streets really look like, by OpenStreetMap id.
// Fields, designs and an example: README.md. Check: node --test tests/houseFacts.test.js
// Photos are openly licensed ones from Wikimedia Commons, only looked at, never copied.
// Built by hand in src/living/streets: Saryan 10 and 16 with the red gate (saryanpushkin.js),
// Moskovyan 35 (saryanmoskovyan35.js), Amiryan 15 (saryanamiryan15.js). Here stands what
// their other walls look like.
// The game shows a tone darker than it is written here, so these are paler than the stone.
export default {
  // ---- Amiryan Street ----
  173301841: { type: 'soviet', design: 'rings', floors: 16, height: 52.7, wall: 0xb99583, trim: 0xd9cab2, source: 'Commons, Building on Amiryan street, Yerevan, 2019: red-brown tuff, pale concrete balconies' }, // 15, yard side
  32851910: { wall: 0xab9787, source: 'Commons, Amiryan street winter2: dark grey-brown tuff, wooden balconies' }, // 7, keeps its front of src/amiryanHomes.js
  32851909: { wall: 0xc08d70, source: 'Commons, Amiryan street winter2: orange-brown tuff under a gable' }, // 9, the school

  // ---- Saryan Street, the side of the stairs. All of them keep their hand made fronts. ----
  482805050: { wall: 0xd9b98c, source: 'Commons, 10-12 Saryan St, Yerevan gate, 2021: smooth ochre stone' }, // 12
  217689343: { wall: 0xb39c8f, source: 'look of the street' }, // 18
  82550747: { wall: 0xc79f8b, source: 'look of the street' }, // 20

  // ---- Paronyan Street, crossing of Leo Street ----
  1009131140: { type: 'stalin', design: 'attic', floors: 4, height: 14.6, wall: 0x977f73, trim: 0xad9b90, base: 0x84716a, shops: [{ edge: 2, from: 0.5, to: 0.98, word: 'ԽԱՆՈՒԹ' }, { edge: 4, from: 0.02, to: 0.14, word: 'ՎԱՐՍԱՎԻՐԱՆՈՑ' }], source: 'Commons, Leo-Paronyan (1) and (2), 2015: brown tuff round the corner, arched windows on top, iron balconies, small shops at the corner' }, // 9
  474442403: { type: 'stalin', design: 'late', floors: 4, height: 13.8, wall: 0xa38b7e, trim: 0xbaa99d, base: 0x8f7d74, source: 'Commons, Leo-Paronyan, 2015: long brown tuff house, loggias with stone balusters' }, // 7
}
