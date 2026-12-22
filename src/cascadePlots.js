// Each row is keyed to one building way in the pinned extract. The schedule
// is compiled against its ordered ring by tools/cascade_plots.py.
import plots from './cascadePlots.json' with { type: 'json' }
const finish = {
  r: [0xce9e86, 0],
  t: [0xe1c2aa, 1],
  s: [0xd4b49a, 22],
  m: [0x968780, 22],
  c: [0xf1d8ac, 1],
  g: [0xbeb9b4, 1],
  p: [0xe3d3c9, 21],
  w: [0xf4e8dc, 1],
}
const metal = { r: 0xb8573b, z: 0x989792, g: 0x547369, b: 0x815b50, h: 0x49535b, f: null }
export const cascadePlots = new Map(
  Object.entries(plots).map(([id, [floors, stone, sheet, feature, sides]]) => {
    const [wall, material] = finish[stone]
    return [Number(id), { floors, wall, material, roof: metal[sheet], feature, sides }]
  }),
)

// Preserve the surveyed floor count and height flags for the guide. The
// art direction for an untagged house is not a measurement.
export function fitCascade(profile, id, pts) {
  const q = cascadePlots.get(id)
  if (!q || !profile || pts.length !== q.sides.length) return
  profile.cascade = q
  if (!profile.measured && !profile.floors && q.feature === 'emin') return 21.65
  if (!profile.measured && !profile.floors)
    return q.floors * (q.feature === 'atelier' ? 3.95 : q.floors < 3 ? 3.03 : 3.21) + 0.63
}

export const hillTitles = [
  ['ՇԱՌԼ ԱԶՆԱՎՈՒՐԻ ԿԵՑԱՎԱՅՐ', '#d0b69d', '#53443e'],
  ['MAISON CHARLES AZNAVOUR', '#d0b69d', '#53443e'],
  ['ԱՐԹՈՒՐ ԹԱՐԽԱՆՅԱՆ ԿԵՆՏՐՈՆ', '#404342', '#f4ebd6'],
  ['CASCADE HILLS', '#524338', '#e7c48b'],
]

// Walking targets sit on the public approach. The camera can see the
// individual frontage from here even when the mapped door faces the yard.
export const hillWalk = [
  [82681489, 'Sarmen 92', 'Սարմենի 92', -677, -890.8, 1.03, 0.249, ['92 Sarmen']],
  [
    530859281,
    'Arthur Tarkhanyan Center',
    'Արթուր Թարխանյան կենտրոն',
    -659,
    -1036,
    -1.55,
    0.18,
    ['Tarkhanyan Centre', 'Modernism Museum', 'Antarayin 188/16'],
  ],
  [461588548, 'Cascade Hills', 'Անտառային 160/5', -478, -1083, 0.327, 0.305, ['Antarayin 160/5']],
  [588018622, 'Antarayin 11/1', 'Անտառային 11/1', 87, -759, 2.66, 0.21, ['Cascade arches']],
  [
    381615254,
    'Aznavour Centre',
    'Ազնավուր կենտրոն',
    1,
    -871,
    -1.375,
    0.178,
    ['Aznavour Center', 'Maison Charles Aznavour', 'Verin Antarayin 192'],
  ],
  [
    531768996,
    'Verin Antarayin 131',
    'Վերին Անտառային 131',
    -223,
    -1188,
    -0.11,
    0.42,
    ['Verin Antarayin towers'],
  ],
].map(([id, name, hy, u, v, yaw, pitch, aliases]) => {
  const x = u - 6000,
    z = v + 3000
  return { id, name, hy, x, z, aliases, walk: [{ x, z, yaw, pitch, visit: true }] }
})

export const hillCards = [
  [
    -213.92,
    -1240.03,
    12,
    531768996,
    'From here you can see three connected addresses. Follow the rounded end of No. 131 along the straight wall of No. 133 to the second round tower at No. 135.',
  ],
  [
    -19.02,
    -874.4,
    13,
    381615254,
    'The Aznavour Centre looks out over Yerevan from the upper Cascade. Look for the Armenian and French lettering above the columns. The covered terrace faces the city.',
  ],
  [
    -671.86,
    -1036.7,
    4.26,
    530859281,
    'The Arthur Tarkhanyan Center presents Armenian modernist architecture. Its exhibition explores buildings including the former Youth Palace and the Rossiya cinema.',
  ],
  [
    -464.1,
    -1109.76,
    8.3,
    461588548,
    'At Cascade Hills, look above the large arches. Paired openings sit under the roof peaks. Follow the lane between the residential blocks to see the pattern repeat on the slope.',
  ],
  [
    -657.5,
    -897.54,
    6.09,
    82681489,
    'Walk along Sarmen Street and watch the stone base change height. The long balcony fronts continue above it. Look for enclosed bays, metal grilles and the drainpipes between them.',
  ],
  [
    92.97,
    -735.7,
    10,
    588018622,
    'Look up from the Cascade side. The tall arches step down the hillside, giving way to square windows at the far end.',
  ],
].map(([x, z, h, id, story]) => {
  const q = hillWalk.find((b) => b.id === id)
  return [{ x: x - 6000, z: z + 3000 }, h, q.name, q.hy, story]
})
