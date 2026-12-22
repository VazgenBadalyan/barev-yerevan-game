// Bay order follows the front at street level. Blank party walls stay blank.
// b balcony stack, e projecting bay, a arch, d double doors, w window.
export const nalbandyanHomes = new Map([
  // The old Treasury and the two returns by the metro.
  [
    31855159,
    [
      0x736c67,
      0x86786c,
      0x944c40,
      'treasury',
      { 2: 'wwwwww', 5: 'www', 7: 'ww', 13: 'wwwwwww', 14: 'wwwwwwwwdwwwwwwww' },
    ],
  ],
  [31855158, [0x79655b, 0xa4937c, 0x824035, 'row', { 0: 'wwdwwww', 1: 'wwww', 4: 'wwdww' }]],
  [492099724, [0xbd9885, 0xe3c3a5, null, 'row', { 1: 'wbw', 3: 'bwwb', 4: 'wwedew', 5: 'bb', 10: 'wdb' }]],
  [412964768, [0xc89075, 0xe0bc97, 0x8e6653, 'row', { 0: 'wabwabw', 2: 'bwwdwwb', 3: 'www' }]],
  [137377158, [0xc59283, 0xe4ba9e, null, 'row', { 1: 'wbbwewwdbbwe', 3: 'wwbebdwbweb' }]],
  [31662732, [0xe0a156, 0xd5ac8c, null, 'row', { 0: 'wbwbbwda', 1: 'wba', 2: 'w', 3: 'wwbbwwbw' }]],
  // Pushkin corner. The long three-storey frontage with paired vehicle
  // portals adjoins a stepped tower. Two map polygons share the tower ID.
  [473409341, [0xc5af85, 0xc9b09a, null, 'piers', { 1: 'wwaawww', 2: 'wwww', 3: 'wwwwwwwwww' }]],
  [473409342, [0xb5a69e, 0xc1a58d, null, 'tower', { 0: 'wbdw', 1: 'w', 3: 'ww', 5: 'w', 7: 'www' }]],
  [463793041, [0x987765, 0xceae8c, 0x686359, 'row', { 0: 'wwww', 2: 'wdww', 3: 'ww' }]],
  // Eastern corner, then the attached sections of 50.
  [472039867, [0xbbaaad, 0xc2a291, null, 'row', { 6: 'bwwbewwbbw', 7: 'www', 8: 'wwww', 10: 'wawbwbwwbw' }]],
  [217834452, [0xb0a6ad, 0xceae94, null, 'row', { 1: 'wbewwwbwebbwww', 3: 'wbbwwawbewwbwbw', 4: 'bawb' }]],
  [
    217834453,
    [
      0xbe9a8e,
      0xd3afa0,
      null,
      'row',
      { 0: 'webwwbwewwb', 1: 'wwbwdww', 2: 'bwbb', 3: 'wwwwwdwwwww', 4: 'bbwwewwbawwbwbb' },
    ],
  ],
  [472039868, [0xb89585, 0xd5bba1, 0x914c3d, 'row', { 0: 'bwwbwewwwwbwww', 2: 'wwbwbdwwbwbwbw', 7: 'ww' }]],
  [217834439, [0xc7b7ae, 0xe5cdb1, 0x805345, 'row', { 0: 'awwa', 1: 'wbdb', 3: 'www' }]],
  [473403654, [0xb0796a, 0xdfb6a5, 0x725349, 'row', { 0: 'wbeawbbww', 2: 'wbdwwbbw' }]],
  [473403655, [0xc59080, 0xd3b29a, null, 'row', { 1: 'webwbwwdbwew', 3: 'wbwwbwewbww' }]],
  [473403656, [0xb37a69, 0xe3baa1, null, 'row', { 1: 'wbewbawbewbw', 3: 'wwbwebwewwbb' }]],
  [473403657, [0x8d6458, 0xcead97, null, 'row', { 0: 'dw', 1: 'www', 3: 'www' }]],
  [
    31869257,
    [
      0xc79d91,
      0xe4c5a9,
      0x976454,
      'row',
      { 1: 'wbww', 2: 'wdbw', 3: 'wbww', 4: 'ebww', 5: 'w', 11: 'ww', 12: 'wwb' },
    ],
  ],
  [31869254, [0xc99476, 0xdcb69e, 0x735449, 'row', { 0: 'wbb', 1: 'webw', 2: 'wdw', 5: 'wwbw' }]],
  // Two short streets behind the west side of Sakharov Square.
  [218703447, [0xb99480, 0xe1b698, 0x7b4c3c, 'row', { 1: 'wwdw' }]],
  [168367659, [0xc4ae95, 0x9a7562, 0x914c44, 'row', { 0: 'wwdwww', 1: 'wbw', 2: 'wbwwbw', 3: 'www' }]],
  [
    168367689,
    [0xbea790, 0xd4baa1, null, 'row', { 0: 'bwwbw', 1: 'wbbewdwbbewb', 3: 'wwwb', 4: 'wwewbwbwwb' }],
  ],
  [
    405987577,
    [0xb4a5a0, 0xebcd98, null, 'row', { 0: 'wewbw', 1: 'bwewbbwwbbw', 4: 'wdb', 7: 'bwebbwawbbweb' }],
  ],
  [531981207, [0xb98068, 0xd3b395, 0x805549, 'row', { 0: 'wwww', 1: 'wwdwwww', 2: 'wwww', 3: 'wawdwaw' }]],
  // Approaches to the crossroads at Tumanyan, then Sayat-Nova.
  [
    32804448,
    [
      0xbd957c,
      0xd9b39d,
      0x94453b,
      'row',
      { 0: 'bbww', 1: 'www', 3: 'wwdw', 4: 'wwbb', 5: 'w', 6: 'w', 7: 'wbew', 8: 'w', 9: 'bwww', 10: 'wbw' },
    ],
  ],
  [1015338621, [0x9c7c6b, 0xc7ad9d, 0x935243, 'row', { 0: 'ww', 1: 'www', 2: 'bdw', 3: 'wwb' }]],
  [
    636293799,
    [0xb58d76, 0xedc6a5, null, 'row', { 0: 'ww', 1: 'wbww', 2: 'wbbwbbw', 3: 'wwbb', 4: 'ewwdwe' }],
  ],
  [119521892, [0xc9b3a6, 0xe8d4b3, 0x77564f, 'row', { 0: 'www', 1: 'bwwb', 3: 'wwdww' }]],
  [636293808, [0xca9381, 0xebbda6, 0x704941, 'row', { 0: 'bbwwdw', 1: 'www', 2: 'wewbww', 3: 'www' }]],
  [713459362, [0xbbaca1, 0x867569, null, 'ribbon', { 0: 14, 3: 4, 7: 1, 8: 12, 13: 4 }]],
  [32805589, [0xbfb8ae, 0xe4c9b9, 0x83695d, 'row', { 0: 'wwbbwdbw', 1: 'www', 2: 'wbbwbbw', 3: 'wwww' }]],
  [
    217810445,
    [
      0xc48a75,
      0xe2b498,
      null,
      'row',
      { 0: 'bwb', 1: 'bwdwwbeweb', 3: 'wbwbww', 4: 'wwbb', 5: 'wdwwbwbwwbwebbw' },
    ],
  ],
  // No. 104 is split across two polygons, aligned along Nalbandyan.
  [
    32805590,
    [
      0x966861,
      0xa87969,
      0x686562,
      'civicRow',
      {
        0: 2,
        1: 5,
        2: 2,
        3: 5,
        4: 3,
        5: 4,
        6: 5,
        8: 2,
        10: 3,
        12: 3,
        14: 4,
        15: 3,
        16: 18,
        24: 8,
        25: 3,
        27: 4,
        32: 1,
        34: 11,
        35: 4,
        36: 2,
      },
    ],
  ],
  [
    217810452,
    [
      0xb7a39a,
      0xb8927e,
      0x887471,
      'row',
      { 0: 'wwb', 1: 'bwawewwbbwbwwbeewbwbb', 3: 'wwbebbww', 5: 'ww', 7: 'wewbbwbbww' },
    ],
  ],
  [821224754, [0xd4b2a4, 0xf4cdad, null, 'row', { 1: 'bdw', 3: 'bwew' }]],
  [
    1336645096,
    [0xb99a8a, 0xe4bf96, 0x8e5947, 'row', { 1: 'ewbbwbewbwb', 2: 'wbw', 3: 'bww', 5: 'bwbew', 7: 'w' }],
  ],
  [
    217810456,
    [0xc0a999, 0xddc6a5, null, 'row', { 0: 'www', 1: 'ww', 2: 'wwbwbw', 3: 'wdw', 6: 'wbwwbw', 7: 'wwbwww' }],
  ],
  // Facing the park and Isahakyan. A small service lane leads to My Hotel.
  [
    31869250,
    [0xb59981, 0xd3bdb0, null, 'row', { 0: 'wb', 1: 'w', 2: 'ww', 3: 'wewbw', 4: 'wbww', 5: 'bbwweww' }],
  ],
  [1083558824, [0xdfc0a9, 0x604638, 0x6a5042, 'row', { 0: 'ww', 1: 'wdw', 2: 'ww', 3: 'ww' }]],
  [
    217839597,
    [
      0xbba995,
      0xe1c7a5,
      0x836252,
      'row',
      { 0: 'wbwwewwbawbbwbbww', 1: 'wbbw', 3: 'wwbwwewwbwwwbewb', 4: 'bwwb' },
    ],
  ],
  [
    49734489,
    [
      0xd0ae9a,
      0xd4b498,
      0x947062,
      'row',
      { 0: 'bbwww', 1: 'ww', 3: 'ebwbwwbwbeww', 4: 'wbw', 5: 'wwbwbwewbwbbwbb' },
    ],
  ],
  [466041467, [0xa9846c, 0x674839, 0x796452, 'row', { 0: 'ww', 1: 'wdw', 3: 'wbw' }]],
  [466041466, [0xc6b39e, 0x815745, 0x624c40, 'row', { 0: 'ww', 1: 'dww', 2: 'ww' }]],
  [1384565857, [0xb19e81, 0x997559, 0x915447, 'row', { 0: 'wdw', 1: 'ww', 2: 'www' }]],
  [
    32848404,
    [0xbba295, 0xe4cdb9, 0x927960, 'row', { 0: 'wwdbwwbww', 1: 'bwbbw', 2: 'wwdwwbwww', 3: 'wwbwb' }],
  ],
  [351705141, [0xa87c67, 0xc39a7e, null, 'row', { 0: 'wwwdwww', 1: 'wwww', 2: 'wwdwwww', 3: 'www' }]],
  [217839593, [0xca987d, 0xdfba9c, 0x745a57, 'row', { 2: 'wwbw', 3: 'bbw', 4: 'wbbw', 5: 'bw', 6: 'wwdww' }]],
  // Tamanyan's main building, the tall campus block and the end at Charents.
  [
    31868913,
    [
      0xe59879,
      0x786d62,
      null,
      'economics',
      {
        0: 2,
        1: 7,
        2: 1,
        3: 1,
        4: 1,
        5: 1,
        6: 1,
        7: 1,
        8: 1,
        9: 7,
        11: 1,
        12: 1,
        13: 1,
        15: 9,
        16: 1,
        17: 1,
        18: 1,
        19: 1,
        20: 11,
        21: 1,
        22: 1,
        23: 1,
        24: 1,
      },
    ],
  ],
  [424300713, [0xc3ac9c, 0xe2cdb3, null, 'ribbon', { 0: 14, 1: 5, 2: 14, 3: 5 }]],
  [173929679, [0x987464, 0xc5a68a, 0x685d57, 'row', { 0: 'wwwdwww', 1: 'www', 2: 'wwwwwww', 3: 'www' }]],
  [424300714, [0xbb876e, 0xd6b599, 0x917968, 'row', { 0: 'wwwwww', 1: 'wdw', 3: 'wwbwww', 4: 'wwww' }]],
  [492123869, [0xc29474, 0xd2af9a, 0x67524c, 'row', { 0: 'www', 1: 'wwwwdwwww', 2: 'ww', 3: 'wwwwwwwww' }]],
  [
    31868912,
    [
      0xd19c76,
      0xe4b383,
      null,
      'charentsCorner',
      { 0: 4, 1: 3, 3: 2, 5: 4, 7: 4, 9: 7, 11: 21, 12: 4, 13: 19, 14: 3, 15: 3, 16: 1, 17: 5, 19: 15 },
    ],
  ],
])

