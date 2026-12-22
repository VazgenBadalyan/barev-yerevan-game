import { bank, lobby } from './evocaPlan.js'
import { ledge, band, sides, row } from './amiryanStone.js'

const apricot = 0xd3a680,
  returnStone = 0xb47c56,
  granite = 0x605e61
const radius = 16.91,
  width = 2 * Math.tan(Math.PI / 8) * radius
const glass = 0xb9c2c3,
  sash = 0x282325,
  spandrel = 0x525259
const lift = lobby.rise * lobby.steps

// The portal and cheek walls stop short of the traffic lane. Every surface
// uses the streamed masonry buffer, including the underside of the arch.
function steps(f, label) {
  const { half, landing, steps, run, rise } = lobby
  const end = landing + steps * run
  ledge(f, 0, lift * 0.5, landing, half * 2, lift, landing - 16.82, 0x985e4e, 21)
  for (let i = 0; i < steps; i++) {
    const z = end - i * run
    ledge(f, 0, (i + 0.5) * rise, z, half * 2, rise + 0.003, run + 0.02, 0x905746, 21)
    band(f, 0, (i + 0.91) * rise, z + 0.006, 2 * half, 0.024, 0xc78c76)
  }
  for (const s of sides) {
    ledge(f, s * (half + 0.309), 2.482, landing, 0.618, 5.12, landing - 16.72, granite, 21)
    const box = (x, pad) => [
      [x, 0, landing],
      [x, 0, end],
      [x, 0.31 + pad, end],
      [x, lift + 0.29 + pad, landing],
    ]
    const left = box(s * half, 0),
      right = box(s * (half + 0.31), 0)
    for (const face of [left, right]) f.quad(face, 21, granite)
    f.quad([left[2], right[2], right[3], left[3]], 21, 0x827971)
    f.panel(s * (half + 0.155), 0, 0.31, end, 0.31, granite, 21)
    ledge(f, s * 2.513, 2.64, 17.797, 1.49, 3.613, 0.962, granite, 21)
  }
  f.panel(0, lift, 4.615, 17.51, 3.68, sash, 21)
  row(4, 3.52, (x, i) => f.panel(x, lift + 0.03, 4.239, 17.563, 0.824, 0x688598, 8 + (i % 2), 0.57))
  band(f, 0, 3.819, 17.578, 3.555, 0.083, sash)
  for (const s of sides) ledge(f, 0.113 * s, 2.34, 17.675, 0.045, 0.975, 0.11, 0xcfc5b3)
  ledge(f, 0, 4.786, landing + 0.011, 2 * half + 1.25, 0.81, 2.078, granite, 21)
  label(f, 'evoca', 0, 4.797, 4.696, 0.762, landing + 0.028)
}

// A flared reveal, with the glazing and its mullions behind the arch.
// Four panes share the radius of the head. The outer stone has a square top.
function arch(f, h, raised) {
  const z = 18.45,
    back = 17.028,
    base = h - 4.38,
    cy = h - 2.54,
    r = 2.05
  const target = h + (raised ? 1.514 : 0.937)
  ledge(f, 0, base - 0.543, z, 7.27, 1.119, 1.96, apricot, 1)
  f.panel(0, base, cy, back, 2 * r, 0x737373, 21)
  for (const s of sides) {
    f.quad(
      [
        [s * r, base, back],
        [s * r, cy, back],
        [s * 3.62, cy, z],
        [s * 3.62, base, z],
      ],
      1,
      returnStone,
      null,
      0.58,
    )
    f.quad(
      [
        [s * 3.62, base, z],
        [s * 3.62, target, z],
        [s * 3.62, target, 15.55],
        [s * 3.62, base, 15.55],
      ],
      1,
      returnStone,
    )
  }
  ledge(f, 0, target - 0.045, z + 0.017, 7.259, 0.095, 2.924, returnStone)
  f.panel(0, h - 0.036, target, 15.55, 7.238, returnStone, 1)
  const point = (angle, rad, d) => [rad * Math.cos(angle), cy + rad * Math.sin(angle), d]
  for (let i = 0; i < 20; i++) {
    const a = (Math.PI * i) / 20,
      b = (Math.PI * (i + 1)) / 20
    const p = point(a, r, back),
      q = point(b, r, back)
    const u = point(a, 3.62, z),
      v = point(b, 3.62, z)
    // Flatten the upper curve just enough to leave a course under the coping.
    for (const t of [u, v]) t[1] = cy + (t[1] - cy) * 0.825
    f.quad([q, p, [p[0], cy, back], [q[0], cy, back]], 21, glass, null, 0.84)
    f.quad([p, q, v, u], 1, returnStone, null, 0.51)
    f.quad([u, v, [v[0], target, z], [u[0], target, z]], 1, apricot, null, 0.94)
    f.quad([p, q, point(b, r - 0.103, back + 0.023), point(a, r - 0.103, back + 0.023)], 21, sash)
  }
  row(4, r * 2, (x, i) => f.panel(x, base, cy, back + 0.008, r * 0.5 - 0.058, glass, 7 + i, 0.78))
  for (let k = -2; k <= 2; k++) {
    const l = (k * (r - 0.076)) / 2
    f.panel(l, base, cy + Math.sqrt(r * r - l * l), back + 0.058, 0.078, sash, 21)
  }
  for (const offset of [-1.033, 0, 0.797])
    band(f, 0, cy + offset, back + 0.052, 2 * Math.sqrt(r * r - Math.max(0, offset) ** 2), 0.084, sash)
}

