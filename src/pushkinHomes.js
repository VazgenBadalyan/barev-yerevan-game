// Mapped blocks from the Abovyan end towards Saryan. The streets survey
// supplies the perimeter, height and door pin. The glazing and palettes
// are reconstructions, including the two faces of each divided building.
const rows = [
  [32853594, 0xd2b89c, 0xf0dec7, 'ttwwlpplsttwwsplplwwtt', 8], // 3
  [173656557, 0xcd9676, 0xe1b898, 'plwwstwwlp', 4], // 15Ա
  [133144304, 0xa87967, 0xd4b6a1, 'wiiwiw', 3], // 19
  [167997244, 0xe2c3aa, 0xf0decc, 'ttppllwsswllpptt', 7], // 21/3
  [224541704, 0xcdac91, 0xe9c6a9, 'wwslplw', 2],
  [533016567, 0xaa9f93, 0xe6dad1, 'tppwwtppt', 4], // Behind the older No. 25
  [218703435, 0xbf886a, 0xf0c89c, 'iwsw', 2], // 33
  [82550815, 0xb97f6a, 0xf3c7aa, 'wiwwiwswiwwiw', 6], // 35
  [168367685, 0xd6b69a, 0xefe1cd, 'tllpwswpllwt', 5], // 36
  [220625974, 0xba8d70, 0xeec8ae, 'wbwwwsiwwibw', 5], // 37
  [168367696, 0x978579, 0xe9c4a0, 'biwwiwbb', 4], // 38
  [405987050, 0xc9ad95, 0xe4ccaf, 'lptlwswltpl', 5], // 38/1
  [1059068105, 0x97705b, 0xd6ae88, 'ibb', 1], // 38/18
  [224541705, 0xd7987b, 0xf8ceac, 'wiiwwswwiiw', 5], // 39
  [470727771, 0xe1c5aa, 0xb99277, 'tppwtsswllppllwsttwltppt', 5], // 40
  [218222196, 0xb5826b, 0xe1c2ab, 'wilpwswi', 5], // 41
  [168367680, 0xd09a76, 0xf5d2ab, 'iwpwswwpi', 4], // 42
  [173302998, 0x806860, 0xd5aa92, 'bb', 0], // 43/3
  [173303001, 0xdac0a7, 0xf0d9c6, 'lwwp', 2], // 43
  [173303008, 0xc3ae9b, 0xe2c4aa, 'tp', 0], // 43/101
  [218703438, 0xb77d61, 0xe4bc98, 'iiwwsb', 4], // 44
  [1013678617, 0x967566, 0xe8c1a0, 'bwiwiw', 0], // 46
  [217848042, 0xcb987d, 0xf0cbb5, 'wlwwpwswwiwslwwpw', 6], // 48
  [82683558, 0xd2a18a, 0xe8d2bd, 'iwplwwswwlppwi', 6], // 49
  [476047394, 0xb78570, 0xe2b79a, 'wiwwsiwlpww', 4], // 50
  [82683487, 0xbf957c, 0xf6d6ba, 'pplsiwwiwspl', 3], // 51
  [476047396, 0xb7816a, 0xe0b398, 'i', 0], // 52
  [217630850, 0xba8e7b, 0xf2cbac, 'wiwspi', 3], // 54
  [82681426, 0x927b71, 0xd9b697, 'ibwiiwwswiibw', 7], // 56
  [173303002, 0xbb8867, 0xe9c7a0, 'bwwtwiiswwtiw', 7], // 56Ա
  [82681404, 0xd6b59b, 0xf3dfc6, 'wtpplwswlpptw', 6], // 58
  [82681522, 0xd3bca5, 0xf1deca, 'ttlpptwwslplswttppl', 8], // 60
  [173302991, 0xcdb19a, 0xf7dfca, 'tppwslpt', 4], // 62
  [173656566, 0xb48066, 0xe5bb9a, 'bwiiw', 1], // 70
]
export const pushkinHomes = new Map(
  rows.map(([id, wall, trim, rhythm, door]) => [id, { id, wall, trim, rhythm, door }]),
)
