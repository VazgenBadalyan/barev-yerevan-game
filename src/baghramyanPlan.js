// Front centres, azimuth of the wall's local X axis and street-level camera.
// Coordinates are in the map's east/south grid. A site may have its official
// or mapped entrance on another side of the block.
export const boulevardSites = [
  // key, id, English, Armenian, x, z, angle, visit x, visit z, pitch, height, aliases
  [
    'writers',
    57872897,
    'Writers’ Union',
    'Գրողների միություն',
    -164.08,
    -484.5,
    -2.17,
    -136.67,
    -503.23,
    0.221,
    12.6,
    'Writers Union|House of Writers',
  ],
  [
    'court',
    48378251,
    'Constitutional Court',
    'Սահմանադրական դատարան',
    -174.25,
    -601.2,
    0.975,
    -194.11,
    -587.73,
    0.337,
    19.73,
    'Court',
  ],
  [
    'school',
    82681427,
    'Chekhov School',
    'Չեխովի անվան դպրոց',
    -263.55,
    -694.75,
    0.649,
    -277.28,
    -676.35,
    0.314,
    15.32,
    'School 55|Chekhov School No. 55',
  ],
  [
    'architects',
    82681505,
    'Architects’ Union',
    'Ճարտարապետների միություն',
    -361,
    -676.3,
    -2.711,
    -344.93,
    -711.29,
    0.166,
    10.2,
    'Union of Architects|Architects Union',
  ],
  [
    'science',
    48378250,
    'Academy of Sciences',
    'Գիտությունների ազգային ակադեմիա',
    -541.85,
    -789.9,
    0.169,
    -547.4,
    -757.37,
    0.281,
    18.1,
    'Academy|National Academy of Sciences|NAS RA|ԳԱԱ',
  ],
  [
    'station',
    82681492,
    'Baghramyan Metro',
    'Մարշալ Բաղրամյան մետրո',
    -764.9,
    -749,
    -3.003,
    -756,
    -793,
    0.103,
    6.76,
    'Metro|Marshal Baghramyan Station|Metro station',
  ],
  [
    'campus',
    168360011,
    'American University',
    'Հայաստանի ամերիկյան համալսարան',
    -896.2,
    -893.8,
    0.087,
    -900.02,
    -849.97,
    0.384,
    28.04,
    'AUA|American University of Armenia',
  ],
].map(([key, id, name, hy, x, z, angle, u, v, pitch, height, aliases]) => ({
  key,
  id,
  name,
  hy,
  x,
  z,
  angle,
  u,
  v,
  pitch,
  height,
  aliases,
}))
export const avenueHeights = new Map([
  ...boulevardSites.map((p) => [p.id, p.height]),
  [1267676, 19],
  [82683517, 12.21],
])
export const avenueIds = new Set(avenueHeights.keys())

// Wide, clear sight lines only across courtyards and the centre of each
// approach. Existing mapped street trees are kept on either side.
function corridorList(sites) {
  return sites.map(({ x, z, u, v, key }) => {
    const length = Math.hypot(u - x, v - z)
    return {
      x,
      z,
      dx: (u - x) / length,
      dz: (v - z) / length,
      length,
      span:
        { science: 17, station: 9, school: 11, writers: 6, court: 8, architects: 8, campus: 14 }[key] ?? 4.64,
    }
  })
}
export function outsideWindows(x, z) {
  if (x > -90 || x < -1902 || z > -365 || z < -1410) return false
  for (const q of corridors) {
    const along = (x - q.x) * q.dx + (z - q.z) * q.dz
    if (along < -0.7 || along > q.length + 4.4) continue
    if (Math.abs((x - q.x) * q.dz - (z - q.z) * q.dx) < Math.max(2.8, q.span * (1 - along / (q.length + 4))))
      return true
  }
  return false
}

