// From the house-museum down past the wine bars, steps and diagonal
// apartment slabs. The doorway pin and height override estimates.
const houses = [
  [98621058, 0xcf997d, 0xe3c2a3, 'wiiwwswiiwb', 5], // 1
  [98621064, 0xc48972, 0xe7bc9f, 'ibwiiwswwib', 6], // 1A
  [82550802, 0xd9b093, 0xe8ceb7, 'bwwillwwswiwwiwswwlliwb', 8], // 2
  [492137875, 0xb77b5e, 0xe2bfa3, 'bwi', 0], // 3/1
  [82550768, 0xd6a78b, 0xf1ceae, 'bwiwwiswwllwsiwwiwb', 6], // 4
  [965339309, 0xa87d68, 0xd3a77f, 'ibww', 1], // 4/6
  [965341049, 0xad806f, 0xebc8ad, 'wwb', 2], // 4/1
  [363709873, 0xae785d, 0xe1b895, 'bibb', 1], // 5
  [482805046, 0xd3a08a, 0xf3d8b3, 'bwiwwsiwwib', 5], // 6 · In Vino and Tapastan
  [482805048, 0xcc9278, 0xeec5a9, 'iwibwsibw', 5], // 8 · Voskevaz
  [482805049, 0xbf8868, 0xdfbea6, 'bwwillwswiwb', 7], // 10
  [482805050, 0xbd8f7b, 0xe7c9ae, 'wllwwsiwwib', 5], // 12
  [1050741365, 0x96705a, 0xe6bd9d, 'b', 0], // 12/2
  [82681446, 0xc9a287, 0xe6c7b2, 'lpwiwwswwppl', 6], // 14
  [1230645231, 0xc68e74, 0xe7bf97, 'biw', 1], // 15
  [217689342, 0xbb846f, 0xe5b693, 'swiwwiwswwlpplwwsiwwiwswwpplwwiw', 0], // 16
  [1050240946, 0x9e7e6a, 0xd1b29a, 'bbwb', 2], // 16/3
  [217630867, 0xb47c62, 0xe9be99, 'wiwiw', 2], // 17
  [217689343, 0xd4ac92, 0xf0c7ac, 'bsiwwpplwiiwwppl', 1], // 18
  [98621063, 0xc28a70, 0xeaad92, 'btwtwwtwtwb', 5], // 19
  [49773081, 0xd2b49e, 0xf0d1b2, 'ltwswtl', 3], // 20/1
  [82550747, 0xce967b, 0xeac4a5, 'bwiwwswiiwwb', 5], // 20
  [475314039, 0xc78871, 0xe9b099, 'twwtwwtwstwwtwwtw', 8], // 23 · school
  [475314041, 0xb38672, 0xdbb093, 'bwiiwswiw', 5],
  [801961275, 0xc89f8e, 0xe9cdbc, 'tppwstwllpwwtstppw', 4], // 24 · three wings
  [1344566106, 0xbf9b89, 0xd8b395, 'bwb', 1],
  [119521902, 0xc59780, 0xe6c4ac, 'bwwllswiwwppwws', 5], // 25
  [380061652, 0xa37661, 0xe1b79a, 'i', 0], // 26/3
  [380061653, 0xd3aa8c, 0xe3cab4, 'pwiw', 1], // 26/6
  [380061654, 0xb08973, 0xedc8a2, 'wi', 0], // 26/2
  [380061655, 0xc0886c, 0xe3c0ab, 'bpwb', 0], // 26/1
  [832883216, 0xb7a495, 0xe4cdba, 'ttpl', 1],
  [49735105, 0xc4aa96, 0xf1d4b9, 'pplwwswwlpp', 5], // 27
  [470280095, 0xaf806b, 0xddb297, 'biwiw', 2], // 28
  [49735113, 0xd4afa0, 0xf7dbbe, 'pllwtswtllp', 5], // 29
  [1042654427, 0xc1997b, 0xddbe9c, 'bwi', 0], // 29/3
  [218697576, 0xbaa79b, 0xefdbc2, 'tppwwswwppt', 5], // 30
  [49735110, 0xc29c8b, 0xf1d1b8, 'lppwwswwppl', 5], // 31
  [49735108, 0xd7b49f, 0xf4d6c3, 'lwswp', 2], // 33
  [1042654424, 0xb38a77, 0xe0bdab, 'w', 0], // 33/3
  [1042654425, 0x937464, 0xd3b1a1, 'bb', 0], // 33/5
  [49735102, 0xcaab95, 0xe7c3a9, 'pwswl', 2], // 35
  [1042654409, 0xb27e63, 0xdeb897, 'bwi', 1], // 35/6
  [380546379, 0xc18b78, 0xe7b997, 'bwwwibwb', 4], // 36/1
  [543673142, 0xd7b598, 0xf2dacf, 'ltwp', 2], // 36
  [543673141, 0xd5ac90, 0xf0d2ba, 'pwtl', 1], // 38
  [543673140, 0xddb49b, 0xefceba, 'ptwtl', 2], // 40
]
const slabs = new Set([49735105, 49735113, 49735110, 49735108, 49735102])
const towers = new Set([543673142, 543673141, 543673140])
export const saryanHomes = new Map(
  houses.map(([id, wall, trim, rhythm, door]) => [
    id,
    {
      id,
      wall,
      trim,
      rhythm,
      door,
      returnBays: slabs.has(id) ? 'plwwswwlp' : towers.has(id) ? 'ltwtlp' : null,
    },
  ]),
)
