import { frame } from './sites.js'

// Local positive Z faces the road. These frames follow the mapped long
// walls. Heights, courtyard divisions and the gates below are estimates.
export const roses = frame(-4949.75, 3613, -1.53747533)
export const school = frame(-4945.4, 4125.35, 1.83561366)
export const nuryan = frame(-5216.85, 4658.1, -3.10079897)
export const eria = frame(-5215.95, 4649.4, -0.015562946)
export const charentsStreetHeights = new Map([
  // The 2024 photos show two shop levels, four balcony tiers and a setback.
  // Keep the original four mapped levels in the survey record.
  [174010346, 24.4],
])
export const charentsHeights = new Map([
  [424582117, 13.8],
  [569514497, 7.38],
  [608723983, 13.7],
])
const rect = ([x, z, w, d, top, carsOnly]) => ({ x, z, w: w / 2, d: d / 2, y: 0, top, carsOnly })
export const lunchCart = { x: -6.75, z: 1.952 }
export const breakfastCart = { x: 0, z: -8.22 }
export const roseWalls = [
  [lunchCart.x, lunchCart.z, 2.16, 0.861, 1.09],
  [-6.75, -6.44, 19.5, 12.88, 7.7],
  [9.72, -6.36, 13.44, 12.72, 13.8],
  [-12.05, 5.12, 8.9, 0.28, 1.22],
  [-1.45, 5.12, 8.9, 0.28, 1.22],
  [-6.75, 5.12, 1.7, 0.1, 1.24, true],
  [-16.35, 2.56, 0.3, 5.12, 1.2],
  [2.85, 2.56, 0.3, 5.12, 1.2],
  ...[-11.7, -1.8].map((x) => [x, 2.3, 3.32, 1.61, 0.95]),
].map(rect)
export const nuryanWalls = [
  [breakfastCart.x, breakfastCart.z, 2.16, 0.861, 1.09],
  [0, -11.62, 14.75, 3.34, 7.38],
  [-6.12, -4.98, 2.5, 9.96, 7.38],
  [6.12, -4.98, 2.5, 9.96, 4.02],
  [-2.99, -0.44, 3.81, 0.88, 7.38],
  [2.99, -0.44, 3.81, 0.88, 7.38],
  [0, -0.34, 2.17, 0.15, 1.15, true],
  ...[-3.85, -7.29].flatMap((z) => [-2.71, 2.71].map((x) => [x, z, 2.16, 1.34, 0.99])),
].map(rect)

// With only eight metres between the two hotels the normal chase
// camera sits in the opposite lobby. Keep the lens on the pavement.
export function inHotelLane(p) {
  if (Math.abs(p.x + 5217) > 14 || Math.abs(p.z - 4654) > 6) return false
  const { x, z } = nuryan.local(p.x, p.z)
  return Math.abs(x) < 11 && z > 0 && z < 8.96
}
export function charentsYard(p) {
  if (Math.abs(p.x + 5217) < 14 && Math.abs(p.z - 4658) < 17) {
    const { x, z } = nuryan.local(p.x, p.z)
    if (Math.abs(x) < 4.92 && z > -10.1 && z < 2.26) return 'Nuryan Hotel'
  }
  if (Math.abs(p.x + 4950) < 12 && Math.abs(p.z - 3613) < 19) {
    const { x, z } = roses.local(p.x, p.z)
    if (x > -16.5 && x < 3 && z > -0.1 && z < 7.9) return 'Charentsi 28'
  }
  return ''
}
export const charentsReserve = (x, z) =>
  (x > 1047 && x < 1066 && z > 594 && z < 632) ||
  (x > 1024 && x < 1068 && z > 1099 && z < 1158) ||
  (x > 772 && x < 795 && z > 1646 && z < 1673)
export const charentsPlanting = [
  [roses, -15.3, 7.41, 9, 1],
  [roses, 2.7, 7.5, 8.36, 2],
  [roses, 12, 5, 7.2, 1],
  ...[-20, -16.2, -11, -7, 8.2, 12.6, 18.4, 21.1].map((x, i) => [
    school,
    x,
    11 + (i % 3) * 1.68,
    7.4 + Math.sin(i * 5) * 1.924,
    (i % 2) + 1,
  ]),
  ...[-18, -11, 10, 19].map((x) => [school, x, 5.52, 6.67, 2]),
].map(([site, x, z, h, kind]) => {
  const p = site.world(x, z)
  return [p.x + 6000, p.z - 3000, h, kind]
})
export const charentsWalkers = [
  [roses, 5, -15, 8, -8.66, 8, 1.02],
  [roses, 1, -3.6, 10, 14, 10, 1.12],
  [school, 2, -16, 8.1, 15.6, 8.1, 0.92],
  [school, 4, 16, 14.9, -7.4, 14.9, 1.28],
  [nuryan, 3, 4.33, -8.7, 4.33, -2.02, 0.65],
]
function visit(id, number, name, hy, site, x, z, pitch, turn = 0) {
  const lookout = { ...site.world(x, z), yaw: site.angle + turn, pitch, visit: true }
  return {
    id,
    name,
    hy,
    aliases: ['Charents ' + number, 'Charents Street ' + number, 'Չարենցի ' + number],
    ...lookout,
    lookout,
    walk: [lookout],
  }
}
function table(q, site, x, z, items, guide) {
  const entrance = { ...q.lookout, ...site.world(x, z), pitch: -0.06 }
  return Object.assign(q, {
    viaView: true,
    entrance,
    guide,
    walk: [q.lookout, entrance],
    cafe: { ...site.world(x, z), name: q.name, district: 'ՉԱՐԵՆՑԻ ՓՈՂՈՑ', items },
  })
}
export const charentsLunch = table(
  visit(424582117, 28, 'Charentsi 28', 'Չարենցի 28', roses, -6.75, 14, 0.154),
  roses,
  -6.75,
  3.08,
  [
    ['Dolma with matsun', 1750, 67],
    ['Apricot compote', 550, 24],
  ],
  'Walk through the roses · E to order by the red door',
)
export const breakfast = table(
  visit(569514497, '76/1', 'Nuryan Hotel', 'Նուրյան', nuryan, 0, 7.89, 0.194),
  nuryan,
  0,
  -6.97,
  [
    ['Eggs with tomatoes', 1100, 50],
    ['Coffee and apricot jam', 800, 35],
  ],
  'Walk under the balcony · E between the breakfast tables',
)
export const charentsStops = [
  visit(32848398, 7, 'Charents 7', 'Չարենցի 7', frame(-4928, 3178, 1.32334242), 0, 22, 0.205),
  visit(174010346, 24, 'Charents 24', 'Չարենցի 24', frame(-4939.55, 3574.2, -1.51963619), 0, 6.8, 0.21),
  charentsLunch,
  visit(608723983, 75, 'School No. 10', 'Խրիմյան Հայրիկի անվան դպրոց', school, 0, 14.85, 0.245),
  visit(
    223163846,
    70,
    'Stadium towers',
    'Չարենցի 68 և 70',
    frame(-5016.2, 4281.05, -1.57916433),
    46,
    46,
    0.41,
    -0.516,
  ),
  visit(82681486, 76, 'Charents 76', 'Չարենցի 76', frame(-5157.55, 4616.3, -1.5687883), 0, 10, 0.218),
  visit(82681525, '76/5', 'Eria Suite Hotel', 'Էրիա', eria, -0.93, 8.94, 0.15),
  breakfast,
]
