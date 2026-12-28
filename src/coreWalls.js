import { roadAhead } from './types/stalinPlan.js'
import { noragyughWall } from './noragyughWalls.js'
import { drawEntries, wallEntries } from './entrances.js'
import { aircon, sash } from './prospectWalls.js'
import { dressWall } from './frontDress.js'

const iron = 0x413c37,
  sill = 0xdbc9b0,
  shade = 0x463733
const frames = [0xd2c9b7, 0x574639, 0x61797b, 0xd9d8cd, 0x805c48]
const panels = [0xb0947d, 0xc9bba6, 0xbf927e, 0xa1a8a1, 0xe1d1b5]

// A continuous slab with individual infills. Open rooms keep a shaded
// rear wall. The solid returns give the glazed rooms depth in profile.
export function loggia(f, add, x, y, w, h, d, seed, glazed, rose) {
  const frame = frames[seed % 5],
    fill = panels[(seed + 1) % 5]
  add(x, y + 0.065, d / 2, w, 0.16, d + 0.1, 0xb9a898)
  f.panel(x, y + 0.12, y + h - 0.14, 0.042, w - 0.04, shade, 21)
  if (glazed) {
    add(x, y + 0.56, d * 0.5, w - 0.08, 0.87, d, fill)
    for (const s of [-1, 1]) add(x + s * (w * 0.5 - 0.096), y + h * 0.51, d * 0.5, 0.1, h - 0.16, d, frame)
    f.panel(x, y + 0.97, y + h - 0.09, d, w - 0.12, frame, 21)
    const n = w > 2.7 ? 4 : 3,
      span = (w - 0.22) / n
    for (let j = 0; j < n; j++)
      f.panel(
        x + (j + 0.5 - n * 0.5) * span,
        y + 1.04,
        y + h - 0.21,
        d + 0.025,
        span - 0.048,
        seed % 3 ? 0xb6bfbd : 0x9eabb4,
        7 + ((seed + j) % 3),
        0.79,
      )
    f.panel(x, y + h - 0.65, y + h - 0.597, d + 0.05, w - 0.1, frame, 21)
  } else {
    f.panel(x, y + 0.21, y + h - 0.46, 0.073, w * 0.74, 0xb4b3aa, 7, 0.69)
    for (const s of [-1, 1]) add(x + s * (w * 0.5 - 0.075), y + 0.59, d / 2, 0.075, 0.95, d, iron)
    if (rose) {
      for (let j = -4; j <= 4; j++) f.panel(x + (w * j) / 9, y + 0.125, y + 1, 0.98 * d, 0.038, iron, 21)
    } else add(x, y + 0.5, d - 0.08, w - 0.11, 0.74, 0.14, fill)
    add(x, y + 1.03, d, w, 0.073, 0.086, iron)
    if (seed % 3 === 0) {
      f.panel(x - 0.15, y + 0.4, y + 1.058, d + 0.056, w * 0.43, seed % 2 ? 0x955042 : 0x436684, 21)
      f.panel(x - 0.15, y + 0.46, y + 0.506, d + 0.065, w * 0.43, 0xe7dcd0, 21)
    }
  }
}
function leanTo(q, f, add, k, side, top, grade, base) {
  const span = f.width / side.length,
    // The side of a low house may be bare towards the neighbours, not towards a street.
    open = q.floors === 1 && k !== q.front && f.width > 7 && top - base > 2.6 && roadAhead(f.X, f.Z, f.sin, f.cos)
  for (let j = 0; j < side.length; j++) {
    const code = side[j]
    if (code === '-') continue
    const x = span * (j + 0.5 - side.length * 0.5),
      y = grade(x)
    if (code === 'g') {
      const w = Math.min(span - 0.18, 2.8),
        hi = Math.min(y + 2.33, top - 0.25)
      f.panel(x, y - 0.39, hi + 0.083, 0.039, w + 0.143, iron, 21)
      for (const sign of [-1, 1]) {
        f.panel(x + sign * w * 0.25, y - 0.35, hi, 0.07, w * 0.5 - 0.024, q.paint, 25)
        f.panel(x + sign * w * 0.25, hi - 0.39, hi - 0.32, 0.094, w * 0.43, iron, 21)
      }
      add(x, hi + 0.13, 0.14, w + 0.16, 0.11, 0.28, 0x7f7267)
    }
    if (q.floors > 1) {
      const high = (base + top) * 0.5 + 0.615,
        spanX = Math.min(1.53, span * 0.62)
      f.panel(x, high - 0.09, high + 1.61, 0.034, spanX + 0.16, q.paint, 21)
      f.panel(x, high, high + 1.52, 0.062, spanX, 0xded7c8, 7 + (j % 3), 0.79)
      f.panel(x, high, high + 1.52, 0.084, 0.05, q.paint, 21)
      if (k === q.front || code === 'r') add(x, high - 0.097, 0.12, spanX + 0.31, 0.148, 0.225, 0x957766)
    } else if (open && code !== 'g' && code !== 'r') {
      if (side.length > 2 && (j + q.id) % 3 === 0) continue
      const wide = Math.min(1.3, span * 0.5),
        low = Math.max(base + 0.9, y + 0.7),
        high = Math.min(low + 1.4, top - 0.45)
      f.panel(x, low - 0.08, high + 0.08, 0.034, wide + 0.16, q.paint, 21)
      f.panel(x, low, high, 0.062, wide, 0xded7c8, 48)
    } else if (code !== 'g' && (k === q.front || code === 'r')) {
      f.panel(x, top - 1.24, top - 0.43, 0.078, Math.min(1.14, span * 0.58), 0x8e918c, 8, 0.7)
    }
  }
}
// Three very different low silhouettes around the west side of Kond.
// Vertical positions follow the ground at each bay on the slope.
function yardFront(q, k, f, add, top, base, grade, side) {
  const shed = q.kind === 'serviceRow',
    hall = q.kind === 'hallRoof'
  const w = f.width / side.length
  const frame = hall ? 0x536260 : 0x685a4d
  const returns = [0x846c5c, 0x767671, 0x809295, 0xb7ac99]
  if (!side.includes('-')) add(0, top - 0.07, 0.124, f.width, 0.14, 0.32, hall ? 0xc0c1bd : 0x786151)
  for (const [j, code] of Array.from(side).entries()) {
    if (code === '-') continue
    const x = (j + 0.5 - side.length * 0.5) * w,
      y = grade(x)
    if (shed) {
      if (k !== q.front || w < 1.75) continue
      const tone = returns[(j + 1) % 4]
      f.panel(x, y - 0.28, top - 0.26, 0.052, w - 0.1, shade, 21)
      for (const s of [-1, 1]) {
        const u = x + s * w * 0.235
        f.panel(u, y - 0.17, top - 0.38, 0.085, w * 0.46, tone, 25)
        add(u, top - 0.61, 0.11, w * 0.405, 0.066, 0.062, iron)
      }
      add(x - 0.11, y + 1.09, 0.12, 0.18, 0.093, 0.067, 0x423b32)
      continue
    }
    if (hall) {
      // Steel posts and a continuous strip of clerestory windows.
      add(x - w * 0.5 + 0.08, (top + y) * 0.5, 0.122, 0.15, top - y, 0.29, frame)
      f.panel(x, top - 1.54, top - 0.26, 0.044, w - 0.18, frame, 21)
      for (const s of [-1, 1])
        f.panel(
          x + s * (w - 0.19) * 0.25,
          top - 1.457,
          top - 0.338,
          0.068,
          (w - 0.39) * 0.5,
          0xadc2c6,
          8,
          0.79,
        )
      if (code === 'g' || (k === q.front && j === 1)) {
        f.panel(x, y - 0.28, top - 1.67, 0.058, w - 0.27, frame, 25)
        add(x, (y + top - 1.67) * 0.5, 0.102, 0.055, top - 1.67 - y, 0.06, sill)
      } else if (k === q.front) {
        f.panel(x, y + 0.62, top - 1.79, 0.068, w - 0.35, 0xb3b2a4, 9, 0.72)
      }
      continue
    }
    // Low yard workshops have small panes up high and a shutter below.
    const span = Math.min(2.31, w * 0.73)
    sash(f, x, base + 4.12, span, 1.97, 0.102, frame, 0xb8c1bd, 8)
    if (code === 'g' || (k === q.front && j % 4 === 1)) {
      f.panel(x, y - 0.31, base + 3.03, 0.05, w * 0.92, frame, 21)
      f.panel(x, y - 0.16, base + 2.88, 0.08, w * 0.86, returns[j % 4], 25)
      for (let r = 1; r <= 7; r++)
        f.panel(x, base + r * 0.36, base + r * 0.36 + 0.032, 0.11, w * 0.86, shade, 21)
    } else sash(f, x, base + 0.72, span, 2.05, 0.083, frame, 0xa1a8a7, 7)
  }
}

