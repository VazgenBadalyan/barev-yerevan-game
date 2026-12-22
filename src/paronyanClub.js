// From the concrete frame at the junction to the shops opposite the
// gorge. Local metres from the highest corner of each mapped footprint.
import { band, ledge, casement, opening, row, sides, iron, linen } from './amiryanStone.js'
import { wall, curtain, doors, topRail } from './assemblyFronts.js'
import { ac, dish } from './amiryanWest.js'
import { vines } from './sarmenFronts.js'

const red = 0x99382c,
  taupe = 0xaa9279,
  dark = 0x453937,
  chalk = 0xe7d9bd,
  honey = 0xd59b5f,
  slate = 0x48515b,
  cocoa = 0x754633,
  blue = 0x1c3a85

function canopy(f, x, y, w, pitch, depth, paint) {
  const a = x - w * 0.5,
    b = a + w
  f.quad(
    [
      [a, y, 0.1],
      [a, y - pitch, depth],
      [b, y - pitch, depth],
      [b, y, 0.1],
    ],
    21,
    paint,
  )
  ledge(f, x, y - pitch - 0.067, depth, w, 0.155, 0.11, paint)
  for (const u of [a, b])
    f.quad(
      [
        [u, y, 0.095],
        [u, y - pitch, depth],
        [u, y - pitch, 0.095],
        [u, y - pitch, 0.095],
      ],
      21,
      paint,
      null,
      0.58,
    )
}
// The small dark-green shop turns the corner ahead of the shell. Behind
// it the old wall is still visible between unfinished slabs.
function shopCorner(b, k, f, w, h, g) {
  const base = Math.min(g(-w / 2), g(w / 2)) - 0.3
  if (b.id === 1193227528) {
    wall(f, w, h, g, 0x81604d, 22)
    const y = Math.max(g(-w / 2), g(w / 2)) + 3.06
    const n = Math.max(1, Math.round(w / 2.62))
    row(n, w, (x, i) => {
      if (i === 0 && k !== 1) doors(f, x, g(x), y - 0.33, w / n - 0.22, 0x37553c, 14)
      else curtain(f, x, g(x) + 0.32, w / n - 0.14, y - g(x) - 0.74, 0.194, 3, 0x637d68, 0x214934)
    })
    ledge(f, 0, y, 0.314, w, 0.567, 0.298, 0xd7a32b)
    row(n * 3, w, (x) => band(f, x, y, 0.338, 0.37, 0.265, 0x904235))
    canopy(f, 0, y + 0.64, w, 0.353, 0.97, 0x244d35)
    row(n, w - 0.16, (x) => band(f, x, h - 0.315, 0.113, w / n - 0.176, 0.426, 0x413d33))
    if (k === 8) canopy(f, 0, y - 0.24, w * 0.709, 0.279, 1.153, red)
    return
  }
  wall(f, w, h, g, 0xa38b73, 22)
  const frame = b.id === 1193176068
  const n = Math.max(1, Math.round(w / 4.23)),
    rise = (h - 3.19) / 3
  if (!frame) {
    const y = Math.max(g(-w / 2), g(w / 2)) + 3.18
    row(n, w, (x) => doors(f, x, g(x), y - 0.365, w / n - 0.41, dark, 15))
    canopy(f, 0, y + 0.76, w, 0.961, 1.124, red)
  }
  for (let j = 0; j < 3; j++) {
    const y = 3.19 + rise * j
    row(n, w, (x, i) => {
      if (!frame && (j === 0 || i !== 0)) {
        if (i !== 0 && j > 0) casement(f, x, y + 0.61, 1.65, 1.772, 0.143, i + j, dark)
        return
      }
      f.panel(x, y, y + rise, 0.086, w / n - 0.31, 0x282123, 21)
      const span = w / n - 0.38
      // Rear piers and the deep shadow cast beneath each bare deck.
      band(f, x + span * 0.22, y + rise * 0.42, 0.102, 0.213, rise * 0.837, 0x5f5043)
      band(f, x, y + rise * 0.806, 0.113, span, 0.174, 0x503f32)
      if (j === 1 && i === 0) {
        f.panel(x - span * 0.296, y, y + 1.827, 0.139, span * 0.405, 0x995f47, 22)
        band(f, x, y + 1.106, 0.316, span, 0.092, 0xa95532)
      }
      f.panel(x, y, y + 0.277, 0.128, w / n - 0.35, 0x695748, 22)
      if (j === 0 || (k === 1 && i % 2)) f.panel(x, y, y + 1.087, 0.134, w / n - 0.36, 0xc38c62, 1)
      ledge(f, x - (w / n) * 0.48, y + rise * 0.5, 0.422, 0.463, rise, 0.35, 0xb0a188)
    })
    ledge(f, 0, y + rise - 0.139, 0.48, w, 0.303, 0.415, 0xae9b83)
  }
  for (const s of sides) ledge(f, s * (w / 2 - 0.16), (h + base) / 2, 0.417, 0.33, h - base, 0.352, 0xb19d80)
}
function pavilion(b, k, f, w, h, g) {
  const clay = 0xcaad82
  wall(f, w, h, g, clay)
  const y = Math.max(g(-w * 0.5), g(w * 0.5)) + 3.11
  if (k === 0 || k === 5) {
    row(3, w - 0.61, (x, i) =>
      curtain(f, x, g(x) + 0.39, w / 3 - 0.54, y - g(x) - 0.46, 0.133, 3, 0x73837a, 0x495343),
    )
    canopy(f, 0, y + 0.35, w, 0.32, 0.778, 0xa13f29)
    for (const s of sides) {
      f.quad(
        [
          [0, h - 0.087, 0.148],
          [s * w * 0.51, y + 0.31, 0.148],
          [s * w * 0.49, h - 0.087, 0.148],
          [0, h - 0.087, 0.148],
        ],
        21,
        0xa49678,
      )
      for (let i = 1; i < 14; i++) {
        const t = i / 14
        band(
          f,
          s * w * 0.5 * t,
          h - 0.087 - t * (h - 0.396 - y) * 0.51,
          0.163,
          0.051,
          (h - 0.41 - y) * t,
          0x72614c,
        )
      }
    }
    vines(f, 0, y - 0.287, w, 0.91, 4)
  }
}
function kiosks(b, k, f, w, h, g) {
  const white = b.id === 1193176071
  wall(f, w, h, g, white ? 0xadaaa4 : 0x444552, 21)
  const front = k === 0
  const y = Math.max(g(-w * 0.5), g(w * 0.5)) + 3.056
  if (front && white) {
    doors(f, -w * 0.083, g(0), y - 0.22, w * 0.69, linen, 9)
    for (const s of sides) band(f, s * (w * 0.5 - 0.08), y - 1.482, 0.298, 0.115, 3.179, linen)
    for (const s of sides)
      f.quad(
        [
          [0, y + 0.631, 0.205],
          [s * w * 0.5, y - 0.166, 0.205],
          [0, y - 0.166, 0.205],
          [0, y - 0.166, 0.205],
        ],
        21,
        0xd5cbbb,
      )
    band(f, 0, y + 0.048, 0.224, 1.738, 0.209, 0x703451)
  } else if (front) {
    const span = w / 3
    row(3, w - 0.487, (x, i) => {
      ledge(f, x, g(x) + 1.641, 0.24, span - 0.364, 1.957, 0.194, 0x845639)
      band(f, x, g(x) + 1.641, 0.274, span - 0.573, 1.712, i === 2 ? 0xd4a057 : 0xeddfc5)
      for (let j = 0; j < 6; j++)
        band(f, x, g(x) + 2.218 - 0.14 * j, 0.294, span * (0.281 + 0.092 * Math.sin(j)), 0.036, 0x655a54)
    })
  } else {
    const n = Math.floor(w / 0.23)
    row(n, w, (x) => f.panel(x, g(x) - 0.186, y, 0.088, 0.035, white ? 0xe0d9cd : 0x292b34, 21))
    if (white)
      row(18, y - g(w * 0.5) - 0.22, (v) => band(f, 0, (y + g(w * 0.5)) * 0.5 + v, 0.107, w, 0.054, 0x817b74))
  }
  ledge(f, 0, y + 0.003, 0.41, w + 0.1, 0.158, 0.4, white ? 0xb9b3a6 : 0x272933)
  if (front || k === 3) {
    const low = y + (white ? 0.788 : 0.238)
    f.panel(0, low, h - 0.05, 0.056, w, white ? 0xaaa18e : 0x756555, 22)
    if (!white) vines(f, 0, Math.min(h - 0.26, y + 0.557), w, 0.737, 2)
  }
}
// No. 26. The arch sits back from the white shutter one plot in front.
// Use the existing hillside as the ramp. Its depth is a visual recess.
function archHouse(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xb5a48f, 27.34)
  const front = k === 2,
    short = k === 0,
    tall = front || short
  const n = tall ? (short ? 1 : 2) : Math.max(1, Math.floor(w / 4.87))
  const dy = (h + 1.14) / 2
  if (front) {
    const r = w * 0.418,
      mid = g(0) + 2.62
    opening(f, 0, Math.min(g(0), g(-w / 2)) - 0.274, mid, r, r, 0.372, 0.223, 0xb6a388, 0.286, 0x272425)
    for (const a of [-0.71, -0.36, 0, 0.36, 0.71]) {
      const top = mid + r * Math.sqrt(1 - a * a)
      band(f, a * r, (top + g(0)) * 0.5, 0.112, 0.051, top - g(0), 0x88786a)
    }
    band(f, 0, mid, 0.124, r * 1.93, 0.065, 0x88786a)
    ledge(f, 0, -1.41, 0.531, w, 0.307, 0.51, taupe)
  } else if (short) casement(f, 0, g(0) + 1.62, 1.29, 2.233, 0.131, 4, slate)
  for (let j = 0; j < 2; j++) {
    const y = -1.14 + dy * j
    row(n, w - 0.23, (x, i) => {
      const lo = Math.max(g(x) + 0.76, y + 0.77)
      if (tall) curtain(f, x, lo, short ? 1.79 : 1.757, 3.32, 0.161, 2, 0x94a7b1, 0xcec8b9)
      else casement(f, x, lo, 1.202, 2.46, 0.135, i + j, slate)
    })
    band(f, 0, y + 0.123, 0.061, w, 0.129, 0x917152)
  }
  if (k === 7) ac(f, w * 0.342, h - 4.42)
  ledge(f, 0, h - 0.24, 0.365, w, 0.24, 0.329, 0x775643)
}
function yardWing(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xb7b3a0, 21)
  if (!k) {
    curtain(f, -w * 0.243, g(-2) + 0.861, 4.25, 2.096, 0.154, 4, 0x717d7d, linen)
    doors(f, w * 0.086, g(0.8), 2.174, 1.371, linen, 10)
    curtain(f, w * 0.315, g(3) + 0.913, 2.211, 2.031, 0.146, 2, 0x687675, linen)
    ac(f, 3.242, 2.316)
  }
  const eave = 0xd37435
  canopy(f, 0, h + 0.1, w, 0.7, 0.611, eave)
  ledge(f, 0, h - 0.625, 0.613, w + 0.063, 0.174, 0.54, 0xa34421)
  row(Math.ceil(w / 0.326), w, (x) =>
    f.quad(
      [
        [x, h + 0.116, 0.093],
        [x + 0.034, h + 0.116, 0.093],
        [x + 0.034, h - 0.59, 0.629],
        [x, h - 0.59, 0.629],
      ],
      21,
      0x8c3921,
    ),
  )
}

