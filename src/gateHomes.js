// Per-footprint treatments for narrow lanes and their cross streets, including the
// uphill continuation beyond Kentron. Street and door data stay with the map.
export const gateHomes = new Map()
function block(id, style, wall, spacing, offset) {
  gateHomes.set(id, { style, wall, spacing, offset })
}
const gate = (id, wall, spacing, offset, iron, roof, detail) => {
  gateHomes.set(id, { style: 'ironGate', wall, spacing, offset, iron, roof, detail })
}
// The low row from the Baghramyan bend to the cafés.
gate(133270757, 0xb79b82, 3.49, 0.72, 0x605448, 0x817b73, 'yard')
gate(810024827, 0x9f9588, 3.04, 0.15, 0x553d35, 0x984032, 'porch')
gate(810024833, 0xb7a08e, 3.58, 0.76, 0x4a514e, 0x9f6658, 'balcony')
block(82681453, 'cliff', 0xb9a590, 3.6)
gate(608374225, 0x8e8380, 3.92, 0.8, 0x4d3934, 0x965148, 'porch')
gate(608374226, 0xb8afa5, 3.24, 0.18, 0x2d4140, 0x807d79, 'pipes')
gate(608374227, 0xb69c88, 3.53, 0.27, 0x65352e, 0x9a4031, 'balcony')
gate(608374228, 0xa89f95, 3.05, 0.65, 0x545254, 0x745f55, 'porch')
gate(608374229, 0x968c82, 3.54, 0.48, 0x524245, 0x7e3d32, 'pipes')
block(1123591363, 'kiosk', 0x9d7965, 3.43)
gate(476156772, 0xbeb4a1, 3.25, 0.21, 0x454343, 0x92554a, 'balcony')
gate(476156771, 0x9f9b8e, 3.89, 0.55, 0x573f36, 0x887970, 'pipes')
gate(476156770, 0xc1b8a7, 3.32, 0.32, 0x42413e, 0x913c2a, 'porch')
// Turn uphill past the snaking lane to Antarayin.
gate(476156768, 0xb9a08c, 3.11, 0.24, 0x364048, 0x80382a, 'yard')
gate(476156769, 0xaea092, 3.33, 0.35, 0x684238, 0x8d7764, 'balcony')
gate(666524339, 0xd2b49f, 3.18, 0.75, 0x4d423a, 0x9c5842, 'porch')
gate(1337819855, 0xa69786, 3.24, 0.18, 0x65594e, 0x68473a, 'pipes')
block(467718243, 'veranda', 0x9a857a, 3.162)
gate(666524341, 0xbf9e8d, 3.28, 0.25, 0x383434, 0x944633, 'balcony')
block(168360058, 'loggia', 0xd5b49c, 3.76)
block(168360012, 'cliff', 0xd2b59c, 3.52)
block(168360023, 'cliff', 0xc6a38b, 3.45)
block(530859285, 'studio', 0xb6896f, 3.64)
gate(168360041, 0xb59d8e, 3.34, 0.18, 0x5e382e, 0x714436, 'balcony')
gate(168360013, 0xc7b9a4, 3.49, 0.59, 0x43484b, 0x97523a, 'porch')
block(168360065, 'parkBay', 0xcebda9, 3.64)
// Sose and its second lane
block(82681447, 'bayTower', 0xd8bba0, 3.77)
block(82681476, 'bayTower', 0xc5a48a, 3.77)
block(117953326, 'cliff', 0xb89d87, 3.33)
block(82681464, 'cliff', 0xc3a897, 3.37)
block(82681401, 'cliff', 0xc6b1a0, 3.33)
block(168361977, 'terraces', 0xba8976, 3.55)
block(168360099, 'parkBay', 0xd4b599, 3.9)
block(168360101, 'parkBay', 0xc8a990, 3.88)
block(82681480, 'loggia', 0xb59480, 3.37)
block(666524367, 'slabs', 0xd9af8c, 3.15)
block(241010095, 'officeCourt', 0x9b8270, 3.24)
block(449287779, 'workshop', 0x8f807b, 3.72)
block(168360042, 'workshop', 0x928780, 3.32)
block(168360028, 'workshop', 0xab9891, 4.45)
gate(1002676375, 0xbfa496, 3.14, 0.7, 0x42504a, 0x905041, 'pipes')
gate(443478741, 0xad8d77, 3.45, 0.2, 0x654131, 0x884537, 'porch')
gate(464439570, 0xb89984, 3.18, 0.53, 0x5a4841, 0x756052, 'yard')
gate(464415820, 0x9b9082, 3.19, 0.53, 0x4e433a, 0x75594d, 'yard')
gate(467636740, 0xa29791, 3.03, 0.19, 0x525653, 0x836958, 'porch')
gate(464415821, 0xb3977c, 3.31, 0.74, 0x394744, 0x745147, 'balcony')
gate(776426846, 0x9a846e, 3.1, 0.4, 0x454137, 0x774e45, 'yard')
block(776426847, 'veranda', 0xb79b81, 3.49)
gate(776426848, 0xa69076, 3.38, 0.16, 0x514639, 0x844132, 'pipes')
gate(1002676382, 0xcba48e, 3.46, 0.8, 0x523730, 0xa6614d, 'balcony')
gate(776426849, 0xaa9890, 3.73, 0.68, 0x663e35, 0x8e5045, 'porch')
gate(776426850, 0xb59d88, 3.51, 0.34, 0x3e4343, 0x8b7765, 'yard')
gate(776426852, 0xb6a096, 3.27, 0.69, 0x414a49, 0x90695d, 'yard')
gate(776426853, 0xaf9280, 3.08, 0.25, 0x59413e, 0x975c44, 'pipes')
gate(1002676385, 0x9e8373, 3.33, 0.49, 0x55483f, 0x665c52, 'yard')
gate(1002676390, 0xa89080, 3.8, 0.79, 0x513834, 0x80402d, 'yard')
gate(764546483, 0xd4a98c, 3.46, 0.33, 0x5c4a37, 0x986452, 'porch')
gate(666524345, 0xc8a596, 3.76, 0.58, 0x4f4340, 0x815450, 'pipes')
gate(666524350, 0xb9a898, 3.27, 0.8, 0x6a4337, 0x804135, 'balcony')
block(666524356, 'veranda', 0xae8368, 3.06)
gate(666524358, 0xd6b799, 3.04, 0.23, 0x5b4a36, 0x985646, 'porch')
gate(1002676389, 0xc89875, 3.17, 0.46, 0x4c4848, 0x7e665c, 'pipes')
block(666524370, 'courtyard', 0x99897d, 3.49)
gate(1002676387, 0x95877f, 3.17, 0.62, 0x4c3533, 0x735349, 'yard')
gate(666524368, 0xab9384, 3.45, 0.51, 0x45514d, 0x814138, 'balcony')
gate(1002676404, 0x98817a, 3.56, 0.29, 0x5c403a, 0x85402f, 'yard')
block(833940455, 'veranda', 0xcb9d80, 3.98)
block(833940457, 'loggia', 0xbf9e89, 3.84)
gate(1002676406, 0x9c8b83, 3.96, 0.24, 0x4a4442, 0x736358, 'porch')
gate(168360031, 0xbda48c, 3.16, 0.23, 0x394546, 0x765145, 'yard')
gate(467584488, 0xa48c7a, 3.13, 0.78, 0x654a39, 0x814a44, 'porch')
block(168360075, 'courtyard', 0xc1a290, 3.647)
// Frik, Kozerni and the church approach
gate(471194100, 0x928073, 3.35, 0.53, 0x443a32, 0x936248, 'yard')
block(49773083, 'cliff', 0xc4a392, 3.5)
gate(1195289099, 0xb79b89, 3.08, 0.85, 0x564340, 0x813a32, 'pipes')
block(219397420, 'cliff', 0xb49080, 3.5)
block(49773082, 'screens', 0x9f8073, 3.612)
block(82683536, 'corbel', 0xb1795e, 3.424)
block(542153953, 'veranda', 0xd2ae91, 3.2)
block(471190331, 'officeCourt', 0xcd9d7c, 3.833)
block(471201614, 'studio', 0x927967, 3.84)
gate(471194099, 0xa58e80, 3.11, 0.16, 0x4e544d, 0x975041, 'balcony')
// Adjacent spurs and the small row above the gorge.
block(775356320, 'officeCourt', 0x9e8173, 3.606)
gate(463868278, 0xccaa8e, 3.384, 0.47, 0x484640, 0x784035, 'porch')
block(1372209706, 'terraces', 0xdac2a9, 3.657)
block(945981875, 'loggia', 0xd3aa8d, 3.624)
block(945981876, 'offWhite', 0xdbd0c3, 3.814)
gate(991108700, 0xa28976, 3.13, 0.38, 0x3c3836, 0x796555, 'yard')
block(991108702, 'courtyard', 0x9d8173, 3.41)
block(991108697, 'veranda', 0xbf9781, 3.24)
gate(991108698, 0x95867b, 3.97, 0.74, 0x483434, 0x7f574b, 'pipes')
block(991108699, 'veranda', 0xb69882, 3.27)
block(1237683133, 'corbel', 0xc7a58e, 3.73)
gate(462532068, 0xbd9684, 3.04, 0.57, 0x553d32, 0x874535, 'yard')

