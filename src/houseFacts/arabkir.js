// What the houses in the side streets of Arabkir look like, by OpenStreetMap id:
// Hrachya Kochar, Papazyan, Gyulbenkyan, Avetisyan, Griboyedov, Mamikonyants, Vratsakan
// and Adonts Street. Fields, designs and an example: README.md.
// Check: node --test tests/houseFacts.test.js tests/street-arabkir.test.js
// Photos are openly licensed ones from Wikimedia Commons, only looked at, never copied.
// They show blocks of the 1960s of mixed tuff, light pink and cream on Griboyedov Street,
// grey with a touch of violet on Gyulbenkyan Street, plain white windows. Where no photo
// of a house exists it follows that look, with a tone of its own beside its neighbours,
// and says so: 'look of the street'.
// Hand built in src/living/streets: arabkirmall, arabkirmedical, arabkirtowers. Here
// stand the heights of those houses and the look of their other walls.
const look = 'look of the street'
const soviet = (design, wall, more) => ({ type: 'soviet', design, wall, source: look, ...more })
const stacks = (wall, trim, more) => ({ type: 'tower', design: 'stacks', wall, trim, ...more })
// The blocks behind the Yeraz houses by hand (src/yerazCourts.js): same quarter, same years.
const yeraz = { base: 0xb99a83, source: 'colours of the finished Yeraz blocks Adonts 4, 6 and 6/1 beside it, balconies a guess' }
// The row houses on both sides of the Northern Ray lane: all of the same warm tuff, big
// arches under the flat roofs. In the photos each one is a shade lighter or darker.
const ray = (wall, design = 'attic') => ({ type: 'stalin', design, floors: 3, height: 10.6, wall, trim: 0xdcb793, base: 0x9a8a7b, roof: 'flat', shops: [], source: 'Commons, Northern Ray (Hyusisayin jarakayt), Arabkir and A housing development in Arabkir - panoramio' })
const group = { source: 'look of the street: one of the new towers of its group, colour a guess' }

