// The square four-by-four with flat glass, visible hinges and a spare on the back
// door, a shape that goes back to the seventies. Drawn from its published size and
// photographs, with a plain grille. Like the real thing it is put together from
// separate pieces: wings, square arches, bumpers, gutters and lamp boxes.
import { bent, block, box, circle, curve, drawn, ease, flowing, rounded, shade } from './solid.mjs'
import { alloy, car, gap, lens, prism } from './shared.mjs'

const { PI, cos, sin, abs } = Math
const front = 1.475, rear = -1.375, L = 2.15, W = 0.8, wheelY = 0.4, arch = 0.445
const hinge = (z, y) => ({ view: 'side', shape: rounded(box(z - 0.022, y - 0.032, z + 0.022, y + 0.032), 0.006), to: 'trim_matte', deep: -0.016, fine: true })
const frames = [[[0.625, 1.215, 0.03], [0.5, 1.785, 0.05], [-0.09, 1.785, 0.05], [-0.09, 1.215, 0.04]], [[-0.2, 1.215, 0.04], [-0.2, 1.785, 0.05], [-0.84, 1.785, 0.05], [-0.84, 1.215, 0.04]], [[-1.0, 1.215, 0.06], [-1.0, 1.785, 0.06], [-1.99, 1.785, 0.06], [-2.0, 1.215, 0.06]]]
const inset = (p, d) => { const cx = p.reduce((s, q) => s + q[0], 0) / 4, cy = p.reduce((s, q) => s + q[1], 0) / 4; return p.map(([x, y, r]) => [x - Math.sign(x - cx) * d, y - Math.sign(y - cy) * d, r]) }
export default car({
  key: 'off-roader', name: 'Boxy off-roader', mass: 2450, L, W, H: 1.93, half: 2.27, front, rear, arch, wheelY, tyre: 0.18, low: 0.46, plates: [0.56, 0.58], rise: 0, ends: 0.5, grain: 0.0165, tidy: true,
  plan: curve([[-2.2, 0.796], [0, 0.8], [1.2, 0.798], [2.2, 0.79]]), flank: bent([[0.46, 0.006], [0.5, 0], [0.93, 0], [0.94, 0.01], [1.2, 0.02]]), lip: 0,
  top: curve([[-2.2, 1.18], [0, 1.18], [0.85, 1.175], [1.05, 1.13], [1.6, 1.115], [2.2, 1.085]]), crown: 0.004,
  // The bonnet stands above flat wings and narrows its raised middle towards the nose.
  press: (x, z) => (z < 0.85 ? 0 : 0.042 * (1 - ease(0.575, 0.6, x)) + 0.024 * (1 - ease(0.36, 0.4, x - (2.15 - z) * 0.1)) * ease(0.9, 1.0, z) * (1 - ease(1.95, 2.1, z))),
  nose: bent([[0.46, 0.05], [0.7, 0.05], [0.73, 0], [1.2, 0.012]]), bow: [0.012, 4], tail: bent([[0.46, 0.02], [0.6, 0], [1.2, 0.006]]), sweep: [0.02, 6],
  waist: 1.19, lid: 1.17, screen: curve([[1.1, 0.84], [1.5, 0.71], [1.9, 0.58]]), back: curve([[1.1, -2.138], [1.9, -2.085]]), post: curve([[1.1, 0.785], [1.4, 0.76], [1.88, 0.705]]),
  roof: curve([[-2.2, 1.9], [-1.4, 1.927], [0, 1.927], [0.45, 1.905], [0.7, 1.88]]), cabin: { bow: 0.035, sweep: 0.015, mid: -0.6, taper: 0.004, steep: 0.98, arc: 0.02 }, radius: { roof: 0.055, pillar: 0.028, foot: 0.006, shoulder: 0.022, nose: 0.022, tail: 0.028, sill: 0.012 },
  windscreen: [[-0.685, 1.225], [0.685, 1.225], [0.62, 1.79], [-0.62, 1.79]], rearWindow: [[-0.52, 1.27], [0.52, 1.27], [0.49, 1.78], [-0.49, 1.78]],
  doors: {
    frames, panes: frames.map((f) => inset(f, 0.022)),
    gaps: [[[0.79, 0.5], [0.79, 0.8], [0.78, 1.18], [0.62, 1.8]], [[-0.145, 0.5], [-0.145, 1.1], [-0.145, 1.82]], [[-0.8, 0.5], [-0.815, 0.66], [-0.88, 0.84], [-0.93, 0.98], [-0.935, 1.82]], [[-0.8, 0.502], [0, 0.5], [0.79, 0.502]]],
    handles: [[-0.025, 1.09, 0], [-0.8, 1.09, 0]],
  },
  mirror: [0.72, 1.29, 'trim_matte'], handles: 'trim_matte', wipers: [[0.56, 0.48, 0.12], [-0.04, 0.48, 0.12]],
  first: [
    // Grille: level blades behind a slim bright frame.
    { view: 'front', shape: rounded(box(-0.475, 0.79, 0.475, 1.055), 0.03), to: 'trim_gloss rim', deep: -0.008 }, { view: 'front', from: 'trim_gloss rim', shape: rounded(box(-0.455, 0.81, 0.455, 1.035), 0.022), to: 'trim_matte mouth', deep: 0.04, along: [0, 0, 1], wall: 'trim_matte' },
    ...[0.841, 0.882, 0.923, 0.964, 1.005].map((y) => ({ view: 'front', from: 'trim_matte mouth', shape: box(-0.45, y - 0.012, 0.45, y + 0.012), to: 'trim_gloss', deep: -0.03, along: [0, 0, 1], wall: 'trim_gloss' })), ...[0.854, 0.895, 0.936, 0.977, 1.018].map((y) => ({ view: 'front', from: 'trim_matte mouth', shape: box(-0.45, y, 0.45, y + 0.005), to: 'chrome', deep: -0.034, along: [0, 0, 1], fine: true })),
    // Each round lamp sits in its own dark box with bars across it.
    { view: 'front', shape: rounded(box(0.5, 0.785, 0.782, 1.05), 0.025), to: 'trim_matte lampbox', deep: 0.018 }, ...[0.82, 0.855, 0.98, 1.015].map((y) => ({ view: 'front', from: 'trim_matte lampbox', shape: box(0.5, y - 0.005, 0.8, y + 0.005), to: 'trim_gloss', deep: -0.01, fine: true })),
    { view: 'front', from: 'trim_matte lampbox', shape: circle(0.641, 0.918, 0.1, 36), to: 'chrome ring', deep: -0.022, wall: 'chrome' }, { view: 'front', from: 'chrome ring', shape: circle(0.641, 0.918, 0.089, 34), to: 'light_front lens', deep: 0.006 }, { view: 'front', from: 'light_front lens', shape: circle(0.641, 0.918, 0.082, 32), to: 'chrome cup', deep: 0.012, bowl: 0.034, fine: true, wall: 'chrome' }, { view: 'front', from: 'chrome cup', shape: circle(0.641, 0.918, 0.036, 20), to: 'light_front', deep: -0.034, bowl: -0.014, fine: true, wall: 'chrome' },
    // Back: one side-hinged door with its own outline, lamps low on the corners.
    gap(flowing([[0.66, 0.62], [0.665, 1.2], [0.61, 1.84]]), 'rear'), gap([[-0.61, 1.842], [0.61, 1.842]], 'rear'), gap([[-0.66, 0.622], [0.66, 0.622]], 'rear'),
    ...lens('rear', rounded(box(0.675, 0.635, 0.79, 0.86), 0.014), 'lamp_red', { bed: 'trim_matte', out: 0.022, inside: [{ shape: box(0.6, 0.785, 0.9, 0.9), to: 'amber' }, { shape: box(0.6, 0.6, 0.9, 0.69), to: 'light_front' }] }),
    // Rubbing strip along the whole side, bright line in the middle of it.
    { view: 'side', shape: box(-2.12, 0.93, 2.08, 0.985), to: 'trim_matte strip', deep: -0.016, least: 0.7 }, { view: 'side', from: 'trim_matte strip', shape: box(-2.12, 0.951, 2.08, 0.963), to: 'chrome', deep: -0.002, fine: true },
    hinge(0.815, 1.09), hinge(0.815, 0.74), hinge(-0.17, 1.09), hinge(-0.17, 0.74), ...[0, 1, 2, 3, 4].map((i) => ({ view: 'side', shape: box(0.98, 1.01 + i * 0.019, 1.2, 1.019 + i * 0.019), to: 'trim_matte', deep: 0.004, fine: true })),
    gap([[0.605, 0.93], [0.605, 2.1]], 'top', { within: (x, y) => y < 1.19, wide: 0.008 }), { view: 'side', shape: box(-2.2, 0.4, 2.2, 0.485), to: 'trim_matte', least: 0.5 },
  ],
  wheel: alloy({ r: 0.4, w: 0.25, R: 0.245, n: 5, dish: 0.022, cap: 0.042, spoke: [[[0.05, -0.036], [0.13, -0.04], [0.235, -0.062], [0.235, 0.062], [0.13, 0.04], [0.05, 0.036]]], dark: [[[0.12, -0.012], [0.225, -0.022], [0.225, 0.022], [0.12, 0.012]].map(([a, b]) => [a, b])] }),
  parts: (put, fine, { side }) => {
    // Square arches: a flat face, a sloped shoulder and a turned-in lip.
    for (const c of [front, rear]) {
      const n = fine ? 30 : 12, t = [], u0 = Math.asin((0.45 - wheelY) / arch), P = 2.5, k = (u) => (abs(cos(u)) ** P + abs(sin(u)) ** P) ** (-1 / P)
      const rows = [[arch - 0.05, 0.6], [arch - 0.012, 0.868], [arch - 0.004, 0.882], [arch + 0.038, 0.882], [arch + 0.05, 0.872], [arch + 0.082, 0.795]], at = (i, [r, x]) => { const u = u0 + (i / n) * (PI - 2 * u0), q = i === 0 || i === n ? 1 : k(u); return [x, wheelY + r * q * sin(u) * 0.985, c + r * q * cos(u)] }
      for (let i = 0; i < n; i++) for (let j = 0; j + 1 < rows.length; j++) { const [a, b, d, e] = [at(i, rows[j]), at(i + 1, rows[j]), at(i + 1, rows[j + 1]), at(i, rows[j + 1])]; t.push([a, b, d], [a, d, e]) }
      // Closed at both feet.
      for (const i of [0, n]) for (let j = 1; j + 1 < rows.length; j++) { const f = [at(i, rows[0]), at(i, rows[j]), at(i, rows[j + 1])]; t.push(i ? f : [f[0], f[2], f[1]]) }
      put('paint', shade(t.map((f) => [f[0], f[2], f[1]]), 0.75))
    }
    // Bumpers reach back to the arches.
    const bumper = (path, prof, y, s) => drawn(s > 0 ? prof.map(([a, b]) => [-a, b]) : prof, path.map(([x, z]) => [x, y, z]))
    const round = (h, d) => [[-0.1, -h], [d - 0.015, -h], [d, -h + 0.018], [d, h - 0.018], [d - 0.015, h], [-0.1, h]]
    put('paint', bumper([[0, 2.24], [0.62, 2.236], [0.74, 2.215], [0.81, 2.165], [0.84, 2.08], [0.845, 1.93]], round(0.092, 0.03), 0.585, 1)), put('trim_matte', bumper([[0, 2.235], [0.62, 2.23], [0.74, 2.208], [0.805, 2.16], [0.832, 2.08], [0.835, 1.95]], round(0.03, 0.022), 0.47, 1)), put('trim_matte', bumper([[0, 2.245], [0.62, 2.241], [0.74, 2.22], [0.815, 2.168], [0.845, 2.08], [0.85, 1.94]], round(0.014, 0.034), 0.668, 1))
    put('trim_matte', bumper([[0, -2.215], [0.7, -2.21], [0.8, -2.185], [0.84, -2.12], [0.845, -1.9]], round(0.055, 0.04), 0.555, -1)), put('rim_machined', bumper([[0, -2.215], [0.7, -2.21], [0.79, -2.185]], round(0.008, 0.034), 0.615, -1))
    // In the bumper: an air slot and two round fog lamps.
    put('trim_matte', block([0.2, 0.545, 2.262], [0.4, 0.05, 0.03], 0.15, 4)), put('chrome', drawn(circle(0, 0, 0.052, fine ? 24 : 8), [[0.6, 0.58, 2.2], [0.6, 0.58, 2.277]])), put('light_front', drawn(circle(0, 0, 0.043, fine ? 22 : 8), [[0.6, 0.58, 2.2], [0.6, 0.58, 2.284]]))
    // Indicators stand on the wings.
    put('trim_matte', block([0.7, 1.108, 1.95], [0.1, 0.02, 0.17], 0.3, fine ? 5 : 2)), put('amber', block([0.7, 1.135, 1.95], [0.088, 0.055, 0.15], 0.45, fine ? 6 : 3))
    if (fine) put('trim_matte whole', block([-0.56, 1.03, -2.15], [0.12, 0.05, 0.04], 0.3, 4))
    // Gutters around the roof.
    put('paint', drawn([[-0.02, -0.01], [0.018, -0.01], [0.022, 0.012], [0.012, 0.016], [-0.02, 0.012]], [0.545, 0, -1, -2.07].map((z) => [side(1.835, z) + 0.004, 1.835, z])))
    if (fine) put('trim_matte', drawn([[-0.02, -0.014], [0.014, -0.014], [0.014, -0.009], [-0.02, -0.009]], [0.545, 0, -1, -2.07].map((z) => [side(1.835, z) + 0.004, 1.835, z])))
    // Steps, frame and axles.
    put('trim_matte', block([0.83, 0.4, 0.05], [0.15, 0.03, 1.86], 0.2, fine ? 5 : 2)), put('rim_machined', drawn(circle(0, 0, 0.026, fine ? 14 : 6), [[0.9, 0.4, 0.99], [0.9, 0.4, -0.89]])), put('trim_matte', block([0, 0.42, 0], [1.15, 0.12, 4.05], 0.15, 3))
    for (const c of [front, rear]) put('trim_matte', drawn(circle(0, 0, 0.055, 8), [[0, 0.36, c], [0.68, 0.36, c]]))
    if (fine) for (const c of [front, rear]) put('trim_matte', block([0.76, 0.36, c - 0.475], [0.2, 0.24, 0.014], 0.12, 3))
    // The spare hangs on the back door in a hard cover with a bright ring.
    const n = fine ? 48 : 16, y = 1.03, z = -2.13, turn = (t) => t.map((c) => c.map(([a, b, d, e, f, g]) => [d, y + b, z - a, g, f, -e])), lid = (r, x, d, b) => turn(prism(circle(0, 0, r, n), x, d, b))
    put('paint whole', lid(0.375, 0.262, 0.2, 0.045)), put('rim_machined whole', lid(0.392, 0.19, 0.075, 0.012)), put('trim_matte whole', lid(0.37, 0.12, 0.12, 0.01))
  },
})
