import { angeloCorner } from './pushkinDining.js'
import { casement, opening, band, ledge } from './amiryanStone.js'
import { foldedLantern } from './pushkinFold.js'
import { lattice } from './amiryanWest.js'
import { label, orb, paint, std, PI } from './engine.js'
import {
  tamanyan,
  angelo,
  dolmama,
  roundHouse,
  pinkHouse,
  oldRow,
  bayCenters,
  pushkinGate,
} from './pushkinPlan.js'
const sides = [-1, 1],
  iron = 0x302e2c,
  basalt = 0x504541,
  cream = 0xefe1cc,
  oak = 0x78432a,
  green = 0x195347,
  pale = 0xf7e8ce,
  red = 0xb56850
const centre = (i, n, w) => w * ((i + 0.5) / n - 0.5)
const front = (e) => Math.cos(e.dir) > 0.991 && Math.abs(e.z) < 0.22

function flank(f, w, h, n) {
  const bays = Math.floor(w / 2.82)
  for (let j = 0; j < n; j++) {
    for (let k = 0; k < bays; k++)
      f.window(
        centre(k, bays, w),
        ((j + 0.245) * h) / n,
        ((j + 0.814) * h) / n,
        1.348,
        0.05,
        7 * k + 11 * j,
        false,
      )
  }
  if (w > 2) f.box(basalt, 0, 0.327, 0.056, w, 0.734, 0.162)
}
function railing(f, x, y, z, w, tint = iron, diamonds = true, h = 0.92) {
  const count = Math.max(2, Math.round(w / 0.23))
  for (const v of [0.084, h]) f.box(tint, x, y + v, z, w + 0.019, 0.062, 0.083)
  for (let i = 0; i <= count; i++) {
    f.panel(x + (i / count - 0.5) * w, y + 0.07, y + h, z + 0.026, 0.037, tint, 21)
  }
  if (diamonds) {
    const m = Math.max(1, Math.floor(w / 0.7)),
      a = (w / m) * 0.4,
      b = (h - 0.085) * 0.49
    for (let k = 0; k < m; k++) {
      const u = x + centre(k, m, w)
      for (let s of sides)
        for (let t of sides)
          f.box(
            tint,
            u + (s * a) / 2,
            y + 0.08 + b + (t * b) / 2,
            z + 0.034,
            0.031,
            Math.hypot(a, b),
            0.043,
            -s * t * Math.atan2(a, b),
            false,
          )
    }
  }
}
function balcony(f, x, y, w, d) {
  f.box(cream, x, y, 0.5 * d, w + 0.208, 0.17, d + 0.127)
  railing(f, x, y, d, w)
  for (const s of sides) {
    railing(f.shift(x + s * w * 0.5, d * 0.5, (s * PI) / 2), 0, y, 0, d, iron, false)
    f.box(basalt, x + s * w * 0.32, y - 0.24, d * 0.233, 0.184, 0.411, d * 0.536)
  }
}
function border(f, w, y, color, depth = 0.29) {
  f.box(color, 0, y, 0.076, w + 0.089, 0.157, depth)
  f.box(color, 0, y - 0.152, 0.049, w + 0.035, 0.079, depth * 0.69)
}
function plaque(f, no, x, y, z = 0.19) {
  f.box(iron, x, y, z, 0.528, 0.411, 0.085)
  f.sign(label(String(no), '#283449', '#ffedce', 1.32), x, y, z + 0.055, 0.492, 0.375)
}
function sash(f, x, y, w, h, z, tint, seed, n = 2) {
  f.panel(x, y - 0.066, y + h + 0.082, z, w + 0.144, iron, 21)
  f.panel(x, y, y + h, z + 0.009, w, 0xc4cfde, 6 + (Math.abs(seed) % 6), 0.88)
  for (let j = 0; j <= n; j++) f.panel(x + (j / n - 0.5) * w, y, y + h, z + 0.029, 0.064, tint, 21)
  f.panel(x, y + h * 0.72, y + h * 0.72 + 0.068, z + 0.03, w, tint, 21)
  for (let v of [y, y + h]) f.box(tint, x, v, z + 0.006, w + 0.19, 0.094, 0.177)
}
function rusticated(f, x, z, lo, hi, width, tint = basalt) {
  f.box(tint, x, (lo + hi) / 2, z, width, hi - lo, 0.349)
  const n = Math.round((hi - lo) / 0.51)
  for (let j = 1; j < n; j++) {
    const y = lo + ((hi - lo) * j) / n
    f.panel(x, y - 0.023, y + 0.006, z + 0.182, width + 0.007, iron, 21)
  }
  for (let y of [lo + 0.13, hi - 0.132]) f.box(tint, x, y, z, width + 0.117, 0.245, 0.434)
}
// Three two-storey oriels. Each cheek returns to the mapped inner wall.
// The balustrades are open so they can be seen against the upper sashes.
function oriel(f, i) {
  for (const s of sides) {
    rusticated(f, s * 1.048, 1.446, 0.11, 7.812, 0.362)
    rusticated(f, s * 1.894, 0.065, 0.08, 7.812, 0.321)
  }
  const theta = Math.atan2(1.474, 0.849)
  for (const [a, w] of [
    [f.shift(0, 1.474), 2.096],
    ...[1, -1].map((s) => [f.shift(1.474 * s, 0.737, -s * theta), 1.705]),
  ]) {
    a.panel(0, 0.04, 7.892, 0, w, cream, 1)
    a.box(basalt, 0, 0.313, 0, w + 0.117, 0.519, 0.194)
    border(a, w, 3.947, basalt)
    border(a, w, 7.81, basalt)
    for (let j = 0; j < 2; j++)
      sash(a, 0, 0.984 + 3.465 * j, w - 0.874, 2.268, 0.07, basalt, i * 2 + j, w < 1.8 ? 1 : 2)
    const n = Math.floor(w / 0.298)
    for (let k = 0; k < n; k++) {
      const x = centre(k, n, w)
      a.box(cream, x, 8.233, 0.02, 0.089, 0.71, 0.119)
      a.box(cream, x, 8.171, 0.02, 0.162, 0.246, 0.159)
    }
    for (const y of [7.947, 8.617]) a.box(pale, 0, y, 0.059, w + 0.094, 0.157, 0.239)
  }
}
function mansard(f, w) {
  border(f, w, 11.453, basalt, 0.54)
  f.panel(0, 11.47, 14.02, 0.062, w, 0xb68c60, 22, 0.89)
  const n = Math.floor(w / 3.61)
  for (let j = 0; j < n; j++) {
    const x = centre(j, n, w)
    f.box(0x885f46, x, 12.763, 0.19, 1.498, 1.929, 0.344)
    sash(f, x, 12, 1.049, 1.315, 0.392, basalt, j)
    f.box(0xd3a679, x, 13.651, 0.341, 1.626, 0.155, 0.658)
  }
  border(f, w, 13.981, basalt, 0.476)
}
function house25(f, outline, level, arch, portal) {
  outline(14.01, cream, (e, w, h) => {
    e.panel(0, -0.4, h, 0.017, w, cream, 1)
    if (Math.cos(e.dir) < -0.8) return flank(e, w, h, 4)
    mansard(e, w)
    e.box(basalt, 0, 0.29, 0.05, w, 0.651, 0.235)
    if (front(e)) return
    const n = Math.max(1, Math.floor(w / 2.84))
    for (const s of sides) rusticated(e, s * (w / 2 - 0.243), 0.061, 0, 11.29, 0.475)
    border(e, w, 3.927, basalt)
    for (let k = 0; k < n; k++) {
      let x = centre(k, n, w)
      for (let j = 0; j < 3; j++) sash(e, x, 0.931 + j * 3.483, 1.312, 2.196, 0.092, basalt, j + k)
      e.box(basalt, x, 10.711, 0.104, 1.824, 0.16, 0.266)
    }
  })
  for (const [i, x] of bayCenters.entries()) {
    oriel(f.shift(x, 0), i)
    sash(f, x, 8.315, 1.21, 2.362, 0.084, basalt, i)
  }
  for (const s of sides) {
    const x = s * 9.467
    arch(f, x, 0.04, 2.412, 1.078, 0.236, basalt, 0x453833)
    portal(f, x, 0.028, 2.413, 1.075, 0.261, 0x956a42, false)
    for (const y of [4.515, 8.085]) sash(f, x, y, 1.207, 2.328, 0.115, basalt, 3)
    for (const k of sides) sash(f, 3.455 * s + 0.779 * k, 0.957, 0.846, 2.207, 0.106, basalt, k)
    sash(f, 3.455 * s, 4.029, 1.465, 2.764, 0.097, basalt, 2)
    sash(f, 3.455 * s, 8.274, 1.121, 2.198, 0.092, basalt, 4)
    f.box(cream, 3.455 * s, 3.942, 0.756, 4.841, 0.227, 1.48)
    railing(f, 3.455 * s, 4.018, 1.431, 4.791)
    f.box(basalt, 3.455 * s, 10.634, 0.146, 1.65, 0.163, 0.369)
    rusticated(f, s * 10.647, 0.078, 0.026, 11.252, 0.341)
  }
  plaque(f, 25, -8.31, 1.805, 0.512)
}

