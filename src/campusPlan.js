import records from './campusProfiles.json' with { type: 'json' }
import { prospectKey } from './prospectPlan.js'

export function hasCampus(id, c) {
  return Object.hasOwn(records, prospectKey(id, c))
}
const treatments = {
  shops: 'store',
  yard: 'lane',
  crown: 'rose',
  classic: 'rose',
  cap: 'band',
  corner: 'bay',
  university: 'public',
  slab: 'tower',
  setback: 'rose',
}
export function fitCampus(p, id, c, pts, h) {
  if (!p || !(p.en?.startsWith('Koryun Street') || p.en === 'Mkhitar Heratsi Street')) return
  const row = records[prospectKey(id, c)]
  if (!row || pts.length !== row[4].length) return
  const [front, feature, wall, roof, sides] = row
  const material = feature === 'yard' || feature === 'shed' ? 23 : 1
  const floors = p.floors || Math.max(1, Math.round(h / 3.35))
  p.campus = {
    id,
    feature,
    kind: treatments[feature] ?? feature,
    front,
    sides,
    wall,
    roof,
    material,
    floors,
    // Koryun 1st Lane splits a single address into two rings.
    bridge: feature === 'gateway' && c[0] === 8513,
  }
}
export const campusSigns = [
  ['ՄԵՍՐՈՊ ՄԱՇՏՈՑ ՀԱՄԱԼՍԱՐԱՆ', '#523c30', '#f8dfaf'],
  ['ԿՈՐՅՈՒՆ   14', '#302f34', '#f8e3bf'],
]

// Local metre coordinates for the kerb view and a point just outside the wall.
export const campusVisits = [
  [
    'glass14',
    56071061,
    'Koryun 14',
    'Կորյունի 14',
    433,
    -578,
    460,
    -602,
    0.43,
    11,
    'Watch the blue bands as you walk west. The amber stone frame runs right around the glass, down to the shallow canopy over the entrance.',
    ['Koryun Street 14'],
  ],
  [
    'poly12',
    168360079,
    'Koryun 12/1',
    'Կորյունի 12/1',
    482,
    -554,
    500.5,
    -583,
    0.14,
    6,
    'Look up past the lower stone band. The tall windows in the middle have rounded tops, and the end bays have square heads.',
    ['Koryun Street 12/1'],
  ],
  [
    'fold19',
    98621062,
    'Koryun 19A',
    'Կորյունի 19Ա',
    561,
    -540,
    534.65,
    -513.8,
    0.296,
    11,
    'Walk sideways and watch each fold pick up a different bit of sky. Across Koryun, the glass at number 14 runs in straight horizontal bands.',
    ['Koryun Street 19A', 'Koryun 19Ա'],
  ],
  [
    'poly10',
    132952131,
    'Koryun 10',
    'Կորյունի 10',
    647,
    -448,
    669,
    -471.5,
    0.254,
    7,
    'The long college frontage follows the slope of Koryun. Look for the paired windows between the stone piers.',
    ['Koryun Street 10'],
  ],
  [
    'terrace7',
    32848411,
    'Koryun 7',
    'Կորյունի 7',
    832,
    -306,
    802.3,
    -279,
    0.303,
    9,
    'Stand across Koryun and look up at the ends of the block. The enclosed balconies sit just under the stepped roof edge.',
    ['Koryun Street 7'],
  ],
  [
    'lane5',
    463798169,
    'Koryun 5',
    'Կորյունի 5',
    891,
    -208,
    866.7,
    -196.6,
    0.211,
    8,
    'First Lane runs under the apartment windows. Go slowly through the stone arch and turn as you come out. The next house is right across the lane.',
    ['Koryun Street 5', 'Koryun arch', 'Koryun 1st lane'],
  ],
  [
    'anatomicum',
    98621061,
    'Anatomy Building',
    'Անատոմիկում',
    908,
    -210,
    906.45,
    -237.7,
    0.205,
    7,
    'Alexander Tamanyan designed this teaching building in 1927. Follow the six pale columns around the pink curve to see how the two wings meet.',
    ['Koryun 2A', 'Koryun Street 2A', 'Կորյունի 2Ա', 'Anatomicum'],
  ],
  [
    'heratsi1',
    126985326,
    'Heratsi 1',
    'Հերացի 1',
    1018,
    -316,
    981.35,
    -343.85,
    0.239,
    10,
    'The medical university laboratory stretches up Heratsi. Follow the lower panels uphill, then look at the straight row of windows above them.',
    ['Mkhitar Heratsi Street 1', 'YSMU laboratory'],
  ],
  [
    'heratsi6',
    424419106,
    'Heratsi 6',
    'Հերացի 6',
    1055,
    -397,
    1073.45,
    -379.65,
    0.214,
    6,
    'Look for the low grey building on the bend, with a row of shop windows below the upper floors. From here the street climbs toward Nork.',
    ['Mkhitar Heratsi Street 6'],
  ],
].map(([key, id, name, hy, u, v, x, z, pitch, height, caption, aliases]) => ({
  key,
  id,
  name,
  hy,
  u,
  v,
  x,
  z,
  pitch,
  height,
  caption,
  aliases,
}))