// Below the stadium, Hrant Shahinyan 2, 12 and the row from 15 to 23.
gate(333553617, 0xb38970, 3.6, 0.38, 0x435147, 0x8d5145, 'balcony')
gate(472649977, 0x997668, 3.09, 0.74, 0x463b33, 0x6d554e, 'porch')
block(520023327, 'veranda', 0xbf927d, 3.12)
gate(520023326, 0xb59382, 3.86, 0.48, 0x51433b, 0x725f52, 'pipes')
gate(520023006, 0x9b8878, 3.68, 0.29, 0x444140, 0x875851, 'porch')
block(520023005, 'courtyard', 0xbe8d74, 3.35)
gate(520023004, 0xbea593, 3.33, 0.77, 0x62483c, 0x874230, 'balcony')
// Adjacent Fizkulturnikner yards. Avoid turning one-storey homes into shops.
gate(462536495, 0xb6a095, 3.24, 0.31, 0x42484b, 0x803f39, 'yard')
gate(462532090, 0x947362, 3.56, 0.82, 0x52453c, 0x725655, 'pipes')
block(462532055, 'veranda', 0xb79e8b, 3.18)
gate(462532056, 0x948178, 3.33, 0.61, 0x614038, 0x6f645d, 'yard')
gate(809889920, 0xccad8d, 3.91, 0.24, 0x443e34, 0x82554b, 'porch')
gate(462536519, 0xa5907b, 3.63, 0.53, 0x403534, 0x935847, 'balcony')
// Amerikyan on the hillside above the interchange, including the small
// courtyard plots descending to the end of the 15/3 – 15/6 spur.
gate(825354383, 0x977c67, 3.16, 0.26, 0x373c36, 0x7a6052, 'porch')
gate(825354390, 0xaa8b7e, 3.86, 0.71, 0x573734, 0x794e42, 'pipes')
block(825354391, 'courtyard', 0x9b7364, 3.49)
gate(825354386, 0xa38b74, 3.33, 0.39, 0x554640, 0x6c5952, 'yard')
block(976043125, 'veranda', 0xb2856b, 3.72)
gate(1067604281, 0xb8a296, 3.69, 0.52, 0x5f453b, 0x8c5d47, 'balcony')
gate(825354388, 0x9f8d84, 3.06, 0.63, 0x4e514c, 0x875243, 'porch')
block(825354389, 'basalt', 0x88695b, 3.76)
gate(976043123, 0xa28679, 3.16, 0.32, 0x414547, 0x674c40, 'pipes')
gate(1067604280, 0xa7978e, 3.56, 0.6, 0x593d37, 0x795546, 'balcony')
gate(1067604279, 0xa58c7b, 3.7, 0.23, 0x534840, 0x8d4d42, 'porch')
block(825354385, 'courtyard', 0x9e745d, 3.07)
gate(825354387, 0xb59987, 3.11, 0.84, 0x343739, 0x935745, 'pipes')
gate(976043124, 0x968379, 3.56, 0.41, 0x44453e, 0x8a5443, 'balcony')
// Khorenatsi back lanes, including the swimming complex.
gate(424490257, 0xbe9885, 3.35, 0.56, 0x5c443c, 0x995744, 'balcony')
gate(993985234, 0xb1927c, 3.38, 0.22, 0x4a4542, 0x7d5244, 'yard')
gate(993985262, 0x9f8072, 3.44, 0.69, 0x543b31, 0x635251, 'pipes')
gate(993985229, 0xb89c8d, 3.55, 0.36, 0x423b38, 0x795142, 'porch')
block(948004934, 'officeCourt', 0xd6bca2, 4.16)
gate(1015161778, 0x987467, 3.74, 0.28, 0x474e4d, 0x786459, 'yard')
// The office at 91 has conflicting English and Armenian street tags.
// Keep the extract's spelling in address search and use the footprint ID.
block(133008191, 'officeCourt', 0xc89776, 3.667)
block(498373291, 'offWhite', 0xe4d1af, 3.18)
block(470280099, 'veranda', 0xb48a76, 3.654)
block(537462353, 'terraces', 0xcea789, 3.687)
gate(424581209, 0xac8c7d, 3.49, 0.73, 0x4b4946, 0x865044, 'pipes')
// Numbered pieces without an address street. Do not invent a street
// label on these plots or change where address search takes the player.
gate(470280110, 0xbd9a7a, 3.57, 0.28, 0x54413a, 0x8e5644, 'pipes')
gate(470385691, 0xad8c71, 3.62, 0.73, 0x434140, 0x7b5445, 'yard')
gate(474650510, 0x947a70, 3.15, 0.36, 0x534439, 0x764842, 'balcony')
gate(973240372, 0x967d70, 3.09, 0.58, 0x453537, 0x78655c, 'porch')
gate(991629657, 0xa58674, 3.31, 0.2, 0x494446, 0x874a41, 'porch')
gate(1186452754, 0xb1907e, 3.14, 0.51, 0x60413c, 0x7d4d41, 'balcony')
gate(1193176042, 0x9e8776, 3.41, 0.29, 0x35393c, 0x784d3f, 'yard')
block(1193176071, 'kiosk', 0x986e5e, 3.29)
gate(1193227494, 0xad8974, 3.12, 0.55, 0x484448, 0x7d635a, 'pipes')
gate(1195138068, 0xa3806b, 3.75, 0.27, 0x58463e, 0x84584e, 'yard')
gate(1195138118, 0x8e7970, 3.62, 0.76, 0x414447, 0x774835, 'porch')

