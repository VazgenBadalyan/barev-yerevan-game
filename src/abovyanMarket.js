import { band, ledge, row, sides } from './amiryanStone.js'
import { curtain } from './assemblyFronts.js'
import { flight } from './abovyanSteps.js'
const black = 0x22232a,
  red = 0xae3627
function stair(f, w) {
  let x = flight.offset - w / 2
  for (let i = 1; i <= flight.count; i++) {
    const y = flight.rise * i,
      u = x + flight.run / 2
    ledge(f, u, y / 2, flight.width, flight.run + 0.001, y, flight.width, 0x777076)
    ledge(f, u, y - 0.033, flight.width + 0.022, flight.run + 0.043, 0.066, flight.width + 0.021, 0xb8ab9e)
    if (i % 4 === 1) band(f, u, y + 0.439, flight.width + 0.033, 0.061, 1.035, black)
    x += flight.run
  }
  const y = flight.count * flight.rise
  for (const z of [flight.width + 0.038, 0.191]) {
    const a = x - flight.count * flight.run
    f.quad(
      [
        [a, 0.973, z],
        [x, y + 0.973, z],
        [x, y + 1.04, z],
        [a, 1.04, z],
      ],
      21,
      black,
    )
    band(f, x + flight.landing / 2, y + 0.996, z, flight.landing, 0.062, black)
  }
  ledge(f, x + flight.landing / 2, y / 2, flight.width, flight.landing, y, flight.width, 0x746965)
  for (const u of [x, x + flight.landing]) band(f, u, y + 0.504, flight.width + 0.032, 0.072, 1.05, black)
  const end = x + flight.landing
  for (const h of [0.42, 0.99]) ledge(f, end, y + h, flight.width + 0.04, 0.058, 0.067, flight.width, black)
  for (let j = 0; j < 5; j++) ledge(f, end, y + 0.511, 0.106 + j * 0.415, 0.059, 1.024, 0.057, black)
  curtain(f, x + flight.landing / 2, y, 1.357, 2.571, 0.173, 2, 0x8d9c92, red)
  band(f, x + 0.662, y + 1.17, 0.266, 0.055, 0.526, 0xc1bdab)
}

export function marketFront(b, k, f, w, h, g, busy) {
  const end = k === 3,
    count = end ? 4 : 13,
    step = w / count
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.32, h, 0.051, w, black, 21)
  row(count, w, (x, i) => {
    if ((end || i >= 3) && !busy(x, step / 2 - 0.12)) {
      const door = end && i === 3
      curtain(
        f,
        x,
        g(x) + (door ? 0 : 0.189),
        step - 0.18,
        2.896 - g(x) - (door ? 0 : 0.19),
        0.19,
        door ? 2 : 1,
        0x65755e,
        black,
      )
      if (door) {
        for (const s of sides) band(f, x + s * 0.166, 1.239, 0.294, 0.054, 0.739, 0xc5c8b5)
        for (const s of sides) band(f, x + s * 0.59, 1.284, 0.237, 0.413, 0.186, 0x59cb54)
      } else {
        row(7, step - 0.33, (u) => band(f, u, 1.474, 0.244, 0.038, 2.426, 0x355530), x)
      }
      ledge(f, x, 2.834, 0.313, 0.657, 0.053, 0.181, 0xe7efc1, 31)
    }
    if (!end && i === 2) return
    glassBay(f, x, step, i, h)
  })
  ledge(f, 0, h - 0.283, 0.439, w + 0.092, 0.537, 0.448, red)
  row(Math.ceil(w / 0.18), w, (u) => band(f, u, h - 0.279, 0.458, 0.044, 0.489, 0x731b16))
  const width = end ? w : w - 8.1,
    mid = end ? 0 : 4.05
  ledge(f, mid, 3.34, 0.423, width, 0.781, 0.419, black)
  row(Math.ceil(width / 0.143), width, (u) => band(f, u, 3.336, 0.436, 0.043, 0.723, 0x37373b), mid)
  if (!end) stair(f, w)
}
function glassBay(f, x, step, i, h) {
  f.panel(x, 3.628, h - 0.59, 0.178, step - 0.064, i % 3 === 2 ? 0x8c99a4 : 0x65737c, 29.11)
  for (const s of sides) band(f, x + s * (step / 2 - 0.041), (h + 3.067) / 2, 0.235, 0.08, h - 4.108, red)
  for (const y of [4.598, 6.289]) band(f, x, y, 0.238, step, 0.073, red)
  band(f, x, 4.01, 0.369, step, 0.067, black)
  for (const s of sides) {
    const a = x + s * (step * 0.48)
    f.quad(
      [
        [a, 3.725, 0.355],
        [a, 3.79, 0.355],
        [x, 4.52, 0.355],
        [x, 4.455, 0.355],
      ],
      21,
      black,
    )
  }
}
