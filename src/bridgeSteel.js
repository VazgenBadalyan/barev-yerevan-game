import { deck, length, half, flights, porch } from './khanjyanBridge.js'
import { ledge, row, sides } from './amiryanStone.js'
const steel = 0x767974,
  pale = 0xabaea6,
  charcoal = 0x484b47,
  gold = 0xb38546
// Closed on the underside and the back so the two driving directions
// see the same stringers. All the metalwork goes in one masonry batch.
function bar(f, x, y, z, w, h, d, color, kind = 21) {
  ledge(f, x, y, z + d * 0.5, w, h, d, color, kind)
  f.panel(x, y - h * 0.5, y + h * 0.5, z - d * 0.5, w, color, kind, 0.87)
}
function slope(f, x, y, u, v, z, h, d, color) {
  const a = [x, y - h / 2],
    b = [u, v - h / 2],
    c = [u, v + h / 2],
    e = [x, y + h / 2]
  for (const dir of sides)
    f.quad(
      [a, b, c, e].map((p) => [...p, z + (dir * d) / 2]),
      21,
      color,
      null,
      dir === 1 ? 0.85 : 0.72,
    )
  for (const [s, t] of [
    [a, b],
    [c, e],
  ])
    f.quad(
      [
        [...s, z - d / 2],
        [...s, z + d / 2],
        [...t, z + d / 2],
        [...t, z - d / 2],
      ],
      21,
      color,
      null,
      s === a ? 0.55 : 1,
    )
}
export function crossingSteel(f) {
  schoolApproach(f)
  const w = 2 * half
  bar(f, 0, deck - 0.226, length / 2, w + 0.077, 0.45, length + w, 0x777570, 27.21)
  // Deep beams, transverse ribs and the two pairs of supports.
  for (const s of sides) {
    bar(f, s * 1.138, deck - 0.623, length / 2, 0.262, 0.5, length + w, steel)
    bar(f, s * 1.138, deck - 0.855, length / 2, 0.392, 0.087, length + w, charcoal)
    bar(f, s * half, deck - 0.147, length / 2, 0.117, 0.103, length + w, gold)
    for (const q of flights) {
      bar(f, s * 1.024, (deck - 0.54) / 2, q.z, 0.442, deck - 0.54, 1.181, 0xaba89b, 27.2)
      bar(f, s * 1.024, 0.275, q.z, 0.632, 0.55, 1.443, 0x79726b, 27.25)
    }
  }
  row(15, length, (z) => bar(f, 0, deck - 0.574, z + 0.5 * length, w, 0.204, 0.248, steel))
  for (const q of flights) {
    bar(f, 0, deck - 0.757, q.z, w + 0.12, 0.729, 1.531, 0x9c968e, 27.13)
    for (const { x, y, w: width } of q.steps) {
      bar(f, x, y - 0.104, q.z, width + 0.005, 0.208, w, 0xa7a392, 27.22)
      bar(f, x + q.side * (width / 2 - 0.038), y - 0.015, q.z, 0.081, 0.036, w + 0.011, 0x625b53)
    }
    for (const s of sides) {
      const z = q.z + s * half
      for (const [a, b, lo, hi] of q.spans) {
        const x = q.x(a),
          u = q.x(b)
        slope(f, x, lo - 0.157, u, hi - 0.157, z, 0.453, 0.125, steel)
        slope(f, x, lo - 0.255, u, hi - 0.255, z - s * half, 0.117, w - 0.17, charcoal)
        for (const r of [0.327, 0.782, 1.113])
          slope(f, x, lo + r, u, hi + r, z, 0.064, 0.071, r > 1 ? pale : steel)
        const n = Math.ceil(Math.abs(x - u) / 0.152)
        for (let i = 0; i < n; i++) {
          const t = i / n
          const d = i % 8 ? 0.027 : 0.074
          bar(f, x + t * (u - x), lo + t * (hi - lo) + 0.584, z, d, 1.035, d, steel)
        }
      }
    }
    // Raised screens on the outside of the right-angle turn.
    for (const r of [0.291, 1.084, 2.796]) {
      bar(f, 0, deck + r, q.z + q.side * half, w, 0.092, 0.095, steel)
      bar(f, -q.side * half, deck + r, q.z, 0.099, 0.092, w, steel)
    }
    row(17, w, (u) => {
      bar(f, u, deck + 0.535, q.z + q.side * half, 0.037, 1.07, 0.045, steel)
      bar(f, -q.side * half, deck + 0.535, q.z + u, 0.047, 1.07, 0.035, steel)
    })
    for (const s of sides) bar(f, s * half, deck + 1.413, q.z + q.side * half, 0.118, 2.826, 0.118, steel)
  }
  // Cross-beams and open square frames above the rail. Keep the view
  // between the posts clear at eye level. A metal screen backs the centre.
  const span = length - w
  for (const s of sides) {
    const x = s * half
    for (const y of [0.252, 1.114, 2.796, 3.023])
      bar(f, x, deck + y, length / 2, 0.119, y > 2 ? 0.172 : 0.069, span, steel)
    row(154, span, (z) => bar(f, x, deck + 0.634, z, 0.041, 0.91, 0.036, steel), length / 2)
    row(6, span, (z) => bar(f, x, deck + 1.746, z, 0.066, 2.354, 0.068, pale), length / 2)
    for (let j = 0; j < 13; j++) {
      const z = half + (span * j) / 12
      bar(f, x, deck + 1.56, z, 0.149, 3.133, 0.166, steel)
      if (j % 2 === 0) {
        bar(f, x, deck + 3.329, z, 0.044, 0.86, 0.048, charcoal)
        bar(f, x, deck + 3.751, z, 0.169, 0.083, 0.143, steel)
      }
      if (s === 1) bar(f, 0, deck + 2.854, z, w, 0.104, 0.096, steel)
    }
    const u = x + s * 0.136
    bar(f, u, deck + 1.51, length / 2, 0.112, 2.607, 5.48, 0x724729)
    row(
      17,
      5.23,
      (z, i) => {
        bar(f, u + s * 0.082, deck + 1.506, z, 0.057, 2.345, 0.293, i % 2 ? 0xb48947 : 0xd0a059)
        bar(f, u + s * 0.121, deck + 1.506, z, 0.051, 1.986 - Math.abs(8 - i) * 0.213, 0.214, 0x8d552c)
      },
      length * 0.5,
    )
  }
}

