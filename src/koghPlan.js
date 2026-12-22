import { frame } from './sites.js'
import paths from './courtPaths.json' with { type: 'json' }
const site = (x, z, angle) => frame(x - 6000, z + 3000, angle)
export const median = site(-165.9, 162.8, -0.8327),
  school = site(-226.2, 275.1, 2.3612)
export const galleryHotel = site(-170.4, 128.3, -2.3792),
  inn = site(8.9, 412.2, 2.3338),
  vienna = site(33.8, 383.7, 2.3208)
export const koghHeights = new Map([
  [33292768, 20.3],
  [33292762, 14.35],
  [1011874377, 14.35],
  [361775257, 7.3],
  [1015155501, 10.6],
  [1015155502, 7.3],
])
export const hallStairs = {
  f: site(-125.9, 117.9, Math.atan2(-22.2, 21)),
  cx: 0, width: 5.04, count: 5, depth: 2.03, run: 0.32, rise: 0.14,
}
export const terraces = [
  { f: school, cx: 0, width: 13.6, count: 7, depth: 4.4, run: 0.385, rise: 0.149 },
  { f: median, cx: -5.12, width: 6.28, count: 3, depth: 2.72, run: 0.36, rise: 0.143 },
  hallStairs,
]
export function koghFloor(x, z) {
  if (x < -6240 || x > -6120 || z < 3112 || z > 3288) return
  for (const { f, cx, width, count, depth, run, rise } of terraces) {
    const p = f.local(x, z)
    if (p.z > 0 && p.z < depth && Math.abs(p.x - cx) < width / 2)
      return rise * Math.min(count, 1 + Math.floor((depth - p.z) / run))
  }
}
export function reservedKogh(x, z) {
  if (x < -245 || x > -133 || z < 133 || z > 295) return false
  for (const [f, lo, hi, d] of [
    [school, -2.2, 2.2, 15.1],
    [school, -8.4, 7.4, 12.1],
    [median, -11, 23, 7.1],
  ]) {
    const p = f.local(x - 6000, z + 3000)
    if (p.x > lo && p.x < hi && p.z > -0.4 && p.z < d) return true
  }
  return false
}
const obstacle = (x, z, w, d, top) => ({ x, z, w: w / 2, d: d / 2, y: 0, top })
export const planters = Array.from({ length: 6 }, (_, i) => 0.48 + 2.33 * i)
export const koghWalls = [
  [school, [-1, 1].map((s) => obstacle(s * 3.49, 2.41, 0.21, 0.21, 4.8))],
  [
    median,
    [
      ...[-1, 1].map((s) => obstacle(-5.12 + s * 3.58, 0.84, 0.92, 1.87, 3.72)),
      ...planters.flatMap((x) => [obstacle(x, 3.83, 2.3, 0.52, 0.91), obstacle(x, 1.82, 1.12, 1.44, 0.89)]),
    ],
  ],
]
const pose = (f, x, z, pitch = 0.13, turn = 0) => ({
  ...f.world(x, z),
  yaw: f.angle + turn,
  pitch,
  visit: true,
})
const address = (id, name, hy, lookout, aliases = [], end = null, guide = 'Street view') => ({
  id,
  name,
  hy,
  lookout,
  ...lookout,
  walk: end ? [lookout, end] : [lookout],
  aliases,
  guide,
})
const landing = pose(school, 0, 2.49, 0.1)
export const atSchool = (p) => Math.hypot(landing.x - p.x, landing.z - p.z) < 3.14
export const coffee = pose(median, 17.6, 1.75)
function house(id, no, x, z, tx, tz, pitch) {
  const view = pose(site(x, z, Math.atan2(tx - x, z - tz)), 0, 0, pitch)
  return address(id, 'Koghbatsi ' + no, 'Կողբացի ' + no, view, ['Yeznik Koghbatsi ' + no])
}
function yardStop(key, number, tx, tz) {
  const [, , ...steps] = paths[key]
  const walk = []
  for (let i = 0; i < steps.length; i += 2)
    walk.push({ x: steps[i] / 10 - 6000, z: steps[i + 1] / 10 + 3000 })
  const p = walk.at(-1)
  const lookout = { ...p, yaw: Math.atan2(tx - 6000 - p.x, p.z - 3000 - tz), pitch: 0.147, visit: true }
  const q = address(
    parseInt(key, 10),
    'Buzand ' + number + ' courtyard',
    'Բուզանդի ' + number + ' բակ',
    lookout,
    ['Buzand yard ' + number],
    null,
    'Lane beside Tawouk · Courtyard façades are approximate',
  )
  // The map checks the last point for Visit on foot. Keep its viewing angle.
  return { ...q, courtRoute: true, walk: [...walk.slice(0, -1), lookout] }
}
const grill = house(464941052, '39', -449.19, 505.81, -456.85, 499.15, 0.394)
grill.aliases.push('Tawouk', 'Թաուկ')
grill.guide = 'Look for the yellow balcony. The lane beside it leads into the Buzand courtyards.'
export const kogh = [
  address(
    33292762,
    'Tchaikovsky School',
    'Չայկովսկու դպրոց',
    pose(school, 0, 14, 0.31),
    ['Music school', 'Koghbatsi 36', 'Չայկովսկու անվան երաժշտական դպրոց'],
    landing,
    'E on the steps · Komitas on piano',
  ),
  address(
    33292768,
    'Median Hotel',
    'Մեդիան հյուրանոց',
    pose(median, -5.12, 17, 0.286),
    ['Median City Center', 'Koghbatsi 75'],
    pose(median, -5.12, 4.71, 0.108),
    'Under the lights · hotel forecourt',
  ),
  address(33292768, 'Affogato', 'Աֆֆօգատո', pose(median, 17.6, 7, 0.154), [], coffee, 'E for coffee'),
  address(361775257, 'Elysium Gallery', 'Էլիզիում Գալերի', pose(galleryHotel, 0, 11, 0.209), [
    'Koghbatsi 75/5',
    'Elysium Gallery Hotel',
  ]),
  address(1015155501, 'ibis · Hin Yerevantsi', 'Իբիս', pose(inn, 0.85, 9, 0.381)),
  address(1015155502, 'Vienna', 'Վիեննա', pose(vienna, 0, 11, 0.211)),
  house(167997247, '83', -86.87, 97.24, -98.4, 86.2, 0.433),
  house(33292769, '69', -116.96, 130.28, -125.9, 117.9, 0.261),
  house(168367652, '50Ա', -140.41, 138.58, -129.3, 147.2, 0.283),
  house(33292766, '42', -154.59, 157.87, -141.9, 169.2, 0.51),
  house(956615620, '77', -189.13, 202.16, -196.5, 195.4, 0.236),
  house(1214344705, '53', -280.78, 244.13, -267.4, 256.1, 0.308),
  house(82550763, '47', -312.51, 346.19, -322.9, 336.8, 0.306),
  house(33292763, '30', -280.09, 379.18, -297.5, 358.4, 0.388),
  house(533016571, '28', -336.79, 359.82, -327.3, 368.7, 0.582),
  house(659049832, '22', -386.77, 420.43, -377.8, 428.4, 0.198),
  house(671617440, '45', -414.47, 467.04, -422.8, 459.8, 0.07),
  house(464941050, '43', -428.12, 481.72, -433.8, 473.7, 0.131),
  house(464941051, '41', -438.08, 492.94, -445.6, 485.8, 0.177),
  grill,
  yardStop('534599511,-4692,4328', '45', -459.7, 433.85),
  yardStop('534599512,-4820,4502', '47', -472.2, 451.6),
  house(798888723, '16', -498.24, 481.39, -458.7, 524.2, 0.482),
  house(218697572, '29', -541.22, 622.31, -553.1, 611.6, 0.337),
  house(1009118061, '29/6', -524.76, 579.33, -534, 577.4, 0.095),
  house(33293145, '3Ա', -634.28, 569.1, -628, 575.55, 0.404),
  house(33293147, '3', -604.69, 581.34, -581.3, 606, 0.471),
  house(32851908, '1', -646.2, 602.11, -624.2, 645.8, 0.34),
  house(82550821, '1Ա', -694.86, 596.77, -671, 620.9, 0.448),
  house(33293148, '4', -511.77, 676.39, -537.2, 650.9, 0.417),
]
