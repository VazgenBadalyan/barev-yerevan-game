import { box, orb, mat, label } from './engine.js'
import { roundel } from './beerHall.js'
// Canvas outside the No. 3 colonnade and the garden-facing restaurant
// rows. Keeping the support line out of the arcade leaves its doors open.
const wine = 0x88222d,
  burgundy = 0x6f1421,
  ivory = 0xffe5b0,
  walnut = 0x633a25,
  iron = 0x322c27
export const gardens = new Map([
  ['PAULANER', [0x17305c, 0xc49a3a, 'beer']],
  ['Charles', [burgundy, 0xcca55d, 'brass']],
  ['Gotcha', [0x8e2b2a, 0xeee3c7, 'slats']],
  ['Limone', [wine, 0xe8d6af, 'lemon']],
  ['Bartard', [0x782635, 0xc8a17a, 'slats']],
  ['Retro Café', [0x86333c, walnut, 'brass']],
  ['CAFEOPIA', [0x83232e, 0xc89c69, 'woven']],
  ['DABOO   •   ԲԱՐ', [0x8c2731, 0xe0d7bf, 'woven']],
  ['Saroyan Pub', [0x922623, 0xe2d9c4, 'woven']],
  ['Malocco', [0x22634e, 0x977753, 'coffee']],
  ['CASCADE   CHOCOLATERIA', [0x972e2c, 0xb98959, 'coffee']],
  ['WINE REPUBLIC', [0x282627, 0x402821, 'vine']],
  ['THE COAST', [0x264e57, 0xb48c64, 'coast']],
])
function bloom(f, x, y, z, r, c) {
  const [u, v] = f.point(x, z)
  orb(c, u, y, v, r, r * 0.76, r * 0.92, null, 0.2, x, 0.23, false)
}
function rail(f, x, z, w, style, metal) {
  const white = style === 'woven'
  const c = white ? 0xe8dfce : metal
  const h = white ? 0.89 : 0.57
  f.box(c, x, h * 0.52, z, w, 0.048, 0.067)
  for (const k of [-1, 1]) {
    f.box(c, x + k * (w * 0.5 - 0.026), h * 0.5, z, 0.053, h, 0.065)
    f.box(c, x, h * 0.51 + k * (h * 0.5 - 0.046), z, w, 0.066, 0.08)
  }
  if (white) {
    for (let i = 0; i < Math.floor(w / 0.42); i++)
      for (const k of [-1, 1])
        f.box(c, x - w * 0.5 + 0.26 + i * 0.42, 0.423, z, 0.017, 0.815, 0.021, k * 0.432, false)
    f.box(c, x, 0.869, z, w, 0.266, 0.32)
    f.box(0x403325, x, 1.01, z, w - 0.062, 0.026, 0.274)
  } else {
    f.box(0x3a2922, x, 0.32, z, w - 0.046, 0.396, 0.295)
    for (let j = 0; j < 4; j++)
      f.box(j % 2 ? 0xad6240 : 0x965c36, x, 0.175 + j * 0.094, z + 0.152, w - 0.086, 0.084, 0.031)
    for (let j = -1; j <= 1; j++)
      f.box(iron, x + j * (w * 0.5 - 0.054), 0.336, z + 0.176, 0.048, 0.483, 0.053)
  }
  const n = Math.ceil(w * 4)
  for (let j = 0; j < n; j++) {
    const a = x + w * ((j + 0.5) / n - 0.5),
      y = h + 0.143 + Math.cos(a * 4) * 0.072
    bloom(f, a, y, z, 0.336, j % 2 ? 0x31552c : 0x526c2e)
    if (j % 3 !== 1)
      bloom(
        f,
        a + 0.08,
        y + 0.077,
        z + 0.093,
        0.12,
        style === 'lemon' ? 0xffbe28 : j % 2 ? 0xcb2834 : 0xf36a5e,
      )
  }
}
function panel(f, x, y, z, w, reach, color) {
  const [u, v] = f.point(x, z + reach / 2)
  const slope = 0.208
  box(color, u, y, v, w, 0.071, reach / Math.cos(slope), null, slope, f.yaw)
  for (const k of [-1, 1]) {
    const [a, b] = f.point(x + k * (w * 0.5 - 0.036), z + reach / 2)
    box(0x443833, a, y - 0.048, b, 0.048, 0.052, reach / Math.cos(slope), null, slope, f.yaw)
  }
}
export function gardenBays(f, name, w, items, sign, recessed, obstacle) {
  const [red, metal, style] = gardens.get(name)
  const n = Math.max(2, Math.round(w / 4.37))
  const offset = recessed ? 4.68 : 0.29
  const reach = recessed ? 1.23 : 2.69
  const edge = offset + reach,
    low = recessed ? 2.87 : 2.59
  const width = recessed ? w + 0.5 : w
  for (let j = 0; j < n; j++) {
    const bay = width / n,
      u = bay * (j - (n - 1) * 0.5)
    panel(f, u, low + 0.12 + reach * 0.106, offset, bay - 0.026, reach, red)
    f.box(red, u, low, edge, bay - 0.028, 0.24, 0.063)
    f.box(metal, u, low + 0.12, edge + 0.025, bay - 0.018, 0.04, 0.075)
    f.box(ivory, u, low - 0.098, edge + 0.036, bay - 0.032, 0.026, 0.022)
    if (recessed) f.box(metal, u, low + 0.33, offset, bay, 0.08, 0.118)
    // A warm pendant and a small illuminated bar over each bay.
    const cord = style === 'vine' ? 0.58 : 0.37
    f.box(iron, u, 2.797 - cord / 2, 0.825, 0.021, cord, 0.021)
    f.box(style === 'coast' ? 0xb9a586 : walnut, u, 2.79 - cord, 0.825, 0.393, 0.138, 0.393)
    f.box(mat.bulb, u, 2.704 - cord, 0.825, 0.332, 0.049, 0.332)
    f.box(mat.bulb, u, 2.826, 0.269, bay * 0.84, 0.034, 0.061)
  }
  // Valance typography is printed separately from the sign over the door.
  const letters = label(name, '#' + red.toString(16).padStart(6, '0'), '#fff0d4', 10)
  for (const side of [-1, 1]) {
    const x = side * (width * 0.5 - 0.12)
    f.box(metal, x, low * 0.5, edge - 0.087, 0.061, low, 0.075)
    f.box(iron, x, 0.068, edge - 0.087, 0.21, 0.136, 0.232)
    obstacle(f, x, edge - 0.087, 0.104, 0.115, low)
    f.sign(
      letters,
      side * width * (0.5 - 0.5 / n),
      low + 0.002,
      edge + 0.037,
      Math.min(2.916, width / n - 0.13),
      0.167,
    )
    const len = Math.min(3.27, width * 0.5 - 1.96)
    const bar = side * (1.196 + len * 0.5),
      d = edge - 0.27
    rail(f, bar, d, len, style, metal)
    obstacle(f, bar, d, len, 0.32, 1)
    if (style === 'vine' || style === 'brass' || style === 'lemon') {
      for (let i = 0; i < 12; i++) {
        const a = side * (width * 0.5 - 0.18 - 0.236 * i)
        bloom(f, a, low + 0.21 + 0.082 * Math.sin(i), edge - 0.235, 0.43, i % 2 ? 0x3b5227 : 0x648036)
        if (i % 2 === 0) bloom(f, a, low + 0.09, edge - 0.095, 0.157, style === 'lemon' ? 0xe9b323 : 0xb52637)
      }
    }
  }
  if (recessed) {
    f.sign(sign, 0, 3.644, offset + 0.062, 4.13, 0.505)
  } else if (style === 'beer') {
    // One on the bare wall towards Charles, one over the awning for whoever walks along it.
    const x = 0.62 - width * 0.5
    f.box(iron, x, 4.3, 0.62, 0.05, 0.06, 1.24)
    roundel(f.shift(x, 0.72, Math.PI * 0.5), 3.79, 0.96, true)
    roundel(f.shift(-width * 0.5 - 1.33, 0), 2.42, 1.16)
  } else if (items) {
    const x = width * 0.5 - 0.486
    const dir = f.shift(x, 0.87, Math.PI * 0.5)
    f.box(iron, x, 3.647, 0.684, 0.069, 0.083, 1.17)
    dir.box(metal, 0, 3.238, 0, 0.869, 0.784, 0.106)
    for (const k of [0, Math.PI]) {
      const q = dir.shift(0, 0, k)
      q.sign(
        label(style === 'coffee' ? 'ՍՈՒՐՃ' : name.split(' ')[0], '#272523', '#fbe8ba', 1.6),
        0,
        3.238,
        0.058,
        0.797,
        0.699,
      )
    }
  }
}
