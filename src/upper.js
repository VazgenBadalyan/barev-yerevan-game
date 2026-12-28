import { glassSteps } from './ysuCourt.js'
import { terraceModel } from './greenGarden.js'
import { fruitBoxes } from './abovyanWalk.js'
import { fareDoors } from './metroDoors.js'
import { musicHouse, abovyanSchool } from './isahakyanSites.js'
import { upperSites, upperSteps } from './upperPlan.js'
import { elevation } from './elevation.js'
import { frame } from './sites.js'
import { PI, TAU, label, orb, cyl, solid, paint, flat, std, box } from './engine.js'
import { nansenBust, streetWriter } from './upperWriters.js'

const ivory = 0xe8d6ba,
  bronze = 0x835532,
  iron = 0x353236,
  black = 0x302c29,
  green = 0x466339,
  pale = 0xddc09a
const sides = [-1, 1]
const bay = (i, n, w) => w * ((i + 0.5) / n - 0.5)
const front = (e) => Math.cos(e.dir) > 0.995 && Math.abs(e.z) < 0.23
function panes(e, w, lo, hi, z, n, frame = iron, glass = 0x8196a2) {
  for (let i = 0; i < n; i++) {
    const u = bay(i, n, w)
    e.panel(u, lo, hi, z, w / n, glass, 7 + (i % 3), 0.67)
    e.box(frame, u - (w / n) * 0.5, (lo + hi) * 0.5, z + 0.048, 0.081, hi - lo, 0.112)
  }
  e.box(frame, w * 0.5, (lo + hi) * 0.5, z + 0.048, 0.081, hi - lo, 0.112)
  for (const y of [lo, hi - 0.6, hi]) e.box(frame, 0, y, z + 0.047, w + 0.126, 0.092, 0.117)
}
function wings(e, w, h, rows, base, wall, spacing = 3.47) {
  const step = (h - 0.91 - base) / rows,
    n = Math.floor(w / spacing)
  e.panel(0, -9, base + 0.432, 0.02, w, 0x76655e, 1)
  e.cornice(w, h - 0.43, 0.55, wall)
  for (let j = 0; j < n; j++)
    for (let k = 0; k < rows; k++) {
      const y = base + k * step
      e.window(bay(j, n, w), y + 0.75, y + step - 0.52, 1.62, 0.047, j + k, k === rows - 1)
    }
}
function planter(f, x, z, y = 0.01) {
  f.box(0x90644a, x, y + 0.267, z, 0.811, 0.543, 0.838)
  f.box(0xc39c71, x, y + 0.505, z, 0.89, 0.1, 0.895)
  const [X, Z] = f.point(x, z)
  orb(green, X, y + 1.173, Z, 0.819, 1.53, 0.805)
}
// Yeritasardakan's inclined light well. Extrude in a tilted plane so the
// ribs on the back and the reveals inside the rim also read from Teryan.
function station(f, outline, h) {
  const concrete = 0xdad1be
  stationMarket(f)
  fareDoors(f, 0, 1)
  outline(h, concrete, (e, w) => {
    e.panel(0, -3, 0.58, 0.027, w, 0x605956)
    if (e.z > -18) {
      panes(e, w - 0.182, -0.3, 3.107, 0.058, Math.max(1, Math.round(w / 1.48)), bronze, 0x62676d)
      e.box(black, 0, 3.18, 0.044, w + 0.058, 0.164, 0.49)
      e.box(concrete, 0, 3.953, 0.052, w + 0.1, 1.45, 0.38)
      e.box(0xaaa397, 0, h, -0.002, w + 0.158, 0.213, 0.698)
    }
  })
  f.box(concrete, 0, 3.99, 2.432, 12.95, 1.51, 1.19)
  for (let i = -8; i <= 8; i++) f.box(0xb8ab97, i * 0.752, 3.966, 3.034, 0.014, 1.424, 0.015)
  f.box(iron, 0, 3.215, 1.446, 12.59, 0.129, 3.31)
  for (const s of sides) f.box(concrete, 5.97 * s, 1.35, 2.6, 0.46, 4.112, 0.833)
  f.sign(label('Ե Ր Ի Տ Ա Ս Ա Ր Դ Ա Կ Ա Ն', '#0000', '#392f28', 12), 0, 3.953, 3.045, 9.37, 0.854)
  f.sign(label('Մ', '#ee6227', '#fff9e7', 1), -5.28, 3.98, 3.05, 1.034, 1.067)
  // Rotate the axis laterally as well as vertically. The ribs, soffit
  // and parallel bars across the glass share the same inclined basis.
  const tilt = 0.832,
    turn = 0.525,
    cs = Math.cos(tilt),
    sn = Math.sin(tilt)
  function incline(x, d, j) {
    const z = j * sn + d * cs
    return [
      -1.924 + x * Math.cos(turn) + z * Math.sin(turn),
      6.397 + j * cs - d * sn,
      -13.335 - x * Math.sin(turn) + z * Math.cos(turn),
    ]
  }
  const pt = (t, r, j) => incline(r * Math.cos(t), r * Math.sin(t), j)
  const ribs = 80
  for (let i = 0; i < ribs; i++) {
    const a = (i * TAU) / ribs,
      b = ((i + 1) * TAU) / ribs,
      m = a + 0.027
    const band = (r, y, R, Y, color, kind = 1) =>
      f.quad([pt(a, r, y), pt(b, r, y), pt(b, R, Y), pt(a, R, Y)], kind, color, null, 0.945)
    band(7.62, -6.061, 7.62, 8.14, 0xaaa497, 21)
    for (const [l, t, r, u] of [
      [a, 7.62, m, 7.94],
      [m, 7.94, b, 7.62],
    ])
      f.quad(
        [pt(l, t, -6.06), pt(r, u, -6.06), pt(r, u, 8.12), pt(l, t, 8.12)],
        21,
        l === a ? 0xe5dccc : 0x847d71,
        null,
        0.91,
      )
    // Recessed joints stay readable even in the flat evening light.
    f.quad(
      [pt(a, 7.625, -5.66), pt(a + 0.0068, 7.726, -5.66), pt(a + 0.0068, 7.726, 8.12), pt(a, 7.625, 8.12)],
      21,
      0x665f56,
    )
    band(7.947, 8.122, 7.947, 8.534, ivory, 21)
    band(7.947, 8.534, 7.031, 8.534, 0xefe6d4, 21)
    band(7.031, 8.534, 7.031, 6.264, 0xb7afa1, 21)
    band(7.031, 6.264, 0, 6.264, 0x47515f, 21)
    band(6.894, 6.3, 7.034, 6.3, 0x1f242b, 21)
  }
  for (let i = -5; i <= 5; i++) {
    const x = i * 1.211,
      span = Math.sqrt(6.975 ** 2 - x * x)
    f.quad(
      [
        incline(x - 0.069, -span, 6.392),
        incline(x + 0.069, -span, 6.392),
        incline(x + 0.069, span, 6.392),
        incline(x - 0.069, span, 6.392),
      ],
      21,
      0x1d2227,
    )
  }
}
// Two long wings meet a faceted rotunda at the corner of Koryun.
function medical(f, outline, h, { arch, tricolor }) {
  const wall = 0xaba39a,
    trim = 0xd1c6b7,
    q = upperSites.find((q) => q.key === 'medical'),
    site = frame(q.x - 6000, q.z + 3000, q.angle),
    floor = elevation(site.origin.x, site.origin.z)
  outline(h, wall, (e, w) => {
    if (e.z > -5 && Math.abs(e.x) < 8) return
    wings(e, w, h, 4, 1.36, trim, 3.91)
    // Koryun Street falls away from the entrance. The tall foot down there has windows too.
    for (let i = 0, n = Math.floor(w / 3.91); i < n; i++) {
      const u = bay(i, n, w),
        p = site.world(e.x + Math.cos(e.dir) * u, e.z + Math.sin(e.dir) * u),
        ground = elevation(p.x, p.z) - floor
      for (const y of [-2.3, -5.8]) if (ground < y - 0.8) e.window(u, y, y + 2.05, 1.62, 0.047, i + y, false)
    }
    if (w > 21) {
      e.box(0x914437, 0, h + 0.135, -0.108, w + 0.2, 0.38, 0.558)
      e.quad(
        [
          [-w / 2, h + 0.33, 0.12],
          [w / 2, h + 0.33, 0.12],
          [w / 2 - 4.15, h + 2.19, -6.14],
          [-w / 2 + 4.15, h + 2.19, -6.14],
        ],
        25,
        0x9c463d,
      )
    }
    if (w > 15) {
      for (const y of [1.62, 5.55, 14.37, h - 0.94]) e.box(trim, 0, y, 0.087, w + 0.177, 0.247, 0.419)
      const n = Math.floor(w / 3.91)
      for (let i = 0; i <= n; i++) e.box(wall, w * (i / n - 0.5), 9.967, 0.111, 0.452, 16.142, 0.413)
    }
  })
  const radius = 10.264
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.413,
      e = f.shift(Math.sin(a) * radius, Math.cos(a) * radius - 9.151, -a)
    e.box(wall, 0, 8.091, -0.746, 4.765, 21.348, 1.547)
    e.panel(0, -3, h, 0.051, 4.531, wall, 1)
    e.panel(0, -3, 1.103, 0.078, 4.54, 0x80766e)
    if (Math.abs(i) < 2) {
      arch(e, 0, 0.59, 12.235, 1.663, 0.135, trim, 0x262024)
      panes(e.shift(0, 0.18), 2.944, 6.09, 12.345, 0.079, 5, 0x78513c, 0x635f59)
      for (let j = 0; j < 5; j++) e.box(0x996f55, 0, 6.92 + j * 1.02, 0.363, 3.058, 0.054, 0.094)
      for (const j of [-2, -1, 0, 1, 2]) {
        const y = 12.23 + Math.sqrt(1.58 ** 2 - (j * 0.568) ** 2)
        e.box(0x815942, j * 0.568, (12.23 + y) / 2, 0.318, 0.064, y - 12.23, 0.089)
      }
      for (const y of [12.284, 12.935, 13.445])
        e.box(0x8b644e, 0, y, 0.329, 2 * Math.sqrt(1.598 ** 2 - (y - 12.235) ** 2), 0.066, 0.102)
      e.panel(0, 0, 5.98, 0.296, 3.367, trim, 1)
      for (let j = -6; j <= 6; j++) e.box(wall, j * 0.236, 5.665, 0.333, 0.079, 0.821, 0.094)
      e.box(0x675b50, 0, 2.138, 0.467, 2.87, 4.251, 0.311)
      panes(e.shift(0, 0.635), 2.505, 0.154, 3.771, 0.047, 2, 0x815f43, 0x4c413a)
      for (const s of sides) {
        e.box(trim, s * 1.637, 2.169, 0.577, 0.396, 4.353, 0.555)
        e.box(0xc79e60, s * 0.128, 1.54, 0.815, 0.066, 0.617, 0.093)
      }
      e.box(trim, 0, 4.452, 0.56, 3.846, 0.324, 0.62)
    } else for (let j = 0; j < 3; j++) e.window(0, 1.648 + j * 4.242, 4.486 + j * 4.242, 1.906, 0.12, j)
    e.pillar(-2.117, 0.205, 0.24, 15.028, 0.329, trim)
    for (const y of [14.948, 15.432, 17.46]) e.box(trim, 0, y, 0.128, 4.633, 0.244, 0.559)
    e.panel(0, 15.926, 16.914, 0.117, 4.5, wall, 3)
    e.box(0x93483b, 0, h + 0.052, 0.28, 4.573, 0.27, 0.688)
    e.cornice(4.49, h - 0.474, 0.716, trim)
  }
  const z = -9.171
  cyl(wall, 0, h + 1.95, z, 9.436, 4.807)
  for (let i = 0; i < 26; i++) {
    const a = (i * TAU) / 26,
      e = f.shift(Math.sin(a) * 9.448, z + Math.cos(a) * 9.448, -a)
    e.window(0, h + 0.478, h + 3.459, 1.431, 0.047, i)
    e.box(trim, -1.069, h + 2, 0.129, 0.201, 4.077, 0.314)
    e.box(iron, 0, h + 4.355, 0.117, 2.631, 0.212, 0.751)
    e.box(trim, 0, h + 4.047, 0.115, 2.516, 0.352, 0.552)
  }
  // The drum carries a low, pale metal cap. Raised seams radiate from the mast.
  const cap = (a, r) => [Math.sin(a) * 9.769 * r, h + 7.91 - 3.492 * r * r, z + Math.cos(a) * 9.769 * r]
  for (let i = 0; i < 44; i++) {
    const a = (TAU * i) / 44,
      d = (TAU * (i + 1)) / 44
    for (let j = 0; j < 6; j++) {
      const u = j / 6,
        v = (j + 1) / 6
      f.quad([cap(a, u), cap(a, v), cap(d, v), cap(d, u)], 21, i % 3 === 0 ? 0xa6abad : 0xb8bdbd)
      const line = (m, n) => {
        const p = cap(m, n)
        p[1] += 0.038
        return p
      }
      f.quad(
        [line(a, u), line(a, v), line(a + 0.009, v), line(a + 0.009, u)],
        21,
        i % 7 === 0 ? 0x966859 : 0x74797c,
      )
    }
  }
  f.sign(label('ԲԺՇԿԱԿԱՆ ՀԱՄԱԼՍԱՐԱՆ', '#745738', '#ffe6ba', 9), 0, 16.437, 1.324, 5.33, 0.772)
  tricolor(f, 0, h + 12.789, z, 3.59, h + 7.84)
}
function seminary(f, outline, h, { arch, rail, tricolor }) {
  // Black tuff, the frames as well: "Old building of Yerevan State University2" (Mosinyan, CC BY-SA).
  const wall = 0x46423f,
    trim = 0x625c58
  outline(h, wall, (e, w) => {
    e.panel(0, -6, h - 0.3, 0.026, w, wall, 32)
    if (!front(e)) {
      wings(e, w, h, 3, 1.884, trim)
      if (e.z > 4 && w > 7) e.box(wall, 0, h + 0.47, 0, w, 1.07, 1.193)
      return
    }
    e.cornice(w, h - 0.431, 0.673, trim)
    // Both ends stand a little higher than the roof between them.
    for (const s of sides) {
      e.box(wall, s * (w / 2 - 4.4), h + 0.7, -0.4, 8.8, 1.9, 1.3)
      e.box(trim, s * (w / 2 - 4.4), h + 1.75, -0.36, 9.2, 0.24, 1.7)
    }
    for (const y of [1.025, 5.756, 10.628, 14.26]) e.box(trim, 0, y, 0.054, w, 0.223, 0.373)
    for (const side of sides)
      for (let i = 0; i < 4; i++) {
        const x = (8.65 + i * 4.316) * side
        for (let k = 0; k < 3; k++) {
          const y = k * 4.603 + 1.187
          e.window(x, y + 0.14, y + 3.159, 1.941, 0.09, k + i, false)
          panes(e.shift(x, 0.135), 1.819, y + 0.24, y + 3.067, 0.029, 2, ivory)
          if (k === 1) e.box(trim, x, y + 3.347, 0.174, 2.571, 0.251, 0.412)
        }
        if (i === 1) {
          e.box(wall, x, 5.864, 0.619, 4.066, 0.384, 1.68)
          rail(e, x, 6.062, 1.43, 4.026)
        }
      }
  })
  f.box(wall, 0, 8.169, 0.295, 12.229, 18.655, 1.453)
  f.panel(0, -1.13, 17.519, 1.03, 12.211, wall, 32)
  for (let i = -1; i <= 1; i++) {
    const x = i * 3.424
    arch(f, x, 1.01, 8.75, 1.264, 1.074, trim)
    panes(f.shift(x, 1.12), 2.272, 1.167, 5.087, 0.045, 2, bronze)
    panes(f.shift(x, 1.12), 2.292, 5.638, 8.713, 0.043, 2, ivory)
    f.box(trim, x, 5.347, 1.181, 2.682, 0.36, 0.279)
    panes(f.shift(x, 1.104), 2.191, 11.825, 15.694, 0.024, 2, ivory)
  }
  for (const s of sides) {
    f.box(wall, s * 5.676, 8.21, 1.161, 0.878, 17.578, 0.687)
    f.box(trim, s * 5.676, 16.218, 1.196, 1.181, 0.403, 0.936)
  }
  f.cornice(12.409, 17.14, 1.725, wall)
  f.box(iron, 0, 17.671, 0.91, 13.076, 0.222, 2.226)
  f.box(trim, 0, 11.017, 1.276, 12.476, 0.208, 0.587)
  f.sign(label('ԵՐԵՎԱՆԻ ՊԵՏԱԿԱՆ ՀԱՄԱԼՍԱՐԱՆ', '#403834', '#e7c9a0', 11), 0, 11.484, 1.176, 9.106, 0.691)
  tricolor(f, 0, 21.677, 0, 2.438)
}
function clinic(f, outline, h, { arch }) {
  const rose = 0xd29e96,
    dark = 0x99594b,
    stone = 0xcda68a
  outline(h, rose, (e, w) => {
    if (!front(e)) {
      wings(e, w, h, 3, 2.764, stone)
      return
    }
    e.panel(0, 10.394, h, 0.034, w, dark)
    e.panel(0, -8, 2.04, 0.028, w, 0x8a6459)
    e.cornice(w, h - 0.463, 0.584, dark)
    for (const y of [1.921, 6.855, 10.436, 14.701]) e.box(stone, 0, y, 0.063, w, 0.193, 0.259)
    for (let j = -8; j <= 8; j++) {
      const x = j * 3.873,
        wing = Math.abs(j)
      if (wing === 2 || wing === 7) {
        e.panel(x, -4, h, 0.084, 3.955, 0xaa7263)
        for (const s of sides) e.box(stone, x + s * 1.706, 6.031, 0.178, 0.536, 18.362, 0.458)
        arch(e, x, 1.638, 8.785, 1.215, 0.209, rose, 0x97675e)
        panes(e.shift(x, 0.235), 1.972, 2.059, 7.576, 0.031, 2, ivory)
      }
      for (let k = 0; k < 3; k++) {
        if ((wing === 2 || wing === 7) && k < 2) continue
        if (!j && k < 2) continue
        const y = 2.887 + k * 4.08
        panes(e.shift(x, 0.085), 1.526, y, y + 2.65, 0.025, 2, ivory)
        e.box(stone, x, y + 2.795, 0.154, 1.924, 0.197, 0.333)
      }
      if (j > 2) e.window(x, -0.986, 1.174, 1.431, 0.06, j)
    }
    e.panel(0, 9.933, 16.156, 0.127, 13.124, rose)
    for (let s of sides) {
      e.window(s * 4.486, 11.452, 14.272, 2.176, 0.155, 1)
      e.box(stone, s * 6.445, 7.455, 0.215, 0.745, 16.727, 0.701)
    }
    arch(e, 0, 1.182, 10.339, 2.407, 0.165, stone, 0x4b3930)
    panes(e, 4.327, 1.147, 5.043, 0.225, 4, bronze)
    panes(e, 4.326, 5.655, 10.443, 0.225, 4, ivory)
    e.box(stone, 0, 5.215, 0.371, 5.561, 0.461, 0.98)
    e.box(stone, 0, 16.132, 0.39, 14.034, 0.419, 0.964)
  })
}
function hotel(f, outline, h, { rail }) {
  const stone = 0xf3e5d3
  outline(h, stone, (e, w) => {
    if (!front(e)) {
      wings(e, w, h, 8, 0.237, stone)
      return
    }
    e.panel(0, -4, h, 0.068, w, stone, 1)
    e.panel(0, -4, 4.952, 0.103, w, 0x45362e, 21)
    panes(e, 10.391, 0.858, 4.665, 0.128, 6, bronze)
    for (const s of sides) {
      for (const x of [1.962, 5.327, 7.758]) e.box(stone, x * s, 1.751, 0.531, 0.721, 6.393, 1.422)
      e.box(stone, 3.37 * s, 0.152, 0.372, 3.883, 1.617, 0.911)
      e.box(stone, s * 6.641, 16.116, 0.134, 0.394, 22.707, 0.406)
      for (const x of [1.601, 5.372]) planter(e, x * s, 1.732, s < 0 ? 0.208 : 0.882)
    }
    rail(e, 0, 0.94, 1.142, 3.197, ivory)
    for (let k = 0; k < 7; k++) {
      const y = 5.71 + k * 3.017
      for (const u of [-5.403, -1.59, 1.59, 5.403]) {
        e.panel(u, y - 0.075, y + 2.206, 0.113, 2.273, 0x432e23, 21)
        for (const a of sides) {
          const x = u + a * 0.602
          e.panel(x, y + 0.008, y + 2.128, 0.152, 0.945, 0x978d85, 6 + ((k + (a > 0 ? 1 : 0)) % 6), 0.58)
          e.box(bronze, x, y + 1.625, 0.178, 0.945, 0.052, 0.063)
        }
        e.box(stone, u, y + 0.987, 0.224, 0.349, 2.436, 0.412)
        e.box(stone, u, y + 2.238, 0.352, 2.638, 0.145, 0.836)
        if (k < 6)
          for (let j = -4; j <= 4; j++) e.box(0xc3af94, u + 0.258 * j, y + 2.611, 0.12, 0.051, 0.545, 0.087)
      }
    }
    e.box(stone, 0, 4.937, 0.456, 16.511, 0.521, 1.741)
    e.box(iron, 0, h, 0.185, w + 0.562, 0.416, 0.938)
    e.sign(label('F E L I N G E R     H O T E L', '#45382d', '#fff5d7', 11), 0, 4.246, 0.287, 8.658, 0.697)
  })
}
function museum(f, outline, h, { rail }) {
  const pink = 0xe6bda0
  outline(h, pink, (e, w) => {
    e.box(pink, 0, h - 0.176, 0.15, w + 0.183, 0.528, 0.667)
    rail(e, 0, h, 0.046, w, iron)
    if (e.z < -11) return
    e.panel(0, -3, 3.38, 0.035, w, 0xab917f)
    if (!front(e)) {
      panes(e, w * 0.857, 0.484, 2.996, 0.045, Math.ceil(w / 2.318))
      panes(e, w * 0.866, 4.488, 6.914, 0.057, Math.ceil(w / 2.318))
      e.box(pink, w * 0.442, 4.363, 0.157, 0.396, 8.589, 0.657)
    }
  })
  f.box(pink, 0, 6.178, 0.41, 7.33, 6.276, 1.145)
  f.panel(0, 3.07, 9.302, 1.002, 7.361, pink)
  panes(f, 4.503, 0.314, 2.974, 0.112, 4)
  for (const s of sides) {
    f.box(0xd3ac90, 2.817 * s, 1.34, 0.477, 0.632, 4.078, 1.11)
    planter(f, 3.876 * s, 0.951)
  }
  for (let i = 0; i < 9; i++) {
    const pt = (j, d) => {
      const x = j * 0.154
      return [
        x,
        6.447 +
          i * 0.235 +
          0.311 * Math.sin(x * 1.448 + i * 0.387) +
          0.099 * Math.sin(x * 2.297 - i * 0.383) +
          d,
        1.083 - Math.abs(x) * 0.014,
      ]
    }
    for (let j = -21; j < 21; j++) {
      f.quad([pt(j, 0), pt(j + 1, 0), pt(j + 1, 0.08), pt(j, 0.08)], 1, 0x946953)
      f.quad([pt(j, 0.08), pt(j + 1, 0.08), pt(j + 1, 0.151), pt(j, 0.151)], 1, ivory)
    }
  }
  f.sign(label('Հրանտ Մաթևոսյան', '#0000', '#684536', 7), 0, 5.183, 1.051, 6.449, 1.098)
  f.sign(label('ՄՇԱԿՈՒԹԱՅԻՆ ԿԵՆՏՐՈՆ', '#0000', '#755242', 9), 0, 4.419, 1.05, 4.775, 0.646)
}
function bookMarket(f, outline, h) {
  const timber = 0x754936,
    canvas = 0x35574c,
    spines = [0x823131, 0xc59a65, 0x57442d, 0x315961, 0xf0d1a1, 0x392320, 0x906f51]
  outline(h, timber, (e, w) => {
    e.panel(0, -2, h, 0.021, w, 0x392b22, 21)
    e.box(canvas, 0, h, 0.121, w + 0.369, 0.278, 0.66)
    const n = Math.floor(w / 3.499)
    for (let i = 0; i < n; i++) {
      const l = w / n - 0.247,
        u = bay(i, n, w)
      e.box(timber, u - l * 0.5, 1.554, 0.192, 0.13, 3.973, 0.391)
      if (e.z < -5) {
        e.panel(u, 0.472, 2.98, 0.063, l, 0xc8b596, 15)
        continue
      }
      for (let k = 0; k < 5; k++) {
        const y = 0.714 + k * 0.381
        e.box(0xb58055, u, y, 0.215, l, 0.064, 0.428)
        for (let j = 0; j < 22; j++) {
          const a = (i * 71 + j * 17 + k * 29) % 37,
            height = 0.198 + a * 0.00371,
            x = u + bay(j, 22, l)
          e.box(spines[a % 7], x, y + height * 0.5 + 0.023, 0.234, l / 22 - 0.011, height, 0.221, 0, false)
          if (j % 3) e.box(0xd6b581, x, y + 0.092, 0.346, l * 0.031, 0.024, 0.014, 0, false)
        }
      }
      e.box(timber, u, 0.341, 0.319, l, 0.858, 0.675)
      e.box(0xbb845b, u, 0.813, 0.545, l + 0.087, 0.085, 0.976)
      for (let j = 0; j < 8; j++)
        for (let k = 0; k <= j % 4; k++) {
          const x = u + bay(j, 8, l)
          e.box(spines[(k + j + i) % 7], x, 0.879 + k * 0.061, 0.794, 0.294, 0.056, 0.324, 0, false)
          e.box(ivory, x, 0.879 + k * 0.061, 0.82, 0.277, 0.04, 0.28, 0, false)
        }
      e.box(canvas, u, 3.082, 0.619, w / n + 0.03, 0.183, 1.778)
      e.box(canvas, u, 2.908, 1.446, w / n + 0.02, 0.336, 0.121)
    }
  })
  f.sign(
    label('Հ Ի Ն   Գ Ր Ք Ե Ր    /    B O O K S', '#365a4e', '#ffe1ac', 10),
    0,
    3.453,
    0.432,
    7.446,
    0.715,
  )
}
function supermarket(f, outline, h) {
  // SAS beside Metronome. The two long glass strips wrap onto the flank
  // while the entrance and rooftop drum face the Abovyan crossing.
  const cladding = 0xbebfc2,
    blue = 0x244793,
    red = 0xc61e2c
  outline(h, cladding, (e, w) => {
    const main = front(e)
    e.panel(0, -0.54, h, 0.045, w, cladding, 21)
    panes(e, w - 1.025, 0.147, 3.408, 0.086, Math.ceil(w / 1.93), 0x454952, 0x72929f)
    panes(e, w - 0.893, 4.016, h - 1.292, 0.08, Math.ceil(w / 1.88), 0x424957, 0x83a1ac)
    e.panel(0, h - 1.191, h + 0.021, 0.196, w, cladding, 21)
    const n = Math.ceil(w / 1.379)
    for (let i = 1; i < n; i++) e.panel(w * (i / n - 0.5), h - 1.203, h, 0.211, 0.026, 0x626971, 21)
    for (const s of sides) e.box(0x81868e, s * (w / 2 - 0.217), h / 2, 0.169, 0.395, h, 0.359)
    e.box(0x6c7177, 0, h, 0.136, w + 0.109, 0.146, 0.44)
    e.box(blue, 0, 3.461, 0.322, w - 0.241, 0.845, 0.824)
    if (main) {
      e.sign(label('S U P E R M A R K E T', '#244793', '#fffbee', 12), 0, 3.467, 0.747, 13.826, 0.815)
      e.sign(label('SAS', '#153482', '#f33442', 4), 0, 4.268, 0.578, 4.118, 0.963)
      e.sign(label('SAS', '#cbcacc', '#b52926', 4), 0, h - 0.602, 0.283, 3.906, 1.013)
      e.box(0x42454c, 0, 2.792, 0.788, 5.21, 0.193, 1.558)
      for (const s of sides) {
        e.panel(s * 0.961, 0.079, 2.685, 0.224, 1.898, 0x60808f, 8)
        for (const x of [0.075, 1.911]) e.box(0x707880, s * x, 1.369, 0.263, 0.062, 2.737, 0.062)
        e.box(0xadbbbf, s * 0.248, 1.196, 0.342, 0.047, 0.709, 0.091)
        e.box(0xd2362e, s * 1.045, 1.392, 0.317, 1.816, 0.083, 0.044)
      }
    }
  })
  cyl(0xaaaeb2, 9.29, 4.211, -0.951, 1.17, 8.54)
  cyl(blue, 9.29, h + 0.574, -0.951, 1.786, 0.655)
  cyl(red, 9.29, h + 1.713, -0.951, 2.012, 1.695)
  cyl(0x702421, 9.29, h + 2.606, -0.951, 2.041, 0.103)
}
const models = {
  chamber: musicHouse,
  abovyanSchool,
  metro: station,
  medical,
  seminary,
  clinic,
  felinger: hotel,
  museum,
  books: bookMarket,
  sas: supermarket,
}
export function upperDraw(q, tools) {
  return (f, outline) => {
    models[q.key](f, outline, q.height, tools)
    for (const [x, z, , width, start, base, top, n, depth, u] of upperSteps)
      if (q.x === x && q.z === z) tools.flight(f.shift(u, 0), width, start, base, top, n, depth, 0x9f9285)
  }
}
function universityTap(f) {
  const granite = 0x504c49, rim = 0x686462, wet = 0x34383b
  f.box(granite, 0, 0.052, 0, 0.898, 0.183, 0.536)
  f.box(0x5b5654, 0, 0.476, 0, 0.726, 0.704, 0.391)
  f.box(granite, 0, 0.803, 0, 0.838, 0.146, 0.498)
  f.box(wet, 0, 0.88, 0, 0.752, 0.016, 0.423)
  for (const side of [-1, 1]) {
    f.box(rim, 0, 0.898, side * 0.227, 0.861, 0.071, 0.066)
    f.box(rim, side * 0.396, 0.898, 0, 0.069, 0.071, 0.421)
    f.box(wet, 0.117 * side, 0.891, 0, 0.137, 0.008, 0.252)
  }
  for (const x of [-0.244, 0.106, 0.121]) {
    const h = x < 0 ? 0.28 : 0.473
    f.box(wet, x, 0.745 - h / 2, 0.196, 0.009, h, 0.004)
  }
  cyl(0x885840, 0, 0.894, 0, 0.162, 0.013)
  cyl(0xb99c66, 0, 0.901, 0, 0.06, 0.045)
  cyl(0x867457, 0, 0.948, 0, 0.041, 0.062)
  cyl(0xe0c48a, 0, 0.976, 0, 0.049, 0.014)
  // Overlap short segments so the jet stays continuous in the drinking close-up.
  const jet = (t) => 0.981 + 0.436 * t - 0.521 * t * t
  for (let i = 0; i < 12; i++) {
    const y = jet(i / 12), dy = jet((i + 1) / 12) - y
    cyl(0xb5dfeb, 0, y + dy / 2, (i + 0.5) * 0.012, i < 6 ? 0.017 : 0.009,
      Math.hypot(0.012, dy) + 0.009, Math.atan2(0.012, dy))
    if (i < 7) orb(0xe8faff, 0.015 * Math.cos(3 * i), y, i * 0.012, 0.023, 0.032, 0.025)
  }
}

