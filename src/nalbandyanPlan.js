import { frame } from './sites.js'
const east = -6000,
  south = 3000
// Height of the cornices estimated against the tall classroom windows.
// Floor counts are unchanged. Local +Z points out of the hotel.
export const nalHeights = new Map([
  [31868913, 12.19],
  [31868912, 18.97],
  [32805590, 16.86],
])
export const myHotelId = 466041468
export const hotelSite = frame(-5174.7, 2979.65, -0.716383521322121)
export const hotelOutline = [
  [-7.69, 0],
  [7.69, 0],
  [6.12, -3.22],
  [6.59, -4.67],
  [7.65, -5.74],
  [7.66, -11.69],
  [5.37, -14.09],
  [-7.74, -14.1],
]
export const lobbyHeight = 0.438
export const hall = [-2.1, 5.79, -6.81]
export const reception = [3.38, -4.63, 3.48, 0.82, 1.064]
export const seats = [
  [-1.26, -1.32],
  [-1.26, -3.76],
]
export const topiary = [0.53, 0.92]
export const treesInYard = [
  [-3.71, 7.62],
  [-1.49, 12.14],
]
export const entranceX = 3.7
function rect(x, z, w, d, h, carsOnly = false) {
  return { x, z, w: w / 2, d: d / 2, y: 0, top: h, carsOnly }
}
export const hotelWalls = [
  rect(-4.895, -3.4, 5.59, 6.8, 10.36),
  rect(0.835, -10.386, 12.92, 7.16, 10.36),
  rect(-6.76, -10.386, 1.844, 7.16, 10.36),
  rect(0.26, -0.113, 4.72, 0.226, 10.36),
  rect(5.33, -0.113, 1.18, 0.226, 10.36),
  rect(entranceX, -0.07, 2.16, 0.153, 1.25, true),
  rect(5.896, -3.5, 0.21, 7, 10.36),
  rect(...reception.slice(0, 4), lobbyHeight + reception[4]),
  ...seats.map(([x, z]) => rect(x, z, 0.894, 0.96, 1.25)),
  rect(-0.89, -2.56, 0.755, 0.794, 0.908),
  rect(...topiary, 0.69, 0.69, 2.36),
  ...treesInYard.map(([x, z]) => rect(x, z, 0.4, 0.4, 4.1)),
  rect(-7.549, 8.29, 0.135, 16.58, 1.533),
  rect(7.547, 8.29, 0.135, 16.58, 1.913),
  rect(-2.864, 16.532, 9.44, 0.137, 1.533),
  rect(6.81, 16.532, 1.6, 0.135, 1.533),
]
// The little angled recess in the east wall remains open to the driveway.
for (let i = 1; i <= 5; i++) {
  const [x, z] = hotelOutline[i],
    [u, v] = hotelOutline[i + 1]
  hotelWalls.push({
    ...rect((x + u) / 2, (z + v) / 2, Math.hypot(u - x, v - z), 0.12, 10.36),
    angle: Math.atan2(v - z, u - x),
  })
}
export function lobbyFloor(x, z) {
  if (x < -5188 || x > -5163 || z < 2965 || z > 2989) return null
  const p = hotelSite.local(x, z)
  if (p.x < -2.1 || p.x > 5.79 || p.z < -6.81) return null
  if (p.z <= 0) return lobbyHeight
  if (p.x < 1.58 || p.z > 2.328) return null
  if (p.x > 5.026) return lobbyHeight * Math.min(1, Math.max(0, 1 - p.z / 2.328))
  return p.z < 1.324 ? lobbyHeight : p.z < 1.826 ? 0.292 : 0.146
}
export function inLobby(p) {
  if (Math.abs(p.x + 5174.7) > 11 || Math.abs(p.z - 2979.65) > 12) return false
  const q = hotelSite.local(p.x, p.z)
  return q.x > hall[0] && q.x < hall[1] && q.z > hall[2] && q.z < 1.27
}
function approach(x, z, tx, tz, pitch) {
  return { x: x + east, z: z + south, yaw: Math.atan2(tx - x, z - tz), pitch, visit: true }
}
function stop(id, name, hy, aliases, p) {
  return { id, name, hy, aliases, ...p, walk: [p], lookout: p }
}
const entry = (z) => ({
  ...hotelSite.world(entranceX, z),
  yaw: hotelSite.angle,
  pitch: z >= 10 ? 0.145 : -0.004,
  visit: true,
})
const path = [
  hotelSite.world(-22.6, 40),
  hotelSite.world(-21.87, 19.7),
  hotelSite.world(entranceX, 20.65),
  entry(14.92),
  entry(2.333),
  entry(0.47),
  entry(-3.19),
]
export const myHotel = {
  ...stop(
    myHotelId,
    'My Hotel Yerevan',
    'Մայ Հոթել Երևան',
    ['My Hotel', 'Nalbandyan 47/1', '47/1 Nalbandyan', 'Նալբանդյան 47/1'],
    path[3],
  ),
  walk: path,
  curb: path[0],
  tour: 'Walk to reception',
  guide: 'At the courtyard gate, walk straight to the desk',
}
export const asue = stop(
  31868913,
  'Economics University',
  'Հայաստանի պետական տնտեսագիտական համալսարան',
  [
    'ASUE',
    'ՀՊՏՀ',
    'Armenian State University of Economics',
    'Nalbandyan 128',
    'Նալբանդյան 128',
    '128 Nalbandyan',
  ],
  approach(803, 58, 825, 70, 0.177),
)
export const upperStops = [
  asue,
  myHotel,
  stop(32805590, 'Nalbandyan 104', 'Նալբանդյան 104', ['104 Nalbandyan'], approach(620, 210, 651, 225, 0.14)),
  stop(
    31868912,
    'Nalbandyan 130',
    'Նալբանդյան 130',
    ['130 Nalbandyan', 'Ministry of Internal Affairs'],
    approach(966, -42, 955, -25, 0.37),
  ),
  stop(
    217839597,
    'JanPho corner',
    'Նալբանդյան 47',
    ['47 Nalbandyan', 'Nalbandyan 47'],
    approach(835.9, 31, 835, 18.4, 0.113),
  ),
]
const student = approach(822.57, 65.19, 825.32, 62.19, 0.079)
export const notebookStop = {
  ...student,
  walk: [student],
  name: 'Return the notebook',
  hy: 'Վերադարձրու տետրը',
  lookout: student,
}
export const campus = frame(east, south, 0)
export const streetWalks = [
  [5, 649, 189.93, 593, 235.07, 1.09],
  [0, 590, 237.04, 638, 198.54, 1.23],
  [6, 847, 17.92, 882, -10.89, 1.15],
  [3, 879, -11.815, 848, 13.65, 1.36],
]
export const studentPoint = [825.32, 62.19]
export const receptionist = [3.05, -5.532]
export function notebookGame() {
  let state = 'desk'
  function action(p) {
    if (inLobby(p)) {
      const q = hotelSite.local(p.x, p.z)
      if (q.z > -4.37 && q.z < -1.91 && Math.abs(q.x - reception[0]) < 2.05) return 'desk'
    }
    if (
      state === 'carrying' &&
      Math.hypot(p.x - east - studentPoint[0], p.z - south - studentPoint[1]) < 4.64
    )
      return 'student'
  }
  return {
    get state() {
      return state
    },
    hint(p) {
      const a = action(p)
      if (a === 'desk')
        return state === 'desk'
          ? 'Pick up the blue notebook'
          : state === 'carrying'
            ? 'Ask for directions'
            : 'Talk to reception'
      if (a === 'student') return 'Return the blue notebook'
    },
    interact(p) {
      const a = action(p)
      if (!a) return
      if (a === 'student') {
        state = 'returned'
        return {
          name: 'Nare',
          text: 'Շնորհակալություն։ I had all my exam notes in there. And, apparently, half a gata.',
          reward: 1000,
        }
      }
      if (state === 'returned')
        return { name: 'Mariam', text: 'Nare called. She’s got her notes. Have a coffee on us.' }
      const first = state === 'desk'
      state = 'carrying'
      return {
        name: 'Mariam',
        text: first
          ? 'Nare forgot her notebook! Can you take it to her? She’s by the three wooden doors at the economics university.'
          : 'Turn right out of the yard. At the lane, turn left and cross Nalbandyan. Look for the three wooden doors.',
        destination: notebookStop,
      }
    },
  }
}
export const notebook = notebookGame()

