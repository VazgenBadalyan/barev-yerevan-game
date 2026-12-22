import { label } from './engine.js'
import { frame } from './sites.js'

export const courtyardSite = frame(-6000 - 157.6, 3000 + 352.45, -0.8041)
const graphite = 0x28282b,
  bronze = 0x52443a
const panels = [0xf4e5c2, 0xe9d4ac, 0xebd7b7, 0xefe0bb, 0xf5e4c6]

// Both wings use the L-shaped building outline. The reveals alternate
// at the floor slabs, with a dark vertical seam beside each tall window.
export function courtyard(f, outline, level) {
  outline(75.4, graphite, (e, w, h) => {
    e.panel(0, -1.1, h, 0.011, w, graphite, 21)
    const bays = Math.round(w / 2.32) || 1,
      bay = w / bays
    const step = (h - 4.36) / 22
    for (let j = 0; j < bays; j++) {
      const x = (j + 0.5) * bay - w / 2
      const glazed = bay * 0.362
      for (let k = 0; k < 22; k++) {
        const low = 4.36 + k * step,
          mid = low + step * 0.5
        const shift = k % 2 === 0 ? 1 : -1
        const u = x - shift * (bay - glazed) * 0.5
        const wall = panels[(j * 23 + k * 7 + j * k) % panels.length]
        e.panel(
          u,
          low + 0.18,
          low + step - 0.11,
          0.064,
          glazed - 0.044,
          0xacc0cd,
          6 + ((k + j * 5) % 6),
          0.71,
        )
        e.panel(
          x + shift * glazed * 0.5,
          low + 0.02,
          low + step - 0.021,
          0.334,
          bay - glazed - 0.026,
          wall,
          21,
          0.94,
        )
        e.panel(u, low + 0.54, low + 0.624, 0.089, glazed, bronze, 21)
        const side = x + shift * (glazed - bay * 0.5)
        e.quad(
          [
            [side, low, 0.049],
            [side, low, 0.332],
            [side, low + step, 0.332],
            [side, low + step, 0.049],
          ],
          21,
          0x594e45,
        )
        if (k < 5) e.box(bronze, side, mid, 0.224, 0.065, step, 0.25)
      }
    }
    for (let j = 0; j < bays; j++) {
      const u = (j + 0.5) * bay - w / 2
      if (j % 4 < 2) e.panel(u, 0.05, 4.18, 0.097, bay - 0.081, 0x8a8481, 12)
      else e.panel(u, 0.05, 4.18, 0.097, bay - 0.081, 0x798895, 8)
      e.panel(u, 0.05, 0.43, 0.103, bay - 0.081, graphite, 21)
      e.panel(u, 3.07, 4.16, 0.108, bay - 0.08, bronze, 21)
      if (j % 6 === 2 || j % 6 === 3 || j % 6 === 5) {
        e.box(graphite, u, 3.754, 0.552, bay - 0.093, 1.426, 0.104, 0.487)
        e.box(bronze, u, 3.143, 0.895, bay - 0.093, 0.088, 0.109)
      }
      e.box(graphite, u - bay / 2, 2.12, 0.168, 0.102, 4.334, 0.13)
      e.box(bronze, u, 3.04, 0.161, bay, 0.087, 0.126)
    }
    e.box(graphite, 0, 4.31, 0.145, w, 0.276, 0.382)
    e.box(graphite, 0, h - 0.08, 0.162, w, 0.222, 0.431)
  })
  // Dark ribbed porte-cochère with a terrace of square sunshades above.
  const logo = label('C O U R T Y A R D', '#201f22', '#f9edd9', 9)
  function deck(g, x, w, depth) {
    g.box(graphite, x, 4.42, depth / 2, w, 0.46, depth)
    for (const k of [-1, 1]) {
      const u = x + k * (w * 0.5 - 0.285),
        d = depth - 0.291
      const [X, Z] = g.point(u, d),
        y = level(X, Z)
      g.box(0xaf967f, u, 2.14 + y / 2, d, 0.495, 4.32 - y, 0.495)
      g.box(graphite, u, y + 0.32, d, 0.54, 0.64, 0.54)
      g.box(graphite, u, 5.11, depth * 0.5, 0.13, 1.04, depth)
    }
    g.box(graphite, x, 5.074, depth, w, 1.142, 0.142)
    for (let i = 0; i < Math.floor(w / 0.166); i++)
      g.box(0x494444, x - w * 0.5 + 0.103 + i * 0.166, 5.071, depth + 0.114, 0.046, 1.102, 0.118)
    g.sign(logo, x + w * 0.21, 5.094, depth + 0.202, 5.17, 0.61)
    for (let i = -1; i <= 1; i++) {
      const u = x + i * 4.27
      g.box(bronze, u, 5.855, depth / 2, 0.084, 2.59, 0.091)
      const p = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([l, r]) => [u + 1.992 * l, 6.64, depth / 2 + r * 1.74])
      for (let j = 0; j < 4; j++)
        g.quad(
          [p[j], p[(j + 1) % 4], [u, 7.16, depth / 2], [u, 7.16, depth / 2]],
          21,
          j % 2 ? 0xdcc3a3 : 0xf8e7d3,
        )
    }
  }
  deck(f, 1.65, 21.36, 3.47)
  deck(f.shift(25, -7.05), 0, 22.51, 4.42)
  f.box(0x443936, 0, 1.709, 0.243, 4.99, 3.387, 0.38)
  for (const k of [-1, 1]) {
    f.panel(1.14 * k, 0.023, 3.133, 0.452, 2.206, 0xc1d0cf, 7)
    f.box(0xb19365, k * 0.155, 1.353, 0.529, 0.052, 1.278, 0.079)
  }
  f.sign(label('ՏԵՐՅԱՆ   5', '#2e2b29', '#efddba', 4), 3.223, 1.737, 0.252, 1.13, 0.352)
}
