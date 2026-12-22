import { academyId } from './academyPlan.js'
import { frame } from './sites.js'
import { khanBridge } from './khanjyanBridge.js'

// The origins are the two artwork points in the local OSM extract.
// Local X follows the horse's direction, Z follows the poet's pool.
export const horse = frame(-5520.81, 4200.82, -2.365)
export const poet = frame(-5181.65, 3578.25, 0.842)
export const messierGarden = frame(-5463.95, 4108.1, -0.83136)
export const abovyanCourt = frame(-5946.75, 4246.6, -0.12299)
export const karas = frame(-5482.6, 4140.35, 0.743)
export const rector = frame(-6014.55, 4268.6, -0.01993)
export const wellness = frame(-5333.45, 3871.4, 2.01798)
export const school40 = frame(-5448.25, 4705, -1.67581)
export const shant = frame(-5102.7, 3543.15, 1.69864)
export const ringHeights = new Map([
  [academyId, 8.63],
  [133270759, 17.84],
  [410935960, 6.82],
])
export const pool = { left: -4.92, right: 4.92, start: 2.16, end: 30.81 }
const wall = ([x, z, width, depth, top]) => ({ x, z, w: width / 2, d: depth / 2, top, y: 0 })
export const horseWalls = [[-3.48, 0, 14.78, 5.62, 7.86]].map(wall)
export const poetWalls = [
  [0, 0, 4.93, 3.87, 18.5],
  [0, (pool.start + pool.end) / 2, pool.right - pool.left + 0.59, pool.end - pool.start + 0.62, 0.413],
].map(wall)
export const abovyanWalls = [[-11.93, 8.94, 1.97, 1.97, 3.62]].map(wall)
export const terraceWalls = [
  [-10, 8, 3.35, 1.616, 0.97],
  [-16, 8, 3.35, 1.616, 0.97],
  [10, 8, 3.35, 1.616, 0.97],
  [16, 8, 3.35, 1.616, 0.97],
].map(wall)
export const ringTrees = []
function tree(f, u, v, h, kind = 1) {
  const a = f.world(u, v)
  ringTrees.push([a.x + 6000, a.z - 3000, h, kind])
}
for (const [x, z, h] of [
  [24.2, 4, 6.5],
  [18.4, 3.3, 6.33],
  [26, -4, 7.6],
  [17, -4, 4.69],
  [6, -21, 8.4],
  [17, -20, 9.68],
  [-8, -21, 8.88],
  [-19, -18.4, 10.7],
  [-20, 19, 8.61],
])
  tree(horse, x, z, h)
for (const s of [-1, 1]) {
  for (let j = 0; j < 6; j++)
    tree(
      poet,
      s * (10.43 + 1.022 * Math.sin(3.52 * j)),
      j * 6.04 - 2.2,
      8.05 + 1.81 * Math.cos(5.55 * j + s),
      j % 3 === 0 ? 2 : 1,
    )
  for (const j of [0, 1, 2]) tree(poet, s * (3.64 + 3.2 * j), -7.73, 11.7 + j, 2)
  tree(messierGarden, s * 6.66, 9.55, 7.52, 2)
  tree(messierGarden, s * 18.61, 10.47, 8.67)
  if (s > 0) tree(messierGarden, 21.68, 3.88, 7.63, 2)
  tree(school40, s * 16.34, 21.8, 8.65 + s * 0.623)
  tree(school40, s * 13.35, 6.13, 7.81 - s * 0.81)
  tree(shant, s * 19.16, 15.62, 7.95)
}
for (const [u, v] of [
  [-25, 9],
  [-20, 13],
  [1, 13],
  [9, 7],
  [19, 9],
  [26, 13],
  [27, 4.5],
])
  tree(abovyanCourt, u, v, 8.65 + 1.74 * Math.sin(v))
