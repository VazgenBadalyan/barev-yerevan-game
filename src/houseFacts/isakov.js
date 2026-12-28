// What the houses of Kievyan Street, Isakov Avenue and Halabyan Street by the bridge
// really look like, by OpenStreetMap id.
// Fields, designs and an example: README.md. Check: node --test tests/houseFacts.test.js
//
// Kievyan Street was built in one go in the 1950s: tuff, four and five high floors, shops
// below, no panel houses except 16 and 18. Armineaghayan photographed it for Commons
// (CC BY-SA 4.0), "K 7" is "Kievyan Street, Yerevan (7).jpg". Houses that no photo shows
// follow the look of the street, each with a stone of its own beside its neighbours.
// The design 'arcade' has twice the triangles of the others, so only 19 has it, where a photo
// shows its arches.
// Hand built walls: src/living/streets/isakovkievyan.js and isakovtowers.js. The heights
// of those houses and their side and yard walls stand here.
const look = 'look of the street'
const stalin = (design, wall, more) => ({ type: 'stalin', design, wall, source: look, ...more })
const dim = (c, k) => [16, 8, 0].reduce((n, s) => n | (Math.round(((c >> s) & 255) * k) << s), 0)
// Kievyan: the ground floor is of the same tuff, belts and cornices are a little darker.
const house = (design, wall, more) => stalin(design, wall, { trim: dim(wall, 0.86), base: dim(wall, 0.94), ...more })
// Shops in every second or third bay of a front, plain windows between them
const row = (n, words) => words.map(([i, word]) => ({ from: (i + 0.15) / n, to: (i + 0.85) / n, word }))

const bridge = 'Commons, "Yerevan, Kiev Bridge, Kiev Street, Armenia.jpg", 2013: brown rose stone, two tall houses with an open lantern at the head of the bridge'
const gable = house('duet', 0x94766a, { floors: 4, height: 17.1, shops: [], source: 'K 6: brown rose tuff, four floors, a gable with three arches over the archway' })
const n5 = 'Commons, "Plaques in Kievyan 5, Yerevan.jpg": rose tuff with a violet touch, an archway with the number'
const n7 = 'K 2, K 3 and K 8: orange ochre tuff, five floors, three tall arches, a square tower at the archway'
const n12 = 'K 4: orange red tuff, four high floors, dormers in a red roof'
const n14 = 'K 8: orange red tuff, five floors, small paired arches on top, a square tower'
const n22 = 'K 7: brown tuff, one floor lower than 24, its roof edge meets the cornice of 24'

