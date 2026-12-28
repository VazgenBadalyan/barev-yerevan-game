// How each car drives. Everything is a share of a plain saloon, which is 1.
// The numbers are for feel, set by hand, not measured on real cars.
//   pull, stop   how hard it accelerates and brakes
//   hold, tail   grip of all tyres, and of the rear against the front
//   turn         how readily the car starts and stops turning
//   spring, damp a soft spring leans and dives further, little damping lets it bob
//   low          how low the weight sits, below 1 leans less
//   tip          the sideways pull in m/s² that lifts the inner wheels. The tyres of a
//                saloon hold about 19, so it only goes over when something trips it.
const plain = { pull: 1, stop: 1, hold: 1, tail: 1, turn: 1, spring: 1, damp: 1, low: 1, tip: 28 }
// Batteries under the floor: heavy, flat, and all the pull at once.
const electric = { pull: 1.14, turn: 0.94, spring: 1.12, damp: 1.15, low: 0.75, tip: 32 }
const jeep = { pull: 0.92, stop: 0.93, hold: 0.93, turn: 0.88, spring: 0.82, damp: 0.8, tip: 21.5 }
const hatchback = { pull: 0.95, turn: 1.18, tail: 1.03 }
const van = { pull: 0.74, stop: 0.82, hold: 0.84, turn: 0.72, spring: 0.85, damp: 0.8, tip: 18.6 }
const niva = { pull: 0.72, stop: 0.82, hold: 0.86, spring: 0.72, damp: 0.66, tip: 17.8 }
const bus = { pull: 0.45, stop: 0.6, hold: 0.7, turn: 0.4, spring: 1.1, tip: 40 }
// The bodies of carBodies.js. One that is not here is a plain saloon.
const kinds = {
  'electric GT': { hold: 1.12, turn: 1.08, spring: 1.35, damp: 1.35, low: 0.75, tip: 40 },
  // Good old saloons with rear wheel drive.
  w211: { pull: 1.05, tail: 0.98, spring: 0.94 },
  w203: { pull: 1.03, tail: 0.98, turn: 1.06 },
  k5: { pull: 1.04, turn: 1.04 },
  astra: hatchback,
  tiida: { ...hatchback, pull: 0.9, spring: 0.9 },
  zafira: { pull: 0.84, turn: 0.94, spring: 0.86, damp: 0.88, tip: 24 },
  // Light at the back and happy to slide.
  lada07: { pull: 0.74, stop: 0.8, hold: 0.86, tail: 0.95, spring: 0.72, damp: 0.62, tip: 22 },
  priora: { pull: 0.8, stop: 0.84, hold: 0.89, tail: 1.02, spring: 0.8, damp: 0.72, tip: 24 },
  qin: { ...electric, pull: 1.08 },
  model3: { ...electric, pull: 1.32, hold: 1.05, turn: 1.04, spring: 1.25 },
  zeekr: { ...electric, pull: 1.3, hold: 1.04 },
  hongqi: { ...electric, pull: 1.1, spring: 1.02 },
  song: { ...electric, turn: 0.9, tip: 27 },
  id4: { ...electric, turn: 0.92, tip: 28 },
  modely: { ...electric, pull: 1.24, tip: 29 },
  l9: { ...electric, hold: 0.95, turn: 0.84, spring: 0.98, tip: 24 },
  rav4: jeep,
  rx: { ...jeep, pull: 1, spring: 0.88 },
  cx5: { ...jeep, turn: 0.96, spring: 0.9, tip: 22.5 },
  // Firm, but tall: it takes a long swerve at 90 km/h or a held turn above 110 to tip it.
  gclass: { pull: 0.95, stop: 0.92, hold: 0.93, turn: 0.95, spring: 1.1, damp: 1.3, low: 0.72, tip: 19.2 },
  niva,
  // Lifted, so it leans more and goes over sooner.
  nivaUp: { ...niva, pull: 0.8, spring: 0.8, damp: 0.72, tip: 17.2 },
  // Three tonnes of steel, low batteries.
  cyber: { ...electric, pull: 1.28, stop: 0.9, hold: 0.95, turn: 0.78, tip: 26 },
  patrol: { pull: 1.15, stop: 1.08, hold: 1.05, spring: 1.15, damp: 1.15 },
  ambulance: van,
  minibus: { ...van, pull: 0.6, spring: 0.76, damp: 0.7 },
  fire: { pull: 0.6, stop: 0.72, hold: 0.76, turn: 0.58, spring: 0.95, damp: 0.85, tip: 16.2 },
  bus12: bus,
  bus8: { ...bus, turn: 0.5 },
  trolley: bus,
}
export const saloons = ['camry', 'elantra', 'forte', 'fusion', 'malibu']
export const known = (body) => body in kinds || saloons.includes(body)
// body: a name from above. roof: its height in metres.
export function rideOf(body, roof = 1.48) {
  const { low, ...ride } = { ...plain, ...kinds[body] }
  // A tall car leans and dives more.
  return { ...ride, tall: Math.min(1.6, Math.max(0.9, 1 + (roof - 1.48) * 1.35)) * low }
}