export function ringReserve(x, z) {
  if (x > 431 && x < 522 && z > 1154 && z < 1242) {
    const p = horse.local(x - 6000, z + 3000)
    if (Math.abs(p.x) < 30 && Math.abs(p.z) < 21.5) return true
  }
  if (x > 771 && x < 842 && z > 555 && z < 626) {
    const p = poet.local(x - 6000, z + 3000)
    if (Math.abs(p.x) < 11.9 && p.z > -8.62 && p.z < 42) return true
  }
  if (x > 503 && x < 580 && z > 1075 && z < 1153) {
    const p = messierGarden.local(x - 6000, z + 3000)
    if (Math.abs(p.x) < 25.6 && p.z > 0 && p.z < 13) return true
  }
  return x > 28 && x < 87 && z > 1246 && z < 1268
}
export function ringPaving(c, x, z, r) {
  for (const [f, w, d, u, v] of [
    [horse, 49, 38, -4, 0],
    [poet, 18.6, 45, 0, 16.41],
    [messierGarden, 51, 13, 0, 6.5],
    [abovyanCourt, 32, 18, -12, 9],
    [school40, 43, 30, -1, 15],
    [shant, 37, 25, 0, 12.5],
  ]) {
    if (Math.hypot(x - f.origin.x, z - f.origin.z) > r + 52) continue
    c.save()
    c.translate(f.origin.x, f.origin.z)
    c.rotate(f.angle)
    if (f === shant) {
      c.fillStyle = '#a49b8e'
      c.fillRect(-18.5, 0, 37, 24.45)
      c.fillStyle = '#c4b6a2'
      c.fillRect(-3.45, 0, 6.9, 24.45)
      for (let k = 0; k < 17; k++) {
        c.fillStyle = '#8d7d7166'
        c.fillRect(-3.45, k * 1.45, 6.9, 0.071)
      }
      for (const s of [-1, 1]) {
        c.fillStyle = '#c6b8a9'
        c.fillRect(s * 13.86 - 4.72, 2.37, 9.44, 5.13)
        c.fillStyle = '#71634d'
        c.fillRect(s * 13.86 - 4.47, 2.62, 8.94, 4.63)
        c.fillStyle = '#665746'
        c.fillRect(s * 11.26 - 2.3, 14.58, 4.6, 3.46)
      }
      c.restore()
      continue
    }
    if (f === school40) {
      // Worn asphalt apron at the school, with expansion joints, two
      // low kerbs and a concrete approach to the main door.
      c.fillStyle = '#818186'
      c.fillRect(-22.5, 0, 43, 30)
      for (const xpos of [-22.56, 20.42]) {
        c.fillStyle = '#b1a499'
        c.fillRect(xpos, 0, 0.21, 30)
      }
      c.fillStyle = '#ada395'
      c.fillRect(-5.4, 0, 7.3, 4.66)
      for (let i = 0; i < 6; i++) {
        c.fillStyle = '#5a585535'
        c.fillRect(-22.48, i * 5.22, 42.95, 0.073)
        c.fillRect(-22.48 + i * 7.2, 0, 0.068, 30)
      }
      for (const s of [-1, 1]) {
        for (const [a, b, w, h] of [
          [s * 13.35, 6.13, 9.67, 2.65],
          [s * 16.34, 21.8, 4.51, 6.38],
        ]) {
          c.fillStyle = '#b9ad9a'
          c.fillRect(a - w / 2, b - h / 2, w, h)
          c.fillStyle = '#715c41'
          c.fillRect(a - w / 2 + 0.23, b - h / 2 + 0.23, w - 0.46, h - 0.46)
        }
      }
      c.restore()
      continue
    }
    c.fillStyle = f === horse ? '#b99e8d' : f === poet ? '#af8872' : '#b6a692'
    c.fillRect(u - w / 2, v - d / 2, w, d)
    for (let i = 0; i < d; i += 1.22) {
      c.fillStyle = '#604c3e6e'
      c.fillRect(u - w / 2, v - d / 2 + i, w, 0.048)
      for (let j = 0; j < w; j += 2.61) c.fillRect(u - w / 2 + j, v - d / 2 + i, 0.05, 1.22)
    }
    if (f === horse) {
      c.fillStyle = '#667d37'
      c.fillRect(13.58, -7.82, 16.46, 15.54)
      for (let i = 0; i < 5; i++) {
        c.fillStyle = i % 2 ? '#8b3229' : '#c55c44'
        c.beginPath()
        c.arc(20.91, 0, 4.52 - 0.846 * i, 0, Math.PI * 2)
        c.fill()
      }
    }
    if (f === poet) {
      c.fillStyle = '#754f45'
      for (const s of [-1, 1]) c.fillRect(s * 6.16, -0.9, 0.33, 35)
    }
    c.restore()
  }
}
export const ringWalkers = [
  [horse, 3, -15, 8.631, 17, 8.631, 1.21],
  [horse, 6, 18, -9, -17, -9, 1.12],
  [horse, 4, -15.6, -9, -15.6, 14, 1.05],
  [poet, 5, -7.028, 32, -7.028, -2, 1.15],
  [poet, 2, 7.82, -1, 7.82, 32, 1.31],
  [abovyanCourt, 3, -17, 5.91, 6, 5.91, 1.06],
  [messierGarden, 6, -17.2, 5.512, 17, 5.512, 0.89],
  [shant, 2, 19.1, 9, -18.4, 9, 1.36],
]
function view(id, name, hy, site, u, v, x, z, pitch, ...aliases) {
  const a = site.world(u, v),
    b = site.world(x, z)
  const lookout = { ...a, yaw: Math.atan2(b.x - a.x, a.z - b.z), pitch, visit: true }
  return { id, name, hy, aliases, ...lookout, lookout, walk: [lookout] }
}
export const mamikonyan = view(
  632025844,
  'Vardan Mamikonyan',
  'Վարդան Մամիկոնյան',
  horse,
  5.1,
  21.9,
  -2,
  0,
  0.341,
  'Vardan Mamikonian',
  'Avarayr',
  'Վարդան Մամիկոնյանի հուշարձան',
)
export const charentsPoet = view(
  974787078,
  'Yeghishe Charents',
  'Եղիշե Չարենց',
  poet,
  0,
  37,
  0,
  0,
  0.17,
  'Charents monument',
  'Եղիշե Չարենցի հուշարձան',
)
export const hotelStop = view(
  498264543,
  'Messier garden',
  'Մեսիե 53',
  messierGarden,
  9,
  26,
  -1,
  0,
  0.215,
  'Messier terrace',
  'Vardanants 15/4',
)
export const facultyStop = view(
  133270759,
  'Pedagogical University',
  'Մանկավարժական համալսարան',
  abovyanCourt,
  -16,
  18,
  -12,
  0,
  0.319,
  'Khanjyan 5',
  'ASPU',
  'Abovyan statue',
)
export const ringStops = [
  mamikonyan,
  charentsPoet,
  view(1015255219, 'Rectorate', 'ՀՊՄՀ', rector, 7.3, 42.5, 9, 0, 0.27, 'Khanjyan 3'),
  facultyStop,
  view(
    563093104,
    'Khanjyan footbridge',
    'Խանջյանի հետիոտնային կամուրջ',
    khanBridge,
    -19.8,
    0,
    0,
    0,
    0.236,
    'Khanjyan bridge',
    'School 3 bridge',
    'Overpass',
  ),
  view(
    217841338,
    'Vardanants 5A',
    'Վարդանանց 5Ա',
    frame(-5737.45, 3649.7, 2.55727),
    -5,
    26,
    0,
    0,
    0.316,
    'Vardanants 5Ա',
  ),
  view(
    31868905,
    'Levon Shant School',
    'Լևոն Շանթի անվան դպրոց',
    shant,
    0,
    23,
    0,
    0,
    0.174,
    'Alek Manukyan 3',
    'School No. 4',
  ),
  view(748660136, 'Multi Wellness', 'Մուլտի Վելնես', wellness, 0, 26, 0, 0, 0.17, 'Khanjyan 34'),
  view(473400403, 'Khanjyan 29/1', 'Խանջյան 29/1', frame(-5431.05, 3917.35, -1.06969), 0, 38, 0, 0, 0.405),
  hotelStop,
  view(410935960, 'Karas', 'Կարաս', karas, 0, 9, 0, 0, 0.128, 'Vardanants 15/6'),
  view(82681442, 'School No. 40', 'Շավարշյանի անվան դպրոց', school40, 0, 27, 0, 0, 0.176, 'Vardanants 30'),
]
export function ringMonument(p) {
  if (Math.abs(p.x + 5520) < 55 && Math.hypot(p.x + 5520.81, p.z - 4200.82) < 43) return mamikonyan
  if (Math.abs(p.x + 5182) < 50 && Math.hypot(p.x + 5181.65, p.z - 3578.25) < 42) return charentsPoet
}
