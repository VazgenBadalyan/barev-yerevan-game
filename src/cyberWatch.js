// Keeps count of the steel pickups. There are four of them in the whole city, never
// more: two stand where one likes to be seen, two drive their rounds between the
// Cascade, the Opera, Northern Avenue and Republic Square. They are not part of the
// ordinary draws in carMix.js. No browser code here.
import { cyberLook, zoneAt } from './carMix.js'

export const most = 4
// Where two of them are parked, places at the kerb from carKerb.js: Moskovyan Street at the
// foot of the Cascade, and Pavstos Buzand Street between Northern Avenue and the square.
export const bays = [[-5939, 2622.97], [-5900.05, 3894.82]]
// The round of the other two, in metres of the game. Both drive it, half a round apart.
export const round = [[-6060, 2700], [-5905, 2890], [-5790, 3060], [-5860, 3330], [-6010, 3560], [-6090, 3790], [-6010, 3960], [-6200, 3820], [-6330, 3560], [-6290, 3280], [-6190, 3010]]
const pace = 5.4
const legs = round.map(([x, z], i) => {
  const [a, b] = round[(i + 1) % round.length]
  return Math.hypot(a - x, b - z)
})
export const lap = legs.reduce((a, b) => a + b, 0)
// Where truck k is at this second of the city, whether somebody sees it or not.
export function whereabouts(k, time) {
  let way = (time * pace + (k * lap) / 2) % lap
  for (let i = 0; i < legs.length; i++) {
    if (way < legs[i]) {
      const [x, z] = round[i],
        [a, b] = round[(i + 1) % round.length],
        t = way / legs[i]
      return { x: x + (a - x) * t, z: z + (b - z) * t }
    }
    way -= legs[i]
  }
  return { x: round[0][0], z: round[0][1] }
}
// Only the middle of the centre, where they belong.
export const allowed = (x, z) => zoneAt(x, z) === 'centre' && Math.hypot(x + 6000, z - 3250) < 1000
// May truck k come onto a street near p now?
export function due(k, time, p, reach = 190) {
  const at = whereabouts(k, time)
  return allowed(p.x, p.z) && Math.hypot(at.x - p.x, at.z - p.z) < reach
}
// Parked ones have the numbers 0 and 1, those that drive 2 and 3. One of five is matt black.
export const bayLook = (x, z) => {
  const k = bays.findIndex(([a, b]) => Math.abs(a - x) < 1.2 && Math.abs(b - z) < 1.2)
  return k < 0 ? null : cyberLook(k)
}
export const roundLook = (k) => cyberLook(2 + k)
