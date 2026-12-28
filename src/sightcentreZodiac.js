import { Clay, joined } from './sightcentreClay.js'

// The twelve signs of the Zodiac fountain before the Moscow cinema, small bronze
// casts on stands in the water. Seen from the pavement each looks to one side,
// so the outline tells which sign it is. Metres, the stand ends at y = 0.
const both = [1, -1]
// A four-legged animal walking towards +x.
function beast(c, { body = 0.12, neck = 0.1, head = [0.3, 0.44], legs = 0.045, tail = 0.02, low = 0 } = {}) {
  c.limb([-0.22, 0.3, 0], [0.18, 0.31, 0], body, body * 1.05, { k: 0.05 })
  c.limb([0.17, 0.33, 0], [head[0] - 0.05, head[1] - 0.03 - low, 0], neck, neck * 0.7, { k: 0.05 })
  c.egg([head[0], head[1] - low, 0], [0.085, 0.062, 0.055], { k: 0.03, turn: [0, 0, -0.35] })
  c.limb([head[0] + 0.03, head[1] - 0.02 - low, 0], [head[0] + 0.11, head[1] - 0.06 - low, 0], 0.045, 0.032, { k: 0.02 })
  for (const s of both) {
    c.chain([[0.16, 0.24, s * 0.06, legs * 1.4], [0.18 + s * 0.03, 0.12, s * 0.07, legs], [0.17 + s * 0.05, 0.02, s * 0.07, legs * 0.9]], { k: 0.03 })
    c.chain([[-0.22, 0.25, s * 0.06, legs * 1.6], [-0.19 - s * 0.03, 0.13, s * 0.07, legs], [-0.24 - s * 0.04, 0.02, s * 0.07, legs * 0.9]], { k: 0.03 })
  }
  c.chain([[-0.32, 0.36, 0, tail * 1.6], [-0.4, 0.28, 0, tail], [-0.41, 0.14, 0, tail * 1.3]], { k: 0.02 })
}
function human(c, x, y, h, lean = 0) {
  c.limb([x, y, 0], [x + lean * 0.5, y + h * 0.42, 0], h * 0.12, h * 0.1, { k: 0.03 })
  c.limb([x + lean * 0.5, y + h * 0.42, 0], [x + lean, y + h * 0.74, 0], h * 0.09, h * 0.125, { k: 0.03, wide: 1.25, side: [0, 0, 1] })
  c.limb([x + lean, y + h * 0.74, 0], [x + lean, y + h * 0.86, 0], h * 0.045, h * 0.045, { k: 0.02 })
  c.egg([x + lean, y + h * 0.92, 0], [h * 0.07, h * 0.085, h * 0.07], { k: 0.02 })
}
const spiral = (c, x, y, z, r, turn, thick) =>
  c.chain(Array.from({ length: 10 }, (_, i) => { const a = 1.2 - i * 0.62, d = r * (1 - i / 13); return [x + Math.cos(a) * d * turn, y + Math.sin(a) * d, z + i * 0.004, thick * (1 - i / 14)] }), { k: 0.012 })
