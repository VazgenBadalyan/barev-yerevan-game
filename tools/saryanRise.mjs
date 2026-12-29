// Makes src/saryanRise.json: how much the ground behind Saryan Street is
// lifted above the coarse heights of the map, on a grid of eight metres.
// node tools/saryanRise.mjs [show]
//
// The levels below are heights above the crossing of Saryan and Pushkin
// Street. They follow the photographs of the steps and the open SRTM heights,
// flattened where the rest of the game keeps the city lower than it is.
import { writeFileSync } from 'node:fs'
import { elevation } from '../src/elevation.js'
import { riseAt, fromSteps, uphill, edgeAt } from '../src/saryanRise.js'

const cell = 8, x0 = -7016, z0 = 2600, w = 68, h = 49
const base = (x, z) => elevation(x, z) - riseAt(x, z)
// [s, t, level]: measured from the foot of the steps
const near = [
  [19, 0, 8.7], [24.6, 6, 8.35], [28, -5, 9.1], [28, 4, 9], [31, 0, 9.2], [36, 0, 9.4], [27, 10, 8.6], [27, 20, 8.4], [33, 20, 8.6], [27, 39, 7.8],
  [25, 58, 6.4], [30, 75, 5.4], [30, 90, 3.9], [28, 104, 1.8], [22, 104, 0.5], [14.5, 97, 1], [11, 101, 0.2], [16, 110, 0], [16, 125, 0], [16, 145, 0], [28, 122, 1.1],
  [44, 20, 9.4], [44, 45, 8.9], [50, 60, 9], [58, 45, 11], [58, 67, 10.6], [67, 96, 10.4], [50, 90, 6.8], [44, 119, 3.6], [61, 145, 4.8], [42.5, 168, 1.9],
  [50, -5, 10.7], [60, -4, 11.9], [66, 0, 12.6], [66, 38, 12.6], [72, -4, 13.3], [78, -15, 13.8], [82, -22, 13.7], [83, -33, 13.2], [82, -63, 11.2], [83, -90, 9.2], [84, -124, 5.4], [85, -150, 3],
  [34.5, -21, 8.4], [35.2, -60, 7.2], [36.6, -100, 5.4], [37.6, -140, 2.1], [38.5, -165, 0.2], [40, -21, 9],
  [51, -21, 10], [51, -60, 9], [51, -90, 7.8], [51, -125, 4.4], [53, -160, 0.5], [70, -160, 1.2],
  // the court of the Composers' House above the garages, the house, the street behind it
  [80, 5, 17.3], [88, -10, 17.4], [88, 12, 17.6], [88, 30, 17], [84, 45, 16.3], [97, 0, 18.2], [97, 20, 18.1], [112, 0, 19], [127, 0, 19.3], [127, 20, 18.9],
  [92, -30, 16.6], [96, 50, 15.8], [95, 75, 13.6], [90, 100, 11.6],
]
// [x, z, level]
const far = [
  [-6730, 2787, 19.2], [-6725, 2788, 19.2], [-6702, 2772, 18.4], [-6680, 2757, 17], [-6657, 2741, 14.8], [-6634, 2725, 12.4], [-6635, 2690, 11.8], [-6635, 2655, 11], [-6635, 2628, 10.5],
  [-6615, 2721, 10.4], [-6600, 2720, 8.7], [-6580, 2720, 6.7], [-6560, 2720, 4.7], [-6530, 2715, 2.2], [-6545, 2762, 0.5],
  [-6768, 2781, 16.9], [-6800, 2773.5, 14.4], [-6841, 2764, 11.8], [-6874, 2762, 11.4], [-6765, 2757, 15.8], [-6760, 2725, 14.4], [-6745, 2700, 12.8], [-6700, 2735, 17], [-6700, 2700, 13.4], [-6655, 2700, 12.3],
  [-6790, 2720, 12.4], [-6820, 2700, 10.6], [-6825, 2730, 11.6], [-6790, 2690, 11], [-6810, 2670, 10],
  [-6873, 2790, 11.4], [-6880, 2825, 11.2], [-6896, 2850, 11.2], [-6918, 2872, 11.4], [-6843, 2800, 11.6], [-6843, 2836, 11.2], [-6843, 2861, 10.7], [-6843, 2885, 10.2],
  [-6885, 2725, 11], [-6893, 2700, 10.4], [-6903, 2670, 9.6],
  [-6801, 2801, 14.4], [-6780, 2812, 15.2], [-6735, 2801, 18], [-6765, 2835, 13.9], [-6735, 2835, 14.4], [-6820, 2847, 11.6], [-6790, 2847, 12], [-6775, 2873, 9.8], [-6750, 2857, 12.2], [-6755, 2873, 10.4], [-6815, 2872, 10], [-6790, 2890, 7.2],
  [-6930, 2700, 7.6], [-6950, 2745, 5.6], [-6955, 2830, 6.4], [-6930, 2785, 8.4],
]
// nothing changes here
const still = [[-6815, 2912], [-6815, 2928], [-6795, 2935], [-6770, 2945], [-6775, 2970], [-6765, 2958], [-6843, 2910], [-6925, 2900], [-6950, 2905], [-6990, 2700], [-6990, 2760], [-6990, 2830], [-6515, 2760], [-6510, 2720], [-6530, 2690], [-6560, 2690], [-6590, 2655], [-6635, 2612], [-6700, 2625], [-6770, 2640], [-6830, 2630], [-6900, 2625], [-6545, 2800], [-6560, 2790]]