function schoolApproach(f) {
  const p = porch
  for (const [x, z, w, d] of [
    [-30.7, -2.889, 69.55, 1.728],
    [-20.3, -0.166, 9.14, 3.713],
    [18.216, length, 3.916, 3.061],
    [-27.32, -4.566, 3.93, 1.763],
    [-29.523, -7.789, 1.12, 8.274],
    [-9.734, -11.596, 27.31, 1.12],
    [4.152, -7.368, 1.244, 9.578],
  ]) {
    bar(f, x, -0.037 + 0.003 * (d % 3), z, w, 0.171, d, 0xc2b196, 27.21)
  }
  for (let i = 0; i < p.count; i++) {
    const top = (i + 1) * p.rise
    const z = p.start - (i + 0.5) * p.pitch
    bar(f, p.center, top / 2, z, p.half * 2, top, p.pitch + 0.014, 0xad9580, 27.21)
    bar(f, p.center, top - 0.011, z + p.pitch * 0.387, p.half * 2, 0.026, 0.076, 0x705e52)
  }
  const height = p.count * p.rise
  const last = p.start - p.pitch * p.count
  bar(f, p.center, height / 2, (last - 12.746) / 2, p.half * 2, height, last + 12.746, 0xb9a891, 27.26)
  for (const s of sides) {
    const x = p.center + s * p.half
    for (let j = 0; j <= p.count; j++) {
      const z = p.start - p.pitch * j
      bar(f, x, (j * p.rise + 0.309) / 2, z, 0.263, j * p.rise + 0.329, p.pitch + 0.017, 0x947968, 27.28)
      if (!(j % 2)) bar(f, x, j * p.rise + 0.654, z, 0.062, 1.023, 0.063, steel)
    }
    for (const y of [0.624, 1.163]) {
      for (const u of sides)
        f.quad(
          [
            [x + 0.045 * u, y, p.start],
            [x + 0.045 * u, y + height, last],
            [x + 0.045 * u, y + height + 0.076, last],
            [x + 0.045 * u, y + 0.076, p.start],
          ],
          21,
          steel,
        )
      bar(f, x, y + height + 0.04, (last - 12.629) / 2, 0.092, 0.079, last + 12.629, steel)
    }
    bar(f, x, height * 0.5, -11.44, 0.257, height + 0.442, 2.412, 0x987666, 27.29)
    bar(f, x, height + 0.618, -12.48, 0.087, 1.204, 0.082, steel)
  }
}