export function nalHouse({ id, pts, profile: p, h }) {
  const row = nalbandyanHomes.get(id)
  if (!row) return
  const [wall, trim, roof, type, normal] = row
  let faces = normal
  if (id === 218703447 && p.front === 3) faces = { 0: 'www', 3: 'wdww' }
  if (id === 32805590 && pts.length === 8) faces = { 0: 8, 2: 2, 4: 6, 5: 4, 6: 15, 7: 4 }
  if (id === 473409342 && pts.length === 4) faces = { 2: 'wwww' }
  if (id === 472039867 && pts.length === 3) faces = { 0: 'www', 2: 'wbww' }
  return {
    id,
    wall,
    trim,
    roof,
    type,
    faces,
    floors: p.floors || Math.max(1, Math.round(h / 3.36)),
    front: p.front,
    pin: p.pin ? (p.sign === 1 ? p.pin / 100 : 1 - p.pin / 100) : null,
    residential: p.use === 'apartments',
  }
}

export function nalFace(q, k) {
  const pattern = q.faces[k]
  if (!pattern) return
  return {
    ...q,
    k,
    pattern,
    primary: k === q.front,
    bays: typeof pattern === 'number' ? pattern : pattern.length,
    style: 'nalbandyan',
    prospect: true,
  }
}