export function plazaDraw(f, q) {
  if (q.key === 'ysuStairs') return glassSteps(f)
  if (q.key === 'ysuTap') return universityTap(f)
  if (q.key === 'greenGarden') return terraceModel(f, label)
  if (q.key === 'fruit') return fruitMarket(f)
  if (q.key === 'nansen') return nansenBust(f)
  if (q.key !== 'portal') {
    streetWriter(f, q.key === 'author')
    if (q.key === 'author')
      for (let i = 0; i < 48; i++) {
        const a = (i * TAU) / 48,
          x = 3.28 * Math.cos(a),
          z = 3.28 * Math.sin(a)
        const y = 0.08 * x - 0.024 * z
        orb(i % 2 ? 0x426332 : 0x577431, x, y + 0.187, z, 0.854, 0.754, 0.781)
        for (let j = 0; j < 3; j++)
          orb(
            [0xcb383b, 0xe89751, 0xf6d3a8][(i + j) % 3],
            x + 0.181 * Math.cos(i + j * 2),
            y + 0.549,
            z + 0.174 * Math.sin(i + j * 2),
            0.178,
          )
      }
    return
  }
  portalRoof(f)
  solid(0, 0, 2.79, 6.921, 0, 3.477)
}

// Small street sellers alongside the station. Keep the immediate approach
// clear along both crossing lines used by commuting pedestrians.
function stationMarket(f) {
  const books = [0x4d653c, 0x9d3028, 0x89674b, 0xe7b15c, 0x33445a, 0xbd826a, 0xe6d4b0]
  const e = f.shift(8.63, 3.26)
  e.box(0x745037, 0, 0.419, 0, 2.644, 0.878, 1.057)
  e.box(0x563524, 0, 0.874, 0, 2.778, 0.091, 1.176)
  for (let side of sides) e.box(iron, side * 1.224, 1.442, -0.442, 0.062, 2.804, 0.062)
  for (let i = -5; i <= 5; i++) {
    e.box(i % 2 ? 0x224c45 : 0x2f7161, i * 0.274, 2.651, 0, 0.276, 0.084, 1.778)
    e.box(i % 2 ? 0x224c45 : 0x2f7161, i * 0.274, 2.527, 0.863, 0.275, 0.243, 0.052)
    for (let j = 0; j < 2; j++) {
      const x = i * 0.229,
        z = 0.241 - j * 0.484
      e.box(0x836448, x, 0.978, z, 0.237, 0.142, 0.46)
      for (let k = 0; k < 3; k++)
        e.box(
          books[(i + 8 + j * 2 + k * 4) % 7],
          x,
          1.097 + 0.089 * k,
          z - 0.116 * k + 0.082,
          0.206,
          0.201,
          0.039,
        )
    }
  }
  e.sign(label('Բ Ա Ց Ի Կ Ն Ե Ր', '#183e34', '#f5df9e', 6), 0, 0.65, 0.549, 1.881, 0.368)
  solid(8.63, 3.26, 2.72, 1.14, 0, 1.434)
  const u = -13.62,
    z = 2.39,
    t = f.shift(u, z)
  cyl(iron, u, 1.362, z, 0.036, 2.772)
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6,
      b = ((i + 1) * PI) / 6
    const part = (a, r, h) => [r * Math.sin(a), h, r * Math.cos(a)]
    t.quad(
      [part(a, 1.41, 2.159), part(b, 1.41, 2.159), part(b, 0.043, 2.773), part(a, 0.043, 2.773)],
      21,
      i % 2 ? 0xf4dbc2 : 0xa94238,
    )
  }
  t.box(0x836e57, 0, 0.368, 0, 1.908, 0.824, 0.84)
  for (let i = -2; i <= 2; i++) {
    let x = i * 0.361
    t.box(0xbc8b58, x, 0.851, 0, 0.343, 0.191, 0.774)
    for (let j = 0; j < 8; j++)
      orb(
        [0xb43226, 0xf9972f, 0x94a636, 0xce6c35, 0x923f23][i + 2],
        u + x + ((j % 2) - 0.5) * 0.143,
        0.972 + 0.051 * (j % 3),
        z + 0.172 * (Math.floor(j / 2) - 1.5),
        0.163,
      )
  }
  solid(u, z, 2, 0.924, 0, 1.126)
}

