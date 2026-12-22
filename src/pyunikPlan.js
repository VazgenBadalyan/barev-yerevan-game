import { frame } from './sites.js'

// Pyunik's academy is at 4/7. The steep red roof at No. 16 across the
// field belongs to the separate Pyunic rehabilitation centre.
const plot = (x, z, a) => frame(-6000 + x, 3000 + z, a)
const rect = (x, z, w, d, top, angle = 0) => ({ x, z, w: w / 2, d: d / 2, y: 0, top, angle })
export const pyunik = plot(-2199.285, 309.365, 1.54789)
export const clay = plot(-2272.54, 285.55, -0.028)
export const end = 51,
  side = 31.63
export const goal = pyunik.world(end, 0)
export const pyunikKick = frame(goal.x, goal.z, pyunik.angle, 52.5, 0)
// OSM 543740696 and 116719153. The broader training lawns east
// of the stand are estimated from the 2021 orthophoto.
export const lawns = [
  [plot(-2144.8, 407.565, 0.257), 64.81, 42.57, true],
  [plot(-2254.5, 445.85, 0.745), 95.25, 40.84, false],
  [plot(-2134.19, 312.58, 1.6072), 102.35, 53.62, false],
  [plot(-2042.9, 370.2, 0.036), 96.65, 68.32, false],
]
export const smallGoals = [-1, 1].flatMap((s) =>
  [-1, 1].map((d) => rect(s * (lawns[0][1] / 2 - 1.995), d * 2.5, 0.093, 0.093, 2.057)),
)
export const clayCourts = []
for (const x of [-20.34, 0, 20.34]) for (const z of [-19.287, 19.287]) clayCourts.push({ x, z })
export const clayWalls = clayCourts.map((p) => rect(p.x, p.z, 12.86, 0.095, 1.074))
for (const s of [-1, 1]) {
  clayWalls.push(rect(s * 30.61, 0, 0.109, 76.984, 3.36))
  // Openings at both ends of the paths between the courts.
  for (const x of [-23.46, 0, 23.46]) clayWalls.push(rect(x, s * 38.56, x === 0 ? 16.66 : 14.21, 0.088, 3.19))
}
export const pyunikWalls = []
for (const s of [-1, 1]) {
  pyunikWalls.push(rect(s * 52.74, 0, 0.078, 7.467, 2.53))
  for (const d of [-1, 1]) pyunikWalls.push(rect(s * 51.87, d * 3.66, 1.872, 0.117, 2.53))
  // The gate on the south end opens to the loop by the clubhouse.
  pyunikWalls.push(rect(s * 54.33, 13.91, 0.09, 38.44, 3.653), rect(s * 54.33, -21.99, 0.09, 22.29, 3.653))
}
pyunikWalls.push(
  rect(0, 35.887, 89.743, 4.286, 2.411),
  rect(-28, -33.273, 52.305, 0.105, 2.353),
  rect(28, -33.273, 52.305, 0.105, 2.353),
)
for (const s of [-1, 1]) pyunikWalls.push(rect(s * 32.65, -34.06, 0.526, 0.526, 17.11))
const spot = { ...pyunik.world(end - 11.77, 0), visit: true, pitch: -0.061, yaw: pyunik.angle + Math.PI / 2 }
const gate = { ...pyunik.world(56.13, -8.221), visit: true, pitch: 0.029, yaw: pyunik.angle - Math.PI / 2 }
export const pyunikPenalty = {
  ...spot,
  name: 'Pyunik penalty',
  hy: 'Փյունիկ մարզադաշտ',
  aliases: ['Pyunik Stadium', 'Pyunik Academy', 'FC Pyunik', 'Փյունիկ', 'Pyuniq Stadium', 'Football'],
  guide: 'Academy pitch · E to shoot',
  curb: gate,
  walk: [gate, pyunik.world(51.3, -8.27), spot],
}
const entry = { ...clay.world(-10.16, 40.27), visit: true, yaw: clay.angle, pitch: 0.04 }
const tennis = { ...clay.world(-10.08, 10.833), visit: true, yaw: clay.angle + 0.336, pitch: -0.029 }
export const tennisWalk = {
  ...tennis,
  name: 'Orange tennis courts',
  hy: 'Օրանժի թենիսի կորտեր',
  aliases: ['Tennis', 'Clay courts'],
  guide: 'Six clay courts beside the football stand',
  curb: entry,
  walk: [entry, tennis],
}
function inside(site, x, z, w, d) {
  const p = site.local(x, z)
  return Math.abs(p.x) < w && Math.abs(p.z) < d
}
export function sportsGround(x, z, m = 0) {
  if (x < -8311 - m || x > -7991 + m || z < 3241 - m || z > 3503 + m) return ''
  if (inside(pyunik, x, z, 54.65 + m, 38.12 + m)) return 'Pyunik Stadium'
  if (inside(clay, x, z, 30.812 + m, 38.731 + m)) return 'Orange tennis courts'
  for (const [a, w, d] of lawns) if (inside(a, x, z, w * 0.5 + m, d * 0.5 + m)) return 'Training ground'
  return ''
}
