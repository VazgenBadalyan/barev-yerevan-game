// Houses outside the centre after photos, one place at a time (26 December). A house that
// already has a fact of another file is changed there, with the photo named beside it.
const ivy = 'Commons, Arshakunyats Avenue Yerevan 03 and 05 (23artashes, CC BY-SA 4.0, 2019)'

export default {
  // Baghramyan 43, the old house under the tin roof. Fronts by hand: src/living/streets/baghramyanhouse43.js
  '82683509,-12429,-7768': { type: 'stalin', design: 'attic', floors: 2, height: 8.7, wall: 0x85706a, trim: 0x685650, base: 0x5b4f4a, roof: 'hipped', roofColor: 0x9ba1a3, shops: [], source: 'Commons, Marshal Baghramyan avenue Yerevan 38 (23artashes, CC BY-SA 4.0, 2019); the number is a guess' },
  // Arshakuniats 9/5, the house under the ivy. The height is the one of the survey table. Front by hand: src/living/streets/arshakuniatsivy.js
  '173300298,-7340,19851': { type: 'soviet', design: 'stone', floors: 3, height: 10.6, wall: 0x8f7973, trim: 0x7a6660, source: ivy },
}
