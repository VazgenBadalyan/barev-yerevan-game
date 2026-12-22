import { frame } from './sites.js'
import { elevation } from './elevation.js'
const east = -6000,
  south = 3000
export const toumanian = frame(east - 426, south - 305.8, -0.783)
const lastRise = 0.146
export const landingDepth = 2.69
export const poetTreads = Array.from({ length: 54 }, (_, i) => {
  const start = landingDepth + i * 0.308 + Math.floor(i / 18) * 1.093
  const end = start + 0.308 + ((i + 1) % 18 === 0 && i < 53 ? 1.093 : 0)
  return { start, end, number: 54 - i, half: 3.42 + (i >= 18 ? 0.18 : 0) + (i >= 36 ? 0.18 : 0) }
})
const foot = poetTreads.at(-1).end
const base = (point) => elevation(point.x, point.z)
export const museumDatum = base(toumanian.origin)
const heel = base(toumanian.world(0, foot)) - museumDatum
for (const step of poetTreads) step.top = heel + step.number * lastRise
export const terrace = poetTreads[0].top
export function onPoetSteps(x, z) {
  if (x < east - 436 || x > east - 405 || z < south - 315 || z > south - 284) return
  const { x: u, z: v } = toumanian.local(x, z)
  if (v < 0 || v >= foot || Math.abs(u) > 8.8) return
  if (v < landingDepth) return poetTreads[0]
  const group = Math.min(2, Math.floor((v - landingDepth) / (18 * 0.308 + 1.093)))
  const i = group * 18 + Math.min(17, Math.floor((v - landingDepth - group * (18 * 0.308 + 1.093)) / 0.308))
  const step = poetTreads[i]
  if (step && Math.abs(u) <= step.half + 0.145) return step
}
export function terraceHeight(x, z) {
  const step = onPoetSteps(x, z)
  if (step) return museumDatum + step.top
}
export const gardenBanks = []
for (const side of [-1, 1]) {
  for (let k = 0; k < 3; k++) {
    const step = poetTreads[k * 18],
      last = poetTreads[k * 18 + 17],
      outer = 8.93 - k * 0.274
    gardenBanks.push({
      x: side * (step.half + outer) * 0.5,
      z: (step.start + last.end) / 2,
      w: (outer - step.half) / 2,
      d: (last.end - step.start) / 2,
      y: -1,
      top: museumDatum + step.top + 0.2,
    })
  }
  gardenBanks.push({
    x: side * 6.21,
    z: landingDepth - 0.126,
    w: 2.809,
    d: 0.123,
    y: 0,
    top: museumDatum + terrace + 1.06,
  })
}
export const schoolYard = frame(east + 479.1, south - 146.25, -2.38)
// Local metres from the recessed entrance wall. Shared by the court
// model and collision so the landing cannot float above the walk.
export const schoolFlight = Array.from({ length: 7 }, (_, i) => ({
  width: 19.62 - i * 0.961,
  depth: 3.62 - 0.348 * i,
  top: 0.08 + (i + 1) * 0.148,
}))
export const poetBed = 9.88
export const gateLine = 18.73
export function forecourtFloor(x, z, wheel) {
  if (x > east + 614 && x < east + 633 && z > south + 85 && z < south + 103) {
    const p = loft.local(x, z)
    const u = Math.abs(p.x - loftDoor)
    if (p.z >= 0 && p.z < 2.78 && u <= 1.887) return loftSteps.at(-1).top
    if (p.z > 0.264 && p.z < 2.706 && p.x < loftDoor) {
      for (let i = loftSteps.length - 1; i >= 0; i--) {
        const step = loftSteps[i]
        if (u > step.run) continue
        if (wheel) {
          wheel.gradeX = (0.16 / 0.322) * Math.cos(loft.angle)
          wheel.grade = (0.16 / 0.322) * Math.sin(loft.angle)
        }
        return step.top
      }
    }
  }
  if (x < east + 461 || x > east + 510 || z < south - 177 || z > south - 129) return
  const p = schoolYard.local(x, z)
  if (p.z < 0 || p.z > gateLine + 0.22 || Math.abs(p.x) > 24.26) return
  for (let i = schoolFlight.length - 1; i >= 0; i--) {
    const step = schoolFlight[i]
    if (p.z <= step.depth && Math.abs(p.x) <= step.width / 2) {
      if (wheel && p.z > step.depth - 0.348) {
        const slope = 0.148 / 0.348
        wheel.gradeX = -Math.sin(schoolYard.angle) * slope
        wheel.grade = Math.cos(schoolYard.angle) * slope
      }
      return step.top
    }
  }
  return 0.08
}
export const scienceHouse = frame(east - 177.5, south - 385.65, -0.138)
export const arcades = [
  { site: frame(east - 122.45, south - 275.4, -1.521), length: 16.81, r: 2.69 },
  { site: frame(east - 125.61, south - 237.72, -1.518), length: 16.86, r: 2.793 },
]
export function inArch(p) {
  if (p.x < east - 148 || p.x > east - 116 || p.z < south - 283 || p.z > south - 231) return false
  return arcades.some(({ site, length, r }) => {
    const q = site.local(p.x, p.z)
    return Math.abs(q.x) < r + 0.17 && q.z > -length - 1.6 && q.z < 1.6
  })
}
export function facingDownhill(p, heading) {
  if (Math.cos(heading - toumanian.angle) > 0.425) return false
  return onPoetSteps(p.x, p.z)?.number >= 34
}
export const loft = frame(east + 629.1, south + 95.95, 0.813639)
export const loftDoor = -2.752
export const loftSteps = Array.from({ length: 7 }, (_, i) => ({
  run: 1.887 + (7 - i) * 0.322,
  top: 0.16 * (i + 1),
}))
const view = (x, z, yaw, pitch) => ({ x: x + east, z: z + south, yaw, pitch, visit: true })
function stop(id, name, hy, aliases, x, z, u, v, pitch = 0.178) {
  const a = view(x, z, Math.atan2(u - x, z - v), pitch)
  return { id, name, hy, aliases, ...a, lookout: a, walk: [a] }
}
const p = toumanian.world(0, foot + 1.79)
export const museumStart = stop(
  82550786,
  '54 steps',
  '54 աստիճան',
  ['Tumanyan steps', 'Moskovyan 40'],
  p.x - east,
  p.z - south,
  -426,
  -305.8,
  0.356,
)
export const powerHouse = stop(
  217850619,
  'Power Engineers’ House',
  'Էներգետիկների տուն',
  ['Moskovyan 31', 'Power Engineers House'],
  -102,
  -379,
  -112,
  -353,
  0.247,
)
function passageVisit({ site, length }, name, hy, alias) {
  const a = site.world(0, 24.48),
    b = site.world(0, -length - 1.84)
  const stopAt = stop(217850619, name, hy, [alias], a.x - east, a.z - south, b.x - east, b.z - south, 0.118)
  stopAt.walk.push({ ...b, yaw: site.angle, pitch: 0.01, visit: true })
  stopAt.tour = 'Walk through arch'
  stopAt.guide = 'Continue straight into the yard · Slow down at the far end'
  stopAt.driveIn = { ...site.world(0, 9.6), yaw: site.angle }
  return stopAt
}
export const alleyStart = passageVisit(arcades[0], 'Zoryan arch', 'Զորյանի կամար', 'Zoryan passage')
export const southArch = passageVisit(arcades[1], 'South arch', 'Հարավային կամար', 'South Zoryan passage')
export const scienceStop = stop(
  49770046,
  'House of Scientists',
  'Գիտնականների տուն',
  ['Moskovyan 22', 'Scientists House'],
  -176,
  -373,
  -177.5,
  -385.65,
  0.204,
)
export const schoolViewpoint = stop(
  32861125,
  'Pushkin School',
  'Պուշկինի անվան դպրոց',
  ['Moskovyan 17', 'School No 8', 'Pushkin School No 8'],
  496,
  -164,
  479,
  -146,
  0.236,
)
// The main coffee counter faces the pond. Edge 2 runs west from
// (362.3,-311.2) rather than south towards the road.
export const pondCounter = frame(east + 358.45, south - 313, Math.atan2(-3.6, -7.7))
export const counterPlaces = [
  [-2.88, 3.734, true],
  [2.86, 3.534, false],
  [-5.83, 4.246, false],
  [5.72, 4.57, false],
]
const terracePlace = pondCounter.world(0, 3.92)
export const waterside = stop(
  1430212881,
  '202°F by the pond',
  'Սուրճ լճակի մոտ',
  ['Moskovyan 6/10', '202°F Moskovyan'],
  terracePlace.x - east,
  terracePlace.z - south,
  358.45,
  -313,
  0.043,
)
export const lakeOrder = {
  ...pondCounter.world(0, 1.94),
  name: waterside.name,
  district: 'ՄՈՍԿՈՎՅԱՆ 6/10',
  items: [
    ['Armenian coffee', 750, 35],
    ['Coffee and gata', 1400, 60],
  ],
}
// The shortest line to the road crosses the shop. Go around the
// refrigerator, then along the clear side of the tables to the doors.
waterside.cafe = lakeOrder
waterside.curb = pondCounter.world(-9, -15)
waterside.walk = [pondCounter.world(-6.71, 1.773), { ...waterside.lookout, ...pondCounter.world(0, 1.94) }]
waterside.guide = 'E to order at the glass doors · Look out over the water'
export const mosStops = [
  waterside,
  stop(
    1077986484,
    'Moskovyan 6/3',
    'Մոսկովյան 6/3',
    ['6/3 Moskovyan'],
    444.15,
    -241.22,
    453.75,
    -245.11,
    0.051,
  ),
  stop(
    1077986485,
    'Moskovyan 17/4',
    'Մոսկովյան 17/4',
    ['17/4 Moskovyan'],
    541.6,
    -149.25,
    547.21,
    -153.65,
    0.048,
  ),

  museumStart,
  stop(119476956, 'Moskovyan 28', 'Մոսկովյան 28', ['28 Moskovyan'], -269, -332.5, -274, -357, 0.34),
  scienceStop,
  powerHouse,
  alleyStart,
  southArch,
  stop(
    217850627,
    'Spendiarian 5',
    'Սպենդիարյան 5',
    ['Spendiarian Street 5', 'Aleksandr Spendiarian 5'],
    -225,
    -180,
    -204,
    -181,
    0.23,
  ),
  schoolViewpoint,
  stop(49734480, 'The Loft', 'Լոֆթ', ['Moskovyan 3A', 'Moskovyan 3Ա'], 617.76, 92.52, 626.49, 94.63, 0.23),
]
export function mosReserve(x, z) {
  return (
    (x > -443 && x < -401 && z > -326 && z < -279) ||
    (x > -203 && x < -150 && z < -379 && z > -409) ||
    (x > -198 && x < -106 && z > -331 && z < -200) ||
    (x > 439 && x < 522 && z > -201 && z < -118)
  )
}
export const schoolSpruces = [
  [-1.055, poetBed - 0.21, 3.88],
  [1.055, poetBed - 0.21, 3.82],
  [-11.31, 3.781, 3.22],
  [11.31, 3.781, 3.35],
]
export const mosTrees = [
  ...schoolSpruces.map(([u, v, h]) => {
    const p = schoolYard.world(u, v)
    return [p.x - east, p.z - south, h, 3]
  }),
  ...[-1, 1].flatMap((s) =>
    [5.38, 14.33, 23.28].map((x, i) => {
      const p = schoolYard.world(s * x, 22.6)
      return [p.x - east, p.z - south, [5.42, 7.91, 8.61][i], i === 1 ? 2 : 1]
    }),
  ),
  [-191, -381.5, 9.71, 1],
  [-187, -381.7, 8.36, 2],
  [-166.1, -383.7, 9.32, 1],
  [-162, -382.8, 8.16, 2],
  [-148.5, -283.5, 9.33, 1],
  [-150, -263, 8.722, 2],
  [-156.5, -273.5, 8.91, 1],
  [-193, -229, 6.52, 2],
  [-183, -225, 8.49, 1],
  [-148, -228, 9.19, 1],
  [448, -161, 10.5, 1],
  [455, -169, 8.95, 2],
  [467, -176, 9.88, 1],
  [510.5, -139.5, 8.12, 1],
]
