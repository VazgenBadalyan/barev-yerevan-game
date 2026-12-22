import { frame } from './sites.js'
const local = (x, z, a = 0) => frame(x - 6000, z + 3000, a)
// Match the two sides of the porch on the edge of Henri Verneuil Street.
export const sosId = 669270726
export const foyer = local(-706.85, 249, -0.8213538837180697)
export const returnWall = local(-703.9, 231.65, -2.3964657460609415)
export const sosSteps = [0.86, 1.176, 1.492]
const porchWalls = [
  [foyer, Math.hypot(20.1, 21.6) / 2],
  [returnWall, -Math.hypot(14.2, 13.1) / 2],
]
export function foyerFloor(x, z) {
  if (x < -6703 || x > -6693 || z < 3232 || z > 3245) return
  for (const [face, corner] of porchWalls) {
    const p = face.local(x, z)
    const d = (p.x - corner) * Math.sign(corner)
    if (d < -4.47 || p.z < 0) continue
    const reach = Math.max(d, p.z)
    for (let i = 0; i < sosSteps.length; i++) if (reach < sosSteps[i]) return (sosSteps.length - i) * 0.146
  }
}
export const institute = local(-786.6, 285.45, 0.73102)
export const muralCorner = local(-623.4, 431.2)
export const collegeLeft = local(-623.4, 431.2, 0.73442)
export const collegeRight = local(-623.4, 431.2, -0.82475)
const college = local(-608.35, 410.75, -0.83319)
const filmCourt = local(-776.7, 261)
const firstLane = local(-710.4, 273.85, 2.31406)
const highRise = local(-689.6, 371.15, 0.73657)
const brand = local(-568.75, 518.2, -2.41242)
const books = local(-548.95, 495.15, 0.72895)
const shops = local(-577.05, 771.1, -0.78601)
const arcade = local(-451.2, 685.9, 2.36554)
const zakian6 = local(-677.85, 853.35, -0.55543)
const zakian8 = local(-758.2, 907.35, -0.55625)
const arva = local(-774.6, 330.05, -2.41536)
export const hotelWing = local(-328.8, 732.2, -2.4)
const byuzand = local(-734.15, 161.05, -2.4472)
export function atMural(p) {
  return (p.x + 6623.4) ** 2 + (p.z - 3431.2) ** 2 < 6.4 ** 2
}
export const risers = [1.193, 1.49, 1.787, 2.084]
export function instituteFloor(x, z) {
  if (x < -6792 || x > -6782 || z < 3280 || z > 3291) return
  const u = institute.local(x, z)
  if (Math.abs(u.x) > 1.94 || u.z < 0) return
  const i = risers.findIndex((s) => s > u.z)
  if (i !== -1) return 0.143 * (4 - i)
}
function visit(id, name, hy, site, u, v, x, z, pitch, ...aliases) {
  const point = site.world(u, v),
    target = site.world(x, z)
  const look = { ...point, yaw: Math.atan2(target.x - point.x, point.z - target.z), visit: true, pitch }
  return { id, name, hy, aliases, ...look, lookout: look, walk: [look] }
}
export const conductor = visit(
  82550769,
  'Conduct the corner',
  'Դիրիժոր',
  muralCorner,
  -0.79,
  4.573,
  0,
  0,
  0.704,
  'Romanos Melikyan',
  'Music college',
  'Ռոմանոս Մելիքյան',
  'Mashtots 11A',
)
export const filmSchool = visit(
  133142429,
  'Theatre and Cinema',
  'Թատրոնի և կինոյի ինստիտուտ',
  institute,
  0,
  5.1,
  0,
  0,
  0.184,
  'Theatre Institute',
  'YSITC',
  '26 Amiryan',
  'Film school',
)
export const sosTheatre = visit(
  sosId,
  'Sos Sargsyan Theatre',
  'Սոս Սարգսյանի անվան Համազգային թատրոն',
  foyer,
  16,
  12.6,
  11.35,
  0,
  0.257,
  'Hamazgayin',
  'Hamazgain',
  'Henri Verneuil 3',
  'Anri Vernoy 3',
  'Համազգային',
)
sosTheatre.guide = 'Look for the flag above the three steps on the corner.'
export const verneuilViews = [
  sosTheatre,
  visit(
    800469769,
    'King Pap 26/4',
    'Պապ թագավորի 26/4',
    local(-867, 222),
    0,
    0,
    86,
    -20,
    0.315,
    'Amiryan 26/4',
  ),
  visit(218006257, 'Buzand 107 tower', 'Բուզանդ 107', local(-867, 222), 0, 0, 88, -87, 0.291, 'Byuzand 107'),
  visit(
    800469024,
    'Saryan glass corner',
    'Սարյանի ապակե անկյուն',
    local(-829, 103),
    0,
    0,
    25,
    15,
    0.412,
    'Buzand 107',
  ),
  visit(603468225, 'Buzand 97', 'Բուզանդ 97', local(-829, 103), 0, 0, 76, 83, 0.262, 'Pavstos Buzand 97'),
]
verneuilViews.find((q) => q.id === 603468225).guide =
  'Look between the glass corner and the white tower, above the school.'