const signs = [
  // Ram, bull, twins, crab, lion, maiden.
  (c) => { beast(c); for (const s of both) spiral(c, 0.27, 0.5, s * 0.065, 0.1, 1, 0.034) },
  (c) => {
    beast(c, { body: 0.15, neck: 0.13, head: [0.34, 0.36], legs: 0.05 })
    for (const s of both) c.chain([[0.32, 0.42, s * 0.03, 0.03], [0.34, 0.47, s * 0.13, 0.026], [0.38, 0.56, s * 0.13, 0.01]], { k: 0.015 })
  },
  (c) => {
    human(c, -0.13, 0, 0.66, 0.03); human(c, 0.13, 0, 0.66, -0.03)
    c.limb([-0.1, 0.47, 0.06], [0.12, 0.44, 0.08], 0.032, 0.028, { k: 0.02 })
    for (const s of both) c.limb([s * 0.16, 0.46, 0], [s * 0.25, 0.26, 0.05], 0.034, 0.026, { k: 0.02 })
  },
  (c) => {
    c.egg([0, 0.2, 0], [0.24, 0.13, 0.16], { k: 0.02 })
    for (const s of both) {
      for (let i = 0; i < 3; i++) c.chain([[s * 0.18, 0.18, 0.08 - i * 0.08, 0.03], [s * (0.31 + i * 0.02), 0.2 - i * 0.04, 0.1 - i * 0.1, 0.022], [s * (0.36 + i * 0.02), 0.02, 0.12 - i * 0.12, 0.012]], { k: 0.01 })
      c.chain([[s * 0.17, 0.26, 0.07, 0.04], [s * 0.3, 0.38, 0.1, 0.036], [s * 0.22, 0.52, 0.1, 0.06]], { k: 0.02 })
      c.limb([s * 0.22, 0.53, 0.1], [s * 0.12, 0.63, 0.1], 0.045, 0.012, { k: 0.01 })
      c.limb([s * 0.25, 0.54, 0.1], [s * 0.24, 0.66, 0.1], 0.03, 0.01, { k: 0.01 })
    }
  },
  (c) => {
    beast(c, { body: 0.115, neck: 0.11, head: [0.32, 0.47], legs: 0.048, tail: 0.022 })
    c.egg([0.22, 0.44, 0], [0.15, 0.17, 0.12], { k: 0.02 })
    c.folds([0.05, 0.2, -0.2], [0.34, 0.65, 0.2], (x, y, z) => 0.012 * Math.sin(Math.atan2(y - 0.44, x - 0.24) * 14 + z * 20))
    c.egg([0.33, 0.45, 0], [0.075, 0.07, 0.06], { k: 0.012 })
    c.egg([-0.41, 0.13, 0], [0.04, 0.05, 0.035], { k: 0.015 })
  },
  (c) => {
    human(c, 0, 0.08, 0.68)
    c.limb([0, 0, 0], [0, 0.4, 0], 0.15, 0.09, { k: 0.04 })
    c.folds([-0.2, 0, -0.2], [0.2, 0.36, 0.2], (x, y, z) => 0.012 * Math.sin(Math.atan2(x, z) * 9))
    c.chain([[0.08, 0.55, 0.02, 0.036], [0.19, 0.44, 0.06, 0.03], [0.2, 0.56, 0.1, 0.026]], { k: 0.02 })
    for (let i = -2; i < 3; i++) c.limb([0.2, 0.52, 0.1], [0.2 + i * 0.035, 0.76, 0.1], 0.012, 0.02, { k: 0.01 })
  },
  // Scales, scorpion, archer, goat, water bearer, fishes.
  (c) => {
    c.limb([0, 0, 0], [0, 0.62, 0], 0.045, 0.025, { k: 0.02 }); c.egg([0, 0.03, 0], [0.15, 0.04, 0.12], { k: 0.02 })
    c.limb([-0.31, 0.6, 0], [0.31, 0.56, 0], 0.022, 0.022, { k: 0.02 })
    for (const s of both) {
      const y = 0.58 - s * 0.02
      for (const t of both) c.limb([s * 0.31, y, 0], [s * 0.31 + t * 0.1, y - 0.26, 0], 0.011, 0.011, { k: 0.008 })
      c.egg([s * 0.31, y - 0.28, 0], [0.13, 0.034, 0.11], { k: 0.01 })
    }
  },
  (c) => {
    c.chain([[0.16, 0.1, 0, 0.09], [-0.04, 0.12, 0, 0.1], [-0.22, 0.14, 0, 0.066], [-0.34, 0.27, 0, 0.05], [-0.33, 0.44, 0, 0.045], [-0.2, 0.54, 0, 0.042], [-0.07, 0.5, 0, 0.034], [-0.02, 0.42, 0, 0.01]], { k: 0.012 })
    for (const s of both) {
      for (let i = 0; i < 3; i++) c.chain([[0.08 - i * 0.1, 0.1, s * 0.06, 0.022], [0.09 - i * 0.12, 0.16, s * 0.17, 0.018], [0.08 - i * 0.13, 0.01, s * 0.23, 0.01]], { k: 0.01 })
      c.chain([[0.2, 0.1, s * 0.05, 0.03], [0.3, 0.16, s * 0.14, 0.03], [0.39, 0.17, s * 0.09, 0.045], [0.46, 0.17, s * 0.05, 0.01]], { k: 0.012 })
    }
  },
  (c) => {
    beast(c, { neck: 0.1, head: [0.18, 0.36], legs: 0.04 })
    human(c, 0.19, 0.28, 0.5)
    c.limb([0.2, 0.62, 0.04], [0.4, 0.62, 0.06], 0.03, 0.024, { k: 0.02 }); c.limb([0.18, 0.62, 0.04], [0.06, 0.58, 0.08], 0.03, 0.026, { k: 0.02 })
    c.chain(Array.from({ length: 7 }, (_, i) => { const a = -1.15 + i * 0.383; return [0.22 + Math.cos(a) * 0.2, 0.62 + Math.sin(a) * 0.26, 0.07, 0.016] }), { k: 0.008 })
    c.limb([0.05, 0.6, 0.08], [0.55, 0.62, 0.07], 0.01, 0.01, { k: 0.006 })
  },
  (c) => {
    beast(c, { body: 0.105, head: [0.29, 0.5], legs: 0.036 })
    for (const s of both) c.chain([[0.27, 0.55, s * 0.03, 0.028], [0.2, 0.67, s * 0.05, 0.022], [0.07, 0.7, s * 0.07, 0.01]], { k: 0.012 })
    c.limb([0.35, 0.42, 0], [0.33, 0.34, 0], 0.024, 0.008, { k: 0.01 })
  },
  (c) => {
    human(c, -0.08, 0, 0.7, 0.05)
    c.egg([0.16, 0.44, 0.03], [0.13, 0.095, 0.09], { k: 0.015, turn: [0, 0, -0.5] }); c.limb([0.25, 0.39, 0.03], [0.31, 0.35, 0.03], 0.045, 0.06, { k: 0.01 })
    for (const t of both) c.limb([0, 0.5, t * 0.06], [0.14, 0.44, t * 0.09], 0.032, 0.026, { k: 0.02 })
    c.chain([[0.31, 0.34, 0.03, 0.04], [0.37, 0.18, 0.03, 0.05], [0.36, 0, 0.03, 0.07]], { k: 0.02 })
  },
  (c) => {
    for (const s of both) {
      c.chain([[s * 0.26, 0.24 + s * 0.02, 0, 0.03], [s * 0.18, 0.4 + s * 0.02, 0, 0.075], [0, 0.44 + s * 0.13, 0, 0.09], [-s * 0.18, 0.42 + s * 0.14, 0, 0.05], [-s * 0.26, 0.36 + s * 0.15, 0, 0.022]], { k: 0.02, wide: 0.75, side: [0, 0, 1] })
      for (const t of both) c.limb([-s * 0.25, 0.37 + s * 0.15, 0], [-s * 0.36, 0.36 + s * 0.15 + t * 0.08, 0], 0.02, 0.03, { k: 0.01, wide: 0.6, side: [0, 0, 1] })
    }
    c.limb([0, 0, 0], [0, 0.36, 0], 0.1, 0.05, { k: 0.03 })
  },
]
// All twelve in a ring around the bowl, as one casting.
export function zodiac(fine, ring = 6.81, height = 1.06) {
  const cell = fine ? 0.03 : 0.05
  return joined(signs.map((draw, i) => {
    const c = new Clay([-0.52, -0.1, -0.32], [0.62, 0.92, 0.32], cell)
    c.least = cell * 0.62
    draw(c)
    const skin = c.skin(), a = (Math.PI * i) / 6 + 0.151, cs = Math.cos(a), sn = Math.sin(a), size = 1.12
    for (const [list, k] of [[skin.position, size], [skin.normal, 0]])
      for (let j = 0; j < list.length; j += 3) {
        const x = list[j] * (k || 1), y = list[j + 1] * (k || 1), z = list[j + 2] * (k || 1) + (k ? ring : 0)
        list[j] = cs * x + sn * z
        list[j + 1] = y + (k ? height : 0)
        list[j + 2] = -sn * x + cs * z
      }
    return skin
  }))
}
zodiac.stone = 0
