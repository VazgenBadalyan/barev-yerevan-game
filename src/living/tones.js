// Stone and paint of central Yerevan as one named list, so that every stretch
// uses the same pink, cream and black tuff. A plain number (0xrrggbb) works too.
export const tones = {
  // Sawn tuff
  cream: 0xd3c1a8,
  sand: 0xbda88b,
  pink: 0xbb9181,
  rose: 0xa26c5f,
  orange: 0xb87d56,
  ochre: 0xb19165,
  red: 0x8a4c3e,
  brown: 0x765445,
  grey: 0x98928a,
  black: 0x4b413d,
  // Plinths, steps, kerbs
  basalt: 0x504f50,
  darkBasalt: 0x38383a,
  granite: 0x8d8782,
  // Plaster, limestone, marble
  white: 0xe6e0d4,
  lime: 0xcfc4b1,
  plaster: 0xccbfaa,
  // Joinery and metal
  iron: 0x26272a,
  graphite: 0x3b3e42,
  steel: 0x8f969b,
  aluminium: 0xc4c8c9,
  brass: 0xb99150,
  bronze: 0x5a4636,
  oak: 0x7c5434,
  walnut: 0x4a3123,
  green: 0x27443a,
  navy: 0x223349,
  wine: 0x5f2229,
}
export function tone(value) {
  if (typeof value === 'number') return value
  if (/^#[0-9a-f]{6}$/i.test(value)) return parseInt(value.slice(1), 16)
  if (!(value in tones)) throw new Error('Unknown colour "' + value + '". Use a name from src/living/tones.js or 0xrrggbb')
  return tones[value]
}
