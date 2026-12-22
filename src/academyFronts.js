import { academyId } from './academyPlan.js'
import { ledge, row, band, sides } from './amiryanStone.js'
import { ac, dish } from './amiryanWest.js'

// The green frames turn inward at the two end bays. The paired tall slots
// upstairs line up with the wide doors on the ground floor.
const light = 0xe4e1da,
  green = 0x3db749,
  shade = 0x242725
function school(b, k, f, w, h) {
  f.panel(0, -0.37, h, 0.038, w, light, 21, 0.91)
  f.panel(0, -0.32, 0.255, 0.054, w, 0x89878a, 21)
  const window = (x, y, d, wide, n, entrance = false) => {
    const hi = y + d
    f.panel(x, y, hi, 0.123, wide, shade, 21)
    f.panel(x, y + 0.044, hi - 0.045, 0.134, wide - 0.09, entrance ? 0x485451 : 0x516067, 29.18, 0.82)
    row(n - 1, (wide * (n - 1)) / n, (u) => f.panel(u, y, hi, 0.157, 0.046, 0x464344, 21), x)
    band(f, x, hi - 0.43, 0.169, wide, 0.045, 0x4b4b46)
    if (entrance)
      for (const s of sides) {
        f.panel(x + s * 0.932, y, hi - 0.424, 0.172, 0.097, 0x65615a, 21)
        f.panel(x + s * 0.12, y + 0.74, y + 1.37, 0.186, 0.036, 0xb6b29c, 21)
      }
  }
  if (k !== 0) {
    // Short side visible from the pitch. Doors at the rear are inferred.
    if (k === 2) {
      for (const y of [0.38, 4.22]) row(8, 30, (x) => window(x, y, 2.29, 2.25, 3))
    } else f.panel((k === 3 ? 1 : -1) * (w * 0.5 - 0.9), 0.26, h, 0.078, 0.77, green, 21)
    return
  }
  for (const x of [-15.1, -5.23, 5.23, 15.1]) {
    const wide = Math.abs(x) > 10
    const span = wide ? 4.86 : 1.82
    f.panel(x, 0.255, h, 0.073, span, green, 21, 0.871)
    for (let j = 1; j < 7; j++) band(f, x, (j * h) / 7, 0.079, span - 0.008, 0.018, 0x418b37)
    for (const u of wide ? [-0.95, 0.95] : [0]) window(x + u, 4.34, 2.531, 1.202, 2)
    window(x, 0.31, 2.81, wide ? 4.225 : 1.22, wide ? 5 : 2)
  }
  for (const x of [-9.01, 0, 9.01]) {
    const wide = x === 0 ? 5.043 : 4.324
    for (const y of [0.3, 4.28]) {
      const d = y < 1 ? 2.82 : 2.34
      window(x, y, d, wide, x === 0 ? 6 : 5, x === 0 && y < 1)
      for (const s of sides) ledge(f, x + s * (wide / 2 + 0.13), y + d / 2, 0.308, 0.258, d, 0.225, green)
      ledge(f, x, y + d + 0.143, 0.309, wide + 0.518, 0.287, 0.272, green)
    }
  }
  for (let j = 0; j < 3; j++)
    ledge(f, 0, 0.048 + j * 0.094, 1.39 - j * 0.348, 5.86 - j * 0.13, 0.096, 1.32 - j * 0.346, 0xa49f98)
}