// Mild-steel courtyard gates with a separate pedestrian leaf, diagonal braces,
// rain hoods, cellar grilles, exterior pipes and shallow upper galleries.
export function gateFront(q, w, h, stores, t) {
  const { block, strip, panel, sash, bar, boxOfFlowers } = t
  const { iron, detail, roof, primary, bays: n } = q
  const bay = w / n,
    levels = Math.max(1, Math.min(q.floors, Math.floor(h / 2.55))),
    dy = h / levels
  const chalk = 0xe1d8c8,
    black = 0x333133,
    pipe = 0xb88840
  strip(iron, h - 0.253, 0.105, 0.36)
  strip(roof, h - 0.093, 0.132, 0.64)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n * 0.5) * bay,
      foot = q.grade(x),
      width = Math.min(2.6, bay * 0.887)
    const head = Math.min(foot + 2.42, dy - 0.24)
    if (!(q.id === 476156770 && primary && x > 0) && !stores(x, bay * 0.451)) {
      if (primary && q.doorBay === i) {
        panel(black, x, foot - 0.13, head + 0.114, 0.065, width + 0.163)
        panel(iron, x, foot - 0.127, head, 0.09, width)
        for (let j = 0; j <= 14; j++)
          block(black, x + width * (j / 14 - 0.5), (head + foot) / 2, 0.127, 0.023, head - foot, 0.043)
        for (let j of [-1, 1]) {
          bar(black, x + width * j * 0.49, foot + 0.119, x, head - 0.18, 0.155, 0.052)
          block(black, x + width * j * 0.25, head - 0.16, 0.16, width * 0.495, 0.059, 0.066)
        }
        block(black, x, (head + foot) / 2, 0.158, 0.055, head - foot, 0.055)
        block(0xb29b76, x + 0.119, foot + 1.06, 0.197, 0.132, 0.042, 0.076)
        block(roof, x, head + 0.159, 0.28, width + 0.421, 0.103, 0.675)
        if (detail === 'porch') {
          for (let j of [-1, 1])
            block(
              iron,
              x + j * (width * 0.5 + 0.055),
              0.5 * (head + foot),
              0.766,
              0.071,
              head - foot + 0.21,
              0.071,
            )
          block(roof, x, head + 0.113, 0.58, width + 0.376, 0.094, 1.064)
          for (let j = -5; j <= 5; j++)
            block(iron, x + j * width * 0.096, head + 0.167, 0.58, 0.036, 0.047, 1.054)
        }
      } else {
        const ww = Math.min(1.69, bay * 0.59)
        const low = foot + 0.84
        sash(x, low, head, ww, iron, q.id + i)
        if (primary || detail === 'pipes') {
          for (let k = -3; k <= 3; k++)
            block(black, x + k * ww * 0.147, (low + head) / 2, 0.212, 0.028, head - low + 0.168, 0.037)
          for (let v of [low + 0.148, head - 0.173]) block(black, x, v, 0.227, ww + 0.126, 0.041, 0.044)
        }
      }
    }
    for (let j = 1; j < levels; j++) {
      const bottom = j * dy,
        project = primary && j === 1 && i === q.doorBay && detail === 'balcony'
      sash(
        x,
        bottom + (project ? 0.168 : 0.718),
        bottom + dy - 0.587,
        bay * (project ? 0.733 : 0.539),
        chalk,
        q.id + i + 7 * j,
      )
      if (project) {
        block(0xa69585, x, bottom, 0.385, bay + 0.192, 0.143, 0.944)
        for (let k = -5; k <= 5; k++)
          block(iron, x + k * bay * 0.099, bottom + 0.499, 0.848, 0.043, 0.911, 0.05)
        block(iron, x, bottom + 0.981, 0.848, bay + 0.147, 0.067, 0.076)
        boxOfFlowers(x, bottom + 1.02, bay * 0.617)
      }
      if (primary && i === n - 1 && detail === 'pipes') {
        block(chalk, x, bottom + 0.438, 0.258, 0.696, 0.487, 0.424)
        for (let k = -2; k <= 2; k++)
          block(0x7c776b, x, bottom + 0.412 + k * 0.066, 0.476, 0.478, 0.031, 0.019)
      }
    }
  }
  if (primary && w > 4) {
    let x = -w / 2 + 0.183,
      foot = q.grade(x)
    block(iron, x, (h + foot) / 2, 0.297, 0.128, h - foot, 0.125)
    for (let i = 1; i < h; i += 1.439) block(black, x, foot + i, 0.295, 0.165, 0.059, 0.163)
    if (detail === 'pipes' || detail === 'balcony') {
      block(pipe, 0, dy - 0.119, 0.33, w, 0.062, 0.08)
      block(pipe, -x, dy * 0.5, 0.33, 0.068, dy - 0.19, 0.078)
    }
  }
}