export const avenueViews = [
  conductor,
  filmSchool,
  visit(82550769, 'Melikyan College', 'Մելիքյանի քոլեջ', muralCorner, 2.6, 33.95, 0, 0, 0.226),
  visit(133142429, 'Institute façade', 'Կինոյի ինստիտուտ', institute, -20, 24.67, -3, 0, 0.214),
  visit(1011874364, 'Amiryan towers', 'Ամիրյան 27', arva, 7.9, 22, 1.24, 0, 0.594),
  visit(173656564, 'King Pap 18', 'Պապ թագավորի 18', highRise, -15, 23.35, 3, 0, 0.405),
  visit(217495888, 'Amiryan 24', 'Ամիրյան 24', firstLane, 0.5, 11.45, -3, 0, 0.312),
  visit(416540117, 'King Pap 12', 'Պապ թագավորի 12', books, -12, 26.66, 1, 0, 0.32),
  visit(218664806, 'Tuff balconies', 'Տուֆե պատշգամբներ', brand, 2.5, 26.92, 0, 0, 0.197, 'King Pap 13'),
  visit(
    1011241619,
    'King Pap 3',
    'Պապ թագավորի 3',
    hotelWing,
    55.9,
    23.7,
    51.08,
    -7.53,
    0.199,
    'Amiryan 3',
    'Three arches',
  ),
  visit(1011241620, 'Zakian 1', 'Զաքյան 1', arcade, -12, 6.48, 24, 2, 0.156),
  visit(218703437, 'Zakian shops', 'Զաքյան 4', shops, -34, 4.59, 12, 1, 0.145),
  visit(33045813, 'Zakian 8', 'Զաքյան 8', zakian8, -2, 21.35, -4, 0, 0.28),
  visit(
    173301841,
    'Amiryan 15',
    'Ամիրյան 15',
    hotelWing,
    468,
    19.3,
    454,
    -4,
    0.633,
    'Tile band',
    'King Pap 15',
  ),
  visit(
    173656567,
    'Amiryan arch',
    'Ամիրյան 20',
    hotelWing,
    563,
    0,
    562,
    21,
    0.133,
    'Amiryan 20',
    'King Pap 20',
  ),
  visit(
    82550754,
    'Amiryan courtyard',
    'Ամիրյան 23',
    hotelWing,
    514,
    0,
    511,
    -11,
    0.224,
    'Amiryan 23',
    'King Pap 23',
  ),
  visit(49735119, 'Blue glass', 'Ամիրյան 23/1', hotelWing, 567, 19.8, 562, -3, 0.308, 'Amiryan 23/1', 'AEB'),
  visit(173656547, 'Byuzand 101', 'Բուզանդ 101', byuzand, 0, 18, 0, 0, 0.335),
  ...verneuilViews,
]
conductor.guide = 'E to start · tap E on green · 6 of 8 wins ֏1,200'
filmSchool.guide = 'Walk up the steps to see the student poster'
export const theatreParking = [
  [-10.8, 4.81, Math.PI / 2, 1, 0xe4dfd8],
  [-4.22, 4.85, Math.PI / 2, 4, 0x27252b],
  [2.84, 4.81, Math.PI / 2, 3, 0x7d8796],
]
export const papWalkers = [
  [institute, 2, 2.7, 2.28, 26, 2.28, 0.94],
  [institute, 6, 23, 3.35, 4.92, 3.35, 1.07],
  [college, 4, -14, 2.7, 12, 2.7, 0.864],
  [collegeLeft, 5, -23.4, 2.16, -3.46, 2.16, 1.16],
  [brand, 1, -21, 2.489, 21, 2.489, 1.217],
  [books, 4, 32.14, 3.227, -34, 3.227, 0.839],
  [books, 2, -13.25, 2, 23, 2, 1.14],
  [shops, 3, -43.82, 2.27, 42.64, 2.27, 0.97],
  [shops, 5, 16.2, 3.426, -23.34, 3.426, 1.13],
  [zakian6, 1, -18.63, 3.17, 15.07, 3.17, 1.126],
  [arcade, 4, 23.15, 2.3, -25.58, 2.3, 0.864],
  [highRise, 6, -17.2, 2.66, 22.37, 2.66, 1.035],
]
const row = (s, v, xs, h) =>
  xs.map((u, i) => {
    const a = s.world(u, v + 0.123 * Math.cos(u))
    return [a.x + 6000, a.z - 3000, h + Math.sin(1.61 * u) * 1.307, 1 + (i % 2)]
  })
