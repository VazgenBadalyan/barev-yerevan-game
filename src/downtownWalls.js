import { folkArtsWall, amarWall, rescueWall } from './squareMuseum.js'
import { coreWall } from './coreWalls.js'
import { wallEntries, drawEntries } from './entrances.js'
import { sash } from './prospectWalls.js'
import { dressWall } from './frontDress.js'

const bronze = 0x4a382d,
  stone = 0x8a8076,
  iron = 0x37353a,
  glass = 0xb1b9b3
const centre = (side, j, w) => w * ((j + 0.5) / side.length - 0.5)

// A deep lintel and a pair of narrow display cases, with the plaque just
// to the right of the door. The entrance sits at the end of the long wall.
function museum(side, f, add, sign, base, top) {
  const w = f.width,
    door = centre(side, side.indexOf('g'), w)
  f.panel(0, base - 0.44, base + 0.79, 0.03, w, stone, 22)
  add(0, base + 0.77, 0.084, w, 0.116, 0.185, 0x766855)
  add(0, top + 0.04, 0.07, w, 0.44, 0.22, 0xe0cc9e)
  add(0, top - 0.22, 0.19, w, 0.14, 0.39, 0xffe5b0)
  add(0, top + 0.295, 0.11, w, 0.09, 0.29, 0x756350)
  const step = (door - 1.96 + w / 2) / 9
  for (let j = 0; j < 9; j++) {
    const x = (j + 0.5) * step - w / 2
    for (let n = 0; n < 2; n++) {
      const y = base + 1.16 + n * 3.01
      if (!n && j === 8) {
        // Two inset exhibition posters with a cream mat and a gilt frame.
        for (const dir of [-1, 1]) {
          const u = x + dir * 0.65
          add(u, y + 0.86, 0.085, 1.12, 1.93, 0.17, 0x796248)
          f.panel(u, y - 0.04, y + 1.76, 0.18, 1.018, 0xe7d5ad, 21)
          f.panel(u, y + 0.34, y + 1.65, 0.191, 0.879, dir === 1 ? 0x426480 : 0x884431, 22)
          for (let a = 0; a < 3; a++)
            f.panel(u, y + 0.06 + a * 0.073, y + 0.099 + a * 0.073, 0.201, 0.74 - a * 0.085, iron, 21)
        }
        continue
      }
      sash(f, x, y, 1.21, n ? 1.94 : 2.04, 0.05, bronze, glass, 9 - (j % 3))
      if (!n) add(x, y + 2.138, 0.15, 1.55, 0.16, 0.31, 0xb59e79)
    }
  }
  sash(f, door, base + 4.19, 1.48, 1.81, 0.05, bronze, glass)
  f.panel(door, base + 0.12, base + 3.17, 0.087, 1.95, 0x876b4e, 21)
  f.panel(door, base + 0.21, base + 3.022, 0.107, 1.69, 0x312722, 21)
  for (const s of [-1, 1]) {
    f.panel(door + s * 0.385, base + 0.92, base + 2.85, 0.13, 0.69, 0x5b6a65, 9)
    add(door + s * 0.095, base + 1.47, 0.18, 0.05, 0.42, 0.117, 0xd6aa55)
  }
  for (let i = 0; i < 4; i++)
    add(
      door - 0.11,
      base + 0.061 + i * 0.127,
      0.6 - i * 0.128,
      3.26 - i * 0.105,
      0.139,
      1.2 - i * 0.256,
      stone,
    )
  add(door - 0.36, base + 3.42, 0.67, 4.33, 0.19, 1.35, 0xd8c49d)
  add(door - 0.36, base + 3.63, 1.293, 4.33, 0.33, 0.1, bronze)
  sign(0, door - 0.36, base + 3.62, 1.355, 4.31, 0.339)
  add(door + 1.276, base + 2.006, 0.127, 0.534, 0.822, 0.135, 0x604833)
  for (let i = 0; i < 4; i++)
    f.panel(door + 1.276, base + 1.68 + i * 0.102, base + 1.72 + i * 0.102, 0.21, 0.37, 0xb9925e, 21)
}