// PDC11/12. Lobes meet on a raised balloon sign above the bench.
function balloon(f, x, y) {
  const pts = [
    [0.047, 0.302],
    [0.301, 0.472],
    [0.764, 0.727],
    [1.32, 0.838],
    [1.609, 0.774],
    [1.822, 0.593],
    [1.992, 0.093],
  ]
  const color = [0xb52d24, 0x1679a6, 0xf5bc25, 0xf2bc29, 0x237fb0, 0xd23129]
  function point(i, j) {
    const [h, r] = pts[j],
      a = Math.PI * (i / 12 - 0.5)
    return [
      x + Math.sin(a) * r,
      y + h + (j === 1 || j === 4 ? (i % 2) * 0.113 : 0),
      0.231 + Math.cos(a) * r * (i % 2 ? 1.158 : 1),
    ]
  }
  for (let j = 0; j < pts.length - 1; j++)
    for (let i = 0; i < 12; i++)
      f.quad(
        [point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)],
        21,
        color[j],
        null,
        i % 2 ? 0.89 : 1,
      )
  ledge(f, x, y - 0.29, 0.502, 0.414, 0.232, 0.246, 0xaa612d)
  for (const s of sides) band(f, x + s * 0.172, y - 0.079, 0.355, 0.034, 0.245, iron)
  for (let j = 0; j < 3; j++) ledge(f, x, y - 1.03 + j * 0.142, 0.352, 1.884, 0.114, 0.237, 0xa45a23)
  ledge(f, x, y - 1.047, 0.842, 1.903, 0.113, 0.708, cocoa)
  for (const s of sides) ledge(f, x + s * 0.748, y - 1.267, 0.813, 0.106, 0.393, 0.563, iron)
}
function flats(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, 0x955f50, 27.23)
  if (k === 5) {
    for (let j = 0; j < 3; j++)
      row(3, w - 0.85, (x, i) => casement(f, x, 4.115 + j * 3.2, 1.382, 1.834, 0.151, i + j))
    return
  }
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.24, 3.066, 0.072, w, 0xd5c6ad, 27.37)
  const bay = w / 7
  row(7, w, (x, i) => {
    if (!busy(x, 1.1)) {
      if (i === 4 || i === 5) doors(f, x, g(x), 2.54, 1.64, slate, 16)
      else {
        band(f, x, g(x) + 0.94, 0.137, 1.021, 1.478, dark)
        row(6, 1.014, (u) => band(f, u, g(x) + 0.94, 0.177, 0.043, 1.38, 0xa89c84), x)
      }
    }
    if (i === 3) {
      curtain(f, x, 3.22, bay - 0.14, h - 3.465, 0.241, 2, 0x648e8c, slate)
      for (let j = 1; j < 4; j++) band(f, x, j * 3.373, 0.344, bay, 0.079, 0xb8a698)
      return
    }
    if (i === 4) ledge(f, x, 8.283, 0.251, bay + 0.021, 10.451, 0.2, 0xcab9ac, 27.23)
    for (let j = 0; j < 3; j++) {
      const y = 3.211 + j * 3.364,
        project = i === 4 ? 0.31 : 0.144
      casement(f, x, y + 0.428, 1.41, 1.981, project, i + j)
      if ((i === 1 || i === 5) && j !== 2) {
        ledge(f, x, y + 0.064, 0.971, 2.934, 0.149, 0.929, 0x925240)
        if (j === 0 && i === 1) curtain(f, x, y + 0.146, 2.872, 2.792, 0.955, 3, 0xb4c4b8, 0x78604e)
        else topRail(f, x, y + 0.119, 0.949, 2.783)
      }
      if ((i + j * 2) % 5 === 2) ac(f, x + 1.016, y + 2.264, 0.633)
    }
  })
  ledge(f, 4.98, 2.886, 0.453, 8.922, 0.42, 0.369, blue)
  balloon(f, 1.575, g(1.575) + 1.502)
  canopy(f, -3.54, 3.251, 7.329, 0.428, 0.97, 0x50525a)
}
function terrace(b, k, f, w, h, g) {
  wall(f, w, h, g, slate)
  if (k !== 0) return
  row(4, w - 0.197, (x) => doors(f, x, g(x), 3.57, w / 4 - 0.147, iron, 17))
  ledge(f, 0, 3.846, 0.558, w, 0.953, 0.544, 0x33392e)
  f.panel(0, 4.331, h - 0.021, 0.055, w, 0x41362c, 21)
  for (const side of sides) {
    const x = side * w * 0.236
    curtain(f, x, 4.667, w * 0.427, 1.784, 0.134, 4, 0xe1b793, 0x7a664e)
    canopy(f, x, 6.697, w * 0.458, 0.767, 1.17, 0xe5c975)
    band(f, x, 5.448, 0.772, 0.062, 2.234, 0x784822)
  }
  vines(f, 0, 4.732, w, 0.669, 3)
  ledge(f, 0, 4.471, 0.624, w, 0.347, 0.606, 0x879048)
}
// Seams in the rusticated end house wrap into the street past the inn.
// The two existing map shops keep their own doors and signs.
function israyelyan(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, 0x995944, 27.16)
  const end = k === 9
  const n = end ? 2 : 3
  for (let j = 0; j < 2; j++) {
    const y = 3.487 + j * 3.39
    row(n, w - 0.52, (x, i) => {
      curtain(f, x, y + 0.531, (w - 0.52) / n - 0.73, 1.968, 0.176, i === 0 ? 4 : 3, 0x94a3aa, 0x533931)
      if (!j && i === 1 && end) ac(f, x + 1.059, y + 0.163, 0.634)
    })
  }
  row(n, w, (x) => {
    if (!busy(x, 1.21)) doors(f, x, g(x), 2.822, w / n - 0.51, iron, 16)
  })
  ledge(f, 0, 3.091, 0.976, w + 0.087, 0.227, 0.966, 0x706058)
  for (const s of sides) ledge(f, s * (w / 2 - 0.291), h * 0.55, 0.26, 0.171, h * 0.895, 0.136, 0x61534a)
  ledge(f, 0, h - 0.132, 0.673, w + 0.24, 0.207, 0.638, 0x675344)
}
function restaurant(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, 0xd9a66c)
  const base = Math.min(g(w / 2), g(-w / 2))
  for (let j = h - 0.52; j > base; j -= 0.411) band(f, 0, j, 0.062, w, 0.022, 0xa87445)
  if (k === 4) {
    const spring = g(0) + 4.97
    opening(f, 0, base - 0.222, spring, 4.37, 4.209, 0.386, 0.313, 0xe2b373, 0.283, 0x704732)
    ledge(f, 0, (h + base) / 2, 0.542, 1.307, h - base, 0.409, 0xd8a86b, 1)
    ledge(f, 0, spring + 0.167, 0.507, 9.153, 1.03, 0.392, 0xe3b16a, 1)
    for (const s of sides) {
      band(f, s * 2.63, spring + 1.973, 0.135, 0.106, 3.124, 0xbf8a46)
      ledge(f, s * 4.934, (h + base) * 0.5, 0.49, 0.392, h - base, 0.406, 0xb98350)
    }
    for (let i = -4; i <= 4; i++) {
      const x = i * 1.292,
        y = h + 1.482 - 0.067 * x * x
      band(f, x, h + (y - h) * 0.5, 0.089, 1.295, Math.max(0.062, y - h + 1.14), 0xdab788)
    }
  } else if (k === 5) {
    for (const s of sides) {
      opening(f, s * w * 0.23, 1.351, h - 1.719, 0.697, 0.836, 0.279, 0.196, honey)
      band(f, s * w * 0.23, 5.072, 0.346, 1.636, 0.52, 0xd6a769)
    }
    opening(f, 0, base - 0.22, 0.006, 1.622, 1.331, 0.284, 0.23, honey)
  } else if (k === 7 || k === 8) {
    curtain(f, 0, 3.853, w - 0.148, 4.789, 0.375, k === 7 ? 3 : 5, 0x546977, iron)
    ledge(f, 0, 3.75, 0.504, w, 0.296, 0.419, 0x916339)
    if (!busy(0, w * 0.374)) doors(f, 0, g(0), 3.499, w * 0.814, iron, 15)
    band(f, 0, 9.134, 0.251, w, 0.682, 0xb18b50)
  }
  ledge(f, 0, h - 0.181, 0.319, w, 0.351, 0.244, 0xeac48b)
}

