// Which cars drive in Yerevan, how often and in which colours. Judged by eye from
// openly licensed street photos of 2009 to 2023 (ideas/run/notes/traffic.md): every
// third car is white, then silver, black and grey; many older German saloons, more
// and more Japanese and Korean ones, a Lada in every street.
import { bodies } from './carBodies.js'

// Shares of a kind of car on the road.
const saloons = [['benzE', 22], ['corolla', 14], ['camry', 13], ['elantra', 13], ['benzC', 12], ['prius', 8], ['lada07', 10], ['lada10', 8]]
const hatches = [['astra', 60], ['tiida', 40]]
const jeeps = [['cross', 58], ['prado', 42]]
const taxis = [['corolla', 28], ['prius', 24], ['astra', 20], ['elantra', 16], ['tiida', 12]]
// All of them together, for parked cars and passing traffic.
export const everyday = [
  ['benzE', 13], ['benzC', 7], ['astra', 12], ['corolla', 9], ['camry', 8], ['elantra', 9], ['tiida', 6], ['prius', 6],
  ['cross', 10], ['prado', 6], ['lada07', 6], ['lada10', 4], ['niva', 3], ['caddy', 2], ['gazelle', 2], ['transit', 2],
]
// Colours of the paint as sRGB.
const usual = [
  [0xdcddda, 31], [0xb4b8bb, 19], [0x17191c, 15], [0x5b6065, 12], [0x8b9094, 5], [0x1d2a44, 5], [0xcfc7b4, 4], [0x5d1a20, 3], [0x33506f, 2], [0x24382f, 2], [0x8f2a24, 1], [0x6e6a5c, 1],
]
const soviet = [[0xd8d5c8, 34], [0xcbbf9d, 14], [0x26456b, 11], [0x6b1f22, 12], [0x3b5a45, 9], [0x8fa3ad, 8], [0x22262b, 6], [0x9d3a22, 3], [0x7d7f80, 3]]
const vans = [[0xdcddda, 80], [0xb4b8bb, 12], [0x33506f, 5], [0x5b6065, 3]]
const paints = { lada07: soviet, lada10: soviet, niva: soviet, caddy: vans, gazelle: vans, transit: vans }

// A number between 0 and 1 of its own for each car, the same in every game.
export const chance = (a, b = 0) => {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
export function draw(list, at) {
  const all = list.reduce((sum, [, n]) => sum + n, 0)
  let left = at * all
  for (const [what, n] of list) if ((left -= n) < 0) return what
  return list.at(-1)[0]
}
export const paintOf = (body, at) => draw(paints[body] ?? usual, at)
// Dust: most cars are a little dusty, a few very, one in five was just washed.
export const dustOf = (at) => (at < 0.2 ? 0.16 : 0.3 + 0.55 * ((at - 0.2) / 0.8) ** 1.7)

// The body for a car the game asks for by its old number: 1 saloon, 2 hatchback,
// 4 and 5 jeep, 0, 3 and 6 once were sports cars. The red one of the story
// stays what it was, all others became saloons of the city.
export const storyReds = new Set([0xb6181b, 0xbc171f])
export function bodyFor(i, serial, { cab = false, color = null } = {}) {
  const at = chance(serial, 17)
  if (cab) return draw(taxis, at)
  if (i === 0 && storyReds.has(color)) return null
  if (i === 2) return draw(hatches, at)
  if (i === 4 || i === 5) return draw(jeeps, at)
  return draw(saloons, at)
}
export const taxiPaint = (serial) => (chance(serial, 5) < 0.45 ? 0xe0a51c : 0xdfdfda)

const words = { astra: 'hatchback', tiida: 'hatchback', cross: 'SUV', prado: 'SUV', niva: 'SUV', caddy: 'van', gazelle: 'van', transit: 'van', minibus: 'minibus', bus12: 'bus', bus8: 'bus', trolley: 'trolleybus' }
export const nameOf = (body) => words[body] ?? 'sedan'
export const massOf = (body) => ({ hatchback: 1290, SUV: 2070, van: 2150, minibus: 2900, bus: 9800, trolleybus: 11200 })[nameOf(body)] ?? 1680

// Where wheels, lamps and roof are, for the driving and the light of the lamps.
export function measures(name) {
  const b = bodies[name],
    half = b.wide / 2,
    track = half - (b.inset ?? 0.035) - 0.1,
    n = b.long / 2
  const [hx, , h0, h1, , h3] = b.lamp,
    [tx, , t0, t1] = b.rearLamp
  const front = b.round ? [b.round[0][0], b.round[0][1]] : [(hx + half * 0.92) / 2, (h0 + (h1 + h3) / 2) / 2]
  return {
    long: b.long, wide: b.wide, track, wheel: b.wheel, roof: b.high + (b.crown ?? 0.05) * 0.6,
    lamps: [front[0], front[1], n - 0.06, (tx + half * 0.95) / 2, (t0 + t1) / 2, -n + 0.03],
    axles: b.axles.flatMap((z) => [track, -track].map((x) => ({ x, z, rest: b.wheel, front: z, left: x }))),
  }
}
// Colours of buses: red and white, blue and white as in 2023; older yellow vans.
export const liveries = { bus12: [0xb32428, 0x2d5f9e, 0xb32428], bus8: [0x2d5f9e, 0xb32428], trolley: [0x2f6f8f, 0x9a2f2b, 0x3f7a4c], minibus: [0xe3a323, 0xe3a323, 0xe9e8e2] }
