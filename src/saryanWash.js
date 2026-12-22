import { frame } from './sites.js'
import { band, ledge, row, sides, iron } from './amiryanStone.js'
import { ac } from './amiryanWest.js'

// The entrance on edge 2 faces the drive behind No. 33. This one opening
// shares a frame and clear dimensions with its collision cut and map stop.
export const washId = 1042654424
export const wash = frame(-6795.4, 3462.95, Math.atan2(-5.5, 5))
export const opening = 2.34,
  soffit = 3.13,
  depth = 6.65
export function washFootprint(pts) {
  return [
    ...pts.slice(0, 3),
    wash.world(-opening, 0),
    wash.world(-opening, -depth),
    wash.world(opening, -depth),
    wash.world(opening, 0),
    ...pts.slice(3),
  ]
}
const silver = 0xc3c4bc,
  white = 0xfff8ec,
  teal = 0x42b6a4,
  plum = 0x302830,
  red = 0xab2728
// Ground, ceiling and both side walls live in the original wall batch. The
// hose and pressure line hang against the tiled walls, clear of the lane.
export function washRoom(f) {
  const y0 = 0.039
  function horizontal(x, z, w, l, y, tint, kind = 21) {
    f.quad(
      [
        [x - w / 2, y, z + l / 2],
        [x + w / 2, y, z + l / 2],
        [x + w / 2, y, z - l / 2],
        [x - w / 2, y, z - l / 2],
      ],
      kind,
      tint,
    )
  }
  horizontal(0, -depth / 2, opening * 2, depth, y0, 0x827d77)
  for (let z = -1.05; z > -depth; z -= 1.05) horizontal(0, z, 4.66, 0.016, 0.048, 0x5a5751)
  horizontal(0, -depth / 2, opening * 2, depth, soffit, 0x272729)
  const side = (x, z, y, d, h, c) =>
    f.quad(
      [
        [x, y, z + d / 2],
        [x, y, z - d / 2],
        [x, y + h, z - d / 2],
        [x, y + h, z + d / 2],
      ],
      21,
      c,
    )
  for (const s of sides) {
    side(s * opening, -depth / 2, 0, depth, soffit, 0xe7d8bb)
    side(s * (opening - 0.015), -depth / 2, 0.085, depth, 0.222, 0x837a6c)
    for (const y of [0.32, 0.73, 1.14, 1.55, 1.96, 2.37, 2.78])
      side(s * (opening - 0.019), -depth / 2, y, depth, 0.012, 0xb1a590)
    for (let z = -0.61; z > -depth; z -= 0.61) side(s * (opening - 0.021), z, 0.32, 0.013, 2.79, 0xb9b2a3)
    side(s * (opening - 0.037), -depth / 2, 1.156, depth, 0.076, 0x919698)
    for (const z of [-1.42, -4.61]) {
      horizontal(1.72 * s, z, 0.105, 2.32, soffit - 0.036, 0xffffff)
      horizontal(0.935 * s, z, 0.081, 1.44, soffit - 0.037, 0xffffff)
      horizontal(1.126 * s, z, 0.052, 2.81, 0.053, 0x49453e)
    }
    for (let i = 0; i < 11; i++) horizontal(s * 0.97, -0.44 - i * 0.548, 0.29, 0.474, 0.056, 0x65625c)
    for (const r of [0.43, 0.49]) {
      for (let i = 0; i < 17; i++) {
        const pt = (j, t) => [
          s * (opening - 0.082),
          0.784 + (r + t) * Math.cos((j * Math.PI * 2) / 17),
          -4.82 + (r + t) * Math.sin((j * Math.PI * 2) / 17),
        ]
        f.quad([pt(i, 0), pt(i + 1, 0), pt(i + 1, 0.037), pt(i, 0.037)], 21, s < 0 ? 0x1d483f : iron)
      }
    }
    side(s * (opening - 0.065), -4.81, 1.237, 0.39, 0.127, 0x56534c)
  }
  for (const z of [-0.83, -3.1, -5.6]) horizontal(0, z, 1.67, 0.058, soffit - 0.04, white)
  horizontal(0, -0.31, 4.47, 0.225, 0.062, 0x322f30)
  row(44, 4.38, (x) => horizontal(x, -0.31, 0.037, 0.204, 0.073, 0x98968d))
  f.panel(0, 0, soffit, -depth, 2 * opening, 0xdad3bc, 21)
  band(f, 0, 1.181, -depth + 0.04, 4.66, 0.11, 0x858078)
  ledge(f, 0, 2.75, -depth + 0.11, 2.86, 0.478, 0.11, 0x282934)
  ledge(f, 1.56, 1.45, -depth + 0.091, 1.13, 0.566, 0.068, silver)
  band(f, 1.56, 1.45, -depth + 0.107, 1.04, 0.474, plum)
  ledge(f, -0.548, 1.33, -depth + 0.269, 2.15, 0.09, 0.264, iron)
  row(
    9,
    1.942,
    (x, i) => {
      const high = 0.216 + 0.052 * (i % 3),
        tint = [red, 0xbc964b, teal, 0x434343, 0xc6baba][i % 5]
      ledge(f, x, 1.38 + high / 2, -depth + 0.226, 0.137, high, 0.136, tint)
      band(f, x, 1.462, -depth + 0.24, 0.13, 0.078, silver)
      ledge(f, x, 1.423 + high, -depth + 0.195, 0.069, 0.084, 0.077, iron)
    },
    -0.548,
  )
}

