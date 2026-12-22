import { band, ledge, row, sides } from './amiryanStone.js'
import { summitOffset as entry } from './ysuCourt.js'
export const buildingEight = 173938864,
  annex = 1381533993,
  serviceWing = 995267343
const limestone = 0xdbc3a1,
  grey = 0x827973,
  frame = 0x55372a,
  bronze = 0x483227
const bead = 0xc2a16d
function cooler(f, x, y) {
  ledge(f, x, y, 0.459, 0.835, 0.564, 0.388, 0xe0dccc)
  f.panel(x - 0.112, y - 0.205, y + 0.211, 0.474, 0.476, 0x746e60, 21)
  for (let i = -2; i <= 2; i++) band(f, x - 0.112, y + i * 0.077, 0.478, 0.467, 0.021, 0xbfbcb0)
  for (const t of sides) ledge(f, x + t * 0.256, y - 0.31, 0.429, 0.051, 0.057, 0.369, frame)
}
// Seven chords in the footprint. Continuous dark bronze glazing below the
// stone belt and narrower clerestory lights on the top floor.
function rotunda(k, f, w, h, g) {
  const floor = Math.min(g(-w / 2), g(w / 2), entry) - 0.315
  const belt = entry + 6.778,
    upper = belt + 1.889
  f.panel(0, floor, h, 0.051, w, limestone, 27.16)
  f.panel(0, floor, entry + 0.028, 0.075, w, grey, 27.15)
  f.panel(0, entry, belt, 0.088, w, 0x73563f, 28.167)
  f.panel(0, upper, h - 0.24, 0.087, w, 0x6b6460, 28.181)
  const bars = k === 10 ? 1 : Math.max(2, Math.round(w / 1.41))
  for (let j = 0; j <= bars; j++) {
    const x = (w - 0.052) * (j / bars - 0.5)
    band(f, x, (entry + belt) / 2, 0.119, 0.048, belt - entry, bronze)
    band(f, x, (upper + h - 0.236) / 2, 0.114, 0.048, h - 0.236 - upper, bronze)
  }
  for (let j = 1; j <= 3; j++) band(f, 0, entry + j * 1.686, 0.113, w, 0.036, bronze)
  for (const y of [belt, upper, h - 0.28]) band(f, 0, y, 0.114, w, 0.081, frame)
  // Narrow reveals at each joint and the protruding fascia of the eave.
  for (const x of [-0.33, 0.33]) band(f, w * x, (belt + upper) / 2, 0.088, 0.012, 1.79, 0xb49b7d)
  ledge(f, 0, h - 0.086, 0.267, w, 0.159, 0.242, 0x514741)
  if (k === 9) cooler(f, w * 0.18, upper - 0.639)
  if (k !== 10) return
  const door = Math.min(w - 0.35, 1.952)
  f.panel(0, entry, entry + 2.906, 0.144, door, 0x624330, 21)
  f.panel(0, entry + 2.34, entry + 2.854, 0.168, door - 0.128, 0x665345, 28.15)
  for (const side of sides) {
    const x = side * door * 0.225
    f.panel(x, entry + 0.043, entry + 2.276, 0.164, door * 0.431, 0x6d4935, 21)
    for (let i = -3; i <= 3; i++) band(f, x + i * door * 0.055, entry + 1.134, 0.173, 0.019, 2.097, 0x543722)
    ledge(f, side * 0.13, entry + 1.13, 0.252, 0.028, 0.573, 0.073, bead)
    ledge(f, side * (door / 2 - 0.034), entry + 1.46, 0.182, 0.068, 2.919, 0.148, 0x926a49)
  }
  band(f, 0, entry + 2.324, 0.186, door, 0.058, bead)
}
function windows(f, x, y, w, height, seed) {
  f.panel(x, y, y + height, 0.084, w, frame, 21)
  f.panel(x, y + 0.097, y + height - 0.076, 0.099, w - 0.147, seed % 4 ? 0x92826f : 0x89867c, 28.22)
  band(f, x, y + 0.539 * height, 0.119, w - 0.118, 0.065, frame)
  for (const side of sides)
    band(f, x + side * w * 0.159, y + height * 0.27, 0.121, 0.048, height * 0.507, frame)
  band(f, x, y - 0.024, 0.176, w + 0.104, 0.071, 0x9a8574)
}
export function ysuFront(b, k, f, w, h, g) {
  if (k >= 7 && k < 14) return rotunda(k, f, w, h, g)
  const low = Math.min(g(-w / 2), g(w / 2)) - 0.382
  f.panel(0, low, h, 0.048, w, limestone, 27.16)
  if (low < -2.334) f.panel(0, low, -2.334, 0.079, w, 0x82786e, 27.146)
  if (k === 14) {
    f.panel(0, entry, h - 0.17, 0.074, w - 0.205, 0x695241, 28.147)
    for (let j = 0; j < 4; j++) band(f, 0, entry + j * 3.597, 0.105, w - 0.199, 0.127, frame)
    band(f, 0, entry + 5.461, 0.122, 0.087, 10.926, frame)
    return
  }
  const n = k === 15 ? 14 : k === 6 ? 9 : Math.max(1, Math.round((w - 0.836) / 3.42))
  const step = (w - 1.033) / n
  const unit = Math.min(2.435, step - 0.674)
  row(n, w - 1.033, (x, i) => {
    for (let j = 0; j < 3; j++) {
      const y = h - 2.859 - j * 3.49
      if (y < g(x) + 0.53) continue
      if (k === 6 && i % 3 === 1 && i > 2) {
        cooler(f, x, y + 0.81)
      } else {
        windows(f, x, y, unit, 1.742, i + 3 * j)
        if (k === 15 && ((j === 1 && i === 6) || (j === 0 && i === 12))) cooler(f, x + unit * 0.344, y - 0.472)
      }
    }
    if (g(x) < -5.242) windows(f, x, -4.713, unit * 0.812, 1.442, i)
    if (g(x) < -7.997) windows(f, x, -7.357, unit * 0.74, 1.28, i + 1)
  })
  for (const side of sides) band(f, side * (w / 2 - 0.164), (low + h) / 2, 0.149, 0.083, h - low, 0x8c725b)
  ledge(f, 0, h - 0.141, 0.236, w, 0.235, 0.203, 0x65574d)
}
// Only the low roof forms, tree cover and paths can be seen from above.
// Treat the openings as estimates and leave the two buildings unsigned.
export function clinicYard(b, k, f, w, h, g) {
  const booth = b.id === annex
  const base = Math.min(g(-w / 2), g(w / 2)) - 0.24
  f.panel(0, base, h, 0.052, w, booth ? 0xd5c5ae : 0xbdad93, 27.12)
  f.panel(0, base, 0.194, 0.075, w, grey, 27.18)
  ledge(f, 0, h - 0.115, 0.203, w, 0.212, 0.184, booth ? 0x72513e : 0x68696b)
  const count = Math.max(1, Math.floor(w / (booth ? 1.828 : 2.727)))
  const pane = (w - 0.218) / count
  row(count, w - 0.218, (x, i) => {
    const door = booth ? k === 3 && i === 0 : k === 0 && i === count - 2
    if (door) {
      const a = Math.min(1.149, pane - 0.237)
      f.panel(x, g(x) - 0.113, 2.31, 0.089, a, 0x514537, 21)
      f.panel(x, g(x) + 0.022, 2.203, 0.096, a - 0.14, 0x717773, 21)
      band(f, x + a * 0.323, 1.113, 0.124, 0.046, 0.21, 0xd7cec0)
      return
    }
    if ((booth && [1, 3, 4, 6, 7].includes(k)) || (!booth && (k === 0 || k === 3))) {
      const width = Math.min(1.925, pane - 0.226)
      windows(f, x, 0.814, width, Math.min(1.425, h - 1.353), i)
    } else if (i % 2 === 0) {
      for (let j = 0; j < 5; j++) band(f, x, h - 0.672 + 0.049 * j, 0.112, 0.574, 0.035, 0x635c56)
    }
  })
}
