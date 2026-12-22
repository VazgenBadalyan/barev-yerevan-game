// Each row follows the mapped winding. Leave shared walls blank, and let the
// two restaurants at the head of the street take their own full-height fronts.
// a arch, g stone balcony, p sunroom, l recessed balcony, i iron balcony,
// s stair glazing, b shopfront, w sash and t vertical reveal.
const plans = [
  // id, tuff, trim, roof, entrance bay, wall rows
  [168053380, 0xb8865a, 0xdeb68a, 0x706154, 1, ['', 'wwbiw', 'www', 'wiww']],
  [49840581, 0x935d48, 0xcfab86, 0x814c3b, 0, ['', 'twww', 'wsw', 'wwiw']],
  [1077989611, 0xb88d70, 0xf0d6ae, 0x746b5e, 0, ['wwbwiiw', 'bi', 'w', 'ibi', 'www', 'wsw', 'w', 'ww']],
  [49840580, 0xc4906c, 0xe8bd8b, 0x884934, 2, ['ibabi', 'wiwww', 'sww', 'w', '', 'wwbw']],
  [412511258, 0xc88b64, 0xefc79a, 0x955339, 0, ['iwb', 'w', '', 'w', 'wspw', 'wiw']],
  [424035777, 0xb17d63, 0xe6b890, 0x938679, 2, ['wipw', 'wsw', 'wwii', 'wib']],
  [412511256, 0xd9bb98, 0xf6e4cb, 0x88786a, 1, ['wttww', 'ilssi', 'wwwipp', 'wsww']],
  // The Mashtots corner has two visible shop fronts. No. 32 shares its
  // west wall with the neighbouring house and opens to a rear garden.
  [217850622, 0xe1b288, 0xf3cc9c, 0x934f3f, 2, ['gaigwwgiag', 'agag', '', '', 'wspwppw', 'iwwii']],
  [217838524, 0xd59d73, 0xedc199, 0x8b6354, 7, ['aigwwiaaiwwgia', 'iiwwi', 'ppswwwpswppww', '']],
  [1077986479, 0x99826d, 0xd3af86, 0x6d5c4a, 0, ['ib', 'w', 'ww', 'b']],

  [
    133008194,
    0xe2ba94,
    0xf3d9b3,
    0x9d5944,
    7,
    [
      'www',
      'giwg',
      'w',
      'aigaiwwagwiwagwia',
      '',
      'swppwwwwswppwwww',
      'abgiwwbttbiwga',
      '',
      'wslwwpplwwwswwwpwl',
    ],
  ],
  // Metro kiosks, paired shop houses and the nine-storey courtyard tower.
  [1077986482, 0xc9af8a, 0xe7cfac, null, 1, ['bb', 'w', 'bb', 'b']],
  [1077986481, 0x91624d, 0xd1aa85, 0xab6243, 0, ['bi', 'wbb', 'w', '', 'b', 'iw']],
  [217836308, 0xe1b99a, 0xf5d9b3, 0xb8b5ad, 4, ['agiwgia', '', 'pspwwip', 'giww']],
  [32850010, 0xe0af88, 0xeac79f, 0xb2ada1, 2, ['giwgiaa', '', 'wiwpspl', '']],
  [1077986487, 0xc18562, 0xe2ae87, 0x7e5344, 1, ['wsp', 'pw', 'iwiw', 'ww']],
  [49770038, 0xceaea0, 0xe3c9b1, null, 1, ['wlppl', 'plwsslp', 'lppl', '', 'wwsppwl']],
  [995267349, 0x947164, 0xdcb990, 0x504944, 1, ['www', 'bii', 'iw', 'wbb']],
  // Isahakyan 18A and 18 form one long street wall. Their mapped doors
  // almost meet at the joint. The two halves of 14 straddle an opening.
  [32848406, 0xd9ac8d, 0xf0ccaa, 0xbab9b2, 11, ['gaaigwwigiaag', '', 'pwsswwippwws', '']],
  [217836307, 0xd9a684, 0xf2d3ad, 0xbfbbb4, 0, ['gaagiwwgiaaig', 'aigww', 'wwipwwlssppw', '']],
  [217839596, 0xc99674, 0xedd1a8, 0x905746, 2, ['aigwwgai', '', 'wppswwip', 'swwii']],
  [217839595, 0xdeaa84, 0xf3d1ad, 0x875c49, 1, ['wwwii', 'pws', '', 'gia']],
  [217839594, 0xd2a480, 0xe4c39f, 0x846c5f, 4, ['aigwwgia', '', 'swwipplw', '']],
  [32848414, 0xb49280, 0xeeceae, 0x7a6a63, 4, ['biwtwi', '', 'splwwpp', 'iwgiww', 'wwpwsip']],
]
export const isahakyanHomes = new Map(
  plans.map(([id, wall, trim, roof, door, faces]) => [id, { id, wall, trim, roof, door, faces }]),
)
export function isahakyanHouse({ id, profile: p, h, pts }) {
  const row = isahakyanHomes.get(id)
  if (!row) return null
  const floors = p.floors || Math.max(1, Math.round(h / 3.36))
  const faces = id === 217839595 && pts[0].z > 2960 ? ['', 'swp', 'wwwii', 'agi'] : row.faces
  return {
    ...row,
    faces,
    floors,
    front: p.front,
    pin: p.pin ? (p.sign === 1 ? p.pin / 100 : 1 - p.pin / 100) : null,
    residential: floors >= 4 && id !== 133008194,
  }
}
export function isahakyanFace(q, k) {
  const pattern = q?.faces[k]
  if (!pattern) return null
  return {
    ...q,
    pattern,
    primary: k === q.front,
    bays: pattern.length,
    style: 'koghbatsi',
    prospect: true,
    market: true,
    stoneBase: true,
  }
}
