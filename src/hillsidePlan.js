import { laneTrees, laneCars, laneWalks, lanePaving } from './firstLanePlan.js'
import { elevation } from './elevation.js'
import { frame } from './sites.js'
const east = -6000,
  south = 3000
// Map metres. The three walled gardens follow the gradient independently.
export const quarter = frame(east, south, 0)
export const assemblyWall = frame(east - 619.75, south - 576, Math.PI / 2)
export const gardenLane = frame(east - 641, south - 412, Math.PI)
export const cornerShop = frame(east - 642.26, south - 412, -Math.PI / 2)
export const playground = frame(east - 675, south - 297, 0)
export const bakery = frame(east - 936.25, south - 452.7, 1.32581766)
export const breadSteps = {
  center: -7.41,
  half: 1.401,
  foot: 0.617,
  rise: 0.163,
  run: 0.302,
  n: 9,
  door: -3.61,
}
export function bakeryFloor(x, z, wheel) {
  if (Math.abs(x - bakery.origin.x) > 12 || Math.abs(z - bakery.origin.z) > 12) return null
  const q = bakery.local(x, z),
    s = breadSteps
  if (Math.abs(q.x - s.center) > s.half || q.z > s.foot || q.z < s.door - 0.08) return null
  const n = Math.floor((s.foot - q.z) / s.run)
  if (wheel && n < s.n) {
    wheel.gradeX = (Math.sin(bakery.angle) * s.rise) / s.run
    wheel.grade = (-Math.cos(bakery.angle) * s.rise) / s.run
  }
  return elevation(bakery.origin.x, bakery.origin.z) + 0.465 + Math.min(n + 1, s.n) * s.rise
}
export const grill = frame(east - 930, south - 431.25, 1.28039438)
// Wall runs are independent from the building footprints behind them.
// First point is on the viewer's left. Leave alley mouths and kitchen
// approaches open. The red awning is a street study without a map ID.
export const proshyanEdges = [
  [-915, -641, -918.3, -613, 'timber'],
  [-921.6, -592.5, -925.2, -570, 'timber'],
  [-925.2, -570, -927.6, -552.7, 'arch'],
  [-929.1, -535.8, -932.9, -516.2, 'rust'],
  [-951.7, -410.8, -961.3, -436.2, 'white'],
  [-961.3, -436.2, -968.4, -464, 'drive'],
  [-968.4, -464, -968.4, -476.2, 'white'],
].map(([x, z, u, v, kind]) => ({
  kind,
  width: Math.hypot(x - u, z - v),
  site: frame(east + (x + u) / 2, south + (z + v) / 2, Math.atan2(v - z, u - x)),
}))
// Keep the lobby casings, private gates and planting along the actual
// outline used by the wall batch. Coordinates are in whole-game metres.
export function assemblyEdges(blocks) {
  const result = []
  for (const b of blocks) {
    const edges = b.id === 542146079 ? [20, 21] : b.id === 503513249 ? [3] : b.id === 82681437 ? [1] : null
    if (!edges) continue
    for (const k of edges) {
      const p = b.pts[k],
        q = b.pts[(k + 1) % b.pts.length]
      const site = frame((p.x + q.x) / 2, (p.z + q.z) / 2, Math.atan2(q.z - p.z, q.x - p.x))
      result.push({ id: b.id, site, w: Math.hypot(q.x - p.x, q.z - p.z) })
    }
  }
  return result
}
// Circumference shared with the rendered north bays, in local metres.
export const lobbyRadius = 1.54
export function registerLobbies(net, site, w) {
  const r = w * lobbyRadius,
    offset = Math.sqrt(r * r - (w * w) / 4)
  const walls = Array.from({ length: 16 }, (_, i) => {
    const x = w * ((i + 0.5) / 16 - 0.5),
      depth = Math.sqrt(r * r - x * x) - offset + 0.312
    const at = site.world(x, depth),
      y = elevation(at.x, at.z)
    return { x, z: depth * 0.5, w: w / 32, d: depth * 0.5, y: y - 0.28, top: y + 3.68 }
  })
  net.registerSite(site, walls)
}
export const gym = frame(east - 614.7, south - 393.7, -0.029841885)
export const westGates = [
  // start, end in metres south of the local origin. Leave both side roads clear.
  [-142, -36],
  [-26, -13],
  [-3, 7],
  [15, 65],
  [69, 88],
]
// Low retaining walls and the painted entrances on the opposite footway
// These walls face east. Leave the measured kerb return at the clinic clear.
export const upperLane = frame(east - 642.21, south - 512, -Math.PI / 2)
export const gardenWalls = [
  [-36, -25.35],
  [-22.65, -3.07],
  [-0.93, 9],
  [15, 52],
  [58, 89],
]
export const trees = [...laneTrees]
for (const [side, along] of [
  [
    -1,
    [
      -707, -692, -679, -667, -646, -635, -621, -598, -583, -567, -550, -540, -525, -501, -477, -450, -437,
      -418, -390, -381, -364, -350, -333, -314, -300,
    ],
  ],
  [
    1,
    [
      -697, -681, -665, -651, -639, -623, -595, -579, -555, -541, -524, -510, -499, -487, -473, -460, -449,
      -425, -413, -379, -365, -351, -320,
    ],
  ],
]) {
  for (const [i, z] of along.entries()) {
    const x = -631.14 - 0.009 * (z + 540) + side * 7.52
    trees.push([x, z, 10.1 + Math.sin(i * 5.17 + side) * 1.85, i % 9 === 3 ? 2 : 1])
  }
}
for (let i = 0; i < 23; i++) {
  const z = -703 + i * 9.28
  if (Math.abs(z + 605) > 7 && Math.abs(z + 565) > 6)
    trees.push([-614 + Math.sin(i * 3.54) * 3, z, 11.5 + 2.1 * Math.cos(i), 1])
}
for (const [x, z, h] of [
  // Separated groups along the low wall and the lawns, with an open
  // diagonal route between the two apartment ends.
  [-816, -199, 7.78],
  [-821, -172, 6.83],
  [-832, -172, 8.374],
  [-811, -173, 8.65],
  [-830, -194, 7.35],
  [-804, -179, 6.53],
  [-858, -203, 8.96],
  [-851, -196, 7.98],
  [-808, -243, 7.36],
  [-831, -249, 7.258],
  [-841, -250, 8.31],
  [-682, -293, 9.1],
  [-679, -301, 8.2],
  [-667, -301, 10],
  [-675, -285, 7],
  [-655, -300, 9],
  [-654, -285, 10.2],
  [-664, -418, 7.2],
  [-661, -394, 7.8],
  [-649, -402, 5.8],
  [-646, -488, 9.4],
  [-646, -544, 10],
  [-621, -419, 9.2],
  [-949, -421, 9.5],
  [-960, -435, 11],
  [-963, -449, 9.2],
  [-967, -463, 10],
  [-958, -414, 8.4],
  [-916, -401, 8.6],
  [-932, -443, 6.3],
  [-919, -389, 5],
  [-915.5, -648, 9.2],
  [-917.9, -633, 11.1],
  [-920.4, -616, 8.4],
  [-923.2, -596, 10.5],
  [-925.7, -577, 11.6],
  [-929.4, -556, 8.1],
  [-938.3, -514.9, 5.3],
  [-897.5, -332.8, 7.1],
  [-892.3, -315, 6.3],
  [-878.5, -280.1, 9.5],
  [-905, -366, 6.5],
])
  trees.push([x, z, h, 1])