function theatre(side, f, add, sign, base, top, grade) {
  const w = f.width,
    stoneBase = base + 1.18
  f.panel(0, Math.min(grade(-w / 2), grade(w / 2)) - 0.55, stoneBase, 0.032, w, 0x817872, 22)
  add(0, stoneBase, 0.084, w, 0.138, 0.191, 0x8e8070)
  add(0, top + 0.148, 0.04, w, 0.54, 0.18, 0xb9ab97)
  add(0, top - 0.235, 0.18, w, 0.225, 0.38, 0x77685b)
  const teeth = Math.ceil(w / 0.49)
  for (let i = 0; i < teeth; i++)
    add(((i + 0.5) / teeth - 0.5) * w, top - 0.465, 0.12, 0.196, 0.29, 0.258, 0xc9b9a4)
  const step = w / side.length
  for (const [j, code] of [...side].entries()) {
    if (code === '-') continue
    const x = centre(side, j, w),
      lo = grade(x)
    for (let level = 0; level < 2; level++) {
      if (!level && code === 'g') continue
      for (const s of [-1, 1])
        sash(
          f,
          x + s * step * 0.193,
          stoneBase + 0.42 + level * 2.75,
          step * 0.28,
          1.87,
          0.042,
          0x544e47,
          glass,
          8 + (j % 2),
        )
    }
    if (code === 'g') {
      sash(f, x, lo - 0.08, 1.94, base + 2.42 - lo, 0.061, bronze, 0x645845, 8)
      add(x, base + 2.56, 0.29, step, 0.137, 0.588, iron)
      sign(2, x, base + 2.84, 0.55, step, 0.45)
    } else if (stoneBase - lo > 1.05) {
      sash(f, x, stoneBase - 0.932, step * 0.66, 0.637, 0.065, iron, 0x696763, 9)
    }
  }
}
function gym(p, k, f, add, sign, top, base, grade, occupied) {
  const entries = wallEntries(p, k, occupied)
  drawEntries(entries, f, add, grade, top)
  const count = Math.round(f.width / 4.6),
    step = f.width / count
  add(0, top - 0.17, 0.13, f.width, 0.28, 0.32, 0xe0d0b4)
  for (let j = 0; j < count; j++) {
    const x = step * (j + 0.5 - count / 2)
    add(x - step * 0.476, base + (top - base) / 2, 0.108, 0.291, top - base, 0.225, 0xcf927e)
    const lo = base + (top - base) * 0.382,
      hi = top - 1.05
    f.panel(x, lo - 0.16, hi + 0.16, 0.059, step * 0.838, iron, 21)
    for (let i = -2; i <= 2; i++)
      f.panel(x + step * 0.157 * i, lo, hi, 0.082, step * 0.147, 0x91abb7, 8, 1.31)
    for (let i = 1; i <= 4; i++) add(x, lo + (i * (hi - lo)) / 5, 0.109, step * 0.834, 0.07, 0.084, 0x5b5955)
  }
  if (entries.length) {
    const x = entries[0].offset
    add(x, base + 3.71, 0.43, 6.25, 0.22, 0.937, 0x443934)
    sign(3, x, base + 3.215, 0.85, 5.9, 0.87)
  }
}

// Courtyard houses retain their own doors and gables. Put the cream jambs,
// projecting sill, service pipe and steel garden gates only on exposed bays.
function laneFront(q, k, f, add, base, top, grade, occupied) {
  const side = q.sides[k],
    bay = f.width / side.length
  const villa = q.kind === 'villa'
  const trim = villa ? 0xe6d0af : 0xac9682
  for (let j = 0; j < side.length; j++) {
    const code = side[j],
      x = centre(side, j, f.width)
    if (code === '-' || occupied(x, bay * 0.48)) continue
    if (code === 'g' && bay > 2) {
      const y = grade(x),
        w = Math.min(bay - 0.14, 2.8)
      for (const dir of [-1, 1]) {
        const u = x + dir * w * 0.25
        f.panel(u, y - 0.33, y + 2.33, 0.187, w * 0.5 - 0.025, q.paint, 25)
        add(u, y + 2.19, 0.22, w * 0.49, 0.075, 0.055, iron)
        add(u, y + 0.275, 0.22, w * 0.49, 0.092, 0.055, iron)
        add(x + dir * 0.12, y + 1.13, 0.24, 0.048, 0.265, 0.085, 0xd1b476)
      }
      add(x, y + 2.43, 0.22, w + 0.14, 0.16, 0.46, trim)
    } else if (villa && bay > 2.3) {
      const y = base + ((top - base) / q.floors) * 0.84
      add(x, y, 0.201, bay * 0.81, 0.093, 0.41, trim)
    }
  }
}

export function downtownWall(...args) {
  return dressWall(drawDowntownWall, args)
}
function drawDowntownWall(q, p, k, f, add, sign, top, base, grade, occupied) {
  const side = q.sides[k]
  if (!side || !side.replaceAll('-', '')) return
  const main = k === q.front
  if (q.kind === 'folk') return folkArtsWall(q, k, f, add, sign, top, grade)
  if (q.kind === 'amar') return amarWall(q, k, f, add, sign, top, grade)
  if (main && q.kind === 'rescue') return rescueWall(f, add, top, grade)

  if (main && q.kind === 'museum') return museum(side, f, add, sign, base, top)
  if (q.kind === 'mime' && (main || k === 2)) return theatre(side, f, add, sign, base, top, grade)
  if (q.kind === 'hall') return gym(p, k, f, add, sign, top, base, grade, occupied)
  coreWall(q, p, k, f, add, sign, top, base, grade, occupied)
  if (main && q.kind === 'poet') {
    const x = centre(side, side.indexOf('g'), f.width),
      y = grade(x)
    add(x, y + 2.83, 0.27, 2.95, 0.5, 0.121, 0xb8a579)
    sign(1, x, y + 2.83, 0.34, 2.83, 0.421)
  }
  if (main && (q.kind === 'villa' || q.kind === 'courtyard'))
    laneFront(q, k, f, add, base, top, grade, occupied)
  if (main && q.kind === 'tower' && f.width > 7 && !side.includes('-')) {
    add(0, top + 0.135, -0.087, f.width, 0.31, 0.225, 0x8a7e72)
    add(0, top + 0.32, -0.082, f.width, 0.066, 0.272, 0x534e4a)
  }
}
