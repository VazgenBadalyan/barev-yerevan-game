// Toy cars for rent on Freedom Square, between Tumanyan and Spendiaryan. They are
// made for five-year-olds. Everything here is plain numbers, so the tests can drive.
//
// u and v are the metres of Northern Avenue in northPlan.js: v grows away from the
// Opera. A yaw of 0 looks north and grows to the right, as for the player.
import { avenueAngle, avenueCoords, avenuePoint } from './northPlan.js'

export const price = 500
export const facing = Math.PI + avenueAngle
export const guy = { ...avenuePoint(4.1, -42.9), yaw: facing + 0.35 }
export const table = avenuePoint(5.3, -43.5)
export const board = avenuePoint(-5.1, -41.9)
export const fleet = [
  { name: 'yellow off-roader', shape: 'box', body: 0xf2b705, trim: 0x23262a, horn: 'beep' },
  { name: 'pink roadster', shape: 'low', body: 0xee5a9b, trim: 0xf7e9ee, horn: 'tune' },
  { name: 'police jeep', shape: 'box', body: 0xf1f2ee, trim: 0x1d4fa8, horn: 'siren', police: true },
  { name: 'red racer', shape: 'low', body: 0xc9201d, trim: 0xf3f1ea, horn: 'beep', wing: true },
  { name: 'black off-roader', shape: 'box', body: 0x1b1d21, trim: 0x8b9096, horn: 'tune', serious: true },
].map((q, i) => ({ ...q, slot: { ...avenuePoint(-3.7 + i * 1.42, -42.6), yaw: facing } }))

