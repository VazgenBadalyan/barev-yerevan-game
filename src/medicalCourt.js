import { band, ledge, row, sides } from './amiryanStone.js'
import { ac } from './amiryanWest.js'
import { doors } from './assemblyFronts.js'
import { seating } from './medicalPlan.js'

// Looking east from the rotunda, two storeys of windows continue up
// another five levels behind the lower hall. Each edge shares a datum.
const tuff = 0xa87e70,
  limestone = 0xe0b185,
  slate = 0x514c4a,
  roof = 0x924639
function ribbons(f, w, base, rows, k) {
  const n = Math.max(1, Math.round(w / 1.61)),
    span = w / n
  for (let j = 0; j < rows; j++) {
    const y = base + j * 2.985
    f.panel(0, y + 0.027, y + 1.592, 0.087, w, 0x353538, 21)
    row(n, w, (x, i) => {
      const shut = (i + k * 7 + j * 3) % 13
      const color = shut === 0 ? 0x392f2d : shut < 4 ? 0x908879 : shut === 6 ? 0xb6ada1 : 0x838986
      f.panel(x, y + 0.085, y + 1.556, 0.122, span - 0.073, color, 7 + ((i + j) % 3), 0.72)
      band(f, x - span * 0.5, y + 0.821, 0.141, 0.052, 1.562, shut < 5 ? 0xe9e2cf : 0x93867b)
      if (shut === 2 || shut === 5) band(f, x, y + 0.55, 0.149, span, 0.041, 0xdaccb5)
      if (w > 9 && shut === 4 && i > 0 && i < n - 1 && j % 2 === 0) ac(f, x, y - 0.184)
      if (shut % 4 === 1) band(f, x, y + 2.165, 0.183, 0.029, 1.204, 0x957a64)
    })
    ledge(f, 0, y + 2.244, 0.191, w + 0.026, 1.344, 0.171, j % 3 === 2 ? 0xd2a383 : limestone, 1)
    for (const t of [1.573, 2.93]) band(f, 0, y + t, 0.203, w, 0.069, 0x968072)
  }
  if (w > 6) {
    ledge(f, -w / 2 + 0.11, base + rows * 1.49, 0.308, 0.207, rows * 2.986, 0.275, slate)
    if (w > 19) ledge(f, w * 0.311, base + rows * 1.482, 0.267, 0.108, rows * 2.97, 0.203, 0x7c7269)
  }
}
function porthole(f, x, y, r) {
  const point = (a, rad, d) => [x + rad * Math.cos(a), y + rad * Math.sin(a), d]
  const centre = [x, y, 0.114]
  for (let j = 0; j < 32; j++) {
    const a = (j * Math.PI) / 16,
      b = a + Math.PI / 16
    f.quad([centre, point(a, r, 0.114), point(b, r, 0.114), centre], 21, 0x282427)
    f.quad(
      [point(a, r, 0.189), point(a, r + 0.159, 0.189), point(b, r + 0.159, 0.189), point(b, r, 0.189)],
      21,
      j % 2 ? 0xe3cab0 : 0xbda18a,
    )
  }
  band(f, x, y, 0.145, r * 2, 0.064, slate)
  band(f, x, y, 0.145, 0.07, r * 2, slate)
}
export function hallFront(b, k, f, w, h, grade) {
  const bottom = Math.min(grade(-w / 2), grade(w / 2)) - 1.34
  f.panel(0, bottom, h, 0.061, w, 0x9a7769, 1)
  if (k === 0 || k >= 19) {
    ledge(f, 0, h - 0.22, 0.315, w + 0.07, 0.33, 0.31, 0x73483a)
    if (k === 0) {
      // Ten green banks, each with a centre aisle and end stairs. The
      // exposed granite treads use the same dimensions as the collision.
      const [, , , width, start, lo, hi, n, run] = seating
      const y = grade(0)
      for (let i = 0; i < n; i++) {
        const level = y + hi - ((hi - lo) * i) / n
        const depth = start + run * (i + 1)
        ledge(
          f,
          0,
          (bottom + level) / 2,
          depth,
          width,
          level - bottom,
          i === 0 ? depth : run + 0.003,
          0x8b7b73,
          1,
        )
        if (i % 2 === 0) {
          for (const side of sides) {
            const x = width * 0.235 * side
            ledge(f, x, level + 0.025, depth - 0.035, width * 0.394, 0.09, run * 0.78, 0x227964)
            band(f, x, level - 0.052, depth + 0.008, width * 0.394, 0.1, 0x165146)
          }
        }
      }
      f.panel(0, y + hi, h - 0.39, 0.093, w, 0x916c60, 1)
      doors(f, 0.059, y + hi, Math.min(h - 0.67, y + hi + 3.125), 3.41, slate, 8)
      ledge(f, 0, y + hi + 3.175, 0.789, 4.41, 0.177, 0.788, 0x5c4945)
    } else if (k === 20) porthole(f, 0.01, h - 3.306, 1.259)
    else {
      for (const y of [h - 1.68, h - 4.23, h - 7.091]) band(f, w * 0.326, y, 0.106, 0.653, 1.115, 0x352c2a)
      porthole(f, -w * 0.382, h - 2.39, 0.606)
      for (const x of [-0.204, 0.176])
        ledge(f, x * w, (bottom + h) * 0.5, 0.161, 0.137, h - bottom, 0.152, slate)
    }
    return
  }
  if (w < 1.85) {
    f.panel(0, bottom, h, 0.082, w, 0x403f40, 8)
    return
  }
  const door = k === 2 || k === 9
  if (door) {
    const x = k === 2 ? 0 : w * 0.28
    doors(f, x, grade(x), h - 6.137, Math.min(w - 0.7, 3.55), slate, 8)
    ledge(f, x, h - 6.059, 0.987, 4.17, 0.121, 0.982, slate)
  }
  if (w > 8 && h - 6.2 - bottom > 3.7) {
    const count = Math.floor(w / 3.35)
    row(count, w, (x, i) => {
      if (door && Math.abs(x - w * 0.28) < 3.35) return
      const y = grade(x)
      if (y + 2.95 >= h - 6.17) return
      f.panel(x, y + 0.78, y + 2.86, 0.102, 2.45, 0x494447, 21)
      f.panel(x, y + 0.883, y + 2.776, 0.139, 2.291, 0x97999a, 7 + (i % 3), 0.73)
      for (const s of sides) band(f, x + s * 0.393, y + 1.83, 0.157, 0.057, 1.938, 0xa99888)
      ledge(f, x, y + 0.788, 0.252, 2.514, 0.116, 0.218, 0x735955)
    })
  }
  if (k === 10 || k === 17) {
    ledge(f, 0, h / 2, 0.197, Math.min(2.66, w * 0.34), h, 0.166, 0x533e38, 8)
  } else ribbons(f, w, h - 5.97, 2, k)
}
export function adminUpper(batch, building, base) {
  const { pts: ring } = building.upperWing
  for (const [i, a] of ring.entries()) {
    const d = ring[(i + 1) % ring.length],
      f = batch.edge([a.x, a.z], [d.x, d.z]),
      w = f.width
    f.panel(0, base - 0.04, base + 14.927, 0, w, tuff, 1)
    if (w > 2.9) ribbons(f, w, base, 5, i)
    if ([1, 3, 5, 8, 10, 14].includes(i) && w > 3.5) {
      ledge(f, -w * 0.5 + 0.52, base + 4.486, 0.409, 1.115, 20.87, 0.411, tuff, 1)
    }
    ledge(f, 0, base + 14.938, 0.321, w + 0.046, 0.207, 0.331, roof, 25)
    f.quad(
      [
        [-w * 0.5, base + 15, 0.321],
        [w * 0.5, base + 15, 0.321],
        [w * 0.5, base + 16.27, -3.76],
        [-w * 0.5, base + 16.27, -3.76],
      ],
      25,
      roof,
    )
  }
  const { pts } = building,
    f = batch.frame(0, 0)
  const low = [pts[0], pts[1], ring[1], pts[19], pts[20]]
  const apex = [pts[0].x + 8.681, base + 2.63, pts[0].z - 7.692]
  for (const [i, a] of low.entries()) {
    const d = low[(i + 1) % low.length]
    f.quad([[a.x, base + 0.087, a.z], [d.x, base + 0.087, d.z], apex, apex], 25, i % 2 ? 0x7a392f : roof)
  }
}