let stairSign, glassCanopy, shopSign
function portalRoof(f) {
  glassCanopy ??= std(0x81aeb9, { transparent: true, opacity: 0.38, depthWrite: false, roughness: 0.2 })
  // The open, inclined glass roof is visible across the junction. Each
  // portal has a high lip toward the outer sidewalk and a low covered end.
  const frame = 0x344249,
    sill = 0x988f82,
    slope = 0.23
  f.box(0x29242a, 0, 0.027, 0, 2.668, 0.057, 6.849)
  for (let i = 0; i < 12; i++) {
    let g = 132 - i * 9
    f.box(g * 0x10101, 0, 0.067 + 0.004 * (11 - i), 3.134 - i * 0.522, 2.495, 0.037, 0.445)
  }
  for (const s of sides) {
    const e = f.shift(s * 1.32, 0, PI / 2)
    e.box(sill, 0, 0.296, 0, 6.937, 0.872, 0.183)
    e.box(0xb8b2a6, 0, 0.754, 0, 6.951, 0.116, 0.253)
    e.box(frame, 0, 1.033, 0, 6.939, 0.064, 0.086)
    for (let j = -3; j <= 3; j++) e.box(frame, j * 1.085, 0.913, 0, 0.033, 0.281, 0.048)
    e.box(frame, 0, 2.054, 0, 6.986, 0.11, 0.082, slope)
    e.box(frame, 0.733, 1.539, 0, 2.06, 0.116, 0.096, 0.931)
    e.box(frame, -2.005, 1.254, 0, 1.512, 0.096, 0.093, 2.402)
  }
  box(glassCanopy, 0, 2.109, 0, 3.03, 0.045, 7.133, null, -slope, 0, 0, false)
  for (let i = -3; i <= 3; i++) {
    const z = i * 1.102
    f.box(frame, 0, 2.031 + z * Math.tan(slope), z, 2.978, 0.084, 0.112)
  }
  for (const j of [-1, 0, 1])
    f.shift(j * 0.676, 0, PI / 2).box(frame, 0, 2.048, 0, 7.034, 0.068, 0.065, slope)
  f.box(0x64594d, 0, 0.451, -3.292, 2.747, 0.974, 0.212)
  for (let s of sides) f.box(frame, s * 1.027, 3.031, 2.792, 0.056, 0.891, 0.076)
  f.box(frame, 0, 3.387, 2.792, 2.86, 0.073, 0.067)
  f.box(0xe7ddc7, 0, 3.464, 2.806, 2.412, 0.511, 0.103)
  shopSign ??= flat(0xffffff, {
    map: paint(768, 160, (c, w, h) => {
      c.fillStyle = '#f7eed7'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#b42f31'
      c.font = 'bold 78px Arial'
      c.fillText('METRO', 103, 99)
      c.fillStyle = '#a18d3c'
      c.fillText('nome', 385, 99)
      c.font = 'bold 32px Arial'
      c.fillStyle = '#913e30'
      c.fillText('S H O P P I N G    C E N T E R', 106, 138)
      c.fillStyle = '#c03333'
      c.beginPath()
      c.moveTo(21, 134)
      c.lineTo(21, 35)
      c.lineTo(89, 134)
      c.fill()
    }),
  })
  f.sign(shopSign, 0, 3.472, 2.866, 2.387, 0.494)
  stairSign ??= flat(0xffffff, {
    map: paint(192, 192, (c, w, h) => {
      c.fillStyle = '#175798'
      c.fillRect(0, 0, w, h)
      c.fillStyle = 'white'
      for (let j = 0; j < 5; j++) c.fillRect(19 + j * 29, 161 - j * 24, 30, 11 + 24 * j)
      c.beginPath()
      c.arc(76, 36, 13, 0, TAU)
      c.fill()
      c.lineWidth = 10
      c.strokeStyle = 'white'
      c.lineCap = 'round'
      c.beginPath()
      c.moveTo(45, 88)
      c.lineTo(71, 59)
      c.lineTo(99, 76)
      c.lineTo(112, 65)
      c.moveTo(71, 59)
      c.lineTo(83, 98)
      c.lineTo(53, 107)
      c.lineTo(53, 136)
      c.moveTo(83, 98)
      c.lineTo(104, 113)
      c.stroke()
    }),
  })
  f.sign(stairSign, 1.391, 2.483, 3.412, 0.596, 0.596)
}

