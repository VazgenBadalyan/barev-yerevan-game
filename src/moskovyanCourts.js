import { frame } from './sites.js'
import { elevation } from './elevation.js'
import { band, ledge, row, sides, iron, linen } from './amiryanStone.js'
import { opening, depth, soffit, washRoom } from './saryanWash.js'

// 28/4. The two photographed businesses share a low, L-shaped roof.
// Wall 0 faces the garages. A setback on the Lemkin side leads to Nor Dar.
export const serviceId = 666280979
export const service = frame(-6332.7, 2619.3, Math.atan2(12.6, 13))
export const axis = -1.08
const at = service.world
const level = (u, v) => {
  const p = at(u, v)
  return elevation(p.x, p.z)
}
export const lintel = level(axis, 0) + soffit
export function serviceFloor(pts) {
  return [
    pts[0],
    at(axis - opening, 0),
    at(axis - opening, -depth),
    at(axis + opening, -depth),
    at(axis + opening, 0),
    ...pts.slice(1),
  ]
}
const view = { ...at(-0.86, 11), yaw: service.angle - 0.04, pitch: 0.084, visit: true }
const curb = at(-18.6, -11)
export const serviceStop = {
  ...view,
  id: serviceId,
  name: 'Moskovyan 28/4',
  hy: 'Մոսկովյան 28/4',
  aliases: ['Nor Dar', 'Car wash', 'Նոր դար', 'Ավտոլվացում'],
  guide: 'Follow the lane around Nor Dar. Drive into the open bay under the yellow lettering.',
  lookout: view,
  curb,
  walk: [curb, at(-11, -19.5), at(6, -19), at(13, -9.5), at(12, 5), view],
  driveIn: { ...at(axis, 13.24), yaw: service.angle, label: 'Drive to the bay' },
}

const salmon = 0xe1ae99,
  slate = 0x454343,
  grille = 0x323c42,
  sea = 0x355454,
  ochre = 0xf2cc69