function bay(f, w, h) {
  washRoom(f)
  f.panel(0, soffit, h, 0.035, w, 0x96918b, 21)
  ledge(f, 0, h - 0.11, 0.245, w, 0.162, 0.234, 0x555452)
  for (const s of sides) {
    const width = w / 2 - opening,
      x = s * (opening + width / 2)
    f.panel(x, -0.14, soffit, 0.036, width, 0x6c6a68, 21)
    ledge(f, x, 1.55, 0.205, width, 3.096, 0.176, white)
    band(f, x, 1.55, 0.225, width - 0.127, 2.962, plum)
    // Two folded white chevrons on the dark door skins.
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        const u = x + i * 0.104
        f.quad(
          [
            [u, 2.44, 0.249],
            [u + j * 0.078, 2.504, 0.249],
            [u + j * 0.296, 2.832, 0.249],
            [u + j * 0.171, 2.832, 0.249],
          ],
          21,
          j < 0 ? 0x9da3ac : white,
        )
      }
    for (const y of [0.32, 2.81]) ledge(f, s * (w / 2 - 0.06), y, 0.276, 0.088, 0.213, 0.104, iron)
  }
  ledge(f, 0, 3.468, 0.209, 4.64, 0.513, 0.173, 0x797978, 21)
  for (const p of [-2.28, 0.02, 2.28]) band(f, p, 3.47, 0.223, 0.034, 0.49, 0x484849)
}
export function washLabels(draw, w) {
  const x = (w / 2 + opening) / 2
  for (const s of sides) {
    draw('autoWash', x * s, 2.27, 1.21, 0.294, 0.252)
    draw('sonax', x * s, 2.052, 0.72, 0.152, 0.255)
  }
  draw('washHy', 0, 2.752, 2.82, 0.436, -depth + 0.125)
  draw('sonax', 1.585, 2.22, 1.014, 0.22, -depth + 0.063)
}

export function washFace(b, k, f, w, h, grade) {
  if (k === 2) return bay(f, w, h)
  const front = k === 4,
    glass = k === 5 || k === 7 || k === 1
  f.panel(0, Math.min(grade(-w / 2), grade(w / 2)) - 0.211, h, 0.034, w, k === 1 ? teal : 0xb4a494, 21)
  band(f, 0, 0.234, 0.053, w, 0.474, 0x676460)
  ledge(f, 0, h - 0.222, 0.158, w, 0.146, 0.117, 0x635b50)
  ledge(f, 0, h - 0.091, 0.193, w, 0.109, 0.164, silver)
  if (glass) {
    row(k === 5 ? 3 : 2, w - 0.46, (x, i) => {
      band(f, x, 2.49, 0.081, 1.59, 0.769, 0x575755)
      f.panel(x, 2.18, 2.79, 0.101, 1.461, 0x737974, i + 6)
      for (const s of sides) band(f, x + s * 0.276, 2.49, 0.13, 0.042, 0.622, silver)
      ledge(f, x, 2.101, 0.213, 1.781, 0.071, 0.198, 0x89877d)
    })
    if (k === 1 || k === 5) ac(f, 0, 1.905)
  } else if (front) {
    ledge(f, 0, 1.22, 0.096, 1.48, 2.414, 0.085, 0x514842)
    f.panel(0, 0.137, 2.296, 0.136, 1.274, 0x818b8b, 8)
    band(f, 0.421, 1.15, 0.166, 0.041, 0.61, silver)
    ledge(f, 0, 2.634, 0.59, 1.947, 0.106, 0.565, 0x414044)
  }
}
