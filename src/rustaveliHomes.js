import vardanantsDoors from './vardanantsDoors.json' with { type: 'json' }
import charentsDoors from './charentsDoors.json' with { type: 'json' }
import oldKond from './kondDoors.json' with { type: 'json' }
// Estimated elevations by OSM way and wall index. Read each run from the lane,
// left to right. Dots leave shared sections of a wall blind. g is a yard gate,
// d a narrow door, a a stone arch. w window, s shutters, i bars, f flower box.
// The fourth field selects a timber gallery on the upper storey, if present.
const finishes = {
  sand: [0xd2b597, 0x978c80, 0x3d776d, 24],
  ochre: [0xd2a573, 0x9d5341, 0x743e2a, 23],
  lime: [0xe0d6bf, 0x9f9b92, 0x50868a, 24],
  clay: [0xbe8e70, 0x774939, 0x675145, 23],
  ash: [0xb7aca2, 0x6d7479, 0x446073, 22],
  rose: [0xc68d7d, 0x875040, 0x6b3935, 22],
  gray: [0xa59686, 0x908d82, 0x664738, 22],
  blue: [0xa3b9b6, 0x764336, 0x384c50, 24],
  honey: [0xe1c796, 0x977366, 0x8a3d2b, 24],
  brick: [0xba8160, 0x79736c, 0x446451, 23],
  school: [0xc4aa8a, 0x79453b, 0x5c6b6b, 24],
}
// Paronyan panorama looking towards the two-storey shop.
export const rustaveliShop = 991108742
export const rustaveliSchool = 218665875
const plans = [
  // Rustaveli from the former mosque north to the bend below the school.
  [566267099, 'sand', { 0: 'w...', 1: 'iw', 2: 'sdif' }, 2],
  [566267105, 'brick', { 1: 'gif', 2: 'wi.' }],
  [566267100, 'gray', { 1: 'w.', 2: 'ii', 3: 'a.', 4: 'w' }],
  [991108708, 'lime', { 1: 'i..', 2: 'd', 3: 'iwi' }],
  [566267103, 'ochre', { 0: 'swi', 1: 'dw', 3: 'wf' }, 1],
  [991664974, 'blue', { 0: 'ig', 1: 's...', 3: 'wiwi' }],
  [566267104, 'rose', { 0: 'i...', 3: 'fd' }],
  [470392555, 'clay', { 3: 'aw', 4: 'w.', 6: 'ii', 8: 'i', 12: 'ws' }],
  [470392551, 'sand', { 0: '..w', 1: 'fww', 2: 'igs', 3: 'i..' }],
  [566267102, 'lime', { 1: 'aif', 2: 'wi', 3: 'sf.' }],
  [749052338, 'ash', { 2: 'ww', 3: 'dii' }],
  [749052339, 'brick', { 0: 'wgf', 1: 'i.iwi', 2: 'ws..', 3: 'w....' }],
  [566150303, 'honey', { 0: 'ww', 1: 'ii', 5: 'f', 6: 'fds', 7: 'wssiw', 8: '.is' }],
  [571300189, 'rose', { 0: '...i.', 2: 'wf', 3: 'wgs', 4: 'w', 6: 'i', 8: 'wwi', 9: 's..' }],
  [991108752, 'gray', { 2: 'sdi', 7: 'i' }],
  [991664982, 'blue', { 1: 'ifgw' }],
  // School yard. The portico faces the long eastern opening in the plot.
  [
    rustaveliSchool,
    'school',
    {
      0: 'w.wwww.w',
      1: 'www',
      3: 'wwwww.w',
      5: 'wwdww',
      7: 'wwwww.wwwww',
      8: 'w.wwww.w',
      10: 'www',
      11: 'wwww',
      12: 'wwwww',
      13: 'ww',
      14: 'ww.ww.ww',
      15: 'ww',
      16: 'wwwww',
      17: 'wwww',
      18: 'www',
    },
  ],
  [566150308, 'sand', { 0: 'w...', 3: 'i', 5: 'di' }],
  [566271996, 'ash', { 0: 'iw', 1: 'as', 3: '.iw' }],
  [566271998, 'clay', { 1: 'w', 3: 'd', 5: 'i', 7: 'ff', 8: 's', 9: 'wi', 10: 'i', 11: '..is' }],
  [566272000, 'lime', { 0: 'iff', 1: 'g', 4: 'iwi', 5: '.wf', 7: 'iiw' }, 0],
  [991108738, 'blue', { 0: 'wfw', 1: 'dw', 2: '.i.', 3: 'sf' }],
  [rustaveliShop, 'ash', { 0: 'wwi', 1: 'sw', 2: 'ww', 4: 'w', 6: 'iiw', 7: 'wfi', 8: 'iigfs' }],
  [991108749, 'rose', { 0: 'd', 1: 'fw', 2: 'iws', 7: 'wffw' }, 7],
  [991108751, 'sand', { 0: 'd.', 2: 'iwi' }],
  [563581288, 'clay', { 0: '.ww', 1: 'igfii', 2: 'swf', 3: 'iwii.' }],
  [470392549, 'blue', { 0: 'i.i', 4: 'iafs', 5: 'iww' }, 4],
  [
    563581286,
    'honey',
    {
      0: '.iw..',
      1: '.iwsfwwiwssfw',
      2: 'swf',
      4: 'w.',
      7: 'di',
      9: 'w',
      10: 'iwiw',
      11: 'wf',
      12: '.....iwfwwiwwis.',
      14: 'w..',
    },
    10,
  ],
  [470392553, 'ochre', { 2: 'sw', 3: 'gi' }, 3],
  [1193351291, 'sand', { 0: '...i', 1: 'sdf', 2: 'iwiw' }],
  [470392545, 'rose', { 5: 'wis', 6: 'ifgii', 7: 'iww' }],
  [470392546, 'lime', { 2: 'w', 4: 'wiif', 5: 'swi', 6: 'ffiwais' }],
  [566267106, 'ash', { 0: 'dw', 3: 'ww' }],
  [470392557, 'clay', { 2: 'gfi' }],
  [473595991, 'ochre', { 0: 'id', 1: 'iswwf', 2: 'iw', 3: 'wi...i' }, 1],
  [566267093, 'blue', { 0: 'fw..', 1: 'wfgs', 3: 'swwi' }],
  [566271991, 'sand', { 0: 'isa' }],
  [473595990, 'clay', { 0: 's', 2: 'i', 5: 'gw', 6: '...w' }],
  [470392561, 'brick', { 0: '.iiwi', 2: 'wiwsf', 3: 'wi', 4: 'w', 6: 'is', 7: 'if', 8: 'diw' }],
  [470392563, 'gray', { 0: 'iwi', 2: 'i', 3: 'd', 4: 'sww.', 5: 'ii', 11: 'iwf' }],
  [566267095, 'lime', { 0: 'ws', 1: 'i', 2: 'w', 3: 'fwiis', 4: 'iafw', 6: 'wii' }, 3],
  [991108746, 'ash', { 0: 'i....', 2: 'ww', 3: 'i', 4: 'w', 7: 'id' }],
  [470392559, 'sand', { 1: '.w', 2: 'i......', 3: 'sgi' }],
  [991108750, 'blue', { 2: 'ii', 3: 'fdi' }],
  [470392541, 'honey', { 1: 'sifw', 2: 'ii', 3: 'fawi' }],
  // Hilltop end, then the small parcels east of the junction.
  [1195289134, 'lime', { 0: 'sfigw', 1: '....wi', 2: 'iw', 3: 's', 4: 'fw', 5: 'iwws' }, 0],
  [991664985, 'clay', { 1: 'df', 3: 'wi', 4: 'i', 8: 's', 10: 'w', 12: 'w', 14: 'i', 16: 'fwi', 17: 'w' }],
  [566294173, 'rose', { 0: 'fwi', 1: 'if', 2: 'swi', 3: '.iw', 4: 'iwiawsf', 5: 's' }, 4],
  [1195289133, 'brick', { 1: 'wfgw', 3: 'swws' }],
  [1195289132, 'honey', { 0: 'i....', 1: 'iidsf', 3: 'fwwi', 5: 'w' }, 3],
  [1195289124, 'gray', { 0: 's', 1: 'wgsi', 3: 'fi', 4: 'iw', 6: 'ww', 7: 'iwi', 8: 'fw', 9: 'sw' }],
  [
    566294172,
    'ochre',
    {
      1: 'sgfii',
      2: 'i',
      4: 'fw',
      5: 'ii',
      7: 'si',
      8: 'wiii',
      9: 'wf',
      10: 'wf',
      11: 'wwsf',
      13: 'i',
      14: 'w',
    },
    1,
  ],
  [991108748, 'lime', { 1: 'w', 3: 'd' }],
  [1195289144, 'brick', { 0: 'w', 2: 'ii', 3: 'sifasi', 4: 'fiws' }],
  [991664984, 'blue', { 1: 'iw', 2: 'fw', 3: 'id' }],
  [1193351265, 'ash', { 0: 'fwi', 1: 'wi', 3: 'gs' }],
  [991664983, 'sand', { 0: 'sid', 2: 'wwi', 3: '..i' }, 0],
  [991664986, 'ochre', { 0: 'gf', 3: 'iwf' }],
  [566272009, 'lime', { 0: 'wfi', 3: 'isaw' }, 3],
  [991665012, 'rose', { 0: 'ii', 1: 'wfiw', 2: 'wf', 3: 'gsfi' }],
  [991665013, 'brick', { 0: 'wdi', 1: 'i', 4: '.fwi' }],
  [566267097, 'lime', { 1: 'if', 2: 'sw', 3: 'ffs', 4: 'di' }, 3],
  [566267098, 'sand', { 0: 'wii...', 4: 'fig', 5: '..i' }],
  [470280088, 'ochre', { 1: 'ia', 2: 'w', 3: 'fws', 7: 'siwwi', 8: 'wf', 9: 's' }, 3],
  [470280089, 'gray', { 0: 'swfw', 1: 'i', 2: 'w', 7: 'wigs' }, 7],
  [1195289042, 'rose', { 0: 'wfwwiwi', 1: 'iw', 2: 'isfgiiws', 3: 'ss' }],
  [566267091, 'ash', { 0: 'iwi', 1: 'sfww', 2: 'siw', 3: 'wf', 4: 'afi' }, 4],
  // Kond 1st Street from the north fork to the inner court.
  [566150284, 'honey', { 0: 'wfw', 1: 'iswwi', 2: 'swi', 3: 'iafsi' }, 3],
  [566141495, 'sand', { 0: 'swiwf', 1: 'i..', 3: 'wgw' }],
  [566141497, 'rose', { 0: '.....w', 1: 'iwwfs', 2: 'wfiwiw', 3: 'fsdiw' }, 1],
  [566141499, 'brick', { 1: 'fw', 2: 's', 3: 'wsi', 4: '....i', 5: 'igf', 6: 'i', 7: 'fw' }],
  [566141500, 'blue', { 0: 'iwffws', 1: 'ifwi', 3: 'isaf' }, 3],
  [424289189, 'gray', { 0: 'iw', 1: 's', 2: 'fd', 3: 'iwi', 8: '.iwfs' }],
  [424289180, 'lime', { 0: 'swfiws', 2: 'wi', 3: 'w', 4: 'iwfs', 5: 'iigsi' }, 5],
  [
    424289186,
    'honey',
    { 0: 'iwafw', 1: 'iwfii', 2: 'si', 3: 'wfws', 4: 'wfiw', 5: 'iwiwi', 6: 'i', 7: 'swfwi' },
    0,
  ],
  [424289183, 'ash', { 0: 'wifs', 2: 'w', 3: 's', 8: '.ii.', 14: '.idw', 15: 'wwis' }, 0],
  [424289194, 'ochre', { 0: 'ifsw', 1: '.swi', 2: 'gf', 3: 'ii', 4: 'wwf', 5: '.....w' }, 4],
  [424289187, 'rose', { 0: 'isfwi', 3: 'iaf' }, 0],
  [424289179, 'sand', { 0: 'isgw', 1: 'siwf', 3: 'iwis' }, 0],
  [424289190, 'gray', { 0: '.....i', 1: 'fw', 3: 's', 5: 'w', 9: 'wfdii' }],
  [424289193, 'lime', { 2: 'swi', 4: 'ifi', 5: 'wfw', 7: 'ii', 8: 'giws' }, 8],
]
export const rustaveliHomes = new Map(plans.map((row) => makePlan(row)))
export const kondHomes = new Map(oldKond.map((row) => makePlan(row)))
export const charentsCottages = new Map(charentsDoors.map((row) => makePlan(row, true)))
export const vardanantsCottages = new Map(vardanantsDoors.map((row) => makePlan(row, true)))
function makePlan([id, tone, faces, gallery, approach, pocket], ironwork = false) {
  const [wall, roof, trim, material] = finishes[tone]
  const front = Number(Object.keys(faces).find((k) => /[gda]/.test(faces[k])))
  return [
    id,
    {
      id,
      wall,
      roof,
      trim,
      material,
      faces,
      gallery,
      ironwork,
      front,
      approach,
      pocket,
      school: id === rustaveliSchool,
    },
  ]
}
export function kondVisit(id) {
  const house = kondHomes.get(id) || charentsCottages.get(id) || vardanantsCottages.get(id)
  const path = house?.approach
  if (!path) return
  const [yaw, ...points] = path
  const walk = points.map(([x, z]) => ({ x: x - 6000, z: z + 3000 }))
  const end = walk.at(-1)
  Object.assign(end, { yaw, pitch: 0.09, visit: true })
  const site = { id, ...end, curb: walk[0], walk }
  const { pocket } = house
  if (pocket) {
    const a = walk[pocket],
      next = walk[pocket + 1]
    site.lookout = { ...a, yaw: Math.atan2(next.x - a.x, a.z - next.z), pitch: 0.075, visit: true }
    site.tour = 'Walk to the gate'
    site.guide = 'Follow the gold line down the lane · Watch for traffic'
  }
  return site
}
export function rustaveliHouse({ id, profile, h }) {
  const plan =
    rustaveliHomes.get(id) || kondHomes.get(id) || charentsCottages.get(id) || vardanantsCottages.get(id)
  if (!plan) return
  return { ...plan, floors: profile.floors || Math.max(1, Math.round(h / 3.4)) }
}
export function rustaveliFace(plan, k) {
  const pattern = plan.faces[k]
  if (!pattern) return
  return {
    ...plan,
    pattern,
    primary: k === plan.front,
    bays: pattern.length,
    style: 'rustaveli',
    gallery: k === plan.gallery,
    prospect: true,
  }
}
// Move an inferred map marker to the real position of the drawn threshold.
export function markRustaveliDoor(b) {
  const q =
      rustaveliHomes.get(b.id) ||
      kondHomes.get(b.id) ||
      charentsCottages.get(b.id) ||
      vardanantsCottages.get(b.id),
    p = b.profile
  if (!q || p.pin || !Number.isInteger(q.front)) return
  const pts = b.pts,
    a = pts[q.front],
    d = pts[(q.front + 1) % pts.length],
    line = q.faces[q.front]
  const f = (line.search(/[gda]/) + 0.5) / line.length,
    t = p.sign === 1 ? f : 1 - f
  const dx = d.x - a.x,
    dz = d.z - a.z,
    w = Math.hypot(dx, dz)
  p.gate = { x: a.x + dx * t, z: a.z + dz * t, nx: (-p.sign * dz) / w, nz: (p.sign * dx) / w }
}
