import { label, mat } from './engine.js'

// Doors share the brushed thresholds, arrows and green entrance plates.
// Apply in the local facade frame so the lower court follows its own floor.
export function fareDoors(f, floor, station) {
  const court = station === 2,
    youth = station === 1
  const trim = court ? 0xd9d7c9 : youth ? 0x997a58 : 0xb1b7b4
  const step = court ? 1.575 : youth ? 1.49 : 1.964,
    z = court ? 0.238 : youth ? 0.48 : 0.446
  const count = youth ? 2 : 3
  const line = (m, x, y, d, w, h, l) => f.box(m, x, floor + y, z + d, w, h, l, 0, false)
  for (let i = -count; i <= count; i++) {
    const x = i * step,
      enter = i >= 0
    if (youth) {
      f.panel(x, 0, 2.64, z - 0.084, step, 0x919da1, 8, 0.63)
      line(trim, x - step * 0.5, 1.3, -0.024, 0.072, 2.6, 0.16)
    }
    line(trim, x, 0.135, 0, step - 0.082, 0.182, 0.099)
    line(trim, x, 2.42, 0, step - 0.032, 0.075, 0.11)
    for (const k of [-1, 1]) {
      line(trim, x + 0.09 * k, 1.23, 0.045, 0.032, 0.47, 0.052)
      line(trim, x + step * 0.241 * k, 0.942, 0, step * 0.4, 0.049, 0.05)
    }
    if (i === 0 || Math.abs(i) === 2) {
      f.sign(
        label(enter ? 'ՄՈՒՏՔ  /  IN' : 'ԵԼՔ  /  OUT', enter ? '#115342' : '#873c30', '#fffcde', 4),
        x,
        floor + 2.18,
        z + 0.099,
        1.074,
        0.263,
      )
    }
    line(mat.bulb, x, 2.87, 0.41, step * 0.72, 0.033, 0.088)
  }
  line(0x71665a, 0, 0.018, 0.136, step * (count * 2 + 1), 0.04, 0.375)
  if (court) {
    // Narrow shop vitrines flank the fare gates in the courtyard.
    const spines = [0x797950, 0xc69955, 0x7c2725, 0x467477, 0x354e78, 0xe1d0ad, 0x6d3a21]
    for (const k of [-1, 1])
      for (let j = 4; j <= 5; j++) {
        const x = k * j * step
        line(0xd9cead, x, 1.37, 0.023, 1.44, 2.45, 0.118)
        for (let r = 0; r < 4; r++) {
          for (let i = -5; i <= 5; i++) {
            const id = (r * 9 + 113 + i * 3 + j * k) % 7,
              h = 0.275 + 0.032 * id
            line(spines[id], x + i * 0.115, 0.36 + r * 0.527 + h * 0.5, 0.129, 0.105, h, 0.16)
            if (i % 3 === 1)
              line(0xe9d7a6, x + i * 0.115, 0.358 + r * 0.527 + h * 0.73, 0.216, 0.09, 0.026, 0.032)
          }
          line(0xece2c8, x, 0.33 + r * 0.527, 0.12, 1.42, 0.038, 0.27)
        }
        line(trim, x, 0.148, 0.154, 1.44, 0.284, 0.21)
        f.sign(
          label(k === 1 ? 'ԳՐՔԵՐ' : 'ՄԱՄՈՒԼ', '#24606a', '#fffbe2', 5),
          x,
          floor + 2.572,
          z + 0.19,
          1.38,
          0.275,
        )
      }
  } else {
    // Warm slatted soffit, downlights and the dark entrance mat.
    const w = youth ? 11.29 : 13.72
    const height = youth ? 3.1 : 3.536
    for (let j = 0; j < (youth ? 9 : 19); j++)
      line(j % 2 ? 0x664d3c : 0x815d40, 0, height, j * 0.25 + 0.16, w, 0.064, 0.226)
    for (let j = -2; j <= 2; j++)
      line(mat.bulb, j * 2.26, height - 0.045, youth ? 1.34 : 3.19, 1.49, 0.06, 0.166)
    line(0x423f3d, 0, 0.015, 0.99, w - 0.57, 0.024, 1.15)
    if (!youth) f.sign(label('ՄԵՏՐՈ   /   METRO', '#243239', '#ffeec7', 7), 0, 2.987, 5.77, 3.46, 0.498)
  }
}
