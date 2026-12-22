// Komitas 29 faces the contrasting towers at 38/2 and 38/3.
// Keep the shop windows and corner returns inside their respective lots.
import { band, ledge, row, sides, iron } from './amiryanStone.js'
import { ac } from './amiryanWest.js'
const flame = 0xed742a,
  cream = 0xedd191,
  red = 0xd42725,
  smoke = 0x303c46
const copper = 0xc16839,
  wheat = 0xe29c53,
  ivory = 0xe0c5a0,
  graphite = 0x554d49
const orange = 48481040,
  arch = 48481108
export const junctionSigns = [['KFC', '#bd2621', '#fff4e5']]
export function junctionReturn(id, k) {
  if (id === 48430093 || id === 48430092) return k === 0 || k === 2
  // End walls visible through the gap between the two towers.
  return (id === orange && (k === 0 || k === 8)) || (id === arch && (k === 0 || k === 4))
}

function bay(f, x, width, y, h, depth, color, steps = 6, kind = 21) {
  const pt = (i, v, back = false) => [
    x + width * (i / steps - 0.5),
    v,
    back ? 0.035 : 0.093 + depth * Math.sin((i * Math.PI) / steps),
  ]
  for (let i = 0; i < steps; i++) {
    const a = pt(i, y),
      b = pt(i + 1, y)
    f.quad([a, b, pt(i + 1, y + h), pt(i, y + h)], kind, color, null, 0.79 + 0.21 * (i / steps))
    f.quad([a, b, pt(i + 1, y, true), pt(i, y, true)], 21, 0x644d41)
    f.quad([pt(i, y + h), pt(i + 1, y + h), pt(i + 1, y + h, true), pt(i, y + h, true)], 21, 0xb29a83)
  }
}
function glass(f, x, y, w, h, d, n, col, kind = 8) {
  f.panel(x, y, y + h, d, w, smoke, 21)
  row(n, w, (u) => f.panel(u, y + 0.086, y + h - 0.081, d + 0.031, w / n - 0.079, col, kind), x)
}
function shop(f, x, y, hi, w, kind, busy) {
  if (busy(x, w / 2)) return
  f.panel(x, y - 0.122, hi, 0.062, w, iron, 21)
  f.panel(x, y + 0.124, hi - 0.171, 0.091, w - 0.169, 0xdbc2a5, kind)
  band(f, x, y + (hi - y) / 2, 0.133, 0.093, hi - y, iron)
  band(f, x, hi - 0.546, 0.138, w, 0.087, iron)
}
function arcade(id, k, f, top, g, busy, sign) {
  const w = f.width,
    low = Math.min(g(-w / 2), g(w / 2))
  const takeout = id === 48430093,
    small = id === 49205981
  const tint = takeout ? red : small ? 0xb89a6c : flame
  f.panel(0, low - 0.382, top, 0.026, w, small ? 0x8d704e : cream, 1)
  const first = small ? top - 0.774 : top - (takeout ? 5.113 : 3.831)
  if (k !== 1) {
    // The red and orange roof strips turn into the side passage. Leave
    // room under them for the two mapped corner shops.
    ledge(f, 0, top - 0.514, 0.669, w, 1.035, 0.634, tint)
    ledge(f, 0, first, 0.36, w, 0.629, 0.312, cream)
    glass(f, 0, first + 0.355, w - 0.4, top - first - 1.426, 0.194, 6, 0xa6adad, 28.2)
    row(2, w, (x) => shop(f, x, g(x), first - 0.365, w / 2 - 0.22, takeout ? 12 : 17, busy))
    return
  }
  const n = takeout ? 4 : small ? 3 : 7
  row(n, w, (x, i) => {
    shop(
      f,
      x,
      g(x),
      first - 0.286,
      w / n - 0.352,
      takeout ? (i === 1 ? 12 : 13) : [17, 16, 18, 16, 17, 9, 10][i],
      busy,
    )
    if (small) return
    glass(
      f,
      x,
      first + 0.354,
      w / n - (takeout ? 0.68 : 0.015),
      top - first - 1.426,
      0.182,
      3,
      takeout ? 0x80786b : 0xb4c4bc,
      28.2,
    )
    if (takeout && i < 3)
      ledge(f, x - (w / n) * 0.471, (first + top) / 2 - 0.504, 0.389, 0.337, top - first - 0.95, 0.35, tint)
  })
  if (small) {
    ledge(f, 0, top - 0.402, 0.366, w, 0.794, 0.336, tint)
    row(4, w - 0.354, (x) => ledge(f, x, (top + g(x)) / 2, 0.351, 0.233, top - g(x), 0.326, cream, 1))
    return
  }
  ledge(f, 0, top - 0.514, 0.669, w, 1.035, 0.634, tint)
  ledge(f, 0, first, 0.362, w, 0.629, 0.319, cream)
  if (takeout) {
    for (let i = 0; i < 3; i++) {
      const x = -w / 2 + 0.213 + (i * w) / 4
      if (!busy(x, 0.224)) ledge(f, x, (first + g(x)) / 2, 0.391, 0.327, first - g(x), 0.355, red)
    }
    // The glazed drum rises through both floors. A change in the red
    // cornice follows its curve.
    const center = w / 2 - 2.235
    const foot = busy(center, 2.21) ? first + 0.318 : g(center)
    bay(f, center, 4.47, foot, top - 1.041 - foot, 0.914, 0x326b8a, 9, 28.2)
    bay(f, center, 4.47, top - 1.041, 1.097, 1.019, red, 9)
    for (let i = 1; i < 9; i++)
      band(
        f,
        center + 4.47 * (i / 9 - 0.5),
        (top + foot - 1.041) / 2,
        0.107 + 0.914 * Math.sin((i * Math.PI) / 9),
        0.045,
        top - 1.041 - foot,
        smoke,
      )
    if (!busy(0.061, 2.66)) sign(0, 0.061, top - 0.512, 5.25, 0.964, 0.699)
  } else {
    // Cream chevron on the orange shop, continuing down to the left plinth.
    const peak = -w * 0.251
    const y = top + 1.353
    for (const s of sides) {
      const end = s < 0 ? -w / 2 : peak + 4.842
      const h = s < 0 ? g(end) + 0.271 : first - 0.433
      const plane = (d) => [
        [end, h, d],
        [peak, y - 1.742, d],
        [peak, y, d],
        [end, h + 1.742, d],
      ]
      f.quad(plane(0.806), 21, cream)
      const [a, b, c, e] = plane(0.806)
      f.quad([a, b, [peak, y - 1.742, 0.237], [end, h, 0.237]], 21, 0x99754b)
      f.quad([c, e, [end, h + 1.742, 0.055], [peak, y, 0.055]], 21, flame)
    }
    ledge(f, w * 0.169, first, 0.792, w * 0.662, 1.027, 0.769, cream)
    if (!busy(peak, 2.479)) {
      for (const s of sides)
        ledge(f, peak + s * 2.265, (first + g(peak)) / 2, 0.497, 0.362, first - g(peak), 0.448, tint)
      ledge(f, peak, first - 0.048, 0.564, 4.904, 0.664, 0.522, tint)
    }
  }
}

