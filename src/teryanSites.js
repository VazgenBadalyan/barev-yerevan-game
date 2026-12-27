import { box, cyl, orb, flat, label, paint, std, PI, shade } from './engine.js'
import {
  citadel,
  children,
  flight,
  foot,
  reader,
  national,
  ninth,
  district,
  aghbalyan,
  architects,
  agrarian,
  chemistry,
  teryanHeights,
} from './teryanPlan.js'
const pair = [-1, 1],
  tau = PI * 2,
  iron = 0x302c2d,
  oak = 0x70432e,
  ivory = 0xe6d7bd,
  basalt = 0x685d58
const bay = (i, n, w) => w * ((i + 0.5) / n - 0.5)
const front = (e, z = 0) => Math.cos(e.dir) > 0.999 && Math.abs(e.z - z) < 0.27

// Rings are modelled as individual reveals. Edge returns stay visible
// when looking up at windows or along the building from a car.
function ring(f, x, y, z, r, tint, band = 0.12, depth = 0.16, n = 32) {
  const p = (i, r, d) => [x + Math.cos((tau * i) / n) * r, y + Math.sin((tau * i) / n) * r, d]
  for (let j = 0; j < n; j++) {
    const q = j + 1
    f.quad([p(j, r, z), p(j, r + band, z), p(q, r + band, z), p(q, r, z)], 21, tint)
    f.quad([p(j, r, z - depth), p(j, r, z), p(q, r, z), p(q, r, z - depth)], 21, 0x68503d, null, 0.73)
  }
}
function medallion(f, x, y, z, r, color, n = 32) {
  for (let i = 0; i < n; i++) {
    const p = (j) => [x + r * Math.cos((tau * j) / n), y + r * Math.sin((tau * j) / n), z]
    f.quad([p(i), p(i + 1), [x, y, z], [x, y, z]], 21, color)
  }
}
function pane(f, x, y, w, h, d, tint = 0x997d62, j = 0) {
  f.panel(x, y - 0.075, y + h + 0.091, d, w + 0.158, 0x473b35, 21)
  f.panel(x, y, y + h, d + 0.024, w, 0xb0bdc6, 6 + (Math.abs(j) % 6), 0.78)
  f.box(tint, x, y + 0.5 * h, d + 0.073, 0.061, h, 0.083, 0, false)
  f.box(tint, x, y + 0.685 * h, d + 0.074, w, 0.082, 0.083, 0, false)
  f.box(tint, x, y - 0.074, d + 0.069, w + 0.23, 0.102, 0.259)
}
function door(f, x, bottom, z, w, h, wood = oak) {
  f.box(0x2f2520, x, bottom + h / 2, z, w + 0.24, h + 0.24, 0.24)
  for (let s of pair) {
    const u = x + s * (w * 0.25)
    f.box(wood, u, bottom + h / 2, z + 0.148, w * 0.493, h, 0.079)
    f.panel(u, bottom + 0.716, bottom + h - 0.22, z + 0.195, w * 0.394, 0x878b84, 9)
    f.box(0xc69857, x + s * 0.127, bottom + 1.18, z + 0.232, 0.044, 0.53, 0.087)
    f.box(0x452d22, u, bottom + 0.36, z + 0.213, w * 0.357, 0.443, 0.081)
  }
}
function tablet(f, x, y, z, w, h, lines, fg = '#f3d995', bg = '#37312e') {
  const canvas = paint(768, Math.round((768 * h) / w), (c, cw, ch) => {
    c.fillStyle = bg
    c.fillRect(0, 0, cw, ch)
    c.fillStyle = c.strokeStyle = fg
    c.lineWidth = 2
    c.strokeRect(9, 9, cw - 18, ch - 18)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font =
      '700 ' + Math.floor((ch * 0.6) / lines.length) + 'px "Noto Sans Armenian","Inter Variable",sans-serif'
    lines.forEach((line, i) => c.fillText(line, cw * 0.5, (ch * (i + 0.5)) / lines.length, cw * 0.908))
  })
  f.sign(std(0xffffff, { map: canvas }), x, y, z, w, h)
}
function trimRoof(e, w, h, tint) {
  e.box(basalt, 0, h - 0.056, 0.071, w + 0.114, 0.13, 0.34)
  e.box(tint, 0, h - 0.269, 0.134, w + 0.19, 0.238, 0.493)
  e.box(tint, 0, h - 0.48, 0.089, w, 0.139, 0.265)
}
function readerSeat(f) {
  const { x, z } = reader
  const bronze = std(0x765330, { roughness: 0.51, metalness: 0.42 }),
    edge = std(0xaa8854, { roughness: 0.39, metalness: 0.62 })
  const page = 0x564431
  function book(x0, y, z0, len, t, depth, ry = 0, rz = 0) {
    const c = Math.cos(ry),
      s = Math.sin(ry)
    const at = (u, h, d) => {
      const X = u * Math.cos(rz) - h * Math.sin(rz)
      return [x + x0 + X * c + d * s, y + u * Math.sin(rz) + h * Math.cos(rz), z + z0 - X * s + d * c]
    }
    for (const k of pair) box(bronze, ...at(0, k * (t * 0.5 - 0.012), 0), len, 0.026, depth, null, 0, ry, rz)
    box(page, ...at(0, 0, 0), len - 0.038, t - 0.04, depth - 0.067, null, 0, ry, rz)
    const spine = (m, l, r) => cyl(m, ...at(0, 0, depth * 0.47), r, l, 0, ry, rz + PI * 0.5)
    spine(bronze, len, t * 0.48)
    for (const u of [-0.43, -0.38, 0.38, 0.43])
      cyl(edge, ...at(u * len, 0, depth * 0.47), t * 0.492, 0.018, 0, ry, rz + PI * 0.5)
  }
  book(-0.25, 0.135, 0, 1.145, 0.252, 0.663, 0.043)
  book(-0.16, 0.327, -0.017, 1.08, 0.138, 0.622, -0.02)
  book(-0.235, 0.505, -0.036, 0.965, 0.209, 0.519, 0.055)
  book(-0.25, 0.68, -0.093, 0.883, 0.14, 0.41, -0.051)
  book(-0.65, 0.703, -0.31, 1.29, 0.195, 0.555, 0.08, PI / 2)
  book(-0.295, 0.976, -0.316, 0.725, 0.228, 0.489, 0.062, 1.573)
  book(0.471, 0.637, -0.04, 1.292, 0.188, 0.616, -0.066, 1.765)
  book(0.688, 0.586, -0.1, 1.125, 0.194, 0.551, -0.11, 1.68)
  // The leaves fan upwards from the binding in multiple curved layers.
  for (let k of pair)
    for (let i = 0; i < 15; i++) {
      const p = (j, back, layer) => {
        const a = j / 15
        return [
          x + 0.341 + k * 0.421 * a,
          1.269 + 0.085 * Math.sin(a * PI) + 0.029 * a + layer * (0.32 + a * 0.68) + 0.102 * back,
          z + 0.333 - 0.58 * back,
        ]
      }
      for (let n of [-0.039, 0, 0.029, 0.048]) {
        f.quad([p(i, 0, n), p(i + 1, 0, n), p(i + 1, 1, n), p(i, 1, n)], 21, n < 0 ? 0x52341f : 0xb08b50)
        f.quad([p(i, 0, n - 0.019), p(i + 1, 0, n - 0.019), p(i + 1, 0, n), p(i, 0, n)], 21, 0x493723)
      }
    }
  cyl(bronze, x + 0.31, 1.521, z - 0.27, 0.032, 0.73)
  const light = flat(0xffeba8)
  for (let j = 0; j < 11; j++)
    cyl(bronze, x + 0.304, 1.918 - j * 0.018, z - 0.265 + j * 0.015, 0.053 + 0.018 * j, 0.036, -0.704)
  cyl(edge, x + 0.304, 1.711, z - 0.092, 0.242, 0.042, -0.704)
  cyl(light, x + 0.304, 1.693, z - 0.069, 0.216, 0.022, -0.704)
  shade(x, 0.001, z, 2.8, 1.41)
}
function childrenLibrary(f, outline) {
  const ochre = 0xffe8b5,
    h = teryanHeights.get(32804201),
    frame = 0xc7a878
  function windows(g, wide) {
    const n = wide ? 4 : 2
    for (let j = 0; j < n; j++) pane(g, bay(j, n, n * 1.92), 1.54, 1.546, 1.47, 0.082, frame, j + 1)
    for (let j = -1; j <= 1; j++) {
      const x = j * 1.919,
        y = j === 0 ? 6.36 : 5.137
      pane(g, x, y, 1.437, 1.437, 0.093, frame, 4 + j)
      for (const k of pair) g.box(frame, x + k * 0.83, y + 0.719, 0.237, 0.155, 1.81, 0.374)
      g.box(frame, x, y + 1.555, 0.227, 1.787, 0.186, 0.381)
      g.box(0x957458, x, y - 0.094, 0.242, 1.799, 0.169, 0.439)
    }
    medallion(g, 0, 10.995, 0.06, 1.132, 0x49392b)
    medallion(g, 0, 10.995, 0.071, 0.964, 0x837763)
    ring(g, 0, 10.995, 0.395, 1.034, 0xe1c78c, 0.177, 0.337)
    g.box(0x654936, 0, 10.995, 0.139, 0.068, 1.98, 0.076)
  }
  outline(h, ochre, (e, w) => {
    e.box(0x847260, 0, 0.364, 0.074, w, 0.764, 0.224)
    e.box(0xf2d6a3, 0, h - 0.445, 0.074, w, 0.811, 0.199)
    e.box(basalt, 0, h + 0.013, 0.082, w + 0.063, 0.123, 0.314)
    if (w > 11.5) {
      const main = front(e),
        right = front(e, -9.16)
      windows(e.shift(right ? -0.644 : 0, 0), main || (!right && w > 14))
      if (right) {
        tablet(
          e,
          -0.643,
          4.212,
          0.228,
          5.549,
          0.89,
          ['ԽՆԿՈ ԱՊՈՐ ԱՆՎԱՆ', 'ԱԶԳԱՅԻՆ ՄԱՆԿԱԿԱՆ ԳՐԱԴԱՐԱՆ'],
          '#634126',
          '#e2c595',
        )
      }
    }
  })
  const x = flight.x,
    y = flight.n * flight.rise
  f.box(0x765039, x, 6.15, -2.738, 4.357, 12.431, 2.613)
  door(f, x, y + 0.026, -1.291, 2.86, 3.026, 0x88512f)
  // Diamond carvings in the two leaves, with bronze centre bosses.
  for (let k of pair) {
    f.box(0x8c4c2c, x + 0.71 * k, y + 1.612, -1.055, 1.147, 2.582, 0.084)
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 7; j++) {
        const u = x + k * (0.371 + i * 0.344),
          v = y + 0.55 + j * 0.347
        f.box(0x4b291d, u, v, -1.002, 0.226, 0.226, 0.046, PI / 4, false)
        f.box(0xae7044, u, v, -0.966, 0.156, 0.156, 0.057, PI / 4, false)
      }
    f.box(0xc39b5d, x + k * 0.143, y + 1.46, -0.901, 0.063, 0.56, 0.157)
  }
  const count = 9
  for (let i = 0; i < count; i++) {
    const a = -1.29 + ((i + 0.5) * 2.58) / count,
      u = Math.sin(a) * 2.166,
      d = -1.48 + Math.cos(a) * 2.166
    const g = f.shift(x + u, d, -a)
    g.panel(0, 7.162, 12.249, 0.014, 0.64, 0xaabdc3, 6 + (i % 4))
    g.box(ivory, -0.311, 9.715, 0.032, 0.066, 5.36, 0.108)
    for (let b of [7.136, 9.12, 12.288]) g.box(ivory, 0, b, 0.049, 0.691, 0.156, 0.198)
    g.box(0xe3cfac, 0, 12.656, 0, 0.686, 0.7, 0.228)
  }
  const colors = [0x8e3559, 0x375487, 0x518a8e, 0x679354, 0xc8a342, 0xca763e, 0xb73d31]
  f.box(
    0xb5a088,
    x,
    y / 2,
    (flight.start + flight.from) * 0.5,
    flight.width,
    y,
    flight.start - flight.from + 0.013,
  )
  for (let i = 0; i < flight.n; i++) {
    const top = y - i * flight.rise,
      d = flight.start + flight.run * (i + 0.5)
    f.box(0xaf9f88, x, top * 0.5, d, flight.width, top, flight.run + 0.007)
    const tone = colors[(i + Math.floor(i / 8)) % colors.length]
    f.box(tone, x, top - 0.101, d + flight.run / 2, flight.width, 0.139, 0.032)
    f.box(0xe4d7bb, x, top - 0.016, d + flight.run / 2, flight.width, 0.034, 0.068)
  }
  for (let side of pair) {
    const u = x + side * 2.025
    f.box(0xdbc8af, u, (y + 0.84) / 2, -0.588, 0.246, y + 0.84, 1.835)
    const angle = Math.atan2(y, flight.n * flight.run)
    const depth = foot - flight.start
    for (let i = 0; i < flight.n; i++) {
      const t = y + 0.81 - i * flight.rise
      f.box(0xe8d5bc, u, t / 2, flight.start + flight.run * (i + 0.5), 0.246, t, flight.run + 0.005)
    }
    box(
      0xf4e6d3,
      u,
      y * 0.5 + 0.918,
      flight.start + depth * 0.5,
      0.327,
      0.179,
      Math.hypot(y, depth) + 0.119,
      null,
      angle,
    )
  }
  for (const u of [5.18, 12.18])
    for (const z of [14.1, 19.8]) {
      f.box(basalt, u, 0.155, z, 2.04, 0.38, 0.749)
      f.box(0x9f8971, u, 0.346, z, 2.09, 0.068, 0.795)
      f.box(0x544132, u, 0.384, z, 1.956, 0.026, 0.677)
      for (let j = 0; j < 9; j++) {
        const q = u + (j - 4) * 0.207
        orb(0x36482b, q, 0.537, z, 0.471, 0.392, 0.597)
        for (let i = 0; i < 3; i++) {
          const a = q * 159 + i + z
          orb(
            [0x5b753a, 0x708341, 0x4e662e][(i + j) % 3],
            q + 0.053 * Math.sin(a * 3),
            0.637 + 0.063 * Math.sin(a),
            z + 0.152 * (i - 1),
            0.275,
            0.269 + 0.067 * Math.cos(a),
            0.268,
          )
        }
      }
    }
  readerSeat(f)
}

