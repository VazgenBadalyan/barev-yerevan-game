// How high the metro runs and how far apart its two tracks lie. The city around the open
// line is flat in the game (height 0); the metro climbs out of its tunnel, crosses Kristapor
// Street on a bridge, dives under the sidings of the railway and stands on a bank at the two
// open stations. No pictures here, so tests can walk along it.
import { halls } from './metroHalls.js'
import { stops } from './metroLine.js'

const { abs, atan, max, min } = Math

// The floor of platforms and trains lies this much above the top of the rails.
export const floorOverRail = 1.12
// [metres from Barekamutyun, height of the rails]. Up to Sasuntsi David the same numbers as
// in the city (metroRailsPlan.js), beyond the edge of the city worked out from what has to
// pass above and below. Never steeper than 4 in 100, and level where trains stop.
const shared = [
  [0, -6.3], [5261, -6.3], [5376, -2.2], [5439, 0], [5609, 5], [5676, 5], [5895, 0.55], [6189, 0.55], [6315, -4.1], [6392, -4.1],
  [6526, 1.2], [6752, 1.2], [6832, 0.55], [7090, 0.55], [7330, 1.1], [7626, 3.4], [7642, 3.4], [8290, 6.1], [8556, 6.1], [8874, -6],
]
const heights = {
  main: [...shared, [1e5, -6]],
  // The branch stays low until it has passed below the road and the old railway bridge.
  shuttle: [...shared, [9890, -6], [9936, -5.4], [10010, -2.8], [10250, -2.6], [10330, 0], [1e5, 0]],
}
// Half the distance from track to track where no platform lies between them (OpenStreetMap,
// smoothed). Two round tunnels need more room; at a mouth they lie side by side.
const halves = [
  [0, 4.2], [5120, 4.2], [5250, 2.8], [5530, 2.85], [5660, 2.8], [5830, 2.6], [6030, 2.4], [6180, 2.3], [6400, 2.6], [6460, 3.6], [6500, 5.2],
  [6720, 5.2], [6790, 3], [6900, 3.4], [7060, 3.6], [7160, 2.5], [7800, 2.3], [8060, 2.3], [8180, 3], [8300, 5.4], [8520, 6], [8700, 6], [8860, 4.2], [1e5, 4.2],
]
// From here on the shuttle to Charbakh has one track for both ways.
export const single = 9980

function level(list, s) {
  let i = 0
  while (i < list.length - 2 && list[i + 1][0] < s) i++
  const [a, h] = list[i], [b, k] = list[i + 1]
  return { i, h: h + ((k - h) * (s - a)) / (b - a) }
}
// The corners of such a line are rounded over this many metres to each side: the mean value
// of a stretch is the difference of two areas under the line.
const sums = new Map()
function area(list, s) {
  if (!sums.has(list)) {
    let all = 0
    sums.set(list, list.map(([a, h], i) => (all += i ? ((a - list[i - 1][0]) * (h + list[i - 1][1])) / 2 : 0)))
  }
  const { i, h } = level(list, s)
  return sums.get(list)[i] + ((s - list[i][0]) * (list[i][1] + h)) / 2
}
const soft = (list, s, r) => (area(list, s + r) - area(list, s - r)) / (2 * r)
const round = 18
const arm = (route) => (route.calls.includes(9) ? 'shuttle' : 'main')
export const railAt = (route, s) => soft(heights[arm(route)], s, round)

const smooth = (a, b, x) => {
  const t = max(0, min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export function sideAt(route, s) {
  let free = soft(halves, s, 25)
  if (arm(route) === 'shuttle') free *= 1 - smooth(single - 150, single, s)
  let best = Infinity, wide = 0
  for (const q of route.stops) if (abs(q.s - s) < best) [best, wide] = [abs(q.s - s), halls[stops[q.i].id].track]
  return wide + (free - wide) * smooth(85, 230, best)
}
// y: the floor of platforms and trains above the ground of the city.
// slope: how much it climbs for each metre away from Barekamutyun. tilt: the same as an angle.
// side: from the middle of the line to each of its tracks.
export function course(route, s) {
  const list = heights[arm(route)], slope = (level(list, s + round).h - level(list, s - round).h) / (2 * round)
  return { y: railAt(route, s) + floorOverRail, slope, tilt: atan(slope), side: sideAt(route, s) }
}
