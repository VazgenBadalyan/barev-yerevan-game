import { southVisits } from './southPlan.js'
import { storeId, shopVisit, storeFrame, shopWalls } from './cityShopPlan.js'
import { frame } from './sites.js'
const point = (x, z) => ({ x: x - 6000, z: z + 3000 })
const pose = (p, yaw, pitch) => ({ ...p, yaw, pitch, visit: true })
const site = (x, z, yaw) => frame(x - 6000, z + 3000, yaw)
// Street-facing edge midpoints in survey metres. Order follows the climb
// from Khorenatsi to the turn towards Charents. 34/16 is inside the block.
const shops = [
  [475231188, '39', 'Urartu', 'Ուրարտու', 33.2, 2134.95, -0.293, 25.28, 10.6, 'entry'],
  [683229757, '34/16', 'Sofia Hotel', 'Սոֆիա հյուրանոց', 114.65, 2156.95, 2.8513, 8.04, 10.6, 'hotel'],
  [488902520, '51', 'Automax · Tolstoy', 'Ավտոմաքս', 203.25, 2084.35, -0.3131, 14.61, 10.6, 'auto'],
  [488897006, '42', 'Domus · Rostom', 'Դոմուս', 306.75, 2079, 2.8108, 10.47, 10.6, 'domus'],
  [466449904, '69', 'Tyre Plus', 'Թայր Պլյուս', 340.3, 2040.75, -0.3145, 21.66, 7.3, 'tyres'],
  [376643828, '60', 'Ideal System', 'Իդեալ Սիստեմ', 357, 2062.35, 2.8494, 24.64, 13.8, 'tiles'],
  [376692930, '71Ա', 'Keramarket', 'Կերամարկետ', 376.3, 2029.1, -0.3105, 28.15, 10.6, 'tiles'],
  [472109052, '66', 'Ceramic City', 'Կերամիկ Սիթի', 389.75, 2053.1, 2.8348, 10.59, 17.1, 'tiles'],
  [472112341, '68', 'Lia Ceramics', 'Լիա Կերամիքս', 412.25, 2045.5, 2.8268, 13.57, 10.6, 'tiles'],
  [472112342, '70', 'Maria Luce', 'Մարիա Լուչե', 426.75, 2040.85, 2.8348, 16.89, 7.3, 'lights'],
  [472112344, '90', 'Auto glass', 'Ավտոապակիների աշխարհ', 534.15, 2009, 2.829, 10.4, 7.3, 'glass'],
  [569514470, '98', 'Toyo · Nar-Dos', 'Տոյո', 576.85, 1996.1, 2.9038, 10.19, 4.09, 'tyres'],
  [
    569514475,
    '108',
    'Adventist Church',
    'Ադվենտիստների եկեղեցի',
    619.75,
    2019.85,
    -2.5038,
    10.58,
    7.88,
    'church',
  ],
  [569514465, '119', 'SKS Doors', 'Էս Քեյ Էս', 611.4, 1958.25, -0.2977, 9.2, 4.09, 'doors'],
  [472112350, '118', 'AvtoShem', 'Ավտոշեմ', 649.4, 1969, 2.8521, 9.81, 4.1, 'auto'],
  [569514476, '122', 'Automax · Charents', 'Ավտոմաքս', 671.15, 1968.9, 2.8825, 8.59, 4.09, 'auto'],
]
export const narShops = shops.map(([id, no, name, hy, x, z, angle, w, h, type]) => ({
  id,
  no,
  name,
  hy,
  f: site(x, z, angle),
  w,
  h,
  type,
}))
export const narHeights = new Map(narShops.map((q) => [q.id, q.h]))
export const chapel = narShops.find((q) => q.type === 'church').f
export const stairs = [
  { f: chapel, width: 3.56, count: 6, rise: 0.1545, run: 0.336, depth: 3.32 },
  { f: site(611.05, 2022.75, 2.205), width: 2.56, count: 6, rise: 0.1545, run: 0.298, depth: 2.731 },
]
export function narFloor(x, z) {
  if (x < -5394 || x > -5372 || z < 5012 || z > 5029) return
  for (let { f, width, count, rise, run, depth } of stairs) {
    const p = f.local(x, z)
    if (Math.abs(p.x) < width * 0.5 && p.z >= 0 && p.z < depth)
      return Math.min(count, 1 + Math.floor((depth - p.z) / run)) * rise
  }
}
export const sideEntry = stairs[1].f
export function narReserve(x, z) {
  if (x < 0 || x > 700 || z < 1910 || z > 2200) return false
  if (x > 579 && x < 636 && z > 1988 && z < 2038) return true
  // Keep the opposite curb clear at the crossing to the passage.
  if (Math.hypot(x - 571.31, z - 1973.26) < 5.1) return true
  return narShops.some(({ f, w }) => {
    const p = f.local(x - 6000, z + 3000)
    return p.z >= -0.2 && p.z < 2.93 && Math.abs(p.x) < w * 0.5 + 0.23
  })
}
// Narrow pedestrian opening on the east side of No. 98, between two mapped walls.
export const path = [
  [581.18, 1990.12],
  [582.73, 1995.48],
  [584.87, 2003.12],
  [586.86, 2007.15],
  [601.6, 2010.24],
  [615.63, 2013.46],
].map(([x, z]) => point(x, z))
export const landing = pose(chapel.world(0, 1.03), chapel.angle, 0.079)
export const court = pose(chapel.world(5.22, 8.84), chapel.angle - Math.atan2(5.22, 8.84), 0.31)