function orangeTower(f, base, dy) {
  const w = f.width
  for (const s of sides) {
    band(f, s * w * 0.404, base + 6.5 * dy, 0.049, w * 0.191, 13 * dy, copper)
    ledge(f, s * w * 0.202, base + 6.5 * dy, 0.31, 0.733, 13 * dy, 0.271, 0xca783d)
  }
  for (let j = 0; j < 13; j++) {
    const y = base + j * dy
    for (const s of sides) {
      f.panel(s * w * 0.427, y + 0.81, y + dy - 0.647, 0.077, 1.182, 0xa4907e, 7 + (j % 4))
      f.panel(s * w * 0.307, y + 0.807, y + dy - 0.645, 0.079, 2.66, 0x96785e, 9)
      if (j > 1) {
        const x = s * w * 0.135
        glass(f, x, y + 0.725, 4.291, dy - 1.22, 0.114, 3, 0xae9586)
        bay(f, x, 4.887, y, 0.833, 0.966, wheat)
      }
      if ((j + s + 4) % 6 === 0) ac(f, s * w * 0.362, y + 0.518)
    }
    glass(f, 0, y + 0.148, 2.763, dy - 0.318, 0.134, 2, 0x796158)
    bay(f, 0, j < 2 ? 17.42 : 3.33, y, 1.043, 1.218, j < 2 ? wheat : 0xdb8e41, j < 2 ? 12 : 5)
    if (j < 2) for (const s of sides) glass(f, s * 5.26, y + 1.057, 6.634, dy - 1.34, 0.117, 6, 0x998475)
  }
  for (const s of sides) ledge(f, s * w * 0.232, base + 13 * dy + 0.47, 0.39, 1.128, 1.207, 0.357, 0xd68b47)
}
function paleTower(f, base, dy) {
  const w = f.width,
    spring = base + 9.345 * dy
  const radius = 3.831
  f.panel(0, base, spring, 0.054, radius * 2, 0x5e4937, 21)
  // Recessed arched bay over the middle balconies.
  for (let i = 0; i < 14; i++) {
    const at = (n, r) => [Math.cos((n * Math.PI) / 14) * r, spring + Math.sin((n * Math.PI) / 14) * r, 0.179]
    const a = at(i, radius),
      b = at(i + 1, radius)
    f.quad([a, b, [b[0], spring, 0.055], [a[0], spring, 0.055]], 21, 0x5e4937)
    f.quad([a, b, at(i + 1, radius + 0.473), at(i, radius + 0.473)], 1, 0xefd7af)
  }
  for (const s of sides) {
    ledge(f, s * (radius + 0.232), (spring + base) / 2, 0.192, 0.46, spring - base, 0.158, 0xefd7af)
    band(f, s * w * 0.166, base + 6.5 * dy, 0.049, 1.571, dy * 13, 0xb59d80)
  }
  for (let j = 0; j < 13; j++) {
    const y = base + j * dy
    if (j < 9) {
      glass(f, 0, y + 0.128, 4.626, dy - 0.286, 0.115, 3, 0x916c54)
      bay(f, 0, 5.79, y, 0.281, 1.211, ivory)
      // Railing follows the six facets of the slab, including the returns.
      const rail = (i, h) => [5.79 * (i / 6 - 0.5), y + h, 0.093 + 1.211 * Math.sin((i * Math.PI) / 6)]
      for (let i = 0; i < 6; i++) {
        f.quad([rail(i, 1.025), rail(i + 1, 1.025), rail(i + 1, 1.088), rail(i, 1.088)], 21, graphite)
        const a = rail(i, 0.25),
          b = rail(i + 1, 0.25)
        for (const t of [0, 0.5]) {
          const x = a[0] + (b[0] - a[0]) * t,
            d = a[2] + (b[2] - a[2]) * t
          band(f, x, y + 0.663, d, 0.049, 0.835, graphite)
        }
      }
    } else if (j > 10) glass(f, 0, y + 0.697, 4.03, dy - 1.129, 0.143, 3, 0x855e45)
    for (const s of sides) {
      for (const dx of [0.187, 0.265, 0.375]) {
        const x = s * w * dx
        f.panel(x, y + 0.77, y + dy - 0.484, 0.099, dx === 0.187 ? 1.36 : 1.996, 0x9d958c, 6 + (j % 5))
        band(f, x, y + 0.692, 0.128, 2.117, 0.11, 0x967756)
      }
      const x = s * (w / 2 - 1.192)
      f.panel(x, y + 0.112, y + dy - 0.281, 0.117, 2.322, 0x807262, 9)
      ledge(f, x, y + 0.124, 0.956, 2.446, 0.251, 0.918, ivory)
      band(f, x, y + 0.995, 0.983, 2.446, 0.072, graphite)
      band(f, x, y + 0.562, 0.948, 2.446, 0.611, j % 4 ? 0x997760 : 0x755c54)
    }
  }
  for (const j of [4, 7, 11])
    for (const s of sides) ledge(f, s * w * 0.29, base + j * dy, 0.387, w * 0.298, 0.188, 0.333, ivory)
}
function tower(id, k, f, top, g, busy) {
  const w = f.width,
    base = top - 41.954,
    dy = (top - base - 0.195) / 13
  const pale = id === arch
  const tone = pale ? ivory : wheat
  const low = Math.min(g(-w / 2), g(w / 2)) - 0.348
  f.panel(0, low, base, 0.024, w, pale ? graphite : 0x875439, 1)
  f.panel(0, base, top, 0.024, w, tone, 1)
  ledge(f, 0, top - 0.079, 0.314, w, 0.158, 0.277, tone)
  const returns = junctionReturn(id, k)
  if (returns) {
    const n = Math.max(2, Math.round(w / 4.433))
    if (!pale) band(f, 0, base + 6.5 * dy, 0.048, w, 13 * dy, copper)
    row(n, w, (x, i) => {
      for (let j = 0; j < 13; j++) {
        const y = base + j * dy
        if (pale && k === 4 && i >= n - 2) {
          f.panel(x, y + 0.145, y + dy - 0.108, 0.077, w / n, 0x8f735d, 8)
          ledge(f, x, y + 0.11, 1.043, w / n, 0.226, 1.006, tone)
          band(f, x, y + 0.635, 1.081, w / n, 0.808, 0xaa8a6f)
        } else f.panel(x, y + 0.84, y + dy - 0.49, 0.087, 1.62, 0xa69a8e, 6 + ((i + j) % 6))
      }
    })
    row(n, w, (x, i) => shop(f, x, g(x), base - 0.33, w / n - 0.658, i % 3 ? 9 : 15, busy))
    return
  }
  const n = pale ? 7 : 6
  row(n, w, (x, i) => shop(f, x, g(x), base - 0.209, w / n - 0.365, i % 2 ? 15 : 16, busy))
  ledge(f, 0, base - 0.151, 0.552, w, 0.342, 0.524, pale ? graphite : copper)
  // Raised canopy over the surveyed doorway on the orange building.
  if (!pale) {
    ledge(f, 5.092, base - 0.616, 1.064, 4.779, 0.226, 1.035, graphite)
    for (const s of sides) band(f, 5.092 + s * 1.436, base - 2.014, 0.107, 0.192, 2.712, 0x62362b)
  }
  if (pale) paleTower(f, base, dy)
  else orangeTower(f, base, dy)
}
export function junctionWall(b, k, f, top, g, busy, sign) {
  const id = b.id
  if ((id === 48430093 || id === 48430092 || id === 49205981) && (k === 1 || junctionReturn(id, k)))
    arcade(id, k, f, top, g, busy, sign)
  else if (junctionReturn(id, k) || (id === orange && k === 9) || (id === arch && k === 8))
    tower(id, k, f, top, g, busy)
  else return false
  return true
}
