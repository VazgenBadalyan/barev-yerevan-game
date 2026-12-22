// Mapped wall indices in the two little courts off Saryan. See SARYAN.md.
// Only the end of No. 6 and its low neighbour are visible from the panorama.
// The private-side joinery and window layouts are interpretations.
import { band, casement, ledge, row, sides, iron, linen } from './amiryanStone.js'
import { ac } from './amiryanWest.js'

const teal = 0x365954,
  walnut = 0x653a25,
  zinc = 0x777371,
  cream = 0xf1ce94

// A small original mountain town in paint, across the end wall, interrupted
// by real windows. Coordinates are relative to the clear wall above the café.
export function paintedEnd(f, w, h) {
  const base = 3.51,
    height = h - base
  f.panel(0, 0, h, 0.034, w, 0xf3ad4b, 21)
  let layer = 0.045
  function paint(tone, l, b, r, t, bl = b, tr = t) {
    layer += 0.0014
    const p = (u, v) => [(u - 0.5) * w, base + v * height, layer]
    f.quad([p(l, b), p(r, bl), p(r, tr), p(l, t)], 21, tone)
  }
  paint(0x58b8ce, 0, 0.7, 1, 1)
  paint(0x787bbe, 0.25, 0.56, 0.83, 0.99, 0.61, 0.72)
  paint(0x397bb1, 0.57, 0.61, 1, 0.82, 0.58, 0.95)
  paint(0xe2859f, 0.17, 0.54, 0.71, 0.81, 0.52, 0.66)
  paint(0x2a9974, 0, 0.26, 0.58, 0.95, 0.41, 0.53)
  paint(0xc6c53d, 0, 0.23, 0.49, 0.74, 0.2, 0.45)
  paint(0x46a951, 0.16, 0.03, 0.55, 0.71, 0.02, 0.42)
  paint(0xdb4146, 0, 0, 0.28, 0.79, 0, 0.51)
  paint(0x50284a, 0, 0, 0.25, 0.21, 0, 0.03)
  paint(0x167597, 0.28, 0, 0.79, 0.1, 0, 0.71)
  paint(0x3156a2, 0.49, 0, 0.74, 0.39, 0, 0.7)
  for (let i = 0; i < 12; i++) {
    const y = 0.016 + i * 0.038,
      x = 0.315 + i * 0.025
    paint(i % 2 ? 0x85c4de : 0x81d3de, x, y, x + 0.238 - i * 0.015, y + 0.019, y + 0.016, y + 0.03)
  }
  const house = (x, y, width, high, tone) => {
    const peak = x + width * 0.69
    paint(tone, x, y, x + width, y + high, y - 0.046, y + high - 0.05)
    paint(0xe27522, peak, y - 0.035, x + width, y + high - 0.015, y - 0.046, y + high - 0.05)
    paint(0xab333a, x, y + high, peak, y + high + 0.034, y + high - 0.018, y + high + 0.096)
    paint(0xc0442d, peak, y + high - 0.018, x + width, y + high + 0.096, y + high - 0.059, y + high - 0.024)
    for (let j = 0; j < 3; j++) {
      const a = x + width * (0.09 + 0.2 * j),
        b = y + high - 0.067 - j * 0.005
      paint(j === 1 ? 0xa23926 : 0x8d5227, a, b, a + width * 0.095, b + 0.051, b - 0.005, b + 0.044)
    }
  }
  house(0, 0.55, 0.227, 0.353, 0xffcb38)
  house(0.68, 0.56, 0.32, 0.244, 0xf58931)
  house(0.54, 0.37, 0.29, 0.336, 0xff9f16)
  house(0.65, 0.04, 0.35, 0.266, 0xe86e22)
  for (let n = 0; n < 8; n++) {
    const u = 0.02 + n * 0.027
    paint(n % 2 ? 0xe55726 : 0xffb532, u, 0.36 + (n % 3) * 0.041, u + 0.016, 0.55, 0.46, 0.52)
  }
  for (const [x, y] of [
    [0.214, 0.17],
    [0.187, 0.492],
  ]) {
    casement(f, x * w, base + height * y, 2.42, 1.63, 0.2, 4, 0x8c4b1f, 0xb4a59a)
    ledge(f, x * w, base + height * y - 0.14, 0.475, 2.85, 0.138, 0.398, 0xefaf39)
  }
  ac(f, -0.285 * w, base + 0.41 * height)
  ledge(f, 0, h - 0.11, 0.25, w, 0.202, 0.222, 0x8d5730)
}

