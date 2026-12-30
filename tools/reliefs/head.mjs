// The head on its pillar before the cloth wall. Everybody knows whom it stands for; here it
// is a plain stone head of an elderly man with a moustache, not a portrait.
// Soft shapes in metres (x right, y up, z to the front), kept as distances from the axis.
const { max, min, hypot, sin, cos, PI, abs, round } = Math
export const rows = 120, cols = 120, high = 0.9

const melt = (a, b, k) => {
  const h = max(k - abs(a - b), 0) / k
  return min(a, b) - h * h * k * 0.25
}
const carve = (a, b, k) => -melt(-a, b, k)
const egg = (x, y, z, [cx, cy, cz], [rx, ry, rz]) => {
  const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, l = hypot(a, b, c), g = hypot(a / rx, b / ry, c / rz)
  return g ? (l * (l - 1)) / g : -min(rx, ry, rz)
}
const rod = (x, y, z, a, b, r0, r1 = r0) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], t = max(0, min(1, ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)))
  return hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t) - r0 - (r1 - r0) * t
}
// A round line through several points.
const cord = (x, y, z, pts, k) => {
  let d = 9
  for (let i = 0; i + 1 < pts.length; i++) d = min(d, rod(x, y, z, pts[i], pts[i + 1], pts[i][3], pts[i + 1][3]))
  return d + (k ?? 0)
}
function stone(X, y, z) {
  const x = abs(X)
  // Skull, broad cheeks and jaw, thick neck.
  let d = egg(x, y, z, [0, 0.575, -0.035], [0.298, 0.326, 0.335])
  d = melt(d, egg(x, y, z, [0, 0.36, 0.03], [0.262, 0.33, 0.268]), 0.09)
  d = melt(d, egg(x, y, z, [0, 0.19, 0.06], [0.236, 0.15, 0.222]), 0.09)
  d = melt(d, rod(x, y, z, [0, 0.112, 0.236], [0.07, 0.118, 0.216], 0.058), 0.06)
  d = melt(d, rod(x, y, z, [0, -0.2, -0.03], [0, 0.26, -0.05], 0.228), 0.05)
  d = melt(d, egg(x, y, z, [0.182, 0.375, 0.165], [0.07, 0.055, 0.075]), 0.07)
  // The bone over the eye and on it the brow, a long thin arch.
  d = melt(d, cord(x, y, z, [[0.03, 0.584, 0.262, 0.028], [0.14, 0.592, 0.238, 0.03], [0.225, 0.535, 0.165, 0.024]]), 0.07)
  d = carve(d, egg(x, y, z, [0.142, 0.462, 0.322], [0.09, 0.056, 0.068]), 0.05)
  d = melt(d, egg(x, y, z, [0.15, 0.528, 0.2], [0.066, 0.026, 0.048]), 0.025)
  d = melt(d, cord(x, y, z, [[0.036, 0.58, 0.293, 0.007], [0.085, 0.594, 0.288, 0.011], [0.15, 0.59, 0.261, 0.011], [0.234, 0.53, 0.174, 0.005]]), 0.016)
  // A large quiet eye. The lids are a thin shell round it, open in the middle.
  const lid = egg(x, y, z, [0.135, 0.452, 0.186], [0.09, 0.068, 0.085])
  d = melt(d, egg(x, y, z, [0.135, 0.452, 0.186], [0.082, 0.06, 0.077]), 0.004)
  d = melt(d, -melt(-lid, y - 0.466 + 2.6 * (x - 0.135) ** 2, 0.004), 0.012)
  d = melt(d, -melt(-lid - 0.002, 0.428 + 2 * (x - 0.135) ** 2 - y, 0.004), 0.016)
  // Nose: a straight narrow back, broad wings.
  d = melt(d, rod(x, y, z, [0, 0.57, 0.274], [0, 0.37, 0.35], 0.027, 0.035), 0.036)
  d = melt(d, egg(x, y, z, [0.04, 0.354, 0.312], [0.027, 0.026, 0.038]), 0.022)
  d = carve(d, egg(x, y, z, [0.022, 0.325, 0.326], [0.01, 0.007, 0.016]), 0.008)
  // From the nose to the corner of the mouth, softly.
  d = carve(d, cord(x, y, z, [[0.086, 0.355, 0.314, 0.001], [0.135, 0.29, 0.294, 0.001], [0.165, 0.24, 0.27, 0.001]]), 0.035)
  // The closed mouth: a straight quiet line between two lips.
  d = melt(d, egg(x, y, z, [0, 0.232, 0.212], [0.13, 0.085, 0.058]), 0.05)
  d = melt(d, cord(x, y, z, [[0, 0.249, 0.295, 0.018], [0.045, 0.248, 0.286, 0.017], [0.1, 0.239, 0.256, 0.011]]), 0.01)
  d = melt(d, cord(x, y, z, [[0, 0.208, 0.295, 0.0215], [0.034, 0.208, 0.289, 0.02], [0.074, 0.211, 0.268, 0.0145], [0.104, 0.217, 0.25, 0.006]]), 0.012)
  d = carve(d, cord(x, y, z, [[0, 0.23, 0.313, 0.005], [0.03, 0.23, 0.309, 0.005], [0.06, 0.23, 0.3, 0.005], [0.085, 0.2295, 0.2905, 0.004], [0.104, 0.229, 0.283, 0.002]]), 0.006)
  d = carve(d, egg(x, y, z, [0, 0.166, 0.322], [0.06, 0.016, 0.02]), 0.045)
  // Moustache: full, it lies on the upper lip and its ends point to the side, not down.
  d = melt(d, cord(x, y, z, [[0.008, 0.287, 0.302, 0.028], [0.05, 0.283, 0.302, 0.0345], [0.099, 0.27, 0.279, 0.031], [0.142, 0.253, 0.248, 0.019], [0.17, 0.241, 0.22, 0.006]]), 0.008)
  d = carve(d, rod(x, y, z, [0, 0.306, 0.338], [0, 0.268, 0.336], 0.003), 0.014)
  // Strands in it.
  for (const [q, w] of [[0.011, 0.001], [-0.007, 0.001]]) d = carve(d, cord(x, y, z, [[0.02, 0.286 + q, 0.33, w], [0.06, 0.28 + q, 0.331, w], [0.104, 0.269 + q, 0.301, w], [0.14, 0.262 + q * 0.5, 0.262, w]]), 0.01)
  // Ears, long and close to the head.
  d = melt(d, egg(x, y, z, [0.283, 0.39, -0.02], [0.034, 0.112, 0.062]), 0.012)
  d = carve(d, egg(x, y, z, [0.322, 0.404, -0.004], [0.018, 0.068, 0.034]), 0.012)
  d = melt(d, egg(x, y, z, [0.278, 0.286, -0.002], [0.026, 0.032, 0.03]), 0.014)
  return d
}
// Corners of the net lie closer together where the face is, and towards the crown.
export const turn = (u) => 2 * PI * (u - 0.5) - 0.85 * sin(2 * PI * (u - 0.5))
const close = (y) => (y < 0.08 ? 0.5 : y < 0.18 ? 1.3 : y < 0.32 ? 3 : y < 0.41 ? 1.9 : y < 0.61 ? 2.5 : 1 / Math.sqrt(max(0.05, 1 - ((y - 0.575) / 0.326) ** 2)))
export const levels = (() => {
  const n = 9000, sum = [0]
  for (let i = 0; i < n; i++) sum.push(sum[i] + close(((i + 0.5) / n) * high))
  return Array.from({ length: rows + 1 }, (_, j) => (sum.findIndex((q) => q >= (sum[n] * j) / rows - 1e-9) / n) * high)
})()

