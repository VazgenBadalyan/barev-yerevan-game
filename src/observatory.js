import { frame } from './sites.js'

// Centre of the round end of OSM 56071066. The east-southeast path
// approaches along the axis of the drum. Elevations are visual estimates.
export const observatoryID = 56071066
export const telescope = frame(-5180, 2413.15, -0.857)
const outlook = { ...telescope.world(-0.35, 24.6), yaw: telescope.angle + 0.014, pitch: 0.273, visit: true }
export const observatoryStop = {
  name: 'YSU Observatory',
  hy: 'ԵՊՀ աստղադիտարան',
  id: observatoryID,
  guide: 'Follow the park path to the silver dome · Exterior view',
  aliases: [
    'Observatory',
    'Yerevan Observatory',
    'Աստղադիտարան',
    'Victor Hambardzumyan Observatory',
    'Viktor Ambartsumian Observatory',
  ],
  ...outlook,
  lookout: outlook,
  walk: [outlook],
}
export function observatoryClear(x, z) {
  if (x < 803 || x > 854 || z < -609 || z > -550) return false
  const p = telescope.local(x - 6000, z + 3000)
  return p.z > 0 && p.z < 33 && Math.abs(p.x) < (p.z < 9 ? 7.4 : 4.3)
}

const dark = 0x514747,
  rose = 0x938783,
  rust = 0xa99b94,
  cream = 0xc2a18e,
  metal = 0xbec5cb,
  rail = 0x443935