function bars(f, x, w, y) {
  f.panel(x, y + 0.53, y + 3.172, 0.098, w, 0x91b3bd, 7)
  const n = Math.max(3, Math.floor(w / 0.582))
  row(
    n,
    w,
    (a, i) => {
      if (i) band(f, a - w / (2 * n), y + 1.851, 0.133, 0.063, 2.646, slate)
    },
    x,
  )
  for (const a of [0.55, 2.116, 2.69, 3.147]) band(f, x, y + a, 0.158, w, 0.068, grille)
  row(Math.round(w / 0.184), w, (u) => band(f, u, y + 1.61, 0.182, 0.026, 2.112, grille), x)
  ledge(f, x, y + 0.517, 0.236, w + 0.106, 0.088, 0.18, slate)
}
function garage(f, w, h, g) {
  // Fit the existing tiled wash interior to the sloping driveway. Keep
  // the ceiling horizontal, including its collision plane.
  const y = g(axis)
  const shade = (c) =>
    c === 0xffffff
      ? c
      : ((((c >> 16) * 0.66) | 0) << 16) + (((((c >> 8) & 255) * 0.66) | 0) << 8) + (((c & 255) * 0.66) | 0)
  washRoom({
    panel: (x, lo, hi, z, w, c, kind) => f.panel(axis + x, y + lo, y + hi, z, w, shade(c), kind),
    quad: (pts, kind, c) =>
      f.quad(
        pts.map(([x, t, z]) => [
          axis + x,
          t + (t < 0.08 ? g(axis + x) + level(axis + x, z) - level(axis + x, 0) : y),
          z,
        ]),
        kind,
        shade(c),
      ),
  })
  f.panel(0, y + soffit, h, 0.036, w, salmon, 21)
  for (const s of sides) {
    const width = w / 2 - opening - s * axis,
      x = axis + s * (opening + width / 2)
    f.panel(x, Math.min(y, g((s * w) / 2)) - 0.22, y + soffit, 0.036, width, salmon, 21)
    band(f, x, g(x) + 0.042, 0.06, width, 0.472, 0x826f66)
    ledge(f, axis + s * (opening + 0.084), y + 1.521, 0.157, 0.157, 3.245, 0.166, slate)
    for (let i = 0; i < 4; i++)
      band(f, axis + s * (opening + 0.054 + 0.04 * i), y + 1.611, 0.183, 0.019, 2.865, linen)
  }
  bars(f, 2.76, 1.022, y)
  bars(f, 6.393, 4.682, g(6.393))
  ledge(f, axis, y + 3.361, 0.145, 4.824, 0.445, 0.109, slate)
  row(5, 4.75, (x) => f.panel(x, y + 3.178, y + 3.542, 0.157, 0.901, 0x709395, 8), axis)
  // Two-tone garage board and hand-painted wheel emblems.
  ledge(f, 0.211, h - 0.814, 0.206, 7.115, 1.255, 0.17, sea)
  for (const s of sides) {
    ledge(f, 0.211 + s * 3.514, h - 0.814, 0.241, 0.062, 1.255, 0.19, slate)
    const x = 0.211 + s * 2.925
    band(f, x, h - 0.85, 0.229, 0.824, 0.239, 0xe4e1cd)
    band(f, x, h - 0.662, 0.229, 0.537, 0.164, 0x9cb4c2)
    for (const t of sides) band(f, x + t * 0.257, h - 0.969, 0.237, 0.163, 0.155, iron)
  }
  band(f, 3.118, h - 1.465, 0.106, 1.89, 0.031, iron)
}
function translationOffice(f, w, g) {
  const x = 1.292,
    y = g(x)
  for (const s of sides) {
    const u = x + s * 1.966
    ledge(f, u, y + 1.173, 0.27, 0.211, 2.51, 0.208, linen)
    f.panel(x + s * 1.397, y + 0.17, y + 2.302, 0.151, 0.974, 0x375f76, 9)
    row(
      8,
      1.88,
      (v, i) => {
        const a = x + s * 1.388
        band(f, a, v, 0.164, 0.929, 0.17, i % 2 ? 0x2e5884 : 0x914d54)
        band(f, a, v, 0.174, 0.509, 0.032, linen)
      },
      y + 1.258,
    )
    f.panel(x + s * 0.433, y + 0.009, y + 2.415, 0.134, 0.787, 0x809694, 8)
    band(f, x + s * 0.412, y + 0.187, 0.164, 0.852, 0.332, linen)
    ledge(f, x + s * 0.089, y + 1.087, 0.19, 0.052, 0.569, 0.055, ochre)
  }
  band(f, x, y + 1.197, 0.178, 0.097, 2.407, linen)
  ledge(f, x, y + 2.517, 0.626, 4.683, 0.186, 0.593, linen)
  ledge(f, x, y + 3.31, 0.355, 4.235, 1.239, 0.285, slate)
  for (const s of sides) ledge(f, x + s * 1.613, y + 3.824, 0.114, 0.084, 1.019, 0.074, iron)
  for (const t of [0, 1]) ledge(f, x, y + 0.034 + t * 0.053, 0.709 - t * 0.294, 4.136, 0.078, 0.316, 0xab9989)
}
export function serviceWall(b, k, f, w, h, g) {
  const y = Math.min(g(-w / 2), g(w / 2))
  if (k === 0) garage(f, w, h, g)
  else {
    f.panel(0, y - 0.232, h, 0.035, w, k === 5 ? 0xd3baa2 : salmon, 21)
    band(f, 0, y + 0.139, 0.057, w, 0.413, 0x867366)
    if (k === 5) translationOffice(f, w, g)
    if (k === 1 || k === 4) {
      for (const x of [-1.82, 1.82]) {
        f.panel(x, y + 2.356, y + 3.181, 0.077, 1.663, 0x554e49, 21)
        row(7, 0.738, (v) => band(f, x, v, 0.102, 1.616, 0.034, 0x9d9588), y + 2.774)
      }
    }
    if (k === 2 || k === 3) {
      for (const s of sides) ledge(f, s * (w / 2 - 0.244), 1.911, 0.172, 0.104, 4.006, 0.123, slate)
      if (k === 3) bars(f, 0, 1.184, g(0))
    }
  }
  ledge(f, 0, h - 0.081, 0.194, w, 0.147, 0.149, slate)
}
export function serviceLabels(k, put, base, h, grade) {
  if (k === 0) {
    put('bayHy', 0.211, base + h - 0.591, 4.528, 0.546, 0.226)
    put('bayRu', 0.211, base + h - 1.136, 2.343, 0.455, 0.229)
  } else if (k === 5) {
    const y = grade(1.292)
    put('dar', 1.292, y + 3.567, 4.105, 0.663, 0.371)
    put('translations', 1.292, y + 2.989, 4.105, 0.487, 0.372)
  }
}