const embassy = 'Commons, "US-Embassy-Yerevan.jpg": pale stone, even rows of windows, a low wing round a block of five floors'
export default {
  // ---- Kievyan Street, right side from the bridge up: odd numbers
  463809131: house('duet', 0xa07e6e, { floors: 7, height: 26.8, roof: 'flat', shops: [], source: bridge }),
  463809128: { type: 'low', design: 'hall', wall: 0x9a7a6a, source: look },
  '117953300,-26067,-8991': house('duet', 0x98786a, { shops: row(24, [[2, 'ՄՐԳԵՐ'], [6, 'ՀԱԳՈՒՍՏ'], [11, 'ՕՊՏԻԿԱ'], [16, 'ՀԱՑ']]) }), // 1
  '117953300,-25142,-9496': house('duet', 0x98786a, { shops: [] }),
  117953367: house('late', 0xb29274, { shops: row(27, [[4, 'ԳՐԱՏՈՒՆ'], [9, 'ՍՐՃԱՐԱՆ'], [14, 'ԿՈՇԻԿ'], [21, 'ԴԵՂԱՏՈՒՆ']]) }), // 3
  '15868958,-24432,-10238': house('attic', 0xa07f76, { shops: [], source: n5 }),
  '15868958,-23888,-10454': house('attic', 0xa07f76, { shops: row(12, [[1, 'ՀԵՌԱԽՈՍ'], [5, 'ՍՈՒՐՃ'], [9, 'ՀԱԳՈՒՍՏ']]), source: n5 }),
  '15868959,-24121,-10647': house('attic', 0xa07f76, { shops: [], source: n5 }),
  '15868959,-23998,-10596': house('attic', 0xa07f76, { floors: 5, height: 17.1, shops: [], source: n5 }),
  '110780151,-23708,-10588': house('duet', 0xcd8a3c, { trim: 0xa37a4e, floors: 4, height: 17.1, source: n7 + '. Four floors in the lower half: guess after number 12 opposite, the two sides mirror each other' }),
  '110780151,-23011,-11131': house('duet', 0xb8834f, { floors: 5, height: 17.6, source: n7 }),
  98624421: stalin('school', 0xb5998b, { surface: 32, trim: 0x9a7f72, base: 0x937b6f, floors: 4, height: 15.4, source: 'K 1: school of pink beige tuff, four floors over a cellar, white windows, arched door' }), // 9
  110778367: house('attic', 0xbd946a, { shops: [], source: 'Commons, "Polling place 010.jpg": lighter than 11, set back, arched windows on top' }), // 11Ա
  117953274: house('grooves', 0xad7f58, { base: 0x8f6e54, shops: row(15, [[2, 'ՕՊՏԻԿԱ'], [7, 'ՀԱՑ'], [12, 'ԿՈՇԻԿ']]), source: 'Commons, "Polling place 010.jpg": orange brown tuff on a black foot' }), // 11
  '117953351,-20968,-12751': house('grooves', 0xad7f58, { base: 0x8f6e54, shops: [], source: 'Commons, "Polling place 010.jpg"' }),
  '117953351,-20912,-12794': house('duet', 0xa67c62, { shops: row(17, [[1, 'ՄՐԳԵՐ'], [5, 'ՀԱԳՈՒՍՏ']]) }), // 11, upper half
  117953366: house('late', 0x93786c, { shops: row(13, [[2, 'ՍՐՃԱՐԱՆ'], [6, 'ՈՍԿԻ'], [10, 'ԽԱՆՈՒԹ']]) }), // 13
  '117953311,-20042,-13460': house('attic', 0xae8a70, { shops: [] }), // 15
  '117953311,-19960,-13522': house('attic', 0xae8a70, { shops: row(12, [[2, 'ԾԱՂԻԿՆԵՐ'], [6, 'ՀԱԳՈՒՍՏ']]) }),
  1104135166: house('terrace', 0x8f7161, { shops: row(12, [[2, 'ՀԱՑ'], [6, 'ՀԱԳՈՒՍՏ'], [9, 'ՕՊՏԻԿԱ']]) }), // 17
  117953330: house('arcade', 0x9a7766, { floors: 4, height: 16.6, source: 'Commons, "Barekamutyun Square, Yerevan.jpg": brown, four floors, arches in the third floor' }), // 19

  // ---- Left side from the bridge up: even numbers
  '110780150,-26051,-7985': house('duet', 0xa38272, { shops: [], source: bridge }), // 2Ա
  '110780150,-25735,-8236': house('duet', 0xa38272, { shops: [], source: bridge }),
  117953313: house('late', 0xa07e6e, { shops: row(17, [[3, 'ՀԱՑ'], [9, 'ՀԱԳՈՒՍՏ'], [13, 'ՍՈՒՐՃ']]), source: bridge }), // 2
  '223145472,-25315,-8714': house('attic', 0xb09077, { shops: row(12, [[2, 'ԴԵՂԱՏՈՒՆ'], [7, 'ԿՈՇԻԿ']]) }), // 4
  '223145472,-24912,-9034': house('attic', 0xb09077, { shops: [] }),
  117953265: house('grooves', 0x8a6f62, { shops: row(16, [[3, 'ՄՐԳԵՐ'], [10, 'ՕՊՏԻԿԱ']]) }), // 6
  '223145474,-24498,-9294': { ...gable, height: 17.39 }, // 8
  '223145474,-23953,-9768': gable,
  463804457: house('duet', 0x7f655a, { floors: 4, height: 17.36, shops: [], source: 'K 2 and K 4: dark brown tuff, one roof line with the corner of Orbeli Brothers Street' }), // 10
  117960873: house('duet', 0x7f655a, { floors: 4, height: 17.1, shops: [], source: 'K 4: dark brown tuff, hollow corner with tall arches' }), // 10
  '223145464,-23318,-10362': house('attic', 0xa45b40, { floors: 4, height: 17.2, roof: 'hipped', roofColor: 0x8a4136, shops: [], source: n12 }), // 12
  '223145464,-23007,-10200': house('attic', 0xa45b40, { floors: 4, height: 17.2, shops: [], source: n12 }),
  117960807: house('duet', 0xa45b40, { floors: 5, height: 20.6, shops: [], source: n14 }), // 14
  117953370: house('duet', 0xa45b40, { floors: 5, height: 19.6, shops: [], source: n14 }), // 14Ա
  110780146: { type: 'soviet', design: 'ribbon', wall: 0xbb7e4b, floors: 9, height: 30, shops: [], source: 'Commons, "Kievyan Street, Yerevan.jpg": nine rows of windows between orange stone' }, // 16
  946054080: { type: 'soviet', design: 'ribbon', wall: 0xbb7e4b, shops: [], source: look }, // 16, the wing beside it
  656709243: { type: 'low', design: 'hall', wall: 0xd3cbb9, floors: 2, height: 7.2, source: 'Commons, "Kievyan Street, Yerevan.jpg": a white shop and a cream hall beside 18' },
  117953267: { type: 'soviet', design: 'stone', wall: 0x997a6d, trim: 0x74808a, floors: 5, height: 17.1, source: 'Commons, "Kievyan Street, Yerevan.jpg": brown rose blocks, balconies with grey blue fronts' }, // 18
  117953271: house('late', 0xb4803f, { shops: row(14, [[2, 'ՄՐԳԵՐ'], [6, 'ՍՐՃԱՐԱՆ'], [10, 'ՀԱԳՈՒՍՏ']]), source: 'K 7: orange, four floors' }), // 20
  '15665021,-20644,-12324': house('duet', 0x8f6f5f, { floors: 4, height: 16.2, shops: [], source: n22 }), // 22
  '15665021,-20576,-12376': house('duet', 0x8f6f5f, { floors: 4, height: 16.2, shops: [], source: n22 }),
  117953280: house('duet', 0x8f6f5f, { floors: 4, height: 15.6, shops: [], source: 'K 7: brown tuff, arches in the ground floor and the third, the top floor above the main cornice' }), // 24
  '117953297,-19748,-13032': house('grooves', 0xa4836d, { shops: [] }), // 26
  '117953297,-19656,-13104': house('grooves', 0xa4836d, { shops: row(12, [[2, 'ՕՊՏԻԿԱ'], [6, 'ՀԱՑ'], [9, 'ԿՈՇԻԿ']]) }),
  117953371: house('late', 0x8c7063, { shops: row(9, [[1, 'ՍՈՒՐՃ'], [5, 'ԽԱՆՈՒԹ']]) }), // 30
  117953275: house('terrace', 0xae8876, { source: 'Commons, "Barekamutyun Square, Yerevan-1.jpg": rose tuff, five floors, balconies' }), // 32

  // ---- Amerikyan Street 1 beside Isakov Avenue: a long wing of pale stone and the main block in it
  46771336: { type: 'soviet', design: 'ribbon', wall: 0xc2bcaf, floors: 3, height: 11.4, shops: [], source: embassy },
  667242887: { type: 'soviet', design: 'ribbon', wall: 0xc2bcaf, floors: 5, height: 22.2, shops: [], source: embassy },
}
