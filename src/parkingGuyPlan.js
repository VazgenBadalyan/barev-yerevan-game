import { measures } from './carTypes.js'

// The parking guy: five cars, one row, no paint on the bumpers. Everything here is
// plain numbers in the frame of the lot, so the tests can park cars too.
//
// u runs along the row and v out of it. The guy stands behind the row at v below
// zero and looks out along v. His right hand is therefore on the side of -u.
export const lot = { x: -6283.3, z: 3507.3, angle: 0.747 }
const cos = Math.cos(lot.angle), sin = Math.sin(lot.angle)
export const toWorld = (u, v) => ({ x: lot.x + cos * u - sin * v, z: lot.z + sin * u + cos * v })
export const toLot = (x, z) => ({ u: cos * (x - lot.x) + sin * (z - lot.z), v: cos * (z - lot.z) - sin * (x - lot.x) })

// Half the length and half the width of a car from carBodies.js, by the name it has there.
export const sizeOf = (body) => {
  const { long, wide } = measures(body)
  return { half: long / 2, wide: wide / 2 }
}

export const space = 2.5, spaces = 5, deep = 5.3
export const middle = (i) => (i - (spaces - 1) / 2) * space
export const curb = -0.35

// slow: seconds until a driver does what he is told. pace: how fast he backs up.
export const drivers = [
  { car: 'camry', color: 0xdcddda, who: 'Karen', slow: 0.18, pace: 1.35, wait: 34, pay: 200, off: 0.5,
    hello: 'Ախպե՛րս, is there room for me?', thanks: 'Ապրե՛ս։ Like a glove.' },
  { car: 'lada07', color: 0xd9d2bd, who: 'Hamlet papik', slow: 0.42, pace: 1, wait: 40, pay: 100, off: -0.9,
    hello: 'I parked here before you were born, son.', thanks: 'In my day we did it without a guy.' },
  { car: 'hongqi', color: 0xdcddda, who: 'Taxi', slow: 0.28, pace: 1.5, wait: 28, pay: 200, off: 1.1, cab: true,
    hello: 'Two minutes only! I’m on the phone.', thanks: 'Yes, yes… no, not you. Մերսի՛։' },
  { car: 'model3', color: 0xb9bec4, who: 'Lilit', slow: 0.12, pace: 1.7, wait: 26, pay: 300, off: -1.2,
    hello: 'It parks itself. In theory.', thanks: 'Better than the computer!' },
  { car: 'gclass', color: 0x17191c, who: 'Samvel', slow: 0.22, pace: 1.75, wait: 26, pay: 500, off: 1.1,
    hello: 'Careful. This car costs more than the building.', thanks: 'Respect. Keep the change.' },
]

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export function corners({ u, v, h, half, wide }) {
  const s = Math.sin(h), c = Math.cos(h)
  return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [u + s * half * a + c * wide * b, v + c * half * a - s * wide * b])
}
// How deep two cars are in each other along the shallowest side. Zero or less: apart.
export function overlap(a, b) {
  const p = corners(a), q = corners(b)
  let least = Infinity
  for (const h of [a.h, b.h]) for (const [x, y] of [[Math.sin(h), Math.cos(h)], [Math.cos(h), -Math.sin(h)]]) {
    const span = (list) => {
      const d = list.map(([u, v]) => u * x + v * y)
      return [Math.min(...d), Math.max(...d)]
    }
    const [a0, a1] = span(p), [b0, b1] = span(q)
    least = Math.min(least, Math.min(a1, b1) - Math.max(a0, b0))
  }
  return least
}

// Where they touch: the corner of one that is closest to the middle of the other.
export function contact(a, b) {
  let best, least = Infinity
  for (const [list, o] of [[corners(a), b], [corners(b), a]]) for (const [u, v] of list) {
    const s = Math.sin(o.h), c = Math.cos(o.h), x = u - o.u, y = v - o.v
    const d = Math.max(Math.abs(x * c - y * s) - o.wide, Math.abs(x * s + y * c) - o.half)
    if (d < least) (least = d), (best = { u, v })
  }
  return best
}
// Distance from the back of the car to the barrier.
export const behind = (car) => Math.min(...corners(car).map((q) => q[1])) - curb