// Timber return and glass doors on the existing one-storey footprint.
export function wineKiosk(b, k, f, w, h, g, busy) {
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.14, h, 0.03, w, 0x94512a, 21)
  for (let y = 0.32; y < 3.46; y += 0.225) band(f, 0, y, 0.052, w, 0.017, walnut)
  if (k === 1 || k === 2) {
    row(k === 2 ? 3 : 2, w, (x, i) => {
      if (busy(x, 0.88)) return
      f.panel(x, 0.92, 2.71, 0.088, 1.94, 0xe9be8a, 12 + i)
      for (const dx of [-0.94, 0, 0.94]) band(f, x + dx, 1.8, 0.116, 0.063, 1.82, walnut)
      ledge(f, x, 0.91, 0.39, 2, 0.112, 0.35, 0x583425)
    })
  }
  for (const s of sides) ledge(f, s * (w / 2 - 0.075), 1.75, 0.148, 0.15, 3.5, 0.14, walnut)
  ledge(f, 0, 3.31, 0.32, w + 0.14, 0.31, 0.29, walnut)
  ledge(f, 0, h - 0.1, 0.49, w + 0.42, 0.188, 0.476, 0x813e2a)
}

function shell(f, w, h, g, stone, trim) {
  const base = Math.min(g(-w / 2), g(w / 2)) - 0.185
  f.panel(0, base, h, 0.034, w, stone, 1)
  f.panel(0, base, 0.43, 0.051, w, 0x6e6058, 22)
  ledge(f, 0, h - 0.19, 0.184, w, 0.183, 0.18, trim)
  ledge(f, 0, h - 0.069, 0.261, w, 0.103, 0.244, zinc)
}
function rail(f, x, y, width, d, paint) {
  ledge(f, x, y, d, width, 0.128, d - 0.018, paint)
  ledge(f, x, y + 0.92, d, width, 0.074, 0.103, paint)
  row(Math.ceil(width / 0.173), width, (u) => band(f, u, y + 0.461, d - 0.055, 0.03, 0.861, paint), x)
  for (const s of sides) ledge(f, x + s * (width / 2 - 0.041), y + 0.53, d, 0.073, 0.99, 0.09, paint)
}
function grille(f, x, y, width) {
  row(7, width, (u) => band(f, u, y, 0.196, 0.032, 1.683, iron), x)
  for (const dy of [-0.61, 0.61]) band(f, x, y + dy, 0.21, width, 0.041, iron)
}
function pane(f, x, w, g, busy, i, trim) {
  if (busy(x, w * 0.56)) return
  const base = g(x) + 0.83
  casement(f, x, base, w, 1.64, 0.088, i, trim)
  grille(f, x, base + 0.82, w + 0.1)
}

// The directory confirms these addresses. The individual thresholds, finishes
// and lettering positions are interpretations of the three courtyard walls.
function vestibule(f, x, y, timber, accent, glass) {
  ledge(f, x, y + 1.265, 0.167, 1.832, 2.61, 0.128, timber)
  for (const s of sides) {
    const u = x + s * 0.411
    f.panel(u, y + 0.424, y + 2.39, 0.18, 0.743, glass, 9)
    band(f, u, y + 2.045, 0.201, 0.784, 0.063, timber)
    band(f, u, y + 0.249, 0.2, 0.736, 0.245, accent)
    ledge(f, x + s * 0.124, y + 1.14, 0.28, 0.046, 0.487, 0.059, accent)
  }
  ledge(f, x, y + 0.05, 0.484, 1.98, 0.121, 0.447, 0x756565)
  for (const s of sides) {
    const u = x + s * 1.128
    ledge(f, u, y + 1.85, 0.253, 0.147, 0.487, 0.224, timber)
    band(f, u, y + 1.85, 0.266, 0.114, 0.317, 0xffe5a6)
  }
}