// Keep each building on its mapped footprint.
// Distinct bays, balconies, stone, roofline and entry treatments follow the
// street sequence. The gallery documents where these are interpretations.
const houses = [
  // OSM ID, façade style, stone, number of bays on the principal elevation,
  // visible height (optional), front wall direction (when different from OSM).
  [217848034, 'promenade', 0xead0aa, 11, 19.62, 0.99],
  [217848039, 'promenade', 0xe7c69e, 10, 22.66, 0.99],
  [133085783, 'pinkCorner', 0xe59775, 11, 18.97, -2.19],
  [479248070, 'shutters', 0xad6748, 3],
  [479248071, 'winter', 0xe2ceb1, 5],
  [82681496, 'triple', 0xcb996f, 7, 12.62, -2.22],
  [82681400, 'architect', 0xcca479, 7, 9.13, 0.97],
  [82681535, 'arcade', 0xffeac2, 9, 10.76, -2.2],
  [84790686, 'villa', 0xdda67d, 5, 5.74, 0.99],
  [82683547, 'veranda', 0xf7e4c2, 7, 9.02, -2.4],
  [82683527, 'column', 0xeed2a2, 9, 9.69, -2.51],
  [82681506, 'triple', 0xae7664, 5, 9.04, 0.883],
  [49840582, 'villa', 0xc58471, 7, 6.11, 0.79],
  [82681419, 'veranda', 0xe3bf95, 5, 9.09, 0.43],
  [82681531, 'column', 0xbf8d72, 7, 8.72, 0.24],
  [82681417, 'winter', 0xe0ab87, 10, 9.4, 0.44],
  [595140367, 'audit', 0x97908c, 3, 4.66, -2.86],
  [82681490, 'shutters', 0xd09a79, 7, 8.9],
  [82681533, 'loggia', 0xe8d3ae, 7, 8.46, 0.17],
  [57872893, 'geology', 0xc69580, 5, 15.68, 0.15],
  [57872894, 'mechanics', 0xa69a93, 5, 16.18, 0.15],
  [133270754, 'ribbon', 0xbdb8a8, 4],
  [133270760, 'ribbon', 0xd6c3b1, 4],
  [467714684, 'shutters', 0xd2b498, 7, 8.4],
  [1046105808, 'shutters', 0xb48a71, 5],
  [467716836, 'winter', 0xe3c198, 5],
  [17274381, 'gables', 0xecd1b3, 5, 10.25, 0.13],
  [557591785, 'kiosk', 0xb7b1a5, 3],
  [991084208, 'shutters', 0xb69680, 3],
  [991084209, 'winter', 0xb47950, 3],
  [82681461, 'veranda', 0xdcaf8d, 7, 9.6, 0.16],
  [476156765, 'winter', 0xc8a98f, 4],
  [476074573, 'courtHomes', 0xd8a38b, 9, 12.18],
  [734779993, 'shutters', 0xcfb39b, 4],
  [455957953, 'kiosk', 0x9ea4a3, 4],
  [1075546583, 'gables', 0xf3edd3, 3, 12.05, 0.15],
  [479233559, 'shutters', 0xaa8c6f, 3],
  [48378249, 'tower', 0xbda898, 6, 52.75],
  [168361974, 'ribbon', 0xcea984, 9, 23.3],
]
export const baghramyanHouses = new Map(
  houses.map(([id, style, wall, bays, height, angle]) => [id, { style, wall, bays, height, angle }]),
)
export function houseFace(id, primary, width, yaw) {
  const q = baghramyanHouses.get(id)
  if (!q || width < 4.7) return null
  const front =
    (q.angle == null ? primary : Math.cos(yaw + q.angle) > 0.991) ||
    (q.style === 'courtHomes' && Math.cos(yaw - 2.98) > 0.99)
  if (
    !front &&
    !(
      width > 9.6 &&
      ['tower', 'ribbon', 'promenade', 'courtHomes', 'pinkCorner', 'geology', 'mechanics'].includes(q.style)
    )
  )
    return null
  return { ...q, front }
}
export const houseViews = [
  [82681506, 'Baghramyan 12', 'Բաղրամյան 12', -229.28, -609.41, -213.8, -623.15, 0.208],
  [82681469, 'Baghramyan 33Ա', 'Բաղրամյան 33Ա', -1059.64, -827.96, -1061.75, -788.6, 0.183],
  [88568935, 'Baghramyan 53', 'Բաղրամյան 53', -1409.72, -943.62, -1443.2, -931.65, 0.556],
  [450537287, 'Baghramyan 59', 'Բաղրամյան 59', -1493.86, -1030.87, -1524.4, -993.6, 0.448],
  [480268558, 'Baghramyan 64', 'Բաղրամյան 64', -1590.32, -1052.12, -1568.15, -1080.7, 0.211],
  [117953303, 'Baghramyan 78', 'Բաղրամյան 78', -1848.15, -1312.52, -1817.55, -1353.25, 0.391],
  [133085783, 'Baghramyan 1', 'Բաղրամյան 1', -98.91, -451.3, -129.85, -429.25, 0.234],
  [217848034, 'Baghramyan 2', 'Բաղրամյան 2', -100.98, -393.32, -70.9, -413.1, 0.23],
  [82681496, 'Baghramyan 5', 'Բաղրամյան 5', -194.52, -540.99, -207.55, -531.1, 0.28],
  [82681400, 'Hakobyan House', 'Հակոբյանի տուն', -145.8, -513.77, -132.4, -522.95, 0.211],
  [82681535, 'Baghramyan 7', 'Բաղրամյան 7', -221.6, -579.96, -236.25, -569.3, 0.242],
  [82683527, 'Baghramyan 11', 'Բաղրամյան 11', -302.9, -658, -311.35, -646.45, 0.234],
  [476074573, 'Baghramyan 23', 'Բաղրամյան 23', -874.15, -781.48, -876.45, -767.4, 0.348],
  [48378249, 'Baghramyan 25', 'Բաղրամյան 25', -949.04, -825.47, -950.6, -780.5, 0.44],
]
const corridors = corridorList([
  ...boulevardSites,
  ...houseViews.map(([, , , u, v, x, z]) => ({ x, z, u, v })),
])
export function housePins(east, south) {
  return houseViews.map(([id, name, hy, x, z, tx, tz, pitch]) => {
    const at = { x: x + east, z: z + south }
    return { id, name, hy, ...at, walk: [{ ...at, yaw: Math.atan2(tx - x, z - tz), pitch, visit: true }] }
  })
}
export const scienceSteps = [-541.85, -789.9, 0.169, 31.1, 5.03, -0.52, 3.27, 26, 0.471, 0, 0]
export const schoolSteps = [-263.55, -694.75, 0.649, 9.8, 3.56, -0.32, 1.18, 9, 0.379, 0, 0]
export const courtSteps = [-174.25, -601.2, 0.975, 16, 0.62, -0.09, 1.8, 12, 0.416, 0, 0]
export const campusSteps = [-896.2, -893.8, 0.087, 26, 1.12, -0.58, 1.33, 12, 0.416, 0, 0]
export const stairs = [scienceSteps, schoolSteps, courtSteps, campusSteps]