const n = w * h, at = (i, j) => j * w + i
const lie = Float64Array.from({ length: n }, (_, k) => base(x0 + (k % w) * cell, z0 + Math.floor(k / w) * cell))
const fixed = Uint8Array.from({ length: n }, (_, k) => +(k % w < 2 || k % w > w - 3 || k < 2 * w || k >= n - 2 * w))
// The south-east side of the brink keeps the street level, but the hill itself
// may run on under it. Only what no wall holds back is tied down there.
const wants = []
const want = (x, z, level, weight) => {
  const a = (x - x0) / cell, b = (z - z0) / cell, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j
  wants.push({ k: [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)], c: [(1 - u) * (1 - v), u * (1 - v), (1 - u) * v, u * v], level, weight })
}
for (const [s, t, level] of near) { const p = fromSteps(s, t); want(p.x, p.z, level, s < 45 && Math.abs(t) < 45 ? 12 : 3) }
for (const [x, z, level] of far) want(x, z, level, 3)
for (const [x, z] of still) want(x, z, base(x, z), 4)
const terms = []
for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
  if (i > 0 && i < w - 1) terms.push([[at(i - 1, j), at(i, j), at(i + 1, j)], [1, -2, 1], 1])
  if (j > 0 && j < h - 1) terms.push([[at(i, j - 1), at(i, j), at(i, j + 1)], [1, -2, 1], 1])
  if (i < w - 1 && j < h - 1) terms.push([[at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)], [1, -1, -1, 1], 1.4])
}
// far from every wish the ground prefers to stay as it is
const wished = (x, z) => { const { s, t } = uphill(x, z); return s > edgeAt(t) - 14 && t > -135 && t < 130 && s < 175 }
for (let k = 0; k < n; k++) {
  const x = x0 + (k % w) * cell, z = z0 + Math.floor(k / w) * cell
  if (!wished(x, z)) terms.push([[k], [1], 0.012, lie[k]])
}
const all = [...terms.map(([k, c, weight, level = 0]) => ({ k, c, weight, level })), ...wants]
// conjugate gradients on the free nodes
const T = Float64Array.from(lie)
const times = (v) => { const out = new Float64Array(n); for (const q of all) { let r = 0; for (let m = 0; m < q.k.length; m++) r += q.c[m] * v[q.k[m]]; r *= q.weight; for (let m = 0; m < q.k.length; m++) out[q.k[m]] += q.c[m] * r } for (let k = 0; k < n; k++) if (fixed[k]) out[k] = 0; return out }
const right = new Float64Array(n)
for (const q of all) for (let m = 0; m < q.k.length; m++) right[q.k[m]] += q.c[m] * q.level * q.weight
const start = times(T), r = right.map((v, k) => (fixed[k] ? 0 : v - start[k])), p = Float64Array.from(r)
let rr = r.reduce((q, v) => q + v * v, 0)
for (let step = 0; step < 6000 && rr > 1e-9; step++) {
  const Ap = times(p), a = rr / p.reduce((q, v, k) => q + v * Ap[k], 0)
  for (let k = 0; k < n; k++) { T[k] += a * p[k]; r[k] -= a * Ap[k] }
  const next = r.reduce((q, v) => q + v * v, 0), b = next / rr
  for (let k = 0; k < n; k++) p[k] = r[k] + b * p[k]
  rr = next
}
const rows = Array.from({ length: h }, (_, j) => Array.from({ length: w }, (_, i) => fixed[at(i, j)] ? 0 : Math.round((T[at(i, j)] - lie[at(i, j)]) * 100)))
writeFileSync(new URL('../src/saryanRise.json', import.meta.url), JSON.stringify({ x0, z0, cell, rows }) + '\n')
const lift = (k) => rows[Math.floor(k / w)][k % w] / 100
console.log('nodes', n, 'left', rr.toExponential(1), 'highest lift', Math.max(...rows.flat()) / 100, 'lowest', Math.min(...rows.flat()) / 100)
if (process.argv[2]) for (const q of wants) { let v = 0; for (let m = 0; m < 4; m++) v += q.c[m] * (lie[q.k[m]] + lift(q.k[m])); if (Math.abs(v - q.level) > 0.5) console.log('off', q.k[0] % w * cell + x0, Math.floor(q.k[0] / w) * cell + z0, 'want', q.level.toFixed(1), 'got', v.toFixed(1)) }
