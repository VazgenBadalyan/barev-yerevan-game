// Clothes and hair of the ten figures, as one sees them in Yerevan: about half
// in black, dark blue and grey, the rest white, denim, earth colours and a few strong ones.
const black = 0x1b1b20, coal = 0x31333a, navy = 0x25304c, slate = 0x566375, ash = 0x9a9ea3, white = 0xe9e7e2, cream = 0xe4d8c0, sand = 0xbfa680,
  brown = 0x654b39, olive = 0x676c49, wine = 0x74303c, brick = 0xa84c39, teal = 0x3a7074, sky = 0xa3bcd4, rose = 0xc98f90, plum = 0x5f4163, mustard = 0xc49538, forest = 0x37573f,
  coral = 0xd0705a, mint = 0x9fc0aa, lilac = 0xa99cc0, blue = 0x4a6c9c
const denim = 0x47597b, faded = 0x839ab6, ink = 0x28324a, stone = 0xa09a8b
// Hair: mostly black and dark brown, some dyed chestnut, a few fair heads, much grey among the old.
const jet = 0x191412, dark = 0x281c15, cocoa = 0x36231a, chestnut = 0x40271b, henna = 0x502d20, fair = 0x917450, silver = 0xaaa7a2, grey = 0x77726c, pepper = 0x47423e, wool = 0xc4c0b9
const shoe = 0x26211f, tan = 0x6b4a32, trainer = 0xd6d4ce
const leg = 0xc79c82
// Every figure is two people: 11 among the worn things asks for the second one.
// [hair, top, bottom, shoes, shirt or tights, scarf or hat, bag or vest, things worn, print]
// print: 1 stripes, 2 flowers, 3 dots, 4 check, and where: 1 top, 2 skirt, 3 both
const looks = [
  // 0 woman from the office: blazer over a shirt, long hair | 11 older, bob: long cardigan over a blouse, 2 glasses
  [[dark, black, black, shoe, white, 0, 0, []], [jet, sand, navy, shoe, white, 0, 0, [2, 11]], [chestnut, cream, ink, tan, sky, 0, 0, []], [dark, ash, coal, tan, white, 0, 0, [11]], [jet, coal, denim, shoe, white, 0, 0, [2]], [henna, forest, denim, shoe, cream, 0, 0, [11]], [cocoa, navy, denim, tan, white, 0, 0, []], [pepper, wine, black, shoe, cream, 0, 0, [2, 11]]],
  // 1 man in a suit, full beard | 11 clean shaven
  [[jet, coal, black, shoe, white, 0, 0, []], [dark, navy, denim, tan, sky, 0, 0, [11]], [jet, black, black, shoe, black, 0, 0, []], [chestnut, sand, ink, tan, white, 0, 0, [11]], [jet, slate, coal, shoe, white, 0, 0, [11]], [dark, navy, navy, tan, white, 0, 0, []], [dark, stone, denim, tan, white, 0, 0, [11]]],
  // 2 student in a T-shirt, ponytail | 11 in a knitted jumper, waves: 1 rucksack
  [[dark, white, denim, trainer, 0, 0, coal, [1]], [chestnut, cream, black, trainer, 0, 0, wine, [11]], [jet, navy, denim, trainer, 0, 0, navy, [1, 11]], [cocoa, rose, faded, trainer, 0, 0, sand, []], [dark, black, ink, trainer, 0, 0, black, [1]], [jet, white, faded, trainer, 0, 0, coal, [11], [1, 1]], [fair, mint, black, trainer, 0, 0, forest, [1, 11]], [dark, teal, denim, trainer, 0, 0, coal, []]],
  // 3 student in an open jacket, curly | 11 shorn, with a beard: 1 rucksack, 2 glasses
  [[dark, black, denim, trainer, white, 0, black, [1]], [jet, navy, black, trainer, white, 0, navy, [11]], [chestnut, forest, denim, trainer, white, 0, coal, [2]], [jet, coal, faded, trainer, ash, 0, olive, [1, 11]], [jet, black, black, shoe, black, 0, coal, []], [dark, brick, ink, trainer, white, 0, black, [1, 2]], [jet, sand, black, trainer, white, 0, black, [11]], [dark, navy, stone, trainer, white, 0, black, [1]]],
  // 4 older man with a grey beard | 11 bald in front: 2 glasses
  [[grey, coal, black, shoe, white, 0, 0, []], [silver, brown, coal, shoe, sky, 0, 0, [2, 11]], [pepper, navy, coal, shoe, cream, 0, 0, []], [wool, slate, stone, shoe, white, 0, 0, [11]], [silver, black, brown, tan, white, 0, 0, [2]]],
  // 5 young woman in a skirt: blouse with a collar, long hair | 11 gathered blouse, bun
  [[chestnut, white, black, shoe, leg, 0, 0, []], [jet, cream, wine, shoe, leg, 0, 0, [11], [4, 2]], [cocoa, sky, navy, tan, leg, 0, 0, []], [dark, rose, navy, shoe, leg, 0, 0, [11], [3, 1]], [henna, black, coal, shoe, leg, 0, 0, [], [3, 1]], [dark, coral, sand, tan, leg, 0, 0, [11]]],
  // 6 man in a T-shirt, beard | 11 shorter hair, stubble
  [[jet, black, denim, trainer, white, 0, 0, []], [pepper, white, ink, trainer, white, 0, 0, [11], [1, 1]], [dark, navy, black, trainer, white, 0, 0, [], [1, 1]], [dark, ash, denim, tan, cream, 0, 0, [11]], [chestnut, olive, sand, tan, white, 0, 0, []], [jet, black, faded, trainer, white, 0, 0, [11]], [jet, wine, denim, trainer, white, 0, 0, []]],
  // 7 grandmother with a scarf, cardigan over a plain blouse (dyed as the bag) | 11 short grey waves, printed blouse
  [[grey, slate, black, shoe, 0xb08c74, 0xd9cfbd, cream, []], [silver, plum, coal, shoe, 0xb08c74, 0xb9bcc4, 0, [11], [2, 1]], [grey, black, black, shoe, 0xb08c74, 0xcdb892, white, []], [pepper, brown, coal, shoe, 0xb08c74, 0xe2ded5, 0, [11], [3, 1]], [grey, wine, ink, shoe, 0xb08c74, 0x8fa0b0, 0xc9c3b6, []], [wool, navy, black, shoe, 0xb08c74, 0x8fa0b0, 0, [11], [2, 1]]],
  // 8 man at work | 11 older: 1 cap and vest
  [[dark, slate, ink, tan, ash, black, 0xe0772b, [1]], [pepper, coal, denim, shoe, white, coal, 0xc9cf35, [11]], [grey, blue, coal, tan, ash, navy, 0xc9cf35, [1, 11]], [dark, black, denim, tan, white, brown, 0xe0772b, []], [jet, forest, stone, shoe, black, forest, 0xe0772b, []], [silver, navy, black, trainer, white, coal, 0xe0772b, [11]]],
  // 9 summer dress with small flowers, long hair | 11 shirt dress with a belt, ponytail: 1 straw hat
  [[cocoa, 0x7f95b8, 0x7f95b8, tan, leg, wine, 0, [1], [2, 3]], [dark, 0x8f7f66, 0x8f7f66, tan, leg, navy, 0, [11]], [jet, wine, wine, shoe, leg, coal, 0, [], [2, 3]], [fair, 0x6f8a9c, 0x6f8a9c, tan, leg, sand, 0, [1, 11]], [chestnut, navy, navy, tan, leg, brown, 0, [], [3, 3]], [dark, forest, forest, tan, leg, brown, 0, [11], [3, 3]]],
]
const field = ['hair', 'top', 'bottom', 'shoes', 'shirt', 'scarf', 'bag', 'wear', 'print']
// face is a number that scenes have always used to ask for somebody else.
// who: false or true wants clothes of the first or second person only, so that nobody changes hair with the shirt.
export function lookOf(n, turn, face = 0, who) {
  let list = looks[n]
  if (who !== undefined) list = list.filter((l) => l[7].includes(11) === who)
  return Object.fromEntries(list[(turn + face * 3) % list.length].map((v, i) => [field[i], v]))
}
export const counts = looks.map((l) => l.length)
// Skin is a picture already. A little warmer, darker or paler for the next one.
export const skins = [0xffffff, 0xf3e6dc, 0xfffaf4, 0xefe2d8, 0xfaf0ea]
