// From Papazyan towards the bend. Each strip reads left to right when
// facing its own pavement. The even numbers consequently run downhill.
import { band, ledge, row, sides, iron, linen } from './amiryanStone.js'
import { ac, dish } from './amiryanWest.js'

export const stoneSigns = [
  ['MASTER CLASS', '#932c25', '#fff4dd'],
  ['ԵՐԿԻՐ', '#ece2ca', '#bc3829'],
  ['TREND', '#252933', '#faf5e8'],
  ['ՄԱՐՈՒՇ', '#592d28', '#f6d49b'],
  ['INVITRO', '#faf6f0', '#118898'],
  ['RETRO', '#433836', '#e8d3ad'],
  ['ՆԱՐԵԿ', '#742e2a', '#fff5dc'],
]

// b = iron balconies, p = parapets, g = glazed additions, w = windows.
// Below them, dots are residential, bars are doors. A letter groups
// neighbouring shop windows behind a fascia. Names stay at one address.
const stone = new Map([
  [48484741, [1, 0xc69b85, 'wwbwwbwgwwbwwwbwwbwwgwbwwwbwwbww', '..bb|..vv..|.rrraa', 0]],
  [48484742, [1, 0xc59a83, 'wbwwwbwwpwwwbwwwbwwbw', 'bb..|.a..|vv', 1]],
  [49205980, [3, 0xbb926e, 'ggwggwwggwwggw', 'vvbb|aar', 2]],
  [48430095, [1, 0xb78674, 'wpwwbwpwwbwwpww', 'rr..b|vv']],
  [48430096, [1, 0xb68b79, 'wbgwwwwwbw', '..vbb|']],
  [48483289, [1, 0xae806d, 'wwgwwbwwbwwgwwbwww', 'ggb|..ggrr|']],
  [48426826, [3, 0xa67466, 'wbwwpwwbwwbwwbwwgwwbwwpwwbw', 'vvaa|.gg..rr|bb', 3]],
  [48426822, [3, 0xad806d, 'wpwwbwwpwwbwwpwwpwwbwwgwwbw', 'vvaa..|rr..ggbb', 4]],
  [48426830, [3, 0xa36a62, 'wbwwbwwbwwbwwbwwbwwbwwbwwbw', 'vvv.b|.aa..b|.rr', 5]],
  [48430094, [3, 0x9d695e, 'wppwwgbwwbpwwppwww', 'aa..|.bb.vv', 6]],
])
const colors = { b: 0x443431, r: 0x9c3830, v: 0x444445, g: 0x35594d, a: 0x593d34 }
const zinc = 0x635552
function windowBay(f, x, y, span, dy, kind, seed, cap) {
  const projecting = kind !== 'w'
  const enclosed = kind === 'g' || (projecting && seed % 13 === 0)
  const edge = seed % 4 ? linen : 0x5b4230
  const width = span * (projecting ? 0.78 : 0.5)
  const bottom = y + (projecting ? 0.14 : dy * 0.263)
  const lintel = y + dy * 0.841
  if (enclosed) {
    ledge(f, x, y + dy * 0.49, 0.862, width + 0.24, dy * 0.98, 0.847, seed % 3 ? 0xb69579 : 0x958a80, 1)
    f.panel(x, y + 0.86, lintel + 0.16, 0.893, width, 0x9b9da1, 6 + (seed % 6))
    for (const u of [-0.24, 0.05, 0.29])
      band(f, x + width * u, (y + lintel + 1.02) / 2, 0.914, 0.052, lintel - y - 0.7, edge)
    band(f, x, y + 0.856, 0.918, width + 0.12, 0.105, edge)
    return
  }
  f.panel(x, bottom - 0.073, lintel + 0.11, 0.065, width + 0.202, 0x533e36, 21)
  f.panel(x, bottom, lintel, 0.096, width, 0xc2b7a9, 6 + (seed % 6))
  band(f, x + width * 0.099, (bottom + lintel) / 2, 0.119, 0.067, lintel - bottom, edge)
  band(f, x, bottom - 0.041, 0.135, width + 0.186, 0.099, edge)
  if (!projecting) {
    if (seed % 17 === 6) ac(f, x - span * 0.311, bottom - 0.321)
    if (seed % 43 === 7) dish(f, x + span * 0.314, bottom + 0.627, 0.54)
    return
  }
  ledge(f, x, y + 0.063, 0.937, width + 0.34, 0.17, 0.92, 0x957e6d)
  if (kind === 'p' || seed % 7 === 1) {
    ledge(
      f,
      x,
      y + 0.543,
      0.929,
      width + 0.285,
      0.784,
      0.135,
      [0xa67a62, 0x9b4737, 0xc1b6a6, 0x887567][seed % 4],
    )
  } else {
    row(7, width + 0.275, (u) => band(f, u, y + 0.592, 0.908, 0.042, 0.872, iron), x)
    band(f, x, y + 0.794, 0.921, width + 0.282, 0.048, iron)
  }
  for (const s of sides) {
    const u = x + s * (width / 2 + 0.122)
    f.quad(
      [
        [u, y + 0.926, 0.096],
        [u, y + 0.926, 0.927],
        [u, y + 1.031, 0.927],
        [u, y + 1.031, 0.096],
      ],
      21,
      iron,
    )
  }
  band(f, x, y + 1.015, 0.965, width + 0.355, 0.058, iron)
  if (cap) ledge(f, x, y + dy - 0.095, 1.005, width + 0.41, 0.118, 0.994, zinc)
}