// Pull-in parking seen along office frontages. Cars and bay spacing
// are illustrative. Leave a pedestrian crossing to each door.
const forecourts = [
  // A lamp stands in the first bay.
  [460.5, -603.05, 0.4399, 5.45, [null, 4, 2, 1, 3, 5, null, null, null, 2, 0, 1, null, 5, 3]],
  [534.25, -512.9, -2.5952, 6.37, [2, 1, null, 0, null, null, 3, 1, 5, null, 4]],
  // East wall of Erebuni Plaza, with a gap below the canopy.
  [-216.7, 977.75, -1.27, 4.45, [1, 3, null, 2, 4, 1, null, null, null, 5, 0, 1, null, 2, 3]],
]
export const officeCars = []
for (const [u, v, a, d, row] of forecourts) {
  for (const [i, model] of row.entries()) {
    if (model === null) continue
    const along = (i + 0.5 - row.length / 2) * 3.03
    officeCars.push([
      u - 6000 + along * Math.cos(a) - d * Math.sin(a),
      v + 3000 + along * Math.sin(a) + d * Math.cos(a),
      -a + (i % 4 === 0 ? Math.PI : 0),
      model,
    ])
  }
}
export function paveCampus(c, x, z, radius) {
  for (const [u, v, a, d, row] of forecourts) {
    if (Math.abs(x + 6000 - u) > radius + 32 || Math.abs(z - 3000 - v) > radius + 32) continue
    c.save()
    c.translate(u - 6000, v + 3000)
    c.rotate(a)
    const half = (row.length * 3.03) / 2
    c.fillStyle = '#837e77'
    c.fillRect(-half - 0.51, d - 2.67, half * 2 + 1.02, 6.16)
    c.fillStyle = '#cec6ad'
    for (let i = 0; i <= row.length; i++) {
      if (i && i < row.length && row[i] == null && row[i - 1] == null) continue
      c.fillRect(i * 3.03 - half, d - 2.42, 0.095, 4.66)
    }
    c.restore()
  }
}
export function clearCampus(u, v) {
  const plaza = Math.abs(u + 216.7) < 34 && Math.abs(v - 977.75) < 34
  if (!plaza && (u < 401 || u > 1065 || v < -603 || v > -182)) return false
  for (const [x, z, a, d, row] of forecourts) {
    const across = (v - z) * Math.cos(a) - (u - x) * Math.sin(a)
    if (
      Math.abs(across - d) < 3.2 &&
      Math.abs((u - x) * Math.cos(a) + (v - z) * Math.sin(a)) < row.length * 1.54
    )
      return true
  }
  if (plaza) return false
  return campusVisits.some((q) => {
    const dx = q.x - q.u,
      dz = q.z - q.v
    const t = Math.max(-0.28, Math.min(1, ((u - q.u) * dx + (v - q.v) * dz) / (dx * dx + dz * dz)))
    return Math.hypot(u - q.u - t * dx, v - q.v - t * dz) < (q.key === 'lane5' ? 5.4 : 3.36)
  })
}

// Approximate tree groups from the approach photos. Local metres and crown type.
export const campusTrees = [
  [964.5, -301.2, 11, 2],
  [970.8, -309.4, 11.65, 1],
  [976.1, -316.2, 12.3, 2],
  [983, -325.1, 12.95, 1],
  [996.9, -343, 11, 2],
  [1003.7, -351.8, 11.65, 1],
  [1011, -361.3, 12.3, 2],
  [1017, -368.9, 12.95, 1],
  [892.2, -233.6, 9, 1],
  [921.7, -232.5, 9.65, 1],
  [647.5, -485.5, 9, 1],
  [654.9, -479, 9.65, 1],
  [676, -460.4, 10.3, 1],
  [684.7, -452.7, 10.95, 1],
  [547.4, -508.5, 8, 1],
  [542.9, -511.2, 8.65, 1],
  [526.8, -521, 9.3, 1],
  [522.8, -523.4, 9.95, 1],
  [812.7, -277.6, 9, 1],
  [802.1, -289.5, 9.65, 1],
]
