import { frame } from './sites.js'
import { elevation } from './elevation.js'

// World frames are measured along the exposed edges of the mapped blocks.
// Positive local Z points out to the pavement. The ninth building faces
// Koryun even though its postal address is on Teryan.
const site = (x, z, a) => frame(-6000 + x, 3000 + z, a)
export const children = site(153.1, 98.35, 2.32917),
  district = site(155.35, 45.05, 2.31985),
  aghbalyan = site(277.6, -80.5, 2.3143),
  agrarian = site(570.9, -417.7, 2.31077),
  national = site(727.4, -583.25, 2.31145),
  ninth = site(553.55, -559.5, 0.52607),
  citadel = site(618.43, -513.07, 0.589),
  architects = site(718.15, -675.55, -0.82818),
  chemistry = site(808.1, -715.8, -0.80679)

// Model heights for the street walls. The two tall halls of the Print
// House sit over a raised basement. No. 70 and No. 89 had six inferred
// floors. Only about three main rows are visible from the street.
export const teryanStreetHeights = new Map([
  [133008184, 12.86],
  [476297814, 14.25],
  [219747284, 13.19],
  [217516901, 8.74],
])
export const teryanHeights = new Map([
  [523264552, 10.5],
  [523264553, 34.7],
  [32804201, 14.16],
  [32804180, 13.47],
  [32861143, 14.74],
  [133000055, 16.24],
  // The mapped parts of the two reading rooms duplicate the main outline.
  [18319282, 11.86],
  [133000049, 17.65],
  [49173321, 34.85],
  [49173256, 18.78],
  [49173261, 10.7],
])
// The entrance sits in the re-entrant corner of the two reading rooms.
export const flight = { x: 8.68, from: -1.49, start: 0.34, n: 23, run: 0.377, rise: 0.171, width: 3.85 }
export const foot = flight.start + flight.n * flight.run
export const reader = children.local(-6000 + 125.47, 3000 + 86.81)
export function bookFloor(x, z) {
  if (x < -5864 || x > -5848 || z < 3094 || z > 3110) return
  const p = children.local(x, z)
  if (Math.abs(p.x - flight.x) > flight.width / 2 || p.z > foot || p.z < flight.from) return
  return Math.min(flight.n, 1 + Math.floor((foot - p.z) / flight.run)) * flight.rise
}
const wall = (x, z, w, d, top) => ({ x, z, w: w / 2, d: d / 2, top, y: 0 })
const high = (f, x, z) => {
  const p = f.world(x, z)
  return elevation(p.x, p.z)
}
export const teryanWalls = [
  [
    children,
    [
      wall(reader.x, reader.z, 1.76, 0.87, 1.79),
      // Keep the player in front of the carved door leaves and their handles.
      wall(flight.x, -1.69, 4.4, 1.88, 12.25),
      ...[-1, 1].map((s) =>
        wall(flight.x + s * 2.03, (foot + flight.from) / 2, 0.24, foot - flight.from, 5.22),
      ),
      ...[14.1, 19.8].flatMap((z) => [5.18, 12.18].map((x) => wall(x, z, 2, 0.74, 0.86))),
    ],
  ],
  [
    national,
    Array.from({ length: 15 }, (_, j) => {
      const a = (j - 7) * 0.061,
        x = 20 + 17.4 * Math.sin(a),
        z = -14.23 + 17.4 * Math.cos(a)
      return { ...wall(x, z, 1.09, 0.65, high(national, x, z) + 17.68), angle: -a }
    }),
  ],
  [ninth, [wall(0, 0.445, 14.4, 1.04, high(ninth, 0, 0) + 7.42)]],
]
export function onTeryanCourt(x, z) {
  if (x > 82 && x < 215 && z > 22 && z < 170) {
    const p = children.local(x - 6000, z + 3000)
    if (p.x > -5 && p.x < 18 && p.z > -3 && p.z < 38) return true
    const q = district.local(x - 6000, z + 3000)
    if (Math.abs(q.x) < 8 && q.z > 0 && q.z < 6) return true
  }
  if (x < 232 || x > 792 || z > 0 || z < -748) return false
  for (const [f, c, w, l] of [
    [aghbalyan, 0, 7, 10],
    [national, 20, 9.5, 5],
    [ninth, 0, 9, 16],
    [architects, 0, 10, 43],
    [agrarian, 0, 4.3, 4],
  ]) {
    const p = f.local(x - 6000, z + 3000)
    if (Math.abs(p.x - c) < w && p.z > -0.5 && p.z < l) return true
  }
  return false
}
function pose(f, x, z, pitch = 0, turn = 0) {
  return { ...f.world(x, z), yaw: f.angle + turn, pitch, visit: true }
}
function stop(id, name, hy, view, guide, aliases = [], walk = [view]) {
  return { id, name, hy, aliases, lookout: view, ...view, walk, guide }
}
const house = (id, no, x, z, tx, tz, pitch = 0.24) =>
  stop(
    id,
    'Teryan ' + no,
    'Տերյան ' + no,
    pose(site(x, z, Math.atan2(tx - x, z - tz)), 0, 0, pitch),
    'Street view',
  )
