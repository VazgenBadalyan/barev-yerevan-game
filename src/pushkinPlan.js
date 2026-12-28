import { shopCourt, courtWall, benchWalls } from './abovyanCourt.js'
import { lanternTop } from './pushkinFold.js'
import { pushkinCourt } from './pushkinCourt.js'
import { mov, minas, gallia, existingMeal } from './pushkinFood.js'
import { frame } from './sites.js'

// Metres along each mapped front edge, then outward towards the pavement.
const place = (x, z, a) => frame(-6000 + x, 3000 + z, a)
export const zoravor = place(-470.5, -123.7, 1.45),
  tamanyan = place(-179.7, 298.85, -2.37884),
  angelo = place(-248.35, 224.8, -2.40856),
  dolmama = place(75.7, 500.4, 0.74792),
  roundHouse = place(100.3, 546.75, -2.33181),
  pinkHouse = place(119.15, 569.7, -2.38488),
  oldRow = [place(120.9, 543.65, 0.7739), place(104.8, 528.25, 0.75192), place(88.55, 513, 0.76786)]
// The tree before the house, between its wall and the drive.
export const dolmamaTree = [7.63, 0.7]
export const zoravorId = 82681415
export const pushkinHeights = new Map([
  [zoravorId, 14.14],
  [751928462, 10.31],
  [533016566, 14.01],
  [217848036, 14.63],
  [168367669, 10.59],
  [119521895, lanternTop],
  [137377149, 13.81],
  [168367664, 13.8],
  [168367653, 9.45],
  [850604684, 9.38],
])
function pose(site, x, z, pitch, turn = 0) {
  return { ...site.world(x, z), yaw: site.angle + turn, pitch, visit: true }
}
function stop(id, name, hy, view, guide, aliases = [], walk = [view]) {
  return { id, name, hy, aliases, guide, walk, lookout: view, ...view }
}
// Approach through the gap in No. 60. Dogleg between the two rows of
// garages before turning back to face the western doors.
export const alley = [
  [67.6, 53.67],
  [56, 39],
  [40, 35],
  [29, 38],
  [24, 30],
  [16, 18],
  [0, 16],
]
const court = pose(zoravor, 0, 16, 0.224)
// Anchor the route on the pavement before the turn into the service lane.
const approach = [zoravor.world(62.3, 59.42), ...alley.slice(0, -1).map(([x, z]) => zoravor.world(x, z))]
export const churchWalk = stop(
  zoravorId,
  'Zoravor',
  'Զորավոր Սուրբ Աստվածածին',
  court,
  'Enter through the middle arch · E at the candle stands',
  ['Zoravor Church', 'Surb Zoravor', 'Zoravor Surp Astvatsatsin', 'Zoravor Holy Mother of God'],
  [...approach, court],
)
churchWalk.curb = approach[0]
const tray = pose(zoravor, 0, -4.23, 0.075)
export const candleWalk = stop(
  null,
  'Zoravor candles',
  'Զորավորի մոմերը',
  tray,
  'E to light a candle',
  ['Candlelight', 'Inside Zoravor'],
  [...churchWalk.walk, zoravor.world(0, 1.8), tray],
)
candleWalk.curb = churchWalk.curb
const chapelView = pose(zoravor, -2.31, 16.9, 0.272, -0.107)
const chapel = stop(
  751928462,
  'Saint Ananias Chapel',
  'Սուրբ Անանիայի մատուռ',
  chapelView,
  'The small grey chapel beside Zoravor',
  ['St Ananias', 'Saint Ananias’ Chapel'],
  [...approach, chapelView],
)
chapel.curb = churchWalk.curb
export const courtyardWalk = stop(
  null,
  'Walk to Zoravor',
  'Քայլարշավ դեպի Զորավոր',
  pose(zoravor, 67.6, 53.67, 0.014, -0.668),
  'Follow the path from 60 Pushkin to the open doors',
  ['Zoravor courtyard'],
  candleWalk.walk,
)
courtyardWalk.curb = churchWalk.curb
courtyardWalk.tour = 'Start walk'
const row = (id, no, f, dist, pitch, turn = 0, x = 0) =>
  stop(id, 'Pushkin ' + no, 'Պուշկինի ' + no, pose(f, x, dist, pitch, turn), 'Street view')
