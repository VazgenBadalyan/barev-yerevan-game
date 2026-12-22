// Two neighbouring buildings in the lane behind Tumanyan 35. The positions
// of the three doors come from the entrance survey. See TUMANYAN.md for
// which details are interpretations.
import { band, casement, iron, ledge, linen, row, sides } from './amiryanStone.js'
import { ac } from './amiryanWest.js'

const copper = 0x9b593e,
  steel = 0x35434b,
  tuff = 0xbf8465,
  wood = 0x613f31
function base(f, w, h, g, paint, edge) {
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.13, h, 0.033, w, paint, 1)
  f.panel(0, -0.13, 0.484, 0.056, w, 0x776b65, 22)
  ledge(f, 0, h - 0.193, 0.28, w, 0.158, 0.239, edge)
  ledge(f, 0, h - 0.056, 0.319, w, 0.098, 0.297, 0x665e59)
}

export function imacOffice(b, k, f, w, h, g, busy) {
  base(f, w, h, g, 0xb58265, steel)
  // A continuous lintel around the business centre, with deeper glazing
  // on the staircase above the main door than on the long side wall.
  const front = k === 2,
    long = k === 1
  const n = long ? 6 : 5
  for (const y of [3.634, 6.943]) ledge(f, 0, y, 0.2, w, 0.135, 0.159, 0xdbc5a5)
  row(n, w - 0.737, (x, i) => {
    if (front && i === 2) {
      for (const s of sides) ledge(f, s * 1.244, 5.032, 0.271, 0.168, 10.045, 0.226, steel)
      for (let j = 0; j < 2; j++) {
        const y = 3.773 + 3.271 * j
        casement(f, 0, y, 2.325, 3.014, 0.116, j, steel, 0x92adbf)
        band(f, 0, y + 1.361, 0.229, 2.293, 0.081, steel)
      }
      return
    }
    if (!busy(x, 1.2)) {
      const ground = g(x)
      casement(f, x, ground + 0.601, 2.014, 2.376, 0.093, i, steel, 0xa5b1b9)
      for (const s of sides) band(f, x + s * 0.586, ground + 1.795, 0.177, 0.044, 2.34, steel)
      ledge(f, x, ground + 0.577, 0.245, 2.146, 0.1, 0.213, steel)
    }
    for (let j = 0; j < 2; j++) {
      const y = 4.071 + j * 3.288
      casement(f, x, y, 1.877, 2.115, 0.106, i + j, linen, 0xa8bbc3)
      ledge(f, x, y - 0.056, 0.264, 2.005, 0.1, 0.204, 0xc4b19c)
      if (long && (i + j) % 3 === 0) ac(f, x + 0.328, y - 0.261)
    }
  })
  if (front) {
    ledge(f, 0.351, 3.109, 0.757, 4.757, 0.652, 0.688, steel)
    ledge(f, 0.351, 3.478, 1.093, 4.946, 0.095, 1.035, 0xb99764)
    for (const s of sides) ledge(f, 0.351 + 1.886 * s, 2.777, 0.67, 0.432, 0.061, 0.423, 0xffedb0)
  }
}

// The low house across from the LAN garden. Keep the door at the left
// end and turn the enclosed wooden balcony toward the courtyard.
export function laneHouse(b, k, f, w, h, g, busy) {
  base(f, w, h, g, tuff, copper)
  const balcony = k === 3
  row(4, w - 0.496, (x, i) => {
    if (!busy(x, 1.083)) {
      const y = g(x) + 0.913
      casement(f, x, y, 1.61, 1.752, 0.093, i, wood)
      row(8, 1.74, (u) => band(f, u, y + 0.863, 0.189, 0.032, 1.794, iron), x)
      for (const dy of [0.321, 1.42]) band(f, x, y + dy, 0.201, 1.797, 0.039, iron)
    }
    if (balcony && i < 3) return
    casement(f, x, 4.157, 1.69, 1.83, 0.109, i + 1, linen)
    ledge(f, x, 4.063, 0.28, 1.92, 0.125, 0.239, wood)
    if (i === 1 || i === 3) ac(f, x + 0.259, 3.656)
  })
  if (balcony) {
    const x = -w * 0.119,
      span = w * 0.715
    ledge(f, x, 3.343, 0.789, span + 0.112, 0.168, 0.715, wood)
    ledge(f, x, 3.871, 0.744, span, 0.912, 0.673, 0x854528, 1)
    row(
      10,
      span,
      (u, i) => {
        f.panel(u, 4.33, 6.39, 0.723, span / 10, 0xa8b7b5, 6 + (i % 4))
        band(f, u - 0.05 * span, 5.33, 0.76, 0.071, 2.167, wood)
        band(f, u, 5.916, 0.775, span / 10, 0.067, linen)
        band(f, u, 3.834, 0.758, 0.04, 0.841, wood)
      },
      x,
    )
    for (const y of [4.31, 6.4]) ledge(f, x, y, 0.797, span + 0.074, 0.119, 0.769, wood)
    ledge(f, x, 6.547, 0.975, span + 0.312, 0.15, 0.921, copper)
    row(4, span, (u) => ledge(f, u, 3.055, 0.575, 0.143, 0.444, 0.521, wood), x)
  }
}
