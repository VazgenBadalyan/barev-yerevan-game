import { towerWalls } from './saryanSouth.js'
import { yardStoreId } from './saryanStores.js'
import { elevation } from './elevation.js'
import { wineLane, wineLaneWalls } from './sarianYards.js'
import { wash, washId } from './saryanWash.js'
import { frame } from './sites.js'
const local = (u, v, yaw) => frame(u - 6000, v + 3000, yaw)
export const sarian = local(-489.35, -213.65, 2.50508),
  postOffice = local(-791.9, 38.85, -0.82851)
export const museumId = 48277828,
  postId = 18199617,
  gate = -3.49
export const saryanHeights = new Map([
  [museumId, 14.79],
  [washId, 3.89],
  [yardStoreId, 4.09],
  [postId, 59.2],
  // Roof datum is taken at the rear, 2.3 m above the shop pavement.
  [1344566106, 1.83],
  // One low covered gate instead of a guessed two-storey facade.
  [1042654409, 3.86],
])
// Keep the irregular rear wing and both party walls. Cut only the entry
// tunnel and the room reached by that tunnel out of the solid footprint.
const galleryCut = [
  [gate - 1.56, 0],
  [gate - 1.56, -1.51],
  [gate - 1.1, -1.51],
  [gate - 1.1, -2.22],
  [-8.84, -2.22],
  [-8.84, -11.48],
  [8.34, -11.48],
  [8.34, -2.22],
  [gate + 1.1, -2.22],
  [gate + 1.1, -1.51],
  [gate + 1.56, -1.51],
  [gate + 1.56, 0],
]
export function museumFootprint(pts) {
  const ring = []
  for (let i = 0; i < pts.length; i++) {
    let a = pts[i],
      b = pts[(i + 1) % pts.length]
    ring.push(a)
    let u = sarian.local(a.x, a.z),
      v = sarian.local(b.x, b.z)
    if (Math.abs(u.z) < 0.02 && Math.abs(v.z) < 0.02) {
      const cut = u.x < v.x ? galleryCut : [...galleryCut].reverse()
      ring.push(...cut.map(([x, z]) => sarian.world(x, z)))
    }
  }
  return ring
}
export function inSarian(p) {
  if (p.x < -6500 || p.x > -6473 || p.z < 2777 || p.z > 2804) return false
  const { x, z } = sarian.local(p.x, p.z)
  return z <= 0.67 && z > -11.6 && ((z < -2.1 && x > -8.9 && x < 8.45) || Math.abs(x - gate) < 1.58)
}
const wall = (x, z, w, d, top) => ({ x, z, w: w / 2, d: d / 2, y: 0, top })
export const postSteps = Array.from({ length: 9 }, (_, i) => ({
  width: 20.39 + i * 0.319,
  top: 0.408 - 0.131 * i,
  end: 4.163 + i * 0.464,
}))
// Stair between the Saryan kiosk and the garage, facing Pushkin.
// The upper court meets the existing game grade again behind the shops.
export const saryanStair = local(-618.2, -136.32, -0.824)
const foot = 4.8,
  tread = 0.38,
  rise = 0.155,
  width = 6.02