// Charents 68 and 70. Read from the school looking east. Each digit
// describes one storey from the parapet down. The first two stories are
// behind a wall in the opening photographs. Rear bays are inferred.
const towers = new Map([
  [223163845, ['1320031231020213', '2013113012230231']],
  [223163846, ['1022301213233012', '3122020311231200']],
])
const cement = 0xcabda7
function slab(b, k, f, w, h) {
  const west = k === 0,
    front = k === 1,
    seed = b.id === 223163845 ? 1 : 3
  const p = h / 16
  f.panel(0, -0.31, h, 0.043, w, cement, 21, 0.93)
  const near = west || front,
    span = west ? w * 0.496 : front ? w * 0.632 : w * 0.604
  const center = west ? 0.24 : front ? -0.948 : 0.23
  const edge = center - span * 0.5
  const rows = towers.get(b.id)[k % 2]
  for (const s of sides) {
    const x = center + s * span * 0.5
    f.panel(x, -0.02, h, 0.062, 0.098, 0x8b8172, 21)
    const size = w / 2 - s * x
    if (size > 4.5) f.panel(x + (s * size) / 2, 0.03, h, 0.055, 0.061, 0x918b7a, 21)
  }
  for (let j = 0; j < 16; j++) {
    const y = j * p,
      mode = Number(rows[15 - j])
    band(f, 0, y + 0.036, 0.069, w, 0.064, 0x82796d)
    const door = !j && k === 2
    const tint = [0x413b35, 0x836d5a, 0xa8a49b, 0xbfa78d][mode]
    f.panel(center, y + 0.067, y + p - 0.041, 0.081, span, 0x463f39, 21, 0.62)
    if (door) {
      ledge(f, 0, 2.8, 0.9, 3.54, 0.172, 0.87, 0x867968)
      f.panel(0, 0.027, 2.712, 0.181, 2.6, 0x3f483f, 21)
    } else {
      // Some residents have glazed in only half a balcony.
      for (const s of sides) {
        const closed = mode !== 0 && (mode !== 1 || s === (j % 2 ? 1 : -1))
        const x = center + s * span * 0.25
        const z = closed ? 0.181 : 0.098
        const frame = closed ? [0xc8baa6, 0xb0a99a, 0xf6eee6, 0x7b6350][(seed + j + (s + 1)) % 4] : 0x75675d
        const panel = closed ? [0xc7c1ae, 0xbeb8ab, 0x9aa7b2, 0xacbac7][(seed + 2 * j + s) % 4] : 0x322e2b
        f.panel(
          x,
          y + 0.941,
          y + p - 0.2,
          z,
          span / 2 - 0.025,
          panel,
          closed ? 6 + ((j + s + 3 + 2 * k) % 5) : 21,
          0.903,
        )
        if (closed || near) {
          const n = closed ? 4 : 2
          row(
            n - 1,
            (span * 0.5 * (n - 1)) / n,
            (u) => f.panel(u, y + 1.017, y + p - 0.21, z + 0.02, 0.088, frame, 21),
            x,
          )
        }
        if (closed) {
          const wing = span / 2
          band(f, x, y + p - 0.55, z + 0.032, wing, 0.091, frame)
          for (const sign of sides)
            f.panel(x + sign * (wing / 2 - 0.083), y + 1.065, y + p - 0.21, z + 0.023, 0.117, frame, 21)
          if ((j + seed + s) % 3 === 1)
            f.panel(x + span * 0.179, y + 1.12, y + p - 0.617, z + 0.014, span * 0.102, 0xdacdbb, 21)
        }
        if (closed && (j + seed + s * 3) % 5 === 0)
          f.panel(x - span * 0.16, y + 1.09, y + p - 0.257, z + 0.013, span * 0.11, 0xccc4ba, 21)
      }
      ledge(f, center, y + 0.542, 0.311, span, 1.02, 0.25, mode === 2 ? 0xb4aa96 : cement)
      band(f, center, y + 1.08, 0.334, span, 0.073, 0x66594b)
      band(f, center, y + p - 0.151, 0.235, span, 0.174, tint)
      f.panel(center, y + 1.061, y + p - 0.075, 0.244, 0.147, 0x948577, 21)
      if (near && j > 1 && (j * 5 + seed + k) % 7 < 2) ac(f, edge + span - 0.52, y + 0.59, 0.747)
      if (near && j > 2 && (j * 3 + seed + k) % 11 === 2) dish(f, edge + 0.51, y + 1.12, 0.68)
    }
  }
  if (near) {
    for (let i = 0; i < 6; i++) {
      const x = span * (i - 2.5) * 0.158
      const top = h + 0.46 + ((i + seed + k) % 4) * 0.342
      f.panel(x, h - 0.224, top, -0.22, 0.052, 0x686258, 21)
      if ((i + seed) % 3 === 0) band(f, x, top - 0.22, -0.204, 0.61, 0.037, 0x554e48)
    }
  }
  f.panel(center, h - 0.28, h, 0.327, span, 0xe2d5c0, 21)
}
export function academyFace(b) {
  return b.id === academyId ? school : towers.has(b.id) ? slab : null
}