export function arriving(driver, i, size) {
  return {
    ...size, driver, slot: i, u: middle(i) + driver.off, v: 12.6, h: driver.off * 0.05, speed: 0, steer: 0,
    order: 'wait', turn: 0, heard: [], left: driver.wait, still: 0, moved: false, touching: false, retry: 0,
  }
}
// The part of the lot that has to be empty before the first driver comes.
export const inTheWay = ({ u, v }) => Math.abs(u) < 9.5 && v > -6 && v < 15
// How far he pulls out for another try.
export const retry = 2.8
// One moment of a car that backs up. order is come, stop or forward, turn is -1 for the
// guy's left hand and 1 for his right. The driver obeys a little later, and then
// keeps doing it until he sees something else.
export function drive(car, order, turn, dt, others) {
  const { driver } = car
  const last = car.heard.at(-1)
  if (!last || last.order !== order || last.turn !== turn) car.heard.push({ order, turn, in: driver.slow })
  for (const h of car.heard) h.in -= dt
  while (car.heard.length && car.heard[0].in <= 0 && (car.heard.length > 1 || car.heard[0].order !== car.order || car.heard[0].turn !== car.turn)) {
    car.order = car.heard[0].order
    car.turn = car.heard[0].turn
    if (car.heard.length === 1) break
    car.heard.shift()
  }
  // After a bump, or crooked at the barrier, he pulls out by himself and waits for
  // a new sign. Otherwise nobody could ever put it right.
  const out = car.retry > 0
  const goal = out || car.order === 'forward' ? -driver.pace * 1.15 : car.order === 'come' ? driver.pace : 0
  car.speed += clamp(goal - car.speed, -dt * (goal < 0 && car.speed <= 0 ? 2.4 : 4.2), dt * (goal === 0 ? 4.2 : 1.5))
  // Without a hand he straightens up by himself.
  const wheel = car.speed < 0 ? clamp(car.h * 2.5, -0.52, 0.52) : car.turn ? car.turn * 0.52 : clamp(-car.h * 1.5, -0.4, 0.4)
  car.steer += clamp(wheel - car.steer, -dt * 2.2, dt * 2.2)
  const before = { u: car.u, v: car.v, h: car.h, speed: car.speed }
  car.h = clamp(car.h + (car.speed / 2.6) * Math.tan(car.steer) * dt, -0.62, 0.62)
  car.u -= Math.sin(car.h) * car.speed * dt
  car.v -= Math.cos(car.h) * car.speed * dt
  if (car.speed > 0.05) car.moved = true
  if (out) car.retry = car.v > 12 ? 0 : Math.max(0, car.retry + car.speed * dt)
  else car.left -= dt
  if (car.v > 12.6) (car.v = 12.6), (car.speed = Math.max(0, car.speed))
  // A bump: back to where he was, and a scratch the first moment they touch.
  let event = null
  const back = Math.min(...corners(car).map((q) => q[1]))
  const hit = others.find((o) => overlap(car, o) > 0)
  if (hit || back < curb) {
    Object.assign(car, before)
    // The driver rolls forward a little, so that one bump stays one bump.
    car.v += 0.22
    if (hit) car.u += Math.sign(car.u - hit.u) * 0.02
    // Forwards he only gives way. The scratch is already counted.
    if (before.speed >= 0) car.speed = 0
    if (!car.touching && before.speed >= 0) event = hit ? 'scratch' : 'edge'
    if (hit && event) car.touch = contact(car, hit)
    car.touching = true
    car.order = 'stop'
    car.heard.length = 0
    if (event && (hit || !parked(car))) car.retry = retry
  } else if (car.speed > 0.3) car.touching = false
  if (Math.abs(car.u) > spaces * space / 2 + 3) car.u = clamp(car.u, -spaces * space / 2 - 3, spaces * space / 2 + 3)
  car.still = Math.abs(car.speed) < 0.03 && !car.retry && car.moved ? car.still + dt : 0
  if (!event && car.still > 0.45 && parked(car)) return 'parked'
  if (!event && car.left <= 0) return 'gone'
  return event
}
export function parked(car) {
  const list = corners(car), front = Math.max(...list.map((q) => q[1]))
  return front < deep && Math.abs(car.u - middle(car.slot)) < 0.55 && Math.abs(car.h) < 0.13
}
// Straight, in the middle and quick: up to three stars for one car.
export function grade(car, scratches) {
  const off = Math.abs(car.u - middle(car.slot)), n = 3 - (off > 0.24 || Math.abs(car.h) > 0.06 ? 1 : 0) - scratches
  return Math.max(0, n)
}
export const tip = (car, stars) => Math.max(0, Math.round((car.driver.pay * (0.4 + 0.3 * stars) + Math.max(0, car.left) * 4) / 10) * 10)