const atStairs = pose(children, flight.x, 22.3, 0.222)
const nearLamp = pose(children, 9, 30.31, -0.075, 0.375)
export const khnko = stop(
  32804201,
  'Khnko Aper Library',
  'Խնկո Ապոր գրադարան',
  atStairs,
  'Walk up the painted steps to the carved doors',
  [
    'National Children’s Library',
    'Khnko Aper',
    'Khnko Aper National Children’s Library',
    "Children's Library",
    'Խնկո Ապոր անվան ազգային մանկական գրադարան',
  ],
  [
    pose(children, flight.x, 34),
    atStairs,
    pose(children, flight.x, foot + 0.74),
    pose(children, flight.x, -0.08),
  ],
)
khnko.curb = children.world(flight.x, 43)
export const byBooks = stop(
  null,
  'The Reader',
  'Ընթերցողը',
  nearLamp,
  'Look for the lamp beside the open book',
  ['Monument to the Reader', 'Book sculpture'],
)
byBooks.curb = khnko.curb
export const teryan = [
  house(464554695, 3, -179.74, 397.15, -189.7, 387.6),
  stop(
    533016568,
    'Courtyard by Marriott Yerevan',
    'Քորթյարդ Մարիոթ',
    pose(site(-146.74, 365.68, -0.689), 0, 0, 0.285),
    '5 Teryan · Look above the terrace',
  ),
  house(1011874376, 23, -46.86, 260.73, -63.28, 245.19),
  house(217834448, 42, 83.34, 95.63, 97.8, 108.4),
  byBooks,
  khnko,
  stop(
    32804180,
    'Kentron Administration',
    'Կենտրոն վարչական շրջան',
    pose(district, 3, 24, 0.185, -0.124),
    '44 Teryan · Sayat-Nova corner',
    ['Kentron Municipality'],
  ),
  house(678756166, 52, 219.84, -55.2, 234.3, -41.95),
  stop(
    32861143,
    'Nikol Aghbalyan School',
    'Նիկոլ Աղբալյանի անվան դպրոց',
    pose(aghbalyan, 0, 27, 0.19),
    '54 Teryan · School No. 19',
    ['School 19', 'Դպրոց 19'],
  ),
  house(820111173, 69, 318, -135.78, 299.2, -153.14),
  house(217850628, 62, 379.08, -229.93, 393.45, -217.05),
  house(820106663, 83, 383.67, -208.38, 365.44, -224.72),
  stop(
    133000055,
    'Agrarian University · Teryan wing',
    'Ագրարային համալսարան',
    pose(agrarian, 0, 21, 0.24),
    '68/6 Teryan · University wing',
    ['Agrarian University'],
  ),
  stop(
    49173321,
    'Polytechnic · Building 9',
    'Պոլիտեխնիկի 9-րդ մասնաշենք',
    pose(ninth, 12.1, 47.3, 0.284, -0.25),
    '105/9 Teryan · The red arch faces Koryun',
    ['Polytechnic', 'NPUA 9', 'Polytechnic 9'],
  ),
  stop(
    133000049,
    'National Library of Armenia',
    'Հայաստանի ազգային գրադարան',
    pose(national, 19.9, 25.57, 0.23),
    '72 Teryan · The curved stone entrance',
    ['National Library', 'NLA', 'Ազգային գրադարան'],
  ),
  stop(
    49173256,
    'Architecture University',
    'Ճարտարապետության և շինարարության համալսարան',
    pose(architects, 0, 25.5, 0.229),
    '105 Teryan · The university forecourt',
    ['NUACA', 'Architecture and Construction'],
  ),
  stop(
    49173261,
    'Polytechnic · First building',
    'Պոլիտեխնիկի առաջին մասնաշենք',
    pose(chemistry, 0, 27.4, 0.143),
    '105/2 Teryan · The older campus',
    ['Polytechnic 1', 'NPUA 1'],
  ),
  stop(
    523264552,
    'Citadel Business Center',
    'Ցիտադել բիզնես կենտրոն',
    pose(citadel, 23, 35, 0.28, -0.63),
    '105/1 Teryan · At the corner of Koryun',
    ['Citadel', 'Citadel Business Centre', 'Ցիտադել'],
  ),
]
export function teryanPaving(c) {
  for (const [f, x, y, w, h] of [
    [children, 1, -1.55, 13.36, 38.26],
    [ninth, -12.4, 0, 24.8, 14.82],
    [architects, -9, 0, 18, 41.38],
  ]) {
    c.save()
    c.translate(f.origin.x, f.origin.z)
    c.rotate(f.angle)
    c.fillStyle = '#bcab95'
    c.fillRect(x, y, w, h)
    c.strokeStyle = '#8c7967'
    c.lineWidth = 0.055
    c.beginPath()
    for (let a = x; a < x + w; a += 1.18) {
      c.moveTo(a, y)
      c.lineTo(a, y + h)
    }
    for (let b = y; b < y + h; b += 0.91) {
      c.moveTo(x, b)
      c.lineTo(x + w, b)
    }
    c.stroke()
    for (const side of [-1, 1]) {
      c.fillStyle = '#82665a'
      c.fillRect((f === children ? flight.x : 0) + side * (f === children ? 2.63 : 5.54) - 0.11, y, 0.22, h)
    }
    c.restore()
  }
}
