// Verin Antarayin. Origins are the centres of the individual map edges.
// Projecting details stay in the existing wall batch, including the vault.
import { band, casement, ledge, row, sides, iron } from './amiryanStone.js'
import { ac } from './amiryanWest.js'

const pink = 0xe4bdae,
  basalt = 0x685f59,
  buff = 0xf6d5ab,
  bronze = 0x553631,
  coal = 0x282426
function rail(f, x, y, d, w, depth, n = 3) {
  const foot = y + 0.06
  for (let i = 0; i <= n; i++) band(f, x + w * (i / n - 0.5), y + 0.476, d, 0.054, 0.965, coal)
  for (const u of [0.11, 0.34, 0.57, 0.8, 0.966]) {
    const h = u > 0.91 ? 0.069 : 0.031
    band(f, x, foot + u, d + 0.015, w + 0.049, h, iron)
    for (const s of sides) {
      const a = x + (w * s) / 2
      f.quad(
        [
          [a, foot + u, d],
          [a, foot + u, d - depth],
          [a, foot + u + h, d - depth],
          [a, foot + u + h, d],
        ],
        21,
        iron,
      )
    }
  }
}
function head(f, x, y, r, rise, d, paint, depth) {
  const point = (j, z) => [x - r * Math.cos((j * Math.PI) / 20), y + rise * Math.sin((j * Math.PI) / 20), z]
  for (let i = 0; i < 20; i++) {
    const a = point(i, d),
      b = point(i + 1, d),
      p = point(i, d - depth),
      q = point(i + 1, d - depth)
    f.quad([a, b, q, p], 1, paint, null, 0.41 - 0.13 * Math.sin((i * Math.PI) / 20))
    f.quad([a, b, [b[0], y + rise + 0.03, d], [a[0], y + rise + 0.03, d]], 1, paint)
  }
}
function terrace(b, k, f, w, h, g) {
  if (k === 3) {
    f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.25, h, 0.096, w, pink, 1)
    ledge(f, 0, h - 0.035, 0.155, w, 0.123, 0.15, 0x966f65)
    return
  }
  // The street end of this elevation is solid rosy tuff. The gallery
  // continues below the landing, where it becomes visible down the slope.
  const end = w / 2,
    span = 15.8,
    mid = end - span / 2,
    edge = end - span
  const lo = -0.43,
    spring = 0.18,
    radius = 4.47,
    d = 1.22
  const left = (edge - end) * 0.5,
    run = w - span
  f.panel(0, Math.min(g(-end), g(end)) - 0.49, h, 0.028, w, pink, 1)
  f.panel(mid, lo, h, 0.048, span, 0x8f675d, 1, 0.76)
  f.panel(mid, lo - 0.05, lo + 0.16, 0.068, radius * 2, basalt, 1)
  for (const s of sides) {
    const width = span / 2 - radius
    ledge(f, mid + s * (radius + width / 2), h / 2 - 1.8, d, width, h + 3.6, d - 0.03, pink, 1)
  }
  head(f, mid, spring, radius, 3.83, d, pink, d - 0.061)
  f.panel(mid, spring + 3.86, h, d, radius * 2, pink, 1)
  ledge(f, mid, h - 0.035, d + 0.056, span + 0.071, 0.123, d + 0.048, 0x966f65)
  // Paved apron with a short return at the high end.
  ledge(f, mid, lo - 0.154, 2.68, span, 0.31, 2.67, 0xc5aca0, 27.2)
  band(f, mid, lo - 0.049, 2.695, span, 0.034, basalt)
  rail(f, mid - 0.83, lo, 2.64, span - 1.83, 1.37, 9)
  f.panel(left, lo, h - 1.28, 0.058, run, 0x313a42, 21)
  row(
    6,
    run,
    (x, i) => {
      for (const y of [lo + 0.19, 2.89])
        f.panel(x, y, y + 2.786, 0.089, run / 6 - 0.16, 0x687882, 6 + i, 0.65)
      ledge(f, x + run / 12, 2.76, 0.613, 0.27, 6.467, 0.6, pink, 1)
      if (g(x) < lo - 0.21) ledge(f, x, lo - 0.18, 0.68, run / 6, 0.38, 0.7, 0xad8274, 1)
    },
    left,
  )
  ledge(f, left, h - 0.692, 0.712, run, 1.384, 0.69, pink, 1)
  ledge(f, left, lo - 0.213, 1.774, run, 0.41, 1.76, 0xcb9783, 1)
  rail(f, left, lo, 1.73, run, 0.9, 11)
}
function grid(f, x, y, w, h, d, seed, bars = 3) {
  f.panel(x, y - 0.052, y + h + 0.07, d, w + 0.112, bronze, 21)
  f.panel(x, y, y + h, d + 0.014, w, 0xb8c8d1, 6 + (seed % 6), 0.96)
  for (let i = 1; i < bars; i++) band(f, x + w * (i / bars - 0.5), y + h / 2, d + 0.038, 0.063, h, bronze)
  band(f, x, y + h * 0.71, d + 0.054, w, 0.062, bronze)
}
function amber(b, k, f, w, h, g, busy) {
  const bottom = Math.min(g(-w / 2), g(w / 2)) - 0.47,
    step = (h - 0.9) / 4
  f.panel(0, bottom, h, 0.044, w, buff, 1)
  f.panel(0, bottom, 0.32, 0.061, w, 0xc7bcb3, 27.18)
  ledge(f, 0, h - 0.29, 0.311, w + 0.037, 0.31, 0.29, 0xc79976, 1)
  ledge(f, 0, h - 0.047, 0.404, w + 0.045, 0.111, 0.39, 0x795847)
  if (k === 3) {
    if (!busy(0, 1.32)) grid(f, 0, g(0) - 0.07, 2.21, 1.73, 0.135, 1)
    for (let j = 0; j < 4; j++) {
      const y = 0.51 + j * step,
        r = w * 0.34
      grid(f, 0, y, 2 * r, 2.43, 0.119, j)
      if (j === 3) {
        f.panel(0, y + 2.35, y + 3.04, 0.128, 2 * r + 0.06, 0x4d4140, 21)
        head(f, 0, y + 2.48, r, 0.536, 0.256, buff, 0.107)
        for (const s of sides) band(f, (s * r) / 3, y + 2.698, 0.157, 0.072, 0.456, bronze)
      }
      ledge(f, 0, y - 0.104, 0.284, 2 * r + 0.35, 0.17, 0.261, 0x946f5a)
      for (const v of [0.147, 0.427, 0.706]) band(f, 0, y + v, 0.28, 2 * r, 0.037, iron)
    }
    for (const s of sides)
      ledge(f, s * (w * 0.5 - 0.179), h * 0.49, 0.348, 0.282, h * 0.97, 0.31, 0xeac8a4, 1)
  } else if (k === 5 || k === 6) {
    for (let i = 0; i < 4; i++) {
      const y = 0.34 + i * step
      grid(f, 0, y, w - 0.22, 2.46, 0.089, i + 2, 2)
      if (k === 6) {
        ledge(f, 0, y - 0.124, 1.48, w + 0.104, 0.259, 1.49, buff, 1)
        rail(f, 0, y, 1.443, w - 0.042, 1.357, 2)
      }
    }
    rail(f, 0, h, 0.19, w, 0.18, 2)
  } else if (k === 7) {
    const x = w * 0.319
    for (let i = 0; i < 4; i++) {
      const y = 0.391 + i * step
      grid(f, x, y + 0.368, 2.55, 1.746, 0.145, i + 1)
      if (i === 0) continue
      ledge(f, x, y - 0.136, 0.979, 3.87, 0.29, 0.974, buff, 1)
      ledge(f, x, y + 0.356, 0.969, 3.865, 0.67, 0.243, 0xcda587, 1)
      rail(f, x, y + 0.059, 0.922, 3.666, 0.863, 4)
    }
    ledge(f, 0, h * 0.521, 0.165, 0.133, h * 0.962, 0.141, basalt)
    rail(f, x, h, 0.269, 3.774, 0.25, 3)
  } else {
    row(k === 0 ? 1 : 3, w, (x, i) => {
      const dx = k === 0 ? 0 : 0.57
      if (k === 15) grid(f, x - 0.922, 0.42, 1.06, h - 1.26, 0.113, i, 2)
      const base = Math.max(g(x) + 2.92, 0.258)
      ledge(f, x + dx, (base + h - 0.383) / 2, 0.838, 1.824, h - 0.383 - base, 0.809, 0xcb987c, 1)
      ledge(f, x + dx, h - 0.333, 0.883, 1.985, 0.228, 0.827, 0xb78d73, 1)
      if (k === 0 || i > 0) ac(f, x + dx + 0.167, k === 0 ? h - 2.988 : 3.111 + i * 1.812, 1.212)
      if (!busy(x, 1.27))
        grid(f, x, g(x) - 0.11, k === 0 ? 1.574 : 2.537, base - g(x) - 0.08, 0.159, i + 2, 2)
    })
  }
}

