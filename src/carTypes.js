// The bodies of the fleet for the rest of the game: what they are called, what they
// weigh, where their lamps and wheels are, and which one stands in for the old numbers
// of cars. Shares, colours and places are in carMix.js.
import { bodies } from './carBodies.js'
import { cab as cabLook, chance, draw, lookOf, members, pickCar, plateFor, skins, zoneAt } from './carMix.js'
export { chance, draw, dustOf, paintOf } from './carMix.js'

// The body for a car the game asks for by its old number: 1 saloon, 2 hatchback,
// 4 and 5 jeep, 0, 3 and 6 once were sports cars. The red one of the story
// stays what it was, all others became saloons of the city.
const saloons = [...members.B, ['w211', 4], ['w203', 3], ['model3', 2.5], ['qin', 2.5]],
  hatches = [['astra', 60], ['tiida', 40]],
  jeeps = members.E.filter(([name]) => name !== 'niva').concat([['song', 1.6], ['modely', 1.2]])
export const storyReds = new Set([0xb6181b, 0xbc171f])
export function bodyFor(i, serial, { cab = false, color = null } = {}) {
  const at = chance(serial, 17)
  if (cab) return draw(members.D, at)
  if (i === 0 && storyReds.has(color)) return null
  if (i === 2) return draw(hatches, at)
  if (i === 4 || i === 5) return draw(jeeps, at)
  return draw(saloons, at)
}
// Its look, in the colour the game wants or in one of the usual ones.
export function lookFor(body, serial, color = null) {
  const look = lookOf(body, serial)
  if (color == null) return look
  return { ...look, body, color, wear: 0, odd: 0, skin: 0 }
}

// A car the game puts down somewhere: a jeep where it asks for one, a taxi, or what one
// sees in that part of the city. null: the red one of the story.
// i may also be the name of a body, for whoever wants exactly that one.
export function placed(i, serial, x, z, { cab = false, color = null } = {}) {
  if (typeof i === 'string') return cab ? cabLook(i, serial) : { ...lookFor(i, serial, color), body: i }
  if (cab) return cabLook(draw(members.D, chance(serial, 17)), serial)
  if (i === 0 && storyReds.has(color)) return null
  let look = null
  if (i !== 4 && i !== 5) for (let k = 0; !look || look.cab; k++) look = pickCar(serial * 31 + k, zoneAt(x, z), { parked: true })
  else look = lookOf(bodyFor(i, serial), serial)
  // The colours the game asks for are those of cars without foils.
  return color == null || look.body === 'nivaUp' || look.body === 'gclass' ? look : { ...look, color }
}
// Those on duty.
export const dutyLook = (kind, serial) => ({
  color: 0xdcdddb, seed: chance(serial, 3), dust: 0.14, plate: plateFor(kind === 'ambulance' ? 'yellow' : 'civil', chance(serial, 11)),
  skin: kind === 'patrol' ? skins.patrol : 0,
})

const words = { astra: 'hatchback', tiida: 'hatchback', zafira: 'hatchback', minibus: 'minibus', ambulance: 'van', bus12: 'bus', bus8: 'bus', trolley: 'trolleybus' }
for (const name of ['song', 'id4', 'modely', 'l9', 'rav4', 'rx', 'cx5', 'gclass', 'niva', 'nivaUp', 'cyber']) words[name] = 'SUV'
export const nameOf = (body) => words[body] ?? 'sedan'
export const massOf = (body) => ({ hatchback: 1290, SUV: 2070, van: 2150, minibus: 2900, bus: 9800, trolleybus: 11200 })[nameOf(body)] ?? 1680

// Where wheels, lamps and roof are, for the driving and the light of the lamps.
export function measures(name) {
  const b = bodies[name],
    half = b.wide / 2,
    track = half - (b.inset ?? 0.035) - (b.rim ? Math.min(b.model ? b.rim : 0.1, 0.13) : 0.1),
    n = b.long / 2
  let lamps = b.lamps
  if (!lamps) {
    const [hx, , h0, h1, , h3] = b.lamp,
      [tx, , t0, t1] = b.rearLamp,
      up = b.tuned?.lift ?? 0
    const front = b.round ? [b.round[0][0], b.round[0][1]] : [(hx + half * 0.92) / 2, (h0 + (h1 + h3) / 2) / 2]
    lamps = [front[0], front[1] + up, n - 0.06, (tx + half * 0.95) / 2, (t0 + t1) / 2 + up, -n + 0.03]
  }
  return {
    long: b.long, wide: b.wide, track, wheel: b.wheel, roof: b.top?.length === undefined && b.top ? b.top + (b.cap ?? 0) : b.high + (b.crown ?? 0.05) * 0.6,
    lamps,
    axles: b.axles.flatMap((z) => [track, -track].map((x) => ({ x, z, rest: b.wheel, front: z, left: x }))),
  }
}
// The buses of the city: long ones in turquoise, short ones in violet and blue, the old
// trolleybuses, and the white minibuses of the outer districts, long in service.
const busTones = { bus12: [0x1f8f95, 0x24a3a0], bus8: [0x5a3f9e, 0x3d55b8], trolley: [0x2f6f8f, 0x9a2f2b, 0x3f7a4c], minibus: [0xdcdbd4] }
export function busLook(body, k) {
  const tones = busTones[body],
    seed = chance(k, 71)
  return { color: tones[(k >> 1) % tones.length], seed, dust: (body === 'minibus' ? 0.55 : 0.3) + 0.3 * seed, plate: plateFor('yellow', chance(k, 11)), wear: body === 'minibus' ? 0.75 + 0.25 * chance(k, 15) : 0 }
}