function nationalLibrary(f, outline, level, arch) {
  const stone = 0xd1aa99,
    edge = 0xf0d5b7,
    ash = 0x675552,
    wall = 0xb98779
  const lower = 11.86
  outline(lower, stone, (e, w) => {
    const y = level(e.x, e.z)
    e.panel(0, Math.min(y - 2, -1), 1.016, 0.026, w, basalt, 1)
    trimRoof(e, w, lower, stone)
    if (e.x > 11.5 && e.x < 28.5 && e.z >= 0) return
    if (w < 3.15) return
    const street = Math.cos(e.dir) > 0.97 && e.z > -0.8
    const n = Math.max(1, Math.round(w / (street ? 4.42 : 3.89)))
    for (let i = 0; i < n; i++) {
      const u = bay(i, n, w),
        s = Math.min(2.139, (w / n) * 0.61)
      if (street) {
        e.panel(u, 1.421, 10.955, 0.046, s + 0.401, ash, 21)
        pane(e, u, 1.631, s, 8.912, 0.062, oak, i)
        for (const k of [3.31, 5.23, 7.201, 9.114]) e.box(0x603e32, u, k, 0.159, s, 0.091, 0.144)
        for (const k of pair) e.box(edge, u + k * (s * 0.5 + 0.214), 6.119, 0.128, 0.194, 9.618, 0.279)
      } else for (let k = 0; k < 2; k++) pane(e, u, 1.53 + k * 5.05, s, 3.462, 0.101, ash, i + k)
    }
  })
  // Entrance rotunda. Chords and the navigation boundary share a radius.
  const x = 20,
    center = -14.23,
    r = 17.4
  const section = (a, R = r) => f.shift(x + R * Math.sin(a), center + R * Math.cos(a), -a)
  f.box(stone, x, 14.36, -5.894, 16.39, 5.874, 12.555)
  for (let i = -12; i <= 12; i++) {
    const g = section(i * 0.0385)
    g.box(stone, 0, 8.479, -0.496, 0.716, 17.21, 1.047)
    g.panel(0, 0.51, 17.29, 0.052, 0.718, wall, 0)
    g.box(basalt, 0, 0.052, -0.326, 0.723, 1.481, 0.975)
    for (const [h, d, t, col] of [
      [5.07, 0.26, 0.177, stone],
      [8.558, 0.259, 0.218, edge],
      [12.492, 0.328, 0.39, ash],
      [12.831, 0.461, 0.294, edge],
      [16.91, 0.457, 0.246, stone],
      [17.266, 0.622, 0.334, edge],
      [17.529, 0.691, 0.187, ash],
    ])
      g.box(col, 0, h, d * 0.375, 0.722, t, d)
    for (let k = 0; k < 3; k++) g.box(edge, (k - 1) * 0.219, 16.685, 0.167, 0.096, 0.228, 0.246)
  }
  for (let j = -2; j <= 2; j++) {
    const g = section(j * 0.18)
    if (j === 0) {
      door(g, 0, 0.139, 0.198, 2.302, 4.175)
      g.sign(label('ՀԱՅԱՍՏԱՆԻ ԱԶԳԱՅԻՆ ԳՐԱԴԱՐԱՆ', '#433636', '#f2d69a', 9), 0, 4.682, 0.331, 3.15, 0.397)
    } else pane(g, 0, 0.86, 1.93, 3.51, 0.18, oak, j)
    if (Math.abs(j) === 1) {
      medallion(g, 0, 6.896, 0.119, 0.942, 0x744335)
      ring(g, 0, 6.896, 0.242, 0.929, edge, 0.13, 0.11)
      for (let k = 0; k < 12; k++) g.box(0xd1a866, 0, 6.896, 0.17, 0.082, 1.527, 0.055, (PI * k) / 12, false)
      medallion(g, 0, 6.896, 0.219, 0.454, 0x7c4b44)
      medallion(g, 0, 6.896, 0.236, 0.203, edge)
    } else if (!j) {
      tablet(g, 0, 6.905, 0.164, 2.206, 1.957, ['Հ Ա Գ', 'ՏԵՐՅԱՆ 72'], '#dcc094', '#634039')
    }
    pane(g, 0, 8.943, 2.053, 2.941, 0.167, oak, 3 + j)
    arch(g, 0, 13.188, 15.412, 1.037, 0.172, stone, 0x4c565e)
    for (let k of [13.994, 14.707, 15.434]) g.box(0x503f37, 0, k, 0.233, 2.067, 0.067, 0.125)
    for (let k of pair) g.box(0x503f37, k * 0.48, 14.71, 0.246, 0.057, 2.907, 0.108)
  }
  // Round Ionic shafts on basalt plinths, with paired spiral volutes.
  for (let k of [-3, -1, 1, 3]) {
    const a = k * 0.09,
      g = section(a),
      u = x + Math.sin(a) * (r + 0.245),
      v = center + Math.cos(a) * (r + 0.245)
    g.box(ash, 0, 0.952, 0.252, 1.271, 2.011, 1.143)
    for (const [h, w, d] of [
      [0.349, 1.454, 0.214],
      [1.73, 1.343, 0.109],
      [1.919, 1.48, 0.228],
      [12.019, 1.366, 0.252],
      [12.341, 1.699, 0.317],
      [12.659, 1.888, 0.205],
    ])
      g.box(h < 2 ? basalt : stone, 0, h, 0.228, w, d, 1.37)
    cyl(stone, u, 6.998, v, 0.506, 9.782)
    for (const [h, rad, t] of [
      [2.136, 0.663, 0.199],
      [2.319, 0.59, 0.144],
      [11.268, 0.581, 0.141],
      [11.508, 0.653, 0.19],
    ])
      cyl(edge, u, h, v, rad, t)
    for (const s of pair) {
      medallion(g, s * 0.467, 11.781, 0.939, 0.215, 0x866953, 18)
      ring(g, s * 0.467, 11.781, 1.059, 0.158, stone, 0.109, 0.124, 20)
      medallion(g, s * 0.467, 11.781, 1.061, 0.073, edge, 16)
    }
  }
}
function screen(f, u, v, w, h, aSide, bSide) {
  // Each precast square has a circular aperture with a deep return. Join
  // its rim to the square by intersecting radial rays with the four sides.
  const n = 16
  function point(i, out, d) {
    const a = (tau * i) / n,
      x = Math.cos(a),
      y = Math.sin(a),
      r = out ? 0.501 / Math.max(Math.abs(x), Math.abs(y)) : 0.435
    return [u + w * (x * r - (out ? 0 : 0.049 * aSide)), v + h * (y * r - (out ? 0 : 0.051 * bSide)), d]
  }
  for (let i = 0; i < n; i++) {
    f.quad(
      [point(i, false, 0.744), point(i, true, 0.744), point(i + 1, true, 0.744), point(i + 1, false, 0.744)],
      21,
      0xd9d6c9,
    )
    f.quad(
      [
        point(i, false, 0.203),
        point(i, false, 0.744),
        point(i + 1, false, 0.744),
        point(i + 1, false, 0.203),
      ],
      21,
      i < 8 ? 0x706964 : 0xb4b1a9,
    )
  }
}
function polytechnic(f, outline, level, arch) {
  const h = teryanHeights.get(49173321),
    red = 0xd77550,
    earth = 0x8c4739,
    blond = 0xf2a879
  outline(h, red, (e, w) => {
    e.panel(0, -2, 1.39, 0.022, w, basalt, 1)
    if (!front(e)) {
      if (w > 5) {
        const n = Math.max(1, Math.round(w / 3.936))
        for (let i = 0; i < n; i++)
          for (let k = 0; k < 9; k++) {
            const x = bay(i, n, w)
            if (Math.abs(e.x) < 16 && e.z < -32 && k < 2) continue
            pane(e, x, 1.358 + 3.682 * k, Math.min(2.22, (w / n) * 0.611), 2.168, 0.12, earth, i + k)
          }
      }
      return
    }
    const columns = 9,
      span = 30 / columns
    for (const side of pair) {
      const x0 = side * 17.71
      e.panel(x0, 8.08, 30.69, 0.069, 30.14, 0x303438, 21)
      for (let j = 0; j < columns; j++) {
        const x = x0 + bay(j, columns, 30)
        pane(e, x, 5.184, 2.636, 2.432, 0.101, earth, j)
        pane(e, x, 31.093, 2.57, 2.287, 0.099, earth, j)
        e.box(red, x, 34.125, 0.204, span - 0.042, 0.96, 0.443)
        for (let k = 0; k < 6; k++) {
          const y = 8.288 + (k + 0.5) * 3.697
          e.panel(x, y - 1.696, y + 1.696, 0.122, span - 0.184, 0x688298, 6 + ((j + k) % 6))
          for (let a of pair)
            for (let b of pair) screen(e, x + span * a * 0.25, y + 0.895 * b, span * 0.5, 1.764, a, b)
          e.box(0xc5c4b8, x, y + 1.805, 0.533, span, 0.149, 0.56)
          e.box(0xcdc8bf, x - span / 2, y, 0.559, 0.115, 3.527, 0.434)
        }
      }
      e.box(earth, side * 2.357, 19.2, 0.241, 0.219, 30.114, 0.53)
      for (let j = 0; j < 8; j++) {
        const x = side * (8.76 + j * 3.23)
        e.panel(x, 1.602, 4.702, 0.046, 2.74, 0xbb563f, 0, 0.77)
        for (let s of pair) e.box(blond, x + s * 1.361, 3.114, 0.129, 0.066, 3.081, 0.174)
      }
    }
  })
  for (let i = 0; i < 7; i++) pane(f, 0, 9.187 + i * 3.609, 2.614, 1.731, 0.214, earth, i)
  f.box(red, 0, 34.498, 0.248, 5.29, 2.104, 0.61)
  f.box(earth, 0, 4.003, 0.489, 14.79, 8.027, 1.047)
  f.panel(0, 0.013, 7.91, 1.039, 14.569, red, 0)
  arch(f, 0, 0.005, 1.368, 4.566, 1.124, red, 0x292223)
  door(f, 0, 0.043, 1.181, 3.77, 3.127, 0x473431)
  for (let k = 0; k < 5; k++) {
    const r = 4.646 + 0.228 * k,
      depth = 1.129 + 0.143 * k
    for (let j = 0; j < 36; j++) {
      const p = (i, t, z) => [t * Math.cos((PI * i) / 36), 1.369 + t * Math.sin((PI * i) / 36), z]
      f.quad(
        [p(j, r, depth), p(j, r + 0.237, depth), p(j + 1, r + 0.237, depth), p(j + 1, r, depth)],
        0,
        k % 2 ? blond : red,
      )
      f.quad(
        [p(j, r, depth - 0.153), p(j, r, depth), p(j + 1, r, depth), p(j + 1, r, depth - 0.153)],
        21,
        earth,
      )
    }
    for (let s of pair) f.box(red, s * (r + 0.114), 0.59, depth - 0.157, 0.233, 1.591, 0.336)
  }
  // Basket-weave relief across the spandrels and the centre crest.
  for (const s of pair)
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 10; j++) {
        const x = s * (0.74 + i * 0.553),
          y = 2.39 + j * 0.557
        if (Math.hypot(x, y - 1.37) < 6.21) continue
        f.box((i + j) % 3 ? red : blond, x, y, 1.176, 0.658, 0.14, 0.251, (i + j) % 2 ? 0.723 : -0.723)
      }
  ring(f, 0, 7.312, 1.35, 0.476, blond, 0.112, 0.184, 24)
  for (let k = 0; k < 8; k++) f.box(earth, 0, 7.312, 1.291, 0.077, 0.841, 0.087, (PI * k) / 8, false)
  f.sign(label('Հ Ա Պ Հ   ·   IX', '#372a23', '#fbd39a', 5), 0, 3.76, 1.212, 2.858, 0.541)
}