// The one-storey house shows its short gable to the street. Retain the
// older roof colour underneath, but follow the visible pitch and dark verge.
function gabledHouse(b, k, f, w, h, g) {
  const white = 0xfff6ee,
    metal = 0x322d30
  const base = Math.min(g(w / 2), g(-w / 2)) - 0.21
  f.panel(0, base, h, 0.047, w, white, 27.4)
  f.panel(0, base, 0.217, 0.076, w, basalt, 27.17)
  if (k === 0 || k === 2) {
    ledge(f, 0, h - 0.056, 0.249, w + 0.19, 0.21, 0.248, metal)
    if (k === 0) {
      row(3, w * 0.83, (x, i) => casement(f, x, 0.77, 1.34, 2.22, 0.107, i, coal))
      ledge(f, w * 0.217, h - 0.524, 1.11, w * 0.556, 0.168, 1.11, white, 27.4)
    }
    return
  }
  const peak = h + 2.14
  for (const s of sides) {
    const end = s * (w * 0.5 + 0.246)
    f.quad(
      [
        [0, h - 0.02, 0.049],
        [(s * w) / 2, h - 0.02, 0.049],
        [(s * w) / 2, h + 0.162, 0.049],
        [0, peak, 0.049],
      ],
      1,
      white,
    )
    f.quad(
      [
        [0, peak, 0.26],
        [end, h, 0.26],
        [end, h - 0.223, 0.26],
        [0, peak - 0.223, 0.26],
      ],
      21,
      metal,
    )
    if (k === 1) {
      f.quad(
        [
          [0, peak, 0.27],
          [end, h, 0.27],
          [end, h, -14.99],
          [0, peak, -14.99],
        ],
        25,
        0x7b8084,
      )
      f.quad(
        [
          [0, peak - 0.187, 0.257],
          [end, h - 0.187, 0.257],
          [end, h - 0.187, -0.068],
          [0, peak - 0.187, -0.068],
        ],
        21,
        metal,
      )
    }
    ledge(f, (w / 2 - 0.139) * s, h * 0.491, 0.163, 0.314, h, 0.162, metal)
  }
  if (k !== 1) return
  function tall(x, y, l, height, bars) {
    f.panel(x, y - 0.134, y + height + 0.102, 0.125, l + 0.17, coal, 21)
    f.panel(x, y, y + height, 0.152, l, 0x8e9fab, 10, 0.61)
    row(bars, l, (u) => band(f, u, y + height / 2, 0.184, 0.071, height, coal), x)
    ledge(f, x, y - 0.105, 0.392, l + 0.291, 0.15, 0.345, coal)
    rail(f, x, y, 0.362, l + 0.148, 0.202, 3)
  }
  tall(0, 3.866, 0.921, 1.362, 3)
  tall(1.28, 0.991, 1.31, 2.35, 3)
  grid(f, -1.37, 0.37, 0.883, 0.866, 0.103, 4, 2)
  for (const x of [0.132, 2.474]) {
    band(f, x, 2.873, 0.26, 0.132, 0.588, coal)
    band(f, x, 2.87, 0.28, 0.084, 0.26, 0xf4cd81)
  }
  // Stepped garden wall and black pedestrian gate. Clear of the road.
  const z = 1.54
  for (let j = 0; j < 3; j++) {
    const x = ((j - 1) * w) / 3,
      y = 1.082 + j * 0.19
    ledge(f, x, (base + y) / 2, z, w / 3, y - base, 0.288, white, 27.4)
    ledge(f, x, y, z + 0.04, w / 3 + 0.06, 0.111, 0.369, basalt)
    for (let i = 0; i < 4; i++) band(f, x, y - 0.34 * (i + 1), z + 0.01, w / 3, 0.014, 0xaaa397)
  }
  const x = -w / 2 + 0.24
  ledge(f, x, 0.582, z + 0.119, 0.492, 2.56, 0.541, white, 27.4)
  ledge(f, x, 1.907, z + 0.16, 0.562, 0.123, 0.614, basalt)
  ledge(f, x + 1.139, 0.606, z + 0.192, 1.723, 2.182, 0.168, coal)
  row(12, 1.658, (u) => band(f, u, 0.616, z + 0.211, 0.029, 2.04, 0x4a4346), x + 1.139)
  band(f, x + 1.82, 1.12, z + 0.241, 0.066, 0.426, 0xbd9a58)
}

