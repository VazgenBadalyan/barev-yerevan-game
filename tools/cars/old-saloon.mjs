// The square four-door saloon that has been on Armenian roads since the eighties.
// Drawn from its published size and from photographs (see CREDITS.md).
import { bent, block, both, box, circle, curve, discs, drawn, ease, either, flowing, grown, rounded, turned } from './solid.mjs'

const { max, min, hypot, abs, PI, cos, sin } = Math
const front = 1.4, rear = front - 2.424, wheelY = 0.283, arch = 0.335
// ---------------------------------------------------------------- the body
const plan = curve([[-2, 0.772], [-1.7, 0.792], [-1, 0.803], [0, 0.806], [1, 0.803], [1.7, 0.79], [2, 0.772]])
const flank = bent([[0.18, 0.05], [0.3, 0.018], [0.345, 0.011], [0.352, 0.003], [0.5, 0], [0.688, 0.001], [0.696, 0.008], [0.8, 0.019], [0.95, 0.045]])
const top = curve([[-2, 0.905], [-1.7, 0.925], [-1.1, 0.935], [0, 0.93], [0.9, 0.925], [1.4, 0.895], [1.98, 0.842]])
const nose = bent([[0.2, 0.09], [0.42, 0.06], [0.5, 0.012], [0.53, 0], [0.8, 0.012], [0.9, 0.03]]), back = bent([[0.2, 0.12], [0.42, 0.05], [0.55, 0.012], [0.58, 0], [0.86, 0.022], [0.872, 0.004], [0.95, 0.012]])
const lip = (z, y) => Math.max(...[front, rear].map((c) => { const q = hypot(z - c, y - wheelY) - arch; return q < 0 ? 0.016 : 0.016 * (1 - ease(0.012, 0.05, q)) })) * ease(0.17, 0.3, y)
const wide = (y, z) => plan(z) - flank(y) + lip(z, y)
const roof = curve([[-1.1, 1.36], [-0.75, 1.408], [-0.3, 1.432], [0.05, 1.432], [0.35, 1.413], [0.6, 1.36]])
const screen = curve([[0.9, 0.93], [1.15, 0.665], [1.4, 0.435]]), glass = curve([[0.9, -1.13], [1.15, -0.935], [1.4, -0.715]])
const post = curve([[0.88, 0.712], [1.1, 0.668], [1.3, 0.62], [1.43, 0.58]])
function solid(x, y, z) {
  // The bonnet steps up in the middle, as wide as the grille.
  const raised = z > 0.8 ? 0.02 * (1 - ease(0.325, 0.395, x)) * ease(0.85, 1.3, z) : 0, crown = 0.014 * (1 - (x / 0.8) ** 2)
  let body = both(x - wide(y, z), y - top(z) - raised - crown, 0.022)
  body = both(body, z - (1.982 - nose(y) - 0.045 * (x / 0.8) ** 2.5), 0.026)
  body = both(body, -1.962 + back(y) + 0.03 * (x / 0.8) ** 2.5 - z, 0.024)
  body = both(body, 0.205 + 0.075 * ease(1.5, 1.75, abs(z)) - y, 0.02)
  let cabin = both(x - post(y) - 0.012 * (1 - ((z + 0.1) / 1) ** 2), y - roof(z) + 0.03 * (x / 0.6) ** 2.4, 0.05)
  cabin = both(cabin, (z - screen(y) + 0.085 * (x / 0.7) ** 2) * 0.72, 0.035)
  cabin = both(cabin, (glass(y) + 0.06 * (x / 0.7) ** 2 - z) * 0.75, 0.035)
  return either(body, both(cabin, 0.45 - y, 0.02), 0.012)
}
// ---------------------------------------------------------------- windows, lamps and gaps
const arcs = [front, rear].map((c) => ({ view: 'side', shape: circle(c, wheelY, arch, 48), to: 'gone' }))
const daylight = rounded([[0.6, 0.965, 0.03], [0.345, 1.34, 0.07], [-0.645, 1.348, 0.06], [-0.905, 0.968, 0.03]], 0.03, 6), B = -0.155
const pane = (shape, i) => { const s = rounded(shape, 0.022, 5); return [{ view: 'side', from: 'trim_gloss frame', shape: grown(s, 0.008), to: 'chrome edge' + i, deep: 0.002 }, { view: 'side', from: 'chrome edge' + i, shape: s, to: 'glass', deep: 0.006, wall: 'trim_gloss' }] }
const above = (x, y) => y > 0.93
const wind = rounded([[-0.655, 0.955, 0.05], [0.655, 0.955, 0.05], [0.555, 1.365, 0.06], [-0.555, 1.365, 0.06]], 0.05, 6), rearWindow = rounded([[-0.635, 0.985, 0.05], [0.635, 0.985, 0.05], [0.545, 1.355, 0.06], [-0.545, 1.355, 0.06]], 0.05, 6)
const gap = (line, view = 'side', more = {}) => ({ view, line, wide: 0.0065, to: 'trim_matte', fine: true, ...more })
const lampBox = [[0.365, 0.562], [0.728, 0.566], [0.728, 0.742], [0.365, 0.762]]
const below = (x, y) => y < 0.93
const cuts = [
  ...arcs,
  // Doors: straight shuts, and a rear one that follows the wheel.
  gap(flowing([[0.79, 0.235], [0.795, 0.5], [0.79, 0.75], [0.775, 0.935]])), gap([[B, 0.235], [B, 0.93]]), gap(flowing([[-0.62, 0.235], [-0.625, 0.36], [-0.685, 0.5], [-0.79, 0.615], [-0.895, 0.72], [-0.94, 0.82], [-0.955, 0.94]])), gap([[-0.62, 0.238], [0.79, 0.238]]),
  // Bonnet and boot.
  gap([[0.705, 1.93], [0.725, 0.97]], 'top', { within: (x, y, z) => y < 1 }), gap([[0, 0.962], [0.73, 0.945]], 'top', { within: (x, y, z) => y < 1 }), gap([[0.68, -1.14], [0.67, -1.95]], 'top'), gap([[0.67, 0.868], [0.67, 0.56]], 'rear', { within: below }), gap([[0, 0.556], [0.67, 0.556]], 'rear', { within: below }),
  { view: 'top', shape: Array.from({ length: 11 }, (_, i) => box(0.13 + i * 0.017, 1.0, 0.139 + i * 0.017, 1.05)), to: 'trim_matte', deep: 0.004, fine: true, within: (x, y) => y < 1 },
  // Side glass: a dark frame, then panes with a thin bright edge.
  { view: 'side', shape: daylight, to: 'trim_gloss frame', deep: 0.005, within: above },
  ...pane([[0.562, 0.98], [0.33, 1.323], [B + 0.028, 1.33], [B + 0.028, 0.98]], 1), ...pane([[B - 0.028, 0.98], [B - 0.028, 1.33], [-0.52, 1.332], [-0.565, 0.98]], 2), ...pane([[-0.592, 0.98], [-0.548, 1.332], [-0.632, 1.332], [-0.87, 0.98]], 3),
  { view: 'side', shape: rounded([[-0.955, 0.965], [-1.052, 0.968], [-0.992, 1.06], [-0.9, 1.06]], 0.008), to: 'trim_matte vent', deep: 0.004, within: above }, ...[0, 1, 2, 3].map((i) => ({ view: 'side', from: 'trim_matte vent', shape: box(-1.1, 0.975 + i * 0.022, -0.8, 0.984 + i * 0.022), to: 'trim_gloss', deep: -0.005, fine: true })),
  { view: 'front', shape: grown(wind, 0.017), to: 'trim_matte seal', deep: -0.003, within: above }, { view: 'front', from: 'trim_matte seal', shape: grown(wind, 0.007), to: 'chrome', deep: -0.002, fine: true }, { view: 'front', from: 'chrome', shape: wind, to: 'glass', deep: 0.006, within: above, wall: 'trim_matte' }, { view: 'front', from: 'trim_matte seal', shape: wind, to: 'glass', deep: 0.003, within: above },
  { view: 'rear', shape: grown(rearWindow, 0.017), to: 'trim_matte seal2', deep: -0.003, within: above }, { view: 'rear', from: 'trim_matte seal2', shape: grown(rearWindow, 0.007), to: 'chrome back', deep: -0.002, fine: true }, { view: 'rear', from: 'chrome back', shape: rearWindow, to: 'glass', deep: 0.006, wall: 'trim_matte' }, { view: 'rear', from: 'trim_matte seal2', shape: rearWindow, to: 'glass', deep: 0.003 },
  // Front: hollows for grille and lamps, filled by the parts below.
  { view: 'front', shape: box(-0.325, 0.52, 0.325, 0.8), to: 'trim_matte', deep: 0.05, along: [0, 0, 1] },
  { view: 'front', shape: rounded(grown(lampBox, 0.008), 0.012), to: 'trim_matte bed', deep: 0.012 }, { view: 'front', from: 'trim_matte bed', shape: rounded(lampBox, 0.012), to: 'light_front lens', deep: -0.01 },
  { view: 'front', from: 'light_front lens', shape: [[0.608, 0.5], [0.8, 0.5], [0.8, 0.8], [0.602, 0.8]], to: 'amber turn' },
  ...Array.from({ length: 8 }, (_, i) => ({ view: 'front', from: 'amber turn', shape: box(0.58, 0.578 + i * 0.0215, 0.8, 0.582 + i * 0.0215), to: 'amber', deep: 0.003, fine: true })),
  { view: 'front', from: 'light_front lens', shape: rounded(box(0.384, 0.582, 0.59, 0.742), 0.02), to: 'chrome dish', deep: 0.012, bowl: 0.03, fine: true, wall: 'chrome' }, { view: 'front', from: 'chrome dish', shape: circle(0.487, 0.662, 0.034, 20), to: 'light_front', deep: -0.03, bowl: -0.012, fine: true, wall: 'chrome' },
  // Side lamp, handles, and the lamps at the back.
  { view: 'side', shape: rounded(box(1.8, 0.655, 1.865, 0.69), 0.006), to: 'amber', deep: -0.008 },
  ...[-0.045, -0.795].flatMap((z, i) => [{ view: 'side', shape: rounded(box(z - 0.062, 0.815, z + 0.062, 0.862), 0.008), to: 'chrome handle' + i, deep: -0.003 }, { view: 'side', from: 'chrome handle' + i, shape: rounded(box(z - 0.054, 0.822, z + 0.054, 0.855), 0.006), to: 'trim_matte', deep: 0.012, fine: true }]),
  { view: 'side', shape: circle(-0.105, 0.775, 0.009, 12), to: 'chrome', deep: -0.003, fine: true },
  { view: 'rear', shape: rounded(box(0.352, 0.598, 0.735, 0.79), 0.012), to: 'trim_matte rim', deep: 0.003, within: below }, { view: 'rear', from: 'trim_matte rim', shape: rounded(box(0.362, 0.608, 0.725, 0.78), 0.008), to: 'lamp_red lens', deep: -0.012 },
  { view: 'rear', from: 'lamp_red lens', shape: box(0.545, 0.6, 0.8, 0.69), to: 'amber' }, { view: 'rear', from: 'lamp_red lens', shape: box(0.3, 0.6, 0.545, 0.69), to: 'light_front' },
  { view: 'rear', from: 'lamp_red lens', shape: box(0.3, 0.733, 0.8, 0.737), to: 'trim_matte', deep: 0.003, fine: true },
  { view: 'rear', shape: rounded(box(-0.31, 0.605, 0.31, 0.782), 0.01), to: 'paint', deep: 0.018, within: below }, { view: 'rear', shape: circle(0, 0.83, 0.012, 14), to: 'chrome', deep: -0.004, fine: true },
  { view: 'top', face: 'bottom', shape: box(0, -3, 2, 3), to: 'trim_matte', least: 0.45, within: (x, y) => y < 0.35 },
  // A rubbing strip low on the doors.
  { view: 'side', shape: box(-0.665, 0.235, 1.06, 0.262), to: 'trim_matte', deep: -0.006 },
]
// ---------------------------------------------------------------- loose parts
const bar = (y0, y1, out) => [[-out, y0], [0, y0], [0.012, y0 + 0.012], [0.012, y1 - 0.012], [0, y1], [-out, y1]]
function parts(fine) {
  const list = [], put = (k, t) => list.push([k, t]), face = (x) => 1.982 - 0.045 * (x / 0.8) ** 2.5
  // Bumpers: grey plastic with a bright strip on top, wrapped around the corners.
  for (const s of [1, -1]) {
    const e = s > 0 ? 2.045 : -2.03, path = [[0, 0], [0.4, 0.004], [0.66, 0.016], [0.74, 0.034], [0.785, 0.07], [0.802, 0.12], [0.806, s > 0 ? 0.3 : 0.42]].map(([x, z]) => [x, 0, e - s * z])
    const lift = (y) => path.map((p) => [p[0], y, p[2]]), way = (p) => (s > 0 ? p : p.map(([a, b]) => [-a, b]))
    // The profile points outwards: away from the car.
    put('bumper', drawn(way([[-0.055, -0.062], [0.012, -0.062], [0.026, -0.05], [0.028, 0.0], [0.02, 0.03], [-0.055, 0.03]].map(([a, b]) => [-a, b])), lift(0.425)))
    put('chrome', drawn(way([[-0.055, 0.028], [0.022, 0.028], [0.024, 0.045], [0.012, 0.062], [-0.055, 0.066]].map(([a, b]) => [-a, b])), lift(0.425).filter((p) => p[0] < 0.7)))
    put('bumper', drawn(way([[-0.055, 0.028], [0.026, 0.028], [0.026, 0.05], [0.014, 0.066], [-0.055, 0.068]].map(([a, b]) => [-a, b])), lift(0.425).filter((p) => p[0] > 0.65)))
  }
  // The grille: a deep bright frame, level blades and one upright between them.
  const G = 1.985, frame = (pts, w) => put('chrome', drawn([[-w, -0.03], [w, -0.03], [w, 0.012], [w * 0.6, 0.02], [-w * 0.6, 0.02], [-w, 0.012]], pts, [0, 0, 1]))
  frame([[0, 0.806, G], [0.33, 0.8, G - 0.006]], 0.013), frame([[0, 0.512, G], [0.33, 0.512, G - 0.006]], 0.008), frame([[0.33, 0.505, G - 0.006], [0.33, 0.813, G - 0.006]], 0.011)
  for (let i = 0; i < 9; i++) { const y = 0.542 + i * 0.0285; put(fine ? 'chrome' : 'rim_machined', drawn([[-0.004, -0.02], [0.004, -0.02], [0.0045, 0.012], [-0.0045, 0.012]], [[0, y, G - 0.012], [0.322, y, G - 0.016]], [0, 0, 1])) }
  if (fine) for (const x of [0.08, 0.16, 0.24]) put('trim_gloss', block([x, 0.655, G - 0.022], [0.005, 0.27, 0.02], 0.2, 3))
  put('trim_matte', block([0.8, 0.985, 0.6], [0.05, 0.035, 0.045], 0.4, 4)), put('trim_matte', block([0.875, 1.0, 0.585], [0.165, 0.105, 0.075], 0.28, 7, [0, 0.18, 0]))
  if (fine) {
    put('mirror_glass', block([0.868, 1.0, 0.548], [0.14, 0.083, 0.008], 0.2, 5, [0, 0.18, 0]))
    // Gutters over the doors, wipers, exhaust.
    const edge = (z) => [post(1.38) + 0.004, 0, z]
    put('chrome', drawn([[-0.007, -0.006], [0.007, -0.006], [0.007, 0.006], [-0.007, 0.006]], flowing2([[0.735, 0.965, 0.71], [0.672, 1.17, 0.505], [0.622, 1.325, 0.345], [0.6, 1.375, 0.2], [0.603, 1.385, -0.2], [0.598, 1.378, -0.55], [0.618, 1.33, -0.715], [0.672, 1.15, -0.87], [0.722, 0.965, -1.0]])))
    for (const [x, a] of [[0.5, 0.2], [-0.02, 0.2]]) wiper(put, x, a)
    put('rim_machined whole', drawn(circle(0, 0, 0.018, 14), [[-0.42, 0.25, -1.88], [-0.42, 0.25, -2.0]]))
  }
  // The inside of the wheel arches.
  for (const c of [front, rear]) {
    const n = fine ? 26 : 10, t = [], p = (u, x) => [x, wheelY + arch * sin(u), c + arch * cos(u)], N = (u) => [0, -sin(u), -cos(u)]
    for (let i = 0; i < n; i++) { const [u, w] = [i, i + 1].map((k) => -0.3 + (k / n) * (PI + 0.6)), x1 = plan(c) + 0.004, q = [[...p(u, x1), ...N(u)], [...p(w, x1), ...N(w)], [...p(w, 0.45), ...N(w)], [...p(u, 0.45), ...N(u)]]; t.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]), t.push([[0.45, wheelY, c, 1, 0, 0], [...p(u, 0.45), 1, 0, 0], [...p(w, 0.45), 1, 0, 0]]) }
    put('trim_matte', t)
  }
  put('trim_matte', block([0.7, 0.2, rear - 0.37], [0.2, 0.2, 0.012], 0.15, 3))
  return list
}
const flowing2 = (points) => { const f = [0, 1, 2].map((k) => curve(points.map((p, i) => [i, p[k]]))); return Array.from({ length: (points.length - 1) * 5 + 1 }, (_, i) => f.map((g) => g(i / 5))) }
function wiper(put, x, a) {
  const at = (u, v) => { const X = x - u * cos(a) - v * sin(a), Y = 0.965 + u * sin(a) + v * cos(a); return [X, Y, screen(Y) - 0.085 * (X / 0.7) ** 2 + 0.018] }
  put('trim_matte whole', drawn([[-0.004, -0.004], [0.004, -0.004], [0.004, 0.004], [-0.004, 0.004]], [0, 0.1, 0.2, 0.3].map((u) => at(u, 0)), [0, 0, 1])), put('trim_matte whole', drawn([[-0.005, -0.008], [0.005, -0.008], [0.003, 0.004], [-0.003, 0.004]], [0.1, 0.2, 0.3, 0.4, 0.5].map((u) => at(u, -0.0)), [0, 0, 1]))
}
// ---------------------------------------------------------------- pressed steel wheels
function wheel(fine) {
  const h = 0.0825, r = wheelY, n = fine ? 48 : 14, R = 0.176, list = []
  list.push(['tire', turned([[R - 0.004, h - 0.012], [R + 0.006, h], [R + 0.03, h + 0.004], [R + 0.06, h + 0.004], [r - 0.014, h - 0.004], [r - 0.003, h - 0.016], [r, h - 0.032], [r, -h + 0.03], [r - 0.014, -h], [R, -h]], n)])
  list.push(['rim_machined', turned(fine ? [[R + 0.004, h - 0.006], [R - 0.004, h - 0.002], [R - 0.011, h - 0.006], [R - 0.016, h - 0.024], [R - 0.028, h - 0.034], [0.128, h - 0.03], [0.117, h - 0.018], [0.082, h - 0.014], [0.068, h - 0.022], [0.056, h - 0.034], [0.036, h - 0.034], [0.034, h - 0.022]] : [[R, h - 0.006], [R - 0.02, h - 0.03], [0.1, h - 0.016], [0.0001, h - 0.03]], n)])
  if (fine) {
    list.push(['trim_matte', turned([[0.034, h - 0.022], [0.031, h - 0.004], [0.024, h + 0.002], [0.0001, h + 0.003]], 24)])
    // Small openings around the rim, and four bolts.
    list.push(['trim_matte', discs(h - 0.0265, Array.from({ length: 16 }, (_, i) => { const a = (i * PI) / 8; return circle(0.1385 * cos(a), 0.1385 * sin(a), 0.0095, 10) }))])
    for (let i = 0; i < 4; i++) { const a = (i * PI) / 2 + PI / 4; list.push(['chrome', block([h - 0.028, 0.049 * cos(a), 0.049 * sin(a)], [0.02, 0.015, 0.015], 0.5, 3)]) }
  } else list.push(['trim_matte', discs(h - 0.012, Array.from({ length: 8 }, (_, i) => { const a = (i * PI) / 4; return circle(0.138 * cos(a), 0.138 * sin(a), 0.016, 5) }))])
  return list.map(([k, t]) => [k, k === 'tire' || k === 'rim_machined' ? outward(t) : t])
}
const outward = (tris) => tris.map((t) => { const u = [1, 2, 0].map((k) => t[1][k] - t[0][k]), w = [1, 2, 0].map((k) => t[2][k] - t[0][k]), ny = u[1] * w[2] - u[2] * w[1], nz = u[2] * w[0] - u[0] * w[2], nx = u[0] * w[1] - u[1] * w[0], y = (t[0][1] + t[1][1] + t[2][1]) / 3, z = (t[0][2] + t[1][2] + t[2][2]) / 3, l = hypot(nx, ny, nz); return (abs(nx) > l * 0.35 ? nx : ny * y + nz * z) < 0 ? [t[0], t[2], t[1]].map((v) => [v[0], v[1], v[2], -v[3], -v[4], -v[5]]) : t })

export default { key: 'old-saloon', name: 'Boxy old saloon', mass: 1035, half: 2.07, wide: 0.83, roof: 1.44, stance: [0.675, wheelY, front, rear], plates: [0.69, 0.385], solid, cuts, parts, wheel }