export const halfStair = width / 2
export const runs = []
function flight(count, delta, step = tread) {
  const last = runs.at(-1),
    z = last?.end ?? foot,
    y = last?.top ?? 0
  runs.push({ z, y, count, step, delta, end: z - step * count, top: y + delta * count })
}
flight(12, rise)
flight(1, 0, 1.02)
flight(12, rise)
flight(1, 0, 5.38)
flight(12, -rise)
flight(1, 0, 1.02)
flight(12, -rise)
export function saryanFloor(x, z, wheel) {
  if (x < -6637 || x > -6612 || z < 2845 || z > 2870) return null
  const p = saryanStair.local(x, z)
  if (Math.abs(p.x) > width / 2 || p.z > foot) return null
  for (const r of runs) {
    if (p.z <= r.end) continue
    const n = (r.z - p.z) / r.step
    if (wheel) {
      const slope = r.delta / r.step
      wheel.gradeX = -Math.sin(saryanStair.angle) * slope
      wheel.grade = Math.cos(saryanStair.angle) * slope
      wheel.floor = r.y + n * r.delta + 0.008
    }
    return r.y + (Math.floor(n) + (r.delta > 0 ? 1 : 0)) * r.delta
  }
  return null
}
const stairRails = runs.flatMap((r) =>
  [-1, 1].map((s) =>
    wall((s * width) / 2, (r.z + r.end) / 2, 0.28, r.z - r.end, Math.max(r.y, r.top) + 0.95),
  ),
)
stairRails.push(
  wall(0, (foot + runs[2].end) / 2, 0.064, foot - runs[2].end, runs[2].top + 0.95),
  wall(3.94, -6.36, 1.14, 2.91, 3),
  wall(-6, 3.32, 4.21, 0.54, 0.88),
  wall(6.81, -1.39, 4.03, 1.21, 4.1),
)
const postDatum = elevation(postOffice.origin.x, postOffice.origin.z)
// A stepped fence follows the drop towards the south end of the site.
// Store top elevations in world space like other registered street walls.
function fence(x, z, w, angle = 0) {
  const p = postOffice.world(x, z)
  return { ...wall(x, z, w, 0.23, elevation(p.x, p.z) + 3.61), angle }
}
export const postFence = [
  ...[-21, -7, 7, 21].map((x) => fence(x, 9.95, 14)),
  ...[-1, 1].flatMap((s) => [6.95, 0.95, -5.05].map((z) => fence(s * 28, z, 6, (-s * Math.PI) / 2))),
]
export const postBase = postDatum
export function postFloor(x, z) {
  if (x < -6801 || x > -6776 || z < 3029 || z > 3054) return null
  const p = postOffice.local(x, z)
  if (p.z < 0 || p.z > 7.88 || Math.abs(p.x) > 11.49) return null
  const tread = postSteps.find((q) => p.z <= q.end && Math.abs(p.x) <= q.width * 0.5)
  return tread ? Math.max(elevation(x, z), postDatum + tread.top) : null
}
const bakery = local(-849.45, 56.35, Math.atan2(-5.3, -5.7))
const counterLevel = elevation(bakery.origin.x, bakery.origin.z)
export const saryanWalls = [
  ...towerWalls,
  [wineLane, wineLaneWalls],
  [bakery, [wall(-2.29, 0.94, 0.08, 1.6, counterLevel + 0.98), wall(0.38, 0.24, 4.06, 0.56, counterLevel + 1.06)]],
  [saryanStair, stairRails],
  [postOffice, [-1, 1].map((s) => wall(12.5 * s, 2.307, 3.058, 4.162, postDatum + 1.189)).concat(postFence)],
  [
    sarian,
    [
      { ...wall(gate, -1.67, 2.29, 0.34, 3.5), carsOnly: true },
      wall(-0.694, -9.982, 11.08, 2.976, 1.23),
      wall(5.919, -5.839, 0.701, 2.64, 0.51),
      wall(-8.532, 0.527, 2.946, 1.085, 12.7),
    ],
  ],
]
const stop = (site, name, hy, x, z, pitch, angle, guide, id, aliases = []) => {
  const pose = { ...site.world(x, z), yaw: site.angle + angle, pitch, visit: true }
  return { ...pose, id, name, hy, aliases, lookout: pose, walk: [pose], guide }
}
export const studioDoor = stop(
  sarian,
  'Saryan gallery',
  'Սարյանի ցուցասրահ',
  gate,
  4.45,
  0.067,
  0,
  'Walk through the arch to see the easels',
  null,
  ['Sarian gallery', 'Studio gallery', 'Saryan studio'],
)
export const easelView = stop(
  sarian,
  'At the easels',
  'Նկարակալների մոտ',
  gate,
  -5.617,
  0.129,
  0.59,
  'Walk back through the arch to Saryan Street',
  null,
  ['Saryan easels inside'],
)
easelView.walk = [studioDoor.lookout, easelView.lookout]
easelView.curb = studioDoor.lookout
export const oldPost = stop(
  postOffice,
  'Former HayPost tower',
  'Հայփոստի նախկին շենք',
  -14.4,
  32.45,
  0.526,
  0.29,
  '22 Saryan · October 2026 · Look above the construction fence',
  postId,
  ['HayPost', 'General Post Office', 'Saryan 22', '22 Saryan'],
)
const house = (n, id, u, v, a, x, z, pitch, turn = 0) =>
  stop(local(u, v, a), 'Saryan ' + n, 'Սարյանի ' + n, x, z, pitch, turn, 'View from the street', id)
