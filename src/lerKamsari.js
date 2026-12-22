import { cyl, label } from './engine.js'
import { elevation } from './elevation.js'
import { frame } from './sites.js'
import { Stone } from './stonework.js'

// Across the low row and around the two bends toward Antarayin. Use a
// single local frame so every cable ends exactly at the next insulator.
const poles = [
  [-1074, -888],
  [-1050, -887.8],
  [-1035, -887],
  [-1017, -886.3],
  [-996, -885.1],
  [-977, -883.7],
  [-959, -883.5],
  [-934, -883],
  [-916, -886.7],
  [-894, -884.8],
  [-866, -892],
  [-851, -915],
  [-838, -940],
  [-832, -964],
  [-838, -1000],
  [-844, -1025],
  [-848, -1047],
  [-844, -1071],
  [-834, -1098],
]
const steel = 0x3f3b37
function lines(f, level) {
  const points = poles.map(([x, z]) => [x + 963, z + 883])
  for (let [i, [x, z]] of points.entries()) {
    const [u, v] = points[i + 1] || points[i - 1]
    const h = level(x, z),
      a = Math.atan2(v - z, u - x)
    const arm = f.shift(x, z, a)
    cyl(i % 3 ? 0x6e5545 : 0xaaa39a, x, h + 3.335, z, 0.109, 7.14)
    arm.box(steel, 0, h + 6.482, 0, 0.136, 0.126, 1.071)
    arm.box(0x878789, 0, h + 2.69, 0.17, 0.294, 0.459, 0.179)
    for (let j = 0; j < 3; j++) {
      const d = (j - 1) * 0.435
      arm.box(0xbcb5ac, 0, h + 6.651, d, 0.138, 0.223, 0.132)
      if (i === points.length - 1) continue
      const y = level(u, v),
        length = Math.hypot(u - x, v - z)
      const height = (t) => h + (y - h) * t + 6.74 - 4 * t * (1 - t) * (0.51 + j * 0.124)
      for (let k = 0; k < 9; k++) {
        let dy = height((k + 1) / 9) - height(k / 9)
        arm.box(
          0x242221,
          (length * (k + 0.5)) / 9,
          height(k / 9) + dy * 0.5,
          d,
          Math.hypot(length / 9, dy) + 0.008,
          0.022,
          0.023,
          Math.atan2(dy, length / 9),
          false,
        )
      }
    }
  }
}
function coffee(f) {
  const chalk = 0xede0bc,
    green = 0x203f36
  f.panel(3.98, 0.09, 2.517, 0.376, 4.426, 0xffdfa4, 15)
  f.panel(5.111, 0.054, 2.48, 0.424, 1.171, 0x8c9f8d, 7)
  for (let x of [1.756, 3.11, 4.49, 5.746, 6.182]) f.box(green, x, 1.34, 0.452, 0.097, 2.68, 0.144)
  f.box(green, 3.983, 2.776, 0.496, 4.65, 0.604, 0.33)
  f.sign(label('COFFEE HOUSE   •   PRIME', '#183b36', '#f6ddaf', 7.9), 3.983, 2.784, 0.677, 4.607, 0.563)
  f.box(chalk, 4.756, 1.206, 0.587, 0.063, 0.489, 0.09)
  f.box(0x45372b, 3.092, 1.026, 0.658, 2.93, 0.11, 0.701)
  for (let i = 0; i < 4; i++) {
    let x = 2.293 + i * 0.32
    f.box(i === 2 ? 0x6d3d28 : chalk, x, 1.173, 0.728, 0.113, 0.179, 0.113)
    f.box(0x342c29, x, 1.271, 0.728, 0.123, 0.023, 0.123)
  }
  for (let i = 0; i < 17; i++) {
    const x = 1.844 + i * 0.268
    const col = i % 2 ? green : chalk
    f.quad(
      [
        [x - 0.139, 2.549, 0.484],
        [x + 0.139, 2.549, 0.484],
        [x + 0.139, 2.276, 1.326],
        [x - 0.139, 2.276, 1.326],
      ],
      21,
      col,
    )
    f.box(col, x, 2.213, 1.32, 0.269, 0.141, 0.043)
  }
  for (let x of [1.262, 6.416]) {
    f.box(0x443224, x, 0.267, 0.731, 0.478, 0.672, 0.476)
    for (let i = 0; i < 4; i++)
      f.box(
        i % 2 ? 0x53622f : 0x6f8537,
        x,
        0.738 + i * 0.117,
        0.736,
        0.571 - i * 0.113,
        0.234,
        0.564 - i * 0.101,
        i * 0.21,
      )
  }
}
export function lerKamsari(build, stone) {
  const base = frame(-6963, 2117, 0)
  const shop = frame(-6939.05, 2115.25, 0.0526)
  return [
    build(base, 'Լեռ Կամսարի փողոց', () => {
      const b = new Stone(stone, false, 0, (x, z) => ({ x, z }))
      const { x, z } = base.origin
      lines(b.frame(0, 0), (u, v) => elevation(x + u, z + v) - elevation(x, z))
    }),
    build(shop, 'Լեռ Կամսարի 16', () => {
      const b = new Stone(stone, false, 0, (x, z) => ({ x, z }))
      coffee(b.frame(0, 0))
      b.finish('Coffee House Prime')
    }),
  ]
}