// No. 31 wraps the bevel between Koghbatsi and Pushkin. Keep the
// interactive ordering spot on the return facing Koghbatsi.
function canopy(f, x, w, y, tint) {
  f.quad(
    [
      [x - w / 2, y - 0.43, 1.395],
      [x + w / 2, y - 0.43, 1.395],
      [x + w / 2, y, 0.046],
      [x - w / 2, y, 0.046],
    ],
    21,
    tint,
  )
  f.box(tint, x, y - 0.502, 1.39, w, 0.158, 0.088)
  for (let s of sides) {
    const u = x + s * w * 0.49
    f.box(iron, u, y - 0.468, 0.728, 0.05, 0.062, 1.352)
    f.quad(
      [
        [u, y - 0.441, 0.073],
        [u, y - 0.44, 1.395],
        [u, y, 0.084],
        [u, y, 0.084],
      ],
      21,
      tint,
    )
  }
  const n = Math.round(w / 0.267)
  for (let i = 0; i < n; i++) {
    const u = x + centre(i, n, w)
    f.quad(
      [
        [u - w / n / 2, y - 0.566, 1.402],
        [u, y - 0.66, 1.402],
        [u + w / n / 2, y - 0.566, 1.402],
        [u, y - 0.52, 1.402],
      ],
      21,
      tint,
    )
  }
}
function cafeDoor(f, x, tint, z = 0.147) {
  for (let s of sides) {
    const u = x + s * 0.421
    f.box(tint, u, 1.291, z, 0.823, 2.61, 0.178)
    f.panel(u, 0.653, 2.326, z + 0.099, 0.613, 0x919293, 8)
    f.panel(u, 0.178, 0.526, z + 0.099, 0.56, 0x4e392c, 21)
    f.box(0xe9bf79, x + s * 0.114, 1.148, z + 0.151, 0.052, 0.409, 0.075)
  }
}
function house31(f, outline) {
  outline(14.63, red, (e, w, h) => {
    const bevel = Math.abs(e.x + 18.539) < 0.16 && w < 5
    const wing = e.x < -19.99
    if (!bevel && !wing && !front(e)) return flank(e, w, h, 4)
    e.panel(0, 0.032, h, 0.046, w, 0xc77d63, 24, 0.96)
    border(e, w, 14.227, basalt, 0.53)
    border(e, w, 10.836, basalt, 0.396)
    e.box(basalt, 0, 1.873, 0.102, w, 3.816, 0.135)
    if (bevel) {
      for (const s of sides) rusticated(e, s * 2.149, 0.171, 0.073, 14.24, 0.448)
      cafeDoor(e, 0, oak, 0.247)
      canopy(e, 0, 4.22, 3.311, 0xdfc89f)
      e.box(iron, 0, 3.657, 0.214, 4.06, 0.819, 0.443)
      angeloCorner(e)
      const pts = Array.from({ length: 8 }, (_, i) => [
        1.99 * Math.sin((i - 3.5) * 0.371),
        1.99 * Math.cos((i - 3.5) * 0.371) - 0.425,
      ])
      for (let i = 0; i < 7; i++) {
        const [a, z] = pts[i],
          [b, r] = pts[i + 1],
          d = Math.hypot(b - a, r - z),
          g = e.shift((a + b) / 2, (z + r) / 2, Math.atan2(r - z, b - a))
        g.panel(0, 4.047, 10.828, 0, d + 0.018, 0xcc8266, 24)
        for (let y of [4.896, 8.307]) sash(g, 0, y, d - 0.056, 1.751, 0.071, cream, 1, 1)
        border(g, d, 10.861, basalt)
        g.box(basalt, 0, 4.076, 0.018, d + 0.039, 0.173, 0.194)
        g.quad(
          [
            [-d / 2, 4.018, 0],
            [d / 2, 4.018, 0],
            [0, 4.018, -2],
            [0, 4.018, -2],
          ],
          21,
          basalt,
        )
        g.quad(
          [
            [-d / 2, 10.881, 0],
            [d / 2, 10.881, 0],
            [0, 10.881, -2],
            [0, 10.881, -2],
          ],
          21,
          basalt,
        )
        railing(g, 0, 10.871, 0.098, d)
      }
      sash(e, 0, 10.936, 1.614, 2.572, 0.118, basalt, 1)
      return
    }
    const n = wing ? 5 : 11
    for (let k = 0; k < n; k++) {
      const x = centre(k, n, w),
        door = wing && k === 3,
        windowWidth = (w / n) * 0.651
      e.panel(x, 0.376, 3.196, 0.189, w / n - 0.342, 0xf3e7d2, 12 + (k % 7), 0.93)
      e.box(oak, x, 1.363, 0.221, 0.062, 2.781, 0.076)
      e.box(oak, x, 0.263, 0.204, w / n - 0.188, 0.526, 0.118)
      if (door) cafeDoor(e, x + 1.607, oak, 0.324)
      if (k === 0 || k === n - 1 || k === Math.floor(n / 2)) {
        e.box(basalt, x + ((k === 0 ? -0.45 : 0.45) * w) / n, 7.224, 0.107, 0.337, 14.185, 0.295)
      }
      for (let j = 0; j < 3; j++) {
        const y = 4.137 + j * 3.391
        const bal = (wing ? k === 1 : k === 3 || k === 8) && j < 2
        sash(
          e,
          x,
          y + (bal ? 0.093 : 0.754),
          windowWidth,
          bal ? 2.395 : 1.814,
          0.099,
          j === 2 ? basalt : cream,
          k + 2 * j,
          3,
        )
        if (bal) balcony(e, x, y, w / n - 0.32, 1.047)
      }
    }
    const awnings = wing ? 2 : 5
    for (let k = 0; k < awnings; k++) canopy(e, centre(k, awnings, w), w / awnings - 0.112, 3.377, 0xe7d8bf)
    if (wing) e.sign(label('ԿԱՖԵ ԴԵ ԱՆՋԵԼՈ', '#302f27', '#f7e8c2', 7.1), 4.654, 3.669, 0.302, 4.436, 0.593)
    else plaque(e, 31, -15.145, 2.138, 0.376)
  })
}
function scroll(f, x, y, z, r) {
  const pts = (i) => [
    x + r * (0.38 + i / 20) * Math.cos(i * 0.51),
    y + r * (0.38 + i / 20) * Math.sin(i * 0.51),
  ]
  for (let i = 0; i < 16; i++) {
    const [a, b] = pts(i),
      [u, v] = pts(i + 1)
    f.box(
      iron,
      (a + u) / 2,
      (b + v) / 2,
      z,
      Math.hypot(a - u, b - v) + 0.009,
      0.026,
      0.033,
      Math.atan2(v - b, u - a),
      false,
    )
  }
}
function enamel(f) {
  const sign = std(0xffffff, {
    map: paint(512, 213, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h)
      for (const [v, t] of [
        [0, '#5c7061'],
        [0.24, '#b2b48a'],
        [0.45, '#87af8c'],
        [0.51, '#67846c'],
        [0.71, '#b1b791'],
        [1, '#6e967e'],
      ])
        g.addColorStop(v, t)
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#262530'
      c.lineWidth = 14
      c.strokeRect(7, 7, w - 14, h - 14)
      c.lineWidth = 3
      c.strokeRect(18, 18, w - 36, h - 36)
      c.fillStyle = '#24242a'
      c.textAlign = 'center'
      c.font = 'bold 68px "Noto Sans Armenian",sans-serif'
      c.shadowColor = '#304139'
      c.shadowOffsetY = 4
      c.shadowBlur = 4
      c.fillText('Դ Ո Լ Մ Ա Մ Ա', w / 2, 92, w * 0.84)
      c.fillText('D O L M A M A', w / 2, 176, w * 0.84)
    }),
  })
  f.box(iron, 0, 3.558, 1.067, 0.056, 0.058, 2.05)
  f.box(iron, 0, 2.891, 1.191, 0.105, 0.691, 1.68)
  for (const s of sides) {
    const e = f.shift(0, 1.191, (PI * s) / 2)
    e.sign(sign, 0, 2.89, 0.059, 1.663, 0.685)
    f.box(iron, 0, 3.387, 1.191 + 0.599 * s, 0.035, 0.301, 0.038)
    scroll(e, 0.496 * s, 3.694, 0, 0.106)
  }
  const g = f.shift(0, 1.191, -PI / 2)
  g.box(iron, -0.279, 3.756, 0, 1.619, 0.065, 0.053, -0.273)
  scroll(g, -0.373, 3.781, 0, 0.151)
  scroll(g, -0.006, 3.672, 0, 0.084)
}