export const stairVisit = stop(
  saryanStair,
  'Saryan steps',
  'Սարյանի աստիճաններ',
  -1.57,
  6.96,
  0.19,
  0,
  'Take the steps opposite Pushkin Street',
  null,
  ['Pushkin steps', 'Saryan 12/2'],
)
export const ringo = stop(
  bakery,
  'Ringo',
  'Ռինգո',
  0,
  3.86,
  0.096,
  0,
  '24 Saryan · Walk uphill on Demirchyan for a ponchik at the red sign',
  1344566106,
  ['Saryan 24', '24 Saryan', 'Ponchik', 'Փքաբլիթ'],
)
ringo.curb = bakery.world(-52, 3.8)
ringo.walk.unshift(ringo.curb)
ringo.entrance = bakery.world(0.38, 1.25)
ringo.cafe = {
  ...ringo.entrance,
  name: 'Ringo',
  district: 'ՍԱՐՅԱՆ',
  sign: 'ՌԻՆԳՈ',
  color: '#b41533',
  items: [
    ['Cream ponchik', 400, 25],
    ['Potato pirozhki', 450, 30],
  ],
}
ringo.walk.push(ringo.entrance)
export const muralView = stop(
  wineLane,
  'Saryan mural',
  'Սարյանի որմնանկարը',
  11.66,
  5.69,
  0.239,
  -1.044,
  '6 Saryan · Walk past the terrace into the courtyard or cross to the museum',
  null,
  ['Saryan 6', 'Painted wall', 'Wine lane'],
)
export const autoWash = stop(
  wash,
  'VV Auto Wash',
  'Ավտոլվացման կետ',
  2.03,
  9.2,
  0.035,
  -0.217,
  '33/3 Saryan · Follow the drive behind the apartments to the open bay',
  washId,
  ['Saryan 33/3', 'Car wash', 'VV', 'Ավտոլվացում'],
)
autoWash.curb = { x: -6845, z: 3470 }
autoWash.walk.unshift(
  autoWash.curb,
  { x: -6835, z: 3479 },
  { x: -6817, z: 3478 },
  { x: -6804, z: 3476 },
  { x: -6796, z: 3472 },
)
export const saryanWalk = [
  studioDoor,
  easelView,
  muralView,
  stairVisit,
  house(12, 482805050, -600.55, -153.1, -0.78781, -6.7, 22.95, 0.218, 0.289),
  house(20, 82550747, -735.75, -5.1, -0.81422, 0, 21.84, 0.253),
  house(25, 119521902, -715.15, 10.1, 2.31635, -7.32, 21.51, 0.267, 0.326),
  oldPost,
  ringo,
  house(29, 49735113, -841.18, 350.8, 1.538, 0, 41, 0.371),
  autoWash,
  house(36, 543673142, -862.79, 538.47, -1.922, 0, 48, 0.439),
]
export function reserveSaryan(x, z) {
  if (x > -640 && x < -602 && z > -161 && z < -119) {
    const p = saryanStair.local(x - 6000, z + 3000)
    if (p.z < 6 && p.z > -22 && Math.abs(p.x) < 4.2) return true
  }
  if (x > -533 && x < -455 && z > -260 && z < -203) {
    const p = sarian.local(x - 6000, z + 3000)
    if (p.z < 4.86 && p.z > -20.2 && Math.abs(p.x) < 12.6) return true
    if (p.z > 0 && p.z < 29 && Math.abs(p.x - gate) < 3.56) return true
  }
  if (x > -846 && x < -737 && z > -6 && z < 96) {
    const p = postOffice.local(x - 6000, z + 3000)
    return Math.abs(p.x) < 22 && p.z > -1.3 && p.z < 16.95
  }
  return false
}