// 3/1 sits in the crook behind the studio, with a long south-facing wing.
export function studioHouse(b, k, f, w, h, g, busy) {
  shell(f, w, h, g, 0xd3a68b, walnut)
  if (k === 12) {
    for (const x of [-3.04, 3.04]) pane(f, x, 1.62, g, busy, 1, walnut)
    if (!busy(0, 1.21)) vestibule(f, 0, g(0), walnut, cream, 0x857775)
    ledge(f, 0, 2.882, 0.388, 2.412, 0.512, 0.31, walnut)
    const span = w - 0.51
    ledge(f, 0, 3.32, 0.72, span, 0.208, 0.71, walnut)
    ledge(f, 0, 4.01, 0.642, span - 0.09, 1.17, 0.62, 0x994e2a, 1)
    row(9, span - 0.29, (x, i) => {
      band(f, x, 4.02, 0.67, 0.065, 1.16, walnut)
      f.panel(x, 4.58, 6.38, 0.649, 0.88, 0xacc8c1, 6 + (i % 4))
      band(f, x - 0.41, 5.47, 0.691, 0.058, 1.82, cream)
      band(f, x, 6.02, 0.696, 0.855, 0.048, cream)
    })
    for (const y of [3.48, 4.55, 6.41]) ledge(f, 0, y, 0.74, span, 0.105, 0.128, walnut)
    ledge(f, 0, 6.72, 0.855, span + 0.23, 0.15, 0.836, 0x804333)
    for (const x of [-3.81, -1.29, 1.29, 3.81]) ledge(f, x, 2.94, 0.544, 0.124, 0.58, 0.508, walnut)
  } else {
    const north = k === 5
    row(north ? 3 : 5, w - 1, (x, i) => {
      const width = north ? 1.15 : i === 2 ? 1.14 : 1.71
      pane(f, x, width, g, busy, 2 + i, walnut)
      casement(f, x, north ? 4.92 : 4.1, width, north ? 1.12 : 1.91, 0.084, i + 2, north ? walnut : linen)
      if (!north && (i === 0 || i === 3)) rail(f, x, 3.91, 2.22, 0.63, walnut)
    })
    if (!north) ac(f, -1.31, 4.16)
  }
}

// 4/6 has a folded, five-sided recess. Join the lines of its windows around
// the bend instead of fitting a complete building front to each narrow face.
export function foldedHouse(b, k, f, w, h, g, busy) {
  shell(f, w, h, g, 0xb98b71, teal)
  if (k >= 3 && k <= 8) {
    ledge(f, 0, 3.24, 0.18, w, 0.114, 0.164, teal)
    ledge(f, 0, 4.23, 0.175, w, 0.098, 0.148, linen)
    band(f, 0, 3.769, 0.065, w, 0.761, teal)
    if (k === 3 || k === 8) return
    casement(f, 0, 4.33, w - 0.47, 1.9, 0.083, k, linen, 0x8eacae)
    if (k === 5 || k === 6) {
      casement(f, 0, 1.23, w - 0.55, 1.485, 0.074, k, teal)
      grille(f, 0, 1.977, w - 0.47)
    }
    return
  }
  const n = k === 2 ? 4 : 5
  row(n, w - 0.787, (x, i) => {
    if (k === 2 && i === 0) {
      if (!busy(x, 1.183)) vestibule(f, x, g(x), 0x50301e, 0xd2a45b, 0x607570)
      ledge(f, x, 2.712, 0.542, 2.647, 0.467, 0.473, walnut)
      for (const y of [2.51, 2.912]) band(f, x, y, 0.568, 2.576, 0.028, cream)
      row(8, 2.715, (u) => ledge(f, u, 3.239, 0.731, 0.235, 0.21, 0.674, walnut), x)
    } else pane(f, x, 1.344, g, busy, i, teal)
    casement(f, x, 4.08, 1.47, 1.787, 0.086, i + 2, linen)
    if (k === 2 && i > 1) rail(f, x, 3.68, 2.04, 0.38, teal)
  })
  if (k === 2) ac(f, -0.74, 3.264)
}

// 4/1 has a south wall partly hidden behind the adjacent lower volume.
export function highYard(b, k, f, w, h, g, busy) {
  shell(f, w, h, g, 0xc59077, 0x783d2d)
  const n = k === 5 ? 5 : k === 1 ? 3 : 4
  row(n, w - 1.04, (x, i) => {
    if (k === 1 && i === 1) {
      if (!busy(x, 1.19)) vestibule(f, x, g(x), 0x365250, linen, 0x9fbebc)
      ledge(f, x, 2.849, 0.351, 3.058, 0.577, 0.312, 0x295b5e)
      ledge(f, x, 3.206, 0.789, 3.203, 0.106, 0.747, linen)
      for (const s of sides) band(f, x + s * 1.08, 0.879, 0.088, 0.147, 1.54, linen)
    } else if (k !== 0 || i === 3) pane(f, x, 1.54, g, busy, i, walnut)
    if (k === 1 && i === 0) {
      casement(f, x, 3.87, 1.84, 2.3, 0.101, i, walnut)
      rail(f, x, 3.69, 2.38, 0.736, iron)
      ledge(f, x, 6.416, 0.823, 2.54, 0.118, 0.808, 0x9d4536)
    } else {
      casement(f, x, 4.154, k === 0 ? 1.93 : 1.69, 1.81, 0.081, i + 3, i % 2 ? linen : walnut)
      if (k === 0) band(f, x, 5.04, 0.156, 0.069, 1.81, walnut)
    }
  })
  if (k === 1 || k === 4) ac(f, 0.97, 3.762)
  for (const s of sides) ledge(f, s * (w / 2 - 0.142), 3.441, 0.165, 0.104, 6.86, 0.105, zinc)
}