// The paving in front of the Opera. Past this the guy uses his remote.
const edge = { u: 43, top: -54.5, bottom: -2 }
export const onSquare = (x, z) => {
  const [u, v] = avenueCoords({ x, z })
  return Math.abs(u) < edge.u && v > edge.top && v < edge.bottom
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
export const half = 0.66, wide = 0.38
const wheelbase = 0.82
export const toy = (slot) => ({ x: slot.x, z: slot.z, yaw: slot.yaw, speed: 0, steer: 0, battery: 1 })
// Two circles, one over each axle.
export function touches(car, solid, yaw = car.yaw) {
  const dx = Math.sin(yaw) * 0.31, dz = -Math.cos(yaw) * 0.31
  return solid(car.x + dx, car.z + dz, wide) || solid(car.x - dx, car.z - dz, wide)
}
// Whether a circle at x, z meets the car.
export function hits(car, x, z, r) {
  const dx = x - car.x, dz = z - car.z, s = Math.sin(car.yaw), c = Math.cos(car.yaw)
  return Math.abs(dx * s - dz * c) < half + r && Math.abs(dx * c + dz * s) < wide + r
}

// A grown man on twelve volts. A full battery lasts about two and a half minutes,
// or a minute of turbo. Returns how hard it ran into something, or 0.
export function roll(car, { go = 0, turn = 0, turbo = false }, dt, solid) {
  const weak = clamp(car.battery / 0.12, 0, 1), fast = turbo && go > 0
  const top = (go < 0 ? 1.5 : fast ? 4.6 : 2.9) * (0.25 + 0.75 * weak) * (car.battery > 0 ? 1 : 0)
  const goal = go * top
  // Brakes are his shoes, so slowing down takes a while too.
  const rate = goal * car.speed < 0 ? 5 : Math.abs(goal) > Math.abs(car.speed) ? 2.1 : 2.6
  car.speed += clamp(goal - car.speed, -rate * dt, rate * dt)
  car.steer += clamp(turn * (0.55 / (1 + 0.32 * Math.abs(car.speed))) - car.steer, -2.6 * dt, 2.6 * dt)
  car.battery = Math.max(0, car.battery - dt * (fast ? 1 / 60 : go ? 1 / 150 : 1 / 600))
  const old = { x: car.x, z: car.z, yaw: car.yaw }, stuck = touches(car, solid)
  car.yaw += (car.speed / wheelbase) * Math.tan(car.steer) * dt
  car.x += Math.sin(car.yaw) * car.speed * dt
  car.z -= Math.cos(car.yaw) * car.speed * dt
  // Somebody may have walked into it. Then it can still leave.
  if (stuck || !touches(car, solid)) return 0
  const hit = Math.abs(car.speed)
  Object.assign(car, old)
  car.speed *= -0.3
  return hit
}

// By remote control: round the end of the row to a spot behind it, then forwards
// into its place. Returns true once it is parked.
export function driveHome(car, slot, dt, solid) {
  const way = (car.way ??= { time: 0, still: 0, back: 0, side: 1, leg: 'round' })
  way.time += dt
  car.battery = 1
  const s = Math.sin(slot.yaw), c = -Math.cos(slot.yaw)
  const ahead = (car.x - slot.x) * s + (car.z - slot.z) * c, side = (car.z - slot.z) * s - (car.x - slot.x) * c
  const outside = Math.abs(side) > 21
  if (way.leg === 'round' && ahead < -3 && !outside) way.leg = 'behind'
  if (way.leg === 'behind' && ahead < -5 && Math.abs(side) < 2.4) way.leg = 'in'
  const straight = Math.abs(turnTo(car.yaw, slot.yaw))
  if (way.leg === 'in' && ahead > -1.7 && ahead < -0.9 && (Math.abs(side) > 0.3 || straight > 0.4)) way.leg = 'out'
  if (way.leg === 'out' && ahead < -5) way.leg = 'in'
  if (way.leg === 'park' || (way.leg === 'in' && ahead > -0.12) || way.time > 75) {
    // The last few centimetres he does by hand.
    way.leg = 'park'
    const k = 1 - Math.exp(-dt * 6)
    car.speed = 0
    car.steer *= 1 - k
    car.x += (slot.x - car.x) * k
    car.z += (slot.z - car.z) * k
    car.yaw += turnTo(car.yaw, slot.yaw) * k
    if (Math.hypot(slot.x - car.x, slot.z - car.z) > 0.02 || Math.abs(turnTo(car.yaw, slot.yaw)) > 0.02) return false
    Object.assign(car, toy(slot), { way: null })
    return true
  }
  const out = Math.sign(side || 1)
  const [along, across] = {
    // Past a statue in front or behind it. Beside one, first forwards.
    round: !outside ? [-5, out * 9] : ahead < -6 ? [-9, out * 16] : ahead < 4 ? [9, out * Math.max(35, Math.abs(side))] : [9, out * 18],
    behind: [-7.4, 0],
    in: [Math.min(0.6, ahead + 1.6), 0],
    out: [-9, 0],
  }[way.leg]
  const x = slot.x + s * along - c * across, z = slot.z + c * along + s * across
  const off = turnTo(car.yaw, Math.atan2(x - car.x, car.z - z))
  way.back -= dt
  const reverse = way.back > 0
  if (way.leg === 'out') roll(car, { go: -1, turn: clamp(turnTo(slot.yaw, car.yaw) * 2, -1, 1) }, dt, solid)
  else if (reverse) roll(car, { go: -1, turn: way.side }, dt, solid)
  else roll(car, { go: way.leg === 'round' && Math.abs(off) < 0.6 ? 0.9 : 0.5, turn: clamp(off * 2, -1, 1) }, dt, solid)
  way.still = Math.abs(car.speed) < 0.35 && !reverse && way.leg !== 'out' ? way.still + dt : 0
  if (way.still > 1.1) {
    way.still = 0
    way.back = 1.5 + (way.time % 1)
    way.side = off > 0 ? -1 : 1
  }
  return false
}

export const lines = {
  start: [
    'The seat is for thirty kilos, ախպեր ջան. You didn’t hear that from me.',
    'Knees outside, elbows outside. There, now it fits.',
    'My youngest customer today was three. You’re not my oldest, don’t worry.',
    'Slowly on the turns. It’s not the car I’m worried about.',
    'Your mother isn’t with you? Fine, fine, I’ll keep an eye on you.',
  ],
  poor: 'It’s five hundred dram, ջան. Even for big children.',
  away: ['Hey! Off the square is for cars with number plates!', 'The remote is in my hand, ջան. Turn around.'],
  flat: 'The battery’s dead. With the little ones it lasts two hours!',
  back: ['Leave it there, I’ll drive it back. I have the remote.', 'Ապրե՛ս. Not one scratch. Well, one.', 'Come again! Bring a child next time, it looks better.'],
  chat: ['Five hundred dram a ride. No, there’s no age limit. There should be.', 'Pick a car, ջան. The black one is for serious people.', 'Tumanyan on one side, Spendiaryan on the other, and me in the middle. Good company.'],
}
export const passers = [
  { hy: 'Մեծ տղա ես, ամո՜թ է', en: 'You’re a grown man, shame!', mood: 'mad' },
  { hy: 'Վա՜յ, նայե՛ք սրան', en: 'Oh my, look at this one!' },
  { hy: 'Հերթ կա՞', en: 'Is there a queue?' },
  { hy: 'Ախպե՛րս, կտանե՞ս մինչև Կասկադ', en: 'Bro, a lift to the Cascade?' },
  { hy: 'Շա՜տ լուրջ մեքենա է', en: 'A very serious car.' },
  { hy: 'Ծնկներդ հավաքի՛ր', en: 'Mind your knees!' },
]
export const bumped = [
  { hy: 'Ո՜ւյ, ոտքս', en: 'Ow, my foot!', mood: 'mad' },
  { hy: 'Իրավունք ունե՞ս', en: 'Do you even have a licence?', mood: 'mad' },
  { hy: 'Զգո՜ւյշ, Շումախեր', en: 'Easy, Schumacher!', mood: 'mad' },
]