// Plot setbacks reconstructed from the measured gap between each front wall
// and the mapped carriageway. Coordinates align the path to the entrance bay.
export const plots = [
  // number, front centre, angle, width, gate setback, gate opening, ironwork height
  ['5', -207.55, -531.1, -2.22, 20.5, 13.15, 4.1, 1.32],
  ['6', -132.4, -522.95, 0.97, 25.2, 13.82, 3.47, 1.68],
  ['7', -236.25, -569.3, -2.2, 28.9, 15.3, 4.22, 1.01],
  ['8', -166.5, -560.85, 0.99, 19.8, 6.13, 3.27, 1.19],
  ['9', -269.5, -619.3, -2.4, 28.12, 6.85, 4.26, 1.29],
  ['11', -311.35, -646.45, -2.51, 27.7, 11.94, 4.57, 1.607],
  ['12', -213.8, -623.15, 0.88, 16.7, 4.9, 3.61, 1.306],
  ['14', -236.65, -651.85, 0.79, 25.77, 8.38, 4.22, 1.18],
  ['18', -303.55, -709.1, 0.43, 16.3, 14.6, 3.84, 1.64],
  ['20', -382.35, -741.1, 0.24, 25.8, 12.98, 4.46, 1.54],
].map(([number, x, z, angle, width, depth, gap, height]) => {
  const posts = [],
    bays = []
  const n = Math.round((width - gap) / 6.82),
    span = (width - gap) / 2 / n
  for (const s of [-1, 1]) {
    for (let j = 0; j <= n; j++) {
      const u = s * (gap / 2 + j * span)
      posts.push({ u, gate: j === 0 })
      if (j < n) bays.push({ u: u + (s * span) / 2, width: span })
    }
  }
  return { number, x, z, angle, width, depth, gap, height, bays, posts }
})
export function gardenFence(plot, site, ground) {
  const fence = plot.bays.map(({ u, width }) => {
    const p = site.world(u, plot.depth)
    return { x: u, z: plot.depth, w: width / 2, d: 0.192, top: ground(p.x, p.z) + plot.height + 0.49, y: 0 }
  })
  if (plot.number === '7') {
    const bay = 29.42 / 9
    for (const j of [-1.5, -0.5, 0.5, 1.5])
      fence.push({
        x: j * bay,
        z: 2.064,
        w: 0.323,
        d: 0.28,
        y: 0,
        top: ground(site.origin.x, site.origin.z) + 10.76,
      })
  }
  return fence
}
