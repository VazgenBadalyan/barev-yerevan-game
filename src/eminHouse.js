import { drawEntries, wallEntries } from './entrances.js'

// Gevorg Emin 8. The long uphill edge contains the recorded entrance.
// Local X increases westwards. The two white end frames project in front
// of the central loggias. Use the same batched geometry as other houses.
const plaster = 0xfbf7ef,
  metal = 0x344040,
  sill = 0xc7c4b9
function glazing(f, x, lo, hi, d, w, i) {
  f.panel(x, lo - 0.074, hi + 0.08, d, w + 0.16, 0x24322e, 21)
  const glass = [0x87aca4, 0x95b3ac, 0x91a9a3, 0xbbc9c3]
  f.panel(x, lo, hi, d + 0.025, w, glass[i % 4], i % 3 === 0 ? 8 : 7, 0.78)
  for (const sign of [-1, 1]) f.panel(x + sign * w * 0.188, lo, hi, d + 0.047, 0.064, 0x263631, 21)
  f.panel(x, hi - 0.38, hi - 0.326, d + 0.051, w, metal, 21)
}
function railing(add, x, lo, depth, w, planter) {
  add(x, lo + 0.99, depth, w, 0.062, 0.066, metal)
  const n = Math.ceil(w / 0.68)
  for (let t = 0; t <= n; t++)
    add(x + (t / n - 0.5) * (w - 0.08), lo + 0.51, depth, 0.034, 0.96, 0.037, metal)
  add(x, lo + 0.245, depth, w, 0.036, 0.046, metal)
  if (!planter) return
  const u = x + planter * 0.17 * w
  add(u, lo + 0.46, depth + 0.08, 1.67, 0.68, 0.46, 0xa35335)
  add(u, lo + 0.81, depth + 0.08, 1.74, 0.087, 0.51, 0x803d28)
  add(u, lo + 0.891, depth + 0.08, 1.59, 0.12, 0.36, 0x514331)
  for (let i = -1; i <= 1; i++)
    add(
      u + i * 0.479,
      lo + 0.994 + (i === planter ? 0.12 : 0),
      depth + 0.075,
      0.493,
      0.19 + (i === planter ? 0.18 : 0),
      0.35,
      i === 0 ? 0x526331 : 0x788344,
    )
}
export function eminFront(p, k, f, add, top, ground, grade, occupied) {
  const w = f.width,
    span = w / 14,
    step = (top - ground) / 7
  const doors = wallEntries(p, k, occupied)
  const door = doors[0]?.offset ?? 0
  const low = grade(door)
  const canopy = ground + step - 0.21
  const half = 4 * span
  // Recessed ground floor and dark metal canopy along the entrance wing.
  for (let i = 0; i < 14; i++) {
    const x = (i - 6.5) * span
    const foot = grade(x)
    const near = Math.abs(x - door) < span
    const u = near ? x + Math.sign(x - door) * 0.59 : x
    const width = near ? span - 1.64 : span - 0.41
    f.panel(x, foot - 0.18, canopy, 0.04, span, 0x696456, 21)
    glazing(f, u, foot + 0.28, canopy - 0.23, 0.081, width, i)
    add(x, foot + 0.146, 0.186, span, 0.284, 0.41, sill)
  }
  drawEntries(doors, f, add, grade, top)
  add(0, canopy, 0.96, half * 2, 0.214, 2.11, metal)
  add(0, canopy - 0.102, 1.99, half * 2, 0.146, 0.126, 0x272826)
  for (const s of [-1, 1]) {
    add(door + 1.52 * s, low + 1.37, 0.21, 0.29, 2.9, 0.42, plaster)
    for (const j of [4, 6.91]) {
      const x = s * j * span,
        y = grade(x)
      add(x, (top + y) / 2, 0.692, 0.73, top - y + 0.34, 1.48, plaster)
    }
  }
  for (let j = 1; j <= 6; j++) {
    const y = ground + step * j
    for (let i = 0; i < 14; i++) {
      const x = (i - 6.5) * span,
        wing = Math.abs(x) > half
      const tan = (!wing && (i === 4 || i === 9 || ((i === 6 || i === 7) && j < 5))) || (wing && j === 4)
      const terrace = wing ? j < 5 : j < 4 && (i === 3 || i === 5 || i === 8 || i === 10)
      const d = wing ? (j >= 5 ? 1.15 : 0.12) : 0.08
      f.panel(x, y, y + step, d, span, tan ? 0xe0b284 : terrace ? 0xafaaa1 : plaster, tan ? 1 : 21)
      glazing(
        f,
        x,
        y + (terrace ? 0.23 : 0.51),
        y + step - 0.395,
        d + 0.057,
        span * (terrace ? 0.781 : 0.677),
        i + 5 * j,
      )
      if (terrace) railing(add, x, y, wing ? 1.31 : 1.04, span - 0.07, (i + j) % 3 ? 0 : x < 0 ? 1 : -1)
      if (!wing && !terrace) add(x, y + 0.366, 0.24, span * 0.74, 0.139, 0.49, sill)
    }
    for (const s of [-1, 1]) {
      add(s * 5.5 * span, y, 0.744, span * 3, 0.31, 1.57, plaster)

      for (const i of [0.5, 2.5]) {
        add(s * (4 - i) * span, y, j <= 4 ? 0.54 : 0.17, span, 0.235, j <= 4 ? 1.23 : 0.41, plaster)
        if (j < 4) add(s * (4.5 - i) * span, y + step / 2, 0.51, 0.21, step, 1.06, plaster)
      }
    }
  }
  add(0, top - 0.043, 0.57, w, 0.282, 1.47, plaster)
  add(0, top + 0.135, 0.59, w + 0.11, 0.081, 1.55, metal)
  for (let j = 0; j < 2; j++) {
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 8.26,
        z = -6 - j * 12
      add(x, top + 0.69, z, 2.98, 1.39, 2.33, 0xe2dfdb)
      add(x, top + 1.44, z, 3.24, 0.12, 2.53, metal)
      for (const s of [-1, 1]) add(x + 1.52 * s, top + 0.276, z - 3.75, 2.98, 0.206, 2.91, 0x384959)
    }
  }
}
