import { tashirEntrances } from './tashirPlan.js'
import map from './aznavourSurvey.json' with { type: 'json' }
import { frame } from './sites.js'
// OSM positions are relative to the same origin as the Kentron street extract.
export const square = frame(-6000, 3000, 0)
export const at = (x, z) => square.world(x, z)
const site = ([x, z], yaw) => frame(x - 6000, 3000 + z, yaw)
export const palace = site([189, 357], 1.512)
export const hotel = site([115, 402.5], 3.06)
export const chess = site(map.chess, 0.794)
export const singer = site(map.bronze, 1.939)
export const pool = site(map.zodiac, 0)
export const clock = site(map.clock, 0.758)
export const water = site(map.water, 0.746)
export const bench = site(map.bench, 0.796)
export const cafe = site([134.97, 395.69], 3.255)
export const cinemaCafe = site([181.49, 387.48], 0.755)
export const canopySpan = 18.72
export const cinemaSteps = [189, 357, palace.angle, 29.71, 2.367, -0.03, 1.6, 9, 0.338]
export const kerb = map.rim.map(([x, z]) => at(x, z))
export const paving = map.paving
export const stars = map.stars.map(([id, u, v, name, hy]) => ({ ...at(u, v), id, name, hy, u, v }))
const reach = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export function nearSquare(p) {
  return p.x > -5883 && p.x < -5810 && p.z > 3324 && p.z < 3406
}
export function atChess(p) {
  if (!nearSquare(p)) return false
  const q = chess.local(p.x, p.z)
  return Math.abs(q.x) < 4.36 && Math.abs(q.z) < 4.37
}
export function findStar(p) {
  if (!nearSquare(p)) return null
  let best = null,
    range = 1.577
  for (const star of stars) {
    const d = reach(p, star)
    if (d < range) {
      best = star
      range = d
    }
  }
  return best
}
export const filmWalk = () => {
  const album = new Set()
  function discover(star) {
    const fresh = !album.has(star.id)
    album.add(star.id)
    const count = album.size
    return { fresh, count, prize: fresh ? (count === stars.length ? 6000 : count === 5 ? 1000 : 0) : 0 }
  }
  return {
    discover,
    seen: (q) => album.has(q.id),
    get count() {
      return album.size
    },
  }
}
const wall = (x, z, w, d, top = 1) => ({ x, z, w: w / 2, d: d / 2, y: 0, top })
export const arcRadius = 31
export const cinemaBays = Array.from({ length: 7 }, (_, i) => {
  const j = i - 3,
    a = 0.146 * j
  return { j, a, x: Math.sin(a) * arcRadius, z: arcRadius * (1 - Math.cos(a)) + 0.96 }
})
const columns = cinemaBays.flatMap(({ a, x, z }) =>
  [-1, 1].map((k) => ({
    ...wall(
      x + k * 1.91 * Math.cos(a) - 3.06 * Math.sin(a),
      z + k * 1.91 * Math.sin(a) + 3.06 * Math.cos(a),
      0.591,
      0.715,
      6.68,
    ),
    angle: a,
  })),
)
export const structures = [
  [palace, columns],
  [clock, [wall(0, 0, 0.57, 0.57, 4.54)]],
  [singer, [wall(0, 0, 1.66, 1.76, 3.606)]],
  [chess, [wall(0, 0, 5.414, 5.414, 1.04)]],
  [bench, [wall(0, 0, 2.53, 0.561)]],
  [water, [wall(0, 0, 0.56, 0.56, 1.08)]],
  [cinemaCafe, [wall(0, 0, 17.44, 7.95, 3.41)]],
  [cafe, [wall(0, 0, canopySpan, 7.34, 3.1)]],
]
// Position the map icon on the viewing spot.
// The foot route finishes on clear pavement with a view into the square.
const view = (name, hy, x, z, u, v, pitch = 0, via = []) => {
  const p = { ...at(x, z), yaw: Math.atan2(u - x, z - v), pitch, visit: true }
  return { ...p, name, hy, walk: [...via.map(([a, b]) => at(a, b)), p] }
}
// Stay on the square side of Abovyan, cross at the marked crossing and
// turn west onto Pushkin. The last three points belong to the escalator.
const promenade = view('Tashir via Pushkin', 'Տաշիր՝ Պուշկինի փողոցով', 138.2, 373.5, 111, 396.62, 0.056)
const crafts = tashirEntrances[4]
export const toTashir = {
  ...promenade,
  curb: promenade.walk[0],
  lookout: promenade.walk[0],
  tour: 'Walk to Tashir',
  gallery: true,
  walk: [
    promenade.walk[0],
    at(111, 396.62),
    at(46.76, 468.06),
    at(37.13, 459.48),
    at(33.63, 460.02),
    at(-25.03, 407.1),
    ...crafts.walk,
  ],
}
export function squareStops(pins) {
  const start = view('Aznavour Square', 'Շառլ Ազնավուրի հրապարակ', 138.2, 373.5, 187.5, 355, 0.174)
  const end = view('Film stars', 'Կինոյի աստղեր', 171.28, 353.89, 180.88, 351.59, -0.433)
  const tour = {
    ...start,
    curb: start.walk[0],
    tour: 'Walk the square',
    lookout: start.walk[0],
    walk: [start.walk[0], at(146, 364), at(160, 360.59), at(169, 358.4), end.walk[0]],
    aliases: ['Charles Aznavour Square', 'Movie stars', 'Golden Apricot'],
  }
  const terrace = view('Nairi terrace', 'Նաիրի', 129, 382.75, 134.97, 395.69, 0.093)
  const entrance = { ...at(132, 390), visit: true, yaw: 3.14, pitch: 0.05 }
  return [
    tour,
    pins.find((q) => q.id === 31623414),
    view('Zodiac Fountain', 'Կենդանակերպ', 141.4, 378.18, 156.15, 375.05, 0.047),
    view('La Bohème', 'Լա Բոհեմ', 159.12, 353.73, 166.49, 354.66, 0.049),
    end,
    { ...view('Giant chess', 'Շախմատ', 172.02, 341.18, 176.78, 340.48, -0.167), chess: true },
    view('Four-sided clock', 'Ժամացույց', 158.22, 345.78, 164.67, 350.1, 0.127),
    view('Pulpulak', 'Ցայտաղբյուր', 145.04, 358.47, 148.42, 357.94, -0.246),
    view('Cinema stairs', 'Մոսկվայի աստիճաններ', 178.65, 363.1, 189, 357, 0.31, [
      [159, 363],
      [171, 363],
    ]),
    view('From the arcade', 'Սյունասրահ', 180.31, 357.1, 146, 362, -0.076, [
      [159, 362],
      [176, 361],
    ]),
    view('South wing', 'Հարավային թև', 167, 383.32, 194, 394, 0.245, [
      [141, 382],
      [151, 388],
      [164, 386],
    ]),
    {
      ...terrace,
      entrance,
      viaView: true,
      cafe: {
        ...entrance,
        name: 'Nairi terrace',
        district: 'ՀՐԱՊԱՐԱԿ',
        items: [
          ['Sour cherry lemonade', 1200, 44],
          ['Apricot tart and coffee', 1900, 65],
        ],
      },
    },
    pins.find((q) => q.id === 32804172),
    view('Stanislavsky Theatre', 'Ստանիսլավսկու թատրոն', 163.3, 357.08, 145, 332, 0.234),
    view('Armenian cinema', 'Հայկական կինո', 171.13, 348.08, 178.74, 349.66, -0.411),
    view('Parajanov star', 'Սերգեյ Փարաջանով', 178.05, 358.41, 179.12, 357.93, -0.519, [[163, 360.41]]),
    view('East of the basin', 'Ավազանի արևելքից', 170.05, 373.3, 142, 379, 0.032, [
      [160, 360],
      [170, 364],
    ]),
    pins.find((q) => q.id === 473409343),
    toTashir,
  ]
}
