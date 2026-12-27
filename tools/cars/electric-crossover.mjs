// A family electric crossover with softer lines than the SUV: short nose, long cabin,
// dark roof line. Usual size of the class; lamps, bumpers and wheels are its own.
import { block, box, circle, curve, ease, flowing, rounded } from './solid.mjs'
import { alloy, car, gap, lens } from './shared.mjs'

const front = 1.42, rear = -1.345, L = 2.29, W = 0.925, bump = (x, c, s) => Math.exp(-(((x - c) / s) ** 2))
const side = curve([[0.2, 0.06], [0.3, 0.022], [0.46, 0.012], [0.62, 0], [0.8, 0.002], [0.94, 0.02], [1.04, 0.05], [1.12, 0.1]])
export default car({
  key: 'electric-crossover', name: 'Electric crossover', mass: 2050, L, W, H: 1.635, front, rear, arch: 0.4, wheelY: 0.365, tyre: 0.235, low: 0.2, plates: [0.74, 0.5], ends: 0.7,
  plan: curve([[-2.29, 0.82], [-1.75, 0.895], [-1, 0.922], [0, 0.925], [1, 0.92], [1.6, 0.895], [2.29, 0.83]]), flank: (y, z) => side(y) - 0.022 * bump(y, 0.86, 0.09) * ease(-0.5, -1.3, z) - 0.014 * bump(y, 0.8, 0.1) * ease(0.7, 1.4, z), lip: 0.013,
  top: curve([[-2.29, 1.02], [-2, 1.07], [-1.2, 1.07], [-0.2, 1.045], [0.7, 1.03], [1.2, 1.0], [1.7, 0.93], [2.05, 0.845], [2.29, 0.75]]), crown: 0.045, press: (x, z) => (z < 1 ? 0 : ease(1, 1.9, z) * (0.026 * bump(x, 0.68, 0.16) + 0.012 * bump(x, 0, 0.25))),
  nose: curve([[0.2, 0.11], [0.3, 0.02], [0.45, 0], [0.62, 0.02], [0.74, 0.06], [0.84, 0.14], [0.94, 0.3]]), bow: [0.44, 2.4], tail: curve([[0.2, 0.13], [0.3, 0.03], [0.5, 0], [0.64, 0.025], [0.8, 0.06], [0.95, 0.05], [1.06, 0.07], [1.14, 0.12]]), sweep: [0.3, 2.6],
  waist: 1.06, lid: 1.03, screen: curve([[1.0, 1.25], [1.25, 0.8], [1.58, 0.18]]), back: curve([[1.06, -2.02], [1.3, -1.78], [1.56, -1.42]]), post: curve([[0.98, 0.835], [1.15, 0.79], [1.35, 0.72], [1.58, 0.63]]),
  roof: curve([[-1.9, 1.44], [-1.5, 1.525], [-0.95, 1.595], [-0.3, 1.633], [0.15, 1.62], [0.55, 1.54]]), cabin: { bow: 0.24, sweep: 0.17, mid: -0.3, taper: 0.06, steep: 0.7 }, radius: { roof: 0.11, pillar: 0.065, foot: 0.03, shoulder: 0.07, nose: 0.06, tail: 0.055 },
  windscreen: [[-0.72, 1.075], [0.72, 1.075], [0.57, 1.535], [-0.57, 1.535]], rearWindow: [[-0.63, 1.145], [0.63, 1.145], [0.54, 1.46], [-0.54, 1.46]],
  doors: {
    glass: [[0.94, 1.08, 0.03], [0.5, 1.33, 0.4], [0.1, 1.52, 0.16], [-0.9, 1.515, 0.35], [-1.35, 1.38, 0.2], [-1.62, 1.14, 0.04]],
    panes: [[[0.74, 1.093], [0.46, 1.325, 0.3], [0.1, 1.502, 0.1], [-0.11, 1.512], [-0.11, 1.095]], [[-0.165, 1.095], [-0.165, 1.513], [-0.86, 1.498, 0.15], [-1.02, 1.12, 0.03]], [[-1.08, 1.125], [-0.94, 1.475, 0.05], [-1.31, 1.365, 0.12], [-1.55, 1.15]]],
    gaps: [[[0.96, 0.33], [0.985, 0.5], [0.96, 0.8], [0.88, 1.03]], [[-0.135, 0.33], [-0.135, 0.7], [-0.145, 1.07]], [[-0.89, 0.33], [-0.92, 0.5], [-1.02, 0.74], [-1.17, 0.92], [-1.25, 1.08]]],
    handles: [[-0.01, 0.93, 0.03], [-0.95, 0.945, 0.03]],
  },
  bright: [[0.5, 1.345], [0.1, 1.513], [-0.4, 1.527], [-0.95, 1.505], [-1.36, 1.375]], mirror: [0.7, 1.14],
  first: [
    ...lens('front', rounded([[0.5, 0.685, 0.03], [0.76, 0.69, 0.05], [0.88, 0.78, 0.04], [0.86, 0.84, 0.05], [0.52, 0.765, 0.03]], 0.02), 'light_front', { out: 0.005, least: 0.01, from: 1.68, inside: [...[[0.63, 0.727], [0.74, 0.748]].flatMap(([x, y], i) => [{ shape: circle(x, y, 0.031, 22), to: 'trim_gloss e' + i, deep: 0.012, bowl: 0.008, wall: 'chrome' }, { from: 'trim_gloss e' + i, shape: circle(x, y, 0.02, 16), to: 'light_front', deep: -0.012, bowl: -0.01 }])] }),
    // A hair-thin line of light joins the lamps.
    { view: 'front', shape: box(-0.5, 0.735, 0.5, 0.746), to: 'light_front', deep: -0.002, least: 0.02 },
    { view: 'front', shape: rounded([[-0.72, 0.26], [0.72, 0.26], [0.6, 0.42], [-0.6, 0.42]], 0.05), to: 'trim_matte low', deep: 0.028 }, ...Array.from({ length: 13 }, (_, i) => ({ view: 'front', from: 'trim_matte low', shape: box(-0.66 + i * 0.11 - 0.007, 0.2, -0.66 + i * 0.11 + 0.007, 0.5), to: 'trim_gloss', deep: -0.018, fine: true })),
    { view: 'front', shape: rounded([[0.72, 0.36], [0.86, 0.4], [0.86, 0.58], [0.77, 0.55]], 0.03), to: 'trim_gloss', deep: 0.02, least: 0.02 }, { view: 'front', shape: rounded(box(-0.29, 0.44, 0.29, 0.56), 0.015), to: 'paint', deep: 0.006 },
    ...lens('rear', rounded(box(-0.6, 0.9, 0.6, 0.935), 0.01), 'lamp_red', { out: 0.003, least: 0.02, from: 1.6, edge: 0.018 }), ...lens('rear', rounded([[0.5, 0.88], [0.86, 0.86], [0.92, 0.965], [0.52, 0.965]], 0.03), 'lamp_red', { out: 0.007, least: 0.01, from: 1.84, inside: [...[0.6, 0.68, 0.76].map((x) => ({ shape: [[x, 0.86], [x + 0.03, 0.86], [x + 0.055, 0.975], [x + 0.025, 0.975]], to: 'trim_gloss', deep: 0.002 }))] }),
    { view: 'rear', shape: rounded([[-0.78, 0.26], [0.78, 0.26], [0.7, 0.46], [-0.7, 0.46]], 0.05), to: 'trim_matte', deep: 0.01, least: 0 }, { view: 'rear', shape: rounded([[-0.3, 0.65], [0.3, 0.65], [0.33, 0.8], [-0.33, 0.8]], 0.03), to: 'paint', deep: 0.016 }, gap(flowing([[0, 0.555], [0.5, 0.56], [0.9, 0.6]]), 'rear', { least: 0 }), gap([[0.6, 0.88], [0.58, 0.57]], 'rear'), ...lens('rear', rounded(box(0.7, 0.49, 0.8, 0.51), 0.006), 'lamp_red', { out: 0.002, least: 0 }),
    gap(flowing([[0.81, 1.05], [0.82, 1.4], [0.76, 1.75], [0.6, 2.0], [0.45, 2.07]]), 'top', { within: (x, y) => y < 1.1 }), { view: 'side', shape: [[-0.97, 0.15], [1.04, 0.15], [1.04, 0.325], [-0.97, 0.325]], to: 'trim_matte' }, ...[front, rear].map((c) => ({ view: 'side', shape: circle(c, 0.365, 0.428, 48), to: 'trim_matte', deep: -0.004, least: 0.1, within: (x) => x > 0.6 })),
    { view: 'side', shape: circle(-1.52, 0.9, 0.075, 26), to: 'paint', deep: 0.0015, fine: true }, { view: 'top', shape: rounded([[-0.47, 0.12], [0.47, 0.12], [0.47, -1.1], [-0.47, -1.1]], 0.08), to: 'glass', deep: 0.002, within: (x, y) => y > 1.4 },
  ],
  wheel: alloy({ r: 0.365, w: 0.225, R: 0.256, n: 5, dish: 0.012, spoke: [[[0.05, -0.036], [0.13, -0.034], [0.247, -0.07], [0.247, 0.02], [0.13, 0.014], [0.05, 0.03]]], dark: [[[0.06, -0.05], [0.24, -0.14], [0.24, 0.1], [0.06, 0.05]]] }),
  parts: (put, fine) => { put('trim_gloss', block([0, 1.51, -1.56], [1.08, 0.035, 0.24], 0.35, fine ? 7 : 3, [-0.2, 0, 0])) },
})