// The district office at Teryan Street and Sayat-Nova Avenue: brown tuff piers, between them
// fields painted red, and on the corner a round tower with one more floor and a flat cone.
// Followed "Sayat Nova Avenue, Yerevan 02" to "06" (23artashes, 2019, CC BY-SA 4.0).
const officeBrown = 0xa67d60,
  officeRed = 0x99574d
function cornerDrum(f, h) {
  const [cx, cz] = [-27.8, -8.09],
    n = 16,
    R = 6.4,
    w = 2 * R * Math.tan(PI / n) + 0.02,
    crown = h + 4.5
  for (let i = 0; i < n; i++) {
    const a = (tau * i) / n,
      e = f.shift(cx - Math.sin(a) * R, cz + Math.cos(a) * R, a)
    const seen = -Math.sin(a) * -0.73 + Math.cos(a) * 0.68 > -0.3
    e.panel(0, seen ? h - 0.9 : h - 0.2, crown, 0, w, officeBrown, 34)
    e.box(0x8a6650, 0, crown - 0.3, 0.12, w + 0.1, 0.26, 0.5, 0, false)
    e.box(basalt, 0, crown + 0.02, 0.24, w + 0.2, 0.2, 0.8, 0, false)
    const [y, u] = [crown + 0.1, w / 2]
    e.quad([[-u, y, 0.6], [u, y, 0.6], [0, y + 0.9, -R], [0, y + 0.9, -R]], 21, 0x6b5a56)
    if (i % 2 === 0) e.panel(0, h + 1.5, h + 3.5, 0.03, 1.15, 0x5b4238, 49)
    if (!seen) continue
    e.panel(0, -0.4, 4.4, 0, w, 0x8f6d56, 40)
    e.panel(0, 4.4, h - 0.8, 0, w, i % 2 ? officeBrown : officeRed, i % 2 ? 34 : 36)
    e.box(0x8a6650, 0, 4.55, 0.3, w + 0.14, 0.7, 1, 0, false)
    e.box(0x8a6650, 0, h - 0.7, 0.1, w + 0.08, 0.36, 0.4, 0, false)
    if (i % 2) e.box(0xc4b39c, 0, h - 1.4, 0.14, w * 0.7, 0.8, 0.3, 0, false)
    else {
      e.panel(0, 0.9, 3.2, 0.03, 1.5, 0x5b4238, 49)
      for (const y of [5.4, 9]) e.panel(0, y, y + 2.3, 0.03, 1.9, 0x5b4238, 49)
    }
  }
}
// School, administration and university wings share the area's masonry.
// The primary face, door rhythm and courtyard returns vary with each plan.
function institution(id) {
  return (f, outline, level, arch) => {
    const school = id === 32861143,
      office = id === 32804180,
      faculty = id === 133000055,
      campus = id === 49173256,
      old = id === 49173261
    const h = teryanHeights.get(id),
      floors = campus || faculty ? 4 : 3
    const stone = school ? 0xe5b164 : office ? officeBrown : faculty ? 0xbbb4aa : old ? 0xc99076 : 0xe6b991
    const trim = school ? 0xa55640 : office ? 0x8a6650 : faculty ? 0xd4cbc1 : 0xf2c99f
    const gap = (h - 1.32) / floors
    outline(h, stone, (e, w) => {
      const main = front(e)
      const length = main ? (campus ? 19 : faculty ? 11 : school ? 7 : 15) : Math.max(1, Math.round(w / 3.82))
      const bayWidth = w / length
      e.panel(0, Math.min(level(e.x, e.z) - 0.5, -0.4), 0.717, 0.021, w, basalt, 1)
      trimRoof(e, w, h, trim)
      if (office) {
        e.panel(0, -0.4, gap + 0.4, 0.045, w, 0x8f6d56, 40)
        e.panel(0, gap + 0.4, h - 0.3, 0.026, w, officeBrown, 34)
        // Six small facets lie behind the round tower.
        if (w < 4) return
      }
      if (w < 2.019) return
      if (old) {
        // The corner closest to the construction gate has three tiers of
        // tall metal casements and a shallow railed balcony facing Teryan.
        const n = main ? 16 : Math.max(1, Math.round(w / 3.13))
        e.box(0xab7557, 0, h - 3.45, 0.15, w, 0.189, 0.39)
        e.box(0xdbad82, 0, h - 3.29, 0.2, w, 0.114, 0.505)
        for (let i = 0; i < n; i++) {
          const x = w * ((i + 0.5) / n - 0.5),
            width = (w / n) * 0.622
          for (let j = 0; j < 3; j++) {
            if (main && j === 0 && Math.abs(x) < 2.2) continue
            const bottom = 0.894 + j * 3.193
            pane(e, x, bottom, width, 2.189, 0.115, ivory, i + j)
            for (const s of pair)
              e.box(ivory, x + width * 0.254 * s, bottom + 1.092, 0.195, 0.039, 2.189, 0.035, 0, false)
          }
        }
        if (main) {
          const x = w * 0.3
          e.box(0xc89774, x, 3.828, 0.449, 7.669, 0.198, 0.927)
          e.box(0xe8c384, x, 4.649, 0.928, 7.566, 0.055, 0.067)
          for (let j = -15; j <= 15; j++)
            e.box(0x99683b, x + j * 0.245, 4.263, 0.926, 0.031, 0.76, 0.031, 0, false)
          for (const s of pair) e.box(0xbe8767, x + s * 4.503, 5.443, 0.186, 0.335, 9.813, 0.432)
        }
        return
      }
      if (school) {
        // The recessed, six-bay teaching wing sits behind the ends.
        const face = main || w > 21
        e.panel(0, -0.374, gap + 0.685, 0.043, w, 0x904b3d, 1)
        e.box(trim, 0, gap + 0.68, 0.137, w, 0.227, 0.325)
        if (face) {
          e.box(0xcd7c57, 0, gap + 0.832, 0.193, w, 0.087, 0.421)
          e.box(trim, 0, h - 0.693, 0.19, w, 0.194, 0.468)
          for (let j = 0; j <= length; j++) {
            const x = w * (j / length - 0.5)
            e.box(trim, x, gap * 2 + 0.57, 0.118, 0.354, 2 * gap - 0.31, 0.267)
            e.box(0xbb7143, x, gap * 2 + 0.57, 0.24, 0.236, 2 * gap - 0.37, 0.121)
            e.box(trim, x, h - 1.18, 0.205, 0.508, 0.317, 0.399)
          }
        }
      }
      if (office || campus) {
        e.box(trim, 0, gap + 0.467, 0.117, w, 0.184, 0.379)
        e.box(0x886854, 0, h - 0.656, 0.13, w, 0.093, 0.27)
      }
      for (let i = 0; i < length; i++) {
        const u = bay(i, length, w),
          wid = Math.min(bayWidth * (school ? 0.714 : 0.553), 2.623)
        if (office && w > 5) e.panel(u, gap + 0.7, h - 1.1, 0.07, bayWidth * 0.76, officeRed, 36)
        for (let k = 0; k < floors; k++) {
          const y = 0.72 + k * gap
          const central = main && Math.abs(u) < bayWidth * 0.47
          if (!k && central) continue
          if (!k && school) {
            // Barred rectangular lower windows, aligned below the ochre panels.
            pane(e, u, 1.031, wid * 0.869, gap - 1.176, 0.124, ivory, i)
            for (let j = -3; j <= 3; j++)
              e.box(iron, u + wid * j * 0.109, gap * 0.5 + 0.457, 0.251, 0.032, gap - 1.141, 0.038)
            for (const v of [1.27, gap + 0.061]) e.box(iron, u, v, 0.261, wid * 0.932, 0.042, 0.052)
          } else if (campus && main && k === floors - 1) {
            arch(e, u, y + 0.22, y + 2.302, 1.209, 0.205, trim, 0x52606a)
            for (let s of pair) e.box(ivory, u + s * 0.51, y + 1.427, 0.257, 0.075, 2.271, 0.123)
            for (let s of [-1, 1]) e.box(trim, u + s * 1.792, y + 1.654, 0.22, 0.234, 3.608, 0.512)
          } else {
            pane(e, u, y + 0.44, wid, gap - 1.068, 0.122, school || faculty || office ? ivory : oak, i + k)
            if (office && k > 0 && i % 4 === 1 && w > 12) {
              e.box(0xd7d2c4, u + wid * 0.588, y + 0.262, 0.367, 0.739, 0.495, 0.624)
              for (let j = -2; j < 3; j++)
                e.box(0x766b63, u + wid * 0.588 - 0.111, y + 0.264 + 0.077 * j, 0.687, 0.388, 0.041, 0.032)
            }
            if (school || faculty || office)
              for (let s of pair)
                e.box(ivory, u + s * wid * 0.285, y + gap * 0.5, 0.219, 0.074, gap - 1.082, 0.115)
            if (office && main) e.box(trim, u, y + gap - 0.51, 0.162, wid + 0.41, 0.141, 0.331)
          }
        }
        if (main && campus) {
          e.box(trim, u + bayWidth * 0.5, 9.944, 0.123, 0.221, 15.773, 0.485)
          e.box(0xd29e79, u + bayWidth * 0.5, 13.647, 0.211, 0.498, 0.292, 0.638)
        }
      }
    })
    const hDoor = school ? 2.944 : 3.29
    if (school) {
      f.box(0x865041, 0, 1.585, 0.222, 3.332, 3.26, 0.425)
      for (const s of pair) {
        f.box(trim, s * 0.765, 3.64, 0.349, 1.827, 0.151, 0.292, -s * 0.328)
        f.box(trim, s * 1.513, 1.696, 0.277, 0.28, 3.322, 0.504)
        tablet(f, s * 2.267, 2.161, 0.22, 0.52, 0.785, ['ԴՊՐՈՑ', '№ 19'], '#50301e', '#e5b657')
      }
      f.box(trim, 0, 3.337, 0.292, 3.828, 0.254, 0.527)
      for (let k = -3; k <= 3; k++) {
        const x = k * 1.212
        f.box(0x806054, x, 0.04, 6.789, 1.023, 0.076, 1.7)
        if (k === 0) continue
        for (let s of pair)
          orb(0x4a5e2d, x + Math.sign(k) * 2.614, 0.497, 1.365 + s * 0.178, 0.714, 0.958, 0.674)
      }
    }
    if (!campus)
      door(f, 0, 0.054, school ? 0.516 : 0.242, school ? 2.34 : 2.661, hDoor, school ? 0x673d31 : oak)
    if (office) {
      cornerDrum(f, h)
      f.box(basalt, 0, 3.626, 0.801, 5.372, 0.233, 1.89)
      f.sign(label('ԿԵՆՏՐՈՆ   ՎԱՐՉԱԿԱՆ   ՇՐՋԱՆ', '#564031', '#fbdc98', 11), 0, 3.683, 1.767, 5.381, 0.489)
      for (const s of pair) {
        f.box(trim, s * 2.448, 1.732, 1.413, 0.294, 3.55, 0.294)
        f.box(basalt, s * 2.448, 0.261, 1.413, 0.468, 0.539, 0.477)
      }
    } else if (campus) {
      for (let k = -1; k <= 1; k++) {
        arch(f, k * 4.32, 0.011, 2.53, 1.513, 0.197, trim, 0x393433)
        door(f, k * 4.32, 0.044, 0.238, 2.464, 2.731, 0x694432)
      }
      for (let k of [-2, -1, 1, 2]) {
        const x = k * 4.32 - Math.sign(k) * 2.168
        cyl(trim, x, 9.418, 0.359, 0.47, 10.991)
        for (let y of [4.17, 4.612, 14.784]) cyl(0xcf946e, x, y, 0.359, 0.657, 0.27)
      }
      f.sign(
        label('ՃԱՐՏԱՐԱՊԵՏՈՒԹՅԱՆ ԵՎ ՇԻՆԱՐԱՐՈՒԹՅԱՆ ՀԱՅԱՍՏԱՆԻ ԱԶԳԱՅԻՆ ՀԱՄԱԼՍԱՐԱՆ', '#ab7754', '#fff1d6', 28),
        0,
        h - 0.939,
        0.315,
        33.91,
        1.089,
      )
      cyl(iron, 0, 9.594, 1.352, 0.041, 11.62)
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 10; i++)
          f.box(
            [0xd53337, 0x2d548b, 0xe6982e][j],
            0.132 + 0.245 * i,
            14.771 - j * 0.431,
            1.349 + 0.15 * Math.sin(i * 0.713),
            0.257,
            0.439,
            0.082,
          )
    } else if (faculty) {
      f.sign(
        label('ՀԱՅԱՍՏԱՆԻ ԱԶԳԱՅԻՆ ԱԳՐԱՐԱՅԻՆ ՀԱՄԱԼՍԱՐԱՆ', '#4f5146', '#fbefd7', 16),
        0,
        3.787,
        0.316,
        10.327,
        0.634,
      )
    } else if (old) {
      f.box(0xbc9876, 0, 3.931, 0.338, 6.593, 0.173, 0.737)
      tablet(f, 2.177, 1.954, 0.216, 0.962, 0.761, ['ՀԱՊՀ', 'I'], '#e8c59b', '#514439')
    }
  }
}
export const teryanModels = [
  [523264552, citadel, citadelCentre],
  [32804201, children, childrenLibrary],
  [133000049, national, nationalLibrary],
  [49173321, ninth, polytechnic],
  ...[
    [32804180, district],
    [32861143, aghbalyan],
    [133000055, agrarian],
    [49173256, architects],
    [49173261, chemistry],
  ].map(([id, f]) => [id, f, institution(id)]),
]