export function head() {
  const far = Buffer.alloc((rows + 1) * (cols + 1) * 2), open = Buffer.alloc((rows + 1) * (cols + 1))
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
    const a = turn(i / cols), y = levels[j], c = sin(a), s = cos(a)
    let r = 0.5
    for (let n = 0; n < 220 && r > 0.001; n++) {
      const d = stone(c * r, y, s * r)
      if (d < 0.0002) break
      r -= max(0.0003, d * 0.6)
    }
    r = max(0, r)
    const o = j * (cols + 1) + i, x = c * r, z = s * r, e = 0.004
    const n = [stone(x + e, y, z) - stone(x - e, y, z), stone(x, y + e, z) - stone(x, y - e, z), stone(x, y, z + e) - stone(x, y, z - e)], l = hypot(...n) || 1
    let dark = 0
    for (const [k, w] of [[0.012, 0.9], [0.03, 0.75], [0.06, 0.5], [0.11, 0.35]]) dark += (w * max(0, k - stone(x + (n[0] / l) * k, y + (n[1] / l) * k, z + (n[2] / l) * k))) / k
    far.writeUInt16LE(round((r / 0.5) * 65535), o * 2)
    open[o] = round(255 * max(0.25, 1 - 0.5 * dark))
  }
  return { rows, cols, high, wide: 0.5, levels: levels.map((q) => +q.toFixed(4)), far: far.toString('base64'), open: open.toString('base64') }
}