const { PI, sin, cos } = Math
const circle = (a, r, y, x = 0, z = 0) => [x + r * sin(a), y, z + r * cos(a)]
// Reuse the tile's stone and glazing batch for curved tuff courses,
// the column capitals, the drum, and even the rolled sheet-metal seams.
export function buildObservatory(batch, base) {
  const f = batch.frame(telescope.origin.x, telescope.origin.z, telescope.angle)
  const quad = (a, b, c, d, col, kind = 21, shade = 1, uv = null) =>
    f.quad([a, b, c, d], kind, col, uv, shade)
  function turn(profile, n = 32, start = -PI, end = PI, x = 0, z = 0) {
    for (let i = 0; i < n; i++) {
      const a = start + ((end - start) * i) / n,
        b = start + ((end - start) * (i + 1)) / n
      for (let j = 1; j < profile.length; j++) {
        const [lo, r] = profile[j - 1],
          [hi, R, color, kind = 21] = profile[j]
        const u = (i * r * (end - start)) / n / 4.45,
          v = ((i + 1) * r * (end - start)) / n / 4.45
        quad(
          circle(a, r, base + lo, x, z),
          circle(b, r, base + lo, x, z),
          circle(b, R, base + hi, x, z),
          circle(a, R, base + hi, x, z),
          color,
          kind === 0 ? 1 : kind,
          kind === 0 ? 0.93 : 1,
          kind === 0
            ? [
                [u, lo / 4.8],
                [v, lo / 4.8],
                [v, hi / 4.8],
                [u, hi / 4.8],
              ]
            : null,
        )
      }
    }
  }
  const face = (angle, r, y, h, w, c, kind = 21, x = 0, z = 0) => {
    const dot = (s, t) => [
      x + s * w * 0.5 * cos(angle) + r * sin(angle),
      base + y + h * t,
      z - s * w * 0.5 * sin(angle) + r * cos(angle),
    ]
    quad(
      dot(-1, 0),
      dot(1, 0),
      dot(1, 1),
      dot(-1, 1),
      c,
      kind,
      0.87,
      kind === 21
        ? null
        : [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ],
    )
  }
  function window(a, r, x = 0, z = 0) {
    face(a, r, 1.19, 3.33, 1.95, dark, 21, x, z)
    face(a, r + 0.02, 1.32, 3.05, 1.71, 0x9eb7bc, 8, x, z)
    face(a, r + 0.04, 1.28, 3.19, 0.086, rail, 21, x, z)
    face(a, r + 0.05, 3.66, 0.107, 1.81, rail, 21, x, z)
    face(a, r + 0.055, 1.13, 0.13, 2.14, cream, 21, x, z)
  }
  for (const s of [-1, 1]) {
    const a = PI * 0.5 * s
    face(a, 5.69, -0.92, 7.23, 15.32, rose, 1, 0, -7.66)
    face(a, 5.72, 5.92, 0.39, 15.32, dark, 21, 0, -7.66)
    face(a, 5.74, 0.022, 0.62, 15.32, dark, 21, 0, -7.66)
    for (const z of [-3.35, -7.35, -11.35]) window(a, 5.73, 0, z)
    // Short returns joining the rectangular rear room to the colonnade.
    face(0, 0, -0.92, 6.95, 1.73, rust, 0, s * 4.83, 0)
  }
  face(PI, 15.32, -0.9, 7.21, 11.38, rust, 1)
  window(PI, 15.35, -3.32)
  window(PI, 15.35, 3.32)
  face(PI, 15.36, 0.04, 3.36, 2.31, dark)
  face(PI, 15.39, 2.48, 0.72, 2.07, 0xb5cac4, 8)
  face(PI, 15.4, 0.11, 2.37, 0.067, cream)
  quad(
    [-5.69, base + 6.31, -15.32],
    [-5.69, base + 6.31, 0],
    [5.69, base + 6.31, 0],
    [5.69, base + 6.31, -15.32],
    dark,
  )

  turn([
    [-0.94, 4.16],
    [5.38, 4.16, rose, 0],
    [5.38, 6.38, dark],
    [5.69, 6.45, rust, 0],
    [5.72, 6.65, dark],
    [5.94, 6.65, rose, 0],
    [6.03, 6.84, cream],
    [6.24, 6.84, dark],
    [6.32, 6.67, cream],
    [6.32, 3.98, dark],
    [9.51, 3.98, 0xbaa899, 0],
    [9.63, 4.14, cream],
    [9.83, 4.14, dark],
    [9.92, 4.27, 0x65666a],
    [10.41, 4.11, metal],
    [10.52, 3.89, 0x626469],
  ])
  for (let i = -3; i <= 3; i++) window((i * PI) / 7, 4.18)
  for (let i = 0; i < 8; i++) {
    const a = (i / 7 - 0.5) * PI,
      x = 5.99 * sin(a),
      z = 5.99 * cos(a)
    turn(
      [
        [-0.9, 0.51],
        [0.41, 0.51, dark],
        [0.52, 0.45, cream],
        [0.63, 0.396, dark],
        [4.91, 0.351, rose, 0],
        [4.97, 0.42, dark],
        [5.09, 0.46, cream],
        [5.21, 0.55, rust],
        [5.42, 0.56, dark],
      ],
      12,
      -PI,
      PI,
      x,
      z,
    )
    turn(
      [
        [6.31, 0.163],
        [7.1, 0.163, rose],
        [7.16, 0.203, cream],
        [7.16, 0, dark],
      ],
      6,
      -PI,
      PI,
      x,
      z,
    )
  }
  for (const h of [6.52, 7])
    turn(
      [
        [h, 5.996],
        [h + 0.039, 5.996, rail],
      ],
      32,
      -PI / 2,
      PI / 2,
    )
  for (let j = -32; j <= 32; j++) face((j * PI) / 64, 5.982, 6.325, 0.7, 0.027, rail)
  for (const a of [0, -PI / 2, PI / 2, PI]) {
    // Round portholes are inset in a raised basalt surround.
    const point = (r, d, k) => [
      sin(a) * d + cos(a) * r * cos(k),
      base + 7.77 + r * sin(k),
      cos(a) * d - sin(a) * r * cos(k),
    ]
    for (let j = 0; j < 20; j++) {
      const u = (j * PI) / 10,
        v = u + PI / 10
      quad(point(0.45, 4.01, u), point(0.45, 4.01, v), point(0.34, 4.06, v), point(0.34, 4.06, u), dark)
      quad(point(0.344, 4.04, u), point(0.344, 4.04, v), point(0, 4.04, v), point(0, 4.04, u), 0x475767)
    }
    face(a, 4.005, 8.56, 0.81, 0.64, cream, 0)
  }
  // Quarter-ellipse meridians. Narrow raised ribs catch the light between sheets.
  const dome = (a, t, dr = 0) => circle(a, (3.91 + dr) * cos(t), base + 10.47 + (4.58 + dr) * sin(t))
  for (let i = 0; i < 40; i++) {
    const a = (i * PI) / 20,
      b = ((i + 1) * PI) / 20
    for (let j = 0; j < 11; j++) {
      const u = (j * PI) / 22,
        v = ((j + 1) * PI) / 22
      quad(dome(a, u), dome(b, u), dome(b, v), dome(a, v), [metal, 0xb2b7bd, 0xb8bec2, 0xc1c5c5][i % 4])
      quad(dome(a, u), dome(a + 0.012, u, 0.052), dome(a + 0.012, v, 0.052), dome(a, v), 0x72787e)
      quad(
        dome(a + 0.012, u, 0.052),
        dome(a + 0.026, u),
        dome(a + 0.026, v),
        dome(a + 0.012, v, 0.052),
        0xe5e6df,
      )
    }
  }
  // Raised shutter follows the dome across the crown.
  function shutter(x, t, lift) {
    const d = 3.9 * cos(t) + lift * cos(t),
      a = -0.54
    return [x * cos(a) + d * sin(a), base + 10.47 + (4.58 + lift) * sin(t), d * cos(a) - x * sin(a)]
  }
  for (let i = 0; i < 32; i++) {
    const a = (i * PI) / 32,
      b = ((i + 1) * PI) / 32
    for (const s of [-1, 1])
      quad(
        shutter(s * 0.76, a, -0.11),
        shutter(s * 0.76, b, -0.11),
        shutter(s * 0.76, b, 0.138),
        shutter(s * 0.76, a, 0.138),
        dark,
      )
    quad(
      shutter(-0.76, a, 0.14),
      shutter(0.76, a, 0.14),
      shutter(0.76, b, 0.14),
      shutter(-0.76, b, 0.14),
      0xa1a5a9,
    )
  }
}
