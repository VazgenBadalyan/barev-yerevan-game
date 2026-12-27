// A compact electric SUV of the 2020s, the kind now common in Yerevan: a closed nose
// with a bright bar, a full-width tail lamp, tall doors. Drawn from the usual size of
// the class and photographs, with lamps, vents and wheels of its own.
import { block, box, circle, curve, drawn, ease, flowing, rounded } from './solid.mjs'
import { alloy, car, gap, lens } from './shared.mjs'

const front = 1.35, rear = -1.37, L = 2.225, W = 0.935, bump = (x, c, s) => Math.exp(-(((x - c) / s) ** 2))
const side = curve([[0.2, 0.05], [0.28, 0.02], [0.42, 0.026], [0.56, 0.018], [0.72, 0.002], [0.84, 0], [0.96, 0.018], [1.06, 0.05], [1.14, 0.1]])
export default car({
  key: 'electric-suv', name: 'Electric SUV', mass: 1750, L, W, H: 1.615, front, rear, arch: 0.385, wheelY: 0.348, tyre: 0.22, low: 0.2, plates: [0.8, 0.55], ends: 0.7,
  plan: curve([[-2.23, 0.83], [-1.7, 0.905], [-0.9, 0.932], [0, 0.935], [1, 0.93], [1.6, 0.905], [2.23, 0.85]]),
  // A line that climbs over the rear wheel.
  flank: (y, z) => side(y) - 0.02 * bump(y, 0.93 + 0.05 * (-z / 2), 0.05) * ease(0.6, -1.2, z), lip: 0.014,
  top: curve([[-2.23, 1.05], [-2, 1.08], [-1.2, 1.08], [-0.2, 1.05], [0.6, 1.035], [1.1, 1.01], [1.6, 0.95], [2.0, 0.875], [2.23, 0.79]]), crown: 0.035, press: (x, z) => (z < 0.9 ? 0 : ease(0.9, 1.8, z) * (0.022 * bump(x, 0.66, 0.15) - 0.012 * bump(x, 0.42, 0.09))),
  nose: curve([[0.2, 0.12], [0.28, 0.03], [0.42, 0], [0.6, 0.006], [0.72, 0.02], [0.8, 0.045], [0.9, 0.14], [0.98, 0.3]]), bow: [0.4, 2.6], tail: curve([[0.2, 0.14], [0.3, 0.03], [0.48, 0], [0.62, 0.02], [0.78, 0.065], [0.92, 0.055], [1.02, 0.045], [1.12, 0.09]]), sweep: [0.24, 2.8],
  waist: 1.07, lid: 1.05, screen: curve([[1.0, 1.12], [1.25, 0.68], [1.56, 0.12]]), back: curve([[1.06, -2.03], [1.3, -1.86], [1.54, -1.58]]), post: curve([[0.98, 0.84], [1.15, 0.8], [1.35, 0.735], [1.56, 0.65]]),
  roof: curve([[-1.95, 1.47], [-1.6, 1.535], [-1.0, 1.59], [-0.4, 1.613], [0.05, 1.605], [0.45, 1.54]]), cabin: { bow: 0.22, sweep: 0.13, mid: -0.3, taper: 0.05, steep: 0.75 }, radius: { roof: 0.09, pillar: 0.055, foot: 0.03, shoulder: 0.055, nose: 0.05, tail: 0.045 },
  windscreen: [[-0.73, 1.085], [0.73, 1.085], [0.59, 1.52], [-0.59, 1.52]], rearWindow: [[-0.65, 1.15], [0.65, 1.15], [0.57, 1.44], [-0.57, 1.44]],
  doors: {
    glass: [[0.82, 1.09, 0.03], [0.4, 1.33, 0.35], [0.06, 1.505, 0.15], [-0.95, 1.5, 0.3], [-1.45, 1.37, 0.12], [-1.62, 1.16, 0.04]],
    panes: [[[0.64, 1.103], [0.36, 1.33, 0.25], [0.06, 1.487, 0.1], [-0.13, 1.495], [-0.13, 1.105]], [[-0.185, 1.105], [-0.185, 1.496], [-0.88, 1.482, 0.12], [-1.06, 1.135, 0.03]], [[-1.13, 1.145], [-0.965, 1.462, 0.05], [-1.4, 1.35, 0.06], [-1.54, 1.168]]],
    gaps: [[[0.9, 0.33], [0.925, 0.5], [0.9, 0.8], [0.82, 1.04]], [[-0.155, 0.33], [-0.155, 0.7], [-0.165, 1.08]], [[-0.92, 0.33], [-0.95, 0.5], [-1.05, 0.72], [-1.2, 0.9], [-1.28, 1.09]]],
    handles: [[-0.03, 0.935, 0.03], [-0.97, 0.955, 0.03]],
  },
  bright: [[0.4, 1.345], [0.06, 1.496], [-0.5, 1.508], [-1.0, 1.49]], mirror: [0.6, 1.145],
  first: [
    // Lamps on both sides of one bright bar that runs across the nose.
    { view: 'front', shape: rounded(box(-0.56, 0.752, 0.56, 0.8), 0.012), to: 'chrome', deep: -0.006, least: 0.05 }, { view: 'front', from: 'chrome', shape: box(-0.6, 0.7735, 0.6, 0.7775), to: 'trim_gloss', deep: 0.004, least: 0.02, fine: true },
    ...lens('front', rounded([[0.545, 0.7, 0.03], [0.78, 0.715, 0.05], [0.9, 0.81, 0.03], [0.88, 0.865, 0.03], [0.545, 0.808, 0.02]], 0.02), 'trim_gloss', { out: 0.004, least: 0.01, from: 1.62, inside: [
      ...[[0.62, 0.745], [0.7, 0.752], [0.78, 0.768]].flatMap(([x, y], i) => [{ shape: circle(x, y, 0.024, 20), to: 'chrome e' + i, deep: 0.012, bowl: 0.01, wall: 'chrome' }, { from: 'chrome e' + i, shape: circle(x, y, 0.013, 14), to: 'light_front', deep: -0.012, bowl: -0.008 }]),
      { shape: [[0.55, 0.785], [0.8, 0.812], [0.93, 0.852], [0.93, 0.87], [0.8, 0.83], [0.55, 0.8]], to: 'light_front', deep: -0.002, fine: false }] }),
    { view: 'front', shape: rounded([[-0.62, 0.27], [0.62, 0.27], [0.54, 0.4], [-0.54, 0.4]], 0.03), to: 'trim_matte low', deep: 0.03 }, ...[0.3, 0.335, 0.37].map((y) => ({ view: 'front', from: 'trim_matte low', shape: box(-0.7, y - 0.006, 0.7, y + 0.006), to: 'trim_gloss', deep: -0.022, fine: true })), { view: 'front', shape: box(-0.6, 0.235, 0.6, 0.255), to: 'chrome', deep: -0.006 },
    { view: 'front', shape: rounded([[0.68, 0.36], [0.86, 0.38], [0.89, 0.6], [0.8, 0.57]], 0.03), to: 'trim_gloss vent', deep: 0.02, least: 0.02 }, ...[0.42, 0.46, 0.5, 0.54].map((y) => ({ view: 'front', from: 'trim_gloss vent', shape: box(0.6, y, 1, y + 0.012), to: 'rim_machined', deep: -0.014, least: 0, fine: true })),
    { view: 'front', shape: rounded(box(-0.29, 0.49, 0.29, 0.61), 0.015), to: 'paint', deep: 0.006 },
    // One lamp across the whole back, wider at the ends.
    ...lens('rear', rounded(box(-0.7, 0.925, 0.7, 0.975), 0.01), 'lamp_red', { out: 0.004, least: 0.02, from: 1.6, edge: 0.012, inside: [{ shape: box(-0.8, 0.948, 0.8, 0.952), to: 'trim_gloss', deep: 0.002 }] }),
    ...lens('rear', rounded([[0.56, 0.86], [0.88, 0.86], [0.94, 1.0], [0.6, 1.0]], 0.03), 'lamp_red', { out: 0.006, least: 0.01, from: 1.8, inside: [...[0.89, 0.915, 0.94, 0.965].map((y) => ({ shape: box(0.5, y, 1, y + 0.004), to: 'trim_gloss', deep: 0.002 })), { shape: box(0.5, 0.86, 0.68, 0.888), to: 'light_front' }] }),
    { view: 'rear', shape: rounded([[-0.75, 0.27], [0.75, 0.27], [0.66, 0.5], [-0.66, 0.5]], 0.05), to: 'trim_matte', deep: 0.01, least: 0 }, { view: 'rear', shape: rounded(box(-0.46, 0.3, 0.46, 0.33), 0.01), from: 'trim_matte', to: 'rim_machined', deep: -0.008 }, ...lens('rear', rounded(box(0.68, 0.45, 0.82, 0.475), 0.008), 'lamp_red', { out: 0.002, least: 0 }),
    { view: 'rear', shape: rounded([[-0.3, 0.71], [0.3, 0.71], [0.33, 0.86], [-0.33, 0.86]], 0.03), to: 'paint', deep: 0.016 }, gap(flowing([[0, 0.585], [0.5, 0.59], [0.9, 0.62]]), 'rear', { least: 0 }), gap([[0.64, 0.86], [0.6, 0.6]], 'rear'),
    gap(flowing([[0.81, 1.0], [0.82, 1.3], [0.76, 1.65], [0.6, 1.95], [0.5, 2.02]]), 'top', { within: (x, y) => y < 1.1 }),
    { view: 'side', shape: [[-0.99, 0.15], [0.97, 0.15], [0.97, 0.325], [-0.99, 0.325]], to: 'trim_matte' }, ...[front, rear].map((c) => ({ view: 'side', shape: circle(c, 0.348, 0.42, 48), to: 'trim_matte', deep: -0.004, least: 0.1, within: (x) => x > 0.6 })),
    { view: 'side', shape: rounded(box(0.98, 0.83, 1.13, 0.85), 0.006), to: 'chrome', deep: -0.004, fine: true }, { view: 'side', shape: rounded([[-1.62, 1.165], [-1.75, 1.17], [-1.55, 1.42], [-1.47, 1.37]], 0.02), to: 'rim_machined', deep: -0.002, within: (x, y) => y > 1.1 }, { view: 'side', shape: rounded(box(1.18, 0.76, 1.32, 0.9), 0.03), to: 'paint', deep: 0.0015, fine: true },
  ],
  wheel: alloy({ r: 0.348, w: 0.215, R: 0.242, n: 5, dish: 0.012, spoke: [[[0.05, -0.034], [0.12, -0.05], [0.232, -0.052], [0.232, -0.01], [0.05, 0.004]], [[0.05, 0.008], [0.12, 0.012], [0.232, 0.06], [0.215, 0.1], [0.05, 0.034]]], dark: [[[0.06, -0.05], [0.225, -0.12], [0.225, 0.12], [0.06, 0.05]]] }),
  parts: (put, fine, { side: s }) => {
    put('rim_machined', drawn([[-0.014, 0], [0.014, 0], [0.012, 0.018], [-0.012, 0.018]], [[0.63, 1.565, 0.0], [0.645, 1.598, -0.2], [0.645, 1.592, -0.8], [0.635, 1.55, -1.3], [0.615, 1.495, -1.62]]))
    put('trim_gloss', block([0, 1.5, -1.68], [1.14, 0.035, 0.24], 0.35, fine ? 7 : 3, [-0.16, 0, 0]))
    if (fine) put('trim_gloss', block([0, 1.62, -1.25], [0.03, 0.055, 0.13], 0.6, 5, [-0.25, 0, 0]))
  },
})