function groundRow(f, g, busy, sign, units, label, first) {
  const span = f.width / units.length
  row(units.length, f.width, (x, i) => {
    const y = g(x),
      t = units[i],
      w = span - 0.28
    const reserved = busy(x, w / 2)
    // Between Papazyan and 25 the downhill end reveals a basement.
    // Keep its grille separate from the occupied windows above.
    const h = Math.min(3.56, first - y - 0.139)
    if (first - y > 5.45) {
      const height = Math.min(1.96, first - y - 4.4)
      for (const s of sides) {
        const u = x + s * span * 0.249
        f.panel(u, first - 0.562 - height, first - 0.562, 0.104, 1.595, 0x8c8682, 6 + (i % 6))
        band(f, u, first - 0.562 - height / 2, 0.129, 0.057, height, linen)
        band(f, u, first - 0.618 - height, 0.147, 1.746, 0.101, 0xba9582)
      }
    }
    if (reserved) return
    if (t === '.') {
      f.panel(x, y + 0.789, y + h - 0.395, 0.105, 1.717, 0x837571, 7 + (i % 5))
      row(7, 1.718, (u) => band(f, u, y + (h + 0.394) / 2, 0.151, 0.044, h - 1.184, iron), x)
      return
    }
    if (t === '|') {
      f.panel(x, y - 0.112, y + 2.77, 0.095, 1.82, 0x483028, 21)
      f.panel(x, y + 0.059, y + 2.437, 0.116, 1.418, 0x8b5941, 8)
      ledge(f, x, y + 2.847, 0.876, 2.394, 0.146, 0.853, zinc)
      return
    }
    const fascia = y + h - 0.367
    const tint = colors[t]
    const l = w * (t === 'v' ? 0.96 : 0.918)
    f.panel(x, y - 0.107, fascia, 0.064, l + 0.196, tint, 21)
    f.panel(
      x,
      y + 0.146,
      fascia - 0.357,
      0.093,
      l,
      0xe1c8aa,
      t === 'r' ? 13 : t === 'g' ? 14 : t === 'b' ? 17 : t === 'a' ? [12, 18, 16, 13, 18, 15, 20][label] : 16,
    )
    for (const side of sides) band(f, x + side * l * 0.236, y + (h - 0.65) / 2, 0.123, 0.066, h - 0.53, tint)
    ledge(f, x, fascia, 0.337, l + 0.212, 0.653, 0.313, tint)
    if (t === 'a' && units[i - 1] !== t) sign(label, x, fascia, l + 0.19, 0.633, 0.362)
    if (t === 'r') {
      const strip = (y, d) => [-1, 1].map((s) => [x + s * l * 0.527, y, d])
      f.quad([...strip(fascia - 0.656, 1.132), ...strip(fascia - 0.314, 0.173).reverse()], 21, tint)
      band(f, x, fascia - 0.745, 1.132, l * 1.054, 0.179, tint)
    }
  })
}

export function stoneWall(b, k, f, top, g, busy, sign) {
  const profile = stone.get(b.id)
  if (!profile || profile[0] !== k) return false
  const [, tone, bays, units, label] = profile,
    w = f.width
  const low = Math.min(g(-w / 2), g(w / 2)),
    high = Math.max(g(-w / 2), g(w / 2))
  const first = high + Math.min(b.h - 2.66 * (b.profile.floors - 1) - 0.52, 3.921)
  const levels = b.profile.floors - 1,
    dy = (top - 0.493 - first) / levels
  f.panel(0, low - 0.38, top, 0.024, w, tone, 27.274)
  ledge(f, 0, first - 0.113, 0.238, w, 0.206, 0.214, 0x845c50)
  ledge(f, 0, top - 0.169, 0.482, w + 0.114, 0.239, 0.471, tone, 1)
  band(f, 0, top - 0.337, 0.204, w, 0.105, zinc)
  row(Math.ceil(w / 0.758), w, (x) => band(f, x, top - 0.447, 0.243, 0.205, 0.176, 0x745146))
  const span = w / bays.length
  row(bays.length, w, (x, i) => {
    if (i % 6 === 2) ledge(f, x - span * 0.485, (top + g(x)) / 2, 0.204, 0.088, top - g(x), 0.104, zinc)
    for (let j = 0; j < levels; j++) {
      const y = first + j * dy
      const seed = (b.id % 97) + i * 31 + j * 23
      // No. 27 has long connected loggias and a strip of enclosed glazing above.
      const type = b.id === 49205980 ? (j === levels - 1 ? 'g' : 'w') : bays[i]
      windowBay(f, x, y, span, dy, type, seed, j === levels - 1)
    }
  })
  if (b.id === 49205980)
    for (let j = 0; j < levels - 1; j++) {
      ledge(f, 0, first + j * dy + 0.53, 1.036, w, 0.948, 0.995, 0xc5a170, 1)
      band(f, 0, first + j * dy + 1.041, 1.052, w, 0.082, zinc)
    }
  groundRow(f, g, busy, sign, units, label, first)
  return true
}
