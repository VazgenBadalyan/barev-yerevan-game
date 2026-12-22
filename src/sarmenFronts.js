import { band, ledge, casement, row, sides, iron, linen, opening, balustrade } from './amiryanStone.js'
import { lattice, cornice, ac } from './amiryanWest.js'

const ash = 0x9a9184,
  cedar = 0x674236,
  sand = 0xc39275,
  chalk = 0xe5d8c7,
  charcoal = 0x423836
function stripe(f, x1, y1, x2, y2, d, width, c) {
  const t = width * 0.5
  f.quad(
    [
      [x1 - t, y1, d],
      [x1 + t, y1, d],
      [x2 + t, y2, d],
      [x2 - t, y2, d],
    ],
    21,
    c,
  )
}
function gate(f, x, y, w, h, z, paint, frame = 0x594d47) {
  ledge(f, x, y + h / 2, z, w + 0.18, h + 0.13, z, frame)
  f.panel(x, y, y + h, z + 0.012, w, paint, 21)
  for (const s of sides) {
    const u = x + s * w * 0.247
    band(f, u, y + h * 0.464, z + 0.019, w * 0.46, h * 0.892, 0x3b312b)
    band(f, u, y + h * 0.464, z + 0.021, w * 0.446, h * 0.872, paint)
    band(f, x + s * 0.094, y + 1.16, z + 0.032, 0.04, 0.348, ash)
  }
  row(Math.ceil(w / 0.315), w - 0.184, (u) => band(f, u, y + h - 0.137, z + 0.024, 0.147, 0.132, 0x443831), x)
}
export function vines(f, x, y, w, d, seed) {
  const colors = [0x39461f, 0x435629, 0x59682e, 0x788238, 0x52642c, 0x364421]
  stripe(f, x - w * 0.46, y - 1.26, x - w * 0.32, y - 0.14, d - 0.14, 0.066, cedar)
  band(f, x, y, d - 0.125, w, 0.052, cedar)
  row(
    Math.ceil(w * 4.7),
    w,
    (u, i) => {
      const spill = 2 + Math.round(3.31 * Math.pow(Math.cos(i * 0.39 + seed), 6))
      for (let j = 0; j < spill; j++) {
        const v = u + Math.sin(i * 35 + j * 61) * 0.098,
          base = y + 0.312 - j * 0.202 + 0.083 * Math.sin(seed + i * 1.7),
          r = 0.195 + 0.037 * Math.sin(i * 2.41 + j * 0.82),
          z = d + 0.012 * j + 0.073 * Math.sin(2 * i)
        f.quad(
          [
            [v - r, base, z - 0.05],
            [v + 0.034, base + r, z - 0.097],
            [v + r, base + 0.028, z],
            [v - 0.053, base - r * 1.18, z + 0.039],
          ],
          21,
          colors[(i * 5 + j * 13 + seed) % colors.length],
        )
      }
    },
    x,
  )
}
// The hillside rises behind the houses. Count the visible courses from
// the pavement. Only the thresholds and fence footings follow the slope.
function boxes(b, k, f, w, h, grade, busy) {
  const plinth = h - 8.24,
    deck = h - 4.83
  f.panel(0, Math.min(-6, grade(-w / 2) - 0.1), h, 0.041, w, 0xde9767, 24)
  f.panel(0, -7, plinth, 0.067, w, 0xb6aba1, 24)
  const door = -w * 0.37
  if (!busy(door, 1.38)) {
    const y = grade(door)
    gate(f, door, y, 2.78, 2.28, 0.196, chalk)
    opening(f, door, y + 2.212, y + 2.421, 1.358, 0.534, 0.236, 0.065, ash, 0.084)
    row(
      11,
      2.6,
      (x) => band(f, x, y + 2.498, 0.241, 0.039, 0.663 - 0.21 * Math.pow((x - door) / 1.3, 2), chalk),
      door,
    )
    vines(f, door, y + 3.25, 3.46, 0.367, 5)
  }
  for (const s of sides) {
    const x = w * (0.102 + s * 0.211),
      z = s === 1 ? 1.149 : 1.438
    const end = s === 1 ? 0x985d4a : 0x9c867c
    const ww = w * 0.296
    if (!busy(x, 1.33)) {
      const lo = grade(x) + 0.44
      casement(f, x, lo, 1.72, 1.615, 0.124, 2, iron)
      row(8, 1.79, (u) => band(f, u, lo + 0.817, 0.241, 0.039, 1.69, iron), x)
    }
    for (const side of sides) casement(f, x + side * 0.803, plinth + 0.51, 1.074, 2.09, 0.088, 4, cedar)
    ledge(f, x, deck + 2.335, z, ww, 4.671, z, chalk, 27)
    row(6, ww, (u, i) => band(f, u - ww / 12, deck + 2.31, z + 0.008, 0.018, 4.613, end), x)
    for (let j = 1; j < 7; j++) band(f, x, deck + j * 0.666, z + 0.009, ww, 0.026, end)
    casement(f, x, deck + 0.694, ww - 0.99, 3.247, z + 0.035, 3, iron, 0x99a8ab)
    band(f, x, deck + 2.401, z + 0.082, ww - 0.958, 0.106, iron)
  }
  ledge(f, 0, h - 0.041, 0.244, w, 0.091, 0.241, charcoal)
}
function oldYard(b, k, f, w, h, grade, busy) {
  const lower = grade(0),
    green = b.id === 424024937,
    terrace = k === 2 && b.id === 455661406
  const edge = green ? 0x637765 : 0x8a7862,
    step = (h - lower) / 3
  const first = lower + step
  f.panel(0, Math.min(grade(-w / 2), grade(w / 2)) - 0.413, h, 0.034, w, green ? 0xb7ac96 : 0xad9271, 27)
  f.panel(0, lower - 1.31, first + 0.203, 0.055, w, edge, green ? 24 : 27)
  if (terrace) {
    gate(f, 0, lower, 2.64, 2.61, 0.12, 0x756558)
    casement(f, 0, first + 0.447, 1.518, 2.25, 0.121, 3, linen)
    casement(f, 0, first + step + 0.672, 1.436, 2.22, 0.134, 1, linen)
    ledge(f, 0, first - 0.058, 1.66, w, 0.17, 1.66, ash, 25)
    vines(f, 0, first + 0.27, w, 1.716, 8)
    return
  }
  const cols = Math.max(2, Math.floor(w / 2.38))
  row(
    cols,
    w,
    (x, i) => {
      const door = !green && i === 0 && (k === 0 || k === 4)
      const lo = grade(x)
      if (!busy(x, 0.84)) {
        if (door) gate(f, x, lo, 1.407, 2.415, 0.176, cedar)
        else {
          casement(f, x, lo + 0.807, 1.19, 1.647, 0.113, i, linen)
          row(7, 1.33, (u) => band(f, u, lo + 1.626, 0.255, 0.026, 1.845, ash), x)
          for (let j = 0; j < 4; j++) band(f, x, lo + 0.807 + j * 0.561, 0.254, 1.351, 0.044, ash)
        }
      }
      casement(f, x, first + 0.312, 1.27, 2.365, 0.114, i + 3, linen)
      casement(f, x, first + step + 0.782, 1.388, 2.05, 0.122, i + 1, green ? chalk : cedar)
    },
    0,
  )
  const left = green ? -w * 0.216 : 0
  const length = green ? w * 0.51 : w - 0.176
  ledge(f, left, first, 1.18, length, 0.154, 1.18, 0x57483d)
  row(
    Math.ceil(length / 0.168),
    length,
    (x) => band(f, x, first + 0.489, 1.154, 0.062, 0.986, green ? chalk : ash),
    left,
  )
  for (const y of [0.119, 0.951]) ledge(f, left, first + y, 1.214, length, 0.08, 0.145, green ? chalk : ash)
  ledge(f, left, first + step - 0.163, 1.196, length, 0.118, 1.18, charcoal, 25)
  for (const s of sides)
    ledge(f, left + s * (length * 0.5 - 0.057), first + step * 0.5, 1.124, 0.088, step, 0.09, cedar)
  if (!green) vines(f, left, first + 0.769, length, 1.336, 3)
  vines(f, left, first + step - 0.116, length, 1.263, 7)
  ledge(f, 0, h - 0.088, 0.422, w, 0.149, 0.393, iron, 25)
}
function folding(f, x, y, w, d) {
  const n = Math.round(w / 0.485),
    wx = (w / n) * 0.48
  ledge(f, x, y + 0.36, d, w, 0.63, d - 0.48, ash, 27)
  row(
    n,
    w,
    (u) => {
      for (const s of sides) {
        stripe(f, u - s * wx, y + 0.608, u + s * wx, y + 2.411, d, 0.052, iron)
        stripe(f, u - s * wx, y + 2.186, u, y + 2.614, d, 0.036, iron)
      }
    },
    x,
  )
}
function salon(b, k, f, w, h, grade, busy) {
  const west = k === 5,
    portal = west ? -2.216 : 1.312,
    tone = 0xe0af8c
  f.panel(0, -2.628, h, 0.034, w, tone, 24)
  cornice(f, w, h, 0xaa795c)
  const y = grade(portal),
    base = h - 3.759
  if (!busy(portal, 1.283)) {
    gate(f, portal, y, west ? 3.36 : 1.63, 2.514, 0.169, west ? 0x5e332a : cedar)
    if (!west) {
      for (const s of sides) {
        const u = portal + s * 1.018
        ledge(f, u, (base + grade(u)) * 0.5, 0.818, 0.301, base - grade(u) + 0.136, 0.825, sand, 27)
        band(f, u, y + 1.67, 0.835, 0.17, 0.181, iron)
      }
      ledge(f, portal, base - 0.187, 0.845, 2.551, 0.344, 0.831, sand, 27)
      balustrade(f, portal, base, 0.838, 2.337, ash, 0.712)
    }
  }
  for (const s of sides) {
    if (west && s < 0) continue
    const x = west ? 1.556 : s < 0 ? -1.72 : 3.105
    const count = !west && s === 1 ? 1 : 2
    row(
      count,
      count * 1.082,
      (v, i) => {
        if (!busy(v, 0.442)) casement(f, v, grade(v) + 0.478, 0.622, 2.131, 0.121, i, cedar)
        casement(f, v, base + 0.537, 0.664, 2.251, 0.13, i + 2, cedar)
      },
      x,
    )
    folding(f, x, grade(x), west ? 5.37 : s === 1 ? 1.452 : 4.191, 1.113)
  }
  for (const s of sides) {
    const u = s * (w * 0.5 - 0.163)
    for (let i = 0; i < 15; i++) ledge(f, u, h - 0.508 - 0.493 * i, 0.136, 0.32, 0.451, 0.14, 0xb28367, 27)
  }
  if (!west) casement(f, portal, base + 0.127, 1.297, 2.387, 0.148, 2, cedar)
}