const innerView = pose(pushkinCourt, -7.35, 15.12, 0.47, 0.37)
const innerWalk = stop(
  405987050,
  'Pushkin 38/1 · Courtyard',
  'Պուշկինի 38/1 · Բակ',
  innerView,
  'Take the narrow passage on the left of No. 38',
  ['38/1 Pushkin'],
  [pushkinCourt.world(3.03, 43.62), pushkinCourt.world(3.56, 21.37), innerView],
)
innerWalk.curb = innerWalk.walk[0]
export const pushkin = [
  row(137377149, 1, pinkHouse, 18.6, 0.228),
  row(168367664, 4, oldRow[0], 11.76, 0.294),
  row(168367653, 6, oldRow[1], 11.09, 0.284),
  row(850604684, 8, oldRow[2], 10.17, 0.237),
  stop(
    168367669,
    'Dolmama · No. 10',
    'Դոլմամա · Պուշկինի 10',
    pose(dolmama, -9.34, 8.77, 0.16, 0.61),
    'Look for the hanging green sign',
    ['10 Pushkin Street'],
  ),
  mov,
  stop(
    533016566,
    '25 Pushkin · Tamanyan House',
    'Պուշկինի 25',
    pose(tamanyan, -5, 23.71, 0.191, 0.215),
    'The three projecting bays of the 1927 house',
    ['Tamanyan House', 'Pushkin 25'],
  ),
  stop(
    217848036,
    '31 Pushkin · Café corner',
    'Պուշկինի 31',
    pose(angelo, -28, 7.2, 0.316, 0.704),
    'The cut corner on Koghbatsi',
    ['Pushkin 31'],
  ),
  row(82550815, 35, place(-295.7, 181.4, -2.4058), 16.16, 0.207, -0.237, 6),
  stop(
    168367696,
    'Pushkin 38',
    'Պուշկինի 38',
    pose(place(-160.632, 296.909, 0.773), 0, 0, 0.205),
    'Look for the green door under the balconies',
    ['38 Pushkin'],
  ),
  innerWalk,
  existingMeal('afro'),
  gallia,
  minas,
  row(217848042, 48, place(-283.65, 164.65, 0.75187), 11.98, 0.238),
  row(82683487, 51, place(-570.9, -70.75, -2.37964), 20, 0.208),
  row(82681426, 56, place(-442.3, 13.5, 0.74898), 15.03, 0.158, 0.318, -5.41),
  row(82681522, 60, place(-533.2, -71, 0.75012), 16.85, 0.384),
  courtyardWalk,
  churchWalk,
  chapel,
  candleWalk,
]
// Retain the architectural view of each corner as well as its entrance.
for (const key of ['dolma', 'angelo']) {
  const meal = existingMeal(key)
  const place = pushkin.find((p) => p.id === meal.id)
  place.cafe = meal.cafe
  place.entrance = meal.entrance
  place.aliases.push(meal.name)
  if (key === 'angelo') place.name = 'Café de Angelo · No. 31'
}
export function inZoravor(p) {
  if (p.x < -6475 || p.x > -6446 || p.z < 2866 || p.z > 2886) return false
  const { x, z } = zoravor.local(p.x, p.z)
  return Math.abs(x) < 5.94 && z < 0.64 && z > -21.9
}
export const votiveTables = [
  [-2.36, -4.23],
  [2.36, -4.23],
]
export function byWick(p) {
  if (!inZoravor(p)) return -1
  const { x, z } = zoravor.local(p.x, p.z)
  return votiveTables.findIndex(([u, v]) => Math.hypot(x - u, z - v) < 2.65)
}
export const colonnade = [-8.24, -13.6]
const wall = (x, z, w, d, top = 6.3) => ({ x, z, w: w / 2, d: d / 2, y: 0, top })
// Green iron fence and stone piers behind the southern garden benches.
// The gaps leave the path from Pushkin and the side of the nave open.
export const southFence = [
  [-13.18, 12.4],
  [3.77, 13.21],
]
export const yardShed = place(-435, -155.3, 0.745)
export const shedWalls = [wall(0, 0, 5.65, 4.04, 3.61), wall(4.205, -0.38, 2.76, 4.43, 2.94)]
export const courtTrees = [
  [-424.2, -144.9, 9.8, 1],
  [-420.1, -148.9, 13.2, 2],
  [-414.6, -143.7, 11.67, 1],
  [-418.6, -138.3, 8.7, 2],
  [-410.6, -139.3, 13.1, 2],
  [-439.6, -159.7, 7.5, 1],
  [-483, -95, 6.7, 1],
  [-476, -97, 7.8, 2],
  [-471.4, -105.1, 6.9, 1],
  [-462.5, -103.7, 8.2, 1],
  [-459.5, -99.1, 9.4, 1],
  [-449, -107, 8.2, 2],
  [-448, -100, 7.7, 1],
  [-444.4, -103.8, 6.5, 1],
  [-452.4, -111.2, 5.3, 1],
  [-433, -98, 7.8, 2],
  [-180, 184, 6.7, 2],
  [-168, 174, 7.4, 1],
]
export const zoravorWalls = [
  ...southFence.map(([z, span]) => wall(14.83, z, 0.416, span, 1.512)),
  wall(0, -21.73, 11.92, 0.62),
  wall(0, -19.6, 10.94, 4.22, 1.33),
  ...[-1, 1].flatMap((s) => [
    wall(s * 7.568, 11, 0.534, 2.421, 1.13),
    wall(s * 5.66, -11, 0.53, 22),
    wall(s * 3.57, -0.18, 4.74, 0.68),
    wall(s * 1.263, -0.732, 0.165, 1.42, 2.94),
    ...colonnade.map((z) => wall(s * 2.525, z, 0.778, 0.778)),
  ]),
  ...votiveTables.map(([x, z]) => wall(x, z, 1.88, 0.79, 1.42)),
  { ...wall(0, -0.18, 2.61, 0.44), carsOnly: true },
  // Keep the actual backless benches in the side aisles clear of the nave.
  ...[-1, 1].flatMap((s) => [-6.42, -11.3, -15.31].map((z) => wall(s * 4.296, z, 1.604, 0.489, 0.65))),
]
export const bayCenters = [-6.91, 0, 6.91]
// The No. 6 carriage entry crosses a service lane between two separate
// outlines. Its depth and the segmental arch are estimated from the street.
const gateFrame = oldRow[1]
export const pushkinGate = {
  x: 10.22,
  radius: 2.873,
  depth: 5.955,
  top: 9.45,
  spring: 3.375,
  peak: 3.967,
  soffit(x, z) {
    const a = (gateFrame.local(x, z).x - 10.22) / 2.873
    return 3.375 + 0.592 * Math.sqrt(Math.max(0, 1 - a * a))
  },
  pts: [
    [7.35, 0.089],
    [13.093, 0.089],
    [13.093, -5.866],
    [7.35, -5.866],
  ].map(([x, z]) => gateFrame.world(x, z)),
}
export const pushkinWalls = [
  [shopCourt, [courtWall, ...benchWalls]],
  [zoravor, zoravorWalls],
  [yardShed, shedWalls],
  [tamanyan, bayCenters.map((x) => wall(x, 0.728, 3.78, 1.48, 8.84))],
]
export function pushkinClear(x, z) {
  if (x > 55 && x < 99 && z > 503 && z < 553) {
    const p = shopCourt.local(x - 6000, z + 3000)
    if (p.x > -8.8 && p.x < 8.77 && p.z > 6 && p.z < 36) return true
  }
  if (x >= -557 && x <= -435 && z >= -149 && z <= -33) {
    const p = zoravor.local(x - 6000, z + 3000)
    if (p.x > -9 && p.x < 16 && p.z > -23 && p.z < 22) return true
    for (let i = 1; i < alley.length; i++) {
      const [u, v] = alley[i - 1],
        dx = alley[i][0] - u,
        dz = alley[i][1] - v
      const t = Math.min(1, Math.max(0, ((p.x - u) * dx + (p.z - v) * dz) / (dx * dx + dz * dz)))
      if (Math.hypot(p.x - u - t * dx, p.z - v - t * dz) < 2.31) return true
    }
  }
  if (x < -310 || x > 155 || z < 176 || z > 610) return false
  for (const [f, w, d] of [
    [tamanyan, 18, 11],
    [angelo, 23, 5],
    [dolmama, 11, 3],
  ]) {
    const a = f.local(x - 6000, z + 3000)
    if (Math.abs(a.x) < w && a.z > -0.4 && a.z < d) return true
  }
  return false
}
export function churchPaving(c) {
  c.save()
  c.translate(zoravor.origin.x, zoravor.origin.z)
  c.rotate(zoravor.angle)
  c.lineJoin = 'round'
  c.beginPath()
  for (const [x, z] of alley) c.lineTo(x, z)
  for (const [w, tint] of [
    [3.54, '#837369'],
    [3.21, '#beb2a0'],
    [0.18, '#9c7863'],
  ]) {
    c.strokeStyle = tint
    c.lineWidth = w
    c.stroke()
  }
  c.fillStyle = '#b69c88'
  c.fillRect(-7.31, -0.44, 19.31, 20.58)
  for (let j = 0; j < 17; j++)
    for (let i = 0; i < 16; i++) {
      c.fillStyle = ['#b7aca3', '#bca89a', '#aa9e96', '#b5a49a'][(i + j * j + 7 * i * j) % 4]
      c.fillRect(-7.18 + i * 1.18, -0.33 + j * 1.19, 1.129, 1.14)
    }
  for (const x of [-2.048, 2.048, -6.97, 11.427]) {
    c.fillStyle = '#855f55'
    c.fillRect(x, -0.25, 0.189, 20.106)
  }
  c.restore()
}
