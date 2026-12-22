// Local metres along Northern Avenue. The axis runs from the Opera steps
// to the Abovyan crossing and follows the pedestrian ways in the OSM extract.
export const avenueAngle = 0.08187
const C = Math.cos(avenueAngle),
  S = Math.sin(avenueAngle)
export function avenuePoint(u, v) {
  return { x: -6001.3 + u * C - v * S, z: 3000 + u * S + v * C }
}
export function avenueCoords(p) {
  const x = p.x + 6001.3,
    z = p.z - 3000
  return [x * C + z * S, z * C - x * S]
}
export const lakeCentre = avenuePoint(59, 62)
export const inAvenue = (p) => {
  const [u, v] = avenueCoords(p)
  return v >= -57 && v <= 555 && Math.abs(u) < (v < 80 ? 19 : 16)
}
export function placeName(p) {
  const [u, v] = avenueCoords(p)
  if (v > 6 && v < 97 && u > 26 && u < 106 && u + v > 82 && u + v < 159) return 'Swan Lake'
  if (v > 292 && v < 342 && u > 9 && u < 45) return 'Europe Square'
  if (Math.abs(u) > 16 || v < 12 || v > 550) return ''
  if (v < 73) return 'Opera Gardens'
  if (
    Math.abs(v - 85 - 0.804 * u) < 6 ||
    Math.abs(v - 221 + 1.24 * u) < 4 ||
    Math.abs(v - 406 - 0.77 * u) < 4
  )
    return ''
  return 'Northern Avenue'
}

// Profiles follow the street frontages. Heights are in metres and include the top loggias.
export const coffeeKioskId = 1332572833
export const northBuildings = new Map([
  // Low takeaway kiosk at 12/1. Nameboard above a single counter level.
  [coffeeKioskId, [3.27, 'coffee']],
  [614287924, [27, 'sand']],
  [168367672, [54, 'tower']],
  [168367697, [27, 'arches']],
  [49771700, [30, 'nord']],
  [625886134, [39, 'circle']],
  [167997236, [29, 'loggia']],
  [133144305, [42, 'terraces']],
  [133144312, [38, 'arcade']],
  [2244100, [38, 'arcade']],
  [167997256, [32, 'circle']],
  [475896783, [37, 'bay']],
  [475896784, [36, 'palace']],
  [167997257, [31, 'arches']],
  [168367654, [27, 'sand']],
  [532583284, [14, 'corner']],
  [1059080988, [8.1, 'corner']],
])
// Seven Tashir Street access points. The elevator is a separate glass kiosk.
// The canopy positions and lengths are estimates along the pedestrian axis.
export const galleries = [
  { v: 105, length: 3.25, width: 3.6, lift: true },
  ...[148, 185, 266, 364, 461, 495].map((v, i) => ({
    v,
    length: i === 1 || i === 4 ? 12.8 : 15.6,
    width: 4.68,
  })),
]
export function enclosure(u, v, w, d) {
  return [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([a, b]) => avenuePoint(u + (a * w) / 2, v + (b * d) / 2))
}
export const avenueObstacles = [
  { pts: enclosure(-27.25, -43.89, 5.18, 4.74), h: 3.7 },
  { pts: enclosure(29.13, -44.62, 5.18, 4.74), h: 3.7 },
  ...galleries.map(({ v, width, length }) => ({ pts: enclosure(0, v, width, length), h: 3.62 })),
  { pts: enclosure(1.37, 525, 3.16, 3.16), h: 5.9 },
  { pts: enclosure(-26.95, 574.4, 0.71, 0.73), h: 1.98 },
  { pts: enclosure(2.18, 537.3, 1.85, 1.75), h: 3.31 },
]
// Waypoints sit beside the glass barrels, away from building walls.
export const promenade = [
  ['Yerevan Key', 5.86, 533.4],
  ['Golden Palace', 6.6, 506],
  ['Pushkin Street', 5.7, 422],
  ['Europe Square', 6.16, 318],
  ['Teryan Street', 6, 239],
  ['Tashir Street', 5.4, 150],
  ['Tumanyan Street', 5.2, 95.7],
  ['Swan Lake', 27.55, 60],
  ['Freedom Square', 0.25, -19],
].map(([name, u, v]) => ({ name, ...avenuePoint(u, v) }))
// The first point is the vehicle drop-off. The final point is the place
// itself. Keep the pedestrian leg out of the public street graph.
export const avenueNames = [
  ['Northern Avenue', 'Հյուսիսային պողոտա', [5.7, 557], [5.86, 533.4]],
  ['Europe Square', 'Եվրոպայի հրապարակ', [5.7, 411], [5.7, 318], [21, 318]],
  ['Tashir Street', 'Տաշիր Սթրիթ', [5.7, 214], [5.7, 195.13], [-1.02, 195.13]],
  ['Swan Lake', 'Կարապի լիճ', [13, 95], [27.55, 60]],
  ['Golden Palace', 'Գոլդեն Փելես', [23, 534], [15, 529]],
  ['Karabala', 'Կարաբալա', [-15, 584], [-25.36, 575.7]],
  ['Black Angus', 'Բլեք Անգուս', [29, 526], [31.67, 533.52]],
].map(([name, hy, drop, ...path]) => ({
  name,
  hy,
  ...avenuePoint(...drop),
  walk: path.map(([u, v]) => avenuePoint(u, v)),
}))