// Saranlanj side of the 144 group. The tall return and the road front
// are visible from different panoramas on opposite sides of the viaduct.
const limestone = 0xe8d5ba,
  red = 0xc98068
function skin(f, w, h, g, tone, plinth) {
  const low = Math.min(g(-w / 2), g(w / 2)) - 0.39
  f.panel(0, low, h, 0.046, w, tone, 27.31)
  f.panel(0, low, plinth, 0.069, w, 0x786866, 27.16)
  ledge(f, 0, plinth, 0.227, w, 0.17, 0.21, 0x988274)
  ledge(f, 0, h - 0.111, 0.292, w + 0.094, 0.218, 0.281, 0x896c60)
}
function goldPane(f, x, y, z, w, h, seed) {
  f.panel(x, y, y + h, z, w, 0x75533a, 21)
  f.panel(x, y + 0.059, y + h - 0.063, z + 0.021, w - 0.121, 0xffce77, 28, 0.97)
  band(f, x, y + h / 2, z + 0.047, 0.042, h, 0x865931)
  if (seed % 2 === 1) band(f, x, y + h * 0.773, z + 0.046, w, 0.049, 0x795036)
}
function mirrorCorner(b, k, f, w, h, g, busy) {
  skin(f, w, h, g, limestone, 1.318)
  if (k === 2) {
    // Vertical ribbon, sheltered high balcony, indented bronze mirror.
    for (let i = 0; i < 5; i++) goldPane(f, -2.06, 1.59 + i * 2.98, 0.131, 2.353, 2.81, i)
    for (let i = 0; i < 3; i++) goldPane(f, 5.042 + (i - 1) * 3.764, 1.62, 0.153, 2.799, 2.821, 1)
    const x = 5.014,
      y = 4.775
    f.panel(x, y, 15.162, 0.079, 9.47, 0x635344, 27.17)
    for (const s of sides) ledge(f, x + s * 5.279, 10.171, 1.371, 1.418, 11.573, 1.343, limestone, 27.32)
    ledge(f, x, 15.677, 1.427, 11.948, 1.479, 1.376, limestone, 27.33)
    ledge(f, x, 4.645, 1.462, 11.94, 0.413, 1.4, limestone, 27.29)
    for (let j = 0; j < 3; j++) {
      goldPane(f, x + 1.01, 4.854 + j * 3.364, 0.18, 3.707, 3.328, 0)
      goldPane(f, x - 2.412, 4.854 + j * 3.364, 0.174, 2.767, 3.328, 1)
    }
    for (const t of [4.911, 11.714]) {
      ledge(f, x - 2.207, t, 1.128, 4.71, 0.188, 1.126, 0xb9a087)
      f.panel(x - 2.207, t + 0.088, t + 0.887, 1.113, 4.527, 0x9faeaa, 28, 0.85)
      band(f, x - 2.207, t + 0.889, 1.166, 4.559, 0.08, iron)
    }
    for (const u of [-2.09, 2.74, 8.73]) {
      ledge(f, u, h + 0.376, 0.082, 1.386, 0.75, 1.042, 0xc7a579, 27.28)
      ledge(f, u, h + 0.8, 0.179, 1.615, 0.16, 1.251, bronze)
    }
    ledge(f, -w * 0.307, 3.975, 1.713, w * 0.37, 0.268, 1.68, 0x5e625b)
  } else if (k === 12 || k === 14) {
    const x = k === 12 ? -w * 0.308 : w * 0.311
    for (let i = 0; i < 5; i++) goldPane(f, x, 1.56 + i * 2.991, 0.124, 1.994, 2.842, i + 1)
    if (k === 14)
      for (let i = 1; i < 5; i++) {
        const y = 1.47 + i * 2.97
        grid(f, -0.893, y, 2.67, 2.42, 0.135, i)
        ledge(f, -0.893, y - 0.109, 0.934, 3.57, 0.225, 0.903, limestone, 27.25)
        f.panel(-0.893, y, y + 0.853, 0.951, 3.499, 0x9dbfa1, 28)
        band(f, -0.893, y + 0.875, 0.977, 3.54, 0.07, iron)
      }
  } else {
    for (let i = 0; i < 5; i++) goldPane(f, 0, 1.55 + i * 2.992, 0.127, Math.min(1.36, w * 0.613), 2.824, i)
  }
  row(Math.max(1, Math.floor(w / 3.21)), w, (x, i) => {
    const y = g(x)
    if (y < 0.224 && !busy(x, 1.4)) grid(f, x, y - 0.06, Math.min(w * 0.79, 2.814), 1.195 - y, 0.122, i)
  })
}
function ridgeArch(f, x, y, r, rise, d) {
  const pts = (a, t) => [x + (r + t) * Math.cos(a), y + (rise + t) * Math.sin(a), d]
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 12,
      b = ((i + 1) * Math.PI) / 12,
      p = pts(a, 0),
      q = pts(b, 0)
    f.quad([p, q, [q[0], y, d], [p[0], y, d]], 21, 0x425467)
    f.quad([p, q, pts(b, 0.269), pts(a, 0.269)], 1, red)
  }
  for (const s of sides) band(f, x + s * r * 0.36, y + rise * 0.456, d + 0.035, 0.088, rise * 0.912, bronze)
}
function oxblood(b, k, f, w, h, g, busy) {
  if (k !== 10) {
    skin(f, w, h, g, red, 0.72)
    row(Math.round(w / 3.87), w, (x, i) => {
      for (let j = 0; j < 5; j++) casement(f, x, 1.023 + j * 3.087, 1.691, 1.999, 0.101, j + i, bronze)
    })
    return
  }
  skin(f, w, h, g, red, 2.169)
  const x0 = 0.63
  ledge(f, x0, h * 0.562, 0.378, 4.634, h * 0.865, 0.326, 0xa56454, 1)
  for (const s of sides) {
    const x = s * 6.414
    ledge(f, x, 2.31, 0.898, 10.418, 0.259, 0.844, 0x8a7568)
    ledge(f, x, 4.953, 0.952, 10.566, 0.222, 0.95, 0x5c4740)
    row(9, 10.38, (u, i) => grid(f, u, 2.745, 0.979, 1.949, 0.752, i, 1), x)
    row(34, 10.32, (u) => band(f, u, 2.353, 0.934, 0.084, 0.955, 0xa2998b), x)
    band(f, x, 2.899, 0.941, 10.502, 0.187, 0xb3a18d)
    if (!busy(x, 1.229)) grid(f, x, g(x) + 0.389, 1.226, 0.749, 0.12, 0, 2)
  }
  for (const [i, x] of [-10.011, -6.621, -3.104, 2.453, 5.144, 8.061].entries()) {
    for (let j = 0; j < 3; j++) {
      const y = 5.616 + j * 3.31,
        z = i === 3 ? 0.448 : 0.122
      grid(f, x, y, 1.755, 2.026, z, i + j, 2)
      band(f, x, y + 2.147, z + 0.04, 0.416, 0.237, 0xe7c6a0)
      if ((i === 4 && j === 1) || (i === 2 && j === 2)) ac(f, x + 1.298, y + 0.342)
    }
  }
  for (let i = 0; i < 3; i++) {
    const y = 5.173 + i * 3.303
    grid(f, 10.599, y, 1.733, 2.41, 0.119, i, 2)
    ledge(f, 10.599, y - 0.133, 0.99, 2.426, 0.269, 0.97, buff, 1)
    rail(f, 10.599, y, 0.953, 2.299, 0.865, 2)
  }
  for (const x of [-6.18, 4.99]) ridgeArch(f, x, h - 0.659, 2.028, 1.467, 0.505)
  ledge(f, x0, 9.41, 0.663, 0.388, 14.311, 0.4, 0x8f493e)
  // Red vertical flue, capped above the adjoining roof.
  ledge(f, 4.138, 10.85, 1.151, 0.441, 12.48, 0.449, 0xbf422a)
  ledge(f, 4.138, 17.107, 1.23, 0.544, 0.278, 0.627, iron)
  if (!busy(0, 1.35)) {
    ledge(f, 0, 2.81, 0.81, 2.489, 0.243, 0.798, basalt)
    f.panel(0, g(0) - 0.063, 2.608, 0.562, 2.156, 0xe6d6b9, 21)
    band(f, 0, 1.274, 0.618, 0.065, 2.46, 0x9d805e)
    for (const s of sides) band(f, s * 0.417, 1.792, 0.606, 0.38, 0.64, coal)
  }
}
function staggered(b, k, f, w, h, g, busy) {
  const stone = k === 6 ? 0xe7d3ac : k === 8 ? 0xd9bfad : 0xf4e4d3
  skin(f, w, h, g, stone, 1.03)
  if (k === 7 || k === 9) {
    for (let j = 0; j < 6; j++) grid(f, 0, 3.94 + j * 3.14, 1.21, 1.955, 0.132, j, 2)
    return
  }
  const n = k === 8 ? 6 : 4
  row(n, w, (x, i) => {
    if (!busy(x, 1.471)) grid(f, x, g(x), 2.435, 2.847 - g(x), 0.123, i)
    for (let j = 0; j < 6; j++) {
      const y = 3.48 + j * 3.176
      if (k === 6 && i === 0) {
        const closed = j === 1 || j === 4
        ledge(f, x, y - 0.113, 1.139, w / n, 0.219, 1.09, stone, 27.26)
        grid(f, x, y, 3.158, closed ? 2.872 : 2.524, closed ? 1.018 : 0.089, i + j, 4)
        if (!closed) {
          f.panel(x, y, y + 0.773, 1.122, 3.21, 0xb1c4b5, 28)
          band(f, x, y + 0.822, 1.151, 3.264, 0.065, iron)
        }
      } else {
        const returnBay = k === 8 && i === 0
        if (returnBay) ledge(f, x, y + 1.339, 0.691, 3.003, 3.187, 0.662, 0xc4aa8e, 27.28)
        casement(
          f,
          x,
          y + 0.296,
          i % 3 === 1 ? 1.14 : 2.118,
          1.912,
          returnBay ? 0.726 : 0.136,
          i + j,
          0xac9783,
          0xa8b5c2,
        )
      }
    }
  })
  if (k === 6) {
    ledge(f, -w * 0.482, h * 0.562, 1.21, 0.439, h * 0.901, 0.537, 0xab4042)
    ledge(f, -w * 0.219, 3.044, 0.555, w * 0.567, 0.61, 0.547, 0x933937)
  }
  if (k === 10) {
    for (const s of sides) {
      const point = (width, y, z) => [s * width, y, z]
      f.quad(
        [
          point(0, h - 0.16, 0.376),
          point(w / 2, h - 0.16, 0.376),
          point(w / 2, h, 0.376),
          point(0, h + 2.953, 0.376),
        ],
        27.31,
        stone,
      )
      f.quad(
        [
          point(0, h + 2.953, 0.376),
          point(w / 2, h, 0.376),
          point(w / 2, h, -0.619),
          point(0, h + 2.953, -0.619),
        ],
        21,
        0x755351,
      )
    }
    ridgeArch(f, 0, h - 0.28, 1.479, 1.437, 0.427)
  }
}
function narrowEnd(b, k, f, w, h, g, busy) {
  const side = k === 7
  skin(f, w, h, g, 0xe3c6ae, 1.118)
  const n = side ? 6 : 3
  row(n, w, (x, i) => {
    for (let j = 0; j < 7; j++) {
      const y = 1.185 + j * 2.992
      if (j === 0 && busy(x, 1.44)) continue
      if (side && i === 2) {
        const closed = j === 3 || j === 6
        grid(f, x, y, 2.893, 2.449, closed ? 0.818 : 0.108, i + j)
        ledge(f, x, y - 0.085, 0.961, 3.56, 0.252, 0.936, 0xd0ad94, 1)
        if (!closed) rail(f, x, y, 0.918, 3.357, 0.819)
      } else casement(f, x, y + 0.184, 1.971, 1.717, 0.122, i * 3 + j, 0x916451)
      if (side && ((i === 1 && j === 3) || (i === 4 && j === 4))) ac(f, x + 1.381, y + 0.284)
    }
  })
  if (side) for (const s of sides) ledge(f, s * (w / 2 - 0.193), h / 2, 0.341, 0.348, h, 0.321, 0xa57762, 1)
}