// Staggered open and enclosed balconies on the uphill side.
function uphill(b, k, f, w, h, grade, busy) {
  const depth = h - grade(0),
    step = depth / 3.8
  f.panel(0, Math.min(-1, grade(w / 2) - 0.34), h, 0.035, w, 0xe0cb9f, 24)
  const wood = 0x7a644d
  row(
    5,
    w - 0.27,
    (x, i) => {
      const y = grade(x)
      if (!busy(x, 0.942)) {
        if (i === 2) gate(f, x, y, 1.707, 2.112, 0.218, 0x969388)
        else if (h - step * 3 - y > 1.325) casement(f, x, y + 0.241, 1.45, 1.094, 0.123, i, wood)
      }
      for (let n = 0; n < 3; n++) {
        const v = h - (n + 1) * step
        const glass = n === 1 && i < 2
        const z = glass ? 1.091 : 0.131
        if (glass) ledge(f, x, v + step * 0.48, 1.057, w / 5, step, 1.045, 0xc6bcaa, 27)
        const walk = i === 1 || i === 3
        casement(
          f,
          x,
          v + (glass ? 0.611 : walk ? 0.12 : 0.707),
          glass ? 2.27 : 1.519,
          walk && !glass ? 2.34 : 1.779,
          z,
          i + n,
          glass ? linen : wood,
        )
        if (walk && !glass) lattice(f, x, v + 0.025, 2.294, 0.961, wood)
      }
    },
    0,
  )
  vines(f, w * 0.301, h - 2.62 * step, 4.423, 1.21, 9)
  cornice(f, w, h, ash)
}
// A continuous red stone screen, with a paired rhythm and a low row
// of openings stepped along the street.
function council(b, k, f, w, h, grade, busy) {
  const red = 0x994f43,
    wine = 0x6f3830,
    lav = 0xab604f
  f.panel(0, -3.768, h, 0.034, w, red, 27)
  const base = h - 6.53
  ledge(f, 0, h - 3.479, 0.448, w, 0.213, 0.457, wine, 27)
  ledge(f, 0, h - 1.703, 0.421, w, 3.256, 0.414, lav, 27)
  row(10, w - 0.56, (x, i) => {
    for (const s of sides) {
      const v = x + s * 0.511
      f.panel(v, base + 0.201, base + 2.795, 0.111, 0.811, 0x858891, 8, 0.49)
      opening(f, v, base + 3.574, h - 0.729, 0.415, 0.281, 0.637, 0.134, red, 0.152)
      f.panel(v, base + 3.591, h - 0.719, 0.511, 0.811, 0x9f9185, 9, 0.796)
      band(f, v, h - 1.447, 0.528, 0.824, 0.072, iron)
      band(f, v, base + 2.099, 0.123, 0.815, 0.066, iron)
    }
    if (i % 2 === 0 && k === 9) {
      const u = x + 1.36,
        y = grade(u)
      if (busy(u, 1.886)) return
      if (i === 2) gate(f, u, y, 2.653, Math.max(1.867, base - y), 0.31, iron)
      else if (y < base - 0.462) {
        band(f, u, base - 0.698, 0.145, 4.901, 1.087, 0x342927)
        band(f, u, base - 0.949, 0.186, 2.432, 0.548, red)
        row(19, 4.66, (t) => band(f, t, base - 0.683, 0.213, 0.032, 1.077, iron), u)
      }
      ledge(f, u - 2.618, (base + y) / 2, 0.462, 0.37, Math.max(0.321, base - y + 0.32), 0.456, red, 27)
    }
  })
  ledge(f, 0, h - 0.047, 0.49, w, 0.101, 0.49, red, 27)
}
function geology(b, k, f, w, h, grade, busy) {
  const stone = 0xcb9780,
    burgundy = 0x855244
  f.panel(0, -10, h, 0.034, w, stone, 27)
  const bottom = h - 11.67
  cornice(f, w, h, burgundy)
  for (const y of [bottom, bottom + 3.31, h - 3.731]) ledge(f, 0, y, 0.258, w, 0.139, 0.263, burgundy, 27)
  row(29, w - 0.692, (x, i) => {
    const d = grade(x)
    const ground = Math.max(h - 15.701, d + 0.132)
    if (i === 9 || i === 20) {
      ledge(f, x, h - 6.88, 1.12, 3.463, 13.52, 1.135, 0x724f44)
      for (let j = 0; j < 3; j++) casement(f, x, h - 4.882 - j * 4.321, 3.206, 4.134, 1.153, j, iron)
      band(f, x, h - 6.935, 1.214, 0.476, 13.73, stone)
      return
    }
    const doors = i === 14 || i === 4
    if (!busy(x, 1.433)) {
      if (doors) gate(f, x, d, 2.307, 2.886, 0.176, 0x6a4539)
      else {
        casement(f, x, ground, 2.953, bottom - ground - 0.56, 0.107, i, iron)
        row(
          5,
          2.8,
          (v) => band(f, v, (ground + bottom - 0.52) * 0.5, 0.173, 0.052, bottom - ground - 0.52, iron),
          x,
        )
        if (d + 0.88 < ground)
          casement(f, x, d + 0.14, 1.531, Math.min(1.526, ground - d - 0.447), 0.121, i, iron)
      }
    }
    casement(f, x, bottom + 0.697, 1.431, 1.899, 0.137, i, i % 3 === 1 ? iron : ash)
    opening(f, x, h - 7.317, h - 5.466, 0.914, 0.91, 0.241, 0.123, burgundy, 0.162, 0x777371)
    f.panel(x, h - 7.31, h - 5.46, 0.104, 1.81, 0x92a6bd, 8 + (i % 4))
    for (const t of [-0.88, 0, 0.88]) band(f, x + t, h - 6.383, 0.167, 0.061, 1.872, linen)
    band(f, x, h - 5.443, 0.171, 1.814, 0.056, linen)
    casement(f, x, h - 3.369, 1.391, 2.338, 0.133, i + 3, linen)
    if ([5, 7, 12, 16, 23, 26].includes(i)) {
      ac(f, x + 1.178, bottom + 1.536, 0.793)
      ac(f, x - 1.265, h - 6.797, 0.721)
    }
    if (i % 4 === 3) ledge(f, x - 1.679, (h + d) / 2, 0.286, 0.1, h - d, 0.125, ash)
  })
}
function garages(b, k, f, w, h, grade, busy) {
  f.panel(0, -1.85, h, 0.036, w, 0x8a6c60, 22)
  const count = b.yardUse.capacity
  const width = Math.min(3.157, (w - 0.138) / count - 0.257)
  row(count, w - 0.138, (x, i) => {
    if (busy(x, width / 2 + 0.106)) return
    const y = grade(x)
    gate(f, x, y, width, 2.631, 0.153, [charcoal, 0x888783, 0x574b45, 0x584139][i % 4], 0x302c28)
    if (i === 7) for (const s of sides) band(f, x + s * 0.627, y + 1.557, 0.197, 0.519, 0.712, 0x6d3e39)
  })
  ledge(f, 0, h - 0.473, 0.974, w, 0.134, 0.989, 0x615b56, 25)
  row(98, w, (x) => band(f, x, h - 0.491, 0.983, 0.094, 0.172, 0x908877))
}
const studies = new Map([
  [424024932, [[1], boxes]],
  [455661406, [[0, 2, 4], oldYard]],
  [455661051, [[3, 5], salon]],
  [424024937, [[3, 5], oldYard]],
  [424024934, [[0], uphill]],
  [467714684, [[9], council]],
  [57872893, [[1], geology]],
  [467715762, [[2], garages]],
])
export function sarmenStudy(b, k) {
  const q = studies.get(b.id)
  return q?.[0].includes(k) ? q[1] : null
}