// Approximate positions along the Amiryan hotel wing. Break the line for driveways,
// the tree wells by the shops, and the crossing at the National corner.
export const hotelTrees = [
  ...row(hotelWing, 3.85, [-27.3, -12.41], 9.86),
  ...row(hotelWing, 4.57, [5.785, 25.89], 10.54),
  ...row(hotelWing, 4.69, [38.932, 58.962, 71.758], 5.384),
  ...row(hotelWing, 3.96, [80.523, 95.033, 109.177], 9.45),
  ...row(hotelWing, 2.88, [152.768, 164.271, 181.431], 7.096),
  ...row(hotelWing, 24.716, [-26.632, -13.101], 9.485),
  ...row(hotelWing, 23.351, [11.7, 36.94], 10.52),
  ...row(hotelWing, 23.214, [45.97, 61.626, 76.923, 90.849, 106.153], 5.571),
  ...row(hotelWing, 22.85, [158.181, 164.911, 179.61, 193.315], 7.54),
  ...row(hotelWing, 2.3, [200.7, 213.2, 228.77, 232.22], 9.826),
  ...row(hotelWing, 22.274, [201.08, 209.12, 225.26, 238.14, 249.4, 260.72, 268.205], 8.28),
  ...row(hotelWing, -0.582, [251.34, 266.43, 274.2, 282.02], 10.841),
  ...row(hotelWing, -0.54, [294.93, 303.19, 314.81, 324.08, 335.77, 341.73, 349.3, 366.8, 377.64], 10.27),
  ...row(hotelWing, 21.452, [290.42, 293.55, 307.22, 327.157, 337.3, 349.271, 361.39, 380.33], 8.649),
  ...row(hotelWing, 2.415, [429.54, 461.963], 9.876),
  ...row(hotelWing, 18.794, [464.383, 477.758], 5.476),
  ...row(hotelWing, 18.222, [490.816, 513.723, 526.812], 5.92),
  ...row(hotelWing, -0.081, [482.212, 488.733, 495.027, 503.18, 516.514, 522.274, 528.172, 534.336], 10.163),
  ...row(hotelWing, -2.225, [594.902, 608.327, 615.462, 633.854, 646.683], 4.632),
].map(([x, z, h]) => [x, z, h, 1])
export const papTrees = [
  // Saryan. Leave the sightline between the school and the blue drum open.
  [-833, 137, 9.4, 1],
  [-842, 160, 8.7, 2],
  [-848, 177, 7.2, 1],
  [-840, 198, 7.81, 2],
  [-845, 212, 5.6, 1],
  [-843, 218, 6.44, 2],
  [-822, 207, 8.2, 1],
  [-818, 222, 7.9, 2],
  [-810, 223, 7.1, 1],
  [-858, 210, 8.72, 1],
  ...hotelTrees,
  ...row(filmCourt, 0, [-2, 4, 11, 17], 8.9),
  ...row(filmCourt, 7, [1, 7, 14], 10.01),
  ...row(shops, 4.98, [-48, -41, -31, -22, -14, -7, 4, 15, 28, 36, 44, 51], 8.35),
  ...row(arcade, 5.56, [-26, -18, -7, 4, 13, 21.62], 8.49),
  ...row(zakian6, 5.08, [-17, -6, 1, 11, 18], 8.26),
  ...row(institute, 4.682, [9.44], 7.66),
  ...row(college, 4.53, [-10.1, -2.2, 9.35], 8.09),
  ...row(collegeLeft, 4.11, [-19.74, -11.16], 7.76),
  ...row(byuzand, 5.02, [-13.12, -6.6, 7.9, 15.16], 7.88),
]
// Replace the automatic tree rows on both sides of No. 18. Otherwise
// the turn into the side lane and the view from the opposite curb disappear.
function atTower(x, z) {
  if (x < -735 || x > -661 || z < 347 || z > 417) return false
  const q = highRise.local(x - 6000, z + 3000)
  return Math.abs(q.x) < 30.4 && q.z > 0 && q.z < 24.5
}
export const papClear = (x, z) =>
  atTower(x, z) ||
  (x > -843 &&
    x < -630 &&
    z > 225 &&
    z < 459 &&
    Math.abs(hotelWing.local(x - 6000, z + 3000).z - 10) < 13.1) ||
  (x > -642 &&
    x < -265 &&
    z > 435 &&
    z < 766 &&
    hotelTrees.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 17)) ||
  (x > -839 && x < -740 && z > 230 && z < 340 && Math.abs(z - 285 - 0.898 * (x + 786)) < 12) ||
  (x > -657 && x < -587 && z > 390 && z < 452) ||
  (x > -627 && x < -508 && Math.abs(z - 509 - 0.9 * (x + 561)) < 25) ||
  (x > -650 && x < -411 && Math.abs(z - 766 + (x + 571)) < 23)
