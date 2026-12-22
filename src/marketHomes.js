// Frontage studies around the market. IDs, frontage direction, uses and
// extents are from the map. Bay spacing and stone colours are art direction.
// Each return sequence follows the long, often occupied courtyard side.
const rows = [
  // Hanrapetutyan. 58 and its two separate wings already use aramPlan.
  [216061424, 0xbe866a, 0xefd7bc, 'lpwtwpl', 3, 'plwwplwws'],
  [218754250, 0xc39077, 0xf1cfb4, 'btwwtbb', 2, 'wwit'],
  [376641896, 0xb48165, 0xe7c7ab, 'biwiw', 2, 'wswi'],
  [376641897, 0xbd9a83, 0xf5dbc1, 'plw', 2, 'pwsiw'],
  [376641898, 0x907266, 0xb79d87, 'bw', 1],
  // Vardanants 10, 14, 16 and the stepped block at the Cinema House.
  [217841332, 0xc3ac94, 0xf5e5cb, 'tiwwiwswiit', 6, 'ppiwwswwillwi'],
  [217841329, 0xc98e78, 0xebc5aa, 'iwiwwswiwi', 5, 'lwwwppswipp'],
  [98621068, 0xca9b7f, 0xe9c2a2, 'bwiwswwsiwwib', 4, 'pplwwiswwlp'],
  [543786729, 0xb79985, 0xe5c29e, 'b', 0],
  [472676589, 0xcb9576, 0xeac4a1, 't', 0, 'wttw'],
  [472676587, 0xc08e79, 0xecd5be, 'lppwpl', 2, 'lpwswpl'],
  [17854705, 0xa87462, 0xf3c4a3, 'ttswb', 2, 'wtiw'],
  [82683526, 0xd2a48e, 0xead1bb, 'btwsttb', 3, 'wtiiw'],
  [82683581, 0xb68473, 0xf4d2aa, 'tb', 1, 'bitwsiwwib'],
  [1046200657, 0x99786b, 0xd7ad93, 'ib', 1],
  [472698226, 0xc39277, 0xeec6a9, 'bpwillsiwwislliwpb', 6, 'pwilswwpi'],
  [472698241, 0xb5856f, 0xe2ccae, 'bbw', 1],
  [472698243, 0xb68775, 0xe8c9a3, 'wb', 0],
  // Khanjyan frontage. Shop signs use the separately mapped outward normals.
  [1005602958, 0xb17a66, 0xe2c3a4, 'sii', 0, 'llpswwi'],
  [225477503, 0xd6b199, 0xe9d3b8, 'ibtwwswibi', 5, 'wpsiw'],
  [472698225, 0xb68b7b, 0xe0d5c8, 'bttl', 1, 'tltwt'],
  [472698228, 0xd2ac91, 0xe9cdb4, 'bttibwstwibttb', 6, 'twwti'],
  [1046200654, 0xb17357, 0xffd1a4, 'bb', 1],
  [1005602959, 0xa3755b, 0xd8b68f, 'bwwb', 1],
  [1230739306, 0xa08675, 0xc4b8b0, 'b', 0],
  // Across Buzand, back walls of the school and Tchaikovsky side streets.
  [223131988, 0xb68068, 0xeec59c, 'llwsiwwiww', 3, 'ppwwis'],
  [133270768, 0xb18a78, 0xddc2ae, 'pplwsiwwippl', 4, 'lplwwswwlp'],
  [1046200653, 0xdfb490, 0xf5dcc1, 'wwb', 2],
  [31728628, 0xc99b82, 0xf3d2a6, 'twwtwwtsswtwwtwwt', 7, 'twwwt'],
  [1005602960, 0xac7d64, 0xe3bca4, 'wiiw', 0, 'wsi'],
  [1015255222, 0xc8a893, 0xf0d5b5, 'wi', 0],
  [1015255221, 0xbd876b, 0xf1c9af, 'iw', 1],
  [1455272710, 0x8b6d5f, 0xbca086, 'w', 0],
  [1448479302, 0x917f74, 0xb8a09a, 'w', 0],
  // Single-storey workshops, ticket windows and garages.
  [485551782, 0xac6951, 0xe5bb9a, 'bbbb', 1, 'wwbw'],
  [1302423861, 0x997761, 0x958375, 'b', 0],
  [1302423850, 0x967865, 0xe1c09d, 'w', 0],
  [1302423864, 0x805d4c, 0xbea585, 'b', 0],
  [1302423872, 0xb59075, 0xe0c9ab, 'bwwbwwb', 3],
  [1302423812, 0xb98368, 0xd4af98, 'bwb', 1],
  [1302423811, 0xba9479, 0xe5c9a2, 'bwi', 0],
  [1302423866, 0xbda18d, 0xe8d2bc, 'bb', 1],
  [1302423865, 0xb78467, 0xf7d4ac, 'biwib', 2],
  [1379363220, 0x806655, 0xd1b397, 'w', 0],
]
export const marketHomes = new Map(
  rows.map(([id, wall, trim, rhythm, door, returnBays]) => [
    id,
    { id, wall, trim, rhythm, door, returnBays, market: true },
  ]),
)
// Garage blocks have no apartment bays. The two north-facing rows also
// get handles, crossbars and canopies in the close-up courtyard model.
export const marketGarages = new Map([
  [1263560367, 0x8e7163],
  [1518984712, 0x927460],
  [1015255223, 0x8a857c],
  [1379363218, 0x9b7560],
])
export function rollingDoors(id, w, ground, top, add) {
  if (w < 2.58) return
  const n = Math.max(1, Math.round(w / 3.35)),
    step = w / n,
    h = Math.min(2.65, top - ground - 0.22)
  for (let k = 0; k < n; k++) {
    const x = (k + 0.5) * step - w * 0.5
    add(
      x,
      ground + h / 2,
      0.059,
      step - 0.143,
      h,
      0.127,
      [0x495359, 0x4d635f, 0x72453a, 0x907664][(id + k) % 4],
    )
    add(x, ground + h / 2, 0.139, 0.039, h, 0.057, 0x3e3933)
    add(x, ground + h + 0.015, 0.177, step, 0.106, 0.483, 0x504b44)
  }
}