export const backStreetCars = [
  [-636, -646, 2],
  [-636.1, -639, 4],
  [-636.2, -633.1, 1],
  [-636.6, -585, 3],
  [-636.7, -578, 0],
  [-636.85, -551, 2],
  [-637, -544, 4],
  [-637.16, -522, 0],
  [-637.4, -478, 3],
  [-637.8, -434, 4],
  [-637.9, -427, 1],
  [-638.3, -381, 2],
  ...laneCars,
  [-918.82, -636, 2, -0.182],
  [-920.98, -624, 4, -0.182],
  [-924.8, -603, 1, -0.186],
  [-928.35, -583, 3, -0.186],
  [-932.65, -560, 4, -0.186],
  [-934, -553, 0, -0.186],
  [-935.32, -546, 2, -0.186],
  [-940.8, -518, 1, -0.186],
  [-918.34, -383.6, 3, 0.38],
  [-906.84, -355, 4, 0.386],
  [-895.05, -324, 2, 0.39],
  [-885.92, -301, 1, 0.39],
]
export const residents = [
  ...laneWalks,
  [2, -620.97, -701, -621.31, -616, 1.14],
  [6, -621.43, -596, -621.41, -577, 0.89],
  [4, -622.84, -551, -623.28, -466, 1.04],
  [1, -640.36, -589, -640.85, -487, 1.28],
  [3, -640.65, -436, -640.65, -397, 0.97],
  [5, -651, -412.74, -660, -412.74, 1.06],
  [2, -622.83, -384, -623.11, -347, 1.2],
  [1, -941, -462, -939, -445, 1.09],
  [4, -930, -421, -923.4, -404, 1.03],
  [6, -942.36, -452, -942.36, -452, 0],
]
// Two short flights share a 20.8 m passage. The two landings take up
// most of the run. Heights meet the surveyed uphill and downhill grades.
export const vineRise = 0.147
export const vineRun = 0.356
export const vineLength = 20.8
export const vineSteps = [0, vineRun, 2 * vineRun, 3 * vineRun, 10.36, 10.36 + vineRun, 10.36 + 2 * vineRun]
export const landing = (i) => 12.52 + (i + 1) * vineRise
export function alleyFloor(x, z, wheel) {
  if (z < 2586.72 || z > 2589.28 || x > -6641 || x <= -6641 - vineLength) return null
  const u = -6641 - x
  let n = vineSteps.length - 1
  while (n > 0 && u < vineSteps[n]) n--
  if (wheel) wheel.gradeX = u - vineSteps[n] < vineRun ? vineRise / vineRun : 0
  return landing(n)
}
export function hillsideClear(x, z) {
  return (
    (x > -690 && x < -643 && z > -310 && z < -277) ||
    (x > -646 && x < -615 && z > -720 && z < -295) ||
    (z > -420 && z < -394 && x > -664 && x < -639) ||
    (x > -962 && x < -914 && z > -471 && z < -393)
  )
}
export function paveHillside(c, x, z, r) {
  if (Math.abs(x - east + 789) > r + 221 || Math.abs(z - south + 498) > r + 240) return
  c.save()
  c.translate(east, south)
  lanePaving(c)
  c.fillStyle = '#ab9984'
  c.fillRect(-680, -300, 11, 6)
  c.fillStyle = '#aa8d72'
  c.fillRect(-678, -299, 6, 4)
  c.fillStyle = '#b9aa98'
  c.fillRect(-679, -294, 1.7, 11.5)
  c.fillRect(-669, -298, 13, 2)
  c.fillRect(-645, -707, 9, 272)
  c.fillRect(-627, -709, 8.85, 281)
  c.fillRect(-662, -413.5, 24, 3)
  c.fillRect(-644.2, -410.5, 7, 18.9)
  c.fillRect(-641.8, -446, 5, 41)
  c.fillRect(-641, -529, 7.5, 43)
  c.fillRect(-624, -405, 3.7, 16)
  c.fillRect(-623, -398.8, 19, 7.9)
  for (const [site, w, d] of [
    [bakery, 15.8, 9.1],
    [grill, 10.6, 10.42],
  ]) {
    c.save()
    c.translate(site.origin.x - east, site.origin.z - south)
    c.rotate(site.angle)
    c.fillStyle = '#b9ab98'
    c.fillRect(-w / 2, -1, w, d)
    c.fillStyle = '#8a8079'
    for (let i = -7; i < 8; i++) c.fillRect((i * w) / 15, 0.1, 0.064, d - 0.9)
    c.restore()
  }
  c.restore()
}