// Keep the taxi on Pushkin. The last turn faces the long service opening
// along the promenade. Drinks, prices and sprint times are game choices.
export const northCoffee = {
  name: 'Coffee House 12/1',
  hy: 'Քոֆի Հաուս 12/1',
  aliases: ['Northern Avenue coffee', 'Coffee House Northern Avenue', 'Հյուսիսային սուրճ'],
  ...avenuePoint(5.7, 411),
  walk: [
    avenuePoint(5.7, 426),
    { ...avenuePoint(-11.78, 442.79), yaw: avenueAngle - Math.PI / 2, pitch: 0.073, visit: true },
  ],
  guide: 'Order at the red counter',
  cafe: {
    ...avenuePoint(-13.81, 442.79),
    name: 'Coffee House 12/1',
    district: 'ՀՅՈՒՍԻՍԱՅԻՆ ՊՈՂՈՏԱ',
    items: [
      ['Espresso', 600, 19],
      ['Iced latte', 1000, 35],
      ['Coffee and gata', 1400, 49],
    ],
  },
}
avenueNames.push(northCoffee)
// The street-level counters use the measured bay centres of the three
// buildings. Drop-offs stay on Tumanyan and Pushkin, clear of Tashir.
export const northDining = [
  [
    'COFIX',
    'Cofix',
    'Կոֆիքս',
    13.04,
    166.36,
    [
      ['Iced coffee', 750, 25],
      ['Cappuccino and croissant', 1250, 41],
    ],
  ],
  [
    '202°F',
    '202°F',
    '202°F',
    -13.7,
    314.94,
    [
      ['Pour-over coffee', 950, 32],
      ['Espresso and gata', 1250, 44],
    ],
  ],
  [
    'IN TEMPO',
    'In Tempo',
    'Ին Տեմպո',
    -13.68,
    329.28,
    [
      ['Tomato bruschetta', 1150, 41],
      ['Pasta with basil', 1800, 64],
    ],
  ],
  [
    'SEGAFREDO',
    'Segafredo · Northern Avenue 10',
    'Սեգաֆրեդո',
    -13.59,
    348.71,
    [
      ['Macchiato', 850, 29],
      ['Tiramisu and espresso', 1600, 55],
    ],
  ],
  [
    'SORRISO',
    'Sorriso · Northern Avenue 10/5',
    'Սորրիզո',
    -13.55,
    358.42,
    [
      ['Apricot gelato', 900, 32],
      ['Pistachio and chocolate', 1300, 46],
    ],
  ],
].map(([title, name, hy, u, v, items]) => {
  const k = Math.sign(u)
  const [x, z] = k > 0 ? [5.7, 214] : [-5.8, 402.2]
  const stand = {
    ...avenuePoint(u - k * 3.29, v),
    yaw: avenueAngle + (k * Math.PI) / 2,
    pitch: 0.059,
    visit: true,
  }
  const cafe = { ...avenuePoint(u - k * 1.49, v), district: 'ՀՅՈՒՍԻՍԱՅԻՆ ՊՈՂՈՏԱ', name, items }
  return {
    title,
    name,
    hy,
    u,
    v,
    aliases: [title + ' Northern Avenue', name.split(' · ')[0]],
    ...avenuePoint(x, z),
    walk: [avenuePoint(x, v), stand],
    guide: 'Press E to order',
    cafe,
  }
})
avenueNames.push(...northDining)
for (const { u, v, title } of northDining) {
  const k = Math.sign(u)
  avenueObstacles.push({ pts: enclosure(u - k * 1.56, v + k * 1.44, 1.9, 0.52), h: 1.02 })
  const gelato = title === 'SORRISO'
  avenueObstacles.push({
    pts: enclosure(
      u - k * (gelato ? 0.68 : 0.46),
      v - k * 1.37,
      gelato ? 0.752 : 0.433,
      gelato ? 1.45 : 0.925,
    ),
    h: 1.32,
  })
}
export const tashirStop = avenueNames.find((q) => q.name === 'Tashir Street')
tashirStop.aliases = [
  'Northern Avenue underground',
  'North Avenue underground',
  'Underground',
  'Հյուսիսային պողոտայի ստորգետնյա անցում',
  'Tashir Gallery',
  'Tashir Street Shopping Gallery',
  'Տաշիր',
]
Object.assign(tashirStop.walk.at(-1), { visit: true, yaw: avenueAngle, pitch: -0.107 })

