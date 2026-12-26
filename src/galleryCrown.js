import { plazaPoint } from './republicPlan.js'

// Aram 1. The entrance is a different footprint, some 41 m closer to
// the fountains. Orient the lantern by the actual square-facing wall.
export const galleryId = 1556397989
export const galleryShoulder = 20.7
export function galleryAxes(pts) {
  const ring = pts.map(plazaPoint)
  const [a, b] = ring
  return [0, 1]
    .map((i) => ring.reduce((sum, p) => sum + p[i], 0) / ring.length)
    .concat(Math.atan2(b[1] - a[1], b[0] - a[0]))
}

// Each straight face shares its end vertices with a diagonal return.
// Close even the undersides of projecting courses for views from the steps.
export function course(r, cut, y) {
  const a = r - cut
  return [
    [-a, y, r],
    [a, y, r],
    [r, y, a],
    [r, y, -a],
    [a, y, -r],
    [-a, y, -r],
    [-r, y, -a],
    [-r, y, a],
  ]
}
function belt(root, lower, upper, tint, shade = 1) {
  for (let i = 0; i < 8; i++) {
    const next = (i + 1) % 8
    root.quad([lower[i], lower[next], upper[next], upper[i]], 34, tint, null, shade)
  }
}
function drum(root, r, cut, lo, hi, tint) {
  const rim = course(r, cut, hi)
  belt(root, course(r, cut, lo), rim, tint, 0.87)
  for (let i = 0; i < 8; i++) root.quad([rim[i], rim[(i + 1) % 8], [0, hi, 0], [0, hi, 0]], 21, 0x998e85)
}
// Pale yellow like the rest of the museum ("Nalbandyan street, Yerevan 01", 23artashes, 2019, CC BY-SA 4.0).
const limestone = 0xe2d8bc
export function galleryCrown(b, block) {
  const root = b.frame(...galleryAxes(block.pts))
  const seat = block.h
  drum(root, 18.9, 2.53, seat - 0.28, seat + 0.68, 0xd8cdb0)
  drum(root, 19.05, 2.6, seat + 0.68, seat + 0.92, 0xdfd5b8)
  drum(root, 16.24, 2.6, seat + 0.9, seat + 1.57, 0xc9bea2)
  const floor = seat + 1.57,
    // Measured from the basin: the cornice stands 36 m above the square and the
    // corners are narrow. Three rows of windows, the lowest behind the front.
    top = floor + 14.1,
    radius = 15.76,
    clip = 2.5
  drum(root, radius, clip, floor, top, limestone)
  for (const [y, over, thickness, tint] of [
    [floor, 0.31, 0.16, 0xd8cdb0],
    [top - 0.52, 0.24, 0.18, 0x9a917d],
    [top - 0.34, 0.57, 0.34, 0xe2d8bc],
    [top, 0.68, 0.14, 0x8f8775],
  ]) {
    const rim = course(radius + over, clip + over * 0.58, y)
    belt(root, course(radius, clip, y), rim, 0x75614e)
    belt(root, rim, course(radius + over, clip + over * 0.58, y + thickness), tint)
    belt(
      root,
      course(radius + over, clip + over * 0.58, y + thickness),
      course(radius, clip, y + thickness),
      0xc4baa0,
    )
  }
  for (let k = 0; k < 4; k++) {
    const side = root.shift(0, 0, (-k * Math.PI) / 2)
    const front = side.shift(0, radius)
    for (const s of [-1, 1]) {
      front.panel(s * (radius - clip - 0.26), floor, top - 0.52, 0.045, 0.33, 0xdfd5b8, 34)
      front.panel(s * (radius - clip - 0.54), floor, top - 0.52, 0.053, 0.08, 0xa08369, 21)
    }
    for (let i = -3; i <= 3; i++) {
      const x = i * 2.93
      for (const y of [floor + 0.25, floor + 4.4, floor + 8.55]) {
        front.panel(x, y, y + 3.42, 0.04, 2.04, 0x533f33, 21)
        front.panel(x, y + 0.14, y + 3.27, 0.06, 1.74, 0xb3bfd2, 6 + ((k * 3 + i + 6) % 6), 0.74)
        front.panel(x, y + 0.1, y + 3.29, 0.09, 0.089, 0x675751, 21)
        for (const s of [-1, 1]) {
          const u = x + 1.02 * s
          front.quad(
            [
              [u, y, 0.21],
              [u - 0.15 * s, y + 0.14, 0.06],
              [u - 0.15 * s, y + 3.27, 0.06],
              [u, y + 3.42, 0.21],
            ],
            1,
            s === 1 ? 0x9f8771 : 0xebd6bd,
          )
        }
        front.box(0xc3a68e, x, y - 0.045, 0.134, 2.21, 0.129, 0.34, 0, false)
      }
    }
    // Low stone parapet and the slim metal guard above the roof terrace.
    const guard = side.shift(0, 18.76)
    for (let i = -10; i <= 10; i++) guard.panel(i * 1.54, seat + 0.91, seat + 1.6, 0, 0.053, 0x59483b, 21)
    guard.panel(0, seat + 1.53, seat + 1.6, 0.01, 30.87, 0x59483b, 21)
  }
  const hat = top + 0.12
  drum(root, 12.64, 6.03, hat - 0.15, hat + 3.47, 0xedd4b5)
  drum(root, 12.78, 6.1, hat + 3.47, hat + 3.69, 0x907760)
  for (const s of [-1, 1]) {
    root.box(0x85766e, s * 3.8, hat + 3.77, 0, 0.13, 0.18, 24.61, 0, false)
    root.box(0x85766e, 0, hat + 3.77, s * 4.81, 22.91, 0.18, 0.13, 0, false)
    root.box(0x9b9187, s * 8.64, hat + 4.01, 0, 1.88, 0.81, 10.84)
    for (let j = -2; j <= 2; j++) root.box(0x615c57, s * 8.64, hat + 4.45, j * 2.1, 1.33, 0.1, 1.83, 0, false)
    for (const [x, h] of [
      [7.78, 2.94],
      [8.38, 1.97],
      [6.83, 1.46],
    ])
      root.box(0x66584b, x * s, hat + 3.66 + h / 2, 6.23, 0.083, h, 0.083, 0, false)
  }
}