// Approximate planting in the terrace rail, private gardens and the short
// row of clipped trees along the road. No GPS claim for individual trunks.
export const upperLaneTrees = [
  [-22.83, -887.66, 6.1],
  [-22.29, -893.36, 7.23],
  [-21.61, -900.74, 7.86],
  [-12.78, -972.19, 4.44],
  [-11.2, -982.62, 7.18],
  [-21.22, -971.97, 4.25],
  [-29.62, -1058.79, 3.4],
  [-24.38, -1058.7, 3.02],
  [-28.53, -1087.19, 4.53],
  [-34.35, -1089.99, 4.66],
  [-41.72, -1093.54, 4.83],
  [-47.24, -1096.2, 4.76],
  [-53.59, -1104.03, 4.27],
  [-62.2, -1111.84, 4.55],
  [-68.45, -1114.79, 4.6],
  [-74.37, -1117.58, 4.9],
  [-82.07, -1115.17, 4.66],
  [-88.68, -1118.27, 4.2],
  [-102.04, -1114.47, 5.69],
  [-97.68, -1123.72, 4.7],
  [-95.41, -1128.53, 4.4],
]

export function upperLaneStudy(b, k) {
  if (b.id === 472305809 && [0, 2, 4, 7, 11, 12, 14].includes(k)) return mirrorCorner
  if (b.id === 472305808 && [9, 10].includes(k)) return oxblood
  if (b.id === 472305807 && [6, 7, 8, 9, 10].includes(k)) return staggered
  if (b.id === 168053422 && [5, 7, 8, 9].includes(k)) return narrowEnd
  if (b.id === 381615254 && (k === 2 || k === 3)) return terrace
  if (b.id === 412847379 && [0, 3, 5, 6, 7, 15].includes(k)) return amber
  if (b.id === 463868259) return gabledHouse
  return null
}
