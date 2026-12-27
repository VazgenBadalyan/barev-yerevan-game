// The soft German saloon of the late nineties, with four round lamps. Yerevan's
// streets are full of them. Drawn from its published size and photographs.
import { bent, block, box, circle, curve, drawn, ease, flowing, grown, rounded } from './solid.mjs'
import { alloy, car, gap, lens } from './shared.mjs'

const front = 1.555, rear = -1.278, L = 2.398, W = 0.9
const oval = (x, y, rx, ry, tilt) => circle(0, 0, 1, 36).map(([a, b]) => [x + a * rx * Math.cos(tilt) - b * ry * Math.sin(tilt), y + a * rx * Math.sin(tilt) + b * ry * Math.cos(tilt)])
const big = oval(0.7, 0.632, 0.108, 0.112, 0.35), small = oval(0.49, 0.6, 0.073, 0.082, 0.3), grille = rounded([[-0.275, 0.515], [0.275, 0.515], [0.335, 0.695], [-0.335, 0.695]], 0.03, 5)
const flank = curve([[0.17, 0.06], [0.26, 0.022], [0.4, 0.006], [0.56, 0], [0.7, 0.008], [0.82, 0.026], [0.93, 0.058], [1.02, 0.1]])
const bump = (x, c, s) => Math.exp(-(((x - c) / s) ** 2))
const lampRing = (c, shape, r) => lens('front', shape, 'light_front', { bed: 'trim_gloss', edge: 0.005, out: 0.012, least: 0.03, inside: [{ shape: circle(c[0], c[1], r, 24), to: 'chrome cup' + r, deep: 0.018, bowl: 0.02, wall: 'chrome' }, { from: 'chrome cup' + r, shape: circle(c[0], c[1], r * 0.45, 16), to: 'light_front', deep: -0.02, bowl: -0.01, wall: 'chrome' }] })
export default car({
  key: 'saloon', name: 'Nineties saloon', mass: 1540, L, W, H: 1.44, front, rear, arch: 0.345, wheelY: 0.316, tyre: 0.215, low: 0.17, plates: [0.76, 0.42],
  plan: curve([[-2.4, 0.845], [-1.8, 0.882], [-1, 0.898], [0, 0.9], [1, 0.896], [1.7, 0.876], [2.4, 0.835]]), flank,
  top: curve([[-2.4, 0.855], [-2.2, 0.9], [-1.7, 0.935], [-0.8, 0.932], [0.3, 0.91], [1.0, 0.89], [1.6, 0.83], [2.05, 0.745], [2.4, 0.65]]), crown: 0.035,
  // Wings swell over the outer lamps; the bonnet runs down between them to the grille.
  press: (x, z) => (z < 0.9 ? 0 : ease(0.9, 2.0, z) * (0.034 * bump(x, 0.7, 0.13) - 0.022 * bump(x, 0.545, 0.075) + 0.02 * bump(x, 0, 0.36))),
  nose: curve([[0.17, 0.09], [0.26, 0.02], [0.38, 0], [0.46, 0.012], [0.492, 0.06], [0.52, 0.085], [0.62, 0.115], [0.72, 0.17], [0.8, 0.26]]), bow: [0.36, 2.7],
  tail: curve([[0.17, 0.12], [0.26, 0.025], [0.4, 0], [0.5, 0.012], [0.535, 0.05], [0.7, 0.066], [0.84, 0.07], [0.95, 0.12]]), sweep: [0.26, 3.2],
  waist: 0.93, screen: curve([[0.9, 1.02], [1.15, 0.575], [1.4, 0.09]]), back: curve([[0.94, -1.8], [1.2, -1.36], [1.4, -0.94]]), post: curve([[0.85, 0.79], [1.0, 0.752], [1.2, 0.68], [1.4, 0.585]]),
  roof: curve([[-1.3, 1.3], [-0.9, 1.385], [-0.4, 1.432], [0, 1.43], [0.35, 1.37]]), cabin: { bow: 0.2, sweep: 0.16, mid: -0.35, taper: 0.055 }, radius: { roof: 0.1, pillar: 0.07, foot: 0.035, shoulder: 0.06, nose: 0.05, tail: 0.055 },
  windscreen: [[-0.69, 0.955], [0.69, 0.955], [0.545, 1.35], [-0.545, 1.35]], rearWindow: [[-0.645, 0.985], [0.645, 0.985], [0.52, 1.335], [-0.52, 1.335]],
  doors: {
    glass: [[0.78, 0.96, 0.03], [0.4, 1.19, 0.4], [0.02, 1.345, 0.16], [-0.72, 1.35, 0.3], [-1.12, 1.2, 0.25], [-1.42, 0.985, 0.03]],
    panes: [[[0.7, 0.975], [0.36, 1.2, 0.3], [0.03, 1.327, 0.1], [-0.155, 1.338], [-0.155, 0.975]], [[-0.21, 0.975], [-0.21, 1.338], [-0.68, 1.332, 0.12], [-0.955, 1.24, 0.03], [-1.03, 0.98]], [[-1.055, 0.985], [-0.98, 1.228], [-1.1, 1.175, 0.1], [-1.365, 0.995]]],
    gaps: [[[0.95, 0.215], [0.965, 0.4], [0.94, 0.65], [0.88, 0.89]], [[-0.18, 0.215], [-0.18, 0.55], [-0.185, 0.93]], [[-0.88, 0.215], [-0.91, 0.4], [-1.03, 0.62], [-1.17, 0.77], [-1.28, 0.9]], [[-0.88, 0.217], [0, 0.215], [0.95, 0.217]]],
    handles: [[-0.055, 0.8, 0.03], [-1.02, 0.815, 0.03]],
  },
  mirror: [0.68, 0.99], handles: 'trim_gloss',
  first: [
    { view: 'front', shape: grown(grille, 0.02), to: 'chrome frame', deep: -0.012, least: 0.1, wall: 'chrome' }, { view: 'front', from: 'chrome frame', shape: grille, to: 'trim_gloss mouth', deep: 0.03, along: [0, 0, 1], least: 0.1, wall: 'trim_gloss' },
    ...[0.538, 0.566, 0.594, 0.622, 0.65, 0.676].map((y) => ({ view: 'front', from: 'trim_gloss mouth', shape: box(-0.4, y - 0.0045, 0.4, y + 0.0045), to: 'chrome', deep: -0.022, along: [0, 0, 1], least: 0.05, fine: true })),
    ...lampRing([0.695, 0.63], big, 0.062), ...lampRing([0.487, 0.598], small, 0.045),
    // Bumper: a seam under the lamps, an intake with blades and two fog lamps.
    gap(flowing([[0, 0.483], [0.4, 0.484], [0.75, 0.492], [0.9, 0.5]]), 'front', { least: 0 }), gap([[1.9, 0.5], [2.4, 0.492]], 'side', { within: (x, y, z) => z > 1.6 }),
    { view: 'front', shape: rounded(box(-0.47, 0.215, 0.47, 0.29), 0.02), to: 'trim_matte low', deep: 0.025 }, ...[0.236, 0.253, 0.27].map((y) => ({ view: 'front', from: 'trim_matte low', shape: box(-0.5, y - 0.0035, 0.5, y + 0.0035), to: 'trim_gloss', deep: -0.018, fine: true })),
    ...lens('front', rounded([[0.55, 0.222], [0.68, 0.232], [0.68, 0.285], [0.55, 0.285]], 0.012), 'light_front', { out: 0.001, least: 0 }),
    { view: 'front', shape: box(-0.95, 0.375, 0.95, 0.395), to: 'trim_gloss', deep: -0.004, least: 0, within: (x, y, z) => z > 1.95 }, { view: 'side', shape: box(1.92, 0.375, 2.4, 0.395), to: 'trim_gloss', deep: -0.004, least: 0.7 },
    // Back: two-part lamps around the corner, handle strip, bumper seam.
    ...lens('rear', rounded([[0.4, 0.655], [0.86, 0.6], [0.93, 0.74], [0.42, 0.835]], 0.035), 'lamp_red', { from: 2.02, out: 0.006, least: 0.02, within: (x, y) => y < 0.9, inside: [{ shape: box(0.552, 0.5, 0.557, 0.9), to: 'trim_gloss', deep: 0.003 }, { shape: [[0.3, 0.7], [0.545, 0.69], [0.545, 0.733], [0.3, 0.745]], to: 'chrome', deep: 0 }] }),
    { view: 'rear', shape: rounded(box(-0.33, 0.66, 0.33, 0.81), 0.02), to: 'paint', deep: 0.014 }, { view: 'rear', shape: rounded(box(-0.34, 0.822, 0.34, 0.85), 0.01), to: 'paint', deep: -0.012, fine: true },
    gap(flowing([[0, 0.535], [0.5, 0.532], [0.92, 0.525]]), 'rear', { least: 0 }), gap([[-2.4, 0.527], [-1.62, 0.52]], 'side', { within: (x, y, z) => z < -1.6 }), { view: 'rear', shape: box(-0.95, 0.4, 0.95, 0.42), to: 'trim_gloss', deep: -0.004, least: 0 }, { view: 'side', shape: box(-2.4, 0.4, -1.66, 0.42), to: 'trim_gloss', deep: -0.004, least: 0.7 },
    gap([[0.64, -1.86], [0.63, -2.2], [0.6, -2.32]], 'top'), gap(flowing([[0.78, 0.98], [0.78, 1.3], [0.72, 1.8], [0.6, 2.14], [0.375, 2.24]]), 'top', { within: (x, y) => y < 0.98 }),
    { view: 'side', shape: rounded(box(-0.86, 0.43, 1.18, 0.485), 0.01), to: 'paint', deep: -0.009 }, { view: 'side', shape: box(-0.93, 0.15, 1.2, 0.235), to: 'trim_matte', deep: 0 },
    { view: 'side', shape: circle(-1.6, 0.79, 0.068, 24), to: 'paint', deep: 0.0015, fine: true }, { view: 'side', shape: rounded(box(1.09, 0.665, 1.15, 0.69), 0.01), to: 'amber', deep: -0.005, fine: true },
  ],
  wheel: alloy({ r: 0.316, w: 0.21, R: 0.208, n: 7, dish: 0.018, cap: 0.034, spoke: [[[0.045, -0.026], [0.13, -0.03], [0.198, -0.046], [0.198, 0.046], [0.13, 0.03], [0.045, 0.026]]] }),
  parts: (put, fine) => { if (fine) put('rim_machined whole', drawn(circle(0, 0, 0.022, 14), [[0.5, 0.215, -2.25], [0.5, 0.21, -2.36]])) },
})
