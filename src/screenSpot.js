// Where the big screen stands on Republic Square, and the box around it that is solid.
// The game knows this from the start, the screen itself arrives later (bigScreen.js).
import { angle, cityPoint } from './republicPlan.js'
import { late } from './lateCode.js'

export const screenPlace = { ...cityPoint(-35, -54.2), turn: 0.24 - angle, wide: 14, tall: 7, foot: 1.16, rim: 0.2, deep: 0.62 }
const c = Math.cos(screenPlace.turn),
  s = Math.sin(screenPlace.turn)
// Metres to its right and in front of it, and back to the map.
export const beforeScreen = (p) => {
  const x = p.x - screenPlace.x,
    z = p.z - screenPlace.z
  return { x: c * x - s * z, z: s * x + c * z }
}
export const atScreen = (x, z) => ({ x: screenPlace.x + c * x + s * z, z: screenPlace.z - s * x + c * z })
// Close enough to put a name on it: a few steps away, on either side.
export function nearScreen(p) {
  if (Math.abs(p.y ?? 0) > 3) return false
  const q = beforeScreen(p)
  return Math.abs(q.x) < 8 && Math.abs(q.z) > 0.4 && q.z < 13.5 && q.z > -11
}
// For carWalls.js: the step and the block on it.
export const screenWalls = (() => {
  const { x, z, wide, tall, foot, rim, deep } = screenPlace
  return [
    { x, z, w: wide / 2 + rim + 0.3, d: deep / 2 + 0.42, c, s: -s, low: -0.2, top: 0.22 },
    { x, z, w: wide / 2 + rim, d: deep / 2, c, s: -s, low: -0.2, top: foot + tall + 2 * rim },
  ]
})()
// Where somebody stands who came by a link: the whole picture fits, also on a phone.
export const screenView = () => {
  const q = atScreen(-1.2, 11.5)
  return { ...q, visit: true, yaw: Math.atan2(screenPlace.x - q.x, q.z - screenPlace.z), pitch: 0.09 }
}
// Where everybody begins: on the plaza, with the whole screen in the picture and the
// New Year tree beside it. A narrow window needs a few steps more.
export const firstView = (upright) => {
  const [side, back, turn] = upright ? [6.2, 29, 0.04] : [8, 22, 0.5]
  const q = atScreen(side, -back),
    tree = cityPoint(2, 0)
  const at = Math.atan2(screenPlace.x - q.x, q.z - screenPlace.z),
    aside = Math.atan2(tree.x - q.x, q.z - tree.z) - at
  return { ...q, yaw: at + Math.atan2(Math.sin(aside), Math.cos(aside)) * turn, pitch: 0.12 }
}
// Some of the people on the square are here: two of them look at the names, two walk by.
export const screenCrowd = Object.fromEntries(
  [[12, [-3.4, -9.2]], [15, [-4.7, -9.9]], [13, [-13, -13.6], [12, -12.4]], [16, [12, -6.2], [-12, -7.4]]].map(([i, a, b]) => {
    const from = atScreen(...a)
    return [i, { from, to: b ? atScreen(...b) : from, still: !b, heading: Math.atan2(screenPlace.x - from.x, screenPlace.z - from.z) }]
  }),
)
export const screenCode = late(() => import('./bigScreen.js'))
// It is in the first picture, so its code, letters and mountain come with the other files.
// Only once the city stands would be too late where the graphics programs are ready by then.
export const screenEarly = (code = screenCode) => code().then(({ prepare }) => prepare()).catch(() => {})