// Two runs of wooden crates with an aisle into the bakery between them.
function fruitMarket(f) {
  const timber = 0xbf8650,
    red = 0x9b2220
  box(red, 0, 2.862, 1.462, 7.26, 0.088, 3.054, 0.188)
  f.box(0x791f19, 0, 2.389, 2.927, 7.324, 0.323, 0.123)
  for (let j = 0; j < 27; j++) {
    const x = (j - 13) * 0.268
    f.box(j % 2 ? 0xb62622 : 0xc12c24, x, 2.345, 3.008, 0.267, 0.302, 0.048)
    if (j % 3 === 1) f.box(0xffd092, x, 2.469, 2.549, 0.188, 0.057, 0.102)
  }
  for (const s of sides) {
    f.box(iron, s * 3.421, 2.342, 1.588, 0.046, 0.046, 2.697)
    f.box(iron, s * 3.421, 2.805, 0.226, 0.052, 1.014, 0.049)
  }
  const colors = [0xeb8214, 0xffac27, 0x9cbe40, 0x701127, 0xc12728, 0xf09a1c]
  fruitBoxes.forEach((x, i) => {
    const h = 0.783 + 0.049 * x
    f.box(0x653f2c, x, h * 0.5 - 0.116, 1.906, 0.691, h + 0.166, 0.695)
    for (const s of sides) {
      for (let j = 0; j < 5; j++)
        f.box(timber, x, h - 0.489 + 0.141 * j, 1.906 + s * 0.364, 0.731, 0.109, 0.044)
      for (let j = 0; j < 5; j++)
        f.box(j % 2 ? 0xc69058 : 0xb67f41, x + s * 0.349, h - 0.489 + 0.141 * j, 1.906, 0.048, 0.106, 0.741)
      f.box(timber, x + s * 0.311, h - 0.313, 2.294, 0.065, 0.748, 0.044)
    }
    for (let a = 0; a < 4; a++)
      for (let b = 0; b < 4; b++) {
        const t = (a + b + i) % 3
        orb(
          t === 2 ? colors[i === 3 || i === 4 ? 4 : 0] : colors[i],
          x + (a - 1.5) * 0.151,
          h + 0.117 + 0.035 * Math.sin(3 * a + b),
          1.906 + (b - 1.5) * 0.165,
          0.169,
          0.163,
          0.174,
        )
      }
    for (let j = 0; j < 5; j++)
      orb(colors[i], x + 0.126 * Math.cos(j * 1.257), h + 0.231, 1.906 + 0.136 * Math.sin(j * 1.257), 0.161)
  })
}