const views = {
  39: [8.51, 9.5, 0.258],
  '34/16': [1.65, 5.4, 0.315],
  51: [-5.88, 17.5, 0.196],
  42: [9.8, 17.5, 0.173],
  69: [0, 4, 0.28],
  60: [0, 21.5, 0.217],
  '71Ա': [14.17, 11.5, 0.179],
  66: [0, 22, 0.285],
  68: [8.12, 14.5, 0.213],
  70: [0, 21.5, 0.108],
  90: [0, 23.5, 0.109],
  98: [0, 23.5, 0.086],
  119: [8, 5, 0.082],
  118: [1.74, 15.5, 0.084],
  122: [0, 11, 0.089],
}
const look = (f, [x, z, pitch]) => pose(f.world(x, z), f.angle - Math.atan2(x, z), pitch)
function stop(id, no, name, hy, lookout, walk = [lookout], guide = 'Nar-Dos ' + no) {
  return { id, name, hy, ...lookout, lookout, walk, guide, aliases: ['Nar-Dos ' + no, 'Նար-Դոս ' + no] }
}
const buildings = [
  [391333929, '2', -440.5, 2206.5, 2.2005, 0, 20, 0.412],
  [32389041, '1', -320.25, 2166.3, 0.2224, 0, 40.5, 0.34],
  [32389037, '4', -335.55, 2226.13, 0.0634, 0, 20.5, 0.316],
  [488914718, '18', -110.45, 2207.8, 2.8679, 0, 23.5, 0.278],
  [488906420, '49', 128.2, 2103.85, -0.2924, 0, 6, 0.289],
  [223099239, '34', 171.5, 2199.8, 2.8393, -4.59, 20.5, 0.309],
  [33073773, '73', 363.85, 1993.15, 1.2993, -20.44, 36.5, 0.33],
  [33046285, '73Ա', 391.4, 1940.7, 2.807, 0, 13, 0.273],
  [33073774, '75', 448.3, 1999.35, -0.299, 0, 11.5, 0.382],
  [472112343, '88', 495.85, 2019.5, 2.902, 0, 25, 0.323],
  [33073775, '77', 529.1, 1959.85, -0.3073, 0, 8, 0.391],
  [987732037, '116/1', 642.05, 2031.4, -0.3151, -5.88, 10.5, 0.149],
  [987732085, '150', 827.1, 1841.95, 2.1727, 0, 11, 0.18],
]
const gate = pose(path[0], Math.atan2(1.55, -5.36), 0.047)
const churchStop = stop(
  569514475,
  '108',
  'Adventist Church',
  'Ադվենտիստների եկեղեցի',
  court,
  [...path, court, landing],
  'Behind the shops at No. 108',
)
churchStop.aliases.push('Seventh-day Adventist Church')
narHeights.set(storeId, 33.3)
export const narDos = [
  churchStop,
  {
    ...stop(
      569514475,
      '108',
      'Church passage',
      'Եկեղեցու անցուղի',
      gate,
      [gate, ...path.slice(1), court, landing],
      'Pass No. 98 and turn left into the court',
    ),
    tour: 'Walk to church',
  },
  shopVisit,
  ...narShops
    .filter((q) => q.type !== 'church')
    .map((q) => stop(q.id, q.no, q.name, q.hy, look(q.f, views[q.no]))),
  ...[
    [223099253, 1, '4/3', -97.02, 2235.48, 2.8945, 0, 9.5, 0.356],
    [520020796, 1, '43', -43.7, 2421.15, -1.8959, 0, 13, 0.273],
    [793174028, 1, '69', -56.8, 2493.4, 1.4743, 0, 11, 0.169],
    [820494585, 1, '75', -39.75, 2534.35, -1.0983, 0, 10, 0.171],
    [987732010, 2, '8', -78.15, 2219.7, -1.8236, 1.23, 11, 0.089],
    [987732016, 1, '3/2', -26.1, 2241.05, 1.3202, 0, 11, 0.089],
  ].map(([id, lane, no, x, z, a, ...v]) => {
    const name = (lane === 1 ? '1st' : '2nd') + ' lane'
    const lookout = look(site(x, z, a), v)
    return {
      ...stop(
        id,
        no,
        name + ' · ' + no,
        'Նար-Դոս ' + lane + ' նրբ. ' + no,
        lookout,
        [lookout],
        'Nar-Dos Street · ' + name,
      ),
      aliases: ['Nar-Dos Street ' + name + ' ' + no],
    }
  }),
  ...buildings.map(([id, no, x, z, yaw, ...v]) =>
    stop(id, no, 'Nar-Dos ' + no, 'Նար-Դոս ' + no, look(site(x, z, yaw), v), undefined, 'Street view'),
  ),
  ...southVisits
    .filter((q) => !q.existing)
    .map((q) => {
      const pos = point(q.u, q.v),
        a = point(q.x, q.z)
      const lookout = pose(pos, Math.atan2(a.x - pos.x, pos.z - a.z), q.pitch)
      const aliases = [q.name, q.hy]
      if (q.name.includes('Kajaznuni'))
        aliases.push(q.name.replace('Kajaznuni', 'Kajjaznouni'), q.name.replace('Kajaznuni', 'Qajaznuni'))
      if (q.name === 'Nar-Dos 39A') aliases.push('Nar-Dos 39Ա')
      return {
        id: q.id,
        name: q.name,
        hy: q.hy,
        ...lookout,
        lookout,
        walk: [lookout],
        guide: q.name,
        aliases,
      }
    }),
]