export default {
  // ---- Known from photos ----
  50900022: { floors: 3, height: 11.6, roof: 'flat', roofColor: 0xa5a39c, source: 'Commons, Rio Mall Yerevan (1), (2), (6) and Rio Mall, Yerevan (1), (2), 2018 and 2019' }, // Papazyan 8, the mall
  3508050: { type: 'stalin', design: 'attic', floors: 3, height: 11.8, wall: 0xc2a298, trim: 0xd8c3b6, base: 0x85837f, shops: [], source: 'Commons, Arabkir Medical Center 01 and 02, 2019; the address is from memory' }, // Mamikonyants 30
  168360103: { floors: 16, height: 51, roof: 'flat', source: 'Commons, Northern Ray and Northern Ray (Hyusisayin jarakayt), Arabkir' }, // Northern Ray 17
  168360111: { floors: 16, height: 51, roof: 'flat', source: 'Commons, Northern Ray and Northern Ray (Hyusisayin jarakayt), Arabkir' }, // Northern Ray 18
  56995028: soviet('stone', 0xc6a48f, { source: 'Commons, 2024-05-18 Plaque to Vardges Rustamyan, Yerevan: pink and beige tuff' }), // Griboyedov 2/1
  57871752: soviet('stone', 0xd4b9a5, { source: 'Commons, 2024-05-18 Plaque to Roman Gevorgyan, Yerevan: light pink and cream tuff' }), // Nairi Zaryan 21, at Griboyedov
  50897609: soviet('stone', 0xa08e86, { source: 'Commons, Yervand Saghumyan\'s plaque: grey brown tuff at this corner, which of its two houses is a guess' }), // Aram Khachatryan 8, at Gyulbenkyan

  // ---- The Yeraz quarter on Adonts Street ----
  151533341: stacks(0xdd9a87, 0xf0dcc0, yeraz), // 6/2
  1201358637: stacks(0xe3a578, 0xf0e2c8, yeraz), // 4/3
  1357691302: stacks(0xd58f80, 0xf0dcc0, yeraz), // 4/3
  '21178595,9192,-29435': stacks(0xe8cda6, 0xd9997f, yeraz), // 2/4
  '21178595,10206,-29679': stacks(0xe8cda6, 0xd9997f, yeraz), // 2/4, the other half
  21178596: stacks(0xda9480, 0xf0e2c8, yeraz), // 2/5
  19850173: stacks(0xe5b387, 0xf3e6cf, yeraz), // 2/6
  19850174: stacks(0xdfa392, 0xf0dcc0, yeraz), // 2/7
  19850175: stacks(0xe2ab7e, 0xf3e6cf, yeraz), // 2/3
  1451403214: stacks(0xe2ab7e, 0xf3e6cf, yeraz), // 2/3, drawn twice on the map

  // ---- New towers in the yards of Adonts Street ----
  952750304: { type: 'tower', design: 'slots', wall: 0xcbb398, trim: 0x8a7264, ...group }, // 19/8-2
  952750301: { type: 'tower', design: 'stacks', wall: 0xd9c8ad, trim: 0xa57f68, ...group }, // 19/8-3
  952750303: { type: 'tower', design: 'frame', wall: 0xbfa58f, trim: 0x766158, ...group }, // 19/8-4
  1247598845: { type: 'tower', design: 'stacks', wall: 0xd6c3a6, trim: 0x8f7466, ...group }, // 19/8-6
  579131186: { type: 'tower', design: 'slots', wall: 0xd2c2a9, trim: 0x94806f, ...group }, // 8/2
  999532850: { type: 'tower', design: 'frame', wall: 0xcdb494, trim: 0x84695a, ...group }, // 10/2

  // ---- The row houses of the Northern Ray ----
  473145742: ray(0xc99e7a),
  473145741: ray(0xc0946f),
  473145740: ray(0xcca685),
  473145738: ray(0xc4997a),
  473145737: ray(0xd1a985),
  473145733: ray(0xbf9574),
  473145730: ray(0xc9a384),
  473145727: ray(0xc39870),
  473145723: ray(0xcba482),
  473145720: ray(0xbf9676),
  473145717: ray(0xc89d78),
  473145716: ray(0xc49b7e),
  473145715: ray(0xcca27b),

  // ---- Seen wrong in the game: orange paint and dark brown panels ----
  98621612: soviet('stone', 0x8b5b4d, { floors: 5, height: 18.2, roof: 'flat', source: 'Commons, Հայ Փոստ 2.JPG (Chaojoker, CC BY-SA 3.0, 2013) and Barekamutyun Square, Yerevan and (1) (Armineaghayan, CC BY-SA 4.0, 2015)' }), // Kochar 2Ա, front by hand: src/living/streets/barekamutyuncurve.js
  140358778: soviet('stone', 0xa88d7f), // Kochar 6

  // ---- Hrachya Kochar Street ----
  82662789: soviet('gallery', 0xb98b67), // 1
  82662790: soviet('gallery', 0xbf8f67), // 7
  82669104: soviet('stone', 0x937d6b), // 11
  49774751: soviet('gallery', 0xcda198), // 19
  82669135: soviet('stone', 0xbba778), // 22
  82669111: soviet('stone', 0xc9bca3), // 24

  // ---- Vahram Papazyan Street ----
  1025387340: soviet('stone', 0x8f7d6f), // 14
  48477630: soviet('stone', 0xbc8d6b), // 16Ա
  49774754: soviet('gallery', 0xc1926b), // 17
  49643736: soviet('gallery', 0xb78b75), // 21
  49643684: soviet('gallery', 0xcaa591), // 21/1
  49643735: soviet('gallery', 0xc1a377), // 21/2
  48511584: soviet('stone', 0xc6a994), // 23
  49643719: soviet('stone', 0xc19467), // 27
  49643732: soviet('stone', 0x9e8d84), // 27/1

  // ---- Gyulbenkyan Street ----
  117953287: soviet('gallery', 0x957a70), // 23
  82662793: soviet('gallery', 0xc2a87f), // 26
  414762279: soviet('gallery', 0x7d635a), // 26Ա
  59943478: soviet('stone', 0x9d8881), // 29
  98621604: soviet('stone', 0x7b665f), // 29Ա
  59943480: soviet('gallery', 0xc6a892), // 31
  '117960875,-16483,-17772': soviet('gallery', 0xcdc1a2), // 34
  49643700: soviet('gallery', 0xb5877b), // 36
  50897595: soviet('gallery', 0x967a74), // 37
  391173339: soviet('stone', 0x9d9185), // 38
  50897617: soviet('point', 0xbd906b), // 39Բ
  49643680: soviet('gallery', 0xceb9a0), // 41
  49643681: soviet('gallery', 0x97766b), // 42
  151209188: soviet('stone', 0xbc9266), // 43

  // ---- Avet Avetisyan Street ----
  117953364: soviet('bands', 0xbcb5a4), // 2
  114397458: soviet('columns', 0xc3ad9c), // 8
  117953355: soviet('columns', 0xa7aba8), // 23
  114397460: soviet('gallery', 0xcbbb9b), // 25
  82664031: soviet('columns', 0x99948b), // 67
  168360020: soviet('rings', 0xc6bcac), // 76

  // ---- Griboyedov Street ----
  558534706: soviet('stone', 0xa59080), // 1/1
  56995014: soviet('columns', 0xa9adad), // 2
  56995020: soviet('stone', 0xb88f68), // 3
  440311043: soviet('bands', 0xc2b5a8), // 4
  56995013: soviet('stone', 0x977c6c), // 5/1
  56995035: soviet('gallery', 0xb89167), // 7
  57872104: soviet('stone', 0x796658), // 11
  56995040: soviet('stone', 0x8f7c6f), // 15
  411517689: soviet('stone', 0x7d6a5d), // 21
  407098303: soviet('stone', 0x95786e), // 21/2
  525707701: soviet('stone', 0xa48e81), // 21/3
  525949363: soviet('stone', 0xb7a695), // 21/12
  525982399: soviet('columns', 0xc7b390), // 23/5
  73566816: soviet('gallery', 0xc0a77c), // 26
  73566853: soviet('gallery', 0xb8847a), // 44
  837337352: soviet('rings', 0xbcad9d), // 58
  110777647: soviet('columns', 0xc8bdb1), // 60

  // ---- Mamikonyants Street and its first lane ----
  804977388: soviet('stone', 0x97756a), // 1/3
  579196582: soviet('point', 0xb48c76), // 2
  807887752: soviet('rings', 0xc2b8a2), // 6/3
  119516118: soviet('rings', 0xacaeaa), // 8Ա
  82690536: soviet('stone', 0xbf9066), // 15
  82690539: soviet('gallery', 0xccaa97), // 17
  119516063: soviet('gallery', 0xba8a76), // 19
  82690544: soviet('stone', 0x987d6a), // 23
  82690554: soviet('stone', 0xc8bd9f), // 27
  77653457: soviet('stone', 0xb6a280), // 34Բ
  57872410: soviet('stone', 0xd0bfa1), // 35
  74500480: soviet('columns', 0xbbbaa9), // 36
  82690557: soviet('columns', 0xb3a08e), // 36/2
  57872409: soviet('stone', 0x7d6461), // 37
  74500479: soviet('stone', 0xbfa677), // 38
  57872408: soviet('stone', 0xb48576), // 39
  82690524: soviet('gallery', 0x9f8c83), // 40
  213867778: soviet('rings', 0x97968c), // 42
  49495270: soviet('stone', 0xbc8c66), // 43
  48561254: soviet('stone', 0x7a665e), // 45
  48561250: soviet('gallery', 0xbb8f69), // 47
  48561244: soviet('rings', 0xcdc0ac), // 47/1
  81647414: soviet('stone', 0xcfbb9e), // 50
  168103714: soviet('rings', 0x959087), // 51/2
  110777281: soviet('gallery', 0xbb936a), // 54
  110777282: soviet('stone', 0xcabc9d), // 56
  1088185884: soviet('gallery', 0xb2857b), // 56/8
  110777106: soviet('gallery', 0xcbbba2), // 58
  48561255: soviet('gallery', 0xd1bc9c), // 60

  // ---- Vratsakan Street and its lanes ----
  48227882: soviet('point', 0x917e71), // 9
  48227883: soviet('stone', 0xb98b6d), // 9Ա
  49495264: soviet('stone', 0xa28c87), // 21

  // ---- Nikoghayos Adonts Street, the older houses ----
  '119516105,11904,-27230': soviet('stone', 0xa38b82), // 1
  119516068: soviet('gallery', 0xb2a49d), // 3
  151533301: soviet('point', 0x9c8c87), // 15
  151533316: soviet('point', 0xbf8e6b), // 17
  80505987: soviet('point', 0xb8897c), // 17/3

  // ---- Corner houses and yards behind them ----
  56995015: soviet('columns', 0xc8bdae), // no number
  82690521: soviet('gallery', 0x957673), // no number
  654756865: soviet('gallery', 0xbc9d84), // no number
  796495044: soviet('gallery', 0x7a6361), // no number
  945969333: soviet('gallery', 0xb7837c), // no number
  230738430: soviet('point', 0xb78a77), // Hovsep Arghutian 29
  49643693: soviet('gallery', 0xc8bb9b), // Komitas 3
  56995021: soviet('gallery', 0x947871), // Nairi Zaryan 19
  82669121: soviet('columns', 0xc2b8a7), // Sundukyan 9
}