function face(f, h, k, label) {
  f.panel(0, -0.34, h, radius, width + 0.004, apricot, 1, 0.96)
  f.panel(0, -0.41, 1.244, radius + 0.014, width + 0.009, granite, 21)
  f.panel(0, 0.26, h - 4.21, radius + 0.022, 4.087, spandrel, 21)
  const stride = (h - 4.4) / 5
  for (let i = 0; i < 5; i++) {
    const y = i * stride
    const bottom = y + (i ? 0.578 : 1.052),
      end = y + 2.369
    if (k !== 0 || i > 0) {
      row(4, 3.942, (x, j) => {
        f.panel(x, bottom, end, 16.982, 0.92, glass, 7 + ((i + j + k) % 5), 0.77)
      })
      band(f, 0, bottom - 0.034, 17.006, 4.099, 0.082, sash)
      band(f, 0, end + 0.019, 17.006, 4.099, 0.113, sash)
    }
    if (i < 3)
      for (const s of sides) {
        f.panel(s * (width * 0.5 - 1.014), y + 0.059, y + stride + 0.05, 16.945, 2.03, spandrel, 21)
        f.panel(s * (width * 0.5 - 0.998), bottom, end, 16.983, 1.796, glass, 8 + i, 0.82)
      }
  }
  for (const s of sides) {
    f.panel(4.013 * s, 10.73, h - 3.527, 16.949, 1.045, spandrel, 21)
    for (const base of [10.817, 13.896]) f.panel(s * 4.013, base, base + 1.98, 16.988, 0.913, glass, 8, 0.68)
    ledge(f, s * 2.712, 8.007, 17.118, 1.324, 13.95, 0.215, apricot, 1)
    f.panel(s * (width * 0.5 - 1.713), h - 2.897, h - 0.687, 16.939, 3.427, sash, 21)
    row(
      3,
      3.397,
      (x) => f.panel(x, h - 2.813, h - 0.762, 16.975, 1.061, glass, 10, 0.69),
      s * (width * 0.5 - 1.713),
    )
  }
  arch(f, h, k % 2 === 0)
  f.quad(
    [
      [-width / 2, h, radius],
      [width / 2, h, radius],
      [width / 2, h, 15.05],
      [-width / 2, h, 15.05],
    ],
    21,
    0x927460,
  )
  band(f, 0, h - 0.094, radius + 0.019, width, 0.167, returnStone)
  if (k === 0) steps(f, label)
}

// The mapped circle has 25 edges. Model the eight faces of the bank in
// their own local coordinates, leaving the surveyed circle for the roof,
// collisions, the inspection map and the distant silhouette.
export function evocaExterior(batch, building, label) {
  for (let k = 0; k < 8; k++) {
    const f = batch.frame(bank.origin.x, bank.origin.z, bank.angle + (k * Math.PI) / 4)
    face(f, building.h, k, label)
  }
}