// Two mapped outlines interlock. The tower steps back from the shops
// and the cylindrical stair at the junction. Window frames are chamfered
// on the upper floors, with narrow alternating brick fins at the crown.
function citadelCentre(f, outline, level) {
  const red = 0xc16a4a,
    dark = 0x69382d,
    stone = 0xf4e3c9,
    glass = 0x392e2c
  outline(10.5, red, (e, w) => {
    if (w < 3.1) return
    const floor = level(e.x, e.z)
    const south = front(e, 2.25),
      east = Math.sin(e.dir) < -0.995 && e.x > 2
    const shop = south || east
    const n = Math.max(1, Math.round(w / 3.15))
    const bayWidth = w / n
    e.panel(0, floor - 0.52, 4.52, 0.038, w, shop ? 0x413c3a : 0x816256, 21)
    for (let i = 0; i < n; i++) {
      const x = bay(i, n, w),
        y = level(...e.point(x, 0))
      const entrance = shop && i === Math.floor(n / 2)
      if (entrance)
        door(e, x, y + 0.12, 0.157, Math.min(2.28, bayWidth * 0.77), Math.min(3.46, 4.12 - y), iron)
      else {
        e.panel(x, y + 0.27, 4.084, 0.106, bayWidth - 0.218, 0xffe6c5, shop ? 12 + (i % 9) : 7, 0.714)
        e.box(iron, x, 2.08 + y * 0.5, 0.152, 0.067, 4.02 - y, 0.093)
      }
      e.box(iron, x - bayWidth * 0.5, 2.032 + y * 0.5, 0.14, 0.183, 4.824 - y, 0.262)
    }
    e.box(dark, 0, 4.634, 0.197, w, 0.415, 0.61)
    e.box(0xe9caa8, 0, 4.391, 0.511, w, 0.051, 0.072)
    if (!shop) return
    const panels = Math.max(1, Math.round(w / 10))
    for (let i = 0; i < panels; i++) {
      const width = w / panels,
        x = bay(i, panels, w)
      e.box(red, x, 7.691, 0.312, width - 0.277, 5.694, 0.741)
      e.panel(x, 4.84, 10.536, 0.697, width - 0.278, 0xe5af8e, 0)
      e.box(0x804932, x, 10.56, 0.418, width - 0.261, 0.102, 0.638)
    }
    if (south) e.sign(label('Ucom', '#708d27', '#fffceb', 5.3), 1.717, 3.877, 0.344, 5.47, 0.857)
    if (east && Math.abs(e.x - 5.55) < 0.35)
      e.sign(label('ԱՅ ՄԱՅԿԱ', '#272428', '#ffeed1', 6), -3.04, 3.864, 0.349, 4.997, 0.784)
  })
  const radius = 4.035
  // Wrap the tuff courses around the red corner drum.
  for (let j = 0; j < 48; j++) {
    const a = (tau * j) / 48
    const g = f.shift(radius * Math.sin(a), radius * Math.cos(a), -a)
    g.panel(0, -1, 16.3, 0, 0.537, 0xe6b091, 0)
    g.box(dark, 0, 16.338, -0.061, 0.541, 0.108, 0.224)
  }
  cyl(red, 0, 16.28, 0, radius, 0.055)
  for (const [g, words] of [
    [f.shift(-8.761, 2.36), 'CITADEL'],
    [f.shift(2.477, -8.84, -PI / 2), 'ՑԻՏԱԴԵԼ'],
  ]) {
    g.box(red, 0, 9.353, 0.616, 9.677, 9.426, 1.127)
    g.panel(0, 4.669, 14.06, 1.186, 9.672, 0xeab493, 0)
    g.sign(label(words, '#00000000', '#483c36', 4.4), 0, 12.648, 1.237, 9.304, 2.121)
    g.sign(label('BUSINESS CENTER', '#00000000', '#3d3028', 11), 0, 11.658, 1.243, 7.914, 0.694)
  }
  outline(
    34.7,
    stone,
    (e, w) => {
      const count = Math.max(1, Math.round(w / 3.31)),
        step = w / count
      e.panel(0, -1.35, 11.854, 0.026, w, red, 0)
      e.panel(0, 11.855, 30.745, 0.045, w, stone, 1)
      e.panel(0, 30.748, 34.827, 0.051, w, red, 0)
      e.box(0x724839, 0, 34.84, 0.067, w, 0.14, 0.51)
      for (let j = 0; j < count; j++) {
        const x = bay(j, count, w),
          l = step * 0.607
        e.box(stone, x - step * 0.5, 21.326, 0.13, 0.212, 18.81, 0.391)
        for (let k = 0; k < 6; k++) {
          const y = 12.314 + 3.116 * k,
            b = 1.978
          e.panel(x, y, y + b, 0.108, l, 0x967a69, 7 + ((j + k) % 4), 0.638)
          for (let s of pair) {
            e.box(glass, x + l * 0.447 * s, y + b / 2, 0.182, 0.118, b, 0.127)
            for (let t of pair)
              e.box(
                stone,
                x + l * 0.47 * s,
                y + b / 2 + 0.939 * t,
                0.253,
                0.675,
                0.392,
                0.103,
                -s * t * 0.772,
              )
          }
          e.box(dark, x, y + b / 2, 0.213, l * 0.183, b + 0.133, 0.176)
        }
        e.box(red, x - step * 0.499, 32.558, 0.263, 0.408, 4.517, 0.678)
        pane(e, x, 31.029, step * 0.683, 2.379, 0.162, dark, j)
        e.box(red, x, 33.828, 0.374, step - 0.34, 1.03, 0.53)
      }
    },
    523264553,
  )
  for (let i = -1; i <= 1; i++)
    for (let side of pair) {
      const x = -20 + i * 1.1
      cyl(iron, x, 38.1, -24 + side * 0.78, 0.083, 7.4)
      if (i === 0)
        for (let k = 0; k < 7; k++)
          for (let r of pair) f.box(0x8c8074, x, 35.04 + k, -24 + side * 0.78, 2.37, 0.065, 0.081, r * 0.424)
    }
  for (let i of pair) f.box(0xc6c2b7, -20 + i * 1.236, 40.284, -23.14, 0.402, 2.399, 0.222)
}
