import { palace } from './aznavourPlan.js'
import { hill } from './sites.js'

const pose = (x, z, pitch) => ({ ...palace.world(x, z), visit: true, yaw: palace.angle, pitch })
const start = pose(0, 34.29, 0.259)
const door = pose(0, 2.1, 0.04)
export const movieNight = {
  id: 31623414,
  name: 'Movie night',
  hy: 'Կինոյի երեկո',
  aliases: ['Moskva', 'Kino Moscow', 'Red Hall', 'Blue Hall', 'Կինոմոսկվա'],
  ...start,
  lookout: start,
  curb: palace.world(0, 52.64),
  walk: [palace.world(0, 36.02), start, door],
  tour: 'Walk to cinema',
  guide: 'Up the steps · E at the central doors',
}
export function atCinema(p) {
  if (p.x < -5820 || p.x > -5806 || p.z < 3347 || p.z > 3367) return false
  const { x, z } = palace.local(p.x, p.z)
  return Math.abs(x) < 6.71 && z > 0.71 && z < 3.19
}
export const programs = [
  {
    name: 'Red Hall',
    hy: 'Կարմիր դահլիճ',
    film: 'Yerevan',
    title: 'ԵՐԵՎԱՆ',
    song: 'kanun',
    rows: 15,
    seats: 26,
    balcony: 20,
    color: 0xb82630,
  },
  {
    name: 'Blue Hall',
    hy: 'Կապույտ դահլիճ',
    film: 'Ararat',
    title: 'ԱՐԱՐԱՏ',
    song: 'tsiranapogh',
    rows: 13,
    seats: 22,
    balcony: 17,
    color: 0x21469c,
  },
]
export const pitch = 0.986,
  spacing = 0.638,
  rise = 0.156,
  screenZ = -6
export function layout(hall) {
  const q = programs[hall],
    half = (spacing * q.seats) / 2,
    back = pitch * q.rows
  return {
    ...q,
    half,
    back,
    side: half + 1.27,
    wall: half + 2.24,
    level: (q.rows - 1) * rise,
    balconyY: (q.rows - 1) * rise + 3.65,
    total: q.rows * q.seats + 4 * q.balcony,
  }
}
export function seat(hall, tier, row, place) {
  const a = layout(hall),
    n = tier ? a.balcony : a.seats
  return {
    x: (place - (n - 1) / 2) * spacing,
    y: tier ? a.balconyY + row * 0.27 : row * rise,
    z: (tier ? a.back - 2.77 : 0) + row * pitch,
  }
}
export function floorAt(a, z) {
  return Math.max(0, Math.min(a.rows - 1, Math.floor(z / pitch + 0.5))) * rise
}
export const aisle = (a, x, z) =>
  Math.abs(x) < a.wall - 0.44 &&
  z > -3.83 &&
  z < a.back + 1.964 &&
  (z < -1.06 || z > a.back + 0.34 || Math.abs(x) > a.half + 0.309)
export function lobbyOpen(x, z) {
  if (Math.abs(x) > 12.36 || z < -6.69 || z > 6.79) return false
  if ((z < -3.76 && Math.abs(x) < 3.46) || (Math.abs(x) > 10.82 && Math.abs(z) < 2.31)) return false
  if (
    Math.abs(Math.abs(z) - 3.15) < 0.635 &&
    Math.abs(x - Math.round(x / 4.3) * 4.3) < 0.61 &&
    Math.abs(x) > 2.9
  )
    return false
  return true
}
export const ticketDesk = (x, z) => z < -1.63 && Math.abs(x) < 3.65
export function wing(x, z) {
  return z < -3.272 && Math.abs(Math.abs(x) - 8.6) < 2.25 ? +(x > 0) : -1
}
// Each shot is a pair of camera and subject points, metres from the city origin.
const hillPoint = (u, y, v) => {
  const p = hill.world(u, v)
  return [p.x + 6000, y, p.z - 3000]
}
export const reels = [
  [
    ['Charles Aznavour Square', [146, 3.68, 368], [158, 5.36, 363], [189, 10, 357]],
    ['Grand Hotel', [121, 6.8, 363], [107, 5.3, 369], [114, 9.63, 405]],
    ['Saint Anna', [314, 5.1, 90], [323, 6.5, 92], [343, 12.3, 64]],
    ['National Assembly', [-468, 18.68, -702], [-482, 22.94, -674], [-486, 31.7, -598]],
    ['Freedom Square', [-10, 6.22, 17], [13, 4.43, 6], [3, 16, -81]],
    ['Moscow Cinema', [160, 5.3, 360], [147, 3.7, 351], [191, 10.5, 357]],
  ],
  [
    ['Children’s Railway', [-1212, 4, -149], [-1222, 5.6, -144], [-1236, 8, -174]],
    ['Saint Gregory', [17, 14.15, 1445], [36, 17.46, 1439], [164, 28.4, 1440]],
    ['Tamanyan Garden', hillPoint(-5, 2.65, 82), hillPoint(6, 4.19, 62), hillPoint(0, 7, -5)],
    ['Cascade', hillPoint(-21, 6, -6), hillPoint(-21, 15.5, -29), hillPoint(-11, 21, -56)],
    ['Ararat', hillPoint(19, 96, -287), hillPoint(-5, 92, -279), [-95, 56, 240]],
  ],
]
export const seconds = 6
export function shot(hall, time) {
  const reel = reels[hall],
    index = Math.max(0, Math.min(reel.length - 1, Math.floor(time / seconds)))
  const u = Math.max(0, Math.min(1, time / seconds - index)),
    [name, from, to, focus] = reel[index]
  const world = (a) => [a[0] - 6000, a[1], a[2] + 3000]
  return {
    index,
    name,
    point: world(from.map((f, i) => f + (to[i] - f) * u)),
    focus: world(focus),
    fade: Math.min(1, u * 8, (1 - u) * 8),
  }
}