// Old Kond has short worn walls between larger courtyard galleries.
// Keep small outbuildings and shared walls cheap in this very dense grid.
export function coreWall(...args) {
  return dressWall(drawCoreWall, args)
}
function drawCoreWall(q, p, k, f, add, sign, top, base, grade, occupied) {
  const side = q.sides[k]
  if (!side || !side.replaceAll('-', '')) return
  const entries = wallEntries(p, k, occupied)
  if (!entries.length && (q.kind === 'serviceRow' || q.kind === 'hallRoof' || q.kind === 'workshop')) {
    return yardFront(q, k, f, add, top, base, grade, side)
  }
  if (q.kind === 'solar' && q.front === k) {
    // Two rafts on the portion of roof behind the long wall.
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 4; j++) {
        const x = (i - 4) * 1.96,
          z = -3.4 - j * 1.38
        // This wing narrows at the open shaft. Keep a strip beside the curb.
        if (q.id === 5751923 && i >= 4 && j >= 3) continue
        add(x, top + 0.31, z, 1.92, 0.17, 1.33, 0x9f9c96)
        add(x, top + 0.412, z, 1.86, 0.046, 1.27, 0x2d3b4b)
      }
  }
  if (
    ((q.kind === 'shed' && q.floors === 1) ||
      (q.floors <= 2 && k !== q.front && !side.includes('r') && !side.includes('g'))) &&
    !entries.length
  ) {
    return leanTo(q, f, add, k, side, top, grade, base)
  }
  if (q.floors <= 2 && q.shape !== 'flat' && q.kind !== 'shop' && q.kind !== 'school') {
    // A vine trellis belongs at a clear sunny bay. Use a simple wood
    // gallery elsewhere, including the upper storeys of converted sheds.
    const old = q.kind === 'shed' ? { ...q, kind: 'enclosed' } : q
    noragyughWall(old, p, k, f, add, sign, top, base, grade, occupied)
    if (k === q.front && f.width > 3.5) {
      const x = f.width * 0.33,
        y = grade(x)
      // Fragments of plaster around the base, a clay flue and cap.
      if (q.id % 3 === 0 && side.at(-1) !== '-') {
        add(x, top + 0.59, -0.33, 0.38, 1.46, 0.39, 0x9a5d45)
        add(x, top + 1.35, -0.33, 0.5, 0.1, 0.51, 0x544638)
      }
      if (q.id % 2)
        for (let j = 0; j < 3; j++)
          f.panel(x - 0.22 * j, y + 0.08 + j * 0.18, y + 0.26 + j * 0.18, 0.021, 0.92 - j * 0.2, 0x8b7766, 22)
    }
    return
  }
  drawEntries(entries, f, add, grade, top)
  const { floors, kind } = q,
    step = (top - base) / floors,
    bay = f.width / side.length
  const rose = kind === 'rose' || kind === 'stone' || kind === 'gallery'
  const shop = kind === 'shop',
    school = kind === 'school'
  const blank = kind === 'ochre' && k !== q.front && side.length <= 2
  if (!side.includes('-')) {
    add(0, top - 0.127, 0.09, f.width, 0.21, 0.25, rose ? sill : 0x86796d)
    if (k === q.front && f.width > 6) {
      const u = f.width * 0.5 - 0.24
      add(u, (top + grade(u)) / 2, 0.114, 0.104, top - grade(u), 0.116, 0x726558)
    }
  }
  for (let j = 0; j < side.length; j++) {
    const code = side[j]
    if (code === '-') continue
    const x = bay * (j + 0.5 - side.length * 0.5),
      wide = !['w', 'v', 'g'].includes(code)
    const door = code === 'g',
      street = k === q.front || code === 'r'
    const seed = q.id + j + 11 * k
    const juliet = rose && !wide && bay > 2.1 && side.length >= 4 && (j + q.id) % 4 < 2
    const stack =
      !shop &&
      !school &&
      !blank &&
      bay > 2.06 &&
      wide &&
      side.length >= 2 &&
      (kind === 'gallery' || (j + q.id) % (rose ? 4 : 5) < 2)
    // A high uphill foundation exposes a basement on the downhill side.
    // Continue shop glazing to pavement level, keeping real doors clear.
    const foot = grade(x)
    if (
      !door &&
      base - foot > 1.6 &&
      !occupied(x, bay * 0.45) &&
      !entries.some((e) => Math.abs(e.offset - x) < bay * 0.5 + 0.84)
    ) {
      if (shop) {
        const hi = Math.min(base - 0.18, foot + 3.05)
        f.panel(x, foot + 0.16, hi, 0.061, bay - 0.08, 0xc0aa8a, 12 + (seed % 3))
        add(x, hi + 0.035, 0.12, bay, 0.131, 0.234, 0x433735)
      } else if (street || kind === 'ochre') {
        const h = base - 0.31
        f.panel(x, h - 0.828, h, 0.052, bay * 0.53, 0x564744, 21)
        f.panel(x, h - 0.75, h - 0.08, 0.075, bay * 0.49, 0xaaa39d, 9, 0.75)
        for (let n = -2; n <= 2; n++) f.panel(x + n * bay * 0.092, h - 0.76, h, 0.088, 0.042, iron, 21)
      }
    }
    if (door) {
      const y = foot
      sash(f, x, y - 0.28, Math.min(1.76, bay * 0.73), 2.67, 0.073, iron, 0x67605c, 9)
      add(x, y + 2.55, 0.25, bay * 0.85, 0.15, 0.54, sill)
    }
    for (let i = 0; i < floors; i++) {
      const y = base + step * i,
        r = seed + 7 * i
      if (
        !i &&
        (door || occupied(x, bay * 0.4) || entries.some((e) => Math.abs(e.offset - x) < bay * 0.42 + 0.88))
      )
        continue
      if (blank && i !== floors - 1) continue
      if (shop && (street || side.length >= 2)) {
        f.panel(x, y + 0.043, y + step - 0.36, 0.05, bay - 0.054, i ? 0x618788 : 0x9a9487, i ? 8 : 10, 0.84)
        f.panel(x, y + step - 0.42, y + step, 0.078, bay, i ? 0x32465d : q.paint, 21)
        f.panel(x, y, y + step, 0.103, 0.067, sill, 21)
        if (!i && wide) add(x, y + 2.67, 0.49, bay, 0.12, 1.03, 0x95382d)
      } else if (i && juliet) {
        loggia(f, add, x, y, bay - 0.14, step, 0.226, r, r % 5 < 2, true)
      } else if (i && stack) {
        loggia(f, add, x, y, bay - 0.033, step, Math.min(1.18, bay * 0.4), r, r % 5 < (rose ? 2 : 3), rose)
        if (i === floors - 1) add(x, top - 0.113, 0.55, bay, 0.122, 1.24, sill)
      } else {
        const width = bay * (school ? 0.797 : rose ? 0.54 : 0.629),
          lo = y + step * 0.239,
          hi = y + step * 0.806
        f.panel(x, lo - 0.09, hi + 0.1, 0.041, width + 0.2, rose ? 0x806557 : 0x695e53, 21)
        f.panel(x, lo, hi, 0.069, width, 0xd4cec3, 7 + (r % 3), 0.9)
        if (street || rose) {
          f.panel(x, lo, hi, 0.09, 0.06, r % 4 ? sill : iron, 21)
          if (rose && street) add(x, lo - 0.081, 0.097, width + 0.27, 0.114, 0.19, sill)
          if (!i && rose)
            for (let a = -2; a <= 2; a++) f.panel(x + a * width * 0.184, lo, hi, 0.117, 0.03, iron, 21)
        }
        if (i && wide && street && r % 7 === 2 && !school) aircon(f, add, x, y + 0.399, 0.093)
      }
    }
  }
}
