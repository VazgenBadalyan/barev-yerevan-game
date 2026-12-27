// Which cars fill Yerevan's kerbs and lanes. The numbers behind each car are
// written by tools/cars/make.mjs and the two bus tools.
import cars from './localCars.json' with { type: 'json' }

// The first seven places belong to the older, invented models in engine.js.
export const firstLocal = 7
export const localNames = Object.keys(cars)
export const localCar = (i) => cars[localNames[i - firstLocal]]
export const localIndex = (name) => firstLocal + localNames.indexOf(name)

// Forty cars, dealt in an order that keeps two alike apart. Null leaves the
// car that was planned for the place, so a few older models remain.
const street = [
  'sedan', 'saloon', 'electric-suv', 'hatchback', 'electric-crossover', 'off-roader', 'electric-saloon', 'sedan', 'electric-suv', 'saloon',
  'electric-crossover', 'sedan', 'hatchback', 'saloon', null, 'electric-suv', 'sedan', 'electric-saloon', 'saloon', 'old-saloon',
  'electric-suv', 'sedan', 'electric-crossover', 'off-roader', 'saloon', 'sedan', 'electric-saloon', 'electric-suv', 'electric-crossover', 'saloon',
  'hatchback', 'sedan', 'electric-suv', 'electric-crossover', 'saloon', 'sedan', 'old-saloon', null, 'electric-suv', null,
]
const taxis = ['sedan', 'electric-suv', 'sedan', 'hatchback', 'sedan', 'electric-crossover']
// Yerevan likes this one in black. One in six is white or silver.
const offRoaders = [0x08090b, 0x0b0c0e, 0x08090b, 0xe9eae8, 0x08090b, 0x0b0c0e, 0x08090b, 0x0b0c0e, 0x08090b, 0x0b0c0e, 0x9a9ea2, 0x08090b]
const gt = [0, 3, 6]

// Deals local cars to whoever places cars by the old numbers. A car with its own
// job, such as an ambulance or the white Niva, is passed on as it is. The first car
// close to `pink` becomes the only pink off-roader in town.
export function yerevanMix(vehicle, pink = null) {
  let next = 0,
    cab = 0,
    kept = 0,
    square = 0
  return (i, x, z, yaw, color, taxi = false, spec = null) => {
    if (spec) return vehicle(i, x, z, yaw, color, taxi, spec)
    if (taxi) return vehicle(localIndex(taxis[cab++ % taxis.length]), x, z, yaw, color, true)
    next++
    if (pink && Math.hypot(x - pink.x, z - pink.z) < 12) {
      pink = null
      return vehicle(localIndex('off-roader'), x, z, yaw, 0xf2559b)
    }
    const name = street[(next - 1) % street.length]
    if (name === 'off-roader') color = offRoaders[square++ % offRoaders.length]
    if (name) return vehicle(localIndex(name), x, z, yaw, color)
    // The electric GT is a rare sight: one in forty at most.
    return vehicle(gt.includes(i) && kept++ % 4 ? [5, 1][kept % 2] : i, x, z, yaw, color)
  }
}