// A light facade with four pairs of tall, nearly flush French windows.
// Short ridges in the copper roof pick up each pair of doors below.
function attic(b, k, f, w, h, g, busy) {
  const main = k === 6
  const n = main ? 8 : k === 5 ? 12 : 2
  const bay = (w - 0.381) / n
  wall(f, w, h, g, chalk, 27.38)
  const base = 3.406,
    dy = (h - base) / 4
  row(n, bay * n, (x, i) => {
    const blind = (k === 5 && i > 7) || k === 7
    if (!busy(x, 0.9) && !blind) doors(f, x, g(x), base - 0.269, bay - 0.214, iron, 13 + (i % 3))
    if (blind) return
    if (main && i === 0) {
      curtain(f, x, base, bay - 0.251, h - base - 0.89, 0.182, 2, 0x7a8b9d, dark)
      return
    }
    for (let j = 0; j < 4; j++) {
      const y = base + j * dy
      const lo = y + (j === 0 ? 0.896 : 0.39),
        high = y + dy - 0.49
      const wide = 1.229
      if (j === 3) {
        f.panel(x, y - 0.186, h, 0.07, bay + 0.014, 0x76534a, 21)
        for (const side of sides) {
          f.quad(
            [
              [x, y + dy + 0.192, 0.363],
              [x + side * bay * 0.514, y + dy - 0.223, 0.363],
              [x + side * bay * 0.514, y + dy - 0.54, 0.363],
              [x, y + dy - 0.54, 0.363],
            ],
            21,
            0x684f42,
          )
        }
      }
      ledge(f, x, (lo + high) / 2, 0.197, wide + 0.205, high - lo + 0.181, 0.147, cocoa)
      f.panel(x, lo, high, 0.224, wide, 0x738ca6, 28.1)
      for (const s of [-1, 0, 1]) band(f, x + s * 0.59, (lo + high) / 2, 0.25, 0.061, high - lo, iron)
      band(f, x, high - 0.492, 0.26, wide, 0.051, iron)
      if (j) topRail(f, x, lo, 0.412, wide)
    }
  })
  for (const s of sides) ledge(f, s * (w / 2 - 0.178), h / 2, 0.218, 0.291, h, 0.19, 0x876649, 1)
  for (const y of [base, base + 2 * dy, base + 3 * dy]) ledge(f, 0, y, 0.334, w, 0.22, 0.318, 0x78533c)
}
// The street looks straight into the narrow end of 15/1. The buff
// stair core rises past the stack of reflective ribbon windows.
function lookout(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xd3b379, 27.34)
  const narrow = k === 6,
    span = narrow ? w * 0.837 : 5.356,
    x = narrow ? -0.087 : -w / 2 + 4.286
  ledge(f, x, 3.887, 0.184, span, 7.659, 0.159, 0xc09861)
  if (narrow) {
    f.panel(x, g(x) - 0.27, 3.085, 0.227, span - 0.321, 0x373033, 21)
    row(19, 2.921, (y) => band(f, x, y + 1.526, 0.241, span - 0.609, 0.047, 0x5c5957))
    for (const s of sides) ledge(f, x + s * span * 0.436, 1.494, 0.411, 0.16, 3.081, 0.281, 0x73675c)
    opening(f, x, 3.723, 5.087, 1.914, 1.501, 0.433, 0.184, 0xd6b07b, 0.164)
    for (const u of [-1.26, -0.64, 0, 0.64, 1.26]) band(f, x + u, 4.929, 0.309, 0.076, 2.336, 0x886342)
  } else {
    curtain(f, x, 3.973, span - 0.97, 2.284, 0.255, 4, 0x697481, dark)
    for (const s of sides) {
      band(f, x + s * 1.177, 1.799, 0.237, 1.41, 1.726, 0x554849)
      row(7, 1.379, (u) => band(f, u, 1.806, 0.259, 0.05, 1.7, 0x857468), x + s * 1.177)
    }
  }
  ledge(f, x, 3.346, 0.579, span, 0.271, 0.539, 0x7f7063)
  const step = (h - 7.347) / 8
  for (let i = 0; i < 8; i++) {
    const y = 7.347 + i * step
    f.panel(x, y, y + step, 0.182, span, 0x806449, 21)
    row(
      5,
      span - 0.239,
      (u) => {
        f.panel(u, y + 0.263, y + step - 0.395, 0.224, (span - 0.239) / 5 - 0.05, 0x899aaf, i % 3 ? 28 : 28.1)
        band(f, u, y + step - 0.95, 0.241, (span - 0.239) / 5, 0.044, iron)
      },
      x,
    )
    ledge(f, x, y + 0.044, 0.318, span, 0.311, 0.264, 0x886947)
    if (!narrow) {
      row(3, w * 0.358, (u, j) => casement(f, u, y + 0.738, 1.342, 1.72, 0.159, i + j, 0x725237), w * 0.225)
      if (i % 2 === 0) ac(f, w * 0.229, y + 0.376)
    }
  }
  for (const s of sides) ledge(f, x + s * span * 0.495, h * 0.506, 0.353, 0.203, h, 0.326, 0xe1ca96, 1)
  ledge(f, x, h - 0.561, 0.374, span, 0.902, 0.327, 0x665044)
  if (!narrow) ledge(f, w * 0.016, h * 0.519, 0.368, 3.117, h * 1.068, 0.357, 0xdac18f, 27.34)
}
// Paronyan 7 faces east. Keep the mapped restaurant at the right offset
// and vary the patched-in frames, railings, condensers and dishes above.
function tavern(b, k, f, w, h, g, busy) {
  const bay = (w - 0.64) / 28
  wall(f, w, h, g, 0xaa7867, 27.18)
  f.panel(0, -0.22, 3.413, 0.072, w, 0x814941, 27.13)
  row(28, w - 0.64, (x, i) => {
    if (!busy(x, bay * 0.46)) {
      if (i % 5 === 0 || i === 27) doors(f, x, g(x), 3.095, bay - 0.25, iron, 15 + (i % 5))
      else {
        curtain(f, x, 1.113, bay - 0.564, 1.852, 0.128, 3, 0x75919a, iron)
        if (i % 4 === 3) topRail(f, x, 1.013, 0.377, bay - 0.37)
      }
    }
    if (i % 4 === 1) ledge(f, x - bay * 0.5, h * 0.492, 0.236, 0.126, h * 0.975, 0.18, 0x5d4d40)
    for (let j = 0; j < 3; j++) {
      const y = 3.632 + j * 3.289,
        seed = i * 19 + j * 11
      if (i % 4 === 1 || i % 4 === 2) {
        const open = seed % 9 === 0 || seed % 7 === 0 || seed % 6 === 1
        ledge(f, x, y + 0.013, 1.001, bay, 0.241, 0.957, 0x9f7667)
        if (open) {
          band(f, x, y + 1.579, 0.078, bay, 2.951, 0x564039)
          casement(f, x, y + 0.349, 1.492, 2.269, 0.124, seed, cocoa)
          topRail(f, x, y + 0.132, 0.976, bay - 0.046)
        } else {
          ledge(
            f,
            x,
            y + 1.636,
            0.847,
            bay,
            3.056,
            0.79,
            [0xb58170, 0xa46b56, 0x986355, 0xbe9283][seed % 4],
            27.28,
          )
          curtain(
            f,
            x,
            y + 0.932,
            bay - 0.502,
            1.766,
            0.913,
            seed % 2 ? 3 : 4,
            0x9fadb2,
            [dark, linen, 0x94634b][seed % 3],
          )
        }
      } else {
        casement(f, x, y + 0.617, 1.519, 1.789, 0.119, seed, i % 3 ? linen : dark)
        if (seed % 4 === 0) ac(f, x + 1.063, y + 2.002)
        if (seed % 11 === 0) dish(f, x + 0.92, y + 2.573, 0.877)
      }
    }
  })
  ledge(f, 0, h - 0.249, 0.66, w + 0.068, 0.324, 0.633, 0x74584c)
}

const sites = new Map([
  [1193176068, [[0, 1], shopCorner]],
  [1193227528, [[0, 1, 2, 8], shopCorner]],
  [1193176067, [[0], shopCorner]],
  [424287700, [[0, 5], pavilion]],
  [1193176072, [[0, 1, 3], kiosks]],
  [1193176071, [[0, 1, 3], kiosks]],
  [424287702, [[0, 2, 7], archHouse]],
  [566286769, [[0, 1, 2, 3], yardWing]],
  [218635825, [[0, 5], flats]],
  [1193227385, [[0], terrace]],
  [424279798, [[7, 9], israyelyan]],
  [424279796, [[4, 5, 6, 7, 8], restaurant]],
  [424281030, [[5, 6, 7], attic]],
  [218635832, [[6, 7], lookout]],
  [474442403, [[2], tavern]],
])
export function paronyanClub(b, k) {
  const study = sites.get(b.id)
  return study && study[0].includes(k) ? study[1] : null
}
