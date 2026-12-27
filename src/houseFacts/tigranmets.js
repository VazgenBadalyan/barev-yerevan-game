// What the houses of Tigran Mets Avenue, Khorenatsi Street, Arshakunyats Avenue,
// Agatangeghos Street and the station square look like, by OpenStreetMap id.
// Fields, designs and an example: README.md. Check: node --test tests/houseFacts.test.js
// Photos are openly licensed ones from Wikimedia Commons, only looked at, never copied.
// What they show: brown, violet grey and nearly black tuff, blocks of different tone in
// one wall, white windows. Where no photo of a house exists it follows that look, with a
// tone of its own beside its neighbours, and says so: 'look of the street'.
// The design 'arcade' costs twice the triangles of the others: only where a photo shows
// tall arches (48), and at the short house Khorenatsi 5. 'school' is the cheapest of that type.
// Three houses have fronts built by hand in src/living/streets: tigranmetsfork (Tigran Mets
// 31A), tigranmetscorner (Agatangeghos 29), tigranmetsgovernor (Hanrapetutyan 37). For the
// first two their height and their other walls stand here.
const look = 'look of the street'
const stalin = (design, wall, trim, base, more) => ({ type: 'stalin', design, wall, trim, base, source: look, ...more })
const soviet = (design, wall, more) => ({ type: 'soviet', design, wall, source: look, ...more })
const low = (design, wall, more) => ({ type: 'low', design, wall, source: look, ...more })

