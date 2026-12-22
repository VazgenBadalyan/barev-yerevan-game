import aygestanTrees from './aygestanTrees.json' with { type: 'json' }
import { gardenStops } from './aygestanPlan.js'
import { frame } from './sites.js'
// Local +X follows the line uphill. Platform heights use the Nork terrain datum.
export const rotundaId = 83704776,
  upperId = 382349296
export const medicalId = 424347077,
  reginehId = 220951441,
  ivyId = 462173561
// Fictional public binoculars on the slope overlooking the city.
export const outlook = frame(-4407, 2985, 0.31)
export const scope = outlook.world(1.13, 1.56)
export const atScope = (p) => Math.hypot(scope.x - p.x, scope.z - p.z) < 2.48
export const doctor = frame(-4785, 2344, 1.571)
export const lower = frame(-4977.4, 2897.14, -0.102)
export const upper = frame(-4427.72, 2841.08, -0.102)
export const halfTrack = 2.41,
  hanger = 4.31
export const spans = [
  // chainage, cabin floor at the supports, sag along the following span
  [9.72, 4.62, 3.1],
  [167, 57, 2.44],
  [319, 97, 3.12],
  [497, 107.2, 0.42],
  [545.85, 98.51, 0],
]
export const piers = spans.slice(1, -1)
export const first = spans[0][0],
  last = spans.at(-1)[0]
export function tramHeight(x) {
  let i = 1
  while (i < spans.length - 1 && spans[i][0] < x) i++
  const [a, h, sag] = spans[i - 1],
    [b, top] = spans[i],
    u = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return h + (top - h) * u - 4 * sag * u * (1 - u)
}
export function journey(elapsed, down) {
  // Cosine ramps at each end, constant speed on the open line.
  const t = Math.min(1, Math.max(0, elapsed)),
    r = 0.153
  const ramp = (v) => ((v - (Math.sin((Math.PI * v) / r) * r) / Math.PI) * 0.5) / (1 - r)
  const u = t < r ? ramp(t) : t > 1 - r ? 1 - ramp(1 - t) : (t - r / 2) / (1 - r)
  return first + (last - first) * (down ? 1 - u : u)
}
export const supports = piers.map(([x, y]) => {
  const q = lower.world(x, 0)
  return [frame(q.x, q.z, lower.angle), [{ x: 0, z: 0, w: 1.21, d: 1.21, top: y + hanger, y: 0 }]]
})
const wall = (x, z, w, d, top = 4.34) => ({ x, z, w: w / 2, d: d / 2, y: 0, top })
export const columns = Array.from({ length: 8 }, (_, j) => (Math.PI * (j + 0.5)) / 4)
export const baseWalls = [
  wall(1.56, 0, 11.1, 9.97, 10.4),
  wall(11.25, 0, 9.9, 11.53, 9.92),
  ...columns.map((a) => wall(Math.cos(a) * 8.18, Math.sin(a) * 8.18, 0.42, 0.42)),
  ...[-1, 1].flatMap((side) =>
    Array.from({ length: 12 }, (_, j) => {
      const a = 0.15 + j * 0.159
      return wall(-Math.cos(a) * 6.665, side * Math.sin(a) * 6.665, 1.83, 1.74)
    }).slice(3),
  ),
  wall(-4.36, 0, 1.14, 3.47, 3.17),
  { ...wall(-9, 0, 0.32, 17.6), carsOnly: true },
]
const pose = (f, x, z, a, b, pitch) => ({
  ...f.world(x, z),
  yaw: f.angle + Math.atan2(a - x, z - b),
  pitch,
  visit: true,
})
const one = (name, hy, v) => ({ ...v, name, hy, walk: [v] })
export const booth = pose(lower, -6.48, 0, 0, 0, 0.027)
export const gate = pose(upper, 11.32, -5.13, 10.05, -4.81, 0.205)
export const here = pose(lower, -23.28, 0.1, 0, 0, 0.186)
export const landing = pose(upper, 17.62, -0.84, 10.7, 0.896, 0.202)
export function atTram(p) {
  if (p.z > 2910 || p.z < 2825) return null
  if (Math.hypot(p.x - booth.x, p.z - booth.z) < 2.24) return 'up'
  if (Math.abs(p.x - gate.x) < 5) {
    const a = upper.local(p.x, p.z)
    if (a.x > 10.41 && a.x < 12.996 && Math.abs(a.z) < 5.44) return 'down'
  }
  return null
}
export const startRide = {
  ...one('Heratsi cableway', 'Հերացի', here),
  id: rotundaId,
  aliases: ['Ropeway', 'Cable car', 'Charents 1/3', 'Ճոպանուղի', 'Heratsi station'],
  tour: 'Walk to the cabin',
  lookout: here,
  curb: here,
  walk: [here, booth],
  tram: 'up',
}
export const nork = [
  startRide,
  { ...one('Ticket booth', 'Տոմսարկղ', booth), tram: 'up', curb: here, walk: [here, booth] },
  {
    ...one('Nork station', 'Նորք', landing),
    id: upperId,
    aliases: ['Upper station', 'Cableway', 'Նորքի ճոպանուղի'],
    tour: 'Return to Kentron',
    lookout: landing,
    curb: landing,
    walk: [landing, gate],
    tram: 'down',
  },
  { ...one('Downhill cabin', 'Վերադարձ', gate), tram: 'down', curb: landing, walk: [landing, gate] },
  {
    ...one('Ararat lookout', 'Արարատ', pose(outlook, 0, 0, 0, 10, 0.009)),
    aliases: ['Ararat binoculars', 'Դիտահարթակ'],
  },
  one('Upper platforms', 'Վերին կայարան', pose(upper, -29.47, 6.46, 0, 1, 0.139)),
]