// The last walking section crosses at the junction and stays on the
// university side. Reuse the same bends on the return from the desk.
export const notebookWalk = [
  ...path.slice(0, -1).reverse(),
  hotelSite.world(-22.5, 52.2),
  hotelSite.world(-22.5, 61.27),
  student,
]
export const extraTrees = [
  ...treesInYard.map(([u, v], i) => {
    const p = hotelSite.world(u, v)
    return [p.x - east, p.z - south, i ? 5.62 : 7.16, i ? 2 : 1]
  }),
  [802, 37, 8.61, 1],
  [797, 31, 8.32, 2],
  [815, 49, 6.67, 1],
  [822.1, 93.6, 7.12, 2],
  [826, 105, 8.51, 1],
  [829.9, 116.52, 8.97, 2],
  [852.95, 40.94, 7.47, 2],
  [858.98, 36.4, 8.21, 1],
  [865.05, 31.75, 6.05, 2],
  [843, 27.72, 7.84, 1],
  [844, 18.2, 6.98, 2],
  [861, 4.63, 8.82, 1],
  [878, -9, 8.21, 1],
  [884, -12.77, 7.25, 2],
  [903, -26.34, 8.04, 2],
  [896, 7, 8.12, 1],
  [589, 261.8, 9.4, 2],
  [600, 253.4, 8.4, 1],
  [612, 243.8, 9.82, 2],
  [636, 225, 8.15, 1],
  [648, 215.58, 7.35, 2],
  [660, 206, 8.73, 1],
  [674, 195, 9.2, 1],
]
export function nalReserve(x, z) {
  if (x > 770 && x < 900 && z > -102 && z < 108) {
    const local = hotelSite.local(east + x, south + z)
    if (local.x > -27.5 && local.x < 10 && local.z > -16 && local.z < 55) return true
    if (Math.hypot(x - 805, z - 63) < 24 || Math.hypot(x - 854, z - 17) < 30) return true
  }
  return (
    (x > 560 && x < 690 && Math.abs(z + 0.808 * x - 728) < 17) ||
    (x > 940 && x < 978 && z > -56 && z < -17) ||
    Math.hypot(x - 629, z - 197) < 13
  )
}
export function nalPaving(c, x, z, r) {
  if (Math.abs(x - east - 859) > r + 151 || Math.abs(z - south - 24) > r + 141) return
  c.save()
  c.translate(east, south)
  function fill(points, col) {
    c.beginPath()
    for (let p of points) c.lineTo(...p)
    c.closePath()
    c.fillStyle = col
    c.fill()
  }
  fill(
    [
      [797, 67],
      [862, 15],
      [882, 39],
      [835, 115],
      [817, 100],
    ],
    '#bcb1a1',
  )
  fill(
    [
      [809, 77],
      [840, 53],
      [881, 24],
      [880, 34],
      [849, 56],
      [830, 70],
      [823, 98],
      [818, 96],
    ],
    '#b2aaa2',
  )
  fill(
    [
      [783, 36],
      [807, 19],
      [823, 42],
      [800, 63],
    ],
    '#ac9f97',
  )
  fill(
    [
      [870, 25],
      [944, -36],
      [966, -47],
      [976, -14],
      [949, -2],
      [906, 19],
    ],
    '#b4a59b',
  )
  c.translate(hotelSite.origin.x - east, hotelSite.origin.z - south)
  c.rotate(hotelSite.angle)
  c.fillStyle = '#99958e'
  c.fillRect(-30, -12, 55, 36)
  c.fillRect(-26.6, 14, 8.56, 31)
  c.fillStyle = '#677b43'
  c.fillRect(-11, -1, 11, 17)
  c.fillRect(7.5, -1, 6, 18)
  c.fillStyle = '#ac9b90'
  c.fillRect(-10.94, 16.77, 27, 1.22)
  c.restore()
}
