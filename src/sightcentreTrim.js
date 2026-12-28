// Mouldings and columns of the great houses as plain faces, so that they can lie
// in one piece with the stone they belong to. No browser code.
const PI = Math.PI
// Front, back, the two ends, top and underside of a box that may be rolled.
export function boxFaces(x, y, z, w, h, d, roll = 0) {
  const c = Math.cos(roll), s = Math.sin(roll)
  const at = (i, j, k) => {
    const u = (i * w) / 2, v = (j * h) / 2
    return [x + u * c - v * s, y + u * s + v * c, z + (k * d) / 2]
  }
  return [
    { size: w * h, points: [at(-1, -1, 1), at(1, -1, 1), at(1, 1, 1), at(-1, 1, 1)] },
    { size: w * h, back: true, points: [at(1, -1, -1), at(-1, -1, -1), at(-1, 1, -1), at(1, 1, -1)] },
    { size: h * d, points: [at(1, -1, 1), at(1, -1, -1), at(1, 1, -1), at(1, 1, 1)] },
    { size: h * d, points: [at(-1, -1, -1), at(-1, -1, 1), at(-1, 1, 1), at(-1, 1, -1)] },
    { size: w * d, points: [at(-1, 1, 1), at(1, 1, 1), at(1, 1, -1), at(-1, 1, -1)] },
    { size: w * d, points: [at(-1, -1, -1), at(1, -1, -1), at(1, -1, 1), at(-1, -1, 1)] },
  ]
}
// A round column with a foot of two rings and a head of two rings.
export function pillarFaces(x, z, start, end, r, sides = r < 0.32 ? 8 : 12) {
  const rings = [
    [1.46, start, start + 0.38], [1.26, start + 0.38, start + 0.64], [1, start + 0.64, end - 0.6],
    [1.16, end - 0.6, end - 0.395], [1.32, end - 0.395, end - 0.065],
  ]
  const out = []
  const at = (i, q, y) => [x + q * r * Math.sin((i * 2 * PI) / sides), y, z + q * r * Math.cos((i * 2 * PI) / sides)]
  const way = (i) => [Math.sin((i * 2 * PI) / sides), 0, Math.cos((i * 2 * PI) / sides)]
  for (const [k, [q, lo, hi]] of rings.entries()) {
    const next = rings[k + 1]?.[0] ?? 0
    for (let i = 0; i < sides; i++) {
      out.push({ points: [at(i, q, lo), at(i + 1, q, lo), at(i + 1, q, hi), at(i, q, hi)], normals: [way(i), way(i + 1), way(i + 1), way(i)] })
      // The ledge to the next ring looks up at the foot and down at the head.
      const up = q > next ? 1 : -1, y = [0, up, 0]
      if (next !== q) out.push({ points: [at(i, q, hi), at(i + 1, q, hi), at(i + 1, next, hi), at(i, next, hi)], normals: [y, y, y, y] })
    }
  }
  return out
}