// Address views use the same metre offsets as the map. The last pair is a
// point on the intended wall, so the camera faces the correct building.
const addresses = [
  [220951441, 'Regineh Hotel', 'Ռեգինե', 1535, 32, 1535.1, 48.25, 0.218, 'Norqi Ayginer Street 235/1'],
  [462173561, 'Ivy Hotel', 'Այվի', 1328.55, 554.55, 1336.15, 553.65, 0.422, '1915 Battle of Van Street 31'],
  [
    424347077,
    'Wellness Center',
    'Առողջության կենտրոն',
    1091.3,
    -546.56,
    1095,
    -534,
    0.36,
    'Mkhitar Heratsi Street 5',
  ],
  [
    10233499344,
    'Heratsi monument',
    'Հերացու հուշարձան',
    1209,
    -656,
    1215,
    -656,
    0.054,
    'Mkhitar Heratsi monument',
  ],
  [
    263790239,
    'Heratsi 2/1',
    'Հերացի 2/1',
    1010.1,
    -104.27,
    1020.75,
    -121.2,
    0.2,
    'Mkhitar Heratsi Street 2/1',
  ],
  [
    737089737,
    'Heratsi 16/4',
    'Հերացի 16/4',
    1225.25,
    -517.28,
    1229.45,
    -525.35,
    0.1,
    'Mkhitar Heratsi Street 16/4',
  ],
  [
    737089742,
    'Heratsi 30',
    'Հերացի 30',
    1289.07,
    -679.03,
    1293.85,
    -675.25,
    0.02,
    'Mkhitar Heratsi Street 30',
  ],
  [
    980605402,
    'Heratsi 22/11',
    'Հերացի 22/11',
    1373.09,
    -601.14,
    1363.15,
    -601.4,
    -0.02,
    'Mkhitar Heratsi Street 22/11',
  ],
  [56992051, 'Heratsi 18', 'Հերացի 18', 1234.21, -599.66, 1253, -587.1, 0.34, 'Mkhitar Heratsi Street 18'],
  [
    424800696,
    'Jahukyan 29/2',
    'Ջահուկյան 29/2',
    1260.99,
    -464.65,
    1257.65,
    -469.75,
    -0.14,
    'Gevorg Jahukyan Street 29/2',
  ],
  [
    980585083,
    'Jahukyan 34/1',
    'Ջահուկյան 34/1',
    1009.69,
    -215.76,
    1003.9,
    -213.85,
    -0.07,
    'Gevorg Jahukyan Street 34/1',
  ],
  [
    462173601,
    'Jahukyan 84',
    'Ջահուկյան 84',
    1250.13,
    309.21,
    1247.45,
    312.95,
    0.02,
    'Gevorg Jahukyan Street 84',
  ],
  [
    462173572,
    'Jahukyan 108',
    'Ջահուկյան 108',
    1371.18,
    423.53,
    1365.8,
    426.4,
    -0.1,
    'Gevorg Jahukyan Street 108',
  ],
  [
    475309240,
    'Jahukyan 217',
    'Ջահուկյան 217',
    1292.45,
    652.05,
    1299.05,
    660.35,
    0.09,
    'Gevorg Jahukyan Street 217',
  ],
  [
    980585094,
    'Chailakhyan 18',
    'Չայլախյան 18',
    1303.84,
    427.11,
    1298.8,
    430.55,
    -0.07,
    'Mikael Chailakhyan Street 18',
  ],
  [
    462171068,
    'Chailakhyan 97',
    'Չայլախյան 97',
    1168.75,
    557.51,
    1169.3,
    568.1,
    0.08,
    'Mikael Chailakhyan Street 97',
  ],
  [
    462171052,
    'Battle of Van 20',
    'Վանի հերոսամարտ 20',
    1317.7,
    450.02,
    1311.95,
    452.05,
    0.05,
    '1915 Battle of Van Street 20',
  ],
  [
    462173558,
    'Battle of Van 35',
    'Վանի հերոսամարտ 35',
    1319.34,
    571.74,
    1323.5,
    573.7,
    0.04,
    '1915 Battle of Van Street 35',
  ],
  [472380793, 'Talian 7', 'Տալյան 7', 909.08, 857.85, 920.6, 852.4, 0.07, 'Shara Talian Street 7'],
  [462536460, 'Talian 21', 'Տալյան 21', 971.29, 1022.98, 981.45, 1026, 0.08, 'Shara Talian Street 21'],
  [462536517, 'Talian 30Թ', 'Տալյան 30Թ', 931.74, 1145.45, 920.7, 1153.9, 0.06, 'Shara Talian Street 30Թ'],
  [
    462536509,
    'Takhtajyan 1/2',
    'Թախտաջյան 1/2',
    821.7,
    1157.99,
    822.15,
    1148.9,
    0.07,
    'Armen Takhtajyan Street 1/2',
  ],
  [
    520023000,
    'Takhtajyan 16',
    'Թախտաջյան 16',
    836.19,
    1161.65,
    840.05,
    1173.8,
    0.06,
    'Armen Takhtajyan Street 16',
  ],
  [
    438039865,
    'Aygestan XI 7',
    'Այգեստան 11 7',
    1546.49,
    413.24,
    1539.75,
    396.15,
    -0.04,
    'Aygestan 11th Street deadlock 7',
  ],
  [
    636491608,
    'Aygestan XI 3/9',
    'Այգեստան 11 3/9',
    1412.49,
    607.6,
    1405.75,
    611.1,
    -0.1,
    'Aygestan 11th Street deadlock 3/9',
  ],
  [
    442908054,
    'Armenakyan 1',
    'Արմենակյան 1',
    1492.11,
    -644.06,
    1497.65,
    -653.1,
    0.08,
    'Armenak Armenakyan Street 1',
  ],
  [
    462351130,
    'Armenakyan 75Ա',
    'Արմենակյան 75Ա',
    1420.94,
    -308.04,
    1427.5,
    -304.2,
    0.06,
    'Armenak Armenakyan Street 75Ա',
  ],
  [
    461741233,
    'Armenakyan 121/5',
    'Արմենակյան 121/5',
    1593.13,
    -209.54,
    1597.25,
    -217.65,
    0.14,
    'Armenak Armenakyan Street 121/5',
  ],
  [
    461704425,
    'Armenakyan 227',
    'Արմենակյան 227',
    1859.02,
    -123.37,
    1863,
    -116.9,
    -0.02,
    'Armenak Armenakyan Street 227',
  ],
  [
    462347345,
    'Norqi Ayginer 243/6',
    'Նորքի Այգիներ 243/6',
    1474.69,
    -315.31,
    1467.4,
    -320.75,
    0,
    'Norqi Ayginer Street 243/6',
  ],
  [
    980974013,
    'Norqi Ayginer 233Ա',
    'Նորքի Այգիներ 233Ա',
    1645.1,
    34.3,
    1645.3,
    43.4,
    -0.04,
    'Norqi Ayginer Street 233Ա',
  ],
  [
    479776573,
    'Khanzadyan 92/6',
    'Խանզադյան 92/6',
    1884.26,
    -695.96,
    1892.7,
    -689.55,
    0.11,
    'Sero Khanzadyan Street 92/6',
  ],
  [
    996650547,
    'Myasnikyan 5/2',
    'Մյասնիկյան 5/2',
    1558.83,
    -904.68,
    1548.35,
    -913.35,
    0.19,
    'Myasnikyan Avenue 5/2',
  ],
  [
    442909607,
    'Myasnikyan 2/4',
    'Մյասնիկյան 2/4',
    1411.25,
    -728.54,
    1415.05,
    -725.95,
    0,
    'Myasnikyan Avenue 2/4',
  ],
]
for (const [id, name, hy, x, z, a, b, pitch, address] of addresses) {
  const p = { x: x - 6000, z: z + 3000, yaw: Math.atan2(a - x, z - b), pitch, visit: true }
  nork.push({ ...one(name, hy, p), id, aliases: [address] })
}

nork.push(...gardenStops)

// Filter planting sites once for both the ground texture and the tree batch.
// Keep the camera, walking route to Lanj and the view of each door clear.
export const eastGardens = aygestanTrees.filter(
  ([u, v]) =>
    !nork.some((stop) => {
      const x = u - 6000 - stop.x,
        z = v + 3000 - stop.z
      const forward = x * Math.sin(stop.yaw) - z * Math.cos(stop.yaw)
      const across = x * Math.cos(stop.yaw) + z * Math.sin(stop.yaw)
      return (
        (forward > -6 &&
          forward < (stop.card ? Math.hypot(stop.card.x - stop.x, stop.card.z - stop.z) : 10) &&
          Math.abs(across) < 2.8) ||
        (stop.entrance && Math.hypot(u - 6000 - stop.entrance.x, v + 3000 - stop.entrance.z) < 4)
      )
    }),
)