export default {
  // ---- Tigran Mets Avenue, east side, from the square to Agatangeghos Street ----
  220513126: { wall: 0x5d514b, source: 'Commons, 1 Tigran Mets Avenue, 2021: nearly black tuff' }, // 1
  221354917: { wall: 0x7f7068, source: 'Commons, 1 Tigran Mets Avenue, 2021, right edge: grey brown' }, // 3
  220513117: { wall: 0x4f4744, source: 'Commons, 9 Tigran Mets Avenue, 2021: nearly black tuff' }, // 9
  217842018: { wall: 0x6f625b, source: 'Commons, 13 Tigran Mets Avenue, 2021, left edge: dark' }, // 11
  220513115: { wall: 0x64574f, source: 'Commons, 13 Tigran Mets Avenue, 2021: dark brown tuff' }, // 13
  220513119: { wall: 0x7b726c, source: 'Commons, 13 Tigran Mets Avenue, 2021, right edge: smooth dark grey' }, // 15

  // ---- East side, past the cathedral to Khorenatsi Street ----
  31728453: stalin('late', 0xa58671, 0xc4a892, 0x74675f), // 23
  424490252: stalin('terrace', 0xc3a78f, 0xa88c76, 0x7d6e64), // 25
  31728454: stalin('late', 0x9a7f73, 0xb39a8b, 0x665b55), // 27
  424490254: stalin('duet', 0xcdb9a0, 0x9b8372, 0x7a6d63), // 27A
  424490255: stalin('grooves', 0xa27863, 0xbf987f, 0x6d6059), // 29
  31728455: soviet('bands', 0xc3b7a6, { trim: 0xb0a695 }), // 29A

  // ---- The fork ----
  223099237: { type: 'stalin', design: 'school', floors: 5, height: 17.4, wall: 0x978279, trim: 0x7d6b62, base: 0xafa09e, source: 'Commons, 31a Tigran Mets Ave, 2024: five floors, violet grey below, brown above' }, // 31A
  32389466: stalin('school', 0xac8d7b, 0xc6ab97, 0x76685f), // the long house beside it
  993972873: stalin('terrace', 0x8b756b, 0xa99286, 0x625751), // 35
  32389050: stalin('school', 0xbd9f88, 0x9f8370, 0x766960), // 37
  223099242: stalin('late', 0x997667, 0xb8998a, 0x685b54), // 39
  32389049: stalin('school', 0xb79b8c, 0xd0b8a8, 0x7a6d66), // 41
  223099244: stalin('basalt', 0x6d605a, 0x857771, 0x544b47), // 43
  32389040: soviet('gallery', 0xc3ad97, { trim: 0xd2c3b0 }), // 45
  223099245: stalin('late', 0xa3857a, 0xbda398, 0x6b5f59), // 47
  1101305829: { type: 'tower', design: 'stacks', wall: 0xcfc0aa, trim: 0x8b7566, source: look }, // 47/1
  223099257: stalin('school', 0x92766a, 0xb0968a, 0x665a54), // 51

  // ---- Kristapor Street to the station ----
  514689599: { type: 'low', design: 'hall', wall: 0xb9aea1, base: 0x746b64, source: look },
  32388306: stalin('duet', 0x9f8374, 0xbba394, 0x6b5f58), // 59
  32388305: stalin('grooves', 0xbda088, 0xd0b7a1, 0x7b6e64), // 61
  32388304: stalin('terrace', 0x826e66, 0x9e8a81, 0x5d534e), // 63
  32388303: stalin('late', 0xac8a78, 0xc6a996, 0x726660), // 65
  474872264: stalin('attic', 0x97796b, 0xb59a8b, 0x675b54), // 67
  532541196: soviet('gallery', 0xb9ab9b, { trim: 0xc9bdae }),
  543276840: stalin('attic', 0x8f7068, 0x755b54, 0x675b54, { floors: 5 }), // 69, front by hand: src/living/streets/tigranmetsstation.js
  543277151: stalin('attic', 0x92756d, 0x755b54, 0x675b54, { floors: 5, source: 'Commons, 2014 Erywań, Aleja Tigran Mec 69: red brown tuff, arches in the ground floor' }), // 71, corner of the square, fronts by hand: src/living/streets/tigranmetsstation.js

  // ---- West side, from the square to Agatangeghos Street ----
  222273302: stalin('terrace', 0xa98f84, 0xc4aca0, 0x6f635d), // 6
  222273304: stalin('grooves', 0xbb9c85, 0xd0b59f, 0x786b62), // 8
  216061423: stalin('attic', 0x9b7d70, 0xb79c8f, 0x665a54), // 10
  473426850: stalin('late', 0x93705a, 0xb98866, 0x6c5a4e, { floors: 4, height: 14.2, source: 'Commons, Building on the crossroad of Agatangeghos and Tigran Mets, 2019, right edge: brown tuff, orange cornice, iron balconies' }), // 12
  473426849: stalin('late', 0x93705a, 0xb98866, 0x6c5a4e, { floors: 4, height: 14.2, source: 'Commons, Building on the crossroad of Agatangeghos and Tigran Mets, 2019: four floors under an orange cornice, a fifth only at the corner' }), // Agatangeghos 29

  // ---- West side, from Khorenatsi Street to Kristapor Street ----
  31651861: { type: 'tower', design: 'frame', wall: 0xc9bba7, trim: 0xa8988a, base: 0x6b625b, source: look }, // Khorenatsi 31/2
  32389467: stalin('late', 0x997d70, 0xb59b8e, 0x6a5e58), // 18
  223099231: stalin('grooves', 0xb59883, 0xcab19d, 0x75685f), // 20
  993985261: soviet('stone', 0x8b7a70), // 24/1
  32389463: stalin('terrace', 0x75635a, 0x8f7b71, 0x584e49, { source: 'Commons, 31a Tigran Mets Ave, 2024, right edge: dark brown house with arches in the ground floor' }), // 24
  223099233: stalin('school', 0xa58a7a, 0xbfa695, 0x6e625b), // 28
  32389462: stalin('late', 0x8e7a73, 0xaa968e, 0x635853), // 30
  477080106: stalin('late', 0xbb9d86, 0xcfb49f, 0x766960), // 32
  477080107: stalin('duet', 0x987d6e, 0xc0a897, 0x675b54), // 32/1
  477080108: stalin('terrace', 0xb2988a, 0xc8b0a3, 0x74685f), // 34
  495462420: soviet('stone', 0xc2aa93), // 36/1
  32389038: stalin('school', 0x9d7f6e, 0xb79b8a, 0x6b5f57), // 36

  // ---- West side, from Kristapor Street to the station ----
  32388501: stalin('grooves', 0x8f766b, 0xab9287, 0x645954), // 40
  32388498: stalin('school', 0x96756f, 0xb0918a, 0x6d5e5a), // 42
  32388314: stalin('terrace', 0x8c6f5e, 0xa78a77, 0x8d8179, { floors: 4, source: 'Commons, Glinka Tigran Mets intersection, 2024: round corner, brown tuff, four floors, pharmacy with a blue sign' }),
  32388495: stalin('arcade', 0x6e6058, 0x84756b, 0x575250, { source: 'Commons, Glinka Tigran Mets intersection, 2024: dark tuff, tall arches in a grey ground floor, round windows on top' }), // 48
  223099247: stalin('late', 0xae8c79, 0xc6a995, 0x71655e), // 52
  32388308: stalin('grooves', 0x8a756c, 0xa69087, 0x615651), // 54
  32388312: stalin('school', 0xa48a7d, 0xbda497, 0x6e635d), // 64
  32388311: stalin('grooves', 0xbfa38d, 0xd1b8a3, 0x7a6d64), // 74
  32388309: stalin('terrace', 0x94796b, 0xb0968a, 0x665b55), // 76
  32384205: stalin('late', 0xa3897b, 0xbca396, 0x6d615b), // Artsakh Avenue 1A

  // ---- Khorenatsi Street, from Mashtots Avenue to the square with the towers ----
  1074553837: stalin('duet', 0xcfb89d, 0xa38a77, 0x776a60), // 1
  1011874363: stalin('grooves', 0xb1937f, 0xc9ae9b, 0x6f635c), // 3
  218664819: stalin('arcade', 0xcdb195, 0xb39678, 0x7a6d62), // 5
  218697574: stalin('hall', 0xbba792, 0xcdbca9, 0x6f665f), // 7
  218703442: stalin('terrace', 0xc09a7c, 0xd3b297, 0x766860), // 9
  218697577: stalin('attic', 0xab8d7d, 0xc4a999, 0x6c605a), // 11
  801991980: stalin('attic', 0xb79885, 0xccb09f, 0x73665f), // 2
  218664818: stalin('late', 0x9d8176, 0xb89e93, 0x695d57), // 4
  218697573: stalin('duet', 0xc7af98, 0x98806f, 0x73675e), // 6
  218703440: stalin('attic', 0xaf988b, 0xc5b0a3, 0x70645d), // 8
  218703426: stalin('grooves', 0x967868, 0xb39788, 0x665a53), // 10
  218697575: stalin('terrace', 0xbd9f8a, 0xd0b5a2, 0x75685f), // 12
  218703427: stalin('late', 0xcbb8a1, 0xb39e88, 0x7b6f65), // 14

  // ---- Khorenatsi Street, from the towers to Tigran Mets Avenue ----
  439342028: { type: 'tower', design: 'stacks', wall: 0xc9bbab, trim: 0x8f7d70, base: 0x6f665f, source: look }, // 13
  475435002: stalin('late', 0xb79c87, 0xcbb29e, 0x73675f), // 26
  222396086: stalin('duet', 0xa88a7d, 0xc0a598, 0x6c605a), // 26A
  82072432: soviet('ribbon', 0xa39489), // 28
  32389468: soviet('columns', 0xbfb3a3, { trim: 0x9d9084 }), // 30

  // The three slabs of eleven floors stand with their ends to the street. They are sisters.
  222273287: soviet('bands', 0xb7a898, { trim: 0xa79a8d }), // 25
  222273290: soviet('bands', 0xaf9f90, { trim: 0xc1b5a6 }), // 27
  222273299: soviet('bands', 0xbcaf9f, { trim: 0x9f8f80 }), // 29
  373730538: low('hall', 0x9a8374, { trim: 0xc4b2a0 }), // 22

  // ---- Khorenatsi Street, from the fork to Zavaryan Street: small houses of all times ----
  473048640: low('clad', 0xb39583, { trim: 0xd0b8a6 }), // 42
  727206732: low('plaster', 0xc6b79c), // 44
  473048632: low('villa', 0x94827a, { base: 0x6a5f59 }), // 46
  473048635: low('raw', 0xa39d93), // 46/1
  473048636: low('merchant', 0x7a6c64), // 50
  473048637: low('clad', 0xbca48f, { trim: 0x8d7a6d }), // 52
  525104783: low('gallery', 0xb59c89), // 58
  525104784: low('old', 0x8f7f73), // 60/1
  727216647: low('villa', 0xb79a86, { base: 0x71655d }),
  525104781: low('plaster', 0xd0c2a8),
  488908115: soviet('gallery', 0xaf9382),
  475231187: soviet('stone', 0xa88c7c), // 69

  // ---- Khorenatsi Street, from Nar-Dos Street to the station ----
  82681428: soviet('bands', 0xbdb2a2, { trim: 0xa69684 }), // 47
  821359701: low('clad', 0x8c7b71, { trim: 0xb7a596 }), // 90/1
  948027812: low('hall', 0xb6a08d), // 92
  821359705: low('plaster', 0xc9b9a0), // 100
  821359706: low('merchant', 0x837369), // 102
  821359707: low('villa', 0xb08f7d, { base: 0x73655d }),
  821359709: low('raw', 0xa8a296),
  638507348: low('old', 0x9c8778), // 110/1
  514689602: low('gallery', 0xbda38e),
  525104771: low('villa', 0xa98d7e, { base: 0x6d615a }), // 101
  534287237: low('plaster', 0xcdbfa6), // 103
  525104772: low('clad', 0x877870, { trim: 0xb9a798 }), // 105
  540006997: low('hall', 0xb3a08e), // 107
  525104764: low('clad', 0xb4957f, { trim: 0xd3bca6 }), // 114
  735204302: low('raw', 0x9f988c), // 116
  735204303: low('villa', 0x8a786d, { base: 0x635852 }), // 118
  380515485: low('plaster', 0xd2c6ad), // 120
  763015296: low('old', 0x887669), // 130
  763015297: low('gallery', 0xb49a87), // 132
  763015298: low('merchant', 0x9d8677), // 136/3
  763015300: low('plaster', 0xb7ab98), // 138
  540001431: low('villa', 0xad8f7f, { base: 0x6b5f58 }), // 144
  540001429: low('clad', 0x7c6e67, { trim: 0xac9b8e }), // 144/1
  521476019: low('raw', 0xaaa498), // 148
  540001435: low('clad', 0xa98e7d, { trim: 0xccb5a3 }), // 140
  540001437: low('gallery', 0x9f8879),
  537773912: low('hall', 0xb9a48f), // 158
  537773908: low('merchant', 0x6f635c), // 169/3
  534276556: low('villa', 0xb99f8b, { base: 0x776a61 }), // 160/2
  534276554: low('old', 0x8c7a6d), // 160/1
  534276553: low('clad', 0xa58b7c, { trim: 0xc8b2a1 }), // 160/3
  934902321: low('gallery', 0xa99080), // 164
  806409066: low('raw', 0xa19a8e), // 164/2
  986294063: low('villa', 0x92807a, { base: 0x655a54 }), // 164/1
  750290840: low('merchant', 0xa78b7a), // 166
  750290841: low('plaster', 0xc7b79f), // 168
  986294087: low('clad', 0xaf937f, { trim: 0xceb8a3 }), // 170
  217280600: soviet('gallery', 0xb0957f), // 209
  217280594: soviet('stone', 0xa08778), // 211

  // ---- Small shops that were a blank wall ----
  1047146258: low('hall', 0xa2958a, { trim: 0xc3b6a7 }), // before Tigran Mets 34
  495458854: low('hall', 0xa98d7d),

  // ---- Agatangeghos Street ----
  564962105: { type: 'soviet', design: 'bands', floors: 12, wall: 0x9c9085, trim: 0xb0a497, source: 'Commons, Agathangelos 12 Street (1) and (2), 2017: long grey block, every balcony closed in its own way' }, // 7

  // ---- Arshakunyats Avenue ----
  173301314: stalin('late', 0xb0907d, 0xc7ab99, 0x71655e), // 3
  33046508: stalin('terrace', 0xc6b09a, 0xaf9882, 0x7a6e65), // 3/1
  33046515: stalin('grooves', 0xa58979, 0xbea393, 0x6d625b), // 6
  220283506: stalin('late', 0xbc9d8a, 0xd0b4a2, 0x74685f), // 16
  57880956: soviet('ribbon', 0xb5a797), // 7
  173301317: soviet('stone', 0xa58d7b), // Agatangeghos 2
  173300301: low('hall', 0xa78a7a), // 9/5, workshops
  1292284811: low('hall', 0xb19a86),
  173300307: { wall: 0xa88d7d, source: look }, // 22, keeps its rows of windows
  173300303: soviet('ribbon', 0xbdb2a5), // 26
}
