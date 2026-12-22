// Individual OSM building IDs. Split polygons share an elevation design,
// while the renderer measures each wall, door and level count separately.
// Finishes and window rhythms are estimates, not address survey data.
export const innerHomes = new Map()
function row(style, wall, spacing, ...ids) {
  for (const id of ids) innerHomes.set(id, { style, wall, spacing })
}
// Byron 1 to 12, including the successive long fronts towards the park.
row('officeCourt', 0xb4967e, 3.439, 49773092)
row('loggia', 0xcda089, 3.711, 49773090)
row('offWhite', 0xe0c4a5, 3.403, 49773093)
row('corbel', 0xc48872, 3.57, 32850020)
row('rose', 0xd6ac96, 3.52, 137193598)
row('veranda', 0xc59177, 3.741, 820109584)
row('parkBay', 0xc49481, 3.694, 820109583)
row('parkBay', 0xc19884, 3.69, 820109582)
// Aghayan and Avag Petrosyan. Two different high-rise outlines at 7 and 9.
row('slabs', 0xcbb6aa, 3.222, 217630854)
row('cliff', 0xcba78e, 3.623, 32861137)
row('courtyard', 0xa37561, 3.22, 437907796)
row('corbel', 0xc68766, 3.49, 217834436, 627503891)
row('officeCourt', 0xd2ac87, 3.624, 133153012, 133153019, 819514683)
row('kochar', 0xd1a486, 3.79, 627503892)
row('rose', 0xdca088, 3.506, 31859032)
row('basalt', 0x976f62, 3.441, 217834441)
row('loggia', 0xbd9181, 3.66, 636293806)
// Tpagrichner 3–17, one- and two-storey yards behind 8, then the lanes.
row('corbel', 0xc39078, 3.613, 217834737)
row('rose', 0xd09b81, 3.527, 217841331)
row('veranda', 0xaa7969, 3.565, 217834738, 31857027)
row('courtyard', 0xaa8170, 3.144, 1013489459, 1013489461, 1046200655)
row('workshop', 0x8f7664, 3.095, 1013489460)
row('parkBay', 0xb58876, 3.754, 217810461)
row('corbel', 0xb38d77, 3.722, 822248867)
row('veranda', 0x996e5c, 3.539, 32861164)
row('loggia', 0xb67d65, 3.532, 217810436)
row('offWhite', 0xd4ab94, 3.415, 1015155518)
row('rose', 0xb58870, 3.735, 223131989)
row('cliff', 0xc1937d, 3.871, 217810437)
row('basalt', 0x986d5c, 3.428, 348807976)
row('kiosk', 0xbf9868, 3.352, 1263318559)
row('officeCourt', 0xd79975, 3.72, 32861153)
row('corbel', 0xb28570, 3.632, 32861167)
row('courtyard', 0x936b56, 3.403, 379811842, 1052397151)
row('veranda', 0xbf957b, 3.431, 412954284, 678730202)
row('courtyard', 0x966d55, 3.199, 292348366, 1091777418, 1015338616)
// Melik-Adamyan, Petros Adamyan, then the low buildings of Firdusi.
row('officeCourt', 0xc78063, 3.333, 31663182, 82681471)
row('studio', 0xd5ab95, 3.249, 365067245, 365067246)
row('basalt', 0x997764, 3.519, 536069508)
row('officeCourt', 0xc59075, 3.766, 31621516)
row('veranda', 0xb5856e, 3.629, 380633462)
row('workshop', 0x82665b, 3.538, 487458177, 798875220, 1046200649)
row('courtyard', 0xb48c73, 3.312, 798875218, 1015161785, 1015161786, 1046200648)
row('courtyard', 0x9d7258, 3.163, 1015161789, 1046200645, 1046200646, 1046200647)
row('courtyard', 0x9a735f, 3.345, 133270771, 566063298, 566063301, 1005602940)
row('kiosk', 0xb68866, 3.473, 997873246)
row('workshop', 0x907564, 3.276, 762836790, 1005602938, 1005602941, 1005602945)
row('courtyard', 0xb4957c, 3.147, 1005602942, 1005602943, 1005602944, 1005602946)
// Northern Avenue 12/1, Ter-Grigorian and Khoren Abrahamyan.
row('studio', 0xe5c19f, 3.603, 1332572833)
row('veranda', 0xb68675, 3.542, 168367678)
row('kochar', 0xd4ba9c, 3.732, 82550749)
row('loggia', 0xb98772, 3.57, 82550791)
row('officeCourt', 0xd19970, 3.431, 663858885)

export function innerHouse(id, p, h) {
  const d = innerHomes.get(id)
  if (!d) return null
  return {
    ...d,
    id,
    residential: p.use === 'apartments' || p.use === 'house' || p.use === 'yes',
    floors: p.floors || Math.max(1, Math.round(h / 3.52)),
    pin: p.pin ? (p.sign === 1 ? p.pin / 100 : 1 - p.pin / 100) : null,
  }
}

// Street-side viewpoints for address searches. Preserve the original door
// and keep directions to the nearest road separate from the camera target.
const views = [
  [32850020, 200.93, -152.06, 191.25, -135.95, 0.16],
  [820109582, 252.81, -243.01, 268.75, -233.05, 0.21],
  [820109583, 249.96, -193.45, 266, -183.65, 0.21],
  [31857027, 375.85, 752.91, 381.9, 737.85, 0.18],
  [217810461, 386.62, 771.44, 406.85, 770.5, 0.26],
  [32861137, 394.4, -107.44, 415.65, -88.45, 0.33],
  [31621516, -249.91, 1032.81, -260.5, 1038.45, 0.22],
  [31663182, -29.71, 902.23, -17.3, 913.1, 0.17],
  [365067246, 0.83, 865.61, 14.25, 877.6, 0.27],
  [82550749, -802.35, 447.26, -789.75, 428.2, 0.35],
  [217810437, 393, 596.8, 378.6, 575.75, 0.36],
  [133270771, 157.92, 1097.69, 160.15, 1104.85, 0.09],
]
export function addressViews(east, south) {
  return views.map(([id, x, z, tx, tz, pitch]) => {
    const look = { x: east + x, z: south + z, yaw: Math.atan2(tx - x, z - tz), pitch, visit: true }
    return { id, ...look, walk: [look] }
  })
}