// An arched footbridge connects the park path with the tiny willow island.
// Return null outside the deck, including where each approach meets land.
const bridge = avenuePoint(81.78, 35)
export function swanWalk(x, z) {
  if (Math.abs(x - bridge.x) > 12 || Math.abs(z - bridge.z) > 9) return null
  const u = (x - bridge.x) * C + (z - bridge.z) * S,
    v = (z - bridge.z) * C - (x - bridge.x) * S
  if (
    Math.hypot(u - 0.34, v + 5.33) < 2.56 ||
    (u < 0.6 && u > -10.84 && Math.abs(v - 2.79) < 0.91) ||
    (Math.abs(u) < 0.84 && Math.abs(v + 1.1) < 4.31)
  ) {
    if (v > 2.81 || v < -4.43 || Math.abs(u) > 0.95) return 0.235
    return 0.235 + 0.97 * (1 - ((v + 0.81) / 3.62) ** 2)
  }
  return null
}

// Traffic yields before entering a crosswalk. A car already on the stripes
// should finish passing a pedestrian waiting by its side.
export const crossings = [
  [85.1, 0.676, 10.4],
  [221.45, -0.889, 7.2],
  [406.7, 0.656, 7.2],
  [564.08, -0.91, 10.4],
].map(([v, a, width]) => ({ v, a, width, centre: avenuePoint(0, v) }))
export function yieldAtCrossing(position, dx, dz, walker) {
  const [u, v] = avenueCoords(position)
  if (Math.abs(u) > 16) return false
  const along = dx * C + dz * S
  if (u * along >= 0 || Math.abs(u) < 10.6) return false
  for (const { v: level, a, width, centre } of crossings) {
    if (Math.abs(v - level - u * Math.tan(a)) > width * 0.88) continue
    if (Math.hypot(walker.x - centre.x, walker.z - centre.z) < 20.5) return true
  }
  return false
}