export const tyreRacks = narShops
  .filter(({ type, no }) => ['auto', 'tyres'].includes(type) && no !== '118')
  .map(({ id, f, w }) => ({ f, id, x: w * 0.5 - 1.723, z: 0.691 }))
export const narWalls = [
  [storeFrame, shopWalls],
  ...tyreRacks.map(({ f, x, z }) => [f, [{ x, z, w: 1.194, d: 0.389, y: 0, top: 1.653 }]]),
  [narShops.find((q) => q.type === 'hotel').f, pairPots()],
]
function pairPots() {
  return [-1, 1].map((s) => ({ x: s * 3.686, z: 0.47, w: 0.27, d: 0.27, y: 0, top: 2.126 }))
}

export const churchTrees = [
  [-9, -4, 7.17],
  [-9, -10, 8.23],
  [11, -12, 7.71],
  [10.5, 6.49, 9.61],
  [-9, 7.49, 8.62],
  [11, -17.39, 8.17],
  [-3, -19, 8.81],
]
for (let [x, z] of churchTrees) narWalls.push([chapel, [{ x, z, w: 0.177, d: 0.177, y: 0, top: 3.63 }]])
export const parking75 = [
  [-58, 8.91, 3, 0xe3e0d9],
  [-29, 8.99, 1, 0x2b3245],
  [-36, 8.79, 4, 0xfffff7],
  [-20.16, 8.33, 6, 0x48484b],
  [-9.2, 8.44, 2, 0xf0ebe6],
  [20, 8.19, 1, 0xaeb8c0],
]
// Paint ground finishes onto the terrain tile. This also leaves the
// lane lines and pedestrian crossings in front of the shops untouched.
export function narPaving(c, x, z, radius) {
  if (z < 4810 - radius || z > 5200 + radius) return
  for (const q of narShops) {
    const f = q.f
    if (Math.hypot(f.origin.x - x, f.origin.z - z) > radius + 36) continue
    c.save()
    c.translate(f.origin.x, f.origin.z)
    c.rotate(f.angle)
    if (q.type === 'church') {
      c.fillStyle = '#9e968b'
      c.fillRect(-8.23, -17, 16.46, 29.57)
      c.fillStyle = '#b6ada3'
      c.fillRect(-8.17, -16.96, 16.34, 29.456)
      c.fillStyle = '#8f887d'
      for (let i = 0; i <= 8; i++) c.fillRect(-8.16 + 2.04 * i, -16.96, 0.063, 29.45)
      for (let i = 0; i <= 15; i++) c.fillRect(-8.16, 12.386 - i * 1.923, 16.32, 0.067)
    } else {
      c.fillStyle = q.type === 'hotel' ? '#b9a28e' : '#a49e99'
      c.fillRect(-q.w / 2 - 0.38, -0.34, q.w + 0.76, 5.51)
    }
    c.restore()
  }
  const p = storeFrame.origin
  if (Math.hypot(p.x - x, p.z - z) > radius + 71) return
  c.save()
  c.translate(p.x, p.z)
  c.rotate(storeFrame.angle)
  c.fillStyle = '#b5a99c'
  c.fillRect(-66.15, -1, 100.21, 13.8)
  c.fillStyle = '#756f69'
  c.fillRect(-65.34, 5.941, 99.13, 4.91)
  c.fillStyle = '#c1b7a6'
  c.fillRect(-4.78, 0, 9.56, 12.56)
  for (let j = -65; j <= 33; j++) {
    c.fillStyle = '#998e82'
    c.fillRect(j, 0.016, 0.038, 5.913)
  }
  for (let i = -4; i <= 4; i++) {
    c.fillStyle = '#ded7c3'
    c.fillRect(i, 5.943, 0.51, 4.879)
  }
  for (let [a, b] of parking75)
    for (let side of [-1, 1]) {
      c.fillStyle = '#e3d8c1'
      c.fillRect(a + side * 2.898, b - 1.118, 0.118, 2.22)
    }
  c.restore()
}