function shutters(f, x, y) {
  sash(f, x, y, 1.447, 1.966, 0.145, green, 3)
  for (const s of sides) {
    const g = f.shift(x + s * 1.127, 0.249, 0.21 * s)
    g.box(green, 0, y + 0.979, 0, 0.689, 2.095, 0.087)
    for (let j = 0; j < 19; j++)
      g.panel(0, y + 0.073 + j * 0.098, y + 0.115 + j * 0.098, 0.054, 0.55, 0x376a58, 21)
  }
}
function house10(f, outline, level, arch) {
  outline(10.59, 0xddd1b1, (e, w, h) => {
    if (!front(e)) return flank(e, w, h, 3)
    e.panel(0, -0.19, h, 0.023, w, 0xf3dfb7, 1)
    border(e, w, h - 0.304, basalt)
    border(e, w, 3.997, 0x938262)
    e.box(0x7e6b58, 0, 0.271, 0.047, w, 0.561, 0.241)
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 7; i++) {
        const x = centre(i, 7, w)
        sash(e, x, 4.538 + j * 3, 1.397, 2.017, 0.089, 0x574c39, i + j)
        if (i === 3 || i === 5) {
          const base = 4.166 + 3 * j
          balcony(e, x, base, 2.326, 1.016)
          // Shallow metal hoods and suspended blue cloth at the yellow row.
          if (j === 1) {
            e.box(0x4f5050, x, base + 2.34, 0.58, 2.58, 0.085, 1.29)
            for (const k of sides) e.box(iron, x + k * 1.15, base + 1.61, 1.012, 0.04, 1.52, 0.04)
          }
          if (i === 3 && !j) {
            e.box(iron, x, base + 1.14, 1.036, 2.32, 0.025, 0.031)
            for (let u = -4; u <= 4; u++)
              e.box(
                u % 3 ? 0x2e5a8f : 0x476fa4,
                x + u * 0.139,
                base + 0.806 + 0.032 * Math.sin(u),
                1.079 + 0.022 * Math.cos(3 * u),
                0.149,
                0.68,
                0.036,
              )
          }
        }
      }
  })
  const d = f.shift(-5.73, 0)
  arch(d, 0, 0.046, 2.522, 0.957, 0.194, 0xbba578, 0x23352b)
  cafeDoor(d, 0, green, 0.278)
  for (const s of sides) {
    shutters(d, s * 3.264, 0.897)
    d.box(green, s * 1.059, 1.349, 0.19, 0.155, 2.687, 0.341)
    // Keep the flower box on the sill. The pavement here is under a metre wide.
    d.box(0x74442d, s * 3.262, 0.776, 0.175, 1.866, 0.187, 0.245)
    for (let k = 0; k < 10; k++) {
      let [X, Z] = d.point(s * 3.25 + centre(k, 10, 1.678), 0.213)
      orb(k % 4 === 0 ? 0xbf422b : 0x5b762e, X, 0.947 + 0.059 * Math.sin(k * 2), Z, 0.282, 0.208, 0.151)
    }
  }
  d.box(0x383732, -1.624, 2.061, 0.133, 0.739, 0.848, 0.143)
  d.sign(label('10', '#444943', '#d9ae86', 1.047), -1.624, 2.169, 0.21, 0.709, 0.613)
  d.sign(label('ԴՈԼՄԱՄԱ', '#444943', '#e7b784', 4.12), -1.624, 1.769, 0.21, 0.709, 0.168)
  enamel(d.shift(1.477, 0))
  // vine trellis against the leased shop, clear of the counter
  for (const x of [-4.936, 4.924]) d.box(oak, x, 2.136, 0.324, 0.091, 4.22, 0.098, 0.087)
  d.box(oak, 0, 4.214, 0.512, 10.689, 0.08, 0.111)
  // Uneven grape leaves in two overlapping layers. The leaves share
  // the face buffer with the walls instead of using per-leaf meshes.
  for (let i = 0; i < 74; i++) {
    const u = centre(i, 74, 10.657),
      a = i * 2.29
    const y = 4.173 + 0.174 * Math.sin(a) + 0.139 * Math.cos(0.48 * a),
      z = 0.477 + 0.148 * Math.cos(a)
    for (let q = 0; q < 11; q++) {
      const t = q * 2.398 + a,
        r = Math.sqrt(q / 10),
        x = u + 0.269 * r * Math.cos(t),
        v = y + 0.247 * r * Math.sin(t)
      const dx = Math.sin(t) * 0.101,
        dy = Math.cos(t) * 0.052 - 0.112,
        z1 = z + 0.068 * Math.sin(i * 5.1 + q)
      const shade = [0x576930, 0x425927, 0x718337, 0x324826, 0x8b963f][(q + i) % 5]
      const right = [x + dx * 0.38 + dy * 0.749, v + dy * 0.38 - dx * 0.749, z1 + 0.075]
      const left = [x + dx * 0.38 - dy * 0.749, v + dy * 0.38 + dx * 0.749, z1 + 0.081]
      d.quad([[x, v, z1], right, [x + dx * 1.57, v + dy * 1.57, z1 + 0.153], left], 21, shade, null, 0.763)
    }
  }
  for (let k = 0; k < 3; k++) {
    const x = 1.386 + 3.684 * k
    arch(f, x, 0.172, 2.311, 1.116, 0.199, 0xc4aa8d)
    if (k === 1) cafeDoor(f, x, oak, 0.315)
    else f.panel(x, 0.368, 2.226, 0.298, 2.07, 0xebc2ab, 15 + k)
  }
}
// Weathered double doors with a little wrought metal gable. The grille
// is openwork so the glass underneath catches the changing light.
function porch(f, x, tint) {
  const g = f.shift(x, 0.18)
  for (let s of sides) {
    const u = s * 0.457
    g.box(tint, u, 1.374, 0.01, 0.891, 2.722, 0.18)
    g.panel(u, 0.82, 2.508, 0.111, 0.608, 0x36424a, 21)
    for (let j = 0; j < 3; j++) g.box(iron, u + (j - 1) * 0.159, 1.653, 0.149, 0.03, 1.736, 0.032)
    for (let j = 0; j < 2; j++) scroll(g, u, 1.273 + j * 0.741, 0.164, 0.206)
    g.box(0xc69b58, s * 0.117, 1.103, 0.189, 0.044, 0.313, 0.055)
    g.box(cream, s * 0.985, 1.452, 0, 0.145, 2.944, 0.294)
    g.box(iron, s * 0.701, 3.276, 0.536, 1.569, 0.073, 1.305, -s * 0.362)
    g.box(iron, s * 0.671, 2.974, 1.128, 1.453, 0.061, 0.061)
    for (let j = 0; j < 3; j++)
      scroll(g, s * (0.184 + 0.317 * j), 3.117 + (2 - j) * 0.047, 1.137, 0.118 - 0.018 * j)
  }
}
function cornerFour(e, w, h) {
  const grey = 0xaba599
  e.panel(0, -0.22, 1.738, 0.038, w, 0x706a63, 22)
  e.panel(0, 1.738, h, 0.042, w, grey, 21)
  border(e, w, h - 0.137, 0x857a6a, 0.497)
  const xs = [-7.318, -4.085, -0.837, 2.36, 6.362]
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i],
      door = i === 4
    if (!door) sash(e, x, 0.406, 1.739, 0.719, 0.086, cream, i, 3)
    for (let j = 0; j < 4; j++) {
      const bal = i === 1 && j > 0
      if (!j && door) continue
      const y = 1.883 + 2.858 * j
      sash(
        e,
        x,
        y + (bal ? 0.078 : 0.319),
        door ? 1.008 : 1.887,
        bal ? 2.319 : 1.689,
        0.093,
        j === 2 ? oak : cream,
        3 * i + j,
        door ? 1 : 3,
      )
      if (bal) balcony(e, x, y, 2.641, 1.012)
    }
  }
  for (let j = 0; j < 3; j++)
    e.box(0x98836e, 6.362, 0.095 + j * 0.193, 0.734 - j * 0.253, 1.571, 0.195, 1.408 - j * 0.506)
  e.panel(6.362, 0.568, 3.189, 0.102, 1.223, 0x626f71, 21)
  sash(e, 6.362, 1.764, 1.094, 1.361, 0.128, basalt, 7, 4)
  e.box(cream, 6.719, 1.493, 0.152, 0.051, 0.292, 0.117)
  e.box(0x825342, 4.456, h * 0.492, 0.208, 0.113, h * 0.969, 0.147)
  plaque(e, 4, 5.372, 2.142)
  // The kiosk occupies the recess at the right corner. Keep clear of the crossing.
  const k = e.shift(w * 0.5 - 0.689, 0.125)
  k.panel(0, 0, 2.276, 0.062, 1.317, 0x3f5361, 21)
  k.panel(0, 0.522, 2.094, 0.077, 1.167, 0xc6ac89, 16)
  k.box(0x346857, 0, 2.341, 0.44, 1.754, 0.175, 0.958)
  for (const s of sides) k.box(0x5c797d, 0.587 * s, 1.147, 0.114, 0.082, 2.289, 0.095)
}
function carriageArch(f) {
  const { x, radius, depth, top, spring, peak } = pushkinGate
  const g = f.shift(x, 0.089)
  const count = 16
  for (let i = 0; i < count; i++) {
    const arc = (n) => {
      const angle = Math.PI * (n / count - 0.5)
      return [Math.sin(angle) * radius, spring + (peak - spring) * Math.cos(angle)]
    }
    const [a, ya] = arc(i),
      [b, yb] = arc(i + 1)
    for (const z of [0, -depth]) {
      g.quad(
        [
          [a, ya, z],
          [b, yb, z],
          [b, top, z],
          [a, top, z],
        ],
        1,
        0xae9172,
      )
      const side = z === 0 ? 0.071 : -0.071
      g.quad(
        [
          [a, ya, z + side],
          [b, yb, z + side],
          [b, yb + 0.397, z + side],
          [a, ya + 0.397, z + side],
        ],
        21,
        i === count / 2 ? 0xbca382 : 0x927c67,
      )
    }
    g.quad(
      [
        [a, ya, 0],
        [b, yb, 0],
        [b, yb, -depth],
        [a, ya, -depth],
      ],
      21,
      0x615852,
      null,
      0.53,
    )
  }
  g.box(0x655349, 0, top, -depth / 2, radius * 2, 0.17, depth)
  border(g, radius * 2, top - 0.203, 0x8c7966, 0.493)
  border(g, radius * 2, 4.717, 0x837568)
  for (let s of sides) {
    sash(g, 1.442 * s, 5.876, 1.519, 2.559, 0.121, oak, s + 1, 3)
    const rear = g.shift(0, -depth, Math.PI)
    sash(rear, 1.44 * s, 5.917, 1.4, 2.328, 0.082, basalt, s + 3)
  }
}
function porchSix(e, w, h) {
  const sand = 0xb09b84
  e.panel(0, 0, 1.236, 0.036, w, 0x857460, 22)
  e.panel(0, 1.236, h, 0.036, w, sand, 1)
  for (const y of [1.197, 4.717, h - 0.236]) border(e, w, y, 0x766556, y > 8 ? 0.524 : 0.297)
  for (let i = 0; i < 5; i++) {
    const x = centre(i, 5, w)
    if (i === 4) porch(e, x, 0xeee7dc)
    else {
      sash(e, x, 1.575, 1.263, 2.058, 0.125, i === 2 ? basalt : 0x504032, i + 4)
      for (const s of sides) e.box(0x695743, x + 0.647 * s, 2.607, 0.16, 0.08, 2.245, 0.155)
    }
  }
  for (let i = 0; i < 4; i++) {
    const x = centre(i, 4, w)
    sash(e, x, 5.846, 2.1, 2.651, 0.103, i % 2 === 0 ? 0x5f4a3c : 0x7b6a5e, 3 + i, 3)
    e.box(0x8d7b69, x, 8.631, 0.114, 2.46, 0.18, 0.26)
  }
  plaque(e, 6, 4.417, 2.121)
  for (const s of sides) rusticated(e, s * (w / 2 - 0.22), 0.056, 0.011, h - 0.41, 0.372, sand)
}
function ochreHouse(e, w, h) {
  const wheat = 0xe5c795
  e.panel(0, -0.1, h, 0.068, w, wheat, 21)
  e.panel(0, -0.08, 1.501, 0.094, w, 0xd0b287, 1)
  for (const y of [1.488, 5.411, h - 0.185]) border(e, w, y, 0x8c6550)
  for (let i = 0; i < 5; i++) {
    const x = centre(i, 5, w)
    if (i === 2) {
      e.panel(x, 0.333, 4.209, 0.11, 1.645, 0x4d392a, 21)
      for (const s of sides) {
        e.box(0x854931, x + 0.379 * s, 2.278, 0.16, 0.716, 3.779, 0.097)
        sash(e, x + 0.37 * s, 1.75, 0.569, 2.18, 0.205, oak, i + s)
      }
      for (let j = 0; j < 3; j++)
        e.box(0x807265, x, 0.078 + j * 0.147, 0.554 - 0.151 * j, 1.8, 0.15, 1.205 - j * 0.323)
    } else {
      opening(e, x, 1.58, 3.952, 0.804, 0.216, 0.13, 0.122, 0x785344)
      sash(e, x, 1.587, 1.409, 2.264, 0.185, oak, i)
      e.panel(x, 0.599, 1.176, 0.128, 1.328, 0x805f48, 21)
      e.panel(x, 0.687, 1.082, 0.149, 1.191, 0xcdb18c, 21)
    }
    const bal = i === 1 || i === 4
    sash(e, x, bal ? 5.589 : 6.046, 1.343, bal ? 2.632 : 2.175, 0.114, oak, i + 1)
    if (bal) {
      balcony(e, x, 5.521, 2.14, 0.97)
      if (i === 4) e.panel(x, 5.697, 6.382, 0.946, 1.526, 0x3a619d, 21)
    }
  }
  e.box(0x6b4736, 1.221, h * 0.489, 0.217, 0.094, h * 0.982, 0.128)
  plaque(e, 8, 3.612, 1.942)
}
function old(i) {
  return (f, outline) => {
    const height = [13.8, pushkinGate.top, 9.38][i]
    const wall = [0x9a9081, 0x958070, 0xe2c292][i]
    if (i === 1) carriageArch(f)
    outline(height, wall, (e, w, h) => {
      if (!front(e)) return flank(e, w, h, i === 0 ? 4 : 2)
      const draw = [cornerFour, porchSix, ochreHouse][i]
      draw(e, w, h)
    })
  }
}
function house1(f, outline, level, arch) {
  outline(13.81, 0xc89788, (e, w, h) => {
    if (front(e)) {
      // Pushkin side of the building. The short Nalbandyan return uses
      // its own study below. A thin top row runs behind a strong sill.
      e.panel(0, -0.094, h, 0.045, w, 0xa49a8a, 21)
      e.panel(0, -0.035, 1.203, 0.094, w, 0x79766c, 22)
      border(e, w, 3.086, 0xa79480)
      border(e, w, 11.124, 0xbc8c56, 0.472)
      for (let i = 0; i < 10; i++) {
        const x = centre(i, 10, w)
        if (i === 4 || i === 0) {
          e.panel(x, 0, 2.892, 0.122, 2.832, 0x413838, 21)
          sash(e, x, 0.246, 2.086, 2.462, 0.166, oak, i)
        } else sash(e, x, 0.647, 1.798, 1.844, 0.145, i % 3 ? oak : cream, i, 3)
        for (let j = 0; j < 4; j++) {
          const y = 3.214 + j * 2.657
          const rail =
            (i === 1 && j === 1) || (i === 3 && j === 2) || (i === 5 && j === 1) || (i === 8 && j === 1)
          sash(
            e,
            x,
            y + (rail ? 0.129 : 0.475),
            i % 2 === 1 ? 2.024 : 1.58,
            rail ? 2.169 : 1.573,
            0.137,
            (i + j) % 4 === 0 ? basalt : cream,
            i + 3 * j,
            3,
          )
          if (rail) balcony(e, x, y, 2.524, 1.035)
        }
      }
      for (const x of [-9.517, -3.146, 6.294, 12.744]) e.box(0x69574d, x, 6.821, 0.211, 0.094, 13.485, 0.123)
      border(e, w, h - 0.184, 0x6f5b4e, 0.512)
      return
    }
    if (e.x > 14 && e.z < -3 && w < 14.1) {
      e.panel(0, 0, h, 0.029, w, 0xbd7657, 1)
      e.panel(0, -0.003, 2.664, 0.05, w, 0x8b7f73, 22)
      return
    }
    // Short end between the court and the Pushkin corner.
    if (e.x < -14 && e.z < -4 && w > 11 && w < 13) {
      e.panel(0, -0.17, h, 0.025, w, 0xbf875f, 1)
      ledge(e, 0, h - 0.196, 0.34, w, 0.262, 0.318, 0xb48164)
      const step = w / 3
      for (let i = 0; i < 3; i++) {
        const x = step * (i - 1)
        e.panel(x, -0.046, 3.574, 0.073, step - 0.204, 0x443133, 21)
        e.panel(x, 0.146, 2.882, 0.128, step - 0.309, 0xa27b58, 13 + i)
        e.box(oak, x, 2.781, 0.382, step - 0.131, 0.127, 0.695)
        e.box(0x692c26, x, 2.673, 0.669, step - 0.132, 0.292, 0.115)
        for (let j = 0; j < 3; j++) {
          const y = 3.653 + j * 3.043
          if (j === 2) opening(e, x, y + 0.309, y + 2.014, 0.883, 0.677, 0.216, 0.129, 0xcf9f78, 0.153)
          casement(e, x, y + 0.31, 1.508, j === 2 ? 1.617 : 1.965, 0.103, j + i, cream)
          if (i === 0 || (i === 2 && j === 1)) lattice(e, x, y + 0.152, 2.637, 0.846, iron)
        }
        if (i > 0) band(e, x - step / 2, 8.391, 0.15, 0.199, 9.479, 0xd39168)
      }
      return
    }
    if (!front(e) && w < 10) return flank(e, w, h, 4)
    const n = Math.round(w / 3.551)
    border(e, w, 4.088, cream, 0.565)
    border(e, w, h - 0.381, 0xedd5b9, 0.465)
    for (let k = 0; k < n; k++) {
      const x = centre(k, n, w)
      arch(e, x, 0.311, 2.375, 1.185, 0.168, cream)
      e.panel(x, 0.349, 2.292, 0.267, 2.267, 0xebd7bf, 13 + (k % 6))
      if (front(e) && k === 4) cafeDoor(e, x, oak, 0.317)
      else canopy(e, x, 2.312, 2.461, 0x756254)
      for (let j = 0; j < 3; j++) {
        const y = 4.268 + 3.028 * j
        if (k % 3 === 1) {
          sash(e, x, y + 0.066, 1.83, 2.321, 0.119, cream, k + j, 3)
          balcony(e, x, y, 2.563, 0.904)
        } else sash(e, x, y + 0.51, 1.416, 1.891, 0.126, basalt, k + j)
      }
      if (k % 3 === 1) for (let s of sides) e.pillar(x + 1.351 * s, 1.013, 4.112, 13.381, 0.156, 0xd79f92)
    }
  })
  plaque(f, 1, 1.471, 1.832, 0.303)
}
export const pushkinModels = [
  [533016566, tamanyan, house25],
  [217848036, angelo, house31],
  [168367669, dolmama, house10],
  [119521895, roundHouse, foldedLantern],
  [137377149, pinkHouse, house1],
  ...[168367664, 168367653, 850604684].map((id, i) => [id, oldRow[i], old(i)]),
]
